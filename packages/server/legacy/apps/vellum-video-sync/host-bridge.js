const VideoSyncHostBridge = (function () {
  'use strict';

  let requestId = 0;
  const pending = new Map();
  const listeners = {};
  const REQUEST_TIMEOUT = 15000;
  const hostWindow = window.parent !== window ? window.parent : (window.opener || null);

  function nextRequestId() {
    requestId += 1;
    return `video_sync_${requestId}_${Date.now()}`;
  }

  function metrics() {
    return window.__VellumVideoSyncMetrics || null;
  }

  function recordBridgePending() {
    const meter = metrics();
    if (meter && typeof meter.recordBridgePending === 'function') {
      meter.recordBridgePending(pending.size);
    }
  }

  function recordBridgeRelayRequest(info) {
    const meter = metrics();
    if (meter && typeof meter.recordBridgeRelayRequest === 'function') {
      meter.recordBridgeRelayRequest(info);
    }
  }

  function recordBridgeRelayAck(info) {
    const meter = metrics();
    if (meter && typeof meter.recordBridgeRelayAck === 'function') {
      meter.recordBridgeRelayAck(info);
    }
  }

  function recordBridgeRelayFailure(info) {
    const meter = metrics();
    if (meter && typeof meter.recordBridgeRelayFailure === 'function') {
      meter.recordBridgeRelayFailure(info);
    }
  }

  function emit(type, data) {
    (listeners[type] || []).slice().forEach((callback) => {
      try {
        callback(data);
      } catch (error) {
        console.warn('[video-sync-host] listener failed', error);
      }
    });
  }

  function on(type, callback) {
    listeners[type] = listeners[type] || [];
    listeners[type].push(callback);
  }

  function off(type, callback) {
    const list = listeners[type];
    if (!list) return;
    const index = list.indexOf(callback);
    if (index >= 0) list.splice(index, 1);
  }

  function send(type, payload) {
    if (!hostWindow) return false;
    hostWindow.postMessage(Object.assign({ type }, payload || {}), window.location.origin);
    return true;
  }

  function request(type, payload, timeoutMs) {
    return new Promise((resolve, reject) => {
      if (!hostWindow) {
        reject(new Error('No VellumOS host window'));
        return;
      }
      const id = nextRequestId();
      const timer = window.setTimeout(() => {
        pending.delete(id);
        recordBridgePending();
        reject(new Error(`Request timeout: ${type}`));
      }, timeoutMs || REQUEST_TIMEOUT);
      pending.set(id, { resolve, reject, timer });
      recordBridgePending();
      hostWindow.postMessage(Object.assign({ type, requestId: id }, payload || {}), window.location.origin);
    });
  }

  function handleMessage(event) {
    if (!hostWindow || event.source !== hostWindow || event.origin !== window.location.origin) return;
    const data = event.data;
    if (!data || typeof data.type !== 'string') return;
    if (data.type.indexOf('coc-host-') !== 0) return;

    if (data.requestId && pending.has(data.requestId)) {
      const item = pending.get(data.requestId);
      pending.delete(data.requestId);
      recordBridgePending();
      window.clearTimeout(item.timer);
      if (data.type === 'coc-host-error' || data.success === false) {
        item.reject(new Error(data.error || data.permission || data.capability || 'Host request failed'));
      } else {
        item.resolve(data);
      }
      return;
    }

    const eventType = data.type.replace('coc-host-', '');
    emit(eventType, data);
    if (eventType === 'relay-message') emit('relay', data);
    if (eventType === 'sync-message') {
      emit('relay', {
        type: 'coc-host-relay-message',
        channel: data.channel || '',
        payload: typeof data.payload === 'undefined' ? null : data.payload,
        from: data.from || '',
        fromLogin: data.fromLogin || '',
        reliability: data.reliability || null
      });
    }
  }

  function getUserInfo() {
    return request('coc-app-get-user-info', {}, 10000).catch(() => ({}));
  }

  function setTitle(title) {
    send('coc-app-setTitle', { title });
  }

  function toast(message, options) {
    send('coc-app-toast', {
      message,
      type: options && options.type || 'info',
      duration: options && options.duration || 3000
    });
  }

  function relay(recipient, channel, payload, options) {
    const opts = options || {};
    const target = recipient || '*';
    const relayChannel = channel || 'vellum-video-sync';
    const startedAt = Date.now();
    recordBridgeRelayRequest({
      recipient: target,
      channel: relayChannel,
      messageVersion: opts.messageVersion == null
        ? undefined
        : Math.max(1, Math.floor(Number(opts.messageVersion) || 1)),
      reliable: opts.reliable === true,
      payload: typeof payload === 'undefined' ? null : payload
    });
    return request('coc-app-sync-publish', {
      recipient: target,
      channel: relayChannel,
      payload: typeof payload === 'undefined' ? null : payload,
      reliable: opts.reliable === true,
      messageVersion: opts.messageVersion == null
        ? undefined
        : Math.max(1, Math.floor(Number(opts.messageVersion) || 1)),
      messageId: opts.messageId || undefined,
      coalesceKey: opts.coalesceKey || undefined,
      coalesceMs: Math.max(0, Number(opts.coalesceMs) || 0),
      ttlMs: Math.max(0, Number(opts.ttlMs) || 0)
    }, Math.max(20000, Number(opts.timeoutMs) || 0)).then((response) => {
      const success = response.success !== false;
      recordBridgeRelayAck({
        success,
        recipient: target,
        channel: relayChannel,
        reliable: opts.reliable === true,
        durationMs: Date.now() - startedAt
      });
      return success;
    }).catch((error) => {
      recordBridgeRelayFailure({
        error,
        recipient: target,
        channel: relayChannel,
        durationMs: Date.now() - startedAt
      });
      throw error;
    });
  }

  function subscribe(channel) {
    return request('coc-app-sync-subscribe', {
      channel: channel || 'vellum-video-sync'
    }, 15000).then((response) => response.success !== false);
  }

  function unsubscribe(channel) {
    return request('coc-app-sync-unsubscribe', {
      channel: channel || 'vellum-video-sync'
    }, 10000).then((response) => response.success !== false);
  }

  function sendChat(message, recipient) {
    return request('coc-app-send-chat', {
      message: String(message || ''),
      recipient: recipient || 'ALL'
    }, 10000).then((response) => response.success !== false);
  }

  const storage = {
    get(key) {
      return request('coc-app-storage-get', { key }, 10000)
        .then((response) => response.value !== undefined ? response.value : null)
        .catch(() => null);
    },
    set(key, value) {
      return request('coc-app-storage-set', { key, value }, 10000)
        .then((response) => response.success !== false)
        .catch(() => false);
    }
  };

  window.addEventListener('message', handleMessage);

  return {
    getUserInfo,
    setTitle,
    toast,
    relay,
    subscribe,
    unsubscribe,
    sendChat,
    storage,
    on,
    off
  };
})();

window.VideoSyncHostBridge = VideoSyncHostBridge;
