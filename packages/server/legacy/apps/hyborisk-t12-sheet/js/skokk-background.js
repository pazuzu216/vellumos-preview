(function () {
  'use strict';

  const VERSION = '0.2.67';
  const MAP_ASSET_URL = './assets/skokk-hyborian-map-bg.png?v=0.2.23';
  const FRAME_MS = 83;
  const DUST_FRAME_MS = 83;
  const ATMOSPHERE_MAX_FPS = 12;
  const MAX_DPR = 1.5;
  const DUST_SCALE = 0.46;
  const WIND_FIELD_COLS = 64;
  const WIND_FIELD_ROWS = 64;
  const WIND_FIELD_REFRESH_SEC = 0.75;
  const DUST_CONCENTRATION_COLS = 14;
  const DUST_CONCENTRATION_ROWS = 9;
  const MAP_AGING_TRACE_COUNT = 18;
  const MAP_AGING_MIN_PERIOD_SEC = 75;
  const MAP_AGING_MAX_PERIOD_SEC = 210;
  const MAP_AGING_FAST_MIN_PERIOD_SEC = 18;
  const MAP_AGING_FAST_MAX_PERIOD_SEC = 42;
  const MAP_AGING_ALPHA_MAX = 0.105;
  const PARCHMENT_SHIMMER_SLICE_PX = 30;
  const PARCHMENT_SHIMMER_MAX_OFFSET_PX = 0.85;
  const PARCHMENT_SHIMMER_ALPHA_RANGE = 0.045;
  const PARCHMENT_MICRO_SLICE_PX = 46;
  const PARCHMENT_MICRO_MAX_OFFSET_PX = 1.85;
  const PARCHMENT_MICRO_ALPHA = 0.062;
  const TORCH_GLOW_BASE_ALPHA = 0.34;
  const TORCH_DUST_ALPHA_BOOST = 1.15;
  const MAP_TONE_CLOUD_COUNT = 5;
  const MAP_TONE_CLOUD_ALPHA = 0.82;
  const MAP_TONE_CLOUD_SPEED_MULTIPLIER = 2.36;
  const MAP_TONE_CLOUD_FIELD_WIDTH_MULTIPLIER = 2.35;
  const MAP_TONE_CLOUD_FIELD_MAX_PX = 4096;
  const BURN_MARK_MIN_COUNT = 0;
  const BURN_MARK_MAX_COUNT = 0;
  const BURN_GROWTH_DURATION_MS = 4 * 60 * 60 * 1000;
  const BURN_FAST_GROWTH_DURATION_MS = 4 * 60 * 1000;
  const BURN_MARK_MAX_ALPHA = 1;
  const BURN_MARK_INITIAL_PROGRESS = 0.66;
  const DUST_EDGE_FADE_MARGIN_PX = 24;
  const DUST_MASS_FINE = 'fine';
  const DUST_MASS_GRAIN = 'grain';
  const DUST_MASS_HEAVY = 'heavy';
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lifecycleScope = window.VellumAppLifecycle
    ? window.VellumAppLifecycle.createScope('skokk-background')
    : null;

  let canvas = null;
  let ctx = null;
  let atmosphereCanvas = null;
  let atmosphereCtx = null;
  let baseMapCanvas = null;
  let baseMapCtx = null;
  let dustCanvas = null;
  let dustCtx = null;
  let mapImage = null;
  let mapAssetStarted = false;
  let mapAssetReady = false;
  let mapAssetFailed = false;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let dustWidth = 0;
  let dustHeight = 0;
  let frameTimer = 0;
  let scheduledFrame = null;
  let nextFrameAt = 0;
  let lastFrameCostMs = 0;
  let resizeTimer = 0;
  let startedAt = 0;
  let lastDustFrameTime = 0;
  let dust = [];
  let surfaceVeils = [];
  let highDust = [];
  let emberParticles = [];
  let windField = [];
  let windVectorField = [];
  let windVectorFieldTime = -Infinity;
  let dustPockets = [];
  let quietDustZones = [];
  let dustConcentrationGrid = [];
  let mapAgeTraces = [];
  let burnMarks = [];
  let cloudFields = [];
  const cloudTextureCache = new Map();
  let pulses = [];
  let baseMapRedrawCount = 0;
  let rngSeed = Math.floor(Math.random() * 0x7fffffff) || 1;
  let growthProgressOverride = null;

  function random() {
    rngSeed = (rngSeed * 48271) % 0x7fffffff;
    return rngSeed / 0x7fffffff;
  }

  function hashRandom(seed) {
    let value = Math.floor(seed || 1) % 0x7fffffff;
    value = (value * 48271) % 0x7fffffff;
    return value / 0x7fffffff;
  }

  function backgroundMode() {
    const query = window.location && window.location.search || '';
    if (/[?&]skokkBg=static\b/i.test(query)) return 'static';
    return 'map';
  }

  function fastDebugEnabled() {
    const query = window.location && window.location.search || '';
    return /[?&]skokkBgFast=1\b/i.test(query) || /[?&]skokkBgGrowth=fast\b/i.test(query);
  }

  function init() {
    if (canvas || !document.body) return;
    canvas = document.createElement('canvas');
    canvas.className = 't12-hyborian-bg t12-hyborian-map-base';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(canvas, document.body.firstChild);
    ctx = canvas.getContext('2d', { alpha: true });
    atmosphereCanvas = document.createElement('canvas');
    atmosphereCanvas.className = 't12-hyborian-atmosphere';
    atmosphereCanvas.setAttribute('aria-hidden', 'true');
    atmosphereCanvas.classList.add('t12-hyborian-page-atmosphere');
    const pageRoot = document.getElementById('page-root');
    if (pageRoot) pageRoot.insertBefore(atmosphereCanvas, pageRoot.firstChild);
    else document.body.insertBefore(atmosphereCanvas, canvas.nextSibling);
    atmosphereCtx = atmosphereCanvas.getContext('2d', { alpha: true });
    baseMapCanvas = document.createElement('canvas');
    baseMapCtx = baseMapCanvas.getContext('2d', { alpha: true });
    dustCanvas = document.createElement('canvas');
    dustCtx = dustCanvas.getContext('2d', { alpha: true });
    document.body.classList.add('t12-hyborian-pulp');
    document.body.classList.add('t12-hyborian-map');
    window.addEventListener('resize', scheduleResize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);
    startedAt = performance.now();
    loadMapAsset();
    resizeNow();
    if (!prefersReducedMotion && backgroundMode() !== 'static') startLoop();
  }

  function loadMapAsset() {
    if (mapAssetStarted) return;
    mapAssetStarted = true;
    if (typeof Image === 'undefined') {
      mapAssetFailed = true;
      return;
    }
    mapImage = new Image();
    const redraw = () => {
      drawBaseMap();
      drawVisibleBase();
      drawFrame(performance.now());
    };
    mapImage.onload = async () => {
      try {
        if (typeof mapImage.decode === 'function') await mapImage.decode();
      } catch (_) {
        mapImage.onerror();
        return;
      }
      mapAssetReady = true;
      mapAssetFailed = false;
      redraw();
    };
    mapImage.onerror = () => {
      mapAssetReady = false;
      mapAssetFailed = true;
      redraw();
    };
    mapImage.src = MAP_ASSET_URL;
  }

  function scheduleResize() {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resizeNow, 120);
  }

  function resizeNow(force = false) {
    if (!canvas || !ctx || !atmosphereCanvas || !atmosphereCtx || !baseMapCanvas || !baseMapCtx || !dustCanvas || !dustCtx) return;
    const requestedDpr = Math.min(MAX_DPR, Math.max(1, window.devicePixelRatio || 1));
    const nextDpr = window.VellumAppLifecycle && typeof window.VellumAppLifecycle.resolveDevicePixelRatio === 'function'
      ? window.VellumAppLifecycle.resolveDevicePixelRatio(requestedDpr)
      : requestedDpr;
    const pageRoot = document.getElementById('page-root');
    const pageRect = pageRoot && pageRoot.getBoundingClientRect ? pageRoot.getBoundingClientRect() : null;
    const nextWidth = Math.max(320, Math.ceil(pageRect && pageRect.width || window.innerWidth));
    const nextHeight = Math.max(320, Math.ceil(Math.max(window.innerHeight, pageRoot && pageRoot.scrollHeight || 0, pageRect && pageRect.height || 0)));
    if (!force && width === nextWidth && height === nextHeight && dpr === nextDpr) return;
    width = nextWidth;
    height = nextHeight;
    dpr = nextDpr;
    const pixelWidth = Math.ceil(width * dpr);
    const pixelHeight = Math.ceil(height * dpr);

    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    atmosphereCanvas.width = pixelWidth;
    atmosphereCanvas.height = pixelHeight;
    atmosphereCanvas.style.width = `${width}px`;
    atmosphereCanvas.style.height = `${height}px`;
    atmosphereCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    baseMapCanvas.width = pixelWidth;
    baseMapCanvas.height = pixelHeight;
    baseMapCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    dustWidth = Math.max(180, Math.ceil(width * DUST_SCALE));
    dustHeight = Math.max(180, Math.ceil(height * DUST_SCALE));
    dustCanvas.width = Math.ceil(dustWidth * dpr);
    dustCanvas.height = Math.ceil(dustHeight * dpr);
    dustCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    buildDustConcentration();
    buildDust();
    buildWindField();
    windVectorField = [];
    windVectorFieldTime = -Infinity;
    buildMapAgeTraces();
    buildBurnMarks();
    buildMapToneCloudBanks();
    lastDustFrameTime = 0;
    drawBaseMap();
    drawVisibleBase();
    drawFrame(performance.now());
  }

  function buildDust() {
    dust = [];
    surfaceVeils = [];
    highDust = [];
    emberParticles = [];
    const count = Math.max(28, Math.min(110, Math.round((width * height) / 18500)));
    for (let i = 0; i < count; i += 1) {
      const mote = {};
      respawnDustMote(mote, true);
      dust.push(mote);
    }
    const veilCount = Math.max(4, Math.min(8, Math.round(width / 260)));
    for (let i = 0; i < veilCount; i += 1) {
      const point = randomDustPoint(0.22);
      const concentration = sampleDustConcentration(point.x, point.y, 0);
      surfaceVeils.push({
        y: point.y,
        xOffset: point.x,
        phase: random() * Math.PI * 2,
        speed: 0.18 + random() * 0.34,
        thickness: 7 + concentration * 18 + random() * 9,
        alpha: (0.012 + random() * 0.022) * (0.5 + concentration),
        curve: 0.65 + random() * 1.15,
        depth: 0.32 + random() * 0.28,
        concentration
      });
    }
    const highCount = Math.max(8, Math.min(28, Math.round((width * height) / 52000)));
    for (let i = 0; i < highCount; i += 1) {
      const mote = {};
      respawnHighDustMote(mote, true);
      highDust.push(mote);
    }
    const emberCount = Math.max(5, Math.min(14, Math.round((width * height) / 115000)));
    for (let i = 0; i < emberCount; i += 1) {
      emberParticles.push({
        x: dustWidth * (0.045 + random() * 0.085),
        y: dustHeight * (0.12 + random() * 0.2),
        r: 0.35 + random() * 0.75,
        speed: 0.34 + random() * 0.85,
        phase: random() * Math.PI * 2,
        life: random(),
        alpha: 0.025 + random() * 0.06
      });
    }
  }

  function randomDustMassProfile() {
    const roll = random();
    if (roll < 0.48) {
      return {
        massClass: DUST_MASS_FINE,
        mass: 0.34 + random() * 0.2,
        radius: 0.16 + random() * 0.34,
        speedMul: 1.45 + random() * 0.75,
        trailMul: 0.92 + random() * 0.46,
        maxTravel: dustWidth * (0.42 + random() * 0.62),
        maxLife: 4.8 + random() * 7.4,
        fadeInSec: 0.18 + random() * 0.42
      };
    }
    if (roll < 0.84) {
      return {
        massClass: DUST_MASS_GRAIN,
        mass: 0.86 + random() * 0.55,
        radius: 0.28 + random() * 0.48,
        speedMul: 0.7 + random() * 0.45,
        trailMul: 0.36 + random() * 0.28,
        maxTravel: dustWidth * (0.15 + random() * 0.25),
        maxLife: 7 + random() * 12,
        fadeInSec: 0.45 + random() * 0.8
      };
    }
    return {
      massClass: DUST_MASS_HEAVY,
      mass: 1.7 + random() * 1.15,
      radius: 0.48 + random() * 0.52,
      speedMul: 0.2 + random() * 0.28,
      trailMul: 0.04 + random() * 0.12,
      maxTravel: 18 + random() * 58,
      maxLife: 9 + random() * 16,
      fadeInSec: 0.65 + random() * 1.1
    };
  }

  function respawnDustMote(mote, initial) {
    const profile = randomDustMassProfile();
    const point = randomDustPoint(profile.massClass === DUST_MASS_FINE ? 0.1 : 0.16);
    const concentration = sampleDustConcentration(point.x, point.y, 0);
    Object.assign(mote, {
      x: point.x,
      y: point.y,
      r: profile.radius,
      massClass: profile.massClass,
      mass: profile.mass,
      speed: 0.025 + random() * 0.075,
      speedMul: profile.speedMul,
      drift: 0.45 + random() * 0.9,
      phase: random() * Math.PI * 2,
      flutter: random() * Math.PI * 2,
      trail: (4 + random() * 12) * profile.trailMul,
      alpha: (0.035 + random() * 0.12) * (0.62 + concentration * 0.9),
      concentration,
      warm: random() > 0.36,
      age: initial ? random() * profile.maxLife * 0.55 : 0,
      traveled: initial ? random() * profile.maxTravel * 0.45 : 0,
      maxTravel: profile.maxTravel,
      maxLife: profile.maxLife,
      fadeInSec: profile.fadeInSec
    });
  }

  function respawnHighDustMote(mote, initial) {
    const point = randomDustPoint(0.08);
    const concentration = sampleDustConcentration(point.x, point.y, 0);
    Object.assign(mote, {
      x: point.x,
      y: point.y,
      r: 0.16 + random() * 0.38,
      massClass: DUST_MASS_FINE,
      mass: 0.32 + random() * 0.24,
      speed: 0.9 + random() * 1.85,
      speedMul: 1.1 + random() * 0.9,
      phase: random() * Math.PI * 2,
      flutter: random() * Math.PI * 2,
      alpha: (0.04 + random() * 0.11) * (0.7 + concentration * 0.75),
      concentration,
      trail: 11 + random() * 26,
      age: initial ? random() * 6 : 0,
      maxLife: 4.5 + random() * 7.5,
      fadeInSec: 0.2 + random() * 0.42
    });
  }

  function buildDustConcentration() {
    dustPockets = [
      { x: 0.04, y: 0.9, r: 0.33, strength: 1.15 },
      { x: 0.95, y: 0.88, r: 0.3, strength: 0.95 },
      { x: 0.07, y: 0.22, r: 0.22, strength: 0.55 },
      { x: 0.88, y: 0.18, r: 0.2, strength: 0.48 },
      { x: 0.24, y: 0.63, r: 0.24, strength: 0.62 },
      { x: 0.55, y: 0.8, r: 0.26, strength: 0.5 },
      { x: 0.72, y: 0.56, r: 0.25, strength: 0.58 }
    ];
    for (let i = 0; i < 5; i += 1) {
      dustPockets.push({
        x: 0.08 + random() * 0.84,
        y: 0.12 + random() * 0.8,
        r: 0.11 + random() * 0.18,
        strength: 0.18 + random() * 0.36
      });
    }
    quietDustZones = [
      { x: 0.5, y: 0.39, r: 0.28, strength: 0.82 },
      { x: 0.33, y: 0.2, r: 0.2, strength: 0.58 },
      { x: 0.78, y: 0.38, r: 0.22, strength: 0.62 },
      { x: 0.47, y: 0.63, r: 0.18, strength: 0.46 }
    ];
    dustConcentrationGrid = [];
    for (let y = 0; y < DUST_CONCENTRATION_ROWS; y += 1) {
      for (let x = 0; x < DUST_CONCENTRATION_COLS; x += 1) {
        const nx = (x + 0.5) / DUST_CONCENTRATION_COLS;
        const ny = (y + 0.5) / DUST_CONCENTRATION_ROWS;
        dustConcentrationGrid.push(sampleDustConcentration01(nx, ny, 0));
      }
    }
  }

  function randomDustPoint(minConcentration) {
    let best = { x: random() * dustWidth, y: random() * dustHeight, score: -1 };
    for (let attempt = 0; attempt < 24; attempt += 1) {
      const x = random() * dustWidth;
      const y = random() * dustHeight;
      const c = sampleDustConcentration(x, y, 0);
      if (c > best.score) best = { x, y, score: c };
      const acceptance = Math.pow(clamp(c, 0, 1), 1.35);
      if (c >= minConcentration && random() < acceptance) return { x, y };
    }
    return { x: best.x, y: best.y };
  }

  function buildWindField() {
    windField = [];
    for (let y = 0; y < WIND_FIELD_ROWS; y += 1) {
      for (let x = 0; x < WIND_FIELD_COLS; x += 1) {
        const n = hashRandom((x + 1) * 92821 + (y + 3) * 68917 + rngSeed);
        const n2 = hashRandom((x + 5) * 39119 + (y + 7) * 53197 + rngSeed * 0.37);
        windField.push({
          angle: -0.18 + (n - 0.5) * 1.9,
          strength: 0.54 + n2 * 0.82,
          phase: hashRandom((x + 11) * 19381 + (y + 17) * 77431 + rngSeed) * Math.PI * 2,
          phase2: hashRandom((x + 23) * 61703 + (y + 19) * 10709 + rngSeed) * Math.PI * 2
        });
      }
    }
  }

  function buildMapAgeTraces() {
    const fixed = [
      { type: 'label', label: 'AKKAD', x: 0.19, y: 0.28, angle: -0.08, size: 0.016, alpha: 0.032 },
      { type: 'label', label: 'SHEM', x: 0.62, y: 0.32, angle: 0.045, size: 0.014, alpha: 0.027 },
      { type: 'label', label: 'ZAM...', x: 0.72, y: 0.67, angle: -0.035, size: 0.013, alpha: 0.03 },
      { type: 'label', label: 'VANA', x: 0.31, y: 0.76, angle: 0.035, size: 0.012, alpha: 0.024 },
      {
        type: 'route',
        points: [[0.12, 0.58], [0.22, 0.53], [0.34, 0.56], [0.45, 0.49], [0.58, 0.52]],
        x: 0.35,
        y: 0.54,
        alpha: 0.027
      },
      {
        type: 'route',
        points: [[0.47, 0.73], [0.56, 0.68], [0.66, 0.71], [0.78, 0.65], [0.9, 0.67]],
        x: 0.68,
        y: 0.69,
        alpha: 0.024
      },
      { type: 'glyph', glyph: 'ruin', x: 0.28, y: 0.43, size: 0.017, alpha: 0.03 },
      { type: 'glyph', glyph: 'tower', x: 0.78, y: 0.24, size: 0.018, alpha: 0.025 },
      { type: 'glyph', glyph: 'ring', x: 0.51, y: 0.82, size: 0.016, alpha: 0.022 }
    ];

    mapAgeTraces = fixed.map((trace, index) => createMapAgeTrace(trace, index));
    while (mapAgeTraces.length < MAP_AGING_TRACE_COUNT) {
      const index = mapAgeTraces.length;
      const typeRoll = random();
      if (typeRoll < 0.36) {
        mapAgeTraces.push(createMapAgeTrace(randomAgingRouteTrace(), index));
      } else if (typeRoll < 0.72) {
        mapAgeTraces.push(createMapAgeTrace(randomAgingGlyphTrace(), index));
      } else {
        mapAgeTraces.push(createMapAgeTrace(randomAgingLabelTrace(), index));
      }
    }
  }

  function buildBurnMarks() {
    burnMarks = [];
  }

  function createBurnMark(mark, index) {
    const spots = [];
    const cracks = [];
    const spotCount = 14 + Math.floor(hashRandom(index * 23891 + 19) * 10);
    for (let i = 0; i < spotCount; i += 1) {
      const seed = (index + 1) * 99173 + (i + 3) * 5197;
      const a = hashRandom(seed * 0.71) * Math.PI * 2;
      const d = Math.pow(hashRandom(seed * 1.11), 0.58);
      spots.push({
        x: Math.cos(a) * d * (0.18 + hashRandom(seed * 1.41) * 0.62),
        y: Math.sin(a) * d * (0.12 + hashRandom(seed * 1.63) * 0.48),
        r: 0.012 + hashRandom(seed * 1.91) * 0.045,
        phase: hashRandom(seed * 2.37) * Math.PI * 2,
        delay: hashRandom(seed * 3.11) * 0.34
      });
    }
    const crackCount = 3 + Math.floor(hashRandom(index * 7717 + 43) * 4);
    for (let i = 0; i < crackCount; i += 1) {
      const seed = (index + 1) * 44357 + (i + 5) * 2389;
      cracks.push({
        angle: hashRandom(seed) * Math.PI * 2,
        start: 0.18 + hashRandom(seed * 1.7) * 0.24,
        length: 0.22 + hashRandom(seed * 2.3) * 0.42,
        bend: (hashRandom(seed * 3.1) - 0.5) * 0.42,
        alpha: 0.28 + hashRandom(seed * 4.1) * 0.34,
        delay: 0.18 + hashRandom(seed * 5.1) * 0.36
      });
    }
    return {
      ...mark,
      phase: hashRandom((index + 1) * 48221) * Math.PI * 2,
      edgeSeed: (index + 1) * 12457,
      holeSeed: (index + 1) * 66797 + 511,
      grainSeed: (index + 1) * 98137 + 173,
      spots,
      cracks
    };
  }

  function createMapAgeTrace(trace, index) {
    const minPeriod = fastDebugEnabled() ? MAP_AGING_FAST_MIN_PERIOD_SEC : MAP_AGING_MIN_PERIOD_SEC;
    const maxPeriod = fastDebugEnabled() ? MAP_AGING_FAST_MAX_PERIOD_SEC : MAP_AGING_MAX_PERIOD_SEC;
    const period = minPeriod + random() * (maxPeriod - minPeriod);
    return {
      ...trace,
      periodSec: period,
      phase: random() * Math.PI * 2 + index * 0.37,
      alpha: (trace.alpha || (0.017 + random() * 0.024)) * 1.18,
      size: trace.size || (0.012 + random() * 0.012),
      angle: trace.angle || ((random() - 0.5) * 0.18),
      flicker: 0.7 + random() * 0.55
    };
  }

  function randomAgingRouteTrace() {
    const startX = 0.12 + random() * 0.56;
    const startY = 0.18 + random() * 0.62;
    const count = 3 + Math.floor(random() * 4);
    const points = [];
    for (let i = 0; i < count; i += 1) {
      const p = count <= 1 ? 0 : i / (count - 1);
      points.push([
        clamp(startX + p * (0.18 + random() * 0.22) + Math.sin(p * Math.PI * 2 + random()) * 0.035, 0.06, 0.94),
        clamp(startY + Math.sin(p * Math.PI * 1.7 + random() * 2) * 0.07 + (random() - 0.5) * 0.035, 0.08, 0.92)
      ]);
    }
    const mid = points[Math.floor(points.length / 2)];
    return { type: 'route', points, x: mid[0], y: mid[1], alpha: 0.015 + random() * 0.018 };
  }

  function randomAgingGlyphTrace() {
    const glyphs = ['ruin', 'tower', 'ring'];
    return {
      type: 'glyph',
      glyph: glyphs[Math.floor(random() * glyphs.length)],
      x: 0.1 + random() * 0.8,
      y: 0.12 + random() * 0.76,
      size: 0.011 + random() * 0.012,
      alpha: 0.016 + random() * 0.018
    };
  }

  function randomAgingLabelTrace() {
    const labels = ['KESH', 'KOTH', 'TUR...', 'NEM', 'PUNT', 'SARN', 'KARA'];
    return {
      type: 'label',
      label: labels[Math.floor(random() * labels.length)],
      x: 0.1 + random() * 0.78,
      y: 0.16 + random() * 0.72,
      size: 0.01 + random() * 0.006,
      angle: (random() - 0.5) * 0.16,
      alpha: 0.013 + random() * 0.018
    };
  }

  function drawBaseMap() {
    const g = baseMapCtx;
    baseMapRedrawCount += 1;
    g.clearRect(0, 0, width, height);
    if (mapAssetReady && mapImage) {
      drawRealisticMapAsset(g);
      drawMapSurfaceAging(g);
      softenMapGridLines(g);
      drawMapEdgeWear(g);
      return;
    }
    if (mapAssetFailed) {
      drawProceduralFallbackMap(g);
      drawMapEdgeWear(g);
    } else {
      // Do not rasterize a detailed fallback just to discard it when the image arrives.
      g.fillStyle = '#d7ba7c';
      g.fillRect(0, 0, width, height);
    }
  }

  function drawRealisticMapAsset(g) {
    const iw = mapImage.naturalWidth || mapImage.width || 1;
    const ih = mapImage.naturalHeight || mapImage.height || 1;
    const crop = coverImageRect(iw, ih, width, height);
    g.fillStyle = '#7e5630';
    g.fillRect(0, 0, width, height);
    g.drawImage(mapImage, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, width, height);
  }

  function coverImageRect(imageWidth, imageHeight, targetWidth, targetHeight) {
    const imageRatio = imageWidth / Math.max(1, imageHeight);
    const targetRatio = targetWidth / Math.max(1, targetHeight);
    if (imageRatio > targetRatio) {
      const sw = imageHeight * targetRatio;
      return { sx: (imageWidth - sw) * 0.5, sy: 0, sw, sh: imageHeight };
    }
    const sh = imageWidth / Math.max(0.001, targetRatio);
    return { sx: 0, sy: (imageHeight - sh) * 0.5, sw: imageWidth, sh };
  }

  function drawMapSurfaceAging(g) {
    g.save();
    g.globalCompositeOperation = 'source-over';
    const shade = g.createLinearGradient(0, 0, width, height);
    shade.addColorStop(0, 'rgba(67, 34, 12, .05)');
    shade.addColorStop(0.5, 'rgba(83, 48, 16, .015)');
    shade.addColorStop(1, 'rgba(56, 25, 8, .09)');
    g.fillStyle = shade;
    g.fillRect(0, 0, width, height);
    for (let i = 0; i < 24; i += 1) {
      const x = random() * width;
      const y = random() * height;
      const r = 90 + random() * 280;
      const stain = g.createRadialGradient(x, y, 0, x, y, r);
      stain.addColorStop(0, `rgba(58, 42, 18, ${0.018 + random() * 0.035})`);
      stain.addColorStop(1, 'rgba(58, 42, 18, 0)');
      g.fillStyle = stain;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.restore();

    g.save();
    g.globalCompositeOperation = 'source-over';
    const sunBleach = g.createRadialGradient(width * 0.52, height * 0.38, 0, width * 0.52, height * 0.38, Math.max(width, height) * 0.62);
    sunBleach.addColorStop(0, 'rgba(255, 228, 163, .075)');
    sunBleach.addColorStop(0.62, 'rgba(255, 228, 163, .025)');
    sunBleach.addColorStop(1, 'rgba(255, 228, 163, 0)');
    g.fillStyle = sunBleach;
    g.fillRect(0, 0, width, height);
    g.restore();
  }

  function softenMapGridLines(g) {
    if (!baseMapCanvas || width <= 0 || height <= 0 || typeof document === 'undefined') return;
    const scale = 0.16;
    const softW = Math.max(160, Math.ceil(width * scale));
    const softH = Math.max(120, Math.ceil(height * scale));
    const soft = document.createElement('canvas');
    soft.width = softW;
    soft.height = softH;
    const softCtx = soft.getContext('2d', { alpha: false });
    if (!softCtx) return;
    softCtx.imageSmoothingEnabled = true;
    softCtx.imageSmoothingQuality = 'high';
    softCtx.drawImage(baseMapCanvas, 0, 0, width, height, 0, 0, softW, softH);

    g.save();
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 0.48;
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.drawImage(soft, 0, 0, softW, softH, 0, 0, width, height);
    g.globalAlpha = 1;
    g.fillStyle = 'rgba(226, 202, 150, .13)';
    g.fillRect(0, 0, width, height);
    g.restore();
  }

  function drawProceduralFallbackMap(g) {
    drawParchment(g);
    drawLeatherStains(g);
    drawMapInk(g);
  }

  function drawVisibleBase() {
    if (!ctx || !baseMapCanvas) return;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(baseMapCanvas, 0, 0, width, height);
  }

  function drawParchment(g) {
    const base = g.createLinearGradient(0, 0, width, height);
    base.addColorStop(0, '#dac18d');
    base.addColorStop(0.28, '#ead6a8');
    base.addColorStop(0.56, '#c89f66');
    base.addColorStop(1, '#b78349');
    g.fillStyle = base;
    g.fillRect(0, 0, width, height);

    g.save();
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 170; i += 1) {
      const x = random() * width;
      const y = random() * height;
      const r = 18 + random() * 150;
      const stain = g.createRadialGradient(x, y, 0, x, y, r);
      const tint = random() > 0.55 ? '76, 48, 22' : '92, 83, 50';
      stain.addColorStop(0, `rgba(${tint}, ${0.035 + random() * 0.08})`);
      stain.addColorStop(1, `rgba(${tint}, 0)`);
      g.fillStyle = stain;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.restore();

    g.save();
    g.globalCompositeOperation = 'screen';
    for (let i = 0; i < 1300; i += 1) {
      const x = random() * width;
      const y = random() * height;
      const a = 0.018 + random() * 0.038;
      g.fillStyle = `rgba(255, 239, 191, ${a})`;
      g.fillRect(x, y, 1 + random() * 1.5, 1);
    }
    g.restore();

    g.save();
    g.globalCompositeOperation = 'source-over';
    g.strokeStyle = 'rgba(62, 42, 21, .055)';
    g.lineWidth = 1;
    for (let y = -20; y < height + 20; y += 18 + random() * 12) {
      g.beginPath();
      g.moveTo(0, y + Math.sin(y * 0.04) * 5);
      for (let x = 0; x <= width; x += 50) {
        g.lineTo(x, y + Math.sin(x * 0.012 + y * 0.05) * 5);
      }
      g.stroke();
    }
    g.restore();
  }

  function drawLeatherStains(g) {
    g.save();
    g.globalCompositeOperation = 'source-over';
    const stainCount = Math.max(12, Math.round(width / 90));
    for (let i = 0; i < stainCount; i += 1) {
      const x = random() * width;
      const y = random() * height;
      const rx = 80 + random() * 260;
      const ry = 38 + random() * 150;
      const a = random() * Math.PI;
      const color = random() > 0.5 ? 'rgba(78, 72, 42, .07)' : 'rgba(104, 48, 22, .06)';
      g.save();
      g.translate(x, y);
      g.rotate(a);
      const grd = g.createRadialGradient(0, 0, 0, 0, 0, Math.max(rx, ry));
      grd.addColorStop(0, color);
      grd.addColorStop(0.64, color.replace(/[\d.]+\)$/, '.025)'));
      grd.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = grd;
      g.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry));
      g.beginPath();
      g.arc(0, 0, Math.max(rx, ry), 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    g.restore();
  }

  function drawMapInk(g) {
    g.save();
    g.globalCompositeOperation = 'multiply';
    drawCoastlines(g);
    drawRivers(g);
    drawMountainRanges(g);
    drawTradeRoutes(g);
    drawRuins(g);
    drawFadedNames(g);
    g.restore();
  }

  function drawCoastlines(g) {
    const paths = [
      { x: width * 0.14, y: height * 0.14, h: height * 0.82, amp: width * 0.055, seed: 114 },
      { x: width * 0.82, y: height * 0.05, h: height * 0.62, amp: width * 0.046, seed: 429 },
      { x: width * 0.5, y: height * 0.68, h: height * 0.25, amp: width * 0.11, seed: 773 }
    ];
    paths.forEach((path, index) => {
      g.strokeStyle = index === 2 ? 'rgba(50, 34, 17, .16)' : 'rgba(47, 31, 15, .2)';
      g.lineWidth = 1.2;
      g.beginPath();
      for (let i = 0; i <= 64; i += 1) {
        const p = i / 64;
        const y = path.y + path.h * p;
        const x = path.x + Math.sin(p * 9 + path.seed) * path.amp + Math.sin(p * 27 + path.seed) * path.amp * 0.34;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
      g.strokeStyle = 'rgba(255, 235, 180, .08)';
      g.lineWidth = 3.8;
      g.stroke();
    });
  }

  function drawRivers(g) {
    const rivers = [
      { sx: 0.3, sy: 0.16, ex: 0.57, ey: 0.58, seed: 21 },
      { sx: 0.67, sy: 0.13, ex: 0.5, ey: 0.77, seed: 64 },
      { sx: 0.23, sy: 0.77, ex: 0.42, ey: 0.46, seed: 91 }
    ];
    rivers.forEach((river) => {
      g.strokeStyle = 'rgba(42, 73, 76, .18)';
      g.lineWidth = 1;
      g.beginPath();
      for (let i = 0; i <= 26; i += 1) {
        const p = i / 26;
        const x = width * (river.sx + (river.ex - river.sx) * p) + Math.sin(p * 12 + river.seed) * 22;
        const y = height * (river.sy + (river.ey - river.sy) * p) + Math.cos(p * 10 + river.seed) * 16;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
    });
  }

  function drawMountainRanges(g) {
    const ranges = [
      { x: 0.24, y: 0.27, count: 14, angle: -0.2, spread: 34 },
      { x: 0.55, y: 0.23, count: 11, angle: 0.26, spread: 38 },
      { x: 0.69, y: 0.64, count: 13, angle: -0.12, spread: 35 },
      { x: 0.38, y: 0.72, count: 8, angle: 0.12, spread: 31 }
    ];
    ranges.forEach((range) => {
      for (let i = 0; i < range.count; i += 1) {
        const x = width * range.x + Math.cos(range.angle) * range.spread * i + (random() - 0.5) * 18;
        const y = height * range.y + Math.sin(range.angle) * range.spread * i + (random() - 0.5) * 28;
        drawMountain(g, x, y, 9 + random() * 10);
      }
    });
  }

  function drawMountain(g, x, y, size) {
    g.strokeStyle = 'rgba(45, 29, 13, .23)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x - size, y + size * 0.55);
    g.lineTo(x, y - size * 0.75);
    g.lineTo(x + size, y + size * 0.55);
    g.moveTo(x - size * 0.36, y + size * 0.08);
    g.lineTo(x, y - size * 0.26);
    g.lineTo(x + size * 0.28, y + size * 0.12);
    g.stroke();
  }

  function drawTradeRoutes(g) {
    g.save();
    g.setLineDash([5, 8]);
    g.strokeStyle = 'rgba(70, 39, 16, .18)';
    g.lineWidth = 1;
    const routes = [
      [[0.18, 0.55], [0.34, 0.41], [0.55, 0.47], [0.75, 0.33]],
      [[0.24, 0.78], [0.45, 0.72], [0.63, 0.58], [0.82, 0.66]],
      [[0.37, 0.18], [0.49, 0.32], [0.55, 0.49], [0.58, 0.7]]
    ];
    routes.forEach((route) => {
      g.beginPath();
      route.forEach(([px, py], index) => {
        const x = width * px;
        const y = height * py;
        if (index === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      });
      g.stroke();
    });
    g.restore();
  }

  function drawRuins(g) {
    const count = Math.max(10, Math.round(width / 130));
    for (let i = 0; i < count; i += 1) {
      const x = width * (0.18 + random() * 0.66);
      const y = height * (0.14 + random() * 0.72);
      const s = 5 + random() * 8;
      g.strokeStyle = 'rgba(53, 31, 14, .19)';
      g.lineWidth = 1;
      g.strokeRect(x - s, y - s, s * 2, s * 2);
      g.beginPath();
      g.moveTo(x - s * 1.3, y + s * 1.2);
      g.lineTo(x + s * 1.3, y + s * 1.2);
      g.moveTo(x - s * 0.6, y - s * 1.35);
      g.lineTo(x + s * 0.55, y - s * 1.35);
      g.stroke();
    }
  }

  function drawFadedNames(g) {
    const labels = [
      ['CIMMERIA', 0.23, 0.2, -0.08],
      ['AQUILONIA', 0.39, 0.38, 0.04],
      ['STYGIA', 0.68, 0.76, -0.05],
      ['SHEM', 0.54, 0.61, 0.03],
      ['ZAMORA', 0.72, 0.31, 0.08],
      ['ARGOS', 0.3, 0.68, -0.04],
      ['VILAYET', 0.82, 0.51, 0.12]
    ];
    g.save();
    g.font = `${Math.max(12, Math.min(24, width / 58))}px Georgia, serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    labels.forEach(([label, px, py, angle], index) => {
      g.save();
      g.translate(width * px, height * py);
      g.rotate(angle);
      g.globalAlpha = 0.08 + (index % 3) * 0.025;
      g.fillStyle = '#2b1a0c';
      g.fillText(label, 0, 0);
      g.restore();
    });
    g.restore();
  }

  function drawMapEdgeWear(g) {
    g.save();
    g.globalCompositeOperation = 'multiply';
    const edge = g.createLinearGradient(0, 0, width, 0);
    edge.addColorStop(0, 'rgba(39, 18, 7, .24)');
    edge.addColorStop(0.075, 'rgba(39, 18, 7, .06)');
    edge.addColorStop(0.5, 'rgba(39, 18, 7, 0)');
    edge.addColorStop(0.925, 'rgba(39, 18, 7, .06)');
    edge.addColorStop(1, 'rgba(39, 18, 7, .24)');
    g.fillStyle = edge;
    g.fillRect(0, 0, width, height);

    const vertical = g.createLinearGradient(0, 0, 0, height);
    vertical.addColorStop(0, 'rgba(48, 25, 9, .2)');
    vertical.addColorStop(0.09, 'rgba(48, 25, 9, .04)');
    vertical.addColorStop(0.5, 'rgba(48, 25, 9, 0)');
    vertical.addColorStop(0.91, 'rgba(48, 25, 9, .08)');
    vertical.addColorStop(1, 'rgba(48, 25, 9, .26)');
    g.fillStyle = vertical;
    g.fillRect(0, 0, width, height);
    g.restore();
  }

  function startLoop() {
    stopLoop();
    const tick = () => {
      if (!frameTimer || scheduledFrame !== null || performance.now() < nextFrameAt) return;
      const requestedAt = performance.now();
      scheduledFrame = window.requestAnimationFrame((now) => {
        const finishFrame = () => {
          scheduledFrame = null;
          // Queue starvation is pressure too, even when the eventual draw is cheap.
          lastFrameCostMs = Math.max(0, performance.now() - requestedAt);
          nextFrameAt = requestedAt + Math.max(FRAME_MS, lastFrameCostMs * 5);
        };
        try {
          drawFrame(now);
        } catch (error) {
          finishFrame();
          throw error;
        }
        scheduledFrame = window.requestAnimationFrame(finishFrame);
      });
    };
    frameTimer = lifecycleScope
      ? lifecycleScope.interval(tick, FRAME_MS, { label: 'Skokk atmosphere', policy: 'pause' })
      : window.setInterval(tick, FRAME_MS);
  }

  function stopLoop() {
    if (frameTimer && typeof frameTimer.dispose === 'function') frameTimer.dispose('skokk-loop-stopped');
    else if (frameTimer) window.clearInterval(frameTimer);
    frameTimer = 0;
    if (scheduledFrame !== null) window.cancelAnimationFrame(scheduledFrame);
    scheduledFrame = null;
    nextFrameAt = 0;
  }

  function handleVisibility() {
    if (prefersReducedMotion || backgroundMode() === 'static') return;
    if (document.hidden) stopLoop();
    else startLoop();
  }

  function drawFrame(now) {
    if (!ctx || !atmosphereCtx || !baseMapCanvas) return;
    if (window.VellumAppLifecycle) {
      const lifecycleState = window.VellumAppLifecycle.getState();
      if (lifecycleState !== 'active' && lifecycleState !== 'detached') return;
    }
    const t = ((now || performance.now()) - startedAt) / 1000;
    atmosphereCtx.clearRect(0, 0, width, height);
    if (!prefersReducedMotion && backgroundMode() !== 'static') {
      drawMapToneClouds(atmosphereCtx, t);
      drawAgingInkTraces(atmosphereCtx, t);
      drawTorchShadows(atmosphereCtx, t);
    } else {
      drawAgingInkTraces(atmosphereCtx, t);
      drawStillVignette(atmosphereCtx);
    }
    drawPulses(atmosphereCtx, now || performance.now());
  }

  function drawMapToneClouds(g, t) {
    if (!width || !height || !cloudFields.length) return;
    g.save();
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    cloudFields.forEach((field) => {
      if (!field.canvas) return;
      const fieldWidth = field.width;
      const fieldHeight = field.height;
      const drift = wrap(field.start + t * field.speed, fieldWidth);
      const wobbleY = Math.sin(t * field.wobbleRate + field.phase) * height * field.wobbleAmount;
      g.globalCompositeOperation = field.composite;
      g.globalAlpha = field.opacity;
      for (let x = -drift; x < width; x += fieldWidth) {
        g.drawImage(field.canvas, x, field.y + wobbleY, fieldWidth, fieldHeight);
      }
    });
    g.globalAlpha = 1;
    g.restore();
  }

  function buildMapToneCloudBanks() {
    cloudFields = [];
    if (!width || !height) return;
    const fieldWidth = Math.min(MAP_TONE_CLOUD_FIELD_MAX_PX, Math.max(width * 1.45, width * MAP_TONE_CLOUD_FIELD_WIDTH_MULTIPLIER));
    cloudFields.push(createMapToneCloudField({
      seed: 82183,
      tone: 'highlight',
      composite: 'screen',
      width: fieldWidth,
      height,
      y: 0,
      speed: MAP_TONE_CLOUD_SPEED_MULTIPLIER * 13.5,
      opacity: 0.94,
      alpha: MAP_TONE_CLOUD_ALPHA,
      start: width * 0.37,
      phase: 1.2,
      wobbleRate: 0.018,
      wobbleAmount: 0.018
    }));
    cloudFields.push(createMapToneCloudField({
      seed: 43991,
      tone: 'shadow',
      composite: 'source-over',
      width: fieldWidth,
      height,
      y: 0,
      speed: MAP_TONE_CLOUD_SPEED_MULTIPLIER * 9.5,
      opacity: 0.62,
      alpha: MAP_TONE_CLOUD_ALPHA * 0.7,
      start: width * 1.12,
      phase: 3.4,
      wobbleRate: 0.014,
      wobbleAmount: 0.012
    }));
    cloudFields.push(createMapToneCloudField({
      seed: 61843,
      tone: 'highlight',
      composite: 'screen',
      width: fieldWidth,
      height,
      y: 0,
      speed: MAP_TONE_CLOUD_SPEED_MULTIPLIER * 6.8,
      opacity: 0.55,
      alpha: MAP_TONE_CLOUD_ALPHA * 0.52,
      start: width * 1.74,
      phase: 5.1,
      wobbleRate: 0.011,
      wobbleAmount: 0.01
    }));
  }

  function loadCloudTexture(seed) {
    if (cloudTextureCache.has(seed)) return cloudTextureCache.get(seed);
    const entry = { image: null, failed: false, ready: null };
    cloudTextureCache.set(seed, entry);
    entry.ready = new Promise((resolve) => {
      const image = new Image();
      const fail = () => {
        if (!entry.failed) console.warn('[skokk-background] Cloud texture unavailable:', seed);
        entry.failed = true;
        resolve(null);
      };
      image.decoding = 'async';
      image.onerror = fail;
      image.onload = async () => {
        try {
          if (typeof image.decode === 'function') await image.decode();
          entry.image = image;
          resolve(image);
        } catch (_) { fail(); }
      };
      image.src = `./assets/skokk-cloud-${seed}.png?v=${VERSION}`;
    });
    return entry;
  }

  function createMapToneCloudField(field) {
    const texture = loadCloudTexture(field.seed);
    const result = { ...field, canvas: texture.image };
    if (!result.canvas && !texture.failed) texture.ready.then((image) => {
      if (!image || !cloudFields.includes(result)) return;
      result.canvas = image;
      if (prefersReducedMotion || backgroundMode() === 'static') drawFrame(performance.now());
    });
    return result;
  }

  // Source recipe for scripts/build-skokk-cloud-textures.cjs; never run in the app.
  function rasterizeMapToneCloudField(field) {
    const cloudCanvas = document.createElement('canvas');
    cloudCanvas.width = Math.ceil(field.width);
    cloudCanvas.height = Math.ceil(field.height);
    const cloudCtx = cloudCanvas.getContext('2d', { alpha: true });
    if (!cloudCtx) return { ...field, canvas: cloudCanvas };
    cloudCtx.imageSmoothingEnabled = true;
    cloudCtx.imageSmoothingQuality = 'high';
    const bankCount = Math.max(6, MAP_TONE_CLOUD_COUNT + 3);
    for (let i = 0; i < bankCount; i += 1) {
      const seed = field.seed + i * 9137;
      const x = hashRandom(seed * 1.17) * field.width;
      const y = field.height * (0.08 + hashRandom(seed * 1.41) * 0.78);
      const cloudW = width * (0.3 + hashRandom(seed * 1.83) * 0.46);
      const cloudH = height * (0.17 + hashRandom(seed * 2.19) * 0.22);
      const angle = -0.12 + hashRandom(seed * 2.61) * 0.24;
      const alpha = field.alpha * (0.55 + hashRandom(seed * 3.07) * 0.36);
      drawMapCloudBank(cloudCtx, x, y, cloudW, cloudH, angle, seed, alpha, field.tone);
      if (x < cloudW) drawMapCloudBank(cloudCtx, x + field.width, y, cloudW, cloudH, angle, seed + 17, alpha, field.tone);
      if (x > field.width - cloudW) drawMapCloudBank(cloudCtx, x - field.width, y, cloudW, cloudH, angle, seed + 31, alpha, field.tone);
    }
    return { ...field, canvas: cloudCanvas };
  }

  function drawMapCloudBank(g, x, y, cloudW, cloudH, angle, seed, alpha, tone) {
    const rx = cloudW * 0.5;
    const ry = cloudH * 0.5;
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    const dark = tone === 'highlight' ? '232, 236, 232' : '154, 165, 164';
    const mid = tone === 'highlight' ? '246, 248, 241' : '201, 209, 205';
    const edge = tone === 'highlight' ? '255, 253, 240' : '226, 230, 220';
    drawSoftCloudEllipse(g, 0, 0, rx * 0.76, ry * 0.82, 0, mid, alpha * 0.18);
    drawSoftCloudEllipse(g, -rx * 0.08, ry * 0.03, rx * 0.54, ry * 0.72, 0.05, dark, alpha * 0.16);
    drawSoftCloudEllipse(g, rx * 0.12, -ry * 0.04, rx * 0.46, ry * 0.64, -0.08, edge, alpha * 0.1);

    const lobeCount = 24 + Math.floor(hashRandom(seed * 7.1) * 14);
    const bankSpan = rx * 1.54;
    for (let i = 0; i < lobeCount; i += 1) {
      const localSeed = seed + i * 1193 + 311;
      const u = lobeCount <= 1 ? 0.5 : i / (lobeCount - 1);
      const row = i % 3;
      const rowOffset = row === 0 ? -0.18 : row === 1 ? 0.08 : 0.28;
      const lx = (u - 0.5) * bankSpan + (hashRandom(localSeed) - 0.5) * ry * 1.05;
      const wave = Math.sin(u * Math.PI * 2.4 + seed * 0.003) * ry * 0.18;
      const ly = rowOffset * ry + wave + (hashRandom(localSeed * 1.7) - 0.5) * ry * 0.56;
      const puff = ry * (0.34 + hashRandom(localSeed * 2.2) * 0.72);
      const lrX = puff * (0.82 + hashRandom(localSeed * 3.2) * 0.46);
      const lrY = puff * (0.68 + hashRandom(localSeed * 3.9) * 0.38);
      const color = hashRandom(localSeed * 4.3) > 0.58
        ? (tone === 'highlight' ? '255, 255, 248' : '196, 205, 201')
        : (tone === 'highlight' ? '238, 244, 242' : '169, 182, 180');
      const lobeAlpha = alpha * (0.22 + hashRandom(localSeed * 5.1) * 0.28);
      drawSoftCloudEllipse(g, lx, ly, lrX, lrY, (hashRandom(localSeed * 5.5) - 0.5) * 0.22, color, lobeAlpha);
    }
    g.restore();
  }

  function drawCloudWispLayer(g, rx, ry, seed, alpha, tone) {
    const count = 5 + Math.floor(hashRandom(seed * 11.7) * 5);
    const colorA = tone === 'highlight' ? '255, 255, 248' : '171, 183, 181';
    const colorB = tone === 'highlight' ? '230, 236, 234' : '207, 214, 209';
    for (let i = 0; i < count; i += 1) {
      const localSeed = seed + i * 2203 + 977;
      const x = (hashRandom(localSeed) - 0.5) * rx * 0.82;
      const y = (hashRandom(localSeed * 1.3) - 0.5) * ry * 0.58;
      const w = rx * (0.16 + hashRandom(localSeed * 2.1) * 0.34);
      const h = ry * (0.14 + hashRandom(localSeed * 2.9) * 0.2);
      const a = (hashRandom(localSeed * 3.7) - 0.5) * 0.2;
      const color = hashRandom(localSeed * 4.3) > 0.52 ? colorA : colorB;
      drawSoftCloudEllipse(g, x, y, w, h, a, color, alpha * (0.08 + hashRandom(localSeed * 5.1) * 0.075));
    }
  }

  function drawSoftCloudEllipse(g, x, y, rx, ry, angle, color, alpha) {
    if (alpha <= 0 || rx <= 0 || ry <= 0) return;
    g.save();
    g.translate(x, y);
    g.rotate(angle || 0);
    g.scale(rx, ry);
    const gradient = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, `rgba(${color}, ${alpha})`);
    gradient.addColorStop(0.48, `rgba(${color}, ${alpha * 0.96})`);
    gradient.addColorStop(0.68, `rgba(${color}, ${alpha * 0.72})`);
    gradient.addColorStop(0.86, `rgba(${color}, ${alpha * 0.2})`);
    gradient.addColorStop(1, `rgba(${color}, 0)`);
    g.fillStyle = gradient;
    g.beginPath();
    g.arc(0, 0, 1, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  function drawOrganicEllipsePath(g, seed, rx, ry, points, wobble) {
    const count = Math.max(18, points || 32);
    g.beginPath();
    for (let i = 0; i <= count; i += 1) {
      const a = (i / count) * Math.PI * 2;
      const low = Math.sin(a * 2.1 + seed * 0.011) * wobble;
      const mid = Math.sin(a * 4.7 + seed * 0.023) * wobble * 0.45;
      const high = (hashRandom(seed + i * 89) - 0.5) * wobble * 0.35;
      const r = Math.max(0.46, 1 + low + mid + high);
      const x = Math.cos(a) * rx * r;
      const y = Math.sin(a) * ry * r;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
  }

  function drawBurnMarks(g, t) {
    if (!burnMarks.length || !width || !height) return;
    const duration = burnGrowthDurationMs();
    const elapsed = Math.max(0, t * 1000);
    g.save();
    burnMarks.forEach((mark, index) => {
      const localProgress = burnMarkProgressForDraw(mark, elapsed, duration);
      if (localProgress <= 0.002) return;
      drawBurnMark(g, mark, localProgress, t, index);
    });
    g.restore();
  }

  function burnGrowthDurationMs() {
    return fastDebugEnabled() ? BURN_FAST_GROWTH_DURATION_MS : BURN_GROWTH_DURATION_MS;
  }

  function burnMarkProgress(mark, elapsedMs, durationMs) {
    const delayed = (elapsedMs - mark.delay * durationMs) / Math.max(1, durationMs * (0.74 + mark.delay * 0.26));
    return smoothstep(clamp(delayed, 0, 1));
  }

  function burnMarkProgressForDraw(mark, elapsedMs, durationMs) {
    if (prefersReducedMotion) return 1;
    if (growthProgressOverride !== null) {
      const forced = clamp(Number(growthProgressOverride) || 0, 0, 1);
      if (forced >= 1) return 1;
      return smoothstep(clamp((forced - mark.delay) / Math.max(0.08, 1 - mark.delay), 0, 1));
    }
    return Math.max(mark.initial || 0, burnMarkProgress(mark, elapsedMs, durationMs));
  }

  function drawBurnMark(g, mark, progress, t, index) {
    const x = mark.x * width;
    const y = mark.y * height;
    const rx = Math.max(14, mark.rx * width * (0.18 + progress * 0.82));
    const ry = Math.max(9, mark.ry * height * (0.2 + progress * 0.8));
    const pulse = 0.96 + Math.sin(t * 0.11 + mark.phase) * 0.04;
    const edgeAlpha = BURN_MARK_MAX_ALPHA * (0.28 + progress * 0.72) * pulse;

    g.save();
    g.translate(x, y);
    g.rotate(mark.angle);
    g.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry));
    const r = Math.max(rx, ry);

    g.globalCompositeOperation = 'source-over';
    drawScorchGradientPatch(g, mark.edgeSeed + 11, r * 1.1, [
      [0, `rgba(76, 38, 13, ${edgeAlpha * 0.12})`],
      [0.32, `rgba(74, 37, 14, ${edgeAlpha * 0.19})`],
      [0.62, `rgba(128, 73, 31, ${edgeAlpha * 0.28})`],
      [0.88, `rgba(184, 111, 45, ${edgeAlpha * 0.16})`],
      [1, 'rgba(184, 111, 45, 0)']
    ], 52, 0.34);
    drawScorchGradientPatch(g, mark.edgeSeed + 37, r * 0.84, [
      [0, `rgba(15, 9, 6, ${edgeAlpha * 0.34})`],
      [0.42, `rgba(37, 20, 10, ${edgeAlpha * 0.42})`],
      [0.72, `rgba(91, 45, 17, ${edgeAlpha * 0.35})`],
      [1, 'rgba(91, 45, 17, 0)']
    ], 48, 0.27);
    drawIrregularBurnPatch(g, mark.edgeSeed + 67, r * (0.47 + progress * 0.1), r * (0.72 + progress * 0.08), `rgba(91, 42, 14, ${edgeAlpha * 0.32})`, 52);
    drawBurnCharCore(g, mark, progress, edgeAlpha, r, t);

    mark.spots.forEach((spot, spotIndex) => {
      const spotProgress = smoothstep(clamp((progress - spot.delay) / Math.max(0.08, 1 - spot.delay), 0, 1));
      if (spotProgress <= 0.01) return;
      const sx = spot.x * r * progress;
      const sy = spot.y * r * progress;
      const sr = r * spot.r * (0.8 + spotProgress * 1.15);
      const rough = 0.82 + Math.sin(t * 0.07 + spot.phase) * 0.04 + hashRandom(mark.edgeSeed + spotIndex * 37) * 0.22;
      g.save();
      g.translate(sx, sy);
      drawIrregularSolidPatch(g, mark.grainSeed + spotIndex * 331, sr * rough, `rgba(12, 7, 4, ${edgeAlpha * 0.32 * spotProgress})`, 14);
      g.restore();
      g.fillStyle = `rgba(186, 112, 42, ${edgeAlpha * 0.09 * spotProgress})`;
      g.beginPath();
      g.ellipse(sx, sy, sr * 1.7, sr * 0.7, spot.phase, 0, Math.PI * 2);
      g.fill();
    });

    g.globalCompositeOperation = 'source-over';
    drawBurnGrainSpeckles(g, mark, r, progress, edgeAlpha);
    drawBurnCracks(g, mark, r, progress, edgeAlpha);

    g.restore();
  }

  function drawBurnCharCore(g, mark, progress, edgeAlpha, radius, t) {
    const coreRadius = radius * (0.15 + progress * 0.15);
    const charRadius = radius * (0.34 + progress * 0.2);
    g.save();
    g.globalCompositeOperation = 'source-over';

    drawScorchGradientPatch(g, mark.edgeSeed + 101, charRadius, [
      [0, `rgba(0, 0, 0, ${edgeAlpha * 0.94})`],
      [0.34, `rgba(13, 7, 4, ${edgeAlpha * 0.8})`],
      [0.62, `rgba(44, 22, 10, ${edgeAlpha * 0.5})`],
      [1, 'rgba(44, 22, 10, 0)']
    ], 42, 0.38);

    if (progress > 0.42) {
      const holeAlpha = clamp((progress - 0.42) / 0.58, 0, 1);
      drawIrregularSolidPatch(g, mark.holeSeed + 911, coreRadius * 1.05, `rgba(1, 1, 0, ${0.84 * holeAlpha * edgeAlpha})`, 30);
      drawIrregularSolidPatch(g, mark.holeSeed + 1223, coreRadius * 0.58, `rgba(0, 0, 0, ${0.98 * holeAlpha * edgeAlpha})`, 22);
    }

    g.globalCompositeOperation = 'source-over';
    drawIrregularBurnPatch(g, mark.edgeSeed + 211, coreRadius * 0.86, charRadius * 0.92, `rgba(171, 88, 27, ${0.16 * progress * (0.86 + Math.sin(t * 0.31 + mark.phase) * 0.14)})`, 44);
    g.restore();
  }

  function drawScorchGradientPatch(g, seed, radius, stops, pointCount, wobble) {
    const points = Math.max(18, pointCount || 36);
    g.save();
    drawScorchOutlinePath(g, seed, radius, points, wobble || 0.26);
    g.clip();
    const gradient = g.createRadialGradient(0, 0, 0, 0, 0, radius);
    stops.forEach((stop) => gradient.addColorStop(stop[0], stop[1]));
    g.fillStyle = gradient;
    g.fillRect(-radius * 1.2, -radius * 1.2, radius * 2.4, radius * 2.4);
    g.restore();
  }

  function drawScorchOutlinePath(g, seed, radius, points, wobble) {
    g.beginPath();
    for (let i = 0; i <= points; i += 1) {
      const a = (i / points) * Math.PI * 2;
      const slow = Math.sin(a * 2.4 + seed * 0.013) * wobble;
      const mid = Math.sin(a * 5.8 + seed * 0.029) * wobble * 0.38;
      const bite = (hashRandom(seed + i * 193) - 0.5) * wobble * 0.42;
      const rr = radius * Math.max(0.42, 1 + slow + mid + bite);
      const x = Math.cos(a) * rr;
      const y = Math.sin(a) * rr;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
  }

  function drawBurnGrainSpeckles(g, mark, radius, progress, edgeAlpha) {
    const count = 40 + Math.floor(radius * 0.12);
    g.save();
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < count; i += 1) {
      const seed = mark.grainSeed + i * 617;
      const a = hashRandom(seed) * Math.PI * 2;
      const d = Math.pow(hashRandom(seed * 1.73), 0.55) * radius * (0.22 + progress * 0.66);
      const x = Math.cos(a) * d;
      const y = Math.sin(a) * d * (0.74 + hashRandom(seed * 2.1) * 0.26);
      const len = radius * (0.012 + hashRandom(seed * 2.7) * 0.028);
      const alpha = edgeAlpha * (0.08 + hashRandom(seed * 3.1) * 0.16) * progress;
      g.strokeStyle = `rgba(16, 9, 5, ${alpha})`;
      g.lineWidth = Math.max(0.45, radius * (0.002 + hashRandom(seed * 4.1) * 0.002));
      g.beginPath();
      g.moveTo(x - len * 0.5, y + Math.sin(seed) * len * 0.14);
      g.lineTo(x + len * 0.5, y - Math.cos(seed) * len * 0.14);
      g.stroke();
    }
    g.restore();
  }

  function drawBurnCracks(g, mark, radius, progress, edgeAlpha) {
    g.save();
    g.globalCompositeOperation = 'source-over';
    mark.cracks.forEach((crack, index) => {
      const crackProgress = smoothstep(clamp((progress - crack.delay) / Math.max(0.08, 1 - crack.delay), 0, 1));
      if (crackProgress <= 0.01) return;
      const a = crack.angle;
      const start = radius * crack.start * progress;
      const len = radius * crack.length * crackProgress;
      const bend = crack.bend;
      g.strokeStyle = `rgba(16, 8, 4, ${edgeAlpha * crack.alpha * crackProgress})`;
      g.lineWidth = Math.max(0.7, radius * (0.004 + hashRandom(mark.edgeSeed + index * 313) * 0.004));
      g.beginPath();
      g.moveTo(Math.cos(a) * start, Math.sin(a) * start * 0.82);
      g.quadraticCurveTo(
        Math.cos(a + bend) * (start + len * 0.48),
        Math.sin(a - bend * 0.6) * (start + len * 0.38),
        Math.cos(a + bend * 0.35) * (start + len),
        Math.sin(a + bend * 0.45) * (start + len) * 0.78
      );
      g.stroke();
    });
    g.restore();
  }

  function drawIrregularBurnPatch(g, seed, innerRadius, outerRadius, fillStyle, pointCount) {
    const points = Math.max(12, pointCount || 32);
    g.save();
    g.fillStyle = fillStyle;
    g.beginPath();
    for (let i = 0; i <= points; i += 1) {
      const a = (i / points) * Math.PI * 2;
      const wobbleA = Math.sin(a * 3.1 + seed * 0.017) * 0.13;
      const wobbleB = Math.sin(a * 7.3 + seed * 0.031) * 0.08;
      const randomEdge = (hashRandom(seed + i * 97) - 0.5) * 0.2;
      const radius = outerRadius * (0.84 + wobbleA + wobbleB + randomEdge);
      const x = Math.cos(a) * radius;
      const y = Math.sin(a) * radius;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    for (let i = points; i >= 0; i -= 1) {
      const a = (i / points) * Math.PI * 2;
      const wobbleA = Math.sin(a * 4.4 + seed * 0.023) * 0.12;
      const wobbleB = Math.sin(a * 8.6 + seed * 0.041) * 0.06;
      const radius = innerRadius * (0.78 + wobbleA + wobbleB + (hashRandom(seed * 3 + i * 131) - 0.5) * 0.16);
      g.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
    }
    g.closePath();
    g.fill('evenodd');
    g.restore();
  }

  function drawIrregularSolidPatch(g, seed, radius, fillStyle, pointCount) {
    const points = Math.max(10, pointCount || 24);
    g.save();
    g.fillStyle = fillStyle;
    g.beginPath();
    for (let i = 0; i <= points; i += 1) {
      const a = (i / points) * Math.PI * 2;
      const edge = 0.75 + Math.sin(a * 3.7 + seed * 0.021) * 0.16 + Math.sin(a * 8.9 + seed * 0.037) * 0.08 + (hashRandom(seed + i * 83) - 0.5) * 0.18;
      const rr = radius * edge;
      const x = Math.cos(a) * rr;
      const y = Math.sin(a) * rr;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
    g.fill();
    g.restore();
  }

  function drawShimmeredDustLayer(g, t) {
    if (!dustCanvas || !dustWidth || !dustHeight || !width || !height) return;
    const sliceCount = Math.max(8, Math.ceil(height / PARCHMENT_SHIMMER_SLICE_PX));
    const sourceSlice = dustHeight / sliceCount;
    const targetSlice = height / sliceCount;
    g.save();
    for (let i = 0; i < sliceCount; i += 1) {
      const ny = (i + 0.5) / sliceCount;
      const concentration = sampleDustConcentration01(0.5, ny, t);
      const slowWave = Math.sin(t * 0.38 + i * 0.73) * 0.58;
      const fineWave = Math.sin(t * 0.91 + i * 1.41) * 0.24;
      const foldWave = Math.sin(t * 0.18 + ny * Math.PI * 6.2) * 0.18;
      const shimmerStrength = PARCHMENT_SHIMMER_MAX_OFFSET_PX * (0.3 + concentration * 0.62);
      const offsetX = (slowWave + fineWave + foldWave) * shimmerStrength;
      const offsetY = Math.sin(t * 0.23 + i * 0.47) * shimmerStrength * 0.22;
      const alpha = 1 - PARCHMENT_SHIMMER_ALPHA_RANGE * 0.5 + Math.sin(t * 0.29 + i * 0.67) * PARCHMENT_SHIMMER_ALPHA_RANGE;
      const sy = i * sourceSlice;
      const dy = i * targetSlice;
      const sourceH = Math.min(sourceSlice + 1.5, Math.max(0, dustHeight - sy));
      if (sourceH <= 0) continue;
      g.globalAlpha = clamp(alpha, 0.92, 1);
      g.drawImage(dustCanvas, 0, sy, dustWidth, sourceH, offsetX, dy + offsetY, width, targetSlice + 1.6);
    }
    g.restore();
  }

  function drawWindblownSurfaceSand(g, t) {
    if (!width || !height) return;
    const boost = fastDebugEnabled() ? 1.35 : 1;
    const screenAlpha = SURFACE_SAND_ALPHA * boost;
    const travel = width + 110;

    g.save();
    g.lineCap = 'round';
    g.lineJoin = 'round';

    g.globalCompositeOperation = 'multiply';
    for (let i = 0; i < SURFACE_SAND_GRAIN_COUNT; i += 1) {
      const seed = (i + 1) * 9173 + 313;
      const rx = hashRandom(seed);
      const ry = hashRandom(seed * 1.73 + 19);
      const speed = 8 + hashRandom(seed * 2.11 + 7) * 34;
      const baseX = rx * width;
      const baseY = ry * height;
      const driftX = wrap(baseX + t * speed + hashRandom(seed * 3.19 + 5) * 84, travel) - 55;
      const nx = clamp(driftX / Math.max(1, width), 0, 1);
      const ny = clamp((baseY + Math.sin(t * 0.19 + seed) * 7) / Math.max(1, height), 0, 1);
      const concentration = sampleDustConcentration01(nx, ny, t);
      if (concentration < 0.1 && hashRandom(seed * 5.13) > 0.22) continue;
      const wind = sampleWindVector(nx * dustWidth, ny * dustHeight, t);
      const bend = mapBendVector(nx, ny, t);
      const x = driftX + bend.x * 5 + Math.sin(t * 0.43 + seed) * 1.8;
      const y = ny * height + bend.y * 5 + Math.sin(t * 0.31 + seed * 0.3) * 2.4;
      const grainSize = 0.45 + hashRandom(seed * 7.31) * 1.35;
      const shadowAlpha = 0.012 * boost * (0.25 + concentration);
      g.fillStyle = `rgba(73, 47, 21, ${shadowAlpha})`;
      g.fillRect(x + wind.x * 1.1, y + wind.y * 1.1, grainSize * 1.5, Math.max(0.45, grainSize * 0.62));
    }

    g.globalCompositeOperation = 'screen';
    for (let i = 0; i < SURFACE_SAND_GRAIN_COUNT; i += 1) {
      const seed = (i + 1) * 9173 + 313;
      const rx = hashRandom(seed);
      const ry = hashRandom(seed * 1.73 + 19);
      const speed = 8 + hashRandom(seed * 2.11 + 7) * 34;
      const baseX = rx * width;
      const baseY = ry * height;
      const driftX = wrap(baseX + t * speed + hashRandom(seed * 3.19 + 5) * 84, travel) - 55;
      const nx = clamp(driftX / Math.max(1, width), 0, 1);
      const ny = clamp((baseY + Math.sin(t * 0.19 + seed) * 7) / Math.max(1, height), 0, 1);
      const concentration = sampleDustConcentration01(nx, ny, t);
      if (concentration < 0.1 && hashRandom(seed * 5.13) > 0.22) continue;
      const wind = sampleWindVector(nx * dustWidth, ny * dustHeight, t);
      const bend = mapBendVector(nx, ny, t);
      const x = driftX + bend.x * 5 + Math.sin(t * 0.43 + seed) * 1.8;
      const y = ny * height + bend.y * 5 + Math.sin(t * 0.31 + seed * 0.3) * 2.4;
      const grainSize = 0.45 + hashRandom(seed * 7.31) * 1.35;
      const sparkle = 0.44 + Math.sin(t * 1.7 + seed) * 0.22 + hashRandom(seed * 11.1) * 0.34;
      const alpha = screenAlpha * (0.18 + concentration * 0.82) * clamp(sparkle, 0.18, 0.95);
      g.fillStyle = `rgba(244, 211, 145, ${alpha})`;
      if (hashRandom(seed * 13.7) > 0.58) {
        g.fillRect(x, y, grainSize, Math.max(0.45, grainSize * 0.62));
      } else {
        g.save();
        g.translate(x, y);
        g.rotate(Math.atan2(wind.y, wind.x));
        g.fillRect(-grainSize * 0.55, -grainSize * 0.28, grainSize * 1.4, Math.max(0.4, grainSize * 0.52));
        g.restore();
      }
    }

    for (let i = 0; i < SURFACE_SAND_STREAK_COUNT; i += 1) {
      const seed = (i + 1) * 42331 + 91;
      const baseX = hashRandom(seed) * width;
      const baseY = hashRandom(seed * 1.37 + 3) * height;
      const speed = 18 + hashRandom(seed * 2.9) * 52;
      const x = wrap(baseX + t * speed, travel) - 55;
      const nx = clamp(x / Math.max(1, width), 0, 1);
      const ny = clamp((baseY + Math.sin(t * 0.17 + seed) * 9) / Math.max(1, height), 0, 1);
      const concentration = sampleDustConcentration01(nx, ny, t);
      if (concentration < 0.16 && hashRandom(seed * 4.1) > 0.12) continue;
      const wind = sampleWindVector(nx * dustWidth, ny * dustHeight, t);
      const length = 5 + hashRandom(seed * 5.7) * 18;
      const y = ny * height + mapBendVector(nx, ny, t).y * 4;
      const alpha = screenAlpha * 0.42 * (0.3 + concentration * 0.7);
      g.strokeStyle = `rgba(236, 202, 130, ${alpha})`;
      g.lineWidth = 0.45 + hashRandom(seed * 8.3) * 0.75;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + wind.x * length, y + wind.y * length);
      g.stroke();
    }
    g.restore();
  }

  function drawParchmentMicroMotion(g, t) {
    if (!baseMapCanvas || !width || !height) return;
    const sliceCount = Math.max(7, Math.ceil(height / PARCHMENT_MICRO_SLICE_PX));
    const sourceSlice = height / sliceCount;
    const physicalSlice = sourceSlice * dpr;
    const alphaBase = parchmentMicroAlpha(t);
    if (alphaBase <= 0.001) return;
    g.save();
    g.globalCompositeOperation = 'overlay';
    for (let i = 0; i < sliceCount; i += 1) {
      const ny = (i + 0.5) / sliceCount;
      const concentration = sampleDustConcentration01(0.42 + Math.sin(i * 1.7) * 0.18, ny, t);
      const waveA = Math.sin(t * 0.17 + i * 0.83);
      const waveB = Math.sin(t * 0.071 + i * 1.41 + concentration * 2.4);
      const maxOffset = PARCHMENT_MICRO_MAX_OFFSET_PX * (fastDebugEnabled() ? 1.75 : 1);
      const offsetX = (waveA * 0.68 + waveB * 0.32) * maxOffset * (0.35 + concentration * 0.65);
      const offsetY = Math.sin(t * 0.09 + i * 0.59) * maxOffset * 0.18;
      const y = i * sourceSlice;
      const sourceY = Math.max(0, Math.min(baseMapCanvas.height - 1, y * dpr));
      const sourceH = Math.max(1, Math.min(baseMapCanvas.height - sourceY, physicalSlice + 2 * dpr));
      g.globalAlpha = alphaBase * (0.42 + concentration * 0.58);
      g.drawImage(baseMapCanvas, 0, sourceY, baseMapCanvas.width, sourceH, offsetX, y + offsetY, width, sourceSlice + 1.4);
    }
    g.restore();
  }

  function drawAgingInkTraces(g, t) {
    if (!mapAgeTraces.length) return;
    g.save();
    g.globalCompositeOperation = 'multiply';
    mapAgeTraces.forEach((trace) => {
      const visibility = traceVisibility(trace, t);
      if (visibility <= 0.02) return;
      const torch = torchDustFactor(trace.x * dustWidth, trace.y * dustHeight, t);
      const dustTone = 0.72 + sampleDustConcentration01(trace.x, trace.y, t) * 0.46;
      const visibleMultiplier = fastDebugEnabled() ? 1.8 : 1.28;
      const alpha = clamp(trace.alpha * visibility * dustTone * (0.9 + torch * 0.7) * visibleMultiplier, 0, MAP_AGING_ALPHA_MAX);
      if (alpha < 0.003) return;
      if (trace.type === 'route') drawAgingRouteTrace(g, trace, alpha);
      else if (trace.type === 'glyph') drawAgingGlyphTrace(g, trace, alpha);
      else drawAgingLabelTrace(g, trace, alpha);
    });
    g.restore();
  }

  function traceVisibility(trace, t) {
    const slow = (Math.sin((t / trace.periodSec) * Math.PI * 2 + trace.phase) + 1) * 0.5;
    const secondary = (Math.sin((t / (trace.periodSec * 0.47)) * Math.PI * 2 + trace.phase * 1.7) + 1) * 0.5;
    const agedInk = Math.pow(slow, 1.85) * 0.72 + Math.pow(secondary, 3.2) * 0.28;
    return clamp(0.08 + agedInk * trace.flicker, 0, 1);
  }

  function drawAgingRouteTrace(g, trace, alpha) {
    if (!trace.points || trace.points.length < 2) return;
    g.save();
    g.strokeStyle = `rgba(38, 24, 11, ${alpha})`;
    g.lineWidth = Math.max(0.8, Math.min(1.45, width * 0.00105));
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.setLineDash([Math.max(3, width * 0.003), Math.max(7, width * 0.008)]);
    g.beginPath();
    trace.points.forEach((point, index) => {
      const x = point[0] * width;
      const y = point[1] * height;
      if (index === 0) g.moveTo(x, y);
      else {
        const prev = trace.points[index - 1];
        const cx = ((prev[0] + point[0]) * 0.5 + Math.sin(index + trace.phase) * 0.018) * width;
        const cy = ((prev[1] + point[1]) * 0.5 + Math.cos(index * 1.7 + trace.phase) * 0.018) * height;
        g.quadraticCurveTo(cx, cy, x, y);
      }
    });
    g.stroke();
    g.restore();
  }

  function drawAgingGlyphTrace(g, trace, alpha) {
    const x = trace.x * width;
    const y = trace.y * height;
    const r = Math.max(7, Math.min(width, height) * trace.size);
    g.save();
    g.translate(x, y);
    g.rotate(trace.angle);
    g.strokeStyle = `rgba(35, 21, 10, ${alpha})`;
    g.fillStyle = `rgba(35, 21, 10, ${alpha * 0.7})`;
    g.lineWidth = Math.max(0.9, r * 0.12);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    if (trace.glyph === 'tower') {
      g.beginPath();
      g.moveTo(-r * 0.42, r * 0.36);
      g.lineTo(-r * 0.26, -r * 0.28);
      g.lineTo(r * 0.26, -r * 0.28);
      g.lineTo(r * 0.42, r * 0.36);
      g.closePath();
      g.stroke();
      g.beginPath();
      g.moveTo(-r * 0.48, -r * 0.28);
      g.lineTo(-r * 0.24, -r * 0.52);
      g.lineTo(0, -r * 0.28);
      g.lineTo(r * 0.24, -r * 0.52);
      g.lineTo(r * 0.48, -r * 0.28);
      g.stroke();
    } else if (trace.glyph === 'ring') {
      g.beginPath();
      g.arc(0, 0, r * 0.45, 0, Math.PI * 2);
      g.stroke();
      g.beginPath();
      g.moveTo(-r * 0.7, 0);
      g.lineTo(r * 0.7, 0);
      g.moveTo(0, -r * 0.7);
      g.lineTo(0, r * 0.7);
      g.stroke();
    } else {
      g.beginPath();
      g.moveTo(-r * 0.56, r * 0.36);
      g.lineTo(-r * 0.18, -r * 0.42);
      g.lineTo(r * 0.18, r * 0.28);
      g.lineTo(r * 0.56, -r * 0.32);
      g.stroke();
      g.beginPath();
      g.arc(-r * 0.2, r * 0.12, r * 0.13, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }

  function drawAgingLabelTrace(g, trace, alpha) {
    const x = trace.x * width;
    const y = trace.y * height;
    const fontSize = Math.max(10, Math.min(width, height) * trace.size);
    g.save();
    g.translate(x, y);
    g.rotate(trace.angle);
    g.font = `${fontSize}px Georgia, 'Times New Roman', serif`;
    g.textBaseline = 'middle';
    g.letterSpacing = '1px';
    g.fillStyle = `rgba(32, 20, 9, ${alpha})`;
    g.fillText(trace.label, 0, 0);
    g.globalCompositeOperation = 'destination-out';
    g.strokeStyle = `rgba(0, 0, 0, ${Math.min(0.025, alpha * 0.9)})`;
    g.lineWidth = Math.max(1, fontSize * 0.09);
    for (let i = 0; i < 3; i += 1) {
      const yy = (i - 1) * fontSize * 0.18 + Math.sin(trace.phase + i) * fontSize * 0.08;
      g.beginPath();
      g.moveTo(-fontSize * 0.2, yy);
      g.lineTo(trace.label.length * fontSize * 0.58, yy + Math.sin(trace.phase * 1.4 + i) * fontSize * 0.08);
      g.stroke();
    }
    g.restore();
  }

  function drawDustFrame(t) {
    const g = dustCtx;
    const dt = lastDustFrameTime ? clamp(t - lastDustFrameTime, 0.02, 0.45) : 0.08;
    lastDustFrameTime = t;
    updateWindVectorField(t);
    g.clearRect(0, 0, dustWidth, dustHeight);
    g.save();
    g.globalCompositeOperation = 'screen';
    drawSurfaceSandVeils(g, t, dt);
    dust.forEach((mote) => {
      const wind = sampleWindVector(mote.x, mote.y, t);
      const concentration = sampleDustConcentration(mote.x, mote.y, t);
      const torch = torchDustFactor(mote.x, mote.y, t);
      const mobility = 0.18 + concentration * 0.92;
      const travelRatio = mote.maxTravel ? mote.traveled / mote.maxTravel : 0;
      const stopFactor = mote.massClass === DUST_MASS_HEAVY
        ? clamp(1 - smoothstep((travelRatio - 0.48) / 0.52), 0.05, 1)
        : clamp(1 - smoothstep((travelRatio - 0.78) / 0.22) * 0.34, 0.58, 1);
      const speed = (20 + mote.speed * 380) * mote.drift * mobility * mote.speedMul * stopFactor / Math.max(0.38, mote.mass);
      const flutter = Math.sin(t * 0.72 + mote.flutter) * 1.2;
      const cross = { x: -wind.y, y: wind.x };
      const dx = wind.x * speed * dt + cross.x * flutter * dt / Math.max(0.7, mote.mass);
      const dy = wind.y * speed * dt + cross.y * flutter * dt / Math.max(0.7, mote.mass);
      mote.x += dx;
      mote.y += dy;
      mote.age += dt;
      mote.traveled += Math.hypot(dx, dy);
      const lifeAlpha = dustParticleAlpha(mote);
      if (lifeAlpha <= 0.006 && shouldRespawnDustMote(mote)) {
        respawnDustMote(mote, false);
        return;
      }
      drawFlowDustMote(g, mote, wind, t, concentration, torch, lifeAlpha);
    });
    drawHighAirDust(g, t, dt);
    drawTorchEmbers(g, t, dt);
    g.restore();
  }

  function drawFlowDustMote(g, mote, wind, t, concentration, torch, lifeAlpha) {
    if (concentration < 0.08) return;
    const visibleAlpha = lifeAlpha == null ? 1 : lifeAlpha;
    if (visibleAlpha <= 0.006) return;
    const isFine = mote.massClass === DUST_MASS_FINE;
    const isHeavy = mote.massClass === DUST_MASS_HEAVY;
    const color = torch > 0.18
      ? '255, 211, 128'
      : (mote.warm ? '229, 193, 116' : '191, 164, 105');
    const alphaMul = clamp(0.16 + concentration * 1.08 + torch * TORCH_DUST_ALPHA_BOOST, 0, 2.05);
    const tailScale = isFine ? 0.9 : (isHeavy ? 0.16 : 0.45);
    const tail = mote.trail * tailScale * (0.64 + concentration * 0.36 + Math.sin(t * 0.31 + mote.phase) * 0.12) * clamp(1.1 / Math.max(0.6, mote.mass), 0.25, 1.35);
    const side = { x: -wind.y, y: wind.x };
    const alpha = mote.alpha * alphaMul * visibleAlpha;
    const jitter = Math.sin(t * 1.17 + mote.phase) * (isFine ? 1.3 : 0.55);
    const headX = mote.x + side.x * jitter;
    const headY = mote.y + side.y * jitter;
    const midX = headX - wind.x * tail * 0.5 + side.x * Math.sin(t * 0.8 + mote.phase) * (isFine ? 1.2 : 0.5);
    const midY = headY - wind.y * tail * 0.5 + side.y * Math.sin(t * 0.8 + mote.phase) * (isFine ? 1.2 : 0.5);
    const endX = headX - wind.x * tail - side.x * Math.cos(t * 0.45 + mote.phase) * (isFine ? 0.8 : 0.3);
    const endY = headY - wind.y * tail - side.y * Math.cos(t * 0.45 + mote.phase) * (isFine ? 0.8 : 0.3);

    g.lineCap = 'round';
    g.lineJoin = 'round';
    if (!isHeavy && tail > 1.2) {
      g.strokeStyle = `rgba(${color}, ${alpha * (isFine ? 0.48 : 0.34)})`;
      g.lineWidth = isFine ? Math.max(0.35, mote.r * 0.5) : Math.max(0.45, mote.r * 0.58);
      g.beginPath();
      g.moveTo(headX, headY);
      g.quadraticCurveTo(midX, midY, endX, endY);
      g.stroke();
    }

    g.fillStyle = `rgba(${color}, ${alpha * (isFine ? 0.78 : 0.66)})`;
    if (isFine) {
      const size = Math.max(0.45, mote.r * 1.15);
      g.fillRect(headX - size * 0.5, headY - size * 0.5, size, size);
    } else {
      const w = Math.max(0.8, mote.r * (isHeavy ? 1.65 : 1.35));
      const h = Math.max(0.55, mote.r * (isHeavy ? 1.05 : 0.9));
      g.save();
      g.translate(headX, headY);
      g.rotate(Math.atan2(wind.y, wind.x) + Math.sin(mote.phase) * 0.28);
      g.fillRect(-w * 0.5, -h * 0.5, w, h);
      g.restore();
    }
  }

  function dustParticleAlpha(mote) {
    const fadeIn = smoothstep(mote.age / Math.max(0.1, mote.fadeInSec || 0.5));
    const lifeOut = 1 - smoothstep((mote.age - mote.maxLife * 0.74) / Math.max(0.1, mote.maxLife * 0.26));
    const travelOut = 1 - smoothstep((mote.traveled - mote.maxTravel * 0.72) / Math.max(1, mote.maxTravel * 0.28));
    const edge = edgeFadeFactor(mote.x, mote.y, DUST_EDGE_FADE_MARGIN_PX);
    return clamp(fadeIn * lifeOut * travelOut * edge, 0, 1);
  }

  function shouldRespawnDustMote(mote) {
    if (mote.age > mote.maxLife) return true;
    if (mote.traveled > mote.maxTravel) return true;
    return isOutsideDustBounds(mote.x, mote.y, DUST_EDGE_FADE_MARGIN_PX);
  }

  function edgeFadeFactor(x, y, margin) {
    const left = smoothstep((x + margin) / margin);
    const right = smoothstep((dustWidth + margin - x) / margin);
    const top = smoothstep((y + margin) / margin);
    const bottom = smoothstep((dustHeight + margin - y) / margin);
    return clamp(Math.min(left, right, top, bottom), 0, 1);
  }

  function isOutsideDustBounds(x, y, margin) {
    return x < -margin || x > dustWidth + margin || y < -margin || y > dustHeight + margin;
  }

  function drawSurfaceSandVeils(g, t, dt) {
    g.save();
    g.globalCompositeOperation = 'screen';
    surfaceVeils.forEach((veil, i) => {
      veil.y = wrap(veil.y + veil.speed * dt * (1.4 + i * 0.18), dustHeight + 90);
      const yBase = veil.y - 45;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      let started = false;
      for (let x = -36; x <= dustWidth + 36; x += 34) {
        const localWind = sampleWindVector(wrap(x, dustWidth), wrap(yBase, dustHeight), t + i * 2.3);
        const sampleX = wrap(x + veil.xOffset * 0.08, dustWidth);
        const sampleY = wrap(yBase, dustHeight);
        const concentration = sampleDustConcentration(sampleX, sampleY, t);
        if (concentration < 0.12) {
          started = false;
          continue;
        }
        const y = yBase + Math.sin(x * 0.016 + t * 0.1 + veil.phase) * (8 + veil.curve * 6) + localWind.y * 20 * veil.depth;
        const px = x + localWind.x * (14 + veil.depth * 18);
        if (!started) {
          g.moveTo(px, y);
          started = true;
        }
        else g.lineTo(px, y);
      }
      const torch = torchDustFactor(veil.xOffset, wrap(yBase, dustHeight), t);
      const activeAlpha = veil.alpha * (0.65 + veil.concentration * 0.7 + torch * 0.58);
      g.strokeStyle = `rgba(217, 177, 105, ${activeAlpha})`;
      g.lineWidth = Math.max(2.4, veil.thickness * 0.72);
      g.stroke();
    });
    g.restore();
  }

  function drawHighAirDust(g, t, dt) {
    g.save();
    g.globalCompositeOperation = 'screen';
    highDust.forEach((mote) => {
      const wind = sampleWindVector(mote.x, mote.y, t + 14);
      const concentration = sampleDustConcentration(mote.x, mote.y, t + 4);
      const torch = torchDustFactor(mote.x, mote.y, t);
      const lift = Math.sin(t * 0.9 + mote.flutter) * 0.24 - 0.06;
      const speed = (58 + mote.speed * 34) * (0.36 + concentration * 0.78) * mote.speedMul / Math.max(0.32, mote.mass);
      mote.x += wind.x * speed * dt + Math.sin(t * 1.1 + mote.phase) * 4.2 * dt;
      mote.y += (wind.y + lift) * speed * dt;
      mote.age += dt;
      const lifeAlpha = highDustParticleAlpha(mote);
      if (lifeAlpha <= 0.006 && (mote.age > mote.maxLife || isOutsideDustBounds(mote.x, mote.y, DUST_EDGE_FADE_MARGIN_PX))) {
        respawnHighDustMote(mote, false);
        return;
      }
      if (concentration < 0.06) return;
      const color = '255, 227, 166';
      const tail = mote.trail * (0.8 + Math.sin(t * 0.43 + mote.phase) * 0.16);
      const alphaMul = clamp(0.2 + concentration + torch * 0.55, 0, 1.45);
      g.strokeStyle = `rgba(${color}, ${mote.alpha * 0.62 * alphaMul * lifeAlpha})`;
      g.lineWidth = Math.max(0.32, mote.r * 0.46);
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(mote.x, mote.y);
      g.lineTo(mote.x - wind.x * tail, mote.y - wind.y * tail);
      g.stroke();
      const size = Math.max(0.42, mote.r * 0.95);
      g.fillStyle = `rgba(${color}, ${mote.alpha * 0.82 * alphaMul * lifeAlpha})`;
      g.fillRect(mote.x - size * 0.5, mote.y - size * 0.5, size, size);
    });
    g.restore();
  }

  function highDustParticleAlpha(mote) {
    const fadeIn = smoothstep(mote.age / Math.max(0.1, mote.fadeInSec || 0.3));
    const lifeOut = 1 - smoothstep((mote.age - mote.maxLife * 0.68) / Math.max(0.1, mote.maxLife * 0.32));
    const edge = edgeFadeFactor(mote.x, mote.y, DUST_EDGE_FADE_MARGIN_PX);
    return clamp(fadeIn * lifeOut * edge, 0, 1);
  }

  function drawTorchEmbers(g, t, dt) {
    g.save();
    g.globalCompositeOperation = 'screen';
    emberParticles.forEach((ember) => {
      const wind = sampleWindVector(ember.x, ember.y, t + 7);
      const flicker = torchFlicker(t + ember.phase);
      ember.life += dt * (0.1 + ember.speed * 0.08);
      ember.x += (wind.x * 7 + 3.4 + Math.sin(t * 1.7 + ember.phase) * 2.2) * dt;
      ember.y -= (7 + ember.speed * 11 + flicker * 4) * dt;
      if (ember.life > 1 || ember.x > dustWidth * 0.32 || ember.y < -8) {
        ember.x = dustWidth * (0.045 + random() * 0.085);
        ember.y = dustHeight * (0.13 + random() * 0.23);
        ember.life = 0;
        ember.phase = random() * Math.PI * 2;
      }
      const fade = Math.sin(clamp(ember.life, 0, 1) * Math.PI);
      const alpha = ember.alpha * fade * (0.55 + flicker * 0.7);
      if (alpha < 0.005) return;
      const glow = g.createRadialGradient(ember.x, ember.y, 0, ember.x, ember.y, ember.r * 5);
      glow.addColorStop(0, `rgba(255, 179, 75, ${alpha})`);
      glow.addColorStop(0.45, `rgba(233, 104, 35, ${alpha * 0.42})`);
      glow.addColorStop(1, 'rgba(233, 104, 35, 0)');
      g.fillStyle = glow;
      g.beginPath();
      g.arc(ember.x, ember.y, ember.r * 5, 0, Math.PI * 2);
      g.fill();
    });
    g.restore();
  }

  function sampleWindVector(x, y, t) {
    updateWindVectorField(t || 0);
    if (!windVectorField.length || !dustWidth || !dustHeight) {
      return { x: 0.96, y: 0.28 };
    }
    const fx = clamp(x / Math.max(1, dustWidth), 0, 0.999) * (WIND_FIELD_COLS - 1);
    const fy = clamp(y / Math.max(1, dustHeight), 0, 0.999) * (WIND_FIELD_ROWS - 1);
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const x1 = Math.min(WIND_FIELD_COLS - 1, x0 + 1);
    const y1 = Math.min(WIND_FIELD_ROWS - 1, y0 + 1);
    const tx = smoothstep(fx - x0);
    const ty = smoothstep(fy - y0);
    const a = windVectorField[y0 * WIND_FIELD_COLS + x0] || { x: 1, y: 0 };
    const b = windVectorField[y0 * WIND_FIELD_COLS + x1] || a;
    const c = windVectorField[y1 * WIND_FIELD_COLS + x0] || a;
    const d = windVectorField[y1 * WIND_FIELD_COLS + x1] || b;
    let vx = lerp(lerp(a.x, b.x, tx), lerp(c.x, d.x, tx), ty);
    let vy = lerp(lerp(a.y, b.y, tx), lerp(c.y, d.y, tx), ty);

    const len = Math.hypot(vx, vy) || 1;
    return { x: vx / len, y: vy / len };
  }

  function updateWindVectorField(t) {
    if (!windField.length) return;
    if (windVectorField.length === windField.length && Math.abs(t - windVectorFieldTime) < WIND_FIELD_REFRESH_SEC) return;
    windVectorField = new Array(windField.length);
    const globalAngle = -0.1 + Math.sin(t * 0.032) * 0.34 + Math.sin(t * 0.011) * 0.18;
    const globalX = Math.cos(globalAngle) * 0.78;
    const globalY = Math.sin(globalAngle) * 0.78 + 0.18;
    for (let y = 0; y < WIND_FIELD_ROWS; y += 1) {
      for (let x = 0; x < WIND_FIELD_COLS; x += 1) {
        const base = windCellVector(x, y, t);
        const nx = WIND_FIELD_COLS <= 1 ? 0 : x / (WIND_FIELD_COLS - 1);
        const ny = WIND_FIELD_ROWS <= 1 ? 0 : y / (WIND_FIELD_ROWS - 1);
        const bend = mapBendVector(nx, ny, t);
        const vx = base.x + globalX + bend.x;
        const vy = base.y + globalY + bend.y;
        const len = Math.hypot(vx, vy) || 1;
        windVectorField[y * WIND_FIELD_COLS + x] = { x: vx / len, y: vy / len };
      }
    }
    windVectorFieldTime = t;
  }

  function sampleDustConcentration(x, y, t) {
    return sampleDustConcentration01(x / Math.max(1, dustWidth), y / Math.max(1, dustHeight), t);
  }

  function sampleDustConcentration01(nx, ny, t) {
    const nxx = clamp(nx, 0, 1);
    const nyy = clamp(ny, 0, 1);
    let value = 0.035;

    const left = 1 - smoothstep(clamp(nxx / 0.18, 0, 1));
    const right = 1 - smoothstep(clamp((1 - nxx) / 0.18, 0, 1));
    const bottom = 1 - smoothstep(clamp((1 - nyy) / 0.24, 0, 1));
    const top = 1 - smoothstep(clamp(nyy / 0.2, 0, 1));
    value += left * 0.22 + right * 0.16 + bottom * 0.28 + top * 0.08;
    value += Math.max(left, right) * bottom * 0.42;

    [0.245, 0.5, 0.752].forEach((foldX, index) => {
      const dx = nxx - foldX;
      const fold = Math.exp(-(dx * dx) / 0.0009);
      value += fold * (0.12 + nyy * 0.18) * (index === 1 ? 0.74 : 1);
    });

    dustPockets.forEach((pocket) => {
      const dx = nxx - pocket.x;
      const dy = nyy - pocket.y;
      value += Math.exp(-(dx * dx + dy * dy) / (pocket.r * pocket.r)) * pocket.strength;
    });

    quietDustZones.forEach((zone) => {
      const dx = nxx - zone.x;
      const dy = nyy - zone.y;
      value -= Math.exp(-(dx * dx + dy * dy) / (zone.r * zone.r)) * zone.strength;
    });

    const slowPatch = Math.sin(nxx * 19.2 + t * 0.023) * Math.sin(nyy * 13.7 - t * 0.017);
    value += slowPatch * 0.045;
    return clamp(value, 0, 1.22);
  }

  function torchDustFactor(x, y, t) {
    if (!dustWidth || !dustHeight) return 0;
    const nx = x / dustWidth;
    const ny = y / dustHeight;
    const dx = (nx - 0.085) / 0.22;
    const dy = (ny - 0.16) / 0.28;
    const local = Math.exp(-(dx * dx + dy * dy));
    const sideGlow = Math.exp(-Math.pow(nx / 0.14, 2)) * (1 - smoothstep(clamp((ny - 0.62) / 0.32, 0, 1)));
    return clamp((local * 0.92 + sideGlow * 0.38) * torchFlicker(t), 0, 1);
  }

  function torchFlicker(t) {
    const fast = Math.sin(t * 7.1) * 0.18 + Math.sin(t * 13.7 + 1.4) * 0.11;
    const slow = Math.sin(t * 1.35 + 0.7) * 0.16 + Math.sin(t * 0.67) * 0.08;
    return clamp(0.58 + fast + slow, 0.22, 1);
  }

  function torchGlowAlpha(t) {
    const fastBoost = fastDebugEnabled() ? 1.42 : 1;
    return clamp((TORCH_GLOW_BASE_ALPHA * 0.62 + torchFlicker(t) * 0.13) * fastBoost, 0.12, 0.42);
  }

  function parchmentMicroAlpha(t) {
    const slowPulse = 0.72 + Math.sin(t * 0.19) * 0.18 + Math.sin(t * 0.047 + 1.8) * 0.1;
    const fastBoost = fastDebugEnabled() ? 1.7 : 1;
    return clamp(PARCHMENT_MICRO_ALPHA * slowPulse * fastBoost, 0, 0.095);
  }

  function windCellVector(x, y, t) {
    const cell = windField[y * WIND_FIELD_COLS + x];
    if (!cell) return { x: 1, y: 0 };
    const angle = cell.angle + Math.sin(t * 0.047 + cell.phase) * 0.52 + Math.sin(t * 0.019 + cell.phase2) * 0.34;
    const strength = cell.strength * (0.74 + Math.sin(t * 0.026 + cell.phase2) * 0.18);
    return { x: Math.cos(angle) * strength, y: Math.sin(angle) * strength };
  }

  function mapBendVector(nx, ny, t) {
    const anchors = [
      { x: 0.44, y: 0.38, r: 0.23, s: 0.9, spin: 1 },
      { x: 0.2, y: 0.64, r: 0.2, s: 0.62, spin: -1 },
      { x: 0.72, y: 0.55, r: 0.27, s: 0.72, spin: 1 },
      { x: 0.83, y: 0.25, r: 0.18, s: 0.48, spin: -1 }
    ];
    let vx = 0;
    let vy = 0;
    anchors.forEach((anchor, index) => {
      const dx = nx - anchor.x;
      const dy = ny - anchor.y;
      const d2 = dx * dx + dy * dy;
      const influence = Math.exp(-d2 / (anchor.r * anchor.r)) * anchor.s * (0.76 + Math.sin(t * 0.035 + index) * 0.18);
      const tangentialX = -dy * anchor.spin;
      const tangentialY = dx * anchor.spin;
      vx += tangentialX * influence * 3.1;
      vy += tangentialY * influence * 3.1;
      vx += dx * influence * 0.55;
      vy += dy * influence * 0.55;
    });
    return { x: vx, y: vy };
  }

  function wrap(value, limit) {
    if (!limit) return 0;
    let result = value % limit;
    if (result < 0) result += limit;
    return result;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(t) {
    const v = clamp(t, 0, 1);
    return v * v * (3 - 2 * v);
  }

  function drawTorchShadows(g, t) {
    g.save();
    g.globalCompositeOperation = 'multiply';
    const flicker = torchFlicker(t);
    const shadowA = 0.095 + flicker * 0.035 + Math.sin(t * 1.53) * 0.012;
    const shadow = g.createRadialGradient(width * 0.12, height * 0.16, 0, width * 0.12, height * 0.16, Math.max(width, height) * 0.72);
    shadow.addColorStop(0, 'rgba(0, 0, 0, 0)');
    shadow.addColorStop(0.43, `rgba(53, 24, 8, ${shadowA * 0.52})`);
    shadow.addColorStop(1, `rgba(24, 11, 4, ${shadowA * 1.65})`);
    g.fillStyle = shadow;
    g.fillRect(0, 0, width, height);
    g.restore();

    g.save();
    g.globalCompositeOperation = 'screen';
    const warm = g.createRadialGradient(width * 0.08, height * 0.14, 0, width * 0.08, height * 0.14, Math.max(width, height) * 0.38);
    const strength = torchGlowAlpha(t);
    warm.addColorStop(0, `rgba(255, 177, 71, ${strength})`);
    warm.addColorStop(0.32, `rgba(255, 142, 50, ${strength * 0.42})`);
    warm.addColorStop(0.68, `rgba(214, 106, 40, ${strength * 0.2})`);
    warm.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = warm;
    g.fillRect(0, 0, width, height);

    const beam = g.createLinearGradient(0, height * 0.11, width * 0.52, height * 0.36);
    beam.addColorStop(0, `rgba(255, 190, 82, ${strength * 0.32})`);
    beam.addColorStop(0.5, `rgba(233, 126, 44, ${strength * 0.09})`);
    beam.addColorStop(1, 'rgba(233, 126, 44, 0)');
    g.fillStyle = beam;
    g.beginPath();
    g.moveTo(0, height * 0.06 + Math.sin(t * 2.4) * 4);
    g.lineTo(width * 0.58, height * 0.18 + Math.sin(t * 1.7) * 12);
    g.lineTo(width * 0.52, height * 0.48 + Math.sin(t * 1.1) * 10);
    g.lineTo(0, height * 0.36 + Math.sin(t * 2.1) * 5);
    g.closePath();
    g.fill();
    g.restore();
  }

  function drawStillVignette(g) {
    g.save();
    g.globalCompositeOperation = 'multiply';
    const shadow = g.createRadialGradient(width * 0.5, height * 0.4, 0, width * 0.5, height * 0.4, Math.max(width, height) * 0.72);
    shadow.addColorStop(0, 'rgba(0, 0, 0, 0)');
    shadow.addColorStop(1, 'rgba(45, 22, 9, .16)');
    g.fillStyle = shadow;
    g.fillRect(0, 0, width, height);
    g.restore();
  }

  function pulse(kind) {
    const now = performance.now();
    const colors = {
      critical: 'rgba(245, 194, 76, .34)',
      success: 'rgba(66, 143, 91, .22)',
      failure: 'rgba(139, 34, 28, .24)',
      fumble: 'rgba(0, 0, 0, .36)',
      initiative: 'rgba(76, 119, 130, .2)',
      error: 'rgba(139, 34, 28, .32)',
      pending: 'rgba(219, 137, 48, .18)'
    };
    pulses.push({
      kind: kind || 'pending',
      color: colors[kind] || colors.pending,
      x: width * (0.28 + random() * 0.44),
      y: height * (0.2 + random() * 0.5),
      radius: Math.max(width, height) * (0.18 + random() * 0.16),
      startedAt: now,
      duration: kind === 'pending' ? 900 : 1550
    });
    pulses = pulses.slice(-5);
    drawFrame(now);
  }

  function drawPulses(g, now) {
    if (!pulses.length) return;
    pulses = pulses.filter((item) => now - item.startedAt < item.duration);
    pulses.forEach((item) => {
      const p = Math.max(0, Math.min(1, (now - item.startedAt) / item.duration));
      const alpha = (1 - p) * (1 - p);
      const r = item.radius * (0.55 + p * 0.75);
      const glow = g.createRadialGradient(item.x, item.y, 0, item.x, item.y, r);
      glow.addColorStop(0, item.color.replace(/[\d.]+\)$/, `${Math.max(0.04, alpha * 0.36)})`));
      glow.addColorStop(0.58, item.color.replace(/[\d.]+\)$/, `${Math.max(0.02, alpha * 0.12)})`));
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = glow;
      g.fillRect(item.x - r, item.y - r, r * 2, r * 2);
    });
  }

  function finishGrowth() {
    growthProgressOverride = 1;
    drawFrame(performance.now());
  }

  function setGrowthProgress(value) {
    growthProgressOverride = clamp(Number(value) || 0, 0, 1);
    drawFrame(performance.now());
  }

  function refresh() {
    rngSeed = Math.floor(Math.random() * 0x7fffffff) || 1;
    startedAt = performance.now();
    growthProgressOverride = null;
    resizeNow(true);
  }

  function getDebugState() {
    const concentrationStats = dustConcentrationStats();
    const massStats = dustMassStats();
    const debugT = (performance.now() - startedAt) / 1000;
    return {
      version: VERSION,
      mapAssetUrl: MAP_ASSET_URL,
      mapAssetStarted,
      mapAssetReady,
      mapAssetFailed,
      usingBitmapMap: !!mapAssetReady,
      mode: backgroundMode(),
      width,
      height,
      dustWidth,
      dustHeight,
      dustFrameMs: DUST_FRAME_MS,
      frameMs: FRAME_MS,
      atmosphereMaxFps: ATMOSPHERE_MAX_FPS,
      lastFrameCostMs,
      framePending: scheduledFrame !== null,
      frameCooldownMs: Math.max(0, nextFrameAt - performance.now()),
      canvasOnlyAtmosphere: true,
      atmosphereDomParticles: false,
      baseMapDrawnToStaticCanvas: true,
      baseMapRedrawCount,
      mapGridSofteningEnabled: true,
      mapGridSofteningScale: 0.16,
      mapGridSofteningStrength: 0.48,
      dustCount: dust.length,
      dustMassModel: false,
      sandRenderModel: 'disabled',
      liveSandBandsEnabled: false,
      surfaceSandEnabled: false,
      mapToneCloudsEnabled: true,
      mapToneCloudCount: MAP_TONE_CLOUD_COUNT,
      mapToneCloudAlpha: MAP_TONE_CLOUD_ALPHA,
      mapToneCloudSpeedMode: 'full-resolution-cloud-fields',
      mapToneCloudRenderModel: 'precomputed-full-resolution-cloud-fields',
      mapToneCloudFieldCount: cloudFields.length,
      mapToneCloudTexturesReady: cloudFields.filter((field) => !!field.canvas).length,
      mapToneCloudTexturesFailed: Array.from(cloudTextureCache.values()).filter((entry) => entry.failed).length,
      mapToneCloudFieldWidthMultiplier: MAP_TONE_CLOUD_FIELD_WIDTH_MULTIPLIER,
      mapToneCloudFieldMaxPx: MAP_TONE_CLOUD_FIELD_MAX_PX,
      mapToneCloudFieldWidths: cloudFields.map((field) => field.width),
      mapToneCloudSpeedMultiplier: MAP_TONE_CLOUD_SPEED_MULTIPLIER,
      burnMarksEnabled: false,
      burnMarkCount: 0,
      burnMarkMinCount: BURN_MARK_MIN_COUNT,
      burnMarkMaxCount: BURN_MARK_MAX_COUNT,
      burnMarkInitialProgress: BURN_MARK_INITIAL_PROGRESS,
      burnGrowthDurationMs: BURN_GROWTH_DURATION_MS,
      burnFastGrowthDurationMs: BURN_FAST_GROWTH_DURATION_MS,
      burnCurrentGrowthDurationMs: burnGrowthDurationMs(),
      burnTestFourHoursInFourMinutes: fastDebugEnabled(),
      burnMarkMaxAlpha: BURN_MARK_MAX_ALPHA,
      burnGrowthOverride: growthProgressOverride,
      burnGrowthSample: burnMarks[0] ? burnMarkProgressForDraw(burnMarks[0], debugT * 1000, burnGrowthDurationMs()) : 0,
      dustNoVisibleWrap: true,
      dustEdgeFadeMarginPx: DUST_EDGE_FADE_MARGIN_PX,
      dustFineCount: massStats.fine,
      dustGrainCount: massStats.grain,
      dustHeavyCount: massStats.heavy,
      surfaceVeilCount: surfaceVeils.length,
      highDustCount: highDust.length,
      emberParticleCount: emberParticles.length,
      atmosphereDepthLayers: 3,
      torchDustModulation: true,
      torchDustSample: torchDustFactor(dustWidth * 0.085, dustHeight * 0.16, debugT),
      torchVisibleSample: torchDustFactor(dustWidth * 0.12, dustHeight * 0.16, debugT),
      torchGlowAlpha: torchGlowAlpha(debugT),
      torchWarmBeamEnabled: true,
      mapAgingEnabled: true,
      mapAgingFastMode: fastDebugEnabled(),
      mapAgingTraceCount: mapAgeTraces.length,
      mapAgingMinPeriodSec: MAP_AGING_MIN_PERIOD_SEC,
      mapAgingMaxPeriodSec: MAP_AGING_MAX_PERIOD_SEC,
      mapAgingFastMinPeriodSec: MAP_AGING_FAST_MIN_PERIOD_SEC,
      mapAgingFastMaxPeriodSec: MAP_AGING_FAST_MAX_PERIOD_SEC,
      mapAgingAlphaMax: MAP_AGING_ALPHA_MAX,
      mapAgingSampleAlpha: mapAgeTraces[0] ? traceVisibility(mapAgeTraces[0], debugT) * mapAgeTraces[0].alpha : 0,
      parchmentMicroMotionEnabled: false,
      parchmentMicroMotionDustOnly: false,
      parchmentMicroMotionBaseCanvas: true,
      parchmentMicroMotionSlicePx: PARCHMENT_SHIMMER_SLICE_PX,
      parchmentMicroMotionMaxOffsetPx: PARCHMENT_SHIMMER_MAX_OFFSET_PX,
      parchmentMicroMotionAlphaRange: PARCHMENT_SHIMMER_ALPHA_RANGE,
      parchmentMicroMotionMapSlicePx: PARCHMENT_MICRO_SLICE_PX,
      parchmentMicroMotionMapMaxOffsetPx: PARCHMENT_MICRO_MAX_OFFSET_PX,
      parchmentMicroMotionAlpha: parchmentMicroAlpha(debugT),
      dustPocketCount: dustPockets.length,
      quietDustZoneCount: quietDustZones.length,
      dustConcentrationCols: DUST_CONCENTRATION_COLS,
      dustConcentrationRows: DUST_CONCENTRATION_ROWS,
      dustConcentrationCellCount: dustConcentrationGrid.length,
      dustConcentrationMin: concentrationStats.min,
      dustConcentrationMax: concentrationStats.max,
      dustConcentrationAverage: concentrationStats.average,
      windFieldCols: WIND_FIELD_COLS,
      windFieldRows: WIND_FIELD_ROWS,
      windFieldCellCount: windField.length,
      windVectorFieldCellCount: windVectorField.length,
      windFieldRefreshSec: WIND_FIELD_REFRESH_SEC,
      windFieldInterpolated: true,
      hasWindField: windField.length === WIND_FIELD_COLS * WIND_FIELD_ROWS,
      hasBaseMapCanvas: !!baseMapCanvas,
      hasDustCanvas: !!dustCanvas,
      hasAtmosphereCanvas: !!atmosphereCanvas,
      reducedMotion: !!prefersReducedMotion
    };
  }

  function dustConcentrationStats() {
    if (!dustConcentrationGrid.length) return { min: 0, max: 0, average: 0 };
    let min = Infinity;
    let max = -Infinity;
    let sum = 0;
    dustConcentrationGrid.forEach((value) => {
      min = Math.min(min, value);
      max = Math.max(max, value);
      sum += value;
    });
    return { min, max, average: sum / dustConcentrationGrid.length };
  }

  function dustMassStats() {
    const stats = { fine: 0, grain: 0, heavy: 0 };
    dust.forEach((mote) => {
      if (mote.massClass === DUST_MASS_HEAVY) stats.heavy += 1;
      else if (mote.massClass === DUST_MASS_GRAIN) stats.grain += 1;
      else stats.fine += 1;
    });
    return stats;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();

  window.SkokkT12Background = {
    version: VERSION,
    init,
    refresh,
    finishGrowth,
    setGrowthProgress,
    getDebugState,
    pulse
  };
})();
