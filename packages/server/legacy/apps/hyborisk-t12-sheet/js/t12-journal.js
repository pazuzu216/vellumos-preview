(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.SkokkT12Journal = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const SCHEMA_VERSION = 1;
  const MAX_ENTRIES = 500;
  const MAX_BYTES = 512 * 1024;
  const WARNING_RATIO = 0.8;
  const TYPES = [
    'experience', 'person', 'deed', 'gear', 'trade', 'travel',
    'conflict', 'damage', 'development', 'magic', 'story', 'note'
  ];
  const TRANSACTION_ACTIONS = ['buy', 'sell', 'receive', 'find', 'give', 'lose'];

  function text(value, maxLength) {
    const out = String(value == null ? '' : value).trim();
    return maxLength ? out.slice(0, maxLength) : out;
  }

  function integer(value, fallback) {
    const parsed = parseInt(value, 10);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  function number(value, fallback) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  function uid(prefix, now) {
    return `${prefix}-${Number(now || Date.now()).toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function uniqueStrings(values, allowed) {
    const allowedSet = allowed instanceof Set ? allowed : null;
    const seen = new Set();
    return (Array.isArray(values) ? values : []).map((value) => text(value, 160)).filter((value) => {
      const key = value.toLocaleLowerCase('en-US');
      if (!value || seen.has(key) || (allowedSet && !allowedSet.has(value))) return false;
      seen.add(key);
      return true;
    });
  }

  function normalizeType(value) {
    const key = text(value).toLowerCase();
    if (TYPES.includes(key)) return key;
    if (['erfaring', 'experience', 'skill', 'ferdighet'].includes(key)) return 'experience';
    if (['person', 'kontakt', 'mote', 'moete'].includes(key)) return 'person';
    if (['handling', 'bragd', 'deed'].includes(key)) return 'deed';
    if (['utstyr', 'vapen', 'vaapen'].includes(key)) return 'gear';
    if (['handel', 'kjop', 'kjoep', 'salg'].includes(key)) return 'trade';
    if (['reise', 'sted'].includes(key)) return 'travel';
    if (['konflikt', 'kamp'].includes(key)) return 'conflict';
    if (['skade', 'blod', 'pust'].includes(key)) return 'damage';
    if (['utvikling', 'xp'].includes(key)) return 'development';
    if (['magi', 'gru'].includes(key)) return 'magic';
    if (['fortelling', 'scene'].includes(key)) return 'story';
    return 'note';
  }

  function normalizePerson(value, index, now) {
    const source = value && typeof value === 'object' ? value : { name: value };
    const name = text(source.name || source.title, 160);
    if (!name) return null;
    const createdAt = Math.max(0, integer(source.createdAt, now || Date.now()));
    return {
      id: text(source.id, 160) || uid('person', createdAt + (index || 0)),
      name,
      relation: text(source.relation || source.relationship, 240),
      status: text(source.status, 160),
      createdAt,
      updatedAt: Math.max(createdAt, integer(source.updatedAt, createdAt))
    };
  }

  function normalizeItem(value) {
    const source = value && typeof value === 'object' ? value : {};
    const name = text(source.name || source.title, 200);
    if (!name) return null;
    return {
      instanceId: text(source.instanceId, 160),
      catalogId: text(source.catalogId || source.id, 160),
      name,
      category: text(source.category, 160),
      quantity: Math.max(0, number(source.quantity == null ? source.count : source.quantity, 1)),
      unitValueBits: Math.max(0, integer(source.unitValueBits == null ? source.valueBits : source.unitValueBits, 0))
    };
  }

  function normalizeTransaction(value) {
    if (!value || typeof value !== 'object') return null;
    const action = text(value.action).toLowerCase();
    if (!TRANSACTION_ACTIONS.includes(action)) return null;
    return {
      action,
      quantity: Math.max(0, number(value.quantity, 1)),
      totalValueBits: Math.max(0, integer(value.totalValueBits, 0)),
      storageId: text(value.storageId, 160),
      counterpartyPersonId: text(value.counterpartyPersonId, 160)
    };
  }

  function normalizeEntry(value, index, options) {
    const opts = options || {};
    const source = value && typeof value === 'object' ? value : { text: value };
    const title = text(source.text || source.title || source.summary, 240);
    if (!title) return null;
    const fallbackAt = Number(opts.now || Date.now()) - Math.max(0, index || 0);
    const at = Math.max(0, integer(source.at || source.timestamp || source.createdAt, fallbackAt));
    const createdAt = Math.max(0, integer(source.createdAt, at));
    const allowedSkills = Array.isArray(opts.skillKeys) ? new Set(opts.skillKeys) : null;
    return {
      id: text(source.id, 160) || uid('journal', at + (index || 0)),
      at,
      when: text(source.when, 160),
      createdAt,
      updatedAt: Math.max(createdAt, integer(source.updatedAt, createdAt)),
      type: normalizeType(source.type || source.kind || source.category),
      text: title,
      detail: text(source.detail || source.description || source.note, 4000),
      adventure: text(source.adventure, 200),
      session: text(source.session || source.sessionLabel, 200),
      skillKeys: uniqueStrings(source.skillKeys || (source.skillKey ? [source.skillKey] : []), allowedSkills),
      personIds: uniqueStrings(source.personIds || (source.personId ? [source.personId] : [])),
      items: (Array.isArray(source.items) ? source.items : []).map(normalizeItem).filter(Boolean).slice(0, 12),
      transaction: normalizeTransaction(source.transaction),
      source: text(source.source, 160)
    };
  }

  function normalizeArchive(value, index) {
    const source = value && typeof value === 'object' ? value : {};
    return {
      id: text(source.id, 160) || uid('archive', source.createdAt || Date.now() + (index || 0)),
      createdAt: Math.max(0, integer(source.createdAt, Date.now())),
      throughAt: Math.max(0, integer(source.throughAt, 0)),
      count: Math.max(0, integer(source.count == null ? source.entryCount : source.count, 0)),
      title: text(source.title, 240),
      filename: text(source.filename || source.file, 240),
      path: text(source.path, 500)
    };
  }

  function ensureProfile(profile, options) {
    const pc = profile && typeof profile === 'object' ? profile : {};
    const opts = options || {};
    const now = Number(opts.now || Date.now());
    const peopleSeen = new Set();
    pc.journalPeople = (Array.isArray(pc.journalPeople) ? pc.journalPeople : [])
      .map((value, index) => normalizePerson(value, index, now))
      .filter((person) => {
        if (!person || peopleSeen.has(person.id)) return false;
        peopleSeen.add(person.id);
        return true;
      });
    const peopleIds = new Set(pc.journalPeople.map((person) => person.id));
    const entrySeen = new Set();
    pc.journal = (Array.isArray(pc.journal) ? pc.journal : [])
      .map((value, index) => normalizeEntry(value, index, opts))
      .filter((entry) => {
        if (!entry || entrySeen.has(entry.id)) return false;
        entrySeen.add(entry.id);
        entry.personIds = entry.personIds.filter((id) => peopleIds.has(id));
        return true;
      })
      .sort((a, b) => b.at - a.at || b.createdAt - a.createdAt);
    pc.journalArchives = (Array.isArray(pc.journalArchives) ? pc.journalArchives : [])
      .map(normalizeArchive)
      .slice(0, 100);
    return pc;
  }

  function byteLength(value) {
    const json = typeof value === 'string' ? value : JSON.stringify(value == null ? null : value);
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(json).length;
    if (typeof Buffer !== 'undefined') return Buffer.byteLength(json, 'utf8');
    return unescape(encodeURIComponent(json)).length;
  }

  function usage(profile) {
    const pc = profile || {};
    const entries = Array.isArray(pc.journal) ? pc.journal : [];
    const people = Array.isArray(pc.journalPeople) ? pc.journalPeople : [];
    const bytes = byteLength({ journal: entries, journalPeople: people });
    const ratio = Math.max(entries.length / MAX_ENTRIES, bytes / MAX_BYTES);
    return {
      entries: entries.length,
      bytes,
      ratio,
      warning: ratio >= WARNING_RATIO,
      full: entries.length >= MAX_ENTRIES || bytes >= MAX_BYTES
    };
  }

  function canAppend(profile, entry) {
    const pc = profile || {};
    const entries = [normalizeEntry(entry, 0, {})].filter(Boolean).concat(Array.isArray(pc.journal) ? pc.journal : []);
    return entries.length <= MAX_ENTRIES && byteLength({ journal: entries, journalPeople: pc.journalPeople || [] }) <= MAX_BYTES;
  }

  function filterEntries(profile, filters) {
    const pc = profile || {};
    const opts = filters || {};
    const query = text(opts.query).toLocaleLowerCase('no-NO');
    return (Array.isArray(pc.journal) ? pc.journal : []).filter((entry) => {
      if (opts.type && opts.type !== 'all' && entry.type !== opts.type) return false;
      if (opts.adventure && opts.adventure !== 'all' && entry.adventure !== opts.adventure) return false;
      if (opts.skillKey && opts.skillKey !== 'all' && !entry.skillKeys.includes(opts.skillKey)) return false;
      if (opts.personId && opts.personId !== 'all' && !entry.personIds.includes(opts.personId)) return false;
      if (!query) return true;
      const people = (pc.journalPeople || []).filter((person) => entry.personIds.includes(person.id)).flatMap((person) => [person.name, person.relation, person.status]);
      return [entry.text, entry.detail, entry.adventure, entry.session, entry.source].concat(people)
        .join(' ').toLocaleLowerCase('no-NO').includes(query);
    });
  }

  function buildArchive(profile, entries, metadata) {
    const selected = Array.isArray(entries) ? entries : [];
    const personIds = new Set(selected.flatMap((entry) => entry.personIds || []));
    const meta = metadata && typeof metadata === 'object' ? metadata : {};
    return {
      type: 'hyborisk-t12-journal-archive',
      schemaVersion: SCHEMA_VERSION,
      id: uid('archive'),
      createdAt: Date.now(),
      title: text(meta.title, 240),
      profileId: text(profile && profile.id, 160),
      characterName: text(profile && profile.name, 200),
      adventure: text(profile && profile.adventure, 200),
      metadata: meta,
      people: (profile && profile.journalPeople || []).filter((person) => personIds.has(person.id)),
      entries: selected
    };
  }

  function parseArchive(value, options) {
    const source = typeof value === 'string' ? JSON.parse(value) : value;
    if (!source || source.type !== 'hyborisk-t12-journal-archive' || !Array.isArray(source.entries)) {
      throw new Error('Ugyldig Skokk-journalarkiv.');
    }
    const holder = ensureProfile({ journal: source.entries, journalPeople: source.people || [] }, options || {});
    return Object.assign({}, source, { entries: holder.journal, people: holder.journalPeople });
  }

  return {
    SCHEMA_VERSION,
    MAX_ENTRIES,
    MAX_BYTES,
    WARNING_RATIO,
    TYPES,
    TRANSACTION_ACTIONS,
    normalizeType,
    normalizePerson,
    normalizeEntry,
    ensureProfile,
    byteLength,
    usage,
    canAppend,
    filterEntries,
    buildArchive,
    parseArchive
  };
});
