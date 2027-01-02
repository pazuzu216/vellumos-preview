(function () {
  'use strict';

  const MAX_DICE = 72;
  const THROW_MS = 1900;
  const THROW_STOP_SPREAD_MS = 560;
  const ECHO_THROW_DELAY_MS = THROW_MS + 220;
  const LAND_VALUE_HOLD_MS = 3000;
  const SETTLE_MS = 1050;
  const HOLD_MS = 2600;
  const REDUCED_HOLD_MS = 1700;
  const DIE_SIZE = 56;
  const DIE_RADIUS = 35;
  const FACE_ORDER = ['front', 'back', 'right', 'left', 'top', 'bottom'];
  const LANDING_RX = -72;
  const LANDING_RY = 7;
  const MAX_SOUND_DICE = 26;
  const SOUND_LEAD_SECONDS = 0.035;
  const WORKER_MIN_DICE = 18;
  const WORKER_TIMEOUT_MS = 900;
  const WORKER_SCRIPT_NAME = 't12-dice-physics-worker.js?v=0.2.23';
  const PHYSICS_ENGINE_ID = 't12-light-rigid-body-v2';
  const PHYSICS_STEPS = 240;
  const PHYSICS_ROLL_START = 0.42;
  const PHYSICS_REST_START = 0.965;
  const ROLL_DECEL_EXP = 1.74;
  const ROLL_SIDE_DECEL_EXP = 2.18;

  const KIND_CONFIG = {
    primary: { letter: 't12', className: 'primary', label: 'T12' },
    echo: { letter: 'ekko', className: 'echo', label: 'Ekko' },
    initiative: { letter: 't6', className: 'initiative', label: 'Initiativ' },
    normal: { letter: 'd', className: 'normal', label: 'Terning' }
  };

  let activeAnimation = null;
  let overlayRoot = null;
  let stageEl = null;
  let audioGeneration = 0;
  let audioRendering = false;
  let pendingAudio = null;
  let activeAudio = null;
  let pathPlanWorker = null;
  let pathPlanRequestSeq = 0;
  let pathPlanWorkerFailed = false;
  const diceOverlayScriptUrl = typeof document !== 'undefined' && document.currentScript && document.currentScript.src
    ? document.currentScript.src
    : '';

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

  function normalizeKind(group) {
    const kind = cleanText(group && group.kind).toLowerCase();
    if (kind === 'primary' || kind === 'echo' || kind === 'initiative' || kind === 'normal') return kind;
    const letter = cleanText(group && group.letter).toLowerCase();
    if (letter === 't12' || letter === 't') return 'primary';
    if (letter === 'ekko' || letter === 'echo') return 'echo';
    if (letter === 't6' || letter === 'i') return 'initiative';
    return 'normal';
  }

  function letterForKind(kind) {
    return (KIND_CONFIG[kind] || KIND_CONFIG.normal).letter;
  }

  function diceCategory(kind, value) {
    const numeric = Number(value);
    if (kind === 'echo') return 'echo';
    if (kind === 'initiative') return 'initiative';
    if (kind === 'primary' && numeric === 1) return 'one';
    if (kind === 'primary' && numeric === 12) return 'twelve';
    return 'other';
  }

  function isEchoDifficultyResult(value) {
    if (!value) return false;
    return [value.difficulty, value.difficultyKey, value.difficultyName].some((item) => {
      const text = cleanText(item).toLowerCase();
      return text === 'banal' || text === 'banalt' || text === 'impossible' || text === 'umulig';
    });
  }

  function extractDice(entryOrResult) {
    const result = entryOrResult && entryOrResult.result ? entryOrResult.result : entryOrResult;
    if (result && result.type === 'initiative') {
      const die = Array.isArray(result.diceValues) ? Number(result.diceValues[0]) : Number(result.die || 0);
      if (!Number.isFinite(die) || die < 1) return [];
      return [{
        id: `initiative-0-${Math.round(die)}`,
        groupIndex: 0,
        valueIndex: 0,
        kind: 'initiative',
        letter: 't6',
        sign: 1,
        value: Math.max(1, Math.min(6, Math.round(die))),
        sides: 6,
        category: 'initiative',
        total: result.total
      }];
    }
    if (result && (result.type === 'skill' || result.type === 'attribute')) {
      const echoDifficulty = isEchoDifficultyResult(result) || isEchoDifficultyResult(entryOrResult);
      const values = Array.isArray(result.mainValues) ? result.mainValues : (Array.isArray(result.diceValues) ? result.diceValues.slice(0, Math.max(0, result.diceValues.length - 1)) : []);
      let keptMarked = false;
      const dice = [];
      values.forEach((value, valueIndex) => {
        const numeric = Math.max(1, Math.min(12, Math.round(Number(value) || 1)));
        const isKept = !keptMarked && numeric === Number(result.kept);
        if (isKept) keptMarked = true;
        dice.push({
          id: `primary-${valueIndex}-${numeric}${isKept ? '-kept' : ''}`,
          groupIndex: 0,
          valueIndex,
          kind: 'primary',
          letter: 't12',
          sign: 1,
          value: numeric,
          sides: 12,
          category: isKept ? 'kept' : diceCategory('primary', numeric),
          kept: isKept,
          echoDifficulty: isKept && echoDifficulty
        });
      });
      const echoValue = Number(result.echo);
      if (Number.isFinite(echoValue) && echoValue > 0) {
        dice.push({
          id: `echo-0-${Math.round(echoValue)}`,
          groupIndex: 1,
          valueIndex: 0,
          kind: 'echo',
          letter: 'ekko',
          sign: 1,
          value: Math.max(1, Math.min(12, Math.round(echoValue))),
          sides: 12,
          category: 'echo',
          echoUsed: !!result.echoUsed,
          throwDelayMs: result.echoUsed ? ECHO_THROW_DELAY_MS : 0
        });
      }
      return dice.slice(0, MAX_DICE);
    }
    const groups = result && Array.isArray(result.groups) ? result.groups : [];
    const dice = [];
    groups.forEach((group, groupIndex) => {
      const values = Array.isArray(group.values) ? group.values : [];
      const kind = normalizeKind(group);
      const letter = cleanText(group.letter || letterForKind(kind)).toLowerCase();
      const sign = Number(group.sign) < 0 ? -1 : 1;
      values.forEach((value, valueIndex) => {
        const numeric = Number(value);
        if (!Number.isFinite(numeric)) return;
        dice.push({
          id: `${groupIndex}-${valueIndex}-${kind}-${numeric}`,
          groupIndex,
          valueIndex,
          kind,
          letter,
          sign,
          value: numeric,
          sides: Math.max(2, Number(group.sides) || (kind === 'initiative' ? 6 : 12)),
          category: diceCategory(kind, numeric)
        });
      });
    });
    return dice.slice(0, MAX_DICE);
  }

  function groupDice(dice) {
    const grouped = {
      kept: [],
      echo: [],
      initiative: [],
      other: []
    };
    (dice || []).forEach((die) => {
      const key = grouped[die.category] ? die.category : 'other';
      grouped[key].push(die);
    });
    return grouped;
  }

  function compactDiceSignature(entryOrResult) {
    return extractDice(entryOrResult)
      .map((die) => `${die.kind}:${die.letter}:${die.value}:${die.sign}`)
      .join('|');
  }

  function hasRenderableDice(entryOrResult) {
    return extractDice(entryOrResult).length > 0;
  }

  function shouldReduceMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function ensureOverlay() {
    if (overlayRoot && stageEl && document.body.contains(overlayRoot)) return overlayRoot;
    overlayRoot = document.createElement('div');
    overlayRoot.className = 't12-dice-overlay';
    overlayRoot.hidden = true;
    overlayRoot.setAttribute('aria-hidden', 'true');
    stageEl = document.createElement('div');
    stageEl.className = 't12-dice-overlay-stage';
    overlayRoot.appendChild(stageEl);
    document.body.appendChild(overlayRoot);
    return overlayRoot;
  }

  function dieFaceContent(die, faceValue) {
    const value = Number(faceValue || die.value);
    const kind = cleanText(die && die.kind).toLowerCase();
    if (kind === 'echo' && value === 1) {
      return { text: '1', corner: 'E', className: 't12-die-number t12-die-echo-one' };
    }
    if (kind === 'echo' && value === 12) {
      return { text: '12', corner: 'E', className: 't12-die-number t12-die-echo-twelve' };
    }
    if (kind === 'primary' && value === 1) {
      return { text: '1', corner: 'T12', className: 't12-die-number t12-die-primary-one' };
    }
    if (kind === 'primary' && value === 12) {
      return { text: '12', corner: 'T12', className: 't12-die-number t12-die-primary-twelve' };
    }
    if (kind === 'initiative') {
      return { text: String(value), corner: 'T6', className: 't12-die-number t12-die-initiative-number' };
    }
    return { text: String(value), corner: '', className: 't12-die-number' };
  }

  function dieFaceValues(die) {
    const sides = Math.max(6, Math.min(12, Math.round(Number(die && die.sides) || 12)));
    const value = Math.max(1, Math.min(sides, Math.round(Number(die && die.value) || 1)));
    if (sides === 12) {
      const bottom12 = Math.max(1, Math.min(12, 13 - value));
      const remaining12 = Array.from({ length: 12 }, (_, index) => index + 1)
        .filter((item) => item !== value && item !== bottom12);
      return {
        front: remaining12[0],
        back: remaining12[1],
        right: remaining12[2],
        left: remaining12[3],
        top: value,
        bottom: bottom12,
        faces: [value].concat(remaining12, [bottom12]).slice(0, 12)
      };
    }
    const bottom = sides === 6
      ? ({ 1: 6, 2: 5, 3: 4, 4: 3, 5: 2, 6: 1 }[value] || 6)
      : Math.max(1, Math.min(12, 13 - value));
    const remaining = Array.from({ length: sides }, (_, index) => index + 1)
      .filter((item) => item !== value && item !== bottom);
    return {
      front: remaining[0],
      back: remaining[1],
      right: remaining[2],
      left: remaining[3],
      top: value,
      bottom
    };
  }

  function makeDieElement(die, index) {
    const dieEl = document.createElement('div');
    dieEl.className = `t12-die t12-die-${(KIND_CONFIG[die.kind] || KIND_CONFIG.normal).className} t12-die-category-${die.category}`;
    dieEl.dataset.dieIndex = String(index);
    dieEl.dataset.kind = die.kind;
    dieEl.dataset.value = String(die.value);
    dieEl.dataset.sides = String(die.sides || 12);
    dieEl.dataset.delayMs = String(Math.max(0, Number(die.throwDelayMs) || 0));

    const body = Number(die.sides) === 6 ? makeCubeDieBody(die) : makeD12DieBody(die);
    dieEl.appendChild(body);
    dieEl._t12Body = body;
    return dieEl;
  }

  function makeCubeDieBody(die) {
    const cube = document.createElement('div');
    cube.className = 't12-die-cube';
    const faceValues = dieFaceValues(die);
    FACE_ORDER.forEach((face) => {
      const value = faceValues[face];
      const faceEl = makeDieFaceElement(die, value, `t12-die-face t12-die-face-${face} t12-die-face-value-${value}`);
      cube.appendChild(faceEl);
    });
    return cube;
  }

  function makeD12DieBody(die) {
    const poly = document.createElement('div');
    poly.className = 't12-die-poly';
    const coreEl = document.createElement('span');
    coreEl.className = 't12-die-poly-core';
    coreEl.setAttribute('aria-hidden', 'true');
    poly.appendChild(coreEl);
    const faceValues = dieFaceValues(die).faces || [];
    faceValues.forEach((value, index) => {
      const faceEl = makeDieFaceElement(die, value, `t12-die-poly-face t12-die-poly-face-${index} t12-die-face-value-${value}`);
      faceEl.dataset.polyFace = String(index);
      poly.appendChild(faceEl);
    });
    return poly;
  }

  function makeDieFaceElement(die, value, className) {
    const content = dieFaceContent(die, value);
    const faceEl = document.createElement('span');
    faceEl.className = className;
    faceEl.dataset.faceValue = String(value);
    const mainEl = document.createElement('span');
    mainEl.className = content.className;
    mainEl.textContent = content.text || '';
    faceEl.appendChild(mainEl);
    if (content.corner) {
      const cornerEl = document.createElement('span');
      cornerEl.className = 't12-die-corner-value';
      cornerEl.textContent = content.corner;
      faceEl.appendChild(cornerEl);
    }
    return faceEl;
  }

  function randomLandingPoints(random, width, height, count) {
    const points = [];
    const marginX = Math.max(DIE_RADIUS + 18, Math.min(90, width * 0.08));
    const top = Math.max(DIE_RADIUS + 28, height * 0.11);
    const bottom = Math.max(top + 120, height - Math.max(100, height * 0.17));
    const minDistance = clamp(Math.min(width, height) / (Math.sqrt(Math.max(1, count)) + 1.6), 42, 118);
    for (let i = 0; i < count; i += 1) {
      let best = null;
      let bestScore = -Infinity;
      const targetDistance = minDistance * (count > 30 ? 0.72 : count > 16 ? 0.84 : 1);
      for (let attempt = 0; attempt < 90; attempt += 1) {
        const candidate = {
          x: marginX + random() * Math.max(1, width - marginX * 2),
          y: top + random() * Math.max(1, bottom - top)
        };
        const nearest = points.reduce((min, point) => Math.min(min, Math.hypot(point.x - candidate.x, point.y - candidate.y)), Infinity);
        const edge = Math.min(candidate.x - marginX, width - marginX - candidate.x, candidate.y - top, bottom - candidate.y);
        const score = Math.min(nearest, targetDistance * 1.4) + edge * 0.08 + random() * 4;
        if (score > bestScore) {
          best = candidate;
          bestScore = score;
        }
        if (nearest >= targetDistance) break;
      }
      points.push(best || {
        x: marginX + random() * Math.max(1, width - marginX * 2),
        y: top + random() * Math.max(1, bottom - top)
      });
    }
    return points;
  }

  function randomLandingPoint(random, width, height, index, count) {
    return randomLandingPoints(random, width, height, count)[index % Math.max(1, count)] || { x: width / 2, y: height / 2 };
  }

  function throwStartOnSheet(random, width, height, targetX, targetY, rollingHub) {
    const margin = DIE_RADIUS + 28;
    const offscreenRunup = clamp(width * (0.035 + random() * 0.055), 55, 125);
    const x = width + DIE_RADIUS + offscreenRunup + random() * 24;
    const laneDrift = clamp((targetY - height * 0.48) * 0.22, -80, 80);
    let y = targetY - laneDrift + (random() - 0.5) * Math.min(190, height * 0.28);
    y = clamp(y, Math.max(margin, height * 0.10), height - Math.max(margin + 68, height * 0.20));
    return { x, y };
  }

  function randomRollingHub(random, width, height) {
    return {
      x: width * (0.43 + random() * 0.14),
      y: height * (0.31 + random() * 0.18)
    };
  }

  function finalLandingPose(random, die) {
    const sides = Math.round(Number(die && die.sides) || 12);
    if (sides === 12) {
      return {
        rx: -10 + (random() - 0.5) * 4,
        ry: 13 + (random() - 0.5) * 5,
        rz: (random() - 0.5) * 8
      };
    }
    return {
      rx: LANDING_RX + (random() - 0.5) * 5,
      ry: LANDING_RY + (random() - 0.5) * 10,
      rz: (random() - 0.5) * 12
    };
  }

  function buildSolvedBouncePath(die, random, width, height, landing, pose, rollingHub, collisionContext) {
    const sharedHub = rollingHub || randomRollingHub(random, width, height);
    const start = throwStartOnSheet(random, width, height, landing.x, landing.y, sharedHub);
    const dx = landing.x - start.x;
    const dy = landing.y - start.y;
    const travel = Math.hypot(dx, dy) || 1;
    const targetQ = quatFromEuler(pose.rx, pose.ry, pose.rz);
    const keyframes = buildBackwardSolvedRigidBodyRoll(die, random, start, landing, pose, targetQ, travel, collisionContext);
    const durationMs = diceThrowDurationMs(random);
    return {
      type: 'backsolved-rigid-body-roll',
      engine: PHYSICS_ENGINE_ID,
      solvedFromFinalPose: true,
      durationMs,
      landing: { x: landing.x, y: landing.y },
      pose: { rx: pose.rx, ry: pose.ry, rz: pose.rz },
      keyframes
    };
  }

  function diceThrowDurationMs(random) {
    const offset = (random() - 0.5) * THROW_STOP_SPREAD_MS;
    return Math.round(clamp(THROW_MS + offset, THROW_MS - 260, THROW_MS + 360));
  }

  function sampleSolvedBouncePath(path, progress) {
    if (path && (path.type === 'backsolved-rigid-body-roll' || path.type === 'integrated-rigid-body-roll')) return sampleIntegratedRigidBodyPath(path, progress);
    if (path && path.type === 'physical-cube-roll') return samplePhysicalCubeRollPath(path, progress);
    if (!Array.isArray(path) || !path.length) return { x: 0, y: 0, rx: 0, ry: 0, rz: 0 };
    const t = clamp(progress, 0, 1);
    if (t <= path[0].t) return clonePose(path[0]);
    const last = path[path.length - 1];
    if (t >= last.t) return clonePose(last);
    for (let i = 1; i < path.length; i += 1) {
      const a = path[i - 1];
      const b = path[i];
      if (t > b.t) continue;
      const local = easeInOutCubic((t - a.t) / Math.max(0.0001, b.t - a.t));
      return {
        x: lerp(a.x, b.x, local),
        y: lerp(a.y, b.y, local),
        rx: lerp(a.rx, b.rx, local),
        ry: lerp(a.ry, b.ry, local),
        rz: lerp(a.rz, b.rz, local)
      };
    }
    return clonePose(last);
  }

  function buildBackwardSolvedRigidBodyRoll(die, random, start, landing, pose, targetQ, travel, collisionContext) {
    const dt = 1 / PHYSICS_STEPS;
    const restStart = PHYSICS_REST_START;
    const direction = normalizeVector(landing.x - start.x, landing.y - start.y, 0);
    const side = normalizeVector(-direction.y, direction.x, 0);
    const startHeight = 68 + random() * 42;
    const firstImpactT = 0.105 + random() * 0.045;
    const secondImpactT = 0.255 + random() * 0.060;
    const thirdImpactT = 0.365 + random() * 0.045;
    const rollStart = Math.max(PHYSICS_ROLL_START, thirdImpactT + 0.030);
    const rollDistance = clamp(travel * (0.58 + random() * 0.24), 185, 430);
    const rollSideOffset = (random() - 0.5) * 62;
    const rollStartPoint = {
      x: landing.x - direction.x * rollDistance + side.x * rollSideOffset,
      y: landing.y - direction.y * rollDistance + side.y * rollSideOffset
    };
    const travelSideWobble = (random() - 0.5) * 76;
    const contactTrack = buildBackSolvedContactTrack(random, {
      start,
      landing,
      direction,
      side,
      startHeight,
      firstImpactT,
      secondImpactT,
      thirdImpactT,
      rollStart,
      restStart,
      rollDistance,
      rollSideOffset,
      rollStartPoint,
      travelSideWobble,
      collisionContext
    });
    const frames = [];
    for (let step = 0; step <= PHYSICS_STEPS; step += 1) {
      const t = step / PHYSICS_STEPS;
      const state = backSolvedStateAt(t, {
        start,
        landing,
        pose,
        targetQ,
        direction,
        side,
        startHeight,
        firstImpactT,
        secondImpactT,
        thirdImpactT,
        rollStart,
        restStart,
        rollDistance,
        rollSideOffset,
        rollStartPoint,
        travelSideWobble,
        contactTrack
      });
      const q = state.q;
      const euler = eulerFromQuat(q);
      frames.push({
        t,
        x: state.x,
        y: state.y,
        z: state.z,
        q,
        rx: euler.rx,
        ry: euler.ry,
        rz: euler.rz,
        contact: state.z <= 0.001 || state.impactStrength > 0,
        impactStrength: state.impactStrength,
        collisionStrength: state.collisionStrength || 0,
        linearSpeed: 0,
        angularSpeed: 0,
        rollDistance: 0,
        rotationCss: quatToCss(q),
        viewerBounce: step > 0 && state.impactStrength > 0.45
      });
    }
    annotateFrameVelocity(frames, dt);
    return compressPhysicsFrames(frames, die);
  }

  function buildBackSolvedContactTrack(random, config) {
    const {
      start,
      landing,
      direction,
      side,
      startHeight,
      firstImpactT,
      secondImpactT,
      thirdImpactT,
      rollStart,
      restStart,
      rollDistance,
      rollSideOffset,
      rollStartPoint,
      travelSideWobble,
      collisionContext
    } = config;
    const impactSideA = travelSideWobble * 0.72 + (random() - 0.5) * 34;
    const impactSideB = -travelSideWobble * 0.42 + (random() - 0.5) * 30;
    const impactSideC = rollSideOffset * 0.65 + (random() - 0.5) * 18;
    const rollDuration = Math.max(0.001, restStart - rollStart);
    const rollPoints = buildRollContactPoints(random, {
      landing,
      direction,
      side,
      rollStart,
      restStart,
      rollDistance,
      rollSideOffset,
      rollStartPoint,
      collisionContext
    });
    const points = [
      {
        t: 0,
        x: start.x,
        y: start.y,
        z: startHeight,
        mode: 'flight'
      },
      makeTrackPoint(firstImpactT, start, rollStartPoint, 0.32, side, impactSideA, 0, 'impact', 0.92),
      makeTrackPoint(secondImpactT, start, rollStartPoint, 0.66, side, impactSideB, 0, 'impact', 0.58),
      makeTrackPoint(thirdImpactT, start, rollStartPoint, 0.91, side, impactSideC, 0, 'impact', 0.30),
      {
        t: rollStart,
        u: 0,
        x: rollStartPoint.x,
        y: rollStartPoint.y,
        z: 0,
        mode: 'roll',
        impactStrength: 0.12
      },
      ...rollPoints,
      {
        t: restStart,
        u: 1,
        x: landing.x,
        y: landing.y,
        z: 0,
        mode: 'rest'
      },
      {
        t: 1,
        u: 1,
        x: landing.x,
        y: landing.y,
        z: 0,
        mode: 'rest'
      }
    ].sort((a, b) => a.t - b.t);
    const segments = [];
    for (let i = 1; i < points.length; i += 1) {
      const a = points[i - 1];
      const b = points[i];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const length = Math.hypot(dx, dy);
      const dir = length > 0.001 ? normalizeVector(dx, dy, 0) : direction;
      segments.push({
        a,
        b,
        dir,
        length,
        arcHeight: contactArcHeight(i - 1, a, b),
        mode: segmentMode(a, b)
      });
    }
    let remaining = 0;
    for (let i = segments.length - 1; i >= 0; i -= 1) {
      segments[i].remainingAfter = remaining;
      remaining += segments[i].length;
    }
    return {
      type: 'piecewise-contact-track',
      points,
      segments,
      totalDistance: remaining
    };
  }

  function makeTrackPoint(t, start, end, along, side, sideOffset, z, mode, impactStrength) {
    return {
      t,
      x: lerp(start.x, end.x, along) + side.x * sideOffset,
      y: lerp(start.y, end.y, along) + side.y * sideOffset,
      z: z || 0,
      mode,
      impactStrength: impactStrength || 0
    };
  }

  function segmentMode(a, b) {
    if (a.mode === 'rest' || b.mode === 'rest') return 'rest';
    if (a.mode === 'roll' || b.mode === 'roll') return 'roll';
    return 'flight';
  }

  function contactArcHeight(index, a, b) {
    if (a.z > 0 || b.z > 0) return 0;
    if (a.mode === 'impact' && b.mode === 'impact') return index <= 1 ? 42 : 17;
    if (a.mode === 'collision' || b.mode === 'collision') return 3;
    if (a.mode === 'impact' && b.mode === 'roll') return 6;
    return 0;
  }

  function buildRollContactPoints(random, config) {
    const {
      landing,
      direction,
      side,
      rollStart,
      restStart,
      rollDistance,
      rollSideOffset,
      collisionContext
    } = config;
    const duration = Math.max(0.001, restStart - rollStart);
    const points = [
      rollContactPoint(0.22, landing, direction, side, rollStart, duration, rollDistance, rollSideOffset, 'roll', random),
      rollContactPoint(0.42, landing, direction, side, rollStart, duration, rollDistance, rollSideOffset, 'roll', random),
      rollContactPoint(0.61, landing, direction, side, rollStart, duration, rollDistance, rollSideOffset, 'roll', random),
      rollContactPoint(0.77, landing, direction, side, rollStart, duration, rollDistance, rollSideOffset, 'roll', random),
      rollContactPoint(0.90, landing, direction, side, rollStart, duration, rollDistance, rollSideOffset, 'roll', random)
    ];
    const collisions = detectDiceCollisionContacts(random, config);
    collisions.forEach((collision) => {
      points.push(collision);
      points.push(rollContactPoint(
        Math.min(0.91, collision.u + 0.075 + random() * 0.035),
        landing,
        direction,
        side,
        rollStart,
        duration,
        rollDistance,
        rollSideOffset * 0.7,
        'roll',
        random
      ));
    });
    return points
      .filter((point) => point.t > rollStart && point.t < restStart)
      .sort((a, b) => a.t - b.t);
  }

  function rollContactPoint(u, landing, direction, side, rollStart, duration, rollDistance, rollSideOffset, mode, random) {
    const clamped = clamp(u, 0, 1);
    const remaining = Math.pow(1 - clamped, ROLL_DECEL_EXP);
    const sideRemaining = Math.pow(1 - clamped, ROLL_SIDE_DECEL_EXP);
    const jitter = random ? (random() - 0.5) * 10 * Math.pow(1 - clamped, 1.85) : 0;
    return {
      t: rollStart + duration * clamped,
      u: clamped,
      x: landing.x - direction.x * rollDistance * remaining + side.x * (rollSideOffset * sideRemaining + jitter),
      y: landing.y - direction.y * rollDistance * remaining + side.y * (rollSideOffset * sideRemaining + jitter),
      z: 0,
      mode: mode || 'roll'
    };
  }

  function detectDiceCollisionContacts(random, config) {
    const {
      landing,
      direction,
      side,
      rollStart,
      restStart,
      rollDistance,
      rollSideOffset,
      collisionContext
    } = config;
    const others = collisionContext && Array.isArray(collisionContext.otherLandings) ? collisionContext.otherLandings : [];
    if (!others.length) return [];
    const duration = Math.max(0.001, restStart - rollStart);
    const candidates = [];
    others.forEach((other) => {
      if (!other) return;
      let best = null;
      for (let step = 2; step <= 9; step += 1) {
        const u = step / 10;
        const base = rollContactPoint(u, landing, direction, side, rollStart, duration, rollDistance, rollSideOffset, 'roll');
        const distance = Math.hypot(base.x - other.x, base.y - other.y);
        if (!best || distance < best.distance) best = { u, base, other, distance };
      }
      if (!best || best.distance > DIE_SIZE * 1.42) return;
      const away = normalizeVector(best.base.x - best.other.x, best.base.y - best.other.y, 0);
      const sideSign = away.x * side.x + away.y * side.y >= 0 ? 1 : -1;
      const shove = clamp((DIE_SIZE * 1.42 - best.distance) * 0.58 + 13 + random() * 10, 14, 34);
      const u = clamp(best.u + (random() - 0.5) * 0.04, 0.16, 0.86);
      const base = rollContactPoint(u, landing, direction, side, rollStart, duration, rollDistance, rollSideOffset, 'collision');
      candidates.push({
        t: base.t,
        u,
        x: base.x + away.x * shove + side.x * sideSign * 5,
        y: base.y + away.y * shove + side.y * sideSign * 5,
        z: 0,
        mode: 'collision',
        impactStrength: clamp(0.38 + (DIE_SIZE * 1.42 - best.distance) / 100, 0.38, 0.68),
        collisionStrength: clamp((DIE_SIZE * 1.42 - best.distance) / DIE_SIZE, 0.2, 0.9),
        collisionWith: best.other.id || ''
      });
    });
    return candidates
      .sort((a, b) => b.collisionStrength - a.collisionStrength)
      .slice(0, 2)
      .sort((a, b) => a.t - b.t);
  }

  function backSolvedStateAt(t, config) {
    const sampled = sampleBackSolvedContactTrack(config.contactTrack, t, config);
    const q = backwardSolvedOrientationForPosition(sampled.x, sampled.y, sampled.z, t, config, sampled);
    return {
      x: sampled.x,
      y: sampled.y,
      z: sampled.z,
      q,
      impactStrength: sampled.impactStrength || 0,
      collisionStrength: sampled.collisionStrength || 0
    };
  }

  function sampleBackSolvedContactTrack(track, t, config) {
    const fallback = {
      x: config.landing.x,
      y: config.landing.y,
      z: 0,
      dir: config.direction,
      remainingDistance: 0,
      impactStrength: 0,
      mode: 'rest'
    };
    if (!track || !Array.isArray(track.segments) || !track.segments.length) return fallback;
    const clamped = clamp(t, 0, 1);
    const first = track.points[0];
    if (clamped <= first.t) {
      return {
        x: first.x,
        y: first.y,
        z: first.z || 0,
        dir: track.segments[0].dir,
        remainingDistance: track.totalDistance || 0,
        impactStrength: 0,
        mode: first.mode || 'flight'
      };
    }
    for (let i = 0; i < track.segments.length; i += 1) {
      const segment = track.segments[i];
      const a = segment.a;
      const b = segment.b;
      if (clamped > b.t) continue;
      const local = clamp((clamped - a.t) / Math.max(0.0001, b.t - a.t), 0, 1);
      const move = contactSegmentEase(local, segment);
      const x = lerp(a.x, b.x, move);
      const y = lerp(a.y, b.y, move);
      let z = lerp(a.z || 0, b.z || 0, move);
      if (segment.arcHeight > 0) z += Math.sin(Math.PI * local) * segment.arcHeight;
      const distanceToB = Math.hypot(b.x - x, b.y - y);
      const hitWindow = Math.abs(clamped - b.t) <= 0.013;
      return {
        x,
        y,
        z,
        dir: segment.dir,
        remainingDistance: distanceToB + (segment.remainingAfter || 0),
        impactStrength: hitWindow ? (b.impactStrength || 0) : 0,
        collisionStrength: hitWindow ? (b.collisionStrength || 0) : 0,
        mode: segment.mode
      };
    }
    return fallback;
  }

  function contactSegmentEase(local, segment) {
    const t = clamp(local, 0, 1);
    const mode = segment && segment.mode || '';
    if (mode === 'rest') return smootherStep(t);
    if (mode === 'roll') {
      const a = segment.a || {};
      const b = segment.b || {};
      const au = Number.isFinite(Number(a.u)) ? clamp(Number(a.u), 0, 1) : 0;
      const bu = Number.isFinite(Number(b.u)) ? clamp(Number(b.u), 0, 1) : 1;
      if (bu > au + 0.0001) {
        const start = rollDistanceProgress(au);
        const end = rollDistanceProgress(bu);
        const current = rollDistanceProgress(lerp(au, bu, t));
        return clamp((current - start) / Math.max(0.0001, end - start), 0, 1);
      }
      return smootherStep(t);
    }
    return t;
  }

  function rollDistanceProgress(u) {
    const t = clamp(u, 0, 1);
    return 1 - Math.pow(1 - t, ROLL_DECEL_EXP);
  }

  function bounceHeightAt(t, startHeight, firstImpactT, secondImpactT, thirdImpactT) {
    if (t <= firstImpactT) {
      const p = clamp(t / Math.max(0.0001, firstImpactT), 0, 1);
      return startHeight * Math.pow(1 - p, 1.72);
    }
    if (t <= secondImpactT) {
      const p = clamp((t - firstImpactT) / Math.max(0.0001, secondImpactT - firstImpactT), 0, 1);
      return Math.sin(Math.PI * p) * 46 * Math.pow(1 - p * 0.18, 1.1);
    }
    if (t <= thirdImpactT) {
      const p = clamp((t - secondImpactT) / Math.max(0.0001, thirdImpactT - secondImpactT), 0, 1);
      return Math.sin(Math.PI * p) * 18 * Math.pow(1 - p * 0.28, 1.15);
    }
    return 0;
  }

  function impactStrengthAt(t, firstImpactT, secondImpactT, thirdImpactT) {
    if (Math.abs(t - firstImpactT) <= 0.012) return 0.9;
    if (Math.abs(t - secondImpactT) <= 0.012) return 0.58;
    if (Math.abs(t - thirdImpactT) <= 0.012) return 0.28;
    return 0;
  }

  function backwardSolvedOrientationForPosition(x, y, z, t, config, sampled) {
    const { targetQ, rollStart, restStart, direction } = config;
    if (t >= restStart) return targetQ;
    const remainingDistance = Math.max(0, Number(sampled && sampled.remainingDistance) || 0);
    const segmentDir = sampled && sampled.dir ? sampled.dir : direction;
    const rollProgress = clamp((t - rollStart) / Math.max(0.0001, restStart - rollStart), 0, 1);
    const segmentWeight = 0.22 + 0.48 * smootherStep(rollProgress);
    const smoothDir = normalizeVector(
      direction.x * (1 - segmentWeight) + segmentDir.x * segmentWeight,
      direction.y * (1 - segmentWeight) + segmentDir.y * segmentWeight,
      0
    );
    const axis = normalizeVector(-smoothDir.y, smoothDir.x, 0);
    const rollDegrees = remainingDistance / Math.max(1, DIE_SIZE * 0.44) * 57.295779513 * 1.18;
    let q = quatNormalize(quatMultiply(quatFromAxisAngle(axis.x, axis.y, axis.z, -rollDegrees), targetQ));
    if (t >= rollStart) {
      const wobble = Math.sin(remainingDistance / Math.max(1, DIE_SIZE) * 1.7) * Math.pow(1 - rollProgress, 2.2) * 8.5;
      if (Math.abs(wobble) > 0.01) {
        q = quatNormalize(quatMultiply(quatFromAxisAngle(smoothDir.x, smoothDir.y, 0.14, wobble), q));
      }
      const settleBlend = smootherStep(clamp((t - (restStart - 0.105)) / 0.105, 0, 1));
      if (settleBlend > 0) q = quatSlerp(q, targetQ, settleBlend);
    }
    if (t < rollStart && z > 0.5) {
      const lift = clamp(z / 96, 0, 1);
      const airAxis = normalizeVector(axis.x * 0.92 + smoothDir.x * 0.10, axis.y * 0.92 + smoothDir.y * 0.10, 0.18);
      const airDegrees = (remainingDistance / Math.max(1, DIE_SIZE)) * 12 * lift;
      q = quatNormalize(quatMultiply(quatFromAxisAngle(airAxis.x, airAxis.y, airAxis.z, -airDegrees), q));
    }
    return q;
  }

  function annotateFrameVelocity(frames, dt) {
    for (let i = 0; i < frames.length; i += 1) {
      const current = frames[i];
      const next = frames[i + 1] || current;
      const distance = Math.hypot((next.x || 0) - (current.x || 0), (next.y || 0) - (current.y || 0), (next.z || 0) - (current.z || 0));
      current.linearSpeed = i < frames.length - 1 ? distance / Math.max(0.0001, dt) : 0;
      current.angularSpeed = i < frames.length - 1 ? quatAngularDistanceDegrees(current.q, next.q) / Math.max(0.0001, dt) : 0;
      current.rollDistance = distance;
    }
  }

  function compressPhysicsFrames(frames, die) {
    if (!Array.isArray(frames) || frames.length <= 36) return frames || [];
    if (Math.round(Number(die && die.sides) || 12) === 12) return frames;
    const result = [];
    for (let i = 0; i < frames.length; i += 1) {
      const frame = frames[i];
      if (i === 0 || i === frames.length - 1 || frame.impactStrength > 0 || frame.collisionStrength > 0 || i % 3 === 0 || frame.t >= PHYSICS_ROLL_START) {
        result.push(frame);
      }
    }
    return result;
  }

  function sampleIntegratedRigidBodyPath(path, progress) {
    const t = clamp(progress, 0, 1);
    const frames = path.keyframes || [];
    if (!frames.length) return { x: 0, y: 0, rx: 0, ry: 0, rz: 0 };
    const first = frames[0];
    const last = frames[frames.length - 1];
    if (t <= first.t) return keyframePose(first);
    if (t >= last.t) {
      return {
        x: path.landing.x,
        y: path.landing.y,
        z: 0,
        rx: path.pose.rx,
        ry: path.pose.ry,
        rz: path.pose.rz,
        rotationCss: last.rotationCss
      };
    }
    for (let i = 1; i < frames.length; i += 1) {
      const a = frames[i - 1];
      const b = frames[i];
      if (t > b.t) continue;
      const local = clamp((t - a.t) / Math.max(0.0001, b.t - a.t), 0, 1);
      const q = quatSlerp(a.q, b.q, local);
      const euler = eulerFromQuat(q);
      const position = smoothFramePosition(frames, i - 1, local);
      return {
        x: position.x,
        y: position.y,
        z: position.z,
        rx: euler.rx,
        ry: euler.ry,
        rz: euler.rz,
        rotationCss: quatToCss(q)
      };
    }
    return keyframePose(last);
  }

  function smoothFramePosition(frames, index, local) {
    const a = frames[index] || frames[0] || {};
    const b = frames[index + 1] || a;
    const p0 = frames[Math.max(0, index - 1)] || a;
    const p3 = frames[Math.min(frames.length - 1, index + 2)] || b;
    const t = clamp(local, 0, 1);
    return {
      x: catmullRom(p0.x || 0, a.x || 0, b.x || 0, p3.x || 0, t),
      y: catmullRom(p0.y || 0, a.y || 0, b.y || 0, p3.y || 0, t),
      z: Math.max(0, catmullRom(p0.z || 0, a.z || 0, b.z || 0, p3.z || 0, t))
    };
  }

  function solvePhysicalCubeOrientations(keyframes, pose, random) {
    const last = keyframes[keyframes.length - 1];
    last.q = quatFromEuler(pose.rx, pose.ry, pose.rz);
    last.rx = pose.rx;
    last.ry = pose.ry;
    last.rz = pose.rz;
    last.rotationCss = quatToCss(last.q);
    for (let i = keyframes.length - 2; i >= 0; i -= 1) {
      const a = keyframes[i];
      const b = keyframes[i + 1];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const distance = Math.hypot(dx, dy);
      const axis = rollAxisForMotion(dx, dy, random);
      const rollAngle = physicalRollAngle(distance, i, keyframes.length, random);
      const inverseRoll = quatFromAxisAngle(axis.x, axis.y, axis.z, -rollAngle);
      a.q = quatNormalize(quatMultiply(inverseRoll, b.q));
      a.rx = b.rx - axis.x * rollAngle * 0.72;
      a.ry = b.ry - axis.y * rollAngle * 0.72;
      a.rz = b.rz - axis.z * rollAngle * 0.55;
      a.rotationCss = quatToCss(a.q);
      a.rollAxis = axis;
      a.rollAngle = rollAngle;
      a.rollDistance = distance;
    }
    for (let i = 1; i < keyframes.length; i += 1) {
      const a = keyframes[i - 1];
      const b = keyframes[i];
      b.rollAxis = a.rollAxis;
      b.rollAngle = a.rollAngle;
      b.rollDistance = a.rollDistance;
    }
  }

  function rollAxisForMotion(dx, dy, random) {
    const len = Math.hypot(dx, dy) || 1;
    const surfaceX = dy / len;
    const surfaceY = -dx / len;
    const tumbleZ = (random() - 0.5) * 0.18;
    return normalizeVector(surfaceX, surfaceY, tumbleZ);
  }

  function physicalRollAngle(distance, index, count, random) {
    const faceTurns = Math.max(0.28, distance / DIE_SIZE);
    const base = faceTurns * 78 * (0.78 + random() * 0.32);
    if (index >= count - 3) return clamp(base, 4, 42);
    if (index >= count - 4) return clamp(base, 20, 86);
    return clamp(base, 54, 158);
  }

  function samplePhysicalCubeRollPath(path, progress) {
    const t = clamp(progress, 0, 1);
    const keyframes = path.keyframes || [];
    if (!keyframes.length) return { x: 0, y: 0, rx: 0, ry: 0, rz: 0 };
    const first = keyframes[0];
    const last = keyframes[keyframes.length - 1];
    if (t <= first.t) return keyframePose(first);
    if (t >= last.t) return keyframePose(last);
    for (let i = 1; i < keyframes.length; i += 1) {
      const a = keyframes[i - 1];
      const b = keyframes[i];
      if (t > b.t) continue;
      const span = Math.max(0.0001, b.t - a.t);
      const local = clamp((t - a.t) / span, 0, 1);
      const onSurface = !!(a.contact && b.contact);
      const moveEase = onSurface ? surfaceTravelEase(local) : easeOutCubic(local);
      const rotateEase = b.contact ? surfaceRollEase(local) : easeInOutCubic(local);
      const lift = Math.sin(Math.PI * local) * Math.max(0, a.arcHeight || 0);
      const z = lerp(a.z || 0, b.z || 0, moveEase) + lift * (onSurface ? 0.16 : 0.44);
      const q = quatSlerp(a.q, b.q, rotateEase);
      return {
        x: lerp(a.x, b.x, moveEase),
        y: lerp(a.y, b.y, moveEase) - lift * (onSurface ? 0.04 : 0.12),
        z,
        rx: lerp(a.rx || 0, b.rx || 0, rotateEase),
        ry: lerp(a.ry || 0, b.ry || 0, rotateEase),
        rz: lerp(a.rz || 0, b.rz || 0, rotateEase),
        rotationCss: quatToCss(q)
      };
    }
    return keyframePose(last);
  }

  function keyframePose(frame) {
    return {
      x: frame.x,
      y: frame.y,
      z: frame.z || 0,
      rx: frame.rx || 0,
      ry: frame.ry || 0,
      rz: frame.rz || 0,
      rotationCss: frame.rotationCss
    };
  }

  function edgeRollEase(value) {
    return surfaceRollEase(value);
  }

  function surfaceTravelEase(value) {
    const t = clamp(value, 0, 1);
    return 1 - Math.pow(1 - t, 1.6);
  }

  function surfaceRollEase(value) {
    const t = clamp(value, 0, 1);
    return 1 - Math.pow(1 - t, 1.85);
  }

  function quatFromEuler(rx, ry, rz) {
    const qx = quatFromAxisAngle(1, 0, 0, rx);
    const qy = quatFromAxisAngle(0, 1, 0, ry);
    const qz = quatFromAxisAngle(0, 0, 1, rz);
    return quatNormalize(quatMultiply(quatMultiply(qx, qy), qz));
  }

  function quatRandomDiceAttitude(random) {
    return quatNormalize(quatMultiply(
      quatFromAxisAngle(1, 0, 0, -45 - random() * 210),
      quatFromAxisAngle(0, 1, 0, -150 + random() * 300)
    ));
  }

  function integrateAngularVelocity(q, angular, dt) {
    const speed = Math.hypot(angular.x, angular.y, angular.z);
    if (!Number.isFinite(speed) || speed < 0.001) return q;
    const axis = normalizeVector(angular.x, angular.y, angular.z);
    const delta = quatFromAxisAngle(axis.x, axis.y, axis.z, speed * dt);
    return quatNormalize(quatMultiply(delta, q));
  }

  function eulerFromQuat(q) {
    const ysqr = q.y * q.y;
    const t0 = 2 * (q.w * q.x + q.y * q.z);
    const t1 = 1 - 2 * (q.x * q.x + ysqr);
    const roll = Math.atan2(t0, t1);
    let t2 = 2 * (q.w * q.y - q.z * q.x);
    t2 = clamp(t2, -1, 1);
    const pitch = Math.asin(t2);
    const t3 = 2 * (q.w * q.z + q.x * q.y);
    const t4 = 1 - 2 * (ysqr + q.z * q.z);
    const yaw = Math.atan2(t3, t4);
    return {
      rx: roll * 180 / Math.PI,
      ry: pitch * 180 / Math.PI,
      rz: yaw * 180 / Math.PI
    };
  }

  function quatFromAxisAngle(x, y, z, degrees) {
    const axis = normalizeVector(x, y, z);
    const half = (degrees * Math.PI / 180) / 2;
    const sin = Math.sin(half);
    return quatNormalize({
      w: Math.cos(half),
      x: axis.x * sin,
      y: axis.y * sin,
      z: axis.z * sin
    });
  }

  function quatMultiply(a, b) {
    return {
      w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
      x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
      y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
      z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w
    };
  }

  function quatNormalize(q) {
    const length = Math.hypot(q.w, q.x, q.y, q.z) || 1;
    return {
      w: q.w / length,
      x: q.x / length,
      y: q.y / length,
      z: q.z / length
    };
  }

  function quatSlerp(a, b, t) {
    let target = b;
    let cos = a.w * b.w + a.x * b.x + a.y * b.y + a.z * b.z;
    if (cos < 0) {
      cos = -cos;
      target = { w: -b.w, x: -b.x, y: -b.y, z: -b.z };
    }
    if (cos > 0.9995) {
      return quatNormalize({
        w: lerp(a.w, target.w, t),
        x: lerp(a.x, target.x, t),
        y: lerp(a.y, target.y, t),
        z: lerp(a.z, target.z, t)
      });
    }
    const theta = Math.acos(clamp(cos, -1, 1));
    const sinTheta = Math.sin(theta) || 1;
    const wa = Math.sin((1 - t) * theta) / sinTheta;
    const wb = Math.sin(t * theta) / sinTheta;
    return quatNormalize({
      w: a.w * wa + target.w * wb,
      x: a.x * wa + target.x * wb,
      y: a.y * wa + target.y * wb,
      z: a.z * wa + target.z * wb
    });
  }

  function quatAngularDistanceDegrees(a, b) {
    if (!a || !b) return 0;
    const dot = Math.abs(clamp(a.w * b.w + a.x * b.x + a.y * b.y + a.z * b.z, -1, 1));
    return 2 * Math.acos(dot) * 180 / Math.PI;
  }

  function quatToCss(q) {
    const n = quatNormalize(q);
    const x = n.x;
    const y = n.y;
    const z = n.z;
    const w = n.w;
    const xx = x * x;
    const yy = y * y;
    const zz = z * z;
    const xy = x * y;
    const xz = x * z;
    const yz = y * z;
    const wx = w * x;
    const wy = w * y;
    const wz = w * z;
    const matrix = [
      1 - 2 * (yy + zz),
      2 * (xy + wz),
      2 * (xz - wy),
      0,
      2 * (xy - wz),
      1 - 2 * (xx + zz),
      2 * (yz + wx),
      0,
      2 * (xz + wy),
      2 * (yz - wx),
      1 - 2 * (xx + yy),
      0,
      0,
      0,
      0,
      1
    ];
    return `matrix3d(${matrix.map(formatMatrixNumber).join(', ')})`;
  }

  function normalizeVector(x, y, z) {
    const length = Math.hypot(x, y, z) || 1;
    return { x: x / length, y: y / length, z: z / length };
  }

  function clonePose(value) {
    return { x: value.x, y: value.y, rx: value.rx, ry: value.ry, rz: value.rz };
  }

  function layoutGrid(list, centerX, topY, cell, columns) {
    const result = new Map();
    const count = list.length;
    const cols = Math.max(1, Math.min(columns, count || columns));
    const rows = Math.max(1, Math.ceil(count / cols));
    const width = (cols - 1) * cell;
    const height = (rows - 1) * cell;
    list.forEach((die, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      result.set(die.id, {
        x: centerX - width / 2 + col * cell,
        y: topY - height / 2 + row * cell
      });
    });
    return result;
  }

  function finalPositions(dice, width, height) {
    const grouped = groupDice(dice);
    const cell = width < 620 ? 58 : 64;
    const bottomBand = Math.max(180, Math.min(300, height * 0.34));
    const baseY = Math.max(88, height - bottomBand);
    const centerX = width / 2;
    const keptCols = Math.max(1, Math.min(4, Math.ceil(Math.sqrt(grouped.kept.length || 1)) + 1));
    const echoCols = Math.max(1, Math.min(4, Math.ceil(Math.sqrt(grouped.echo.length || 1)) + 1));
    const initiativeCols = Math.max(1, Math.min(3, Math.ceil(Math.sqrt(grouped.initiative.length || 1)) + 1));
    const otherCols = Math.max(2, Math.min(10, Math.ceil(Math.sqrt(grouped.other.length || 1)) + 2));
    const positions = new Map();
    const merge = (map) => map.forEach((value, key) => positions.set(key, value));
    merge(layoutGrid(grouped.kept, centerX - Math.min(180, width * 0.20), baseY, cell, keptCols));
    merge(layoutGrid(grouped.echo, centerX + Math.min(180, width * 0.20), baseY, cell, echoCols));
    merge(layoutGrid(grouped.initiative, centerX, baseY, cell, initiativeCols));
    merge(layoutGrid(grouped.other, centerX, baseY + 120, Math.max(34, cell - 8), otherCols));
    return { positions, groups: grouped, baseY };
  }

  function addGroupLabels(root, layout) {
    const groups = [
      { key: 'kept', dice: layout.groups.kept, x: 34, y: layout.baseY - 52 },
      { key: 'echo', dice: layout.groups.echo, x: 66, y: layout.baseY - 52 },
      { key: 'initiative', dice: layout.groups.initiative, x: 50, y: layout.baseY - 52 }
    ];
    groups.forEach((group) => {
      if (!group.dice || !group.dice.length) return;
      const label = document.createElement('div');
      label.className = `t12-dice-overlay-label t12-dice-overlay-label-${group.key}`;
      label.textContent = groupLabelText(group.key, group.dice);
      label.style.left = `${group.x}%`;
      label.style.top = `${Math.round(group.y)}px`;
      root.appendChild(label);
    });
  }

  function groupLabelText(groupKey, dice) {
    const list = Array.isArray(dice) ? dice : [];
    const suffix = list.length > 1 ? ` (${list.length})` : '';
    if (groupKey === 'kept') {
      const isEchoDifficulty = list.some((die) => die && die.echoDifficulty);
      return `${isEchoDifficulty ? 'Ekko T12' : 'Gjeldende T12'}${suffix}`;
    }
    if (groupKey === 'echo') return `Ekko${suffix}`;
    if (groupKey === 'initiative') return `Initiativ${suffix}`;
    return `Terninger${suffix}`;
  }

  function stopActiveAnimation() {
    stopDiceAudio();
    if (!activeAnimation) return;
    if (activeAnimation.frame) cancelAnimationFrame(activeAnimation.frame);
    if (activeAnimation.timeout) clearTimeout(activeAnimation.timeout);
    activeAnimation = null;
  }

  function hideOverlay() {
    stopActiveAnimation();
    if (!overlayRoot) return;
    overlayRoot.hidden = true;
    overlayRoot.classList.remove('settled', 'reduced-motion');
    if (stageEl) stageEl.innerHTML = '';
  }

  function releaseDiceAudio(playback) {
    if (!playback || playback.released) return;
    playback.released = true;
    playback.player.onended = playback.player.onerror = playback.player.onloadedmetadata = null;
    playback.player.pause();
    playback.player.removeAttribute('src');
    playback.player.load();
    window.URL.revokeObjectURL(playback.url);
    if (activeAudio === playback) activeAudio = null;
  }

  function stopDiceAudio() {
    audioGeneration += 1;
    pendingAudio = null;
    releaseDiceAudio(activeAudio);
  }

  function scheduleDiceRollAudio(nodes, width) {
    if (!Array.isArray(nodes) || !nodes.length || typeof window === 'undefined') return false;
    const AudioCtor = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!AudioCtor || !window.Audio || !window.URL) return false;
    const impacts = [];
    const count = Math.min(nodes.length, MAX_SOUND_DICE);
    for (let i = 0; i < count; i += 1) {
      const node = nodes[i];
      const frames = node && node.path && Array.isArray(node.path.keyframes) ? node.path.keyframes : [];
      if (!node) continue;
      const pan = clamp(((node.landX || width / 2) / Math.max(1, width)) * 2 - 1, -0.85, 0.85);
      const throwSeconds = (Number(node.throwMs) || Number(node.path && node.path.durationMs) || THROW_MS) / 1000;
      frames.forEach((frame, frameIndex) => {
        if (!frame.contact || frame.impactStrength <= 0 || frame.t >= 0.985) return;
        const delaySeconds = Math.max(0, Number(node.throwDelayMs) || 0) / 1000;
        const time = SOUND_LEAD_SECONDS + delaySeconds + frame.t * throwSeconds + (i % 5) * 0.006 + frameIndex * 0.003;
        const distance = frame.rollDistance || 40;
        const intensity = clamp(frame.impactStrength * (0.72 + Math.min(1.1, distance / 240)), 0.08, 1.15);
        if (Number.isFinite(time) && time >= 0 && time < 12 && Number.isFinite(intensity)) {
          impacts.push({ time, intensity, pan });
        }
      });
    }
    stopDiceAudio();
    if (!impacts.length) return false;
    pendingAudio = { generation: audioGeneration, startedAt: performance.now(), impacts, AudioCtor };
    renderPendingDiceAudio();
    return true;
  }

  // Real-time AudioContext construction can synchronously wait on the audio device.
  // Render the same impact graph offline; media playback must never hold up a roll.
  async function renderPendingDiceAudio() {
    if (audioRendering || !pendingAudio) return;
    const job = pendingAudio;
    pendingAudio = null;
    audioRendering = true;
    try {
      const duration = job.impacts.reduce((end, impact) => Math.max(end, impact.time + 0.13), 0);
      const ctx = new job.AudioCtor(2, Math.ceil(duration * 48000), 48000);
      job.impacts.forEach(impact => playDieImpact(ctx, impact.time, impact.intensity, impact.pan));
      const buffer = await ctx.startRendering();
      if (job.generation !== audioGeneration) return;
      const blob = await diceAudioWav(buffer, job.generation);
      if (!blob || job.generation !== audioGeneration) return;
      const elapsed = (performance.now() - job.startedAt) / 1000;
      if (elapsed >= duration) return;
      const player = new window.Audio();
      const playback = { player, url: window.URL.createObjectURL(blob), released: false };
      activeAudio = playback;
      const release = () => releaseDiceAudio(playback);
      player.onended = player.onerror = release;
      player.onloadedmetadata = () => {
        if (playback.released) return;
        const offset = (performance.now() - job.startedAt) / 1000;
        if (offset >= duration) { release(); return; }
        player.currentTime = Math.max(0, offset);
      };
      player.src = playback.url;
      const playing = player.play();
      if (playing && playing.catch) playing.catch(release);
    } catch (error) {
      // Unsupported audio or denied autoplay must not interfere with roll delivery.
      if (job.generation === audioGeneration) releaseDiceAudio(activeAudio);
    } finally {
      audioRendering = false;
      if (pendingAudio) renderPendingDiceAudio();
    }
  }

  async function diceAudioWav(buffer, generation) {
    const channels = [buffer.getChannelData(0), buffer.getChannelData(1)];
    const bytes = new ArrayBuffer(44 + buffer.length * 4);
    const view = new DataView(bytes);
    const label = (offset, text) => {
      for (let i = 0; i < text.length; i += 1) view.setUint8(offset + i, text.charCodeAt(i));
    };
    label(0, 'RIFF'); view.setUint32(4, bytes.byteLength - 8, true);
    label(8, 'WAVE'); label(12, 'fmt '); view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); view.setUint16(22, 2, true);
    view.setUint32(24, buffer.sampleRate, true); view.setUint32(28, buffer.sampleRate * 4, true);
    view.setUint16(32, 4, true); view.setUint16(34, 16, true);
    label(36, 'data'); view.setUint32(40, buffer.length * 4, true);
    for (let start = 0; start < buffer.length; start += 16384) {
      if (generation !== audioGeneration) return null;
      const end = Math.min(buffer.length, start + 16384);
      for (let i = start; i < end; i += 1) {
        for (let channel = 0; channel < 2; channel += 1) {
          const sample = clamp(channels[channel][i], -1, 1);
          view.setInt16(44 + i * 4 + channel * 2, Math.round(sample * (sample < 0 ? 32768 : 32767)), true);
        }
      }
      if (end < buffer.length) await new Promise(resolve => setTimeout(resolve, 0));
    }
    return new Blob([bytes], { type: 'audio/wav' });
  }

  function playDieImpact(ctx, time, intensity, pan) {
    if (!ctx || !Number.isFinite(time)) return;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, time);
    master.gain.exponentialRampToValueAtTime(Math.max(0.0002, 0.115 * intensity), time + 0.006);
    master.gain.exponentialRampToValueAtTime(0.0001, time + 0.115);
    connectWithPan(ctx, master, pan);

    const thump = ctx.createOscillator();
    thump.type = 'triangle';
    thump.frequency.setValueAtTime(145 + 30 * intensity, time);
    thump.frequency.exponentialRampToValueAtTime(48 + 16 * intensity, time + 0.095);
    thump.connect(master);
    thump.start(time);
    thump.stop(time + 0.12);

    const tickGain = ctx.createGain();
    tickGain.gain.setValueAtTime(0.0001, time);
    tickGain.gain.exponentialRampToValueAtTime(Math.max(0.0002, 0.028 * intensity), time + 0.003);
    tickGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.030);
    connectWithPan(ctx, tickGain, pan * 0.8);
    const tick = ctx.createOscillator();
    tick.type = 'square';
    tick.frequency.setValueAtTime(840 + 240 * intensity, time);
    tick.frequency.exponentialRampToValueAtTime(520 + 110 * intensity, time + 0.026);
    tick.connect(tickGain);
    tick.start(time);
    tick.stop(time + 0.034);
  }

  function connectWithPan(ctx, source, pan) {
    if (ctx.createStereoPanner) {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(clamp(pan || 0, -1, 1), ctx.currentTime);
      source.connect(panner);
      panner.connect(ctx.destination);
      return panner;
    }
    source.connect(ctx.destination);
    return source;
  }

  function dicePlanWorkerUrl() {
    if (typeof window === 'undefined') return WORKER_SCRIPT_NAME;
    try {
      return new URL(WORKER_SCRIPT_NAME, diceOverlayScriptUrl || window.location.href).href;
    } catch (error) {
      return WORKER_SCRIPT_NAME;
    }
  }

  function getPathPlanWorker() {
    if (pathPlanWorkerFailed || typeof Worker === 'undefined') return null;
    if (pathPlanWorker) return pathPlanWorker;
    try {
      pathPlanWorker = new Worker(dicePlanWorkerUrl(), { name: 't12-dice-physics-worker' });
      pathPlanWorker.addEventListener('error', () => {
        pathPlanWorkerFailed = true;
        if (pathPlanWorker) {
          try { pathPlanWorker.terminate(); } catch (error) {}
        }
        pathPlanWorker = null;
      });
      return pathPlanWorker;
    } catch (error) {
      pathPlanWorkerFailed = true;
      pathPlanWorker = null;
      return null;
    }
  }

  function shouldUsePathWorker(dice, options) {
    if (options && options.forceWorkerPlan) return true;
    if (options && options.disableWorkerPlan) return false;
    return Array.isArray(dice) && dice.length >= WORKER_MIN_DICE;
  }

  function requestWorkerPathPlans(dice, width, height, seedText, options) {
    if (!shouldUsePathWorker(dice, options)) return null;
    const worker = getPathPlanWorker();
    if (!worker) return null;
    const requestId = `t12-dice-plan-${Date.now()}-${++pathPlanRequestSeq}`;
    return new Promise((resolve) => {
      let settled = false;
      const timeout = setTimeout(() => {
        if (settled) return;
        settled = true;
        worker.removeEventListener('message', onMessage);
        resolve(null);
      }, Math.max(120, Number(options && options.workerTimeoutMs) || WORKER_TIMEOUT_MS));
      function finish(value) {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        worker.removeEventListener('message', onMessage);
        resolve(value);
      }
      function onMessage(event) {
        const data = event && event.data ? event.data : {};
        if (data.requestId !== requestId) return;
        if (data.type === 't12-dice-plan-paths-result' && Array.isArray(data.plans)) {
          finish(data.plans);
        } else if (data.type === 't12-dice-plan-paths-error') {
          finish(null);
        }
      }
      worker.addEventListener('message', onMessage);
      try {
        worker.postMessage({
          type: 't12-dice-plan-paths',
          requestId,
          seedText,
          dice: dice.map((die) => ({
            id: die.id,
            kind: die.kind,
            letter: die.letter,
            sign: die.sign,
            value: die.value,
            sides: die.sides,
            category: die.category
          })),
          width,
          height
        });
      } catch (error) {
        finish(null);
      }
    });
  }

  function buildSyncPathPlans(dice, width, height, seedText) {
    const random = seededRandom(seedText);
    const landings = randomLandingPoints(random, width, height, dice.length);
    const rollingHub = randomRollingHub(random, width, height);
    return dice.map((die, index) => {
      const landing = landings[index] || randomLandingPoint(random, width, height, index, dice.length);
      const pose = finalLandingPose(random, die);
      const collisionContext = buildDiceCollisionContext(index, landings);
      return {
        id: die.id,
        landing,
        pose,
        path: buildSolvedBouncePath(die, random, width, height, landing, pose, rollingHub, collisionContext)
      };
    });
  }

  function buildDiceCollisionContext(index, landings) {
    const others = [];
    (Array.isArray(landings) ? landings : []).forEach((point, pointIndex) => {
      if (!point || pointIndex === index) return;
      others.push({
        id: `die-${pointIndex}`,
        x: point.x,
        y: point.y
      });
    });
    return { otherLandings: others };
  }

  function applyPathPlans(nodes, plans) {
    const byId = new Map();
    (Array.isArray(plans) ? plans : []).forEach((plan) => {
      if (plan && plan.id) byId.set(plan.id, plan);
    });
    nodes.forEach((node) => {
      const plan = byId.get(node.die.id) || {};
      const landing = plan.landing || { x: node.finalX, y: node.finalY };
      const pose = plan.pose || finalLandingPose(seededRandom(node.die.id), node.die);
      node.path = plan.path || buildSolvedBouncePath(node.die, seededRandom(node.die.id), window.innerWidth || 960, window.innerHeight || 720, landing, pose);
      node.throwMs = clamp(Number(node.path && node.path.durationMs) || THROW_MS, THROW_MS - 320, THROW_MS + 420);
      node.landX = landing.x;
      node.landY = landing.y;
      node.finalRx = pose.rx;
      node.finalRy = pose.ry;
      node.finalRz = pose.rz;
    });
  }

  function startOverlayAnimation(root, nodes, reduced, options, width) {
    const opts = options || {};
    if (!reduced && opts.sound !== false) scheduleDiceRollAudio(nodes, width);

    if (reduced) {
      nodes.forEach((node) => {
        updateNode(node, node.finalX, node.finalY, node.finalRx, node.finalRy, node.finalRz, 1);
      });
      root.classList.add('settled');
      activeAnimation = {
        frame: 0,
        timeout: setTimeout(hideOverlay, Number(opts.holdMs) || REDUCED_HOLD_MS)
      };
      return;
    }

    const start = performance.now();
    const maxThrowMs = nodes.reduce((max, node) => {
      const delayMs = Math.max(0, Number(node.throwDelayMs) || 0);
      return Math.max(max, delayMs + (Number(node.throwMs) || THROW_MS));
    }, THROW_MS);
    const throwEnd = start + maxThrowMs;
    const sortStart = throwEnd + LAND_VALUE_HOLD_MS;
    const settleEnd = sortStart + SETTLE_MS;
    function animate(now) {
      if (now < throwEnd) {
        nodes.forEach((node) => {
          const delayMs = Math.max(0, Number(node.throwDelayMs) || 0);
          const localNow = now - start - delayMs;
          if (localNow < 0) {
            updateNode(node, node.path && node.path.keyframes && node.path.keyframes[0] ? node.path.keyframes[0].x : node.landX + width * 0.62, node.landY, node.finalRx, node.finalRy, node.finalRz, 0, 0);
            return;
          }
          const t = clamp(localNow / Math.max(1, Number(node.throwMs) || THROW_MS), 0, 1);
          const pose = sampleSolvedBouncePath(node.path, t);
          updateNode(node, pose.x, pose.y, pose.rx, pose.ry, pose.rz, 1, pose.z || 0, pose.rotationCss);
        });
      } else if (now < sortStart) {
        nodes.forEach((node) => updateNode(node, node.landX, node.landY, node.finalRx, node.finalRy, node.finalRz, 1));
      } else if (now < settleEnd) {
        const t = easeOutCubic((now - sortStart) / SETTLE_MS);
        nodes.forEach((node) => {
          const x = lerp(node.landX, node.finalX, t);
          const y = lerp(node.landY, node.finalY, t);
          updateNode(node, x, y, node.finalRx, node.finalRy, node.finalRz, 1);
        });
        if (t > 0.7) root.classList.add('settled');
      } else {
        root.classList.add('settled');
        nodes.forEach((node) => updateNode(node, node.finalX, node.finalY, node.finalRx, node.finalRy, node.finalRz, 1));
        activeAnimation.timeout = setTimeout(hideOverlay, Number(opts.holdMs) || HOLD_MS);
        activeAnimation.frame = 0;
        return;
      }
      activeAnimation.frame = requestAnimationFrame(animate);
    }

    activeAnimation = { frame: requestAnimationFrame(animate), timeout: 0 };
  }

  function play(entryOrResult, options) {
    if (typeof document === 'undefined' || !document.body) return false;
    const dice = extractDice(entryOrResult);
    if (!dice.length) return false;
    const opts = options || {};
    const root = ensureOverlay();
    const rect = document.documentElement.getBoundingClientRect();
    const width = Math.max(320, window.innerWidth || rect.width || 960);
    const height = Math.max(280, window.innerHeight || rect.height || 720);
    const reduced = opts.reducedMotion == null ? shouldReduceMotion() : !!opts.reducedMotion;
    const seedText = [opts.seed || '', compactDiceSignature(entryOrResult), entryOrResult && entryOrResult.id || ''].join('|');
    stopActiveAnimation();
    stageEl.innerHTML = '';
    root.hidden = false;
    root.classList.toggle('reduced-motion', reduced);
    root.classList.remove('settled');

    const layout = finalPositions(dice, width, height);
    const nodes = dice.map((die, index) => {
      const el = makeDieElement(die, index);
      el.style.opacity = '0';
      stageEl.appendChild(el);
      const final = layout.positions.get(die.id) || { x: width / 2, y: height / 2 };
      const node = {
        die,
        el,
        cube: el._t12Body,
        path: null,
        landX: final.x,
        landY: final.y,
        finalX: final.x,
        finalY: final.y,
        finalRx: LANDING_RX,
        finalRy: LANDING_RY,
        finalRz: 0
      };
      node.throwDelayMs = Math.max(0, Number(die.throwDelayMs) || 0);
      return node;
    });
    addGroupLabels(stageEl, layout);

    const workerPlan = requestWorkerPathPlans(dice, width, height, seedText, opts);
    if (workerPlan) {
      const token = { kind: 'worker-plan' };
      activeAnimation = { frame: 0, timeout: 0, token };
      workerPlan.then((plans) => {
        if (!activeAnimation || activeAnimation.token !== token) return;
        applyPathPlans(nodes, plans || buildSyncPathPlans(dice, width, height, seedText));
        startOverlayAnimation(root, nodes, reduced, opts, width);
      }).catch(() => {
        if (!activeAnimation || activeAnimation.token !== token) return;
        applyPathPlans(nodes, buildSyncPathPlans(dice, width, height, seedText));
        startOverlayAnimation(root, nodes, reduced, opts, width);
      });
      return true;
    }

    applyPathPlans(nodes, buildSyncPathPlans(dice, width, height, seedText));
    startOverlayAnimation(root, nodes, reduced, opts, width);
    return true;
  }

  function updateNode(node, x, y, rx, ry, rz, opacity, z, rotationCss) {
    node.el.style.transform = `translate3d(${formatTransformNumber(x)}px, ${formatTransformNumber(y)}px, ${formatTransformNumber(z || 0)}px)`;
    updateNodeShadow(node, z || 0);
    if (node.cube) node.cube.style.transform = rotationCss || `rotateX(${formatTransformNumber(rx)}deg) rotateY(${formatTransformNumber(ry)}deg) rotateZ(${formatTransformNumber(rz)}deg)`;
    node.el.style.opacity = String(opacity);
  }

  function updateNodeShadow(node, z) {
    const air = clamp(Number(z) || 0, 0, 260);
    if (!node || !node.el) return;
    node.el.style.setProperty('--t12-die-shadow-y', `${formatTransformNumber(10 + air * 0.050)}px`);
    node.el.style.setProperty('--t12-die-shadow-blur', `${formatTransformNumber(11 + air * 0.060)}px`);
    node.el.style.setProperty('--t12-die-shadow-alpha', formatAlpha(0.43 - air * 0.00085));
  }

  function formatTransformNumber(value) {
    const number = Number(value);
    return Number.isFinite(number) ? number.toFixed(2) : '0';
  }

  function formatMatrixNumber(value) {
    const number = Number(value);
    return Number.isFinite(number) ? number.toFixed(5).replace(/\.?0+$/, '') || '0' : '0';
  }

  function formatAlpha(value) {
    const number = clamp(Number(value) || 0, 0.12, 0.48);
    return number.toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function catmullRom(p0, p1, p2, p3, t) {
    const x = clamp(t, 0, 1);
    const x2 = x * x;
    const x3 = x2 * x;
    return 0.5 * (
      2 * p1
      + (-p0 + p2) * x
      + (2 * p0 - 5 * p1 + 4 * p2 - p3) * x2
      + (-p0 + 3 * p1 - 3 * p2 + p3) * x3
    );
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function easeOutCubic(value) {
    const t = clamp(value, 0, 1);
    return 1 - Math.pow(1 - t, 3);
  }

  function easeInOutCubic(value) {
    const t = clamp(value, 0, 1);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function smootherStep(value) {
    const t = clamp(value, 0, 1);
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  window.SkokkT12DiceOverlay = {
    play,
    hide: hideOverlay,
    extractDice,
    groupDice,
    hasRenderableDice,
    compactDiceSignature,
    faceValues: dieFaceValues,
    finalLandingPose,
    randomRollingHub,
    randomLandingPoints,
    randomLandingPoint,
    throwStartOnSheet,
    buildSolvedBouncePath,
    sampleSolvedBouncePath,
    edgeRollEase,
    surfaceTravelEase,
    surfaceRollEase,
    buildSyncPathPlans,
    requestWorkerPathPlans,
    shouldUsePathWorker,
    groupLabelText,
    scheduleDiceRollAudio,
    playDieImpact
  };
})();
