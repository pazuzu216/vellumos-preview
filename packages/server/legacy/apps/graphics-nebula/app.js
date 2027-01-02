(function () {
  'use strict';

  const graphics = window.vellumGraphics;
  var summaryEl = document.getElementById('summary');
  var logEl = document.getElementById('log');
  var statusEl = document.getElementById('status');
  var backendBadgeEl = document.getElementById('backendBadge');
  var canvasEl = document.getElementById('probeCanvas');
  var canvasWrapEl = document.getElementById('canvasWrap');
  var backendSelectEl = document.getElementById('backendSelect');
  var densityRangeEl = document.getElementById('densityRange');
  var densityValueEl = document.getElementById('densityValue');
  var fpsBadgeEl = document.getElementById('fpsBadge');
  var modeBadgeEl = document.getElementById('modeBadge');
  var renderer = null;
  var lastCapabilities = null;
  var lastStatus = null;
  var resizeObserver = null;
  var logLines = [];
  var sourceCanvas = document.createElement('canvas');
  var sourceCtx = sourceCanvas.getContext('2d');
  var scene = null;
  var framePending = false;
  var animating = false;
  var paused = false;
  var rafId = 0;
  var lastFrameTime = 0;
  var fpsSamples = [];

  sourceCanvas.width = 960;
  sourceCanvas.height = 540;

  function escapeHtml(text) {
    return String(text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function log(kind, payload) {
    var line = '[' + new Date().toLocaleTimeString() + '] ' + kind;
    if (typeof payload !== 'undefined') {
      try {
        line += ' ' + (typeof payload === 'string' ? payload : JSON.stringify(payload));
      } catch (e) {
        line += ' ' + String(payload);
      }
    }
    logLines.unshift(line);
    if (logLines.length > 28) logLines.length = 28;
    logEl.textContent = logLines.join('\n');
  }

  function setStatus(text) {
    statusEl.textContent = 'Status: ' + text;
  }

  function setBackendBadge(text, color) {
    backendBadgeEl.textContent = text;
    if (color) backendBadgeEl.style.color = color;
  }

  function card(label, value, detail) {
    return '' +
      '<div class="card">' +
        '<div class="label">' + escapeHtml(label) + '</div>' +
        '<div class="value">' + escapeHtml(value || '--') + '</div>' +
        (detail ? '<div class="detail">' + escapeHtml(detail) + '</div>' : '') +
      '</div>';
  }

  function mulberry32(seed) {
    var value = seed >>> 0;
    return function () {
      value += 0x6D2B79F5;
      var t = value;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function buildScene(seed, density) {
    var rand = mulberry32(seed || Date.now());
    var stars = [];
    var particles = [];
    var count = Math.max(60, Number(density) || 180);
    var i;
    for (i = 0; i < 160; i++) {
      stars.push({
        x: rand() * sourceCanvas.width,
        y: rand() * sourceCanvas.height,
        size: rand() * 1.8 + 0.3,
        alpha: rand() * 0.55 + 0.12
      });
    }
    for (i = 0; i < count; i++) {
      particles.push({
        orbit: rand() * 240 + 38,
        angle: rand() * Math.PI * 2,
        speed: (rand() * 0.55 + 0.08) * (rand() > 0.5 ? 1 : -1),
        size: rand() * 12 + 5,
        wobble: rand() * 38 + 6,
        wobbleRate: rand() * 0.9 + 0.18,
        hue: Math.floor(rand() * 210 + 150),
        alpha: rand() * 0.34 + 0.2,
        trailAlpha: rand() * 0.18 + 0.08,
        drift: rand() * 0.8 + 0.1
      });
    }
    return {
      seed: seed,
      stars: stars,
      particles: particles,
      centerX: sourceCanvas.width / 2,
      centerY: sourceCanvas.height / 2
    };
  }

  function drawScene(now) {
    if (!scene || !sourceCtx) return;
    var ctx = sourceCtx;
    var w = sourceCanvas.width;
    var h = sourceCanvas.height;
    var time = now * 0.001;
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(4, 7, 15, 0.16)';
    ctx.fillRect(0, 0, w, h);

    var glow = ctx.createRadialGradient(scene.centerX, scene.centerY, 40, scene.centerX, scene.centerY, Math.max(w, h) * 0.72);
    glow.addColorStop(0, 'rgba(41, 78, 148, 0.16)');
    glow.addColorStop(0.48, 'rgba(18, 39, 83, 0.08)');
    glow.addColorStop(1, 'rgba(4, 8, 16, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    for (var i = 0; i < scene.stars.length; i++) {
      var star = scene.stars[i];
      ctx.fillStyle = 'rgba(220,236,255,' + star.alpha + ')';
      ctx.fillRect(star.x, star.y, star.size, star.size);
    }

    ctx.globalCompositeOperation = 'lighter';
    for (var j = 0; j < scene.particles.length; j++) {
      var p = scene.particles[j];
      p.angle += p.speed * 0.0085;
      var radius = p.orbit + Math.sin(time * p.wobbleRate + j * 0.11) * p.wobble;
      var x = scene.centerX + Math.cos(p.angle) * radius;
      var y = scene.centerY + Math.sin(p.angle * 1.35 + time * p.drift) * radius * 0.46;
      var bloom = ctx.createRadialGradient(x, y, 0, x, y, p.size * 3.8);
      bloom.addColorStop(0, 'hsla(' + p.hue + ',95%,78%,' + p.alpha + ')');
      bloom.addColorStop(0.28, 'hsla(' + ((p.hue + 28) % 360) + ',96%,58%,' + (p.alpha * 0.72) + ')');
      bloom.addColorStop(1, 'hsla(' + ((p.hue + 84) % 360) + ',92%,40%,0)');
      ctx.fillStyle = bloom;
      ctx.beginPath();
      ctx.arc(x, y, p.size * 3.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'hsla(' + p.hue + ',85%,72%,' + p.trailAlpha + ')';
      ctx.lineWidth = Math.max(0.6, p.size * 0.08);
      ctx.beginPath();
      ctx.moveTo(scene.centerX, scene.centerY);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';

    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = 'bold 28px Georgia';
    ctx.fillText('Vellum Nebula', 26, 46);
    ctx.font = '14px Consolas, monospace';
    ctx.fillStyle = 'rgba(188,214,255,0.92)';
    ctx.fillText('dedicated demo / webgpu -> webgl2 -> canvas2d', 26, 72);
    ctx.restore();
  }

  function renderSummary() {
    var caps = lastCapabilities || {};
    var backends = caps.backends || {};
    var rendererBackend = renderer && renderer.backend ? String(renderer.backend).toUpperCase() : 'None';
    var lastStatusText = lastStatus && lastStatus.kind ? lastStatus.kind : '';
    var fpsValue = fpsSamples.length
      ? String(Math.round(fpsSamples.reduce(function (sum, value) { return sum + value; }, 0) / fpsSamples.length))
      : '--';
    summaryEl.innerHTML = [
      card('Secure Context', caps.secureContext ? 'Yes' : 'No'),
      card('Selected Backend', rendererBackend, lastStatusText ? ('Last status: ' + lastStatusText) : ''),
      card('Available Backends', Array.isArray(caps.availableBackends) && caps.availableBackends.length ? caps.availableBackends.join(', ') : 'None'),
      card('Preferred Backend', caps.preferredBackend ? String(caps.preferredBackend).toUpperCase() : 'None', caps.moduleVersion ? ('Module ' + caps.moduleVersion) : ''),
      card('WebGPU', backends.webgpu && backends.webgpu.supported ? 'Available' : 'Unavailable', backends.webgpu && backends.webgpu.reason ? backends.webgpu.reason : ''),
      card('WebGL2 / Canvas2D', backends.webgl2 && backends.webgl2.supported ? 'WebGL2 available' : 'WebGL2 unavailable', backends.canvas2d && backends.canvas2d.supported ? 'Canvas2D fallback available.' : 'Canvas2D unavailable.'),
      card('FPS / Particles', fpsValue + ' fps', scene && scene.particles ? (scene.particles.length + ' particles') : '')
    ].join('');
    fpsBadgeEl.textContent = 'FPS ' + fpsValue;
    modeBadgeEl.textContent = 'Mode ' + backendSelectEl.value;
    densityValueEl.textContent = String(scene && scene.particles ? scene.particles.length : densityRangeEl.value);
  }

  function destroyRenderer(silent) {
    if (renderer && typeof renderer.destroy === 'function') {
      try { renderer.destroy(); } catch (e) { /* ignore */ }
    }
    renderer = null;
    animating = false;
    framePending = false;
    paused = false;
    lastFrameTime = 0;
    fpsSamples = [];
    document.getElementById('btnAnimate').textContent = 'Animate';
    document.getElementById('btnPause').textContent = 'Pause';
    setBackendBadge('No renderer', '#7cc8ff');
    renderSummary();
    if (!silent) log('renderer-destroyed');
  }

  function getRendererOptions() {
    var mode = backendSelectEl.value;
    if (mode === 'webgpu') return { preferred: 'webgpu', fallback: [] };
    if (mode === 'webgl2') return { preferred: 'webgl2', fallback: [] };
    if (mode === 'canvas2d') return { preferred: 'canvas2d', fallback: [] };
    return { preferred: 'webgpu', fallback: ['webgl2', 'canvas2d'] };
  }

  function renderFrame(reason, now) {
    if (!renderer) return;
    try {
      renderer.resize(0, 0, window.devicePixelRatio || 1);
      renderer.clear([0.05, 0.07, 0.1, 1]);
      renderer.renderTexture(sourceCanvas);
      renderer.submitFrame();
      setBackendBadge(String(renderer.backend || 'none').toUpperCase(), '#7ee787');
      setStatus((animating ? 'animating' : 'rendered') + ' via ' + renderer.backend);
      if (!animating) log('render', { backend: renderer.backend, reason: reason || '' });
      renderSummary();
    } catch (e) {
      setStatus('render failed');
      setBackendBadge('Render failed', '#ff8a80');
      log('render-error', e && e.message ? e.message : e);
      animating = false;
      paused = false;
    }
  }

  function animationLoop(now) {
    if (!animating || !renderer) {
      rafId = 0;
      return;
    }
    rafId = requestAnimationFrame(animationLoop);
    if (paused || framePending) return;
    if (lastFrameTime) {
      var delta = now - lastFrameTime;
      if (delta > 0) {
        fpsSamples.push(1000 / delta);
        if (fpsSamples.length > 24) fpsSamples.shift();
      }
    }
    lastFrameTime = now;
    drawScene(now);
    framePending = true;
    Promise.resolve().then(function () {
      renderFrame('animate', now);
    }).finally(function () {
      framePending = false;
    });
  }

  function ensureAnimation() {
    if (rafId || !animating) return;
    rafId = requestAnimationFrame(animationLoop);
  }

  function refreshCapabilities(forceRefresh) {
    setStatus('querying capabilities');
    return graphics.getGraphicsCapabilities({forceRefresh}).then(function (caps) {
      lastCapabilities = caps || null;
      renderSummary();
      setStatus(caps.reason || 'capabilities ready');
      log('capabilities', {
        availableBackends: caps && caps.availableBackends ? caps.availableBackends : [],
        preferredBackend: caps ? caps.preferredBackend : null,
        reason: caps ? caps.reason : ''
      });
      return caps;
    }).catch(function (error) {
      setStatus('capabilities failed');
      log('capabilities-error', error && error.message ? error.message : error);
      throw error;
    });
  }

  function createRenderer() {
    setStatus('creating renderer');
    destroyRenderer(true);
    var options = getRendererOptions();
    return graphics.createRenderer({
      canvas: canvasEl,
      preferred: options.preferred,
      fallback: options.fallback,
      alphaMode: 'opaque',
      onStatus: function (status) {
        lastStatus = status || null;
        renderSummary();
        log('renderer-status', status || {});
      }
    }).then(function (nextRenderer) {
      renderer = nextRenderer;
      setBackendBadge(String(renderer.backend || 'none').toUpperCase(), '#7ee787');
      setStatus('renderer ready');
      log('renderer-created', { backend: renderer.backend, mode: backendSelectEl.value });
      renderSummary();
      drawScene(performance.now ? performance.now() : Date.now());
      renderFrame('create-renderer', performance.now ? performance.now() : Date.now());
      return renderer;
    }).catch(function (error) {
      renderer = null;
      setStatus('renderer failed');
      setBackendBadge('Unavailable', '#ff8a80');
      log('renderer-error', error && error.message ? error.message : error);
      renderSummary();
      throw error;
    });
  }

  function randomizeScene() {
    scene = buildScene(Date.now(), densityRangeEl.value);
    drawScene(performance.now ? performance.now() : Date.now());
    if (renderer && !animating) renderFrame('randomize', performance.now ? performance.now() : Date.now());
    log('scene-randomized', { particles: scene.particles.length });
    renderSummary();
  }

  function toggleAnimation() {
    if (!renderer) {
      createRenderer().then(function () {
        animating = true;
        paused = false;
        fpsSamples = [];
        lastFrameTime = 0;
        document.getElementById('btnAnimate').textContent = 'Stop';
        ensureAnimation();
      });
      return;
    }
    if (!animating) {
      animating = true;
      paused = false;
      fpsSamples = [];
      lastFrameTime = 0;
      document.getElementById('btnAnimate').textContent = 'Stop';
      log('animation-start', { backend: renderer.backend });
      ensureAnimation();
      return;
    }
    animating = false;
    paused = false;
    document.getElementById('btnAnimate').textContent = 'Animate';
    document.getElementById('btnPause').textContent = 'Pause';
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    log('animation-stop');
    renderSummary();
  }

  function togglePause() {
    if (!animating) return;
    paused = !paused;
    document.getElementById('btnPause').textContent = paused ? 'Resume' : 'Pause';
    setStatus(paused ? 'animation paused' : ('animating via ' + (renderer ? renderer.backend : 'unknown')));
    log(paused ? 'animation-paused' : 'animation-resumed');
  }

  function attachResizeObserver() {
    if (resizeObserver || typeof ResizeObserver === 'undefined') return;
    resizeObserver = new ResizeObserver(function () {
      if (renderer && !animating) renderFrame('resize', performance.now ? performance.now() : Date.now());
    });
    resizeObserver.observe(canvasWrapEl);
  }

  document.getElementById('btnRefresh').addEventListener('click', function () {
    refreshCapabilities(true);
  });

  document.getElementById('btnCreate').addEventListener('click', function () {
    createRenderer();
  });

  document.getElementById('btnRender').addEventListener('click', function () {
    if (!renderer) {
      createRenderer().then(function () {
        drawScene(performance.now ? performance.now() : Date.now());
        renderFrame('manual-render', performance.now ? performance.now() : Date.now());
      });
      return;
    }
    drawScene(performance.now ? performance.now() : Date.now());
    renderFrame('manual-render', performance.now ? performance.now() : Date.now());
  });

  document.getElementById('btnAnimate').addEventListener('click', function () {
    toggleAnimation();
  });

  document.getElementById('btnPause').addEventListener('click', function () {
    togglePause();
  });

  document.getElementById('btnRandomize').addEventListener('click', function () {
    randomizeScene();
  });

  document.getElementById('btnClear').addEventListener('click', function () {
    if (!renderer) {
      setStatus('no renderer');
      return;
    }
    try {
      renderer.resize(0, 0, window.devicePixelRatio || 1);
      renderer.clear([0.12, 0.08, 0.16, 1]);
      renderer.submitFrame();
      setStatus('cleared via ' + renderer.backend);
      log('clear', { backend: renderer.backend });
    } catch (error) {
      setStatus('clear failed');
      log('clear-error', error && error.message ? error.message : error);
    }
  });

  document.getElementById('btnDestroy').addEventListener('click', function () {
    destroyRenderer(false);
  });

  backendSelectEl.addEventListener('change', function () {
    modeBadgeEl.textContent = 'Mode ' + backendSelectEl.value;
    if (renderer) createRenderer();
  });

  densityRangeEl.addEventListener('input', function () {
    randomizeScene();
  });

  scene = buildScene(Date.now(), densityRangeEl.value);
  attachResizeObserver();
  renderSummary();
  drawScene(performance.now ? performance.now() : Date.now());
  refreshCapabilities(false);
  window.addEventListener('beforeunload', function () {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    destroyRenderer(true);
  });
})();

