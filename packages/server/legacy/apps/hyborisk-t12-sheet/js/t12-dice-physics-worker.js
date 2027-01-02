(function () {
  'use strict';

  self.window = self.window || self;

  try {
    importScripts('t12-dice-overlay.js?v=0.2.23');
  } catch (error) {
    self.postMessage({
      type: 't12-dice-plan-worker-error',
      error: error && error.message ? error.message : String(error)
    });
  }

  const Overlay = self.SkokkT12DiceOverlay;

  function cleanText(value) {
    return value == null ? '' : String(value).trim();
  }

  function hashString(text) {
    let hash = 2166136261;
    const source = cleanText(text);
    for (let i = 0; i < source.length; i += 1) {
      hash ^= source.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function seededRandom(seedText) {
    let seed = hashString(seedText) || 0x6d30726e;
    return function nextRandom() {
      seed += 0x6d2b79f5;
      let t = seed;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function planPaths(message) {
    if (!Overlay || !Overlay.buildSolvedBouncePath) throw new Error('T12 dice overlay helpers are unavailable in worker.');
    const dice = Array.isArray(message.dice) ? message.dice : [];
    const width = Math.max(320, Number(message.width) || 960);
    const height = Math.max(280, Number(message.height) || 720);
    return Overlay.buildSyncPathPlans(dice, width, height, cleanText(message.seedText));
  }

  self.onmessage = function onMessage(event) {
    const message = event && event.data ? event.data : {};
    if (message.type !== 't12-dice-plan-paths') return;
    try {
      self.postMessage({
        type: 't12-dice-plan-paths-result',
        requestId: message.requestId,
        plans: planPaths(message)
      });
    } catch (error) {
      self.postMessage({
        type: 't12-dice-plan-paths-error',
        requestId: message.requestId,
        error: error && error.message ? error.message : String(error)
      });
    }
  };
})();
