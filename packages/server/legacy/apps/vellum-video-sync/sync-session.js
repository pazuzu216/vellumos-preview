const VideoSyncSession = (function () {
  'use strict';

  const SCHEMA = 'vellum-video-sync-v1';
  const DEFAULT_CHANNEL_PREFIX = 'vellum-video-sync:';
  const DIRECT_PEER_FRESH_MS = 20000;
  const RELIABLE_MESSAGE_MAX_AGE_MS = 45000;

  function cleanId(value) {
    return String(value || '')
      .trim()
      .replace(/[^a-zA-Z0-9_.:-]/g, '-')
      .slice(0, 80);
  }

  function makeSessionId() {
    return 'vid-' + Math.floor(now()).toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  }

  function monoNow() {
    return typeof performance !== 'undefined' && performance && typeof performance.now === 'function'
      ? performance.now()
      : Date.now();
  }

  const FALLBACK_WALL_ANCHOR = Date.now();
  const FALLBACK_MONO_ANCHOR = monoNow();
  let fallbackNow = FALLBACK_WALL_ANCHOR;

  function now() {
    if (
      typeof window !== 'undefined' &&
      window.VellumMonotonicTime &&
      typeof window.VellumMonotonicTime.localNow === 'function'
    ) {
      return window.VellumMonotonicTime.localNow();
    }
    fallbackNow = Math.max(fallbackNow, FALLBACK_WALL_ANCHOR + Math.max(0, monoNow() - FALLBACK_MONO_ANCHOR));
    return fallbackNow;
  }

  function metrics() {
    return typeof window !== 'undefined' ? window.__VellumVideoSyncMetrics || null : null;
  }

  function recordOutgoing(session, payload, recipient, source) {
    const meter = metrics();
    if (meter && typeof meter.recordOutgoing === 'function') {
      meter.recordOutgoing({
        payload,
        channel: session ? session.channel : '',
        recipient: recipient || '*',
        source: source || 'session'
      });
    }
  }

  function recordIncoming(session, payload, eventData, source) {
    const meter = metrics();
    if (meter && typeof meter.recordIncoming === 'function') {
      meter.recordIncoming({
        payload,
        channel: session ? session.channel : '',
        sender: eventData && (eventData.fromLogin || eventData.from) || payload && payload.senderId || '',
        source: source || 'session'
      });
    }
  }

  function relayLogin(eventData, payload) {
    return cleanId(
      eventData && eventData.fromLogin ||
      payload && payload.senderId ||
      eventData && eventData.from ||
      payload && payload.controllerId ||
      ''
    );
  }

  function recordReliable(session, payload, recipient, repeatCount, intervalMs) {
    const meter = metrics();
    if (meter && typeof meter.recordReliable === 'function') {
      meter.recordReliable({
        payload,
        type: payload && payload.type,
        channel: session ? session.channel : '',
        recipient: recipient || '*',
        repeatCount,
        intervalMs
      });
    }
  }

  function normalizeRecipients(recipient) {
    const list = Array.isArray(recipient) ? recipient : [recipient || '*'];
    const seen = new Set();
    const recipients = [];
    list.forEach((item) => {
      const raw = String(item || '').trim();
      if (!raw) return;
      const normalized = raw === '*' ? '*' : cleanId(raw);
      if (!normalized || seen.has(normalized)) return;
      seen.add(normalized);
      recipients.push(normalized);
    });
    return recipients.length ? recipients : ['*'];
  }

  function recipientLabel(recipient) {
    const recipients = normalizeRecipients(recipient);
    return recipients.length === 1 ? recipients[0] : recipients.join(',');
  }

  function baseClock() {
    return {
      offsetMs: 0,
      rttMs: 0,
      bestRttMs: 0,
      medianRttMs: 0,
      jitterMs: 0,
      samples: 0,
      quality: 'warming'
    };
  }

  class Session {
    constructor(options) {
      const opts = options || {};
      this.bridge = opts.bridge;
      this.sessionId = cleanId(opts.sessionId) || makeSessionId();
      this.senderId = cleanId(opts.senderId) || makeSessionId();
      this.senderName = String(opts.senderName || this.senderId).trim();
      this.isGm = !!opts.isGm;
      this.sequence = 0;
      this.lastRemoteSequence = 0;
      this.lastRemoteBySender = new Map();
      this.controllerId = this.isGm ? this.senderId : '';
      this.controllerName = this.isGm ? this.senderName : '';
      this.controllerIsGm = this.isGm;
      this.lockedToGm = this.isGm;
      this.channelPrefix = opts.channelPrefix || DEFAULT_CHANNEL_PREFIX;
      this.peers = new Map();
      this.clock = baseClock();
      this.clockHistory = [];
      this.lastPingSentAt = 0;
      this.callbacks = {};
      this.subscribeCurrentChannel();
    }

    on(type, callback) {
      this.callbacks[type] = this.callbacks[type] || [];
      this.callbacks[type].push(callback);
    }

    emit(type, payload) {
      (this.callbacks[type] || []).slice().forEach((callback) => {
        try {
          callback(payload);
        } catch (error) {
          console.warn('[video-sync-session] callback failed', error);
        }
      });
    }

    get channel() {
      return this.channelPrefix + this.sessionId;
    }

    setSessionId(sessionId) {
      const next = cleanId(sessionId) || makeSessionId();
      if (next === this.sessionId) return;
      const previousChannel = this.channel;
      this.sessionId = next;
      this.lastRemoteSequence = 0;
      this.lastRemoteBySender.clear();
      this.peers.clear();
      this.clock = baseClock();
      this.clockHistory = [];
      this.lastPingSentAt = 0;
      if (this.bridge && typeof this.bridge.unsubscribe === 'function') {
        Promise.resolve(this.bridge.unsubscribe(previousChannel)).catch(() => false);
      }
      this.subscribeCurrentChannel();
      this.emit('sessionChanged', this.snapshot());
      this.hello();
    }

    subscribeCurrentChannel() {
      if (!this.bridge || typeof this.bridge.subscribe !== 'function') return Promise.resolve(false);
      return Promise.resolve(this.bridge.subscribe(this.channel)).catch(() => false);
    }

    snapshot() {
      return {
        sessionId: this.sessionId,
        senderId: this.senderId,
        senderName: this.senderName,
        controllerId: this.controllerId,
        controllerName: this.controllerName,
        controllerIsGm: this.controllerIsGm,
        lockedToGm: this.lockedToGm,
        peers: Array.from(this.peers.values()),
        clock: Object.assign({}, this.clock)
      };
    }

    canControl() {
      if (this.isGm) return true;
      if (this.lockedToGm && this.controllerIsGm && this.controllerId && this.controllerId !== this.senderId) return false;
      return true;
    }

    directPeerRecipients() {
      const cutoff = now() - DIRECT_PEER_FRESH_MS;
      const recipients = [];
      this.peers.forEach((peer, id) => {
        const clean = cleanId(peer && peer.id || id);
        if (!clean || clean === this.senderId) return;
        if (Number(peer && peer.seenAt || 0) < cutoff) return;
        recipients.push(clean);
      });
      return normalizeRecipients(recipients);
    }

    defaultStateRecipients() {
      const peers = this.directPeerRecipients();
      return peers.length && peers[0] !== '*' ? peers : ['*'];
    }

    async send(payload, recipient, options) {
      if (!this.bridge || typeof this.bridge.relay !== 'function') return false;
      const recipients = normalizeRecipients(recipient);
      recordOutgoing(this, payload, recipientLabel(recipients), 'session');
      const opts = options || {};
      const results = await Promise.all(recipients.map((target) => this.bridge.relay(
        target,
        this.channel,
        payload,
        opts
      ).catch(() => false)));
      return results.some(Boolean);
    }

    sendReliable(payload, recipient) {
      const target = normalizeRecipients(recipient);
      recordReliable(this, payload, recipientLabel(target), 1, 0);
      return this.send(payload, target, {
        reliable: true,
        ttlMs: RELIABLE_MESSAGE_MAX_AGE_MS
      }).then((sent) => {
        if (sent) return true;
        throw new Error('Reliable Video Sync command was not accepted by VellumOS.');
      });
    }

    basePayload(type) {
      return {
        schema: SCHEMA,
        type,
        sessionId: this.sessionId,
        sequence: ++this.sequence,
        senderId: this.senderId,
        senderName: this.senderName,
        senderRole: this.isGm ? 'gm' : 'player',
        sentAt: now(),
        controllerId: this.controllerId || this.senderId,
        controllerName: this.controllerName || this.senderName,
        controllerIsGm: !!this.controllerIsGm
      };
    }

    becomeController(reason) {
      this.controllerId = this.senderId;
      this.controllerName = this.senderName;
      this.controllerIsGm = this.isGm;
      if (this.isGm) this.lockedToGm = true;
      const payload = Object.assign(this.basePayload('controlTaken'), {
        reason: String(reason || 'manual')
      });
      this.send(payload, this.defaultStateRecipients()).catch(() => false);
      this.emit('controlChanged', this.snapshot());
    }

    hello() {
      const payload = Object.assign(this.basePayload('hello'), {
        wantsState: true
      });
      this.send(payload, '*').catch(() => false);
    }

    presence() {
      const payload = Object.assign(this.basePayload('presence'), {
        wantsState: false
      });
      this.send(payload, '*').catch(() => false);
    }

    resetAfterSuspension() {
      this.clock = baseClock();
      this.clockHistory = [];
      this.lastPingSentAt = 0;
      this.peers.clear();
      if (typeof window !== 'undefined' && window.VellumMonotonicTime) {
        window.VellumMonotonicTime.markResumed();
      }
      this.emit('clock', Object.assign({}, this.clock));
      this.emit('peerChanged', this.snapshot());
    }

    requestState() {
      const payload = this.basePayload('stateRequest');
      this.send(payload, '*').catch(() => false);
    }

    sendState(type, state, options) {
      const opts = options || {};
      const leadMs = Math.max(0, Number(opts.leadMs) || 0);
      const controllerNow = now();
      const payload = Object.assign(this.basePayload(type), state || {}, {
        controllerId: this.senderId,
        controllerName: this.senderName,
        controllerIsGm: this.isGm,
        controllerNow,
        effectiveAtController: controllerNow + leadMs,
        leadMs,
        clockKind: 'monotonic-v1'
      });
      this.controllerId = this.senderId;
      this.controllerName = this.senderName;
      this.controllerIsGm = this.isGm;
      if (this.isGm) this.lockedToGm = true;
      if (opts.reliable) {
        return this.sendReliable(payload, opts.recipient || this.defaultStateRecipients(), opts.reliable === true ? null : opts.reliable);
      }
      return this.send(payload, opts.recipient || this.defaultStateRecipients());
    }

    pingController() {
      if (!this.controllerId || this.controllerId === this.senderId) return;
      const current = now();
      const intervalMs = this.clock.samples >= 3 && this.clock.quality === 'good'
        ? 5000
        : this.clock.samples >= 3 && this.clock.quality === 'fair'
          ? 2500
          : 1000;
      if (this.lastPingSentAt && current - this.lastPingSentAt < intervalMs) return;
      this.lastPingSentAt = current;
      const payload = Object.assign(this.basePayload('ping'), {
        pingId: 'ping-' + current.toString(36) + '-' + Math.random().toString(36).slice(2, 6),
        pingSentAt: current,
        pingSentMono: monoNow(),
        clockKind: 'monotonic-v1'
      });
      this.send(payload, this.controllerId).catch(() => false);
    }

    handleRelay(eventData) {
      const channel = String(eventData && eventData.channel || '');
      if (channel !== this.channel) return;
      const payload = eventData && eventData.payload;
      if (!payload || payload.schema !== SCHEMA || payload.sessionId !== this.sessionId) return;
      if (payload.senderId === this.senderId) return;
      const reliability = eventData && eventData.reliability && typeof eventData.reliability === 'object'
        ? eventData.reliability
        : null;
      const reliableCreatedAt = Math.max(0, Number(reliability && reliability.createdAt) || 0);
      if (reliableCreatedAt && now() - reliableCreatedAt > RELIABLE_MESSAGE_MAX_AGE_MS) return;
      const senderLogin = relayLogin(eventData, payload);
      recordIncoming(this, payload, eventData, 'session');
      this.rememberPeer(payload, senderLogin);

      if (payload.senderRole === 'gm' || payload.controllerIsGm) {
        this.lockedToGm = true;
      }

      if (payload.controllerId) {
        this.controllerId = payload.controllerId;
        this.controllerName = payload.controllerName || payload.senderName || payload.controllerId;
        this.controllerIsGm = !!payload.controllerIsGm;
      }

      if (payload.type === 'ping') {
        this.handlePing(payload, senderLogin);
        return;
      }

      if (payload.type === 'pong') {
        this.handlePong(payload);
        return;
      }

      if (payload.type === 'hello') {
        this.emit('stateRequested', { recipient: senderLogin || payload.senderId, hello: true });
        this.emit('peerChanged', this.snapshot());
        return;
      }

      if (payload.type === 'presence') {
        this.emit('peerChanged', this.snapshot());
        return;
      }

      if (payload.type === 'stateRequest') {
        this.emit('stateRequested', { recipient: senderLogin || payload.senderId });
        return;
      }

      const senderKey = cleanId(payload.senderId || senderLogin || payload.controllerId);
      const senderSequence = Number(payload.sequence) || 0;
      const lastSenderSequence = senderKey ? (this.lastRemoteBySender.get(senderKey) || 0) : this.lastRemoteSequence;
      if (senderSequence <= lastSenderSequence && payload.type !== 'heartbeat') {
        return;
      }
      if (payload.type !== 'heartbeat') {
        this.lastRemoteSequence = Math.max(this.lastRemoteSequence, senderSequence);
        if (senderKey) this.lastRemoteBySender.set(senderKey, senderSequence);
      }

      const controllerNow = Number(payload.controllerNow) || 0;
      const effectiveAtController = Number(payload.effectiveAtController) || controllerNow || now();
      const localEffectiveAt = !this.clock.samples && controllerNow
        ? now() + Math.max(0, effectiveAtController - controllerNow)
        : this.toLocalTime(effectiveAtController);
      this.emit('message', {
        payload,
        from: senderLogin || payload.senderId,
        localEffectiveAt
      });
      this.emit('peerChanged', this.snapshot());
    }

    rememberPeer(payload, relayFrom) {
      const id = cleanId(payload.senderId || relayFrom);
      if (!id) return;
      this.peers.set(id, {
        id,
        name: String(payload.senderName || relayFrom || id),
        role: String(payload.senderRole || 'player'),
        seenAt: now(),
        isController: id === cleanId(payload.controllerId),
        controllerName: String(payload.controllerName || ''),
        controllerIsGm: !!payload.controllerIsGm,
        lastType: String(payload.type || '')
      });
    }

    handlePing(payload, relayFrom) {
      const target = relayFrom || payload.senderId;
      if (!target) return;
      const response = Object.assign(this.basePayload('pong'), {
        pingId: payload.pingId || '',
        pingSentAt: Number(payload.pingSentAt) || 0,
        pingSentMono: Number(payload.pingSentMono) || 0,
        controllerNow: now(),
        clockKind: 'monotonic-v1'
      });
      this.send(response, target).catch(() => false);
    }

    handlePong(payload) {
      if (payload.senderId !== this.controllerId) return;
      const sent = Number(payload.pingSentAt) || 0;
      const sentMono = Number(payload.pingSentMono) || 0;
      const controllerNow = Number(payload.controllerNow) || 0;
      if (!sent || !controllerNow) return;
      const received = now();
      const receivedMono = monoNow();
      const rtt = Math.max(0, sentMono ? receivedMono - sentMono : received - sent);
      if (!Number.isFinite(rtt) || rtt > 10000) return;
      const offset = controllerNow - (sent + rtt / 2);
      this.clockHistory.push({ rtt, offset, at: received });
      if (this.clockHistory.length > 16) this.clockHistory.shift();
      const byRtt = this.clockHistory.slice().sort((a, b) => a.rtt - b.rtt);
      const byRttValues = byRtt.map((sample) => sample.rtt);
      const bestSamples = byRtt.slice(0, Math.min(3, byRtt.length));
      const offsetSum = bestSamples.reduce((sum, sample) => sum + sample.offset, 0);
      const bestRtt = byRttValues[0] || rtt;
      const medianRtt = byRttValues[Math.floor(byRttValues.length / 2)] || rtt;
      const p25 = byRttValues[Math.floor((byRttValues.length - 1) * 0.25)] || medianRtt;
      const p75 = byRttValues[Math.floor((byRttValues.length - 1) * 0.75)] || medianRtt;
      const jitter = Math.max(0, p75 - p25);
      const samples = this.clockHistory.length;
      this.clock.offsetMs = offsetSum / Math.max(1, bestSamples.length);
      this.clock.rttMs = medianRtt;
      this.clock.bestRttMs = bestRtt;
      this.clock.medianRttMs = medianRtt;
      this.clock.jitterMs = jitter;
      this.clock.samples = samples;
      this.clock.quality = samples < 3 ? 'warming' : (jitter > 160 ? 'poor' : (jitter > 70 ? 'fair' : 'good'));
      this.emit('clock', Object.assign({}, this.clock));
    }

    toLocalTime(controllerTime) {
      if (!this.clock.samples) return now();
      return Math.max(0, controllerTime - this.clock.offsetMs);
    }
  }

  return {
    Session,
    makeSessionId,
    cleanId,
    schema: SCHEMA
  };
})();

window.VideoSyncSession = VideoSyncSession;
