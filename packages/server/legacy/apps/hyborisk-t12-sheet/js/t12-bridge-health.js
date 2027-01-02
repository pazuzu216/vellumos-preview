(function () {
  'use strict';

  function createMonitor(deps) {
    const d = deps || {};
    const state = {
      dice: service('Dice'),
      relay: service('Relay'),
      chat: service('Chat'),
      sync: service('SL-sync'),
      queue: service('Kø'),
      lastBroadcastAt: 0,
      lastError: ''
    };

    function service(label) {
      return { label, status: 'unknown', detail: 'Ikke testet', at: 0 };
    }

    function noteDice(kind, status, error) {
      note('dice', status, labelDetail(kind, status, error));
    }

    function noteRelay(kind, status, error) {
      note('relay', status, labelDetail(kind, status, error));
    }

    function noteChat(kind, status, error) {
      note('chat', status, labelDetail(kind, status, error));
    }

    function noteSync(kind, status, error) {
      note('sync', status, labelDetail(kind, status, error));
    }

    function noteQueue(kind, status, error) {
      const size = d.queueSize ? d.queueSize() : 0;
      note('queue', status, `${labelDetail(kind, status, error)}${size ? ` (${size} venter)` : ''}`);
    }

    function noteBroadcast(label) {
      state.lastBroadcastAt = Date.now();
      if (label) state.dice.detail = `Broadcast: ${label}`;
      state.dice.status = 'ok';
      state.dice.at = Date.now();
      notify();
    }

    function note(serviceKey, status, detail) {
      const item = state[serviceKey];
      if (!item) return;
      item.status = normalizeStatus(status);
      item.detail = cleanText(detail || status || '');
      item.at = Date.now();
      if (item.status === 'error') state.lastError = item.detail;
      notify();
    }

    async function testConnection() {
      const bridge = d.bridge || null;
      if (!bridge) throw new Error('VellumOS bridge mangler.');
      noteDice('test', 'pending');
      noteRelay('test', 'pending');
      if (d.setStatus) d.setStatus('Tester Skokk-tilkobling...');
      const checks = [];
      if (typeof bridge.getDiceHistory === 'function') {
        checks.push(bridge.getDiceHistory(1).then(() => noteDice('history', 'ok')).catch((error) => noteDice('history', 'error', error)));
      }
      if (typeof bridge.getPlayers === 'function') {
        checks.push(bridge.getPlayers(3000).then(() => noteRelay('players', 'ok')).catch((error) => noteRelay('players', 'error', error)));
      }
      if (typeof bridge.subscribe === 'function') {
        checks.push(bridge.subscribe('hyborisk-t12-health-check').then(() => noteRelay('subscribe', 'ok')).catch((error) => noteRelay('subscribe', 'error', error)));
      }
      await Promise.allSettled(checks);
      const failed = [state.dice, state.relay].filter((item) => item.status === 'error');
      if (d.setStatus) d.setStatus(failed.length ? 'Skokk-tilkobling har feil. Se LOGG.' : 'Skokk-tilkobling OK.');
      if (d.render) d.render();
      return !failed.length;
    }

    function renderPanel() {
      refreshQueueStatus();
      const rows = ['dice', 'relay', 'chat', 'sync', 'queue'].map((key) => renderItem(state[key])).join('');
      const lastBroadcast = state.lastBroadcastAt ? formatTime(state.lastBroadcastAt) : 'ingen';
      return `<section class="t12-bridge-health-panel">
        <div class="t12-section-head"><h2>Tilkobling</h2><span>Siste dice broadcast: ${esc(lastBroadcast)}</span></div>
        <div class="t12-bridge-health-grid">${rows}</div>
        <div class="t12-bridge-health-actions">
          <button type="button" data-action="test-bridge-health">Test tilkobling</button>
          ${state.lastError ? `<span>${esc(state.lastError)}</span>` : ''}
        </div>
      </section>`;
    }

    function renderTray() {
      refreshQueueStatus();
      return [
        renderTrayItem('dice', 'D'),
        renderTrayItem('relay', 'R'),
        renderTrayItem('chat', 'C'),
        renderTrayItem('sync', 'S'),
        renderTrayItem('queue', 'Q')
      ].join('');
    }

    function refreshQueueStatus() {
      const size = d.queueSize ? d.queueSize() : 0;
      if (size) {
        state.queue.status = 'queued';
        state.queue.detail = `${size} venter`;
        state.queue.at = state.queue.at || Date.now();
      } else if (state.queue.status === 'unknown' || state.queue.status === 'queued') {
        state.queue.status = 'ok';
        state.queue.detail = 'Tom';
        state.queue.at = Date.now();
      }
    }

    function renderItem(item) {
      return `<div class="t12-bridge-health-item ${esc(item.status)}">
        <b>${esc(item.label)}</b>
        <span>${esc(statusLabel(item.status))}</span>
        <small>${esc(item.detail || '')}${item.at ? ` / ${esc(formatTime(item.at))}` : ''}</small>
      </div>`;
    }

    function renderTrayItem(key, glyph) {
      const item = state[key] || service(key);
      const tooltip = trayTooltip(key, item);
      const attr = esc(tooltip).replace(/\n/g, '&#10;');
      return `<button type="button" class="t12-bridge-tray-button ${esc(item.status)}" data-action="open-bridge-health" data-tooltip="${attr}" aria-label="${attr}">${esc(glyph)}</button>`;
    }

    function trayTooltip(key, item) {
      const lines = [
        `${item.label}: ${statusLabel(item.status)}`,
        item.detail || 'Ingen status ennå.'
      ];
      if (item.at) lines.push(`Sist: ${formatTime(item.at)}`);
      if (key === 'dice') lines.push(`Siste broadcast: ${state.lastBroadcastAt ? formatTime(state.lastBroadcastAt) : 'ingen'}`);
      if (key === 'queue') lines.push(`Kølengde: ${d.queueSize ? d.queueSize() : 0}`);
      if (state.lastError && (key === 'relay' || key === 'sync')) lines.push(`Feil: ${state.lastError}`);
      return lines.join('\n');
    }

    function labelDetail(kind, status, error) {
      const message = error && error.message ? error.message : String(error || '');
      if (message && status === 'error') return `${kind}: ${message}`;
      return kind || status || '';
    }

    function normalizeStatus(value) {
      if (value === 'ok' || value === 'pending' || value === 'queued' || value === 'warn' || value === 'error') return value;
      return value ? 'ok' : 'unknown';
    }

    function statusLabel(value) {
      return {
        ok: 'OK',
        pending: 'tester',
        queued: 'køet',
        warn: 'varsel',
        error: 'feil',
        unknown: 'ukjent'
      }[value] || value || 'ukjent';
    }

    function notify() {
      if (typeof d.onChange === 'function') d.onChange(state);
    }

    function cleanText(value) {
      return String(value || '').replace(/\s+/g, ' ').trim();
    }

    function esc(value) {
      if (d.esc) return d.esc(value);
      return String(value === undefined || value === null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function formatTime(value) {
      try {
        return new Date(value).toLocaleTimeString('nb-NO', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      } catch (_error) {
        return '';
      }
    }

    return {
      noteDice,
      noteRelay,
      noteChat,
      noteSync,
      noteQueue,
      noteBroadcast,
      testConnection,
      renderPanel,
      renderTray
    };
  }

  window.SkokkT12BridgeHealth = { createMonitor };
})();
