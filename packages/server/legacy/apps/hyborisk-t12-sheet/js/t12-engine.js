(function () {
  'use strict';

  const ATTRIBUTES = [
    { key: 'stal', name: 'Stål' },
    { key: 'list', name: 'List' },
    { key: 'vilje', name: 'Vilje' },
    { key: 'rang', name: 'Rang' }
  ];

  const SKILLS = [
    { key: 'strid', name: 'Strid', attribute: 'stal' },
    { key: 'ferd', name: 'Ferd', attribute: 'stal' },
    { key: 'jakt', name: 'Jakt', attribute: 'list' },
    { key: 'tyveri', name: 'Tyveri', attribute: 'list' },
    { key: 'handverk', name: 'Håndverk', attribute: 'vilje' },
    { key: 'mysterier', name: 'Mysterier', attribute: 'vilje' },
    { key: 'skikk', name: 'Skikk', attribute: 'rang' },
    { key: 'laere', name: 'Lære', attribute: 'rang' }
  ];

  const DIFFICULTIES = {
    banal: { key: 'banal', name: 'Banalt', dice: 1, keep: 'single', mode: 'notFumble' },
    easy: { key: 'easy', name: 'Lett', dice: 2, keep: 'lowest' },
    normal: { key: 'normal', name: 'Normal', dice: 1, keep: 'single' },
    hard: { key: 'hard', name: 'Vanskelig', dice: 2, keep: 'highest' },
    impossible: { key: 'impossible', name: 'Umulig', dice: 1, keep: 'single', mode: 'critOnly' }
  };

  const ATTRIBUTE_DIFFICULTIES = {
    banal: DIFFICULTIES.banal,
    easy: { key: 'easy', name: 'Lett', dice: 3, keep: 'lowest' },
    normal: { key: 'normal', name: 'Normal', dice: 2, keep: 'lowest' },
    hard: { key: 'hard', name: 'Vanskelig', dice: 1, keep: 'single' },
    impossible: DIFFICULTIES.impossible
  };

  const ATTRIBUTE_COST = { 1: 0, 2: 2, 3: 6, 4: 12, 5: 24, 6: 48 };
  const SKILL_COST = { 0: 0, 1: 1, 2: 3, 3: 6, 4: 12, 5: 24 };

  function attributeName(key) {
    const found = ATTRIBUTES.find((item) => item.key === key);
    return found ? found.name : key;
  }

  function skillName(key) {
    const found = SKILLS.find((item) => item.key === key);
    return found ? found.name : key;
  }

  function skillForKey(key) {
    return SKILLS.find((item) => item.key === key) || null;
  }

  function clampInt(value, min, max) {
    const parsed = parseInt(value, 10);
    if (!Number.isFinite(parsed)) return min;
    return Math.max(min, Math.min(max, parsed));
  }

  function characterTarget(pc, skillKey, modifier) {
    const skill = skillForKey(skillKey);
    if (!skill) return null;
    const attributeValue = clampInt(pc && pc.attributes && pc.attributes[skill.attribute], 1, 99);
    const skillValue = Math.max(0, parseInt(pc && pc.skills && pc.skills[skillKey], 10) || 0);
    const mod = parseInt(modifier, 10) || 0;
    return {
      skill,
      attributeKey: skill.attribute,
      attributeName: attributeName(skill.attribute),
      attributeValue,
      skillValue,
      modifier: mod,
      target: Math.max(0, attributeValue + skillValue + mod)
    };
  }

  function derived(pc) {
    const a = pc && pc.attributes || {};
    const stal = clampInt(a.stal, 1, 99);
    const list = clampInt(a.list, 1, 99);
    const vilje = clampInt(a.vilje, 1, 99);
    return {
      pustMax: stal + list,
      blodMax: stal + vilje,
      skyggeMax: list + vilje
    };
  }

  function creationCost(pc) {
    const a = pc && pc.attributes || {};
    const s = pc && pc.skills || {};
    const attributeCost = ATTRIBUTES.reduce((sum, item) => {
      const value = clampInt(a[item.key], 1, 6);
      return sum + (ATTRIBUTE_COST[value] || 0);
    }, 0);
    const skillCost = SKILLS.reduce((sum, item) => {
      const value = clampInt(s[item.key], 0, 5);
      return sum + (SKILL_COST[value] || 0);
    }, 0);
    return {
      attributeCost,
      skillCost,
      total: attributeCost + skillCost,
      budget: 72,
      remaining: 72 - attributeCost - skillCost
    };
  }

  function prepareSkillRoll(pc, skillKey, options) {
    const opts = options || {};
    const difficulty = difficultyForRoll('skill', opts.difficulty);
    const targetInfo = characterTarget(pc, skillKey, opts.modifier);
    if (!targetInfo) return { ok: false, error: 'Ukjent ferdighet.' };
    const mainDice = difficulty.dice;
    const totalDice = mainDice;
    const label = opts.label || `${targetInfo.skill.name} ${targetInfo.attributeName} ${targetInfo.attributeValue} + ${targetInfo.skill.name} ${targetInfo.skillValue}${targetInfo.modifier ? ` ${formatSigned(targetInfo.modifier)}` : ''}`;
    return {
      ok: true,
      type: 'skill',
      label,
      skillKey,
      skillName: targetInfo.skill.name,
      attributeKey: targetInfo.attributeKey,
      attributeName: targetInfo.attributeName,
      attributeValue: targetInfo.attributeValue,
      skillValue: targetInfo.skillValue,
      modifier: targetInfo.modifier,
      target: targetInfo.target,
      difficulty: difficulty.key,
      difficultyName: difficulty.name,
      keep: difficulty.keep,
      mainDice,
      totalDice,
      hostExpression: `${totalDice}d12"${label} [${difficulty.name}]"`
    };
  }

  function prepareAttributeRoll(pc, attributeKey, options) {
    const opts = options || {};
    const attribute = ATTRIBUTES.find((item) => item.key === attributeKey);
    if (!attribute) return { ok: false, error: 'Ukjent egenskap.' };
    const difficulty = difficultyForRoll('attribute', opts.difficulty);
    const attributeValue = clampInt(pc && pc.attributes && pc.attributes[attributeKey], 1, 99);
    const modifier = parseInt(opts.modifier, 10) || 0;
    const target = Math.max(0, attributeValue + modifier);
    const mainDice = difficulty.dice;
    const totalDice = mainDice;
    const label = opts.label || `${attribute.name} ${attributeValue}${modifier ? ` ${formatSigned(modifier)}` : ''}`;
    return {
      ok: true,
      type: 'attribute',
      label,
      attributeKey,
      attributeName: attribute.name,
      attributeValue,
      modifier,
      target,
      difficulty: difficulty.key,
      difficultyName: difficulty.name,
      keep: difficulty.keep,
      mainDice,
      totalDice,
      hostExpression: `${totalDice}d12"${label} [${difficulty.name}]"`
    };
  }

  function prepareInitiative(pc, attributeKey) {
    const key = attributeKey || 'list';
    const attributeValue = clampInt(pc && pc.attributes && pc.attributes[key], 1, 99);
    const label = `Initiativ ${attributeName(key)} ${attributeValue}`;
    return {
      ok: true,
      type: 'initiative',
      label,
      attributeKey: key,
      attributeName: attributeName(key),
      attributeValue,
      totalDice: 1,
      hostExpression: initiativeHostExpression(label, attributeValue)
    };
  }

  function initiativeHostExpression(label, modifier) {
    const value = parseInt(modifier, 10) || 0;
    return `1d6"${label}"${value > 0 ? `+${value}` : value < 0 ? String(value) : ''}`;
  }

  function prepareEchoRoll(plan) {
    const label = `Ekko ${plan && plan.label ? plan.label : 'T12'}`;
    return {
      ok: true,
      type: 'echo',
      label,
      totalDice: 1,
      hostExpression: `1d12"${label}"`
    };
  }

  function complete(plan, response) {
    if (!plan || !plan.ok) return { ok: false, error: 'Mangler T12-plan.' };
    const values = extractDiceValues(response, plan.totalDice);
    if (values.length < plan.totalDice) {
      return { ok: false, error: `TSim-resultatet mangler terningverdier (${values.length}/${plan.totalDice}).`, response };
    }
    if (plan.type === 'initiative') return completeInitiative(plan, values, response);
    if (plan.type === 'attribute') return completeAttribute(plan, values, response);
    return completeSkill(plan, values, response);
  }

  function completeInitiative(plan, values, response) {
    let die = values[0];
    if ((!Number.isFinite(Number(die)) || die < 1 || die > 6) && response) {
      const textTotal = initiativeTotalFromResponse(response);
      const rebuiltDie = textTotal - plan.attributeValue;
      if (rebuiltDie >= 1 && rebuiltDie <= 6) die = rebuiltDie;
    }
    const total = die + plan.attributeValue;
    return {
      ok: true,
      type: 'initiative',
      label: plan.label,
      attributeKey: plan.attributeKey || 'list',
      attributeName: plan.attributeName || attributeName(plan.attributeKey || 'list'),
      attributeValue: plan.attributeValue,
      diceValues: [die],
      total,
      summary: `${plan.label}: ${die} + ${plan.attributeValue} = ${total}`,
      detail: `Plasser på initiativklokken time ${total}.`,
      response
    };
  }

  function initiativeTotalFromResponse(response) {
    const candidates = [
      response && response.result,
      response && response.calculation,
      response && response.raw,
      response && response.text,
      response && response.message
    ];
    for (const candidate of candidates) {
      const match = String(candidate || '').match(/=\s*(\d{1,2})\b/);
      if (match) return parseInt(match[1], 10) || 0;
    }
    return 0;
  }

  function completeAttribute(plan, values, response) {
    const mainValues = values.slice(0, plan.mainDice);
    const kept = selectKeptForPlan(mainValues, plan);
    const echoNeeded = needsEchoForKept(kept.value);
    const echo = values[plan.mainDice];
    if (echoNeeded && !Number.isFinite(Number(echo))) return echoNeededResult(plan, kept.value, mainValues, response);
    const resolved = resolveOutcome(plan, kept.value, echo);
    const keptText = mainValues.length > 1
      ? `${mainValues.join(', ')} -> ${kept.value}`
      : String(kept.value);
    const zone = resolved.success && kept.value <= plan.attributeValue ? plan.attributeName : (kept.value === 12 ? 'Midnatt' : 'tomt felt');
    const echoText = resolved.echoUsed ? `, ekko ${echo}` : '';
    return {
      ok: true,
      type: 'attribute',
      label: plan.label,
      attributeKey: plan.attributeKey,
      attributeName: plan.attributeName,
      attributeValue: plan.attributeValue,
      modifier: plan.modifier,
      target: plan.target,
      difficulty: plan.difficulty,
      difficultyName: plan.difficultyName,
      diceValues: values.slice(0, plan.mainDice + (resolved.echoUsed ? 1 : 0)),
      mainValues,
      kept: kept.value,
      echo,
      echoUsed: resolved.echoUsed,
      success: resolved.success,
      criticalSuccess: resolved.criticalSuccess,
      criticalFailure: resolved.criticalFailure,
      outcome: resolved.outcome,
      zone,
      summary: `${plan.attributeName} ${plan.attributeValue}${plan.modifier ? formatSigned(plan.modifier) : ''} (${plan.difficultyName}) = mål ${plan.target}; ${keptText}${echoText}: ${resolved.outcome}`,
      detail: `Sektor ${kept.value} ligger i ${zone}. 12 er alltid feil.`,
      response
    };
  }

  function completeSkill(plan, values, response) {
    const mainValues = values.slice(0, plan.mainDice);
    const kept = selectKeptForPlan(mainValues, plan);
    const echoNeeded = needsEchoForKept(kept.value);
    const echo = values[plan.mainDice];
    if (echoNeeded && !Number.isFinite(Number(echo))) return echoNeededResult(plan, kept.value, mainValues, response);
    const resolved = resolveOutcome(plan, kept.value, echo);
    const attributeSuccess = resolved.success && kept.value <= plan.attributeValue;
    const skillSuccess = resolved.success && kept.value > plan.attributeValue && kept.value <= plan.target;
    const keptText = mainValues.length > 1
      ? `${mainValues.join(', ')} -> ${kept.value}`
      : String(kept.value);
    const zone = attributeSuccess ? plan.attributeName : (skillSuccess ? plan.skillName : (kept.value === 12 ? 'Midnatt' : 'tomt felt'));
    const echoText = resolved.echoUsed ? `, ekko ${echo}` : '';
    return {
      ok: true,
      type: 'skill',
      label: plan.label,
      skillKey: plan.skillKey,
      skillName: plan.skillName,
      attributeName: plan.attributeName,
      attributeValue: plan.attributeValue,
      skillValue: plan.skillValue,
      modifier: plan.modifier,
      target: plan.target,
      difficulty: plan.difficulty,
      difficultyName: plan.difficultyName,
      diceValues: values.slice(0, plan.mainDice + (resolved.echoUsed ? 1 : 0)),
      mainValues,
      kept: kept.value,
      echo,
      echoUsed: resolved.echoUsed,
      success: resolved.success,
      criticalSuccess: resolved.criticalSuccess,
      criticalFailure: resolved.criticalFailure,
      attributeSuccess,
      skillSuccess,
      outcome: resolved.outcome,
      zone,
      summary: `${plan.skillName} ${plan.attributeValue}+${plan.skillValue}${plan.modifier ? formatSigned(plan.modifier) : ''} (${plan.difficultyName}) = mål ${plan.target}; ${keptText}${echoText}: ${resolved.outcome}`,
      detail: `Sektor ${kept.value} ligger i ${zone}. 12 er alltid feil.`,
      response
    };
  }

  function resolveOutcome(plan, kept, echo) {
    const difficulty = difficultyForRoll(plan && plan.type, plan && plan.difficulty);
    const echoUsed = needsEchoForKept(kept) && Number.isFinite(Number(echo));
    const naturalSuccess = kept !== 12 && kept <= plan.target;
    const naturalCriticalSuccess = echoUsed && kept === 1 && echo <= plan.target;
    const naturalCriticalFailure = echoUsed && kept === 12 && echo > plan.target;
    if (difficulty.mode === 'notFumble') {
      const success = !naturalCriticalFailure;
      return {
        echoUsed,
        success,
        criticalSuccess: false,
        criticalFailure: naturalCriticalFailure,
        outcome: naturalCriticalFailure ? 'Kritisk feil' : 'Suksess'
      };
    }
    if (difficulty.mode === 'critOnly') {
      const success = naturalCriticalSuccess;
      return {
        echoUsed,
        success,
        criticalSuccess: false,
        criticalFailure: naturalCriticalFailure,
        outcome: naturalCriticalFailure ? 'Kritisk feil' : (success ? 'Suksess' : 'Feil')
      };
    }
    return {
      echoUsed,
      success: naturalSuccess,
      criticalSuccess: naturalCriticalSuccess,
      criticalFailure: naturalCriticalFailure,
      outcome: naturalCriticalSuccess ? 'Kritisk suksess'
        : naturalCriticalFailure ? 'Kritisk feil'
          : naturalSuccess ? 'Suksess'
            : 'Feil'
    };
  }

  function needsEchoForKept(kept) {
    return kept === 1 || kept === 12;
  }

  function echoNeededResult(plan, kept, mainValues, response) {
    return {
      ok: false,
      needsEcho: true,
      type: plan.type,
      label: plan.label,
      kept,
      mainValues: mainValues.slice(),
      response,
      echoPlan: prepareEchoRoll(plan),
      error: 'Ekko trengs for 1 eller 12.'
    };
  }

  function selectKept(values, difficultyKey) {
    const difficulty = DIFFICULTIES[difficultyKey] || DIFFICULTIES.normal;
    return selectKeptByMode(values, difficulty.keep, difficulty.key);
  }

  function selectKeptForPlan(values, plan) {
    const difficulty = difficultyForRoll(plan && plan.type, plan && plan.difficulty);
    return selectKeptByMode(values, plan && plan.keep || difficulty.keep, difficulty.key);
  }

  function selectKeptByMode(values, keepMode, difficultyKey) {
    if (!Array.isArray(values) || !values.length) return { value: 12, index: 0 };
    const mode = keepMode || (difficultyKey === 'easy' ? 'lowest' : difficultyKey === 'hard' ? 'highest' : 'single');
    if (mode === 'lowest') {
      let best = 0;
      values.forEach((value, index) => { if (value < values[best]) best = index; });
      return { value: values[best], index: best };
    }
    if (mode === 'highest') {
      let best = 0;
      values.forEach((value, index) => { if (value > values[best]) best = index; });
      return { value: values[best], index: best };
    }
    return { value: values[0], index: 0 };
  }

  function odds(target, difficultyKey, options) {
    const difficulty = difficultyForRoll(options && options.type, difficultyKey);
    let total = 0;
    let success = 0;
    let critSuccess = 0;
    let critFailure = 0;
    const mainCombos = diceCombos(difficulty.dice);
    mainCombos.forEach((main) => {
      const kept = selectKeptByMode(main, difficulty.keep, difficulty.key).value;
      range(1, 12).forEach((echo) => {
          total += 1;
        const result = resolveOutcome({ type: options && options.type, difficulty: difficulty.key, target }, kept, echo);
        if (result.success) success += 1;
        if (result.criticalSuccess) critSuccess += 1;
        if (result.criticalFailure) critFailure += 1;
      });
    });
    return {
      total,
      success,
      critSuccess,
      critFailure,
      successPct: success / total * 100,
      critSuccessPct: critSuccess / total * 100,
      critFailurePct: critFailure / total * 100
    };
  }

  function attributeOdds(target, difficultyKey) {
    return odds(target, difficultyKey, { type: 'attribute' });
  }

  function difficultyForRoll(type, difficultyKey) {
    const table = type === 'attribute' ? ATTRIBUTE_DIFFICULTIES : DIFFICULTIES;
    return table[difficultyKey] || table.normal;
  }

  function diceCombos(count) {
    const diceCount = Math.max(1, parseInt(count, 10) || 1);
    let combos = [[]];
    for (let index = 0; index < diceCount; index += 1) {
      combos = combos.flatMap((combo) => range(1, 12).map((value) => combo.concat(value)));
    }
    return combos;
  }

  function extractDiceValues(response, expectedCount) {
    const candidates = [];
    if (response) {
      if (Array.isArray(response.t12DiceValues)) {
        const t12Values = flattenDiceArray(response.t12DiceValues);
        if (t12Values.length >= expectedCount) return t12Values;
      }
      if (Array.isArray(response.diceRolls)) candidates.push(response.diceRolls);
      candidates.push(response.diceRolls, response.raw, response.calculation, response.result, response.text, response.message);
      if (response.parsed) candidates.push(response.parsed.diceRolls, response.parsed.raw, response.parsed.calculation, response.parsed.result);
    }
    for (const candidate of candidates) {
      const values = Array.isArray(candidate) ? flattenDiceArray(candidate) : parseDiceText(candidate);
      if (values.length >= expectedCount) return values.slice(0, expectedCount);
    }
    return [];
  }

  function flattenDiceArray(value) {
    const out = [];
    value.forEach((item) => {
      if (Array.isArray(item)) out.push(...flattenDiceArray(item));
      else {
        const candidate = item && typeof item === 'object'
          ? (item.value != null ? item.value : (item.result != null ? item.result : (item.roll != null ? item.roll : item.die)))
          : item;
        const parsed = parseInt(candidate, 10);
        if (Number.isFinite(parsed)) out.push(parsed);
      }
    });
    return out;
  }

  function parseDiceText(value) {
    let text = String(value || '');
    text = text.replace(/"[^"]*"/g, ' ');
    const encoded = [];
    text.replace(/(?:^|[#|,;\s])(?:d\s*)?\d{1,3}\s*:\s*(-?\d+)(?=$|[#|,;\s])/gi, (_all, rolled) => {
      const parsed = parseInt(rolled, 10);
      if (Number.isFinite(parsed)) encoded.push(parsed);
      return '';
    });
    if (encoded.length) return encoded;
    text = text.replace(/\b\d+\s*d\s*\d+\b/gi, ' ');
    const equalsIndex = Math.max(text.lastIndexOf('='), text.lastIndexOf(':'));
    if (equalsIndex >= 0) text = text.slice(equalsIndex + 1);
    const out = [];
    text.replace(/\b([1-9]|1[0-2])\b/g, (_all, num) => {
      const parsed = parseInt(num, 10);
      if (Number.isFinite(parsed)) out.push(parsed);
      return '';
    });
    return out;
  }

  function formatSigned(value) {
    const n = Number(value) || 0;
    return n >= 0 ? `+${n}` : String(n);
  }

  function range(min, max) {
    const out = [];
    for (let value = min; value <= max; value += 1) out.push(value);
    return out;
  }

  window.HyboriskT12Engine = {
    ATTRIBUTES,
    SKILLS,
    DIFFICULTIES,
    ATTRIBUTE_DIFFICULTIES,
    ATTRIBUTE_COST,
    SKILL_COST,
    attributeName,
    skillName,
    skillForKey,
    characterTarget,
    derived,
    creationCost,
    prepareAttributeRoll,
    prepareSkillRoll,
    prepareInitiative,
    prepareEchoRoll,
    complete,
    odds,
    attributeOdds,
    difficultyForRoll,
    extractDiceValues,
    selectKept
  };
})();
