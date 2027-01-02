(function () {
  'use strict';

  const BUILD = '0.1.29';
  const STORAGE_KEY = 'vellum-video-sync.settings.v1';
  const LOBBY_SCHEMA = 'vellum-video-sync-lobby-v1';
  const LOBBY_CHANNEL = 'vellum-video-sync:lobby';
  const DRIFT_SOFT_SECONDS = 0.05;
  const DRIFT_HARD_SECONDS = 0.65;
  const DRIFT_START_GRACE_MS = 2500;
  const DRIFT_START_HARD_SECONDS = 1.5;
  const HEARTBEAT_MS = 500;
  const HEARTBEAT_STABLE_MS = 2000;
  const HEARTBEAT_FAST_WINDOW_MS = 6000;
  const PING_MS = 1000;
  const UI_TIMER_TICK_MS = 500;
  const UI_ACTIVE_MS = 500;
  const UI_PLAYING_MS = 1000;
  const UI_IDLE_MS = 2000;
  const PRESENCE_MS = 5000;
  const LOBBY_PRESENCE_DEDUPE_MS = 2500;
  const GM_ANNOUNCE_DEDUPE_MS = 2500;
  const LOBBY_STALE_MS = 20000;
  const LOBBY_FORGET_MS = 60000;
  const PLAY_PREPARE_TIMEOUT_MS = 3000;
  const PLAY_PREPARE_SETTLE_MS = 750;
  const PLAY_LEAD_MIN_MS = 1000;
  const PLAY_LEAD_MAX_MS = 6000;
  const PLAY_LEAD_MARGIN_MS = 250;
  const SEEK_PREPARE_TIMEOUT_MS = 6000;
  const SEEK_READY_TIMEOUT_MS = 5000;
  const SEEK_READY_EPSILON_SECONDS = 0.35;
  const VIDEO_LOAD_TIMEOUT_MS = 45000;
  const VIDEO_PREFLIGHT_TIMEOUT_MS = 8000;
  const LARGE_VIDEO_GUIDANCE = 'Large files need HTTP byte-range streaming. Put the file under public_html and use a /~user/file.mp4 URL, or convert very large videos to HLS (.m3u8).';

  const Bridge = window.VideoSyncHostBridge;
  const Sync = window.VideoSyncSession;
  const lifecycleScope = window.VellumAppLifecycle
    ? window.VellumAppLifecycle.createScope('video-sync')
    : null;

  function clockNow() {
    return window.VellumMonotonicTime && typeof window.VellumMonotonicTime.localNow === 'function'
      ? window.VellumMonotonicTime.localNow()
      : Date.now();
  }

  const els = {};
  const state = {
    user: {},
    session: null,
    hls: null,
    loadedUrl: '',
    loadedTitle: '',
    videoId: '',
    applyingRemote: false,
    pendingPlay: null,
    pendingTimer: 0,
    localStartTimer: 0,
    heartbeatTimer: 0,
    lastHeartbeatSentAt: 0,
    pingTimer: 0,
    presenceTimer: 0,
    lobbyTimer: 0,
    gmAnnounceTimer: 0,
    uiTimer: 0,
    lastUiTimerUpdateAt: 0,
    lastDriftSeconds: 0,
    remotePlayStartedAt: 0,
    lastPlaybackChangeAt: 0,
    lastGroupRttMs: 0,
    pendingControllerAction: null,
    playbackBlocked: false,
    lobbyClients: new Map(),
    latestGmAnnounce: null,
    lastLobbyPresenceAt: 0,
    lastLobbyPresenceKey: '',
    lastGmAnnounceAt: 0,
    lastGmAnnounceKey: '',
    autoJoinedGmSessionId: '',
    gmPlayerModeLatched: false,
    timelineScrubbing: false,
    timelinePendingValue: '',
    timelineWasPlaying: false,
    remotePrepare: null,
    ignoreRemoteStateUntil: 0,
    activityOpen: false,
    activityCount: 0,
    lastResumeId: '',
    resumeCount: 0,
    settings: {
      sessionId: '',
      videoUrl: '',
      videoTitle: '',
      leadMs: 750,
      follow: true,
      volume: 0.8,
      muted: false
    }
  };

  function clearManagedInterval(handle, reason) {
    if (!handle) return 0;
    if (typeof handle.dispose === 'function') handle.dispose(reason || 'timer-replaced');
    else window.clearInterval(handle);
    return 0;
  }

  function managedInterval(callback, intervalMs, options) {
    return lifecycleScope
      ? lifecycleScope.interval(callback, intervalMs, options || {})
      : window.setInterval(callback, intervalMs);
  }

  function $(id) {
    return document.getElementById(id);
  }

  function collectElements() {
    [
      'topStatus', 'shareChatBtn', 'takeControlBtn', 'video', 'videoStage', 'stageOverlay',
      'gestureBtn', 'fullscreenExitBtn', 'playPauseBtn', 'stopBtn', 'busyIndicator', 'timeline', 'timeLabel',
      'videoUrlInput', 'muteBtn', 'volumeInput', 'fullscreenBtn', 'participantCount', 'participantsList',
      'videoTitleInput', 'loadBtn', 'copyLinkBtn', 'videoStatus', 'sessionInput',
      'joinBtn', 'newSessionBtn', 'modeLabel', 'controllerLabel', 'peerLabel',
      'latencyLabel', 'driftLabel', 'leadSelect', 'followInput', 'syncStatus',
      'activityCard', 'activityToggleBtn', 'activityCount', 'logOutput', 'clearLogBtn', 'resyncAllBtn'
    ].forEach((id) => {
      els[id] = $(id);
    });
  }

  function setText(element, text) {
    if (element) element.textContent = String(text || '');
  }

  function setBusy(label) {
    if (!els.busyIndicator) return;
    const text = String(label || '').trim();
    els.busyIndicator.classList.toggle('hidden', !text);
    if (text) {
      const textNode = Array.from(els.busyIndicator.childNodes).find((node) => node.nodeType === Node.TEXT_NODE);
      if (textNode) textNode.nodeValue = text;
      else els.busyIndicator.appendChild(document.createTextNode(text));
    }
  }

  function updateActivityUi() {
    if (els.activityCard) {
      els.activityCard.classList.toggle('is-collapsed', !state.activityOpen);
    }
    if (els.activityToggleBtn) {
      setText(els.activityToggleBtn, state.activityOpen ? 'Hide' : 'Show');
      els.activityToggleBtn.setAttribute('aria-expanded', state.activityOpen ? 'true' : 'false');
    }
    if (els.activityCount) {
      setText(els.activityCount, String(state.activityCount || 0));
    }
  }

  function log(message, kind) {
    if (!els.logOutput) return;
    const row = document.createElement('div');
    row.className = 'log-entry' + (kind ? ' ' + kind : '');
    const stamp = new Date().toLocaleTimeString();
    row.innerHTML = '<strong>' + escapeHtml(stamp) + '</strong> ' + escapeHtml(message);
    els.logOutput.prepend(row);
    state.activityCount += 1;
    updateActivityUi();
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatTime(seconds) {
    const safe = Math.max(0, Number(seconds) || 0);
    const total = Math.floor(safe);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    if (h) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function getVideo() {
    return els.video;
  }

  function getSelfName() {
    return state.user.playerName || state.user.sessionName || state.user.loginUsername || 'You';
  }

  function isGmUser() {
    return !!(state.user && (state.user.isGM || state.user.isSL));
  }

  function getActiveGameName() {
    return String(state.user && state.user.activeGameName || '').trim();
  }

  function hasGmAnnouncement() {
    return !!(state.latestGmAnnounce && state.latestGmAnnounce.sessionId);
  }

  function isGmManagedSession() {
    if (isGmUser()) return false;
    if (state.gmPlayerModeLatched) return true;
    const managed = !!(
      getActiveGameName()
      || hasGmAnnouncement()
      || state.autoJoinedGmSessionId
      || (state.session && state.session.lockedToGm)
    );
    if (managed) state.gmPlayerModeLatched = true;
    return managed;
  }

  function gmManagedStatusText() {
    const activeGameName = getActiveGameName();
    if (activeGameName && !hasGmAnnouncement()) {
      return 'Waiting for GM video session for ' + activeGameName + '.';
    }
    return 'Waiting for GM video session.';
  }

  function sharedControlStatusText() {
    return 'Shared session. Any participant can take control.';
  }

  function defaultNonGmStatusText() {
    return isGmManagedSession() ? gmManagedStatusText() : sharedControlStatusText();
  }

  function updateAppModeUi() {
    const gmPlayerMode = !isGmUser() && isGmManagedSession();
    if (document && document.body) {
      document.body.classList.toggle('gm-player-mode', gmPlayerMode);
    }
  }

  function getSelfRole() {
    return isGmUser() ? 'gm' : 'player';
  }

  function getSelfId() {
    if (state.session && state.session.senderId) return state.session.senderId;
    return state.user.loginUsername || state.user.sessionName || state.user.playerName || 'viewer';
  }

  function metrics() {
    return window.__VellumVideoSyncMetrics || null;
  }

  function recordOutgoingMessage(payload, channel, recipient, source) {
    const meter = metrics();
    if (meter && typeof meter.recordOutgoing === 'function') {
      meter.recordOutgoing({ payload, channel, recipient, source });
    }
  }

  function recordIncomingMessage(payload, channel, sender, source) {
    const meter = metrics();
    if (meter && typeof meter.recordIncoming === 'function') {
      meter.recordIncoming({ payload, channel, sender, source });
    }
  }

  function recordTimerTick(name) {
    const meter = metrics();
    if (meter && typeof meter.recordTimer === 'function') meter.recordTimer(name);
  }

  function recordRemoteApplied(type) {
    const meter = metrics();
    if (meter && typeof meter.recordRemoteApplied === 'function') meter.recordRemoteApplied(type);
  }

  function recordRemoteIgnored(type, reason) {
    const meter = metrics();
    if (meter && typeof meter.recordRemoteIgnored === 'function') meter.recordRemoteIgnored(type, reason);
  }

  function recordDrift(drift) {
    const meter = metrics();
    if (meter && typeof meter.recordDrift === 'function') meter.recordDrift(drift);
  }

  function recordDriftCorrection(kind, detail) {
    const meter = metrics();
    if (meter && typeof meter.recordDriftCorrection === 'function') meter.recordDriftCorrection(kind, detail);
  }

  function recordSendFailure(type, channel, recipient, error) {
    const meter = metrics();
    if (meter && typeof meter.recordSendFailure === 'function') {
      meter.recordSendFailure({ type, channel, recipient, error });
    }
  }

  function updateVolumeUi() {
    const video = getVideo();
    const volume = Math.max(0, Math.min(1, Number(state.settings.volume)));
    const muted = !!state.settings.muted || volume <= 0;
    if (video) {
      video.volume = volume;
      video.muted = muted;
    }
    if (els.volumeInput) els.volumeInput.value = String(Math.round(volume * 100));
    if (els.muteBtn) setText(els.muteBtn, muted ? 'Unmute' : 'Mute');
  }

  function isStageFullscreen() {
    return !!(document.fullscreenElement && document.fullscreenElement === els.videoStage);
  }

  function updateFullscreenUi() {
    if (els.fullscreenBtn) setText(els.fullscreenBtn, isStageFullscreen() ? 'Restore' : 'Maximize');
  }

  async function toggleFullscreen() {
    try {
      if (isStageFullscreen()) {
        await document.exitFullscreen();
      } else if (els.videoStage && typeof els.videoStage.requestFullscreen === 'function') {
        await els.videoStage.requestFullscreen();
      }
    } catch (error) {
      log('Fullscreen failed: ' + error.message, 'warn');
    }
    updateFullscreenUi();
  }

  function setOverlay(title, detail, mode) {
    if (!els.stageOverlay) return;
    if (!title && !detail) {
      els.stageOverlay.classList.add('hidden');
      return;
    }
    els.stageOverlay.classList.remove('hidden');
    els.stageOverlay.innerHTML = '<strong>' + escapeHtml(title || '') + '</strong><span>' + escapeHtml(detail || '') + '</span>';
    els.stageOverlay.classList.toggle('error', mode === 'error');
  }

  function normalizeVideoUrl(raw) {
    const value = String(raw || '').trim();
    if (!value) throw new Error('Video URL is required.');
    let candidate = value.replace(/\\/g, '/');
    if (/^~[a-zA-Z0-9._-]+\//.test(candidate)) {
      candidate = '/' + candidate;
    } else if (/^public_html\//i.test(candidate)) {
      const username = String(state.user && (state.user.loginUsername || state.user.username || state.user.name) || '').trim();
      if (!username) {
        throw new Error('Use a /~user/video.mp4 URL. The app cannot resolve public_html before login is known.');
      }
      candidate = '/~' + encodeURIComponent(username) + '/' + candidate.replace(/^public_html\/+/i, '');
    }
    let url;
    if (candidate.indexOf('/~') === 0) {
      url = new URL(candidate, window.location.origin);
    } else {
      url = new URL(candidate, window.location.href);
    }
    if (url.origin !== window.location.origin) {
      throw new Error('Use a same-server public_html URL. External video URLs are not supported in v1.');
    }
    if (url.pathname.indexOf('/~') !== 0) {
      throw new Error('The video must be under a user public_html URL such as /~user/video.mp4.');
    }
    return url.pathname + url.search + url.hash;
  }

  function formatBytes(bytes) {
    const value = Number(bytes);
    if (!Number.isFinite(value) || value <= 0) return '';
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    let size = value;
    let unitIndex = 0;
    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex += 1;
    }
    const digits = unitIndex === 0 || size >= 100 ? 0 : size >= 10 ? 1 : 2;
    return size.toFixed(digits) + ' ' + units[unitIndex];
  }

  function inferTitle(url) {
    const path = String(url || '').split('?')[0].split('#')[0];
    const name = decodeURIComponent(path.substring(path.lastIndexOf('/') + 1) || 'Shared video');
    return name.replace(/\.[a-z0-9]+$/i, '') || 'Shared video';
  }

  function hashString(text) {
    let hash = 2166136261;
    const value = String(text || '');
    for (let i = 0; i < value.length; i += 1) {
      hash ^= value.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(16);
  }

  function isHlsUrl(url) {
    return /\.m3u8(?:[?#]|$)/i.test(String(url || ''));
  }

  function parseContentRangeTotal(headerValue) {
    const match = String(headerValue || '').match(/\/(\d+|\*)\s*$/);
    if (!match || match[1] === '*') return 0;
    const total = Number(match[1]);
    return Number.isFinite(total) && total > 0 ? total : 0;
  }

  function isVideoLikeContentType(contentType) {
    const value = String(contentType || '').toLowerCase();
    if (!value) return true;
    return value.indexOf('video/') === 0
      || value.indexOf('application/octet-stream') === 0
      || value.indexOf('application/vnd.apple.mpegurl') === 0
      || value.indexOf('application/x-mpegurl') === 0
      || value.indexOf('audio/') === 0;
  }

  async function preflightVideoUrl(url) {
    if (isHlsUrl(url)) {
      return { kind: 'hls', checkedRange: false, warning: '' };
    }
    if (!window.fetch || !window.AbortController) {
      return {
        kind: 'native',
        checkedRange: false,
        warning: 'This browser cannot pre-check byte-range streaming. ' + LARGE_VIDEO_GUIDANCE
      };
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), VIDEO_PREFLIGHT_TIMEOUT_MS);
    let response;
    try {
      response = await fetch(url, {
        method: 'GET',
        headers: { Range: 'bytes=0-0' },
        cache: 'no-store',
        credentials: 'same-origin',
        signal: controller.signal
      });
    } catch (error) {
      if (error && error.name === 'AbortError') {
        return {
          kind: 'native',
          checkedRange: false,
          warning: 'Timed out while pre-checking byte-range support. Trying browser playback anyway. ' + LARGE_VIDEO_GUIDANCE
        };
      }
      return {
        kind: 'native',
        checkedRange: false,
        warning: 'Could not pre-check whether the video can be streamed. Trying browser playback anyway. '
          + (error && error.message ? error.message + '. ' : '')
          + LARGE_VIDEO_GUIDANCE
      };
    } finally {
      window.clearTimeout(timer);
    }

    const status = Number(response.status) || 0;
    const contentRange = response.headers.get('content-range') || '';
    const acceptRanges = response.headers.get('accept-ranges') || '';
    const contentType = response.headers.get('content-type') || '';
    const totalBytes = parseContentRangeTotal(contentRange);
    if (response.body && typeof response.body.cancel === 'function') {
      response.body.cancel().catch(() => {});
    }

    if (status === 401 || status === 403) {
      throw new Error('You do not have access to this public_html video. Check login and .access permissions.');
    }
    if (status === 404) {
      throw new Error('Video file was not found. Use a same-server public_html URL such as /~user/video.mp4.');
    }
    if (status < 200 || status >= 300) {
      return {
        kind: 'native',
        checkedRange: false,
        status,
        contentType,
        warning: 'Video pre-check returned HTTP ' + status + '. Trying browser playback anyway. ' + LARGE_VIDEO_GUIDANCE
      };
    }
    if (status !== 206 || !/^bytes\s+0-0\//i.test(contentRange)) {
      const rangeDetail = acceptRanges ? ' Accept-Ranges: ' + acceptRanges + '.' : '';
      return {
        kind: 'native',
        checkedRange: false,
        totalBytes,
        contentType,
        warning: 'The server did not honor a byte-range pre-check for this video (HTTP '
          + status + ').' + rangeDetail + ' Trying browser playback anyway. ' + LARGE_VIDEO_GUIDANCE
      };
    }

    return {
      kind: 'native',
      checkedRange: true,
      totalBytes,
      contentType,
      warning: isVideoLikeContentType(contentType)
        ? ''
        : 'The server reports "' + contentType + '" for this video. Playback may fail unless the browser can still decode it.'
    };
  }

  function videoExtension(url) {
    const path = String(url || '').split('?')[0].split('#')[0];
    const match = path.match(/\.([a-z0-9]+)$/i);
    return match ? match[1].toLowerCase() : '';
  }

  function describeMediaError(error, url) {
    const code = error && typeof error.code === 'number' ? error.code : 0;
    const ext = videoExtension(url);
    const suffix = url ? ' Source: ' + url : '';
    if (code === 1) return 'Media load was aborted.' + suffix;
    if (code === 2) return 'Network error while loading video.' + suffix;
    if (code === 3) return 'The browser could not decode this video. Try H.264/AAC MP4 or HLS.' + suffix;
    if (code === 4) {
      return 'This browser cannot play this video source or codec'
        + (ext ? ' (.' + ext + ')' : '')
        + '. Use a browser-compatible file, preferably H.264/AAC MP4 or HLS (.m3u8).'
        + suffix;
    }
    return (error && error.message ? error.message : 'Could not load video.') + suffix;
  }

  function waitForVideoLoad(video, url, timeoutMs) {
    if (!video) return Promise.reject(new Error('Video element is missing.'));
    if (video.readyState >= 1 && !video.error) return Promise.resolve(true);
    return new Promise((resolve, reject) => {
      let done = false;
      const cleanup = () => {
        ['loadedmetadata', 'canplay', 'error', 'stalled', 'abort'].forEach((eventName) => {
          video.removeEventListener(eventName, onEvent);
        });
        window.clearTimeout(timer);
      };
      const finish = (ok, detail) => {
        if (done) return;
        done = true;
        cleanup();
        if (ok) resolve(true);
        else reject(new Error(detail || describeMediaError(video.error, url)));
      };
      const onEvent = (event) => {
        if (event.type === 'loadedmetadata' || event.type === 'canplay') {
          finish(true);
        } else if (event.type === 'error') {
          finish(false, describeMediaError(video.error, url));
        } else if (event.type === 'abort') {
          finish(false, 'Media load was aborted. ' + url);
        }
      };
      ['loadedmetadata', 'canplay', 'error', 'stalled', 'abort'].forEach((eventName) => {
        video.addEventListener(eventName, onEvent);
      });
      const timer = window.setTimeout(() => {
        finish(false, 'Timed out while loading video. Check that every player can reach the public_html URL. Source: ' + url);
      }, Math.max(1000, Number(timeoutMs) || VIDEO_LOAD_TIMEOUT_MS));
    });
  }

  function destroyHls() {
    if (state.hls && typeof state.hls.destroy === 'function') {
      try {
        state.hls.destroy();
      } catch (error) {
        // Ignore hls cleanup errors.
      }
    }
    state.hls = null;
  }

  async function loadVideo(url, options) {
    const opts = options || {};
    const normalized = normalizeVideoUrl(url);
    const video = getVideo();
    const title = String(opts.title || els.videoTitleInput.value || inferTitle(normalized)).trim() || 'Shared video';

    setOverlay('Checking video stream', normalized);
    setText(els.videoStatus, (isHlsUrl(normalized) ? 'Checking HLS stream ' : 'Checking byte-range streaming for ') + normalized);
    let preflight;
    try {
      preflight = await preflightVideoUrl(normalized);
    } catch (error) {
      setText(els.videoStatus, error.message);
      setOverlay('Video cannot be streamed', error.message, 'error');
      throw error;
    }

    destroyHls();
    state.loadedUrl = normalized;
    state.loadedTitle = title;
    state.videoId = hashString(normalized);
    if (els.videoUrlInput) els.videoUrlInput.value = normalized;
    if (els.videoTitleInput) els.videoTitleInput.value = title;
    saveSettings();

    const sizeLabel = preflight && preflight.totalBytes ? ' (' + formatBytes(preflight.totalBytes) + ')' : '';
    setOverlay('Loading video', normalized + sizeLabel);
    setText(els.videoStatus, 'Loading ' + normalized + sizeLabel);
    if (preflight && preflight.warning) {
      log(preflight.warning, 'warn');
    }

    video.removeAttribute('src');
    video.load();

    if (isHlsUrl(normalized) && window.Hls && window.Hls.isSupported() && !video.canPlayType('application/vnd.apple.mpegurl')) {
      state.hls = new window.Hls({
        lowLatencyMode: true,
        backBufferLength: 60
      });
      state.hls.loadSource(normalized);
      state.hls.attachMedia(video);
      state.hls.on(window.Hls.Events.ERROR, (eventName, data) => {
        if (data && data.fatal) {
          setOverlay('HLS error', data.details || 'Could not load stream', 'error');
          log('HLS error: ' + (data.details || 'unknown'), 'error');
        }
      });
    } else {
      video.src = normalized;
      video.load();
    }

    try {
      await waitForVideoLoad(video, normalized, VIDEO_LOAD_TIMEOUT_MS);
    } catch (error) {
      state.loadedUrl = '';
      state.loadedTitle = '';
      state.videoId = '';
      destroyHls();
      video.removeAttribute('src');
      video.load();
      setText(els.videoStatus, error.message);
      setOverlay('Video cannot be played here', error.message, 'error');
      throw error;
    }

    setText(els.videoStatus, 'Loaded: ' + title);
    setOverlay('', '');
    log('Loaded video: ' + title);

    if (opts.broadcast) {
      sendControllerState('loadVideo', { mediaTime: 0, paused: true });
    }
  }

  function currentSnapshot(extra) {
    const video = getVideo();
    return Object.assign({
      videoUrl: state.loadedUrl,
      videoId: state.videoId,
      title: state.loadedTitle,
      mediaTime: video && Number.isFinite(video.currentTime) ? video.currentTime : 0,
      paused: !video || video.paused,
      playbackRate: video ? video.playbackRate || 1 : 1
    }, extra || {});
  }

  function localLobbyStatus() {
    if (isGmUser()) return 'gm';
    if (state.playbackBlocked) return 'autoplay-blocked';
    if (!isGmManagedSession()) {
      return state.loadedUrl && !getVideo().paused ? 'following' : 'joined';
    }
    const gm = state.latestGmAnnounce;
    if (!gm || !gm.sessionId) return 'waiting';
    if (state.settings.sessionId !== gm.sessionId) return 'waiting';
    if (state.loadedUrl && !getVideo().paused) return 'following';
    return 'joined';
  }

  function lobbyDedupeKey(payload) {
    return [
      payload && payload.type,
      payload && payload.sessionId,
      payload && payload.status,
      payload && payload.videoId,
      payload && payload.title,
      payload && payload.hasVideo ? 'video' : 'no-video',
      payload && payload.controllerId,
      payload && payload.paused ? 'paused' : 'playing'
    ].join('|');
  }

  function shouldSendLobbyPayload(type, payload, options) {
    const force = !!(options && options.force || payload && payload.force);
    const now = clockNow();
    const key = lobbyDedupeKey(payload);
    if (type === 'lobbyPresence') {
      if (!force && key === state.lastLobbyPresenceKey && now - state.lastLobbyPresenceAt < LOBBY_PRESENCE_DEDUPE_MS) return false;
      state.lastLobbyPresenceKey = key;
      state.lastLobbyPresenceAt = now;
      return true;
    }
    if (type === 'gmSessionAnnounce') {
      if (!force && key === state.lastGmAnnounceKey && now - state.lastGmAnnounceAt < GM_ANNOUNCE_DEDUPE_MS) return false;
      state.lastGmAnnounceKey = key;
      state.lastGmAnnounceAt = now;
      return true;
    }
    return true;
  }

  function sendLobby(type, extra, options) {
    if (!state.session || !Bridge || typeof Bridge.relay !== 'function') return Promise.resolve(false);
    const payload = Object.assign({
      schema: LOBBY_SCHEMA,
      type,
      senderId: getSelfId(),
      senderName: getSelfName(),
      senderRole: getSelfRole(),
      sentAt: clockNow(),
      sessionId: state.settings.sessionId || '',
      status: localLobbyStatus(),
      videoId: state.videoId || '',
      title: state.loadedTitle || '',
      hasVideo: !!state.loadedUrl
    }, extra || {});
    if (!shouldSendLobbyPayload(type, payload, options || null)) return Promise.resolve(false);
    recordOutgoingMessage(payload, LOBBY_CHANNEL, '*', 'lobby');
    return Bridge.relay('*', LOBBY_CHANNEL, payload).catch((error) => {
      recordSendFailure(type, LOBBY_CHANNEL, '*', error);
      return false;
    });
  }

  function sendLobbyPresence(options) {
    return sendLobby('lobbyPresence', null, options || null);
  }

  function sendGmSessionAnnounce(options) {
    if (!isGmUser() || !state.session) return Promise.resolve(false);
    const video = getVideo();
    return sendLobby('gmSessionAnnounce', {
      sessionId: state.settings.sessionId || state.session.sessionId,
      gmSessionId: state.settings.sessionId || state.session.sessionId,
      controllerId: state.session.senderId,
      controllerName: getSelfName(),
      controllerIsGm: true,
      force: !!(options && options.force),
      mediaTime: video && Number.isFinite(video.currentTime) ? video.currentTime : 0,
      paused: !video || video.paused
    }, options || null);
  }

  function rememberLobbyClient(payload) {
    const id = Sync.cleanId(payload && payload.senderId);
    if (!id || id === getSelfId()) return;
    state.lobbyClients.set(id, {
      id,
      name: String(payload.senderName || id),
      role: String(payload.senderRole || 'player'),
      sessionId: Sync.cleanId(payload.sessionId || payload.gmSessionId || ''),
      status: String(payload.status || ''),
      title: String(payload.title || ''),
      videoId: String(payload.videoId || ''),
      hasVideo: !!payload.hasVideo,
      seenAt: clockNow()
    });
  }

  function pruneLobbyClients() {
    const cutoff = clockNow() - LOBBY_FORGET_MS;
    state.lobbyClients.forEach((client, id) => {
      if (!client.seenAt || client.seenAt < cutoff) state.lobbyClients.delete(id);
    });
    if (state.latestGmAnnounce && clockNow() - Number(state.latestGmAnnounce.seenAt || 0) > LOBBY_STALE_MS) {
      state.latestGmAnnounce = null;
    }
  }

  function handleLobbyRelay(eventData) {
    if (String(eventData && eventData.channel || '') !== LOBBY_CHANNEL) return false;
    const payload = eventData && eventData.payload;
    if (!payload || payload.schema !== LOBBY_SCHEMA || payload.senderId === getSelfId()) return true;
    recordIncomingMessage(payload, LOBBY_CHANNEL, eventData.from || payload.senderId, 'lobby');
    rememberLobbyClient(payload);

    if (payload.type === 'gmSessionAnnounce') {
      state.latestGmAnnounce = Object.assign({}, payload, {
        sessionId: Sync.cleanId(payload.gmSessionId || payload.sessionId),
        seenAt: clockNow()
      });
      if (!isGmUser()) autoJoinGmSession(state.latestGmAnnounce);
    }

    updateControlUi();
    return true;
  }

  function autoJoinGmSession(announce) {
    const gmSessionId = Sync.cleanId(announce && announce.sessionId);
    if (!gmSessionId || isGmUser()) return;
    if (!state.session) return;
    if (state.settings.sessionId !== gmSessionId) {
      state.autoJoinedGmSessionId = gmSessionId;
      state.settings.follow = true;
      if (els.followInput) els.followInput.checked = true;
      joinSession(gmSessionId, { auto: true, label: 'Joined GM session.' });
    }
    state.session.controllerId = Sync.cleanId(announce.controllerId || announce.senderId);
    state.session.controllerName = announce.controllerName || announce.senderName || 'GM';
    state.session.controllerIsGm = true;
    state.session.lockedToGm = true;
    setText(els.syncStatus, 'Joined GM session.');
    sendLobbyPresence();
  }

  function canControl() {
    if (!state.session || !state.session.canControl()) return false;
    if (isGmManagedSession()) return false;
    return true;
  }

  function clampNumber(value, min, max) {
    return Math.max(min, Math.min(max, Number(value) || 0));
  }

  function sleep(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, Math.max(0, Number(ms) || 0)));
  }

  function markPlaybackChanged() {
    state.lastPlaybackChangeAt = clockNow();
    state.lastHeartbeatSentAt = 0;
  }

  function heartbeatIntervalMs() {
    const lastChange = Math.max(Number(state.remotePlayStartedAt) || 0, Number(state.lastPlaybackChangeAt) || 0);
    if (lastChange && clockNow() - lastChange < HEARTBEAT_FAST_WINDOW_MS) return HEARTBEAT_MS;
    return HEARTBEAT_STABLE_MS;
  }

  function shouldSendHeartbeat() {
    const now = clockNow();
    if (state.lastHeartbeatSentAt && now - state.lastHeartbeatSentAt < heartbeatIntervalMs()) return false;
    state.lastHeartbeatSentAt = now;
    return true;
  }

  function makeRequestId(prefix) {
    return String(prefix || 'req') + '-' + Math.floor(clockNow()).toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  }

  function peerRttFor(id) {
    const clean = Sync.cleanId(id);
    const pending = state.pendingPlay;
    if (pending && pending.responses && pending.responses.has(clean)) {
      return Number(pending.responses.get(clean).rttMs) || 0;
    }
    if (state.session && state.session.clock && state.session.clock.samples) {
      return Number(state.session.clock.rttMs) || 0;
    }
    return 0;
  }

  function computeGroupLeadMs() {
    let rtt = Number(state.lastGroupRttMs) || 0;
    if (!rtt && state.session && state.session.clock && state.session.clock.samples) {
      rtt = Number(state.session.clock.rttMs) || 0;
    }
    if (!rtt) {
      const configured = Number(state.settings.leadMs) || 750;
      rtt = Math.max(0, (configured - PLAY_LEAD_MARGIN_MS) / 2);
    }
    return clampNumber(Math.max(PLAY_LEAD_MIN_MS, rtt * 2 + PLAY_LEAD_MARGIN_MS), PLAY_LEAD_MIN_MS, PLAY_LEAD_MAX_MS);
  }

  function activePlayerClients() {
    const players = new Map();
    const now = clockNow();
    state.lobbyClients.forEach((client, id) => {
      if (!client || client.role === 'gm') return;
      if (now - Number(client.seenAt || 0) > LOBBY_STALE_MS) return;
      players.set(Sync.cleanId(id), {
        id: Sync.cleanId(id),
        name: client.name || id,
        role: 'player',
        status: client.status || 'waiting',
        sessionId: client.sessionId || '',
        seenAt: client.seenAt || now
      });
    });
    if (state.session) {
      state.session.peers.forEach((peer, id) => {
        if (!peer || peer.role === 'gm') return;
        if (now - Number(peer.seenAt || 0) > LOBBY_STALE_MS) return;
        const clean = Sync.cleanId(id || peer.id);
        players.set(clean, Object.assign(players.get(clean) || {}, {
          id: clean,
          name: peer.name || clean,
          role: 'player',
          status: 'joined',
          sessionId: state.settings.sessionId || '',
          seenAt: peer.seenAt || now
        }));
      });
    }
    players.delete(getSelfId());
    return Array.from(players.values()).filter((client) => client.id);
  }

  function clientRecipients(clients) {
    if (!Array.isArray(clients)) return '*';
    const recipients = clients.map((client) => Sync.cleanId(client && client.id)).filter(Boolean);
    return recipients.length ? recipients : '*';
  }

  function pendingRecipients(pending) {
    if (!pending || !pending.targets || typeof pending.targets.keys !== 'function') return '*';
    const recipients = Array.from(pending.targets.keys()).map(Sync.cleanId).filter(Boolean);
    return recipients.length ? recipients : '*';
  }

  function pendingParticipantStatus(id) {
    const pending = state.pendingPlay;
    const clean = Sync.cleanId(id);
    if (!pending || !clean || !pending.targets || !pending.targets.has(clean)) return '';
    if (pending.responses && pending.responses.has(clean)) {
      const response = pending.responses.get(clean);
      if (response.status === 'autoplayBlocked') return 'autoplay-blocked';
      if (response.status === 'notReady') return 'late';
      return 'ready';
    }
    return pending.started ? 'late' : 'waiting-ready';
  }

  function sendSessionPayload(type, extra, recipient, options) {
    if (!state.session || typeof state.session.basePayload !== 'function') return Promise.resolve(false);
    const payload = Object.assign(state.session.basePayload(type), extra || {});
    const send = options && options.reliable && typeof state.session.sendReliable === 'function'
      ? state.session.sendReliable(payload, recipient || '*', options.reliable === true ? null : options.reliable)
      : state.session.send(payload, recipient || '*');
    return send.catch((error) => {
      recordSendFailure(type, state.session.channel, recipient || '*', error);
      log('Sync send failed: ' + error.message, 'error');
      return false;
    });
  }

  function cancelCoordinatedStart(reason) {
    const hadPending = !!(state.pendingPlay || state.pendingControllerAction || state.localStartTimer);
    if (state.pendingPlay) window.clearTimeout(state.pendingPlay.timer);
    window.clearTimeout(state.localStartTimer);
    state.pendingPlay = null;
    state.remotePrepare = null;
    state.pendingControllerAction = null;
    state.localStartTimer = 0;
    if (!hadPending) return;
    if (reason) {
      setText(els.syncStatus, reason);
      log(reason, 'warn');
    }
    updateControlUi();
  }

  function isRemotePrepareActive() {
    if (!state.remotePrepare) return false;
    if (clockNow() <= Number(state.remotePrepare.until || 0)) return true;
    state.remotePrepare = null;
    return false;
  }

  function isRemoteStateSuppressed() {
    return isRemotePrepareActive() || clockNow() <= Number(state.ignoreRemoteStateUntil || 0);
  }

  function setPendingControllerAction(type, leadMs) {
    state.pendingControllerAction = {
      type: String(type || ''),
      until: clockNow() + Math.max(0, Number(leadMs) || 0)
    };
    window.setTimeout(() => {
      if (state.pendingControllerAction && clockNow() >= state.pendingControllerAction.until) {
        state.pendingControllerAction = null;
        updateControlUi();
      }
    }, Math.max(0, Number(leadMs) || 0) + 150);
  }

  function pendingActionLabel() {
    const pending = state.pendingControllerAction;
    if (!pending || clockNow() >= Number(pending.until || 0)) return '';
    const seconds = Math.max(0, (Number(pending.until) - clockNow()) / 1000).toFixed(1);
    const verb = pending.type === 'pause' ? 'Pausing'
      : pending.type === 'stop' ? 'Stopping'
        : pending.type === 'seek' ? 'Seeking'
          : 'Syncing';
    return verb + ' in ' + seconds + 's';
  }

  async function startCoordinatedPlay() {
    if (!state.session || !canControl()) return false;
    const video = getVideo();
    if (!video || !state.loadedUrl) return false;
    cancelCoordinatedStart();
    state.session.becomeController('play');
    sendGmSessionAnnounce({ force: true });

    const clients = activePlayerClients();
    const recipients = clientRecipients(clients);
    const requestId = makeRequestId('play');
    const targets = new Map(clients.map((client) => [client.id, client]));
    const mediaTime = Number(video.currentTime) || 0;
    state.pendingPlay = {
      requestId,
      action: 'play',
      targets,
      responses: new Map(),
      mediaTime,
      videoUrl: state.loadedUrl,
      started: false,
      timer: 0
    };

    updateControlUi();
    await sleep(PLAY_PREPARE_SETTLE_MS);

    if (clients.length) {
      setText(els.syncStatus, 'Preparing ' + clients.length + ' players...');
      log('Preparing ' + clients.length + ' players for synced start.');
      await sendSessionPayload('preparePlay', {
        requestId,
        prepareAction: 'play',
        videoUrl: state.loadedUrl,
        videoId: state.videoId,
        title: state.loadedTitle,
        mediaTime,
        paused: true,
        controllerNow: clockNow(),
        targetIds: clients.map((client) => client.id)
      }, recipients, { reliable: true });
    }

    updateControlUi();
    return new Promise((resolve) => {
      const finish = () => {
        finishCoordinatedPlay(requestId).then(resolve);
      };
      state.pendingPlay.timer = window.setTimeout(finish, clients.length ? PLAY_PREPARE_TIMEOUT_MS : 0);
    });
  }

  async function startCoordinatedSeek(mediaTime, wasPaused) {
    if (!state.session || !canControl()) return false;
    const video = getVideo();
    if (!video || !state.loadedUrl || !Number.isFinite(mediaTime)) return false;
    cancelCoordinatedStart();
    state.session.becomeController('seek');
    sendGmSessionAnnounce({ force: true });
    await safePause();
    video.playbackRate = 1;
    seekAndWait(mediaTime, SEEK_READY_TIMEOUT_MS).catch(() => false);

    const clients = activePlayerClients();
    const recipients = clientRecipients(clients);
    const requestId = makeRequestId('seek');
    const targets = new Map(clients.map((client) => [client.id, client]));
    state.pendingPlay = {
      requestId,
      action: 'seek',
      targets,
      responses: new Map(),
      mediaTime,
      videoUrl: state.loadedUrl,
      wasPaused: !!wasPaused,
      started: false,
      timer: 0
    };

    updateControlUi();
    setText(els.syncStatus, 'Moving everyone to new position...');
    log('Syncing seek position now.');

    if (clients.length) {
      setText(els.syncStatus, 'Preparing ' + clients.length + ' players for seek...');
      log('Preparing ' + clients.length + ' players for synced seek.');
      await sendSessionPayload('preparePlay', {
        requestId,
        prepareAction: 'seek',
        videoUrl: state.loadedUrl,
        videoId: state.videoId,
        title: state.loadedTitle,
        mediaTime,
        paused: true,
        controllerNow: clockNow(),
        targetIds: clients.map((client) => client.id)
      }, recipients, { reliable: true });
    }

    await state.session.sendState('seek', currentSnapshot({
      mediaTime,
      paused: true,
      scheduledAction: false,
      requestId
    }), { recipient: recipients, leadMs: 0, reliable: true });

    updateControlUi();
    return new Promise((resolve) => {
      const finish = () => {
        if (wasPaused) finishSeekOnly(requestId).then(resolve);
        else finishCoordinatedPlay(requestId).then(resolve);
      };
      state.pendingPlay.timer = window.setTimeout(finish, clients.length ? SEEK_PREPARE_TIMEOUT_MS : 0);
    });
  }

  async function finishSeekOnly(requestId) {
    const pending = state.pendingPlay;
    if (!pending || pending.requestId !== requestId) return false;
    if (pending.started) return false;
    pending.started = true;
    window.clearTimeout(pending.timer);
    const targetCount = pending.targets.size;
    const readyCount = Array.from(pending.responses.values()).filter((response) => response.status === 'ready').length;
    const blockedCount = Array.from(pending.responses.values()).filter((response) => response.status === 'autoplayBlocked').length;
    const lateCount = Math.max(0, targetCount - readyCount - blockedCount);
    state.pendingPlay = null;
    state.remotePlayStartedAt = 0;
    setText(els.syncStatus, 'Position synced' + (lateCount ? '; ' + lateCount + ' late' : '') + (blockedCount ? '; ' + blockedCount + ' blocked' : ''));
    log('Seek synced. Ready ' + readyCount + '/' + targetCount + (blockedCount ? ', blocked ' + blockedCount : '') + (lateCount ? ', late ' + lateCount : '') + '.');
    updateControlUi();
    return true;
  }

  async function finishCoordinatedPlay(requestId) {
    const pending = state.pendingPlay;
    const video = getVideo();
    if (!pending || pending.requestId !== requestId || !video) return false;
    if (pending.started) return false;
    pending.started = true;
    window.clearTimeout(pending.timer);

    let maxRtt = 0;
    pending.responses.forEach((response) => {
      maxRtt = Math.max(maxRtt, Number(response.rttMs) || 0);
    });
    if (!maxRtt && state.session && state.session.clock && state.session.clock.samples) {
      maxRtt = Number(state.session.clock.rttMs) || 0;
    }
    state.lastGroupRttMs = maxRtt;
    const leadMs = clampNumber(Math.max(PLAY_LEAD_MIN_MS, maxRtt * 2 + PLAY_LEAD_MARGIN_MS), PLAY_LEAD_MIN_MS, PLAY_LEAD_MAX_MS);
    const targetCount = pending.targets.size;
    const readyCount = Array.from(pending.responses.values()).filter((response) => response.status === 'ready').length;
    const blockedCount = Array.from(pending.responses.values()).filter((response) => response.status === 'autoplayBlocked').length;
    const lateCount = Math.max(0, targetCount - readyCount - blockedCount);
    const mediaTime = Number(pending.mediaTime) || 0;
    const action = pending.action || 'play';
    const seekOnly = action === 'seek' && pending.wasPaused;

    const ownSeekReady = await seekAndWait(mediaTime, SEEK_READY_TIMEOUT_MS);
    video.playbackRate = 1;
    await safePause();

    const actionText = seekOnly ? 'Seeking' : (action === 'seek' ? 'Seeking and resuming' : 'Starting');
    setText(els.syncStatus, actionText + ' in ' + (leadMs / 1000).toFixed(1) + 's' + (lateCount ? '; ' + lateCount + ' late' : '') + (blockedCount ? '; ' + blockedCount + ' blocked' : ''));
    log('Synced ' + (action === 'seek' ? 'seek' : 'start') + ' in ' + Math.round(leadMs) + ' ms. Ready ' + readyCount + '/' + targetCount + (blockedCount ? ', blocked ' + blockedCount : '') + (lateCount ? ', late ' + lateCount : '') + (ownSeekReady ? '' : ', GM seek still buffering') + '.');

    try {
      const recipients = pendingRecipients(pending);
      if (seekOnly) {
        await state.session.sendState('seek', currentSnapshot({
          mediaTime,
          paused: true,
          scheduledAction: true,
          requestId
        }), { recipient: recipients, leadMs, reliable: true });
      } else {
        await state.session.sendState('play', currentSnapshot({
          mediaTime,
          paused: false,
          scheduledStart: true,
          requestId
        }), { recipient: recipients, leadMs, reliable: true });
      }
    } catch (error) {
      log('Sync send failed: ' + error.message, 'error');
      state.pendingPlay = null;
      updateControlUi();
      return false;
    }

    window.clearTimeout(state.localStartTimer);
    state.localStartTimer = window.setTimeout(() => {
      state.localStartTimer = 0;
      seekIfNeeded(mediaTime, 0.12);
      video.playbackRate = 1;
      if (seekOnly) {
        state.remotePlayStartedAt = 0;
        safePause();
      } else {
        state.remotePlayStartedAt = clockNow();
        safePlay();
      }
    }, leadMs);

    if (isGmUser()) sendGmSessionAnnounce();
    updateControlUi();
    window.setTimeout(() => {
      if (state.pendingPlay && state.pendingPlay.requestId === requestId) {
        const summary = (action === 'seek' ? 'Seek synced' : 'Started') + (lateCount ? '; ' + lateCount + ' late' : '') + (blockedCount ? '; ' + blockedCount + ' autoplay blocked' : '');
        setText(els.syncStatus, summary);
        log(summary + '.');
        state.pendingPlay = null;
        updateControlUi();
      }
    }, leadMs + 1200);
    return true;
  }

  async function handlePreparePlay(payload) {
    const video = getVideo();
    const requestId = String(payload.requestId || '');
    if (!state.settings.follow || !video || !requestId) return;
    const targetIds = Array.isArray(payload.targetIds) ? payload.targetIds.map(Sync.cleanId) : [];
    if (targetIds.length && targetIds.indexOf(getSelfId()) < 0) return;
    state.remotePrepare = {
      requestId,
      action: String(payload.prepareAction || 'play'),
      mediaTime: Number(payload.mediaTime) || 0,
      until: clockNow() + SEEK_PREPARE_TIMEOUT_MS + PLAY_LEAD_MAX_MS + 2000
    };
    state.ignoreRemoteStateUntil = state.remotePrepare.until;
    try {
      if (payload.videoUrl && payload.videoUrl !== state.loadedUrl) {
        await loadVideo(payload.videoUrl, { title: payload.title || '', broadcast: false });
      }
      await safePause();
      video.playbackRate = 1;
      const mediaTime = Number(payload.mediaTime) || 0;
      setText(els.syncStatus, 'Seeking to GM position...');
      const seekReady = await seekAndWait(mediaTime, SEEK_READY_TIMEOUT_MS);
      if (!seekReady) {
        await sendSessionPayload('playNotReady', {
          requestId,
          videoUrl: state.loadedUrl,
          videoId: state.videoId,
          mediaTime,
          status: 'notReady',
          reason: 'seek still buffering',
          rttMs: state.session && state.session.clock && state.session.clock.samples ? Math.round(state.session.clock.rttMs) : 0,
          clockSamples: state.session && state.session.clock ? state.session.clock.samples : 0
        }, payload.senderId || payload.controllerId || '*', { reliable: true });
        setText(els.syncStatus, 'Still buffering the GM seek position.');
        return;
      }
      await sendSessionPayload(state.playbackBlocked ? 'playNotReady' : 'playReady', {
        requestId,
        videoUrl: state.loadedUrl,
        videoId: state.videoId,
        mediaTime,
        status: state.playbackBlocked ? 'autoplayBlocked' : 'ready',
        rttMs: state.session && state.session.clock && state.session.clock.samples ? Math.round(state.session.clock.rttMs) : 0,
        clockSamples: state.session && state.session.clock ? state.session.clock.samples : 0
      }, payload.senderId || payload.controllerId || '*', { reliable: true });
      setText(els.syncStatus, state.playbackBlocked ? 'Prepared, but browser needs playback click.' : 'Ready for GM synced ' + (payload.prepareAction === 'seek' ? 'seek.' : 'start.'));
    } catch (error) {
      await sendSessionPayload('playNotReady', {
        requestId,
        videoUrl: state.loadedUrl,
        videoId: state.videoId,
        status: 'notReady',
        reason: error.message || 'prepare failed',
        rttMs: state.session && state.session.clock && state.session.clock.samples ? Math.round(state.session.clock.rttMs) : 0
      }, payload.senderId || payload.controllerId || '*', { reliable: true });
      setText(els.syncStatus, 'Could not prepare GM start: ' + error.message);
      log('Could not prepare synced start: ' + error.message, 'warn');
      state.remotePrepare = null;
    }
  }

  function handlePlayReady(payload) {
    const pending = state.pendingPlay;
    if (!pending || pending.requestId !== payload.requestId) return;
    const id = Sync.cleanId(payload.senderId);
    if (!id || !pending.targets.has(id)) return;
    pending.responses.set(id, {
      id,
      status: payload.status === 'autoplayBlocked' ? 'autoplayBlocked' : 'ready',
      rttMs: Number(payload.rttMs) || 0,
      seenAt: clockNow(),
      reason: payload.reason || ''
    });
    const readyCount = Array.from(pending.responses.values()).filter((response) => response.status === 'ready').length;
    const blockedCount = Array.from(pending.responses.values()).filter((response) => response.status === 'autoplayBlocked').length;
    setText(els.syncStatus, 'Preparing players... ready ' + readyCount + '/' + pending.targets.size + (blockedCount ? ', blocked ' + blockedCount : ''));
    updateControlUi();
    if (pending.responses.size >= pending.targets.size) {
      if (pending.action === 'seek' && pending.wasPaused) finishSeekOnly(pending.requestId);
      else finishCoordinatedPlay(pending.requestId);
    }
  }

  function handlePlayNotReady(payload) {
    const pending = state.pendingPlay;
    if (!pending || pending.requestId !== payload.requestId) return;
    const id = Sync.cleanId(payload.senderId);
    if (!id || !pending.targets.has(id)) return;
    pending.responses.set(id, {
      id,
      status: payload.status === 'autoplayBlocked' ? 'autoplayBlocked' : 'notReady',
      rttMs: Number(payload.rttMs) || 0,
      seenAt: clockNow(),
      reason: payload.reason || ''
    });
    updateControlUi();
    if (pending.responses.size >= pending.targets.size) {
      if (pending.action === 'seek' && pending.wasPaused) finishSeekOnly(pending.requestId);
      else finishCoordinatedPlay(pending.requestId);
    }
  }

  function sendControllerState(type, extra, options) {
    const opts = options || {};
    if (!state.session) return Promise.resolve(false);
    if (!canControl()) {
      setText(els.syncStatus, 'GM controls this session.');
      log('Control rejected: GM controls this session.', 'warn');
      return Promise.resolve(false);
    }
    state.session.becomeController(type);
    return state.session.sendState(type, currentSnapshot(extra), {
      leadMs: Number(opts.leadMs) || Number(state.settings.leadMs) || 750,
      reliable: opts.reliable === false ? false : type !== 'heartbeat'
    }).then(() => {
      updateControlUi();
      if (isGmUser()) sendGmSessionAnnounce();
      return true;
    }).catch((error) => {
      recordSendFailure(type, state.session ? state.session.channel : '', '*', error);
      log('Sync send failed: ' + error.message, 'error');
      return false;
    });
  }

  function scheduleRemoteApply(message) {
    const payload = message.payload || {};
    if (!state.settings.follow) {
      if (payload.type === 'heartbeat' || payload.type === 'sessionState') recordRemoteIgnored(payload.type, 'follow-disabled');
      return;
    }
    if (!payload.videoUrl && payload.type !== 'controlTaken') return;
    if ((payload.type === 'heartbeat' || payload.type === 'sessionState') && isRemoteStateSuppressed()) {
      recordRemoteIgnored(payload.type, 'suppressed-before-apply');
      return;
    }
    const delay = Math.max(0, Number(message.localEffectiveAt || clockNow()) - clockNow());
    payload._localEffectiveAt = Number(message.localEffectiveAt || clockNow());
    if (payload.type === 'heartbeat') {
      window.setTimeout(() => {
        if (isRemoteStateSuppressed()) {
          recordRemoteIgnored(payload.type, 'suppressed-at-apply');
          return;
        }
        applyRemoteMessage(payload).catch((error) => {
          log('Remote sync failed: ' + error.message, 'error');
        });
      }, Math.min(delay, 5000));
      return;
    }
    window.clearTimeout(state.pendingTimer);
    state.pendingTimer = window.setTimeout(() => {
      applyRemoteMessage(payload).catch((error) => {
        log('Remote sync failed: ' + error.message, 'error');
      });
    }, Math.min(delay, 5000));
  }

  function handleSessionMessage(message) {
    const payload = message && message.payload || {};
    if (payload.type === 'preparePlay') {
      handlePreparePlay(payload).catch((error) => {
        log('Prepare play failed: ' + error.message, 'error');
      });
      return;
    }
    if (payload.type === 'playReady') {
      handlePlayReady(payload);
      return;
    }
    if (payload.type === 'playNotReady') {
      handlePlayNotReady(payload);
      return;
    }
    scheduleRemoteApply(message);
  }

  async function applyRemoteMessage(payload) {
    const video = getVideo();
    if (!video) return;
    if ((payload.type === 'heartbeat' || payload.type === 'sessionState') && isRemoteStateSuppressed()) {
      recordRemoteIgnored(payload.type, 'suppressed-in-apply');
      return;
    }
    recordRemoteApplied(payload.type);
    state.applyingRemote = true;
    try {
      if (payload.videoUrl && payload.videoUrl !== state.loadedUrl) {
        await loadVideo(payload.videoUrl, { title: payload.title || '', broadcast: false });
      }
      if ((payload.type === 'play' || payload.type === 'seek') && state.remotePrepare) {
        const requestId = String(payload.requestId || '');
        if (!requestId || requestId === state.remotePrepare.requestId) {
          state.ignoreRemoteStateUntil = clockNow() + 1500;
          state.remotePrepare = null;
        }
      }

      const remoteTime = Number(payload.mediaTime) || 0;
      if (payload.type === 'loadVideo') {
        safeSeek(remoteTime);
        video.playbackRate = 1;
        await safePause();
      } else if (payload.type === 'play') {
        if (payload.scheduledStart) {
          const startTime = Number(payload.mediaTime) || 0;
          if (!isSeekReady(video, startTime)) {
            await seekAndWait(startTime, 1500);
          }
        } else {
          safeSeek(remoteTargetTime(payload));
        }
        video.playbackRate = Number(payload.playbackRate) || 1;
        state.remotePlayStartedAt = clockNow();
        await safePlay();
      } else if (payload.type === 'pause') {
        safeSeek(remoteTime);
        video.playbackRate = 1;
        state.remotePlayStartedAt = 0;
        await safePause();
      } else if (payload.type === 'stop') {
        safeSeek(0);
        video.playbackRate = 1;
        state.remotePlayStartedAt = 0;
        await safePause();
      } else if (payload.type === 'seek') {
        if (payload.paused) {
          await seekAndWait(remoteTime, SEEK_READY_TIMEOUT_MS);
          video.playbackRate = 1;
          state.remotePlayStartedAt = 0;
        } else {
          await seekAndWait(remoteTargetTime(payload), SEEK_READY_TIMEOUT_MS);
          video.playbackRate = Number(payload.playbackRate) || 1;
          state.remotePlayStartedAt = clockNow();
          await safePlay();
        }
      } else if (payload.type === 'heartbeat' || payload.type === 'sessionState') {
        if (!payload.paused && video.paused) {
          safeSeek(remoteTargetTime(payload));
          video.playbackRate = Number(payload.playbackRate) || 1;
          state.remotePlayStartedAt = clockNow();
          await safePlay();
        } else {
          correctDrift(payload);
        }
      } else if (payload.type === 'controlTaken') {
        updateControlUi();
      }
      setText(els.syncStatus, 'Synced from ' + (payload.controllerName || payload.senderName || 'controller'));
    } finally {
      state.applyingRemote = false;
      updateUi();
    }
  }

  function remoteTargetTime(payload) {
    const base = Number(payload.mediaTime) || 0;
    if (payload.paused) return base;
    const rate = Number(payload.playbackRate) || 1;
    const controllerNow = Number(payload.controllerNow) || clockNow();
    const effectiveAtController = Number(payload.effectiveAtController) || controllerNow;
    const localEffectiveAt = Number(payload._localEffectiveAt) || (state.session ? state.session.toLocalTime(effectiveAtController) : clockNow());
    const commandLeadMs = (payload.scheduledStart || payload.scheduledAction) ? 0 : Math.max(0, effectiveAtController - controllerNow);
    const elapsedAfterApplyMs = Math.max(0, clockNow() - localEffectiveAt);
    return base + ((commandLeadMs + elapsedAfterApplyMs) / 1000) * rate;
  }

  function desiredRemoteTime(payload) {
    return remoteTargetTime(payload);
  }

  function correctDrift(payload) {
    const video = getVideo();
    if (!video || !state.loadedUrl || payload.videoUrl !== state.loadedUrl) return;
    const wanted = remoteTargetTime(payload);
    const drift = wanted - (Number(video.currentTime) || 0);
    state.lastDriftSeconds = drift;
    recordDrift(drift);
    if (payload.paused) {
      if (Math.abs(drift) >= DRIFT_SOFT_SECONDS) {
        recordDriftCorrection('pausedSeek', { driftSeconds: drift });
        safeSeek(wanted);
      }
      video.playbackRate = 1;
      state.remotePlayStartedAt = 0;
      if (!video.paused) video.pause();
      return;
    }
    if (video.paused) return;
    const sinceRemotePlay = state.remotePlayStartedAt ? clockNow() - state.remotePlayStartedAt : Number.MAX_SAFE_INTEGER;
    const hardLimit = sinceRemotePlay < DRIFT_START_GRACE_MS ? DRIFT_START_HARD_SECONDS : DRIFT_HARD_SECONDS;
    const baseRate = Number(payload.playbackRate) || 1;
    if (Math.abs(drift) >= hardLimit) {
      recordDriftCorrection('hardSeek', { driftSeconds: drift, hardLimitSeconds: hardLimit });
      safeSeek(wanted);
      video.playbackRate = baseRate;
    } else if (Math.abs(drift) >= DRIFT_SOFT_SECONDS) {
      const absDrift = Math.abs(drift);
      const maxNudge = sinceRemotePlay < DRIFT_START_GRACE_MS ? 0.12 : 0.08;
      const nudge = Math.min(maxNudge, Math.max(0.02, absDrift * 0.45));
      recordDriftCorrection('rateNudge', { driftSeconds: drift, nudge });
      video.playbackRate = drift > 0 ? baseRate + nudge : Math.max(0.25, baseRate - nudge);
      window.setTimeout(() => {
        if (video && !video.paused) video.playbackRate = baseRate;
      }, sinceRemotePlay < DRIFT_START_GRACE_MS ? 650 : 900);
    } else if (Math.abs((Number(video.playbackRate) || 1) - baseRate) > 0.01) {
      video.playbackRate = baseRate;
    }
  }

  function safeSeek(seconds) {
    const video = getVideo();
    if (!video || !Number.isFinite(seconds)) return;
    try {
      video.currentTime = clampMediaTime(video, seconds);
      markPlaybackChanged();
    } catch (error) {
      // Seeking can fail before metadata is ready. Try once after metadata.
      video.addEventListener('loadedmetadata', function retry() {
        video.removeEventListener('loadedmetadata', retry);
        safeSeek(seconds);
      });
    }
  }

  function clampMediaTime(video, seconds) {
    const duration = Number(video && video.duration);
    const max = Number.isFinite(duration) && duration > 0 ? duration : Number.MAX_SAFE_INTEGER;
    return Math.max(0, Math.min(max, Number(seconds) || 0));
  }

  function isSeekReady(video, seconds) {
    if (!video || !Number.isFinite(seconds)) return false;
    const target = clampMediaTime(video, seconds);
    const current = Number(video.currentTime) || 0;
    return Math.abs(current - target) <= SEEK_READY_EPSILON_SECONDS
      && !video.seeking
      && Number(video.readyState || 0) >= 2;
  }

  function seekAndWait(seconds, timeoutMs) {
    const video = getVideo();
    if (!video || !Number.isFinite(seconds)) return Promise.resolve(false);
    const target = clampMediaTime(video, seconds);
    safeSeek(target);
    if (isSeekReady(video, target)) return Promise.resolve(true);
    return new Promise((resolve) => {
      let done = false;
      const events = ['seeked', 'canplay', 'canplaythrough', 'loadeddata', 'loadedmetadata', 'timeupdate'];
      const cleanup = () => {
        events.forEach((eventName) => video.removeEventListener(eventName, check));
        window.clearInterval(interval);
        window.clearTimeout(timer);
      };
      const finish = (ready) => {
        if (done) return;
        done = true;
        cleanup();
        resolve(!!ready);
      };
      const check = () => {
        if (isSeekReady(video, target)) finish(true);
      };
      events.forEach((eventName) => video.addEventListener(eventName, check));
      const interval = window.setInterval(check, 100);
      const timer = window.setTimeout(() => finish(isSeekReady(video, target)), Math.max(500, Number(timeoutMs) || SEEK_READY_TIMEOUT_MS));
      check();
    });
  }

  function seekIfNeeded(seconds, thresholdSeconds) {
    const video = getVideo();
    if (!video || !Number.isFinite(seconds)) return;
    const threshold = Number(thresholdSeconds) || 0.08;
    const current = Number(video.currentTime) || 0;
    if (Math.abs(current - seconds) >= threshold) safeSeek(seconds);
  }

  async function safePlay() {
    const video = getVideo();
    if (!video) return;
    try {
      await video.play();
      markPlaybackChanged();
      hideGesture();
    } catch (error) {
      showGesture();
      setText(els.syncStatus, 'Browser blocked autoplay. Click the playback button once.');
      log('Autoplay blocked; waiting for user gesture.', 'warn');
    }
  }

  async function safePause() {
    const video = getVideo();
    if (!video) return;
    video.pause();
    markPlaybackChanged();
  }

  function showGesture() {
    if (els.gestureBtn) els.gestureBtn.classList.remove('hidden');
    state.playbackBlocked = true;
    sendLobbyPresence();
  }

  function hideGesture() {
    if (els.gestureBtn) els.gestureBtn.classList.add('hidden');
    state.playbackBlocked = false;
    sendLobbyPresence();
  }

  async function handleLoadClick() {
    if (!canControl()) return;
    try {
      await loadVideo(els.videoUrlInput.value, { title: els.videoTitleInput.value, broadcast: true });
    } catch (error) {
      setOverlay('Could not load video', error.message, 'error');
      log(error.message, 'error');
    }
  }

  function handlePlayPause() {
    if (!canControl()) return;
    const video = getVideo();
    if (!state.loadedUrl) {
      handleLoadClick();
      return;
    }
    if (video.paused) {
      if (isGmUser()) {
        startCoordinatedPlay().catch((error) => {
          log('Coordinated start failed: ' + error.message, 'error');
          setText(els.syncStatus, 'Could not coordinate start: ' + error.message);
        });
      } else {
        safePlay();
        sendControllerState('play');
      }
    } else {
      cancelCoordinatedStart();
      const leadMs = computeGroupLeadMs();
      const mediaTime = (Number(video.currentTime) || 0) + (leadMs / 1000) * (Number(video.playbackRate) || 1);
      setPendingControllerAction('pause', leadMs);
      setText(els.syncStatus, 'Pausing in ' + (leadMs / 1000).toFixed(1) + 's');
      log('Scheduled synced pause in ' + Math.round(leadMs) + ' ms.');
      sendControllerState('pause', { mediaTime, paused: true }, { leadMs });
      window.clearTimeout(state.localStartTimer);
      state.localStartTimer = window.setTimeout(() => {
        state.localStartTimer = 0;
        safeSeek(mediaTime);
        safePause();
      }, leadMs);
    }
  }

  function handleStop() {
    if (!canControl()) return;
    cancelCoordinatedStart();
    const leadMs = computeGroupLeadMs();
    setPendingControllerAction('stop', leadMs);
    setText(els.syncStatus, 'Stopping in ' + (leadMs / 1000).toFixed(1) + 's');
    log('Scheduled synced stop in ' + Math.round(leadMs) + ' ms.');
    sendControllerState('stop', { mediaTime: 0, paused: true }, { leadMs });
    window.clearTimeout(state.localStartTimer);
    state.localStartTimer = window.setTimeout(() => {
      state.localStartTimer = 0;
      safeSeek(0);
      safePause();
    }, leadMs);
  }

  function handleSeekCommit() {
    if (!canControl()) return;
    cancelCoordinatedStart();
    const video = getVideo();
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
    const rawValue = state.timelinePendingValue !== '' ? state.timelinePendingValue : els.timeline.value;
    const wasPlaying = state.timelineScrubbing ? state.timelineWasPlaying : !video.paused;
    state.timelineScrubbing = false;
    state.timelinePendingValue = '';
    const next = (Number(rawValue) || 0) / 1000 * video.duration;
    if (isGmUser()) {
      startCoordinatedSeek(next, !wasPlaying).catch((error) => {
        log('Coordinated seek failed: ' + error.message, 'error');
        setText(els.syncStatus, 'Could not coordinate seek: ' + error.message);
      });
      return;
    }
    const leadMs = isGmUser() ? computeGroupLeadMs() : Number(state.settings.leadMs) || 750;
    setPendingControllerAction('seek', leadMs);
    setText(els.syncStatus, 'Seeking in ' + (leadMs / 1000).toFixed(1) + 's');
    log('Scheduled synced seek in ' + Math.round(leadMs) + ' ms.');
    sendControllerState('seek', { mediaTime: next, paused: !wasPlaying, scheduledAction: true }, { leadMs });
    window.clearTimeout(state.localStartTimer);
    state.localStartTimer = window.setTimeout(() => {
      state.localStartTimer = 0;
      safeSeek(next);
      if (wasPlaying) {
        state.remotePlayStartedAt = clockNow();
        safePlay();
      } else {
        safePause();
      }
    }, leadMs);
  }

  function updateTimelineFromInput() {
    const video = getVideo();
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
    if (!state.timelineScrubbing) {
      state.timelineWasPlaying = !video.paused;
      state.timelineScrubbing = true;
    }
    state.timelinePendingValue = els.timeline.value;
    const next = (Number(els.timeline.value) || 0) / 1000 * video.duration;
    setText(els.timeLabel, formatTime(next) + ' / ' + formatTime(video.duration));
  }

  function uiTimerIntervalMs() {
    const video = getVideo();
    if (state.timelineScrubbing || state.pendingPlay || state.pendingControllerAction || state.remotePrepare || state.applyingRemote) {
      return UI_ACTIVE_MS;
    }
    if (video && !video.paused) return UI_PLAYING_MS;
    return UI_IDLE_MS;
  }

  function shouldRunUiTimerUpdate() {
    const now = clockNow();
    const interval = uiTimerIntervalMs();
    if (state.lastUiTimerUpdateAt && now - state.lastUiTimerUpdateAt < interval) return false;
    state.lastUiTimerUpdateAt = now;
    return true;
  }

  function updateUi() {
    const video = getVideo();
    const timelineLocked = state.timelineScrubbing
      || (state.pendingPlay && state.pendingPlay.action === 'seek')
      || (state.remotePrepare && state.remotePrepare.action === 'seek');
    if (video && !timelineLocked && !els.timeline.matches(':active') && Number.isFinite(video.duration) && video.duration > 0) {
      els.timeline.value = String(Math.round((video.currentTime / video.duration) * 1000));
    }
    if (video) {
      setText(els.timeLabel, formatTime(video.currentTime) + ' / ' + (Number.isFinite(video.duration) ? formatTime(video.duration) : '--:--'));
      setText(els.playPauseBtn, video.paused ? 'Play' : 'Pause');
    }
    updateControlUi();
    updateVolumeUi();
    updateFullscreenUi();
  }

  function renderParticipants(snapshot, freshPeers) {
    if (!els.participantsList) return;
    const session = state.session;
    pruneLobbyClients();
    const peers = Array.isArray(freshPeers) ? freshPeers : [];
    const rowsById = new Map();
    rowsById.set(getSelfId(), {
      id: session ? session.senderId : 'self',
      name: getSelfName(),
      role: getSelfRole(),
      sessionId: state.settings.sessionId || '',
      status: isGmUser() ? 'gm' : localLobbyStatus(),
      seenAt: clockNow(),
      isSelf: true,
      isController: session ? session.controllerId === session.senderId : false
    });

    if (isGmUser()) {
      state.lobbyClients.forEach((client) => {
        rowsById.set(client.id, Object.assign({}, client, {
          isController: snapshot && client.id === snapshot.controllerId
        }));
      });
    }

    peers.forEach((peer) => {
      const existing = rowsById.get(peer.id) || {};
      rowsById.set(peer.id, Object.assign({}, existing, peer, {
        sessionId: existing.sessionId || state.settings.sessionId || '',
        status: existing.status || 'joined',
        isController: snapshot && peer.id === snapshot.controllerId
      }));
    });

    if (!isGmUser() && state.latestGmAnnounce && state.latestGmAnnounce.senderId) {
      const gmId = Sync.cleanId(state.latestGmAnnounce.senderId);
      if (gmId && !rowsById.has(gmId)) {
        rowsById.set(gmId, {
          id: gmId,
          name: state.latestGmAnnounce.senderName || state.latestGmAnnounce.controllerName || 'GM',
          role: 'gm',
          sessionId: state.latestGmAnnounce.sessionId,
          status: 'gm',
          seenAt: state.latestGmAnnounce.seenAt || clockNow(),
          isController: true
        });
      }
    }

    const rows = Array.from(rowsById.values()).sort((a, b) => {
      if (a.isSelf) return -1;
      if (b.isSelf) return 1;
      if (a.role === 'gm' && b.role !== 'gm') return -1;
      if (b.role === 'gm' && a.role !== 'gm') return 1;
      return String(a.name || '').localeCompare(String(b.name || ''));
    });

    setText(els.participantCount, String(rows.length));
    els.participantsList.innerHTML = rows.map((peer) => {
      const ageSeconds = Math.max(0, Math.round((clockNow() - Number(peer.seenAt || 0)) / 1000));
      const stale = !peer.isSelf && ageSeconds * 1000 > LOBBY_STALE_MS;
      const role = peer.role === 'gm' ? 'GM' : 'Player';
      const suffix = peer.isSelf ? 'you' : (ageSeconds <= 1 ? 'now' : ageSeconds + 's ago');
      const startStatus = pendingParticipantStatus(peer.id);
      const rawStatus = stale ? 'stale' : (startStatus || String(peer.status || (peer.isController ? 'controller' : 'joined')));
      const badge = peer.isController ? 'Controller'
        : rawStatus === 'autoplay-blocked' ? 'Autoplay blocked'
          : rawStatus === 'waiting-ready' ? 'Waiting'
            : rawStatus === 'ready' ? 'Ready'
              : rawStatus === 'late' ? 'Late'
                : rawStatus === 'waiting' ? 'Waiting'
                  : rawStatus === 'following' ? 'Following'
                    : rawStatus === 'stale' ? 'Stale'
                      : rawStatus === 'gm' ? 'GM'
                        : 'Joined';
      const classes = [
        'participant-row',
        peer.isController ? 'is-controller' : '',
        rawStatus === 'waiting' || rawStatus === 'waiting-ready' ? 'is-waiting' : '',
        rawStatus === 'ready' ? 'is-ready' : '',
        rawStatus === 'late' || rawStatus === 'autoplay-blocked' ? 'is-blocked' : '',
        stale ? 'is-stale' : ''
      ].filter(Boolean).join(' ');
      const badgeClass = [
        'participant-badge',
        peer.isController ? 'controller' : '',
        rawStatus === 'waiting' || rawStatus === 'waiting-ready' ? 'waiting' : '',
        rawStatus === 'ready' ? 'ready' : '',
        rawStatus === 'late' || rawStatus === 'autoplay-blocked' ? 'blocked' : ''
      ].filter(Boolean).join(' ');
      return [
        '<div class="' + classes + '">',
        '<div>',
        '<div class="participant-name">' + escapeHtml(peer.name || peer.id || 'Unknown') + '</div>',
        '<div class="participant-meta">' + escapeHtml(role + ' - ' + suffix + (peer.sessionId ? ' - ' + peer.sessionId : '')) + '</div>',
        '</div>',
        '<span class="' + badgeClass + '">' + escapeHtml(badge) + '</span>',
        '</div>'
      ].join('');
    }).join('');
  }

  function updateControlUi() {
    const session = state.session;
    if (!session) {
      setBusy('');
      return;
    }
    pruneLobbyClients();
    const snap = session.snapshot();
    const peers = snap.peers.filter((peer) => clockNow() - peer.seenAt < 15000);
    const gmManaged = isGmManagedSession();
    updateAppModeUi();
    const activeGameName = getActiveGameName();
    const mode = isGmUser()
      ? 'GM session active'
      : gmManaged
        ? (hasGmAnnouncement() || session.lockedToGm ? 'GM controlled' : 'GM managed')
        : 'Shared control';
    setText(els.modeLabel, mode);
    setText(els.controllerLabel, gmManaged
      ? (snap.controllerName || (activeGameName ? 'Waiting for GM' : 'Waiting'))
      : (snap.controllerName || (canControl() ? 'You can take control' : 'Waiting')));
    const activePeerIds = new Set(peers.map((peer) => Sync.cleanId(peer && peer.id)).filter(Boolean));
    state.lobbyClients.forEach((client, id) => {
      if (!client || clockNow() - Number(client.seenAt || 0) >= LOBBY_STALE_MS) return;
      const clean = Sync.cleanId(id || client.id);
      if (clean) activePeerIds.add(clean);
    });
    activePeerIds.delete(getSelfId());
    setText(els.peerLabel, String(activePeerIds.size));
    setText(els.latencyLabel, snap.clock.samples
      ? Math.round(snap.clock.rttMs) + ' ms RTT' + (snap.clock.quality ? ' / ' + snap.clock.quality : '')
      : '-');
    setText(els.driftLabel, state.lastDriftSeconds ? state.lastDriftSeconds.toFixed(2) + ' s' : '-');
    renderParticipants(snap, peers);
    const allowed = canControl();
    [els.playPauseBtn, els.stopBtn, els.loadBtn, els.takeControlBtn, els.timeline].forEach((button) => {
      if (button) button.disabled = !allowed;
    });
    if (els.resyncAllBtn) els.resyncAllBtn.disabled = !isGmUser();
    const pendingAction = pendingActionLabel();
    if (pendingAction) {
      setText(els.syncStatus, pendingAction);
    } else if (state.pendingPlay && isGmUser()) {
      const readyCount = Array.from(state.pendingPlay.responses.values()).filter((response) => response.status === 'ready').length;
      const blockedCount = Array.from(state.pendingPlay.responses.values()).filter((response) => response.status === 'autoplayBlocked').length;
      const total = state.pendingPlay.targets ? state.pendingPlay.targets.size : 0;
      setText(els.syncStatus, state.pendingPlay.started
        ? 'Starting synced playback...'
        : 'Preparing players... ready ' + readyCount + '/' + total + (blockedCount ? ', blocked ' + blockedCount : ''));
    } else if (isGmUser()) {
      setText(els.syncStatus, 'GM session active - players auto-join when they open Video Sync.');
    } else if (gmManaged) {
      setText(els.syncStatus, gmManagedStatusText());
    } else {
      setText(els.syncStatus, sharedControlStatusText());
    }
    const busyLabel = pendingAction
      ? pendingAction.replace(/ in .+$/, '')
      : state.pendingPlay
        ? (state.pendingPlay.action === 'seek' ? (state.pendingPlay.wasPaused ? 'Seeking' : 'Seeking') : 'Starting')
        : isRemotePrepareActive()
          ? 'Preparing'
          : state.applyingRemote
            ? 'Syncing'
            : '';
    setBusy(busyLabel);
    setText(els.topStatus, gmManaged && !isGmUser()
      ? (state.loadedTitle ? mode + ' - ' + state.loadedTitle : mode)
      : `${mode} - session ${state.settings.sessionId}`);
  }

  function buildShareLink() {
    const url = new URL(window.location.href);
    url.search = '';
    url.hash = '';
    url.searchParams.set('session', state.settings.sessionId);
    if (state.loadedUrl || els.videoUrlInput.value) {
      url.searchParams.set('video', state.loadedUrl || els.videoUrlInput.value);
    }
    if (state.loadedTitle || els.videoTitleInput.value) {
      url.searchParams.set('title', state.loadedTitle || els.videoTitleInput.value);
    }
    return url.toString();
  }

  async function shareToChat() {
    const title = state.loadedTitle || els.videoTitleInput.value || 'Shared video';
    const link = buildShareLink();
    const message = [
      'Vellum Video Sync',
      'Title: ' + title,
      'Session: ' + state.settings.sessionId,
      'Join: ' + link
    ].join('\n');
    try {
      await Bridge.sendChat(message, 'ALL');
      log('Shared session to chat.');
      Bridge.toast('Video session shared to chat');
    } catch (error) {
      log('Chat share failed: ' + error.message, 'error');
    }
  }

  async function copyShareLink() {
    const link = buildShareLink();
    try {
      await navigator.clipboard.writeText(link);
      Bridge.toast('Share link copied');
    } catch (error) {
      log('Could not copy link: ' + error.message, 'warn');
    }
  }

  function bindEvents() {
    els.loadBtn.addEventListener('click', handleLoadClick);
    els.playPauseBtn.addEventListener('click', handlePlayPause);
    els.stopBtn.addEventListener('click', handleStop);
    els.timeline.addEventListener('input', updateTimelineFromInput);
    els.timeline.addEventListener('change', handleSeekCommit);
    els.muteBtn.addEventListener('click', () => {
      state.settings.muted = !state.settings.muted;
      updateVolumeUi();
      saveSettings();
    });
    els.volumeInput.addEventListener('input', () => {
      state.settings.volume = Math.max(0, Math.min(1, (Number(els.volumeInput.value) || 0) / 100));
      if (state.settings.volume > 0) state.settings.muted = false;
      updateVolumeUi();
      saveSettings();
    });
    els.fullscreenBtn.addEventListener('click', toggleFullscreen);
    els.fullscreenExitBtn.addEventListener('click', toggleFullscreen);
    document.addEventListener('fullscreenchange', updateFullscreenUi);
    els.shareChatBtn.addEventListener('click', shareToChat);
    els.copyLinkBtn.addEventListener('click', copyShareLink);
    els.activityToggleBtn.addEventListener('click', () => {
      state.activityOpen = !state.activityOpen;
      updateActivityUi();
    });
    els.clearLogBtn.addEventListener('click', () => {
      els.logOutput.innerHTML = '';
      state.activityCount = 0;
      updateActivityUi();
    });
    els.resyncAllBtn.addEventListener('click', () => {
      if (!isGmUser()) return;
      sendGmSessionAnnounce({ force: true });
      if (state.session && state.loadedUrl) {
        state.session.sendState('sessionState', currentSnapshot(), {
          leadMs: Number(state.settings.leadMs) || 750
        }).catch(() => false);
      }
      setText(els.syncStatus, 'Resync sent to all Video Sync clients.');
      log('Resync all sent.');
    });
    els.takeControlBtn.addEventListener('click', () => {
      if (!state.session) return;
      state.session.becomeController('manual');
      sendControllerState('sessionState');
      log('You are now the controller.');
    });
    els.joinBtn.addEventListener('click', () => {
      joinSession(els.sessionInput.value);
    });
    els.newSessionBtn.addEventListener('click', () => {
      joinSession(Sync.makeSessionId());
    });
    els.leadSelect.addEventListener('change', () => {
      state.settings.leadMs = Number(els.leadSelect.value) || 750;
      saveSettings();
    });
    els.followInput.addEventListener('change', () => {
      state.settings.follow = !!els.followInput.checked;
      saveSettings();
      setText(els.syncStatus, state.settings.follow ? 'Following controller.' : 'Follow disabled locally.');
    });
    els.gestureBtn.addEventListener('click', () => {
      safePlay();
    });
    els.video.addEventListener('play', () => {
      hideGesture();
      updateUi();
    });
    els.video.addEventListener('pause', updateUi);
    els.video.addEventListener('timeupdate', updateUi);
    els.video.addEventListener('durationchange', updateUi);
    els.video.addEventListener('error', () => {
      const detail = describeMediaError(els.video.error, state.loadedUrl || els.video.currentSrc || els.video.src || '');
      setOverlay('Video error', detail, 'error');
      log(detail, 'error');
    });
    Bridge.on('relay', (eventData) => {
      if (handleLobbyRelay(eventData)) return;
      if (state.session) state.session.handleRelay(eventData);
    });
  }

  function joinSession(sessionId, options) {
    const opts = options || {};
    const next = Sync.cleanId(sessionId) || Sync.makeSessionId();
    state.settings.sessionId = next;
    if (els.sessionInput) els.sessionInput.value = next;
    if (state.session) {
      state.session.setSessionId(next);
    } else {
      createSession();
    }
    saveSettings();
    const label = opts.label || ('Joined session ' + next + '.');
    setText(els.syncStatus, label);
    log(label);
    state.session.hello();
    state.session.requestState();
    sendLobbyPresence();
    if (isGmUser()) sendGmSessionAnnounce({ force: !!opts.force });
    updateControlUi();
  }

  function createSession() {
    const identity = state.user.loginUsername || state.user.sessionName || state.user.playerName || ('viewer-' + Math.random().toString(36).slice(2, 8));
    state.session = new Sync.Session({
      bridge: Bridge,
      sessionId: state.settings.sessionId || Sync.makeSessionId(),
      senderId: identity,
      senderName: state.user.playerName || state.user.sessionName || identity,
      isGm: !!(state.user.isGM || state.user.isSL)
    });
    state.settings.sessionId = state.session.sessionId;
    if (els.sessionInput) els.sessionInput.value = state.settings.sessionId;
    state.session.on('message', handleSessionMessage);
    state.session.on('clock', updateControlUi);
    state.session.on('peerChanged', updateControlUi);
    state.session.on('controlChanged', updateControlUi);
    state.session.on('sessionChanged', updateControlUi);
    state.session.on('stateRequested', (request) => {
      if (!state.loadedUrl) return;
      if (!state.session.controllerId || state.session.controllerId === state.session.senderId || state.user.isGM || state.user.isSL) {
        state.session.sendState('sessionState', currentSnapshot(), {
          recipient: request.recipient || '*',
          leadMs: Number(state.settings.leadMs) || 750,
          reliable: true
        }).catch(() => false);
      }
    });
  }

  function startTimers() {
    state.heartbeatTimer = clearManagedInterval(state.heartbeatTimer, 'heartbeat-restarted');
    state.heartbeatTimer = managedInterval(() => {
      recordTimerTick('heartbeat');
      const video = getVideo();
      if (!state.session || !state.loadedUrl || !canControl() || !video || video.paused) return;
      if (state.pendingPlay || state.pendingControllerAction) return;
      if (!shouldSendHeartbeat()) return;
      state.session.sendState('heartbeat', currentSnapshot(), { leadMs: 0 }).catch(() => false);
    }, HEARTBEAT_MS, { label: 'Video heartbeat', policy: 'keep' });

    state.pingTimer = clearManagedInterval(state.pingTimer, 'ping-restarted');
    state.pingTimer = managedInterval(() => {
      recordTimerTick('ping');
      if (state.session) state.session.pingController();
    }, PING_MS, { label: 'Video controller ping', policy: 'keep' });

    state.presenceTimer = clearManagedInterval(state.presenceTimer, 'presence-restarted');
    state.presenceTimer = managedInterval(() => {
      recordTimerTick('presence');
      if (state.session) state.session.presence();
    }, PRESENCE_MS, { label: 'Video session presence', policy: 'keep' });

    state.lobbyTimer = clearManagedInterval(state.lobbyTimer, 'lobby-restarted');
    state.lobbyTimer = managedInterval(() => {
      recordTimerTick('lobby');
      sendLobbyPresence();
      pruneLobbyClients();
      updateControlUi();
    }, PRESENCE_MS, { label: 'Video lobby presence', policy: 'keep' });

    state.gmAnnounceTimer = clearManagedInterval(state.gmAnnounceTimer, 'gm-announce-restarted');
    state.gmAnnounceTimer = managedInterval(() => {
      recordTimerTick('gmAnnounce');
      if (isGmUser()) sendGmSessionAnnounce();
    }, PRESENCE_MS, { label: 'Video GM announce', policy: 'keep' });

    state.uiTimer = clearManagedInterval(state.uiTimer, 'ui-restarted');
    state.uiTimer = managedInterval(() => {
      if (!shouldRunUiTimerUpdate()) return;
      recordTimerTick('ui');
      updateUi();
    }, UI_TIMER_TICK_MS, { label: 'Video UI refresh', policy: 'pause' });
  }

  async function loadSettings() {
    const saved = await Bridge.storage.get(STORAGE_KEY);
    if (saved && typeof saved === 'object') {
      state.settings = Object.assign(state.settings, saved);
    }
    const params = new URLSearchParams(window.location.search || '');
    if (params.get('session')) state.settings.sessionId = Sync.cleanId(params.get('session'));
    if (params.get('video')) state.settings.videoUrl = params.get('video');
    if (params.get('title')) state.settings.videoTitle = params.get('title');
    if (!state.settings.sessionId) state.settings.sessionId = Sync.makeSessionId();
  }

  function applySettingsToUi() {
    els.sessionInput.value = state.settings.sessionId || '';
    els.videoUrlInput.value = state.settings.videoUrl || '';
    els.videoTitleInput.value = state.settings.videoTitle || '';
    els.leadSelect.value = String(state.settings.leadMs || 750);
    els.followInput.checked = state.settings.follow !== false;
    updateVolumeUi();
    updateFullscreenUi();
  }

  function saveSettings() {
    state.settings.videoUrl = state.loadedUrl || els.videoUrlInput.value || '';
    state.settings.videoTitle = state.loadedTitle || els.videoTitleInput.value || '';
    state.settings.leadMs = Number(els.leadSelect.value) || 750;
    state.settings.follow = !!els.followInput.checked;
    state.settings.volume = Math.max(0, Math.min(1, (Number(els.volumeInput.value) || 0) / 100));
    state.settings.muted = !!(getVideo() && getVideo().muted);
    Bridge.storage.set(STORAGE_KEY, Object.assign({}, state.settings));
  }

  function handleVideoHostResume(event) {
    const detail = event && event.detail && typeof event.detail === 'object'
      ? event.detail
      : {};
    const resumeId = String(detail.resumeId || '').trim();
    if (!resumeId || resumeId === state.lastResumeId) return;
    state.lastResumeId = resumeId;
    state.resumeCount += 1;

    window.clearTimeout(state.pendingTimer);
    state.pendingTimer = 0;
    cancelCoordinatedStart();
    state.remotePrepare = null;
    state.pendingControllerAction = null;
    state.ignoreRemoteStateUntil = 0;
    state.lastHeartbeatSentAt = 0;
    state.lastLobbyPresenceAt = 0;
    state.lastLobbyPresenceKey = '';
    state.lastGmAnnounceAt = 0;
    state.lastGmAnnounceKey = '';
    state.lobbyClients.clear();
    state.latestGmAnnounce = null;

    const work = [];
    if (state.session) {
      if (typeof state.session.resetAfterSuspension === 'function') {
        state.session.resetAfterSuspension();
      }
      state.session.hello();
      state.session.presence();
      state.session.requestState();
      const isController = state.session.controllerId === state.session.senderId || isGmUser();
      if (isController && state.loadedUrl) {
        work.push(state.session.sendState('sessionState', currentSnapshot(), {
          leadMs: Number(state.settings.leadMs) || 750
        }).catch(() => false));
      }
    }
    sendLobbyPresence();
    if (isGmUser()) sendGmSessionAnnounce({ force: true });
    updateControlUi();
    updateUi();
    setText(els.syncStatus, 'Connection resumed. Refreshing playback state...');

    Promise.all(work).then(() => {
      window.dispatchEvent(new CustomEvent('video-sync-resume-complete', {
        detail: { resumeId, resumeCount: state.resumeCount }
      }));
    });
  }

  async function boot() {
    collectElements();
    bindEvents();
    updateActivityUi();
    Bridge.setTitle('Vellum Video Sync');
    await loadSettings();
    applySettingsToUi();
    state.user = await Bridge.getUserInfo();
    if (typeof Bridge.subscribe === 'function') {
      await Bridge.subscribe(LOBBY_CHANNEL).catch(() => false);
    }
    createSession();
    startTimers();
    updateControlUi();
    setText(els.topStatus, 'Ready - build ' + BUILD);
    log('Ready. Session ' + state.settings.sessionId + '.');
    state.session.hello();
    state.session.requestState();
    sendLobbyPresence();
    if (isGmUser()) {
      sendGmSessionAnnounce({ force: true });
    } else {
      setText(els.syncStatus, defaultNonGmStatusText());
    }
    if (state.settings.videoUrl) {
      try {
        await loadVideo(state.settings.videoUrl, { title: state.settings.videoTitle, broadcast: false });
      } catch (error) {
        setText(els.videoStatus, error.message);
      }
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    boot().catch((error) => {
      console.error(error);
      setOverlay('Startup failed', error.message || String(error), 'error');
    });
  });
  window.addEventListener('vellum-app-resume', handleVideoHostResume);
})();
