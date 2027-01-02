(function () {
  'use strict';

  const BUILD = '0.1.28';
  const MAX_RECENT = 120;

  function makeStats() {
    const now = Date.now();
    return {
      app: 'vellum-video-sync',
      build: BUILD,
      createdAt: new Date(now).toISOString(),
      createdAtMs: now,
      outgoing: {
        total: 0,
        bytes: 0,
        maxBytes: 0,
        byType: {},
        byChannel: {},
        byRecipient: {},
        bySource: {},
        reliableSchedules: 0,
        reliableRepeatCount: 0
      },
      incoming: {
        total: 0,
        bytes: 0,
        maxBytes: 0,
        byType: {},
        byChannel: {},
        bySender: {},
        bySource: {}
      },
      bridge: {
        relayRequests: 0,
        relaySuccess: 0,
        relayFailure: 0,
        relayTimeout: 0,
        pending: 0,
        maxPending: 0,
        ackLatencyCount: 0,
        ackLatencyTotalMs: 0,
        ackLatencyMaxMs: 0,
        byChannel: {},
        byRecipient: {}
      },
      timers: {},
      playback: {
        remoteApplied: 0,
        remoteIgnored: 0,
        heartbeatApplied: 0,
        heartbeatIgnored: 0,
        sessionStateApplied: 0,
        sessionStateIgnored: 0,
        driftSamples: 0,
        maxAbsDriftSeconds: 0,
        hardSeeks: 0,
        pausedDriftSeeks: 0,
        playbackRateNudges: 0
      },
      sync: {
        pingsSent: 0,
        pingsReceived: 0,
        pongsSent: 0,
        pongsReceived: 0,
        lobbySent: 0,
        lobbyReceived: 0
      },
      failures: {
        send: 0,
        bridge: 0
      },
      recent: []
    };
  }

  let stats = makeStats();

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function inc(bucket, key, amount) {
    if (!bucket) return;
    const clean = String(key || 'unknown');
    bucket[clean] = (Number(bucket[clean]) || 0) + (Number(amount) || 1);
  }

  function payloadType(payload, fallback) {
    return String(fallback || payload && payload.type || 'unknown');
  }

  function byteSize(value) {
    let json = '';
    try {
      json = JSON.stringify(value == null ? null : value);
    } catch (error) {
      json = String(value == null ? '' : value);
    }
    if (typeof TextEncoder !== 'undefined') {
      try {
        return new TextEncoder().encode(json).length;
      } catch (error) {
        return json.length;
      }
    }
    return json.length;
  }

  function remember(kind, detail) {
    const entry = Object.assign({
      at: new Date().toISOString(),
      kind: String(kind || 'event')
    }, detail || {});
    stats.recent.push(entry);
    if (stats.recent.length > MAX_RECENT) {
      stats.recent.splice(0, stats.recent.length - MAX_RECENT);
    }
  }

  function recordPingPong(direction, type, source) {
    if (source === 'lobby') {
      if (direction === 'out') stats.sync.lobbySent += 1;
      else stats.sync.lobbyReceived += 1;
      return;
    }
    if (type === 'ping') {
      if (direction === 'out') stats.sync.pingsSent += 1;
      else stats.sync.pingsReceived += 1;
    } else if (type === 'pong') {
      if (direction === 'out') stats.sync.pongsSent += 1;
      else stats.sync.pongsReceived += 1;
    }
  }

  function recordOutgoing(info) {
    const item = info || {};
    const payload = item.payload || null;
    const type = payloadType(payload, item.type);
    const channel = String(item.channel || 'unknown');
    const recipient = String(item.recipient || '*');
    const source = String(item.source || 'unknown');
    const size = byteSize(payload);
    stats.outgoing.total += 1;
    stats.outgoing.bytes += size;
    stats.outgoing.maxBytes = Math.max(stats.outgoing.maxBytes, size);
    inc(stats.outgoing.byType, type);
    inc(stats.outgoing.byChannel, channel);
    inc(stats.outgoing.byRecipient, recipient);
    inc(stats.outgoing.bySource, source);
    recordPingPong('out', type, source);
    remember('outgoing', { type, channel, recipient, source, bytes: size });
  }

  function recordIncoming(info) {
    const item = info || {};
    const payload = item.payload || null;
    const type = payloadType(payload, item.type);
    const channel = String(item.channel || 'unknown');
    const sender = String(item.sender || item.from || payload && payload.senderId || 'unknown');
    const source = String(item.source || 'unknown');
    const size = byteSize(payload);
    stats.incoming.total += 1;
    stats.incoming.bytes += size;
    stats.incoming.maxBytes = Math.max(stats.incoming.maxBytes, size);
    inc(stats.incoming.byType, type);
    inc(stats.incoming.byChannel, channel);
    inc(stats.incoming.bySender, sender);
    inc(stats.incoming.bySource, source);
    recordPingPong('in', type, source);
    remember('incoming', { type, channel, sender, source, bytes: size });
  }

  function recordReliable(info) {
    const item = info || {};
    const repeatCount = Math.max(1, Number(item.repeatCount) || 1);
    stats.outgoing.reliableSchedules += 1;
    stats.outgoing.reliableRepeatCount += repeatCount;
    remember('reliable', {
      type: String(item.type || item.payload && item.payload.type || 'unknown'),
      channel: String(item.channel || 'unknown'),
      recipient: String(item.recipient || '*'),
      repeatCount,
      intervalMs: Number(item.intervalMs) || 0
    });
  }

  function recordTimer(name) {
    inc(stats.timers, name || 'unknown');
  }

  function recordBridgeRelayRequest(info) {
    const item = info || {};
    stats.bridge.relayRequests += 1;
    inc(stats.bridge.byChannel, item.channel || 'unknown');
    inc(stats.bridge.byRecipient, item.recipient || '*');
    remember('bridge-request', {
      channel: String(item.channel || 'unknown'),
      recipient: String(item.recipient || '*'),
      bytes: byteSize(item.payload)
    });
  }

  function recordBridgePending(count) {
    const next = Math.max(0, Number(count) || 0);
    stats.bridge.pending = next;
    stats.bridge.maxPending = Math.max(stats.bridge.maxPending, next);
  }

  function recordBridgeRelayAck(info) {
    const item = info || {};
    const duration = Math.max(0, Number(item.durationMs) || 0);
    const success = item.success !== false;
    if (success) stats.bridge.relaySuccess += 1;
    else {
      stats.bridge.relayFailure += 1;
      stats.failures.bridge += 1;
    }
    stats.bridge.ackLatencyCount += 1;
    stats.bridge.ackLatencyTotalMs += duration;
    stats.bridge.ackLatencyMaxMs = Math.max(stats.bridge.ackLatencyMaxMs, duration);
    remember('bridge-ack', {
      success,
      durationMs: duration,
      channel: String(item.channel || 'unknown'),
      recipient: String(item.recipient || '*')
    });
  }

  function recordBridgeRelayFailure(info) {
    const item = info || {};
    const message = String(item.error && item.error.message || item.error || '');
    stats.bridge.relayFailure += 1;
    stats.failures.bridge += 1;
    if (/timeout/i.test(message)) stats.bridge.relayTimeout += 1;
    remember('bridge-failure', {
      durationMs: Math.max(0, Number(item.durationMs) || 0),
      channel: String(item.channel || 'unknown'),
      recipient: String(item.recipient || '*'),
      error: message
    });
  }

  function recordRemoteApplied(type) {
    const clean = String(type || 'unknown');
    stats.playback.remoteApplied += 1;
    if (clean === 'heartbeat') stats.playback.heartbeatApplied += 1;
    if (clean === 'sessionState') stats.playback.sessionStateApplied += 1;
    remember('remote-applied', { type: clean });
  }

  function recordRemoteIgnored(type, reason) {
    const clean = String(type || 'unknown');
    stats.playback.remoteIgnored += 1;
    if (clean === 'heartbeat') stats.playback.heartbeatIgnored += 1;
    if (clean === 'sessionState') stats.playback.sessionStateIgnored += 1;
    remember('remote-ignored', { type: clean, reason: String(reason || '') });
  }

  function recordDrift(driftSeconds) {
    const drift = Number(driftSeconds) || 0;
    stats.playback.driftSamples += 1;
    stats.playback.maxAbsDriftSeconds = Math.max(stats.playback.maxAbsDriftSeconds, Math.abs(drift));
  }

  function recordDriftCorrection(kind, detail) {
    const clean = String(kind || 'unknown');
    if (clean === 'hardSeek') stats.playback.hardSeeks += 1;
    else if (clean === 'pausedSeek') stats.playback.pausedDriftSeeks += 1;
    else if (clean === 'rateNudge') stats.playback.playbackRateNudges += 1;
    remember('drift-correction', Object.assign({ kind: clean }, detail || {}));
  }

  function recordSendFailure(info) {
    const item = info || {};
    stats.failures.send += 1;
    remember('send-failure', {
      type: String(item.type || 'unknown'),
      channel: String(item.channel || 'unknown'),
      recipient: String(item.recipient || '*'),
      error: String(item.error && item.error.message || item.error || '')
    });
  }

  function getStats() {
    const result = clone(stats);
    result.uptimeMs = Date.now() - stats.createdAtMs;
    result.bridge.avgAckLatencyMs = stats.bridge.ackLatencyCount
      ? stats.bridge.ackLatencyTotalMs / stats.bridge.ackLatencyCount
      : 0;
    return result;
  }

  function clearStats() {
    stats = makeStats();
    return getStats();
  }

  const api = {
    recordOutgoing,
    recordIncoming,
    recordReliable,
    recordTimer,
    recordBridgeRelayRequest,
    recordBridgePending,
    recordBridgeRelayAck,
    recordBridgeRelayFailure,
    recordRemoteApplied,
    recordRemoteIgnored,
    recordDrift,
    recordDriftCorrection,
    recordSendFailure,
    stats: getStats,
    clearStats
  };

  window.__VellumVideoSyncMetrics = api;
  window.VellumVideoSyncDebug = Object.assign({}, window.VellumVideoSyncDebug || {}, {
    stats: getStats,
    clearStats
  });
})();
