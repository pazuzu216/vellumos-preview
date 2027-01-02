/*
 * VellumOS host bridge for Hyborisk T12.
 * Small app-owned wrapper around existing Vellum app host messages.
 */
const HostBridge = (function () {
  'use strict';

  let requestId = 0;
  const pending = new Map();
  const listeners = {};
  const REQUEST_TIMEOUT = 30000;
  const DICE_REQUEST_TIMEOUT = 180000;
  const SHEET_SYNC_REQUEST_TIMEOUT = 120000;
  const hostWindow = window.parent !== window ? window.parent : (window.opener || null);

  function nextRequestId() {
    requestId += 1;
    return `t12_${requestId}_${Date.now()}`;
  }

  function send(type, payload) {
    if (!hostWindow) return;
    hostWindow.postMessage(Object.assign({ type }, payload || {}), '*');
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
        reject(new Error(`Request timeout: ${type}`));
      }, timeoutMs || REQUEST_TIMEOUT);
      pending.set(id, { resolve, reject, timer });
      hostWindow.postMessage(Object.assign({ type, requestId: id }, payload || {}), '*');
    });
  }

  function requestWithRetry(type, payload, options) {
    const opts = options || {};
    const attempts = Math.max(1, Number(opts.attempts) || 2);
    const timeoutMs = Math.max(1000, Number(opts.timeoutMs) || REQUEST_TIMEOUT);
    const retryDelayMs = Math.max(0, Number(opts.retryDelayMs) || 350);

    function run(attempt) {
      return request(type, payload, timeoutMs).catch((error) => {
        const timedOut = /Request timeout:/i.test(String(error && error.message || error || ''));
        if (!timedOut || attempt >= attempts) throw error;
        return new Promise((resolve) => window.setTimeout(resolve, retryDelayMs * attempt))
          .then(() => run(attempt + 1));
      });
    }

    return run(1);
  }

  function handleMessage(event) {
    const data = event.data;
    if (!data || typeof data.type !== 'string') return;
    if (data.type.indexOf('coc-host-') !== 0) return;
    if (data.requestId && pending.has(data.requestId)) {
      const item = pending.get(data.requestId);
      pending.delete(data.requestId);
      window.clearTimeout(item.timer);
      if (data.type === 'coc-host-error') {
        item.reject(new Error(data.error || data.permission || data.capability || 'Host request failed'));
        return;
      }
      item.resolve(data);
      return;
    }
    emit(data.type.replace('coc-host-', ''), data);
  }

  function emit(type, data) {
    (listeners[type] || []).slice().forEach((callback) => {
      try {
        callback(data);
      } catch (error) {
        console.warn('[t12-host-bridge] listener failed', error);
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

  function rollDice(expression, playerName, rollOptions) {
    const payload = { expression };
    if (playerName) payload.playerName = playerName;
    if (rollOptions) {
      payload.rollOptions = rollOptions;
      if (rollOptions.characterName) payload.characterName = rollOptions.characterName;
    }
    return request('coc-app-dice-roll', payload, DICE_REQUEST_TIMEOUT).then((response) => {
      if (response.success !== false) return response;
      throw new Error(response.error || 'Dice roll failed');
    });
  }

  const storage = {
    get(key, timeoutMs) {
      return request('coc-app-storage-get', { key }, timeoutMs || 5000).then((response) => response.value !== undefined ? response.value : null);
    },
    set(key, value) {
      return request('coc-app-storage-set', { key, value }).then((response) => response.success !== false);
    },
    delete(key) {
      return request('coc-app-storage-delete', { key }).then((response) => response.success !== false);
    }
  };

  function decodeBase64Utf8(base64Text) {
    const raw = atob(String(base64Text || ''));
    const bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i += 1) bytes[i] = raw.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  const vfs = {
    read(canonicalPath, options) {
      const timeoutMs = Math.max(1000, Number(options && options.timeoutMs) || 300000);
      return request('coc-app-vfs-read', { canonicalPath }, timeoutMs).then((response) => {
        if (!response.success) throw new Error(response.error || 'VFS read failed');
        return {
          path: response.path || canonicalPath,
          canonicalPath: response.canonicalPath || canonicalPath,
          displayPath: response.displayPath || response.canonicalPath || canonicalPath,
          content: typeof response.content === 'string' ? decodeBase64Utf8(response.content) : '',
          metadata: response.metadata || null
        };
      });
    },
    readBase64(canonicalPath, options) {
      const timeoutMs = Math.max(1000, Number(options && options.timeoutMs) || 300000);
      return request('coc-app-vfs-read', { canonicalPath }, timeoutMs).then((response) => {
        if (!response.success) throw new Error(response.error || 'VFS read failed');
        return {
          path: response.path || canonicalPath,
          canonicalPath: response.canonicalPath || canonicalPath,
          displayPath: response.displayPath || response.canonicalPath || canonicalPath,
          base64: typeof response.content === 'string' ? response.content : '',
          metadata: response.metadata || null
        };
      });
    },
    write(canonicalPath, content, mimeType, options) {
      return request('coc-app-vfs-write', {
        canonicalPath,
        content: String(content == null ? '' : content),
        encoding: 'text',
        mimeType: mimeType || 'text/plain',
        options: options || {}
      }, 300000).then((response) => {
        if (!response.success) throw new Error(response.error || 'VFS write failed');
        return response;
      });
    },
    writeBase64(canonicalPath, base64Content, mimeType, options) {
      return request('coc-app-vfs-write', {
        canonicalPath,
        content: String(base64Content || ''),
        encoding: 'base64',
        mimeType: mimeType || 'application/octet-stream',
        options: options || {}
      }, 300000).then((response) => {
        if (!response.success) throw new Error(response.error || 'VFS write failed');
        return response;
      });
    },
    list(canonicalPath, options) {
      return request('coc-app-vfs-list', { canonicalPath, options: options || {} }, 300000).then((response) => {
        if (!response.success) throw new Error(response.error || 'VFS list failed');
        return Array.isArray(response.entries) ? response.entries : [];
      });
    },
    mkdir(canonicalPath, options) {
      return request('coc-app-vfs-mkdir', { canonicalPath, options: options || {} }, 300000).then((response) => {
        if (!response.success) throw new Error(response.error || 'VFS mkdir failed');
        return response;
      });
    },
    del(canonicalPath, options) {
      return request('coc-app-vfs-delete', { canonicalPath, options: options || {} }, 300000).then((response) => {
        if (!response.success) throw new Error(response.error || 'VFS delete failed');
        return response;
      });
    },
    quota() {
      return request('coc-app-vfs-quota', {}, 300000).then((response) => {
        if (!response.success) throw new Error(response.error || 'VFS quota failed');
        return {
          used: Number(response.used) || 0,
          limit: Number(response.limit) || 0,
          available: Number(response.available) || 0
        };
      });
    }
  };

  function getUserInfo() {
    return request('coc-app-get-user-info', {}, 5000);
  }

  function getPlayers(timeoutMs) {
    return requestWithRetry('coc-app-get-player-list', {}, {
      attempts: 2,
      timeoutMs: timeoutMs || 15000
    }).then((response) => {
      if (response.success === false) return [];
      return Array.isArray(response.players) ? response.players : [];
    });
  }

  function sendChat(message, recipient) {
    const payload = { message };
    if (recipient) payload.recipient = recipient;
    return request('coc-app-send-chat', payload, 10000).then((response) => {
      if (response.success !== false) return true;
      throw new Error(response.error || 'Chat failed');
    });
  }

  function relay(recipient, channel, payload, options) {
    const opts = options || {};
    return sync.publish(channel, payload, Object.assign({}, opts, {
      recipient: recipient || 'SL'
    })).then((response) => {
      if (response.success !== false) return true;
      throw new Error(response.error || 'Relay failed');
    });
  }

  const sync = {
    subscribe(channel) {
      return requestWithRetry('coc-app-sync-subscribe', { channel: channel || 'default' }, {
        attempts: 3,
        timeoutMs: 15000
      }).then((response) => response.success !== false);
    },
    unsubscribe(channel) {
      return request('coc-app-sync-unsubscribe', { channel: channel || 'default' }, 10000)
        .then((response) => response.success !== false);
    },
    publish(channel, payload, options) {
      const opts = options || {};
      return request('coc-app-sync-publish', {
        channel: channel || 'default',
        recipient: opts.recipient || '',
        recipients: Array.isArray(opts.recipients) ? opts.recipients : undefined,
        reliable: opts.reliable === true,
        messageVersion: opts.messageVersion == null
          ? undefined
          : Math.max(1, Math.floor(Number(opts.messageVersion) || 1)),
        messageId: opts.messageId || undefined,
        coalesceKey: opts.coalesceKey || undefined,
        coalesceMs: Math.max(0, Number(opts.coalesceMs) || 0),
        ttlMs: Math.max(0, Number(opts.ttlMs) || 0),
        fallback: opts.fallback === 'room' ? 'room' : undefined,
        payload: typeof payload === 'undefined' ? null : payload
      }, Math.max(20000, Number(opts.timeoutMs) || 0));
    },
    flush() {
      return request('coc-app-sync-flush', {}, 20000).then((response) => response.status || null);
    },
    getStatus() {
      return request('coc-app-sync-status', {}, 10000).then((response) => response.status || null);
    }
  };

  function subscribe(channel) {
    return Promise.all([
      requestWithRetry('coc-app-ipc-subscribe', { channel }, {
        attempts: 3,
        timeoutMs: 15000
      }),
      sync.subscribe(channel)
    ]);
  }

  function publish(channel, data) {
    return request('coc-app-ipc-publish', { channel, data }, 10000);
  }

  function syncSheet(sheetData, playerName, characterName, archive) {
    return request('coc-app-sync-sheet', {
      subDir: 'hyborisk-t12',
      system: 'hyborisk-t12',
      sheetData,
      playerName: playerName || '',
      characterName: characterName || '',
      archive: !!archive
    }, SHEET_SYNC_REQUEST_TIMEOUT).then((response) => {
      if (response.success !== false) return { path: response.path || '' };
      throw new Error(response.error || 'Sync failed');
    });
  }

  function fetchPlayerSheets(options) {
    const opts = options || {};
    const payload = { subDir: 'hyborisk-t12', system: 'hyborisk-t12' };
    if (opts.loginUsername) payload.loginUsername = opts.loginUsername;
    if (opts.sessionName) payload.sessionName = opts.sessionName;
    if (opts.playerName) payload.playerName = opts.playerName;
    if (Array.isArray(opts.targets)) payload.targets = opts.targets;
    return request('coc-app-fetch-player-sheets', payload, 30000).then((response) => {
      if (response.success === false) return [];
      return Array.isArray(response.players) ? response.players : [];
    }).catch(() => []);
  }

  function fileOpenDialog(options) {
    const opts = options || {};
    const payload = {
      recentApp: opts.recentApp || 'hyborisk-t12-sheet',
      title: opts.title || '',
      message: opts.message || '',
      accept: opts.accept || 'application/json,.json,.t12sheet',
      loadContent: opts.loadContent !== false,
      maxTextBytes: opts.maxTextBytes || 1024 * 1024
    };
    if (Object.prototype.hasOwnProperty.call(opts, 'allowFile')) payload.allowFile = opts.allowFile;
    if (Object.prototype.hasOwnProperty.call(opts, 'allowHome')) payload.allowHome = opts.allowHome;
    if (Object.prototype.hasOwnProperty.call(opts, 'allowServer')) payload.allowServer = opts.allowServer;
    if (Object.prototype.hasOwnProperty.call(opts, 'binary')) payload.binary = opts.binary;
    if (Object.prototype.hasOwnProperty.call(opts, 'maxBinaryBytes')) payload.maxBinaryBytes = opts.maxBinaryBytes;
    return request('coc-app-file-open', payload, 300000).then((response) => {
      if (response.success) return response;
      throw new Error(response.error || 'Open dialog failed');
    });
  }

  function fileSaveDialog(defaultFilename, content, options) {
    const opts = options || {};
    const payload = {
      defaultFilename: defaultFilename || 'hyborisk-t12.json',
      content: String(content == null ? '' : content),
      recentApp: opts.recentApp || 'hyborisk-t12-sheet',
      title: opts.title || '',
      message: opts.message || '',
      mimeType: opts.mimeType || 'application/json',
      rawText: true,
      allowDownload: true,
      allowHome: true,
      allowFile: true
    };
    if (opts.canCompress) payload.canCompress = true;
    if (Object.prototype.hasOwnProperty.call(opts, 'allowServer')) payload.allowServer = opts.allowServer;
    return request('coc-app-file-save', payload, 300000).then((response) => {
      if (response.success) return response;
      throw new Error(response.error || 'Save dialog failed');
    });
  }

  const brotli = {
    compress(text) {
      return request('coc-app-brotli-compress', { text: text || '' }, 15000).then((response) => {
        if (response.success) return response.base64;
        throw new Error(response.error || 'Brotli compress failed');
      });
    },
    decompress(base64) {
      return request('coc-app-brotli-decompress', { base64: base64 || '' }, 15000).then((response) => {
        if (response.success) return response.text || '';
        throw new Error(response.error || 'Brotli decompress failed');
      });
    }
  };

  function getDiceHistory(limit) {
    return requestWithRetry('coc-app-dice-history', { limit: limit || 50 }, {
      attempts: 2,
      timeoutMs: 15000
    }).then((response) => {
      if (response.success === false) return [];
      return Array.isArray(response.history) ? response.history : [];
    });
  }

  function subscribeDice() {
    return requestWithRetry('coc-app-dice-subscribe', {}, {
      attempts: 3,
      timeoutMs: 15000
    }).then((response) => response.success !== false);
  }

  function writeMdvcSuffixDetailed(text) {
    const startedAt = Date.now();
    return request('coc-app-mdvc-suffix', { text: String(text == null ? '' : text) }, 5000).then((response) => ({
      success: !!(response && response.success !== false),
      error: String(response && response.error || ''),
      endpoint: String(response && response.endpoint || ''),
      httpStatus: Math.max(0, Math.round(Number(response && response.httpStatus) || 0)),
      elapsedMs: Math.max(0, Math.round(Number(response && response.elapsedMs) || (Date.now() - startedAt)))
    })).catch((error) => ({
      success: false,
      error: String(error && error.message || 'HOST_BRIDGE_FAILED'),
      endpoint: '',
      httpStatus: 0,
      elapsedMs: Math.max(0, Date.now() - startedAt)
    }));
  }

  function writeMdvcSuffix(text) {
    return writeMdvcSuffixDetailed(text).then((result) => !!result.success);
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

  function reportTurnState(turn) {
    send('coc-app-turn-state', { turn: turn && typeof turn === 'object' ? turn : {} });
  }

  window.addEventListener('message', handleMessage);

  return {
    rollDice,
    storage,
    vfs,
    getUserInfo,
    getPlayers,
    sendChat,
    relay,
    sync,
    subscribe,
    publish,
    syncSheet,
    fetchPlayerSheets,
    brotli,
    fileDialog: { open: fileOpenDialog, save: fileSaveDialog },
    getDiceHistory,
    subscribeDice,
    writeMdvcSuffixDetailed,
    writeMdvcSuffix,
    setTitle,
    toast,
    reportTurnState,
    on,
    off
  };
})();

window.HostBridge = HostBridge;
