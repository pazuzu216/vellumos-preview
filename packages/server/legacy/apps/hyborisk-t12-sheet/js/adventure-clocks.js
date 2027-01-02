(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.SkokkAdventureClocks = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  var COLLECTION_ID = 'adventure-overlays';
  var OVERLAY_PREFIX = 'skokk-adventure-overlay-';
  var PRESETS = Object.freeze({
    '6': [6],
    '12': [12],
    '24': [12, 12],
    '60': [12, 12, 12, 12, 12],
    '144': [12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12]
  });

  function text(value, maxLength) {
    var clean = String(value == null ? '' : value).replace(/[\u0000-\u001f\u007f]+/g, ' ').trim();
    return clean.substring(0, Math.max(1, Number(maxLength) || 160));
  }

  function integer(value, fallback) {
    var number = Math.round(Number(value));
    return Number.isFinite(number) ? number : Number(fallback) || 0;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, Number(value) || 0));
  }

  function idPart(value, fallback) {
    var normalized = text(value, 96).replace(/[^a-zA-Z0-9_.:-]+/g, '-').replace(/^-+|-+$/g, '');
    return normalized || fallback || 'clock';
  }

  function color(value, fallback) {
    var raw = String(value || '').trim();
    if (/^#[0-9a-f]{3}$/i.test(raw)) raw = '#' + raw.slice(1).split('').map(function (part) { return part + part; }).join('');
    return /^#[0-9a-f]{6}$/i.test(raw) ? raw.toLowerCase() : fallback;
  }

  function presetDials(preset) {
    var source = PRESETS[String(preset || '')] || PRESETS['12'];
    return source.map(function (max, index) {
      return { id: 'dial-' + (index + 1), label: 'Skive ' + (index + 1), max: max };
    });
  }

  function normalizeDials(source) {
    var input = Array.isArray(source) ? source.slice(0, 12) : [];
    if (!input.length) input = presetDials('12');
    return input.map(function (dial, index) {
      var raw = dial && typeof dial === 'object' ? dial : { max: dial };
      return {
        id: idPart(raw.id, 'dial-' + (index + 1)),
        label: text(raw.label || ('Skive ' + (index + 1)), 80),
        max: clamp(integer(raw.max, 12), 1, 12)
      };
    });
  }

  function total(clock) {
    return normalizeDials(clock && clock.dials).reduce(function (sum, dial) { return sum + dial.max; }, 0);
  }

  function normalizeGraphicAsset(raw) {
    var source = raw && typeof raw === 'object' ? raw : {};
    return {
      url: text(source.url, 1024),
      assetPath: text(source.assetPath, 512),
      ownerLogin: text(source.ownerLogin, 80)
    };
  }

  function normalizeGraphic(raw) {
    var source = raw && typeof raw === 'object' ? raw : {};
    var legacyAsset = source.url || source.assetPath ? source : {};
    var pointer = normalizeGraphicAsset(source.pointer);
    pointer.rotationOffset = clamp(Number(source.pointer && source.pointer.rotationOffset) || 0, -360, 360);
    return {
      background: normalizeGraphicAsset(source.background || legacyAsset),
      pointer: pointer
    };
  }

  function normalizeClock(raw, index) {
    var source = raw && typeof raw === 'object' ? raw : {};
    var dials = normalizeDials(source.dials);
    var max = dials.reduce(function (sum, dial) { return sum + dial.max; }, 0);
    var preset = Object.keys(PRESETS).find(function (key) {
      var values = PRESETS[key];
      return values.length === dials.length && values.every(function (value, dialIndex) { return value === dials[dialIndex].max; });
    }) || 'custom';
    return {
      id: idPart(source.id, 'clock-' + (index + 1)),
      name: text(source.name, 96) || 'Ny klokke',
      adventureLabel: text(source.adventureLabel || source.adventure, 96),
      direction: String(source.direction || '').toLowerCase() === 'drain' ? 'drain' : 'fill',
      progress: clamp(integer(source.progress, 0), 0, max),
      preset: preset,
      dials: dials,
      mapVisible: source.mapVisible === true,
      archived: source.archived === true,
      completionText: text(source.completionText, 240),
      gmNote: text(source.gmNote, 800),
      filledColor: color(source.filledColor, '#c5662d'),
      emptyColor: color(source.emptyColor, '#31363a'),
      lineColor: color(source.lineColor, '#17191a'),
      panelColor: color(source.panelColor, '#25292b'),
      graphic: normalizeGraphic(source.graphic),
      order: Math.max(0, integer(source.order, index)),
      revision: Math.max(1, integer(source.revision, 1)),
      updatedAt: Math.max(0, Number(source.updatedAt) || Date.now())
    };
  }

  function normalizeStore(raw, gameId, controllerLogin) {
    var source = raw && typeof raw === 'object' ? raw : {};
    var clocks = (Array.isArray(source.clocks) ? source.clocks : []).slice(0, 12).map(normalizeClock);
    clocks.sort(function (a, b) { return a.order - b.order || a.name.localeCompare(b.name); });
    clocks.forEach(function (clock, index) { clock.order = index; });
    return {
      schema: 1,
      gameId: idPart(gameId || source.gameId, 'no-game'),
      controllerLogin: text(controllerLogin || source.controllerLogin, 80),
      revision: Math.max(0, integer(source.revision, 0)),
      updatedAt: Math.max(0, Number(source.updatedAt) || 0),
      clocks: clocks
    };
  }

  function createClock(options) {
    var opts = options || {};
    var now = Number(opts.now) || Date.now();
    var id = idPart(opts.id, 'clock-' + now.toString(36));
    return normalizeClock({
      id: id,
      name: opts.name || 'Ny klokke',
      adventureLabel: opts.adventureLabel || '',
      preset: String(opts.preset || '12'),
      dials: presetDials(opts.preset || '12'),
      direction: opts.direction || 'fill',
      mapVisible: false,
      revision: 1,
      updatedAt: now
    }, 0);
  }

  function setPreset(clock, preset) {
    var normalized = normalizeClock(clock, 0);
    var key = String(preset || '12');
    if (!PRESETS[key]) return normalized;
    normalized.dials = presetDials(key);
    normalized.preset = key;
    normalized.progress = clamp(normalized.progress, 0, total(normalized));
    return normalized;
  }

  function setDials(clock, dials) {
    var normalized = normalizeClock(clock, 0);
    normalized.dials = normalizeDials(dials);
    normalized.preset = 'custom';
    normalized.progress = clamp(normalized.progress, 0, total(normalized));
    return normalized;
  }

  function adjust(clock, delta) {
    var normalized = normalizeClock(clock, 0);
    normalized.progress = clamp(normalized.progress + integer(delta, 0), 0, total(normalized));
    return normalized;
  }

  function visualDials(clock) {
    var normalized = normalizeClock(clock, 0);
    var consumed = normalized.progress;
    return normalized.dials.map(function (dial) {
      var advanced = clamp(consumed, 0, dial.max);
      consumed -= advanced;
      return {
        id: dial.id,
        label: dial.label,
        max: dial.max,
        value: normalized.direction === 'drain' ? dial.max - advanced : advanced
      };
    });
  }

  function pointerPosition(clock) {
    var normalized = normalizeClock(clock, 0);
    var dials = visualDials(normalized);
    var remaining = normalized.progress;
    var activeIndex = 0;
    for (var index = 0; index < normalized.dials.length; index += 1) {
      activeIndex = index;
      if (remaining < normalized.dials[index].max || index === normalized.dials.length - 1) break;
      remaining -= normalized.dials[index].max;
    }
    if (normalized.progress >= total(normalized)) activeIndex = normalized.dials.length - 1;
    var dial = dials[activeIndex] || { value: 0, max: 1 };
    var angle = dial.max ? (dial.value % dial.max) / dial.max * 360 : 0;
    return { dialIndex: activeIndex, value: dial.value, max: dial.max, angle: angle };
  }

  function duplicateClock(clock, options) {
    var opts = options || {};
    var copy = normalizeClock(clock, 0);
    copy.id = idPart(opts.id, copy.id + '-copy-' + (Number(opts.now) || Date.now()).toString(36));
    copy.name = text(opts.name || (copy.name + ' kopi'), 96);
    copy.mapVisible = false;
    copy.archived = false;
    copy.revision = 1;
    copy.updatedAt = Number(opts.now) || Date.now();
    return copy;
  }

  function buildOverlay(clock, options) {
    var opts = options || {};
    var normalized = normalizeClock(clock, 0);
    var max = total(normalized);
    var dials = visualDials(normalized);
    var ringSize = Math.max(104, Math.min(236, 92 + dials.length * 12));
    var ringStep = dials.length > 1 ? Math.min(13, Math.max(8, (ringSize - 70) / dials.length)) : 0;
    var layerChildren = [];
    if (normalized.graphic.background.url) {
      layerChildren.push({
        type: 'image', id: 'background', src: normalized.graphic.background.url, alt: '', fit: 'cover',
        style: { width: ringSize, height: ringSize, borderRadius: 8, opacity: 0.72 }
      });
    }
    dials.forEach(function (dial, index) {
      layerChildren.push({
        type: 'ring', id: dial.id, label: dial.label, segments: dial.max, value: dial.value,
        size: Math.max(54, ringSize - index * ringStep), thickness: Math.max(6, Math.min(11, ringStep - 2 || 10)),
        gapDegrees: 3, startAngle: 0, filledColor: normalized.filledColor, emptyColor: normalized.emptyColor,
        lineColor: normalized.lineColor
      });
    });
    if (normalized.graphic.pointer.url) {
      var pointer = pointerPosition(normalized);
      layerChildren.push({
        type: 'image', id: 'pointer', src: normalized.graphic.pointer.url, alt: '', fit: 'contain',
        style: {
          width: Math.max(54, ringSize - 18), height: Math.max(54, ringSize - 18),
          rotation: pointer.angle + normalized.graphic.pointer.rotationOffset
        }
      });
    }
    var children = [
      { type: 'layer', id: 'visual', style: { width: ringSize, height: ringSize }, children: layerChildren }
    ];
    if (normalized.progress >= max && normalized.completionText) {
      children.push({ type: 'text', id: 'complete', variant: 'note', text: normalized.completionText, style: { color: '#f2c879', fontWeight: 'bold' } });
    } else if (normalized.adventureLabel) {
      children.push({ type: 'text', id: 'adventure', variant: 'label', text: normalized.adventureLabel, style: { color: '#d8c5a4' } });
    }
    children.push({
      type: 'row', id: 'controls', audience: 'gm', style: { justify: 'center', gap: 6 }, children: [
        { type: 'button', id: 'undo', label: '-1', actionId: 'adventure-clock.undo', audience: 'gm', context: { clockId: normalized.id } },
        { type: 'button', id: 'advance', label: '+1', actionId: 'adventure-clock.advance', audience: 'gm', context: { clockId: normalized.id } },
        { type: 'button', id: 'reset', label: '0', actionId: 'adventure-clock.reset', audience: 'gm', context: { clockId: normalized.id }, confirm: 'Nullstill klokken?' }
      ]
    });
    return {
      id: OVERLAY_PREFIX + normalized.id,
      revision: normalized.revision,
      title: normalized.name,
      subtitle: normalized.adventureLabel,
      text: normalized.progress + '/' + max,
      color: normalized.filledColor,
      frame: { xPct: Number(opts.xPct) || 62, yPct: Number(opts.yPct) || 12, width: Math.max(200, ringSize + 28), resizable: true, opacity: 0.96 },
      fallback: { title: normalized.name, text: normalized.progress + '/' + max },
      actions: [
        { id: 'adventure-clock.undo', label: 'Tilbake', audience: 'gm' },
        { id: 'adventure-clock.advance', label: 'Frem', audience: 'gm' },
        { id: 'adventure-clock.reset', label: 'Nullstill', audience: 'gm', confirm: 'Nullstill klokken?' }
      ],
      content: { type: 'stack', id: 'root', style: { align: 'center', gap: 7 }, children: children },
      updatedAt: normalized.updatedAt
    };
  }

  return Object.freeze({
    COLLECTION_ID: COLLECTION_ID,
    OVERLAY_PREFIX: OVERLAY_PREFIX,
    PRESETS: PRESETS,
    presetDials: presetDials,
    normalizeDials: normalizeDials,
    normalizeClock: normalizeClock,
    normalizeStore: normalizeStore,
    createClock: createClock,
    duplicateClock: duplicateClock,
    setPreset: setPreset,
    setDials: setDials,
    adjust: adjust,
    total: total,
    visualDials: visualDials,
    pointerPosition: pointerPosition,
    buildOverlay: buildOverlay
  });
});
