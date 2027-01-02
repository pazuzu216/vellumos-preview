(function () {
  'use strict';

  const APP_ID = 'hyborisk-t12-sheet';
  const VERSION = '0.2.72';
  const ROLL_MARKER_BLINK_MS = 620;
  const ROLL_MARKER_BLINK_COUNT = 5;
  const PROFILE_SCHEMA_VERSION = 3;
  const STORAGE_KEY = 'hyborisk-t12-sheet:state:v1';
  const BACKUP_KEY = 'hyborisk-t12-sheet:local-backups:v1';
  const REMOTE_BACKUP_KEY = 'hyborisk-t12-sheet:remote-backups:v1';
  const REMOTE_BACKUP_VFS_ROOT = 'home:/Documents/Skokk RPG Backups';
  const REMOTE_BACKUP_VFS_INDEX_FILE = '_skokk-backup-index.json';
  const PROFILE_ADVENTURE_ALL = '__all__';
  const PROFILE_ADVENTURE_EMPTY = '__empty__';
  const NON_INTERACTIVE_VFS = { promptIfMissing: false };
  const STARTUP_VFS = { promptIfMissing: false, timeoutMs: 8000 };
  const MAX_LOCAL_BACKUPS = 12;
  const MAX_LOCAL_BACKUP_BYTES = 512 * 1024;
  const MAX_REMOTE_BACKUPS = 20;
  const DEFAULT_REMOTE_BACKUP_INTERVAL_MINUTES = 10;
  const DEFAULT_GEAR_STORAGES = [
    { id: 'baaret', name: 'B\u00e5ret', carried: true, portable: false },
    { id: 'sekk', name: 'Sekk', carried: true, portable: true },
    { id: 'lager', name: 'Lager', carried: false, portable: false }
  ];
  const GEAR_RANGE_OPTIONS = ['', 'Arm', 'N\u00e6r', 'Kort', 'Lang', 'Fjern'];
  const GEAR_EDIT_NUMBER_FIELDS = new Set(['count', 'load', 'violence', 'armor', 'capacity', 'valueBits']);
  const CURRENCY_LOAD_PER_COIN = 1 / 300;
  const AVATAR_MIME_TYPE = 'image/avif';
  const AVATAR_MAX_BYTES = 15 * 1024;
  const AVATAR_MAX_DIMENSION = 512;
  const CHAT_CHANNEL = 'hyborisk-t12-chat';
  const PRIVATE_CHANNEL = 'hyborisk-t12-private';
  const INITIATIVE_CHANNEL = 'hyborisk-t12-initiative';
  const SKOKK_MAP_OVERLAY_CHANNEL = 'ttrpg-map.overlay-v1';
  const SKOKK_MAP_OVERLAY_ACTION_TYPE = 'map-overlay-action';
  const SKOKK_MAP_OVERLAY_LOCAL_STATE_REQUEST_TYPE = 'map-overlay-local-state-request';
  const SKOKK_MAP_INITIATIVE_CLOCK_OVERLAY_ID = 'skokk-initiative-clock';
  const SKOKK_MAP_INITIATIVE_LIST_OVERLAY_ID = 'skokk-initiative-tracker';
  const SKOKK_MAP_INITIATIVE_COLLECTION_ID = 'initiative';
  const SKOKK_MAP_OVERLAY_THROTTLE_MS = 250;
  const SKOKK_MAP_OVERLAY_COORDINATOR_LEASE_MS = 6000;
  const SKOKK_MAP_OVERLAY_COORDINATOR_RENEW_MS = 2000;
  const SKOKK_MAP_OVERLAY_ACTION_DEDUPE_MS = 60000;
  const ADVENTURE_CLOCK_COLLECTION_ID = 'adventure-overlays';
  const ADVENTURE_CLOCK_SAVE_DELAY_MS = 700;
  const ADVENTURE_CLOCK_MAX_IMAGE_BYTES = 256 * 1024;
  const ADVENTURE_CLOCK_MAX_IMAGE_DIMENSION = 512;
  const ADVENTURE_CLOCK_ACTION_DEDUPE_MS = 60000;
  const SKOKK_MAP_TOKEN_STATUS_CHANNEL = 'ttrpg-map.token-status-v1';
  const SKOKK_MAP_TOKEN_STATUS_THROTTLE_MS = 700;
  const SKOKK_MAP_TOKEN_STATUS_REPLY_TIMEOUT_MS = 3500;
  const SKOKK_MAP_TOKEN_STATUS_RETRY_MS = 6000;
  const SKOKK_MAP_TOKEN_STATUS_GRAPHIC_VERSION = 8;
  const SKOKK_MAP_TOKEN_STATUS_FALLBACK_PNG_BASE64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=';

  function sharedClockNow() {
    if (window.VellumMonotonicTime && typeof window.VellumMonotonicTime.serverNow === 'function') {
      return window.VellumMonotonicTime.serverNow();
    }
    return Date.now();
  }

  function initiativeServerOrder(source) {
    const raw = source && typeof source === 'object' ? source : {};
    const clock = raw.serverClock && typeof raw.serverClock === 'object' ? raw.serverClock : raw;
    return {
      serverBootId: clean(clock.bootId || raw.serverBootId || ''),
      serverSequence: Math.max(0, toInt(clock.sequence || raw.serverSequence, 0)),
      serverTimeMs: Math.max(0, toInt(clock.timeMs || raw.serverTimeMs, 0))
    };
  }

  function compareInitiativeServerOrder(left, right) {
    const a = left || {};
    const b = right || {};
    if (
      a.serverBootId && b.serverBootId &&
      a.serverBootId === b.serverBootId &&
      a.serverSequence && b.serverSequence
    ) {
      return Number(a.serverSequence) - Number(b.serverSequence);
    }
    if (a.serverTimeMs && b.serverTimeMs) return Number(a.serverTimeMs) - Number(b.serverTimeMs);
    return 0;
  }
  const HOST_ROLL_TIMEOUT_MS = 185000;
  const GM_SHEET_AUTO_REFRESH_MS = 30000;
  const PLAYER_AUTOSYNC_DEBOUNCE_MS = 3500;
  const PLAYER_AUTOSYNC_MIN_INTERVAL_MS = 30000;
  const PLAYER_AUTOSYNC_MAX_DELAY_MS = 45000;
  const FORMULAR_FIELD_DEFAULT_WIDTH = 132;
  const FORMULAR_FIELD_MIN_WIDTH = 118;
  const FORMULAR_FIELD_MAX_WIDTH = 164;
  const FORMULAR_LABEL_EXTRA_WIDTH = 72;
  const FORMULAR_FIELD_GAP = 5;
  const FORMULAR_BOARD_HORIZONTAL_INSET = 16;
  const FORMULAR_SECONDARY_COUNT = 5;
  const FIELD_TOOLTIP_DISMISS_DISTANCE = 8;
  const FIELD_TOOLTIP_EXPOSED_TARGET_PX = 28;
  const FIELD_TOOLTIP_PLACEMENT_STEP_PX = 12;
  const FIELD_TOOLTIP_COMPACT_BREAKPOINT = 640;
  const FIELD_TOOLTIP_COMPACT_WIDTH = 220;
  const FIELD_TOOLTIP_COMPACT_HEIGHT = 130;
  const ROLL_DIFFICULTY_KEYS = ['banal', 'easy', 'normal', 'hard', 'impossible'];
  const INITIATIVE_ATTRIBUTE_KEYS = ['list', 'stal', 'vilje', 'rang'];
  const RULE_WIKI_GROUPS = ['Grunnregler', 'Grunnegenskaper', 'Ferdigheter', 'Sekundære verdier', 'Utstyr', 'Konflikt', 'Farer', 'Magi', 'Bakgrunn', 'SL'];
  const DICE_INPUT_HINT = 'Søk ferdighet, egenskap eller initiativ, eller skriv f.eks. 1T12 eller D6+4. Ctrl+K: kommandopalett | Ctrl+F11: maks uten tittellinje.';
  const Engine = window.HyboriskT12Engine;
  const Rules = window.HYBORISK_T12_RULES || {};
  const Bridge = window.HostBridge || null;
  const DiceOverlay = window.SkokkT12DiceOverlay || null;
  const Background = window.SkokkT12Background || null;
  const AdventureClocks = window.SkokkAdventureClocks || null;
  const BridgeHealthModule = window.SkokkT12BridgeHealth || null;
  const Journal = window.SkokkT12Journal || null;

  const els = {};
  let persistTimer = null;
  let developmentInFlight = false;
  let diceChain = Promise.resolve();
  const pendingBroadcastEchoes = new Map();
  const earlyBroadcastEchoes = new Map();
  let hoverTooltip = null;
  let hoverTooltipHideTimer = null;
  let hoverTooltipField = null;
  let hoverTooltipDismissPoint = null;
  let bridgeTrayTooltip = null;
  let bridgeTrayTooltipTarget = null;
  let bridgeTrayTooltipHideTimer = null;
  let logDetailPopover = null;
  let diceAcList = null;
  let diceAcItems = [];
  let diceAcIndex = -1;
  let commandPaletteEl = null;
  let gearTransactionDialogEl = null;
  let commandPaletteItems = [];
  let commandPaletteIndex = 0;
  let ctrlF11FramelessMode = false;
  let ctrlF11PrevWasMaximized = false;
  let bridgeHealthController = null;
  let gmSheetAutoRefreshTimer = null;
  let remoteBackupTimer = null;
  let browserBackupMigrationPromise = null;
  let playerAutoSyncTimer = null;
  let playerAutoSyncFirstDirtyAt = 0;
  let playerAutoSyncLastSentAt = 0;
  let playerAutoSyncQueued = false;
  let playerAutoSyncInFlight = null;
  const playerAutoSyncSignatures = new Map();
  let manualSheetSyncInFlight = null;
  let gmSheetLastSignature = '';
  let dialPatternSeq = 0;
  let skokkMapOverlayChannel = null;
  let skokkMapOverlayTimer = null;
  let skokkMapOverlayQueuedPayload = null;
  let skokkMapOverlayLastSignature = '';
  let skokkMapInitiativeClockLive = false;
  const skokkMapOverlayInstanceId = uid('skokk-overlay');
  const skokkMapOverlayHandledActionIds = new Map();
  let skokkMapOverlayCoordinatorTimer = null;
  let skokkMapOverlayCoordinatorOwned = false;
  let adventureClockSaveTimer = null;
  let adventureClockSaveQueue = Promise.resolve();
  let adventureClockPublishTimer = null;
  let adventureClockLastSignature = '';
  let adventureClockLoadedGameId = '';
  const adventureClockHandledActionIds = new Map();
  let skokkMapTokenStatusChannel = null;
  let skokkMapTokenStatusVariantCache = null;
  let skokkMapTokenStatusTimer = null;
  let skokkMapTokenStatusPendingTimer = null;
  let skokkMapTokenStatusPendingRequestId = '';
  let skokkMapTokenStatusPendingSignature = '';
  let skokkMapTokenStatusLastSignature = '';
  let skokkMapTokenStatusLastErrorSignature = '';

  let lastContextPoint = { x: 12, y: 12 };
  let rollMarkerTimer = null;
  let rollMarkerDismissRenderTimer = null;
  let lastHostResumeId = '';
  let lastShakeRollIntent = null;
  let lastShakeGestureId = '';

  const state = {
    activePane: 'formular',
    user: {
      isGM: false,
      isGameGM: false,
      username: '',
      displayName: '',
      activeGameName: '',
      activeGameVerified: false,
      gameGmLogin: ''
    },
    profiles: [],
    activeId: '',
    profileAdventureFilter: PROFILE_ADVENTURE_ALL,
    rollLog: [],
    status: 'Startar...',
    diceInput: '',
    diceDifficulty: 'normal',
    diceOverlayEnabled: true,
    rulesQuery: '',
    rulesGroup: 'all',
    rulesArticle: 'grunnkast',
    abilityKind: 'all',
    abilityGroup: 'all',
    abilityQuery: '',
    abilitySelectedKind: '',
    abilitySelectedId: '',
    abilityEditMode: false,
    slRulesQuery: '',
    slRulesGroup: 'all',
    slRulesArticle: 'sl-slp-monster',
    logFilter: 'all',
    logView: 'journal',
    journalQuery: '',
    journalTypeFilter: 'all',
    journalAdventureFilter: 'all',
    journalSkillFilter: 'all',
    journalPersonFilter: 'all',
    journalEditingId: '',
    journalPrefillSkillKey: '',
    journalDraft: null,
    journalReadSheetId: '',
    journalArchivePreview: null,
    gearCategory: 'all',
    chatTarget: 'SL',
    slPrivateTarget: '',
    chatMessage: '',
    players: [],
    gmSheets: [],
    slOutbox: [],
    slGroups: [],
    initiativeTracker: null,
    mapInitiativeClockEnabled: true,
    hideInitiativeTrackerPanel: false,
    hideInitiativeTurnBanner: false,
    adventureClockStore: null,
    selectedAdventureClockId: '',
    adventureClockSaveStatus: '',
    adventureClockDirty: false,
    selectedSlGroupId: '',
    selectedSlGroupEntryId: '',
    slGroupSourceId: 'custom-slp',
    slGroupImportStatus: '',
    slFormularPackageImportStatus: '',
    pendingPrivate: [],
    rollMarker: null,
    selectedBackupId: '',
    selectedRemoteBackupId: '',
    remoteBackupItems: [],
    remoteBackupStatus: '',
    remoteBackupLoading: false,
    remoteBackupLoadedAt: 0,
    remoteBackupEnabled: true,
    remoteBackupIntervalMinutes: DEFAULT_REMOTE_BACKUP_INTERVAL_MINUTES,
    remoteBackupMaxBackups: MAX_REMOTE_BACKUPS,
    remoteBackupLastHash: '',
    remoteBackupLastAt: 0,
    remoteBackupAutoImport: true,
    remoteBackupAutoSync: true,
    remoteBackupIncludeLog: false,
    developmentTarget: '',
    developmentCost: 1,
    developmentConfirm: null,
    backupPreview: '',
    importStatus: '',
    syncStatus: ''
  };
  state.formularPreferredFieldWidth = FORMULAR_FIELD_DEFAULT_WIDTH;
  state.formularFieldWidth = FORMULAR_FIELD_DEFAULT_WIDTH;

  document.addEventListener('DOMContentLoaded', init);

  async function init() {
    cacheEls();
    bindEvents();
    ensureProfile();
    render();
    setStatus('Laster formular og spillkontekst...');
    await Promise.all([loadState(), loadUserInfo()]);
    ensureProfile();
    const adventureClockStartup = loadAdventureClockState();
    skokkMapOverlayBroadcastChannel();
    startSkokkMapOverlayCoordinator();
    if (canControlInitiative()) {
      scheduleSkokkInitiativeMapOverlay('startup');
    }
    adventureClockStartup.then(() => {
      if (canManageAdventureClocks()) scheduleAdventureClockMapOverlays('startup');
      render();
    }).catch((error) => {
      console.warn('[t12] Klokker kunne ikke lastes under oppstart', error);
    });
    if (Bridge && Bridge.setTitle) Bridge.setTitle('Skokk RPG');
    const health = bridgeHealth();
    if (Bridge && Bridge.subscribe) {
      if (health && health.noteRelay) health.noteRelay('subscribe', 'pending');
      Promise.all([
        Bridge.subscribe(CHAT_CHANNEL),
        Bridge.subscribe(PRIVATE_CHANNEL),
        Bridge.subscribe(INITIATIVE_CHANNEL),
        Bridge.subscribe(SKOKK_MAP_OVERLAY_CHANNEL)
      ]).then(() => {
        const latest = bridgeHealth();
        if (latest && latest.noteRelay) latest.noteRelay('subscribe', 'ok');
        if (!canControlInitiative()) requestInitiativeTrackerFromGm('startup');
      }).catch((error) => {
        const latest = bridgeHealth();
        if (latest && latest.noteRelay) latest.noteRelay('subscribe', 'error', error);
      });
    }
    if (Bridge && Bridge.on) {
      Bridge.on('relay', handleRelay);
      Bridge.on('relay-message', handleRelay);
      Bridge.on('sync-message', handleRelay);
      Bridge.on('ipc-message', handleRelay);
      Bridge.on('ipc-channel-message', handleRelay);
      Bridge.on('dice-broadcast', handleDiceBroadcast);
      Bridge.on('relay-gap', handleReliableRelayGap);
      Bridge.on('sync-gap', handleReliableRelayGap);
      Bridge.on('shake-roll', handleMobileShakeRoll);
    }
    if (Bridge && Bridge.subscribeDice) {
      if (health && health.noteDice) health.noteDice('subscribe', 'pending');
      Bridge.subscribeDice().then(() => {
        const latest = bridgeHealth();
        if (latest && latest.noteDice) latest.noteDice('subscribe', 'ok');
      }).catch((error) => {
        const latest = bridgeHealth();
        if (latest && latest.noteDice) latest.noteDice('subscribe', 'error', error);
      });
    }
    refreshPlayers(false);
    render();
    reportSkokkInitiativeTurnState('startup');
    setStatus('Klar.');
    startGmSheetAutoRefresh();
    refreshRemoteBackups(false)
      .then(() => migrateBrowserBackupsToVfs())
      .then((result) => {
        if (result && result.migrated) return refreshRemoteBackups(false);
        return null;
      })
      .catch((error) => console.warn('[t12] Backupmigrering ble ikke fullf\u00f8rt', error));
    startRemoteBackupScheduler();
  }

  function handleReliableRelayGap() {
    if (canControlInitiative()) {
      publishInitiativeTracker('transport recovery');
    } else {
      requestInitiativeTrackerFromGm('transport recovery');
    }
  }

  async function handleSkokkHostResume(event) {
    const detail = event && event.detail && typeof event.detail === 'object'
      ? event.detail
      : {};
    const resumeId = clean(detail.resumeId);
    if (!resumeId || resumeId === lastHostResumeId) return;
    lastHostResumeId = resumeId;

    await loadUserInfo();
    await loadAdventureClockState();

    const work = [];
    if (Bridge && Bridge.subscribe) {
      work.push(Promise.all([
        Bridge.subscribe(CHAT_CHANNEL),
        Bridge.subscribe(PRIVATE_CHANNEL),
        Bridge.subscribe(INITIATIVE_CHANNEL),
        Bridge.subscribe(SKOKK_MAP_OVERLAY_CHANNEL)
      ]).catch(() => false));
    }
    if (Bridge && Bridge.subscribeDice) {
      work.push(Promise.resolve(Bridge.subscribeDice()).catch(() => false));
    }
    skokkMapOverlayBroadcastChannel();
    skokkMapOverlayLastSignature = '';
    if (canControlInitiative()) {
      work.push(Promise.resolve(publishInitiativeTracker('host resume')).catch(() => false));
      refreshPlayers(false);
    } else {
      work.push(Promise.resolve(requestInitiativeTrackerFromGm('host resume')).catch(() => false));
      schedulePlayerAutoSync('host resume');
    }
    if (canManageAdventureClocks()) scheduleAdventureClockMapOverlays('host resume');
    scheduleSkokkMapTokenStatusSync('host resume');
    reportSkokkInitiativeTurnState('host resume');
    Promise.all(work).then(() => {
      if (typeof window.dispatchEvent !== 'function' || typeof CustomEvent !== 'function') return;
      window.dispatchEvent(new CustomEvent('skokk-resume-complete', {
        detail: {
          resumeId,
          initiativeSequence: state.initiativeTracker ? state.initiativeTracker.sequence : 0
        }
      }));
    });
  }

  if (typeof window.addEventListener === 'function') {
    window.addEventListener('vellum-app-resume', handleSkokkHostResume);
  }

  function cacheEls() {
    els.pageRoot = byId('page-root');
    els.menu = byId('t12-menu');
    els.sub = byId('SubHTML');
    els.status = byId('status');
    els.log = byId('log');
    els.diceInput = byId('dice-input');
    els.diceStatus = byId('dice-status');
    els.profileRow = document.querySelector('.t12-profile-row');
    els.profileSelect = byId('profile-select');
    els.profileAdventureFilter = byId('profile-adventure-filter');
    els.profileRemove = byId('profile-remove-button');
    els.adventureClockImageInput = byId('adventure-clock-image-input');
    els.bridgeTray = byId('t12-bridge-tray');
    els.diceOverlayToggle = byId('t12-dice-overlay-toggle');
  }

  function bindEvents() {
    document.addEventListener('keydown', dismissCompletedFieldRollMarkerFromUserInput, true);
    document.addEventListener('click', handleClick);
    document.addEventListener('change', handleChange);
    document.addEventListener('input', handleInput);
    document.addEventListener('keydown', handleKeydown);
    document.addEventListener('contextmenu', handleContextMenuV2);
    document.addEventListener('click', dismissCompletedFieldRollMarkerFromUserInput);
    document.addEventListener('contextmenu', dismissCompletedFieldRollMarkerFromUserInput);
    document.addEventListener('mouseover', handleFieldHover);
    document.addEventListener('mousemove', handleFieldHoverMove);
    document.addEventListener('mouseout', handleFieldHoverOut);
    installTouchContextMenuBridge();
    window.addEventListener('resize', handleResize);
    window.addEventListener('beforeunload', closeSkokkMapOverlayChannel);
  }

  function installTouchContextMenuBridge() {
    if (!window.PointerEvent || document.__skokkTouchContextMenuBridge) return;
    document.__skokkTouchContextMenuBridge = true;
    let pending = null;
    let suppressClick = null;

    const cancel = () => {
      if (pending && pending.timer) window.clearTimeout(pending.timer);
      pending = null;
    };
    document.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'touch' || event.isPrimary === false) return;
      cancel();
      pending = {
        target: event.target,
        pointerId: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        timer: window.setTimeout(() => {
          const active = pending;
          pending = null;
          if (!active || !active.target || !active.target.isConnected) return;
          const synthetic = new MouseEvent('contextmenu', {
            bubbles: true,
            cancelable: true,
            clientX: active.x,
            clientY: active.y,
            button: 2,
            buttons: 0
          });
          if (active.target.dispatchEvent(synthetic) === false) {
            suppressClick = { target: active.target, until: Date.now() + 700 };
          }
        }, 540)
      };
    }, { passive: true, capture: true });
    document.addEventListener('pointermove', (event) => {
      if (!pending || event.pointerId !== pending.pointerId) return;
      if (Math.hypot(event.clientX - pending.x, event.clientY - pending.y) > 12) cancel();
    }, { passive: true, capture: true });
    ['pointerup', 'pointercancel'].forEach((type) => {
      document.addEventListener(type, cancel, { passive: true, capture: true });
    });
    document.addEventListener('scroll', cancel, { passive: true, capture: true });
    document.addEventListener('click', (event) => {
      if (!suppressClick || Date.now() > suppressClick.until) {
        suppressClick = null;
        return;
      }
      if (event.target === suppressClick.target || suppressClick.target.contains(event.target)) {
        event.preventDefault();
        event.stopPropagation();
        suppressClick = null;
      }
    }, true);
  }

  async function loadState() {
    let saved = null;
    let loadedFromBridge = false;
    try {
      if (Bridge && Bridge.storage) {
        saved = await Bridge.storage.get(STORAGE_KEY, 5000);
        loadedFromBridge = !!(saved && typeof saved === 'object');
      }
    } catch {}
    if (!saved) {
      try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch {}
    }
    if (saved && typeof saved === 'object') {
      if (loadedFromBridge) {
        try { localStorage.removeItem(STORAGE_KEY); } catch (_error) {}
      }
      if (stateNeedsMigrationBackup(saved)) createLocalStateBackup(saved, 'før schemamigrering');
      state.activePane = normalizePaneKey(saved.activePane || state.activePane);
      state.profiles = Array.isArray(saved.profiles) ? saved.profiles.map(normalizeProfile) : [];
      state.activeId = saved.activeId || '';
      state.profileAdventureFilter = clean(saved.profileAdventureFilter || PROFILE_ADVENTURE_ALL) || PROFILE_ADVENTURE_ALL;
      state.rollLog = Array.isArray(saved.rollLog) ? saved.rollLog.filter(isDiceLogEntry).slice(0, 120) : [];
      state.diceDifficulty = saved.diceDifficulty || state.diceDifficulty;
      state.diceOverlayEnabled = saved.diceOverlayEnabled !== false;
      state.rulesQuery = clean(saved.rulesQuery || state.rulesQuery);
      state.rulesGroup = clean(saved.rulesGroup || state.rulesGroup || 'all') || 'all';
      state.rulesArticle = saved.rulesArticle || state.rulesArticle;
      state.abilityKind = normalizeAbilityKind(saved.abilityKind || state.abilityKind);
      state.abilityGroup = clean(saved.abilityGroup || state.abilityGroup || 'all') || 'all';
      state.abilityQuery = clean(saved.abilityQuery || '');
      state.abilitySelectedKind = normalizeAbilityKind(saved.abilitySelectedKind || '');
      state.abilitySelectedId = clean(saved.abilitySelectedId || '');
      state.abilityEditMode = !!saved.abilityEditMode;
      state.slRulesQuery = clean(saved.slRulesQuery || state.slRulesQuery);
      state.slRulesGroup = clean(saved.slRulesGroup || state.slRulesGroup || 'all') || 'all';
      state.slRulesArticle = clean(saved.slRulesArticle || state.slRulesArticle);
      state.logFilter = normalizeLogFilter(saved.logFilter || state.logFilter);
      state.logView = normalizeJournalLogView(saved.logView || state.logView);
      state.journalQuery = clean(saved.journalQuery || '');
      state.journalTypeFilter = clean(saved.journalTypeFilter || 'all') || 'all';
      state.journalAdventureFilter = clean(saved.journalAdventureFilter || 'all') || 'all';
      state.journalSkillFilter = clean(saved.journalSkillFilter || 'all') || 'all';
      state.journalPersonFilter = clean(saved.journalPersonFilter || 'all') || 'all';
      state.journalReadSheetId = clean(saved.journalReadSheetId || '');
      state.slPrivateTarget = clean(saved.slPrivateTarget || state.slPrivateTarget);
      state.slOutbox = Array.isArray(saved.slOutbox) ? saved.slOutbox.slice(0, 100) : [];
      state.slGroups = normalizeSlGroups(saved.slGroups || []);
      state.initiativeTracker = saved.initiativeTracker ? normalizeInitiativeTracker(saved.initiativeTracker) : null;
      state.mapInitiativeClockEnabled = saved.mapInitiativeClockEnabled !== false;
      state.hideInitiativeTrackerPanel = !!saved.hideInitiativeTrackerPanel;
      state.hideInitiativeTurnBanner = !!saved.hideInitiativeTurnBanner;
      state.selectedAdventureClockId = clean(saved.selectedAdventureClockId || '');
      state.selectedSlGroupId = clean(saved.selectedSlGroupId || '');
      state.selectedSlGroupEntryId = clean(saved.selectedSlGroupEntryId || '');
      state.slGroupSourceId = clean(saved.slGroupSourceId || state.slGroupSourceId);
      state.slGroupImportStatus = clean(saved.slGroupImportStatus || '');
      state.slFormularPackageImportStatus = clean(saved.slFormularPackageImportStatus || '');
      state.syncStatus = clean(saved.syncStatus || '');
      state.selectedBackupId = clean(saved.selectedBackupId || '');
      state.selectedRemoteBackupId = clean(saved.selectedRemoteBackupId || '');
      state.remoteBackupEnabled = saved.remoteBackupEnabled !== false;
      state.remoteBackupIntervalMinutes = clampRemoteBackupInterval(saved.remoteBackupIntervalMinutes);
      state.remoteBackupMaxBackups = clampRemoteBackupMax(saved.remoteBackupMaxBackups);
      state.remoteBackupLastHash = clean(saved.remoteBackupLastHash || '');
      state.remoteBackupLastAt = Math.max(0, toInt(saved.remoteBackupLastAt, 0));
      state.remoteBackupAutoImport = saved.remoteBackupAutoImport !== false;
      state.remoteBackupAutoSync = saved.remoteBackupAutoSync !== false;
      state.remoteBackupIncludeLog = !!saved.remoteBackupIncludeLog;
      state.developmentTarget = clean(saved.developmentTarget || '');
      state.developmentCost = Math.max(0, toInt(saved.developmentCost, 1));
    }
  }

  async function persistNow() {
    const payload = {
      schema: 1,
      version: VERSION,
      activePane: state.activePane,
      profiles: state.profiles,
      activeId: state.activeId,
      profileAdventureFilter: normalizeProfileAdventureFilter(state.profileAdventureFilter),
      rollLog: diceLogEntries(120),
      diceDifficulty: state.diceDifficulty,
      diceOverlayEnabled: state.diceOverlayEnabled !== false,
      rulesQuery: state.rulesQuery,
      rulesGroup: state.rulesGroup,
      rulesArticle: state.rulesArticle,
      abilityKind: normalizeAbilityKind(state.abilityKind),
      abilityGroup: state.abilityGroup || 'all',
      abilityQuery: clean(state.abilityQuery || ''),
      abilitySelectedKind: normalizeAbilityKind(state.abilitySelectedKind || ''),
      abilitySelectedId: clean(state.abilitySelectedId || ''),
      abilityEditMode: !!state.abilityEditMode,
      slRulesQuery: state.slRulesQuery,
      slRulesGroup: state.slRulesGroup,
      slRulesArticle: state.slRulesArticle,
      logFilter: normalizeLogFilter(state.logFilter),
      logView: normalizeJournalLogView(state.logView),
      journalQuery: clean(state.journalQuery || ''),
      journalTypeFilter: clean(state.journalTypeFilter || 'all') || 'all',
      journalAdventureFilter: clean(state.journalAdventureFilter || 'all') || 'all',
      journalSkillFilter: clean(state.journalSkillFilter || 'all') || 'all',
      journalPersonFilter: clean(state.journalPersonFilter || 'all') || 'all',
      journalReadSheetId: clean(state.journalReadSheetId || ''),
      slPrivateTarget: clean(state.slPrivateTarget || ''),
      slOutbox: state.slOutbox.slice(0, 100),
      slGroups: normalizeSlGroups(state.slGroups).slice(0, 200),
      initiativeTracker: state.initiativeTracker ? normalizeInitiativeTracker(state.initiativeTracker) : null,
      mapInitiativeClockEnabled: state.mapInitiativeClockEnabled !== false,
      hideInitiativeTrackerPanel: !!state.hideInitiativeTrackerPanel,
      hideInitiativeTurnBanner: !!state.hideInitiativeTurnBanner,
      selectedAdventureClockId: clean(state.selectedAdventureClockId || ''),
      selectedSlGroupId: state.selectedSlGroupId,
      selectedSlGroupEntryId: state.selectedSlGroupEntryId,
      slGroupSourceId: state.slGroupSourceId,
      slGroupImportStatus: state.slGroupImportStatus,
      slFormularPackageImportStatus: state.slFormularPackageImportStatus,
      syncStatus: state.syncStatus,
      selectedBackupId: state.selectedBackupId,
      selectedRemoteBackupId: state.selectedRemoteBackupId,
      remoteBackupEnabled: state.remoteBackupEnabled !== false,
      remoteBackupIntervalMinutes: clampRemoteBackupInterval(state.remoteBackupIntervalMinutes),
      remoteBackupMaxBackups: clampRemoteBackupMax(state.remoteBackupMaxBackups),
      remoteBackupLastHash: clean(state.remoteBackupLastHash || ''),
      remoteBackupLastAt: Math.max(0, toInt(state.remoteBackupLastAt, 0)),
      remoteBackupAutoImport: state.remoteBackupAutoImport !== false,
      remoteBackupAutoSync: state.remoteBackupAutoSync !== false,
      remoteBackupIncludeLog: !!state.remoteBackupIncludeLog,
      developmentTarget: state.developmentTarget,
      developmentCost: Math.max(0, toInt(state.developmentCost, 1))
    };
    if (Bridge && Bridge.storage) {
      try {
        await Bridge.storage.set(STORAGE_KEY, payload);
        try { localStorage.removeItem(STORAGE_KEY); } catch (_error) {}
        return;
      } catch (error) {
        console.warn('[t12] Vellum storage persist failed, using standalone fallback', error);
      }
    }
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(payload)); } catch {}
  }

  function persistSoon() {
    window.clearTimeout(persistTimer);
    persistTimer = window.setTimeout(() => {
      persistNow().catch((error) => console.warn('[t12] persist failed', error));
    }, 250);
  }

  async function loadUserInfo() {
    if (!Bridge || !Bridge.getUserInfo) return;
    try {
      const info = await Bridge.getUserInfo();
      const username = clean(info.loginUsername || info.username || info.login || info.user || info.sessionName || '');
      const gameGmLogin = clean(info.gameGmLogin || info.activeGameGmLogin || info.gmLogin || '');
      state.user = {
        isGM: isKeeperUserInfo(info),
        isGameGM: isVerifiedGameGmUserInfo(info, username, gameGmLogin),
        username,
        displayName: clean(info.displayName || info.playerName || info.sessionName || info.username || info.loginUsername || ''),
        activeGameName: clean(info.activeGameName || info.gameName || info.campaign || ''),
        activeGameVerified: info.activeGameVerified === true,
        gameGmLogin
      };
    } catch {}
  }

  function isKeeperUserInfo(info) {
    if (!info || typeof info !== 'object') return !!window.SLpage;
    const role = clean(info.role || info.userRole || info.accountRole || '').toLowerCase();
    const accountGm = clean(info.accountGM || info.accountGm || info.accountIsGM || '').toLowerCase();
    const hasAccountGmClaim = Object.prototype.hasOwnProperty.call(info, 'isAccountGM');
    const accountGmClaim = hasAccountGmClaim ? info.isAccountGM === true : !!(info.isGM && !info.isGameGM);
    return !!(
      window.SLpage ||
      accountGmClaim ||
      info.isSL ||
      info.gmMode ||
      info.slMode ||
      info.isAdmin ||
      info.isAdministrator ||
      ['gm', 'sl', 'keeper', 'admin'].includes(role) ||
      ['1', 'true', 'yes', 'on', 'gm', 'sl'].includes(accountGm)
    );
  }

  function sameLoginIdentity(left, right) {
    const a = clean(left).toLowerCase();
    const b = clean(right).toLowerCase();
    return !!(a && b && a === b);
  }

  function isVerifiedGameGmUserInfo(info, username, gameGmLogin) {
    if (!info || typeof info !== 'object' || info.activeGameVerified !== true) return false;
    const gameName = clean(info.activeGameName || info.gameName || info.campaign || '');
    if (!gameName) return false;
    if (gameGmLogin) return sameLoginIdentity(username, gameGmLogin);
    return info.isGameGM === true;
  }

  function canControlInitiative(user) {
    const identity = user || state.user || {};
    if (identity.isGameGM === true) return true;
    if (identity.activeGameVerified === true || clean(identity.activeGameName)) return false;
    return identity.isGM === true;
  }

  function canManageAdventureClocks(user) {
    const identity = user || state.user || {};
    return identity.activeGameVerified === true && !!clean(identity.activeGameName) && identity.isGameGM === true;
  }

  function initiativeControllerLogin() {
    if (!canControlInitiative()) return '';
    return clean(state.user.gameGmLogin || currentUserLogin());
  }

  function ensureProfile() {
    state.profiles = state.profiles.map(normalizeProfile);
    if (!state.profiles.length) {
      const pc = defaultCharacter();
      state.profiles.push(pc);
      state.activeId = pc.id;
    }
    if (!state.profiles.some((pc) => pc.id === state.activeId)) state.activeId = state.profiles[0].id;
    if (!state.user.isGM && state.activePane === 'sl') state.activePane = 'formular';
  }

  function defaultCharacter() {
    const derived = Engine.derived({ attributes: { stal: 3, list: 3, vilje: 3, rang: 2 } });
    return normalizeProfile({
      id: uid('t12pc'),
      name: 'Navnløs vandrer',
      player: state.user.displayName || state.user.username || '',
      adventure: '',
      origin: '',
      formerLife: '',
      goal: '',
      contact: '',
      notes: '',
      attributes: { stal: 3, list: 3, vilje: 3, rang: 2 },
      skills: { strid: 2, ferd: 1, jakt: 1, tyveri: 0, handverk: 1, mysterier: 0, skikk: 1, laere: 0 },
      resources: { pust: derived.pustMax, blod: derived.blodMax, skygge: 0, closedShadow: 0, deathMarks: 0 },
      traits: [],
      customTraits: [],
      secrets: [],
      customSecrets: [],
      gearStorages: DEFAULT_GEAR_STORAGES.map((item) => Object.assign({}, item)),
      gear: [],
      conflict: { participants: [], selectedId: '', assistant: {} },
      xp: 0,
      developmentLog: [],
      avatar: null,
      sync: { status: 'local', lastSentAt: '', lastAckAt: '', lastError: '' },
      journal: [],
      journalPeople: [],
      journalArchives: []
    });
  }

  function normalizeProfile(input) {
    const pc = input && typeof input === 'object' ? Object.assign({}, input) : {};
    pc.schemaVersion = PROFILE_SCHEMA_VERSION;
    pc.id = clean(pc.id) || uid('t12pc');
    pc.name = cleanText(pc.name) || 'Navnløs vandrer';
    pc.player = cleanText(pc.player || '');
    pc.adventure = cleanText(pc.adventure || pc.adventureName || pc.scenario || pc.module || pc.campaign || '');
    if (!pc.adventure && pc.slpSource && typeof pc.slpSource === 'object') {
      pc.adventure = cleanText(pc.slpSource.groupName || pc.slpSource.adventure || pc.slpSource.source || '');
    }
    pc.origin = cleanText(pc.origin || '');
    if (!pc.adventure && pc.origin && pc.slpSource && typeof pc.slpSource === 'object') pc.adventure = pc.origin;
    pc.formerLife = cleanText(pc.formerLife || '');
    if (!pc.adventure && pc.origin && clean(pc.formerLife).toLowerCase() === 'slp') pc.adventure = pc.origin;
    pc.goal = cleanText(pc.goal || '');
    pc.contact = cleanText(pc.contact || '');
    pc.notes = cleanText(pc.notes || '');
    pc.attributes = Object.assign({ stal: 1, list: 1, vilje: 1, rang: 1 }, pc.attributes || {});
    pc.skills = Object.assign({ strid: 0, ferd: 0, jakt: 0, tyveri: 0, handverk: 0, mysterier: 0, skikk: 0, laere: 0 }, pc.skills || {});
    pc.resources = Object.assign({ pust: null, blod: null, skygge: 0, closedShadow: 0, deathMarks: 0 }, pc.resources || {});
    const d = Engine.derived(pc);
    if (pc.resources.pust == null) pc.resources.pust = d.pustMax;
    if (pc.resources.blod == null) pc.resources.blod = d.blodMax;
    normalizeBloodClocks(pc, d);
    clampResources(pc);
    pc.traits = Array.isArray(pc.traits) ? uniqueStrings(pc.traits) : [];
    pc.secrets = Array.isArray(pc.secrets) ? uniqueStrings(pc.secrets) : [];
    pc.customTraits = normalizeCustomList(pc.customTraits || pc.traitNotes || [], 'trait');
    pc.customSecrets = normalizeCustomList(pc.customSecrets || pc.secretNotes || [], 'secret');
    normalizeGear(pc);
    pc.startCapital = normalizeStartCapital(pc.startCapital);
    normalizeConflict(pc);
    pc.xp = Math.max(0, toInt(pc.xp, 0));
    syncBonusXpTotals(pc);
    pc.developmentLog = normalizeDevelopmentLog(pc.developmentLog);
    if (Journal && typeof Journal.ensureProfile === 'function') {
      Journal.ensureProfile(pc, { skillKeys: Engine.SKILLS.map((skill) => skill.key) });
    } else {
      pc.journal = Array.isArray(pc.journal) ? pc.journal : [];
      pc.journalPeople = Array.isArray(pc.journalPeople) ? pc.journalPeople : [];
      pc.journalArchives = Array.isArray(pc.journalArchives) ? pc.journalArchives : [];
    }
    pc.avatar = normalizeAvatar(pc.avatar);
    pc.sync = Object.assign({ status: 'local', lastSentAt: '', lastAckAt: '', lastError: '' }, pc.sync || {});
    return pc;
  }

  function bloodClockSource(pc) {
    const resources = pc && pc.resources && typeof pc.resources === 'object' ? pc.resources : {};
    if (Array.isArray(resources.bloodClocks)) return resources.bloodClocks;
    if (Array.isArray(resources.bloodRings)) return resources.bloodRings;
    const overrides = pc && pc.slpSource && pc.slpSource.overrides && typeof pc.slpSource.overrides === 'object'
      ? pc.slpSource.overrides
      : {};
    const overrideResources = overrides.resources && typeof overrides.resources === 'object' ? overrides.resources : {};
    if (Array.isArray(overrideResources.bloodClocks)) return overrideResources.bloodClocks;
    if (Array.isArray(overrideResources.bloodRings)) return overrideResources.bloodRings;
    return [];
  }

  function bloodClockLabel(index) {
    const roman = ['I', 'II', 'III', 'IV', 'V', 'VI'];
    return `Blod ${roman[index] || index + 1}`;
  }

  function normalizeBloodClocks(pc, derived) {
    if (!pc || !pc.resources) return [];
    const d = derived || Engine.derived(pc);
    const source = bloodClockSource(pc);
    if (!Array.isArray(source) || !source.length) {
      delete pc.resources.bloodClocks;
      return [];
    }
    const clocks = source
      .slice(0, 6)
      .map((entry, index) => {
        const object = entry && typeof entry === 'object' ? entry : {};
        const rawMax = typeof entry === 'number' ? entry : (object.max ?? object.size ?? object.total ?? d.blodMax);
        const max = Math.max(1, toInt(rawMax, d.blodMax || 1));
        const hasValue = typeof entry === 'object' && (object.value != null || object.current != null || object.remaining != null);
        const rawValue = object.value ?? object.current ?? object.remaining;
        return {
          id: clean(object.id || `blood-${index + 1}`),
          label: cleanText(object.label || object.name || bloodClockLabel(index)),
          value: hasValue ? Math.max(0, Math.min(max, toInt(rawValue, max))) : max,
          max,
          breakNote: cleanText(object.breakNote || object.break || object.note || '')
        };
      })
      .filter((clock) => clock.max > 0);
    if (!clocks.length) {
      delete pc.resources.bloodClocks;
      return [];
    }
    const sourceHasValues = source.some((entry) => entry && typeof entry === 'object' && (
      entry.value != null || entry.current != null || entry.remaining != null
    ));
    if (!sourceHasValues && pc.resources.blod != null) {
      setBloodClockTotalValue(clocks, pc.resources.blod);
    }
    pc.resources.bloodClocks = clocks;
    pc.resources.blod = bloodClockTotalValue(clocks);
    normalizeDeathClock(pc, clocks);
    return clocks;
  }

  function normalizeDeathClock(pc, clocks) {
    if (!pc || !pc.resources) return;
    const max = bloodDeathClockMax(pc, clocks);
    const source = pc.resources.deathClock && typeof pc.resources.deathClock === 'object' ? pc.resources.deathClock : {};
    const value = source.value != null ? source.value : pc.resources.deathMarks;
    pc.resources.deathClock = {
      value: Math.max(0, Math.min(max, toInt(value, 0))),
      max
    };
    pc.resources.deathMarks = pc.resources.blod > 0 ? 0 : pc.resources.deathClock.value;
  }

  function profileBloodClocks(pc) {
    const clocks = pc && pc.resources && Array.isArray(pc.resources.bloodClocks) ? pc.resources.bloodClocks : [];
    return clocks.filter((clock) => clock && toInt(clock.max, 0) > 0);
  }

  function hasMultipleBloodClocks(pc) {
    return profileBloodClocks(pc).length > 1;
  }

  function hasBloodClocks(pc) {
    return profileBloodClocks(pc).length > 0;
  }

  function bloodClockTotalMax(clocksOrPc) {
    const clocks = Array.isArray(clocksOrPc) ? clocksOrPc : profileBloodClocks(clocksOrPc);
    return clocks.reduce((sum, clock) => sum + Math.max(0, toInt(clock.max, 0)), 0);
  }

  function bloodClockTotalValue(clocksOrPc) {
    const clocks = Array.isArray(clocksOrPc) ? clocksOrPc : profileBloodClocks(clocksOrPc);
    return clocks.reduce((sum, clock) => sum + Math.max(0, Math.min(toInt(clock.max, 0), toInt(clock.value, 0))), 0);
  }

  function setBloodClockTotalValue(clocksOrPc, value) {
    const clocks = Array.isArray(clocksOrPc) ? clocksOrPc : profileBloodClocks(clocksOrPc);
    let remaining = Math.max(0, Math.min(bloodClockTotalMax(clocks), toInt(value, 0)));
    for (let index = clocks.length - 1; index >= 0; index -= 1) {
      const max = Math.max(1, toInt(clocks[index].max, 1));
      const next = Math.min(max, remaining);
      clocks[index].value = next;
      remaining -= next;
    }
    if (!Array.isArray(clocksOrPc) && clocksOrPc && clocksOrPc.resources) {
      clocksOrPc.resources.blod = bloodClockTotalValue(clocks);
    }
    return bloodClockTotalValue(clocks);
  }

  function bloodDeathClockMax(pc, clocksSource) {
    const clocks = Array.isArray(clocksSource) ? clocksSource : profileBloodClocks(pc);
    if (clocks.length) return Math.max(1, toInt(clocks[clocks.length - 1].max, 1));
    const configured = pc && pc.resources && pc.resources.deathClock && typeof pc.resources.deathClock === 'object'
      ? toInt(pc.resources.deathClock.max, 0)
      : 0;
    if (configured > 0) return configured;
    const d = Engine.derived(pc || {});
    return Math.max(1, toInt(d.blodMax, 1));
  }

  function bloodClockSummary(pc) {
    const profile = pc || currentPc();
    const clocks = profileBloodClocks(profile);
    if (clocks.length) {
      return {
        clocks,
        value: bloodClockTotalValue(clocks),
        max: bloodClockTotalMax(clocks),
        deathMax: bloodDeathClockMax(profile, clocks),
        activeIndex: clocks.findIndex((clock) => toInt(clock.value, 0) > 0)
      };
    }
    const d = Engine.derived(profile || {});
    const max = Math.max(0, toInt(d.blodMax, 0));
    return {
      clocks: [],
      value: Math.max(0, Math.min(max, toInt(profile && profile.resources && profile.resources.blod, max))),
      max,
      deathMax: max,
      activeIndex: -1
    };
  }

  function normalizeDevelopmentLog(entries) {
    const list = Array.isArray(entries) ? entries : [];
    return list.map((entry) => {
      if (typeof entry === 'string') return { id: uid('dev'), when: '', text: cleanText(entry), type: 'legacy' };
      if (!entry || typeof entry !== 'object') return null;
      return {
        id: clean(entry.id) || uid('dev'),
        when: clean(entry.when || ''),
        text: cleanText(entry.text || entry.label || ''),
        type: clean(entry.type || 'development'),
        targetType: clean(entry.targetType || ''),
        targetKey: clean(entry.targetKey || ''),
        before: Number.isFinite(Number(entry.before)) ? Number(entry.before) : null,
        after: Number.isFinite(Number(entry.after)) ? Number(entry.after) : null,
        cost: Math.max(0, toInt(entry.cost, 0)),
        amount: Math.max(0, toInt(entry.amount, 0))
      };
    }).filter((entry) => entry && entry.text).slice(0, 80);
  }

  function normalizeStartCapital(value) {
    const source = value && typeof value === 'object' ? value : {};
    return {
      applied: !!source.applied,
      appliedAt: clean(source.appliedAt || ''),
      bits: Math.max(0, toInt(source.bits, 0)),
      storageId: clean(source.storageId || '')
    };
  }

  function syncBonusXpTotals(pc) {
    if (!pc) return;
    pc.xp = Math.max(0, toInt(pc.xp, 0));
    pc.bonusXpSpent = Math.max(0, toInt(pc.bonusXpSpent, 0));
    pc.bonusXpEarned = Math.max(toInt(pc.bonusXpEarned, pc.xp + pc.bonusXpSpent), pc.xp + pc.bonusXpSpent);
  }

  function normalizeSlGroups(groups) {
    const seen = new Set();
    const list = Array.isArray(groups) ? groups : [];
    const normalized = list.map((group, index) => normalizeSlGroup(group, index)).filter(Boolean);
    normalized.forEach((group) => {
      let id = group.id;
      let suffix = 2;
      while (seen.has(id)) id = `${group.id}-${suffix++}`;
      seen.add(id);
      group.id = id;
    });
    if (state && state.selectedSlGroupId && !normalized.some((group) => group.id === state.selectedSlGroupId)) state.selectedSlGroupId = normalized[0] && normalized[0].id || '';
    if (state && state.selectedSlGroupEntryId) {
      const selected = normalized.find((group) => group.id === state.selectedSlGroupId);
      if (!selected || !selected.entries.some((entry) => entry.id === state.selectedSlGroupEntryId)) state.selectedSlGroupEntryId = '';
    }
    return normalized;
  }

  function normalizeSlGroup(group, index) {
    if (!group || typeof group !== 'object') return null;
    const name = clean(group.name || group.title || `SL-gruppe ${index + 1}`);
    const type = normalizeSlGroupType(group.type || group.kind || 'encounter');
    const tags = Array.isArray(group.tags) ? group.tags : clean(group.tags || '').split(',');
    return {
      id: clean(group.id) || uid('slgrp'),
      name,
      type,
      description: clean(group.description || group.notes || ''),
      tags: tags.map((tag) => clean(tag)).filter(Boolean),
      entries: Array.isArray(group.entries) ? group.entries.map(normalizeSlGroupEntry).filter(Boolean) : [],
      createdAt: clean(group.createdAt || group.when || '') || new Date().toISOString(),
      updatedAt: clean(group.updatedAt || '') || new Date().toISOString()
    };
  }

  function normalizeSlGroupEntry(entry) {
    if (!entry || typeof entry !== 'object') return null;
    const sourceType = normalizeSlGroupSourceType(entry.sourceType || entry.kind || 'slp');
    const count = Math.max(1, toInt(entry.count, 1));
    return {
      id: clean(entry.id) || uid('slentry'),
      sourceType,
      sourceId: clean(entry.sourceId || ''),
      name: clean(entry.name || entry.label || slGroupSourceTypeLabel(sourceType)),
      count,
      scaleModifier: Math.max(-10, Math.min(10, toInt(entry.scaleModifier, 0))),
      side: clean(entry.side || defaultSlGroupSide(sourceType)),
      initiative: entry.initiative === undefined || entry.initiative === null ? '' : clean(entry.initiative),
      zone: clean(entry.zone || 'Nær'),
      harm: clean(entry.harm || ''),
      conditions: clean(entry.conditions || ''),
      weapon: clean(entry.weapon || ''),
      armor: clean(entry.armor || ''),
      notes: clean(entry.notes || entry.note || ''),
      overrides: entry.overrides && typeof entry.overrides === 'object' ? Object.assign({}, entry.overrides) : {}
    };
  }

  function normalizeSlGroupType(value) {
    const key = clean(value).toLowerCase();
    return ['encounter', 'faction', 'party', 'custom'].includes(key) ? key : 'encounter';
  }

  function normalizeSlGroupSourceType(value) {
    const key = clean(value).toLowerCase();
    if (['rp', 'rollperson', 'profile'].includes(key)) return 'rp';
    if (['monster', 'monstre'].includes(key)) return 'monster';
    if (['custom'].includes(key)) return 'custom';
    return 'slp';
  }

  function defaultSlGroupSide(sourceType) {
    if (sourceType === 'rp') return 'venn';
    if (sourceType === 'monster') return 'fiende';
    return 'nøytral';
  }

  function slGroupSourceTypeLabel(sourceType) {
    if (sourceType === 'rp') return 'Rollperson';
    if (sourceType === 'monster') return 'Monster';
    if (sourceType === 'custom') return 'Fri entry';
    return 'SLP';
  }

  function currentPc() {
    return state.profiles.find((pc) => pc.id === state.activeId) || state.profiles[0];
  }

  function profileAdventureValue(pc) {
    return cleanText(pc && pc.adventure || '');
  }

  function profileAdventureValues() {
    return uniqueStrings(state.profiles.map(profileAdventureValue))
      .sort((a, b) => a.localeCompare(b, 'no'));
  }

  function normalizeProfileAdventureFilter(value) {
    const filter = clean(value || PROFILE_ADVENTURE_ALL) || PROFILE_ADVENTURE_ALL;
    if (filter === PROFILE_ADVENTURE_ALL || filter === PROFILE_ADVENTURE_EMPTY) return filter;
    return profileAdventureValues().includes(filter) ? filter : PROFILE_ADVENTURE_ALL;
  }

  function profileMatchesAdventureFilter(pc, filter) {
    const normalized = normalizeProfileAdventureFilter(filter);
    if (normalized === PROFILE_ADVENTURE_ALL) return true;
    const adventure = profileAdventureValue(pc);
    if (normalized === PROFILE_ADVENTURE_EMPTY) return !adventure;
    return adventure === normalized;
  }

  function profilesForAdventureFilter(filter) {
    const normalized = normalizeProfileAdventureFilter(filter);
    return state.profiles.filter((pc) => profileMatchesAdventureFilter(pc, normalized));
  }

  function profileAdventureOptions() {
    return [
      { value: PROFILE_ADVENTURE_ALL, label: 'Alle eventyr' },
      { value: PROFILE_ADVENTURE_EMPTY, label: 'Uten eventyr' }
    ].concat(profileAdventureValues().map((value) => ({ value, label: value })));
  }

  function ensureActiveProfileAdventureFilter() {
    if (!state.user.isGM) {
      state.profileAdventureFilter = PROFILE_ADVENTURE_ALL;
      return;
    }
    state.profileAdventureFilter = normalizeProfileAdventureFilter(state.profileAdventureFilter);
    const visibleProfiles = profilesForAdventureFilter(state.profileAdventureFilter);
    if (!visibleProfiles.length) {
      state.profileAdventureFilter = PROFILE_ADVENTURE_ALL;
      return;
    }
    if (!visibleProfiles.some((pc) => pc && pc.id === state.activeId)) {
      state.activeId = visibleProfiles[0].id;
    }
  }

  function profileSelectLabel(pc) {
    const parts = [pc && pc.name || 'Rollperson'];
    parts.push(profileAdventureValue(pc) || 'Uten eventyr');
    if (pc && cleanText(pc.player || '')) parts.push(cleanText(pc.player || ''));
    return parts.join(' - ');
  }

  function normalizePaneKey(value) {
    const key = clean(value || 'formular');
    if (key === 'saerpreg' || key === 'hemmeligheter') return 'evner';
    return key || 'formular';
  }

  function normalizeAbilityKind(value) {
    const key = clean(value || '').toLowerCase();
    if (key === 'trait' || key === 'traits' || key === 'saerpreg') return 'trait';
    if (key === 'secret' || key === 'secrets' || key === 'hemmeligheter') return 'secret';
    if (key === 'all') return 'all';
    return '';
  }

  function render() {
    if (window.__SKOKK_T12_TEST_HOOKS_NO_RENDER__) {
      persistSoon();
      return;
    }
    const focusSnapshot = captureRenderFocus();
    ensureProfile();
    ensureActiveProfileAdventureFilter();
    const pc = currentPc();
    clampResources(pc);
    scheduleSkokkMapTokenStatusSync('render');
    renderChrome(pc);
    renderActivePane(pc);
    renderTail();
    restoreRenderFocus(focusSnapshot);
    persistSoon();
  }

  function captureRenderFocus() {
    const element = document.activeElement;
    if (!element || element === document.body || element === document.documentElement) return null;
    const tag = String(element.tagName || '').toLowerCase();
    if (!['input', 'textarea', 'select'].includes(tag)) return null;
    const id = element.id || '';
    const dataState = element.dataset ? clean(element.dataset.state || '') : '';
    const renderKey = element.dataset ? clean(element.dataset.renderKey || '') : '';
    if (!id && !dataState && !renderKey) return null;
    return {
      activePane: state.activePane,
      tag,
      id,
      dataState,
      renderKey,
      value: element.value,
      selectionStart: typeof element.selectionStart === 'number' ? element.selectionStart : null,
      selectionEnd: typeof element.selectionEnd === 'number' ? element.selectionEnd : null
    };
  }

  function restoreRenderFocus(snapshot) {
    if (!snapshot || snapshot.activePane !== state.activePane) return;
    let target = snapshot.id ? byId(snapshot.id) : null;
    if (!target && snapshot.dataState) {
      target = Array.from(document.querySelectorAll(`${snapshot.tag}[data-state]`))
        .find((item) => item.dataset && item.dataset.state === snapshot.dataState) || null;
    }
    if (!target && snapshot.renderKey) {
      target = Array.from(document.querySelectorAll(`${snapshot.tag}[data-render-key]`))
        .find((item) => item.dataset && item.dataset.renderKey === snapshot.renderKey) || null;
    }
    if (!target || target.disabled || target.hidden) return;
    try {
      target.focus({ preventScroll: true });
      if (snapshot.selectionStart !== null && typeof target.setSelectionRange === 'function') {
        const end = snapshot.selectionEnd === null ? snapshot.selectionStart : snapshot.selectionEnd;
        target.setSelectionRange(snapshot.selectionStart, end);
      }
    } catch (_) {
      // Best effort only; some controls or hosts reject focus restoration.
    }
  }

  function renderChrome(pc) {
    const tabs = [
      ['formular', 'FORMULAR'],
      ['bakgrunn', 'BAKGRUNN'],
      ['rediger', 'REDIGER'],
      ['evner', 'EVNER'],
      ['utstyr', 'UTSTYR'],
      ['konflikt', 'KONFLIKT'],
      ['regler', 'REGLER'],
      canManageAdventureClocks() ? ['klokker', 'KLOKKER'] : null,
      state.user.isGM ? ['sl', 'SL'] : null,
      Bridge ? ['chat', 'CHAT'] : null,
      ['logg', 'LOGG']
    ].filter(Boolean);
    const tabHtml = tabs.map(([key, label]) => `<li class="t12-menu-item${state.activePane === key ? ' active' : ''}"><a href="#" data-pane="${key}">${label}</a></li>`).join('');
    els.menu.innerHTML = `${tabHtml}
      <li class="t12-tray-menu-item"><div id="t12-bridge-tray" class="t12-bridge-tray" aria-label="Tilkoblingsstatus"></div></li>
      <li class="t12-tray-menu-item"><a id="t12-dice-overlay-toggle" class="t12-menu-switch t12-dice-overlay-switch" data-action="toggle-dice-overlay" href="#" role="button" aria-pressed="${state.diceOverlayEnabled !== false ? 'true' : 'false'}" aria-label="Vis 3D-terninger etter slag">3D</a></li>`;
    els.bridgeTray = byId('t12-bridge-tray');
    els.diceOverlayToggle = byId('t12-dice-overlay-toggle');
    renderBridgeHealthTray();
    renderDiceOverlayToggle();
    const canManageProfiles = !!state.user.isGM;
    const visibleProfiles = canManageProfiles ? profilesForAdventureFilter(state.profileAdventureFilter) : [];
    if (els.profileRow) {
      els.profileRow.hidden = !canManageProfiles;
      els.profileRow.style.display = canManageProfiles ? '' : 'none';
    }
    if (els.profileAdventureFilter) {
      els.profileAdventureFilter.disabled = !canManageProfiles;
      els.profileAdventureFilter.innerHTML = canManageProfiles
        ? profileAdventureOptions().map((item) => `<option value="${esc(item.value)}"${item.value === state.profileAdventureFilter ? ' selected' : ''}>${esc(item.label)}</option>`).join('')
        : '';
    }
    if (els.profileSelect) {
      els.profileSelect.disabled = !canManageProfiles;
      els.profileSelect.innerHTML = canManageProfiles
        ? visibleProfiles.map((item) => `<option value="${esc(item.id)}"${item.id === pc.id ? ' selected' : ''}>${esc(profileSelectLabel(item))}</option>`).join('')
        : '';
    }
    if (els.profileRemove) {
      els.profileRemove.hidden = !canManageProfiles;
      els.profileRemove.disabled = !canManageProfiles || state.profiles.length <= 1;
    }
    const title = `Skokk RPG - ${pc.name}`;
    document.title = title;
    if (Bridge && Bridge.setTitle) Bridge.setTitle(title);
    if (els.diceInput) {
      els.diceInput.placeholder = DICE_INPUT_HINT;
      els.diceInput.setAttribute('aria-label', els.diceInput.placeholder);
      els.diceInput.removeAttribute('title');
    }
  }

  function renderActivePane(pc) {
    if (state.activePane === 'klokker' && !canManageAdventureClocks()) state.activePane = 'formular';
    Array.from(document.querySelectorAll('.pane')).forEach((pane) => pane.classList.remove('active'));
    const pane = byId(`div_${state.activePane}`) || byId('div_formular');
    pane.classList.add('active');
    if (state.activePane === 'formular') pane.innerHTML = renderFormularV4(pc);
    if (state.activePane === 'bakgrunn') pane.innerHTML = renderBakgrunn(pc);
    if (state.activePane === 'rediger') pane.innerHTML = renderRediger(pc);
    if (state.activePane === 'evner') pane.innerHTML = renderAbilities(pc, false);
    if (state.activePane === 'utstyr') pane.innerHTML = renderGearV2(pc);
    if (state.activePane === 'konflikt') pane.innerHTML = renderConflictV2(pc);
    if (state.activePane === 'regler') pane.innerHTML = renderRules(pc, false);
    if (state.activePane === 'klokker') pane.innerHTML = renderAdventureClocksPane();
    if (state.activePane === 'sl') pane.innerHTML = renderSl(pc);
    if (state.activePane === 'chat') pane.innerHTML = renderChat(pc);
    if (state.activePane === 'logg') pane.innerHTML = renderBridgeHealthPanel() + renderLogPane();
  }

  function renderFormular(pc) {
    const d = Engine.derived(pc);
    const load = carriedLoad(pc);
    const attrs = Engine.ATTRIBUTES.map((attr) => {
      const value = toInt(pc.attributes[attr.key], 1);
      return `<button class="t12-field t12-attribute" data-roll-attribute="${attr.key}" aria-label="${esc(attr.name)}">
        <span>${esc(attr.name)}</span><b>${value}</b>${clock(value, 12, 'attr')}
      </button>`;
    }).join('');
    const skills = Engine.SKILLS.map((skill) => {
      const target = Engine.characterTarget(pc, skill.key, 0);
      const odds = Engine.odds(target.target, state.diceDifficulty);
      return `<button class="t12-field t12-skill" data-roll-skill="${skill.key}" aria-label="${esc(skill.summary || skill.name)}">
        <span>${esc(skill.name)}</span><b>${target.attributeValue}+${target.skillValue}</b>
        <small>${esc(target.attributeName)} ? ${formatPct(odds.successPct)}</small>
        ${skillClock(target.attributeValue, target.skillValue)}
      </button>`;
    }).join('');
    return `
      <section class="t12-formular">
        <div class="t12-grid t12-grid-4">${attrs}</div>
        <div class="t12-resource-row">
          ${resourceBox('Pust', pc.resources.pust, d.pustMax, 'resources.pust', 'down')}
          ${resourceBox('Blod', pc.resources.blod, d.blodMax, 'resources.blod', 'down')}
          ${resourceBox('Skygge', pc.resources.skygge, Math.max(0, d.skyggeMax - toInt(pc.resources.closedShadow, 0)), 'resources.skygge', 'up')}
          ${resourceBox('Last', load.total, pc.resources.pust, '', load.total > pc.resources.pust ? 'warn' : 'load')}
        </div>
        <div class="t12-formular-main">
          <div class="t12-skill-grid">${skills}</div>
          <aside class="t12-side-panel">
            <h3>${esc(pc.name)}</h3>
            <p>${esc(profileAdventureValue(pc) || 'Eventyr ikke satt')}</p>
            <p>${esc(pc.origin || 'Opphav ikke satt')} ? ${esc(pc.formerLife || 'tidligere liv ikke satt')}</p>
            <button type="button" data-action="roll-initiative">Initiativ</button>
            <button type="button" data-action="rest-pust">Trekk pusten +2</button>
            <button type="button" data-action="sync-sheet">Send ark til SL</button>
            <div class="t12-mini-list"><b>Særpreg</b>${pc.traits.map((id) => `<span>${esc(traitById(id).name || id)}</span>`).join('') || '<span>Ingen valgt</span>'}</div>
            <div class="t12-mini-list"><b>Hemmeligheter</b>${pc.secrets.map((id) => `<span>${esc(secretById(id).name || id)}</span>`).join('') || '<span>Ingen kjent</span>'}</div>
          </aside>
        </div>
      </section>`;
  }

  function renderFormularV2(pc) {
    const d = Engine.derived(pc);
    const load = carriedLoad(pc);
    const columns = Engine.ATTRIBUTES.map((attr) => renderFormularAttributeColumn(pc, attr)).join('');
    return `
      <section class="t12-formular t12-formular-v2">
        <div class="t12-formular-grid">${columns}</div>
        <div class="t12-resource-row t12-formular-resources">
          ${resourceDialBox('Pust', pc.resources.pust, d.pustMax, 'resources.pust', 'down')}
          ${resourceDialBox('Blod', pc.resources.blod, d.blodMax, 'resources.blod', 'down')}
          ${resourceDialBox('Skygge', pc.resources.skygge, Math.max(0, d.skyggeMax - toInt(pc.resources.closedShadow, 0)), 'resources.skygge', 'up')}
          ${resourceDialBox('Last', load.total, pc.resources.pust, '', load.total > pc.resources.pust ? 'warn' : 'load')}
        </div>
        <div class="t12-formular-strip">
          <button type="button" data-action="roll-initiative">Initiativ</button>
          <button type="button" data-action="rest-pust">Trekk pusten +2</button>
          <button type="button" data-action="sync-sheet">Send ark til SL</button>
          <span><b>Eventyr</b> ${esc(profileAdventureValue(pc) || 'ikke satt')}</span>
          <span><b>Opphav</b> ${esc(pc.origin || 'ikke satt')}</span>
          <span><b>Tidligere liv</b> ${esc(pc.formerLife || 'ikke satt')}</span>
          <span><b>Særpreg</b> ${pc.traits.map((id) => esc(traitById(id).name || id)).join(', ') || 'ingen'}</span>
          <span><b>Hemmeligheter</b> ${pc.secrets.map((id) => esc(secretById(id).name || id)).join(', ') || 'ingen'}</span>
        </div>
      </section>`;
  }

  function renderFormularAttributeColumn(pc, attr) {
    const value = toInt(pc.attributes[attr.key], 1);
    const skills = Engine.SKILLS
      .filter((skill) => skill.attribute === attr.key)
      .map((skill) => renderFormularSkill(pc, skill))
      .join('');
    return `<section class="t12-stat-column">
      <button class="t12-field t12-attribute" data-roll-attribute="${attr.key}" aria-label="${esc(attr.name)}">
        <span class="t12-field-name">${esc(attr.name)}</span>
        <b>${value}</b>
        <small>Egenskap</small>
        ${renderT12Dial({ type: 'attribute', attrValue: value, label: attr.name, fieldKind: 'attribute', fieldKey: attr.key })}
      </button>
      <div class="t12-column-skills">${skills}</div>
    </section>`;
  }

  function renderFormularSkill(pc, skill) {
    const target = Engine.characterTarget(pc, skill.key, 0);
    const odds = Engine.odds(target.target, state.diceDifficulty);
    return `<button class="t12-field t12-skill" data-roll-skill="${skill.key}" aria-label="${esc(skill.summary || skill.name)}">
      <span class="t12-field-name">${esc(skill.name)}</span>
      <b>${target.target}</b>
      <small>${esc(target.attributeName)} ${target.attributeValue} + ${target.skillValue} ? ${formatPct(odds.successPct)}</small>
      ${renderT12Dial({ type: 'skill', attrValue: target.attributeValue, skillValue: target.skillValue, label: skill.name, fieldKind: 'skill', fieldKey: skill.key })}
    </button>`;
  }

  function renderFormularV3(pc) {
    const d = Engine.derived(pc);
    const load = carriedLoad(pc);
    const attributes = Engine.ATTRIBUTES
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name, 'no'))
      .map((attr) => renderCompactAttribute(pc, attr))
      .join('');
    const skills = Engine.SKILLS
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name, 'no'))
      .map((skill) => renderCompactSkill(pc, skill))
      .join('');
    const secondary = [
      renderInitiativeBox(pc),
      resourceDialBox('Pust', pc.resources.pust, d.pustMax, 'resources.pust', 'down'),
      resourceDialBox('Blod', pc.resources.blod, d.blodMax, 'resources.blod', 'down'),
      resourceDialBox('Skygge', pc.resources.skygge, Math.max(0, d.skyggeMax - toInt(pc.resources.closedShadow, 0)), 'resources.skygge', 'up'),
      resourceDialBox('Last', load.total, pc.resources.pust, '', load.total > pc.resources.pust ? 'warn' : 'load')
    ].join('');
    return `
      <section class="t12-formular t12-formular-v3">
        <div class="t12-attribute-row">${attributes}</div>
        <div class="t12-skill-group">${skills}</div>
        <div class="t12-secondary-row">${secondary}</div>
      </section>`;
  }

  function renderCompactAttribute(pc, attr) {
    const value = toInt(pc.attributes[attr.key], 1);
    return `<button class="t12-field t12-attribute t12-compact-field" data-roll-attribute="${attr.key}" aria-label="${esc(attr.name)}: ${value}">
      <span class="t12-field-name">${esc(attr.name)}</span>
      ${renderT12Dial({ type: 'attribute', attrValue: value, label: attr.name, fieldKind: 'attribute', fieldKey: attr.key })}
    </button>`;
  }

  function renderCompactSkill(pc, skill) {
    const target = Engine.characterTarget(pc, skill.key, 0);
    const odds = Engine.odds(target.target, state.diceDifficulty);
    const title = `${skill.name}: mål ${target.target}. ${target.attributeName} ${target.attributeValue} + ${target.skillValue}. ${formatPct(odds.successPct)} sjanse ved ${state.diceDifficulty}.`;
    return `<button class="t12-field t12-skill t12-compact-field" data-roll-skill="${skill.key}" aria-label="${esc(title)}">
      <span class="t12-field-name">${esc(skill.name)}</span>
      ${renderT12Dial({ type: 'skill', attrValue: target.attributeValue, skillValue: target.skillValue, label: skill.name, fieldKind: 'skill', fieldKey: skill.key })}
    </button>`;
  }

  function renderInitiativeBox(pc) {
    const listValue = toInt(pc.attributes.list, 1);
    return `<button class="t12-field t12-secondary-field t12-compact-field" data-action="roll-initiative" aria-label="Initiativ: 1T6 + List ${listValue}">
      <span class="t12-field-name">Initiativ</span>
      ${renderT12Dial({ type: 'attribute', attrValue: listValue, label: 'Initiativ' })}
    </button>`;
  }

  function renderFormularV4(pc) {
    const d = Engine.derived(pc);
    const load = carriedLoad(pc);
    const totalSkyggeMax = Math.max(0, toInt(d.skyggeMax, 0));
    const closedShadow = Math.max(0, Math.min(totalSkyggeMax, toInt(pc.resources.closedShadow, 0)));
    const openSkyggeMax = Math.max(0, totalSkyggeMax - closedShadow);
    const deathMarks = bloodDeathMarks(pc);
    const bloodSummary = bloodClockSummary(pc);
    const attributeDefs = sortByName(Engine.ATTRIBUTES);
    const skillDefs = sortByName(Engine.SKILLS);
    const secondaryItems = sortByName([
      { name: 'Blod', html: resourceIconBox('Blod', bloodSummary.value, bloodSummary.max || d.blodMax, 'resources.blod', 'down', { deathMarks, deathMax: bloodSummary.deathMax, bloodClocks: bloodSummary.clocks }) },
      { name: 'Initiativ', html: renderInitiativeAndTurnBox(pc) },
      { name: 'Last', html: resourceIconBox('Last', load.total, pc.resources.pust, '', load.total > pc.resources.pust ? 'warn' : 'load') },
      { name: 'Pust', html: resourceIconBox('Pust', pc.resources.pust, d.pustMax, 'resources.pust', 'down') },
      { name: 'Skygge', html: resourceIconBox('Skygge', pc.resources.skygge, openSkyggeMax, 'resources.skygge', 'up', { totalMax: totalSkyggeMax, closed: closedShadow }) }
    ]);
    state.formularPreferredFieldWidth = measureFormularFieldWidth([
      ...attributeDefs.map((item) => item.name),
      ...skillDefs.map((item) => item.name),
      ...secondaryItems.map((item) => item.name)
    ]);
    const totalFieldCount = attributeDefs.length + skillDefs.length + secondaryItems.length;
    state.formularFieldWidth = fitFormularFieldWidth(state.formularPreferredFieldWidth, totalFieldCount);
    applyFormularFieldWidth(state.formularFieldWidth);
    const attributes = attributeDefs
      .map((attr) => renderIconAttribute(pc, attr));
    const skills = skillDefs
      .map((skill) => renderIconSkill(pc, skill));
    const secondary = secondaryItems.map((item) => item.html);
    const attributeColumns = renderFormularColumns(attributes, 'attributes');
    const skillColumns = renderFormularColumns(skills, 'skills');
    const secondaryColumns = renderFormularColumns(secondary, 'secondary');
    return `
      <section class="t12-formular t12-formular-v4">
        <div class="t12-formular-board">
          <div class="t12-form-group t12-form-group-attributes">${attributeColumns}</div>
          <div class="t12-form-group t12-form-group-skills">${skillColumns}</div>
          <div class="t12-form-group t12-form-group-secondary">${secondaryColumns}</div>
        </div>
      </section>`;
  }

  function getFormularAvailableWidth() {
    return Math.max(0, (els.sub && els.sub.clientWidth) || window.innerWidth - 36);
  }

  function fitFormularFieldWidth(preferredWidth, itemCount) {
    const preferred = Math.max(FORMULAR_FIELD_MIN_WIDTH, Math.min(FORMULAR_FIELD_MAX_WIDTH, toInt(preferredWidth, FORMULAR_FIELD_DEFAULT_WIDTH)));
    const count = Math.max(1, toInt(itemCount, 1));
    const availableWidth = Math.max(FORMULAR_FIELD_MIN_WIDTH, getFormularAvailableWidth() - FORMULAR_BOARD_HORIZONTAL_INSET);
    const columnsAtMinimum = Math.max(1, Math.floor((availableWidth + FORMULAR_FIELD_GAP) / (FORMULAR_FIELD_MIN_WIDTH + FORMULAR_FIELD_GAP)));
    const minimumRows = Math.max(1, Math.ceil(count / columnsAtMinimum));
    const balancedColumns = Math.max(1, Math.ceil(count / minimumRows));
    const fittedWidth = Math.floor((availableWidth - Math.max(0, balancedColumns - 1) * FORMULAR_FIELD_GAP) / balancedColumns);
    return Math.max(FORMULAR_FIELD_MIN_WIDTH, Math.min(preferred, fittedWidth));
  }

  function measureFormularFieldWidth(labels) {
    const names = (labels || []).map(clean).filter(Boolean);
    let widest = 0;
    try {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      context.font = '800 12px Georgia, "Times New Roman", serif';
      names.forEach((name) => {
        widest = Math.max(widest, context.measureText(name).width);
      });
    } catch {
      names.forEach((name) => {
        widest = Math.max(widest, name.length * 7);
      });
    }
    const wanted = Math.ceil(widest + FORMULAR_LABEL_EXTRA_WIDTH);
    return Math.max(FORMULAR_FIELD_MIN_WIDTH, Math.min(FORMULAR_FIELD_MAX_WIDTH, wanted));
  }

  function applyFormularFieldWidth(width) {
    const numeric = Math.max(FORMULAR_FIELD_MIN_WIDTH, Math.min(FORMULAR_FIELD_MAX_WIDTH, toInt(width, FORMULAR_FIELD_DEFAULT_WIDTH)));
    if (els.pageRoot) els.pageRoot.style.setProperty('--t12-form-field-w', `${numeric}px`);
  }

  function renderFormularColumns(items, kind) {
    return items.map((item, index) => renderFormularColumn(item, `${kind}-${index}`)).join('');
  }

  function renderFormularColumn(item, kind) {
    return `<div class="t12-form-column t12-form-column-${classToken(kind)}">${item}</div>`;
  }

  function rollMarkerFieldClass(kind, key) {
    const marker = state.rollMarker;
    if (!marker || marker.pending) return '';
    if (kind !== 'attribute' && kind !== 'skill') return '';
    if (marker.kind !== kind || marker.key !== key) return '';
    const phase = marker.blink ? 'blink' : 'sticky';
    return ` t12-field-roll-${phase} t12-field-roll-${classToken(marker.status || 'failure')}`;
  }

  function renderIconAttribute(pc, attr) {
    const value = toInt(pc.attributes[attr.key], 1);
    const markerClass = rollMarkerFieldClass('attribute', attr.key);
    return `<button class="t12-field t12-icon-field t12-attribute${markerClass}" data-roll-attribute="${attr.key}" data-field-kind="attribute" data-field-attribute="${attr.key}" data-tooltip-title="${esc(attr.name)} ${value}" data-tooltip-body="${esc(attributeTooltipBody(pc, attr))}" data-tooltip-rule="egenskap-${esc(attr.key)}" aria-label="${esc(attr.name)} ${value}">
      ${fieldIcon(attr.key)}
      <span class="t12-field-name">${esc(attr.name)}</span>
      ${renderT12Dial({ type: 'attribute', attrValue: value, label: attr.name, fieldKind: 'attribute', fieldKey: attr.key })}
    </button>`;
  }

  function renderIconSkill(pc, skill) {
    const target = Engine.characterTarget(pc, skill.key, 0);
    const odds = Engine.odds(target.target, state.diceDifficulty);
    const markerClass = rollMarkerFieldClass('skill', skill.key);
    return `<button class="t12-field t12-icon-field t12-skill${markerClass}" data-roll-skill="${skill.key}" data-field-kind="skill" data-field-skill="${skill.key}" data-field-skill-attribute="${skill.attribute}" data-tooltip-title="${esc(skill.name)}" data-tooltip-body="${esc(skillTooltipBody(pc, skill, target, odds))}" data-tooltip-rule="ferdighet-${esc(skill.key)}" aria-label="${esc(skill.name)}">
      ${fieldIcon(skill.key)}
      <span class="t12-field-name">${esc(skill.name)}</span>
      ${renderT12Dial({ type: 'skill', attrValue: target.attributeValue, skillValue: target.skillValue, label: skill.name, fieldKind: 'skill', fieldKey: skill.key })}
    </button>`;
  }

  function renderInitiativeAndTurnBox(pc) {
    const info = initiativeTurnInfo(pc);
    const canControl = canControlInitiative();
    const stateClass = `${info.active ? ' initiative-active' : ''}${info.ownTurn ? ' own-turn' : ''}${info.ownNext ? ' next-turn' : ''}${info.missingOwnInitiative ? ' initiative-missing' : ''}`;
    const gmClickHelp = canControl ? '\nGM: klikk feltet utenfor klokken for \u00e5 sl\u00e5 initiativ. Klikk klokken for neste initiativ.' : '';
    const dialAction = canControl ? 'initiative-next' : '';
    const dialTooltipBody = canControl
      ? `Klikk klokken for neste initiativ.${info.active ? `\nAktiv n\u00e5: ${clean(info.active.name)} (${clean(info.active.initiative) || '-'}).` : ''}${info.next ? `\nNeste: ${clean(info.next.name)} (${clean(info.next.initiative) || '-'}).` : ''}\nKlikk utenfor klokken for \u00e5 sl\u00e5 eget initiativ.`
      : info.tooltipBody;
    return `<div class="t12-field t12-icon-field t12-secondary-field t12-initiative-field${stateClass}" data-action="roll-initiative" data-initiative-turn-box="1" data-field-kind="secondary" data-tooltip-title="${esc(info.tooltipTitle)}" data-tooltip-body="${esc(info.tooltipBody + gmClickHelp)}" data-tooltip-rule="initiativ" role="button" tabindex="0" aria-label="${esc(info.ariaLabel)}">
      ${fieldIcon('initiative')}
      <span class="t12-field-name">${esc(info.fieldName)}</span>
      ${renderT12Dial({ type: 'initiative', attrValue: info.listValue, initiativeValue: info.ownInitiative, turnValue: info.activeInitiative, label: info.fieldName, fieldKind: 'initiative', fieldKey: 'initiative', action: dialAction, tooltipTitle: 'Neste initiativ', tooltipBody: dialTooltipBody, tooltipRule: 'initiativ' })}
    </div>`;
  }

  function initiativeTurnInfo(pc) {
    const listValue = toInt(pc && pc.attributes && pc.attributes.list, 1);
    const tracker = state.initiativeTracker ? normalizeInitiativeTracker(state.initiativeTracker) : null;
    const controller = canControlInitiative();
    const turnVisible = tracker && (controller ? tracker.showTurnBannerForGm !== false : tracker.showTurnBannerForPlayers !== false);
    const ownEntry = tracker ? tracker.entries.find((entry) => isOwnInitiativeEntry(entry, pc)) : null;
    const active = turnVisible ? activeInitiativeEntry() : null;
    const next = active ? initiativeNextEntry(tracker) : null;
    const ownTurn = isOwnInitiativeEntry(active, pc);
    const ownNext = !ownTurn && isOwnInitiativeEntry(next, pc);
    const ownInitiativeText = ownEntry ? clean(ownEntry.initiative) : '';
    const ownInitiative = ownInitiativeText ? toInt(ownInitiativeText, 0) : 0;
    const activeInitiative = active ? toInt(active.initiative, 0) : 0;
    const missingOwnInitiative = !ownInitiativeText;
    let fieldName = 'Initiativ';
    if (controller) {
      if (active) fieldName = clean(active.name) || 'Initiativ';
    } else if (!missingOwnInitiative) {
      if (ownTurn) fieldName = 'Tur';
      else if (ownNext) fieldName = 'Neste';
      else if (active) fieldName = clean(active.name) || 'Initiativ';
    }
    const tooltipTitle = active ? `Initiativ - tur: ${clean(active.name)}` : 'Initiativ';
    const tooltipBody = initiativeTooltipBody(tracker, pc, active, next, ownEntry, listValue);
    const ariaParts = [fieldName, ownInitiativeText ? `egen verdi ${ownInitiativeText}` : 'ikke slått'];
    if (active) ariaParts.push(`aktiv ${active.name}`);
    if (ownNext) ariaParts.push('du er neste');
    return {
      fieldName,
      tooltipTitle,
      tooltipBody,
      ariaLabel: ariaParts.filter(Boolean).join(', '),
      listValue,
      tracker,
      active,
      next,
      ownEntry,
      ownTurn,
      ownNext,
      ownInitiative,
      activeInitiative,
      missingOwnInitiative,
      hasEntries: !!(tracker && tracker.entries && tracker.entries.length)
    };
  }

  function reportSkokkInitiativeTurnState(reason) {
    if (!Bridge || typeof Bridge.reportTurnState !== 'function') return false;
    const tracker = state.initiativeTracker
      ? normalizeInitiativeTracker(state.initiativeTracker)
      : normalizeInitiativeTracker({ encounterId: 'current' });
    const active = tracker.currentEntryId ? initiativeEntryById(tracker.entries, tracker.currentEntryId) : null;
    const next = active ? initiativeNextEntry(tracker) : null;
    const pc = currentPc();
    const controller = canControlInitiative();
    const ownTurn = !controller && !!active && isOwnInitiativeEntry(active, pc);
    const ownNext = !controller && !ownTurn && !!next && isOwnInitiativeEntry(next, pc);
    Bridge.reportTurnState({
      sourceApp: APP_ID,
      encounterId: tracker.encounterId || 'current',
      sequence: tracker.sequence || 0,
      updatedAt: tracker.updatedAt || 0,
      round: tracker.round || 0,
      running: !!(active && tracker.entries.length),
      currentEntryId: tracker.currentEntryId || '',
      activeName: active && active.name || '',
      characterName: pc && pc.name || '',
      ownTurn,
      ownNext,
      reason: clean(reason || '')
    });
    return true;
  }

  function initiativeNextEntry(tracker) {
    const source = tracker ? normalizeInitiativeTracker(tracker) : (state.initiativeTracker ? normalizeInitiativeTracker(state.initiativeTracker) : null);
    if (!source || !source.entries.length) return null;
    const ordered = sortInitiativeEntries(source.entries).filter((entry) => clean(entry.initiative) !== '');
    if (ordered.length <= 1) return null;
    const active = source.currentEntryId ? initiativeEntryById(ordered, source.currentEntryId) : null;
    const index = active ? ordered.findIndex((entry) => entry.id === active.id || entry.sourceId === active.sourceId) : -1;
    return ordered[(index + 1 + ordered.length) % ordered.length] || null;
  }

  function initiativeTooltipBody(tracker, pc, active, next, ownEntry, listValue) {
    const lines = [];
    const ownText = ownEntry && clean(ownEntry.initiative) ? clean(ownEntry.initiative) : '';
    lines.push(`Eget initiativ: ${ownText || 'ikke slått'}`);
    lines.push(`Standard: 1T6 + List ${toInt(listValue, 1)}`);
    if (active) lines.push(`Aktiv tur: ${active.name} (${clean(active.initiative) || '-'})`);
    if (next) lines.push(`Neste: ${next.name}${isOwnInitiativeEntry(next, pc) ? ' (deg)' : ''} (${clean(next.initiative) || '-'})`);
    if (!tracker || !tracker.entries.length) {
      lines.push('Ingen initiativ mottatt. Rull initiativ fra formular.');
      return lines.join('\n');
    }
    lines.push('Rekkefølge:');
    const ordered = sortInitiativeEntries(tracker.entries);
    ordered.slice(0, 12).forEach((entry) => {
      const markers = [];
      if (active && (entry.id === active.id || entry.sourceId === active.sourceId)) markers.push('aktiv');
      if (next && (entry.id === next.id || entry.sourceId === next.sourceId)) markers.push('neste');
      if (isOwnInitiativeEntry(entry, pc)) markers.push('deg');
      const value = clean(entry.initiative) || '-';
      lines.push(`${value} ${entry.name}${markers.length ? ` (${markers.join(', ')})` : ''}`);
    });
    if (ordered.length > 12) lines.push(`... ${ordered.length - 12} flere`);
    if (canControlInitiative()) lines.push('GM: bruk pilknappene i feltet for forrige/neste.');
    return lines.join('\n');
  }

  function skokkMapOverlayKindLabel(kind) {
    const normalized = normalizeInitiativeKind(kind);
    if (normalized === 'pc') return 'RP';
    if (normalized === 'monster') return 'Monster';
    if (normalized === 'slp') return 'SLP';
    return 'Deltager';
  }

  function skokkMapOverlayEntryColor(entry, active) {
    if (active) return '#efb948';
    const side = normalizeSearch(entry && entry.side || '');
    const kind = normalizeInitiativeKind(entry && entry.kind || '');
    if (entry && entry.acted) return '#8a8f91';
    if (kind === 'monster' || side === 'fiende') return '#d94a38';
    if (kind === 'pc' || side === 'venn' || side === 'rollperson') return '#78b86b';
    return '#74c1da';
  }

  function skokkMapOverlayEntrySubtitle(entry) {
    const parts = [skokkMapOverlayKindLabel(entry && entry.kind), clean(entry && entry.side || '')];
    if (entry && entry.acted) parts.push('handlet');
    if (entry && entry.die) parts.push(`terning ${entry.die}`);
    return parts.filter(Boolean).join(' / ');
  }

  function buildSkokkInitiativeMapOverlayRemovePayload() {
    return {
      type: 'map-overlay-remove',
      sourceApp: 'skokk',
      collectionId: SKOKK_MAP_INITIATIVE_COLLECTION_ID,
      sentAt: sharedClockNow(),
      ids: [SKOKK_MAP_INITIATIVE_CLOCK_OVERLAY_ID, SKOKK_MAP_INITIATIVE_LIST_OVERLAY_ID]
    };
  }

  function buildSkokkInitiativeMapOverlayPayload(source, options) {
    const tracker = normalizeInitiativeTracker(source || state.initiativeTracker || {});
    const ordered = sortInitiativeEntries(tracker.entries);
    if (!ordered.length) {
      return buildSkokkInitiativeMapOverlayRemovePayload();
    }
    const opts = options || {};
    const active = tracker.currentEntryId ? initiativeEntryById(ordered, tracker.currentEntryId) : null;
    const currentTick = active ? Math.max(1, Math.min(12, toInt(active.initiative, tracker.currentTick || 1))) : Math.max(0, Math.min(12, toInt(tracker.currentTick, 0)));
    const updatedAt = tracker.updatedAt || tracker.sequence || 0;
    return {
      type: 'map-overlay-set',
      sourceApp: 'skokk',
      collectionId: SKOKK_MAP_INITIATIVE_COLLECTION_ID,
      replace: false,
      replaceCollection: true,
      removeIds: [SKOKK_MAP_INITIATIVE_CLOCK_OVERLAY_ID],
      broadcast: true,
      sentAt: updatedAt || sharedClockNow(),
      overlays: [{
        id: SKOKK_MAP_INITIATIVE_LIST_OVERLAY_ID,
        kind: 'initiative',
        style: 'clock',
        title: 'Skokk initiativ',
        subtitle: [`Runde ${tracker.round}`, active ? `aktiv ${active.name}` : 'venter'].filter(Boolean).join(' / '),
        sourceApp: 'skokk',
        collectionId: SKOKK_MAP_INITIATIVE_COLLECTION_ID,
        xPct: toNumber(opts.listXPct, 82),
        yPct: toNumber(opts.listYPct, 44),
        width: 190,
        opacity: 0.94,
        color: '#d89134',
        value: currentTick,
        max: 12,
        revision: tracker.sequence,
        actions: [
          { id: 'initiative-next', label: 'Neste initiativ', audience: 'gm' },
          { id: 'initiative-list-replace', label: 'Rediger initiativliste', audience: 'gm' }
        ],
        faceAction: 'initiative-next',
        faceActionLabel: 'Neste initiativ',
        initiativeEditor: ordered.length <= 24 ? {
          actionId: 'initiative-list-replace',
          label: 'Rediger initiativliste',
          minValue: 1,
          maxValue: 12,
          allowEmpty: true,
          maxEntries: 24,
          kinds: [
            { value: 'pc', label: 'RP' },
            { value: 'slp', label: 'SLP' },
            { value: 'monster', label: 'Monster' },
            { value: 'custom', label: 'Annen' }
          ]
        } : null,
        contextMenu: initiativeButtonContextMenuConfig({ forMap: true, includeGm: true, mapClockLive: true }),
        entries: ordered.slice(0, 24).map((entry) => {
          const isActive = !!active && (entry.id === active.id || entry.sourceId === active.sourceId);
          return {
            id: entry.id,
            label: entry.name,
            value: clean(entry.initiative) || '-',
            subtitle: skokkMapOverlayEntrySubtitle(entry),
            active: isActive,
            kind: entry.kind,
            color: skokkMapOverlayEntryColor(entry, isActive)
          };
        }),
        updatedAt
      }]
    };
  }

  function skokkMapOverlayPayloadSignature(payload) {
    try { return JSON.stringify(payload || null); } catch (_error) { return ''; }
  }

  function skokkMapOverlayPayloadShowsInitiativeClock(payload) {
    return !!(payload && payload.type === 'map-overlay-set' && Array.isArray(payload.overlays)
      && payload.overlays.some((overlay) => overlay && overlay.id === SKOKK_MAP_INITIATIVE_LIST_OVERLAY_ID));
  }

  function markSkokkMapInitiativeClockIntent(payload) {
    skokkMapInitiativeClockLive = skokkMapOverlayPayloadShowsInitiativeClock(payload);
  }

  function skokkMapOverlayActionAllowed(action) {
    const normalized = clean(action);
    if (/^roll-initiative:(list|stal|vilje|rang)$/.test(normalized)) return true;
    if (normalized === 'clear-initiative:self' || normalized === 'open-rule:initiativ') return true;
    const gmActions = [
      'initiative-roll-selected',
      'initiative-roll-npcs',
      'initiative-roll-all-npcs',
      'initiative-sync-conflict',
      'initiative-next',
      'initiative-prev',
      'initiative-new-round',
      'initiative-list-replace',
      'initiative-map-clock:enable',
      'initiative-map-clock:disable',
      'initiative-resync',
      'clear-initiative:all'
    ];
    return canControlInitiative() && gmActions.includes(normalized);
  }

  function skokkMapOverlayGmAction(action) {
    return [
      'initiative-roll-selected',
      'initiative-roll-npcs',
      'initiative-roll-all-npcs',
      'initiative-sync-conflict',
      'initiative-next',
      'initiative-prev',
      'initiative-new-round',
      'initiative-list-replace',
      'initiative-map-clock:enable',
      'initiative-map-clock:disable',
      'initiative-resync',
      'clear-initiative:all'
    ].includes(clean(action));
  }

  function skokkMapOverlayCoordinatorStorageKey() {
    const gameId = adventureClockGameId();
    const controller = clean(initiativeControllerLogin() || currentUserLogin() || 'controller').toLowerCase();
    return `${APP_ID}:map-overlay-coordinator:${gameId}:${controller}`;
  }

  function skokkMapOverlayCoordinatorOwnsLease() {
    if (!canControlInitiative()) return false;
    const now = Date.now();
    const key = skokkMapOverlayCoordinatorStorageKey();
    try {
      const storage = window.localStorage;
      if (!storage) return true;
      let current = null;
      try { current = JSON.parse(storage.getItem(key) || 'null'); } catch (_error) { current = null; }
      const owner = clean(current && current.owner);
      const expiresAt = Math.max(0, toInt(current && current.expiresAt, 0));
      if (owner && owner !== skokkMapOverlayInstanceId && expiresAt > now) return false;
      storage.setItem(key, JSON.stringify({
        owner: skokkMapOverlayInstanceId,
        expiresAt: now + SKOKK_MAP_OVERLAY_COORDINATOR_LEASE_MS
      }));
      let confirmed = null;
      try { confirmed = JSON.parse(storage.getItem(key) || 'null'); } catch (_error) { confirmed = null; }
      return clean(confirmed && confirmed.owner) === skokkMapOverlayInstanceId;
    } catch (_error) {
      return true;
    }
  }

  function startSkokkMapOverlayCoordinator() {
    if (skokkMapOverlayCoordinatorTimer) window.clearInterval(skokkMapOverlayCoordinatorTimer);
    const renew = () => {
      const wasOwned = skokkMapOverlayCoordinatorOwned;
      skokkMapOverlayCoordinatorOwned = skokkMapOverlayCoordinatorOwnsLease();
      if (!wasOwned && skokkMapOverlayCoordinatorOwned) {
        skokkMapOverlayLastSignature = '';
        const tracker = state.initiativeTracker && normalizeInitiativeTracker(state.initiativeTracker);
        if (tracker && tracker.entries.length) scheduleSkokkInitiativeMapOverlay('coordinator acquired');
      }
    };
    renew();
    skokkMapOverlayCoordinatorTimer = window.setInterval(renew, SKOKK_MAP_OVERLAY_COORDINATOR_RENEW_MS);
  }

  function skokkMapOverlayActionClaimKey(message) {
    const explicit = clean(message && message.originMessageId);
    if (explicit) return explicit.slice(0, 240);
    return [
      clean(message && message.originClientId),
      clean(message && (message.actionId || message.action)),
      clean(message && message.overlayId),
      Math.max(0, toInt(message && message.sentAt, 0))
    ].join(':').slice(0, 240);
  }

  function claimSkokkMapOverlayAction(message) {
    const actionKey = skokkMapOverlayActionClaimKey(message);
    if (!actionKey) return false;
    const now = Date.now();
    skokkMapOverlayHandledActionIds.forEach((at, key) => {
      if (now - at > SKOKK_MAP_OVERLAY_ACTION_DEDUPE_MS) skokkMapOverlayHandledActionIds.delete(key);
    });
    if (skokkMapOverlayHandledActionIds.has(actionKey)) return false;
    const storageKey = `${APP_ID}:map-overlay-actions:${adventureClockGameId()}`;
    try {
      const storage = window.localStorage;
      let claims = [];
      try {
        const parsed = JSON.parse(storage && storage.getItem(storageKey) || '[]');
        claims = Array.isArray(parsed) ? parsed : [];
      } catch (_error) {
        claims = [];
      }
      claims = claims.filter((item) => item && now - Math.max(0, toInt(item.at, 0)) <= SKOKK_MAP_OVERLAY_ACTION_DEDUPE_MS);
      if (claims.some((item) => clean(item.id) === actionKey)) return false;
      if (storage) {
        claims.push({ id: actionKey, owner: skokkMapOverlayInstanceId, at: now });
        storage.setItem(storageKey, JSON.stringify(claims.slice(-64)));
        let confirmed = [];
        try {
          const parsed = JSON.parse(storage.getItem(storageKey) || '[]');
          confirmed = Array.isArray(parsed) ? parsed : [];
        } catch (_error) {
          confirmed = [];
        }
        if (!confirmed.some((item) => clean(item && item.id) === actionKey && clean(item && item.owner) === skokkMapOverlayInstanceId)) return false;
      }
    } catch (_error) {
      // The in-memory filter still prevents duplicate delivery through BC and IPC.
    }
    skokkMapOverlayHandledActionIds.set(actionKey, now);
    return true;
  }

  function initiativeSideForKind(kind, previousSide) {
    const normalizedKind = normalizeInitiativeKind(kind);
    if (normalizedKind === 'pc') return 'rollperson';
    if (normalizedKind === 'monster') return 'fiende';
    const side = clean(previousSide || '').toLowerCase();
    if (normalizedKind === 'slp' && side !== 'fiende' && side !== 'rollperson') return clean(previousSide || 'n\u00f8ytral');
    return clean(previousSide || 'n\u00f8ytral');
  }

  function replaceInitiativeEntriesFromMap(context) {
    if (!canControlInitiative()) return false;
    const source = context && typeof context === 'object' ? context : {};
    if (!Array.isArray(source.entries) || source.entries.length > 24) return false;
    const tracker = currentInitiativeTracker();
    const editorRevision = Math.max(0, toInt(source.editorRevision, -1));
    if (editorRevision !== tracker.sequence) {
      setStatus('Initiativlisten ble endret et annet sted. Maps oppdateres med siste liste.');
      scheduleSkokkInitiativeMapOverlay('avvist gammel redigering');
      return false;
    }
    const previousById = new Map();
    tracker.entries.forEach((entry) => {
      previousById.set(clean(entry.id), entry);
      previousById.set(clean(entry.sourceId), entry);
    });
    const seenIds = new Set();
    const nextEntries = [];
    for (const rawEntry of source.entries) {
      const id = clean(rawEntry && rawEntry.id);
      const name = clean(rawEntry && (rawEntry.label || rawEntry.name));
      const initiative = clean(rawEntry && rawEntry.value);
      if (!id || !name || seenIds.has(id)) return false;
      if (initiative && (!/^\d+$/.test(initiative) || toInt(initiative, 0) < 1 || toInt(initiative, 0) > 12)) return false;
      seenIds.add(id);
      const previous = previousById.get(id) || null;
      const kind = normalizeInitiativeKind(rawEntry && rawEntry.kind || previous && previous.kind || 'custom');
      nextEntries.push(normalizeInitiativeEntry(Object.assign({}, previous || {}, {
        id: previous && previous.id || id,
        sourceId: previous && previous.sourceId || id,
        name,
        kind,
        side: initiativeSideForKind(kind, previous && previous.side),
        initiative,
        updatedAt: sharedClockNow()
      })));
    }

    const pc = currentPc();
    const conflict = normalizeConflict(pc);
    const previousConflictIds = new Set();
    tracker.entries.forEach((entry) => {
      const linked = conflict.participants.find((participant) => participant.id === entry.sourceId || participant.id === entry.id);
      if (linked) previousConflictIds.add(linked.id);
    });
    const retainedConflictIds = new Set();
    nextEntries.forEach((entry) => {
      retainedConflictIds.add(clean(entry.sourceId));
      retainedConflictIds.add(clean(entry.id));
    });
    conflict.participants = conflict.participants.filter((participant) => (
      !previousConflictIds.has(participant.id) || retainedConflictIds.has(participant.id)
    ));
    nextEntries.forEach((entry) => {
      let participant = conflict.participants.find((candidate) => candidate.id === entry.sourceId || candidate.id === entry.id);
      if (!participant) {
        participant = normalizeConflictParticipant({
          id: entry.sourceId || entry.id,
          name: entry.name,
          kind: entry.kind,
          ownerLogin: entry.ownerLogin,
          side: initiativeSideForKind(entry.kind, entry.side),
          initiative: entry.initiative,
          modifier: entry.modifier,
          zone: 'N\u00e6r'
        });
        conflict.participants.push(participant);
      } else {
        participant.name = entry.name;
        participant.kind = entry.kind;
        participant.side = initiativeSideForKind(entry.kind, participant.side);
        participant.initiative = entry.initiative;
      }
    });
    if (conflict.selectedId && !conflict.participants.some((entry) => entry.id === conflict.selectedId)) {
      conflict.selectedId = conflict.participants[0] && conflict.participants[0].id || '';
    }
    if (conflict.assistant.actorId && !conflict.participants.some((entry) => entry.id === conflict.assistant.actorId)) conflict.assistant.actorId = '';
    if (conflict.assistant.targetId && !conflict.participants.some((entry) => entry.id === conflict.assistant.targetId)) conflict.assistant.targetId = '';

    const previousCurrent = initiativeEntryById(nextEntries, tracker.currentEntryId);
    tracker.entries = sortInitiativeEntries(nextEntries);
    tracker.currentEntryId = previousCurrent ? previousCurrent.id : (tracker.entries[0] && tracker.entries[0].id || '');
    const active = initiativeEntryById(tracker.entries, tracker.currentEntryId);
    tracker.currentTick = active && clean(active.initiative) ? Math.max(1, Math.min(12, toInt(active.initiative, 1))) : 0;
    state.initiativeTracker = normalizeInitiativeTracker(tracker);
    markProfileDirty('Initiativlisten ble redigert fra Maps.');
    persistSoon();
    publishInitiativeTracker('listen redigert fra Maps');
    return true;
  }

  function handleSkokkMapOverlayAction(message, relayEnvelope) {
    if (!message || message.type !== SKOKK_MAP_OVERLAY_ACTION_TYPE) return false;
    if (clean(message.collectionId) === ADVENTURE_CLOCK_COLLECTION_ID) {
      return handleAdventureClockMapAction(message, relayEnvelope);
    }
    if (clean(message.overlayId) !== SKOKK_MAP_INITIATIVE_LIST_OVERLAY_ID) return false;
    if (clean(message.sourceApp).toLowerCase() !== 'skokk') return false;
    const collectionId = clean(message.collectionId);
    if (collectionId && collectionId !== SKOKK_MAP_INITIATIVE_COLLECTION_ID) return false;
    const action = clean(message.actionId || message.action);
    if (!skokkMapOverlayActionAllowed(action)) return false;
    if (skokkMapOverlayGmAction(action)) {
      const actorLogin = clean(message.actorLogin).toLowerCase();
      const controllerLogin = clean(initiativeControllerLogin()).toLowerCase();
      if (!actorLogin || !controllerLogin || actorLogin !== controllerLogin) return false;
      if (relayEnvelope && !relaySenderMatchesClaimedLogin(relayEnvelope, actorLogin)) return false;
      if (!skokkMapOverlayCoordinatorOwnsLease()) return false;
    } else {
      const actorLogin = clean(message.actorLogin).toLowerCase();
      if (actorLogin && actorLogin !== clean(currentUserLogin()).toLowerCase()) return false;
    }
    if (!claimSkokkMapOverlayAction(message)) return false;
    if (action === 'initiative-list-replace') return replaceInitiativeEntriesFromMap(message.context);
    handleContextActionV2(action, '');
    return true;
  }

  function skokkMapOverlayBroadcastChannel() {
    if (skokkMapOverlayChannel) return skokkMapOverlayChannel;
    if (!window.BroadcastChannel) return null;
    try {
      skokkMapOverlayChannel = new window.BroadcastChannel(SKOKK_MAP_OVERLAY_CHANNEL);
      skokkMapOverlayChannel.onmessage = (event) => {
        const message = event && event.data;
        if (message && message.type === SKOKK_MAP_OVERLAY_ACTION_TYPE) {
          handleSkokkMapOverlayAction(message);
          return;
        }
        if (!message || message.type !== SKOKK_MAP_OVERLAY_LOCAL_STATE_REQUEST_TYPE) return;
        if (canControlInitiative() && skokkMapOverlayCoordinatorOwnsLease()) {
          const payload = isSkokkMapInitiativeClockEnabled()
            ? buildSkokkInitiativeMapOverlayPayload(state.initiativeTracker || {}, { reason: 'map state request' })
            : buildSkokkInitiativeMapOverlayRemovePayload();
          if (payload.type !== 'map-overlay-remove' || !isSkokkMapInitiativeClockEnabled()) {
            if (postSkokkMapOverlayPayload(payload)) markSkokkMapInitiativeClockIntent(payload);
          }
        }
        if (canManageAdventureClocks()) postSkokkMapOverlayPayload(buildAdventureClockMapOverlayPayload('map state request'));
      };
      return skokkMapOverlayChannel;
    } catch (_error) {
      skokkMapOverlayChannel = null;
      return null;
    }
  }

  function canPublishSkokkMapOverlays() {
    return canControlInitiative() || canManageAdventureClocks();
  }

  function postSkokkMapOverlayPayload(payload) {
    if (!canPublishSkokkMapOverlays() || !payload) return false;
    const channel = skokkMapOverlayBroadcastChannel();
    let posted = false;
    try {
      if (channel && channel.postMessage) {
        channel.postMessage(payload);
        posted = true;
      }
    } catch (_error) {
      posted = false;
    }
    if (Bridge && Bridge.publish) {
      posted = true;
      Promise.resolve(Bridge.publish(SKOKK_MAP_OVERLAY_CHANNEL, payload)).catch((error) => {
        console.warn('[t12] Map overlay IPC publish failed', error);
      });
    }
    return posted;
  }

  function flushSkokkMapOverlayPayload() {
    if (skokkMapOverlayTimer) {
      window.clearTimeout(skokkMapOverlayTimer);
      skokkMapOverlayTimer = null;
    }
    const payload = skokkMapOverlayQueuedPayload;
    skokkMapOverlayQueuedPayload = null;
    if (!payload || !canControlInitiative() || !skokkMapOverlayCoordinatorOwnsLease()) return false;
    const signature = skokkMapOverlayPayloadSignature(payload);
    if (signature && signature === skokkMapOverlayLastSignature) return false;
    const posted = postSkokkMapOverlayPayload(payload);
    if (posted && signature) skokkMapOverlayLastSignature = signature;
    return posted;
  }

  function queueSkokkMapOverlayPayload(payload) {
    if (!canControlInitiative() || !payload || !skokkMapOverlayCoordinatorOwnsLease()) return false;
    skokkMapOverlayQueuedPayload = payload;
    if (skokkMapOverlayTimer) return true;
    skokkMapOverlayTimer = window.setTimeout(flushSkokkMapOverlayPayload, SKOKK_MAP_OVERLAY_THROTTLE_MS);
    return true;
  }

  function isSkokkMapInitiativeClockEnabled() {
    return state.mapInitiativeClockEnabled !== false;
  }

  function isSkokkMapInitiativeClockLive() {
    return !!skokkMapInitiativeClockLive;
  }

  function scheduleSkokkInitiativeMapOverlay(reason) {
    if (!canControlInitiative() || !skokkMapOverlayCoordinatorOwnsLease()) return false;
    const tracker = normalizeInitiativeTracker(state.initiativeTracker || {});
    if (isSkokkMapInitiativeClockEnabled() && !tracker.entries.length && reason === 'startup') return false;
    const payload = isSkokkMapInitiativeClockEnabled()
      ? buildSkokkInitiativeMapOverlayPayload(tracker, { reason })
      : buildSkokkInitiativeMapOverlayRemovePayload();
    const queued = queueSkokkMapOverlayPayload(payload);
    if (queued) markSkokkMapInitiativeClockIntent(payload);
    return queued;
  }

  function setSkokkMapInitiativeClockEnabled(enabled) {
    if (!canControlInitiative()) {
      setStatus('Bare GM/SL kan styre Map-klokken.');
      return false;
    }
    const next = enabled !== false;
    state.mapInitiativeClockEnabled = next;
    persistSoon();
    if (next) {
      scheduleSkokkInitiativeMapOverlay('map clock enabled');
      setStatus('Map-klokke for initiativ er på.');
    } else {
      const payload = buildSkokkInitiativeMapOverlayRemovePayload();
      if (queueSkokkMapOverlayPayload(payload)) markSkokkMapInitiativeClockIntent(payload);
      setStatus('Map-klokke for initiativ er av.');
    }
    if (!window.__SKOKK_T12_TEST_HOOKS_NO_RENDER__) render();
    return true;
  }

  function adventureClockGameId() {
    const raw = clean(state.user && state.user.activeGameName || 'no-game').toLowerCase();
    return raw.replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'no-game';
  }

  function adventureClockStateDirectory() {
    return `server:/apps/${APP_ID}`;
  }

  function adventureClockStatePath() {
    return `${adventureClockStateDirectory()}/appstate__game_${adventureClockGameId()}.json`;
  }

  function adventureClockAssetDirectory() {
    return `server:/public_html/apps/${APP_ID}/game-assets__game_${adventureClockGameId()}`;
  }

  function adventureClockAssetDownloadUrl(assetPath, ownerLogin) {
    const owner = clean(ownerLogin);
    let backendPath = clean(assetPath).replace(/\\/g, '/');
    if (backendPath.startsWith('server:/')) backendPath = backendPath.slice('server:/'.length);
    else if (backendPath.startsWith('home:/')) backendPath = backendPath.slice('home:/'.length);
    backendPath = backendPath.replace(/^\/+/, '');
    if (!owner || !backendPath) return '';
    if (backendPath.startsWith('public_html/')) {
      const publicPath = backendPath.slice('public_html/'.length).split('/').filter(Boolean).map(encodeURIComponent).join('/');
      return publicPath ? `/~${encodeURIComponent(owner)}/${publicPath}` : '';
    }
    return `/terning.html?kom=FDOWNLOAD&raw=1&view=1&path=${encodeURIComponent(backendPath)}&navn=${encodeURIComponent(owner)}`;
  }

  async function migrateAdventureClockGraphicsToPublicStorage() {
    if (!canManageAdventureClocks() || !Bridge || !Bridge.vfs || !Bridge.vfs.readBase64 || !Bridge.vfs.writeBase64) return false;
    const store = adventureClockStore();
    const pending = [];
    store.clocks.forEach((clock) => {
      ['background', 'pointer'].forEach((kind) => {
        const asset = clock.graphic && clock.graphic[kind];
        const path = clean(asset && asset.assetPath).replace(/\\/g, '/');
        if (path && !/(?:^|\/)public_html\//i.test(path)) pending.push({ clock, kind, asset });
      });
    });
    if (!pending.length) return false;
    await ensureVfsDirectory(adventureClockAssetDirectory());
    let changed = false;
    for (const item of pending) {
      const { clock, kind, asset } = item;
      const previousPath = clean(asset.assetPath);
      const filename = clean(previousPath.replace(/\\/g, '/').split('/').pop()).replace(/[^a-zA-Z0-9_.-]+/g, '-') || `clock-${clock.id}-${kind}.webp`;
      const targetPath = `${adventureClockAssetDirectory()}/${filename}`;
      try {
        const source = await Bridge.vfs.readBase64(previousPath, NON_INTERACTIVE_VFS);
        const base64 = clean(source && (source.base64 || source.content));
        if (!base64) continue;
        const mimeType = clean(source && source.metadata && source.metadata.mimeType) || 'image/webp';
        await Bridge.vfs.writeBase64(targetPath, base64, mimeType, NON_INTERACTIVE_VFS);
        asset.assetPath = targetPath;
        asset.ownerLogin = clean(asset.ownerLogin || store.controllerLogin || state.user.username);
        asset.url = adventureClockAssetDownloadUrl(targetPath, asset.ownerLogin);
        clock.revision = Math.max(1, toInt(clock.revision, 1)) + 1;
        clock.updatedAt = sharedClockNow();
        changed = true;
        if (Bridge.vfs.del) await Bridge.vfs.del(previousPath, NON_INTERACTIVE_VFS).catch(() => false);
      } catch (_error) {}
    }
    if (!changed) return false;
    store.revision = Math.max(0, toInt(store.revision, 0)) + 1;
    store.updatedAt = sharedClockNow();
    state.adventureClockDirty = true;
    state.adventureClockSaveStatus = 'Flytter klokketøyets grafikk til delte spillressurser...';
    await flushAdventureClockSave();
    scheduleAdventureClockMapOverlays('clock graphic migrated');
    return true;
  }

  function emptyAdventureClockStore() {
    if (!AdventureClocks) return { schema: 1, gameId: adventureClockGameId(), controllerLogin: clean(state.user.username), revision: 0, updatedAt: 0, clocks: [] };
    return AdventureClocks.normalizeStore({}, adventureClockGameId(), state.user.username);
  }

  function normalizeAdventureClockStore(raw) {
    if (!AdventureClocks) return emptyAdventureClockStore();
    const store = AdventureClocks.normalizeStore(raw, adventureClockGameId(), state.user.username);
    store.clocks.forEach((clock) => {
      ['background', 'pointer'].forEach((kind) => {
        const asset = clock.graphic && clock.graphic[kind];
        if (!asset) return;
        const repairedUrl = adventureClockAssetDownloadUrl(asset.assetPath, asset.ownerLogin || store.controllerLogin || state.user.username);
        if (repairedUrl) asset.url = repairedUrl;
      });
    });
    return store;
  }

  function adventureClockStore() {
    if (!state.adventureClockStore) state.adventureClockStore = emptyAdventureClockStore();
    return state.adventureClockStore;
  }

  function selectedAdventureClock() {
    const store = adventureClockStore();
    let clock = store.clocks.find((item) => item.id === state.selectedAdventureClockId) || null;
    if (!clock && store.clocks.length) {
      clock = store.clocks.find((item) => !item.archived) || store.clocks[0];
      state.selectedAdventureClockId = clock.id;
    }
    return clock;
  }

  async function loadAdventureClockState() {
    const gameId = adventureClockGameId();
    if (adventureClockLoadedGameId === gameId && state.adventureClockStore) return state.adventureClockStore;
    adventureClockLoadedGameId = gameId;
    state.adventureClockDirty = false;
    state.adventureClockSaveStatus = '';
    if (!canManageAdventureClocks()) {
      state.adventureClockStore = emptyAdventureClockStore();
      state.selectedAdventureClockId = '';
      return state.adventureClockStore;
    }
    if (!AdventureClocks || !Bridge || !Bridge.vfs || !Bridge.vfs.read) {
      state.adventureClockStore = emptyAdventureClockStore();
      state.adventureClockSaveStatus = 'Serverlagring er ikke tilgjengelig.';
      return state.adventureClockStore;
    }
    try {
      const result = await Bridge.vfs.read(adventureClockStatePath(), STARTUP_VFS);
      const parsed = JSON.parse(result && result.content || '{}');
      state.adventureClockStore = normalizeAdventureClockStore(parsed);
      state.adventureClockSaveStatus = 'Lagret p\u00e5 server.';
      await migrateAdventureClockGraphicsToPublicStorage();
    } catch (_error) {
      state.adventureClockStore = emptyAdventureClockStore();
      state.adventureClockSaveStatus = 'Ingen lagrede klokker for dette spillet.';
    }
    selectedAdventureClock();
    return state.adventureClockStore;
  }

  function serializeAdventureClockStore() {
    const store = normalizeAdventureClockStore(adventureClockStore());
    return JSON.stringify(store, null, 2);
  }

  function flushAdventureClockSave() {
    if (adventureClockSaveTimer) {
      window.clearTimeout(adventureClockSaveTimer);
      adventureClockSaveTimer = null;
    }
    if (!state.adventureClockDirty || !canManageAdventureClocks()) return adventureClockSaveQueue;
    const revision = adventureClockStore().revision;
    const body = serializeAdventureClockStore();
    state.adventureClockSaveStatus = 'Lagrer...';
    adventureClockSaveQueue = adventureClockSaveQueue.catch(() => false).then(async () => {
      if (!Bridge || !Bridge.vfs || !Bridge.vfs.write) throw new Error('Serverlagring er ikke tilgjengelig.');
      await ensureVfsDirectory(adventureClockStateDirectory());
      await Bridge.vfs.write(adventureClockStatePath(), body, 'application/json', NON_INTERACTIVE_VFS);
      if (adventureClockStore().revision === revision) state.adventureClockDirty = false;
      state.adventureClockSaveStatus = state.adventureClockDirty ? 'Nye endringer venter p\u00e5 lagring.' : 'Lagret p\u00e5 server.';
      if (state.activePane === 'klokker' && !window.__SKOKK_T12_TEST_HOOKS_NO_RENDER__) render();
      return true;
    }).catch((error) => {
      state.adventureClockDirty = true;
      state.adventureClockSaveStatus = `Ikke lagret: ${error && error.message || error}`;
      if (state.activePane === 'klokker' && !window.__SKOKK_T12_TEST_HOOKS_NO_RENDER__) render();
      return false;
    });
    return adventureClockSaveQueue;
  }

  function scheduleAdventureClockSave() {
    state.adventureClockDirty = true;
    state.adventureClockSaveStatus = 'Ikke lagret enn\u00e5.';
    if (adventureClockSaveTimer) window.clearTimeout(adventureClockSaveTimer);
    adventureClockSaveTimer = window.setTimeout(flushAdventureClockSave, ADVENTURE_CLOCK_SAVE_DELAY_MS);
  }

  function touchAdventureClockStore(reason) {
    const store = adventureClockStore();
    store.controllerLogin = clean(state.user.username);
    store.revision = Math.max(0, toInt(store.revision, 0)) + 1;
    store.updatedAt = sharedClockNow();
    scheduleAdventureClockSave();
    scheduleAdventureClockMapOverlays(reason || 'clock changed');
    persistSoon();
    return store;
  }

  function mutateAdventureClock(clockId, mutator, reason) {
    if (!canManageAdventureClocks() || !AdventureClocks) return false;
    const store = adventureClockStore();
    const index = store.clocks.findIndex((clock) => clock.id === clean(clockId));
    if (index < 0) return false;
    const previous = store.clocks[index];
    let next = AdventureClocks.normalizeClock(mutator(AdventureClocks.normalizeClock(previous, index)) || previous, index);
    next.id = previous.id;
    next.order = previous.order;
    next.revision = Math.max(1, toInt(previous.revision, 1)) + 1;
    next.updatedAt = sharedClockNow();
    store.clocks[index] = next;
    touchAdventureClockStore(reason);
    if (!window.__SKOKK_T12_TEST_HOOKS_NO_RENDER__) render();
    return next;
  }

  function createAdventureClock() {
    if (!canManageAdventureClocks() || !AdventureClocks) return false;
    const store = adventureClockStore();
    if (store.clocks.length >= 12) return setStatus('Maksimalt 12 hendelsesklokker per spill.');
    const clock = AdventureClocks.createClock({ now: sharedClockNow(), preset: '12', adventureLabel: state.user.activeGameName });
    clock.order = store.clocks.length;
    store.clocks.push(clock);
    state.selectedAdventureClockId = clock.id;
    touchAdventureClockStore('clock created');
    if (!window.__SKOKK_T12_TEST_HOOKS_NO_RENDER__) render();
    return clock;
  }

  function duplicateAdventureClock() {
    const current = selectedAdventureClock();
    if (!current || !canManageAdventureClocks() || !AdventureClocks) return false;
    const store = adventureClockStore();
    if (store.clocks.length >= 12) return setStatus('Maksimalt 12 hendelsesklokker per spill.');
    const copy = AdventureClocks.duplicateClock(current, { now: sharedClockNow() });
    copy.order = store.clocks.length;
    store.clocks.push(copy);
    state.selectedAdventureClockId = copy.id;
    touchAdventureClockStore('clock duplicated');
    if (!window.__SKOKK_T12_TEST_HOOKS_NO_RENDER__) render();
    return copy;
  }

  function deleteAdventureClock() {
    const current = selectedAdventureClock();
    if (!current || !canManageAdventureClocks()) return false;
    if (!window.confirm(`Slett klokken "${current.name}"?`)) return false;
    const store = adventureClockStore();
    store.clocks = store.clocks.filter((clock) => clock.id !== current.id);
    store.clocks.forEach((clock, index) => { clock.order = index; });
    state.selectedAdventureClockId = store.clocks[0] ? store.clocks[0].id : '';
    touchAdventureClockStore('clock deleted');
    if (!window.__SKOKK_T12_TEST_HOOKS_NO_RENDER__) render();
    return true;
  }

  function adjustAdventureClock(clockId, delta) {
    return mutateAdventureClock(clockId, (clock) => AdventureClocks.adjust(clock, delta), 'clock progress');
  }

  function resetAdventureClock(clockId) {
    return mutateAdventureClock(clockId, (clock) => Object.assign(clock, { progress: 0 }), 'clock reset');
  }

  function updateAdventureClockField(target) {
    const current = selectedAdventureClock();
    if (!current || !target || !canManageAdventureClocks()) return false;
    const field = clean(target.dataset.clockField);
    return mutateAdventureClock(current.id, (clock) => {
      if (field === 'preset') {
        return target.value === 'custom'
          ? Object.assign(clock, { preset: 'custom' })
          : AdventureClocks.setPreset(clock, target.value);
      }
      if (field === 'progress') clock.progress = Math.max(0, Math.min(AdventureClocks.total(clock), toInt(target.value, 0)));
      else if (field === 'mapVisible' || field === 'archived') clock[field] = !!target.checked;
      else if (field === 'direction') clock.direction = target.value === 'drain' ? 'drain' : 'fill';
      else if (field === 'graphic.pointer.rotationOffset') {
        clock.graphic.pointer.rotationOffset = Math.max(-360, Math.min(360, Number(target.value) || 0));
      }
      else if (['name', 'adventureLabel', 'completionText', 'gmNote', 'filledColor', 'emptyColor', 'panelColor'].includes(field)) clock[field] = target.value;
      if (clock.archived) clock.mapVisible = false;
      return clock;
    }, `clock field ${field}`);
  }

  function updateAdventureClockDialField(target) {
    const current = selectedAdventureClock();
    const index = Math.max(0, toInt(target && target.dataset.clockDialIndex, -1));
    const field = clean(target && target.dataset.clockDialField);
    if (!current || index >= current.dials.length || !['label', 'max'].includes(field)) return false;
    return mutateAdventureClock(current.id, (clock) => {
      const dials = clock.dials.map((dial) => Object.assign({}, dial));
      dials[index][field] = field === 'max' ? Math.max(1, Math.min(12, toInt(target.value, 12))) : clean(target.value).slice(0, 80);
      return AdventureClocks.setDials(clock, dials);
    }, 'clock dial changed');
  }

  function addAdventureClockDial() {
    const current = selectedAdventureClock();
    if (!current || current.dials.length >= 12) return false;
    return mutateAdventureClock(current.id, (clock) => AdventureClocks.setDials(clock, clock.dials.concat([{
      id: `dial-${clock.dials.length + 1}`,
      label: `Skive ${clock.dials.length + 1}`,
      max: 12
    }])), 'clock dial added');
  }

  function removeAdventureClockDial(index) {
    const current = selectedAdventureClock();
    const dialIndex = toInt(index, -1);
    if (!current || current.dials.length <= 1 || dialIndex < 0 || dialIndex >= current.dials.length) return false;
    return mutateAdventureClock(current.id, (clock) => AdventureClocks.setDials(clock, clock.dials.filter((_dial, itemIndex) => itemIndex !== dialIndex)), 'clock dial removed');
  }

  function adventureClockBlobBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || '').replace(/^data:[^,]*,/, ''));
      reader.onerror = () => reject(reader.error || new Error('Kunne ikke lese klokkeillustrasjonen.'));
      reader.readAsDataURL(blob);
    });
  }

  function adventureClockCanvasBlob(canvas, quality) {
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Nettleseren kunne ikke lage WebP-bildet.')), 'image/webp', quality);
    });
  }

  async function normalizeAdventureClockImage(file) {
    if (!file || !/^image\/(png|jpeg|webp|avif)$/i.test(clean(file.type))) throw new Error('Velg PNG, JPEG, WebP eller AVIF.');
    if (file.size > 12 * 1024 * 1024) throw new Error('Bildet er st\u00f8rre enn 12 MB.');
    const bitmap = await createImageBitmap(file);
    let scale = Math.min(1, ADVENTURE_CLOCK_MAX_IMAGE_DIMENSION / Math.max(bitmap.width, bitmap.height));
    let width = Math.max(1, Math.round(bitmap.width * scale));
    let height = Math.max(1, Math.round(bitmap.height * scale));
    let quality = 0.84;
    let blob = null;
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d', { alpha: true });
      context.drawImage(bitmap, 0, 0, width, height);
      blob = await adventureClockCanvasBlob(canvas, quality);
      if (blob.size <= ADVENTURE_CLOCK_MAX_IMAGE_BYTES) break;
      quality = Math.max(0.48, quality - 0.1);
      width = Math.max(64, Math.round(width * 0.86));
      height = Math.max(64, Math.round(height * 0.86));
    }
    if (bitmap.close) bitmap.close();
    if (!blob || blob.size > ADVENTURE_CLOCK_MAX_IMAGE_BYTES) throw new Error('Bildet kunne ikke komprimeres under 256 KiB.');
    return { blob, width, height };
  }

  async function uploadAdventureClockImage(file, requestedKind) {
    const current = selectedAdventureClock();
    const kind = requestedKind === 'pointer' ? 'pointer' : 'background';
    if (!current || !canManageAdventureClocks()) return false;
    if (!Bridge || !Bridge.vfs || !Bridge.vfs.writeBase64) throw new Error('Serverlagring er ikke tilgjengelig.');
    state.adventureClockSaveStatus = 'Behandler bilde...';
    render();
    const normalized = await normalizeAdventureClockImage(file);
    await ensureVfsDirectory(adventureClockAssetDirectory());
    const filename = `clock-${current.id}-${kind}-${Date.now().toString(36)}.webp`;
    const assetPath = `${adventureClockAssetDirectory()}/${filename}`;
    const base64 = await adventureClockBlobBase64(normalized.blob);
    await Bridge.vfs.writeBase64(assetPath, base64, 'image/webp', NON_INTERACTIVE_VFS);
    const owner = clean(state.user.username);
    if (!owner) throw new Error('Innlogget eier mangler.');
    const url = adventureClockAssetDownloadUrl(assetPath, owner);
    if (!url) throw new Error('Kunne ikke lage nedlastingsadresse for klokkeillustrasjonen.');
    const previousPath = clean(current.graphic && current.graphic[kind] && current.graphic[kind].assetPath);
    mutateAdventureClock(current.id, (clock) => {
      clock.graphic[kind] = Object.assign({}, clock.graphic[kind], { url, assetPath, ownerLogin: owner });
      return clock;
    }, `clock ${kind} image uploaded`);
    if (previousPath && previousPath !== assetPath && Bridge.vfs.del) Bridge.vfs.del(previousPath, NON_INTERACTIVE_VFS).catch(() => false);
    return true;
  }

  function removeAdventureClockImage(requestedKind) {
    const current = selectedAdventureClock();
    const kind = requestedKind === 'pointer' ? 'pointer' : 'background';
    if (!current || !canManageAdventureClocks()) return false;
    const previousPath = clean(current.graphic && current.graphic[kind] && current.graphic[kind].assetPath);
    const changed = mutateAdventureClock(current.id, (clock) => {
      clock.graphic[kind] = Object.assign({}, clock.graphic[kind], { url: '', assetPath: '', ownerLogin: '' });
      return clock;
    }, `clock ${kind} image removed`);
    if (previousPath && Bridge && Bridge.vfs && Bridge.vfs.del) Bridge.vfs.del(previousPath, NON_INTERACTIVE_VFS).catch(() => false);
    return changed;
  }

  function buildAdventureClockMapOverlayPayload(reason) {
    const store = normalizeAdventureClockStore(adventureClockStore());
    const visible = store.clocks.filter((clock) => clock.mapVisible && !clock.archived);
    return {
      type: 'map-overlay-set',
      apiVersion: 4,
      sourceApp: APP_ID,
      collectionId: ADVENTURE_CLOCK_COLLECTION_ID,
      replaceCollection: true,
      replace: false,
      broadcast: true,
      sentAt: Math.max(store.updatedAt, sharedClockNow()),
      reason: clean(reason),
      overlays: visible.map((clock, index) => AdventureClocks.buildOverlay(clock, {
        xPct: 62 + (index % 3) * 8,
        yPct: 12 + Math.floor(index / 3) * 8
      }))
    };
  }

  function flushAdventureClockMapOverlays() {
    if (adventureClockPublishTimer) {
      window.clearTimeout(adventureClockPublishTimer);
      adventureClockPublishTimer = null;
    }
    if (!canManageAdventureClocks() || !AdventureClocks) return false;
    const payload = buildAdventureClockMapOverlayPayload('scheduled publish');
    const signature = skokkMapOverlayPayloadSignature(payload);
    if (signature && signature === adventureClockLastSignature) return false;
    const posted = postSkokkMapOverlayPayload(payload);
    if (posted) adventureClockLastSignature = signature;
    return posted;
  }

  function scheduleAdventureClockMapOverlays(_reason) {
    if (!canManageAdventureClocks() || !AdventureClocks) return false;
    if (adventureClockPublishTimer) return true;
    adventureClockPublishTimer = window.setTimeout(flushAdventureClockMapOverlays, SKOKK_MAP_OVERLAY_THROTTLE_MS);
    return true;
  }

  function adventureClockActionIsFromGameGm(message, relayEnvelope) {
    if (!message || !canManageAdventureClocks()) return false;
    const expectedLogin = clean(state.user.gameGmLogin || state.user.username);
    const actorLogin = clean(message.actorLogin);
    if (!sameLoginIdentity(actorLogin, expectedLogin)) return false;
    const verifiedRelayLogin = clean(relayEnvelope && relayEnvelope.fromLogin);
    return !verifiedRelayLogin || sameLoginIdentity(verifiedRelayLogin, expectedLogin);
  }

  function adventureClockActionWasHandled(message) {
    const messageId = clean(message && message.originMessageId);
    if (!messageId) return false;
    const now = sharedClockNow();
    adventureClockHandledActionIds.forEach((handledAt, id) => {
      if (now - handledAt > ADVENTURE_CLOCK_ACTION_DEDUPE_MS) adventureClockHandledActionIds.delete(id);
    });
    if (adventureClockHandledActionIds.has(messageId)) return true;
    adventureClockHandledActionIds.set(messageId, now);
    while (adventureClockHandledActionIds.size > 256) {
      const oldest = adventureClockHandledActionIds.keys().next();
      if (oldest.done) break;
      adventureClockHandledActionIds.delete(oldest.value);
    }
    return false;
  }

  function handleAdventureClockMapAction(message, relayEnvelope) {
    if (!message || clean(message.sourceApp).toLowerCase() !== APP_ID || !adventureClockActionIsFromGameGm(message, relayEnvelope)) return false;
    const clockId = clean(message.context && message.context.clockId || clean(message.overlayId).replace(/^skokk-adventure-overlay-/, ''));
    if (!clockId || !adventureClockStore().clocks.some((clock) => clock.id === clockId)) return false;
    const action = clean(message.actionId || message.action);
    if (!['adventure-clock.advance', 'adventure-clock.undo', 'adventure-clock.reset'].includes(action)) return false;
    if (adventureClockActionWasHandled(message)) return false;
    if (action === 'adventure-clock.advance') return !!adjustAdventureClock(clockId, 1);
    if (action === 'adventure-clock.undo') return !!adjustAdventureClock(clockId, -1);
    if (action === 'adventure-clock.reset') return !!resetAdventureClock(clockId);
    return false;
  }

  function closeSkokkMapOverlayChannel() {
    flushSkokkMapOverlayPayload();
    flushAdventureClockMapOverlays();
    flushAdventureClockSave();
    flushSkokkMapTokenStatusPayload();
    if (skokkMapOverlayChannel && skokkMapOverlayChannel.close) {
      try { skokkMapOverlayChannel.close(); } catch (_error) {}
    }
    skokkMapOverlayChannel = null;
    if (skokkMapTokenStatusChannel && skokkMapTokenStatusChannel.close) {
      try { skokkMapTokenStatusChannel.close(); } catch (_error) {}
    }
    skokkMapTokenStatusChannel = null;
    if (skokkMapTokenStatusPendingTimer) {
      window.clearTimeout(skokkMapTokenStatusPendingTimer);
      skokkMapTokenStatusPendingTimer = null;
    }
    skokkMapTokenStatusPendingRequestId = '';
    skokkMapTokenStatusPendingSignature = '';
  }

  function skokkMapTokenVitalConditionKey(blodTier, pustTier) {
    return `skokk-vital-b${Math.max(0, Math.min(3, toInt(blodTier, 0)))}-p${Math.max(0, Math.min(3, toInt(pustTier, 0)))}`;
  }

  function skokkMapTokenDeathConditionKey(deathTier) {
    return `skokk-death-${Math.max(1, Math.min(4, toInt(deathTier, 1)))}`;
  }

  function skokkMapResourceTier(value, max) {
    const safeMax = Math.max(1, toInt(max, 1));
    const current = Math.max(0, Math.min(safeMax, toInt(value, safeMax)));
    const used = safeMax - current;
    if (used <= 0) return 0;
    if (current <= 1) return 3;
    if (used >= Math.ceil(safeMax / 2)) return 2;
    return 1;
  }

  function skokkMapDeathClockTier(deathMarks, max) {
    const safeMax = Math.max(1, toInt(max, 1));
    const marks = Math.max(0, Math.min(safeMax, toInt(deathMarks, 0)));
    if (!marks) return 0;
    return Math.max(1, Math.min(4, Math.ceil((marks / safeMax) * 4)));
  }

  function skokkMapTokenStatusActiveConditionKey(pc) {
    const profile = pc || currentPc();
    if (!profile || !profile.resources) return '';
    const d = Engine.derived(profile);
    const bloodSummary = bloodClockSummary(profile);
    const deathTier = skokkMapDeathClockTier(bloodDeathMarks(profile), bloodSummary.deathMax || d.blodMax);
    if (deathTier) return skokkMapTokenDeathConditionKey(deathTier);
    return skokkMapTokenVitalConditionKey(
      skokkMapResourceTier(bloodSummary.value, bloodSummary.max || d.blodMax),
      skokkMapResourceTier(profile.resources.pust, d.pustMax)
    );
  }

  function skokkMapTokenStatusCanvasBase64(draw) {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext && canvas.getContext('2d');
      if (!ctx || !canvas.toDataURL) return SKOKK_MAP_TOKEN_STATUS_FALLBACK_PNG_BASE64;
      draw(ctx, 256);
      return String(canvas.toDataURL('image/png') || '').replace(/^data:image\/png;base64,/, '') || SKOKK_MAP_TOKEN_STATUS_FALLBACK_PNG_BASE64;
    } catch (_error) {
      return SKOKK_MAP_TOKEN_STATUS_FALLBACK_PNG_BASE64;
    }
  }

  function drawSkokkMapTokenRing(ctx, size) {
    const center = size / 2;
    ctx.save();
    ctx.translate(center, center);
    ctx.clearRect(-center, -center, size, size);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = 'rgba(8, 7, 6, 0.78)';
    ctx.strokeStyle = 'rgba(245, 232, 204, 0.92)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-98, -40);
    ctx.lineTo(-74, -82);
    ctx.lineTo(-25, -72);
    ctx.lineTo(4, -101);
    ctx.lineTo(35, -70);
    ctx.lineTo(82, -82);
    ctx.lineTo(100, -36);
    ctx.lineTo(86, 6);
    ctx.lineTo(106, 48);
    ctx.lineTo(54, 58);
    ctx.lineTo(30, 97);
    ctx.lineTo(-8, 68);
    ctx.lineTo(-56, 88);
    ctx.lineTo(-70, 39);
    ctx.lineTo(-110, 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawSkokkMapTokenScratchTexture(ctx, size, seed) {
    const center = size / 2;
    ctx.save();
    ctx.translate(center, center);
    ctx.lineCap = 'round';
    for (let i = 0; i < 28; i += 1) {
      const angle = (((i * 47) + (seed * 17)) % 360) * Math.PI / 180;
      const radius = 18 + ((i * 19 + seed * 11) % 82);
      const length = 7 + ((i + seed) % 14);
      ctx.globalAlpha = 0.14 + ((i + seed) % 4) * 0.035;
      ctx.strokeStyle = i % 3 === 0 ? '#ebdec4' : '#050505';
      ctx.lineWidth = i % 3 === 0 ? 1.4 : 2.2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
      ctx.lineTo(Math.cos(angle + 0.18) * (radius + length), Math.sin(angle + 0.18) * (radius + length));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function drawSkokkMapTokenWedge(ctx, innerRadius, outerRadius, startAngle, endAngle, fillStyle) {
    ctx.save();
    ctx.fillStyle = fillStyle;
    ctx.beginPath();
    ctx.arc(0, 0, outerRadius, startAngle, endAngle);
    ctx.arc(0, 0, innerRadius, endAngle, startAngle, true);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawSkokkMapTokenStatusFill(ctx, size, tier, fillStyle, edgeStyle, phaseOffset) {
    const severity = Math.max(0, Math.min(3, toInt(tier, 0)));
    if (!severity) return;
    const center = size / 2;
    const radius = size * 0.49;
    const ratio = [0, 0.16, 0.31, 0.48][severity];
    const fillTop = center + radius - radius * 2 * ratio;
    const left = center - radius;
    const right = center + radius;
    const wave = 3 + severity * 1.6;
    const phase = severity * 0.9 + toInt(phaseOffset, 0);
    ctx.save();
    ctx.beginPath();
    ctx.arc(center, center, radius, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = fillStyle;
    ctx.beginPath();
    ctx.moveTo(left, center + radius + 4);
    ctx.lineTo(left, fillTop);
    for (let i = 0; i <= 10; i += 1) {
      const x = left + (right - left) * i / 10;
      const y = fillTop + Math.sin(i * 0.9 + phase) * wave;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(right, center + radius + 4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = edgeStyle;
    ctx.lineWidth = 2.2 + severity * 0.4;
    ctx.beginPath();
    for (let i = 0; i <= 10; i += 1) {
      const x = left + (right - left) * i / 10;
      const y = fillTop + Math.sin(i * 0.9 + phase) * wave;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawSkokkMapTokenVitalVariant(ctx, size, blodTier, pustTier) {
    const center = size / 2;
    const blood = Math.max(0, Math.min(3, toInt(blodTier, 0)));
    const breath = Math.max(0, Math.min(3, toInt(pustTier, 0)));
    if (!blood && !breath) return;
    if (blood) {
      drawSkokkMapTokenStatusFill(ctx, size, blood, 'rgba(154, 9, 18, 0.54)', 'rgba(230, 28, 36, 0.82)', 0);
    }
    if (breath) {
      drawSkokkMapTokenStatusFill(ctx, size, breath, 'rgba(60, 178, 216, 0.42)', 'rgba(163, 244, 252, 0.86)', 2);
    }
    ctx.save();
    ctx.translate(center, center);
    ctx.strokeStyle = 'rgba(245, 232, 204, 0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.485, Math.PI * 0.1, Math.PI * 0.9);
    ctx.stroke();
    ctx.restore();
  }

  function drawSkokkMapTokenDeathVariant(ctx, size, deathTier) {
    const center = size / 2;
    const tier = Math.max(1, Math.min(4, toInt(deathTier, 1)));
    const radius = size * 0.49;
    const fade = [0, 0.2, 0.36, 0.54, 0.72][tier];
    ctx.save();
    ctx.beginPath();
    ctx.arc(center, center, radius, 0, Math.PI * 2);
    ctx.clip();
    const veil = ctx.createRadialGradient(center, center, radius * 0.12, center, center, radius);
    veil.addColorStop(0, `rgba(26, 25, 24, ${fade * 0.55})`);
    veil.addColorStop(1, `rgba(0, 0, 0, ${fade})`);
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, size, size);
    ctx.globalAlpha = 0.2 + tier * 0.08;
    ctx.fillStyle = 'rgba(221, 216, 202, 0.42)';
    for (let i = 0; i < tier + 1; i += 1) {
      const y = center - radius + (i + 1) * radius * 2 / (tier + 2);
      ctx.beginPath();
      ctx.moveTo(center - radius - 8, y);
      ctx.bezierCurveTo(center - radius * 0.35, y - 14, center + radius * 0.35, y + 14, center + radius + 8, y - 5);
      ctx.lineTo(center + radius + 8, y + 16);
      ctx.bezierCurveTo(center + radius * 0.2, y + 28, center - radius * 0.4, y + 3, center - radius - 8, y + 22);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(235, 222, 196, 0.24)';
    ctx.lineWidth = 2 + tier * 0.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(center - radius * 0.44, center - radius * 0.34);
    ctx.lineTo(center - radius * 0.22, center - radius * 0.08);
    ctx.lineTo(center - radius * 0.32, center + radius * 0.18);
    ctx.moveTo(center + radius * 0.38, center - radius * 0.28);
    ctx.lineTo(center + radius * 0.14, center + radius * 0.04);
    ctx.lineTo(center + radius * 0.34, center + radius * 0.3);
    ctx.stroke();
    ctx.restore();
  }

  function skokkMapTokenStatusVariantName(kind, blodTier, pustTier, deathTier) {
    if (kind === 'death') return `Skokk dodsklokke ${Math.max(1, Math.min(4, toInt(deathTier, 1)))}/4`;
    return `Skokk blod ${Math.max(0, Math.min(3, toInt(blodTier, 0)))} pust ${Math.max(0, Math.min(3, toInt(pustTier, 0)))}`;
  }

  function skokkMapTokenStatusVariantDefinition(conditionKey, name, draw) {
    return {
      conditionKey,
      id: `condition-${conditionKey}`,
      name,
      statusOverlay: true,
      statusOverlayPlacement: 'center',
      statusOverlayScale: 1,
      statusOverlayGraphicVersion: SKOKK_MAP_TOKEN_STATUS_GRAPHIC_VERSION,
      inlineContentBase64: skokkMapTokenStatusCanvasBase64(draw),
      inlineMimeType: 'image/png',
      inlineFilename: `${conditionKey}.png`
    };
  }

  function buildSkokkMapTokenStatusVariantDefinitions() {
    if (skokkMapTokenStatusVariantCache) {
      return skokkMapTokenStatusVariantCache.map((variant) => ({ ...variant }));
    }
    const variants = [];
    for (let blodTier = 0; blodTier <= 3; blodTier += 1) {
      for (let pustTier = 0; pustTier <= 3; pustTier += 1) {
        const conditionKey = skokkMapTokenVitalConditionKey(blodTier, pustTier);
        variants.push(skokkMapTokenStatusVariantDefinition(
          conditionKey,
          skokkMapTokenStatusVariantName('vital', blodTier, pustTier, 0),
          (ctx, size) => drawSkokkMapTokenVitalVariant(ctx, size, blodTier, pustTier)
        ));
      }
    }
    for (let deathTier = 1; deathTier <= 4; deathTier += 1) {
      const conditionKey = skokkMapTokenDeathConditionKey(deathTier);
      variants.push(skokkMapTokenStatusVariantDefinition(
        conditionKey,
        skokkMapTokenStatusVariantName('death', 0, 0, deathTier),
        (ctx, size) => drawSkokkMapTokenDeathVariant(ctx, size, deathTier)
      ));
    }
    // Graphics do not depend on the character or active condition. Keep private
    // copies so a caller cannot alter the graphics used by later sync requests.
    skokkMapTokenStatusVariantCache = variants.map((variant) => ({ ...variant }));
    return variants;
  }

  function skokkMapTokenStatusOwnerLogin() {
    if (state.user.isGM) return '';
    return clean(state.user.username || state.user.displayName || '');
  }

  function skokkMapTokenStatusNameCandidates(name) {
    const fullName = cleanText(name || '');
    if (!fullName) return [];
    const withoutParentheses = cleanText(fullName.replace(/\s*\([^)]*\)\s*/g, ' '));
    const firstName = cleanText((withoutParentheses || fullName).split(/\s+/)[0] || '');
    const commaName = cleanText(fullName.split(',')[0] || '');
    return uniqueStrings([fullName, withoutParentheses, commaName, firstName].filter(Boolean));
  }

  function buildSkokkMapTokenStatusPayload(pc, reason) {
    const profile = pc || currentPc();
    if (!profile || !clean(profile.name || '')) return null;
    const activeConditionKey = skokkMapTokenStatusActiveConditionKey(profile);
    if (!activeConditionKey) return null;
    const signature = skokkMapTokenStatusSignature(profile);
    const requestId = skokkMapTokenStatusRequestId(signature);
    const tokenNameCandidates = skokkMapTokenStatusNameCandidates(profile.name);
    const data = {
      tokenName: tokenNameCandidates[0] || clean(profile.name),
      tokenNameCandidates,
      variants: buildSkokkMapTokenStatusVariantDefinitions(profile),
      activeConditionKey,
      replaceGenerated: true,
      replaceExisting: false,
      fallbackToSelectedToken: true,
      fallbackToSingleToken: true,
      gameId: adventureClockGameId(),
      requestId,
      reason: clean(reason || '')
    };
    const ownerLogin = skokkMapTokenStatusOwnerLogin();
    if (ownerLogin) data.ownerLogin = ownerLogin;
    return {
      type: 'token-status-request',
      sourceApp: 'skokk',
      operation: 'ensure-variants',
      requestId,
      reply: true,
      data
    };
  }

  function skokkMapTokenStatusSignature(pc) {
    const profile = pc || currentPc();
    if (!profile || !clean(profile.name || '')) return '';
    const activeConditionKey = skokkMapTokenStatusActiveConditionKey(profile);
    if (!activeConditionKey) return '';
    return JSON.stringify({
      version: SKOKK_MAP_TOKEN_STATUS_GRAPHIC_VERSION,
      gameId: adventureClockGameId(),
      tokenName: clean(profile.name),
      ownerLogin: skokkMapTokenStatusOwnerLogin(),
      activeConditionKey
    });
  }

  function skokkMapTokenStatusRequestId(signature) {
    const text = clean(signature || '');
    if (!text) return uid('skokk-status');
    let hash = 2166136261;
    for (let index = 0; index < text.length; index += 1) {
      const code = text.charCodeAt(index);
      hash ^= code & 255;
      hash = Math.imul(hash, 16777619);
      hash ^= (code >>> 8) & 255;
      hash = Math.imul(hash, 16777619);
    }
    return `skokk-status-${(hash >>> 0).toString(16).padStart(8, '0')}`;
  }

  function skokkMapTokenStatusBroadcastChannel() {
    if (skokkMapTokenStatusChannel) return skokkMapTokenStatusChannel;
    if (!window.BroadcastChannel) return null;
    try {
      skokkMapTokenStatusChannel = new window.BroadcastChannel(SKOKK_MAP_TOKEN_STATUS_CHANNEL);
      skokkMapTokenStatusChannel.onmessage = handleSkokkMapTokenStatusMessage;
      return skokkMapTokenStatusChannel;
    } catch (_error) {
      skokkMapTokenStatusChannel = null;
      return null;
    }
  }

  function clearSkokkMapTokenStatusPendingRequest() {
    if (skokkMapTokenStatusPendingTimer) {
      window.clearTimeout(skokkMapTokenStatusPendingTimer);
      skokkMapTokenStatusPendingTimer = null;
    }
    skokkMapTokenStatusPendingRequestId = '';
    skokkMapTokenStatusPendingSignature = '';
  }

  function handleSkokkMapTokenStatusTimeout() {
    const signature = skokkMapTokenStatusPendingSignature;
    clearSkokkMapTokenStatusPendingRequest();
    if (!signature || signature === skokkMapTokenStatusLastSignature) return;
    if (signature !== skokkMapTokenStatusLastErrorSignature) {
      skokkMapTokenStatusLastErrorSignature = signature;
      setStatus('Map-tokenstatus venter pa Map-vinduet.');
    }
    if (!skokkMapTokenStatusTimer) {
      skokkMapTokenStatusTimer = window.setTimeout(flushSkokkMapTokenStatusPayload, SKOKK_MAP_TOKEN_STATUS_RETRY_MS);
    }
  }

  function handleSkokkMapTokenStatusMessage(event) {
    const message = event && event.data && typeof event.data === 'object' ? event.data : null;
    if (!message) return;
    const type = clean(message.type || '');
    if (type === 'token-status-ready') {
      skokkMapTokenStatusLastSignature = '';
      skokkMapTokenStatusLastErrorSignature = '';
      scheduleSkokkMapTokenStatusSync('map token status ready');
      return;
    }
    if (type !== 'token-status-response') return;
    const requestId = clean(message.requestId || '');
    if (!requestId || requestId !== skokkMapTokenStatusPendingRequestId) return;
    const signature = skokkMapTokenStatusPendingSignature;
    clearSkokkMapTokenStatusPendingRequest();
    if (message.ok === true) {
      if (signature) skokkMapTokenStatusLastSignature = signature;
      skokkMapTokenStatusLastErrorSignature = '';
      const result = message.result && typeof message.result === 'object' ? message.result : {};
      const tokens = Array.isArray(result.tokens) ? result.tokens : [];
      const tokenLabel = clean(tokens[0] && (tokens[0].tokenLabel || tokens[0].tokenId) || '');
      const count = Math.max(0, toInt(result.count, tokens.length));
      setStatus(tokenLabel
        ? `Map-tokenstatus synket til ${tokenLabel}.`
        : `Map-tokenstatus synket${count ? ` (${count})` : ''}.`);
      return;
    }
    skokkMapTokenStatusLastErrorSignature = signature;
    const text = clean(message.message || message.error || message.code || 'ukjent feil');
    setStatus(`Map-tokenstatus feilet: ${text}.`);
  }

  function postSkokkMapTokenStatusPayload(payload) {
    if (!payload) return false;
    const channel = skokkMapTokenStatusBroadcastChannel();
    if (!channel || !channel.postMessage) return false;
    try {
      channel.postMessage(payload);
      return true;
    } catch (_error) {
      return false;
    }
  }

  function flushSkokkMapTokenStatusPayload() {
    if (skokkMapTokenStatusTimer) {
      window.clearTimeout(skokkMapTokenStatusTimer);
      skokkMapTokenStatusTimer = null;
    }
    const pc = currentPc();
    const signature = skokkMapTokenStatusSignature(pc);
    if (!signature || signature === skokkMapTokenStatusLastSignature) return false;
    if (skokkMapTokenStatusPendingRequestId && signature === skokkMapTokenStatusPendingSignature) return false;
    const payload = buildSkokkMapTokenStatusPayload(pc, 'resource sync');
    const posted = postSkokkMapTokenStatusPayload(payload);
    if (posted) {
      clearSkokkMapTokenStatusPendingRequest();
      skokkMapTokenStatusPendingRequestId = clean(payload.requestId || '');
      skokkMapTokenStatusPendingSignature = signature;
      skokkMapTokenStatusPendingTimer = window.setTimeout(handleSkokkMapTokenStatusTimeout, SKOKK_MAP_TOKEN_STATUS_REPLY_TIMEOUT_MS);
    } else if (signature !== skokkMapTokenStatusLastErrorSignature) {
      skokkMapTokenStatusLastErrorSignature = signature;
      setStatus('Map-tokenstatus kunne ikke sendes. Map-kanalen er ikke tilgjengelig.');
    }
    return posted;
  }

  function scheduleSkokkMapTokenStatusSync(reason) {
    if (!currentPc()) return false;
    if (skokkMapTokenStatusTimer) return true;
    skokkMapTokenStatusTimer = window.setTimeout(flushSkokkMapTokenStatusPayload, SKOKK_MAP_TOKEN_STATUS_THROTTLE_MS);
    return true;
  }

  function resourceIconBox(name, value, max, path, kind, options) {
    const opts = options || {};
    const numericValue = Number(value) || 0;
    const numericMax = Math.max(1, Number(max) || 1);
    const resourceKey = resourceKeyFromName(name);
    const openMax = resourceKey === 'skygge'
      ? Math.max(0, Number(max) || 0)
      : numericMax;
    const totalMax = resourceKey === 'skygge'
      ? Math.max(openMax, Number(opts.totalMax) || openMax)
      : numericMax;
    const closed = resourceKey === 'skygge'
      ? Math.max(0, Math.min(totalMax, Number(opts.closed) || 0))
      : 0;
    const deathMarks = resourceKey === 'blod'
      ? Math.max(0, Math.min(numericMax, Number(opts.deathMarks) || 0))
      : 0;
    const deathMax = resourceKey === 'blod'
      ? Math.max(1, Number(opts.deathMax) || numericMax)
      : numericMax;
    const bloodClocks = resourceKey === 'blod' && Array.isArray(opts.bloodClocks)
      ? opts.bloodClocks
      : [];
    const titleMax = resourceKey === 'skygge'
      ? (closed ? `${openMax}/${totalMax}` : openMax)
      : numericMax;
    const deathTitle = deathMarks ? `, dødsmerker ${deathMarks}/${deathMax}` : '';
    const displayDeathTitle = deathMarks ? `, dødsmerker ${deathMarks}/${deathMax}` : '';
    const interactive = resourceKey === 'pust' || resourceKey === 'blod' || resourceKey === 'skygge';
    const resourceAction = interactive || resourceKey === 'last' ? ` data-resource-action="${resourceKey}" data-resource-key="${resourceKey}"` : '';
    const body = resourceKey === 'blod'
      ? 'Blod er fysisk tåleevne. Venstreklikk reduserer med 1; høyreklikk gir flere valg. Svarte felt viser dødsmerker når Blod er 0.'
      : resourceKey === 'pust'
        ? 'Pust er innsats og utholdenhet. Venstreklikk reduserer med 1; høyreklikk kan bruke Trekk pusten.'
        : resourceKey === 'skygge'
          ? 'Skygge markerer overnaturlig press. Høyreklikk for Skyggevalg.'
          : 'Last viser hvor mye rollpersonen bærer.';
    const resourceBody = resourceKey === 'skygge' && closed
      ? `${body} Skraverte felt viser ${closed} lukket skyggegrense.`
      : resourceKey === 'blod' && deathMarks
        ? `${body} Dødsmerker: ${deathMarks}/${deathMax}.`
        : body;
    const titleText = `${name}: ${numericValue}/${titleMax}${displayDeathTitle || deathTitle}`;
    const bloodClockText = bloodClocks.length > 1
      ? ` Klokker: ${bloodClocks.map((clock) => `${clean(clock.label)} ${toInt(clock.value, 0)}/${toInt(clock.max, 0)}`).join(', ')}.`
      : '';
    const tooltipBody = `${resourceBody}${bloodClockText}`;
    const fieldName = resourceKey === 'blod' && bloodClocks.length > 1 ? `${name} x${bloodClocks.length}` : name;
    const dialHtml = resourceKey === 'blod' && bloodClocks.length > 1
      ? renderBloodClockDial({ bloodClocks, deathMarks, deathMax, label: titleText })
      : renderT12Dial({ type: 'resource', value: numericValue, max: numericMax, openMax, totalMax, closed, deathMarks, resourceKey, kind: kind || 'resource', label: name, fieldKind: interactive ? 'attribute' : 'resource', fieldKey: resourceKey });
    return `<div class="t12-resource t12-icon-field t12-resource-icon ${kind || ''}"${resourceAction} data-field-kind="secondary" data-tooltip-title="${esc(titleText)}" data-tooltip-body="${esc(tooltipBody)}" data-tooltip-rule="${esc(resourceRuleId(resourceKey))}" aria-label="${esc(titleText)}">
      ${fieldIcon(name.toLowerCase())}
      <span class="t12-field-name">${esc(fieldName)}</span>
      ${dialHtml}
    </div>`;
  }

  function renderBloodClockDial(options) {
    const opts = options || {};
    const clocks = (Array.isArray(opts.bloodClocks) ? opts.bloodClocks : [])
      .filter((clock) => clock && toInt(clock.max, 0) > 0)
      .slice(0, 6);
    const deathMax = Math.max(1, toInt(opts.deathMax, 1));
    const deathMarks = Math.max(0, Math.min(deathMax, toInt(opts.deathMarks, 0)));
    if (!clocks.length) return renderT12Dial({ type: 'resource', value: 0, max: 12, resourceKey: 'blod', kind: 'down', label: opts.label || 'Blod' });
    const ringGap = 1.4;
    const ringWidth = Math.max(5.4, Math.min(12, 36 / clocks.length));
    const activeIndex = clocks.findIndex((clock) => toInt(clock.value, 0) > 0);
    const deathClockIndex = clocks.length - 1;
    let segments = '';
    clocks.forEach((clock, clockIndex) => {
      const max = Math.max(1, toInt(clock.max, 1));
      const value = Math.max(0, Math.min(max, toInt(clock.value, 0)));
      const sectorCount = Math.max(1, Math.min(24, max));
      const filled = Math.round(value / max * sectorCount);
      const filledDeath = deathMarks > 0 && clockIndex === deathClockIndex
        ? Math.round(deathMarks / deathMax * sectorCount)
        : 0;
      const outer = 46 - clockIndex * (ringWidth + ringGap);
      const inner = Math.max(6, outer - ringWidth);
      for (let index = 0; index < sectorCount; index += 1) {
        const sector = index + 1;
        let cls = filledDeath > 0 && index < filledDeath
          ? 'death-mark'
          : (sector <= filled ? 'down' : 'empty');
        if (clockIndex === activeIndex) cls += ' blood-ring-active';
        const note = filledDeath > 0 && index < filledDeath ? `, dødsklokke ${deathMarks}/${deathMax}` : '';
        segments += `<path class="t12-dial-segment ${cls}" d="${dialRingSegmentPath(index, sectorCount, outer, inner)}" aria-label="${esc(`${clock.label} ${sector}/${max}${note}`)}"></path>`;
      }
    });
    return `<svg class="t12-dial t12-dial-resource t12-blood-clock-dial" viewBox="0 0 100 100" aria-label="${esc(opts.label || 'Blodklokker')}">${segments}</svg>`;
  }

  function renderFieldSvgIcon(key) {
    const icons = {
      stal: '<path d="M23 10h28l8 4-8 4H23l4-4z"/><path d="M28 14h22M20 5v18M10 8h9v12h-9M5 11h5v6H5" fill="none"/><circle cx="5" cy="14" r="3"/>',
      list: '<path d="M6 14c8-7 19-10 31-6 7 2 12 7 21 7-8 4-17 5-27 2-9-2-17 0-25-3z" fill="none"/><path d="M8 10c12-8 27-9 40-2M35 9l9-6M21 19c-5 2-8 5-10 8M31 18c-2 4-1 7 4 9" fill="none"/><circle cx="26" cy="14" r="5"/><circle cx="26" cy="14" r="2"/>',
      vilje: '<path d="M32 14c0-3-2-5-5-5s-6 2-6 5 3 6 7 6c6 0 10-4 10-9 0-6-5-10-12-10-9 0-16 6-16 14 0 7 6 12 14 12 11 0 20-7 20-17" fill="none"/><path d="M44 10h10M10 15H4" fill="none"/>',
      rang: '<path d="M9 23h46v-6l-9-8-7 8-7-12-7 12-7-8-9 8z"/><path d="M12 19h40M14 24h36" fill="none"/><circle cx="25" cy="8" r="2"/><circle cx="32" cy="4" r="2"/><circle cx="39" cy="8" r="2"/>',
      strid: '<path fill-rule="evenodd" d="M2 14l15-3-8-6 17 4V0l11 8 12-7-3 9 16-2-8 7 8 4-16 2 7 7-18-4-5 4-5-5-17 5 9-7zM15 15l12 1 2 4 4-4 12 3-5-5 8-2-10 1 2-4-8 4-6-5v6z"/>',
      ferd: '<path d="M6 21l12-15 10 12 8-9 20 12z"/><path d="M14 21c8-7 20-5 28-1" fill="none"/>',
      jakt: '<path d="M7 8h13l7 5h25l-3-6 12 7-12 7 3-6H27l-7 5H7l8-6z"/>',
      tyveri: '<circle cx="16" cy="14" r="9" fill="none"/><circle cx="16" cy="14" r="3"/><path d="M25 14h34M42 14v7M50 14v5M55 14v8" fill="none"/>',
      handverk: '<path d="M8 10h37V7l5-4h9l4 4v14l-4 4h-9l-5-4v-3H8a4 4 0 0 1 0-8z"/>',
      mysterier: '<circle cx="19" cy="14" r="9" fill="none"/><path d="M19 5v18M10 14h18M36 21l9-14 9 14M42 16h6" fill="none"/>',
      skikk: '<path d="M6 6h31c6 0 10 2 14 6h7c1 0 1-1 2-1h1c2 0 3 2 3 4v2c0 2-1 4-3 4h-1c-1 0-1-1-2-1h-7c-4 4-8 6-14 6H6c-3 0-5-2-5-5V11c0-3 2-5 5-5z"/>',
      laere: '<path d="M10 8c9-4 17 0 22 5v15c-5-5-13-9-22-5zM32 13c5-5 13-9 22-5v15c-9-4-17 0-22 5z" fill="none"/><path d="M32 13v15" fill="none"/>',
      dice: '<path d="M14 7l18-5 18 5v14l-18 6-18-6zM14 7l18 6 18-6M32 13v14" fill="none"/><circle cx="23" cy="9" r="1.7"/><circle cx="21" cy="17" r="1.7"/><circle cx="27" cy="21" r="1.7"/><circle cx="41" cy="10" r="1.7"/><circle cx="38" cy="18" r="1.7"/><circle cx="45" cy="16" r="1.7"/>',
      initiative: '<path d="M8 18h26l8-10h18L45 25H28z"/><path d="M15 8h17M20 4h15" fill="none"/>',
      blod: '<path d="M15 5c8 8 10 13 10 17 0 5-4 9-10 9S5 27 5 22c0-4 2-9 10-17z"/><path d="M36 14h21M47 5l10 9-10 9" fill="none"/>',
      last: '<path d="M31 6h2v17h-2zM24 23h16l4 4H20zM10 9h44l-4 3H14z"/><path d="M12 12L4 23h17zM52 12l-8 11h17z" fill="none"/><path d="M5 22c3 4 12 4 15 0M45 22c3 4 12 4 15 0M32 2l4 5h-8z" fill="none"/><circle cx="32" cy="9" r="3"/>',
      pust: '<path d="M7 10h33c7 0 7-7 0-7M7 17h43c8 0 8-8 0-8M7 24h28c7 0 7 7 0 7" fill="none"/>',
      skygge: '<path d="M28 4c-8 3-13 10-13 18 0 8 5 15 13 18-13-1-23-9-23-18S15 5 28 4z"/><path d="M35 10h20M32 17h25M35 24h15" fill="none"/>'
    };
    const fallback = '<path d="M10 14l16-10 16 10-16 10z" fill="none"/><path d="M46 9h12v10H46z" fill="none"/>';
    return `<span class="t12-field-icon" aria-hidden="true"><svg class="t12-field-svg" viewBox="0 0 64 28" focusable="false">${icons[key] || fallback}</svg></span>`;
  }

  function fieldIcon(key) {
    return renderFieldSvgIcon(key);
  }

  function sortByName(items) {
    const collator = new Intl.Collator('nb', { sensitivity: 'base' });
    return items.slice().sort((a, b) => collator.compare(a.name || '', b.name || ''));
  }

  function difficultyLabel(key) {
    const found = Engine.DIFFICULTIES[key] || Engine.DIFFICULTIES.normal;
    return found.name;
  }

  function rulesAttribute(key) {
    return (Rules.attributes || []).find((item) => item.key === key) || {};
  }

  function rulesSkill(key) {
    return (Rules.skills || []).find((item) => item.key === key) || {};
  }

  function attributeTooltipBody(pc, attr) {
    const value = toInt(pc.attributes[attr.key], 1);
    const linkedSkills = Engine.SKILLS
      .filter((skill) => skill.attribute === attr.key)
      .map((skill) => skill.name)
      .join(', ');
    const info = rulesAttribute(attr.key);
    return [
      info.summary || 'Grunnegenskap for rene egenskapsslag og tilhørende ferdigheter.',
      `Verdi ${value}.`,
      `Odds: ${oddsLine(value, 'attribute')}.`,
      `Styrer: ${linkedSkills || 'ingen ferdigheter'}.`,
      'Klikk for egenskapsslag. Høyreklikk for Banalt, Lett, Normal, Vanskelig eller Umulig.'
    ].join('\n');
  }

  function attributeContextBody(pc, attr) {
    const value = toInt(pc.attributes[attr.key], 1);
    const info = rulesAttribute(attr.key);
    return [
      info.summary || 'Grunnegenskap for rene egenskapsslag.',
      `Verdi ${value}.`,
      `Odds: ${oddsLine(value)}.`,
      'Velg vanskelighet, endre verdien eller åpne regelhjelp.'
    ].join('\n');
  }

  function skillTooltipBody(_pc, skill, target, odds) {
    const info = rulesSkill(skill.key);
    return [
      info.summary || 'Ferdighetsslag mot egenskap + ferdighet.',
      `Styres av ${target.attributeName}. Mål ${target.target} (${target.attributeValue}+${target.skillValue}${target.modifier ? formatSigned(target.modifier) : ''}).`,
      `Odds: ${oddsLine(target.target, 'skill')}.`,
      'Klikk for slag. Høyreklikk for vanskelighet.'
    ].join('\n');
  }

  function oddsLine(target, type) {
    return ROLL_DIFFICULTY_KEYS
      .map((key) => {
        const odds = Engine.odds(target, key, { type: type || 'skill' });
        return `${difficultyLabel(key)} ${formatPct(odds.successPct)}`;
      })
      .join(' / ');
  }

  function oddsContextHtml(target, type) {
    const rows = ROLL_DIFFICULTY_KEYS.map((key) => {
      const odds = Engine.odds(target, key, { type: type || 'skill' });
      return `<span>${esc(difficultyLabel(key))}</span><b>${esc(formatPct(odds.successPct))}</b>`;
    }).join('');
    return `<div class="t12-context-odds" aria-label="Odds for vanskelighetsgrader">${rows}</div>`;
  }

  function rollDifficultyItems(actionForKey, target, type) {
    return ROLL_DIFFICULTY_KEYS.map((key) => {
      const odds = Engine.odds(target, key, { type: type || 'skill' });
      return {
        label: difficultyLabel(key),
        detail: formatPct(odds.successPct),
        action: actionForKey(key)
      };
    });
  }

  function gearDifficultyItems(skillKey, item, target) {
    return rollDifficultyItems((key) => `roll-skill-gear:${skillKey}:${item.instanceId}:${key}`, target, 'skill');
  }

  function renderBakgrunn(pc) {
    const avatar = avatarImageSrc(pc.avatar);
    return `
      <section class="t12-paper-panel">
        ${avatar ? `<aside class="t12-bakgrunn-avatar"><img src="${esc(avatar)}" alt="${esc(pc.name)}"></aside>` : ''}
        <h2>Bakgrunn</h2>
        <div class="t12-bakgrunn-grid">
          ${readonlyBlock('Navn', pc.name)}
          ${readonlyBlock('Spiller', pc.player)}
          ${readonlyBlock('Eventyr', profileAdventureValue(pc))}
          ${readonlyBlock('Opphav', pc.origin)}
          ${readonlyBlock('Tidligere liv', pc.formerLife)}
          ${readonlyBlock('Mål', pc.goal)}
          ${readonlyBlock('Kontakt, klan eller fraksjon', pc.contact)}
        </div>
        <article class="t12-scroll-text">${esc(pc.notes || 'Ingen notater ennå.').replace(/\n/g, '<br>')}</article>
      </section>`;
  }

  function renderRediger(pc) {
    const cost = Engine.creationCost(pc);
    const d = Engine.derived(pc);
    return `
      <section class="t12-edit">
        <div class="t12-section-head"><h2>Rediger rollperson</h2><span class="${cost.remaining < 0 ? 'bad' : 'ok'}">${cost.total}/72 poeng</span></div>
        ${renderCreateCharacterPanel(pc)}
        ${renderCreationValidationPanel(pc)}
        ${renderDevelopmentPanel(pc)}
        ${renderSyncStatusPanel(pc)}
        <div class="t12-edit-grid">
          ${inputField('Navn', 'name', pc.name)}
          ${inputField('Spiller', 'player', pc.player)}
          ${inputField('Eventyr', 'adventure', profileAdventureValue(pc))}
          ${inputField('Opphav', 'origin', pc.origin)}
          ${inputField('Tidligere liv', 'formerLife', pc.formerLife)}
          ${inputField('Mål', 'goal', pc.goal)}
          ${inputField('Kontakt/fraksjon', 'contact', pc.contact)}
        </div>
        ${renderAvatarPanel(pc)}
        <div class="t12-edit-grid t12-numbers">
          ${Engine.ATTRIBUTES.map((attr) => numberField(attr.name, `attributes.${attr.key}`, pc.attributes[attr.key], 1, 99)).join('')}
          ${Engine.SKILLS.map((skill) => numberField(skill.name, `skills.${skill.key}`, pc.skills[skill.key], 0, 99)).join('')}
        </div>
        <div class="t12-validation t12-validation-legacy" hidden>
          <b>Skapingskontroll</b>
          <span>${cost.remaining >= 0 ? `${cost.remaining} poeng igjen` : `${Math.abs(cost.remaining)} poeng over budsjett`}</span>
          <span>Pust ${d.pustMax}, Blod ${d.blodMax}, Skyggegrense ${d.skyggeMax}</span>
          <span>${cost.total === 72 ? 'Nøyaktig 72 poeng.' : 'Playtesthelten bør ende på 72 poeng.'}</span>
        </div>
        ${renderResourceEditorPanel(pc, d)}
        ${renderTraitEditorPanel(pc)}
        ${renderSecretEditorPanel(pc)}
        <label class="t12-wide-field"><span>Notater</span><textarea data-path="notes" rows="6">${esc(pc.notes)}</textarea></label>
        <div class="t12-actions">
          <button type="button" data-action="new-profile">Ny rollperson</button>
          <button type="button" data-action="duplicate-profile">Dupliser</button>
          <button type="button" data-action="sync-sheet">Send ark til SL</button>
          <button type="button" data-action="export-profile">Eksporter</button>
          <button type="button" data-action="import-profile">Importer</button>
          <button type="button" data-action="backup-profile">Lokal backup</button>
        </div>
        ${renderDebugToolsPanel(pc)}
        ${renderRemoteBackupPanel()}
        ${renderLocalBackupPanel()}
      </section>`;
  }

  function renderCreateCharacterPanel(pc) {
    const validation = validateCharacter(pc);
    const remaining = validation.cost.remaining;
    const statusText = validation.status === 'pass'
      ? 'Rollpersonen ser komplett ut.'
      : validation.status === 'warn'
        ? 'Rollpersonen kan brukes, men har advarsler.'
        : 'Rollpersonen mangler viktige valg.';
    return `<section class="t12-create-panel">
      <div class="t12-section-head">
        <h2>Skape rollperson</h2>
        <span>${esc(statusText)}</span>
      </div>
      <div class="t12-create-steps">
        <span>1. Navn og bakgrunn</span>
        <span>2. Fordel egenskaper og ferdigheter</span>
        <span>3. Velg s\u00e6rpreg og hemmeligheter</span>
        <span>4. Legg til utstyr</span>
        <span>5. Kontroller og send til SL</span>
      </div>
      <div class="t12-create-summary ${remaining < 0 ? 'bad' : 'ok'}">
        <b>${esc(validation.cost.total)}/72 poeng</b>
        <span>${remaining >= 0 ? `${remaining} poeng igjen` : `${Math.abs(remaining)} poeng over budsjett`}</span>
        <span>Pust ${esc(validation.derived.pustMax)}, Blod ${esc(validation.derived.blodMax)}, Skyggegrense ${esc(validation.derived.skyggeMax)}</span>
        <span>Startkapital ${esc(startCapitalLabel(pc))}</span>
      </div>
      <div class="t12-actions">
        <button type="button" data-action="new-profile">Ny rollperson</button>
        <button type="button" data-action="duplicate-profile">Dupliser</button>
        <button type="button" data-action="apply-start-capital"${pc.startCapital && pc.startCapital.applied ? ' disabled' : ''}>Legg inn startkapital</button>
        <button type="button" data-action="sync-sheet">Send ark til SL</button>
        <button type="button" data-action="print-sheet">Skriv ut</button>
      </div>
    </section>`;
  }

  function validateCharacter(pc) {
    const cost = Engine.creationCost(pc);
    const d = Engine.derived(pc);
    const checks = [];
    const add = (ok, label, detail, warnOnly) => checks.push({ status: ok ? 'pass' : (warnOnly ? 'warn' : 'fail'), label, detail });
    add(!!clean(pc.name) && pc.name !== 'Navnløs vandrer', 'Navn', clean(pc.name) ? pc.name : 'Mangler navn');
    add(!!clean(pc.origin), 'Opphav', clean(pc.origin) || 'Mangler opphav');
    add(!!clean(pc.formerLife), 'Tidligere liv', clean(pc.formerLife) || 'Mangler tidligere liv');
    add(!!clean(pc.goal), 'Mål', clean(pc.goal) || 'Mangler mål', true);
    add(cost.total === 72, 'Skapingspoeng', cost.total === 72 ? 'Nøyaktig 72 poeng' : `${cost.total}/72 poeng`, true);
    add(!!(pc.startCapital && pc.startCapital.applied), 'Startkapital', pc.startCapital && pc.startCapital.applied ? `${startCapitalLabel(pc)} lagt inn` : `${startCapitalLabel(pc)} ikke lagt inn`, true);
    add(pc.traits.length + (pc.customTraits || []).length >= 2, 'Særpreg', `${pc.traits.length + (pc.customTraits || []).length} valgt`, true);
    add(toInt(pc.resources.pust, 0) <= d.pustMax, 'Pust', `${pc.resources.pust}/${d.pustMax}`);
    add(toInt(pc.resources.blod, 0) <= d.blodMax, 'Blod', `${pc.resources.blod}/${d.blodMax}`);
    add((pc.gear || []).every((item) => clean(item.name)), 'Utstyr', 'Alle poster har navn', true);
    const hasFail = checks.some((check) => check.status === 'fail');
    const hasWarn = checks.some((check) => check.status === 'warn');
    return { status: hasFail ? 'fail' : (hasWarn ? 'warn' : 'pass'), checks, cost, derived: d };
  }

  function renderCreationValidationPanel(pc) {
    const validation = validateCharacter(pc);
    const rows = validation.checks.map((check) => `<li class="t12-validation-item ${esc(check.status)}"><b>${esc(check.label)}</b><span>${esc(check.detail)}</span></li>`).join('');
    const label = validation.status === 'pass' ? 'komplett' : (validation.status === 'warn' ? 'advarsler' : 'mangler');
    return `<section class="t12-validation-panel ${esc(validation.status)}">
      <div class="t12-section-head"><h2>Skapandekontroll</h2><span>${esc(label)}</span></div>
      <ul>${rows}</ul>
    </section>`;
  }

  function renderSyncStatusPanel(pc) {
    const sync = pc.sync || {};
    const status = sync.status || 'local';
    const detail = status === 'sent'
      ? `Sist sendt ${sync.lastSentAt || 'ukjent tid'}`
      : status === 'error'
        ? `Feilet: ${sync.lastError || 'ukjent feil'}`
        : status === 'pending'
          ? 'Sender ark til SL...'
          : 'Sparad lokalt, ikke sendt i denne sesjonen.';
    return `<section class="t12-sync-panel ${esc(status)}">
      <b>SL-sync</b><span>${esc(detail)}</span>
      <button type="button" data-action="sync-sheet">Send ark til SL</button>
    </section>`;
  }

  function renderDevelopmentPanel(pc) {
    const available = Math.max(0, toInt(pc.xp, 0));
    const earned = Math.max(available + Math.max(0, toInt(pc.bonusXpSpent, 0)), toInt(pc.bonusXpEarned, available));
    const spent = Math.max(0, toInt(pc.bonusXpSpent, 0));
    const confirm = developmentConfirmDetails(pc);
    const logRows = (pc.developmentLog || []).slice(0, 6).map((entry) => `<li><b>${esc(entry.when || '')}</b><span>${esc(entry.text || '')}</span></li>`).join('');
    return `<section class="t12-development-panel">
      <div class="t12-section-head"><h2>Bonus-erfaring</h2><span>${esc(available)} ledig</span></div>
      <div class="t12-development-summary">
        <span><b>Ledig</b>${esc(available)}</span>
        <span><b>Brukt</b>${esc(spent)}</span>
        <span><b>Mottatt</b>${esc(earned)}</span>
        <span><b>Prinsipp</b>Ferdighet = neste verdi. Egenskap = dobbel neste verdi.</span>
      </div>
      <div class="t12-development-awards" aria-label="Legg til bonus-erfaring">
        <span>Gi bonus-erfaring</span>
        ${[1, 2, 3, 4].map((amount) => `<button type="button" data-action="award-bonus-xp" data-xp-amount="${amount}">+${amount}</button>`).join('')}
        ${numberField('Manuell ledig', 'xp', available, 0, 999)}
      </div>
      <div class="t12-development-field-groups">
        ${renderDevelopmentFieldGroup(pc, 'Grunnegenskaper', developmentTargets(pc).filter((item) => item.type === 'attribute'))}
        ${renderDevelopmentFieldGroup(pc, 'Ferdigheter', developmentTargets(pc).filter((item) => item.type === 'skill'))}
      </div>
      ${confirm ? renderDevelopmentConfirm(confirm) : '<p class="t12-development-hint">Klikk + ved en egenskap eller ferdighet for \u00e5 bruke bonus-erfaring der.</p>'}
      <ul class="t12-development-log">${logRows || '<li><span>Ingen utvikling logget enn\u00e5.</span></li>'}</ul>
    </section>`;
  }

  function renderDevelopmentFieldGroup(pc, title, targets) {
    return `<div class="t12-development-field-group">
      <h3>${esc(title)}</h3>
      <div class="t12-development-fields">${targets.map((target) => renderDevelopmentFieldCard(pc, target)).join('')}</div>
    </div>`;
  }

  function renderDevelopmentFieldCard(pc, target) {
    const info = developmentCostForTarget(pc, target.type, target.key);
    if (!info) return '';
    const disabled = developmentInFlight || toInt(pc.xp, 0) < info.cost ? ' disabled' : '';
    const cls = `t12-development-card ${target.type === 'attribute' ? 'attr' : 'skill'}`;
    return `<div class="${cls}">
      <b>${esc(target.name)}</b>
      <span>${esc(info.before)} \u2192 ${esc(info.after)}</span>
      <small>Kostnad ${esc(info.cost)}</small>
      <button type="button" data-action="queue-development-improvement" data-dev-kind="${esc(target.type)}" data-dev-key="${esc(target.key)}"${disabled}>+</button>
    </div>`;
  }

  function renderDevelopmentConfirm(info) {
    return `<div class="t12-development-confirm">
      <b>${esc(info.name)} ${esc(info.before)} \u2192 ${esc(info.after)}</b>
      <span>Kostnad ${esc(info.cost)} bonus-erfaring. Ledig etterp\u00e5: ${esc(Math.max(0, info.available - info.cost))}.</span>
      <div class="t12-actions">
        <button type="button" data-action="confirm-development-improvement"${developmentInFlight ? ' disabled' : ''}>${developmentInFlight ? 'Lagrer...' : 'OK'}</button>
        <button type="button" data-action="cancel-development-improvement">Avbryt</button>
      </div>
    </div>`;
  }

  function renderDebugToolsPanel(pc) {
    const sync = pc.sync || {};
    const lastRoll = diceLogEntries(1)[0];
    return `<section class="t12-debug-panel">
      <div class="t12-section-head"><h2>Debug og status</h2><span>${esc(state.status || 'Klar')}</span></div>
      <div class="t12-debug-grid">
        <span><b>Ark-sync</b>${esc(sync.status || 'local')}</span>
        <span><b>Sist sendt</b>${esc(sync.lastSentAt || '-')}</span>
        <span><b>Siste slag</b>${esc(lastRoll ? lastRoll.summary || lastRoll.label || 'slag' : '-')}</span>
        <span><b>Remote backup</b>${esc(state.remoteBackupStatus || 'ikke lastet')}</span>
      </div>
      <div class="t12-actions">
        <button type="button" data-action="test-bridge-health">Test bridge</button>
        <button type="button" data-action="open-bridge-health">\u00c5pne LOGG/debug</button>
        <button type="button" data-action="refresh-players">Oppdater spillere</button>
      </div>
    </section>`;
  }

  function developmentTargets(pc) {
    const attrs = Engine.ATTRIBUTES.map((attr) => ({
      type: 'attribute',
      key: attr.key,
      value: `attribute:${attr.key}`,
      name: attr.name,
      label: `${attr.name} (egenskap)`,
      valueNow: toInt(pc.attributes[attr.key], 1)
    }));
    const skills = Engine.SKILLS.map((skill) => ({
      type: 'skill',
      key: skill.key,
      value: `skill:${skill.key}`,
      name: skill.name,
      label: `${skill.name} (ferdighet)`,
      valueNow: toInt(pc.skills[skill.key], 0)
    }));
    return attrs.concat(skills).sort((a, b) => a.label.localeCompare(b.label, 'no'));
  }

  function developmentTargetDetails(pc, type, key) {
    const normalizedType = clean(type);
    const normalizedKey = clean(key);
    const target = developmentTargets(pc).find((item) => item.type === normalizedType && item.key === normalizedKey);
    return target || null;
  }

  function developmentCostForTarget(pc, type, key) {
    const target = developmentTargetDetails(pc, type, key);
    if (!target) return null;
    const before = Math.max(target.type === 'attribute' ? 1 : 0, toInt(target.valueNow, target.type === 'attribute' ? 1 : 0));
    const after = before + 1;
    const cost = target.type === 'attribute' ? Math.max(2, after * 2) : Math.max(1, after);
    return Object.assign({}, target, { before, after, cost, available: Math.max(0, toInt(pc.xp, 0)) });
  }

  function developmentConfirmDetails(pc) {
    const pending = state.developmentConfirm || null;
    if (!pending || (pending.profileId && pending.profileId !== pc.id)) return null;
    const info = developmentCostForTarget(pc, pending.type, pending.key);
    return info ? Object.assign({}, info, { requestedAt: pending.requestedAt || 0 }) : null;
  }

  function queueDevelopmentImprovement(type, key) {
    if (developmentInFlight) return;
    const pc = currentPc();
    const info = developmentCostForTarget(pc, type, key);
    if (!info) return setStatus('Feltet kan ikke utvikles.');
    state.developmentConfirm = { profileId: pc.id, type: info.type, key: info.key, requestedAt: Date.now() };
    render();
    setStatus(`Bekreft utvikling: ${info.name} ${info.before} -> ${info.after}.`);
  }

  function cancelDevelopmentImprovement() {
    state.developmentConfirm = null;
    render();
    setStatus('Utvikling avbrutt.');
  }

  async function confirmDevelopmentImprovement() {
    const pc = currentPc();
    const info = developmentConfirmDetails(pc);
    if (!info) {
      state.developmentConfirm = null;
      render();
      return setStatus('Velg felt med + f\u00f8rst.');
    }
    return applyDevelopmentImprovement(info);
  }

  async function applyDevelopmentImprovement(info) {
    if (developmentInFlight) return;
    const initialPc = currentPc();
    const selected = info && developmentCostForTarget(initialPc, info.type, info.key);
    if (!selected) return setStatus('Feltet kan ikke utvikles.');
    if (toInt(initialPc.xp, 0) < selected.cost) return setStatus('Ikke nok bonus-erfaring.');
    const profileId = initialPc.id;
    const confirmation = state.developmentConfirm;
    developmentInFlight = true;
    try {
      render();
      setStatus('Lagrer backup f\u00f8r utvikling...');
      await backupProfile('f\u00f8r utvikling');
      // Backup refresh renders and normalizes profiles, replacing their objects.
      const pc = currentPc();
      if (!pc || pc.id !== profileId || state.developmentConfirm !== confirmation) {
        return setStatus('Utvikling avbrutt. Ingen bonus-erfaring brukt.');
      }
      const latest = developmentCostForTarget(pc, selected.type, selected.key);
      if (!latest || latest.before !== selected.before || latest.cost !== selected.cost) {
        return setStatus('Verdien ble endret under backup. Bekreft utviklingen p\u00e5 nytt.');
      }
      if (toInt(pc.xp, 0) < selected.cost) return setStatus('Ikke nok bonus-erfaring.');
      if (selected.type === 'attribute') pc.attributes[selected.key] = selected.after;
      if (selected.type === 'skill') pc.skills[selected.key] = selected.after;
      pc.xp = Math.max(0, toInt(pc.xp, 0) - selected.cost);
      pc.bonusXpSpent = Math.max(0, toInt(pc.bonusXpSpent, 0) + selected.cost);
      pc.bonusXpEarned = Math.max(toInt(pc.bonusXpEarned, 0), pc.xp + pc.bonusXpSpent);
      const entry = {
        id: uid('dev'),
        when: nowText(),
        type: 'development',
        targetType: selected.type,
        targetKey: selected.key,
        before: selected.before,
        after: selected.after,
        cost: selected.cost,
        text: `${selected.name}: ${selected.before} -> ${selected.after}. Kostnad ${selected.cost} bonus-erfaring.`
      };
      pc.developmentLog = [entry].concat(pc.developmentLog || []).slice(0, 60);
      addJournal(`Utvikling: ${entry.text}`, {
        type: 'development',
        skillKeys: selected.type === 'skill' ? [selected.key] : [],
        source: 'Utvikling'
      });
      state.developmentConfirm = null;
      markProfileDirty('Utvikling brukt lokalt.');
      setStatus(entry.text);
    } finally {
      developmentInFlight = false;
      render();
    }
  }

  function awardBonusXp(amount, reason) {
    const pc = currentPc();
    const value = Math.max(0, toInt(amount, 0));
    if (!value) return setStatus('Velg hvor mye bonus-erfaring som skal legges til.');
    pc.xp = Math.max(0, toInt(pc.xp, 0) + value);
    pc.bonusXpEarned = Math.max(0, toInt(pc.bonusXpEarned, 0) + value);
    const entry = {
      id: uid('dev'),
      when: nowText(),
      type: 'award',
      amount: value,
      text: `Mottok ${value} bonus-erfaring${reason ? ` (${clean(reason)})` : ''}.`
    };
    pc.developmentLog = [entry].concat(pc.developmentLog || []).slice(0, 60);
    addJournal(`Utvikling: ${entry.text}`, { type: 'development', source: 'Utvikling' });
    markProfileDirty('Bonus-erfaring lagt til.');
    render();
    setStatus(entry.text);
  }

  function applyDevelopment() {
    return confirmDevelopmentImprovement();
  }

  function renderResourceEditorPanel(pc, d) {
    const bloodSummary = bloodClockSummary(pc);
    const bloodEditor = bloodSummary.clocks.length > 1
      ? renderBloodClockEditorFields(pc, bloodSummary)
      : numberField(`Blod max ${d.blodMax}`, 'resources.blod', pc.resources.blod, 0, d.blodMax);
    const deathMarkMax = bloodSummary.deathMax || d.blodMax;
    return `<section class="t12-paper-panel t12-resource-editor">
      <div class="t12-section-head"><h2>Ressurser</h2><span>Pust/Blod clamps mot Skokk-grenser</span></div>
      <div class="t12-edit-grid t12-numbers">
        ${numberField(`Pust max ${d.pustMax}`, 'resources.pust', pc.resources.pust, 0, d.pustMax)}
        ${bloodEditor}
        ${numberField(`Dødsmerker max ${deathMarkMax}`, 'resources.deathMarks', pc.resources.deathMarks || 0, 0, deathMarkMax)}
        ${numberField(`Skygge max ${d.skyggeMax}`, 'resources.skygge', pc.resources.skygge, 0, d.skyggeMax)}
        ${numberField('Lukket skygge', 'resources.closedShadow', pc.resources.closedShadow, 0, 99)}
      </div>
      <p>Formler: Pust = Stål + List. Blod = Stål + Vilje. Skyggegrense = List + Vilje - lukket skygge.</p>
    </section>`;
  }

  function renderBloodClockEditorFields(pc, summary) {
    const fields = summary.clocks.map((clock, index) => [
      numberField(`${clock.label} verdi`, `resources.bloodClocks.${index}.value`, clock.value, 0, clock.max),
      numberField(`${clock.label} maks`, `resources.bloodClocks.${index}.max`, clock.max, 1, 99)
    ].join('')).join('');
    return `${fields}${numberField('Dødsklokke maks', 'resources.deathClock.max', summary.deathMax, 1, 99)}`;
  }

  function renderTraitEditorPanel(pc) {
    return renderAbilityEditorPanel(pc);
  }

  function renderSecretEditorPanel(pc) {
    return '';
  }

  function renderAvatarPanel(pc) {
    const avatar = pc.avatar || null;
    const src = avatarImageSrc(avatar);
    return `<section class="t12-avatar-panel">
      <div class="t12-avatar-preview">${src ? `<img src="${esc(src)}" alt="${esc(pc.name)}">` : '<span>Ingen avatar</span>'}</div>
      <div class="t12-avatar-info">
        <b>${esc(avatar && avatar.name || 'Avatar')}</b>
        <span>${esc(avatarMetaText(avatar))}</span>
        <div class="t12-actions">
          <button type="button" class="t12-file-button" data-action="choose-avatar">Last avatar</button>
          <button type="button" data-action="remove-avatar"${avatar ? '' : ' disabled'}>Fjern avatar</button>
        </div>
      </div>
    </section>`;
  }

  function renderLocalBackupPanel() {
    const backups = readBackups();
    const normalized = backups.map((entry, index) => normalizeBackupEntry(entry, index)).filter(Boolean);
    const selected = normalized.find((item) => item.id === state.selectedBackupId) || normalized[0] || null;
    if (!selected && state.selectedBackupId) state.selectedBackupId = '';
    const options = normalized.map((item) => `<option value="${esc(item.id)}"${selected && selected.id === item.id ? ' selected' : ''}>${esc(item.label)}</option>`).join('');
    const preview = selected ? `<div class="t12-backup-preview"><b>${esc(selected.profileName)}</b><span>${esc(selected.reason)} / ${esc(selected.whenLabel)}</span><small>Schema ${esc(selected.schemaVersion || '-')} / ${esc(selected.type)}</small></div>` : '<div class="t12-backup-preview">Ingen lokale backuper ennå.</div>';
    return `<section class="t12-backup-panel">
      <div class="t12-section-head"><h2>Lokale backuper</h2><span>${normalized.length}/${MAX_LOCAL_BACKUPS}</span></div>
      <div class="t12-backup-controls">
        <select data-state="selectedBackupId"${normalized.length ? '' : ' disabled'}>${options}</select>
        <button type="button" data-action="restore-backup-copy"${selected ? '' : ' disabled'}>Gjenopprett som kopi</button>
        <button type="button" data-action="replace-backup-current"${selected ? '' : ' disabled'}>Erstatt aktiv</button>
        <button type="button" data-action="export-backup"${selected ? '' : ' disabled'}>Eksporter backup</button>
        <button type="button" data-action="delete-backup"${selected ? '' : ' disabled'}>Slett backup</button>
      </div>
      ${preview}
    </section>`;
  }

  function renderRemoteBackupPanel() {
    const items = Array.isArray(state.remoteBackupItems) ? state.remoteBackupItems : [];
    const selected = items.find((item) => item.id === state.selectedRemoteBackupId) || items[0] || null;
    if (!selected && state.selectedRemoteBackupId) state.selectedRemoteBackupId = '';
    const interval = clampRemoteBackupInterval(state.remoteBackupIntervalMinutes);
    const maxBackups = clampRemoteBackupMax(state.remoteBackupMaxBackups);
    const intervalOptions = [5, 10, 15, 30, 60].map((value) => `<option value="${value}"${interval === value ? ' selected' : ''}>${value} min</option>`).join('');
    const options = items.map((item) => `<option value="${esc(item.id)}"${selected && selected.id === item.id ? ' selected' : ''}>${esc(item.label)}</option>`).join('');
    const status = state.remoteBackupLoading
      ? 'Leser fjernbackuper...'
      : (state.remoteBackupStatus || (state.remoteBackupLoadedAt ? `${items.length} fjernbackuper` : 'Ikke oppdatert'));
    const preview = selected
      ? `<div class="t12-backup-preview"><b>${esc(selected.profileName)}</b><span>${esc(selected.reason)} / ${esc(selected.whenLabel)}</span><small>${esc(selected.source)} / ${esc(selected.sizeLabel)}</small></div>`
      : '<div class="t12-backup-preview">Ingen fjernbackuper vist enn\u00e5.</div>';
    return `<section class="t12-backup-panel t12-remote-backup-panel">
      <div class="t12-section-head"><h2>Fjernbackuper</h2><span>${esc(status)}</span></div>
      <div class="t12-backup-settings">
        <label><input type="checkbox" data-state="remoteBackupEnabled"${state.remoteBackupEnabled !== false ? ' checked' : ''}> Automatisk fjernbackup</label>
        <label><span>Intervall</span><select data-state="remoteBackupIntervalMinutes">${intervalOptions}</select></label>
        <label><span>Maks filer</span><input type="number" min="1" max="200" data-state="remoteBackupMaxBackups" value="${esc(maxBackups)}"></label>
        <label><input type="checkbox" data-state="remoteBackupAutoImport"${state.remoteBackupAutoImport !== false ? ' checked' : ''}> Backup f\u00f8r import</label>
        <label><input type="checkbox" data-state="remoteBackupAutoSync"${state.remoteBackupAutoSync !== false ? ' checked' : ''}> Backup f\u00f8r SL-sync</label>
        <label><input type="checkbox" data-state="remoteBackupIncludeLog"${state.remoteBackupIncludeLog ? ' checked' : ''}> Ta med logg</label>
      </div>
      <div class="t12-backup-controls">
        <select data-state="selectedRemoteBackupId"${items.length ? '' : ' disabled'}>${options}</select>
        <button type="button" data-action="remote-backup-now">Ta backup n\u00e5</button>
        <button type="button" data-action="refresh-remote-backups">Oppdater liste</button>
        <button type="button" data-action="restore-remote-backup-copy"${selected ? '' : ' disabled'}>Gjenopprett som kopi</button>
        <button type="button" data-action="replace-remote-backup-current"${selected ? '' : ' disabled'}>Erstatt aktiv</button>
        <button type="button" data-action="export-remote-backup"${selected ? '' : ' disabled'}>Eksporter backup</button>
        <button type="button" data-action="delete-remote-backup"${selected ? '' : ' disabled'}>Slett backup</button>
      </div>
      ${preview}
    </section>`;
  }

  function renderTraits(pc) {
    state.abilityKind = 'trait';
    return renderAbilities(pc, false);
  }

  function renderSecrets(pc) {
    state.abilityKind = 'secret';
    return renderAbilities(pc, false);
  }

  function renderAbilityEditorPanel(pc) {
    return renderAbilities(pc, true);
  }

  function abilityEntries(pc) {
    const traits = (Rules.traits || []).map((trait) => ({
      kind: 'trait',
      id: trait.id,
      name: trait.name,
      group: trait.group || (trait.special ? 'Kraftig' : 'Særpreg'),
      meta: traitMeta(trait),
      description: trait.description || '',
      detail: trait.special ? 'Kraftig/særlig Særpreg' : 'Særpreg',
      selected: pc.traits.includes(trait.id),
      source: trait
    }));
    const knownTraitIds = new Set((Rules.traits || []).map((trait) => trait.id));
    const legacyTraits = (pc.traits || [])
      .filter((id) => !knownTraitIds.has(id))
      .map((id) => ({
        kind: 'trait',
        id,
        name: legacyTraitLabel(id),
        group: 'Utg\u00e5tt',
        meta: 'Utg\u00e5tt i regeltekst v0.46',
        description: 'Beholdes p\u00e5 eldre rollepersoner til spilleren fjerner eller erstatter det.',
        detail: 'Tidligere S\u00e6rpreg',
        selected: true,
        source: { id, legacy: true }
      }));
    const secrets = (Rules.secrets || []).map((secret) => ({
      kind: 'secret',
      id: secret.id,
      name: secret.name,
      group: secret.category || 'Hemmelighet',
      meta: secretMeta(secret),
      description: secret.description || '',
      detail: secret.brudd || '',
      selected: pc.secrets.includes(secret.id),
      source: secret
    }));
    return traits.concat(legacyTraits, secrets);
  }

  function abilityKindLabel(kind) {
    if (kind === 'trait') return 'Særpreg';
    if (kind === 'secret') return 'Hemmelighet';
    return 'Evne';
  }

  function filteredAbilityEntries(pc) {
    const kind = normalizeAbilityKind(state.abilityKind) || 'all';
    const group = clean(state.abilityGroup || 'all');
    const query = normalizeSearch(state.abilityQuery || '');
    return abilityEntries(pc)
      .filter((entry) => kind === 'all' || entry.kind === kind)
      .filter((entry) => group === 'all' || entry.group === group)
      .filter((entry) => {
        if (!query) return true;
        return normalizeSearch([entry.name, entry.group, entry.meta, entry.description, entry.detail].join(' ')).includes(query);
      })
      .sort((a, b) => a.kind.localeCompare(b.kind, 'no') || a.group.localeCompare(b.group, 'no') || a.name.localeCompare(b.name, 'no'));
  }

  function abilityGroups(pc) {
    const kind = normalizeAbilityKind(state.abilityKind) || 'all';
    return Array.from(new Set(abilityEntries(pc)
      .filter((entry) => kind === 'all' || entry.kind === kind)
      .map((entry) => entry.group)
      .filter(Boolean)))
      .sort((a, b) => a.localeCompare(b, 'no'));
  }

  function selectedAbilityEntry(pc, entries, options) {
    const allowCatalogFallback = !!(options && options.allowCatalogFallback);
    const kind = normalizeAbilityKind(state.abilitySelectedKind || '');
    const id = clean(state.abilitySelectedId || '');
    const all = abilityEntries(pc);
    let selected = all.find((entry) => entry.kind === kind && entry.id === id);
    if (selected && !allowCatalogFallback && !selected.selected) selected = null;
    if (!selected) selected = entries.find((entry) => entry.selected) || all.find((entry) => entry.selected) || null;
    if (!selected && allowCatalogFallback) selected = entries[0] || all[0] || null;
    if (selected) {
      state.abilitySelectedKind = selected.kind;
      state.abilitySelectedId = selected.id;
    } else if (!allowCatalogFallback) {
      state.abilitySelectedKind = '';
      state.abilitySelectedId = '';
    }
    return selected;
  }

  function renderAbilities(pc, compact) {
    const groups = abilityGroups(pc);
    if (state.abilityGroup !== 'all' && !groups.includes(state.abilityGroup)) state.abilityGroup = 'all';
    const entries = filteredAbilityEntries(pc);
    const traitCount = pc.traits.length + (pc.customTraits || []).length;
    const secretCount = pc.secrets.length + (pc.customSecrets || []).length;
    const kind = normalizeAbilityKind(state.abilityKind) || 'all';
    const editMode = compact || !!state.abilityEditMode;
    const selected = selectedAbilityEntry(pc, entries, { allowCatalogFallback: editMode });
    const title = compact ? 'Særpreg og Hemmeligheter' : 'Evner';
    const modeActions = compact
      ? ''
      : `<button type="button" data-action="toggle-ability-edit">${editMode ? 'Ferdig' : 'Velg/rediger'}</button>`;
    if (!editMode) {
      return `<section class="t12-abilities play">
        <div class="t12-section-head">
          <h2>${esc(title)}</h2>
          <span>${traitCount} særpreg / ${secretCount} hemmeligheter</span>
          ${modeActions}
        </div>
        <div class="t12-ability-play-layout">
          ${renderSelectedAbilities(pc, false)}
          ${renderAbilityDetail(selected)}
        </div>
      </section>`;
    }
    return `<section class="t12-abilities${compact ? ' compact' : ' edit'}">
      <div class="t12-section-head">
        <h2>${esc(title)}</h2>
        <span>${traitCount} særpreg / ${secretCount} hemmeligheter</span>
        ${modeActions}
      </div>
      <div class="t12-ability-toolbar">
        <select data-state="abilityKind" aria-label="Type">
          <option value="all"${kind === 'all' ? ' selected' : ''}>Alle typer</option>
          <option value="trait"${kind === 'trait' ? ' selected' : ''}>Særpreg</option>
          <option value="secret"${kind === 'secret' ? ' selected' : ''}>Hemmeligheter</option>
        </select>
        <select data-state="abilityGroup" aria-label="Gruppe">
          <option value="all"${state.abilityGroup === 'all' ? ' selected' : ''}>Alle grupper</option>
          ${groups.map((group) => `<option value="${esc(group)}"${state.abilityGroup === group ? ' selected' : ''}>${esc(group)}</option>`).join('')}
        </select>
        <input type="search" data-state="abilityQuery" value="${esc(state.abilityQuery || '')}" placeholder="Søk navn, gruppe, virkning eller brudd">
        <button type="button" data-action="add-custom-trait">Fritt særpreg</button>
        <button type="button" data-action="add-custom-secret">Fri hemmelighet</button>
      </div>
      <div class="t12-ability-layout">
        ${renderSelectedAbilities(pc)}
        <div class="t12-ability-list" aria-label="Evnekatalog">
          ${entries.map((entry) => renderAbilityRow(entry, selected)).join('') || '<div class="t12-empty-state">Ingen treff.</div>'}
        </div>
        ${renderAbilityDetail(selected)}
      </div>
    </section>`;
  }

  function renderSelectedAbilities(pc, canEdit = true) {
    const traits = pc.traits.map((id) => ({ kind: 'trait', item: traitById(id) })).filter((entry) => entry.item);
    const secrets = pc.secrets.map((id) => ({ kind: 'secret', item: secretById(id) })).filter((entry) => entry.item);
    const customTraits = (pc.customTraits || []).map((item) => `<div class="t12-custom-row"><b>${esc(item.name)}</b><span>${esc(item.description || '')}</span>${canEdit ? `<button type="button" data-remove-custom-trait="${esc(item.id)}">Fjern</button>` : ''}</div>`).join('');
    const customSecrets = (pc.customSecrets || []).map((item) => `<div class="t12-custom-row"><b>${esc(item.name)}</b><span>${esc(item.description || '')}</span>${canEdit ? `<button type="button" data-remove-custom-secret="${esc(item.id)}">Fjern</button>` : ''}</div>`).join('');
    const rows = traits.concat(secrets).map(({ kind, item }) => `<button type="button" class="t12-selected-ability ${esc(kind)}" data-ability-select-kind="${esc(kind)}" data-ability-select-id="${esc(item.id)}"><b>${esc(item.name || item.id)}</b><span>${esc(kind === 'trait' ? traitMeta(item) : secretMeta(item))}</span></button>`).join('');
    return `<aside class="t12-selected-abilities">
      <h3>Valgt</h3>
      ${rows || '<p>Ingen katalogvalg.</p>'}
      ${customTraits || ''}
      ${customSecrets || ''}
    </aside>`;
  }

  function renderAbilityRow(entry, selected) {
    const checked = entry.selected ? ' checked' : '';
    const isActive = selected && selected.kind === entry.kind && selected.id === entry.id;
    const input = entry.kind === 'trait'
      ? `<input type="checkbox" data-trait-id="${esc(entry.id)}"${checked}>`
      : `<input type="checkbox" data-secret-id="${esc(entry.id)}"${checked}>`;
    return `<div class="t12-ability-row${entry.selected ? ' selected' : ''}${isActive ? ' active' : ''}">
      <label>${input}<b>${esc(entry.name)}</b></label>
      <button type="button" data-ability-select-kind="${esc(entry.kind)}" data-ability-select-id="${esc(entry.id)}">Detalj</button>
      <small>${esc(abilityKindLabel(entry.kind))} / ${esc(entry.group)}${entry.meta ? ` / ${esc(entry.meta)}` : ''}</small>
      <span>${esc(entry.description)}</span>
    </div>`;
  }

  function renderAbilityDetail(entry) {
    if (!entry) return '<article class="t12-ability-detail"><h3>Ingen valgt</h3><p>Velg et Særpreg eller en Hemmelighet for detaljer.</p></article>';
    const source = entry.source || {};
    const brudd = entry.kind === 'secret' && source.brudd ? `<p><b>Brudd:</b> ${esc(source.brudd)}</p>` : '';
    const special = entry.kind === 'trait' && source.special ? '<p><b>Særlig:</b> Krever tydelig fiksjonsgrunnlag eller SL-godkjenning.</p>' : '';
    return `<article class="t12-ability-detail">
      <div class="t12-ability-detail-head">
        <h3>${esc(entry.name)}</h3>
        <span>${esc(abilityKindLabel(entry.kind))} / ${esc(entry.group)}</span>
      </div>
      <p>${esc(entry.description || 'Ingen beskrivelse.')}</p>
      ${entry.meta ? `<p><b>Regeldata:</b> ${esc(entry.meta)}</p>` : ''}
      ${special}
      ${brudd}
    </article>`;
  }

  function traitMeta(trait) {
    const parts = [trait && trait.group];
    if (trait && trait.special) parts.push('kraftig/særlig');
    return parts.filter(Boolean).join(' / ');
  }

  function secretMeta(secret) {
    return [secret && secret.category, secret && secret.cost, secret && secret.timing]
      .filter(Boolean)
      .join(' / ');
  }

  function renderGear(pc) {
    normalizeGear(pc);
    const categories = ['all'].concat(Array.from(new Set((Rules.gear || []).map((item) => item.category))));
    const filtered = state.gearCategory === 'all' ? Rules.gear || [] : (Rules.gear || []).filter((item) => item.category === state.gearCategory);
    const load = carriedLoad(pc);
    const ownedRows = pc.gear.map((item) => gearRow(item)).join('') || '<tr><td colspan="8">Ingen utstyr lagt til.</td></tr>';
    return `
      <section class="t12-gear">
        <div class="t12-section-head"><h2>Utstyr</h2><span class="${load.total > currentPc().resources.pust ? 'bad' : 'ok'}">Last ${load.total}/${currentPc().resources.pust} ${load.total > currentPc().resources.pust ? 'Tynget' : 'Ubelastet'}</span></div>
        <div class="t12-gear-tools">
          <select data-state="gearCategory">${categories.map((cat) => `<option value="${esc(cat)}"${cat === state.gearCategory ? ' selected' : ''}>${cat === 'all' ? 'Alle kategorier' : esc(cat)}</option>`).join('')}</select>
          <select id="gear-add-select">${filtered.map((item) => `<option value="${esc(item.id)}">${esc(gearCatalogLabel(item))}</option>`).join('')}</select>
          <button type="button" data-action="add-gear">Legg til</button>
          <button type="button" data-action="add-custom-gear">Fri gjenstand</button>
        </div>
        <div class="t12-table-wrap">
          <table class="t12-table">
            <thead><tr><th>Båret</th><th>I bruk</th><th>Navn</th><th>Antall</th><th>Last</th><th>Vold</th><th>Vern</th><th></th></tr></thead>
            <tbody>${ownedRows}</tbody>
          </table>
        </div>
      </section>`;
  }

  function gearCatalogLabel(item) {
    const stats = [];
    if (item.price) stats.push(item.price);
    if (item.load !== undefined || item.loadText) stats.push(`Last ${item.loadText || formatGearNumber(item.load)}`);
    if (item.violence !== undefined) stats.push(`Vold ${item.violence}`);
    if (item.armor !== undefined) stats.push(`Vern ${item.armor}`);
    if (item.availability) stats.push(`Tilgang ${item.availability}`);
    return [item.name, item.category, stats.join(' / ')].filter(Boolean).join(' | ');
  }

  function equipmentCatalogMeta() {
    const compendium = Rules.equipmentCompendium && typeof Rules.equipmentCompendium === 'object' ? Rules.equipmentCompendium : {};
    const version = clean(compendium.version || Rules.equipmentVersion || '');
    const count = Math.max(0, toInt(compendium.catalogCount, (Rules.gear || []).length));
    return [`Utstyrskompendium${version ? ` v${version}` : ''}`, count ? `${count} oppføringer` : '', `regelverk v${clean(Rules.ruleVersion || Rules.version || '')}`]
      .filter(Boolean)
      .join(' | ');
  }

  function currencyCatalog() {
    const configured = Array.isArray(Rules.currencies) ? Rules.currencies : [];
    const fallback = [
      { key: 'bit', name: 'Bit', valueBits: 1 },
      { key: 'halvmark', name: 'Halvmark', valueBits: 6 },
      { key: 'mark', name: 'Mark', valueBits: 12 },
      { key: 'dobbeltmark', name: 'Dobbeltmark', valueBits: 24 },
      { key: 'skokk', name: 'Skokk', valueBits: 60 },
      { key: 'krone', name: 'Krone', valueBits: 144 }
    ];
    return (configured.length ? configured : fallback)
      .map((item) => ({
        key: clean(item.key),
        name: clean(item.name || item.key),
        valueBits: Math.max(1, toInt(item.valueBits, 1)),
        use: clean(item.use || '')
      }))
      .filter((item) => item.key && item.name && item.valueBits > 0)
      .sort((a, b) => a.valueBits - b.valueBits);
  }

  function currencyByKey(key) {
    const wanted = normalizeSearch(key);
    return currencyCatalog().find((item) => normalizeSearch(item.key) === wanted || normalizeSearch(item.name) === wanted) || currencyCatalog()[0];
  }

  function valuableTypeCatalog() {
    const configured = Array.isArray(Rules.valuableTypes) ? Rules.valuableTypes : [];
    const fallback = [
      { key: 'juvel', name: 'Juvel', defaultValueBits: 60 },
      { key: 'gullbarre', name: 'Gullbarre', defaultValueBits: 720 },
      { key: 'solvbarre', name: 'Solvbarre', defaultValueBits: 144 },
      { key: 'kunst', name: 'Kunst/verdisak', defaultValueBits: 60 }
    ];
    return (configured.length ? configured : fallback)
      .map((item) => ({
        key: clean(item.key),
        name: cleanText(item.name || item.key),
        defaultValueBits: Math.max(1, toInt(item.defaultValueBits !== undefined ? item.defaultValueBits : item.valueBits, 60))
      }))
      .filter((item) => item.key && item.name && item.defaultValueBits > 0);
  }

  function valuableTypeByKey(key) {
    const catalog = valuableTypeCatalog();
    const wanted = normalizeSearch(key);
    return catalog.find((item) => normalizeSearch(item.key) === wanted || normalizeSearch(item.name) === wanted)
      || catalog.find((item) => item.key === 'kunst')
      || catalog[0]
      || { key: 'kunst', name: 'Verdisak', defaultValueBits: 60 };
  }

  function inferValuableType(source, base) {
    const explicit = clean(source && (source.valuableType || source.valuableTypeKey) || base && (base.valuableType || base.valuableTypeKey));
    if (explicit) return valuableTypeByKey(explicit);
    const text = normalizeSearch([
      source && source.name,
      source && source.category,
      base && base.name,
      base && base.category
    ].join(' '));
    return valuableTypeCatalog().find((item) => {
      const key = normalizeSearch(item.key);
      const name = normalizeSearch(item.name);
      return (key && text.includes(key)) || (name && text.includes(name));
    }) || valuableTypeByKey('');
  }

  function valuableTypeOptions(selectedKey) {
    const selected = valuableTypeByKey(selectedKey).key;
    return valuableTypeCatalog().map((item) => `<option value="${esc(item.key)}"${item.key === selected ? ' selected' : ''}>${esc(item.name)} (${esc(formatMoneyBits(item.defaultValueBits))})</option>`).join('');
  }

  function moneyUnitLabel(currency, count) {
    const name = clean(currency && currency.name || 'bit');
    if (Number(count) === 1) return name;
    if (/krone$/i.test(name)) return `${name}r`;
    return name;
  }

  function formatMoneyBits(bits) {
    let remaining = Math.max(0, Math.round(toNumber(bits, 0)));
    if (!remaining) return '0 bit';
    const denominations = currencyCatalog().slice().sort((a, b) => b.valueBits - a.valueBits);
    const parts = [];
    denominations.forEach((currency) => {
      const count = Math.floor(remaining / currency.valueBits);
      if (!count) return;
      remaining -= count * currency.valueBits;
      parts.push(`${count} ${moneyUnitLabel(currency, count)}`);
    });
    return parts.join(', ') || '0 bit';
  }

  function parseMoneyValue(value) {
    const raw = clean(value).toLowerCase();
    if (!raw || raw === '-') return { bits: 0, exact: false, reason: 'mangler verdi' };
    const unitValues = new Map();
    currencyCatalog().forEach((currency) => {
      unitValues.set(normalizeSearch(currency.key), currency.valueBits);
      unitValues.set(normalizeSearch(currency.name), currency.valueBits);
    });
    unitValues.set('bits', 1);
    unitValues.set('kroner', unitValues.get('krone') || 144);
    const inexact = /(\+|per\b|eller|mer\b|prisniv|kampanje|[x×]|[-–—])/.test(raw);
    let bits = 0;
    let found = false;
    raw.replace(/(\d+(?:[.,]\d+)?)\s*(dobbeltmark|halvmark|kroner|krone|skokk|mark|bits?|bit)\b/gi, (_match, amountText, unitText) => {
      const amount = Number(String(amountText).replace(',', '.')) || 0;
      const unit = normalizeSearch(unitText);
      const unitBits = unitValues.get(unit);
      if (unitBits) {
        bits += Math.round(amount * unitBits);
        found = true;
      }
      return _match;
    });
    if (!found) return { bits: 0, exact: false, reason: 'ukjent valør' };
    return { bits, exact: !inexact, reason: inexact ? 'omtrent eller variabel pris' : '' };
  }

  function startCapitalRule() {
    return Rules.startCapital && typeof Rules.startCapital === 'object' ? Rules.startCapital : null;
  }

  function startCapitalBits(pc) {
    const rule = startCapitalRule();
    const rank = Math.max(0, toInt(pc && pc.attributes && pc.attributes.rang, 1));
    if (!rule) return (currencyByKey('krone').valueBits || 144) + rank * (currencyByKey('mark').valueBits || 12) + 6;
    let bits = 0;
    (Array.isArray(rule.base) ? rule.base : []).forEach((entry) => {
      bits += Math.max(0, toNumber(entry.count, 0)) * currencyByKey(entry.currencyKey).valueBits;
    });
    if (rule.perRank) {
      bits += rank * Math.max(0, toNumber(rule.perRank.countPerRank, 0)) * currencyByKey(rule.perRank.currencyKey).valueBits;
    }
    return Math.max(0, Math.round(bits));
  }

  function startCapitalLabel(pc) {
    const rank = Math.max(0, toInt(pc && pc.attributes && pc.attributes.rang, 1));
    const parts = ['1 Krone'];
    if (rank > 0) parts.push(`${rank} ${moneyUnitLabel(currencyByKey('mark'), rank)}`);
    parts.push('6 Bit');
    return `${parts.join(', ')} (${formatMoneyBits(startCapitalBits(pc))})`;
  }

  function startCapitalStorageId(pc) {
    normalizeGear(pc);
    return firstStorageId(pc, true) || selectedGearStorageId(pc);
  }

  function applyStartCapital() {
    const pc = currentPc();
    normalizeGear(pc);
    pc.startCapital = normalizeStartCapital(pc.startCapital);
    if (pc.startCapital.applied) return setStatus(`Startkapital er allerede lagt inn: ${formatMoneyBits(pc.startCapital.bits)}.`);
    const bits = startCapitalBits(pc);
    const storageId = startCapitalStorageId(pc);
    addCurrencyBitsToStorage(pc, storageId, bits);
    pc.startCapital = {
      applied: true,
      appliedAt: nowText(),
      bits,
      storageId
    };
    addJournal(`Startkapital lagt inn: ${startCapitalLabel(pc)} i ${gearStorageName(pc, storageId)}.`, { type: 'gear', source: 'Utstyr' });
    markProfileDirty('Startkapital lagt inn.');
    render();
    setStatus(`Startkapital lagt inn: ${startCapitalLabel(pc)}.`);
  }

  function inferGearItemType(source, base) {
    const explicit = clean(source && source.itemType || base && base.itemType).toLowerCase();
    if (['gear', 'currency', 'valuable'].includes(explicit)) return explicit;
    if (clean(source && source.currencyKey || base && base.currencyKey)) return 'currency';
    const text = normalizeSearch([
      source && source.name,
      source && source.category,
      base && base.name,
      base && base.category
    ].join(' '));
    if (/\b(mynt|penger|bit|mark|skokk|krone)\b/.test(text)) return 'currency';
    if (/\b(verdisak|juvel|edelstein|gullbarre|solvbarre|sølvbarre)\b/.test(text)) return 'valuable';
    return 'gear';
  }

  function normalizeGearMoneyFields(item) {
    if (!item || typeof item !== 'object') return item;
    if (item.itemType === 'currency') {
      const currency = currencyByKey(item.currencyKey);
      item.currencyKey = currency.key;
      item.name = item.name && item.name !== 'Ny gjenstand' ? item.name : currency.name;
      item.category = item.category && item.category !== 'Utstyr' ? item.category : 'Penger';
      item.valueBits = currency.valueBits;
      item.price = formatMoneyBits(currency.valueBits);
      // Migrate the previous default without replacing custom coin weights.
      if (!item.load || item.load === 1 || Math.abs(item.load - 1 / 60) < 1e-12) item.load = CURRENCY_LOAD_PER_COIN;
      if (item.baseStats && (!item.baseStats.load || item.baseStats.load === 1 || Math.abs(item.baseStats.load - 1 / 60) < 1e-12)) {
        item.baseStats.load = CURRENCY_LOAD_PER_COIN;
      }
      item.active = false;
      item.skillKey = '';
    } else if (item.itemType === 'valuable') {
      const valuableType = inferValuableType(item, {});
      item.valuableType = valuableType.key;
      item.name = item.name && item.name !== 'Ny gjenstand' && item.name !== 'Verdisak' ? item.name : valuableType.name;
      item.category = item.category && item.category !== 'Utstyr' && item.category !== 'Verdisaker' ? item.category : valuableType.name;
      const parsed = parseMoneyValue(item.price);
      item.valueBits = Math.max(0, toInt(item.valueBits || parsed.bits || valuableType.defaultValueBits, valuableType.defaultValueBits));
      if (!item.price && item.valueBits) item.price = formatMoneyBits(item.valueBits);
      item.active = false;
      item.skillKey = '';
    } else {
      const parsed = parseMoneyValue(item.price);
      item.valueBits = Math.max(0, toInt(item.valueBits || (parsed.exact ? parsed.bits : 0), 0));
    }
    return item;
  }

  function gearMoneyUnitBits(item) {
    if (!item) return 0;
    if (item.itemType === 'currency') {
      const currency = currencyByKey(item.currencyKey);
      return currency ? currency.valueBits : 0;
    }
    if (item.itemType === 'valuable') return Math.max(0, toInt(item.valueBits, 0));
    const parsed = parseMoneyValue(item.price);
    return parsed.exact ? parsed.bits : 0;
  }

  function gearMoneyValueBits(item) {
    return Math.max(0, Math.round(gearMoneyUnitBits(item) * Math.max(0, toNumber(item && item.count, 1))));
  }

  function gearMoneyLabel(item) {
    const bits = gearMoneyValueBits(item);
    if (!bits) return '';
    return formatMoneyBits(bits);
  }

  function storageWealth(pc, storageId) {
    normalizeGear(pc);
    const rows = (pc.gear || []).filter((item) => item.storageId === storageId);
    const currencyBits = rows.filter((item) => item.itemType === 'currency').reduce((sum, item) => sum + gearMoneyValueBits(item), 0);
    const valuableBits = rows.filter((item) => item.itemType === 'valuable').reduce((sum, item) => sum + gearMoneyValueBits(item), 0);
    return { currencyBits, valuableBits, totalBits: currencyBits + valuableBits };
  }

  function currencyBreakdown(pc, storageId) {
    normalizeGear(pc);
    const rows = new Map();
    currencyCatalog().forEach((currency) => rows.set(currency.key, {
      key: currency.key,
      name: currency.name,
      unitBits: currency.valueBits,
      count: 0,
      valueBits: 0
    }));
    (pc.gear || []).forEach((item) => {
      if (item.itemType !== 'currency') return;
      if (storageId && item.storageId !== storageId) return;
      const currency = currencyByKey(item.currencyKey);
      if (!rows.has(currency.key)) rows.set(currency.key, { key: currency.key, name: currency.name, unitBits: currency.valueBits, count: 0, valueBits: 0 });
      const row = rows.get(currency.key);
      const count = Math.max(0, toNumber(item.count, 0));
      row.count += count;
      row.valueBits += Math.round(count * currency.valueBits);
    });
    return Array.from(rows.values()).filter((row) => row.count > 0 || row.valueBits > 0).sort((a, b) => b.unitBits - a.unitBits);
  }

  function valuableBreakdown(pc, storageId) {
    normalizeGear(pc);
    const rows = new Map();
    valuableTypeCatalog().forEach((type) => rows.set(type.key, {
      key: type.key,
      name: type.name,
      defaultValueBits: type.defaultValueBits,
      count: 0,
      valueBits: 0
    }));
    (pc.gear || []).forEach((item) => {
      if (item.itemType !== 'valuable') return;
      if (storageId && item.storageId !== storageId) return;
      const type = valuableTypeByKey(item.valuableType || item.category || item.name);
      if (!rows.has(type.key)) rows.set(type.key, { key: type.key, name: type.name, defaultValueBits: type.defaultValueBits, count: 0, valueBits: 0 });
      const row = rows.get(type.key);
      row.count += Math.max(0, toNumber(item.count, 0));
      row.valueBits += gearMoneyValueBits(item);
    });
    return Array.from(rows.values()).filter((row) => row.count > 0 || row.valueBits > 0).sort((a, b) => b.valueBits - a.valueBits || clean(a.name).localeCompare(clean(b.name), 'no'));
  }

  function storagePaymentOptions(pc, selectedStorageId) {
    normalizeGear(pc);
    return (pc.gearStorages || []).map((storage) => {
      const wealth = storageWealth(pc, storage.id);
      const selected = storage.id === selectedStorageId ? ' selected' : '';
      const value = wealth.totalBits ? ` - ${formatMoneyBits(wealth.totalBits)}` : '';
      return `<option value="${esc(storage.id)}"${selected}>${esc(storage.name)}${esc(value)}</option>`;
    }).join('');
  }

  function renderMoneyLedger(pc, activeStorageId) {
    const totalWealth = (pc.gearStorages || []).reduce((acc, storage) => {
      const wealth = storageWealth(pc, storage.id);
      acc.currencyBits += wealth.currencyBits;
      acc.valuableBits += wealth.valuableBits;
      acc.totalBits += wealth.totalBits;
      return acc;
    }, { currencyBits: 0, valuableBits: 0, totalBits: 0 });
    const coinBreakdown = currencyBreakdown(pc).map((row) => `<span class="t12-money-pill"><b>${esc(formatGearNumber(row.count))} ${esc(moneyUnitLabel(row, row.count))}</b><small>${esc(formatMoneyBits(row.valueBits))}</small></span>`).join('')
      || '<span class="t12-money-empty">Ingen mynter</span>';
    const valuableClassBreakdown = valuableBreakdown(pc).map((row) => `<span class="t12-money-pill"><b>${esc(row.name)}</b><small>${esc(formatGearNumber(row.count))} stk - ${esc(formatMoneyBits(row.valueBits))}</small></span>`).join('')
      || '<span class="t12-money-empty">Ingen verdisaker</span>';
    const rows = (pc.gearStorages || []).map((storage) => {
      const wealth = storageWealth(pc, storage.id);
      return `<tr>
        <td>${esc(storage.name)}${storage.carried ? ' (båret)' : ''}</td>
        <td>${esc(formatMoneyBits(wealth.currencyBits))}</td>
        <td>${esc(formatMoneyBits(wealth.valuableBits))}</td>
        <td>${esc(formatMoneyBits(wealth.totalBits))}</td>
      </tr>`;
    }).join('');
    const currencyOptions = currencyCatalog().map((currency) => `<option value="${esc(currency.key)}">${esc(currency.name)} (${esc(formatMoneyBits(currency.valueBits))})</option>`).join('');
    const valuableOptions = valuableTypeOptions('');
    return `
      <div class="t12-money-ledger">
        <div class="t12-carry-summary"><b>Penger og verdisaker</b><span>Bit er basisverdi. 1 mark = 12 bit, 1 skokk = 60 bit, 1 krone = 144 bit.</span></div>
        <div class="t12-money-overview">
          <span><b>${esc(formatMoneyBits(totalWealth.totalBits))}</b><small>Total verdi</small></span>
          <span><b>${esc(formatMoneyBits(totalWealth.currencyBits))}</b><small>Mynter</small></span>
          <span><b>${esc(formatMoneyBits(totalWealth.valuableBits))}</b><small>Verdisaker</small></span>
        </div>
        <div class="t12-money-breakdown">
          <section><h4>Myntklasser</h4><div>${coinBreakdown}</div></section>
          <section><h4>Verdisak-klasser</h4><div>${valuableClassBreakdown}</div></section>
        </div>
        <div class="t12-table-wrap">
          <table class="t12-table t12-money-table">
            <thead><tr><th>Lager</th><th>Mynter</th><th>Verdisaker</th><th>Sum</th></tr></thead>
            <tbody>${rows}</tbody>
            <tfoot><tr><th colspan="3">Total verdi</th><th>${esc(formatMoneyBits(totalWealth.totalBits))}</th></tr></tfoot>
          </table>
        </div>
        <div class="t12-money-tools">
          <label>Mynt<select data-money-currency-select>${currencyOptions}</select></label>
          <label>Antall<input type="number" min="1" step="1" data-money-count value="1"></label>
          <button type="button" data-action="add-money">Legg til mynt</button>
          <label>Verdisakstype<select data-valuable-type>${valuableOptions}</select></label>
          <label>Verdisak<input type="text" data-valuable-name placeholder="Navn eller beskrivelse"></label>
          <label>Verdi<input type="text" data-valuable-price placeholder="1 skokk"></label>
          <label>Antall<input type="number" min="1" step="1" data-valuable-count value="1"></label>
          <button type="button" data-action="add-valuable">Legg til verdisak</button>
          <label>Betal fra<select data-payment-storage-select>${storagePaymentOptions(pc, activeStorageId)}</select></label>
          <label class="t12-checkline"><input type="checkbox" data-payment-use-valuables> Bruk verdisaker ved behov</label>
        </div>
      </div>`;
  }

  function renderGearV2(pc) {
    normalizeGear(pc);
    const catalog = gearCatalog();
    const categories = ['all'].concat(Array.from(new Set(catalog.map((item) => item.category || 'Utstyr'))));
    const filtered = state.gearCategory === 'all' ? catalog : catalog.filter((item) => (item.category || 'Utstyr') === state.gearCategory);
    const activeStorageId = selectedGearStorageId(pc);
    const activeStorage = pc.gearStorages.find((storage) => storage.id === activeStorageId) || pc.gearStorages[0];
    const selected = selectedGearItem(pc);
    const load = carriedLoad(pc);
    const carriedRows = (pc.gear || []).filter((item) => isGearCarried(pc, item)).map((item) => `
      <tr>
        <td>${esc(item.name || '')}</td>
        <td>${esc(gearStorageName(pc, item.storageId))}</td>
        <td>${esc(item.count || 0)}</td>
        <td>${esc(gearUnitLoadLabel(item))}</td>
        <td>${esc(gearTotalLoadLabel(item))}</td>
        <td>${esc(gearMoneyLabel(item) || '-')}</td>
      </tr>`).join('') || '<tr><td colspan="6">Ingenting i b\u00e5rne lagre.</td></tr>';
    const listRows = (pc.gear || [])
      .filter((item) => item.storageId === activeStorageId)
      .map((item) => gearListRow(pc, item, selected && selected.instanceId === item.instanceId))
      .join('') || '<button type="button" class="t12-gear-row t12-gear-empty" disabled>Ingen utstyr i dette lageret.</button>';
    return `
      <section class="t12-gear t12-gear-manager">
        <div class="t12-section-head"><h2>Utstyr</h2><span class="${load.total > load.capacity ? 'bad' : 'ok'}">Last ${formatGearNumber(load.total)}/${formatGearNumber(load.capacity)} ${load.total > load.capacity ? 'Tynget' : 'Ubelastet'}</span></div>
        <div class="t12-gear-compendium-meta">${esc(equipmentCatalogMeta())}</div>
        <div class="t12-carry-ledger">
          <div class="t12-carry-summary"><b>Belastningsregnskap</b><span>Kun lagre markert som b\u00e5ret teller. I bruk styrer om utstyret kan brukes som aktivt utstyr.</span></div>
          <div class="t12-table-wrap">
            <table class="t12-table">
              <thead><tr><th>Gjenstand</th><th>Lager</th><th>Antall</th><th>Last/stk</th><th>Sum last</th><th>Verdi</th></tr></thead>
              <tbody>${carriedRows}</tbody>
              <tfoot><tr><th colspan="4">Sum b\u00e5ret</th><th>${esc(formatGearNumber(load.total))}</th><th>${esc(formatMoneyBits((pc.gear || []).filter((item) => isGearCarried(pc, item)).reduce((sum, item) => sum + gearMoneyValueBits(item), 0)))}</th></tr></tfoot>
            </table>
          </div>
        </div>
        ${renderMoneyLedger(pc, activeStorageId)}
        <div class="t12-gear-tools t12-gear-storage-tools">
          <label>Lager<select data-gear-storage-select>${pc.gearStorages.map((storage) => `<option value="${esc(storage.id)}"${storage.id === activeStorageId ? ' selected' : ''}>${esc(storage.name)}${storage.carried ? ' (b\u00e5ret)' : ''}</option>`).join('')}</select></label>
          <label class="t12-checkline"><input type="checkbox" data-gear-storage-carried="${esc(activeStorageId)}"${activeStorage && activeStorage.carried ? ' checked' : ''}> B\u00e5ret lager</label>
          <label class="t12-checkline"><input type="checkbox" data-gear-storage-portable="${esc(activeStorageId)}"${activeStorage && activeStorage.portable ? ' checked' : ''}${activeStorageId === 'baaret' ? ' disabled' : ''}> B\u00e6rbar beholder</label>
          <label>Nytt lager<input type="text" data-gear-new-storage placeholder="Sekk, hest, leir..."></label>
          <button type="button" data-action="add-gear-storage">Legg til lager</button>
          <button type="button" data-action="remove-gear-storage"${pc.gearStorages.length <= 1 ? ' disabled' : ''}>Slett lager</button>
        </div>
        <div class="t12-gear-tools t12-gear-add-tools">
          <label>Kategori<select data-state="gearCategory">${categories.map((cat) => `<option value="${esc(cat)}"${cat === state.gearCategory ? ' selected' : ''}>${cat === 'all' ? 'Alle kategorier' : esc(cat)}</option>`).join('')}</select></label>
          <label>Katalog<select id="gear-add-select" data-gear-catalog-select><option value="">Velg fra katalog...</option>${filtered.map((item) => `<option value="${esc(item.id)}">${esc(gearCatalogLabel(item))}</option>`).join('')}</select></label>
          <label>Hurtigvalg<input type="text" data-gear-quick-input list="t12-gear-catalog-list" placeholder="Skriv eller velg utstyr"></label>
          <datalist id="t12-gear-catalog-list">${filtered.map((item) => `<option value="${esc(item.name)}">${esc(gearCatalogLabel(item))}</option>`).join('')}</datalist>
          <button type="button" data-action="add-gear">Legg til</button>
          <button type="button" data-action="buy-gear">Kjøp</button>
          <button type="button" data-action="receive-gear">Motta</button>
          <button type="button" data-action="find-gear">Finn</button>
          <button type="button" data-action="add-custom-gear">Fri gjenstand</button>
        </div>
        <div class="t12-gear-layout">
          <div class="t12-gear-list" aria-label="Utstyr i valgt lager">${listRows}</div>
          ${renderGearDetail(pc, selected)}
        </div>
      </section>`;
  }

  function gearListRow(pc, item, selected) {
    const flags = [
      isGearCarried(pc, item) ? 'b\u00e5ret' : 'lagret',
      item.active ? 'i bruk' : '',
      item.broken ? '\u00f8delagt' : ''
    ].filter(Boolean).join(' / ');
    const valuableType = item.itemType === 'valuable' ? valuableTypeByKey(item.valuableType || item.category || item.name) : null;
    const stats = [
      item.itemType === 'currency' ? `Mynt ${formatMoneyBits(gearMoneyUnitBits(item))}/stk` : '',
      item.itemType === 'valuable' ? `Verdisak ${valuableType.name} - Verdi ${gearMoneyLabel(item) || formatMoneyBits(gearMoneyUnitBits(item))}` : '',
      item.itemType === 'gear' && item.price ? `Pris ${item.price}` : '',
      item.violence ? `Vold ${item.violence}` : '',
      item.armor ? `Vern ${item.armor}` : '',
      item.range ? `Rekkevidde ${item.range}` : '',
      item.skillKey ? `Ferdighet ${gearSkillName(item.skillKey)}` : '',
      `Last ${gearTotalLoadLabel(item)}`
    ].filter(Boolean).join(' - ');
    return `
      <button type="button" class="t12-gear-row${selected ? ' selected' : ''}${item.active ? ' active' : ''}${item.broken ? ' broken' : ''}" data-gear-item="${esc(item.instanceId)}">
        <b>${esc(item.name || 'Utstyr')}</b>
        <span>${esc(item.category || 'Utstyr')}</span>
        <small>${esc(flags)}${stats ? ` - ${esc(stats)}` : ''}</small>
      </button>`;
  }

  function renderGearDetail(pc, item) {
    if (!item) {
      return '<div class="t12-gear-detail"><h3>Ingen gjenstand valgt</h3><p>Legg til fra katalogen, opprett en fri gjenstand, eller velg utstyr i listen.</p></div>';
    }
    const storageOptions = (pc.gearStorages || []).map((storage) => `<option value="${esc(storage.id)}"${storage.id === item.storageId ? ' selected' : ''}>${esc(storage.name)}${storage.carried ? ' (b\u00e5ret)' : ''}</option>`).join('');
    const rangeOptions = GEAR_RANGE_OPTIONS.map((option) => `<option value="${esc(option)}"${(item.range || '') === option ? ' selected' : ''}>${esc(option || 'Ingen')}</option>`).join('');
    const skillOptions = gearSkillOptions(item.skillKey);
    const typeOptions = [
      ['gear', 'Utstyr'],
      ['currency', 'Mynt/penger'],
      ['valuable', 'Verdisak']
    ].map(([value, label]) => `<option value="${esc(value)}"${item.itemType === value ? ' selected' : ''}>${esc(label)}</option>`).join('');
    const currencyOptions = currencyCatalog().map((currency) => `<option value="${esc(currency.key)}"${item.currencyKey === currency.key ? ' selected' : ''}>${esc(currency.name)} (${esc(formatMoneyBits(currency.valueBits))})</option>`).join('');
    const valuableOptions = valuableTypeOptions(item.valuableType || item.category || item.name);
    const tagText = Array.isArray(item.tags) ? item.tags.join(', ') : clean(item.tags || '');
    const statusText = item.auditStatus ? auditStatusLabel(item.auditStatus) : (item.category || 'lokal');
    return `
      <div class="t12-gear-detail">
        <div class="t12-section-head"><h3>${esc(item.name || 'Utstyr')}</h3><span>${esc(statusText)}</span></div>
        <div class="t12-gear-detail-grid">
          <label>Type<select data-gear-edit="itemType">${typeOptions}</select></label>
          <label>Navn<input type="text" data-gear-edit="name" value="${esc(item.name || '')}"></label>
          <label>Kategori<input type="text" data-gear-edit="category" value="${esc(item.category || '')}"></label>
          <label>Antall<input type="number" min="0" step="1" data-gear-edit="count" value="${esc(item.count || 0)}"></label>
          <label>Lager<select data-gear-edit="storageId">${storageOptions}</select></label>
          <label class="t12-checkline"><input type="checkbox" data-gear-edit="active"${item.active ? ' checked' : ''}${isGearCarried(pc, item) ? '' : ' disabled'}> I bruk</label>
          <label>Valør<select data-gear-edit="currencyKey"${item.itemType === 'currency' ? '' : ' disabled'}>${currencyOptions}</select></label>
          <label>Verdisakstype<select data-gear-edit="valuableType"${item.itemType === 'valuable' ? '' : ' disabled'}>${valuableOptions}</select></label>
          <label>Verdi/stk (bit)<input type="number" min="0" step="1" data-gear-edit="valueBits" value="${esc(item.valueBits || 0)}"${item.itemType === 'currency' ? ' readonly' : ''}></label>
          <label>Ferdighet<select data-gear-edit="skillKey">${skillOptions}</select>${gearOriginalHint(item, 'skillKey')}</label>
          <label>Last<input type="number" min="0" step="0.25" data-gear-edit="load" value="${esc(formatGearNumber(item.load || 0))}">${item.loadApplicable === false ? '<small class="t12-gear-original">Kompendium: – (ikke bærbar)</small>' : gearOriginalHint(item, 'load')}</label>
          <label>Vold<input type="number" min="0" max="6" step="1" data-gear-edit="violence" value="${esc(item.violence || 0)}">${gearOriginalHint(item, 'violence')}</label>
          <label>Vern<input type="number" step="1" data-gear-edit="armor" value="${esc(item.armor || 0)}">${gearOriginalHint(item, 'armor')}</label>
          <label>Rekkevidde<select data-gear-edit="range">${rangeOptions}</select>${gearOriginalHint(item, 'range')}</label>
          <label>Kapasitet<input type="number" step="1" data-gear-edit="capacity" value="${esc(item.capacity || 0)}">${item.capacityText ? `<small class="t12-gear-original">${esc(item.capacityText)}</small>` : gearOriginalHint(item, 'capacity')}</label>
          <label>Pris<input type="text" data-gear-edit="price" value="${esc(item.price || '')}">${gearOriginalHint(item, 'price')}</label>
          <label>Tilgang<input type="text" data-gear-edit="availability" value="${esc(item.availability || '')}">${gearOriginalHint(item, 'availability')}</label>
          <label>Tags<input type="text" data-gear-edit="tags" value="${esc(tagText)}"></label>
        </div>
        <label class="t12-wide-field"><span>Regelnotat</span><textarea data-gear-edit="note" rows="3">${esc(item.note || '')}</textarea></label>
        <label class="t12-wide-field"><span>Egne notater</span><textarea data-gear-edit="notes" rows="4">${esc(item.notes || '')}</textarea></label>
        <div class="t12-gear-actions">
          <select data-gear-move-storage-select>${storageOptions}</select>
          <button type="button" data-action="move-selected-gear-storage">Flytt til lager</button>
          <button type="button" data-action="sell-gear">Selg</button>
          <button type="button" data-action="give-gear">Gi bort</button>
          <button type="button" data-action="lose-gear">Mist</button>
          <button type="button" data-action="remove-gear-item">Korriger/fjern uten logg</button>
        </div>
      </div>`;
  }

  function renderConflict(pc) {
    const initiativeLine = latestInitiativeSummaryLine();
    const actions = (Rules.actions || []).map((action) => `<button type="button" class="t12-card action" data-conflict-action="${esc(action.id)}"><b>${esc(action.name)}</b><span>${esc(action.roll)}</span><small>${esc(action.text)}</small></button>`).join('');
    const weapons = pc.gear.filter((item) => item.active && isGearCarried(pc, item) && (item.violence || item.armor)).map((item) => `<div class="t12-conflict-item"><b>${esc(item.name)}</b><span>${item.violence ? `Vold ${item.violence}` : ''}${item.armor ? ` Vern ${item.armor}` : ''}</span></div>`).join('');
    return `
      <section class="t12-conflict">
        <div class="t12-section-head"><h2>Konflikt</h2><span class="t12-inline-actions"><button type="button" data-action="roll-initiative">Rull initiativ</button></span></div>
        <div class="t12-paper-panel"><h3>Initiativ</h3><p>${initiativeLine ? esc(initiativeLine) : 'Ingen initiativresultater ennå.'}</p></div>
        <div class="t12-card-grid compact">${actions}</div>
        <div class="t12-paper-panel"><h3>Aktivt utstyr</h3>${weapons || '<p>Marker våpen/rustning som I bruk på Utstyr-siden.</p>'}</div>
      </section>`;
  }

  function renderConflictV2(pc) {
    const conflict = normalizeConflict(pc);
    const participants = conflict.participants || [];
    const assistant = normalizeConflictAssistant(conflict.assistant);
    conflict.assistant = assistant;
    const action = conflictActionByKey(assistant.actionKey);
    const actionOptions = conflictActionDefinitions().map((item) => `<option value="${esc(item.key)}"${item.key === action.key ? ' selected' : ''}>${esc(item.label)}</option>`).join('');
    const actorOptions = conflictParticipantOptions(participants, assistant.actorId, false);
    const targetOptions = conflictParticipantOptions(participants, assistant.targetId, true);
    const distanceOptions = ['Arm', 'N\u00e6r', 'Kort', 'Lang', 'Fjern'].map((value) => `<option value="${esc(value)}"${assistant.distance === value ? ' selected' : ''}>${esc(value)}</option>`).join('');
    const gearOptions = conflictGearOptions(pc, action).map((item) => `<option value="${esc(item.instanceId)}"${item.instanceId === assistant.gearId ? ' selected' : ''}>${esc(conflictGearLabel(item))}</option>`).join('');
    const armorOptions = conflictProtectionOptions(pc).map((item) => `<option value="${esc(item.instanceId)}"${item.instanceId === assistant.armorGearId ? ' selected' : ''}>${esc(conflictArmorLabel(item))}</option>`).join('');
    const plan = conflictAssistantPlan(pc, conflict, assistant);
    const rows = participants.map((entry) => `
      <tr class="${entry.id === conflict.selectedId ? 'selected' : ''}${isActiveInitiativeSource(entry.id) ? ' active-initiative' : ''}" data-conflict-select="${esc(entry.id)}">
        <td><input data-conflict-id="${esc(entry.id)}" data-conflict-field="name" value="${esc(entry.name)}"></td>
        <td><select data-conflict-id="${esc(entry.id)}" data-conflict-field="side">${['rollperson', 'venn', 'fiende', 'n\u00f8ytral'].map((value) => `<option value="${esc(value)}"${entry.side === value ? ' selected' : ''}>${esc(value)}</option>`).join('')}</select></td>
        <td><input type="number" data-conflict-id="${esc(entry.id)}" data-conflict-field="initiative" value="${esc(entry.initiative)}"></td>
        <td><input type="number" data-conflict-id="${esc(entry.id)}" data-conflict-field="modifier" value="${esc(entry.modifier)}" placeholder="0"></td>
        <td><select data-conflict-id="${esc(entry.id)}" data-conflict-field="zone">${['Arm', 'N\u00e6r', 'Kort', 'Lang', 'Fjern'].map((value) => `<option value="${esc(value)}"${entry.zone === value ? ' selected' : ''}>${esc(value)}</option>`).join('')}</select></td>
        <td><input data-conflict-id="${esc(entry.id)}" data-conflict-field="harm" value="${esc(entry.harm)}" placeholder="Pust/Blod"></td>
        <td><input data-conflict-id="${esc(entry.id)}" data-conflict-field="conditions" value="${esc(entry.conditions)}" placeholder="Nede, presset..."></td>
        <td><input data-conflict-id="${esc(entry.id)}" data-conflict-field="weapon" value="${esc(entry.weapon)}"></td>
        <td><input data-conflict-id="${esc(entry.id)}" data-conflict-field="armor" value="${esc(entry.armor)}"></td>
        <td><button type="button" data-action="conflict-remove" data-conflict-id="${esc(entry.id)}">Fjern</button></td>
      </tr>`).join('');
    return `
      <section class="t12-conflict t12-conflict-v2">
        <div class="t12-section-head"><h2>Konflikt</h2><span class="t12-inline-actions"><button type="button" data-action="conflict-add-active">Legg til RP</button><button type="button" data-action="conflict-add">Ny deltager</button><button type="button" data-action="roll-initiative">Rull initiativ</button></span></div>
        ${renderInitiativeTrackerPanel(pc, conflict)}
        <div class="t12-conflict-layout">
          <section class="t12-conflict-assistant">
            <div class="t12-section-head"><h3>Konfliktassistent</h3><span>${esc(action.skillName || action.roll || '')}</span></div>
            <div class="t12-conflict-assist-grid">
              <label>Handling<select data-conflict-assist-field="actionKey">${actionOptions}</select></label>
              <label>Akt\u00f8r<select data-conflict-assist-field="actorId">${actorOptions || '<option value="">Legg til deltager f\u00f8rst</option>'}</select></label>
              <label>M\u00e5l<select data-conflict-assist-field="targetId">${targetOptions}</select></label>
              <label>Avstand<select data-conflict-assist-field="distance">${distanceOptions}</select></label>
              <label>V\u00e5pen/pryl<select data-conflict-assist-field="gearId"><option value="">Ingen valgt</option>${gearOptions}</select></label>
              <label>Skydd<select data-conflict-assist-field="armorGearId"><option value="">Manuelt/ingen</option>${armorOptions}</select></label>
              <label>Vold<input type="number" min="0" max="6" step="1" data-conflict-assist-field="damage" value="${esc(assistant.damage)}" placeholder="v\u00e5pen"></label>
              <label>Ekstra suksesser<input type="number" min="0" step="1" data-conflict-assist-field="extraSuccesses" value="${esc(assistant.extraSuccesses)}" placeholder="+skade"></label>
              <label>Skydd absorberer<input type="number" min="0" step="1" data-conflict-assist-field="armorSuccesses" value="${esc(assistant.armorSuccesses)}"></label>
              <label>Tilstand<input data-conflict-assist-field="conditions" value="${esc(assistant.conditions)}" placeholder="Nede, presset..."></label>
              <label class="t12-wide-field">Notat<input data-conflict-assist-field="note" value="${esc(assistant.note)}"></label>
            </div>
            ${renderConflictPlan(plan)}
            <div class="t12-conflict-actions">
              <button type="button" data-action="conflict-roll-action"${plan.skillKey ? '' : ' disabled'}>Sl\u00e5 handling</button>
              <button type="button" data-action="conflict-log-action">Logg handling</button>
              <button type="button" data-action="conflict-log-damage">Logg skade/skydd</button>
              <button type="button" data-action="conflict-sort"${participants.length ? '' : ' disabled'}>Sorter initiativ</button>
              <button type="button" data-action="conflict-clear"${participants.length ? '' : ' disabled'}>Rydd konflikt</button>
            </div>
          </section>
          <section class="t12-conflict-participants">
            <div class="t12-section-head"><h3>Deltagere</h3><span>${participants.length} i konflikt</span></div>
            <div class="t12-paper-panel"><b>Initiativ</b><p>${esc(initiativeSummaryLine(conflict) || 'Ingen initiativresultater enn\u00e5.')}</p></div>
            <div class="t12-table-wrap">
              <table class="t12-table t12-conflict-table">
                <thead><tr><th>Navn</th><th>Side</th><th>Init</th><th>Mod</th><th>Sone</th><th>Skade</th><th>Tilstand</th><th>V\u00e5pen</th><th>Skydd</th><th></th></tr></thead>
                <tbody>${rows || '<tr><td colspan="10">Legg til rollpersonen eller en fri deltager.</td></tr>'}</tbody>
              </table>
            </div>
          </section>
        </div>
      </section>`;
  }

  function renderConflictPlan(plan) {
    const rows = [
      ['Slag', plan.rollLabel || '-'],
      ['Skade', plan.damageText || '-'],
      ['Skydd', plan.armorText || '-'],
      ['Effekt', plan.effectText || '-']
    ].map(([label, value]) => `<div><b>${esc(label)}</b><span>${esc(value)}</span></div>`).join('');
    return `<div class="t12-conflict-plan">${rows}</div>`;
  }

  function renderInitiativeTrackerPanel(pc, conflict) {
    const canControl = canControlInitiative();
    const tracker = state.initiativeTracker
      ? normalizeInitiativeTracker(state.initiativeTracker)
      : (canControl ? initiativeTrackerFromConflict(conflict, null) : normalizeInitiativeTracker({ entries: [] }));
    if (state.hideInitiativeTrackerPanel) {
      return `<section class="t12-initiative-tracker t12-initiative-tracker-collapsed">
        <button type="button" data-action="initiative-open-panel">Vis initiativrekkefølge</button>
      </section>`;
    }
    const active = tracker.currentEntryId ? initiativeEntryById(tracker.entries, tracker.currentEntryId) : null;
    const ownActive = isOwnInitiativeEntry(active, pc);
    const rows = tracker.entries.map((entry) => {
      const activeClass = entry.id === tracker.currentEntryId ? ' active' : '';
      const ownClass = isOwnInitiativeEntry(entry, pc) ? ' own' : '';
      const acted = entry.acted ? ' acted' : '';
      const initiative = clean(entry.initiative) || '';
      const meta = [entry.kind, entry.side, entry.ownerLogin ? `eier ${entry.ownerLogin}` : ''].filter(Boolean).join(' / ');
      return `<button type="button" class="t12-initiative-entry${activeClass}${ownClass}${acted}" data-action="initiative-set-current" data-initiative-entry-id="${esc(entry.id)}"${canControl ? '' : ' disabled'}>
        ${renderInitiativePositionDial(initiative, `Initiativ ${entry.name}`)}<span>${esc(entry.name)}</span><small>${esc(meta || 'initiativ')}</small>
      </button>`;
    }).join('');
    const gmControls = canControl ? `
      <div class="t12-initiative-controls">
        <button type="button" data-action="initiative-sync-conflict">Bygg fra konflikt</button>
        <button type="button" data-action="initiative-roll-selected">Rull valgt</button>
        <button type="button" data-action="initiative-roll-npcs">Rull SLP uten init</button>
        <button type="button" data-action="initiative-roll-all-npcs">Rull alle SLP/monster</button>
        <button type="button" data-action="initiative-new-round">Ny runde</button>
        <button type="button" data-action="initiative-prev"${tracker.entries.length ? '' : ' disabled'}>Forrige</button>
        <button type="button" data-action="initiative-next"${tracker.entries.length ? '' : ' disabled'}>Neste</button>
        <button type="button" data-action="initiative-toggle-turn-all">${tracker.showTurnBannerForGm !== false && tracker.showTurnBannerForPlayers !== false ? 'Skjul tur-boks' : 'Vis tur-boks'}</button>
        <button type="button" data-action="initiative-resync">Resync</button>
      </div>` : '';
    const status = active
      ? `${ownActive ? 'DIN TUR: ' : 'Aktiv: '}${active.name}`
      : (tracker.entries.length ? 'Ingen aktiv tur valgt.' : 'Ingen initiativ mottatt enn\u00e5. Rull Initiativ p\u00e5 FORMULAR for \u00e5 sende din verdi automatisk.');
    const activeDial = active ? renderInitiativePositionDial(clean(active.initiative) || tracker.currentTick, `Initiativ ${active.name}`, 't12-initiative-status-dial') : '';
    const tickDial = tracker.currentTick ? renderInitiativePositionDial(tracker.currentTick, 'Aktiv initiativposisjon', 't12-initiative-current-dial') : '';
    return `<section class="t12-initiative-tracker${ownActive ? ' own-turn' : ''}">
      <div class="t12-section-head"><h3>Initiativtracker</h3><span class="t12-initiative-round-label">Runde ${esc(tracker.round)}${tickDial}</span><button type="button" data-action="initiative-close-panel">Lukk</button></div>
      <div class="t12-initiative-status">${activeDial}<span>${esc(status)}</span></div>
      ${gmControls}
      <div class="t12-initiative-list">${rows || '<p>Legg deltagere i konfliktlisten og bygg tracker.</p>'}</div>
    </section>`;
  }

  function isActiveInitiativeSource(sourceId) {
    const active = activeInitiativeEntry();
    return !!active && clean(active.sourceId || active.id) === clean(sourceId);
  }

  function normalizeConflict(pc) {
    if (!pc.conflict || typeof pc.conflict !== 'object') pc.conflict = {};
    pc.conflict.participants = Array.isArray(pc.conflict.participants) ? pc.conflict.participants.map(normalizeConflictParticipant).filter(Boolean) : [];
    pc.conflict.selectedId = clean(pc.conflict.selectedId || '');
    pc.conflict.assistant = normalizeConflictAssistant(pc.conflict.assistant);
    if (pc.conflict.selectedId && !pc.conflict.participants.some((item) => item.id === pc.conflict.selectedId)) pc.conflict.selectedId = '';
    return pc.conflict;
  }

  function normalizeInitiativeTracker(source) {
    const raw = source && typeof source === 'object' ? source : {};
    const entries = Array.isArray(raw.entries) ? raw.entries.map(normalizeInitiativeEntry).filter(Boolean) : [];
    const tracker = {
      encounterId: clean(raw.encounterId || '') || uid('encounter'),
      sequence: Math.max(0, toInt(raw.sequence, 0)),
      round: Math.max(1, toInt(raw.round, 1)),
      currentTick: Math.max(0, Math.min(12, toInt(raw.currentTick, 0))),
      currentEntryId: clean(raw.currentEntryId || ''),
      entries,
      controllerLogin: clean(raw.controllerLogin || ''),
      showTurnBannerForPlayers: raw.showTurnBannerForPlayers !== false,
      showTurnBannerForGm: raw.showTurnBannerForGm !== false,
      updatedAt: Math.max(0, toInt(raw.updatedAt, 0))
    };
    const current = tracker.currentEntryId ? initiativeEntryById(tracker.entries, tracker.currentEntryId) : null;
    if (current) tracker.currentEntryId = current.id;
    else if (tracker.currentEntryId) tracker.currentEntryId = '';
    tracker.currentTick = current ? Math.max(1, Math.min(12, toInt(current.initiative, tracker.currentTick || 1))) : tracker.currentTick;
    return tracker;
  }

  function normalizeInitiativeEntry(entry) {
    if (!entry || typeof entry !== 'object') return null;
    const id = clean(entry.id || entry.sourceId || '') || uid('init');
    return {
      id,
      sourceId: clean(entry.sourceId || id),
      rollId: clean(entry.rollId || ''),
      name: clean(entry.name || 'Deltager'),
      kind: normalizeInitiativeKind(entry.kind || entry.sourceType || ''),
      ownerLogin: clean(entry.ownerLogin || entry.loginUsername || ''),
      side: clean(entry.side || 'nøytral'),
      initiative: clean(entry.initiative || ''),
      die: clean(entry.die || ''),
      modifier: clean(entry.modifier || ''),
      attributeKey: clean(entry.attributeKey || ''),
      attributeName: clean(entry.attributeName || ''),
      acted: !!entry.acted,
      source: clean(entry.source || ''),
      updatedAt: Math.max(0, toInt(entry.updatedAt, 0)),
      serverBootId: clean(entry.serverBootId || ''),
      serverSequence: Math.max(0, toInt(entry.serverSequence, 0)),
      serverTimeMs: Math.max(0, toInt(entry.serverTimeMs, 0))
    };
  }

  function normalizeInitiativeKind(value) {
    const key = clean(value).toLowerCase();
    if (key === 'pc' || key === 'rp' || key === 'rollperson') return 'pc';
    if (key === 'monster') return 'monster';
    if (key === 'slp' || key === 'npc') return 'slp';
    return 'custom';
  }

  function currentInitiativeTracker() {
    state.initiativeTracker = normalizeInitiativeTracker(state.initiativeTracker || {});
    return state.initiativeTracker;
  }

  function initiativeEntryById(entries, id) {
    const key = clean(id);
    if (!key) return null;
    return (entries || []).find((entry) => entry.id === key || entry.sourceId === key) || null;
  }

  function currentUserLogin() {
    return clean(state.user && (state.user.username || state.user.loginUsername || state.user.displayName));
  }

  function initiativeEntryFromConflict(entry) {
    const item = normalizeConflictParticipant(entry);
    const side = clean(item.side).toLowerCase();
    const kind = item.kind || (side === 'rollperson' || side === 'venn' ? 'pc' : (side === 'fiende' ? 'monster' : 'slp'));
    return normalizeInitiativeEntry({
      id: item.id,
      sourceId: item.id,
      name: item.name,
      kind,
      ownerLogin: item.ownerLogin,
      side: item.side,
      initiative: item.initiative,
      die: item.die,
      modifier: item.modifier,
      source: 'conflict'
    });
  }

  function sortInitiativeEntries(entries) {
    return (entries || []).slice().sort((a, b) => {
      const ai = clean(a.initiative) === '' ? -999 : toInt(a.initiative, -999);
      const bi = clean(b.initiative) === '' ? -999 : toInt(b.initiative, -999);
      if (bi !== ai) return bi - ai;
      return clean(a.name).localeCompare(clean(b.name), 'no');
    });
  }

  function stepInitiativeTracker(source, direction) {
    const tracker = normalizeInitiativeTracker(source || {});
    tracker.entries = sortInitiativeEntries(tracker.entries);
    if (!tracker.entries.length) return tracker;
    let index = tracker.entries.findIndex((entry) => entry.id === tracker.currentEntryId || entry.sourceId === tracker.currentEntryId);
    if (index < 0) index = direction > 0 ? -1 : 0;
    const previous = tracker.entries[index];
    if (previous && direction > 0) previous.acted = true;
    index += direction > 0 ? 1 : -1;
    if (index >= tracker.entries.length) {
      tracker.round += 1;
      tracker.entries.forEach((entry) => { entry.acted = false; });
      index = 0;
    } else if (index < 0) {
      index = tracker.entries.length - 1;
    }
    const active = tracker.entries[index];
    tracker.currentEntryId = active.id;
    tracker.currentTick = Math.max(1, Math.min(12, toInt(active.initiative, tracker.currentTick || 1)));
    return normalizeInitiativeTracker(tracker);
  }

  function initiativeTrackerFromConflict(conflict, existing) {
    const previous = normalizeInitiativeTracker(existing || state.initiativeTracker || {});
    const previousBySource = new Map(previous.entries.map((entry) => [entry.sourceId || entry.id, entry]));
    const entries = (conflict.participants || []).map((participant) => {
      const next = initiativeEntryFromConflict(participant);
      const old = previousBySource.get(next.sourceId);
      if (old) {
        next.acted = !!old.acted;
        if (!next.initiative && old.initiative) next.initiative = old.initiative;
        if (!next.die && old.die) next.die = old.die;
        if (!next.modifier && old.modifier) next.modifier = old.modifier;
      }
      return next;
    });
    const sorted = sortInitiativeEntries(entries);
    const current = initiativeEntryById(sorted, previous.currentEntryId);
    const currentId = current ? current.id : (sorted[0] && sorted[0].id || '');
    return normalizeInitiativeTracker({
      encounterId: previous.encounterId,
      sequence: previous.sequence,
      round: previous.round,
      currentEntryId: currentId,
      entries: sorted,
      controllerLogin: previous.controllerLogin,
      showTurnBannerForPlayers: previous.showTurnBannerForPlayers,
      showTurnBannerForGm: previous.showTurnBannerForGm,
      updatedAt: previous.updatedAt
    });
  }

  function activeInitiativeEntry() {
    const tracker = state.initiativeTracker ? normalizeInitiativeTracker(state.initiativeTracker) : null;
    if (!tracker || !tracker.currentEntryId) return null;
    return initiativeEntryById(tracker.entries, tracker.currentEntryId);
  }

  function isOwnInitiativeEntry(entry, pc) {
    if (!entry) return false;
    const login = currentUserLogin().toLowerCase();
    if (login && clean(entry.ownerLogin).toLowerCase() === login) return true;
    return clean(entry.name).toLowerCase() === clean(pc && pc.name).toLowerCase();
  }

  function isOwnConflictParticipant(entry, pc) {
    if (!entry) return false;
    const login = currentUserLogin().toLowerCase();
    const owner = clean(entry.ownerLogin || '').toLowerCase();
    if (login && owner && owner === login) return true;
    const pcName = normalizeSearch(pc && pc.name || '');
    return !!pcName && normalizeSearch(entry.name) === pcName;
  }

  function clearInitiativeTrackerEntries(scope) {
    const tracker = state.initiativeTracker ? normalizeInitiativeTracker(state.initiativeTracker) : null;
    if (!tracker) return false;
    const clearAll = scope === 'all' && canControlInitiative();
    const before = tracker.entries.length;
    if (clearAll) {
      tracker.entries = [];
    } else {
      const pc = currentPc();
      tracker.entries = tracker.entries.filter((entry) => !isOwnInitiativeEntry(entry, pc));
    }
    if (tracker.entries.length === before) return false;
    tracker.entries = sortInitiativeEntries(tracker.entries).map((entry) => Object.assign(entry, { acted: false }));
    if (!tracker.entries.some((entry) => entry.id === tracker.currentEntryId || entry.sourceId === tracker.currentEntryId)) {
      tracker.currentEntryId = tracker.entries[0] && tracker.entries[0].id || '';
    }
    const active = tracker.currentEntryId ? initiativeEntryById(tracker.entries, tracker.currentEntryId) : null;
    tracker.currentTick = active ? Math.max(1, Math.min(12, toInt(active.initiative, 0))) : 0;
    if (!tracker.entries.length) tracker.round = 1;
    tracker.updatedAt = sharedClockNow();
    state.initiativeTracker = normalizeInitiativeTracker(tracker);
    return true;
  }

  function normalizeConflictParticipant(entry) {
    if (!entry || typeof entry !== 'object') return null;
    return {
      id: clean(entry.id) || uid('conflict'),
      sourceId: clean(entry.sourceId || ''),
      name: clean(entry.name || 'Deltager'),
      kind: normalizeInitiativeKind(entry.kind || (entry.side === 'rollperson' || entry.side === 'venn' ? 'pc' : (entry.side === 'fiende' ? 'monster' : 'slp'))),
      ownerLogin: clean(entry.ownerLogin || entry.loginUsername || ''),
      side: clean(entry.side || 'n\u00f8ytral'),
      initiative: entry.initiative === undefined || entry.initiative === null ? '' : clean(entry.initiative),
      die: entry.die === undefined || entry.die === null ? '' : clean(entry.die),
      modifier: entry.modifier === undefined || entry.modifier === null ? '' : clean(entry.modifier),
      zone: clean(entry.zone || 'N\u00e6r'),
      harm: clean(entry.harm || entry.trauma || ''),
      conditions: clean(entry.conditions || ''),
      weapon: clean(entry.weapon || ''),
      armor: clean(entry.armor || ''),
      note: clean(entry.note || '')
    };
  }

  function normalizeConflictAssistant(source) {
    const raw = source && typeof source === 'object' ? source : {};
    const action = conflictActionByKey(raw.actionKey || raw.action || 'angrip');
    return {
      actionKey: action.key,
      actorId: clean(raw.actorId || ''),
      targetId: clean(raw.targetId || ''),
      gearId: clean(raw.gearId || ''),
      armorGearId: clean(raw.armorGearId || ''),
      distance: clean(raw.distance || action.distance || 'N\u00e6r'),
      damage: clean(raw.damage || ''),
      extraSuccesses: clean(raw.extraSuccesses || ''),
      armorSuccesses: clean(raw.armorSuccesses || ''),
      conditions: clean(raw.conditions || ''),
      note: clean(raw.note || '')
    };
  }

  function conflictActionDefinitions() {
    const map = {
      angrip: { skillKey: 'strid', distance: 'N\u00e6r' },
      manover: { skillKey: 'strid', distance: 'N\u00e6r' },
      'hold-vakt': { skillKey: '', distance: 'N\u00e6r' },
      'trekk-pusten': { skillKey: '', distance: 'N\u00e6r' },
      trolldom: { skillKey: 'mysterier', distance: 'Kort' },
      beredskap: { skillKey: '', distance: 'N\u00e6r' }
    };
    return (Rules.actions || []).map((action) => {
      const key = action.id || action.key;
      const def = map[key] || {};
      return {
        key,
        label: action.name || key,
        roll: action.roll || '',
        text: action.text || '',
        skillKey: def.skillKey || skillKeyFromRollText(action.roll || ''),
        distance: def.distance || 'N\u00e6r'
      };
    });
  }

  function skillKeyFromRollText(text) {
    const normalized = normalizeSearch(text);
    const found = Engine.SKILLS.find((skill) => normalized.includes(normalizeSearch(skill.name)) || normalized.includes(normalizeSearch(skill.key)));
    return found && found.key || '';
  }

  function conflictActionByKey(key) {
    return conflictActionDefinitions().find((item) => item.key === key) || conflictActionDefinitions()[0] || { key: 'angrip', label: 'Angrip', skillKey: 'strid', distance: 'N\u00e6r', text: '' };
  }

  function conflictParticipantOptions(participants, selectedId, includeNone) {
    const rows = includeNone ? ['<option value="">Ingen valgt</option>'] : [];
    return rows.concat((participants || []).map((entry) => `<option value="${esc(entry.id)}"${entry.id === selectedId ? ' selected' : ''}>${esc(entry.name || 'Deltager')}</option>`)).join('');
  }

  function conflictGearOptions(pc, action) {
    const skillKey = action && action.skillKey || '';
    return (pc.gear || []).filter((item) => item.active && isGearCarried(pc, item) && (item.violence || item.range || /v\u00e5pen|vapen|bue|sverd|dolk|spyd|pil|bue|skjold/i.test(`${item.category || ''} ${item.name || ''} ${item.tags || ''}`)))
      .sort((a, b) => {
        const scoreA = conflictGearScore(a, skillKey);
        const scoreB = conflictGearScore(b, skillKey);
        if (scoreB !== scoreA) return scoreB - scoreA;
        return clean(a.name).localeCompare(clean(b.name), 'no');
      });
  }

  function conflictProtectionOptions(pc) {
    return (pc.gear || []).filter((item) => item.active && isGearCarried(pc, item) && (item.armor || /rustning|skydd|skjold|hjelm|vern/i.test(`${item.category || ''} ${item.name || ''} ${item.tags || ''}`)))
      .sort((a, b) => clean(a.name).localeCompare(clean(b.name), 'no'));
  }

  function conflictGearScore(item, skillKey) {
    let score = 0;
    if (item.violence) score += 4;
    if (item.range) score += 2;
    const text = normalizeSearch(`${item.category || ''} ${item.name || ''} ${item.tags || ''}`);
    if (skillKey === 'strid' && /vapen|vapen|sverd|dolk|spyd|bue|pil|skjold/.test(text)) score += 3;
    return score;
  }

  function conflictGearLabel(item) {
    return [item.name, item.violence ? `Vold ${item.violence}` : '', item.range ? `Rekke ${item.range}` : '', item.armor ? `Vern ${item.armor}` : ''].filter(Boolean).join(' / ');
  }

  function conflictArmorLabel(item) {
    return [item.name, item.armor ? `Vern ${item.armor}` : '', item.note || ''].filter(Boolean).join(' / ');
  }

  function finalViolence(base, extra) {
    const total = Math.max(0, toInt(base, 0)) + Math.max(0, toInt(extra, 0));
    return total ? Math.min(6, Math.max(1, total)) : 0;
  }

  function isBlowpipeGear(gear) {
    return !!gear && (clean(gear.catalogId || gear.id) === 'blaseror' || normalizeSearch(gear.name) === 'blaseror');
  }

  function conflictAssistantPlan(pc, conflict, assistant) {
    const action = conflictActionByKey(assistant.actionKey);
    const skill = Engine.SKILLS.find((item) => item.key === action.skillKey);
    const actor = (conflict.participants || []).find((item) => item.id === assistant.actorId) || null;
    const target = (conflict.participants || []).find((item) => item.id === assistant.targetId) || null;
    const gear = (pc.gear || []).find((item) => item.instanceId === assistant.gearId) || null;
    const armorGear = (pc.gear || []).find((item) => item.instanceId === assistant.armorGearId) || null;
    const damage = Math.max(0, toInt(assistant.damage, gear && gear.violence || 0));
    const extra = Math.max(0, toInt(assistant.extraSuccesses, 0));
    const armor = Math.max(0, toInt(assistant.armorSuccesses, armorGear && armorGear.armor || 0));
    const blowpipe = isBlowpipeGear(gear);
    const violence = blowpipe ? 0 : finalViolence(damage, extra);
    const net = Math.max(0, violence - armor);
    return {
      action,
      skillKey: skill && skill.key || '',
      rollLabel: skill ? `${Engine.attributeName(skill.attribute)} + ${skill.name}` : (action.roll || 'Ingen automatisk slag'),
      actorName: actor && actor.name || currentPc().name,
      targetName: target && target.name || '',
      damageText: blowpipe
        ? 'Blåserør gjør ingen direkte skade og kan ikke få +Vold'
        : (damage || extra ? `${damage}+${extra} = ${violence}${damage + extra > 6 ? ' (maks 6)' : ''}` : 'ingen skade satt'),
      armorText: armorGear ? `${armorGear.name}: ${armor}` : (armor ? String(armor) : 'ingen skydd valgt'),
      effectText: net ? `${net} etter skydd${target ? ` mot ${target.name}` : ''}` : (action.text || assistant.conditions || 'Logg handlingen uten skade'),
      summary: `${actor && actor.name || currentPc().name}: ${action.label}${target ? ` mot ${target.name}` : ''}${gear ? ` med ${gear.name}` : ''}${assistant.distance ? ` (${assistant.distance})` : ''}.`
    };
  }

  function conflictInitiativeLine(conflict) {
    return (conflict.participants || [])
      .filter((entry) => clean(entry.initiative) !== '')
      .slice()
      .sort((a, b) => toInt(b.initiative, -999) - toInt(a.initiative, -999))
      .map((entry) => `${entry.name} ${entry.initiative}`)
      .join(' | ');
  }

  function addConflictParticipant(kind) {
    const pc = currentPc();
    const conflict = normalizeConflict(pc);
    const isActive = kind === 'active';
    const weapon = (pc.gear || []).find((item) => item.active && isGearCarried(pc, item) && item.violence);
    const armor = (pc.gear || []).find((item) => item.active && isGearCarried(pc, item) && item.armor);
    const participant = normalizeConflictParticipant({
      id: uid('conflict'),
      name: isActive ? pc.name : 'Ny deltager',
      kind: isActive ? 'pc' : 'custom',
      ownerLogin: isActive ? currentUserLogin() : '',
      side: isActive ? 'rollperson' : 'n\u00f8ytral',
      modifier: isActive ? toInt(pc.attributes.list, 1) : '',
      zone: 'N\u00e6r',
      weapon: isActive && weapon ? weapon.name : '',
      armor: isActive && armor ? armor.name : '',
      harm: isActive ? `Pust ${pc.resources.pust}, Blod ${pc.resources.blod}` : '',
      conditions: ''
    });
    conflict.participants.push(participant);
    conflict.selectedId = participant.id;
    if (!conflict.assistant.actorId) conflict.assistant.actorId = participant.id;
    markProfileDirty('Konfliktdeltager lagt til.');
    render();
  }

  function removeConflictParticipant(id) {
    const pc = currentPc();
    const conflict = normalizeConflict(pc);
    const before = conflict.participants.length;
    conflict.participants = conflict.participants.filter((entry) => entry.id !== id);
    if (conflict.selectedId === id) conflict.selectedId = conflict.participants[0] && conflict.participants[0].id || '';
    if (conflict.assistant.actorId === id) conflict.assistant.actorId = '';
    if (conflict.assistant.targetId === id) conflict.assistant.targetId = '';
    if (before !== conflict.participants.length) {
      markProfileDirty('Konfliktdeltager fjernet.');
      render();
    }
  }

  function clearConflictParticipants() {
    const pc = currentPc();
    const conflict = normalizeConflict(pc);
    if (!conflict.participants.length) return;
    if (!window.confirm('Rydd konfliktpanelet?')) return;
    conflict.participants = [];
    conflict.selectedId = '';
    conflict.assistant.actorId = '';
    conflict.assistant.targetId = '';
    state.initiativeTracker = normalizeInitiativeTracker({ entries: [], sequence: state.initiativeTracker ? state.initiativeTracker.sequence : 0 });
    markProfileDirty('Konflikt ryddet.');
    render();
    if (canControlInitiative()) publishInitiativeTracker('konflikt ryddet');
  }

  function clearConflictInitiativeValues(scope) {
    const pc = currentPc();
    const conflict = normalizeConflict(pc);
    if (!conflict.participants.length) return false;
    const clearAll = scope === 'all' && canControlInitiative();
    let changed = false;
    conflict.participants.forEach((participant) => {
      const shouldClear = clearAll || isOwnConflictParticipant(participant, pc);
      if (!shouldClear) return;
      if (participant.initiative || participant.die) changed = true;
      participant.initiative = '';
      participant.die = '';
      participant.acted = false;
    });
    return changed;
  }

  function sortConflictParticipants() {
    const pc = currentPc();
    const conflict = normalizeConflict(pc);
    conflict.participants.sort((a, b) => {
      const ai = clean(a.initiative) === '' ? -999 : toInt(a.initiative, -999);
      const bi = clean(b.initiative) === '' ? -999 : toInt(b.initiative, -999);
      if (bi !== ai) return bi - ai;
      return clean(a.name).localeCompare(clean(b.name), 'no');
    });
    markProfileDirty('Konflikt sortert.');
    render();
  }

  function syncLocalInitiativeTrackerFromConflict() {
    const pc = currentPc();
    state.initiativeTracker = initiativeTrackerFromConflict(normalizeConflict(pc), state.initiativeTracker);
    persistSoon();
    return state.initiativeTracker;
  }

  function publishInitiativeTracker(reason) {
    if (!canControlInitiative()) {
      setStatus('Bare spill-GM kan styre delt initiativtracker.');
      return Promise.resolve(false);
    }
    const tracker = normalizeInitiativeTracker(state.initiativeTracker || initiativeTrackerFromConflict(normalizeConflict(currentPc()), null));
    tracker.sequence += 1;
    tracker.controllerLogin = initiativeControllerLogin();
    tracker.updatedAt = sharedClockNow();
    if (!tracker.currentEntryId && tracker.entries[0]) {
      tracker.currentEntryId = tracker.entries[0].id;
      tracker.currentTick = toInt(tracker.entries[0].initiative, 0);
    }
    state.initiativeTracker = tracker;
    persistSoon();
    reportSkokkInitiativeTurnState(reason || 'publish');
    if (!window.__SKOKK_T12_TEST_HOOKS_NO_RENDER__) render();
    scheduleSkokkInitiativeMapOverlay(reason || 'publish');
    const payload = {
      type: 'hyborisk-t12-initiative-state',
      reason: clean(reason || ''),
      tracker
    };
    if (Bridge && Bridge.relay) {
      return Bridge.relay('ALL', INITIATIVE_CHANNEL, payload, {
        reliable: true,
        coalesceKey: 'initiative-state',
        coalesceMs: 120
      }).then(() => {
        setStatus(reason ? `Initiativ sendt: ${reason}.` : 'Initiativstate sendt.');
        return true;
      }).catch((error) => {
        setStatus(`Kunne ikke sende initiativstate: ${error.message || error}`);
        return false;
      });
    }
    setStatus('VellumOS relay er ikke tilgjengelig.');
    return Promise.resolve(false);
  }

  function requestInitiativeTrackerFromGm(reason) {
    if (canControlInitiative()) return Promise.resolve(false);
    if (!Bridge || !Bridge.relay) return Promise.resolve(false);
    const gameGmLogin = clean(state.user.gameGmLogin || '');
    if (!gameGmLogin) {
      setStatus('Kan ikke be om initiativstate: spill-GM er ikke avklart.');
      return Promise.resolve(false);
    }
    const payload = {
      type: 'hyborisk-t12-initiative-request',
      reason: clean(reason || ''),
      requestId: uid('initreq'),
      fromLogin: currentUserLogin(),
      fromCharacter: currentPc().name,
      timestamp: sharedClockNow()
    };
    return Bridge.relay(gameGmLogin, INITIATIVE_CHANNEL, payload, { reliable: true }).then(() => {
      setStatus('Ber GM sende initiativstate...');
      return true;
    }).catch((error) => {
      setStatus(`Kunne ikke be GM om initiativstate: ${error.message || error}`);
      return false;
    });
  }

  function handleInitiativeTrackerRequest(payload) {
    if (!canControlInitiative()) return false;
    const tracker = state.initiativeTracker || initiativeTrackerFromConflict(normalizeConflict(currentPc()), null);
    if (!tracker || !tracker.entries.length) {
      setStatus(`Initiativrequest fra ${payload.fromCharacter || payload.fromLogin || 'spiller'}, men ingen tracker er klar.`);
      return false;
    }
    state.initiativeTracker = normalizeInitiativeTracker(tracker);
    publishInitiativeTracker(payload.fromCharacter ? `request fra ${payload.fromCharacter}` : 'player request');
    return true;
  }

  function initiativeSourceIdForProfile(pc, ownerLogin) {
    const login = slug(ownerLogin || currentUserLogin() || 'local') || 'local';
    const profile = slug(pc && (pc.name || pc.id) || 'rollperson') || 'rollperson';
    return `formular:${login}:${profile}`;
  }

  function initiativeRollPayloadFromResult(result, plan, pc) {
    const total = Math.max(1, Math.min(12, toInt(result && result.total, 0)));
    if (!total) return null;
    const ownerLogin = currentUserLogin();
    const sourceId = initiativeSourceIdForProfile(pc, ownerLogin);
    return {
      type: 'hyborisk-t12-initiative-roll',
      rollId: uid('initroll'),
      sourceId,
      profileId: clean(pc && pc.id || ''),
      ownerLogin,
      characterName: clean(pc && pc.name || 'Rollperson'),
      displayName: rollSourceName(pc),
      kind: 'pc',
      side: canControlInitiative() ? 'venn' : 'rollperson',
      initiative: String(total),
      die: clean(result && result.diceValues && result.diceValues[0] || ''),
      modifier: clean(result && result.attributeValue !== undefined ? result.attributeValue : (plan && plan.attributeValue !== undefined ? plan.attributeValue : '')),
      attributeKey: clean(result && result.attributeKey || plan && plan.attributeKey || ''),
      attributeName: clean(result && result.attributeName || plan && plan.attributeName || ''),
      label: clean(plan && plan.label || result && result.label || 'Initiativ'),
      timestamp: sharedClockNow()
    };
  }

  function initiativeEntryFromRollPayload(payload) {
    if (!payload || typeof payload !== 'object') return null;
    const characterName = clean(payload.characterName || payload.name || 'Rollperson');
    const ownerLogin = clean(payload.ownerLogin || payload.fromLogin || '');
    const sourceId = clean(payload.sourceId) || initiativeSourceIdForProfile({ name: characterName }, ownerLogin);
    return normalizeInitiativeEntry({
      id: sourceId,
      sourceId,
      rollId: payload.rollId,
      name: clean(payload.displayName || characterName),
      kind: payload.kind || 'pc',
      ownerLogin,
      side: payload.side || 'rollperson',
      initiative: payload.initiative,
      die: payload.die,
      modifier: payload.modifier,
      attributeKey: payload.attributeKey,
      attributeName: payload.attributeName,
      source: payload.label,
      updatedAt: payload.timestamp || sharedClockNow(),
      serverBootId: payload.serverBootId || '',
      serverSequence: payload.serverSequence || 0,
      serverTimeMs: payload.serverTimeMs || 0
    });
  }

  function applyInitiativeRollPayload(payload, options) {
    const opts = options || {};
    const entry = initiativeEntryFromRollPayload(payload);
    if (!entry || !entry.initiative) return false;
    const order = initiativeServerOrder(opts.serverClock || opts.reliability || opts.order);
    if (order.serverBootId) entry.serverBootId = order.serverBootId;
    if (order.serverSequence) entry.serverSequence = order.serverSequence;
    if (order.serverTimeMs) {
      entry.serverTimeMs = order.serverTimeMs;
      entry.updatedAt = order.serverTimeMs;
    }
    const tracker = currentInitiativeTracker();
    const index = tracker.entries.findIndex((item) => item.sourceId === entry.sourceId || item.id === entry.id);
    if (index >= 0) {
      const previous = tracker.entries[index];
      const serverOrder = compareInitiativeServerOrder(entry, previous);
      if (serverOrder < 0) return false;
      if (entry.updatedAt && previous.updatedAt && entry.updatedAt <= previous.updatedAt && previous.initiative === entry.initiative && previous.die === entry.die) {
        return false;
      }
      entry.id = previous.id;
      entry.acted = previous.acted && previous.initiative === entry.initiative;
      tracker.entries[index] = Object.assign({}, previous, entry);
    } else {
      tracker.entries.push(entry);
    }
    tracker.entries = sortInitiativeEntries(tracker.entries);
    if (!tracker.currentEntryId || !tracker.entries.some((item) => item.id === tracker.currentEntryId)) {
      tracker.currentEntryId = tracker.entries[0] && tracker.entries[0].id || '';
    }
    const active = tracker.entries.find((item) => item.id === tracker.currentEntryId);
    tracker.currentTick = active ? Math.max(1, Math.min(12, toInt(active.initiative, tracker.currentTick || 1))) : 0;
    tracker.updatedAt = Math.max(tracker.updatedAt || 0, entry.updatedAt || sharedClockNow());
    state.initiativeTracker = normalizeInitiativeTracker(tracker);
    if (canControlInitiative() && opts.updateConflict !== false) {
      upsertConflictParticipantFromInitiativeEntry(entry);
    }
    persistSoon();
    if (canControlInitiative()) scheduleSkokkInitiativeMapOverlay('initiative roll');
    if (!opts.silent && !window.__SKOKK_T12_TEST_HOOKS_NO_RENDER__) render();
    return true;
  }

  function upsertConflictParticipantFromInitiativeEntry(entry) {
    if (!entry || !entry.initiative) return false;
    const pc = currentPc();
    const conflict = normalizeConflict(pc);
    const sourceId = clean(entry.sourceId || entry.id);
    const entryName = clean(entry.name);
    const ownerLogin = clean(entry.ownerLogin);
    let participant = conflict.participants.find((item) => sourceId && (item.id === sourceId || item.sourceId === sourceId));
    if (!participant && ownerLogin && entryName) {
      participant = conflict.participants.find((item) => clean(item.ownerLogin).toLowerCase() === ownerLogin.toLowerCase()
        && clean(item.name).toLowerCase() === entryName.toLowerCase());
    }
    if (!participant && entryName) {
      participant = conflict.participants.find((item) => clean(item.name).toLowerCase() === entryName.toLowerCase());
    }
    let changed = false;
    if (!participant) {
      participant = normalizeConflictParticipant({
        id: sourceId || uid('conflict'),
        name: entryName || 'Deltager',
        kind: entry.kind || 'pc',
        ownerLogin,
        side: entry.side || (entry.kind === 'pc' ? 'rollperson' : 'nøytral')
      });
      participant.sourceId = sourceId;
      conflict.participants.push(participant);
      if (!conflict.selectedId) conflict.selectedId = participant.id;
      changed = true;
    }
    const updates = {
      name: entryName || participant.name,
      ownerLogin: ownerLogin || participant.ownerLogin,
      kind: entry.kind || participant.kind,
      side: entry.side || participant.side,
      initiative: clean(entry.initiative),
      die: clean(entry.die),
      modifier: clean(entry.modifier)
    };
    Object.keys(updates).forEach((key) => {
      if (updates[key] !== undefined && clean(participant[key]) !== clean(updates[key])) {
        participant[key] = updates[key];
        changed = true;
      }
    });
    if (sourceId && participant.sourceId !== sourceId) {
      participant.sourceId = sourceId;
      changed = true;
    }
    if (changed) markProfileDirty('Initiativ oppdatert i konfliktlisten.');
    return changed;
  }

  function publishInitiativeRoll(result, plan, pc) {
    const payload = initiativeRollPayloadFromResult(result, plan, pc);
    if (!payload) return Promise.resolve(false);
    applyInitiativeRollPayload(payload, { silent: true });
    if (!Bridge || !Bridge.relay) return Promise.resolve(false);
    return Bridge.relay('ALL', INITIATIVE_CHANNEL, payload, { reliable: true }).catch((error) => {
      setStatus(`Initiativ ble registrert lokalt, men kunne ikke sendes: ${error.message || error}`);
      return false;
    });
  }

  function applyRemoteInitiativeTracker(payload) {
    const incoming = normalizeInitiativeTracker(payload && (payload.tracker || payload));
    const current = state.initiativeTracker ? normalizeInitiativeTracker(state.initiativeTracker) : null;
    if (current && incoming.encounterId === current.encounterId && incoming.sequence <= current.sequence) return false;
    const previousActive = activeInitiativeEntry();
    const controller = canControlInitiative();
    const turnBannerWasHiddenByController = controller
      ? !!(current && current.showTurnBannerForGm === false)
      : !!(current && current.showTurnBannerForPlayers === false);
    state.initiativeTracker = incoming;
    const turnBannerShownByController = controller
      ? incoming.showTurnBannerForGm !== false
      : incoming.showTurnBannerForPlayers !== false;
    if (turnBannerWasHiddenByController && turnBannerShownByController) state.hideInitiativeTurnBanner = false;
    persistSoon();
    reportSkokkInitiativeTurnState(payload && payload.reason || 'remote state');
    if (controller) scheduleSkokkInitiativeMapOverlay('remote tracker');
    const nextActive = activeInitiativeEntry();
    const activeChanged = nextActive && (!previousActive || previousActive.id !== nextActive.id);
    const nextAfterActive = nextActive ? initiativeNextEntry(state.initiativeTracker) : null;
    if (activeChanged && isOwnInitiativeEntry(nextActive, currentPc())) {
      setStatus(`Din tur: ${nextActive.name}.`);
      if (Bridge && Bridge.toast) Bridge.toast(`Din tur: ${nextActive.name}`, { type: 'info', duration: 5000 });
    } else if (activeChanged && nextAfterActive && isOwnInitiativeEntry(nextAfterActive, currentPc())) {
      setStatus(`Du er neste i initiativ etter ${nextActive.name}.`);
      if (Bridge && Bridge.toast) Bridge.toast(`Du er neste i initiativ etter ${nextActive.name}`, { type: 'info', duration: 4200 });
    } else if (nextActive) {
      setStatus(`Aktiv tur: ${nextActive.name}.`);
    }
    if (!window.__SKOKK_T12_TEST_HOOKS_NO_RENDER__) render();
    return true;
  }

  function setInitiativeCurrent(entryId, publishReason) {
    if (!canControlInitiative()) return setStatus('Bare spill-GM kan flytte initiativmarkøren.');
    const tracker = currentInitiativeTracker();
    const entry = initiativeEntryById(tracker.entries, entryId);
    if (!entry) return setStatus('Fant ikke initiativdeltager.');
    tracker.currentEntryId = entry.id;
    tracker.currentTick = Math.max(1, Math.min(12, toInt(entry.initiative, tracker.currentTick || 1)));
    state.initiativeTracker = tracker;
    return publishInitiativeTracker(publishReason || `aktiv ${entry.name}`);
  }

  function stepInitiative(direction) {
    if (!canControlInitiative()) return setStatus('Bare spill-GM kan steppe initiativ.');
    const tracker = currentInitiativeTracker();
    if (!tracker.entries.length) {
      state.initiativeTracker = tracker;
      return setStatus('Ingen initiativdeltagere.');
    }
    state.initiativeTracker = stepInitiativeTracker(tracker, direction);
    const active = activeInitiativeEntry();
    return publishInitiativeTracker(active ? (direction > 0 ? `neste: ${active.name}` : `forrige: ${active.name}`) : 'step initiativ');
  }

  function startInitiativeRound() {
    if (!canControlInitiative()) return setStatus('Bare spill-GM kan starte initiativrunde.');
    const previous = state.initiativeTracker ? normalizeInitiativeTracker(state.initiativeTracker) : null;
    const tracker = previous && previous.entries.length
      ? previous
      : initiativeTrackerFromConflict(normalizeConflict(currentPc()), previous);
    tracker.entries = sortInitiativeEntries(tracker.entries).map((entry) => Object.assign(entry, { acted: false }));
    tracker.round = previous && previous.entries.length ? previous.round + 1 : 1;
    tracker.currentEntryId = tracker.entries[0] && tracker.entries[0].id || '';
    tracker.currentTick = tracker.entries[0] ? toInt(tracker.entries[0].initiative, 0) : 0;
    state.initiativeTracker = tracker;
    return publishInitiativeTracker('ny runde');
  }

  async function rollSelectedInitiativeParticipant() {
    if (!canControlInitiative()) return setStatus('Bare spill-GM kan rulle SLP-initiativ.');
    const pc = currentPc();
    const conflict = normalizeConflict(pc);
    const target = conflict.participants.find((entry) => entry.id === conflict.selectedId)
      || conflict.participants.find((entry) => entry.id === (activeInitiativeEntry() && activeInitiativeEntry().sourceId));
    if (!target) return setStatus('Velg en konfliktdeltager først.');
    await rollInitiativeForConflictParticipant(target);
    syncLocalInitiativeTrackerFromConflict();
    render();
    return publishInitiativeTracker(`rullet ${target.name}`);
  }

  async function rollMissingNpcInitiatives() {
    if (!canControlInitiative()) return setStatus('Bare spill-GM kan rulle SLP-initiativ.');
    const pc = currentPc();
    const conflict = normalizeConflict(pc);
    const targets = conflict.participants.filter((entry) => clean(entry.initiative) === '' && normalizeInitiativeKind(entry.kind || (entry.side === 'fiende' ? 'monster' : entry.side === 'rollperson' ? 'pc' : 'slp')) !== 'pc');
    if (!targets.length) return setStatus('Ingen SLP/monster uten initiativ.');
    setStatus(`Ruller initiativ for ${targets.length} SLP/monster...`);
    for (const target of targets) {
      await rollInitiativeForConflictParticipant(target);
    }
    syncLocalInitiativeTrackerFromConflict();
    render();
    return publishInitiativeTracker(`rullet ${targets.length} SLP/monster`);
  }

  async function rollAllNpcInitiatives() {
    if (!canControlInitiative()) return setStatus('Bare spill-GM kan rulle SLP-initiativ.');
    const pc = currentPc();
    const conflict = normalizeConflict(pc);
    const targets = conflict.participants.filter((entry) => normalizeInitiativeKind(entry.kind || (entry.side === 'fiende' ? 'monster' : entry.side === 'rollperson' ? 'pc' : 'slp')) !== 'pc');
    if (!targets.length) return setStatus('Ingen SLP/monster i konfliktlisten.');
    setStatus(`Ruller nye initiativ for ${targets.length} SLP/monster...`);
    for (const target of targets) {
      await rollInitiativeForConflictParticipant(target);
    }
    syncLocalInitiativeTrackerFromConflict();
    render();
    return publishInitiativeTracker(`rerullet ${targets.length} SLP/monster`);
  }

  function toggleInitiativeTurnBanner(target) {
    if (!canControlInitiative()) return setStatus('Bare spill-GM kan styre turvisning.');
    const tracker = currentInitiativeTracker();
    if (target === 'all') {
      const show = tracker.showTurnBannerForGm === false || tracker.showTurnBannerForPlayers === false;
      tracker.showTurnBannerForGm = show;
      tracker.showTurnBannerForPlayers = show;
      if (show) state.hideInitiativeTurnBanner = false;
      state.initiativeTracker = normalizeInitiativeTracker(tracker);
      render();
      return publishInitiativeTracker(show ? 'viser turboks' : 'skjuler turboks');
    }
    if (target === 'gm') {
      tracker.showTurnBannerForGm = tracker.showTurnBannerForGm === false;
      if (tracker.showTurnBannerForGm) state.hideInitiativeTurnBanner = false;
      state.initiativeTracker = normalizeInitiativeTracker(tracker);
      render();
      return publishInitiativeTracker(tracker.showTurnBannerForGm ? 'viser turboks hos SL' : 'skjuler turboks hos SL');
    }
    tracker.showTurnBannerForPlayers = tracker.showTurnBannerForPlayers === false;
    state.initiativeTracker = normalizeInitiativeTracker(tracker);
    render();
    return publishInitiativeTracker(tracker.showTurnBannerForPlayers ? 'viser turboks hos spillere' : 'skjuler turboks hos spillere');
  }

  function setInitiativePanelHidden(hidden) {
    state.hideInitiativeTrackerPanel = !!hidden;
    persistSoon();
    render();
  }

  async function rollInitiativeForConflictParticipant(participant) {
    const modifier = toInt(participant.modifier, participant.side === 'rollperson' ? toInt(currentPc().attributes.list, 1) : 0);
    const label = `Initiativ ${participant.name} ${modifier}`;
    const actor = Object.assign({}, currentPc(), {
      id: clean(participant.id || currentPc().id),
      name: clean(participant.name || currentPc().name || 'Deltager')
    });
    const plan = {
      ok: true,
      type: 'initiative',
      label,
      attributeKey: 'list',
      attributeName: 'List',
      attributeValue: modifier,
      totalDice: 1,
      hostExpression: initiativeHostExpression(label, modifier)
    };
    const response = await rollViaHost(plan, actor);
    const result = Engine.complete(plan, response);
    if (!result || !result.ok) throw new Error(result && result.error || 'Kunne ikke lese initiativresultat.');
    participant.initiative = String(Math.max(1, Math.min(12, toInt(result.total, 1))));
    participant.die = String(result.diceValues && result.diceValues[0] || '');
    participant.modifier = String(modifier);
    state.rollLog.unshift({
      id: uid('roll'),
      kind: 'roll',
      label: participant.name,
      source: `GM(${participant.name})`,
      fieldKey: 'initiative',
      fieldName: 'Initiativ',
      fieldType: 'initiative',
      summary: `Initiativ: ${participant.initiative}`,
      detail: result.detail || result.summary,
      result: Object.assign({}, result, { total: toInt(participant.initiative, result.total), label: participant.name }),
      when: nowText()
    });
    state.rollLog = state.rollLog.slice(0, 120);
    return result;
  }

  function updateConflictParticipantField(target, isInput) {
    const pc = currentPc();
    const conflict = normalizeConflict(pc);
    const item = conflict.participants.find((entry) => entry.id === target.dataset.conflictId);
    if (!item) return;
    const field = target.dataset.conflictField;
    item[field] = target.type === 'number' ? clean(target.value) : target.value;
    if (['name', 'side', 'initiative', 'modifier'].includes(field)) syncLocalInitiativeTrackerFromConflict();
    markProfileDirty('Konflikt endret lokalt.');
    persistSoon();
    if (!isInput || field === 'side' || field === 'zone') render();
  }

  function updateConflictAssistantField(target, isInput) {
    const pc = currentPc();
    const conflict = normalizeConflict(pc);
    const field = target.dataset.conflictAssistField;
    conflict.assistant[field] = target.type === 'number' ? clean(target.value) : target.value;
    if (field === 'actionKey') {
      const action = conflictActionByKey(conflict.assistant.actionKey);
      conflict.assistant.distance = action.distance || conflict.assistant.distance;
      conflict.assistant.gearId = '';
    }
    markProfileDirty('Konfliktassistent endret.');
    persistSoon();
    if (!isInput || ['actionKey', 'actorId', 'targetId', 'distance', 'gearId', 'armorGearId'].includes(field)) render();
  }

  function rollConflictAction() {
    const pc = currentPc();
    const conflict = normalizeConflict(pc);
    const plan = conflictAssistantPlan(pc, conflict, conflict.assistant);
    if (!plan.skillKey) {
      setStatus('Valgt konflikthandling har ikke automatisk ferdighetsslag.');
      return;
    }
    addJournal(`Konflikt: ${plan.summary} ${plan.effectText}`, { type: 'conflict', source: 'Konflikt' });
    return rollSkill(plan.skillKey, 0, 'normal');
  }

  function logConflictAction(includeDamage) {
    const pc = currentPc();
    const conflict = normalizeConflict(pc);
    const plan = conflictAssistantPlan(pc, conflict, conflict.assistant);
    const detail = includeDamage
      ? `${plan.summary} Skade: ${plan.damageText}. Skydd: ${plan.armorText}. Effekt: ${plan.effectText}.`
      : `${plan.summary} ${conflict.assistant.note || plan.action.text || ''}`;
    addJournal(`Konflikt: ${detail}`, { type: 'conflict', source: 'Konflikt' });
    state.rollLog.unshift({
      id: uid('conflictlog'),
      kind: 'journal',
      label: 'Konflikt',
      summary: detail,
      when: nowText()
    });
    state.rollLog = state.rollLog.slice(0, 120);
    setStatus(includeDamage ? 'Skade/skydd logget.' : 'Konflikthandling logget.');
    persistSoon();
    render();
  }

  function ruleScopeKeys(scope) {
    return scope === 'sl'
      ? { query: 'slRulesQuery', group: 'slRulesGroup', article: 'slRulesArticle' }
      : { query: 'rulesQuery', group: 'rulesGroup', article: 'rulesArticle' };
  }

  function ruleArticlesForScope(scope) {
    const source = Rules.ruleArticles || [];
    if (scope === 'sl') return source.filter((article) => article && article.audience === 'sl');
    return source.filter((article) => article && article.audience !== 'sl');
  }

  function ruleArticleById(id, scope) {
    const key = clean(id);
    if (!key) return null;
    const source = scope ? ruleArticlesForScope(scope) : (Rules.ruleArticles || []);
    return source.find((article) => article && article.id === key) || null;
  }

  function ruleSearchText(article) {
    if (!article) return '';
    const sections = (article.sections || []).map((section) => [
      section.title,
      section.body,
      (section.bullets || []).join(' ')
    ].join(' ')).join(' ');
    const examples = (article.examples || []).map((example) => `${example.title || ''} ${example.text || ''}`).join(' ');
    const tables = (article.tables || []).map((table) => [
      table.name || table.title,
      (table.columns || []).join(' '),
      (table.rows || []).map((row) => (Array.isArray(row) ? row.join(' ') : String(row || ''))).join(' ')
    ].join(' ')).join(' ');
    return [
      article.id,
      article.title,
      article.group,
      article.summary,
      (article.bullets || []).join(' '),
      sections,
      examples,
      tables,
      (article.tags || []).join(' '),
      (article.pageRefs || []).join(' ')
    ].join(' ');
  }

  function filterRuleArticles(articles, query, group) {
    const needle = normalizeSearch(query);
    return (articles || []).filter((article) => {
      if (group && group !== 'all' && (article.group || 'Regler') !== group) return false;
      if (!needle) return true;
      return fuzzySearchMatches(needle, ruleSearchText(article));
    });
  }

  function ruleGroups(articles, scope) {
    const present = new Set((articles || []).map((article) => article.group || 'Regler'));
    const ordered = RULE_WIKI_GROUPS.filter((group) => present.has(group) && (scope === 'sl' || group !== 'SL'));
    const extra = Array.from(present).filter((group) => !ordered.includes(group)).sort((a, b) => a.localeCompare(b, 'no'));
    return ordered.concat(extra);
  }

  function auditStatusLabel(status) {
    if (status === 'kanonisk') return 'kanonisk';
    if (status === 'verified') return 'verifisert';
    if (status === 'adapted') return 'tilpasset';
    if (status === 'ny') return 'ny';
    if (status === 'placeholder') return 'plassholder';
    if (status === 'custom') return 'egen';
    return 'må sjekkes';
  }

  function renderRuleArticleStatus(article) {
    const status = clean(article && article.auditStatus || 'needsReview');
    if (!status || status === 'verified') return '';
    return `<span class="t12-rule-status ${esc(status)}">${esc(auditStatusLabel(status))}</span>`;
  }

  function renderRuleArticleSection(section) {
    if (!section) return '';
    const body = section.body ? `<p>${esc(section.body)}</p>` : '';
    const bullets = Array.isArray(section.bullets) && section.bullets.length
      ? `<ul>${section.bullets.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`
      : '';
    return `<section class="t12-rule-section">
      ${section.title ? `<h3>${esc(section.title)}</h3>` : ''}
      ${body}
      ${bullets}
    </section>`;
  }

  function renderRuleArticleTable(table) {
    if (!table) return '';
    const rows = Array.isArray(table.rows) ? table.rows : [];
    if (!rows.length) return '';
    const columns = Array.isArray(table.columns) ? table.columns : [];
    return `<section class="t12-rule-section t12-rule-table-section">
      <h3>${esc(table.name || table.title || 'Tabell')}</h3>
      <div class="t12-table-wrap"><table class="t12-table">
        ${columns.length ? `<thead><tr>${columns.map((column) => `<th>${esc(column)}</th>`).join('')}</tr></thead>` : ''}
        <tbody>${rows.map((row) => `<tr>${(Array.isArray(row) ? row : [row]).map((cell) => `<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table></div>
    </section>`;
  }

  function renderRuleArticleRelated(article, scope) {
    const related = (article.related || [])
      .map((id) => ruleArticleById(id, scope) || ruleArticleById(id))
      .filter(Boolean);
    if (!related.length) return '';
    return `<section class="t12-rule-section t12-rule-related">
      <h3>Relaterte regler</h3>
      <div>${related.map((item) => `<button type="button" data-rule-id="${esc(item.id)}" data-rule-scope="${esc(item.audience === 'sl' ? 'sl' : 'player')}">${esc(item.title || item.id)}</button>`).join('')}</div>
    </section>`;
  }

  function renderRuleArticle(article, scope) {
    if (!article) return '<article class="t12-rule-article"><h2>Ingen regel valgt</h2></article>';
    const sections = article.sections || [];
    const legacyBullets = !sections.length && Array.isArray(article.bullets)
      ? [{ title: 'Regel', bullets: article.bullets }]
      : [];
    const examples = article.examples || [];
    return `<article class="t12-rule-article">
      <header class="t12-rule-article-head">
        <div>
          <div class="t12-rule-article-group">${esc(article.group || 'Regler')}</div>
          <h2>${esc(article.title || 'Regel')}</h2>
          ${article.summary ? `<p>${esc(article.summary)}</p>` : ''}
        </div>
        ${renderRuleArticleStatus(article)}
      </header>
      ${sections.concat(legacyBullets).map(renderRuleArticleSection).join('')}
      ${(article.tables || []).map(renderRuleArticleTable).join('')}
      ${examples.length ? `<section class="t12-rule-section t12-rule-examples"><h3>Eksempler</h3>${examples.map((example) => `<p><b>${esc(example.title || 'Eksempel')}:</b> ${esc(example.text || '')}</p>`).join('')}</section>` : ''}
      ${renderRuleArticleRelated(article, scope)}
      <footer class="t12-rule-meta">
        <span>Status: ${esc(auditStatusLabel(article.auditStatus || 'needsReview'))}</span>
        ${(article.pageRefs || []).length ? `<span>Side: ${esc(article.pageRefs.join(', '))}</span>` : ''}
        ${(article.tags || []).length ? `<span>${esc(article.tags.join(' ? '))}</span>` : ''}
      </footer>
    </article>`;
  }

  function renderRules(_pc, slOnly) {
    const scope = slOnly ? 'sl' : 'player';
    const keys = ruleScopeKeys(scope);
    const query = state[keys.query] || '';
    const group = state[keys.group] || 'all';
    const allArticles = ruleArticlesForScope(scope);
    const groups = ruleGroups(allArticles, scope);
    const articles = filterRuleArticles(allArticles, query, group);
    let selected = articles.find((article) => article.id === state[keys.article]) || null;
    if (!selected && state[keys.article]) selected = allArticles.find((article) => article.id === state[keys.article]) || null;
    if (!selected) selected = articles[0] || allArticles[0] || null;
    if (selected) state[keys.article] = selected.id;
    return `
      <section class="t12-rules t12-rule-wiki" data-rule-scope="${esc(scope)}">
        <aside class="t12-rules-nav">
          <div class="t12-rule-tools">
            <input type="search" data-state="${esc(keys.query)}" value="${esc(query)}" placeholder="${scope === 'sl' ? 'Søk SL-regler...' : 'Søk regler, utstyr, klokker...'}">
            <select data-rule-group data-rule-scope="${esc(scope)}">
              <option value="all"${group === 'all' ? ' selected' : ''}>Alle grupper</option>
              ${groups.map((item) => `<option value="${esc(item)}"${group === item ? ' selected' : ''}>${esc(item)}</option>`).join('')}
            </select>
          </div>
          ${groups.map((groupName) => {
            if (group !== 'all' && group !== groupName) return '';
            const groupArticles = articles.filter((article) => (article.group || 'Regler') === groupName);
            if (!groupArticles.length) return '';
            return `<section class="t12-rule-nav-group">
              <h3>${esc(groupName)}</h3>
              ${groupArticles.map((article) => `<button type="button" data-rule-id="${esc(article.id)}" data-rule-scope="${esc(scope)}" class="${selected && selected.id === article.id ? 'active' : ''}"><b>${esc(article.title)}</b><span>${esc(article.summary || article.group || '')}</span></button>`).join('')}
            </section>`;
          }).join('')}
        </aside>
        <main class="t12-rule-main">
          ${selected ? renderRuleArticle(selected, scope) : '<article class="t12-rule-article"><h2>Ingen regel valgt</h2><p>Ingen treff i regelwikien.</p></article>'}
          <section class="t12-rule-section t12-rule-quickrefs">
            <h3>Hurtigreferanse</h3>
            <div class="t12-table-wrap"><table class="t12-table">${(Rules.quickRefs || []).map((row) => `<tr><th>${esc(row[0])}</th><td>${esc(row[1])}</td></tr>`).join('')}</table></div>
          </section>
        </main>
      </section>`;
  }

  function renderAdventureClockDialRows(clock) {
    return (clock.dials || []).map((dial, index) => `
      <div class="t12-clock-dial-row">
        <span>${index + 1}</span>
        <label><span>Navn</span><input data-clock-dial-index="${index}" data-clock-dial-field="label" value="${esc(dial.label)}" maxlength="80"></label>
        <label><span>Felt</span><input type="number" data-clock-dial-index="${index}" data-clock-dial-field="max" value="${esc(dial.max)}" min="1" max="12"></label>
        <button type="button" data-action="adventure-clock-dial-remove" data-clock-dial-index="${index}" aria-label="Fjern skive"${clock.dials.length <= 1 ? ' disabled' : ''}>Fjern</button>
      </div>`).join('');
  }

  function renderAdventureClocksPane() {
    if (!canManageAdventureClocks()) return '<section class="t12-paper-panel"><p>Bare verifisert spill-GM kan administrere klokker.</p></section>';
    const store = adventureClockStore();
    const clock = selectedAdventureClock();
    const items = store.clocks.map((item) => `
      <button type="button" class="t12-clock-list-item${clock && item.id === clock.id ? ' active' : ''}${item.archived ? ' archived' : ''}" data-clock-select="${esc(item.id)}">
        <span><b>${esc(item.name)}</b><small>${esc(item.adventureLabel || 'Uten eventyrmerking')}</small></span>
        <strong>${esc(item.progress)}/${esc(AdventureClocks.total(item))}</strong>
        <i>${item.archived ? 'Arkivert' : (item.mapVisible ? 'P\u00e5 kart' : 'Skjult')}</i>
      </button>`).join('');
    if (!clock) {
      return `<section class="t12-clock-workspace">
        <header class="t12-section-head"><h2>Hendelsesoverlays</h2><button type="button" data-action="adventure-clock-new">Ny klokke</button></header>
        <p class="t12-clock-empty">Ingen klokker i ${esc(state.user.activeGameName || 'aktivt spill')}.</p>
        <footer class="t12-clock-save-status${state.adventureClockDirty ? ' unsaved' : ''}">${esc(state.adventureClockSaveStatus || '')}</footer>
      </section>`;
    }
    const max = AdventureClocks.total(clock);
    const complete = clock.progress >= max;
    const graphic = clock.graphic || {};
    const backgroundGraphic = graphic.background || {};
    const pointerGraphic = graphic.pointer || {};
    return `<section class="t12-clock-workspace">
      <header class="t12-section-head">
        <h2>Hendelsesoverlays</h2>
        <span class="t12-inline-actions">
          <button type="button" data-action="adventure-clock-new">Ny</button>
          <button type="button" data-action="adventure-clock-duplicate">Dupliser</button>
          <button type="button" data-action="adventure-clock-delete">Slett</button>
        </span>
      </header>
      <div class="t12-clock-layout">
        <aside class="t12-clock-list" aria-label="Klokker">${items}</aside>
        <div class="t12-clock-editor">
          <div class="t12-clock-editor-head">
            <div><b>${esc(clock.name)}</b><span>${esc(clock.adventureLabel || state.user.activeGameName)}</span></div>
            <strong class="${complete ? 'complete' : ''}">${esc(clock.progress)}/${esc(max)}</strong>
          </div>
          <div class="t12-clock-progress-controls">
            <button type="button" data-action="adventure-clock-adjust" data-clock-delta="-1" aria-label="Ett steg tilbake">-1</button>
            <input type="number" data-clock-field="progress" value="${esc(clock.progress)}" min="0" max="${esc(max)}" aria-label="Fremdrift">
            <button type="button" data-action="adventure-clock-adjust" data-clock-delta="1" aria-label="Ett steg frem">+1</button>
            <button type="button" data-action="adventure-clock-reset">Nullstill</button>
          </div>
          <div class="t12-clock-fields">
            <label><span>Navn</span><input data-clock-field="name" value="${esc(clock.name)}" maxlength="96"></label>
            <label><span>Eventyr eller kapittel</span><input data-clock-field="adventureLabel" value="${esc(clock.adventureLabel)}" maxlength="96"></label>
            <label><span>Retning</span><select data-clock-field="direction"><option value="fill"${clock.direction === 'fill' ? ' selected' : ''}>Fylles</option><option value="drain"${clock.direction === 'drain' ? ' selected' : ''}>T\u00f8mmes</option></select></label>
            <label><span>Oppsett</span><select data-clock-field="preset">${['6', '12', '24', '60', '144'].map((preset) => `<option value="${preset}"${clock.preset === preset ? ' selected' : ''}>${preset} felt</option>`).join('')}<option value="custom"${clock.preset === 'custom' ? ' selected' : ''}>Egendefinert</option></select></label>
            <label class="t12-clock-check"><input type="checkbox" data-clock-field="mapVisible"${clock.mapVisible ? ' checked' : ''}><span>Vis p\u00e5 kart</span></label>
            <label class="t12-clock-check"><input type="checkbox" data-clock-field="archived"${clock.archived ? ' checked' : ''}><span>Arkivert</span></label>
          </div>
          <section class="t12-clock-dials">
            <div class="t12-section-head"><h3>Skiver</h3><button type="button" data-action="adventure-clock-dial-add"${clock.dials.length >= 12 ? ' disabled' : ''}>Legg til skive</button></div>
            ${renderAdventureClockDialRows(clock)}
          </section>
          <div class="t12-clock-colors">
            <label><span>Fylt</span><input type="color" data-clock-field="filledColor" value="${esc(clock.filledColor)}"></label>
            <label><span>Tom</span><input type="color" data-clock-field="emptyColor" value="${esc(clock.emptyColor)}"></label>
            <label><span>Bakgrunn</span><input type="color" data-clock-field="panelColor" value="${esc(clock.panelColor)}"></label>
          </div>
          <section class="t12-clock-graphic">
            <div class="t12-section-head"><h3>Grafikk</h3></div>
            <div class="t12-clock-graphic-item">
              <div><b>Bakgrunn</b><span class="t12-inline-actions"><button type="button" data-action="adventure-clock-image-upload" data-clock-graphic-kind="background">Last opp</button><button type="button" data-action="adventure-clock-image-remove" data-clock-graphic-kind="background"${backgroundGraphic.url ? '' : ' disabled'}>Fjern</button></span></div>
              ${backgroundGraphic.url ? `<img src="${esc(backgroundGraphic.url)}" alt="Valgt klokkebakgrunn">` : '<span class="t12-clock-graphic-empty">Ingen bakgrunn</span>'}
            </div>
            <div class="t12-clock-graphic-item">
              <div><b>Pilsymbol</b><span class="t12-inline-actions"><button type="button" data-action="adventure-clock-image-upload" data-clock-graphic-kind="pointer">Last opp</button><button type="button" data-action="adventure-clock-image-remove" data-clock-graphic-kind="pointer"${pointerGraphic.url ? '' : ' disabled'}>Fjern</button></span></div>
              <label><span>Retningsjustering</span><input type="number" data-clock-field="graphic.pointer.rotationOffset" value="${esc(pointerGraphic.rotationOffset || 0)}" min="-360" max="360" step="1"></label>
              ${pointerGraphic.url ? `<img class="is-pointer" src="${esc(pointerGraphic.url)}" alt="Valgt pilsymbol">` : '<span class="t12-clock-graphic-empty">Ingen pil</span>'}
            </div>
          </section>
          <label class="t12-wide-field"><span>Tekst ved fullf\u00f8ring</span><textarea data-clock-field="completionText" rows="2">${esc(clock.completionText)}</textarea></label>
          <label class="t12-wide-field"><span>Privat GM-notat</span><textarea data-clock-field="gmNote" rows="3">${esc(clock.gmNote)}</textarea></label>
        </div>
      </div>
      <footer class="t12-clock-save-status${state.adventureClockDirty ? ' unsaved' : ''}">${esc(state.adventureClockSaveStatus || '')}</footer>
    </section>`;
  }

  function renderSl(pc) {
    if (!state.user.isGM) return '<section class="t12-paper-panel"><h2>SL</h2><p>SL-verktøy er skjult for spillere.</p></section>';
    const sheets = state.gmSheets.map((sheet) => `<tr><td>${esc(sheet.characterName || sheet.playerName || 'ukjent')}</td><td>${esc(sheet.loginUsername || sheet.sessionName || '')}</td><td>${esc(sheet.updatedAt || sheet.mtime || '')}</td></tr>`).join('') || '<tr><td colspan="3">Ingen spillerark hentet.</td></tr>';
    const outbox = state.slOutbox.map((item) => `<tr><td>${esc(item.kind)}</td><td>${esc(item.to)}</td><td>${esc(item.status)}</td><td>${esc(item.when)}</td></tr>`).join('') || '<tr><td colspan="4">Ingen private sendinger.</td></tr>';
    return `
      <section class="t12-sl">
        <div class="t12-section-head"><h2>SL-verktøy</h2><button type="button" data-action="refresh-gm-sheets">Hent spillerark</button></div>
        <div class="t12-table-wrap"><table class="t12-table"><thead><tr><th>Rollperson</th><th>Spiller</th><th>Sist</th></tr></thead><tbody>${sheets}</tbody></table></div>
        ${renderSlPrivateSendPanel(pc)}
        <div class="t12-paper-panel"><h3>Privat ledger</h3><table class="t12-table"><tbody>${outbox}</tbody></table></div>
        ${renderSlGroupsPanel(pc)}
        ${renderRules(pc, true)}
      </section>`;
  }

  function renderSlPrivateSendPanel(pc) {
    const options = privateRecipientOptions();
    const selected = options.some((item) => item.value === state.slPrivateTarget) ? state.slPrivateTarget : '';
    const optionHtml = options.length
      ? options.map((item) => `<option value="${esc(item.value)}"${item.value === selected ? ' selected' : ''}>${esc(item.label)}</option>`).join('')
      : '<option value="">Oppdater mottakere først</option>';
    return `<section class="t12-paper-panel t12-private-send-panel">
      <div class="t12-section-head"><h3>Send formular til spiller</h3><span>${esc(pc && pc.name || 'Ingen aktiv formular')}</span></div>
      <div class="t12-private-send-controls">
        <label>Mottaker<select data-state="slPrivateTarget">${optionHtml}</select></label>
        <button type="button" data-action="refresh-players">Oppdater spillere</button>
        <button type="button" data-action="send-private-profile"${selected ? '' : ' disabled'}>Send aktivt formular</button>
      </div>
    </section>`;
  }

  function renderSlGroupsPanel(pc) {
    state.slGroups = normalizeSlGroups(state.slGroups);
    const group = selectedSlGroup();
    const entry = selectedSlGroupEntry(group);
    const groupRows = state.slGroups.map((item) => `<button type="button" class="t12-sl-group-row${group && item.id === group.id ? ' selected' : ''}" data-sl-group-select="${esc(item.id)}"><b>${esc(item.name)}</b><span>${esc(slGroupTypeLabel(item.type))} / ${esc(item.entries.length)} entries</span></button>`).join('') || '<div class="t12-empty">Ingen SL-grupper lagret ennå.</div>';
    const entryRows = group ? group.entries.map((item) => `<button type="button" class="t12-sl-group-entry-row${entry && item.id === entry.id ? ' selected' : ''}" data-sl-group-entry-select="${esc(item.id)}"><b>${esc(item.name)}</b><span>${esc(slGroupSourceTypeLabel(item.sourceType))} x${esc(item.count)} / ${esc(formatSigned(item.scaleModifier))}</span></button>`).join('') || '<div class="t12-empty">Gruppen har ingen medlemmer.</div>' : '<div class="t12-empty">Velg eller opprett en gruppe.</div>';
    return `<section class="t12-sl-groups t12-paper-panel">
      <div class="t12-section-head">
        <h3>SL-grupper</h3>
        <span>${esc(state.slGroups.length)} grupper</span>
      </div>
      <div class="t12-sl-group-toolbar">
        <button type="button" data-action="sl-group-new">Ny gruppe</button>
        <button type="button" data-action="sl-group-duplicate"${group ? '' : ' disabled'}>Dupliser</button>
        <button type="button" data-action="sl-group-delete"${group ? '' : ' disabled'}>Slett</button>
        <button type="button" data-action="sl-group-export"${state.slGroups.length ? '' : ' disabled'}>Eksporter</button>
        <button type="button" data-action="sl-group-import">Importer</button>
        <button type="button" data-action="sl-formular-package-import">Importer SLP-formularpakke</button>
        <button type="button" data-action="sl-group-add-to-conflict"${group && group.entries.length ? '' : ' disabled'}>Legg gruppe i konfliktlisten</button>
      </div>
      ${state.slGroupImportStatus ? `<div class="t12-import-status">${esc(state.slGroupImportStatus)}</div>` : ''}
      ${state.slFormularPackageImportStatus ? `<div class="t12-import-status">${esc(state.slFormularPackageImportStatus)}</div>` : ''}
      <div class="t12-sl-group-layout">
        <aside class="t12-sl-group-list">${groupRows}</aside>
        <main class="t12-sl-group-detail">
          ${group ? renderSlGroupEditor(group, entry, pc, entryRows) : '<div class="t12-empty">Opprett en gruppe for å samle SLP, RP og monstre.</div>'}
        </main>
      </div>
    </section>`;
  }

  function renderSlGroupEditor(group, entry, pc, entryRows) {
    const typeOptions = slGroupTypes().map((item) => `<option value="${esc(item.value)}"${group.type === item.value ? ' selected' : ''}>${esc(item.label)}</option>`).join('');
    const sourceOptions = slGroupSourceOptions(pc).map((item) => `<option value="${esc(item.value)}"${state.slGroupSourceId === item.value ? ' selected' : ''}>${esc(item.label)}</option>`).join('');
    return `<div class="t12-sl-group-editor">
      <div class="t12-sl-group-fields">
        <label>Navn<input data-sl-group-field="name" value="${esc(group.name)}"></label>
        <label>Type<select data-sl-group-field="type">${typeOptions}</select></label>
        <label>Tags<input data-sl-group-field="tags" value="${esc(group.tags.join(', '))}" placeholder="ruin, kult, patrulje"></label>
        <label class="t12-wide-field">Beskrivelse<textarea data-sl-group-field="description" rows="2">${esc(group.description)}</textarea></label>
      </div>
      <div class="t12-sl-group-add">
        <label>Kilde<select data-state="slGroupSourceId">${sourceOptions}</select></label>
        <button type="button" data-action="sl-group-add-source">Legg til kilde</button>
        <button type="button" data-action="sl-group-add-slp">Fri SLP</button>
        <button type="button" data-action="sl-group-add-monster">Fritt monster</button>
      </div>
      <div class="t12-sl-group-entry-layout">
        <div class="t12-sl-group-entry-list">${entryRows}</div>
        ${entry ? renderSlGroupEntryEditor(entry) : '<div class="t12-empty">Velg et gruppemedlem for detaljer.</div>'}
      </div>
    </div>`;
  }

  function renderSlGroupEntryEditor(entry) {
    const sourceOptions = slGroupSourceTypes().map((item) => `<option value="${esc(item.value)}"${entry.sourceType === item.value ? ' selected' : ''}>${esc(item.label)}</option>`).join('');
    const sideOptions = ['rollperson', 'venn', 'fiende', 'nøytral'].map((value) => `<option value="${esc(value)}"${entry.side === value ? ' selected' : ''}>${esc(value)}</option>`).join('');
    const zoneOptions = ['Arm', 'Nær', 'Kort', 'Lang', 'Fjern'].map((value) => `<option value="${esc(value)}"${entry.zone === value ? ' selected' : ''}>${esc(value)}</option>`).join('');
    return `<div class="t12-sl-group-entry-editor">
      <div class="t12-section-head"><h4>${esc(entry.name)}</h4><button type="button" data-action="sl-group-entry-delete">Fjern medlem</button></div>
      <div class="t12-sl-group-fields">
        <label>Navn<input data-sl-entry-field="name" value="${esc(entry.name)}"></label>
        <label>Kilde/type<select data-sl-entry-field="sourceType">${sourceOptions}</select></label>
        <label>Antall<input type="number" min="1" step="1" data-sl-entry-field="count" value="${esc(entry.count)}"></label>
        <label>Skala<input type="number" min="-10" max="10" step="1" data-sl-entry-field="scaleModifier" value="${esc(entry.scaleModifier)}"></label>
        <label>Side<select data-sl-entry-field="side">${sideOptions}</select></label>
        <label>Sone<select data-sl-entry-field="zone">${zoneOptions}</select></label>
        <label>Initiativ<input data-sl-entry-field="initiative" value="${esc(entry.initiative)}"></label>
        <label>Skade<input data-sl-entry-field="harm" value="${esc(entry.harm)}"></label>
        <label>Tilstand<input data-sl-entry-field="conditions" value="${esc(entry.conditions)}"></label>
        <label>Våpen<input data-sl-entry-field="weapon" value="${esc(entry.weapon)}"></label>
        <label>Skydd<input data-sl-entry-field="armor" value="${esc(entry.armor)}"></label>
        <label class="t12-wide-field">Notater<textarea data-sl-entry-field="notes" rows="3">${esc(entry.notes)}</textarea></label>
      </div>
    </div>`;
  }

  function slGroupTypes() {
    return [
      { value: 'encounter', label: 'Møte / encounter' },
      { value: 'faction', label: 'Fraksjon' },
      { value: 'party', label: 'Følge / gruppe' },
      { value: 'custom', label: 'Egendefinert' }
    ];
  }

  function slGroupSourceTypes() {
    return [
      { value: 'slp', label: 'SLP' },
      { value: 'monster', label: 'Monster' },
      { value: 'rp', label: 'RP' },
      { value: 'custom', label: 'Fri entry' }
    ];
  }

  function slGroupTypeLabel(type) {
    const found = slGroupTypes().find((item) => item.value === type);
    return found ? found.label : 'Egendefinert';
  }

  function selectedSlGroup() {
    state.slGroups = normalizeSlGroups(state.slGroups);
    if (!state.selectedSlGroupId && state.slGroups[0]) state.selectedSlGroupId = state.slGroups[0].id;
    return state.slGroups.find((group) => group.id === state.selectedSlGroupId) || state.slGroups[0] || null;
  }

  function selectedSlGroupEntry(group) {
    const active = group || selectedSlGroup();
    if (!active) return null;
    if (!state.selectedSlGroupEntryId && active.entries[0]) state.selectedSlGroupEntryId = active.entries[0].id;
    return active.entries.find((entry) => entry.id === state.selectedSlGroupEntryId) || active.entries[0] || null;
  }

  function slGroupSourceOptions(pc) {
    const rows = [
      { value: 'custom-slp', label: '+ Fri SLP' },
      { value: 'custom-monster', label: '+ Fritt monster' },
      { value: `profile:${pc.id}`, label: `Aktiv RP: ${pc.name}` }
    ];
    state.profiles.forEach((profile) => {
      if (profile.id !== pc.id) rows.push({ value: `profile:${profile.id}`, label: `RP: ${profile.name}` });
    });
    state.gmSheets.forEach((sheet, index) => {
      rows.push({ value: `gmsheet:${index}`, label: `Mottatt RP: ${sheet.characterName || sheet.playerName || sheet.loginUsername || `ark ${index + 1}`}` });
    });
    normalizeConflict(pc).participants.forEach((entry) => {
      rows.push({ value: `conflict:${entry.id}`, label: `Konflikt: ${entry.name}` });
    });
    return rows;
  }

  function sourceToSlGroupEntry(value) {
    const pc = currentPc();
    const selected = clean(value || state.slGroupSourceId || 'custom-slp');
    if (selected === 'custom-monster') return normalizeSlGroupEntry({ sourceType: 'monster', name: 'Nytt monster', side: 'fiende' });
    if (selected === 'custom-slp') return normalizeSlGroupEntry({ sourceType: 'slp', name: 'Ny SLP', side: 'nøytral' });
    const [kind, id] = selected.split(':');
    if (kind === 'profile') {
      const profile = state.profiles.find((item) => item.id === id) || pc;
      return normalizeSlGroupEntry({
        sourceType: 'rp',
        sourceId: profile.id,
        name: profile.name,
        side: 'venn',
        harm: `Pust ${profile.resources && profile.resources.pust || ''}, Blod ${profile.resources && profile.resources.blod || ''}`.replace(/, $/, ''),
        notes: profile.player ? `Spiller: ${profile.player}` : ''
      });
    }
    if (kind === 'gmsheet') {
      const sheet = state.gmSheets[toInt(id, -1)];
      const name = sheet && (sheet.characterName || sheet.playerName || sheet.loginUsername) || 'Mottatt RP';
      return normalizeSlGroupEntry({
        sourceType: 'rp',
        sourceId: clean(sheet && (sheet.id || sheet.path || sheet.loginUsername || id)),
        name,
        side: 'venn',
        notes: sheet && sheet.loginUsername ? `Login: ${sheet.loginUsername}` : ''
      });
    }
    if (kind === 'conflict') {
      const participant = normalizeConflict(pc).participants.find((item) => item.id === id);
      if (participant) {
        return normalizeSlGroupEntry({
          sourceType: participant.side === 'fiende' ? 'monster' : 'slp',
          sourceId: participant.id,
          name: participant.name,
          side: participant.side,
          initiative: participant.initiative,
          zone: participant.zone,
          harm: participant.harm,
          conditions: participant.conditions,
          weapon: participant.weapon,
          armor: participant.armor,
          notes: participant.note
        });
      }
    }
    return normalizeSlGroupEntry({ sourceType: 'slp', name: 'Ny SLP' });
  }

  function touchSlGroup(group) {
    if (group) group.updatedAt = new Date().toISOString();
    persistSoon();
  }

  function createSlGroup() {
    const group = normalizeSlGroup({ name: `Ny SL-gruppe ${state.slGroups.length + 1}`, type: 'encounter', entries: [] }, state.slGroups.length);
    state.slGroups.push(group);
    state.selectedSlGroupId = group.id;
    state.selectedSlGroupEntryId = '';
    state.slGroupImportStatus = '';
    persistSoon();
    render();
    setStatus('SL-gruppe opprettet.');
  }

  function duplicateSlGroup() {
    const group = selectedSlGroup();
    if (!group) return;
    const copy = normalizeSlGroup(JSON.parse(JSON.stringify(group)), state.slGroups.length);
    copy.id = uid('slgrp');
    copy.name = `${copy.name} kopi`;
    copy.entries.forEach((entry) => { entry.id = uid('slentry'); });
    copy.createdAt = new Date().toISOString();
    copy.updatedAt = copy.createdAt;
    state.slGroups.push(copy);
    state.selectedSlGroupId = copy.id;
    state.selectedSlGroupEntryId = copy.entries[0] && copy.entries[0].id || '';
    persistSoon();
    render();
    setStatus('SL-gruppe duplisert.');
  }

  function deleteSlGroup() {
    const group = selectedSlGroup();
    if (!group) return;
    if (!window.confirm(`Slett SL-gruppen "${group.name}"? Originale rollpersoner, SLP og monstre slettes ikke.`)) return;
    state.slGroups = state.slGroups.filter((item) => item.id !== group.id);
    state.selectedSlGroupId = state.slGroups[0] && state.slGroups[0].id || '';
    state.selectedSlGroupEntryId = '';
    persistSoon();
    render();
    setStatus('SL-gruppe slettet.');
  }

  function addSourceToSlGroup(sourceValue) {
    const group = selectedSlGroup();
    if (!group) return setStatus('Opprett en SL-gruppe først.');
    const entry = sourceToSlGroupEntry(sourceValue || state.slGroupSourceId);
    group.entries.push(entry);
    state.selectedSlGroupEntryId = entry.id;
    touchSlGroup(group);
    render();
    setStatus(`${entry.name} lagt til i ${group.name}.`);
  }

  function addFreeSlGroupEntry(sourceType) {
    state.slGroupSourceId = sourceType === 'monster' ? 'custom-monster' : 'custom-slp';
    addSourceToSlGroup(state.slGroupSourceId);
  }

  function deleteSelectedSlGroupEntry() {
    const group = selectedSlGroup();
    const entry = selectedSlGroupEntry(group);
    if (!group || !entry) return;
    group.entries = group.entries.filter((item) => item.id !== entry.id);
    state.selectedSlGroupEntryId = group.entries[0] && group.entries[0].id || '';
    touchSlGroup(group);
    render();
    setStatus('Gruppemedlem fjernet.');
  }

  function updateSlGroupField(target, isInput) {
    const group = selectedSlGroup();
    if (!group) return;
    const field = target.dataset.slGroupField;
    if (field === 'tags') group.tags = clean(target.value).split(',').map((tag) => clean(tag)).filter(Boolean);
    else if (field === 'type') group.type = normalizeSlGroupType(target.value);
    else if (field === 'name') group.name = clean(target.value) || group.name;
    else if (field === 'description') group.description = String(target.value || '');
    touchSlGroup(group);
    if (!isInput || field === 'type') render();
  }

  function updateSlGroupEntryField(target, isInput) {
    const group = selectedSlGroup();
    const entry = selectedSlGroupEntry(group);
    if (!group || !entry) return;
    const field = target.dataset.slEntryField;
    if (field === 'sourceType') entry.sourceType = normalizeSlGroupSourceType(target.value);
    else if (field === 'count') entry.count = Math.max(1, toInt(target.value, 1));
    else if (field === 'scaleModifier') entry.scaleModifier = Math.max(-10, Math.min(10, toInt(target.value, 0)));
    else if (field === 'name') entry.name = clean(target.value) || entry.name;
    else entry[field] = String(target.value || '');
    touchSlGroup(group);
    if (!isInput || ['sourceType', 'count', 'scaleModifier', 'side', 'zone'].includes(field)) render();
  }

  function addSlGroupToConflict() {
    const group = selectedSlGroup();
    if (!group || !group.entries.length) return setStatus('Velg en SL-gruppe med medlemmer først.');
    const pc = currentPc();
    const conflict = normalizeConflict(pc);
    const added = [];
    group.entries.forEach((entry) => {
      const count = Math.max(1, toInt(entry.count, 1));
      for (let index = 0; index < count; index += 1) {
        const name = count > 1 ? `${entry.name} ${index + 1}` : entry.name;
        const participant = normalizeConflictParticipant({
          id: uid('conflict'),
          name,
          kind: normalizeInitiativeKind(entry.sourceType),
          ownerLogin: '',
          side: entry.side || defaultSlGroupSide(entry.sourceType),
          initiative: entry.initiative,
          modifier: entry.initiativeModifier || entry.modifier || '',
          zone: entry.zone || 'Nær',
          harm: entry.harm,
          conditions: entry.conditions,
          weapon: entry.weapon,
          armor: entry.armor,
          note: [entry.notes, entry.scaleModifier ? `Skala ${formatSigned(entry.scaleModifier)}` : '', group.name].filter(Boolean).join(' / ')
        });
        conflict.participants.push(participant);
        added.push(participant);
      }
    });
    if (added[0]) {
      conflict.selectedId = added[0].id;
      if (!conflict.assistant.actorId) conflict.assistant.actorId = added[0].id;
    }
    markProfileDirty('SL-gruppe lagt i konfliktlisten.');
    render();
    setStatus(`La ${added.length} deltagere fra ${group.name} i konfliktlisten.`);
  }

  async function exportSlGroups() {
    state.slGroups = normalizeSlGroups(state.slGroups);
    if (!state.slGroups.length) return setStatus('Ingen SL-grupper å eksportere.');
    const payload = {
      type: 'skokk-sl-groups',
      version: VERSION,
      exportedAt: new Date().toISOString(),
      groups: state.slGroups
    };
    const json = JSON.stringify(payload, null, 2);
    if (Bridge && Bridge.fileDialog) {
      const result = await Bridge.fileDialog.save('skokk-sl-groups.json', json, {
        title: 'Eksporter Skokk SL-grupper',
        message: 'Velg hvor SL-gruppene skal lagres. Bruk komprimering for .json.br.',
        mimeType: 'application/json',
        canCompress: true,
        allowFile: true,
        allowHome: true,
        allowServer: true,
        allowDownload: true
      });
      if (!result || result.saved === false) {
        setStatus('Eksport av SL-grupper avbrutt.');
        return;
      }
      setStatus(`SL-grupper eksportert til ${fileDialogResultLabel(result)}.`);
      return;
    }
    if (Bridge && Bridge.brotli && typeof Bridge.brotli.compress === 'function') {
      const base64 = await Bridge.brotli.compress(json);
      downloadBlob(new Blob([base64ToUint8Array(base64)], { type: 'application/octet-stream' }), 'skokk-sl-groups.json.br');
      setStatus('SL-grupper eksportert som .json.br.');
      return;
    }
    download('skokk-sl-groups.json', json);
    setStatus('SL-grupper eksportert som JSON.');
  }

  async function importSlGroups() {
    try {
      let text = '';
      if (Bridge && Bridge.fileDialog) {
        const result = await Bridge.fileDialog.open({
          title: 'Importer Skokk SL-grupper',
          message: 'Velg skokk-sl-groups.json eller .json.br.',
          accept: '.json,.json.br,.br,application/json',
          allowFile: true,
          allowHome: true,
          allowServer: true,
          loadContent: true,
          maxTextBytes: 4 * 1024 * 1024
        });
        if (!result || result.loaded === false) {
          setStatus('Import av SL-grupper avbrutt.');
          return;
        }
        text = await readProfileImportText(result.content || '', fileDialogResultLabel(result));
      } else {
        const file = await chooseBrowserImportFile('.json,.json.br,.br,application/json');
        text = await readProfileImportFile(file);
      }
      importSlGroupsFromText(text);
      persistSoon();
      render();
      setStatus(state.slGroupImportStatus);
    } catch (error) {
      state.slGroupImportStatus = `Import feilet: ${error.message || error}`;
      render();
      setStatus(state.slGroupImportStatus);
    }
  }

  function parseImportedSlGroups(text) {
    const parsed = JSON.parse(stripJsonBom(text || '{}'));
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && clean(parsed.type) === 'skokk-slp-formular-package') {
      throw new Error('Dette er en SLP-formularpakke. Bruk Importer SLP-formularpakke.');
    }
    const groups = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.groups) ? parsed.groups : []);
    const normalized = normalizeSlGroups(groups);
    if (!normalized.length) throw new Error('Filen inneholder ingen gyldige SL-grupper.');
    return normalized;
  }

  function tryParseImportedSlpFormularPackage(text) {
    try {
      return parseImportedSlpFormularPackage(text);
    } catch (_error) {
      return null;
    }
  }

  function importSlGroupsFromText(text) {
    const formularPack = tryParseImportedSlpFormularPackage(text);
    if (formularPack) {
      const summary = importSlpProfilesFromPackage(formularPack);
      const groupPart = summary.groupsAdded || summary.groupsUpdated
        ? ` Grupper: ${summary.groupsAdded} nye, ${summary.groupsUpdated} oppdatert.`
        : '';
      state.slGroupImportStatus = `Filen var en SLP-formularpakke. Importerte ${summary.imported} formularer fra ${summary.groupCount} grupper.${summary.skipped ? ` Hoppet over ${summary.skipped} eksisterende.` : ''}${groupPart}`;
      state.slFormularPackageImportStatus = state.slGroupImportStatus;
      return Object.assign({ mode: 'formular-package' }, summary);
    }

    const imported = parseImportedSlGroups(text);
    const existingIds = new Set(state.slGroups.map((group) => group.id));
    imported.forEach((group) => {
      while (existingIds.has(group.id)) group.id = uid('slgrp');
      existingIds.add(group.id);
    });
    state.slGroups = normalizeSlGroups(state.slGroups.concat(imported));
    state.selectedSlGroupId = imported[0] && imported[0].id || state.selectedSlGroupId;
    state.selectedSlGroupEntryId = '';
    state.slGroupImportStatus = `Importerte ${imported.length} SL-grupper.`;
    return { mode: 'sl-groups', imported: imported.length };
  }

  async function importSlpFormularPackage() {
    if (!state.user.isGM) return setStatus('Bare GM/SL kan importere SLP-formularpakker.');
    try {
      let text = '';
      if (Bridge && Bridge.fileDialog) {
        const result = await Bridge.fileDialog.open({
          title: 'Importer Skokk SLP-formularpakke',
          message: 'Velg en .json eller .json.br med flere Skokk-formularer.',
          accept: '.json,.json.br,.br,.t12pack,application/json',
          allowFile: true,
          allowHome: true,
          allowServer: true,
          loadContent: true,
          maxTextBytes: 12 * 1024 * 1024
        });
        if (!result || result.loaded === false) {
          setStatus('Import av SLP-formularpakke avbrutt.');
          return;
        }
        text = await readProfileImportText(result.content || '', fileDialogResultLabel(result));
      } else {
        const file = await chooseBrowserImportFile('.json,.json.br,.br,.t12pack,application/json');
        text = await readProfileImportFile(file);
      }
      const pack = parseImportedSlpFormularPackage(text);
      if (state.remoteBackupAutoImport) {
        await takeRemoteBackupNow('før SLP-formularpakke').catch((error) => setStatus(`Fjernbackup før SLP-pakke feilet: ${error.message || error}`));
      }
      await backupProfile('før SLP-formularpakke');
      const summary = importSlpProfilesFromPackage(pack);
      const groupPart = summary.groupsAdded || summary.groupsUpdated
        ? ` Grupper: ${summary.groupsAdded} nye, ${summary.groupsUpdated} oppdatert.`
        : '';
      state.slFormularPackageImportStatus = `Importerte ${summary.imported} formularer fra ${summary.groupCount} grupper.${summary.skipped ? ` Hoppet over ${summary.skipped} eksisterende.` : ''}${groupPart}`;
      persistSoon();
      render();
      setStatus(state.slFormularPackageImportStatus);
    } catch (error) {
      state.slFormularPackageImportStatus = `SLP-formularpakke feilet: ${error.message || error}`;
      render();
      setStatus(state.slFormularPackageImportStatus);
    }
  }

  function parseImportedSlpFormularPackage(text) {
    const parsed = JSON.parse(stripJsonBom(text || '{}'));
    if (!parsed || typeof parsed !== 'object') throw new Error('Filen inneholder ingen SLP-formularpakke.');
    const title = clean(parsed.title || parsed.name || parsed.packageName || 'SLP-formularpakke');
    const source = clean(parsed.source || parsed.notes || '');
    const rawGroups = Array.isArray(parsed.groups) ? parsed.groups : [];
    const packageGroups = [];
    const profiles = [];
    const topLevelItems = collectPackageProfileItems(parsed);
    const topLevelProfiles = [];
    const profileLookup = new Map();
    let candidateCount = topLevelItems.length;
    let entryReferenceCount = 0;
    topLevelItems.forEach((item) => {
      const profile = profileFromPackageItem(item);
      if (!profile) return;
      topLevelProfiles.push({ item, profile });
      indexPackageProfile(profileLookup, profile, item);
    });
    rawGroups.forEach((group, index) => {
      const groupId = clean(group && (group.id || group.groupId)) || uid('slpgrp');
      const groupName = clean(group && (group.name || group.title || group.groupName)) || `SLP-gruppe ${index + 1}`;
      const groupInfo = {
        id: groupId,
        name: groupName,
        description: clean(group && (group.description || group.notes || '')),
        source: clean(group && group.source || source),
        profiles: []
      };
      let items = collectPackageProfileItems(group);
      const groupEntries = Array.isArray(group && group.entries) ? group.entries : [];
      if (!items.length && groupEntries.length) {
        items = groupEntries;
        entryReferenceCount += groupEntries.length;
      }
      candidateCount += items.length;
      items.forEach((item) => {
        const profile = profileFromPackageItem(item, profileLookup);
        if (!profile) return;
        annotateSlpPackageProfile(profile, groupInfo, item);
        groupInfo.profiles.push(profile);
        profiles.push({ group: groupInfo, profile });
      });
      if (groupInfo.profiles.length) packageGroups.push(groupInfo);
    });
    const looseItems = rawGroups.length && profiles.length ? [] : topLevelItems;
    const looseProfileKeys = new Set(profiles.map((entry) => packageProfileIdentity(entry.profile, entry.profile)).filter(Boolean));
    looseItems.forEach((item, index) => {
      const profile = profileFromPackageItem(item, profileLookup);
      if (!profile) return;
      const profileKey = packageProfileIdentity(profile, item);
      if (profileKey && looseProfileKeys.has(profileKey)) return;
      if (profileKey) looseProfileKeys.add(profileKey);
      const sourceInfo = profile.slpSource || item && item.slpSource || {};
      const groupInfo = {
        id: clean(sourceInfo.groupId || item && (item.groupId || item.group)) || 'slp-formularer',
        name: clean(sourceInfo.groupName || item && (item.groupName || item.source)) || 'SLP-formularer',
        description: source,
        source,
        profiles: [profile]
      };
      annotateSlpPackageProfile(profile, groupInfo, item, index);
      profiles.push({ group: groupInfo, profile });
      const existingGroup = packageGroups.find((group) => group.id === groupInfo.id);
      if (existingGroup) existingGroup.profiles.push(profile);
      else packageGroups.push(groupInfo);
    });
    if (!profiles.length) {
      throw new Error(`Pakken inneholder ingen gyldige Skokk-formularer. Fant ${rawGroups.length} grupper, ${candidateCount} mulige formularoppforinger og ${entryReferenceCount} gruppe-referanser, men ingen profile/rollperson/character/formular-data.`);
    }
    return {
      type: clean(parsed.type || 'skokk-slp-formular-package'),
      title,
      source,
      groups: packageGroups,
      profiles
    };
  }

  function collectPackageProfileItems(source) {
    if (Array.isArray(source)) return source;
    if (!source || typeof source !== 'object') return [];
    return []
      .concat(Array.isArray(source.profiles) ? source.profiles : [])
      .concat(Array.isArray(source.formulars) ? source.formulars : [])
      .concat(Array.isArray(source.characters) ? source.characters : [])
      .concat(Array.isArray(source.rollpersons) ? source.rollpersons : [])
      .concat(Array.isArray(source.sheets) ? source.sheets : []);
  }

  function profileFromPackageItem(item, profileLookup) {
    if (!item || typeof item !== 'object') return null;
    if (looksLikeImportedProfile(item.profile)) return JSON.parse(JSON.stringify(item.profile));
    if (looksLikeImportedProfile(item.rollperson)) return JSON.parse(JSON.stringify(item.rollperson));
    if (looksLikeImportedProfile(item.character)) return JSON.parse(JSON.stringify(item.character));
    if (looksLikeImportedProfile(item.formular)) return JSON.parse(JSON.stringify(item.formular));
    const referenced = profileLookup ? referencedPackageProfile(item, profileLookup) : null;
    if (referenced) return JSON.parse(JSON.stringify(referenced));
    if (isSlGroupEntryReference(item)) return null;
    if (looksLikeImportedProfile(item)) return JSON.parse(JSON.stringify(item));
    return null;
  }

  function referencedPackageProfile(item, profileLookup) {
    if (!item || typeof item !== 'object' || !profileLookup) return null;
    const keys = [
      item.profileId,
      item.rollpersonId,
      item.characterId,
      item.formularId,
      item.sourceId,
      item.file,
      item.name
    ];
    for (const key of keys) {
      const normalized = clean(key);
      if (!normalized || !profileLookup.has(normalized)) continue;
      const profile = profileLookup.get(normalized);
      if (profile) return profile;
    }
    return null;
  }

  function indexPackageProfile(profileLookup, profile, item) {
    packageProfileLookupKeys(profile, item).forEach((key) => {
      const normalized = clean(key);
      if (!normalized) return;
      if (profileLookup.has(normalized) && profileLookup.get(normalized) !== profile) {
        profileLookup.set(normalized, null);
        return;
      }
      profileLookup.set(normalized, profile);
    });
  }

  function packageProfileLookupKeys(profile, item) {
    const source = profile && profile.slpSource || {};
    return [
      profile && profile.id,
      profile && profile.name,
      source.entryId,
      source.originalName,
      item && item.id,
      item && item.sourceId,
      item && item.file,
      item && item.name
    ];
  }

  function packageProfileIdentity(profile, item) {
    const keys = packageProfileLookupKeys(profile, item).map(clean).filter(Boolean);
    return keys[0] || '';
  }

  function isSlGroupEntryReference(item) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
    if (item.profile || item.rollperson || item.character || item.formular) return false;
    if (item.attributes || item.skills || item.secondary || item.resources || item.gear || item.traits || item.secrets || item.background || item.schemaVersion) return false;
    return !!(
      item.sourceId ||
      item.sourceType ||
      item.side ||
      item.initiative ||
      item.zone ||
      item.harm ||
      item.conditions ||
      item.weapon ||
      item.armor ||
      item.count ||
      item.scaleModifier
    );
  }

  function annotateSlpPackageProfile(profile, groupInfo, item, index) {
    const itemSource = item && typeof item === 'object' ? item : {};
    const existing = profile.slpSource && typeof profile.slpSource === 'object' ? profile.slpSource : {};
    profile.slpSource = Object.assign({}, existing, {
      groupId: clean(existing.groupId || itemSource.groupId || groupInfo.id),
      groupName: clean(existing.groupName || itemSource.groupName || groupInfo.name),
      sourceType: normalizeSlGroupSourceType(existing.sourceType || itemSource.sourceType || itemSource.kind || 'slp'),
      originalName: clean(existing.originalName || itemSource.originalName || profile.name),
      entryId: clean(existing.entryId || itemSource.entryId || itemSource.id || profile.id || `entry-${index || 0}`)
    });
    if (!profile.adventure) profile.adventure = groupInfo.name;
    if (!profile.origin) profile.origin = groupInfo.name;
    if (!profile.player) profile.player = 'SL';
  }

  function importSlpProfilesFromPackage(pack) {
    const existingProfilesByKey = new Map();
    state.profiles.forEach((pc) => {
      const importKey = slpProfileImportKey(pc);
      const idKey = clean(pc && pc.id);
      if (importKey) existingProfilesByKey.set(importKey, pc);
      if (idKey) existingProfilesByKey.set(idKey, pc);
    });
    const existingKeys = new Set(state.profiles.map(slpProfileImportKey).filter(Boolean));
    const existingIds = new Set(state.profiles.map((pc) => clean(pc.id)).filter(Boolean));
    const importedByGroup = new Map();
    const importedProfiles = [];
    let skipped = 0;
    function queueGroupProfile(group, pc) {
      const groupId = clean(group.id || pc.slpSource && pc.slpSource.groupId || 'slp-formularer');
      if (!importedByGroup.has(groupId)) importedByGroup.set(groupId, { group, profiles: [] });
      importedByGroup.get(groupId).profiles.push(pc);
    }
    pack.profiles.forEach((entry, index) => {
      const pc = normalizeProfile(entry.profile);
      const key = slpProfileImportKey(pc) || clean(pc.id);
      if (key && existingKeys.has(key)) {
        skipped += 1;
        const existingPc = existingProfilesByKey.get(key);
        if (existingPc) queueGroupProfile(entry.group, existingPc);
        return;
      }
      if (existingIds.has(pc.id)) pc.id = uid('t12pc');
      existingIds.add(pc.id);
      if (key) existingKeys.add(key);
      if (key) existingProfilesByKey.set(key, pc);
      if (pc.id) existingProfilesByKey.set(clean(pc.id), pc);
      pc.sync = { status: 'local', lastSentAt: '', lastAckAt: '', lastError: '' };
      pc.journal = Array.isArray(pc.journal) ? pc.journal : [];
      pc.journal.unshift({ type: 'import', at: new Date().toISOString(), text: `SLP-formular importert fra ${entry.group.name}` });
      state.profiles.push(pc);
      importedProfiles.push(pc);
      queueGroupProfile(entry.group, pc);
      if (index === 0 && !state.activeId) state.activeId = pc.id;
    });
    if (importedProfiles.length) {
      state.activeId = importedProfiles[0].id;
      state.profileAdventureFilter = profileAdventureValue(importedProfiles[0]) || PROFILE_ADVENTURE_ALL;
    }
    const groupSummary = mergeImportedSlpProfileGroups(importedByGroup);
    markProfileDirty(`Importert SLP-formularpakke: ${importedProfiles.length} formularer.`);
    return {
      imported: importedProfiles.length,
      skipped,
      groupCount: importedByGroup.size,
      groupsAdded: groupSummary.added,
      groupsUpdated: groupSummary.updated
    };
  }

  function slpProfileImportKey(pc) {
    const source = pc && pc.slpSource || {};
    const parts = [source.groupId, source.entryId, source.copyIndex].map(clean).filter(Boolean);
    if (parts.length >= 2) return parts.join('|');
    return '';
  }

  function mergeImportedSlpProfileGroups(importedByGroup) {
    let added = 0;
    let updated = 0;
    importedByGroup.forEach(({ group, profiles }) => {
      const groupId = clean(group.id || 'slp-formularer');
      let target = state.slGroups.find((item) => item.id === groupId || item.name === group.name);
      if (!target) {
        target = normalizeSlGroup({
          id: groupId,
          name: group.name,
          type: 'encounter',
          description: group.description || group.source || '',
          tags: ['formularpakke'],
          entries: []
        }, state.slGroups.length);
        state.slGroups.push(target);
        added += 1;
      } else {
        updated += 1;
      }
      const existingSourceIds = new Set(target.entries.map((entry) => clean(entry.sourceId)).filter(Boolean));
      profiles.forEach((pc) => {
        if (existingSourceIds.has(pc.id)) return;
        target.entries.push(normalizeSlGroupEntry({
          sourceType: 'rp',
          sourceId: pc.id,
          name: pc.name,
          side: pc.slpSource && pc.slpSource.sourceType === 'monster' ? 'fiende' : 'nøytral',
          notes: pc.origin || group.name
        }));
        existingSourceIds.add(pc.id);
      });
      target.updatedAt = new Date().toISOString();
    });
    state.slGroups = normalizeSlGroups(state.slGroups);
    if (!state.selectedSlGroupId && state.slGroups[0]) state.selectedSlGroupId = state.slGroups[0].id;
    return { added, updated };
  }

  function renderChat() {
    const options = recipientOptions();
    const rows = state.rollLog.filter((entry) => entry.kind === 'chat').slice(0, 40).map(renderLogEntry).join('') || '<div class="t12-empty">Ingen chatmeldinger.</div>';
    return `
      <section class="t12-chat">
        <div class="t12-chat-controls">
          <select data-state="chatTarget">${options.map((item) => `<option value="${esc(item.value)}"${item.value === state.chatTarget ? ' selected' : ''}>${esc(item.label)}</option>`).join('')}</select>
          <textarea data-state="chatMessage" rows="4" placeholder="Skriv melding...">${esc(state.chatMessage)}</textarea>
          <button type="button" data-action="send-chat">Send</button>
          <button type="button" data-action="refresh-players">Oppdater mottakere</button>
        </div>
        <div class="t12-log-list">${rows}</div>
      </section>`;
  }

  function renderLogPane() {
    const view = normalizeJournalLogView(state.logView);
    const pc = journalViewedProfile();
    const syncedPlayerProfile = !!(pc && clean(pc.id).startsWith('gm-sheet-'));
    const journalAccess = !syncedPlayerProfile || canReadSyncedPlayerJournals();
    const readonly = pc !== currentPc() || !journalCanEditCurrentProfile();
    const views = [
      ['journal', 'Journal'],
      ['people', 'Personer'],
      ['roll', 'Slag'],
      ['chat', 'Chat'],
      ['sync', 'Sync']
    ];
    const remoteSelector = renderJournalProfileSelector(pc);
    let content = '';
    if (view === 'journal') content = journalAccess ? renderJournalPanel(pc, { readonly }) : '<div class="t12-journal-readonly">Spillerjournaler kan bare leses av verifisert GM for dette spillet.</div>';
    if (view === 'people') content = journalAccess ? renderJournalPeoplePanel(pc, { readonly }) : '<div class="t12-journal-readonly">Personregisteret kan bare leses av verifisert GM for dette spillet.</div>';
    if (view === 'chat') content = renderChat();
    if (view === 'roll' || view === 'sync') {
      const entries = filteredLogEntries(view).slice(0, 180);
      const rows = entries.map(renderStructuredLogEntry).join('') || '<div class="t12-empty">Ingen poster i denne visningen.</div>';
      content = `${view === 'sync' ? renderBridgeHealthPanel() : ''}<section class="t12-log-section t12-log-activity"><div class="t12-log-list t12-structured-log-list">${rows}</div></section>`;
    }
    return `<section class="t12-log-pane t12-log-dashboard">
      <div class="t12-section-head">
        <h2>Rollepersonjournal</h2>
        <span>${esc(pc && pc.name || 'Ingen rollperson')}</span>
      </div>
      ${remoteSelector}
      <div class="t12-log-view-tabs" role="tablist" aria-label="Loggvisning">
        ${views.map(([key, label]) => `<button type="button" class="t12-log-view-tab${key === view ? ' active' : ''}" data-action="set-journal-log-view" data-log-view="${esc(key)}" aria-pressed="${key === view ? 'true' : 'false'}">${esc(label)}</button>`).join('')}
      </div>
      ${content}
    </section>`;
  }

  function normalizeJournalLogView(value) {
    const normalized = clean(value).toLowerCase();
    return ['journal', 'people', 'roll', 'chat', 'sync'].includes(normalized) ? normalized : 'journal';
  }

  function canReadSyncedPlayerJournals(user) {
    const identity = user || state.user || {};
    return identity.activeGameVerified === true && !!clean(identity.activeGameName) && identity.isGameGM === true;
  }

  function journalRemoteProfiles() {
    if (!canReadSyncedPlayerJournals()) return [];
    return (state.gmSheets || []).map((sheet, index) => {
      const source = parseFetchedSheetPayload(sheet && (sheet.sheetData || sheet.profile || sheet.data || sheet));
      if (!source) return null;
      const profile = normalizeProfile(JSON.parse(JSON.stringify(source)));
      profile._journalRemoteId = clean(sheet.id || sheet.path || sheet.loginUsername || sheet.username || `${profile.name}-${index}`);
      profile._journalRemotePlayer = clean(sheet.playerName || sheet.loginUsername || sheet.username || profile.player || '');
      profile._journalRemote = true;
      return profile;
    }).filter(Boolean);
  }

  function journalViewedProfile() {
    const remotes = journalRemoteProfiles();
    const remote = remotes.find((profile) => profile._journalRemoteId === state.journalReadSheetId);
    if (remote) return remote;
    if (state.journalReadSheetId && !remote) state.journalReadSheetId = '';
    return currentPc();
  }

  function journalCanEditCurrentProfile() {
    const viewed = journalViewedProfile();
    return !!(viewed && viewed === currentPc() && !viewed._journalRemote);
  }

  function renderJournalProfileSelector(pc) {
    const remotes = journalRemoteProfiles();
    if (!remotes.length) return '';
    const options = [`<option value="">Aktiv rollperson: ${esc(currentPc() && currentPc().name || '-')}</option>`].concat(remotes.map((profile) => (
      `<option value="${esc(profile._journalRemoteId)}"${profile._journalRemoteId === state.journalReadSheetId ? ' selected' : ''}>${esc(profile.name)}${profile._journalRemotePlayer ? ` - ${esc(profile._journalRemotePlayer)}` : ''}</option>`
    ))).join('');
    return `<label class="t12-journal-profile-select"><span>Les spillerjournal</span><select data-state="journalReadSheetId">${options}</select></label>`;
  }

  function normalizeLogFilter(value) {
    const normalized = clean(value).toLowerCase();
    return ['all', 'roll', 'chat', 'journal', 'sync'].includes(normalized) ? normalized : 'all';
  }

  function logFilterOptions() {
    return [
      { key: 'all', label: 'Alle' },
      { key: 'roll', label: 'Slag' },
      { key: 'chat', label: 'Chat' },
      { key: 'journal', label: 'Journal' },
      { key: 'sync', label: 'Sync' }
    ];
  }

  function logFilterLabel(filter) {
    const found = logFilterOptions().find((item) => item.key === filter);
    return found ? found.label : 'Alle';
  }

  function renderLogFilterBar(activeFilter) {
    return `<div class="t12-log-filter-bar" role="tablist" aria-label="Loggfilter">
      ${logFilterOptions().map((item) => `<button type="button" class="t12-log-filter${item.key === activeFilter ? ' active' : ''}" data-action="set-log-filter" data-log-filter="${esc(item.key)}"><span>${esc(item.label)}</span><b>${esc(logFilterCount(item.key))}</b></button>`).join('')}
    </div>`;
  }

  function logFilterCount(filter) {
    return filteredLogEntries(filter).length;
  }

  function filteredLogEntries(filter) {
    const active = normalizeLogFilter(filter);
    return structuredLogEntries().filter((entry) => active === 'all' || logEntryCategory(entry) === active);
  }

  function structuredLogEntries() {
    const rows = [];
    (state.rollLog || []).forEach((entry, index) => {
      if (!entry) return;
      rows.push(Object.assign({ _sortAt: logEntrySortTime(entry, index) }, entry));
    });
    ensureJournal(currentPc()).forEach((entry) => {
      rows.push({
        id: entry.id,
        kind: 'journal',
        label: journalTypeLabel(entry.type),
        summary: entry.text,
        detail: entry.detail,
        when: entry.when || formatLogTime(entry.at),
        journalType: entry.type,
        journalSource: entry.source,
        _sortAt: toInt(entry.at, Date.now())
      });
    });
    syncLogEntries().forEach((entry) => rows.push(entry));
    return rows.sort((a, b) => (b._sortAt || 0) - (a._sortAt || 0));
  }

  function syncLogEntries() {
    const rows = [];
    const pc = currentPc();
    const now = Date.now();
    if (state.syncStatus) {
      rows.push({ id: 'sync-status', kind: 'sync', label: 'Sync', summary: state.syncStatus, when: '', _sortAt: now - 1 });
    }
    if (pc && pc.sync && (pc.sync.status || pc.sync.lastSentAt || pc.sync.lastAckAt || pc.sync.lastError)) {
      rows.push({
        id: `sync-${pc.id || 'active'}`,
        kind: 'sync',
        label: 'Rollperson-sync',
        summary: [pc.sync.status, pc.sync.lastError].filter(Boolean).join(' / ') || 'Lokal syncstatus',
        detail: [`Sendt: ${pc.sync.lastSentAt || '-'}`, `Kvittert: ${pc.sync.lastAckAt || '-'}`].join('\n'),
        when: pc.sync.lastAckAt || pc.sync.lastSentAt || '',
        _sortAt: logTimeToMs(pc.sync.lastAckAt || pc.sync.lastSentAt) || now - 2
      });
    }
    (state.slOutbox || []).slice(0, 40).forEach((item, index) => {
      rows.push({
        id: item.id || `sl-outbox-${index}`,
        kind: 'sync',
        label: item.kind || 'SL-sending',
        summary: `${item.to || 'mottaker'}: ${item.status || 'ukjent'}`,
        detail: item.title || item.message || '',
        when: item.when || '',
        _sortAt: logTimeToMs(item.when) || now - 100 - index
      });
    });
    return rows;
  }

  function renderStructuredLogEntry(entry) {
    if (logEntryCategory(entry) === 'journal') return renderJournalLogEntry(entry);
    if (logEntryCategory(entry) === 'sync') return renderSyncLogEntry(entry);
    return renderLogEntry(entry);
  }

  function renderJournalLogEntry(entry) {
    const detail = clean(entry.detail || entry.journalSource || '');
    return `<button type="button" class="t12-log-entry t12-structured-log-entry outcome-journal" data-log-detail="${esc(entry.id || '')}" aria-label="${esc(`${entry.summary || 'Journal'}: klikk for detaljer.`)}">
      <span class="t12-log-icon">${esc(journalTypeLabel(entry.journalType || entry.kind, true))}</span>
      <b class="t12-log-field-name">${esc(entry.summary || 'Journal')}</b>
      ${detail ? `<small>${esc(detail)}</small>` : ''}
      ${entry.when ? `<small>${esc(entry.when)}</small>` : ''}
    </button>`;
  }

  function renderSyncLogEntry(entry) {
    return `<button type="button" class="t12-log-entry t12-structured-log-entry outcome-sync" data-log-detail="${esc(entry.id || '')}" aria-label="${esc(`${entry.label || 'Sync'}: ${entry.summary || ''}. Klikk for detaljer.`)}">
      <span class="t12-log-icon">S</span>
      <b class="t12-log-field-name">${esc(entry.label || 'Sync')}</b>
      <span>${esc(entry.summary || '')}</span>
      ${entry.when ? `<small>${esc(entry.when)}</small>` : ''}
    </button>`;
  }

  function logEntryCategory(entry) {
    if (!entry) return 'roll';
    if (entry.kind === 'chat') return 'chat';
    if (entry.kind === 'journal') return 'journal';
    if (entry.kind === 'sync' || entry.kind === 'private' || /^sync/.test(clean(entry.kind))) return 'sync';
    return 'roll';
  }

  function logEntrySortTime(entry, index) {
    return logTimeToMs(entry && (entry.timestamp || entry.at || entry.when)) || (Date.now() - toInt(index, 0));
  }

  function logTimeToMs(value) {
    if (Number.isFinite(Number(value))) return Number(value);
    const text = clean(value);
    if (!text) return 0;
    const parsed = Date.parse(text);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function formatLogTime(value) {
    const ms = Number.isFinite(Number(value)) ? Number(value) : Date.now();
    return new Date(ms).toLocaleString('no-NO');
  }

  function renderLegacyJournalPanel(pc) {
    const entries = ensureJournal(pc).slice(0, 80);
    const rows = entries.map(renderJournalEntry).join('') || '<div class="t12-empty">Ingen journalposter ennå.</div>';
    return `<section class="t12-journal-panel">
      <div class="t12-log-section-head">
        <b>Arkiv / journal</b>
        <span>${esc(entries.length)} poster</span>
      </div>
      <div class="t12-journal-add">
        <select data-journal-type>${journalTypeOptions().map((item) => `<option value="${esc(item.value)}">${esc(item.label)}</option>`).join('')}</select>
        <input data-journal-text placeholder="Kort hendelse">
        <button type="button" data-action="add-journal-entry">Legg til</button>
        <textarea data-journal-detail rows="2" placeholder="Detalj / notat"></textarea>
      </div>
      <div class="t12-journal-list">${rows}</div>
    </section>`;
  }

  function renderLegacyJournalEntry(entry) {
    return `<article class="t12-journal-entry ${esc(entry.type || 'note')}">
      <div class="t12-journal-marker">${esc(journalTypeLabel(entry.type, true))}</div>
      <div class="t12-journal-body">
        <b>${esc(entry.text || '')}</b>
        ${entry.detail ? `<span>${esc(entry.detail)}</span>` : ''}
        <small>${esc(entry.when || formatLogTime(entry.at))}${entry.source ? ` / ${esc(entry.source)}` : ''}</small>
      </div>
      <button type="button" data-action="delete-journal-entry" data-journal-id="${esc(entry.id)}">Slett</button>
    </article>`;
  }

  function ensureLegacyJournal(pc) {
    if (!pc || typeof pc !== 'object') return [];
    pc.journal = Array.isArray(pc.journal) ? pc.journal : [];
    const seen = new Set();
    pc.journal = pc.journal.map(normalizeJournalEntry).filter((entry) => {
      if (!entry || seen.has(entry.id)) return false;
      seen.add(entry.id);
      return true;
    }).sort((a, b) => (toInt(b.at, 0) || logTimeToMs(b.when)) - (toInt(a.at, 0) || logTimeToMs(a.when))).slice(0, 200);
    return pc.journal;
  }

  function normalizeLegacyJournalEntry(entry) {
    const source = entry && typeof entry === 'object' ? entry : { text: entry };
    const text = clean(source.text || source.title || source.summary || '');
    if (!text) return null;
    const at = toInt(source.at || source.timestamp, logTimeToMs(source.when) || Date.now());
    return {
      id: clean(source.id) || uid('journal'),
      at,
      when: clean(source.when) || formatLogTime(at),
      type: normalizeJournalType(source.type || source.kind || source.category),
      text,
      detail: clean(source.detail || source.description || source.note || ''),
      source: clean(source.source || '')
    };
  }

  function legacyJournalTypeOptions() {
    return [
      { value: 'note', label: 'Notat' },
      { value: 'conflict', label: 'Konflikt' },
      { value: 'damage', label: 'Skade' },
      { value: 'development', label: 'Utvikling' },
      { value: 'gear', label: 'Utstyr' },
      { value: 'magic', label: 'Magi/gru' },
      { value: 'story', label: 'Fortelling' }
    ];
  }

  function normalizeLegacyJournalType(value) {
    const normalized = clean(value).toLowerCase();
    if (['conflict', 'konflikt', 'kamp'].includes(normalized)) return 'conflict';
    if (['damage', 'skade', 'blod', 'pust'].includes(normalized)) return 'damage';
    if (['development', 'utvikling', 'xp'].includes(normalized)) return 'development';
    if (['gear', 'utstyr', 'vapen', 'våpen'].includes(normalized)) return 'gear';
    if (['magic', 'magi', 'gru'].includes(normalized)) return 'magic';
    if (['story', 'fortelling', 'scene'].includes(normalized)) return 'story';
    return 'note';
  }

  function legacyJournalTypeLabel(type, compact) {
    const label = {
      conflict: 'Konflikt',
      damage: 'Skade',
      development: 'Utvikling',
      gear: 'Utstyr',
      magic: 'Magi',
      story: 'Fortelling',
      note: 'Notat'
    }[normalizeJournalType(type)] || 'Notat';
    return compact ? label.slice(0, 3).toUpperCase() : label;
  }

  function addLegacyManualJournalEntry() {
    const pc = currentPc();
    if (!pc) return;
    const type = (document.querySelector('[data-journal-type]') || {}).value || 'note';
    const textInput = document.querySelector('[data-journal-text]');
    const detailInput = document.querySelector('[data-journal-detail]');
    const text = clean(textInput && textInput.value);
    if (!text) {
      setStatus('Skriv en kort journalhendelse først.');
      if (textInput) textInput.focus();
      return;
    }
    addJournal(text, { type, detail: detailInput && detailInput.value, source: 'LOGG' });
    if (textInput) textInput.value = '';
    if (detailInput) detailInput.value = '';
    persistSoon();
    render();
  }

  function deleteLegacyJournalEntry(id) {
    const pc = currentPc();
    if (!pc || !id) return;
    const entry = ensureJournal(pc).find((item) => item.id === id);
    if (!entry) return;
    if (!window.confirm(`Slett journalposten "${entry.text}"?`)) return;
    pc.journal = ensureJournal(pc).filter((item) => item.id !== id);
    persistSoon();
    render();
  }

  function renderJournalPanel(pc, options) {
    const opts = options || {};
    ensureJournal(pc);
    const usage = journalUsage(pc);
    const entries = journalFilteredEntries(pc).slice(0, 240);
    const rows = entries.map((entry) => renderJournalEntry(entry, pc, opts)).join('') || '<div class="t12-empty">Ingen journalposter passer filteret.</div>';
    const usagePercent = Math.min(100, Math.round((usage.ratio || 0) * 100));
    const warning = usage.warning ? `<div class="t12-journal-budget${usage.full ? ' full' : ''}"><b>Journal ${esc(usagePercent)} %</b><span>${esc(usage.entries)} poster / ${esc(formatJournalBytes(usage.bytes))}</span>${opts.readonly ? '' : '<button type="button" data-action="archive-journal">Arkiver eldre</button>'}</div>` : '';
    return `<section class="t12-journal-panel">
      ${warning}
      ${opts.readonly ? '<div class="t12-journal-readonly">Skrivebeskyttet spillerjournal.</div>' : renderJournalComposer(pc)}
      ${renderJournalFilterBar(pc)}
      <div class="t12-journal-list">${rows}</div>
      ${renderJournalArchivePreview(opts)}
    </section>`;
  }

  function renderJournalComposer(pc) {
    const editing = state.journalEditingId ? ensureJournal(pc).find((entry) => entry.id === state.journalEditingId) : null;
    const draft = ensureJournalDraft(pc, editing);
    const selectedSkills = new Set(draft.skillKeys || []);
    const selectedPeople = new Set(draft.personIds || []);
    return `<form class="t12-journal-composer" data-journal-form>
      <div class="t12-journal-composer-head"><b>${editing ? 'Rediger journalpost' : 'Ny journalpost'}</b>${editing ? '<button type="button" data-action="cancel-journal-edit">Avbryt</button>' : ''}</div>
      <div class="t12-journal-composer-grid">
        <label>Type<select data-journal-type data-journal-field="type" data-render-key="journal-type">${journalTypeOptions().map((item) => `<option value="${esc(item.value)}"${item.value === draft.type ? ' selected' : ''}>${esc(item.label)}</option>`).join('')}</select></label>
        <label>Hendelse<input data-journal-text data-journal-field="text" data-render-key="journal-text" maxlength="240" value="${esc(draft.text)}" placeholder="Hva skjedde?"></label>
        <label>Hendelsestid<input type="datetime-local" data-journal-event-time data-journal-field="eventTime" data-render-key="journal-event-time" value="${esc(draft.eventTime)}"></label>
        <label>Eventyr<input data-journal-adventure data-journal-field="adventure" data-render-key="journal-adventure" maxlength="200" value="${esc(draft.adventure)}"></label>
        <label>Okt / dato<input data-journal-session data-journal-field="session" data-render-key="journal-session" maxlength="200" value="${esc(draft.session)}" placeholder="Valgfritt"></label>
      </div>
      <label class="t12-journal-detail-field"><span>Detaljer</span><textarea data-journal-detail data-journal-field="detail" data-render-key="journal-detail" maxlength="4000" rows="4" placeholder="Hva opplevde rollepersonen, og hvorfor betyr det noe?">${esc(draft.detail)}</textarea></label>
      <fieldset class="t12-journal-link-field"><legend>Ferdigheter</legend><div>${Engine.SKILLS.map((skill) => `<label><input type="checkbox" data-journal-skill="${esc(skill.key)}"${selectedSkills.has(skill.key) ? ' checked' : ''}> ${esc(skill.name)}</label>`).join('')}</div></fieldset>
      <fieldset class="t12-journal-link-field"><legend>Personer</legend><div>${(pc.journalPeople || []).map((person) => `<label><input type="checkbox" data-journal-person="${esc(person.id)}"${selectedPeople.has(person.id) ? ' checked' : ''}> ${esc(person.name)}</label>`).join('') || '<span>Ingen personer registrert enna.</span>'}</div></fieldset>
      <div class="t12-journal-composer-actions"><button type="button" data-action="add-journal-entry">${editing ? 'Lagre endring' : 'Legg til'}</button><button type="button" data-action="show-journal-people">Ny person</button><button type="button" data-action="open-journal-archive">Apne arkiv</button></div>
    </form>`;
  }

  function journalDraftFromEntry(pc, entry) {
    const source = entry || {};
    return {
      profileId: clean(pc && pc.id),
      editingId: clean(entry && entry.id),
      type: normalizeJournalType(source.type || (state.journalPrefillSkillKey ? 'experience' : 'story')),
      text: clean(source.text || ''),
      eventTime: journalEventTimeInputValue(entry || { at: Date.now() }),
      adventure: clean(source.adventure || pc && pc.adventure || ''),
      session: clean(source.session || ''),
      detail: clean(source.detail || ''),
      skillKeys: Array.from(new Set(entry && entry.skillKeys || (state.journalPrefillSkillKey ? [state.journalPrefillSkillKey] : []))).filter(Boolean),
      personIds: Array.from(new Set(entry && entry.personIds || [])).filter(Boolean)
    };
  }

  function ensureJournalDraft(pc, editing) {
    const profileId = clean(pc && pc.id);
    const editingId = clean(editing && editing.id || state.journalEditingId);
    const draft = state.journalDraft;
    if (draft && clean(draft.profileId) === profileId && clean(draft.editingId) === editingId) return draft;
    state.journalDraft = journalDraftFromEntry(pc, editing || null);
    return state.journalDraft;
  }

  function updateJournalDraftFromControl(target) {
    if (!target || !target.closest || !target.closest('[data-journal-form]')) return false;
    const pc = currentPc();
    if (!pc || !journalCanEditCurrentProfile()) return false;
    const editing = state.journalEditingId ? ensureJournal(pc).find((entry) => entry.id === state.journalEditingId) : null;
    const draft = ensureJournalDraft(pc, editing);
    const field = clean(target.dataset && target.dataset.journalField);
    if (field && Object.prototype.hasOwnProperty.call(draft, field)) {
      draft[field] = target.value;
      return true;
    }
    const skillKey = clean(target.dataset && target.dataset.journalSkill);
    if (skillKey) {
      const selected = new Set(draft.skillKeys || []);
      if (target.checked) selected.add(skillKey);
      else selected.delete(skillKey);
      draft.skillKeys = Array.from(selected);
      return true;
    }
    const personId = clean(target.dataset && target.dataset.journalPerson);
    if (personId) {
      const selected = new Set(draft.personIds || []);
      if (target.checked) selected.add(personId);
      else selected.delete(personId);
      draft.personIds = Array.from(selected);
      return true;
    }
    return false;
  }

  function renderJournalFilterBar(pc) {
    const adventures = Array.from(new Set(ensureJournal(pc).map((entry) => clean(entry.adventure)).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'no'));
    const people = pc.journalPeople || [];
    return `<div class="t12-journal-filters">
      <label>Sok<input data-state="journalQuery" value="${esc(state.journalQuery)}" placeholder="Hendelse, person, sted..."></label>
      <label>Type<select data-state="journalTypeFilter"><option value="all">Alle typer</option>${journalTypeOptions().map((item) => `<option value="${esc(item.value)}"${state.journalTypeFilter === item.value ? ' selected' : ''}>${esc(item.label)}</option>`).join('')}</select></label>
      <label>Eventyr<select data-state="journalAdventureFilter"><option value="all">Alle eventyr</option>${adventures.map((value) => `<option value="${esc(value)}"${state.journalAdventureFilter === value ? ' selected' : ''}>${esc(value)}</option>`).join('')}</select></label>
      <label>Ferdighet<select data-state="journalSkillFilter"><option value="all">Alle ferdigheter</option>${Engine.SKILLS.map((skill) => `<option value="${esc(skill.key)}"${state.journalSkillFilter === skill.key ? ' selected' : ''}>${esc(skill.name)}</option>`).join('')}</select></label>
      <label>Person<select data-state="journalPersonFilter"><option value="all">Alle personer</option>${people.map((person) => `<option value="${esc(person.id)}"${state.journalPersonFilter === person.id ? ' selected' : ''}>${esc(person.name)}</option>`).join('')}</select></label>
      <button type="button" data-action="clear-journal-filters">Nullstill</button>
    </div>`;
  }

  function renderJournalEntry(entry, pc, options) {
    const opts = options || {};
    const people = (pc.journalPeople || []).filter((person) => entry.personIds.includes(person.id));
    const skills = Engine.SKILLS.filter((skill) => entry.skillKeys.includes(skill.key));
    const transaction = entry.transaction ? journalTransactionLabel(entry.transaction) : '';
    const links = skills.map((skill) => `<button type="button" data-action="filter-journal-skill" data-journal-skill-key="${esc(skill.key)}">${esc(skill.name)}</button>`)
      .concat(people.map((person) => `<button type="button" data-action="filter-journal-person" data-journal-person-id="${esc(person.id)}">${esc(person.name)}</button>`)).join('');
    const itemLine = (entry.items || []).map((item) => `${formatGearNumber(item.quantity)} ${item.name}`).join(', ');
    return `<article class="t12-journal-entry ${esc(entry.type || 'note')}">
      <div class="t12-journal-marker">${esc(journalTypeLabel(entry.type, true))}</div>
      <div class="t12-journal-body">
        <div class="t12-journal-entry-head"><b>${esc(entry.text || '')}</b><small>${esc(entry.when || formatLogTime(entry.at))}</small></div>
        ${entry.detail ? `<span>${esc(entry.detail)}</span>` : ''}
        ${(entry.adventure || entry.session || transaction || itemLine) ? `<small>${[entry.adventure, entry.session, transaction, itemLine].filter(Boolean).map(esc).join(' / ')}</small>` : ''}
        ${links ? `<div class="t12-journal-links">${links}</div>` : ''}
      </div>
      ${opts.readonly ? '' : `<div class="t12-journal-entry-actions"><button type="button" data-action="edit-journal-entry" data-journal-id="${esc(entry.id)}">Rediger</button><button type="button" data-action="delete-journal-entry" data-journal-id="${esc(entry.id)}">Slett</button></div>`}
    </article>`;
  }

  function renderJournalPeoplePanel(pc, options) {
    const opts = options || {};
    ensureJournal(pc);
    const rows = (pc.journalPeople || []).map((person) => {
      const count = pc.journal.filter((entry) => entry.personIds.includes(person.id)).length;
      return `<article class="t12-journal-person"><button type="button" data-action="filter-journal-person" data-journal-person-id="${esc(person.id)}"><b>${esc(person.name)}</b><span>${esc(person.relation || 'Ingen relasjon')}</span><small>${esc(person.status || 'Ingen status')} / ${esc(count)} hendelser</small></button>${opts.readonly ? '' : `<button type="button" data-action="edit-journal-person" data-journal-person-id="${esc(person.id)}">Rediger</button>`}</article>`;
    }).join('') || '<div class="t12-empty">Ingen personer registrert.</div>';
    return `<section class="t12-journal-people-panel">
      ${opts.readonly ? '' : `<form class="t12-journal-person-form" data-journal-person-form><input type="hidden" data-journal-person-id value=""><label>Navn<input data-journal-person-name maxlength="160" required></label><label>Relasjon<input data-journal-person-relation maxlength="240" placeholder="Alliert, rival, skyldner..."></label><label>Status<input data-journal-person-status maxlength="160" placeholder="Aktiv, savnet, dod..."></label><button type="button" data-action="save-journal-person">Lagre person</button><button type="button" data-action="cancel-journal-person-edit">Nullstill</button></form>`}
      <div class="t12-journal-people-list">${rows}</div>
    </section>`;
  }

  function ensureJournal(pc) {
    if (!pc || typeof pc !== 'object') return [];
    if (Journal && typeof Journal.ensureProfile === 'function') {
      Journal.ensureProfile(pc, { skillKeys: Engine.SKILLS.map((skill) => skill.key) });
      pc.journal.forEach((entry) => { if (!entry.when) entry.when = formatLogTime(entry.at); });
      return pc.journal;
    }
    pc.journal = Array.isArray(pc.journal) ? pc.journal : [];
    return pc.journal;
  }

  function normalizeJournalEntry(entry) {
    if (Journal && typeof Journal.normalizeEntry === 'function') {
      const normalized = Journal.normalizeEntry(entry, 0, { skillKeys: Engine.SKILLS.map((skill) => skill.key) });
      if (normalized && !normalized.when) normalized.when = formatLogTime(normalized.at);
      return normalized;
    }
    return entry;
  }

  function journalTypeOptions() {
    return [
      { value: 'experience', label: 'Erfaring' },
      { value: 'person', label: 'Person / mote' },
      { value: 'deed', label: 'Handling / bragd' },
      { value: 'story', label: 'Fortelling' },
      { value: 'travel', label: 'Sted / reise' },
      { value: 'trade', label: 'Handel' },
      { value: 'gear', label: 'Utstyr' },
      { value: 'conflict', label: 'Konflikt' },
      { value: 'damage', label: 'Skade' },
      { value: 'development', label: 'Utvikling' },
      { value: 'magic', label: 'Magi / gru' },
      { value: 'note', label: 'Notat' }
    ];
  }

  function normalizeJournalType(value) {
    return Journal && Journal.normalizeType ? Journal.normalizeType(value) : (clean(value) || 'note');
  }

  function journalTypeLabel(type, compact) {
    const found = journalTypeOptions().find((item) => item.value === normalizeJournalType(type));
    const label = found ? found.label : 'Notat';
    return compact ? label.replace(/\s*\/.*$/, '').slice(0, 3).toUpperCase() : label;
  }

  function journalUsage(pc) {
    return Journal && Journal.usage ? Journal.usage(pc) : { entries: ensureJournal(pc).length, bytes: 0, ratio: 0, warning: false, full: false };
  }

  function journalFilteredEntries(pc) {
    if (!Journal || !Journal.filterEntries) return ensureJournal(pc);
    return Journal.filterEntries(pc, {
      query: state.journalQuery,
      type: state.journalTypeFilter,
      adventure: state.journalAdventureFilter,
      skillKey: state.journalSkillFilter,
      personId: state.journalPersonFilter
    });
  }

  function formatJournalBytes(bytes) {
    const value = Math.max(0, Number(bytes) || 0);
    return value >= 1024 * 1024 ? `${(value / 1024 / 1024).toFixed(1)} MiB` : `${Math.max(1, Math.round(value / 1024))} KiB`;
  }

  function journalEventTimeInputValue(entry) {
    const date = new Date(entry && entry.at || Date.now());
    if (!Number.isFinite(date.getTime())) return '';
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 16);
  }

  function journalTransactionLabel(transaction) {
    if (!transaction) return '';
    const labels = { buy: 'Kjopt', sell: 'Solgt', receive: 'Mottatt', find: 'Funnet', give: 'Gitt bort', lose: 'Mistet' };
    const value = transaction.totalValueBits ? ` for ${formatMoneyBits(transaction.totalValueBits)}` : '';
    return `${labels[transaction.action] || 'Utstyr'}${value}`;
  }

  function addManualJournalEntry() {
    const pc = currentPc();
    if (!pc || !journalCanEditCurrentProfile()) return setStatus('Denne journalen er skrivebeskyttet.');
    const editing = state.journalEditingId ? ensureJournal(pc).find((entry) => entry.id === state.journalEditingId) : null;
    const draft = ensureJournalDraft(pc, editing);
    const type = draft.type || 'note';
    const textInput = document.querySelector('[data-journal-text]');
    const textValue = clean(draft.text);
    if (!textValue) {
      setStatus('Skriv en kort journalhendelse forst.');
      if (textInput) textInput.focus();
      return;
    }
    const options = {
      type,
      at: Date.parse(draft.eventTime) || Date.now(),
      detail: draft.detail,
      adventure: draft.adventure,
      session: draft.session,
      skillKeys: draft.skillKeys,
      personIds: draft.personIds,
      source: 'LOGG'
    };
    if (state.journalEditingId) {
      const entry = ensureJournal(pc).find((item) => item.id === state.journalEditingId);
      if (!entry) return setStatus('Fant ikke journalposten som skulle redigeres.');
      const next = normalizeJournalEntry(Object.assign({}, entry, options, { text: textValue, updatedAt: Date.now() }));
      if (!next) return;
      pc.journal = pc.journal.map((item) => item.id === entry.id ? next : item);
      state.journalEditingId = '';
      state.journalPrefillSkillKey = '';
      state.journalDraft = null;
      markProfileDirty('Journalpost oppdatert.');
    } else if (!addJournal(textValue, options)) {
      return;
    } else {
      state.journalDraft = null;
    }
    render();
  }

  function deleteJournalEntry(id) {
    const pc = currentPc();
    if (!pc || !id || !journalCanEditCurrentProfile()) return;
    const entry = ensureJournal(pc).find((item) => item.id === id);
    if (!entry || !window.confirm(`Slett journalposten "${entry.text}"?`)) return;
    pc.journal = ensureJournal(pc).filter((item) => item.id !== id);
    if (state.journalEditingId === id) {
      state.journalEditingId = '';
      state.journalDraft = null;
    }
    markProfileDirty('Journalpost slettet.');
    render();
  }

  function editJournalEntry(id) {
    const pc = currentPc();
    if (!pc || !journalCanEditCurrentProfile()) return setStatus('Denne journalen er skrivebeskyttet.');
    const entry = ensureJournal(pc).find((item) => item.id === clean(id));
    if (!entry) return setStatus('Fant ikke journalposten.');
    state.journalEditingId = entry.id;
    state.journalPrefillSkillKey = '';
    state.journalDraft = journalDraftFromEntry(pc, entry);
    state.logView = 'journal';
    render();
  }

  function clearJournalFilters() {
    state.journalQuery = '';
    state.journalTypeFilter = 'all';
    state.journalAdventureFilter = 'all';
    state.journalSkillFilter = 'all';
    state.journalPersonFilter = 'all';
    persistSoon();
    render();
  }

  function filterJournalBySkill(skillKey) {
    state.activePane = 'logg';
    state.logView = 'journal';
    state.journalSkillFilter = clean(skillKey) || 'all';
    state.journalPersonFilter = 'all';
    persistSoon();
    render();
  }

  function filterJournalByPerson(personId) {
    state.activePane = 'logg';
    state.logView = 'journal';
    state.journalPersonFilter = clean(personId) || 'all';
    state.journalSkillFilter = 'all';
    persistSoon();
    render();
  }

  function resetJournalPersonForm() {
    const form = document.querySelector('[data-journal-person-form]');
    if (!form) return;
    form.reset();
    const idInput = form.querySelector('[data-journal-person-id]');
    if (idInput) idInput.value = '';
  }

  function editJournalPerson(personId) {
    const pc = currentPc();
    if (!pc || !journalCanEditCurrentProfile()) return;
    const person = (pc.journalPeople || []).find((item) => item.id === clean(personId));
    const form = document.querySelector('[data-journal-person-form]');
    if (!person || !form) return;
    const fields = {
      '[data-journal-person-id]': person.id,
      '[data-journal-person-name]': person.name,
      '[data-journal-person-relation]': person.relation,
      '[data-journal-person-status]': person.status
    };
    Object.entries(fields).forEach(([selector, value]) => {
      const input = form.querySelector(selector);
      if (input) input.value = value || '';
    });
    const nameInput = form.querySelector('[data-journal-person-name]');
    if (nameInput) nameInput.focus();
  }

  function saveJournalPerson() {
    const pc = currentPc();
    if (!pc || !journalCanEditCurrentProfile()) return setStatus('Denne journalen er skrivebeskyttet.');
    const form = document.querySelector('[data-journal-person-form]');
    if (!form) return;
    const source = {
      id: clean((form.querySelector('[data-journal-person-id]') || {}).value) || uid('person'),
      name: clean((form.querySelector('[data-journal-person-name]') || {}).value),
      relation: clean((form.querySelector('[data-journal-person-relation]') || {}).value),
      status: clean((form.querySelector('[data-journal-person-status]') || {}).value),
      updatedAt: Date.now()
    };
    if (!source.name) return setStatus('Personen ma ha et navn.');
    const person = Journal && Journal.normalizePerson ? Journal.normalizePerson(source) : source;
    if (!person) return setStatus('Kunne ikke lagre personen.');
    const index = (pc.journalPeople || []).findIndex((item) => item.id === person.id);
    if (index >= 0) pc.journalPeople[index] = person;
    else pc.journalPeople.push(person);
    pc.journalPeople.sort((a, b) => a.name.localeCompare(b.name, 'no'));
    markProfileDirty(index >= 0 ? 'Person oppdatert.' : 'Person lagt til.');
    render();
  }

  function renderJournalArchivePreview(options) {
    const preview = state.journalArchivePreview;
    if (!preview || !preview.archive) return '';
    const opts = options || {};
    const archive = preview.archive;
    const pc = Object.assign({}, currentPc(), {
      journal: archive.entries || [],
      journalPeople: archive.people || []
    });
    const rows = (archive.entries || []).slice(0, 80).map((entry) => renderJournalEntry(entry, pc, { readonly: true })).join('');
    return `<section class="t12-journal-archive-preview">
      <div class="t12-section-head"><h3>${esc(archive.title || 'Journalarkiv')}</h3><span>${esc((archive.entries || []).length)} poster</span></div>
      <div class="t12-journal-list">${rows || '<div class="t12-empty">Tomt arkiv.</div>'}</div>
      <div class="t12-journal-composer-actions">${opts.readonly ? '' : '<button type="button" data-action="import-journal-archive">Importer uten duplikater</button>'}<button type="button" data-action="close-journal-archive">Lukk</button></div>
    </section>`;
  }

  async function saveJournalArchiveFile(archive, filename) {
    const json = JSON.stringify(archive, null, 2);
    if (Bridge && Bridge.fileDialog) {
      const result = await Bridge.fileDialog.save(filename, json, {
        title: 'Arkiver rollepersonjournal',
        message: 'Lagre som JSON eller komprimert JSON.br.',
        mimeType: 'application/json',
        canCompress: true,
        allowFile: true,
        allowHome: true,
        allowServer: true,
        allowDownload: true
      });
      return result && result.saved !== false ? result : null;
    }
    if (Bridge && Bridge.brotli && typeof Bridge.brotli.compress === 'function') {
      const base64 = await Bridge.brotli.compress(json);
      downloadBlob(new Blob([base64ToUint8Array(base64)], { type: 'application/octet-stream' }), `${filename}.br`);
      return { saved: true, path: `${filename}.br` };
    }
    download(filename, json);
    return { saved: true, path: filename };
  }

  async function archiveJournal() {
    const pc = currentPc();
    if (!pc || !journalCanEditCurrentProfile()) return setStatus('Denne journalen er skrivebeskyttet.');
    const entries = ensureJournal(pc);
    if (entries.length < 2) return setStatus('Journalen har for fa poster til arkivering.');
    const keepCount = Math.min(100, Math.max(1, Math.ceil(entries.length * 0.4)));
    const archivedEntries = entries.slice(keepCount);
    if (!archivedEntries.length) return setStatus('Ingen eldre journalposter a arkivere.');
    const archive = Journal && Journal.buildArchive
      ? Journal.buildArchive(pc, archivedEntries, { title: `${pc.name} - journalarkiv` })
      : { type: 'skokk-t12-journal-archive', version: 1, title: `${pc.name} - journalarkiv`, entries: archivedEntries, people: pc.journalPeople || [] };
    const filename = `${safeFile(pc.name)}.journal-${new Date().toISOString().slice(0, 10)}.json`;
    try {
      const saved = await saveJournalArchiveFile(archive, filename);
      if (!saved) return setStatus('Arkivering avbrutt. Ingen poster ble fjernet.');
      const archivedIds = new Set(archivedEntries.map((entry) => entry.id));
      pc.journal = entries.filter((entry) => !archivedIds.has(entry.id));
      pc.journalArchives = (pc.journalArchives || []).concat([{
        id: archive.id || uid('archive'),
        createdAt: archive.createdAt || Date.now(),
        title: archive.title || filename,
        entryCount: archivedEntries.length,
        file: fileDialogResultLabel(saved)
      }]);
      markProfileDirty(`${archivedEntries.length} journalposter arkivert.`);
      render();
    } catch (error) {
      setStatus(`Arkivering feilet: ${error.message || error}`);
    }
  }

  async function openJournalArchive() {
    try {
      let textValue = '';
      if (Bridge && Bridge.fileDialog) {
        const result = await Bridge.fileDialog.open({
          title: 'Apne rollepersonjournal',
          message: 'Velg et Skokk-journalarkiv i JSON eller JSON.br.',
          accept: '.json,.json.br,.br,application/json',
          allowFile: true,
          allowHome: true,
          allowServer: true,
          loadContent: true,
          maxTextBytes: 4 * 1024 * 1024
        });
        if (!result || result.loaded === false) return setStatus('Apning avbrutt.');
        textValue = await readProfileImportText(result.content || '', fileDialogResultLabel(result));
      } else {
        const file = await chooseBrowserImportFile('.json,.json.br,.br,application/json');
        textValue = await readProfileImportFile(file);
      }
      const archive = Journal && Journal.parseArchive ? Journal.parseArchive(textValue) : JSON.parse(textValue);
      state.journalArchivePreview = { archive, openedAt: Date.now() };
      render();
    } catch (error) {
      setStatus(`Kunne ikke apne journalarkivet: ${error.message || error}`);
    }
  }

  function importJournalArchivePreview() {
    const pc = currentPc();
    const archive = state.journalArchivePreview && state.journalArchivePreview.archive;
    if (!pc || !archive || !journalCanEditCurrentProfile()) return;
    const candidate = normalizeProfile(JSON.parse(JSON.stringify(pc)));
    const knownPeople = new Set((candidate.journalPeople || []).map((person) => person.id));
    (archive.people || []).forEach((person) => {
      if (!knownPeople.has(person.id)) candidate.journalPeople.push(person);
    });
    const knownEntries = new Set(ensureJournal(candidate).map((entry) => entry.id));
    const additions = (archive.entries || []).filter((entry) => !knownEntries.has(entry.id));
    candidate.journal = candidate.journal.concat(additions);
    ensureJournal(candidate);
    const usage = journalUsage(candidate);
    if (Journal && (usage.entries > Journal.MAX_ENTRIES || usage.bytes > Journal.MAX_BYTES)) return setStatus('Arkivet far ikke plass i aktiv journal. Arkiver eldre poster forst.');
    const profileIndex = state.profiles.findIndex((profile) => profile && profile.id === pc.id);
    if (profileIndex < 0) return setStatus('Fant ikke aktiv rollperson.');
    state.profiles[profileIndex] = candidate;
    state.journalArchivePreview = null;
    markProfileDirty(`${additions.length} journalposter importert uten duplikater.`);
    render();
  }

  function initiativeLogEntries() {
    return state.rollLog.filter((entry) => {
      const result = entry && entry.result || {};
      return result.type === 'initiative' || entry.fieldType === 'initiative';
    }).slice(0, 20);
  }

  function latestInitiativeSummaryLine() {
    const rows = initiativeLogEntries().map((entry) => {
      const result = entry.result || {};
      const total = toInt(result.total, NaN);
      const name = clean(entry.source || entry.label || result.label || 'Initiativ');
      if (!Number.isFinite(total)) return '';
      return `${name} ${total}`;
    }).filter(Boolean);
    return rows.join(' | ');
  }

  function initiativeSummaryLine(conflict) {
    const tracker = state.initiativeTracker ? normalizeInitiativeTracker(state.initiativeTracker) : null;
    if (tracker && tracker.entries.length) {
      return sortInitiativeEntries(tracker.entries)
        .filter((entry) => clean(entry.initiative) !== '')
        .map((entry) => `${entry.name} ${entry.initiative}`)
        .join(' | ');
    }
    return conflictInitiativeLine(conflict || normalizeConflict(currentPc())) || latestInitiativeSummaryLine();
  }

  function bridgeHealth() {
    if (bridgeHealthController) return bridgeHealthController;
    if (!BridgeHealthModule || typeof BridgeHealthModule.createMonitor !== 'function') return null;
    bridgeHealthController = BridgeHealthModule.createMonitor({
      bridge: Bridge,
      esc,
      setStatus,
      render,
      onChange: renderBridgeHealthTray,
      queueSize: bridgeQueueSize
    });
    return bridgeHealthController;
  }

  function bridgeQueueSize() {
    return state.rollLog.filter((entry) => entry && (entry.pending || entry.queued || (entry.kind === 'chat' && entry.pending))).length;
  }

  function renderBridgeHealthPanel() {
    const health = bridgeHealth();
    return health && health.renderPanel ? health.renderPanel() : '';
  }

  function renderBridgeHealthTray() {
    els.bridgeTray = byId('t12-bridge-tray') || els.bridgeTray;
    if (!els.bridgeTray) return;
    hideBridgeTrayTooltip();
    const health = bridgeHealth();
    els.bridgeTray.innerHTML = health && health.renderTray ? health.renderTray() : '';
  }

  function testBridgeHealth() {
    const health = bridgeHealth();
    if (!health || !health.testConnection) throw new Error('Skokk tilkoblingsmodul mangler.');
    return health.testConnection();
  }

  function renderDiceOverlayToggle() {
    els.diceOverlayToggle = byId('t12-dice-overlay-toggle') || els.diceOverlayToggle;
    if (!els.diceOverlayToggle) return;
    const enabled = state.diceOverlayEnabled !== false;
    els.diceOverlayToggle.classList.toggle('off', !enabled);
    els.diceOverlayToggle.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    els.diceOverlayToggle.setAttribute('aria-label', enabled ? '3D-terninger er på' : '3D-terninger er av');
    els.diceOverlayToggle.removeAttribute('title');
  }

  function toggleDiceOverlay() {
    state.diceOverlayEnabled = state.diceOverlayEnabled === false;
    renderDiceOverlayToggle();
    persistSoon();
    setStatus(state.diceOverlayEnabled ? '3D-terninger på.' : '3D-terninger av.');
  }

  function openRuleArticle(ruleId, scope) {
    const id = clean(ruleId || 'grunnkast');
    const selectedScope = scope === 'sl' ? 'sl' : 'player';
    const keys = ruleScopeKeys(selectedScope);
    const exists = ruleArticleById(id, selectedScope) || ruleArticleById(id);
    state[keys.article] = exists ? id : (selectedScope === 'sl' ? 'sl-slp-monster' : 'grunnkast');
    state[keys.group] = exists && exists.group ? exists.group : 'all';
    state.activePane = selectedScope === 'sl' ? 'sl' : 'regler';
    render();
    setStatus('Åpnet regelhjelp.');
  }

  function openFieldHelp(kind, key) {
    const isSkill = kind === 'skill';
    const label = isSkill ? Engine.skillName(key) : Engine.attributeName(key);
    state.rulesQuery = label || '';
    openRuleArticle(isSkill ? `ferdighet-${key}` : `egenskap-${key}`);
    setStatus(`${label || 'Felt'}: åpnet hjelp.`);
  }

  function renderTail() {
    els.status.textContent = state.status || '';
    els.log.innerHTML = diceLogEntries(14).map(renderCompactLogEntry).join('');
  }

  function isDiceLogEntry(entry) {
    return entry && entry.kind !== 'journal';
  }

  function diceLogEntries(limit) {
    const entries = state.rollLog.filter(isDiceLogEntry);
    return Number.isFinite(limit) ? entries.slice(0, limit) : entries;
  }

  function renderLogEntry(entry) {
    return renderVisualLogEntry(entry, false);
  }

  function renderCompactLogEntry(entry) {
    return renderVisualLogEntry(entry, true);
  }

  function renderVisualLogEntry(entry, compact) {
    const outcome = logOutcomeKind(entry);
    const primary = logPrimaryLabel(entry);
    const summary = logVisibleSummary(entry);
    const meta = logVisibleMeta(entry);
    const source = logSourceLabel(entry);
    const fieldKey = logFieldIconKey(entry);
    const classes = ['t12-log-entry', compact ? 'compact' : '', source ? 'has-source' : '', `outcome-${outcome}`, entry.error ? 'error' : '', entry.pending ? 'pending' : '']
      .filter(Boolean)
      .join(' ');
    return `<button type="button" class="${classes}" data-log-detail="${esc(entry.id || '')}" aria-label="${esc(`${primary}: ${summary}. Klikk for detaljer.`)}">
      ${source ? `<span class="t12-log-source">${esc(source)}</span>` : ''}
      <span class="t12-log-field-mark">${fieldIcon(fieldKey)}</span>
      <b class="t12-log-field-name">${esc(primary)}</b>
      ${renderLogOutcome(entry, outcome, summary)}
      ${meta ? `<small>${esc(meta)}</small>` : ''}
    </button>`;
  }

  function renderLogOutcome(entry, outcome, summary) {
    const result = entry && entry.result || {};
    if (result.type === 'raw') {
      const value = result.total == null ? '\u2022' : String(result.total);
      return `<span class="t12-log-outcome t12-log-outcome-neutral" aria-label="${esc(summary)}">${esc(value)}</span>`;
    }
    if (result.type === 'initiative' || outcome === 'initiative') {
      const total = logInitiativeTotal(entry, result, summary);
      if (total) {
        const count = Math.max(1, Math.min(12, total));
        const bars = Array.from({ length: count }, (_, index) => `<i${(index + 1) % 3 === 0 ? ' class="gap"' : ''}></i>`).join('');
        const remote = entry && entry.external ? ' remote' : '';
        return `<span class="t12-log-outcome t12-log-initiative-bars${remote}" aria-label="${esc(summary)}">${bars}</span>`;
      }
    }
    return `<span class="t12-log-outcome t12-log-outcome-${esc(outcome)}" aria-label="${esc(summary)}">${esc(logOutcomeEmoji(outcome))}</span>`;
  }

  function logInitiativeTotal(entry, result, summary) {
    const direct = toInt(result && result.total, 0);
    if (direct) return Math.max(1, Math.min(12, direct));
    const text = clean(`${summary || ''} ${entry && (entry.summary || entry.detail || entry.label || '') || ''}`);
    const labelled = text.match(/\b(?:Initiativ|Time)\b[^\d]*(\d{1,2})\b/i);
    if (labelled) return Math.max(1, Math.min(12, toInt(labelled[1], 0)));
    const parsed = parseBroadcastInitiative({
      result: entry && entry.summary,
      calculation: entry && entry.summary,
      raw: entry && entry.detail
    }, entry && entry.detail);
    if (parsed && parsed.total) return Math.max(1, Math.min(12, toInt(parsed.total, 0)));
    const totalMatch = text.match(/=\s*(\d{1,2})\b/);
    if (totalMatch) return Math.max(1, Math.min(12, toInt(totalMatch[1], 0)));
    return 0;
  }

  function logOutcomeKind(entry) {
    if (!entry) return 'neutral';
    if (entry.error) return 'error';
    if (entry.pending) return 'pending';
    const result = entry.result || {};
    const text = clean(`${entry.kind || ''} ${entry.label || ''} ${entry.summary || ''} ${entry.detail || ''} ${result.outcome || ''}`).toLowerCase();
    if (result.type === 'initiative' || /initiativ/.test(text)) return 'initiative';
    if (result.criticalSuccess || /kritisk suksess|kritisk success|perfekt/.test(text)) return 'critical';
    if (result.criticalFailure || /kritisk feil|fummel|katastrofe/.test(text)) return 'fumble';
    if (result.success === true || /suksess|success|lykkes/.test(text)) return 'success';
    if (result.success === false || /misly|feil/.test(text)) return 'failure';
    if (entry.kind === 'chat') return 'chat';
    if (entry.kind === 'journal') return 'journal';
    if (entry.kind === 'sync' || entry.kind === 'private') return 'sync';
    return 'neutral';
  }

  function logOutcomeIcon(kind) {
    if (kind === 'critical') return 'KR';
    if (kind === 'success') return 'OK';
    if (kind === 'failure') return 'X';
    if (kind === 'fumble') return '!';
    if (kind === 'initiative') return 'I';
    if (kind === 'pending') return '...';
    if (kind === 'error') return '!';
    if (kind === 'chat') return 'CH';
    if (kind === 'journal') return 'J';
    if (kind === 'sync') return 'S';
    return '-';
  }

  function logOutcomeEmoji(kind) {
    if (kind === 'critical') return '\u2605';
    if (kind === 'success') return '\u2713';
    if (kind === 'failure') return '\u00d7';
    if (kind === 'fumble') return '\u25c6';
    if (kind === 'initiative') return '|||';
    if (kind === 'pending') return '\u2026';
    if (kind === 'error') return '!';
    if (kind === 'chat') return '\u00bb';
    if (kind === 'journal') return '\u2022';
    if (kind === 'sync') return '\u21c4';
    return '\u2022';
  }

  function logPrimaryLabel(entry) {
    const result = entry && entry.result || {};
    if (result.type === 'raw') return result.label || 'Terning';
    if (result.type === 'skill' && result.gear && result.gear.name) return result.gear.name;
    if (result.type === 'skill' && result.skillName) return result.skillName;
    if (result.type === 'attribute' && result.attributeName) return result.attributeName;
    if (result.type === 'initiative') return 'Initiativ';
    const field = logFieldInfo(entry);
    if (field && field.name) return field.name;
    return clean(entry && (entry.label || entry.kind)) || 'Logg';
  }

  function logVisibleSummary(entry) {
    if (!entry) return '';
    if (entry.pending) return 'Venter';
    if (entry.error) return 'Feil';
    const result = entry.result || {};
    if (result.type === 'raw') return result.total == null ? clean(result.summary || 'Resultat') : `Sum ${result.total}`;
    if (result.type === 'initiative') {
      const basis = result.attributeName ? ` (${result.attributeName} ${toInt(result.attributeValue, 0)})` : '';
      return result.total ? `Time ${result.total}${basis}` : `Initiativ${basis}`;
    }
    if (entry.kind === 'roll') {
      if (result.type === 'skill' && result.gear && result.success) {
        const effect = gearEffectSummary(result.gear);
        if (effect) return effect;
      }
      if (result.zone) return result.zone;
      const field = logFieldInfo(entry);
      return field && field.name ? field.name : 'Resultat';
    }
    return clean(entry.summary || '');
  }

  function logSourceLabel(entry) {
    if (!entry || entry.kind !== 'roll') return '';
    const source = clean(entry.source || entry.label);
    if (!source) return '';
    if (entry.showSource) return source;
    if (!entry.external) return '';
    const pc = currentPc();
    const own = [pc && pc.name, state.user && state.user.displayName, state.user && state.user.username]
      .map(clean)
      .filter(Boolean)
      .map((item) => item.toLowerCase());
    if (own.includes(source.toLowerCase())) return '';
    return source;
  }

  function logFieldInfo(entry) {
    const result = entry && entry.result || {};
    if (result.type === 'skill' && result.skillKey) {
      return { key: result.skillKey, name: result.skillName || Engine.skillName(result.skillKey), type: 'skill' };
    }
    if (result.type === 'attribute' && result.attributeKey) {
      return { key: result.attributeKey, name: result.attributeName || Engine.attributeName(result.attributeKey), type: 'attribute' };
    }
    if (result.type === 'initiative') return { key: 'initiative', name: 'Initiativ', type: 'initiative' };
    if (entry && entry.fieldKey) return { key: entry.fieldKey, name: entry.fieldName || entry.fieldKey, type: entry.fieldType || 'field' };
    const text = clean(`${entry && entry.summary || ''} ${entry && entry.detail || ''} ${entry && entry.label || ''}`).toLowerCase();
    if (/initiativ/.test(text)) return { key: 'initiative', name: 'Initiativ', type: 'initiative' };
    const skill = Engine.SKILLS.find((item) => text.includes(clean(item.name).toLowerCase()) || text.includes(clean(item.key).toLowerCase()));
    if (skill) return { key: skill.key, name: skill.name, type: 'skill' };
    const attribute = Engine.ATTRIBUTES.find((item) => text.includes(clean(item.name).toLowerCase()) || text.includes(clean(item.key).toLowerCase()));
    if (attribute) return { key: attribute.key, name: attribute.name, type: 'attribute' };
    return null;
  }

  function logFieldIconKey(entry) {
    const result = entry && entry.result || {};
    if (result.type === 'raw' || entry && entry.fieldType === 'raw') return 'dice';
    const field = logFieldInfo(entry);
    if (field && field.key) return field.key;
    const kind = logOutcomeKind(entry);
    if (kind === 'initiative') return 'initiative';
    if (kind === 'journal') return 'laere';
    if (kind === 'chat') return 'skikk';
    return 'mysterier';
  }

  function logVisibleMeta(entry) {
    const result = entry && entry.result || {};
    if (result.difficultyName && result.type === 'skill' && result.gear && result.skillName) return `${result.difficultyName} - ${result.skillName}`;
    if (result.difficultyName) return result.difficultyName;
    if (entry && entry.when) return entry.when;
    return '';
  }

  function logDetailRows(entry) {
    const result = entry && entry.result || {};
    const rows = [];
    const add = (label, value) => {
      const text = Array.isArray(value) ? value.join(', ') : clean(value);
      if (text) rows.push([label, text]);
    };
    if (entry && entry.kind === 'journal') {
      add('Type', journalTypeLabel(entry.journalType || entry.kind));
      add('Tid', entry.when);
      add('Hendelse', entry.summary);
      add('Detalj', entry.detail);
      add('Kilde', entry.journalSource);
      return rows;
    }
    if (entry && entry.kind === 'sync') {
      add('Type', entry.label || 'Sync');
      add('Tid', entry.when);
      add('Status', entry.summary);
      add('Detalj', entry.detail);
      return rows;
    }
    add('Fra', logSourceLabel(entry));
    add('Tid', entry && entry.when);
    add('Kilde', entry && entry.label);
    add('Slag', result.label || logPrimaryLabel(entry));
    add('Utfall', result.outcome || logVisibleSummary(entry));
    add('Vanskelighet', result.difficultyName);
    if (result.gear) {
      add('Utstyr', result.gear.name);
      add('Utstyrseffekt', gearEffectSummary(result.gear));
      add('Utstyrsferdighet', result.skillName);
    }
    add('Maal', result.target);
    add('Sektor', result.kept);
    add('Sone', result.zone);
    add('Terninger', result.diceValues);
    add('Ekko', result.echoUsed ? result.echo : '');
    add('Sum', result.total);
    add('Synlig linje', entry && entry.summary);
    add('Detalj', entry && entry.detail);
    return rows;
  }

  function logDetailText(entry) {
    return logDetailRows(entry).map((row) => `${row[0]}: ${row[1]}`).join('\n');
  }

  function showLogDetail(x, y, entryId) {
    const entry = structuredLogEntries().find((item) => item.id === entryId);
    if (!entry) return;
    closeLogDetail();
    const popover = document.createElement('div');
    popover.id = 't12-log-detail-popover';
    popover.className = `t12-log-detail-popover outcome-${logOutcomeKind(entry)}`;
    const rows = logDetailRows(entry);
    popover.innerHTML = `<div class="t12-log-detail-head">
      <span class="t12-log-field-mark">${fieldIcon(logFieldIconKey(entry))}</span>
      <b>${esc(logPrimaryLabel(entry))}</b>
      <em>${renderLogOutcome(entry, logOutcomeKind(entry), logVisibleSummary(entry))}</em>
    </div>
    <dl>${rows.map((row) => `<div><dt>${esc(row[0])}</dt><dd>${esc(row[1])}</dd></div>`).join('')}</dl>`;
    document.body.appendChild(popover);
    logDetailPopover = popover;
    positionLogDetailPopover(x, y);
  }

  function positionLogDetailPopover(x, y) {
    if (!logDetailPopover) return;
    const rect = logDetailPopover.getBoundingClientRect();
    const left = Math.max(8, Math.min(window.innerWidth - rect.width - 8, x + 12));
    const top = Math.max(8, Math.min(window.innerHeight - rect.height - 8, y + 12));
    logDetailPopover.style.left = `${left}px`;
    logDetailPopover.style.top = `${top}px`;
  }

  function closeLogDetail() {
    if (logDetailPopover) logDetailPopover.remove();
    logDetailPopover = null;
  }

  function handleClick(event) {
    if (event.target.closest('#t12-log-detail-popover')) return;
    const commandButton = event.target.closest('[data-command-index]');
    if (commandButton) {
      event.preventDefault();
      selectCommandPaletteItem(toInt(commandButton.getAttribute('data-command-index'), -1));
      return;
    }
    if (commandPaletteEl && commandPaletteEl.style.display === 'block' && !event.target.closest('.t12-command-palette')) {
      closeCommandPalette();
    }
    const diceAcButton = event.target.closest('[data-dice-ac-index]');
    if (diceAcButton) {
      event.preventDefault();
      selectDiceAutocompleteItem(toInt(diceAcButton.getAttribute('data-dice-ac-index'), -1), { roll: true });
      return;
    }
    if (!event.target.closest('#dice-input') && !event.target.closest('.t12-dice-autocomplete')) {
      hideDiceAutocomplete();
    }
    const logDetailButton = event.target.closest('[data-log-detail]');
    if (logDetailButton) {
      event.preventDefault();
      showLogDetail(event.clientX, event.clientY, logDetailButton.dataset.logDetail);
      return;
    }
    closeLogDetail();
    const tooltipRuleButton = event.target.closest('.t12-field-tooltip [data-tooltip-rule]');
    if (tooltipRuleButton) {
      event.preventDefault();
      openRuleArticle(tooltipRuleButton.dataset.tooltipRule);
      hideFieldTooltip();
      return;
    }
    const contextSubmenuToggle = event.target.closest('[data-context-submenu-toggle]');
    if (contextSubmenuToggle) {
      event.preventDefault();
      const group = contextSubmenuToggle.closest('.t12-context-submenu');
      if (group) group.classList.toggle('open');
      return;
    }
    const contextButton = event.target.closest('[data-context-action]');
    if (contextButton) {
      event.preventDefault();
      const action = contextButton.dataset.contextAction;
      const valueInput = contextButton.closest('#t12-context-menu')?.querySelector('[data-context-value]');
      const contextValue = valueInput ? valueInput.value : '';
      closeContextMenu();
      handleContextActionV2(action, contextValue);
      return;
    }
    if (event.target.closest('#t12-context-menu')) return;
    closeContextMenu();
    const resourceTarget = event.target.closest('[data-resource-action]');
    if (resourceTarget && resourceTarget.dataset.resourceAction === 'blod') {
      event.preventDefault();
      adjustResource('blod', -1, 'Blod-skade');
      return;
    }
    if (resourceTarget && resourceTarget.dataset.resourceAction === 'pust') {
      event.preventDefault();
      adjustResource('pust', -1, 'brukt');
      return;
    }
    const paneLink = event.target.closest('[data-pane]');
    if (paneLink) {
      event.preventDefault();
      state.activePane = normalizePaneKey(paneLink.dataset.pane);
      render();
      return;
    }
    const gearItemButton = event.target.closest('[data-gear-item]');
    if (gearItemButton) {
      event.preventDefault();
      const pc = currentPc();
      pc._selectedGearItemId = gearItemButton.dataset.gearItem;
      render();
      return;
    }
    const conflictRow = event.target.closest('[data-conflict-select]');
    if (conflictRow && !event.target.matches('input, select, button, textarea')) {
      event.preventDefault();
      const pc = currentPc();
      normalizeConflict(pc).selectedId = conflictRow.dataset.conflictSelect;
      markProfileDirty('Konfliktdeltager valgt.');
      render();
      return;
    }
    const conflictRemove = event.target.closest('[data-action="conflict-remove"][data-conflict-id]');
    if (conflictRemove) {
      event.preventDefault();
      removeConflictParticipant(conflictRemove.dataset.conflictId);
      return;
    }
    const removeGear = event.target.closest('[data-remove-gear]');
    if (removeGear) {
      event.preventDefault();
      const pc = currentPc();
      pc.gear = pc.gear.filter((item) => item.instanceId !== removeGear.dataset.removeGear);
      markProfileDirty('Utstyr fjernet lokalt.');
      render();
      return;
    }
    const removeTrait = event.target.closest('[data-remove-custom-trait]');
    if (removeTrait) {
      event.preventDefault();
      currentPc().customTraits = (currentPc().customTraits || []).filter((item) => item.id !== removeTrait.dataset.removeCustomTrait);
      markProfileDirty('Fritt særpreg fjernet lokalt.');
      render();
      return;
    }
    const removeSecret = event.target.closest('[data-remove-custom-secret]');
    if (removeSecret) {
      event.preventDefault();
      currentPc().customSecrets = (currentPc().customSecrets || []).filter((item) => item.id !== removeSecret.dataset.removeCustomSecret);
      markProfileDirty('Fri hemmelighet fjernet lokalt.');
      render();
      return;
    }
    const logFilterButton = event.target.closest('[data-action="set-log-filter"][data-log-filter]');
    if (logFilterButton) {
      event.preventDefault();
      state.logFilter = normalizeLogFilter(logFilterButton.dataset.logFilter);
      persistSoon();
      render();
      return;
    }
    const journalDeleteButton = event.target.closest('[data-action="delete-journal-entry"][data-journal-id]');
    if (journalDeleteButton) {
      event.preventDefault();
      deleteJournalEntry(journalDeleteButton.dataset.journalId);
      return;
    }
    const adventureClockButton = event.target.closest('[data-clock-select]');
    if (adventureClockButton) {
      event.preventDefault();
      if (!canManageAdventureClocks()) return;
      state.selectedAdventureClockId = clean(adventureClockButton.dataset.clockSelect);
      persistSoon();
      render();
      return;
    }
    const slGroupButton = event.target.closest('[data-sl-group-select]');
    if (slGroupButton) {
      event.preventDefault();
      state.selectedSlGroupId = slGroupButton.dataset.slGroupSelect;
      state.selectedSlGroupEntryId = '';
      render();
      return;
    }
    const slGroupEntryButton = event.target.closest('[data-sl-group-entry-select]');
    if (slGroupEntryButton) {
      event.preventDefault();
      state.selectedSlGroupEntryId = slGroupEntryButton.dataset.slGroupEntrySelect;
      render();
      return;
    }
    const abilitySelectButton = event.target.closest('[data-ability-select-kind][data-ability-select-id]');
    if (abilitySelectButton) {
      event.preventDefault();
      state.abilitySelectedKind = normalizeAbilityKind(abilitySelectButton.dataset.abilitySelectKind);
      state.abilitySelectedId = abilitySelectButton.dataset.abilitySelectId;
      render();
      return;
    }
    const button = event.target.closest('[data-action], [data-roll-skill], [data-roll-attribute], [data-rule-id], [data-conflict-action]');
    if (!button) return;
    event.preventDefault();
    if (button.dataset.rollSkill) rollSkill(button.dataset.rollSkill, 0, 'normal');
    else if (button.dataset.rollAttribute) rollAttribute(button.dataset.rollAttribute, 'normal');
    else if (button.dataset.ruleId) {
      const scope = button.dataset.ruleScope === 'sl' ? 'sl' : 'player';
      const keys = ruleScopeKeys(scope);
      state[keys.article] = button.dataset.ruleId;
      render();
    }
    else if (button.dataset.conflictAction) handleConflictAction(button.dataset.conflictAction);
    else if (button.dataset.action === 'initiative-set-current') setInitiativeCurrent(button.dataset.initiativeEntryId, 'valgt aktiv');
    else handleAction(button.dataset.action, button);
  }

  function handleChange(event) {
    const target = event.target;
    if (target === els.adventureClockImageInput) {
      uploadAdventureClockImage(target.files && target.files[0], target.dataset.clockGraphicKind).catch((error) => {
        state.adventureClockSaveStatus = `Bilde feilet: ${error && error.message || error}`;
        render();
      });
      target.value = '';
      return;
    }
    if (target.dataset.clockField !== undefined) {
      updateAdventureClockField(target);
      return;
    }
    if (target.dataset.clockDialField !== undefined) {
      updateAdventureClockDialField(target);
      return;
    }
    if (updateJournalDraftFromControl(target)) return;
    if (target === els.profileSelect) {
      if (!state.user.isGM) {
        target.value = state.activeId;
        return;
      }
      state.activeId = target.value;
      render();
      return;
    }
    if (target === els.profileAdventureFilter) {
      if (!state.user.isGM) {
        target.value = PROFILE_ADVENTURE_ALL;
        return;
      }
      state.profileAdventureFilter = target.value;
      ensureActiveProfileAdventureFilter();
      render();
      return;
    }
    if (target.dataset.state) {
      state[target.dataset.state] = target.type === 'checkbox' ? target.checked : target.value;
      if (target.dataset.state === 'abilityKind') {
        state.abilityKind = normalizeAbilityKind(state.abilityKind) || 'all';
        state.abilityGroup = 'all';
      }
      if (/^remoteBackup/.test(target.dataset.state)) {
        normalizeRemoteBackupSettings();
        startRemoteBackupScheduler();
      }
      persistSoon();
      render();
      return;
    }
    if (target.dataset.ruleGroup !== undefined) {
      const keys = ruleScopeKeys(target.dataset.ruleScope === 'sl' ? 'sl' : 'player');
      state[keys.group] = target.value || 'all';
      render();
      return;
    }
    if (target.dataset.avatarUpload === '1' || target.dataset.action === 'upload-avatar') {
      handleAvatarUpload(target.files && target.files[0]).catch((error) => setStatus(`Avatar feilet: ${error.message || error}`));
      target.value = '';
      return;
    }
    if (target.dataset.gearStorageSelect !== undefined) {
      const pc = currentPc();
      pc._selectedGearStorageId = target.value;
      pc._selectedGearItemId = '';
      render();
      return;
    }
    if (target.dataset.gearStorageCarried !== undefined) {
      setGearStorageCarried(target.dataset.gearStorageCarried, !!target.checked);
      return;
    }
    if (target.dataset.gearStoragePortable !== undefined) {
      const pc = currentPc();
      normalizeGear(pc);
      const storage = pc.gearStorages.find((item) => item.id === target.dataset.gearStoragePortable);
      if (storage && storage.id !== 'baaret') {
        storage.portable = !!target.checked;
        markProfileDirty('Beholdertype endret.');
        render();
      }
      return;
    }
    if (target.dataset.gearCatalogSelect !== undefined) {
      const found = findGearCatalog(target.value);
      const input = document.querySelector('[data-gear-quick-input]');
      if (found && input) input.value = found.name;
      return;
    }
    if (target.dataset.gearEdit) {
      updateSelectedGearField(target, false);
      return;
    }
    if (target.dataset.conflictField) {
      updateConflictParticipantField(target, false);
      return;
    }
    if (target.dataset.conflictAssistField) {
      updateConflictAssistantField(target, false);
      return;
    }
    if (target.dataset.slGroupField) {
      updateSlGroupField(target, false);
      return;
    }
    if (target.dataset.slEntryField) {
      updateSlGroupEntryField(target, false);
      return;
    }
    if (target.dataset.path) {
      setPath(currentPc(), target.dataset.path, target.type === 'number' ? toInt(target.value, 0) : target.value);
      clampResources(currentPc());
      markProfileDirty('Endringer lagret lokalt.');
      render();
      return;
    }
    if (target.dataset.traitId) {
      toggleArray(currentPc().traits, target.dataset.traitId, target.checked);
      markProfileDirty('Særpreg endret.');
      render();
      return;
    }
    if (target.dataset.secretId) {
      toggleArray(currentPc().secrets, target.dataset.secretId, target.checked);
      markProfileDirty('Hemmelighet endret.');
      render();
      return;
    }
    if (target.dataset.gearField) updateGearField(target);
    persistSoon();
  }

  function handleInput(event) {
    const target = event.target;
    if (target === els.diceInput) {
      state.diceInput = target.value;
      showDiceAutocomplete(target);
      return;
    }
    if (updateJournalDraftFromControl(target)) return;
    if (target.dataset.state) {
      state[target.dataset.state] = target.type === 'checkbox' ? target.checked : target.value;
      if (target.dataset.state === 'rulesQuery' || target.dataset.state === 'slRulesQuery' || target.dataset.state === 'abilityQuery' || target.dataset.state === 'journalQuery') render();
      persistSoon();
      return;
    }
    if (target.dataset.gearEdit) {
      updateSelectedGearField(target, true);
      return;
    }
    if (target.dataset.conflictField) {
      updateConflictParticipantField(target, true);
      return;
    }
    if (target.dataset.conflictAssistField) {
      updateConflictAssistantField(target, true);
      return;
    }
    if (target.dataset.slGroupField) {
      updateSlGroupField(target, true);
      return;
    }
    if (target.dataset.slEntryField) {
      updateSlGroupEntryField(target, true);
      return;
    }
    if (target.dataset.path) {
      const pc = currentPc();
      setPath(pc, target.dataset.path, target.type === 'number' ? toInt(target.value, 0) : target.value);
      if (target.dataset.path === 'xp') syncBonusXpTotals(pc);
      clampResources(pc);
      markProfileDirty('Endringer lagret lokalt.');
      persistSoon();
    }
  }

  function chooseAvatarFile() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/avif,.avif';
    input.dataset.avatarUpload = '1';
    input.tabIndex = -1;
    input.setAttribute('aria-hidden', 'true');
    input.style.position = 'fixed';
    input.style.left = '-10000px';
    input.style.top = '0';
    input.style.opacity = '0';
    const cleanup = () => {
      if (input.parentNode) input.remove();
    };
    input.onchange = () => {
      handleAvatarUpload(input.files && input.files[0])
        .catch((error) => setStatus(`Avatar feilet: ${error.message || error}`))
        .finally(cleanup);
    };
    if ('oncancel' in input) input.oncancel = cleanup;
    document.body.appendChild(input);
    window.setTimeout(cleanup, 60000);
    input.value = '';
    input.click();
  }

  function handleKeydown(event) {
    const key = String(event.key || '').toLowerCase();
    if (event.ctrlKey && !event.altKey && !event.shiftKey && key === 'f11') {
      event.preventDefault();
      toggleCtrlF11FramelessMaximized();
      return;
    }
    if ((event.ctrlKey || event.metaKey) && !event.altKey && key === 'k') {
      event.preventDefault();
      openCommandPalette();
      return;
    }
    if (key === 'escape' && commandPaletteEl && commandPaletteEl.style.display === 'block') {
      event.preventDefault();
      closeCommandPalette();
      return;
    }
    if (event.target === els.diceInput && handleDiceAutocompleteKey(event)) return;
    if (event.key === 'Escape') {
      hideDiceAutocomplete();
      closeContextMenu();
      closeLogDetail();
    }
    if (event.target === els.diceInput && event.key === 'Enter') {
      event.preventDefault();
      hideDiceAutocomplete();
      rollDiceInput();
    }
    if ((event.key === 'Enter' || event.key === ' ') && event.target && event.target.matches('[role="button"][data-action]')) {
      event.preventDefault();
      handleAction(event.target.dataset.action, event.target);
    }
  }

  function handleResize() {
    positionDiceAutocomplete();
    if (hoverTooltip && hoverTooltipField && hoverTooltipField.isConnected) {
      positionFieldTooltip(hoverTooltipField);
    }
    if (state.activePane !== 'formular') return;
    const fieldCount = Engine.ATTRIBUTES.length + Engine.SKILLS.length + FORMULAR_SECONDARY_COUNT;
    const nextWidth = fitFormularFieldWidth(state.formularPreferredFieldWidth, fieldCount);
    if (nextWidth === state.formularFieldWidth) return;
    state.formularFieldWidth = nextWidth;
    applyFormularFieldWidth(nextWidth);
  }

  function initiativeContextRollItems(active, options) {
    const opts = options || {};
    const items = [{
      label: 'Vanlig initiativ',
      detail: 'grunnegenskap',
      open: true,
      submenu: initiativeAttributeRollItems({ includeValues: opts.includeValues !== false })
        .map((item) => Object.assign({}, item, { primary: item.key === 'list' && !active }))
    }];
    if (canControlInitiative() || opts.includeGm) {
      items.push({
        label: 'GM-spesialslag',
        detail: 'konflikt',
        audience: opts.forMap ? 'gm' : 'all',
        submenu: initiativeGmRollItems()
      });
    }
    return items;
  }

  function initiativeGmRollItems() {
    return [
      { label: 'Rull valgt konfliktdeltager', action: 'initiative-roll-selected' },
      { label: 'Rull SLP uten initiativ', action: 'initiative-roll-npcs' },
      { label: 'Rull alle SLP/monster', action: 'initiative-roll-all-npcs' }
    ];
  }

  function initiativeAttributeRollItems(options) {
    const opts = options || {};
    const pc = currentPc();
    const notes = {
      list: 'reaksjon, \u00e5rv\u00e5kenhet, timing',
      stal: 'varslet storml\u00f8p',
      vilje: 'lammende gru',
      rang: 'organisert enhet'
    };
    return INITIATIVE_ATTRIBUTE_KEYS.map((key) => {
      const value = toInt(pc && pc.attributes && pc.attributes[key], 1);
      const name = Engine.attributeName(key);
      return {
        key,
        label: `1T6 + ${name}`,
        detail: opts.includeValues === false
          ? (notes[key] || '')
          : `${name} ${value}${notes[key] ? `, ${notes[key]}` : ''}`,
        action: `roll-initiative:${key}`,
        primary: key === 'list'
      };
    });
  }

  function initiativeMapClockContextItem(options) {
    const opts = options || {};
    const live = opts.mapClockLive == null ? isSkokkMapInitiativeClockLive() : !!opts.mapClockLive;
    const enabled = isSkokkMapInitiativeClockEnabled();
    return {
      label: live ? 'Skjul Map-klokke' : 'Vis Map-klokke',
      action: live ? 'initiative-map-clock:disable' : 'initiative-map-clock:enable',
      detail: live ? 'vist i kart' : (enabled ? 'ikke sendt' : 'av i kart'),
      audience: opts.forMap ? 'gm' : 'all'
    };
  }

  function initiativeButtonContextMenuConfig(options) {
    const opts = options || {};
    const pc = currentPc();
    const listValue = toInt(pc && pc.attributes && pc.attributes.list, 1);
    const includeGm = canControlInitiative() || opts.includeGm;
    const resetItems = [{ label: 'Nullstill eget initiativ', action: 'clear-initiative:self' }];
    if (includeGm) {
      resetItems.push({
        label: 'Nullstill alle initiativ',
        action: 'clear-initiative:all',
        audience: opts.forMap ? 'gm' : 'all'
      });
    }
    const controlItems = includeGm ? (opts.forMap ? [
      { label: 'Neste tur', action: 'initiative-next', audience: 'gm', primary: true },
      { label: 'Forrige tur', action: 'initiative-prev', audience: 'gm' },
      { label: 'Ny runde', action: 'initiative-new-round', audience: 'gm' }
    ] : []).concat([
      { label: 'Bygg fra konflikt', action: 'initiative-sync-conflict', audience: opts.forMap ? 'gm' : 'all' },
      initiativeMapClockContextItem(opts),
      { label: 'Resync initiativ', action: 'initiative-resync', audience: opts.forMap ? 'gm' : 'all' }
    ]) : [];
    return {
      title: 'Initiativ',
      bodyHtml: opts.forMap ? '' : contextHelpHtml(`List er standard: reaksjon, \u00e5rv\u00e5kenhet og timing. SL kan bruke St\u00e5l ved varslet storml\u00f8p, Vilje under lammende gru, eller Rang for organisert enhet. List ${listValue} gir ${listValue + 1}-${Math.min(12, listValue + 6)}.`),
      sections: [
        { title: 'Slag', items: initiativeContextRollItems(false, { includeGm, forMap: opts.forMap, includeValues: !opts.forMap }) },
        { title: 'Styring', audience: opts.forMap ? 'gm' : 'all', items: controlItems },
        { title: 'Nullstill', items: resetItems },
        { title: 'Info', items: [{ label: 'Regel: Initiativ', action: 'open-rule:initiativ' }] }
      ]
    };
  }

  function handleContextMenuV2(event) {
    const skillTarget = event.target.closest('[data-roll-skill]');
    if (skillTarget) {
      event.preventDefault();
      const skillKey = skillTarget.dataset.rollSkill;
      const skill = Engine.skillForKey(skillKey);
      const pc = currentPc();
      const target = skill ? Engine.characterTarget(pc, skill.key, 0) : null;
      const gearItems = skill ? activeGearForSkill(pc, skill.key).map((item) => ({
        label: item.name,
        detail: gearEffectSummary(item),
        submenu: gearDifficultyItems(skillKey, item, target ? target.target : 0)
      })) : [];
      const linkedExperiences = skill ? ensureJournal(pc).filter((entry) => entry.skillKeys.includes(skill.key)) : [];
      const experienceItems = [
        { label: 'Legg til erfaring', action: `journal-add-skill:${skillKey}` },
        { label: `Vis erfaringer (${linkedExperiences.length})`, action: `journal-filter-skill:${skillKey}` }
      ].concat(linkedExperiences.slice(0, 3).map((entry) => ({
        label: entry.text,
        detail: entry.when,
        action: `journal-filter-skill:${skillKey}`
      })));
      showContextMenu(event.clientX, event.clientY, {
        title: skill ? skill.name : 'Ferdighet',
        bodyHtml: target ? contextHelpHtml(skillTooltipBody(pc, skill, target, Engine.odds(target.target, state.diceDifficulty, { type: 'skill' }))) + oddsContextHtml(target.target, 'skill') : '',
        sections: [
          {
            title: 'Slag',
            items: target ? rollDifficultyItems((key) => `roll-skill:${skillKey}:${key}`, target.target, 'skill') : []
          },
          {
            title: 'Utstyr i bruk',
            items: gearItems,
            emptyText: 'Ingen aktivt utstyr for denne ferdigheten.'
          },
          {
            title: 'Erfaringer',
            items: experienceItems
          },
          {
            title: 'Rediger',
            items: [{ label: 'Endre ferdighetsverdi...', action: `edit-skill:${skillKey}` }]
          },
          {
            title: 'Info',
            items: [{ label: 'Ferdighetsinfo', action: `open-field-help:skill:${skillKey}` }]
          }
        ]
      });
      return;
    }
    const attributeTarget = event.target.closest('[data-roll-attribute]');
    if (attributeTarget) {
      event.preventDefault();
      const attributeKey = attributeTarget.dataset.rollAttribute;
      const attributeName = Engine.attributeName(attributeKey);
      showContextMenu(event.clientX, event.clientY, {
        title: attributeName,
        bodyHtml: contextHelpHtml(attributeContextBody(currentPc(), { key: attributeKey, name: attributeName }))
          + oddsContextHtml(toInt(currentPc().attributes[attributeKey], 1), 'attribute'),
        sections: [
          {
            title: 'Slag',
            items: rollDifficultyItems((key) => `roll-attribute:${attributeKey}:${key}`, toInt(currentPc().attributes[attributeKey], 1), 'attribute')
          },
          {
            title: 'Rediger',
            items: [{ label: 'Endre egenskapsverdi...', action: `edit-attribute:${attributeKey}` }]
          },
          {
            title: 'Info',
            items: [{ label: 'Egenskapsinfo', action: `open-field-help:attribute:${attributeKey}` }]
          }
        ]
      });
      return;
    }
    const turnTarget = event.target.closest('[data-initiative-turn-box]');
    if (turnTarget) {
      event.preventDefault();
      const pc = currentPc();
      const listValue = toInt(pc.attributes.list, 1);
      const tracker = state.initiativeTracker ? normalizeInitiativeTracker(state.initiativeTracker) : null;
      const active = tracker && tracker.currentEntryId ? initiativeEntryById(tracker.entries, tracker.currentEntryId) : null;
      const resetItems = [{ label: 'Nullstill eget initiativ', action: 'clear-initiative:self' }];
      const controlItems = canControlInitiative() ? [
        { label: 'Neste tur', action: 'initiative-next', primary: true, disabled: !(tracker && tracker.entries.length) },
        { label: 'Forrige tur', action: 'initiative-prev', disabled: !(tracker && tracker.entries.length) },
        { label: 'Ny runde', action: 'initiative-new-round', disabled: !(tracker && tracker.entries.length) },
        { label: 'Bygg fra konflikt', action: 'initiative-sync-conflict' },
        { label: tracker && tracker.showTurnBannerForGm !== false && tracker.showTurnBannerForPlayers !== false ? 'Skjul tur-boks hos alle' : 'Vis tur-boks hos alle', action: 'initiative-toggle-turn-all' },
        initiativeMapClockContextItem(),
        { label: 'Resync initiativ', action: 'initiative-resync', disabled: !(tracker && tracker.entries.length) }
      ] : [];
      if (canControlInitiative()) resetItems.push({ label: 'Nullstill alle initiativ', action: 'clear-initiative:all' });
      showContextMenu(event.clientX, event.clientY, {
        title: active ? `Tur: ${active.name}` : 'Initiativ',
        bodyHtml: contextHelpHtml(active
          ? `Aktiv tur: ${active.name}. List er standard for initiativ; SL kan bruke St\u00e5l, Vilje eller Rang situasjonsvis.`
          : `List er standard: reaksjon, \u00e5rv\u00e5kenhet og timing. SL kan bruke St\u00e5l ved varslet storml\u00f8p, Vilje under lammende gru, eller Rang for organisert enhet.`),
        sections: [
          { title: 'Slag', items: initiativeContextRollItems(active) },
          { title: 'Styring', items: controlItems, emptyText: 'GM styrer initiativrekkefølgen.' },
          { title: 'Nullstill', items: resetItems },
          { title: 'Info', items: [{ label: 'Regel: Initiativ', action: 'open-rule:initiativ' }] }
        ]
      });
      return;
    }
    const initiativeTarget = event.target.closest('[data-action="roll-initiative"]');
    if (initiativeTarget) {
      event.preventDefault();
      showContextMenu(event.clientX, event.clientY, initiativeButtonContextMenuConfig());
      return;
    }
    const diceTarget = event.target.closest('#dice-input');
    if (diceTarget) {
      event.preventDefault();
      showContextMenu(event.clientX, event.clientY, ROLL_DIFFICULTY_KEYS.map((key) => ({
        label: `Tekstslag: ${difficultyLabel(key)}`,
        action: `set-difficulty:${key}`
      })));
      return;
    }
    const target = event.target.closest('[data-resource-action]');
    if (!target) return;
    event.preventDefault();
    openResourceContext(target.dataset.resourceAction, event.clientX, event.clientY);
  }

  function handleContextActionV2(action, contextValue) {
    const parts = String(action || '').split(':');
    if (parts[0] === 'gear-storage-carry') {
      if (parts[1] !== 'drop' && parts[1] !== 'pickup') return;
      let storageId;
      try { storageId = decodeURIComponent(parts.slice(2).join(':')); } catch (_) { return; }
      setGearStorageCarried(storageId, parts[1] === 'pickup', { portableOnly: true });
      return;
    }
    if (action === 'open-gear-storages') {
      state.activePane = 'utstyr';
      render();
      return;
    }
    if (parts[0] === 'roll-skill') {
      rollSkill(parts[1], 0, parts[2] || state.diceDifficulty);
      return;
    }
    if (parts[0] === 'roll-skill-gear') {
      rollSkillWithGear(parts[1], parts[2], parts[3] || state.diceDifficulty);
      return;
    }
    if (parts[0] === 'roll-attribute') {
      rollAttribute(parts[1], parts[2] || state.diceDifficulty);
      return;
    }
    if (parts[0] === 'roll-shadow-limit') {
      rollResourceLimit('skygge', parts[1] || state.diceDifficulty);
      return;
    }
    if (parts[0] === 'roll-resource-limit') {
      rollResourceLimit(parts[1], parts[2] || state.diceDifficulty);
      return;
    }
    if (parts[0] === 'roll-initiative') {
      rollInitiative(parts[1] || 'list');
      return;
    }
    if (parts[0] === 'clear-initiative') {
      clearInitiatives(parts[1] || 'self');
      return;
    }
    if (parts[0] === 'initiative-map-clock') {
      setSkokkMapInitiativeClockEnabled(parts[1] !== 'disable');
      return;
    }
    if (parts[0] === 'set-difficulty') {
      state.diceDifficulty = parts[1] || 'normal';
      if (els.diceInput) {
        els.diceInput.placeholder = DICE_INPUT_HINT;
        els.diceInput.setAttribute('aria-label', els.diceInput.placeholder);
        els.diceInput.removeAttribute('title');
      }
      setStatus(`Tekstslag bruker ${difficultyLabel(state.diceDifficulty)}.`);
      persistSoon();
      return;
    }
    if (parts[0] === 'open-rule') {
      openRuleArticle(parts[1] || 'grunnkast');
      return;
    }
    if (parts[0] === 'open-field-help') {
      openFieldHelp(parts[1], parts[2]);
      return;
    }
    if (parts[0] === 'edit-attribute') {
      openFieldValueContext('attribute', parts[1], null);
      return;
    }
    if (parts[0] === 'edit-skill') {
      openFieldValueContext('skill', parts[1], null);
      return;
    }
    if (parts[0] === 'journal-add-skill') {
      state.activePane = 'logg';
      state.logView = 'journal';
      state.journalEditingId = '';
      state.journalPrefillSkillKey = parts[1] || '';
      state.journalDraft = null;
      clearJournalFilters();
      return;
    }
    if (parts[0] === 'journal-filter-skill') {
      filterJournalBySkill(parts[1]);
      return;
    }
    if (parts[0] === 'edit-resource') {
      openResourceValueContext(parts[1]);
      return;
    }
    if (parts[0] === 'confirm-attribute-value') {
      setAttributeValue(parts[1], contextValue);
      return;
    }
    if (parts[0] === 'confirm-skill-value') {
      setSkillValue(parts[1], contextValue);
      return;
    }
    if (parts[0] === 'confirm-resource-value') {
      setResourceValue(parts[1], contextValue, 'satt');
      return;
    }
    if (parts[0] === 'adjust-death-marks') {
      adjustDeathMarks(toInt(parts[1], 0), parts[2] || 'justert');
      return;
    }
    if (parts[0] === 'forced-pust-loss') {
      applyForcedPustLoss(toInt(parts[1], 0), parts[2] || 'tvunget tap');
      return;
    }
    if (parts[0] === 'set-death-marks') {
      const config = resourceConfig('blod');
      if (!config) return;
      const value = parts[1] === 'max' ? config.deathMax : toInt(parts[1], 0);
      setDeathMarks(value, parts[2] || 'satt');
      return;
    }
    if (parts[0] === 'adjust-resource') {
      adjustResource(parts[1], toInt(parts[2], 0), parts[3] || 'justert');
      return;
    }
    if (parts[0] === 'set-resource') {
      const config = resourceConfig(parts[1]);
      if (!config) return;
      const value = parts[2] === 'max' ? config.max : toInt(parts[2], 0);
      setResourceValue(parts[1], value, parts[3] || 'satt');
      return;
    }
    if (parts[0] === 'close-context') return;
    handleAction(action);
  }

  function contextHelpHtml(text) {
    const value = clean(text);
    return value ? `<div class="t12-context-inline-help">${esc(value).replace(/\n/g, '<br>')}</div>` : '';
  }

  function openFieldValueContext(kind, key) {
    const pc = currentPc();
    const isAttribute = kind === 'attribute';
    const label = isAttribute ? Engine.attributeName(key) : Engine.skillName(key);
    const value = isAttribute ? toInt(pc.attributes[key], 1) : toInt(pc.skills[key], 0);
    const min = isAttribute ? 1 : 0;
    const max = isAttribute ? 6 : 5;
    showContextMenu(lastContextPoint.x, lastContextPoint.y, {
      title: `Endre ${label}`,
      bodyHtml: `
        <div class="t12-value-warning">Kontroller verdien før du lagrer. Dette endrer rollpersonen.</div>
        <label class="t12-value-field">
          <span>${esc(label)}</span>
          <input type="number" data-context-value value="${esc(value)}" min="${min}" max="${max}">
        </label>`,
      actions: [
        { label: 'OK', action: `confirm-${isAttribute ? 'attribute' : 'skill'}-value:${key}`, primary: true },
        { label: 'Avbryt', action: 'close-context' }
      ]
    });
    const input = byId('t12-context-menu')?.querySelector('[data-context-value]');
    if (input) {
      input.focus();
      input.select();
    }
  }

  function setAttributeValue(attributeKey, value) {
    const attr = Engine.ATTRIBUTES.find((item) => item.key === attributeKey);
    if (!attr) return setStatus('Ukjent egenskap.');
    const pc = currentPc();
    pc.attributes[attributeKey] = Math.max(1, Math.min(6, toInt(value, pc.attributes[attributeKey] || 1)));
    clampResources(pc);
    persistSoon();
    render();
    setStatus(`${attr.name} satt til ${pc.attributes[attributeKey]}. Ressursgrenser oppdatert.`);
  }

  function setSkillValue(skillKey, value) {
    const skill = Engine.skillForKey(skillKey);
    if (!skill) return setStatus('Ukjent ferdighet.');
    currentPc().skills[skillKey] = Math.max(0, Math.min(5, toInt(value, currentPc().skills[skillKey] || 0)));
    persistSoon();
    render();
    setStatus(`${skill.name} satt til ${currentPc().skills[skillKey]}.`);
  }

  function resourceKeyFromName(name) {
    const key = clean(name).toLowerCase();
    if (key === 'blod') return 'blod';
    if (key === 'pust') return 'pust';
    if (key === 'skygge') return 'skygge';
    if (key === 'last') return 'last';
    return key;
  }

  function resourceRuleId(resourceKey) {
    if (resourceKey === 'pust') return 'sekundaer-pust';
    if (resourceKey === 'blod') return 'sekundaer-blod';
    if (resourceKey === 'skygge') return 'sekundaer-skygge';
    if (resourceKey === 'last') return 'sekundaer-last';
    return 'sekundaere';
  }

  function resourceConfig(resourceKey) {
    const pc = currentPc();
    const d = Engine.derived(pc);
    const closedShadow = toInt(pc.resources.closedShadow, 0);
    const bloodSummary = bloodClockSummary(pc);
    const configs = {
      pust: {
        key: 'pust',
        label: 'Pust',
        max: d.pustMax,
        formula: `Stål ${toInt(pc.attributes.stal, 1)} + List ${toInt(pc.attributes.list, 1)}`,
        help: 'Pust brukes til utholdenhet, press, forsvar og enkelte handlinger. Den starter full og tømmes.'
      },
      blod: {
        key: 'blod',
        label: 'Blod',
        max: d.blodMax,
        formula: `Stål ${toInt(pc.attributes.stal, 1)} + Vilje ${toInt(pc.attributes.vilje, 1)}`,
        help: 'Blod er faktisk skade. Våpen treffer Blod direkte; ved 0 Blod er figuren nedkjempet eller døende.',
        deathMarks: bloodDeathMarks(pc)
      },
      skygge: {
        key: 'skygge',
        label: 'Skygge',
        max: Math.max(0, d.skyggeMax - closedShadow),
        formula: `List ${toInt(pc.attributes.list, 1)} + Vilje ${toInt(pc.attributes.vilje, 1)}${closedShadow ? ` - lukket ${closedShadow}` : ''}`,
        help: 'Skygge starter på 0 og fylles av forbudt magi, gru og mørk påvirkning.'
      }
    };
    configs.blod.max = bloodSummary.max || d.blodMax;
    configs.blod.formula = bloodSummary.clocks.length
      ? bloodSummary.clocks.map((clock) => `${clock.label} ${clock.max}`).join(' + ')
      : configs.blod.formula;
    configs.blod.deathMax = bloodSummary.deathMax;
    configs.blod.bloodClocks = bloodSummary.clocks;
    const config = configs[resourceKey];
    if (!config) return null;
    config.value = resourceKey === 'blod' && config.bloodClocks.length
      ? bloodSummary.value
      : Math.max(0, Math.min(config.max, toInt(pc.resources[resourceKey], resourceKey === 'skygge' ? 0 : config.max)));
    return config;
  }

  function currentShadowLimit(pc) {
    const profile = pc || currentPc();
    const d = Engine.derived(profile);
    const total = Math.max(0, toInt(d.skyggeMax, 0));
    const closed = Math.max(0, Math.min(total, toInt(profile && profile.resources && profile.resources.closedShadow, 0)));
    return Math.max(0, total - closed);
  }

  function bloodDeathMarks(pc) {
    const profile = pc || currentPc();
    if (!profile || !profile.resources) return 0;
    const max = bloodDeathClockMax(profile);
    if (bloodClockTotalValue(profile) > 0 || toInt(profile.resources.blod, max) > 0) return 0;
    const deathClock = profile.resources.deathClock && typeof profile.resources.deathClock === 'object'
      ? profile.resources.deathClock
      : {};
    return Math.max(0, Math.min(max, toInt(deathClock.value != null ? deathClock.value : profile.resources.deathMarks, 0)));
  }

  function prepareShadowLimitRoll(pc, difficultyKey) {
    return prepareResourceLimitRoll(pc, 'skygge', difficultyKey);
  }

  function prepareResourceLimitRoll(pc, resourceKey, difficultyKey) {
    const key = resourceKeyFromName(resourceKey || '');
    const profile = pc || currentPc();
    const d = Engine.derived(profile);
    const resource = {
      pust: { key: 'pust', name: 'Pust', target: Math.max(0, toInt(d.pustMax, 0)) },
      blod: { key: 'blod', name: 'Blod', target: Math.max(0, toInt(bloodClockSummary(profile).max || d.blodMax, 0)) },
      skygge: { key: 'skygge', name: 'Skygge', target: currentShadowLimit(profile) }
    }[key];
    if (!resource) return { ok: false, error: 'Ukjent ressursgrense.' };
    const target = resource.target;
    const difficultyTable = Engine.ATTRIBUTE_DIFFICULTIES || {};
    const difficulty = Engine.difficultyForRoll
      ? Engine.difficultyForRoll('attribute', difficultyKey || state.diceDifficulty || 'normal')
      : (difficultyTable[difficultyKey] || difficultyTable.normal);
    const safeDifficulty = difficulty || { key: 'normal', name: 'Normal', keep: 'lowest', dice: 2 };
    const label = `${resource.name}grense ${target}`;
    return {
      ok: true,
      type: 'attribute',
      label,
      attributeKey: resource.key,
      attributeName: `${resource.name}grense`,
      attributeValue: target,
      modifier: 0,
      target,
      difficulty: safeDifficulty.key,
      difficultyName: safeDifficulty.name,
      keep: safeDifficulty.keep,
      mainDice: safeDifficulty.dice,
      totalDice: safeDifficulty.dice,
      hostExpression: `${safeDifficulty.dice}d12"${label} [${safeDifficulty.name}]"`
    };
  }

  function openResourceContext(resourceKey, x, y) {
    if (resourceKey === 'last') {
      showContextMenu(x, y, loadStorageContext(currentPc()));
      return;
    }
    const config = resourceConfig(resourceKey);
    if (!config) return;
    const items = [];
    const deathItems = [];
    const rollSections = [];
    if (resourceKey === 'pust') {
      items.push({ label: 'Trekk pusten +2', action: 'rest-pust', primary: true });
      items.push({ label: 'Bruk 1 Pust', action: 'adjust-resource:pust:-1:brukt' });
      items.push({ label: 'Mist 1 Pust (tvunget)', action: 'forced-pust-loss:1:tvunget tap' });
      items.push({ label: 'Fyll Pust', action: 'set-resource:pust:max:fylt' });
    } else if (resourceKey === 'blod') {
      items.push({ label: 'Ta 1 Blod-skade', action: 'adjust-resource:blod:-1:skade', primary: true });
      items.push({ label: 'Naturlig heling +1 Blod', action: 'adjust-resource:blod:1:naturlig heling' });
      items.push({ label: 'Behandlet heling +2 Blod', action: 'adjust-resource:blod:2:behandlet heling' });
      items.push({ label: 'Kritisk heling +4 Blod', action: 'adjust-resource:blod:4:kritisk heling' });
      items.push({ label: 'Kritisk feil: mist 2 Blod', action: 'adjust-resource:blod:-2:kritisk feil p\u00e5 heling' });
      items.push({ label: 'Fyll Blod', action: 'set-resource:blod:max:fylt' });
      items.push({ label: 'Sett Blod til 0', action: 'set-resource:blod:0:tømt' });
      deathItems.push({ label: 'Legg til 1 dødsmerke', action: 'adjust-death-marks:1:tid', primary: config.value <= 0 });
      deathItems.push({ label: 'Fjern 1 dødsmerke', action: 'adjust-death-marks:-1:lettet', disabled: !config.deathMarks });
      deathItems.push({ label: 'Nullstill dødsmerker', action: 'set-death-marks:0:nullstilt', disabled: !config.deathMarks });
    } else if (resourceKey === 'skygge') {
      items.push({ label: 'Få 1 Skygge', action: 'adjust-resource:skygge:1:økt', primary: true });
      items.push({ label: 'Reduser 1 Skygge', action: 'adjust-resource:skygge:-1:redusert' });
      items.push({ label: 'Tøm Skygge', action: 'set-resource:skygge:0:tømt' });
    }
    if (['pust', 'blod', 'skygge'].includes(resourceKey)) {
      rollSections.push({
        title: 'Slag mot grense',
        items: rollDifficultyItems((key) => `roll-resource-limit:${resourceKey}:${key}`, config.max, 'attribute')
      });
    }
    showContextMenu(x, y, {
      title: config.label,
      bodyHtml: contextHelpHtml(`${config.help}\nNå: ${config.value}/${config.max}. Grense: ${config.formula} = ${config.max}.${resourceKey === 'blod' ? `\nDødsmerker: ${config.deathMarks}/${config.deathMax}.` : ''}`),
      sections: [
        ...rollSections,
        { title: 'Handling', items },
        ...(deathItems.length ? [{ title: 'Dødsklokke', items: deathItems }] : []),
        { title: 'Rediger', items: [{ label: `Sett ${config.label}...`, action: `edit-resource:${resourceKey}` }] },
        { title: 'Info', items: [{ label: 'Regel: Pust, Blod og Skygge', action: 'open-rule:pust-blod-skygge' }] }
      ]
    });
  }

  function openResourceValueContext(resourceKey) {
    const config = resourceConfig(resourceKey);
    if (!config) return;
    showContextMenu(lastContextPoint.x, lastContextPoint.y, {
      title: `Sett ${config.label}`,
      bodyHtml: `
        <div class="t12-value-warning">${esc(config.label)} må være mellom 0 og ${config.max}. Grensen er ${esc(config.formula)}.</div>
        <label class="t12-value-field">
          <span>${esc(config.label)}</span>
          <input type="number" data-context-value value="${esc(config.value)}" min="0" max="${esc(config.max)}">
        </label>`,
      actions: [
        { label: 'OK', action: `confirm-resource-value:${resourceKey}`, primary: true },
        { label: 'Avbryt', action: 'close-context' }
      ]
    });
    const input = byId('t12-context-menu')?.querySelector('[data-context-value]');
    if (input) {
      input.focus();
      input.select();
    }
  }

  function setResourceValue(resourceKey, value, reason) {
    const config = resourceConfig(resourceKey);
    if (!config) return setStatus('Ukjent ressurs.');
    const pc = currentPc();
    const usesBloodClocks = resourceKey === 'blod' && hasBloodClocks(pc);
    const oldValue = usesBloodClocks ? bloodClockTotalValue(pc) : toInt(pc.resources[resourceKey], config.value);
    const nextValue = Math.max(0, Math.min(config.max, toInt(value, oldValue)));
    const oldDeathMarks = resourceKey === 'blod' ? bloodDeathMarks(pc) : 0;
    if (usesBloodClocks) setBloodClockTotalValue(pc, nextValue);
    else pc.resources[resourceKey] = nextValue;
    if (resourceKey === 'blod' && nextValue > 0 && oldDeathMarks) {
      pc.resources.deathMarks = 0;
      if (pc.resources.deathClock && typeof pc.resources.deathClock === 'object') pc.resources.deathClock.value = 0;
    }
    if (resourceKey === 'blod') clampResources(pc);
    const deathNote = resourceKey === 'blod' && oldDeathMarks && nextValue > 0 ? ' Dødsmerker fjernet.' : '';
    addJournal(`${config.label}: ${oldValue} til ${nextValue}/${config.max}${reason ? ` (${reason})` : ''}.${deathNote}`, { type: 'damage', source: 'Ressurser' });
    setStatus(`${config.label} ${nextValue}/${config.max}.`);
    markProfileDirty(`${config.label} endret.`);
    if (resourceKey === 'pust' || resourceKey === 'blod') scheduleSkokkMapTokenStatusSync(`${resourceKey} changed`);
    render();
  }

  function adjustResource(resourceKey, delta, reason) {
    const config = resourceConfig(resourceKey);
    if (!config) return;
    const amount = Number(delta) || 0;
    if (resourceKey === 'blod' && amount < 0) {
      const requested = (hasBloodClocks(currentPc()) ? bloodClockTotalValue(currentPc()) : config.value) + amount;
      if (config.value <= 0) {
        adjustDeathMarks(Math.abs(amount), reason || 'skade');
        return;
      }
      if (requested < 0) {
        setResourceValue(resourceKey, 0, reason);
        adjustDeathMarks(Math.abs(requested), 'overskytende skade');
        return;
      }
    }
    setResourceValue(resourceKey, config.value + amount, reason);
  }

  function applyForcedPustLoss(amount, reason) {
    const config = resourceConfig('pust');
    if (!config) return;
    const loss = Math.max(0, toInt(amount, 0));
    if (!loss) return;
    const overflow = Math.max(0, loss - config.value);
    setResourceValue('pust', config.value - loss, reason || 'tvunget tap');
    if (overflow > 0) adjustResource('blod', -overflow, 'overskytende tvunget Pust-tap');
  }

  function setDeathMarks(value, reason) {
    const pc = currentPc();
    if (!pc) return;
    const max = bloodDeathClockMax(pc);
    const oldValue = bloodDeathMarks(pc);
    const nextValue = Math.max(0, Math.min(max, toInt(value, oldValue)));
    if (nextValue > 0) {
      if (hasBloodClocks(pc)) setBloodClockTotalValue(pc, 0);
      else pc.resources.blod = 0;
    }
    pc.resources.deathMarks = nextValue;
    pc.resources.deathClock = Object.assign({}, pc.resources.deathClock || {}, { value: nextValue, max });
    scheduleSkokkMapTokenStatusSync('death marks changed');
    addJournal(`Dødsmerker: ${oldValue} til ${nextValue}/${max}${reason ? ` (${reason})` : ''}.`, { type: 'damage', source: 'Ressurser' });
    markProfileDirty('Dødsmerker endret.');
    setStatus(max > 0 && nextValue >= max ? `Dødsmerker ${nextValue}/${max}: død.` : `Dødsmerker ${nextValue}/${max}.`);
    render();
  }

  function adjustDeathMarks(delta, reason) {
    const pc = currentPc();
    if (!pc) return;
    setDeathMarks(bloodDeathMarks(pc) + (Number(delta) || 0), reason);
  }

  function handleFieldHover(event) {
    if (isFieldTooltipDismissSuppressed(event.clientX, event.clientY)) return;
    const trayButton = event.target.closest('.t12-bridge-tray-button');
    if (trayButton) {
      showBridgeTrayTooltip(trayButton);
      return;
    }
    const field = event.target.closest('[data-field-kind]');
    if (!field || !els.sub || !els.sub.contains(field)) return;
    hideBridgeTrayTooltip();
    applyFieldHover(field);
    showFieldTooltip(field, event.clientX, event.clientY);
  }

  function handleFieldHoverMove(event) {
    if (isFieldTooltipDismissSuppressed(event.clientX, event.clientY)) return;
    const trayButton = event.target.closest('.t12-bridge-tray-button');
    if (trayButton && bridgeTrayTooltip) {
      positionBridgeTrayTooltip(trayButton);
      return;
    }
    if (!hoverTooltip || !hoverTooltipField) {
      const field = event.target.closest('[data-field-kind]');
      if (!field || !els.sub || !els.sub.contains(field)) return;
      applyFieldHover(field);
      showFieldTooltip(field, event.clientX, event.clientY);
      return;
    }
    if (hoverTooltip.contains(event.target)) return;
  }

  function handleFieldHoverOut(event) {
    const trayButton = event.target.closest('.t12-bridge-tray-button');
    if (trayButton) {
      if (event.relatedTarget && trayButton.contains(event.relatedTarget)) return;
      scheduleHideBridgeTrayTooltip();
      return;
    }
    const field = event.target.closest('[data-field-kind]');
    if (!field) return;
    if (event.relatedTarget && field.contains(event.relatedTarget)) return;
    if (hoverTooltip && event.relatedTarget && hoverTooltip.contains(event.relatedTarget)) return;
    clearFieldHover();
    scheduleHideFieldTooltip();
  }

  function showBridgeTrayTooltip(button) {
    const text = clean(button && button.dataset ? button.dataset.tooltip : '');
    if (!text) return;
    cancelHideBridgeTrayTooltip();
    hideFieldTooltip();
    bridgeTrayTooltipTarget = button;
    if (!bridgeTrayTooltip) {
      bridgeTrayTooltip = document.createElement('div');
      bridgeTrayTooltip.className = 't12-bridge-tray-tooltip';
      bridgeTrayTooltip.setAttribute('role', 'tooltip');
      document.body.appendChild(bridgeTrayTooltip);
    }
    bridgeTrayTooltip.textContent = text;
    positionBridgeTrayTooltip(button);
  }

  function positionBridgeTrayTooltip(button) {
    if (!bridgeTrayTooltip || !button || !button.getBoundingClientRect) return;
    const buttonRect = button.getBoundingClientRect();
    bridgeTrayTooltip.style.left = '0px';
    bridgeTrayTooltip.style.top = '0px';
    bridgeTrayTooltip.style.visibility = 'hidden';
    const rect = bridgeTrayTooltip.getBoundingClientRect();
    const popupWidth = Math.ceil(rect.width || 220);
    const popupHeight = Math.ceil(rect.height || 70);
    const left = Math.max(8, Math.min(window.innerWidth - popupWidth - 8, Math.round(buttonRect.right - popupWidth)));
    const below = Math.round(buttonRect.bottom + 6);
    const above = Math.round(buttonRect.top - popupHeight - 6);
    const top = below + popupHeight <= window.innerHeight - 8 ? below : Math.max(8, above);
    bridgeTrayTooltip.style.left = `${left}px`;
    bridgeTrayTooltip.style.top = `${top}px`;
    bridgeTrayTooltip.style.visibility = 'visible';
  }

  function cancelHideBridgeTrayTooltip() {
    if (bridgeTrayTooltipHideTimer) {
      clearTimeout(bridgeTrayTooltipHideTimer);
      bridgeTrayTooltipHideTimer = null;
    }
  }

  function hideBridgeTrayTooltip() {
    cancelHideBridgeTrayTooltip();
    if (bridgeTrayTooltip) bridgeTrayTooltip.remove();
    bridgeTrayTooltip = null;
    bridgeTrayTooltipTarget = null;
  }

  function scheduleHideBridgeTrayTooltip() {
    cancelHideBridgeTrayTooltip();
    bridgeTrayTooltipHideTimer = setTimeout(hideBridgeTrayTooltip, 120);
  }

  function applyFieldHover(field) {
    clearFieldHover();
    field.classList.add('t12-hover-origin');
    if (field.dataset.fieldKind === 'attribute') {
      const attributeKey = field.dataset.fieldAttribute;
      document.querySelectorAll(`[data-field-skill-attribute="${attributeKey}"]`).forEach((node) => {
        node.classList.add('t12-hover-linked');
      });
    }
    if (field.dataset.fieldKind === 'skill') {
      const attributeKey = field.dataset.fieldSkillAttribute;
      document.querySelectorAll(`[data-field-attribute="${attributeKey}"]`).forEach((node) => {
        node.classList.add('t12-hover-linked');
      });
    }
  }

  function clearFieldHover() {
    document.querySelectorAll('.t12-hover-origin, .t12-hover-linked').forEach((node) => {
      node.classList.remove('t12-hover-origin', 't12-hover-linked');
    });
  }

  function showFieldTooltip(field, x, y) {
    if (byId('t12-context-menu')) return;
    const title = clean(field.dataset.tooltipTitle);
    const body = clean(field.dataset.tooltipBody);
    const ruleId = clean(field.dataset.tooltipRule || 'grunnkast');
    if (!title && !body) return;
    cancelHideFieldTooltip();
    hoverTooltipField = field;
    if (!hoverTooltip) {
      hoverTooltip = document.createElement('div');
      hoverTooltip.className = 't12-field-tooltip';
      hoverTooltip.setAttribute('role', 'tooltip');
      hoverTooltip.addEventListener('mouseenter', cancelHideFieldTooltip);
      hoverTooltip.addEventListener('mouseleave', scheduleHideFieldTooltip);
      hoverTooltip.addEventListener('click', handleFieldTooltipClick);
      hoverTooltip.addEventListener('contextmenu', handleFieldTooltipContextMenu);
      document.body.appendChild(hoverTooltip);
    }
    hoverTooltip.innerHTML = `${title ? `<b>${esc(title)}</b>` : ''}${body ? `<span>${esc(body).replace(/\n/g, '<br>')}</span>` : ''}<button type="button" data-tooltip-rule="${esc(ruleId)}">Mer info</button>`;
    positionFieldTooltip(field);
  }

  function positionFieldTooltip(field) {
    if (!hoverTooltip) return;
    const fieldRect = field && field.getBoundingClientRect ? field.getBoundingClientRect() : null;
    if (!fieldRect) return;
    const compact = window.innerWidth <= FIELD_TOOLTIP_COMPACT_BREAKPOINT;
    const width = Math.min(compact ? FIELD_TOOLTIP_COMPACT_WIDTH : 330, window.innerWidth - 16);
    hoverTooltip.style.width = compact ? `${width}px` : '';
    hoverTooltip.style.maxWidth = `${width}px`;
    hoverTooltip.style.maxHeight = compact
      ? `${Math.min(FIELD_TOOLTIP_COMPACT_HEIGHT, window.innerHeight - 16)}px`
      : 'calc(100vh - 16px)';
    hoverTooltip.style.left = '0px';
    hoverTooltip.style.top = '0px';
    hoverTooltip.style.visibility = 'hidden';
    const rect = hoverTooltip.getBoundingClientRect();
    const popupWidth = Math.ceil(rect.width || 260);
    const popupHeight = Math.ceil(rect.height || 110);
    const obstacles = fieldTooltipObstacleRects(field);
    const candidates = fieldTooltipPlacementCandidates(fieldRect, popupWidth, popupHeight);
    let best = null;
    candidates.forEach((candidate) => {
      const evaluation = evaluateFieldTooltipPlacement(candidate, popupWidth, popupHeight, obstacles);
      if (!best || evaluation.score < best.evaluation.score) {
        best = { candidate, evaluation };
      }
    });
    const placement = best ? best.candidate : {
      left: Math.max(8, Math.min(window.innerWidth - popupWidth - 8, Math.round(fieldRect.left))),
      top: Math.max(8, Math.min(window.innerHeight - popupHeight - 8, Math.round(fieldRect.bottom + 6)))
    };
    hoverTooltip.dataset.coveredTargets = String(best ? best.evaluation.fullyCovered : 0);
    hoverTooltip.dataset.exposureViolations = String(best ? best.evaluation.exposureViolations : 0);
    hoverTooltip.style.left = `${placement.left}px`;
    hoverTooltip.style.top = `${placement.top}px`;
    hoverTooltip.style.visibility = 'visible';
  }

  function fieldTooltipObstacleRects(field) {
    const selector = '[data-field-kind], button, [role="button"], input, select, textarea, a[href]';
    return Array.from(document.querySelectorAll(selector)).filter((node) => {
      if (!node || node === hoverTooltip || hoverTooltip?.contains(node)) return false;
      if (field && field.contains(node) && node !== field) return false;
      const style = window.getComputedStyle(node);
      if (style.display === 'none' || style.visibility === 'hidden' || style.pointerEvents === 'none') return false;
      const rect = node.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0
        && rect.right > 0 && rect.bottom > 0
        && rect.left < window.innerWidth && rect.top < window.innerHeight;
    }).map((node) => {
      const rect = node.getBoundingClientRect();
      return {
        node,
        left: rect.left,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
        width: rect.width,
        height: rect.height
      };
    });
  }

  function fieldTooltipPlacementCandidates(fieldRect, popupWidth, popupHeight) {
    const margin = 8;
    const gap = 8;
    const maxLeft = Math.max(margin, window.innerWidth - popupWidth - margin);
    const maxTop = Math.max(margin, window.innerHeight - popupHeight - margin);
    const clampLeft = (value) => Math.max(margin, Math.min(maxLeft, Math.round(value)));
    const clampTop = (value) => Math.max(margin, Math.min(maxTop, Math.round(value)));
    const candidates = [];
    const seen = new Set();
    const add = (side, left, top, shift) => {
      const candidate = { side, left: clampLeft(left), top: clampTop(top), shift: Math.abs(shift) };
      const key = `${candidate.left}:${candidate.top}`;
      if (seen.has(key)) return;
      seen.add(key);
      candidates.push(candidate);
    };
    const maxShift = Math.max(window.innerWidth, window.innerHeight);
    for (let distance = 0; distance <= maxShift; distance += FIELD_TOOLTIP_PLACEMENT_STEP_PX) {
      const shifts = distance === 0 ? [0] : [-distance, distance];
      shifts.forEach((shift) => {
        add('right', fieldRect.right + gap, fieldRect.top + shift, shift);
        add('left', fieldRect.left - popupWidth - gap, fieldRect.top + shift, shift);
        add('below', fieldRect.left + shift, fieldRect.bottom + gap, shift);
        add('above', fieldRect.left + shift, fieldRect.top - popupHeight - gap, shift);
      });
    }
    return candidates;
  }

  function evaluateFieldTooltipPlacement(candidate, popupWidth, popupHeight, obstacles) {
    const tooltipRect = {
      left: candidate.left,
      top: candidate.top,
      right: candidate.left + popupWidth,
      bottom: candidate.top + popupHeight,
      width: popupWidth,
      height: popupHeight
    };
    let fullyCovered = 0;
    let exposureViolations = 0;
    let overlapArea = 0;
    obstacles.forEach((targetRect) => {
      const intersectionWidth = Math.max(0, Math.min(tooltipRect.right, targetRect.right) - Math.max(tooltipRect.left, targetRect.left));
      const intersectionHeight = Math.max(0, Math.min(tooltipRect.bottom, targetRect.bottom) - Math.max(tooltipRect.top, targetRect.top));
      if (intersectionWidth <= 0 || intersectionHeight <= 0) return;
      overlapArea += intersectionWidth * intersectionHeight;
      const coversWidth = intersectionWidth >= targetRect.width - 0.5;
      const coversHeight = intersectionHeight >= targetRect.height - 0.5;
      if (coversWidth && coversHeight) fullyCovered += 1;
      const exposedSpan = Math.max(targetRect.width - intersectionWidth, targetRect.height - intersectionHeight);
      const requiredSpan = Math.min(FIELD_TOOLTIP_EXPOSED_TARGET_PX, Math.max(targetRect.width, targetRect.height));
      if (exposedSpan + 0.5 < requiredSpan) exposureViolations += 1;
    });
    return {
      fullyCovered,
      exposureViolations,
      overlapArea,
      score: (fullyCovered * 1e12)
        + (exposureViolations * 1e9)
        + overlapArea
        + ((candidate.shift || 0) * 0.1)
    };
  }

  function isFieldTooltipDismissSuppressed(x, y) {
    if (!hoverTooltipDismissPoint) return false;
    const dx = Number(x) - hoverTooltipDismissPoint.x;
    const dy = Number(y) - hoverTooltipDismissPoint.y;
    if (Math.sqrt((dx * dx) + (dy * dy)) < FIELD_TOOLTIP_DISMISS_DISTANCE) return true;
    hoverTooltipDismissPoint = null;
    return false;
  }

  function dismissFieldTooltipFromPointer(event) {
    if (!hoverTooltip) return;
    if (event) {
      event.preventDefault();
      event.stopPropagation();
      hoverTooltipDismissPoint = {
        x: Number(event.clientX) || 0,
        y: Number(event.clientY) || 0
      };
    }
    hideFieldTooltip();
  }

  function handleFieldTooltipClick(event) {
    if (event.target.closest('[data-tooltip-rule]')) return;
    dismissFieldTooltipFromPointer(event);
  }

  function handleFieldTooltipContextMenu(event) {
    dismissFieldTooltipFromPointer(event);
  }

  function cancelHideFieldTooltip() {
    if (hoverTooltipHideTimer) {
      clearTimeout(hoverTooltipHideTimer);
      hoverTooltipHideTimer = null;
    }
  }

  function hideFieldTooltip() {
    cancelHideFieldTooltip();
    if (hoverTooltip) hoverTooltip.remove();
    hoverTooltip = null;
    hoverTooltipField = null;
    clearFieldHover();
  }

  function scheduleHideFieldTooltip() {
    cancelHideFieldTooltip();
    hoverTooltipHideTimer = setTimeout(hideFieldTooltip, 320);
  }

  function handleContextMenu(event) {
    const skillTarget = event.target.closest('[data-roll-skill]');
    if (skillTarget) {
      event.preventDefault();
      const skillKey = skillTarget.dataset.rollSkill;
      const skill = Engine.skillForKey(skillKey);
      showContextMenu(event.clientX, event.clientY, [
        { label: `${skill ? skill.name : 'Ferdighet'}: Lett`, action: `roll-skill:${skillKey}:easy` },
        { label: `${skill ? skill.name : 'Ferdighet'}: Normal`, action: `roll-skill:${skillKey}:normal` },
        { label: `${skill ? skill.name : 'Ferdighet'}: Vanskelig`, action: `roll-skill:${skillKey}:hard` }
      ]);
      return;
    }
    const attributeTarget = event.target.closest('[data-roll-attribute]');
    if (attributeTarget) {
      event.preventDefault();
      const attributeKey = attributeTarget.dataset.rollAttribute;
      const items = Engine.SKILLS
        .filter((skill) => skill.attribute === attributeKey)
        .map((skill) => ({ label: `Slå ${skill.name} (${difficultyLabel(state.diceDifficulty)})`, action: `roll-skill:${skill.key}:${state.diceDifficulty}` }));
      showContextMenu(event.clientX, event.clientY, items);
      return;
    }
    const diceTarget = event.target.closest('#dice-input');
    if (diceTarget) {
      event.preventDefault();
      showContextMenu(event.clientX, event.clientY, [
        { label: 'Tekstslag: Lett', action: 'set-difficulty:easy' },
        { label: 'Tekstslag: Normal', action: 'set-difficulty:normal' },
        { label: 'Tekstslag: Vanskelig', action: 'set-difficulty:hard' }
      ]);
      return;
    }
    const target = event.target.closest('[data-resource-action="pust"]');
    if (!target) return;
    event.preventDefault();
    showContextMenu(event.clientX, event.clientY, [
      { label: 'Trekk pusten +2', action: 'rest-pust' }
    ]);
  }

  function handleContextAction(action) {
    const parts = String(action || '').split(':');
    if (parts[0] === 'roll-skill') {
      rollSkill(parts[1], 0, parts[2] || state.diceDifficulty);
      return;
    }
    if (parts[0] === 'set-difficulty') {
      state.diceDifficulty = parts[1] || 'normal';
      if (els.diceInput) {
        els.diceInput.placeholder = DICE_INPUT_HINT;
        els.diceInput.setAttribute('aria-label', els.diceInput.placeholder);
        els.diceInput.removeAttribute('title');
      }
      setStatus(`Tekstslag bruker ${difficultyLabel(state.diceDifficulty)}.`);
      persistSoon();
      return;
    }
    handleAction(action);
  }

  async function handleAction(action, element) {
    if (action === 'adventure-clock-new') return createAdventureClock();
    if (action === 'adventure-clock-duplicate') return duplicateAdventureClock();
    if (action === 'adventure-clock-delete') return deleteAdventureClock();
    if (action === 'adventure-clock-adjust') {
      const clock = selectedAdventureClock();
      return clock && adjustAdventureClock(clock.id, element && element.dataset ? element.dataset.clockDelta : 0);
    }
    if (action === 'adventure-clock-reset') {
      const clock = selectedAdventureClock();
      if (!clock || !window.confirm('Nullstill klokken?')) return false;
      return resetAdventureClock(clock.id);
    }
    if (action === 'adventure-clock-dial-add') return addAdventureClockDial();
    if (action === 'adventure-clock-dial-remove') return removeAdventureClockDial(element && element.dataset ? element.dataset.clockDialIndex : -1);
    if (action === 'adventure-clock-image-upload') {
      if (els.adventureClockImageInput) {
        els.adventureClockImageInput.dataset.clockGraphicKind = element && element.dataset.clockGraphicKind === 'pointer' ? 'pointer' : 'background';
        els.adventureClockImageInput.click();
      }
      return;
    }
    if (action === 'adventure-clock-image-remove') return removeAdventureClockImage(element && element.dataset.clockGraphicKind);
    if (action === 'roll-dice-input') return rollDiceInput();
    if (action === 'roll-initiative') return rollInitiative();
    if (action === 'rest-pust') return restPust();
    if (action === 'new-profile') return newProfile();
    if (action === 'duplicate-profile') return duplicateProfile();
    if (action === 'delete-profile') return deleteCurrentProfile();
    if (action === 'export-profile') return exportProfile();
    if (action === 'import-profile') return importProfile();
    if (action === 'backup-profile') return backupProfile('manuell backup');
    if (action === 'remote-backup-now') return takeRemoteBackupNow('manuell backup');
    if (action === 'refresh-remote-backups') return refreshRemoteBackups(true);
    if (action === 'restore-remote-backup-copy') return restoreRemoteBackupAsCopy();
    if (action === 'replace-remote-backup-current') return replaceCurrentFromRemoteBackup();
    if (action === 'export-remote-backup') return exportSelectedRemoteBackup();
    if (action === 'delete-remote-backup') return deleteSelectedRemoteBackup();
    if (action === 'award-bonus-xp') return awardBonusXp(element && element.dataset ? element.dataset.xpAmount : 0);
    if (action === 'queue-development-improvement') return queueDevelopmentImprovement(element && element.dataset ? element.dataset.devKind : '', element && element.dataset ? element.dataset.devKey : '');
    if (action === 'confirm-development-improvement') return confirmDevelopmentImprovement();
    if (action === 'cancel-development-improvement') return cancelDevelopmentImprovement();
    if (action === 'apply-development') return applyDevelopment();
    if (action === 'print-sheet') return printSheet();
    if (action === 'restore-backup-copy') return restoreBackupAsCopy();
    if (action === 'replace-backup-current') return replaceCurrentFromBackup();
    if (action === 'export-backup') return exportSelectedBackup();
    if (action === 'delete-backup') return deleteSelectedBackup();
    if (action === 'toggle-ability-edit') {
      state.abilityEditMode = !state.abilityEditMode;
      render();
      return;
    }
    if (action === 'add-custom-trait') return addCustomTrait();
    if (action === 'add-custom-secret') return addCustomSecret();
    if (action === 'choose-avatar') return chooseAvatarFile();
    if (action === 'remove-avatar') return removeAvatar();
    if (action === 'apply-start-capital') return applyStartCapital();
    if (action === 'add-gear') return addSelectedGear();
    if (action === 'add-custom-gear') return addCustomGear();
    if (action === 'add-money') return addMoneyItem();
    if (action === 'add-valuable') return addValuableItem();
    if (action === 'buy-gear') return openGearTransactionDialog('buy');
    if (action === 'receive-gear') return openGearTransactionDialog('receive');
    if (action === 'find-gear') return openGearTransactionDialog('find');
    if (action === 'sell-gear') return openGearTransactionDialog('sell');
    if (action === 'give-gear') return openGearTransactionDialog('give');
    if (action === 'lose-gear') return openGearTransactionDialog('lose');
    if (action === 'apply-gear-transaction') return applyGearTransaction();
    if (action === 'cancel-gear-transaction') return closeGearTransactionDialog();
    if (action === 'add-gear-storage') return addGearStorage();
    if (action === 'remove-gear-storage') return removeGearStorage();
    if (action === 'move-selected-gear-storage') return moveSelectedGearToStorage();
    if (action === 'remove-gear-item') return removeSelectedGearItem();
    if (action === 'sync-sheet') return syncSheet();
    if (action === 'refresh-gm-sheets') return refreshGmSheets();
    if (action === 'send-private-profile') return sendPrivateProfileToPlayer();
    if (action === 'send-chat') return sendChat();
    if (action === 'refresh-players') return refreshPlayers(true);
    if (action === 'add-journal-entry') return addManualJournalEntry();
    if (action === 'set-journal-log-view') {
      state.logView = normalizeJournalLogView(element && element.dataset && element.dataset.logView);
      persistSoon();
      render();
      return;
    }
    if (action === 'show-journal-people') {
      state.logView = 'people';
      render();
      return;
    }
    if (action === 'cancel-journal-edit') {
      state.journalEditingId = '';
      state.journalPrefillSkillKey = '';
      state.journalDraft = null;
      render();
      return;
    }
    if (action === 'edit-journal-entry') return editJournalEntry(element && element.dataset && element.dataset.journalId);
    if (action === 'clear-journal-filters') return clearJournalFilters();
    if (action === 'filter-journal-skill') return filterJournalBySkill(element && element.dataset && element.dataset.journalSkillKey);
    if (action === 'filter-journal-person') return filterJournalByPerson(element && element.dataset && element.dataset.journalPersonId);
    if (action === 'save-journal-person') return saveJournalPerson();
    if (action === 'edit-journal-person') return editJournalPerson(element && element.dataset && element.dataset.journalPersonId);
    if (action === 'cancel-journal-person-edit') return resetJournalPersonForm();
    if (action === 'archive-journal') return archiveJournal();
    if (action === 'open-journal-archive') return openJournalArchive();
    if (action === 'close-journal-archive') {
      state.journalArchivePreview = null;
      render();
      return;
    }
    if (action === 'import-journal-archive') return importJournalArchivePreview();
    if (action === 'open-bridge-health') {
      state.activePane = 'logg';
      render();
      return;
    }
    if (action === 'test-bridge-health') return testBridgeHealth();
    if (action === 'toggle-dice-overlay') return toggleDiceOverlay();
    if (action === 'conflict-add-active') return addConflictParticipant('active');
    if (action === 'conflict-add') return addConflictParticipant('free');
    if (action === 'conflict-clear') return clearConflictParticipants();
    if (action === 'conflict-sort') return sortConflictParticipants();
    if (action === 'conflict-roll-action') return rollConflictAction();
    if (action === 'conflict-log-action') return logConflictAction(false);
    if (action === 'conflict-log-damage') return logConflictAction(true);
    if (action === 'initiative-sync-conflict') {
      if (!canControlInitiative()) return setStatus('Bare spill-GM kan bygge initiativtrackeren.');
      syncLocalInitiativeTrackerFromConflict();
      render();
      return publishInitiativeTracker('bygget fra konflikt');
    }
    if (action === 'initiative-roll-selected') return rollSelectedInitiativeParticipant();
    if (action === 'initiative-roll-npcs') return rollMissingNpcInitiatives();
    if (action === 'initiative-roll-all-npcs') return rollAllNpcInitiatives();
    if (action === 'initiative-toggle-turn-all') return toggleInitiativeTurnBanner('all');
    if (action === 'initiative-close-panel') return setInitiativePanelHidden(true);
    if (action === 'initiative-open-panel') return setInitiativePanelHidden(false);
    if (action === 'initiative-new-round') return startInitiativeRound();
    if (action === 'initiative-prev') return stepInitiative(-1);
    if (action === 'initiative-next') return stepInitiative(1);
    if (action === 'initiative-resync') return publishInitiativeTracker('resync');
    if (action === 'initiative-request-state') return requestInitiativeTrackerFromGm('manual');
    if (action === 'sl-group-new') return createSlGroup();
    if (action === 'sl-group-duplicate') return duplicateSlGroup();
    if (action === 'sl-group-delete') return deleteSlGroup();
    if (action === 'sl-group-add-source') return addSourceToSlGroup();
    if (action === 'sl-group-add-slp') return addFreeSlGroupEntry('slp');
    if (action === 'sl-group-add-monster') return addFreeSlGroupEntry('monster');
    if (action === 'sl-group-entry-delete') return deleteSelectedSlGroupEntry();
    if (action === 'sl-group-add-to-conflict') return addSlGroupToConflict();
    if (action === 'sl-group-export') return exportSlGroups();
    if (action === 'sl-group-import') return importSlGroups();
    if (action === 'sl-formular-package-import') return importSlpFormularPackage();
  }

  function getHostPanelFromIframe() {
    try {
      if (!window.frameElement) return null;
      return window.frameElement.closest('.app-host-panel');
    } catch (_error) {
      return null;
    }
  }

  function ensureCtrlF11FramelessStyle(parentDoc) {
    if (!parentDoc || parentDoc.getElementById('t12-frameless-style')) return;
    const style = parentDoc.createElement('style');
    style.id = 't12-frameless-style';
    style.textContent = [
      '.app-host-panel.t12-frameless-no-titlebar .app-host-header{display:none !important;}',
      '.app-host-panel.t12-frameless-no-titlebar .app-host-content{height:100% !important;}',
      '.app-host-panel.t12-frameless-no-titlebar .app-host-frame-wrap{margin:0 !important;}'
    ].join('');
    parentDoc.head.appendChild(style);
  }

  function setHostPanelMaximized(panel, wantMaximized) {
    if (!panel) return;
    const isMaximized = panel.classList.contains('panel-maximized');
    if (isMaximized === wantMaximized) return;
    const maximizeButton = panel.querySelector('.btn-maximize');
    if (maximizeButton) {
      maximizeButton.click();
      return;
    }
    panel.classList.toggle('panel-maximized', wantMaximized);
  }

  function toggleCtrlF11FramelessMaximized() {
    const panel = getHostPanelFromIframe();
    if (!panel) {
      if (Bridge && Bridge.toast) Bridge.toast('Ctrl+F11: VellumOS-vindu ikke funnet.', { type: 'error' });
      return;
    }
    const parentDoc = panel.ownerDocument || (window.parent && window.parent.document);
    ensureCtrlF11FramelessStyle(parentDoc);
    if (!ctrlF11FramelessMode) {
      ctrlF11PrevWasMaximized = panel.classList.contains('panel-maximized');
      setHostPanelMaximized(panel, true);
      panel.classList.add('t12-frameless-no-titlebar');
      ctrlF11FramelessMode = true;
      if (Bridge && Bridge.toast) Bridge.toast('Ctrl+F11: maks uten tittellinje');
      return;
    }
    panel.classList.remove('t12-frameless-no-titlebar');
    setHostPanelMaximized(panel, !!ctrlF11PrevWasMaximized);
    ctrlF11FramelessMode = false;
    if (Bridge && Bridge.toast) Bridge.toast('Ctrl+F11: normal visning');
  }

  function ensureCommandPalette() {
    if (commandPaletteEl) return commandPaletteEl;
    commandPaletteEl = document.createElement('div');
    commandPaletteEl.className = 't12-command-palette';
    commandPaletteEl.style.display = 'none';
    commandPaletteEl.innerHTML = `
      <div class="t12-command-dialog" role="dialog" aria-modal="true" aria-label="Kommandopalett">
        <div class="t12-command-head">
          <input class="t12-command-input" data-command-input autocomplete="off" spellcheck="false" placeholder="Søk ferdigheter, egenskaper, regler, utstyr, handlinger...">
          <span>Ctrl+K</span>
        </div>
        <div class="t12-command-results" data-command-results></div>
      </div>`;
    document.body.appendChild(commandPaletteEl);
    const input = commandPaletteEl.querySelector('[data-command-input]');
    input.addEventListener('input', () => renderCommandPaletteResults(input.value || ''));
    input.addEventListener('keydown', handleCommandPaletteKey);
    return commandPaletteEl;
  }

  function openCommandPalette(seed) {
    hideDiceAutocomplete();
    closeContextMenu();
    const palette = ensureCommandPalette();
    const input = palette.querySelector('[data-command-input]');
    palette.style.display = 'block';
    input.value = seed || '';
    commandPaletteIndex = 0;
    renderCommandPaletteResults(input.value || '');
    window.setTimeout(() => {
      input.focus();
      input.select();
    }, 0);
  }

  function closeCommandPalette() {
    if (!commandPaletteEl) return;
    commandPaletteEl.style.display = 'none';
    commandPaletteItems = [];
    commandPaletteIndex = 0;
  }

  function handleCommandPaletteKey(event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (commandPaletteItems.length) commandPaletteIndex = (commandPaletteIndex + 1) % commandPaletteItems.length;
      refreshCommandPaletteHighlight();
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (commandPaletteItems.length) commandPaletteIndex = (commandPaletteIndex - 1 + commandPaletteItems.length) % commandPaletteItems.length;
      refreshCommandPaletteHighlight();
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      selectCommandPaletteItem(commandPaletteIndex);
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      closeCommandPalette();
    }
  }

  function renderCommandPaletteResults(query) {
    const results = commandPaletteEl && commandPaletteEl.querySelector('[data-command-results]');
    if (!results) return;
    commandPaletteItems = buildCommandPaletteItems(query).slice(0, 18);
    commandPaletteIndex = Math.min(commandPaletteIndex, Math.max(0, commandPaletteItems.length - 1));
    if (!commandPaletteItems.length) {
      results.innerHTML = '<div class="t12-command-empty">Ingen treff.</div>';
      return;
    }
    results.innerHTML = commandPaletteItems.map((item, index) => `
      <button type="button" class="t12-command-item${index === commandPaletteIndex ? ' active' : ''}" data-command-index="${index}">
        <span class="t12-command-kind">${esc(item.kindLabel || item.kind || '')}</span>
        <span class="t12-command-main">
          <b>${esc(item.label || '')}</b>
          <small>${esc(item.meta || '')}</small>
        </span>
        <span class="t12-command-value">${esc(item.value || '')}</span>
      </button>`).join('');
  }

  function refreshCommandPaletteHighlight() {
    if (!commandPaletteEl) return;
    commandPaletteEl.querySelectorAll('[data-command-index]').forEach((node, index) => {
      node.classList.toggle('active', index === commandPaletteIndex);
      if (index === commandPaletteIndex && typeof node.scrollIntoView === 'function') node.scrollIntoView({ block: 'nearest' });
    });
  }

  function selectCommandPaletteItem(index) {
    const item = commandPaletteItems[index];
    if (!item) return;
    closeCommandPalette();
    Promise.resolve(executeCommandPaletteItem(item)).catch((error) => {
      console.warn('[t12-command-palette] command failed', error);
      setStatus(error && error.message || String(error));
    });
  }

  async function executeCommandPaletteItem(item) {
    if (!item) return;
    if (item.kind === 'pane') {
      state.activePane = item.pane || 'formular';
      render();
      setStatus(`Åpnet ${item.label}.`);
      return;
    }
    if (item.kind === 'action') {
      await handleAction(item.action);
      return;
    }
    if (item.kind === 'skill') {
      rollSkill(item.key, 0, 'normal');
      return;
    }
    if (item.kind === 'attribute') {
      rollAttribute(item.key, 'normal');
      return;
    }
    if (item.kind === 'initiative') {
      rollInitiative();
      return;
    }
    if (item.kind === 'rule') {
      openRuleArticle(item.key);
      return;
    }
    if (item.kind === 'gear') {
      state.activePane = 'utstyr';
      state.gearCategory = item.category || 'all';
      render();
      setStatus(item.key ? `Åpnet utstyr: ${item.label}.` : 'Åpnet utstyr.');
      return;
    }
    if (item.kind === 'trait') {
      state.activePane = 'evner';
      state.abilityKind = 'trait';
      state.abilityGroup = 'all';
      state.abilitySelectedKind = 'trait';
      state.abilitySelectedId = item.key || '';
      render();
      setStatus(`Særpreg: ${item.label}.`);
      return;
    }
    if (item.kind === 'secret') {
      state.activePane = 'evner';
      state.abilityKind = 'secret';
      state.abilityGroup = 'all';
      state.abilitySelectedKind = 'secret';
      state.abilitySelectedId = item.key || '';
      render();
      setStatus(`Hemmelighet: ${item.label}.`);
      return;
    }
    if (item.kind === 'conflict') {
      state.activePane = 'konflikt';
      render();
      handleConflictAction(item.key);
    }
  }

  function buildCommandPaletteItems(query) {
    const pc = currentPc() || defaultCharacter();
    const normalized = normalizeSearch(query);
    const items = [];
    const add = (item) => addCommandPaletteItem(items, item);
    [
      ['formular', 'FORMULAR'],
      ['bakgrunn', 'BAKGRUNN'],
      ['rediger', 'REDIGER'],
      ['evner', 'EVNER'],
      ['utstyr', 'UTSTYR'],
      ['konflikt', 'KONFLIKT'],
      ['regler', 'REGLER'],
      canManageAdventureClocks() ? ['klokker', 'KLOKKER'] : null,
      state.user.isGM ? ['sl', 'SL'] : null,
      ['chat', 'CHAT'],
      ['logg', 'LOGG']
    ].filter(Boolean).forEach(([pane, label]) => add({ kind: 'pane', kindLabel: 'Fane', pane, label, meta: 'Åpne side' }));
    [
      { label: 'Ny rollperson', action: 'new-profile', meta: 'Opprett ny RP' },
      { label: 'Dupliser rollperson', action: 'duplicate-profile', meta: 'Lag kopi av aktiv RP' },
      { label: 'Importer rollperson', action: 'import-profile', meta: 'VellumOS filvelger' },
      { label: 'Eksporter rollperson', action: 'export-profile', meta: 'Lagre JSON' },
      { label: 'Lokal backup', action: 'backup-profile', meta: 'Backup av aktiv RP' },
      { label: 'Fjernbackup nå', action: 'remote-backup-now', meta: 'Lagre backup i Vellum storage' },
      { label: 'Oppdater fjernbackuper', action: 'refresh-remote-backups', meta: 'Les fjernbackup-listen' },
      { label: 'Skriv ut ark', action: 'print-sheet', meta: 'Rent utskriftsark' },
      { label: 'Debug og status', action: 'open-bridge-health', meta: 'Tilkobling, dice og sync' },
      { label: 'Send ark til SL', action: 'sync-sheet', meta: 'GM-sync' },
      { label: 'Send chat', action: 'send-chat', meta: 'Bruker valgt mottaker' },
      { label: 'Oppdater spillere', action: 'refresh-players', meta: 'Hent mottakerliste' },
      { label: 'Trekk pusten +2', action: 'rest-pust', meta: 'Ressurs' }
    ].forEach((item) => add(Object.assign({ kind: 'action', kindLabel: 'Handling' }, item)));
    add({ kind: 'initiative', kindLabel: 'Slag', key: 'initiative', label: 'Initiativ', meta: '1T6 + List', value: `${toInt(pc.attributes.list, 1)} + 1T6` });
    Engine.ATTRIBUTES.forEach((attr) => add({
      kind: 'attribute',
      kindLabel: 'Egenskap',
      key: attr.key,
      label: attr.name,
      meta: rulesAttribute(attr.key).summary || 'Egenskapsslag',
      value: String(toInt(pc.attributes[attr.key], 1))
    }));
    Engine.SKILLS.forEach((skill) => {
      const target = Engine.characterTarget(pc, skill.key, 0);
      add({
        kind: 'skill',
        kindLabel: 'Ferdighet',
        key: skill.key,
        label: skill.name,
        meta: `${Engine.attributeName(skill.attribute)} + ${skill.name}`,
        value: target ? `mål ${target.target}` : ''
      });
    });
    (Rules.ruleArticles || []).forEach((article) => add({
      kind: 'rule',
      kindLabel: 'Regel',
      key: article.id,
      label: article.title,
      meta: article.group || 'Regler',
      value: article.auditStatus || ''
    }));
    add({ kind: 'gear', kindLabel: 'Utstyr', label: 'Utstyrskatalog', category: 'all', meta: 'Vis alle kategorier' });
    (Rules.gear || []).forEach((gear) => add({
      kind: 'gear',
      kindLabel: 'Utstyr',
      key: gear.id,
      label: gear.name,
      category: gear.category || 'all',
      meta: gear.category || 'Utstyr',
      value: gear.violence ? `Vold ${gear.violence}` : (gear.armor ? `Vern ${gear.armor}` : (gear.load ? `Last ${gear.load}` : ''))
    }));
    (Rules.traits || []).forEach((trait) => add({ kind: 'trait', kindLabel: 'Særpreg', key: trait.id, label: trait.name, meta: trait.description || '' }));
    (Rules.secrets || []).forEach((secret) => add({ kind: 'secret', kindLabel: 'Hemmelighet', key: secret.id, label: secret.name, meta: secret.cost || '', value: secret.timing || '' }));
    (Rules.actions || []).forEach((action) => add({ kind: 'conflict', kindLabel: 'Konflikt', key: action.id, label: action.name, meta: action.roll || '', value: action.text || '' }));
    return items
      .filter((item) => !normalized || fuzzySearchMatches(normalized, commandPaletteSearchText(item)))
      .sort((a, b) => scoreCommandPaletteItem(a, normalized) - scoreCommandPaletteItem(b, normalized));
  }

  function addCommandPaletteItem(items, item) {
    if (!item || !item.label) return;
    const key = `${item.kind || ''}:${item.key || item.action || item.pane || ''}:${normalizeSearch(item.label)}`;
    if (items.some((existing) => existing._key === key)) return;
    item._key = key;
    items.push(item);
  }

  function commandPaletteSearchText(item) {
    return `${item.label || ''} ${item.kindLabel || item.kind || ''} ${item.key || ''} ${item.action || ''} ${item.pane || ''} ${item.meta || ''} ${item.value || ''}`;
  }

  function scoreCommandPaletteItem(item, normalizedQuery) {
    const label = normalizeSearch(item.label);
    const key = normalizeSearch(item.key || item.action || item.pane || '');
    const kindScore = item.kind === 'pane'
      ? 2
      : item.kind === 'action'
        ? 3
        : (item.kind === 'skill' || item.kind === 'attribute' || item.kind === 'initiative')
          ? 4
          : item.kind === 'rule'
            ? 5
            : 6;
    if (!normalizedQuery) return kindScore;
    if (label === normalizedQuery || key === normalizedQuery) return 0;
    if (label.startsWith(normalizedQuery) || key.startsWith(normalizedQuery)) return 1;
    const matchScore = fuzzySearchScore(normalizedQuery, commandPaletteSearchText(item));
    return (Number.isFinite(matchScore) ? 10 + (matchScore * 10) : 90) + kindScore;
  }

  function ensureDiceAutocomplete() {
    if (diceAcList) return diceAcList;
    diceAcList = document.createElement('div');
    diceAcList.className = 't12-dice-autocomplete';
    diceAcList.setAttribute('role', 'listbox');
    document.body.appendChild(diceAcList);
    window.addEventListener('scroll', positionDiceAutocomplete, true);
    return diceAcList;
  }

  function positionDiceAutocomplete() {
    if (!diceAcList || diceAcList.style.display !== 'block' || !els.diceInput) return;
    const rect = els.diceInput.getBoundingClientRect();
    diceAcList.style.left = `${Math.max(6, Math.round(rect.left))}px`;
    diceAcList.style.top = `${Math.round(rect.bottom + 2)}px`;
    diceAcList.style.minWidth = `${Math.max(280, Math.round(rect.width))}px`;
    diceAcList.style.maxWidth = `${Math.max(320, window.innerWidth - rect.left - 8)}px`;
  }

  function showDiceAutocomplete(input) {
    const query = clean(input && input.value || '');
    if (!query) {
      hideDiceAutocomplete();
      return;
    }
    diceAcItems = buildDiceAutocompleteItems(query).slice(0, 14);
    if (!diceAcItems.length) {
      hideDiceAutocomplete();
      return;
    }
    diceAcIndex = 0;
    const list = ensureDiceAutocomplete();
    list.innerHTML = diceAcItems.map((item, index) => `
      <button type="button" class="t12-dice-ac-item${index === diceAcIndex ? ' active' : ''}" data-dice-ac-index="${index}" role="option" aria-selected="${index === diceAcIndex ? 'true' : 'false'}">
        <span class="t12-dice-ac-label">${esc(item.label)}</span>
        <span class="t12-dice-ac-meta">${esc(item.meta || '')}</span>
        <span class="t12-dice-ac-value">${esc(item.value || '')}</span>
      </button>`).join('');
    list.style.display = 'block';
    positionDiceAutocomplete();
  }

  function hideDiceAutocomplete() {
    if (diceAcList) {
      diceAcList.style.display = 'none';
      diceAcList.innerHTML = '';
    }
    diceAcItems = [];
    diceAcIndex = -1;
  }

  function refreshDiceAutocompleteHighlight() {
    if (!diceAcList) return;
    diceAcList.querySelectorAll('[data-dice-ac-index]').forEach((node, index) => {
      node.classList.toggle('active', index === diceAcIndex);
      node.setAttribute('aria-selected', index === diceAcIndex ? 'true' : 'false');
      if (index === diceAcIndex && typeof node.scrollIntoView === 'function') node.scrollIntoView({ block: 'nearest' });
    });
  }

  function handleDiceAutocompleteKey(event) {
    const open = diceAcList && diceAcList.style.display === 'block' && diceAcItems.length;
    if (!open) return false;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      diceAcIndex = (diceAcIndex + 1) % diceAcItems.length;
      refreshDiceAutocompleteHighlight();
      return true;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      diceAcIndex = (diceAcIndex - 1 + diceAcItems.length) % diceAcItems.length;
      refreshDiceAutocompleteHighlight();
      return true;
    }
    if (event.key === 'Enter' || event.key === 'Tab') {
      event.preventDefault();
      selectDiceAutocompleteItem(diceAcIndex, { roll: event.key === 'Enter' });
      return true;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      hideDiceAutocomplete();
      return true;
    }
    return false;
  }

  function selectDiceAutocompleteItem(index, options) {
    const item = diceAcItems[index];
    if (!item || !els.diceInput) return;
    els.diceInput.value = item.insert || item.label || '';
    state.diceInput = els.diceInput.value;
    hideDiceAutocomplete();
    els.diceInput.focus();
    try {
      els.diceInput.setSelectionRange(els.diceInput.value.length, els.diceInput.value.length);
    } catch (_error) {}
    if (options && options.roll) rollAutocompleteItem(item);
  }

  function rollAutocompleteItem(item) {
    if (!item) return;
    if (item.kind === 'difficulty') {
      if (els.diceInput) {
        els.diceInput.value = `${difficultyLabel(item.key || 'normal')} `;
        state.diceInput = els.diceInput.value;
        els.diceInput.focus();
        try {
          els.diceInput.setSelectionRange(els.diceInput.value.length, els.diceInput.value.length);
        } catch (_error) {}
      }
      setStatus(`Søk videre etter egenskap eller ferdighet: ${difficultyLabel(item.key || 'normal')}.`);
      return;
    }
    state.diceInput = '';
    if (els.diceInput) els.diceInput.value = '';
    if (item.kind === 'skill') return rollSkill(item.key, item.modifier || 0, item.difficulty || 'normal');
    if (item.kind === 'attribute') return rollAttribute(item.key, item.difficulty || 'normal', item.modifier || 0);
    if (item.kind === 'initiative') return rollInitiative();
  }

  function buildDiceAutocompleteItems(query) {
    const pc = currentPc() || defaultCharacter();
    if (looksLikeRawDiceInput(query)) return [];
    const parsed = parseDiceInputQuery(query);
    const normalized = normalizeSearch(parsed.term) || (parsed.difficulty ? '' : normalizeSearch(query));
    const items = [];
    const add = (item) => {
      if (!item || !item.label) return;
      const key = `${item.kind || ''}:${item.key || ''}:${normalizeSearch(item.label)}:${item.difficulty || ''}:${item.modifier || 0}`;
      if (items.some((existing) => existing._key === key)) return;
      item._key = key;
      items.push(item);
    };
    add({
      kind: 'initiative',
      key: 'initiative',
      label: 'Initiativ',
      insert: diceAutocompleteInsert(query, 'init'),
      meta: 'Hurtigslag',
      value: `${toInt(pc.attributes.list, 1)} + 1T6`
    });
    Engine.ATTRIBUTES.forEach((attr) => {
      const value = toInt(pc.attributes[attr.key], 1);
      add({
        kind: 'attribute',
        key: attr.key,
        label: attr.name,
        insert: diceAutocompleteInsert(query, attr.name),
        meta: 'Egenskap',
        value: `${value} / ${difficultyLabel(parsed.difficulty || 'normal')}`,
        difficulty: parsed.difficulty,
        modifier: parsed.modifier
      });
    });
    Engine.SKILLS.forEach((skill) => {
      const target = Engine.characterTarget(pc, skill.key, parsed.modifier || 0);
      const attrName = Engine.attributeName(skill.attribute);
      add({
        kind: 'skill',
        key: skill.key,
        label: skill.name,
        insert: diceAutocompleteInsert(query, skill.name),
        meta: `${attrName} + ${skill.name}`,
        value: target ? `mål ${target.target} / ${difficultyLabel(parsed.difficulty || 'normal')}` : '',
        difficulty: parsed.difficulty,
        modifier: parsed.modifier
      });
    });
    if (!(parsed.difficulty && parsed.trailingSpace && !normalizeSearch(parsed.term))) {
      ROLL_DIFFICULTY_KEYS.forEach((key) => {
        const label = difficultyLabel(key);
        add({
          kind: 'difficulty',
          key,
          label,
          insert: `${label} `,
          meta: 'Vanskelighetsgrad',
          value: parsed.difficulty === key ? 'valgt' : 'prefix'
        });
      });
    }
    return items
      .filter((item) => {
        const hay = `${item.label} ${item.key || ''} ${item.insert || ''} ${item.meta || ''} ${item.value || ''}`;
        return !normalized || fuzzySearchMatches(normalized, hay);
      })
      .sort((a, b) => scoreDiceAutocompleteItem(a, normalized, parsed) - scoreDiceAutocompleteItem(b, normalized, parsed));
  }

  function scoreDiceAutocompleteItem(item, normalizedQuery, parsed) {
    const label = normalizeSearch(item.label);
    const key = normalizeSearch(item.key || '');
    const kindScore = item.kind === 'initiative'
      ? 2
      : item.kind === 'skill'
        ? 3
        : item.kind === 'attribute'
          ? 4
          : item.kind === 'difficulty'
            ? 5
            : 6;
    if (!normalizedQuery && parsed && parsed.difficulty && item.kind === 'difficulty' && item.key === parsed.difficulty) return 0;
    if (!normalizedQuery) return kindScore;
    if (label === normalizedQuery || key === normalizedQuery) return 0;
    if (label.startsWith(normalizedQuery) || key.startsWith(normalizedQuery)) return 1;
    const matchScore = fuzzySearchScore(normalizedQuery, `${item.label} ${item.key || ''} ${item.insert || ''} ${item.meta || ''} ${item.value || ''}`);
    return (Number.isFinite(matchScore) ? 10 + (matchScore * 10) : 90) + kindScore;
  }

  function parseDiceInputQuery(value) {
    let source = clean(value);
    const trailingSpace = /\s$/.test(String(value || ''));
    let modifier = 0;
    const modifierMatch = source.match(/([+-])\s*(\d+)\s*$/);
    if (modifierMatch) {
      modifier = toInt(modifierMatch[2], 0) * (modifierMatch[1] === '-' ? -1 : 1);
      source = clean(source.slice(0, modifierMatch.index));
    }
    let difficulty = '';
    ROLL_DIFFICULTY_KEYS.some((key) => {
      const labels = [key, difficultyLabel(key)];
      const token = normalizedSearchTokens(source).find((candidate) => {
        return labels.some((label) => {
          const normalizedLabel = normalizeSearch(label);
          return candidate === normalizedLabel || fuzzySearchMatches(candidate, normalizedLabel);
        });
      });
      if (!token) return false;
      difficulty = key;
      source = removeFirstNormalizedWord(source, token);
      return true;
    });
    return { term: source, modifier, difficulty, trailingSpace };
  }

  function diceAutocompleteInsert(query, value) {
    const parsed = parseDiceInputQuery(query);
    const difficulty = parsed.difficulty ? `${difficultyLabel(parsed.difficulty)} ` : '';
    const modifier = parsed.modifier ? formatSigned(parsed.modifier) : '';
    return `${difficulty}${value}${modifier}`;
  }

  function looksLikeRawDiceInput(value) {
    const source = clean(value).replace(/"[^"]*"|'[^']*'/g, ' ');
    return /(?:^|[^a-zæøå])\d*\s*[dt]\s*\d+(?:\s*[^a-zæøå]|$)/i.test(source);
  }

  function resolveDiceInputRoll(value) {
    const parsed = parseDiceInputQuery(value);
    const normalized = normalizeSearch(parsed.term || value);
    if (!normalized) return null;
    const difficulty = parsed.difficulty || 'normal';
    if (/^(init|initiativ|initiative)$/.test(normalized) || fuzzySearchMatches(normalized, 'initiativ initiative init')) {
      return { kind: 'initiative' };
    }
    const skill = findDiceSkill(normalized);
    if (skill) return { kind: 'skill', key: skill.key, difficulty, modifier: parsed.modifier || 0 };
    const attribute = findDiceAttribute(normalized);
    if (attribute) return { kind: 'attribute', key: attribute.key, difficulty, modifier: parsed.modifier || 0 };
    return null;
  }

  function findDiceSkill(normalized) {
    return Engine.SKILLS.find((item) => {
      const name = normalizeSearch(item.name);
      const key = normalizeSearch(item.key);
      return normalized === name || normalized === key;
    }) || Engine.SKILLS.find((item) => {
      const name = normalizeSearch(item.name);
      const key = normalizeSearch(item.key);
      return normalized.includes(name) || normalized.includes(key);
    }) || bestFuzzyDiceMatch(normalized, Engine.SKILLS, (item) => `${item.name || ''} ${item.key || ''}`) || null;
  }

  function findDiceAttribute(normalized) {
    return Engine.ATTRIBUTES.find((item) => {
      const name = normalizeSearch(item.name);
      const key = normalizeSearch(item.key);
      return normalized === name || normalized === key;
    }) || Engine.ATTRIBUTES.find((item) => {
      const name = normalizeSearch(item.name);
      const key = normalizeSearch(item.key);
      return normalized.includes(name) || normalized.includes(key);
    }) || bestFuzzyDiceMatch(normalized, Engine.ATTRIBUTES, (item) => `${item.name || ''} ${item.key || ''}`) || null;
  }

  function bestFuzzyDiceMatch(normalized, items, searchText) {
    let best = null;
    let bestScore = Number.POSITIVE_INFINITY;
    (items || []).forEach((item) => {
      const score = fuzzySearchScore(normalized, searchText(item));
      if (score < bestScore) {
        best = item;
        bestScore = score;
      }
    });
    return Number.isFinite(bestScore) ? best : null;
  }

  function rememberShakeRollIntent(kind, value, options) {
    const normalizedKind = clean(kind).toLowerCase();
    const normalizedValue = clean(value);
    if (!normalizedKind || !normalizedValue) return;
    lastShakeRollIntent = {
      kind: normalizedKind,
      value: normalizedValue,
      options: options && typeof options === 'object' ? Object.assign({}, options) : {}
    };
  }

  function focusedNonDiceEditor() {
    const active = document.activeElement;
    if (!active || active === document.body || active === els.diceInput) return false;
    if (active.isContentEditable) return true;
    return /^(INPUT|TEXTAREA|SELECT)$/i.test(active.tagName || '');
  }

  function runRememberedShakeRoll() {
    const intent = lastShakeRollIntent;
    if (!intent) {
      setStatus('Skriv eller velg et slag f\u00f8rst.');
      return false;
    }
    if (intent.kind === 'skill') {
      rollSkill(intent.value, toInt(intent.options.extra, 0), intent.options.difficulty || 'normal');
      return true;
    }
    if (intent.kind === 'attribute') {
      rollAttribute(intent.value, intent.options.difficulty || 'normal', toInt(intent.options.extra, 0));
      return true;
    }
    if (intent.kind === 'initiative') {
      rollInitiative(intent.value || 'list');
      return true;
    }
    if (intent.kind === 'raw') {
      rollRawDice(intent.value);
      return true;
    }
    setStatus('Det siste slaget kan ikke gjentas med risting.');
    return false;
  }

  function handleMobileShakeRoll(data) {
    const gestureId = clean(data && data.gestureId);
    if (gestureId && gestureId === lastShakeGestureId) return;
    if (gestureId) lastShakeGestureId = gestureId;
    if (document.hidden) return;
    if (state.rollLog.some((entry) => entry && entry.pending)) {
      setStatus('Et slag p\u00e5g\u00e5r allerede.');
      return;
    }
    if (focusedNonDiceEditor()) {
      setStatus('Avslutt redigeringen f\u00f8r du rister for \u00e5 sl\u00e5.');
      return;
    }
    try {
      const expression = clean(state.diceInput || (els.diceInput && els.diceInput.value) || '');
      if (expression) rollDiceInput();
      else runRememberedShakeRoll();
    } catch (error) {
      setStatus(`Risteslag feilet: ${error && error.message || error}`);
    }
  }

  function rollDiceInput() {
    const text = clean(state.diceInput || els.diceInput.value || '');
    if (!text) return;
    const resolved = resolveDiceInputRoll(text);
    if (resolved) {
      state.diceInput = '';
      if (els.diceInput) els.diceInput.value = '';
      if (resolved.kind === 'initiative') return rollInitiative();
      if (resolved.kind === 'skill') return rollSkill(resolved.key, resolved.modifier || 0, resolved.difficulty || 'normal');
      if (resolved.kind === 'attribute') return rollAttribute(resolved.key, resolved.difficulty || 'normal', resolved.modifier || 0);
    }
    if (looksLikeRawDiceInput(text)) return rollRawDice(text);
    setStatus(`Fant ikke slag for "${text}". Bruk ferdighet, egenskap, init eller terningnotasjon som 1T12 og D6+4.`);
  }

  function rollRawDice(value) {
    const expression = clean(value);
    if (!expression) return;
    const pc = currentPc();
    rememberShakeRollIntent('raw', expression);
    return queueRawDiceRoll(expression, pc);
  }

  function rollSkill(skillKey, extra, difficultyOverride, options) {
    const pc = currentPc();
    const plan = Engine.prepareSkillRoll(pc, skillKey, { difficulty: difficultyOverride || state.diceDifficulty, modifier: extra || 0 });
    if (!plan.ok) return setStatus(plan.error);
    rememberShakeRollIntent('skill', skillKey, {
      extra: toInt(extra, 0),
      difficulty: difficultyOverride || state.diceDifficulty || 'normal'
    });
    if (options && options.gear) attachGearToPlan(plan, options.gear);
    queueRoll(plan, pc);
  }

  function rollSkillWithGear(skillKey, gearId, difficultyOverride) {
    const pc = currentPc();
    normalizeGear(pc);
    const item = (pc.gear || []).find((gear) => gear.instanceId === gearId || gear.id === gearId);
    if (!item) return setStatus('Fant ikke utstyret.');
    if (!isGearUsableForSkill(pc, item, skillKey)) {
      return setStatus('Utstyret maa vaere i et baaret lager, merket I bruk, og koblet til ferdigheten.');
    }
    return rollSkill(skillKey, 0, difficultyOverride || state.diceDifficulty || 'normal', { gear: gearContextFromItem(item) });
  }

  function rollAttribute(attributeKey, difficultyOverride, extra) {
    const pc = currentPc();
    const plan = Engine.prepareAttributeRoll(pc, attributeKey, { difficulty: difficultyOverride || state.diceDifficulty, modifier: extra || 0 });
    if (!plan.ok) return setStatus(plan.error);
    rememberShakeRollIntent('attribute', attributeKey, {
      extra: toInt(extra, 0),
      difficulty: difficultyOverride || state.diceDifficulty || 'normal'
    });
    queueRoll(plan, pc);
  }

  function rollResourceLimit(resourceKey, difficultyOverride) {
    const pc = currentPc();
    const plan = prepareResourceLimitRoll(pc, resourceKey, difficultyOverride || state.diceDifficulty);
    if (!plan.ok) return setStatus(plan.error || 'Kunne ikke lage slag mot ressursgrense.');
    queueRoll(plan, pc);
  }

  function initiativeModifierPrompt(pc, plan) {
    const base = toInt(plan && plan.attributeValue, toInt(pc && pc.attributes && pc.attributes.list, 1));
    const answer = window.prompt(
      `Initiativ for ${pc && pc.name ? pc.name : 'rollperson'}\n1T6 + modifierer. Standard er List (${base}).\nSkriv total modifier inkludert særpreg, utstyr eller andre bonuser.`,
      String(base)
    );
    if (answer === null) return null;
    const text = clean(answer);
    if (!/^[+-]?\d+$/.test(text)) {
      setStatus('Initiativmodifier må være et heltall.');
      return null;
    }
    return parseInt(text, 10);
  }

  function normalizeInitiativeAttributeKey(value) {
    const key = clean(value || '').toLowerCase();
    return INITIATIVE_ATTRIBUTE_KEYS.includes(key) ? key : 'list';
  }

  function rollInitiative(attributeKey) {
    const pc = currentPc();
    const initiativeAttributeKey = normalizeInitiativeAttributeKey(attributeKey || 'list');
    const plan = Engine.prepareInitiative(pc, initiativeAttributeKey);
    if (!plan || !plan.ok) return setStatus(plan && plan.error || 'Kunne ikke lage initiativslag.');
    const modifier = toInt(plan.attributeValue, toInt(pc && pc.attributes && pc.attributes[initiativeAttributeKey], 1));
    plan.attributeValue = modifier;
    plan.label = `Initiativ ${plan.attributeName} ${modifier}`;
    plan.hostExpression = initiativeHostExpression(plan.label, modifier);
    rememberShakeRollIntent('initiative', initiativeAttributeKey);
    queueRoll(plan, pc);
  }

  function initiativeHostExpression(label, modifier) {
    const value = toInt(modifier, 0);
    return `1d6"${label}"${value > 0 ? `+${value}` : value < 0 ? String(value) : ''}`;
  }

  function clearInitiatives(scope) {
    const clearAll = scope === 'all' && canControlInitiative();
    const ownSource = rollSourceName(currentPc()).toLowerCase();
    const isInitiativeEntry = (entry) => {
      const result = entry && entry.result || {};
      const isInitiative = result.type === 'initiative'
        || entry.fieldType === 'initiative'
        || /initiativ/i.test(clean(`${entry.label || ''} ${entry.summary || ''} ${entry.detail || ''}`));
      if (!isInitiative) return false;
      if (clearAll) return true;
      if (!entry.external) return true;
      return clean(entry.source || entry.label).toLowerCase() === ownSource;
    };
    const before = state.rollLog.length;
    state.rollLog = state.rollLog.filter((entry) => !isInitiativeEntry(entry));
    const conflictChanged = clearConflictInitiativeValues(clearAll ? 'all' : 'self');
    const trackerChanged = clearInitiativeTrackerEntries(clearAll ? 'all' : 'self');
    if (state.rollMarker && state.rollMarker.kind === 'initiative') clearRollMarker(false);
    setStatus(clearAll ? 'Alle initiativ nullstilt.' : 'Eget initiativ nullstilt.');
    if (before !== state.rollLog.length || conflictChanged || trackerChanged) {
      markProfileDirty(clearAll ? 'Alle initiativ nullstilt.' : 'Eget initiativ nullstilt.');
      persistSoon();
    }
    if (!window.__SKOKK_T12_TEST_HOOKS_NO_RENDER__) render();
    if (clearAll && canControlInitiative()) {
      return publishInitiativeTracker('alle initiativ nullstilt');
    }
    return Promise.resolve();
  }

  function rawDiceResponseText(expression, response) {
    const candidates = [
      response && response.calculation,
      response && response.result,
      response && response.text,
      response && response.raw
    ].map(clean).filter(Boolean);
    return candidates[0] || expression;
  }

  function rawDiceResponseValues(response) {
    const source = response && response.diceRolls;
    if (Array.isArray(source)) {
      return source.map((value) => Number(value && typeof value === 'object' ? value.value : value)).filter(Number.isFinite);
    }
    return clean(source).split(/[|,]/).map((part) => {
      const match = part.match(/(?:^|:)(-?\d+(?:\.\d+)?)\s*$/);
      return match ? Number(match[1]) : NaN;
    }).filter(Number.isFinite);
  }

  function rawDiceNumericResult(response, summary) {
    const direct = [
      response && response.total,
      response && response.value,
      response && response.result,
      response && response.parsed && response.parsed.result
    ];
    for (const value of direct) {
      if (typeof value === 'number' && Number.isFinite(value)) return value;
      const text = clean(value);
      if (/^-?\d+(?:\.\d+)?$/.test(text)) return Number(text);
    }
    const texts = [
      response && response.calculation,
      response && response.result,
      response && response.raw,
      summary
    ].map(clean).filter(Boolean);
    for (const text of texts) {
      const matches = Array.from(text.matchAll(/=\s*(-?\d+(?:\.\d+)?)(?=\s*(?:#|$))/g));
      if (matches.length) return Number(matches[matches.length - 1][1]);
    }
    return null;
  }

  function rawDiceResult(expression, response) {
    if (response && response.success === false) {
      throw new Error(clean(response.error && response.error.message || response.error || response.message) || 'TSim avviste terninguttrykket.');
    }
    if (response && response.error) {
      throw new Error(clean(response.error && response.error.message || response.error));
    }
    const summary = rawDiceResponseText(expression, response);
    const total = rawDiceNumericResult(response, summary);
    if (total == null) throw new Error('TSim returnerte ikke et numerisk resultat for terninguttrykket.');
    return {
      ok: true,
      type: 'raw',
      label: expression,
      expression,
      diceValues: rawDiceResponseValues(response),
      total,
      outcome: `Sum ${total}`,
      summary,
      detail: expression
    };
  }

  async function rollRawViaHost(expression, pc) {
    if (Bridge && Bridge.rollDice) {
      return withTimeout(Bridge.rollDice(markRollExpressionWithCharacter(expression, pc), rollSourceName(pc), {
        system: 'generelt',
        skipTransform: true,
        characterName: clean(pc && pc.name || ''),
        playerName: clean(state.user && (state.user.username || state.user.displayName) || '')
      }), HOST_ROLL_TIMEOUT_MS, 'TSim svarte ikke på det rå terningslaget innen tidsfristen.');
    }
    if (window.rollLocalDice) return window.rollLocalDice(expression);
    throw new Error('TSim-terningstjenesten er ikke tilgjengelig.');
  }

  function queueRawDiceRoll(expression, pc) {
    const task = async () => {
      clearRollMarker(false);
      const entry = {
        id: uid('roll'),
        kind: 'roll',
        pending: true,
        label: expression,
        summary: `Venter på TSim: ${expression}`,
        detail: expression,
        source: rollSourceName(pc),
        showSource: !!state.user.isGM,
        fieldKey: '',
        fieldName: expression,
        fieldType: 'raw',
        when: nowText()
      };
      state.rollLog.unshift(entry);
      backgroundPulse('pending');
      if (!window.__SKOKK_T12_TEST_HOOKS_NO_RENDER__) render();
      setDiceStatus(renderDiceBusy({ label: expression }));
      const health = bridgeHealth();
      if (health && health.noteDice) health.noteDice('råslag', 'pending');
      try {
        const response = await rollRawViaHost(expression, pc);
        const result = rawDiceResult(expression, response);
        Object.assign(entry, {
          pending: false,
          label: expression,
          summary: result.summary,
          detail: result.detail,
          result
        });
        state.diceInput = '';
        if (els.diceInput) els.diceInput.value = '';
        if (health && health.noteDice) health.noteDice('råslag', 'ok');
        setStatus(result.summary);
        setDiceStatus(renderDiceTopResult(result));
      } catch (error) {
        backgroundPulse('error');
        Object.assign(entry, { pending: false, error: true, summary: error.message || String(error) });
        if (health && health.noteDice) health.noteDice('råslag', 'error', error);
        setStatus(`Slag feilet: ${entry.summary}`);
        setDiceStatus(`<span class="t12-dice-error" aria-label="${esc(entry.summary)}">Feil</span>`);
      }
      state.rollLog = state.rollLog.slice(0, 120);
      if (!window.__SKOKK_T12_TEST_HOOKS_NO_RENDER__) render();
    };
    const run = Promise.resolve().then(task);
    diceChain = run.catch(() => {});
    return run;
  }

  function queueRoll(plan, pc) {
    const task = async () => {
      clearRollMarker(false);
      setPendingRollMarkerFromPlan(plan);
      const entry = {
        id: uid('roll'),
        kind: 'roll',
        pending: true,
        label: plan.label,
        summary: `Venter på TSim: ${plan.hostExpression}`,
        source: rollSourceName(pc),
        showSource: !!state.user.isGM,
        fieldKey: plan.type === 'skill' ? plan.skillKey : (plan.type === 'attribute' ? plan.attributeKey : 'initiative'),
        fieldName: plan.type === 'skill' ? plan.skillName : (plan.type === 'attribute' ? plan.attributeName : 'Initiativ'),
        fieldType: plan.type,
        when: nowText()
      };
      state.rollLog.unshift(entry);
      backgroundPulse('pending');
      render();
      setDiceStatus(renderDiceBusy(plan));
      const health = bridgeHealth();
      if (health && health.noteDice) health.noteDice('roll', 'pending');
      try {
        const response = await rollViaHost(plan, pc);
        let result = Engine.complete(plan, response);
        if (result && result.needsEcho) {
          const echoPlan = result.echoPlan || (Engine.prepareEchoRoll ? Engine.prepareEchoRoll(plan) : null);
          if (!echoPlan || !echoPlan.ok) throw new Error(result.error || 'Ekko trengs, men kunne ikke lage ekkoslag.');
          entry.summary = `Venter på ekko: ${echoPlan.hostExpression}`;
          render();
          setDiceStatus(renderDiceBusy(echoPlan));
          if (health && health.noteDice) health.noteDice('ekko', 'pending');
          const echoResponse = await rollViaHost(echoPlan, pc);
          const mainValues = Engine.extractDiceValues(response, plan.totalDice);
          const echoValues = Engine.extractDiceValues(echoResponse, 1);
          result = Engine.complete(plan, {
            t12DiceValues: mainValues.concat(echoValues),
            primaryResponse: response,
            echoResponse
          });
        }
        result = decorateGearResult(result, plan);
        if (!result.ok) throw new Error(result.error);
        Object.assign(entry, {
          pending: false,
          label: pc.name,
          source: rollSourceName(pc),
          showSource: !!state.user.isGM,
          summary: result.summary,
          detail: result.detail,
          result
        });
        if (plan.type === 'skill') maybeShowRollAdvice(result);
        state.diceInput = '';
        if (els.diceInput) els.diceInput.value = '';
        setRollMarkerFromResult(result);
        backgroundPulse(resultBackgroundKind(result));
        playDiceOverlayForEntry(entry, { source: 'local' });
        if (health && health.noteDice) health.noteDice(result.needsEcho ? 'ekko ferdig' : 'roll', 'ok');
        setStatus(result.summary);
        setDiceStatus(renderDiceTopResult(result));
        if (result.type === 'initiative') {
          publishInitiativeRoll(result, plan, pc).catch(() => {});
        }
      } catch (error) {
        clearRollMarker(false);
        backgroundPulse('error');
        Object.assign(entry, { pending: false, error: true, summary: error.message || String(error) });
        if (health && health.noteDice) health.noteDice('roll', 'error', error);
        setStatus(`Slag feilet: ${entry.summary}`);
        setDiceStatus(`<span class="t12-dice-error" aria-label="${esc(entry.summary)}">Feil</span>`);
      }
      state.rollLog = state.rollLog.slice(0, 120);
      render();
    };
    const run = Promise.resolve().then(task);
    diceChain = run.catch(() => {});
  }

  function entryHasRenderableDice(entry) {
    if (state.diceOverlayEnabled === false) return false;
    if (!entry || entry.pending || entry.error || !DiceOverlay || !DiceOverlay.hasRenderableDice) return false;
    return DiceOverlay.hasRenderableDice(entry);
  }

  function playDiceOverlayForEntry(entry, options) {
    if (!entryHasRenderableDice(entry) || !DiceOverlay || !DiceOverlay.play) return false;
    return DiceOverlay.play(entry, options || {});
  }

  function resultBackgroundKind(result) {
    if (!result) return 'pending';
    if (result.type === 'initiative') return 'initiative';
    if (result.criticalSuccess) return 'critical';
    if (result.criticalFailure) return 'fumble';
    if (result.success === true) return 'success';
    if (result.success === false) return 'failure';
    return 'pending';
  }

  function backgroundPulse(kind) {
    if (!Background || !Background.pulse) return false;
    try {
      Background.pulse(kind);
      return true;
    } catch (error) {
      return false;
    }
  }

  function clearRollMarker(renderNow) {
    const hadMarker = !!state.rollMarker;
    window.clearTimeout(rollMarkerTimer);
    rollMarkerTimer = null;
    state.rollMarker = null;
    if (renderNow && hadMarker) render();
  }

  function updateRollMarkerPhase() {
    // Transient marker changes must not rebuild inputs or schedule profile sync.
    const marker = state.rollMarker;
    document.querySelectorAll('.t12-field-roll-blink, .t12-field-roll-sticky').forEach((field) => {
      Array.from(field.classList).filter((name) => name.startsWith('t12-field-roll-'))
        .forEach((name) => field.classList.remove(name));
      const kind = field.dataset.fieldKind;
      const key = kind === 'skill' ? field.dataset.fieldSkill : field.dataset.fieldAttribute;
      const classes = rollMarkerFieldClass(kind, key).trim();
      if (classes) field.classList.add(...classes.split(/\s+/));
    });
    document.querySelectorAll('.t12-dial-segment.roll-marker').forEach((segment) => {
      if (!marker) {
        Array.from(segment.classList).filter((name) => name === 'roll-marker' || name.startsWith('roll-marker-'))
          .forEach((name) => segment.classList.remove(name));
      } else {
        segment.classList.toggle('roll-marker-blink', !!marker.blink);
      }
    });
  }

  function dismissCompletedFieldRollMarkerFromUserInput() {
    const marker = state.rollMarker;
    if (!marker || marker.pending || (marker.kind !== 'skill' && marker.kind !== 'attribute')) return;
    clearRollMarker(false);
    window.clearTimeout(rollMarkerDismissRenderTimer);
    rollMarkerDismissRenderTimer = window.setTimeout(() => {
      rollMarkerDismissRenderTimer = null;
      if (!state.rollMarker) updateRollMarkerPhase();
    }, 0);
  }

  function setRollMarkerFromResult(result) {
    if (!result || (result.type !== 'skill' && result.type !== 'attribute' && result.type !== 'initiative')) return;
    const sector = Math.max(1, Math.min(12, toInt(result.type === 'initiative' ? result.total : result.kept, 12)));
    const status = result.type === 'initiative' ? 'initiative'
      : result.criticalSuccess ? 'critical'
        : result.criticalFailure ? 'fumble'
          : result.success ? 'success'
            : 'failure';
    state.rollMarker = {
      kind: result.type,
      key: result.type === 'skill' ? result.skillKey : (result.type === 'attribute' ? result.attributeKey : 'initiative'),
      sector,
      status,
      blink: true,
      sticky: false,
      id: uid('rollmark')
    };
    window.clearTimeout(rollMarkerTimer);
    const markerId = state.rollMarker.id;
    rollMarkerTimer = window.setTimeout(() => {
      if (state.rollMarker && state.rollMarker.id === markerId) {
        state.rollMarker.blink = false;
        state.rollMarker.sticky = true;
        rollMarkerTimer = null;
        updateRollMarkerPhase();
      }
    }, ROLL_MARKER_BLINK_MS * ROLL_MARKER_BLINK_COUNT);
  }

  function setPendingRollMarkerFromPlan(plan) {
    if (!plan || (plan.type !== 'skill' && plan.type !== 'attribute' && plan.type !== 'initiative')) return;
    const pendingSectors = plan.type === 'initiative'
      ? Array.from({ length: 6 }, (_, index) => Math.max(1, Math.min(12, toInt(plan.attributeValue, 1) + index + 1)))
      : null;
    state.rollMarker = {
      kind: plan.type,
      key: plan.type === 'skill' ? plan.skillKey : (plan.type === 'attribute' ? plan.attributeKey : 'initiative'),
      status: 'pending',
      pending: true,
      pendingSectors,
      id: uid('rollmark')
    };
  }

  async function rollViaHost(plan, pc) {
    if (Bridge && Bridge.rollDice) {
      return withTimeout(Bridge.rollDice(markRollExpressionWithCharacter(plan.hostExpression, pc), rollSourceName(pc), {
        system: 'generelt',
        skipTransform: true,
        characterName: clean(pc && pc.name || ''),
        playerName: clean(state.user && (state.user.username || state.user.displayName) || '')
      }), HOST_ROLL_TIMEOUT_MS, 'TSim svarte ikke på terningslaget innen tidsfristen.');
    }
    if (window.rollLocalDice) return window.rollLocalDice(plan.hostExpression.replace(/"[^"]*"/g, ''));
    throw new Error('TSim is unavailable.');
  }

  function withTimeout(promise, timeoutMs, message) {
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        reject(new Error(message || 'Operasjonen tidsavbrøt.'));
      }, timeoutMs || 30000);
      Promise.resolve(promise).then((value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(value);
      }, (error) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(error);
      });
    });
  }

  function maybeShowRollAdvice(result) {
    if (result.criticalSuccess) addJournal(`Kritisk suksess med ${result.skillName}.`, { type: 'experience', skillKeys: [result.skillKey], source: 'Slag' });
    if (result.criticalFailure) addJournal(`Kritisk feil med ${result.skillName}.`, { type: 'experience', skillKeys: [result.skillKey], source: 'Slag' });
  }

  function rollSourceName(pc) {
    const name = clean(pc && pc.name) || 'rollperson';
    return state.user.isGM ? (/^GM\(/i.test(name) ? name : `GM(${name})`) : name;
  }

  function markRollExpressionWithCharacter(expression, pc) {
    const character = state.user.isGM ? rollSourceName(pc) : clean(pc && pc.name || '');
    if (!character) return expression;
    const safe = character.replace(/[";|[\]-]/g, '').slice(0, 80).trim();
    if (!safe) return expression;
    const marker = `SkokkRP ${safe} - `;
    const text = String(expression || '');
    if (text.includes('SkokkRP=')) return text;
    if (text.includes('SkokkRP ')) return text;
    if (/"[^"]*"/.test(text)) return text.replace(/"([^"]*)"/, (_match, label) => `"${marker}${label}"`);
    return `${text}"${marker}"`;
  }

  function stripRollCharacterMarker(text) {
    return String(text || '')
      .replace(/SkokkRP=[^;"]*;\s*/g, '')
      .replace(/SkokkRP\s+[^"]*?\s+-\s*/g, '');
  }

  function diceBroadcastMarkedCharacterName(data) {
    const text = [
      data && data.expression,
      data && data.rawExpression,
      data && data.result,
      data && data.calculation,
      data && data.raw
    ].map((value) => String(value || '')).join(' ');
    const match = text.match(/SkokkRP=([^;"]+);/) || text.match(/SkokkRP\s+([^"]*?)\s+-\s*/);
    return match ? clean(match[1]) : '';
  }

  function diceBroadcastSourceName(data) {
    const candidates = diceBroadcastSourceCandidates(data);
    return candidates[0] || '';
  }

  function diceBroadcastCharacterName(data) {
    const marked = diceBroadcastMarkedCharacterName(data);
    if (marked) return marked;
    const explicit = clean(data && (
      data.characterName
      || data.rollOptions && (data.rollOptions.characterName || data.rollOptions.rollperson || data.rollOptions.actorName)
      || data.rollperson
      || data.rollPerson
      || data.character
      || data.actorName
      || data.actor
    ) || '');
    if (explicit) return explicit;
    const source = diceBroadcastSourceName(data);
    const ownLogin = currentUserLogin();
    if (source && ownLogin && normalizeSearch(source) === normalizeSearch(ownLogin)) return clean(currentPc() && currentPc().name || '');
    const sheet = playerSheetForBroadcastIdentities(diceBroadcastIdentityCandidates(data));
    return clean(sheet && sheet.characterName || '');
  }

  function diceBroadcastDisplayName(data) {
    const source = diceBroadcastSourceName(data);
    if (/^GM\(/i.test(source)) return source;
    return diceBroadcastCharacterName(data) || diceBroadcastSourceName(data) || 'T12 broadcast';
  }

  function playerSheetForBroadcastIdentity(identity) {
    return playerSheetForBroadcastIdentities([identity]);
  }

  function playerSheetForBroadcastIdentities(identities) {
    const keys = (identities || []).map(normalizeSearch).filter(Boolean);
    if (!keys.length) return null;
    const sheets = state.gmSheets || [];
    return sheets.find((sheet) => {
      const sheetKeys = [
        sheet && sheet.loginUsername,
        sheet && sheet.login,
        sheet && sheet.username,
        sheet && sheet.sessionName,
        sheet && sheet.playerName,
        sheet && sheet.displayName,
        sheet && sheet.characterName,
        sheet && sheet.id,
        sheet && sheet.path
      ].map(normalizeSearch).filter(Boolean);
      return keys.some((key) => sheetKeys.includes(key));
    }) || null;
  }

  function diceBroadcastSourceCandidates(data) {
    if (!data || typeof data !== 'object') return [];
    const options = data.rollOptions && typeof data.rollOptions === 'object' ? data.rollOptions : {};
    return [
      data.playerName,
      data.player,
      data.username,
      data.login,
      data.loginUsername,
      data.userName,
      data.from,
      data.user,
      data.displayName,
      data.sessionName,
      options.playerName,
      options.username,
      options.login,
      options.loginUsername,
      options.userName,
      options.from,
      options.user
    ].map(clean).filter(Boolean);
  }

  function diceBroadcastIdentityCandidates(data) {
    if (!data || typeof data !== 'object') return [];
    const options = data.rollOptions && typeof data.rollOptions === 'object' ? data.rollOptions : {};
    return [
      data.characterName,
      options.characterName,
      data.rollperson,
      data.rollPerson,
      data.character,
      data.actorName,
      data.actor,
      ...diceBroadcastSourceCandidates(data)
    ].map(clean).filter(Boolean);
  }

  function handleDiceBroadcast(data) {
    const source = diceBroadcastDisplayName(data);
    const rawExpr = data && (data.expression || data.rawExpression || '');
    const expr = stripRollCharacterMarker(rawExpr);
    const initiativeResult = parseBroadcastInitiative(data, expr);
    const t12Result = initiativeResult ? null : parseBroadcastT12Result(data, expr, source);
    if (t12Result && t12Result.broadcastEchoBuffered) {
      const health = bridgeHealth();
      if (health && health.noteBroadcast) health.noteBroadcast(clean(source || 'T12-ekko'));
      return;
    }
    let rawResult = null;
    if (!initiativeResult && !t12Result && looksLikeRawDiceInput(expr)) {
      try {
        rawResult = rawDiceResult(expr, data);
      } catch (_error) {
        rawResult = null;
      }
    }
    if (!expr || (!initiativeResult && !t12Result && !rawResult && !/T12|ekko|Stål|List|Vilje|Rang|Strid|Ferd|Jakt|Tyveri|Håndverk|Mysterier|Skikk|Lære/i.test(expr))) return;
    const summaryText = clean(stripRollCharacterMarker(data && (data.result || data.calculation || '') || ''));
    const parsedResult = initiativeResult || t12Result || rawResult || null;
    const replacingId = parsedResult && parsedResult.broadcastReplacesEntryId;
    const entry = replacingId ? state.rollLog.find((item) => item && item.id === replacingId) : null;
    const field = logFieldInfo({ result: parsedResult || undefined, summary: summaryText, detail: clean(expr), label: clean(source || '') }) || {};
    const update = {
      kind: 'roll',
      external: true,
      pending: !!(parsedResult && parsedResult.needsEcho),
      error: false,
      label: clean(source || 'T12 broadcast'),
      source: clean(source || 'T12 broadcast'),
      fieldKey: field.key || '',
      fieldName: field.name || (parsedResult && parsedResult.type === 'raw' ? clean(expr) : ''),
      fieldType: field.type || (parsedResult && parsedResult.type === 'raw' ? 'raw' : ''),
      summary: parsedResult && parsedResult.summary ? parsedResult.summary : clean(summaryText || expr),
      detail: clean(expr),
      result: parsedResult || undefined,
      when: nowText()
    };
    if (entry) Object.assign(entry, update);
    else {
      update.id = uid('broadcast');
      state.rollLog.unshift(update);
      if (parsedResult && parsedResult.broadcastPendingEchoKey) {
        const pending = pendingBroadcastEchoes.get(parsedResult.broadcastPendingEchoKey);
        if (pending) pending.entryId = update.id;
      }
    }
    if (initiativeResult) {
      const broadcastOwner = clean(data && (data.loginUsername || data.actorLogin || data.username || data.login))
        || diceBroadcastSourceName(data);
      const broadcastCharacter = diceBroadcastCharacterName(data) || source;
      applyInitiativeRollPayload({
        type: 'hyborisk-t12-initiative-roll',
        rollId: data && (data.rollId || data.id) || uid('initbroadcast'),
        sourceId: initiativeSourceIdForProfile({ name: broadcastCharacter || source || 'rollperson' }, broadcastOwner || source || 'remote'),
        ownerLogin: broadcastOwner,
        characterName: broadcastCharacter || source,
        displayName: source,
        kind: 'pc',
        side: 'rollperson',
        initiative: String(initiativeResult.total),
        die: initiativeResult.diceValues && initiativeResult.diceValues[0] || '',
        modifier: initiativeResult.attributeValue || '',
        attributeKey: initiativeResult.attributeKey || '',
        attributeName: initiativeResult.attributeName || '',
        label: initiativeResult.label || 'Initiativ',
        timestamp: data && (data.serverTimeMs || data.receivedAt || data.timestamp) || sharedClockNow(),
        serverBootId: data && data.serverClock && data.serverClock.bootId || '',
        serverSequence: data && data.serverClock && data.serverClock.sequence || 0,
        serverTimeMs: data && (data.serverTimeMs || data.serverClock && data.serverClock.timeMs) || 0
      }, {
        silent: true,
        serverClock: data && data.serverClock || null
      });
    }
    const health = bridgeHealth();
    if (health && health.noteBroadcast) health.noteBroadcast(clean(source || 'T12'));
    state.rollLog = state.rollLog.slice(0, 120);
    if (!window.__SKOKK_T12_TEST_HOOKS_NO_RENDER__) render();
  }

  function parseBroadcastT12Result(data, expr, source) {
    if (!Engine || !Engine.complete || !Engine.extractDiceValues) return null;
    const cleanExpr = clean(stripRollCharacterMarker(expr || data && (data.expression || data.rawExpression) || ''));
    if (!cleanExpr || !/\b\d+\s*d12\b/i.test(cleanExpr)) return null;
    const rawLabel = broadcastQuotedLabel(cleanExpr);
    const label = clean(stripRollCharacterMarker(rawLabel));
    if (!label) return null;
    const echoBaseLabel = broadcastEchoBaseLabel(label);
    const sourceKey = broadcastEchoSourceKey(data, source);
    prunePendingBroadcastEchoes();
    if (echoBaseLabel) {
      const echoKey = broadcastEchoKey(sourceKey, echoBaseLabel);
      const pending = pendingBroadcastEchoes.get(echoKey);
      const echoValues = broadcastDiceValues(data, 1);
      if (!echoValues.length) return null;
      if (!pending) {
        if (!broadcastT12PlanFromLabel(echoBaseLabel)) return null;
        earlyBroadcastEchoes.set(echoKey, {
          createdAt: Date.now(),
          response: data,
          echoValues: echoValues.slice(0, 1)
        });
        return { ok: true, type: 'echo', broadcastEchoBuffered: true };
      }
      const result = Engine.complete(pending.plan, {
        t12DiceValues: pending.mainValues.concat(echoValues.slice(0, 1)),
        primaryResponse: pending.response,
        echoResponse: data
      });
      pendingBroadcastEchoes.delete(echoKey);
      if (!result || !result.ok) return null;
      decorateGearResult(result, pending.plan);
      result.broadcastReplacesEntryId = pending.entryId || '';
      return result;
    }
    if (/^initiativ\b/i.test(label)) return null;
    const parsed = broadcastT12PlanFromLabel(label);
    if (!parsed || !parsed.plan) return null;
    const values = broadcastDiceValues(data, parsed.plan.totalDice);
    if (values.length < parsed.plan.totalDice) return null;
    const result = Engine.complete(parsed.plan, Object.assign({}, data || {}, { t12DiceValues: values }));
    if (!result) return null;
    if (result.needsEcho) {
      const mainValues = result.mainValues && result.mainValues.length ? result.mainValues : values.slice(0, parsed.plan.totalDice);
      const echoKey = broadcastEchoKey(sourceKey, parsed.plan.label);
      const earlyEcho = earlyBroadcastEchoes.get(echoKey);
      if (earlyEcho && Array.isArray(earlyEcho.echoValues) && earlyEcho.echoValues.length) {
        earlyBroadcastEchoes.delete(echoKey);
        const completed = Engine.complete(parsed.plan, {
          t12DiceValues: mainValues.concat(earlyEcho.echoValues.slice(0, 1)),
          primaryResponse: data,
          echoResponse: earlyEcho.response
        });
        if (!completed || !completed.ok) return null;
        decorateGearResult(completed, parsed.plan);
        return completed;
      }
      pendingBroadcastEchoes.set(echoKey, {
        createdAt: Date.now(),
        entryId: '',
        plan: parsed.plan,
        mainValues,
        response: data
      });
      result.broadcastPendingEchoKey = echoKey;
      result.summary = `${parsed.plan.label} (${parsed.plan.difficultyName}) = ${mainValues.join(', ')}; venter på ekko`;
      result.detail = cleanExpr;
      if (parsed.plan.gear) result.gear = Object.assign({}, parsed.plan.gear);
      return result;
    }
    decorateGearResult(result, parsed.plan);
    return result.ok ? result : null;
  }

  function broadcastQuotedLabel(expr) {
    const labels = [];
    String(expr || '').replace(/"([^"]*)"/g, (_match, label) => {
      labels.push(label);
      return '';
    });
    return labels.length ? labels[labels.length - 1] : '';
  }

  function broadcastEchoBaseLabel(label) {
    const match = clean(label).match(/^ekko\s+(.+)$/i);
    return match ? clean(match[1]) : '';
  }

  function broadcastT12PlanFromLabel(label) {
    const parsedDifficulty = broadcastDifficultyFromLabel(label);
    const baseWithGear = clean(label).replace(/\s*\[[^\]]+\]\s*$/, '');
    const gearInfo = parseGearContextFromLabel(baseWithGear);
    const baseLabel = gearInfo.label;
    const difficulty = parsedDifficulty.difficulty || Engine.DIFFICULTIES.normal;
    const skillPlan = broadcastSkillPlanFromLabel(baseLabel, difficulty);
    if (skillPlan) {
      if (gearInfo.gear) attachGearToPlan(skillPlan, gearInfo.gear);
      return { plan: skillPlan, difficulty };
    }
    const attributePlan = broadcastAttributePlanFromLabel(baseLabel, difficulty);
    return attributePlan ? { plan: attributePlan, difficulty } : null;
  }

  function broadcastDifficultyFromLabel(label) {
    const match = clean(label).match(/\[([^\]]+)\]\s*$/);
    const wanted = normalizeSearch(match && match[1] || 'normal');
    const difficulties = Engine.DIFFICULTIES || {};
    const found = Object.values(difficulties).find((item) => {
      return normalizeSearch(item && item.name) === wanted || normalizeSearch(item && item.key) === wanted;
    }) || difficulties.normal;
    return { key: found && found.key || 'normal', difficulty: found };
  }

  function broadcastSkillPlanFromLabel(label, difficulty) {
    const skills = Engine.SKILLS || [];
    const attributes = Engine.ATTRIBUTES || [];
    for (const skill of skills) {
      const attr = attributes.find((item) => item.key === skill.attribute);
      if (!attr) continue;
      const pattern = new RegExp(`^${escapeRegExp(skill.name)}\\s+${escapeRegExp(attr.name)}\\s+([+-]?\\d+)\\s*\\+\\s*${escapeRegExp(skill.name)}\\s+([+-]?\\d+)(?:\\s*([+-])\\s*(\\d+))?$`, 'i');
      const match = clean(label).match(pattern);
      if (!match) continue;
      const attributeValue = toInt(match[1], 0);
      const skillValue = toInt(match[2], 0);
      const modifier = match[3] ? (match[3] === '-' ? -toInt(match[4], 0) : toInt(match[4], 0)) : 0;
      const planLabel = `${skill.name} ${attr.name} ${attributeValue} + ${skill.name} ${skillValue}${modifier ? ` ${formatSigned(modifier)}` : ''}`;
      return {
        ok: true,
        type: 'skill',
        label: planLabel,
        skillKey: skill.key,
        skillName: skill.name,
        attributeKey: attr.key,
        attributeName: attr.name,
        attributeValue,
        skillValue,
        modifier,
        target: Math.max(0, attributeValue + skillValue + modifier),
        difficulty: difficulty.key,
        difficultyName: difficulty.name,
        keep: difficulty.keep,
        mainDice: difficulty.dice,
        totalDice: difficulty.dice,
        hostExpression: `${difficulty.dice}d12"${planLabel} [${difficulty.name}]"`
      };
    }
    return null;
  }

  function broadcastAttributePlanFromLabel(label, difficulty) {
    const attributes = Engine.ATTRIBUTES || [];
    const attributeDifficulty = Engine.difficultyForRoll
      ? Engine.difficultyForRoll('attribute', difficulty && difficulty.key)
      : difficulty;
    const limitMatch = clean(label).match(/^(Pust|Blod|Skygge)\s*-?\s*grense\s+([+-]?\d+)(?:\s*([+-])\s*(\d+))?$/i);
    if (limitMatch) {
      const name = limitMatch[1].slice(0, 1).toUpperCase() + limitMatch[1].slice(1).toLowerCase();
      const resourceKey = resourceKeyFromName(name);
      const attributeValue = toInt(limitMatch[2], 0);
      const modifier = limitMatch[3] ? (limitMatch[3] === '-' ? -toInt(limitMatch[4], 0) : toInt(limitMatch[4], 0)) : 0;
      const planLabel = `${name}grense ${attributeValue}${modifier ? ` ${formatSigned(modifier)}` : ''}`;
      return {
        ok: true,
        type: 'attribute',
        label: planLabel,
        attributeKey: resourceKey,
        attributeName: `${name}grense`,
        attributeValue,
        modifier,
        target: Math.max(0, attributeValue + modifier),
        difficulty: attributeDifficulty.key,
        difficultyName: attributeDifficulty.name,
        keep: attributeDifficulty.keep,
        mainDice: attributeDifficulty.dice,
        totalDice: attributeDifficulty.dice,
        hostExpression: `${attributeDifficulty.dice}d12"${planLabel} [${attributeDifficulty.name}]"`
      };
    }
    for (const attr of attributes) {
      const pattern = new RegExp(`^${escapeRegExp(attr.name)}\\s+([+-]?\\d+)(?:\\s*([+-])\\s*(\\d+))?$`, 'i');
      const match = clean(label).match(pattern);
      if (!match) continue;
      const attributeValue = toInt(match[1], 0);
      const modifier = match[2] ? (match[2] === '-' ? -toInt(match[3], 0) : toInt(match[3], 0)) : 0;
      const planLabel = `${attr.name} ${attributeValue}${modifier ? ` ${formatSigned(modifier)}` : ''}`;
      return {
        ok: true,
        type: 'attribute',
        label: planLabel,
        attributeKey: attr.key,
        attributeName: attr.name,
        attributeValue,
        modifier,
        target: Math.max(0, attributeValue + modifier),
        difficulty: attributeDifficulty.key,
        difficultyName: attributeDifficulty.name,
        keep: attributeDifficulty.keep,
        mainDice: attributeDifficulty.dice,
        totalDice: attributeDifficulty.dice,
        hostExpression: `${attributeDifficulty.dice}d12"${planLabel} [${attributeDifficulty.name}]"`
      };
    }
    return null;
  }

  function broadcastDiceValues(data, expectedCount) {
    const direct = Engine.extractDiceValues(data || {}, expectedCount);
    if (direct.length >= expectedCount) return direct.slice(0, expectedCount);
    const texts = [
      data && data.result,
      data && data.calculation,
      data && data.raw,
      data && data.text,
      data && data.message
    ];
    for (const value of texts) {
      const stripped = String(value || '').replace(/"[^"]*"/g, ' ');
      const firstEquals = stripped.indexOf('=');
      if (firstEquals < 0) continue;
      const lastEquals = stripped.lastIndexOf('=');
      const dicePart = stripped.slice(firstEquals + 1, lastEquals > firstEquals ? lastEquals : undefined);
      const values = [];
      dicePart.replace(/\b(1[0-2]|[1-9])\b/g, (_all, num) => {
        values.push(toInt(num, 0));
        return '';
      });
      if (values.length >= expectedCount) return values.slice(0, expectedCount);
    }
    return direct;
  }

  function broadcastEchoKey(source, label) {
    return `${normalizeSearch(source || 'remote')}::${normalizeSearch(label || '')}`;
  }

  function broadcastEchoSourceKey(data, source) {
    const login = clean(data && (
      data.loginUsername
      || data.actorLogin
      || data.username
      || data.login
    ) || '');
    const character = diceBroadcastMarkedCharacterName(data)
      || clean(data && (data.characterName || data.rollOptions && data.rollOptions.characterName) || '');
    if (login && character) return `${login}::${character}`;
    return login || character || clean(diceBroadcastSourceName(data) || source || 'remote');
  }

  function prunePendingBroadcastEchoes() {
    const cutoff = Date.now() - 30000;
    for (const [key, value] of pendingBroadcastEchoes.entries()) {
      if (!value || value.createdAt < cutoff) pendingBroadcastEchoes.delete(key);
    }
    for (const [key, value] of earlyBroadcastEchoes.entries()) {
      if (!value || value.createdAt < cutoff) earlyBroadcastEchoes.delete(key);
    }
  }

  function parseBroadcastInitiative(data, expr) {
    const resultText = clean(stripRollCharacterMarker(data && (data.result || data.calculation || data.raw || '') || ''));
    const text = clean(stripRollCharacterMarker(`${expr || ''} ${resultText}`));
    if (!/initiativ/i.test(text)) return null;
    const labelInfo = broadcastInitiativeLabelInfo(text, expr);
    const modifierInfo = broadcastInitiativeModifier(text, expr);
    const formulaMatch = text.match(/(?:^|[^\w])([1-6])\s*([+-])\s*(\d{1,2})\s*=\s*(\d{1,2})\b/);
    const totalMatches = Array.from(text.matchAll(/=\s*(\d{1,2})(?!\d)/g));
    const numericResultMatch = resultText.match(/^(\d{1,2})$/) || resultText.match(/=\s*(\d{1,2})\s*$/);
    const totalMatch = totalMatches.length
      ? totalMatches[totalMatches.length - 1]
      : numericResultMatch
        ? numericResultMatch
      : text.match(/(?:time|initiativ)[^\d]*(\d{1,2})\s*$/i);
    const diceRolls = data && Array.isArray(data.diceRolls) ? data.diceRolls : [];
    const singleDieMatch = text.match(/\b1[dt]6\b[^=]*=\s*([1-6])\b/i);
    let die = formulaMatch ? toInt(formulaMatch[1], 0) : toInt(diceRolls[0], toInt(singleDieMatch && singleDieMatch[1], 0));
    const signedFormulaModifier = formulaMatch
      ? (formulaMatch[2] === '-' ? -toInt(formulaMatch[3], 0) : toInt(formulaMatch[3], 0))
      : 0;
    const attributeValue = formulaMatch ? signedFormulaModifier : (labelInfo.value != null ? labelInfo.value : modifierInfo.value);
    let total = null;
    if (formulaMatch) total = toInt(formulaMatch[4], 0);
    else if (modifierInfo.found && die) total = die + attributeValue;
    else if (totalMatch) total = toInt(totalMatch[1], 0);
    else if (die) total = die;
    if (!Number.isFinite(total)) return null;
    if (!die && modifierInfo.found) {
      const derivedDie = total - attributeValue;
      if (derivedDie >= 1 && derivedDie <= 6) die = derivedDie;
    }
    const clampedTotal = Math.max(1, Math.min(12, total));
    const attributeName = labelInfo.attributeName || (labelInfo.attributeKey ? Engine.attributeName(labelInfo.attributeKey) : '');
    const label = attributeName ? `Initiativ ${attributeName} ${attributeValue}` : 'Initiativ';
    const formulaText = die ? `${die} + ${attributeValue} = ${clampedTotal}` : String(clampedTotal);
    return {
      ok: true,
      type: 'initiative',
      label,
      attributeKey: labelInfo.attributeKey || '',
      attributeName,
      diceValues: die ? [die] : [],
      attributeValue,
      total: clampedTotal,
      summary: `${label}: ${formulaText}`,
      detail: text
    };
  }

  function broadcastInitiativeLabelInfo(text, expr) {
    const labels = [];
    [expr, text].forEach((source) => {
      String(source || '').replace(/"([^"]*initiativ[^"]*)"/gi, (_match, quoted) => {
        labels.push(clean(quoted));
        return _match;
      });
    });
    if (!labels.length) labels.push(clean(text));
    for (const label of labels) {
      const normalized = normalizeSearch(label);
      const found = (Engine.ATTRIBUTES || []).find((attr) => {
        return normalized.includes(normalizeSearch(attr.key)) || normalized.includes(normalizeSearch(attr.name));
      });
      if (!found) continue;
      const numbers = label.match(/[+-]?\d{1,2}/g);
      return {
        attributeKey: found.key,
        attributeName: found.name,
        value: numbers && numbers.length ? toInt(numbers[numbers.length - 1], 0) : null
      };
    }
    return { attributeKey: '', attributeName: '', value: null };
  }

  function broadcastInitiativeModifier(text, expr) {
    const quotedSources = [];
    [expr, text].forEach((source) => {
      String(source || '').replace(/"([^"]*initiativ[^"]*)"/gi, (_match, quoted) => {
        quotedSources.push(quoted);
        return _match;
      });
    });
    for (const source of quotedSources) {
      const numbers = clean(source).match(/[+-]?\d{1,2}/g);
      if (numbers && numbers.length) return { found: true, value: toInt(numbers[numbers.length - 1], 0) };
    }
    const listMatch = text.match(/\bList\b[^\d+-]*([+-]?\d{1,2})\b/i);
    if (listMatch) return { found: true, value: toInt(listMatch[1], 0) };
    return { found: false, value: 0 };
  }

  function handleConflictAction(actionId) {
    const action = (Rules.actions || []).find((item) => item.id === actionId);
    if (!action) return;
    if (actionId === 'angrip') return rollSkill('strid');
    if (actionId === 'trekk-pusten') return restPust();
    if (actionId === 'trolldom') return rollSkill('mysterier');
    addJournal(`Konflikthandling: ${action.name}. ${action.text}`, { type: 'conflict', source: 'Konflikt' });
    setStatus(action.text);
  }

  function restPust() {
    const pc = currentPc();
    const d = Engine.derived(pc);
    pc.resources.pust = Math.min(d.pustMax, toInt(pc.resources.pust, 0) + 2);
    addJournal('Trekk pusten: +2 Pust.', { type: 'conflict', source: 'Konflikt' });
    scheduleSkokkMapTokenStatusSync('pust rested');
    render();
  }

  function newProfile() {
    backupProfile('før ny rollperson');
    const pc = defaultCharacter();
    const adventureFilter = normalizeProfileAdventureFilter(state.profileAdventureFilter);
    if (state.user.isGM && adventureFilter !== PROFILE_ADVENTURE_ALL && adventureFilter !== PROFILE_ADVENTURE_EMPTY) {
      pc.adventure = adventureFilter;
    }
    state.profiles.push(pc);
    state.activeId = pc.id;
    markProfileDirty('Ny rollperson opprettet lokalt.');
    render();
  }

  function duplicateProfile() {
    const copy = JSON.parse(JSON.stringify(currentPc()));
    copy.id = uid('t12pc');
    copy.name = `${copy.name} kopi`;
    state.profiles.push(normalizeProfile(copy));
    state.activeId = copy.id;
    markProfileDirty('Rollperson duplisert lokalt.');
    render();
  }

  async function deleteCurrentProfile() {
    if (!state.user.isGM) {
      setStatus('Bare GM/SL kan fjerne rollpersoner fra listen.');
      return;
    }
    if (state.profiles.length <= 1) {
      setStatus('Kan ikke fjerne siste rollperson.');
      return;
    }
    const pc = currentPc();
    if (!window.confirm(`Fjern rollpersonen "${pc.name}" fra denne Skokk-listen? Det lages en lokal backup først.`)) return;
    await backupProfile('før sletting');
    const index = state.profiles.findIndex((item) => item.id === pc.id);
    state.profiles = state.profiles.filter((item) => item.id !== pc.id);
    const next = state.profiles[Math.max(0, Math.min(index, state.profiles.length - 1))] || state.profiles[0];
    state.activeId = next.id;
    persistSoon();
    render();
    setStatus(`Fjernet ${pc.name} fra rollpersonlisten.`);
  }

  async function exportProfile() {
    const pc = currentPc();
    const payload = { type: 'hyborisk-t12-rollperson', version: VERSION, schemaVersion: PROFILE_SCHEMA_VERSION, profile: pc };
    const json = JSON.stringify(payload, null, 2);
    const baseName = `${safeFile(pc.name)}.t12sheet`;
    if (Bridge && Bridge.fileDialog) {
      const result = await Bridge.fileDialog.save(`${baseName}.json`, json, {
        title: 'Eksporter Skokk RPG-rollperson',
        message: 'Velg hvor rollpersonen skal lagres. Bruk komprimering for .json.br.',
        mimeType: 'application/json',
        canCompress: true,
        allowFile: true,
        allowHome: true,
        allowServer: true,
        allowDownload: true
      });
      if (!result || result.saved === false) {
        setStatus('Eksport avbrutt.');
        return;
      }
      setStatus(`Rollperson eksportert til ${fileDialogResultLabel(result)}.`);
      return;
    }
    if (Bridge && Bridge.brotli && typeof Bridge.brotli.compress === 'function') {
      const base64 = await Bridge.brotli.compress(json);
      downloadBlob(new Blob([base64ToUint8Array(base64)], { type: 'application/octet-stream' }), `${baseName}.json.br`);
      setStatus('Rollperson eksportert som .json.br.');
      return;
    }
    download(`${baseName}.json`, json);
    setStatus('Rollperson eksportert som JSON. Brotli-støtte mangler i hosten.');
  }

  async function importProfile() {
    try {
      let text = '';
      if (Bridge && Bridge.fileDialog) {
        const result = await Bridge.fileDialog.open({
          title: 'Importer Skokk RPG-rollperson',
          message: 'Velg .json eller .json.br eksportert fra Skokk RPG.',
          accept: '.json,.json.br,.br,.t12sheet,application/json',
          allowFile: true,
          allowHome: true,
          allowServer: true,
          loadContent: true,
          maxTextBytes: 4 * 1024 * 1024
        });
        if (!result || result.loaded === false) {
          setStatus('Import avbrutt.');
          return null;
        }
        text = await readProfileImportText(result.content || '', fileDialogResultLabel(result));
      } else {
        text = await readBrowserImportFile();
      }
      const result = await importProfileFromText(text);
      setStatus(`Importerte ${result.profile.name}.`);
      return result;
    } catch (error) {
      state.importStatus = `Import feilet: ${error.message || error}`;
      render();
      setStatus(state.importStatus);
      return null;
    }
  }

  async function importProfileFromText(text, options) {
    const parsed = parseImportedProfile(text);
    const pc = normalizeProfile(parsed.profile);
    pc.id = uid('t12pc');
    pc.sync = { status: 'local', lastSentAt: '', lastAckAt: '', lastError: '' };
    if (!state.user.isGM && (!clean(pc.player) || clean(pc.player).toLowerCase() === 'sl')) {
      pc.player = cleanText(state.user.displayName || state.user.username || pc.player);
    }
    if ((!options || options.backup !== false) && state.remoteBackupAutoImport) {
      await takeRemoteBackupNow('før import').catch((error) => setStatus(`Fjernbackup før import feilet: ${error.message || error}`));
    }
    await backupProfile('før import');
    state.profiles.push(pc);
    state.activeId = pc.id;
    state.importStatus = `Importerte ${pc.name}.`;
    markProfileDirty('Importert rollperson lagret lokalt.');
    render();
    return { profile: pc, parsed };
  }

  function clampRemoteBackupInterval(value) {
    const minutes = toInt(value, DEFAULT_REMOTE_BACKUP_INTERVAL_MINUTES);
    return Math.max(1, Math.min(1440, minutes || DEFAULT_REMOTE_BACKUP_INTERVAL_MINUTES));
  }

  function clampRemoteBackupMax(value) {
    const count = toInt(value, MAX_REMOTE_BACKUPS);
    return Math.max(1, Math.min(200, count || MAX_REMOTE_BACKUPS));
  }

  function normalizeRemoteBackupSettings() {
    state.remoteBackupEnabled = state.remoteBackupEnabled !== false;
    state.remoteBackupIntervalMinutes = clampRemoteBackupInterval(state.remoteBackupIntervalMinutes);
    state.remoteBackupMaxBackups = clampRemoteBackupMax(state.remoteBackupMaxBackups);
    state.remoteBackupLastHash = clean(state.remoteBackupLastHash || '');
    state.remoteBackupLastAt = Math.max(0, toInt(state.remoteBackupLastAt, 0));
    return {
      enabled: state.remoteBackupEnabled !== false,
      intervalMinutes: state.remoteBackupIntervalMinutes,
      maxBackups: state.remoteBackupMaxBackups
    };
  }

  function remoteBackupMaxFiles() {
    return clampRemoteBackupMax(state.remoteBackupMaxBackups);
  }

  function remoteBackupHashSource(payload) {
    const profile = JSON.parse(JSON.stringify(payload && payload.profile || {}));
    delete profile.sync;
    delete profile._selectedGearStorageId;
    delete profile._selectedGearItemId;
    return JSON.stringify({
      schemaVersion: payload && payload.schemaVersion || PROFILE_SCHEMA_VERSION,
      profile,
      rollLog: state.remoteBackupIncludeLog ? payload && payload.rollLog || [] : []
    });
  }

  function computeRemoteBackupContentHash(payload) {
    const source = remoteBackupHashSource(payload);
    let hash = 2166136261;
    for (let i = 0; i < source.length; i += 1) {
      hash ^= source.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(16);
  }

  function stopRemoteBackupScheduler() {
    if (remoteBackupTimer) {
      window.clearInterval(remoteBackupTimer);
      remoteBackupTimer = null;
    }
  }

  function startRemoteBackupScheduler() {
    stopRemoteBackupScheduler();
    const settings = normalizeRemoteBackupSettings();
    if (!settings.enabled) return false;
    if (window.__SKOKK_T12_TEST_HOOKS__) return false;
    remoteBackupTimer = window.setInterval(() => {
      runScheduledRemoteBackup().catch((error) => {
        state.remoteBackupStatus = `Automatisk fjernbackup feilet: ${error.message || error}`;
        render();
      });
    }, settings.intervalMinutes * 60000);
    return true;
  }

  async function runScheduledRemoteBackup() {
    normalizeRemoteBackupSettings();
    if (state.remoteBackupEnabled === false) return { skipped: true, reason: 'disabled' };
    if (state.remoteBackupLoading) return { skipped: true, reason: 'busy' };
    return writeRemoteBackup('automatisk backup', { force: false, silent: true });
  }

  async function backupProfile(reason) {
    const activeProfile = currentPc();
    if (!activeProfile) return null;
    const backup = {
      id: uid('backup'),
      type: 'hyborisk-t12-backup',
      reason,
      when: new Date().toISOString(),
      version: VERSION,
      schemaVersion: PROFILE_SCHEMA_VERSION,
      profile: JSON.parse(JSON.stringify(activeProfile))
    };
    try {
      if (hasRemoteBackupVfs()) {
        const remotePayload = localBackupAsRemotePayload(backup);
        await writeVerifiedRemoteBackupVfsPayload(remotePayload);
        await refreshRemoteBackups(false);
        setStatus(`Backup lagret i VellumOS-filer: ${reason}.`);
        return backup;
      }
      const backups = readBackups();
      backups.unshift(backup);
      writeBoundedLocalBackups(backups, backup.id);
      setStatus(`Backup lagret: ${reason}.`);
      return backup;
    } catch (error) {
      setStatus(`Lokal backup feilet: ${error.message || error}`);
      return null;
    }
  }

  function readBackups() {
    try {
      const value = JSON.parse(localStorage.getItem(BACKUP_KEY) || '[]');
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  }

  function utf8ByteLength(value) {
    const text = String(value || '');
    let bytes = 0;
    for (let i = 0; i < text.length; i += 1) {
      const code = text.charCodeAt(i);
      if (code < 0x80) bytes += 1;
      else if (code < 0x800) bytes += 2;
      else if (code >= 0xD800 && code <= 0xDBFF && i + 1 < text.length && text.charCodeAt(i + 1) >= 0xDC00 && text.charCodeAt(i + 1) <= 0xDFFF) {
        bytes += 4;
        i += 1;
      } else bytes += 3;
    }
    return bytes;
  }

  function boundedLocalBackups(backups) {
    const kept = [];
    const candidates = Array.isArray(backups) ? backups.slice(0, MAX_LOCAL_BACKUPS) : [];
    for (let i = 0; i < candidates.length; i += 1) {
      const candidate = kept.concat([candidates[i]]);
      if (utf8ByteLength(JSON.stringify(candidate)) > MAX_LOCAL_BACKUP_BYTES) break;
      kept.push(candidates[i]);
    }
    return kept;
  }

  function writeBoundedLocalBackups(backups, requiredId) {
    const kept = boundedLocalBackups(backups);
    if (requiredId && !kept.some((entry) => clean(entry && entry.id) === clean(requiredId))) {
      throw new Error('Backupen er for stor for trygg lokal nettleserlagring.');
    }
    localStorage.setItem(BACKUP_KEY, JSON.stringify(kept));
    return kept;
  }

  function createLocalStateBackup(saved, reason) {
    try {
      const profiles = Array.isArray(saved && saved.profiles) ? saved.profiles : [];
      const active = profiles.find((pc) => pc && pc.id === saved.activeId) || profiles[0];
      if (!active) return null;
      const backups = readBackups();
      backups.unshift({ id: uid('backup'), type: 'hyborisk-t12-backup', reason, when: new Date().toISOString(), version: saved.version || VERSION, schemaVersion: active.schemaVersion || 1, profile: active });
      writeBoundedLocalBackups(backups, backups[0].id);
      return backups[0];
    } catch (_error) {
      return null;
    }
  }

  function stateNeedsMigrationBackup(saved) {
    const profiles = Array.isArray(saved && saved.profiles) ? saved.profiles : [];
    return profiles.some((pc) => pc && toInt(pc.schemaVersion, 1) < PROFILE_SCHEMA_VERSION);
  }

  function normalizeBackupEntry(entry, index) {
    if (!entry || typeof entry !== 'object') return null;
    const profile = entry.profile || entry.rollperson || entry;
    if (!profile || typeof profile !== 'object') return null;
    const when = clean(entry.when || entry.createdAt || '');
    return {
      id: clean(entry.id) || `backup-${index}`,
      type: clean(entry.type || 'hyborisk-t12-backup'),
      reason: clean(entry.reason || 'backup'),
      when,
      whenLabel: when ? new Date(when).toLocaleString('no-NO') : 'ukjent tid',
      profile,
      profileName: clean(profile.name || 'Ukjent rollperson'),
      schemaVersion: entry.schemaVersion || profile.schemaVersion || ''
    };
  }

  function selectedBackup() {
    const items = readBackups().map((entry, index) => normalizeBackupEntry(entry, index)).filter(Boolean);
    return items.find((item) => item.id === state.selectedBackupId) || items[0] || null;
  }

  function restoreBackupAsCopy() {
    const backup = selectedBackup();
    if (!backup) return setStatus('Ingen backup valgt.');
    const raw = JSON.parse(JSON.stringify(backup.profile));
    raw.id = uid('t12pc');
    raw.name = `${clean(raw.name || 'Rollperson')} (backup)`;
    raw.sync = { status: 'local', lastSentAt: '', lastAckAt: '', lastError: '' };
    const pc = normalizeProfile(raw);
    state.profiles.push(pc);
    state.activeId = pc.id;
    state.selectedBackupId = backup.id;
    setStatus(`Gjenopprettet ${pc.name} som kopi.`);
    render();
  }

  async function replaceCurrentFromBackup() {
    const backup = selectedBackup();
    if (!backup) return setStatus('Ingen backup valgt.');
    if (!window.confirm(`Erstatt aktiv rollperson med backupen "${backup.profileName}"? Aktiv rollperson blir sikkerhetskopiert først.`)) return;
    await backupProfile('før erstatning');
    const current = currentPc();
    const raw = JSON.parse(JSON.stringify(backup.profile));
    raw.id = current.id;
    const pc = normalizeProfile(raw);
    const index = state.profiles.findIndex((item) => item.id === current.id);
    if (index >= 0) state.profiles[index] = pc;
    state.activeId = pc.id;
    state.selectedBackupId = backup.id;
    setStatus(`Erstattet aktiv rollperson med ${pc.name}.`);
    render();
  }

  function exportSelectedBackup() {
    const backup = selectedBackup();
    if (!backup) return setStatus('Ingen backup valgt.');
    const payload = JSON.stringify({ type: 'hyborisk-t12-backup', version: VERSION, schemaVersion: PROFILE_SCHEMA_VERSION, reason: backup.reason, when: backup.when, profile: backup.profile }, null, 2);
    download(`${safeFile(backup.profileName)}.t12backup.json`, payload);
    setStatus('Backup eksportert.');
  }

  function deleteSelectedBackup() {
    const backup = selectedBackup();
    if (!backup) return setStatus('Ingen backup valgt.');
    if (!window.confirm(`Slett backupen "${backup.profileName}"?`)) return;
    const kept = readBackups().filter((entry, index) => {
      const normalized = normalizeBackupEntry(entry, index);
      return !normalized || normalized.id !== backup.id;
    });
    writeBoundedLocalBackups(kept);
    state.selectedBackupId = '';
    setStatus('Backup slettet.');
    render();
  }

  function buildRemoteBackupPayload(reason) {
    const pc = currentPc();
    return {
      id: uid('rbackup'),
      type: 'hyborisk-t12-remote-backup',
      version: VERSION,
      schemaVersion: PROFILE_SCHEMA_VERSION,
      reason: clean(reason || 'manuell backup'),
      when: new Date().toISOString(),
      profile: JSON.parse(JSON.stringify(pc)),
      rollLog: state.remoteBackupIncludeLog ? diceLogEntries(120) : []
    };
  }

  function hasRemoteBackupVfs() {
    return !!(Bridge && Bridge.vfs && Bridge.vfs.list && Bridge.vfs.mkdir && Bridge.vfs.read && Bridge.vfs.write && Bridge.vfs.readBase64 && Bridge.vfs.writeBase64 && Bridge.vfs.del && Bridge.brotli && Bridge.brotli.compress && Bridge.brotli.decompress);
  }

  function localBackupAsRemotePayload(entry) {
    const profile = entry && (entry.profile || entry.rollperson || entry.character);
    if (!profile || typeof profile !== 'object') throw new Error('Backup mangler rolleformular.');
    return {
      id: clean(entry.id) || uid('rbackup'),
      type: 'hyborisk-t12-remote-backup',
      version: clean(entry.version || VERSION),
      schemaVersion: entry.schemaVersion || profile.schemaVersion || PROFILE_SCHEMA_VERSION,
      reason: clean(entry.reason || 'migrert nettleserbackup'),
      when: clean(entry.when || entry.createdAt || new Date().toISOString()),
      profile: JSON.parse(JSON.stringify(profile)),
      rollLog: Array.isArray(entry.rollLog) ? entry.rollLog.slice(0, 120) : [],
      migratedFromBrowserStorage: true
    };
  }

  async function writeVerifiedRemoteBackupVfsPayload(payload, options) {
    const opts = options || {};
    const filePath = await writeRemoteBackupVfsEntry(payload);
    const verified = await readRemoteBackupVfsEntry({
      name: filePath.split('/').pop(),
      canonicalPath: filePath,
      path: filePath,
      modified: Date.now()
    }, filePath.slice(0, filePath.lastIndexOf('/')));
    if (!verified || clean(verified.id) !== clean(payload.id) || !verified.profile) {
      throw new Error('Kunne ikke verifisere backupen etter lagring.');
    }
    if (opts.updateIndex !== false) {
      const root = await ensureVfsDirectory(REMOTE_BACKUP_VFS_ROOT);
      const list = await readRemoteBackupVfsList();
      await writeRemoteBackupVfsIndex(root, list);
    }
    return verified;
  }

  function rawBackupList(value) {
    return Array.isArray(value) ? value : (value && Array.isArray(value.items) ? value.items : []);
  }

  async function migrateBackupSourceToVfs(entries) {
    const list = rawBackupList(entries);
    for (let i = list.length - 1; i >= 0; i -= 1) {
      await writeVerifiedRemoteBackupVfsPayload(localBackupAsRemotePayload(list[i]), { updateIndex: false });
    }
    return list.length;
  }

  async function migrateBrowserBackupsToVfs() {
    if (!hasRemoteBackupVfs()) return { migrated: 0, sourceCount: 0 };
    if (browserBackupMigrationPromise) return browserBackupMigrationPromise;
    browserBackupMigrationPromise = (async () => {
      const sources = [];
      let localBackups = [];
      let localRemoteBackups = [];
      try { localBackups = rawBackupList(JSON.parse(localStorage.getItem(BACKUP_KEY) || '[]')); } catch (_error) {}
      try { localRemoteBackups = rawBackupList(JSON.parse(localStorage.getItem(REMOTE_BACKUP_KEY) || '[]')); } catch (_error) {}
      if (localBackups.length) sources.push({ entries: localBackups, clear: () => localStorage.removeItem(BACKUP_KEY) });
      if (localRemoteBackups.length) sources.push({ entries: localRemoteBackups, clear: () => localStorage.removeItem(REMOTE_BACKUP_KEY) });

      if (Bridge && Bridge.storage && Bridge.storage.get && Bridge.storage.delete) {
        try {
          const bridgeRemoteBackups = rawBackupList(await Bridge.storage.get(REMOTE_BACKUP_KEY, 8000));
          if (bridgeRemoteBackups.length) {
            sources.push({ entries: bridgeRemoteBackups, clear: () => Bridge.storage.delete(REMOTE_BACKUP_KEY) });
          }
        } catch (_error) {}
      }

      let migrated = 0;
      for (let i = 0; i < sources.length; i += 1) {
        migrated += await migrateBackupSourceToVfs(sources[i].entries);
      }
      if (migrated) {
        const root = await ensureVfsDirectory(REMOTE_BACKUP_VFS_ROOT);
        await writeRemoteBackupVfsIndex(root, await readRemoteBackupVfsList());
        for (let i = 0; i < sources.length; i += 1) await sources[i].clear();
        state.remoteBackupStatus = `${migrated} nettleserbackuper ble flyttet til VellumOS-filer.`;
      }
      return { migrated, sourceCount: sources.length };
    })().finally(() => {
      browserBackupMigrationPromise = null;
    });
    return browserBackupMigrationPromise;
  }

  function normalizeVfsPath(pathText) {
    return clean(pathText || '').replace(/\\/g, '/').replace(/\/+/g, '/').replace(/\/$/, '');
  }

  function joinVfsPath(base, part) {
    return `${normalizeVfsPath(base)}/${String(part || '').replace(/^\/+/, '').replace(/\/+$/, '')}`;
  }

  function sanitizeVfsPart(value, fallback) {
    const text = clean(value || fallback || 'rollperson')
      .replace(/[\\/:*?"<>|#%]+/g, '_')
      .replace(/\s+/g, ' ')
      .trim();
    return (text || fallback || 'rollperson').slice(0, 80);
  }

  function vfsEntryName(entry) {
    return clean(entry && (entry.name || entry.filename || '')) || clean(entry && (entry.path || entry.canonicalPath || '')).split('/').pop() || '';
  }

  function vfsEntryPath(entry, parentPath) {
    const explicit = clean(entry && (entry.canonicalPath || entry.path || entry.displayPath));
    if (explicit) return explicit;
    return joinVfsPath(parentPath || REMOTE_BACKUP_VFS_ROOT, vfsEntryName(entry));
  }

  function isVfsDirectoryEntry(entry) {
    if (!entry) return false;
    const type = clean(entry.type || entry.kind || '').toLowerCase();
    return !!(entry.isDirectory || entry.directory || entry.dir || type === 'directory' || type === 'folder' || /\/$/.test(clean(entry.path || entry.canonicalPath || entry.name || '')));
  }

  function vfsEntryModified(entry) {
    const raw = entry && (entry.modified || entry.mtime || entry.updatedAt || entry.lastModified || entry.createdAt);
    const time = raw ? new Date(raw).getTime() : 0;
    return Number.isFinite(time) ? time : 0;
  }

  function isRemoteBackupFileName(name) {
    return /\.t12backup\.json(\.br)?$/i.test(clean(name));
  }

  async function ensureVfsDirectory(pathText) {
    const normalized = normalizeVfsPath(pathText);
    const parts = normalized.split('/').filter(Boolean);
    if (!parts.length || !/:$/.test(parts[0])) throw new Error('Ugyldig VFS backuprot.');
    let current = parts[0];
    for (let i = 1; i < parts.length; i += 1) {
      current += `/${parts[i]}`;
      try {
        await Bridge.vfs.mkdir(current, NON_INTERACTIVE_VFS);
      } catch (error) {
        if (!/exist|exists|already|finnes/i.test(String(error && error.message || error))) throw error;
      }
    }
    return normalized;
  }

  function buildRemoteBackupVfsFileName(payload) {
    const when = new Date(payload && payload.when || Date.now()).toISOString().replace(/[:.]/g, '-');
    const reason = sanitizeVfsPart(payload && payload.reason || 'backup', 'backup').replace(/\s+/g, '-').toLowerCase();
    return `${when}-${reason}.t12backup.json.br`;
  }

  async function readRemoteBackupVfsEntry(entry, parentPath) {
    const name = vfsEntryName(entry);
    if (!isRemoteBackupFileName(name)) return null;
    const filePath = vfsEntryPath(entry, parentPath);
    let text = '';
    if (/\.br$/i.test(name)) {
      const compressed = await Bridge.vfs.readBase64(filePath);
      text = await Bridge.brotli.decompress(compressed && compressed.base64 || '');
    } else if (Bridge.vfs.read) {
      const read = await Bridge.vfs.read(filePath);
      text = read && read.content || '';
    }
    const payload = JSON.parse(stripJsonBom(text || '{}'));
    if (!payload || typeof payload !== 'object') return null;
    payload._vfsPath = filePath;
    payload._vfsName = name;
    payload._vfsModified = vfsEntryModified(entry);
    return payload;
  }

  function remoteBackupVfsIndexPath(root) {
    return joinVfsPath(root || REMOTE_BACKUP_VFS_ROOT, REMOTE_BACKUP_VFS_INDEX_FILE);
  }

  async function readRemoteBackupVfsIndex(root) {
    if (!Bridge || !Bridge.vfs || !Bridge.vfs.read) return [];
    try {
      const read = await Bridge.vfs.read(remoteBackupVfsIndexPath(root), NON_INTERACTIVE_VFS);
      const parsed = JSON.parse(stripJsonBom(read && read.content || '{}'));
      return Array.isArray(parsed && parsed.items) ? parsed.items : [];
    } catch (_error) {
      return [];
    }
  }

  async function writeRemoteBackupVfsIndex(root, payloads) {
    if (!Bridge || !Bridge.vfs || !Bridge.vfs.write) return;
    const items = (Array.isArray(payloads) ? payloads : [])
      .filter((entry) => entry && entry._vfsPath)
      .sort((a, b) => {
        const aTime = new Date(a.when || a._vfsModified || 0).getTime() || 0;
        const bTime = new Date(b.when || b._vfsModified || 0).getTime() || 0;
        return bTime - aTime;
      })
      .slice(0, remoteBackupMaxFiles())
      .map((entry) => ({
        id: clean(entry.id || ''),
        path: clean(entry._vfsPath || ''),
        name: clean(entry._vfsName || '').split('/').pop(),
        when: clean(entry.when || ''),
        reason: clean(entry.reason || 'backup'),
        profileName: clean(entry.profile && entry.profile.name || ''),
        modified: entry._vfsModified || Date.now()
      }));
    await Bridge.vfs.write(
      remoteBackupVfsIndexPath(root),
      JSON.stringify({ type: 'hyborisk-t12-remote-backup-index', version: VERSION, updatedAt: new Date().toISOString(), items }, null, 2),
      'application/json',
      NON_INTERACTIVE_VFS
    );
  }

  async function readRemoteBackupVfsIndexEntries(root) {
    const indexItems = await readRemoteBackupVfsIndex(root);
    const list = [];
    const seen = new Set();
    for (let i = 0; i < indexItems.length; i += 1) {
      const item = indexItems[i] || {};
      const filePath = normalizeVfsPath(item.path || '');
      if (!filePath || seen.has(filePath)) continue;
      seen.add(filePath);
      try {
        const payload = await readRemoteBackupVfsEntry({
          name: clean(item.name || filePath.split('/').pop()),
          canonicalPath: filePath,
          path: filePath,
          modified: item.modified || item.when || ''
        }, root);
        if (payload) list.push(payload);
      } catch (error) {
        console.warn('[t12] Ignorerer manglende VFS fjernbackup fra indeks', error);
      }
    }
    return list;
  }

  async function readRemoteBackupVfsList() {
    const root = await ensureVfsDirectory(REMOTE_BACKUP_VFS_ROOT);
    const indexed = await readRemoteBackupVfsIndexEntries(root);
    const rootEntries = await Bridge.vfs.list(root, NON_INTERACTIVE_VFS).catch(() => []);
    const dirs = rootEntries.filter(isVfsDirectoryEntry).map((entry) => vfsEntryPath(entry, root));
    const readDirs = [root].concat(dirs);
    const list = [];
    for (let i = 0; i < readDirs.length; i += 1) {
      const dir = readDirs[i];
      const entries = await Bridge.vfs.list(dir, NON_INTERACTIVE_VFS).catch(() => []);
      for (let j = 0; j < entries.length; j += 1) {
        if (isVfsDirectoryEntry(entries[j])) continue;
        try {
          const payload = await readRemoteBackupVfsEntry(entries[j], dir);
          if (payload) list.push(payload);
        } catch (error) {
          console.warn('[t12] Ignorerer korrupt VFS fjernbackup', error);
        }
      }
    }
    const merged = [];
    const seen = new Set();
    indexed.concat(list).forEach((entry) => {
      const key = clean(entry && (entry._vfsPath || entry.id || ''));
      if (!key || seen.has(key)) return;
      seen.add(key);
      merged.push(entry);
    });
    return merged.sort((a, b) => {
      const aTime = new Date(a.when || a._vfsModified || 0).getTime() || 0;
      const bTime = new Date(b.when || b._vfsModified || 0).getTime() || 0;
      return bTime - aTime;
    }).slice(0, remoteBackupMaxFiles());
  }

  async function writeRemoteBackupVfsEntry(payload) {
    const root = await ensureVfsDirectory(REMOTE_BACKUP_VFS_ROOT);
    const characterDir = await ensureVfsDirectory(joinVfsPath(root, sanitizeVfsPart(payload && payload.profile && payload.profile.name, 'rollperson')));
    const filePath = joinVfsPath(characterDir, buildRemoteBackupVfsFileName(payload));
    const compressed = await Bridge.brotli.compress(JSON.stringify(payload, null, 2));
    await Bridge.vfs.writeBase64(filePath, compressed, 'application/x-brotli', NON_INTERACTIVE_VFS);
    payload._vfsPath = filePath;
    payload._vfsName = filePath.split('/').pop();
    payload._vfsModified = Date.now();
    await pruneRemoteBackupVfs(characterDir);
    return filePath;
  }

  async function pruneRemoteBackupVfs(characterDir) {
    const entries = await Bridge.vfs.list(characterDir, NON_INTERACTIVE_VFS).catch(() => []);
    const files = entries
      .filter((entry) => !isVfsDirectoryEntry(entry) && isRemoteBackupFileName(vfsEntryName(entry)))
      .sort((a, b) => vfsEntryModified(b) - vfsEntryModified(a));
    for (let i = remoteBackupMaxFiles(); i < files.length; i += 1) {
      try { await Bridge.vfs.del(vfsEntryPath(files[i], characterDir), NON_INTERACTIVE_VFS); } catch (_error) {}
    }
  }

  async function readRemoteBackupRawList() {
    let value = null;
    let source = 'local fallback';
    if (hasRemoteBackupVfs()) {
      try {
        const list = await readRemoteBackupVfsList();
        return { list, source: 'VellumOS VFS' };
      } catch (error) {
        state.remoteBackupStatus = `VFS fjernbackup feilet, bruker fallback: ${error.message || error}`;
      }
    }
    if (Bridge && Bridge.storage && Bridge.storage.get) {
      try {
        value = await Bridge.storage.get(REMOTE_BACKUP_KEY, 8000);
        source = 'Vellum app storage';
      } catch (error) {
        state.remoteBackupStatus = `Fjernbackup bridge feilet, bruker lokal fallback: ${error.message || error}`;
      }
    }
    if (!value) {
      try { value = JSON.parse(localStorage.getItem(REMOTE_BACKUP_KEY) || '[]'); } catch { value = []; }
    }
    const list = Array.isArray(value) ? value : (value && Array.isArray(value.items) ? value.items : []);
    return { list, source };
  }

  async function writeRemoteBackupRawList(list) {
    const items = Array.isArray(list) ? list.slice(0, remoteBackupMaxFiles()) : [];
    if (hasRemoteBackupVfs()) {
      const root = await ensureVfsDirectory(REMOTE_BACKUP_VFS_ROOT);
      const firstNew = items.find((item) => item && !item._vfsPath);
      if (firstNew) await writeRemoteBackupVfsEntry(firstNew);
      await writeRemoteBackupVfsIndex(root, items.filter((item) => item && item._vfsPath));
      return 'VellumOS VFS';
    }
    if (Bridge && Bridge.storage && Bridge.storage.set) {
      await Bridge.storage.set(REMOTE_BACKUP_KEY, items);
      return 'Vellum app storage';
    }
    localStorage.setItem(REMOTE_BACKUP_KEY, JSON.stringify(items));
    return 'local fallback';
  }

  function normalizeRemoteBackupEntry(entry, index, source) {
    if (!entry || typeof entry !== 'object') return null;
    const profile = entry.profile || entry.rollperson || entry.character;
    if (!profile || typeof profile !== 'object') return null;
    const when = clean(entry.when || entry.createdAt || '');
    const jsonSize = JSON.stringify(entry).length;
    return {
      id: clean(entry.id) || `remote-${index}`,
      raw: entry,
      source: source || 'ukjent',
      reason: clean(entry.reason || 'backup'),
      when,
      whenLabel: when ? new Date(when).toLocaleString('no-NO') : 'ukjent tid',
      profile,
      profileName: clean(profile.name || 'Ukjent rollperson'),
      schemaVersion: entry.schemaVersion || profile.schemaVersion || '',
      sizeLabel: jsonSize > 1024 ? `${Math.round(jsonSize / 1024)} KiB` : `${jsonSize} B`,
      label: `${when ? new Date(when).toLocaleString('no-NO') : 'ukjent tid'} - ${clean(entry.reason || 'backup')} - ${clean(profile.name || 'rollperson')}`
    };
  }

  async function refreshRemoteBackups(showStatus) {
    state.remoteBackupLoading = true;
    if (showStatus) setStatus('Leser fjernbackuper...');
    render();
    try {
      const result = await readRemoteBackupRawList();
      state.remoteBackupItems = result.list.map((entry, index) => normalizeRemoteBackupEntry(entry, index, result.source)).filter(Boolean);
      state.remoteBackupLoadedAt = Date.now();
      if (!state.remoteBackupItems.some((item) => item.id === state.selectedRemoteBackupId)) {
        state.selectedRemoteBackupId = state.remoteBackupItems[0] ? state.remoteBackupItems[0].id : '';
      }
      state.remoteBackupStatus = state.remoteBackupItems.length
        ? `Fant ${state.remoteBackupItems.length} fjernbackuper.`
        : 'Ingen fjernbackuper funnet.';
      if (showStatus) setStatus(state.remoteBackupStatus);
    } catch (error) {
      state.remoteBackupItems = [];
      state.remoteBackupStatus = `Kunne ikke lese fjernbackuper: ${error.message || error}`;
      if (showStatus) setStatus(state.remoteBackupStatus);
    } finally {
      state.remoteBackupLoading = false;
      render();
    }
  }

  function selectedRemoteBackup() {
    return (state.remoteBackupItems || []).find((item) => item.id === state.selectedRemoteBackupId) || state.remoteBackupItems[0] || null;
  }

  async function writeRemoteBackup(reason, options) {
    const opts = options || {};
    state.remoteBackupLoading = true;
    if (!opts.silent) {
      state.remoteBackupStatus = 'Sparer fjernbackup...';
      setStatus(state.remoteBackupStatus);
    }
    try {
      const result = await readRemoteBackupRawList();
      const payload = buildRemoteBackupPayload(reason || 'manuell backup');
      const hash = computeRemoteBackupContentHash(payload);
      if (!opts.force && hash && hash === state.remoteBackupLastHash) {
        state.remoteBackupStatus = 'Fjernbackup hoppet over: ingen endringer.';
        if (!opts.silent) setStatus(state.remoteBackupStatus);
        return { skipped: true, reason: 'unchanged', hash };
      }
      const source = await writeRemoteBackupRawList([payload].concat(result.list || []));
      const savedStatus = `Fjernbackup lagret i ${source}.`;
      state.remoteBackupStatus = savedStatus;
      state.remoteBackupLastHash = hash;
      state.remoteBackupLastAt = Date.now();
      state.selectedRemoteBackupId = payload.id;
      await refreshRemoteBackups(false);
      state.remoteBackupStatus = savedStatus;
      persistSoon();
      if (!opts.silent) setStatus(state.remoteBackupStatus);
      return { skipped: false, source, payload, hash };
    } catch (error) {
      state.remoteBackupStatus = `Fjernbackup feilet: ${error.message || error}`;
      if (!opts.silent) setStatus(state.remoteBackupStatus);
      throw error;
    } finally {
      state.remoteBackupLoading = false;
      render();
    }
  }

  async function takeRemoteBackupNow(reason) {
    return writeRemoteBackup(reason || 'manuell backup', { force: true, silent: false });
  }

  async function restoreRemoteBackupAsCopy() {
    const backup = selectedRemoteBackup();
    if (!backup) return setStatus('Ingen fjernbackup valgt.');
    const raw = JSON.parse(JSON.stringify(backup.profile));
    raw.id = uid('t12pc');
    raw.name = `${clean(raw.name || 'Rollperson')} (fjernbackup)`;
    raw.sync = { status: 'local', lastSentAt: '', lastAckAt: '', lastError: '' };
    const pc = normalizeProfile(raw);
    state.profiles.push(pc);
    state.activeId = pc.id;
    state.selectedRemoteBackupId = backup.id;
    markProfileDirty('Fjernbackup gjenopprettet som kopi.');
    setStatus(`Gjenopprettet ${pc.name} som kopi.`);
    render();
  }

  async function replaceCurrentFromRemoteBackup() {
    const backup = selectedRemoteBackup();
    if (!backup) return setStatus('Ingen fjernbackup valgt.');
    if (!window.confirm(`Erstatt aktiv rollperson med fjernbackupen "${backup.profileName}"? Aktiv rollperson blir sikkerhetskopiert først.`)) return;
    await backupProfile('før fjernrestore');
    const current = currentPc();
    const raw = JSON.parse(JSON.stringify(backup.profile));
    raw.id = current.id;
    const pc = normalizeProfile(raw);
    const index = state.profiles.findIndex((item) => item.id === current.id);
    if (index >= 0) state.profiles[index] = pc;
    state.activeId = pc.id;
    state.selectedRemoteBackupId = backup.id;
    markProfileDirty('Fjernbackup erstattet aktiv rollperson.');
    setStatus(`Erstattet aktiv rollperson med ${pc.name}.`);
    render();
  }

  function exportSelectedRemoteBackup() {
    const backup = selectedRemoteBackup();
    if (!backup) return setStatus('Ingen fjernbackup valgt.');
    const payload = JSON.stringify(backup.raw, null, 2);
    download(`${safeFile(backup.profileName)}.t12remote-backup.json`, payload);
    setStatus('Fjernbackup eksportert.');
  }

  async function deleteSelectedRemoteBackup() {
    const backup = selectedRemoteBackup();
    if (!backup) return setStatus('Ingen fjernbackup valgt.');
    if (!window.confirm(`Slett fjernbackupen "${backup.profileName}"?`)) return;
    if (backup.raw && backup.raw._vfsPath && Bridge && Bridge.vfs && Bridge.vfs.del) {
      await Bridge.vfs.del(backup.raw._vfsPath, NON_INTERACTIVE_VFS);
      state.selectedRemoteBackupId = '';
      state.remoteBackupStatus = 'VFS fjernbackup slettet.';
      await refreshRemoteBackups(false);
      setStatus(state.remoteBackupStatus);
      return;
    }
    const result = await readRemoteBackupRawList();
    const kept = (result.list || []).filter((entry, index) => {
      const normalized = normalizeRemoteBackupEntry(entry, index, result.source);
      return !normalized || normalized.id !== backup.id;
    });
    await writeRemoteBackupRawList(kept);
    state.selectedRemoteBackupId = '';
    state.remoteBackupStatus = 'Fjernbackup slettet.';
    await refreshRemoteBackups(false);
    setStatus(state.remoteBackupStatus);
  }

  function parseImportedProfile(text) {
    const parsed = JSON.parse(stripJsonBom(text || '{}'));
    if (!parsed || typeof parsed !== 'object') throw new Error('Filen inneholder ingen Skokk-rollperson.');
    if (!Array.isArray(parsed) && clean(parsed.type) === 'skokk-slp-formular-package') {
      throw new Error('Dette er en SLP-formularpakke. Bruk Importer SLP-formularpakke.');
    }
    let profile = null;
    let importedAsCopy = false;
    if (looksLikeImportedProfile(parsed.profile)) {
      profile = parsed.profile;
      importedAsCopy = true;
    } else if (looksLikeImportedProfile(parsed.rollperson)) {
      profile = parsed.rollperson;
      importedAsCopy = true;
    } else if (looksLikeImportedProfile(parsed.character)) {
      profile = parsed.character;
      importedAsCopy = true;
    } else if (Array.isArray(parsed.profiles)) {
      profile = parsed.profiles.find((pc) => pc && pc.id === parsed.activeId) || parsed.profiles.find(looksLikeImportedProfile) || null;
      if (profile) profile = profileFromPackageItem(profile) || profile;
      importedAsCopy = true;
    } else if (looksLikeImportedProfile(parsed)) {
      profile = parsed;
    }
    if (!profile) throw new Error('Filen inneholder ingen Skokk-rollperson.');
    return { profile, importedAsCopy };
  }

  function looksLikeImportedProfile(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    if (Array.isArray(value.profiles) && !value.attributes && !value.skills) return false;
    return !!(
      clean(value.name) ||
      value.attributes ||
      value.skills ||
      value.secondary ||
      value.resources ||
      value.gear ||
      value.traits ||
      value.secrets ||
      value.background ||
      value.schemaVersion
    );
  }

  async function readBrowserImportFile() {
    const file = await chooseBrowserImportFile('.json,.json.br,.br,.t12sheet,application/json');
    return readProfileImportFile(file);
  }

  function chooseBrowserImportFile(accept) {
    return new Promise((resolve, reject) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = accept || '.json,.t12sheet,application/json';
      input.onchange = () => {
        const file = input.files && input.files[0];
        if (!file) return reject(new Error('Ingen fil valgt.'));
        resolve(file);
      };
      input.click();
    });
  }

  async function readProfileImportFile(file) {
    if (!file) throw new Error('Ingen fil valgt.');
    const name = String(file.name || '').toLowerCase();
    const isBrotli = name.endsWith('.br') || name.endsWith('.json.br');
    if (!isBrotli) return file.text();
    const buffer = await file.arrayBuffer();
    const fallbackText = new TextDecoder('utf-8').decode(new Uint8Array(buffer));
    if (looksLikeJsonText(fallbackText)) return fallbackText;
    if (!Bridge || !Bridge.brotli || typeof Bridge.brotli.decompress !== 'function') throw new Error('Filen er komprimert, men VellumOS Brotli-støtte mangler.');
    return readProfileImportText(arrayBufferToBase64(buffer), file.name || 'importfil');
  }

  async function readProfileImportText(text, sourceLabel) {
    const value = String(text || '');
    if (looksLikeJsonText(value)) return value;
    const label = String(sourceLabel || '').toLowerCase();
    const looksCompressed = label.endsWith('.br') || label.endsWith('.json.br') || /^[A-Za-z0-9+/=\r\n]+$/.test(value.trim());
    if (!looksCompressed) return value;
    if (!Bridge || !Bridge.brotli || typeof Bridge.brotli.decompress !== 'function') throw new Error('Importfilen ser komprimert ut, men Brotli-støtte mangler.');
    const decoded = await Bridge.brotli.decompress(value.replace(/\s+/g, ''));
    if (!looksLikeJsonText(decoded)) throw new Error('Kunne ikke dekomprimere importfilen til JSON.');
    return decoded;
  }

  function addCustomTrait() {
    const name = clean(window.prompt('Navn på fritt særpreg:', ''));
    if (!name) return;
    const description = clean(window.prompt('Kort beskrivelse:', '') || '');
    currentPc().customTraits.push({ id: uid('trait'), name, description, auditStatus: 'custom' });
    markProfileDirty('Fritt særpreg lagt til.');
    render();
  }

  function addCustomSecret() {
    const name = clean(window.prompt('Navn på fri hemmelighet:', ''));
    if (!name) return;
    const description = clean(window.prompt('Kort beskrivelse:', '') || '');
    currentPc().customSecrets.push({ id: uid('secret'), name, description, auditStatus: 'custom' });
    markProfileDirty('Fri hemmelighet lagt til.');
    render();
  }

  function avatarImageSrc(avatar) {
    if (!avatar || avatar.mimeType !== AVATAR_MIME_TYPE || !avatar.dataBase64) return '';
    return `data:${AVATAR_MIME_TYPE};base64,${avatar.dataBase64}`;
  }

  function avatarMetaText(avatar) {
    if (!avatar) return `AVIF, maks ${AVATAR_MAX_DIMENSION}x${AVATAR_MAX_DIMENSION}px, maks 15 KiB.`;
    const size = `${Math.round(toInt(avatar.sizeBytes, 0) / 1024 * 10) / 10} KiB`;
    const dims = avatar.width && avatar.height ? `${avatar.width}x${avatar.height}px` : 'ukjent størrelse';
    return `${dims}, ${size}`;
  }

  async function handleAvatarUpload(file) {
    if (!file) return;
    const fileName = clean(file.name || '').toLowerCase();
    const isAvifName = /\.avif$/i.test(fileName);
    if ((file.type && file.type !== AVATAR_MIME_TYPE && !isAvifName) || (!file.type && !isAvifName)) throw new Error('Avatar må være AVIF.');
    if (file.size > AVATAR_MAX_BYTES) throw new Error('Avatar må være under 15 KiB.');
    const dataUrl = await fileToDataUrl(file);
    const dimensions = await imageDimensions(dataUrl);
    if (dimensions.width > AVATAR_MAX_DIMENSION || dimensions.height > AVATAR_MAX_DIMENSION) throw new Error('Avatar må være maks 512x512 px.');
    const pc = currentPc();
    pc.avatar = normalizeAvatar({
      name: clean(file.name || 'avatar.avif'),
      mimeType: AVATAR_MIME_TYPE,
      sizeBytes: file.size,
      width: dimensions.width,
      height: dimensions.height,
      dataBase64: String(dataUrl).split(',')[1] || ''
    });
    markProfileDirty('Avatar oppdatert.');
    render();
  }

  function removeAvatar() {
    currentPc().avatar = null;
    markProfileDirty('Avatar fjernet.');
    render();
  }

  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(reader.error || new Error('Kunne ikke lese avatar.'));
      reader.readAsDataURL(file);
    });
  }

  function imageDimensions(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve({ width: img.naturalWidth || img.width, height: img.naturalHeight || img.height });
      img.onerror = () => reject(new Error('Kunne ikke lese avatarens bildestørrelse.'));
      img.src = src;
    });
  }

  function normalizeGear(pc) {
    if (!pc || typeof pc !== 'object') return;
    pc.gearStorages = Array.isArray(pc.gearStorages) && pc.gearStorages.length
      ? pc.gearStorages
      : DEFAULT_GEAR_STORAGES.map((item) => Object.assign({}, item));
    const seen = new Set();
    pc.gearStorages = pc.gearStorages.map((storage, index) => {
      const fallback = DEFAULT_GEAR_STORAGES[index] || DEFAULT_GEAR_STORAGES[0];
      const name = cleanText(storage && storage.name) || fallback.name || `Lager ${index + 1}`;
      let id = clean(storage && storage.id) || slug(name) || `lager-${index + 1}`;
      let suffix = 2;
      while (seen.has(id)) id = `${slug(name) || 'lager'}-${suffix++}`;
      seen.add(id);
      const defaultStorage = DEFAULT_GEAR_STORAGES.find((entry) => entry.id === id || normalizeSearch(entry.name) === normalizeSearch(name));
      const carried = storage && storage.carried !== undefined ? !!storage.carried : !!(defaultStorage && defaultStorage.carried);
      const portable = id !== 'baaret' && (storage && typeof storage.portable === 'boolean'
        ? storage.portable
        : (defaultStorage ? !!defaultStorage.portable : defaultPortableGearStorage(name)));
      const resumeActiveItemIds = uniqueStrings(Array.isArray(storage && storage.resumeActiveItemIds) ? storage.resumeActiveItemIds : []);
      return { id, name, carried, portable, resumeActiveItemIds };
    });
    const storageIds = new Set(pc.gearStorages.map((storage) => storage.id));
    const oldGear = Array.isArray(pc.gear) ? pc.gear : (Array.isArray(pc.gearItems) ? pc.gearItems : []);
    pc.gear = oldGear.map((item, index) => normalizeGearItem(item, pc, storageIds, index));
    pc.gearItems = pc.gear;
    const storageByItemId = new Map(pc.gear.map((item) => [item.instanceId, item.storageId]));
    pc.gearStorages.forEach((storage) => {
      storage.resumeActiveItemIds = storage.carried ? [] : storage.resumeActiveItemIds
        .filter((id) => storageByItemId.get(id) === storage.id);
    });
    if (!storageIds.has(pc._selectedGearStorageId)) pc._selectedGearStorageId = pc.gearStorages[0] && pc.gearStorages[0].id || 'baaret';
    if (pc._selectedGearItemId && !pc.gear.some((item) => item.instanceId === pc._selectedGearItemId)) pc._selectedGearItemId = '';
  }

  function catalogGearStatValue(source, base, key, fallback) {
    const saved = source && source[key];
    const catalog = base && base[key];
    const previousBase = source && (source.baseStats || source.originalStats) || {};
    if (saved === undefined || saved === null || saved === '') return catalog !== undefined ? catalog : fallback;
    if (catalog !== undefined && previousBase[key] !== undefined && String(saved) === String(previousBase[key])) return catalog;
    return saved;
  }

  function normalizeGearItem(item, pc, storageIds, index) {
    const source = item && typeof item === 'object' ? item : {};
    const catalog = findGearCatalog(source.catalogId || source.id) || findGearCatalog(source.name);
    const base = catalog || {};
    const carriedStorage = firstStorageId(pc, true) || Array.from(storageIds)[0] || 'baaret';
    const storedStorage = firstStorageId(pc, false) || carriedStorage;
    let storageId = clean(source.storageId);
    if (!storageIds.has(storageId)) storageId = source.carried === false ? storedStorage : carriedStorage;
    const active = source.active !== undefined ? !!source.active : (source.inUse !== undefined ? !!source.inUse : !!isStorageCarried(pc, storageId));
    const tags = Array.isArray(source.tags) ? source.tags : (Array.isArray(base.tags) ? base.tags : clean(source.tags || base.tags || '').split(','));
    const itemType = inferGearItemType(source, base);
    const parsedPrice = parseMoneyValue(source.price !== undefined ? source.price : base.price);
    const previousBaseStats = Object.assign({}, source.baseStats || source.originalStats || {});
    const currentBaseStats = baseGearStats(base);
    const normalized = {
      instanceId: clean(source.instanceId) || uid(`gear${index}`),
      id: clean(source.id || base.id) || uid('custom-gear'),
      catalogId: clean(source.catalogId || (base && base.id) || ''),
      itemType,
      currencyKey: clean(source.currencyKey || base.currencyKey || (itemType === 'currency' ? 'bit' : '')),
      valuableType: clean(source.valuableType || source.valuableTypeKey || base.valuableType || base.valuableTypeKey || ''),
      name: cleanText(source.name || base.name) || 'Ny gjenstand',
      category: cleanText(source.category || base.category) || 'Utstyr',
      price: cleanText(source.price !== undefined ? source.price : base.price),
      count: Math.max(0, toNumber(source.count, 1)),
      load: Math.max(0, toNumber(source.load !== undefined ? source.load : base.load, 0)),
      loadText: cleanText(source.loadText !== undefined ? source.loadText : base.loadText),
      loadApplicable: source.loadApplicable !== undefined ? !!source.loadApplicable : (base.loadApplicable !== undefined ? !!base.loadApplicable : true),
      valueBits: Math.max(0, toInt(source.valueBits !== undefined ? source.valueBits : (base.valueBits !== undefined ? base.valueBits : (parsedPrice.exact ? parsedPrice.bits : 0)), 0)),
      violence: Math.min(6, Math.max(0, toInt(catalogGearStatValue(source, base, 'violence', 0), 0))),
      armor: toInt(source.armor !== undefined ? source.armor : base.armor, 0),
      range: cleanText(source.range || base.range || ''),
      capacity: toInt(source.capacity !== undefined ? source.capacity : base.capacity, 0),
      capacityText: cleanText(source.capacityText !== undefined ? source.capacityText : base.capacityText),
      ammoMax: Math.max(0, toInt(source.ammoMax !== undefined ? source.ammoMax : base.ammoMax, 0)),
      availability: cleanText(source.availability !== undefined ? source.availability : base.availability),
      skillKey: normalizeGearSkillKey(source.skillKey || base.skillKey) || inferGearSkillKey(Object.assign({}, base, source)),
      storageId,
      carried: isStorageCarried(pc, storageId),
      active: isStorageCarried(pc, storageId) ? active : false,
      broken: !!source.broken,
      tags: tags.map((tag) => cleanText(tag)).filter(Boolean),
      note: cleanText(source.note || base.note),
      notes: cleanText(source.notes || ''),
      auditStatus: clean(source.auditStatus || base.auditStatus || (catalog ? 'verified' : 'custom')),
      baseStats: catalog
        ? Object.assign({}, previousBaseStats, currentBaseStats)
        : Object.assign({}, currentBaseStats, previousBaseStats)
    };
    if (!Object.keys(normalized.baseStats).length) normalized.baseStats = baseGearStats(normalized);
    return normalizeGearMoneyFields(normalized);
  }

  function addSelectedGear() {
    addGearItemFromInput(false);
  }

  function addCustomGear() {
    addGearItemFromInput(true);
  }

  function addGearItemFromInput(forceCustom) {
    const pc = currentPc();
    normalizeGear(pc);
    const select = byId('gear-add-select');
    const input = document.querySelector('[data-gear-quick-input]');
    const raw = clean(input && input.value);
    const catalog = forceCustom ? null : (findGearCatalog(select && select.value) || findGearCatalog(raw));
    const item = catalog ? gearItemFromCatalog(catalog, selectedGearStorageId(pc)) : freeGearItem(raw || 'Ny gjenstand', selectedGearStorageId(pc));
    pc.gear.push(item);
    pc.gearItems = pc.gear;
    pc._selectedGearItemId = item.instanceId;
    if (input) input.value = '';
    if (select) select.value = '';
    markProfileDirty(catalog ? 'Utstyr lagt til fra katalog.' : 'Fri gjenstand lagt til lokalt.');
    render();
  }

  function addMoneyItem() {
    const pc = currentPc();
    normalizeGear(pc);
    const select = document.querySelector('[data-money-currency-select]');
    const countInput = document.querySelector('[data-money-count]');
    const currency = currencyByKey(select && select.value);
    const count = Math.max(1, toInt(countInput && countInput.value, 1));
    const item = addCurrencyToStorage(pc, selectedGearStorageId(pc), currency, count);
    pc._selectedGearItemId = item.instanceId;
    if (countInput) countInput.value = '1';
    markProfileDirty(`${count} ${moneyUnitLabel(currency, count)} lagt til.`);
    render();
  }

  function addValuableItem() {
    const pc = currentPc();
    normalizeGear(pc);
    const typeSelect = document.querySelector('[data-valuable-type]');
    const nameInput = document.querySelector('[data-valuable-name]');
    const priceInput = document.querySelector('[data-valuable-price]');
    const countInput = document.querySelector('[data-valuable-count]');
    const valuableType = valuableTypeByKey(typeSelect && typeSelect.value);
    const name = clean(nameInput && nameInput.value) || valuableType.name;
    const price = clean(priceInput && priceInput.value) || formatMoneyBits(valuableType.defaultValueBits);
    const count = Math.max(1, toInt(countInput && countInput.value, 1));
    const parsed = parseMoneyValue(price);
    const item = normalizeGearItem({
      instanceId: uid('valuable'),
      id: uid('valuable'),
      itemType: 'valuable',
      valuableType: valuableType.key,
      name,
      category: valuableType.name,
      price,
      valueBits: parsed.bits || valuableType.defaultValueBits,
      count,
      load: 0,
      storageId: selectedGearStorageId(pc),
      active: false,
      auditStatus: 'custom'
    }, pc, new Set((pc.gearStorages || []).map((storage) => storage.id)), 0);
    pc.gear.push(item);
    pc.gearItems = pc.gear;
    pc._selectedGearItemId = item.instanceId;
    if (nameInput) nameInput.value = '';
    if (priceInput) priceInput.value = '';
    if (countInput) countInput.value = '1';
    markProfileDirty(`${item.name} lagt til som verdisak.`);
    render();
  }

  function selectedGearCatalogFromControls() {
    const select = byId('gear-add-select');
    const input = document.querySelector('[data-gear-quick-input]');
    const raw = clean(input && input.value);
    return findGearCatalog(select && select.value) || findGearCatalog(raw);
  }

  function gearTransactionConfig(action) {
    return {
      buy: { label: 'Kjop', direction: 'in', money: 'out' },
      sell: { label: 'Selg', direction: 'out', money: 'in' },
      receive: { label: 'Motta', direction: 'in', money: 'none' },
      find: { label: 'Finn', direction: 'in', money: 'none' },
      give: { label: 'Gi bort', direction: 'out', money: 'none' },
      lose: { label: 'Mist', direction: 'out', money: 'none' }
    }[clean(action)] || null;
  }

  function closeGearTransactionDialog() {
    if (gearTransactionDialogEl) gearTransactionDialogEl.remove();
    gearTransactionDialogEl = null;
  }

  function openGearTransactionDialog(action) {
    const config = gearTransactionConfig(action);
    const pc = currentPc();
    if (!config || !pc) return;
    normalizeGear(pc);
    const catalog = config.direction === 'in' ? selectedGearCatalogFromControls() : null;
    const existing = config.direction === 'out' ? selectedGearItem(pc) : null;
    const itemName = catalog && catalog.name || existing && existing.name || '';
    if (!itemName) return setStatus(config.direction === 'in' ? 'Velg en kataloggjenstand forst.' : 'Velg en gjenstand i lageret forst.');
    const maxQuantity = existing ? Math.max(1, Math.floor(toNumber(existing.count, 1))) : 9999;
    const unitBits = catalog
      ? (parseMoneyValue(catalog.price).exact ? parseMoneyValue(catalog.price).bits : Math.max(0, toInt(catalog.valueBits, 0)))
      : gearMoneyUnitBits(existing);
    const totalBits = config.money === 'none' ? 0 : unitBits;
    const storageId = catalog ? selectedGearStorageId(pc) : existing.storageId;
    closeGearTransactionDialog();
    const overlay = document.createElement('div');
    overlay.className = 't12-modal-backdrop t12-gear-transaction-backdrop';
    overlay.innerHTML = `<section class="t12-modal t12-gear-transaction" role="dialog" aria-modal="true" aria-labelledby="t12-gear-transaction-title" data-gear-transaction-dialog data-gear-transaction-action="${esc(action)}" data-gear-transaction-catalog="${esc(catalog && catalog.id || '')}" data-gear-transaction-item="${esc(existing && existing.instanceId || '')}">
      <div class="t12-section-head"><h2 id="t12-gear-transaction-title">${esc(config.label)} ${esc(itemName)}</h2><button type="button" data-action="cancel-gear-transaction" aria-label="Lukk">&#215;</button></div>
      <div class="t12-gear-transaction-grid">
        <label>Antall<input type="number" min="1" max="${esc(maxQuantity)}" step="1" value="1" data-gear-transaction-quantity></label>
        <label>Lager<select data-gear-transaction-storage>${(pc.gearStorages || []).map((storage) => `<option value="${esc(storage.id)}"${storage.id === storageId ? ' selected' : ''}>${esc(storage.name)}</option>`).join('')}</select></label>
        <label>Total verdi<input type="text" value="${esc(totalBits ? formatMoneyBits(totalBits) : '')}" placeholder="0 bit" data-gear-transaction-value${config.money === 'none' ? ' disabled' : ''}></label>
        <label>Person<input type="text" list="t12-journal-people-list" placeholder="Valgfritt" data-gear-transaction-person></label>
        <datalist id="t12-journal-people-list">${(pc.journalPeople || []).map((person) => `<option value="${esc(person.name)}">${esc(person.relation || '')}</option>`).join('')}</datalist>
        ${action === 'buy' ? '<label class="t12-checkline"><input type="checkbox" data-gear-transaction-valuables> Bruk verdisaker ved behov</label>' : ''}
      </div>
      <label class="t12-wide-field"><span>Notat</span><textarea rows="3" maxlength="1000" data-gear-transaction-note></textarea></label>
      <div class="t12-journal-composer-actions"><button type="button" data-action="apply-gear-transaction">${esc(config.label)}</button><button type="button" data-action="cancel-gear-transaction">Avbryt</button></div>
    </section>`;
    document.body.appendChild(overlay);
    gearTransactionDialogEl = overlay;
    const quantityInput = overlay.querySelector('[data-gear-transaction-quantity]');
    if (quantityInput) quantityInput.focus();
  }

  function transactionPerson(pc, name) {
    const personName = clean(name);
    if (!personName) return null;
    const found = (pc.journalPeople || []).find((person) => normalizeSearch(person.name) === normalizeSearch(personName));
    if (found) return found;
    const person = Journal && Journal.normalizePerson
      ? Journal.normalizePerson({ id: uid('person'), name: personName, createdAt: Date.now(), updatedAt: Date.now() })
      : { id: uid('person'), name: personName, relation: '', status: '', createdAt: Date.now(), updatedAt: Date.now() };
    pc.journalPeople.push(person);
    return person;
  }

  function gearJournalSnapshot(item, quantity) {
    return {
      instanceId: clean(item.instanceId),
      catalogId: clean(item.catalogId || item.id),
      name: clean(item.name),
      category: clean(item.category),
      quantity: Math.max(0, toNumber(quantity, 0)),
      unitValueBits: Math.max(0, gearMoneyUnitBits(item))
    };
  }

  function addTransactionCatalogItem(pc, catalog, storageId, quantity) {
    const storageIds = new Set((pc.gearStorages || []).map((storage) => storage.id));
    const item = normalizeGearItem(Object.assign({}, catalog, {
      instanceId: uid('gear'),
      catalogId: catalog.id,
      count: quantity,
      storageId,
      active: isStorageCarried(pc, storageId),
      baseStats: baseGearStats(catalog)
    }), pc, storageIds, 0);
    const merge = (pc.gear || []).find((existing) => (
      clean(existing.catalogId) === clean(item.catalogId)
      && existing.storageId === storageId
      && existing.itemType === item.itemType
      && !existing.notes
    ));
    if (merge) {
      merge.count = Math.max(0, toNumber(merge.count, 0)) + quantity;
      pc._selectedGearItemId = merge.instanceId;
      return merge;
    }
    pc.gear.push(item);
    pc._selectedGearItemId = item.instanceId;
    return item;
  }

  function applyGearTransactionToProfile(profile, specification) {
    const spec = specification || {};
    const action = clean(spec.action);
    const config = gearTransactionConfig(action);
    const quantity = Number(spec.quantity);
    const totalValueBits = Math.max(0, toInt(spec.totalValueBits, 0));
    if (!config) return { ok: false, message: 'Ukjent utstyrstransaksjon.' };
    if (!Number.isInteger(quantity) || quantity < 1) return { ok: false, message: 'Antall ma vaere et helt tall pa minst 1.' };
    if (action === 'buy' && totalValueBits <= 0) return { ok: false, message: 'Kjop krever en gyldig verdi.' };
    const candidate = normalizeProfile(JSON.parse(JSON.stringify(profile || {})));
    normalizeGear(candidate);
    const storageId = clean(spec.storageId) || selectedGearStorageId(candidate);
    const person = transactionPerson(candidate, spec.personName);
    let changedItem = null;
    let snapshot = null;
    if (config.direction === 'in') {
      const catalog = findGearCatalog(spec.catalogId);
      if (!catalog) return { ok: false, message: 'Kataloggjenstanden finnes ikke lenger.' };
      if (action === 'buy') {
        const payment = payFromStorage(candidate, storageId, totalValueBits, { useValuables: !!spec.useValuables });
        if (!payment.ok) return { ok: false, message: payment.message };
      }
      changedItem = addTransactionCatalogItem(candidate, catalog, storageId, quantity);
      snapshot = gearJournalSnapshot(changedItem, quantity);
    } else {
      changedItem = (candidate.gear || []).find((item) => item.instanceId === clean(spec.itemInstanceId));
      if (!changedItem) return { ok: false, message: 'Gjenstanden finnes ikke lenger.' };
      const available = Math.max(0, Math.floor(toNumber(changedItem.count, 0)));
      if (quantity > available) return { ok: false, message: `Bare ${available} finnes i lageret.` };
      snapshot = gearJournalSnapshot(changedItem, quantity);
      changedItem.count = available - quantity;
      if (changedItem.count <= 0) candidate.gear = candidate.gear.filter((item) => item.instanceId !== changedItem.instanceId);
      if (action === 'sell' && totalValueBits > 0) addCurrencyBitsToStorage(candidate, storageId, totalValueBits);
      candidate._selectedGearItemId = changedItem.count > 0 ? changedItem.instanceId : '';
    }
    candidate.gearItems = candidate.gear;
    const labels = { buy: 'Kjopte', sell: 'Solgte', receive: 'Mottok', find: 'Fant', give: 'Ga bort', lose: 'Mistet' };
    const personText = person ? ` ${action === 'buy' || action === 'receive' ? 'fra' : 'til'} ${person.name}` : '';
    const valueText = totalValueBits ? ` for ${formatMoneyBits(totalValueBits)}` : '';
    const now = Math.max(0, toInt(spec.now, Date.now()));
    const entry = normalizeJournalEntry({
      id: clean(spec.entryId) || uid('journal'),
      at: now,
      when: clean(spec.when) || nowText(),
      createdAt: now,
      updatedAt: now,
      type: action === 'buy' || action === 'sell' ? 'trade' : 'gear',
      text: `${labels[action]} ${quantity} ${snapshot.name}${personText}${valueText}.`,
      detail: clean(spec.note),
      personIds: person ? [person.id] : [],
      items: [snapshot],
      transaction: { action, quantity, totalValueBits, storageId, counterpartyPersonId: person && person.id || '' },
      source: 'Utstyr'
    });
    candidate.journal.unshift(entry);
    ensureJournal(candidate);
    const usage = journalUsage(candidate);
    if (Journal && (usage.entries > Journal.MAX_ENTRIES || usage.bytes > Journal.MAX_BYTES)) {
      return { ok: false, message: 'Journalen er full. Arkiver eldre poster forst; ingen utstyrsendring ble gjort.' };
    }
    return { ok: true, profile: candidate, entry, item: snapshot, status: `${labels[action]} ${snapshot.name}.` };
  }

  function applyGearTransaction() {
    const dialog = gearTransactionDialogEl && gearTransactionDialogEl.querySelector('[data-gear-transaction-dialog]');
    const current = currentPc();
    if (!dialog || !current || !journalCanEditCurrentProfile()) return setStatus('Transaksjonen kan ikke utfores i en skrivebeskyttet journal.');
    const action = clean(dialog.dataset.gearTransactionAction);
    const config = gearTransactionConfig(action);
    const parsedValue = config && config.money === 'none'
      ? { exact: true, bits: 0 }
      : parseMoneyValue((dialog.querySelector('[data-gear-transaction-value]') || {}).value);
    if (!parsedValue.exact || parsedValue.bits < 0) return setStatus('Oppgi en gyldig, eksakt verdi for transaksjonen.');
    const result = applyGearTransactionToProfile(current, {
      action,
      quantity: Number((dialog.querySelector('[data-gear-transaction-quantity]') || {}).value),
      totalValueBits: parsedValue.bits,
      storageId: (dialog.querySelector('[data-gear-transaction-storage]') || {}).value,
      personName: (dialog.querySelector('[data-gear-transaction-person]') || {}).value,
      note: (dialog.querySelector('[data-gear-transaction-note]') || {}).value,
      catalogId: dialog.dataset.gearTransactionCatalog,
      itemInstanceId: dialog.dataset.gearTransactionItem,
      useValuables: !!(dialog.querySelector('[data-gear-transaction-valuables]') || {}).checked
    });
    if (!result.ok) return setStatus(result.message);
    const profileIndex = state.profiles.findIndex((profile) => profile && profile.id === current.id);
    if (profileIndex < 0) return setStatus('Fant ikke aktiv rollperson.');
    state.profiles[profileIndex] = result.profile;
    closeGearTransactionDialog();
    markProfileDirty(result.status);
    render();
  }

  function buySelectedGear() {
    const pc = currentPc();
    normalizeGear(pc);
    const catalog = selectedGearCatalogFromControls();
    if (!catalog) return setStatus('Velg en kataloggjenstand før kjøp.');
    const parsed = parseMoneyValue(catalog.price);
    if (!parsed.exact || parsed.bits <= 0) return setStatus(`Kan ikke kjøpe ${catalog.name}: prisen er ikke en eksakt Skokk-valør (${catalog.price || 'mangler pris'}).`);
    const paymentSelect = document.querySelector('[data-payment-storage-select]');
    const paymentStorageId = clean(paymentSelect && paymentSelect.value) || selectedGearStorageId(pc);
    const useValuables = !!(document.querySelector('[data-payment-use-valuables]') || {}).checked;
    const payment = payFromStorage(pc, paymentStorageId, parsed.bits, { useValuables });
    if (!payment.ok) return setStatus(payment.message);
    const item = gearItemFromCatalog(catalog, selectedGearStorageId(pc));
    pc.gear.push(item);
    pc.gearItems = pc.gear;
    pc._selectedGearItemId = item.instanceId;
    const select = byId('gear-add-select');
    const input = document.querySelector('[data-gear-quick-input]');
    if (input) input.value = '';
    if (select) select.value = '';
    markProfileDirty(`${catalog.name} kjøpt for ${formatMoneyBits(parsed.bits)}.`);
    setStatus(`${catalog.name} kjøpt for ${formatMoneyBits(parsed.bits)}${payment.changeBits ? `; vekslet ${formatMoneyBits(payment.changeBits)} tilbake.` : ''}`);
    render();
  }

  function currencyGearItem(currency, count, storageId, pc) {
    const cur = currency || currencyByKey('bit');
    const owner = pc || currentPc();
    return normalizeGearItem({
      instanceId: uid('coin'),
      id: `currency-${cur.key}`,
      itemType: 'currency',
      currencyKey: cur.key,
      name: cur.name,
      category: 'Penger',
      price: formatMoneyBits(cur.valueBits),
      valueBits: cur.valueBits,
      count: Math.max(0, toNumber(count, 0)),
      load: CURRENCY_LOAD_PER_COIN,
      storageId,
      active: false,
      auditStatus: 'verified',
      baseStats: { itemType: 'currency', currencyKey: cur.key, valueBits: cur.valueBits, price: formatMoneyBits(cur.valueBits), load: CURRENCY_LOAD_PER_COIN }
    }, owner, new Set((owner.gearStorages || []).map((storage) => storage.id)), 0);
  }

  function addCurrencyToStorage(pc, storageId, currency, count) {
    const cur = currencyByKey(currency && currency.key || currency);
    const amount = Math.max(0, toNumber(count, 0));
    if (!pc || !amount) return null;
    if (!Array.isArray(pc.gear)) pc.gear = [];
    const matches = pc.gear.filter((item) => (
      item
      && item.itemType === 'currency'
      && item.storageId === storageId
      && currencyByKey(item.currencyKey).key === cur.key
    ));
    if (!matches.length) {
      const created = currencyGearItem(cur, amount, storageId, pc);
      pc.gear.push(created);
      pc.gearItems = pc.gear;
      return created;
    }

    const primary = matches.find((item) => item.instanceId === pc._selectedGearItemId) || matches[0];
    primary.count = matches.reduce(
      (sum, item) => sum + Math.max(0, toNumber(item.count, 0)),
      amount
    );
    primary.currencyKey = cur.key;
    primary.storageId = storageId;
    normalizeGearMoneyFields(primary);
    if (matches.length > 1) {
      const duplicates = new Set(matches.filter((item) => item !== primary));
      pc.gear = pc.gear.filter((item) => !duplicates.has(item));
    }
    pc.gearItems = pc.gear;
    return primary;
  }

  function payFromStorage(pc, storageId, costBits, options) {
    normalizeGear(pc);
    const cost = Math.max(0, Math.round(toNumber(costBits, 0)));
    const storageName = gearStorageName(pc, storageId);
    const moneyItems = (pc.gear || []).filter((item) => item.storageId === storageId && item.itemType === 'currency');
    const valuableItems = (pc.gear || [])
      .filter((item) => item.storageId === storageId && item.itemType === 'valuable' && gearMoneyUnitBits(item) > 0)
      .sort((a, b) => gearMoneyUnitBits(a) - gearMoneyUnitBits(b) || clean(a.name).localeCompare(clean(b.name), 'no'));
    const currencyBits = moneyItems.reduce((sum, item) => sum + gearMoneyValueBits(item), 0);
    if (currencyBits >= cost) {
      replaceStorageCurrencyBits(pc, storageId, currencyBits - cost);
      return { ok: true, changeBits: currencyBits - cost };
    }
    if (!options || !options.useValuables) {
      return { ok: false, message: `${storageName} har ${formatMoneyBits(currencyBits)} i mynter; ${formatMoneyBits(cost)} trengs. Slå på verdisaker eller velg annet lager.` };
    }
    let paidBits = currencyBits;
    const consumed = [];
    for (const item of valuableItems) {
      let count = Math.max(0, toInt(item.count, 0));
      while (count > 0 && paidBits < cost) {
        paidBits += gearMoneyUnitBits(item);
        count -= 1;
        consumed.push(item.instanceId);
      }
      item.count = count;
    }
    if (paidBits < cost) return { ok: false, message: `${storageName} har bare ${formatMoneyBits(paidBits)} med mynter og verdisaker; ${formatMoneyBits(cost)} trengs.` };
    pc.gear = (pc.gear || []).filter((item) => item.storageId !== storageId || item.itemType !== 'currency');
    pc.gear = pc.gear.filter((item) => item.itemType !== 'valuable' || item.count > 0);
    pc.gearItems = pc.gear;
    const changeBits = paidBits - cost;
    addCurrencyBitsToStorage(pc, storageId, changeBits);
    return { ok: true, changeBits, consumedValuables: consumed };
  }

  function replaceStorageCurrencyBits(pc, storageId, bits) {
    pc.gear = (pc.gear || []).filter((item) => item.storageId !== storageId || item.itemType !== 'currency');
    pc.gearItems = pc.gear;
    addCurrencyBitsToStorage(pc, storageId, bits);
  }

  function addCurrencyBitsToStorage(pc, storageId, bits) {
    let remaining = Math.max(0, Math.round(toNumber(bits, 0)));
    if (!remaining) return;
    const denominations = currencyCatalog().slice().sort((a, b) => b.valueBits - a.valueBits);
    denominations.forEach((currency) => {
      const count = Math.floor(remaining / currency.valueBits);
      if (!count) return;
      remaining -= count * currency.valueBits;
      addCurrencyToStorage(pc, storageId, currency, count);
    });
    pc.gearItems = pc.gear;
  }

  function defaultPortableGearStorage(name) {
    return /(^|\s)(sekk|ryggsekk|veske|sadelveske|pung|ransel|bag)(\s|$)/.test(normalizeSearch(name));
  }

  function loadStorageContext(pc) {
    normalizeGear(pc);
    const containers = pc.gearStorages.filter((storage) => storage.portable && storage.id !== 'baaret');
    return {
      title: 'Last',
      sections: [
        {
          title: 'Beholdere',
          items: containers.map((storage) => ({
            label: `${storage.carried ? 'Sett fra deg' : 'Plukk opp'} ${storage.name}`,
            action: `gear-storage-carry:${storage.carried ? 'drop' : 'pickup'}:${encodeURIComponent(storage.id)}`
          })),
          emptyText: 'Ingen b\u00e6rbare beholdere.'
        },
        { title: 'Utstyr', items: [{ label: '\u00c5pne utstyr', action: 'open-gear-storages' }] },
        { title: 'Info', items: [{ label: 'Regel: Last', action: 'open-rule:sekundaer-last' }] }
      ]
    };
  }

  function setGearStorageCarried(storageId, carried, options) {
    const pc = currentPc();
    normalizeGear(pc);
    const storage = pc.gearStorages.find((entry) => entry.id === storageId);
    if (!storage || (options && options.portableOnly && (!storage.portable || storage.id === 'baaret'))) return false;
    const next = !!carried;
    if (storage.carried === next) return false;
    const items = pc.gear.filter((item) => item.storageId === storage.id);
    // Keep the snapshot with the container, so moved or deleted items are not
    // reactivated elsewhere and ordinary profile saving preserves pickup state.
    if (!next) storage.resumeActiveItemIds = items.filter((item) => item.active).map((item) => item.instanceId);
    const resume = new Set(storage.resumeActiveItemIds);
    storage.carried = next;
    items.forEach((item) => {
      item.carried = next;
      item.active = next && resume.has(item.instanceId);
    });
    if (next) storage.resumeActiveItemIds = [];
    const message = `${storage.name} ${next ? 'plukket opp' : 'satt fra deg'}.`;
    markProfileDirty(message);
    render();
    setStatus(message);
    return true;
  }

  function addGearStorage() {
    const pc = currentPc();
    normalizeGear(pc);
    const input = document.querySelector('[data-gear-new-storage]');
    const name = clean(input && input.value) || `Lager ${pc.gearStorages.length + 1}`;
    let id = slug(name) || `lager-${pc.gearStorages.length + 1}`;
    let suffix = 2;
    while (pc.gearStorages.some((storage) => storage.id === id)) id = `${slug(name) || 'lager'}-${suffix++}`;
    pc.gearStorages.push({ id, name, carried: false, portable: defaultPortableGearStorage(name), resumeActiveItemIds: [] });
    pc._selectedGearStorageId = id;
    pc._selectedGearItemId = '';
    markProfileDirty('Lager lagt til.');
    render();
  }

  function removeGearStorage() {
    const pc = currentPc();
    normalizeGear(pc);
    if (pc.gearStorages.length <= 1) return;
    const id = selectedGearStorageId(pc);
    const fallback = pc.gearStorages.find((storage) => storage.id !== id) || pc.gearStorages[0];
    pc.gear.forEach((item) => {
      if (item.storageId === id) item.storageId = fallback.id;
    });
    pc.gearStorages = pc.gearStorages.filter((storage) => storage.id !== id);
    pc._selectedGearStorageId = fallback.id;
    pc._selectedGearItemId = '';
    markProfileDirty('Lager fjernet.');
    render();
  }

  function moveSelectedGearToStorage() {
    const pc = currentPc();
    const item = selectedGearItem(pc);
    const select = document.querySelector('[data-gear-move-storage-select]');
    const storageId = clean(select && select.value);
    if (!item || !storageId) return;
    item.storageId = storageId;
    item.carried = isStorageCarried(pc, storageId);
    item.active = item.carried ? item.active : false;
    pc._selectedGearStorageId = storageId;
    pc._selectedGearItemId = item.instanceId;
    markProfileDirty('Utstyr flyttet.');
    render();
  }

  function removeSelectedGearItem() {
    const pc = currentPc();
    const item = selectedGearItem(pc);
    if (!item) return;
    pc.gear = (pc.gear || []).filter((gear) => gear.instanceId !== item.instanceId);
    pc.gearItems = pc.gear;
    pc._selectedGearItemId = '';
    markProfileDirty('Utstyr fjernet lokalt.');
    render();
  }

  function updateGearField(target) {
    const pc = currentPc();
    const item = (pc.gear || []).find((gear) => gear.instanceId === target.dataset.gearId);
    if (!item) return;
    updateGearItemField(pc, item, target.dataset.gearField, target.type === 'checkbox' ? target.checked : target.value, false);
  }

  function updateSelectedGearField(target, isInput) {
    const pc = currentPc();
    const item = selectedGearItem(pc);
    if (!item) return;
    updateGearItemField(pc, item, target.dataset.gearEdit, target.type === 'checkbox' ? target.checked : target.value, isInput);
  }

  function updateGearItemField(pc, item, field, value, isInput) {
    if (!field) return;
    if (field === 'name' || field === 'category' || field === 'price' || field === 'range' || field === 'availability' || field === 'note' || field === 'notes') {
      item[field] = String(value || '');
      if (field === 'price' && item.itemType !== 'currency') {
        const parsed = parseMoneyValue(item.price);
        if (parsed.bits) item.valueBits = parsed.bits;
      }
    }
    else if (field === 'itemType') {
      item.itemType = ['gear', 'currency', 'valuable'].includes(String(value || '')) ? String(value || '') : 'gear';
      if (item.itemType === 'currency' && !item.currencyKey) item.currencyKey = 'bit';
      if (item.itemType === 'valuable' && !item.valuableType) item.valuableType = valuableTypeByKey('').key;
      normalizeGearMoneyFields(item);
    }
    else if (field === 'currencyKey') {
      item.currencyKey = clean(value) || 'bit';
      item.itemType = 'currency';
      normalizeGearMoneyFields(item);
    }
    else if (field === 'valuableType') {
      const valuableType = valuableTypeByKey(value);
      item.valuableType = valuableType.key;
      item.itemType = 'valuable';
      if (!item.valueBits) item.valueBits = valuableType.defaultValueBits;
      if (!item.price && item.valueBits) item.price = formatMoneyBits(item.valueBits);
      if (!item.category || item.category === 'Utstyr' || item.category === 'Verdisaker') item.category = valuableType.name;
      normalizeGearMoneyFields(item);
    }
    else if (field === 'skillKey') item.skillKey = normalizeGearSkillKey(value);
    else if (field === 'tags') item.tags = String(value || '').split(',').map((tag) => clean(tag)).filter(Boolean);
    else if (field === 'active') item.active = !!value && isGearCarried(pc, item);
    else if (field === 'storageId') {
      item.storageId = clean(value) || selectedGearStorageId(pc);
      item.carried = isStorageCarried(pc, item.storageId);
      if (!item.carried) item.active = false;
      pc._selectedGearStorageId = item.storageId;
    } else if (GEAR_EDIT_NUMBER_FIELDS.has(field)) {
      item[field] = field === 'load' || field === 'count' ? Math.max(0, toNumber(value, 0)) : toInt(value, 0);
      if (field === 'load') {
        item.loadApplicable = true;
        item.loadText = '';
      }
      if (field === 'valueBits' && item.itemType === 'valuable') item.price = item.valueBits ? formatMoneyBits(item.valueBits) : '';
    } else {
      item[field] = value;
    }
    markProfileDirty('Utstyr endret lokalt.');
    persistSoon();
    if (!isInput || field === 'storageId' || field === 'active') render();
  }

  function syncSheet() {
    if (manualSheetSyncInFlight) return manualSheetSyncInFlight;
    const syncPromise = (async () => {
      if (playerAutoSyncInFlight) await playerAutoSyncInFlight.catch(() => {});
      return performManualSheetSync();
    })();
    manualSheetSyncInFlight = syncPromise;
    const finish = () => {
      if (manualSheetSyncInFlight === syncPromise) manualSheetSyncInFlight = null;
      if (playerAutoSyncQueued) schedulePlayerAutoSync('etter manuell sync');
    };
    syncPromise.then(finish, finish);
    return syncPromise;
  }

  async function performManualSheetSync() {
    const pc = currentPc();
    const health = bridgeHealth();
    try {
      if (!Bridge || (!Bridge.syncSheet && !Bridge.relay)) throw new Error('VellumOS sync bridge mangler.');
      if (state.remoteBackupAutoSync) {
        await takeRemoteBackupNow('før SL-sync').catch((error) => setStatus(`Fjernbackup før SL-sync feilet: ${error.message || error}`));
      }
      pc.sync = Object.assign({ status: 'local', lastSentAt: '', lastAckAt: '', lastError: '' }, pc.sync || {});
      pc.sync.status = 'pending';
      pc.sync.lastError = '';
      state.syncStatus = 'Sender ark til SL...';
      if (health && health.noteSync) health.noteSync('ark', 'pending');
      let result = null;
      let syncError = null;
      let relaySent = false;
      let relayError = null;
      if (Bridge && Bridge.syncSheet) {
        try {
          result = await Bridge.syncSheet(pc, state.user.displayName || state.user.username || pc.player, pc.name, true);
        } catch (error) {
          syncError = error;
        }
      }
      if (Bridge && Bridge.relay) {
        try {
          relaySent = await sendSheetSyncToGm(pc);
        } catch (error) {
          relayError = error;
        }
      }
      if (!result && !relaySent) throw syncError || relayError || new Error('Ingen synckanal var tilgjengelig.');
      rememberPlayerAutoSyncSignature(pc);
      pc.sync.status = 'sent';
      pc.sync.lastSentAt = nowText();
      pc.sync.lastAckAt = result && result.path || relaySent ? nowText() : '';
      pc.sync.lastError = syncError ? `Arkivsync feilet: ${syncError.message || syncError}` : (relayError ? `Relay feilet: ${relayError.message || relayError}` : '');
      state.syncStatus = pc.sync.lastError
        ? `Ark sendt til SL ${pc.sync.lastSentAt}; ${pc.sync.lastError}`
        : `Ark sendt til SL ${pc.sync.lastSentAt}.`;
      if (health && health.noteSync) health.noteSync('ark sendt', 'ok');
      setStatus('Ark sendt til SL.');
    } catch (error) {
      pc.sync = Object.assign({ status: 'local', lastSentAt: '', lastAckAt: '', lastError: '' }, pc.sync || {});
      pc.sync.status = 'error';
      pc.sync.lastError = error.message || String(error);
      state.syncStatus = pc.sync.lastError;
      if (health && health.noteSync) health.noteSync('ark', 'error', error);
      setStatus(`Kunne ikke sende ark: ${error.message || error}`);
    }
    render();
  }

  function sheetSyncPayload(pc) {
    const relay = profileForRelay(pc || currentPc());
    return {
      type: 'hyborisk-t12-sheet-sync',
      kind: 'formular-sync',
      profile: relay.profile,
      journalSync: relay.journalSync,
      playerName: clean(state.user.displayName || state.user.username || relay.profile.player || ''),
      loginUsername: currentUserLogin(),
      characterName: clean(relay.profile.name || 'Rollperson'),
      timestamp: Date.now()
    };
  }

  function profileForRelay(pc, maxBytes) {
    const profile = JSON.parse(JSON.stringify(pc || currentPc() || {}));
    const originalCount = Array.isArray(profile.journal) ? profile.journal.length : 0;
    const budget = Math.max(48 * 1024, toInt(maxBytes, 104 * 1024));
    let truncated = false;
    while (profile.journal && profile.journal.length && (Journal && Journal.byteLength ? Journal.byteLength(profile) : JSON.stringify(profile).length) > budget) {
      profile.journal.pop();
      truncated = true;
    }
    return {
      profile,
      journalSync: {
        truncated,
        totalEntries: originalCount,
        sentEntries: Array.isArray(profile.journal) ? profile.journal.length : 0
      }
    };
  }

  function playerAutoSyncProfileKey(pc) {
    const profile = pc || currentPc();
    return clean(profile && profile.id) || clean(profile && profile.name) || 'active-profile';
  }

  function playerAutoSyncSignature(pc) {
    const profile = JSON.parse(JSON.stringify(pc || currentPc() || {}));
    delete profile.sync;
    delete profile._selectedGearItemId;
    delete profile._selectedGearStorageId;
    return JSON.stringify(profile);
  }

  function rememberPlayerAutoSyncSignature(pc, signature) {
    const profile = pc || currentPc();
    if (!profile) return '';
    const resolved = signature || playerAutoSyncSignature(profile);
    playerAutoSyncSignatures.set(playerAutoSyncProfileKey(profile), resolved);
    return resolved;
  }

  function hasPlayerAutoSyncContentChanged(pc, signature) {
    const profile = pc || currentPc();
    if (!profile) return false;
    const resolved = signature || playerAutoSyncSignature(profile);
    return playerAutoSyncSignatures.get(playerAutoSyncProfileKey(profile)) !== resolved;
  }

  function sendSheetSyncToGm(pc) {
    if (!Bridge || !Bridge.relay) return Promise.resolve(false);
    return Bridge.relay('SL', PRIVATE_CHANNEL, sheetSyncPayload(pc), {
      reliable: true,
      coalesceKey: `sheet-${playerAutoSyncProfileKey(pc)}`,
      coalesceMs: 350
    });
  }

  function canPlayerAutoSync() {
    if (state.user.isGM) return false;
    if (!currentPc()) return false;
    return !!(Bridge && (Bridge.relay || Bridge.syncSheet));
  }

  function schedulePlayerAutoSync(reason) {
    if (!canPlayerAutoSync()) return false;
    const now = Date.now();
    if (!playerAutoSyncFirstDirtyAt) playerAutoSyncFirstDirtyAt = now;
    playerAutoSyncQueued = true;
    const sinceLast = playerAutoSyncLastSentAt ? now - playerAutoSyncLastSentAt : PLAYER_AUTOSYNC_MIN_INTERVAL_MS;
    const waitForMinInterval = Math.max(0, PLAYER_AUTOSYNC_MIN_INTERVAL_MS - sinceLast);
    const waitForMaxDelay = Math.max(0, PLAYER_AUTOSYNC_MAX_DELAY_MS - (now - playerAutoSyncFirstDirtyAt));
    const targetDelay = Math.max(PLAYER_AUTOSYNC_DEBOUNCE_MS, waitForMinInterval);
    const delay = waitForMaxDelay ? Math.min(targetDelay, waitForMaxDelay) : 0;
    if (playerAutoSyncTimer) window.clearTimeout(playerAutoSyncTimer);
    playerAutoSyncTimer = window.setTimeout(() => {
      flushPlayerAutoSync(reason || 'auto').catch((error) => {
        state.syncStatus = `Autosync feilet: ${error.message || error}`;
        setStatus(state.syncStatus);
      });
    }, delay);
    return true;
  }

  async function flushPlayerAutoSync(reason) {
    if (playerAutoSyncTimer) {
      window.clearTimeout(playerAutoSyncTimer);
      playerAutoSyncTimer = null;
    }
    if (!playerAutoSyncQueued || !canPlayerAutoSync()) return false;
    if (playerAutoSyncInFlight || manualSheetSyncInFlight) {
      playerAutoSyncQueued = true;
      return false;
    }
    playerAutoSyncQueued = false;
    playerAutoSyncFirstDirtyAt = 0;
    const syncPromise = autoSyncCurrentSheet(reason || 'endring');
    playerAutoSyncInFlight = syncPromise;
    try {
      const result = await syncPromise;
      playerAutoSyncLastSentAt = Date.now();
      return result;
    } finally {
      if (playerAutoSyncInFlight === syncPromise) playerAutoSyncInFlight = null;
      if (playerAutoSyncQueued) schedulePlayerAutoSync('ny endring under autosync');
    }
  }

  async function autoSyncCurrentSheet(reason) {
    const pc = currentPc();
    if (!pc || !canPlayerAutoSync()) return false;
    const contentSignature = playerAutoSyncSignature(pc);
    if (!hasPlayerAutoSyncContentChanged(pc, contentSignature)) return true;
    pc.sync = Object.assign({ status: 'local', lastSentAt: '', lastAckAt: '', lastError: '' }, pc.sync || {});
    pc.sync.status = 'pending';
    pc.sync.lastError = '';
    state.syncStatus = 'Autosender formular til SL...';
    let syncResult = null;
    let syncError = null;
    let relaySent = false;
    let relayError = null;
    if (Bridge && Bridge.syncSheet) {
      try {
        syncResult = await Bridge.syncSheet(pc, state.user.displayName || state.user.username || pc.player, pc.name, false);
      } catch (error) {
        syncError = error;
      }
    }
    if (Bridge && Bridge.relay) {
      try {
        relaySent = await sendSheetSyncToGm(pc);
      } catch (error) {
        relayError = error;
      }
    }
    if (!syncResult && !relaySent) {
      const error = syncError || relayError || new Error('Ingen synckanal var tilgjengelig.');
      pc.sync.status = 'error';
      pc.sync.lastError = error.message || String(error);
      state.syncStatus = `Autosync feilet: ${pc.sync.lastError}`;
      setStatus(state.syncStatus);
      persistSoon();
      return false;
    }
    rememberPlayerAutoSyncSignature(pc, contentSignature);
    pc.sync.status = 'sent';
    pc.sync.lastSentAt = nowText();
    pc.sync.lastAckAt = syncResult && syncResult.path || relaySent ? nowText() : '';
    pc.sync.lastError = syncError ? `Arkivsync feilet: ${syncError.message || syncError}` : (relayError ? `Relay feilet: ${relayError.message || relayError}` : '');
    state.syncStatus = pc.sync.lastError
      ? `Autosendt formular til SL ${pc.sync.lastSentAt}; ${pc.sync.lastError}`
      : `Autosendt formular til SL ${pc.sync.lastSentAt}.`;
    setStatus(state.syncStatus);
    persistSoon();
    return true;
  }

  function privateProfilePayload(pc, target) {
    const relay = profileForRelay(pc || currentPc());
    const profile = relay.profile;
    return {
      type: 'hyborisk-t12-private',
      kind: 'formular',
      title: `Formular: ${clean(profile.name || 'Rollperson')}`,
      profile,
      journalSync: relay.journalSync,
      profileId: clean(profile.id || ''),
      characterName: clean(profile.name || 'Rollperson'),
      to: clean(target),
      fromLogin: currentUserLogin(),
      fromName: clean(state.user.displayName || state.user.username || 'SL'),
      timestamp: Date.now()
    };
  }

  async function sendPrivateProfileToPlayer() {
    if (!state.user.isGM) return setStatus('Bare GM/SL kan sende formular til spiller.');
    const target = clean(state.slPrivateTarget);
    if (!target) return setStatus('Velg spiller før du sender formular.');
    if (!Bridge || !Bridge.relay) return setStatus('VellumOS relay mangler; kan ikke sende formular.');
    const pc = currentPc();
    const item = {
      id: uid('private'),
      kind: 'Formular',
      to: recipientLabel(target),
      status: 'sender',
      when: nowText(),
      title: pc && pc.name || 'Rollperson'
    };
    state.slOutbox.unshift(item);
    state.slOutbox = state.slOutbox.slice(0, 100);
    state.syncStatus = `Sender ${pc.name} til ${item.to}...`;
    if (!window.__SKOKK_T12_TEST_HOOKS_NO_RENDER__) render();
    try {
      await Bridge.relay(target, PRIVATE_CHANNEL, privateProfilePayload(pc, target), { reliable: true });
      item.status = 'sendt';
      item.when = nowText();
      state.syncStatus = `Sendte ${pc.name} til ${item.to}.`;
      setStatus(state.syncStatus);
      persistSoon();
    } catch (error) {
      item.status = 'feilet';
      item.message = error.message || String(error);
      state.syncStatus = `Kunne ikke sende ${pc.name} til ${item.to}: ${item.message}`;
      setStatus(state.syncStatus);
    }
    if (!window.__SKOKK_T12_TEST_HOOKS_NO_RENDER__) render();
  }

  function handleSheetSyncRelay(payload) {
    if (!state.user.isGM && !canReadSyncedPlayerJournals()) return false;
    const sheet = {
      loginUsername: clean(payload.loginUsername || payload.fromLogin || payload.ownerLogin || ''),
      playerName: clean(payload.playerName || payload.fromName || payload.displayName || ''),
      characterName: clean(payload.characterName || payload.name || ''),
      updatedAt: payload.timestamp ? new Date(payload.timestamp).toISOString() : new Date().toISOString(),
      sheetData: payload.profile || payload.sheetData || payload.data || payload,
      journalSync: payload.journalSync || null
    };
    const sheetKey = `${normalizeSearch(sheet.loginUsername || sheet.playerName)}|${normalizeSearch(sheet.characterName)}`;
    const existingIndex = (state.gmSheets || []).findIndex((item) => (
      `${normalizeSearch(item.loginUsername || item.playerName)}|${normalizeSearch(item.characterName)}` === sheetKey
    ));
    if (existingIndex >= 0) state.gmSheets[existingIndex] = sheet;
    else state.gmSheets = [sheet].concat(state.gmSheets || []);
    const merged = state.user.isGM ? mergeFetchedSheetsIntoProfiles([sheet]) : { changed: true };
    state.syncStatus = `Mottok spillerformular via relay: ${sheet.characterName || sheet.playerName || 'ukjent'}.`;
    setStatus(state.syncStatus);
    if (!window.__SKOKK_T12_TEST_HOOKS_NO_RENDER__) render();
    return true;
  }

  function receivePrivatePayload(payload) {
    const item = Object.assign({ receivedAt: Date.now() }, payload || {});
    state.pendingPrivate.unshift(item);
    state.pendingPrivate = state.pendingPrivate.slice(0, 40);
    if (clean(item.kind) === 'formular' || item.profile || item.sheetData) {
      const imported = importPrivateProfilePayload(item);
      if (imported && imported.profile) {
        setStatus(`Mottok formular fra SL: ${imported.profile.name}.`);
        if (!window.__SKOKK_T12_TEST_HOOKS_NO_RENDER__) render();
        return true;
      }
    }
    if (!window.__SKOKK_T12_TEST_HOOKS_NO_RENDER__) render();
    return false;
  }

  function importPrivateProfilePayload(payload) {
    const source = parseFetchedSheetPayload(payload && (payload.profile || payload.sheetData || payload.data || payload));
    if (!source) return null;
    const pc = normalizeProfile(JSON.parse(JSON.stringify(source)));
    const nameKey = normalizeSearch(pc.name);
    const incomingId = clean(payload.profileId || pc.id || '');
    const index = state.profiles.findIndex((item) => {
      if (!item) return false;
      if (incomingId && clean(item.id) === incomingId) return true;
      return !!nameKey && normalizeSearch(item.name) === nameKey;
    });
    const now = nowText();
    pc.sync = { status: 'received', lastSentAt: '', lastAckAt: now, lastError: '' };
    if (!state.user.isGM && (!clean(pc.player) || clean(pc.player).toLowerCase() === 'sl')) {
      pc.player = cleanText(state.user.displayName || state.user.username || pc.player);
    }
    let updated = false;
    if (index >= 0) {
      const local = state.profiles[index];
      pc.id = local.id;
      if (!state.user.isGM) {
        pc.journal = Array.isArray(local.journal) ? local.journal : [];
        pc.journalPeople = Array.isArray(local.journalPeople) ? local.journalPeople : [];
        pc.journalArchives = Array.isArray(local.journalArchives) ? local.journalArchives : [];
        ensureJournal(pc);
      }
      state.profiles[index] = pc;
      updated = true;
    } else {
      if (!incomingId || state.profiles.some((item) => item && item.id === incomingId)) {
        pc.id = `private-${slug(payload.fromLogin || 'sl') || 'sl'}-${slug(pc.name) || uid('formular')}`;
      }
      state.profiles.push(pc);
    }
    state.activeId = pc.id;
    state.importStatus = `${updated ? 'Oppdaterte' : 'Importerte'} formular fra SL: ${pc.name}.`;
    persistSoon();
    return { profile: pc, updated };
  }

  function startGmSheetAutoRefresh() {
    if (gmSheetAutoRefreshTimer) window.clearTimeout(gmSheetAutoRefreshTimer);
    gmSheetAutoRefreshTimer = null;
    if ((!state.user.isGM && !canReadSyncedPlayerJournals()) || !Bridge || !Bridge.fetchPlayerSheets) return;
    const scheduleNext = () => {
      if (gmSheetAutoRefreshTimer) window.clearTimeout(gmSheetAutoRefreshTimer);
      gmSheetAutoRefreshTimer = window.setTimeout(() => {
        gmSheetAutoRefreshTimer = null;
        refreshGmSheets({ quiet: true }).catch(() => {}).finally(scheduleNext);
      }, GM_SHEET_AUTO_REFRESH_MS);
    };
    refreshGmSheets({ quiet: true }).catch(() => {}).finally(scheduleNext);
  }

  function gmSheetSignature(sheets) {
    return JSON.stringify((Array.isArray(sheets) ? sheets : []).map((sheet) => [
      clean(sheet && (sheet.loginUsername || sheet.username || sheet.playerName || sheet.sessionName)),
      clean(sheet && (sheet.characterName || sheet.name)),
      clean(sheet && (sheet.updatedAt || sheet.mtime || sheet.timestamp || sheet.path)),
      JSON.stringify(sheet && (sheet.sheetData || sheet.profile || sheet.rollperson || sheet.character || sheet.data || null)).length
    ]));
  }

  function parseFetchedSheetPayload(value) {
    if (!value) return null;
    let payload = value;
    if (typeof payload === 'string') {
      try { payload = JSON.parse(stripJsonBom(payload)); } catch (_error) { return null; }
    }
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return null;
    if (looksLikeImportedProfile(payload.profile)) return payload.profile;
    if (looksLikeImportedProfile(payload.rollperson)) return payload.rollperson;
    if (looksLikeImportedProfile(payload.character)) return payload.character;
    if (Array.isArray(payload.profiles)) {
      const found = payload.profiles.find((pc) => pc && pc.id === payload.activeId) || payload.profiles.find(looksLikeImportedProfile);
      if (found) return found;
    }
    if (payload.sheetData) return parseFetchedSheetPayload(payload.sheetData);
    if (payload.data) return parseFetchedSheetPayload(payload.data);
    if (looksLikeImportedProfile(payload)) return payload;
    return null;
  }

  function fetchedSheetProfilePrefix(sheet, pc) {
    const login = clean(sheet && (sheet.loginUsername || sheet.username || sheet.login || sheet.playerName || sheet.sessionName || pc.player || 'player'));
    return `gm-sheet-${slug(login) || 'player'}-`;
  }

  function fetchedSheetProfileId(sheet, pc) {
    const character = clean(sheet && (sheet.characterName || sheet.name || pc.name || 'rollperson'));
    return `${fetchedSheetProfilePrefix(sheet, pc)}${slug(character) || 'rollperson'}`;
  }

  function profileFromFetchedSheet(sheet) {
    const payload = parseFetchedSheetPayload(sheet && (sheet.sheetData || sheet.profile || sheet.rollperson || sheet.character || sheet.data || sheet.content || sheet));
    if (!payload) return null;
    const pc = normalizeProfile(JSON.parse(JSON.stringify(payload)));
    const characterName = clean(sheet && sheet.characterName);
    if (characterName) pc.name = characterName;
    pc.id = fetchedSheetProfileId(sheet || {}, pc);
    pc.player = clean(pc.player || (sheet && (sheet.playerName || sheet.loginUsername || sheet.username || sheet.sessionName)) || '');
    pc.sync = Object.assign({ status: 'received', lastSentAt: '', lastAckAt: '', lastError: '' }, pc.sync || {}, {
      status: 'received',
      lastAckAt: clean(sheet && (sheet.updatedAt || sheet.mtime || sheet.timestamp || (pc.sync && pc.sync.lastAckAt) || '')),
      lastError: ''
    });
    return pc;
  }

  function mergeFetchedSheetsIntoProfiles(sheets) {
    const result = { added: 0, updated: 0, unchanged: 0, skipped: 0, removed: 0, changed: false };
    if (!state.user.isGM) return result;
    const incomingIds = new Set();
    const incomingPrefixes = new Set();
    (Array.isArray(sheets) ? sheets : []).forEach((sheet) => {
      const pc = profileFromFetchedSheet(sheet);
      if (!pc) {
        result.skipped += 1;
        return;
      }
      incomingIds.add(pc.id);
      incomingPrefixes.add(fetchedSheetProfilePrefix(sheet, pc));
      const index = state.profiles.findIndex((item) => item && item.id === pc.id);
      if (index >= 0) {
        const before = JSON.stringify(state.profiles[index]);
        const after = JSON.stringify(pc);
        if (before !== after) {
          state.profiles[index] = pc;
          result.updated += 1;
          result.changed = true;
        } else {
          result.unchanged += 1;
        }
      } else {
        state.profiles.push(pc);
        result.added += 1;
        result.changed = true;
      }
    });
    if (incomingIds.size) {
      const prefixes = Array.from(incomingPrefixes);
      state.profiles = state.profiles.filter((pc) => {
        if (!pc || !clean(pc.id).startsWith('gm-sheet-')) return true;
        const sameSource = prefixes.some((prefix) => clean(pc.id).startsWith(prefix));
        if (!sameSource || incomingIds.has(pc.id)) return true;
        result.removed += 1;
        result.changed = true;
        return false;
      });
    }
    if (result.changed) {
      if (!state.profiles.some((pc) => pc && pc.id === state.activeId)) {
        state.activeId = state.profiles[0] ? state.profiles[0].id : '';
      }
      persistSoon();
    }
    return result;
  }

  async function refreshGmSheets(options) {
    const opts = options || {};
    if (!state.user.isGM && !canReadSyncedPlayerJournals()) return setStatus('Bare verifisert game-GM kan hente spillerjournaler.');
    if (!Bridge || !Bridge.fetchPlayerSheets) return;
    const health = bridgeHealth();
    if (health && health.noteSync) health.noteSync('henter ark', 'pending');
    const sheets = await Bridge.fetchPlayerSheets({});
    const signature = gmSheetSignature(sheets);
    const sheetsChanged = signature !== gmSheetLastSignature;
    gmSheetLastSignature = signature;
    state.gmSheets = Array.isArray(sheets) ? sheets : [];
    const merged = state.user.isGM
      ? mergeFetchedSheetsIntoProfiles(state.gmSheets)
      : { added: 0, updated: state.gmSheets.length, changed: sheetsChanged };
    if (health && health.noteSync) health.noteSync('spillerark', 'ok');
    if (!opts.quiet) setStatus(`Hentet ${state.gmSheets.length} spillerark. ${merged.added + merged.updated} oppdatert i rollpersonlisten.`);
    else if (merged.changed) setStatus(`Spillerark oppdatert: ${merged.added + merged.updated} rollpersoner.`);
    if (!opts.quiet || sheetsChanged || merged.changed) render();
    return { sheets: state.gmSheets, merged };
  }

  async function refreshPlayers(showStatus) {
    if (!Bridge || !Bridge.getPlayers) return;
    const health = bridgeHealth();
    try {
      if (health && health.noteRelay) health.noteRelay('players', 'pending');
      state.players = await Bridge.getPlayers(5000);
      if (health && health.noteRelay) health.noteRelay('players', 'ok');
      if (showStatus) setStatus(`Hentet ${state.players.length} mottakere.`);
      render();
    } catch (error) {
      if (health && health.noteRelay) health.noteRelay('players', 'error', error);
    }
  }

  async function sendChat() {
    const message = clean(state.chatMessage);
    if (!message) return;
    const target = state.chatTarget || 'SL';
    const pc = currentPc();
    const text = `Skokk RPG ${pc.name}: ${message}`;
    const payload = { type: 'hyborisk-t12-chat-message', from: pc.name, fromLogin: state.user.username, to: target, message, timestamp: Date.now() };
    const health = bridgeHealth();
    try {
      if (health && health.noteChat) health.noteChat('send', 'pending');
      if (Bridge && Bridge.sendChat) await Bridge.sendChat(text, target);
      if (health && health.noteRelay) health.noteRelay('chat relay', 'pending');
      if (Bridge && Bridge.relay) await Bridge.relay(target, CHAT_CHANNEL, payload);
      if (health && health.noteChat) health.noteChat('sendt', 'ok');
      if (health && health.noteRelay) health.noteRelay('chat relay', 'ok');
      addChatLog(payload, true);
      state.chatMessage = '';
      setStatus('Chat sendt.');
    } catch (error) {
      addChatLog(Object.assign({ pending: true }, payload), true);
      if (health && health.noteChat) health.noteChat('send', 'error', error);
      if (health && health.noteRelay) health.noteRelay('chat relay', 'error', error);
      setStatus(`Chat køet/feilet: ${error.message || error}`);
    }
    render();
  }

  function handleRelay(data) {
    const payload = data && (data.payload || data.data || data);
    if (!payload || typeof payload !== 'object') return;
    const health = bridgeHealth();
    if (health && health.noteRelay) health.noteRelay(payload.type || 'incoming', 'ok');
    if (payload.type === SKOKK_MAP_OVERLAY_ACTION_TYPE) {
      handleSkokkMapOverlayAction(payload, data);
      return;
    }
    if (payload.type === SKOKK_MAP_OVERLAY_LOCAL_STATE_REQUEST_TYPE) {
      if (canControlInitiative() && skokkMapOverlayCoordinatorOwnsLease()) {
        const initiativePayload = isSkokkMapInitiativeClockEnabled()
          ? buildSkokkInitiativeMapOverlayPayload(state.initiativeTracker || {}, { reason: 'ipc map state request' })
          : buildSkokkInitiativeMapOverlayRemovePayload();
        if (initiativePayload.type !== 'map-overlay-remove' || !isSkokkMapInitiativeClockEnabled()) {
          postSkokkMapOverlayPayload(initiativePayload);
        }
      }
      if (canManageAdventureClocks()) postSkokkMapOverlayPayload(buildAdventureClockMapOverlayPayload('ipc map state request'));
      return;
    }
    if (payload.type === 'hyborisk-t12-chat-message') addChatLog(payload, false);
    if (payload.type === 'hyborisk-t12-initiative-request') {
      if (!relaySenderMatchesClaimedLogin(data, payload.fromLogin)) return;
      handleInitiativeTrackerRequest(payload);
      return;
    }
    if (payload.type === 'hyborisk-t12-initiative-roll') {
      if (!relaySenderMatchesClaimedLogin(data, payload.ownerLogin)) return;
      applyInitiativeRollPayload(payload, {
        reliability: data && data.reliability || null
      });
      return;
    }
    if (payload.type === 'hyborisk-t12-initiative-state') {
      const controllerLogin = clean(payload.tracker && payload.tracker.controllerLogin || payload.controllerLogin || '');
      if (!relaySenderMatchesClaimedLogin(data, controllerLogin)) return;
      applyRemoteInitiativeTracker(payload);
      return;
    }
    if (payload.type === 'hyborisk-t12-sheet-sync') {
      handleSheetSyncRelay(payload);
      return;
    }
    if (payload.type === 'hyborisk-t12-private') {
      receivePrivatePayload(payload);
    }
  }

  function relaySenderMatchesClaimedLogin(data, claimedLogin) {
    const verifiedLogin = clean(data && data.fromLogin || '');
    if (!verifiedLogin) return true;
    const claimed = clean(claimedLogin);
    return !!(claimed && verifiedLogin.toLocaleLowerCase('en-US') === claimed.toLocaleLowerCase('en-US'));
  }

  function addChatLog(payload, sent) {
    state.rollLog.unshift({
      id: uid('chat'),
      kind: 'chat',
      label: sent ? `Til ${payload.to || 'alle'}` : `Fra ${payload.from || 'ukjent'}`,
      summary: payload.message,
      when: nowText()
    });
    state.rollLog = state.rollLog.slice(0, 120);
  }

  function addJournal(text, options) {
    const pc = currentPc();
    if (!pc) return null;
    const opts = options || {};
    const now = Math.max(0, toInt(opts.at, Date.now()));
    const entry = normalizeJournalEntry({
      id: uid('journal'),
      at: now,
      when: clean(opts.when) || formatLogTime(now),
      createdAt: now,
      updatedAt: now,
      type: normalizeJournalType(opts.type || opts.kind),
      text: clean(text),
      detail: clean(opts.detail || ''),
      adventure: clean(opts.adventure || ''),
      session: clean(opts.session || ''),
      skillKeys: Array.isArray(opts.skillKeys) ? opts.skillKeys : [],
      personIds: Array.isArray(opts.personIds) ? opts.personIds : [],
      items: Array.isArray(opts.items) ? opts.items : [],
      transaction: opts.transaction || null,
      source: clean(opts.source || '')
    });
    if (!entry || !entry.text) return null;
    if (Journal && Journal.canAppend && !Journal.canAppend(pc, entry)) {
      setStatus('Journalen er full. Arkiver eldre poster for du legger til flere.');
      return null;
    }
    pc.journal.unshift(entry);
    ensureJournal(pc);
    if (opts.skipDirty) persistSoon();
    else markProfileDirty(opts.status || 'Journal oppdatert.');
    return entry;
  }

  async function printSheet() {
    const pc = currentPc();
    const html = printableSheetHtml(pc);
    const win = window.open('', '_blank', 'noopener,noreferrer,width=900,height=1100');
    if (!win) {
      download(`${safeFile(pc.name)}.skokk-print.html`, html);
      setStatus('Popup blokkert; utskriftsark eksportert som HTML.');
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
    window.setTimeout(() => {
      try {
        win.focus();
        win.print();
      } catch (_error) {}
    }, 250);
    setStatus('Utskriftsark åpnet.');
  }

  function printableSheetHtml(pc) {
    const d = Engine.derived(pc);
    const attrs = Engine.ATTRIBUTES.map((attr) => printInfoRow(attr.name, pc.attributes[attr.key])).join('');
    const skills = Engine.SKILLS.map((skill) => {
      const target = Engine.characterTarget(pc, skill.key, 0);
      return printInfoRow(skill.name, `${toInt(pc.skills[skill.key], 0)} / mål ${target.target}`);
    }).join('');
    const gearRows = (pc.gear || []).map((item) => `<tr><td>${esc(item.name)}</td><td>${esc(item.category || '')}</td><td>${esc(item.count || 1)}</td><td>${esc(item.load || 0)}</td><td>${item.carried ? 'Båret' : 'Lagret'}${item.active ? ' / i bruk' : ''}</td></tr>`).join('');
    const traitRows = pc.traits.map((id) => traitById(id).name || id).concat((pc.customTraits || []).map((item) => item.name)).filter(Boolean).map((name) => `<li>${esc(name)}</li>`).join('');
    const secretRows = pc.secrets.map((id) => secretById(id).name || id).concat((pc.customSecrets || []).map((item) => item.name)).filter(Boolean).map((name) => `<li>${esc(name)}</li>`).join('');
    const journal = (pc.journal || []).slice(0, 12).map((entry) => `<li><b>${esc(entry.when || '')}</b> ${esc(entry.text || '')}</li>`).join('');
    const titleText = `${esc(pc.name)} - Skokk RPG`;
    return `<!doctype html>
<html lang="no"><head><meta charset="utf-8"><title>` + titleText + `</title>
<style>
body{margin:0;background:#f0dfba;color:#17110d;font-family:Georgia,"Times New Roman",serif}
.sheet{max-width:960px;margin:0 auto;padding:22px;background:#ecd7aa;min-height:100vh}
h1{margin:0 0 4px;font-size:34px;color:#351717} h2{font-size:16px;margin:14px 0 6px;border-bottom:2px solid #8d2f2f}
.meta{color:#5d584e;margin-bottom:12px}.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.box{border:1px solid rgba(31,24,17,.55);background:rgba(255,246,219,.5);padding:6px;break-inside:avoid}
.box b{display:block;font-size:12px;text-transform:uppercase;color:#5d584e}.box span{font-size:20px;font-weight:800}
table{width:100%;border-collapse:collapse;background:rgba(255,246,219,.45)}th,td{border:1px solid rgba(31,24,17,.45);padding:5px;text-align:left}
ul{margin:4px 0 0;padding-left:18px}.two{display:grid;grid-template-columns:1fr 1fr;gap:12px}.notes{white-space:pre-wrap;min-height:70px}
@media print{.sheet{max-width:none;box-shadow:none}.box,section{break-inside:avoid}}
</style></head><body><main class="sheet">
<h1>${esc(pc.name || 'Navnløs vandrer')}</h1>
<div class="meta">Skokk RPG ? ${esc(pc.player || 'spiller mangler')} ? HTML-export ${esc(new Date().toLocaleString('no-NO'))} ? App ${esc(VERSION)}</div>
<section><h2>Bakgrunn</h2><div class="grid">
${printInfoRow('Eventyr', profileAdventureValue(pc))}${printInfoRow('Opphav', pc.origin)}${printInfoRow('Tidligere liv', pc.formerLife)}${printInfoRow('Mål', pc.goal)}${printInfoRow('Kontakt', pc.contact)}
</div></section>
<section><h2>Egenskaper</h2><div class="grid">${attrs}</div></section>
<section><h2>Ressurser</h2><div class="grid">${printInfoRow('Pust', `${pc.resources.pust}/${d.pustMax}`)}${printInfoRow('Blod', printBloodResourceValue(pc, d))}${bloodDeathMarks(pc) ? printInfoRow('Dødsmerker', `${bloodDeathMarks(pc)}/${bloodDeathClockMax(pc)}`) : ''}${printInfoRow('Skygge', `${pc.resources.skygge}/${Math.max(0, d.skyggeMax - toInt(pc.resources.closedShadow, 0))}`)}${printInfoRow('Erfaring', pc.xp || 0)}</div></section>
<section><h2>Ferdigheter</h2><div class="grid">${skills}</div></section>
<div class="two"><section><h2>Særpreg</h2><ul>${traitRows || '<li>Ingen</li>'}</ul></section><section><h2>Hemmeligheter</h2><ul>${secretRows || '<li>Ingen</li>'}</ul></section></div>
<section><h2>Utstyr</h2><table><thead><tr><th>Navn</th><th>Kategori</th><th>Antall</th><th>Last</th><th>Status</th></tr></thead><tbody>${gearRows || '<tr><td colspan="5">Ingen utstyr.</td></tr>'}</tbody></table></section>
<section><h2>Notater</h2><div class="box notes">${esc(pc.notes || '')}</div></section>
<section><h2>Journal</h2><ul>${journal || '<li>Ingen journal.</li>'}</ul></section>
</main></body></html>`;
  }

  function printInfoRow(label, value) {
    return `<div class="box"><b>${esc(label)}</b><span>${esc(value == null || value === '' ? '-' : value)}</span></div>`;
  }

  function printBloodResourceValue(pc, d) {
    const summary = bloodClockSummary(pc);
    if (summary.clocks.length > 1) {
      return `${summary.value}/${summary.max} (${summary.clocks.map((clock) => `${clock.value}/${clock.max}`).join(' | ')})`;
    }
    return `${pc.resources.blod}/${d.blodMax}`;
  }

  function clampResources(pc) {
    const d = Engine.derived(pc);
    pc.resources.pust = Math.max(0, Math.min(d.pustMax, toInt(pc.resources.pust, d.pustMax)));
    const clocks = normalizeBloodClocks(pc, d);
    if (clocks.length) {
      clocks.forEach((clock, index) => {
        clock.id = clean(clock.id || `blood-${index + 1}`);
        clock.label = cleanText(clock.label || bloodClockLabel(index));
        clock.max = Math.max(1, toInt(clock.max, 1));
        clock.value = Math.max(0, Math.min(clock.max, toInt(clock.value, clock.max)));
      });
      pc.resources.blod = bloodClockTotalValue(clocks);
    } else {
      pc.resources.blod = Math.max(0, Math.min(d.blodMax, toInt(pc.resources.blod, d.blodMax)));
    }
    pc.resources.skygge = Math.max(0, Math.min(d.skyggeMax, toInt(pc.resources.skygge, 0)));
    const deathMax = bloodDeathClockMax(pc, clocks);
    const deathClock = pc.resources.deathClock && typeof pc.resources.deathClock === 'object' ? pc.resources.deathClock : {};
    const deathValue = deathClock.value != null ? deathClock.value : pc.resources.deathMarks;
    const nextDeathMarks = pc.resources.blod > 0
      ? 0
      : Math.max(0, Math.min(deathMax, toInt(deathValue, 0)));
    pc.resources.deathMarks = nextDeathMarks;
    if (clocks.length || pc.resources.deathClock) {
      pc.resources.deathClock = { value: nextDeathMarks, max: deathMax };
    }
  }

  function carriedLoad(pc) {
    normalizeGear(pc);
    let total = 0;
    (pc.gear || []).forEach((item) => {
      if (!isGearCarried(pc, item)) return;
      total += gearItemLoad(item);
    });
    const capacity = Math.max(0, toInt(pc && pc.resources && pc.resources.pust, 0));
    return { total: Math.round(total * 100) / 100, capacity };
  }

  function gearRow(item) {
    const id = esc(item.instanceId);
    const meta = [item.category || '', item.price ? `Pris ${item.price}` : '', item.note || ''].filter(Boolean).join(' ? ');
    return `<tr>
      <td><input type="checkbox" data-gear-id="${id}" data-gear-field="carried"${item.carried ? ' checked' : ''}></td>
      <td><input type="checkbox" data-gear-id="${id}" data-gear-field="active"${item.active ? ' checked' : ''}></td>
      <td><input type="text" data-gear-id="${id}" data-gear-field="name" value="${esc(item.name)}"><small>${esc(meta)}</small></td>
      <td><input type="number" data-gear-id="${id}" data-gear-field="count" value="${esc(item.count || 1)}"></td>
      <td><input type="number" data-gear-id="${id}" data-gear-field="load" value="${esc(item.load || 0)}"></td>
      <td><input type="number" data-gear-id="${id}" data-gear-field="violence" value="${esc(item.violence || 0)}"></td>
      <td><input type="number" data-gear-id="${id}" data-gear-field="armor" value="${esc(item.armor || 0)}"></td>
      <td><button type="button" data-remove-gear="${id}">Fjern</button></td>
    </tr>`;
  }

  function gearCatalog() {
    return (Rules.gear || []).slice().sort((a, b) => clean(a.name).localeCompare(clean(b.name), 'no'));
  }

  function findGearCatalog(value) {
    const raw = clean(value);
    if (!raw) return null;
    const normalized = normalizeSearch(raw);
    return gearCatalog().find((item) => clean(item.id) === raw || normalizeSearch(item.name) === normalized) || null;
  }

  function gearItemFromCatalog(catalog, storageId) {
    return normalizeGearItem(Object.assign({}, catalog, {
      instanceId: uid('gear'),
      catalogId: catalog.id,
      count: 1,
      storageId,
      active: true,
      baseStats: baseGearStats(catalog)
    }), currentPc(), new Set((currentPc().gearStorages || []).map((storage) => storage.id)), 0);
  }

  function freeGearItem(name, storageId) {
    return normalizeGearItem({
      instanceId: uid('gear'),
      id: uid('custom'),
      name,
      category: 'Egendefinert',
      price: '',
      load: 1,
      count: 1,
      storageId,
      active: true,
      note: '',
      notes: '',
      auditStatus: 'custom',
      baseStats: {}
    }, currentPc(), new Set((currentPc().gearStorages || []).map((storage) => storage.id)), 0);
  }

  function baseGearStats(source) {
    if (!source || typeof source !== 'object') return {};
    const out = {};
    ['itemType', 'currencyKey', 'valueBits', 'price', 'load', 'loadText', 'loadApplicable', 'violence', 'armor', 'range', 'capacity', 'capacityText', 'ammoMax', 'availability', 'skillKey'].forEach((key) => {
      if (source[key] !== undefined && source[key] !== null && source[key] !== '') out[key] = source[key];
    });
    return out;
  }

  function gearOriginalHint(item, key) {
    const base = item && item.baseStats || {};
    if (base[key] === undefined || base[key] === null || base[key] === '') return '';
    const current = item && item[key];
    const changed = String(current == null ? '' : current) !== String(base[key]);
    return `<small class="t12-gear-original${changed ? ' changed' : ''}">Opprinnelig ${esc(base[key])}</small>`;
  }

  function firstStorageId(pc, carried) {
    const found = (pc.gearStorages || []).find((storage) => !!storage.carried === !!carried);
    return found && found.id;
  }

  function selectedGearStorageId(pc) {
    normalizeGear(pc);
    return pc._selectedGearStorageId || (pc.gearStorages[0] && pc.gearStorages[0].id) || 'baaret';
  }

  function selectedGearItem(pc) {
    normalizeGear(pc);
    const activeStorageId = selectedGearStorageId(pc);
    let item = (pc.gear || []).find((entry) => entry.instanceId === pc._selectedGearItemId);
    if (!item || item.storageId !== activeStorageId) {
      item = (pc.gear || []).find((entry) => entry.storageId === activeStorageId) || null;
      pc._selectedGearItemId = item ? item.instanceId : '';
    }
    return item;
  }

  function isStorageCarried(pc, storageId) {
    const storage = pc && Array.isArray(pc.gearStorages) ? pc.gearStorages.find((entry) => entry.id === storageId) : null;
    return !!(storage && storage.carried);
  }

  function isGearCarried(pc, item) {
    return !!(item && isStorageCarried(pc, item.storageId));
  }

  function normalizeGearSkillKey(value) {
    const wanted = normalizeSearch(value);
    if (!wanted) return '';
    const found = (Engine.SKILLS || []).find((skill) => normalizeSearch(skill.key) === wanted || normalizeSearch(skill.name) === wanted);
    return found ? found.key : '';
  }

  function inferGearSkillKey(source) {
    if (!source || typeof source !== 'object') return '';
    const text = normalizeSearch([
      source.name,
      source.category,
      Array.isArray(source.tags) ? source.tags.join(' ') : source.tags,
      source.note
    ].join(' '));
    const violence = toInt(source.violence, 0);
    if (violence > 0 || /\b(vapen|vapen|våpen|vaapen|sverd|spyd|okse|øks|aks|kniv|dolk|klubbe|bue|pil|skjold)\b/.test(text)) return 'strid';
    if (/\b(jakt|fangst|felle)\b/.test(text)) return 'jakt';
    if (/\b(verktøy|verktoy|hammer|smie|håndverk|haandverk|handverk)\b/.test(text)) return 'handverk';
    return '';
  }

  function gearSkillName(skillKey) {
    const skill = Engine.skillForKey ? Engine.skillForKey(skillKey) : (Engine.SKILLS || []).find((item) => item.key === skillKey);
    return skill && skill.name || '';
  }

  function gearSkillOptions(selected) {
    const chosen = normalizeGearSkillKey(selected);
    const options = ['<option value="">Ingen automatisk kobling</option>'].concat((Engine.SKILLS || []).map((skill) => {
      return `<option value="${esc(skill.key)}"${skill.key === chosen ? ' selected' : ''}>${esc(skill.name)}</option>`;
    }));
    return options.join('');
  }

  function isGearUsableForSkill(pc, item, skillKey) {
    const normalizedSkill = normalizeGearSkillKey(skillKey);
    return !!(item && item.active && !item.broken && isGearCarried(pc, item) && normalizeGearSkillKey(item.skillKey) === normalizedSkill);
  }

  function activeGearForSkill(pc, skillKey) {
    normalizeGear(pc);
    return (pc.gear || [])
      .filter((item) => isGearUsableForSkill(pc, item, skillKey))
      .sort((a, b) => clean(a.name).localeCompare(clean(b.name), 'no'));
  }

  function gearContextFromItem(item) {
    if (!item) return null;
    return {
      id: clean(item.instanceId || item.id || ''),
      name: clean(item.name || 'Utstyr'),
      skillKey: normalizeGearSkillKey(item.skillKey),
      violence: toInt(item.violence, 0),
      armor: toInt(item.armor, 0),
      range: clean(item.range || ''),
      capacity: toInt(item.capacity, 0),
      tags: Array.isArray(item.tags) ? item.tags.map(clean).filter(Boolean) : [],
      note: clean(item.note || '')
    };
  }

  function gearRollLabelPart(value) {
    return clean(value).replace(/[{}"\\]/g, '').replace(/;/g, ',').slice(0, 96);
  }

  function gearContextLabel(gear) {
    if (!gear || !gear.name) return '';
    const parts = [
      gearRollLabelPart(gear.name),
      gear.violence ? `Vold ${gear.violence}` : '',
      gear.armor ? `Vern ${gear.armor}` : '',
      gear.range ? `Rekkevidde ${gearRollLabelPart(gear.range)}` : '',
      gear.capacity ? `Kapasitet ${gear.capacity}` : ''
    ].filter(Boolean);
    return parts.length ? `{Utstyr: ${parts.join('; ')}}` : '';
  }

  function gearEffectSummary(gearOrItem) {
    const gear = gearOrItem && gearOrItem.name ? gearOrItem : gearContextFromItem(gearOrItem);
    if (!gear) return '';
    const parts = [
      gear.violence ? `Vold ${gear.violence}` : '',
      gear.armor ? `Vern ${gear.armor}` : '',
      gear.range ? `Rekkevidde ${gear.range}` : '',
      gear.capacity ? `Kapasitet ${gear.capacity}` : '',
      gear.note ? gear.note : ''
    ].filter(Boolean);
    return parts.length ? parts.join(' - ') : 'Ingen mekaniske verdier.';
  }

  function attachGearToPlan(plan, gear) {
    if (!plan || !gear) return plan;
    const context = gear.name ? gear : gearContextFromItem(gear);
    if (!context || !context.name) return plan;
    plan.gear = context;
    const suffix = gearContextLabel(context);
    if (suffix && !plan.label.includes(suffix)) {
      plan.label = `${plan.label} ${suffix}`;
      if (plan.totalDice && plan.difficultyName) {
        plan.hostExpression = `${plan.totalDice}d12"${plan.label} [${plan.difficultyName}]"`;
      }
    }
    return plan;
  }

  function decorateGearResult(result, plan) {
    if (!result || !plan || !plan.gear) return result;
    result.gear = Object.assign({}, plan.gear);
    const effect = gearEffectSummary(result.gear);
    if (!effect) return result;
    const line = result.success ? `${result.gear.name}: ${effect}` : `${result.gear.name}: ${effect} (ingen treffeffekt)`;
    result.detail = [result.detail, `Utstyr: ${line}`].filter(Boolean).join('\n');
    if (result.success) result.summary = `${result.summary} - ${line}`;
    return result;
  }

  function parseGearContextFromLabel(label) {
    const text = clean(label);
    const match = text.match(/\s*\{Utstyr:\s*([^}]*)\}\s*$/i);
    if (!match) return { label: text, gear: null };
    const rawParts = match[1].split(';').map((part) => clean(part)).filter(Boolean);
    const gear = {
      name: rawParts.shift() || 'Utstyr',
      violence: 0,
      armor: 0,
      range: '',
      capacity: 0,
      tags: [],
      note: ''
    };
    rawParts.forEach((part) => {
      const stat = part.match(/^(Vold|Vern|Rekkevidde|Kapasitet)\s+(.+)$/i);
      if (!stat) {
        gear.note = gear.note ? `${gear.note}; ${part}` : part;
        return;
      }
      const key = stat[1].toLowerCase();
      const value = clean(stat[2]);
      if (key === 'vold') gear.violence = toInt(value, 0);
      else if (key === 'vern') gear.armor = toInt(value, 0);
      else if (key === 'rekkevidde') gear.range = value;
      else if (key === 'kapasitet') gear.capacity = toInt(value, 0);
    });
    return { label: clean(text.slice(0, match.index)), gear };
  }

  function gearStorageName(pc, storageId) {
    const storage = pc && Array.isArray(pc.gearStorages) ? pc.gearStorages.find((entry) => entry.id === storageId) : null;
    return storage && storage.name || 'Ukjent lager';
  }

  function gearItemLoad(item) {
    const count = Math.max(0, toNumber(item && item.count, 1));
    return Math.round(Math.max(0, toNumber(item && item.load, 0)) * count * 100) / 100;
  }

  function gearUnitLoadLabel(item) {
    if (item && item.loadApplicable === false) return clean(item.loadText || '–');
    return formatGearNumber(item && item.load || 0);
  }

  function gearTotalLoadLabel(item) {
    if (item && item.loadApplicable === false) return clean(item.loadText || '–');
    return formatGearNumber(gearItemLoad(item));
  }

  function formatGearNumber(value) {
    const rounded = Math.round(toNumber(value, 0) * 100) / 100;
    return Number.isInteger(rounded) ? String(rounded) : String(rounded).replace(/0+$/, '').replace(/\.$/, '');
  }

  function resourceBox(name, value, max, path, kind) {
    const pct = max > 0 ? Math.max(0, Math.min(1, Number(value) / Number(max))) : 0;
    return `<div class="t12-resource ${kind || ''}">
      <b>${esc(name)}</b>
      ${path ? `<input type="number" data-path="${esc(path)}" value="${esc(value)}">` : `<strong>${esc(value)}</strong>`}
      <span>/ ${esc(max)}</span>
      <div class="t12-resource-ring" style="--fill:${pct}">${clock(value, max || 12, kind || 'resource')}</div>
    </div>`;
  }

  function resourceDialBox(name, value, max, path, kind) {
    const numericValue = Number(value) || 0;
    const numericMax = Math.max(1, Number(max) || 1);
    const resourceAction = name === 'Pust' ? ' data-resource-action="pust"' : '';
    return `<div class="t12-resource t12-resource-dial ${kind || ''}"${resourceAction}>
      <b>${esc(name)}</b>
      ${path ? `<input type="number" data-path="${esc(path)}" value="${esc(value)}">` : `<strong>${esc(value)}</strong>`}
      <span>/ ${esc(max)}</span>
      ${renderT12Dial({ type: 'resource', value: numericValue, max: numericMax, kind: kind || 'resource', label: name })}
    </div>`;
  }

  function skillClock(attr, skill) {
    let html = '<div class="t12-clock">';
    for (let i = 1; i <= 12; i += 1) {
      const cls = i === 12 ? 'midnight' : (i <= attr ? 'attr' : (i <= attr + skill ? 'skill' : 'miss'));
      html += `<i class="${cls}">${i}</i>`;
    }
    return html + '</div>';
  }

  function clock(value, max, kind) {
    const count = Math.max(0, Math.min(12, Math.round((Number(value) || 0) / Math.max(1, Number(max) || 12) * 12)));
    let html = '<div class="t12-clock mini">';
    for (let i = 1; i <= 12; i += 1) html += `<i class="${i <= count ? kind || 'on' : 'off'}">${i}</i>`;
    return html + '</div>';
  }

  function renderT12Dial(options) {
    const opts = options || {};
    const attrValue = Math.max(0, Math.min(11, toInt(opts.attrValue, 0)));
    const skillValue = Math.max(0, Math.min(11 - attrValue, toInt(opts.skillValue, 0)));
    const max = Math.max(1, Number(opts.max) || 12);
    const value = Math.max(0, Number(opts.value == null ? attrValue + skillValue : opts.value) || 0);
    const scaled = opts.type === 'resource' ? Math.max(0, Math.min(12, Math.round(value))) : 0;
    const initiativeValue = Math.max(0, Math.min(12, toInt(opts.initiativeValue == null ? value : opts.initiativeValue, 0)));
    const turnValue = Math.max(0, Math.min(12, toInt(opts.turnValue, 0)));
    const isShadowResource = opts.type === 'resource' && opts.resourceKey === 'skygge';
    const isBloodResource = opts.type === 'resource' && opts.resourceKey === 'blod';
    const deathMarks = isBloodResource
      ? Math.max(0, Math.min(12, Math.round(Number(opts.deathMarks) || 0), Math.round(max)))
      : 0;
    const shadowTotal = isShadowResource ? Math.max(0, Math.min(12, Math.round(Number(opts.totalMax) || max))) : 0;
    const shadowOpen = isShadowResource ? Math.max(0, Math.min(shadowTotal, Math.round(Number(opts.openMax) || 0))) : 0;
    const hasShadowLimit = isShadowResource && shadowOpen < 12;
    const shadowPatternId = hasShadowLimit ? `t12-shadow-hatch-${++dialPatternSeq}` : '';
    const shadowActivePatternId = hasShadowLimit ? `${shadowPatternId}-active` : '';
    const shadowDefs = hasShadowLimit ? `
      <defs>
        <pattern id="${shadowPatternId}" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(36)">
          <rect width="7" height="7" fill="#d3c093" opacity=".52"></rect>
          <path d="M 0 0 L 0 7" stroke="#1f160d" opacity=".88" stroke-width="2.2"></path>
          <path d="M 4 0 L 4 7" stroke="#fff1bd" opacity=".42" stroke-width="1"></path>
        </pattern>
        <pattern id="${shadowActivePatternId}" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(36)">
          <rect width="7" height="7" fill="#496c58" opacity=".95"></rect>
          <path d="M 0 0 L 0 7" stroke="#101411" opacity=".95" stroke-width="2.2"></path>
          <path d="M 4 0 L 4 7" stroke="#ead9a5" opacity=".58" stroke-width="1"></path>
        </pattern>
      </defs>` : '';
    const title = esc(opts.label || 'T12');
    const marker = state.rollMarker
      && opts.fieldKind === state.rollMarker.kind
      && opts.fieldKey === state.rollMarker.key
      ? state.rollMarker
      : null;
    let segments = '';
    for (let index = 0; index < 12; index += 1) {
      const sector = index + 1;
      let cls = 'empty';
      let segmentStyle = '';
      let segmentNote = '';
      if (opts.type === 'resource') {
        if (isBloodResource && deathMarks > 0 && sector <= deathMarks) {
          cls = 'death-mark';
          segmentNote = ' dødsmerke';
        } else if (isShadowResource && sector > shadowOpen) {
          const activeLimited = sector <= scaled;
          const closedByShadow = sector <= shadowTotal;
          cls = activeLimited
            ? `${opts.kind || 'resource'} shadow-limit shadow-limit-active shadow-closed shadow-closed-active`
            : 'shadow-limit shadow-closed';
          segmentStyle = ` style="fill:url(#${activeLimited ? shadowActivePatternId : shadowPatternId})"`;
          segmentNote = activeLimited
            ? (closedByShadow ? ' aktiv lukket grense' : ' aktiv over grense')
            : (closedByShadow ? ' lukket grense' : ' over skyggegrense');
        } else {
          cls = sector <= scaled ? (opts.kind || 'resource') : 'empty';
        }
      }
      else if (opts.type === 'initiative-order') cls = sector === initiativeValue ? 'initiative-position' : 'empty';
      else if (opts.type === 'initiative') cls = sector > attrValue && sector <= Math.min(12, attrValue + 6) ? 'initiative-range' : 'empty';
      else if (sector <= attrValue) cls = 'attr';
      else if (sector <= attrValue + skillValue) cls = 'skill';
      if (opts.type === 'initiative' && initiativeValue && sector === initiativeValue) cls += ' initiative-position';
      if (opts.type === 'initiative' && turnValue && sector === turnValue) cls += ' initiative-turn-position';
      if (sector === 12) cls += ' midnight';
      if (marker && marker.pending && (!marker.pendingSectors || marker.pendingSectors.includes(sector))) cls += ` roll-pending roll-pending-${sector}`;
      else if (marker && sector === marker.sector) cls += ` roll-marker roll-marker-${marker.status}${marker.blink ? ' roll-marker-blink' : ''}`;
      segments += `<path class="t12-dial-segment ${cls}" d="${dialSegmentPath(index)}"${segmentStyle} aria-label="${esc(`${title} sektor ${sector}${segmentNote}`)}"></path>`;
    }
    const svgAttrs = [
      `class="t12-dial t12-dial-${esc(opts.type || 'skill')}"`,
      'viewBox="0 0 100 100"',
      `aria-label="${title}"`
    ];
    if (opts.action) {
      svgAttrs.push(`data-action="${esc(opts.action)}"`);
      svgAttrs.push('role="button"');
      svgAttrs.push('tabindex="0"');
    }
    const hasOwnTooltip = !!(opts.tooltipTitle || opts.tooltipBody);
    if (hasOwnTooltip && opts.fieldKind) svgAttrs.push(`data-field-kind="${esc(opts.fieldKind)}"`);
    if (hasOwnTooltip && opts.fieldKey) svgAttrs.push(`data-field-key="${esc(opts.fieldKey)}"`);
    if (hasOwnTooltip && opts.tooltipTitle) svgAttrs.push(`data-tooltip-title="${esc(opts.tooltipTitle)}"`);
    if (hasOwnTooltip && opts.tooltipBody) svgAttrs.push(`data-tooltip-body="${esc(opts.tooltipBody)}"`);
    if (hasOwnTooltip && opts.tooltipRule) svgAttrs.push(`data-tooltip-rule="${esc(opts.tooltipRule)}"`);
    return `<svg ${svgAttrs.join(' ')}>
      ${shadowDefs}
      ${segments}
    </svg>`;
  }

  function dialSegmentPath(index) {
    const cx = 50;
    const cy = 50;
    const outer = 46;
    const gap = 1.2;
    const start = -90 + index * 30 + gap;
    const end = start + 30 - gap * 2;
    const a = polar(cx, cy, outer, start);
    const b = polar(cx, cy, outer, end);
    return `M ${cx} ${cy} L ${a.x} ${a.y} A ${outer} ${outer} 0 0 1 ${b.x} ${b.y} Z`;
  }

  function dialRingSegmentPath(index, count, outer, inner) {
    const cx = 50;
    const cy = 50;
    const safeCount = Math.max(1, toInt(count, 12));
    const gap = Math.min(1.6, 18 / safeCount);
    const step = 360 / safeCount;
    const start = -90 + index * step + gap;
    const end = -90 + (index + 1) * step - gap;
    const largeArc = end - start > 180 ? 1 : 0;
    const a = polar(cx, cy, outer, start);
    const b = polar(cx, cy, outer, end);
    const c = polar(cx, cy, inner, end);
    const d = polar(cx, cy, inner, start);
    return `M ${a.x} ${a.y} A ${outer} ${outer} 0 ${largeArc} 1 ${b.x} ${b.y} L ${c.x} ${c.y} A ${inner} ${inner} 0 ${largeArc} 0 ${d.x} ${d.y} Z`;
  }

  function polar(cx, cy, radius, angleDeg) {
    const angle = angleDeg * Math.PI / 180;
    return {
      x: Number((cx + radius * Math.cos(angle)).toFixed(3)),
      y: Number((cy + radius * Math.sin(angle)).toFixed(3))
    };
  }

  function inputField(label, path, value) {
    return `<label><span>${esc(label)}</span><input type="text" data-path="${esc(path)}" value="${esc(value)}"></label>`;
  }

  function numberField(label, path, value, min, max) {
    return `<label><span>${esc(label)}</span><input type="number" data-path="${esc(path)}" min="${min}" max="${max}" value="${esc(value)}"></label>`;
  }

  function readonlyBlock(label, value) {
    return `<div class="t12-readonly"><b>${esc(label)}</b><span>${esc(value || '-')}</span></div>`;
  }

  function recipientOptions() {
    const out = [{ value: 'SL', label: 'SL' }, { value: 'ALL', label: 'Alle' }];
    (state.players || []).forEach((player) => {
      const value = clean(player.login || player.username || player.session || player.name || player.id);
      if (value && !out.some((item) => item.value === value)) out.push({ value, label: clean(player.name || player.displayName || value) });
    });
    return out;
  }

  function privateRecipientOptions() {
    const out = [];
    (state.players || []).forEach((player) => {
      const value = clean(player.login || player.username || player.session || player.name || player.id);
      if (!value || value === 'SL' || value === 'ALL') return;
      const label = clean(player.name || player.displayName || player.username || player.login || value);
      if (!out.some((item) => item.value === value)) out.push({ value, label });
    });
    return out;
  }

  function recipientLabel(value) {
    const key = clean(value);
    const found = recipientOptions().find((item) => item.value === key) || privateRecipientOptions().find((item) => item.value === key);
    return found ? found.label : key;
  }

  function traitById(id) {
    return (Rules.traits || []).find((item) => item.id === id) || { id, name: legacyTraitLabel(id) };
  }

  function legacyTraitLabel(id) {
    if (id === 'svartlaert') return 'Svartl\u00e6rt';
    if (id === 'dodsmannens-venn') return 'D\u00f8dsmannens venn';
    return id;
  }

  function secretById(id) {
    return (Rules.secrets || []).find((item) => item.id === id) || { id, name: id };
  }

  function uniqueStrings(values) {
    const out = [];
    (values || []).forEach((value) => {
      const text = clean(value);
      if (text && !out.includes(text)) out.push(text);
    });
    return out;
  }

  function normalizeCustomList(values, prefix) {
    if (!Array.isArray(values)) return [];
    return values.map((item) => {
      if (typeof item === 'string') return { id: uid(prefix || 'custom'), name: clean(item), description: '', auditStatus: 'custom' };
      if (!item || typeof item !== 'object') return null;
      return {
        id: clean(item.id) || uid(prefix || 'custom'),
        name: clean(item.name || item.title || ''),
        description: clean(item.description || item.text || item.note || ''),
        auditStatus: clean(item.auditStatus || 'custom')
      };
    }).filter((item) => item && item.name);
  }

  function normalizeAvatar(avatar) {
    if (!avatar || typeof avatar !== 'object') return null;
    if (avatar.mimeType !== AVATAR_MIME_TYPE || !avatar.dataBase64) return null;
    const sizeBytes = toInt(avatar.sizeBytes, 0);
    const width = toInt(avatar.width, 0);
    const height = toInt(avatar.height, 0);
    if (sizeBytes > AVATAR_MAX_BYTES) return null;
    if (width > AVATAR_MAX_DIMENSION || height > AVATAR_MAX_DIMENSION) return null;
    return {
      name: clean(avatar.name || 'avatar.avif'),
      mimeType: AVATAR_MIME_TYPE,
      sizeBytes,
      width,
      height,
      dataBase64: clean(avatar.dataBase64)
    };
  }

  function markProfileDirty(message) {
    const pc = currentPc();
    if (pc) {
      pc.sync = Object.assign({ status: 'local', lastSentAt: '', lastAckAt: '', lastError: '' }, pc.sync || {});
      pc.sync.status = 'local';
      pc.sync.lastError = '';
    }
    if (message) state.syncStatus = message;
    persistSoon();
    schedulePlayerAutoSync(message || 'endring');
  }

  function setPath(obj, path, value) {
    const parts = String(path || '').split('.');
    let current = obj;
    for (let i = 0; i < parts.length - 1; i += 1) {
      current[parts[i]] = current[parts[i]] || {};
      current = current[parts[i]];
    }
    current[parts[parts.length - 1]] = value;
  }

  function toggleArray(arr, value, enabled) {
    const index = arr.indexOf(value);
    if (enabled && index < 0) arr.push(value);
    if (!enabled && index >= 0) arr.splice(index, 1);
    markProfileDirty('Valg oppdatert lokalt.');
    render();
  }

  function setStatus(text) {
    state.status = clean(text);
    if (els.status) els.status.textContent = state.status;
  }

  function setDiceStatus(html) {
    if (els.diceStatus) els.diceStatus.innerHTML = html || '';
  }

  function renderDiceBusy(plan) {
    return `<span class="t12-result-spinner" aria-label="${esc(`Venter på ${plan.label || 'slag'}`)}"></span>`;
  }

  function renderDiceTopResult(result) {
    if (!result || !result.ok) return '';
    if (result.type === 'raw') {
      const value = String(result.total);
      return `<span class="t12-raw-dice-result" aria-label="${esc(result.outcome || result.summary)}">${esc(value)}</span>`;
    }
    if (result.type === 'initiative') {
      return '<span class="t12-result-dot t12-result-dot-initiative" aria-label="Initiativ klart"></span>';
    }
    const status = result.criticalSuccess ? 'critical'
      : result.criticalFailure ? 'fumble'
        : result.success ? 'success'
          : 'failure';
      return `<span class="t12-result-dot t12-result-dot-${status}" aria-label="${esc(result.outcome)}"></span>`;
  }

  function renderInitiativePositionDial(value, label, extraClass) {
    const className = ['t12-initiative-dial', clean(extraClass)].filter(Boolean).join(' ');
    return `<span class="${esc(className)}">${renderT12Dial({ type: 'initiative-order', initiativeValue: toInt(value, 0), label: label || 'Initiativ' })}</span>`;
  }

  function renderResultPie(options) {
    const opts = options || {};
    const value = Math.max(1, Math.min(12, toInt(opts.value, 12)));
    let segments = '';
    for (let index = 0; index < 12; index += 1) {
      const sector = index + 1;
      const cls = sector === value ? `hit ${opts.status || 'result'}` : 'empty';
      segments += `<path class="t12-result-segment ${cls}" d="${dialSegmentPath(index)}"></path>`;
    }
    return `<svg class="t12-result-pie" viewBox="0 0 100 100" aria-label="Resultat sektor ${value}">${segments}</svg>`;
  }

  function showContextMenu(x, y, config) {
    closeContextMenu();
    hideFieldTooltip();
    hideBridgeTrayTooltip();
    clearFieldHover();
    lastContextPoint = { x: Number(x) || 12, y: Number(y) || 12 };
    const opts = Array.isArray(config) ? { sections: [{ items: config }] } : (config || {});
    const menu = document.createElement('div');
    menu.id = 't12-context-menu';
    menu.className = 't12-context-menu';
    menu.style.left = `${Math.max(4, Math.min(window.innerWidth - 220, x))}px`;
    menu.style.top = `${Math.max(4, Math.min(window.innerHeight - 120, y))}px`;
    let html = opts.title ? `<div class="t12-context-title">${esc(contextMenuText(opts.title))}</div>` : '';
    if (opts.bodyHtml) html += repairKnownEncodingDamage(opts.bodyHtml);
    (opts.sections || []).forEach((section) => {
      if (section.title) html += `<div class="t12-context-subtitle">${esc(contextMenuText(section.title))}</div>`;
      const items = section.items || [];
      if (!items.length && section.emptyText) html += `<div class="t12-context-empty">${esc(contextMenuText(section.emptyText))}</div>`;
      html += items.map(renderContextMenuItem).join('');
    });
    if (opts.actions && opts.actions.length) {
      html += `<div class="t12-context-actions">${opts.actions.map(renderContextMenuItem).join('')}</div>`;
    }
    menu.innerHTML = html;
    document.body.appendChild(menu);
    constrainContextMenu(menu);
  }

  function renderContextMenuItem(item) {
    const cls = [item.primary ? 'primary' : '', item.active ? 'active' : ''].filter(Boolean).join(' ');
    const classAttr = cls ? ` class="${esc(cls)}"` : '';
    const disabled = item.disabled ? ' disabled' : '';
    const detail = item.detail ? `<b>${esc(contextMenuText(item.detail))}</b>` : '';
    if (item.submenu && item.submenu.length) {
      const submenu = item.submenu.map(renderContextMenuItem).join('');
      const submenuClass = ['t12-context-submenu', item.active ? 'active' : '', item.open ? 'open' : ''].filter(Boolean).join(' ');
      return `<div class="${submenuClass}">
        <button type="button" class="t12-context-submenu-label" data-context-submenu-toggle="1"${disabled}>${esc(contextMenuText(item.label))}${detail}<span aria-hidden="true">\u203a</span></button>
        <div class="t12-context-submenu-items">${submenu}</div>
      </div>`;
    }
    return `<button type="button"${classAttr} data-context-action="${esc(item.action)}"${disabled}>${esc(contextMenuText(item.label))}${detail}</button>`;
  }

  function constrainContextMenu(menu) {
    const rect = menu.getBoundingClientRect();
    const left = Math.max(4, Math.min(window.innerWidth - rect.width - 4, rect.left));
    const top = Math.max(4, Math.min(window.innerHeight - rect.height - 4, rect.top));
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
  }

  function closeContextMenu() {
    const menu = byId('t12-context-menu');
    if (menu) menu.remove();
  }

  function byId(id) { return document.getElementById(id); }
  function clean(value) { return String(value == null ? '' : value).trim(); }
  function contextMenuText(value) { return repairKnownEncodingDamage(value); }
  function cleanText(value) {
    return repairKnownEncodingDamage(clean(value));
  }

  function repairKnownEncodingDamage(value) {
    return String(value == null ? '' : value)
      .replace(/\u00c3\u0085/g, '\u00c5')
      .replace(/\u00c3\u0086/g, '\u00c6')
      .replace(/\u00c3\u0098/g, '\u00d8')
      .replace(/\u00c3\u00a5/g, '\u00e5')
      .replace(/\u00c3\u00a6/g, '\u00e6')
      .replace(/\u00c3\u00b8/g, '\u00f8')
      .replace(/Sl[?]/g, 'Sl\u00e5')
      .replace(/sl[?]/g, 'sl\u00e5')
      .replace(/St[?]l/g, 'St\u00e5l')
      .replace(/st[?]l/g, 'st\u00e5l')
      .replace(/M[?]l/g, 'M\u00e5l')
      .replace(/m[?]l/g, 'm\u00e5l')
      .replace(/V[?]pen/g, 'V\u00e5pen')
      .replace(/v[?]pen/g, 'v\u00e5pen')
      .replace(/B[?]ret/g, 'B\u00e5ret')
      .replace(/b[?]ret/g, 'b\u00e5ret')
      .replace(/N[?]r/g, 'N\u00e6r')
      .replace(/n[?]r/g, 'n\u00e6r');
  }
  function normalizeSearch(value) {
    return repairKnownEncodingDamage(clean(value))
      .toLowerCase()
      .replace(/\u00e5/g, 'a')
      .replace(/\u00f8/g, 'o')
      .replace(/\u00e6/g, 'ae')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }
  function normalizedSearchTokens(value) {
    const normalized = normalizeSearch(value);
    return normalized ? normalized.split(/\s+/).filter(Boolean) : [];
  }
  function fuzzySearchDistanceLimit(token) {
    const length = clean(token).length;
    if (length <= 2) return 0;
    if (length <= 5) return 1;
    if (length <= 8) return 2;
    return 3;
  }
  function boundedLevenshtein(a, b, maxDistance) {
    const left = String(a || '');
    const right = String(b || '');
    if (left === right) return 0;
    if (Math.abs(left.length - right.length) > maxDistance) return maxDistance + 1;
    let previous = Array.from({ length: right.length + 1 }, (_value, index) => index);
    for (let i = 1; i <= left.length; i += 1) {
      const current = [i];
      let rowMin = current[0];
      for (let j = 1; j <= right.length; j += 1) {
        const cost = left[i - 1] === right[j - 1] ? 0 : 1;
        const distance = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost);
        current[j] = distance;
        rowMin = Math.min(rowMin, distance);
      }
      if (rowMin > maxDistance) return maxDistance + 1;
      previous = current;
    }
    return previous[right.length];
  }
  function fuzzySearchScore(query, haystack) {
    const normalizedQuery = normalizeSearch(query);
    if (!normalizedQuery) return 0;
    const normalizedHaystack = normalizeSearch(haystack);
    if (!normalizedHaystack) return Number.POSITIVE_INFINITY;
    if (normalizedHaystack === normalizedQuery) return 0;
    if (normalizedHaystack.startsWith(normalizedQuery)) return 1;
    if (normalizedHaystack.includes(normalizedQuery)) return 2;
    const queryTokens = normalizedSearchTokens(normalizedQuery);
    const hayTokens = normalizedSearchTokens(normalizedHaystack);
    let score = 0;
    for (const queryToken of queryTokens) {
      let tokenScore = Number.POSITIVE_INFINITY;
      for (const hayToken of hayTokens) {
        if (hayToken === queryToken) {
          tokenScore = 0;
          break;
        }
        if (hayToken.startsWith(queryToken) || hayToken.includes(queryToken)) {
          tokenScore = Math.min(tokenScore, 1);
          continue;
        }
        const limit = fuzzySearchDistanceLimit(queryToken);
        if (limit > 0) {
          const distance = boundedLevenshtein(queryToken, hayToken, limit);
          if (distance <= limit) tokenScore = Math.min(tokenScore, 2 + distance);
        }
      }
      if (!Number.isFinite(tokenScore)) return Number.POSITIVE_INFINITY;
      score += tokenScore;
    }
    return 3 + score;
  }
  function fuzzySearchMatches(query, haystack) {
    return Number.isFinite(fuzzySearchScore(query, haystack));
  }
  function removeFirstNormalizedWord(source, normalizedWord) {
    let removed = false;
    return clean(String(source || '').split(/(\s+)/).filter((part) => {
      if (removed || !clean(part)) return true;
      if (normalizeSearch(part) !== normalizedWord) return true;
      removed = true;
      return false;
    }).join(' '));
  }
  function escapeRegExp(value) { return String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function classToken(value) { return clean(value).toLowerCase().replace(/[^a-z0-9_-]+/g, '-'); }
  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
  function toInt(value, fallback) {
    const parsed = parseInt(value, 10);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  function toNumber(value, fallback) {
    const parsed = Number(String(value == null ? '' : value).replace(',', '.'));
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  function slug(value) {
    return normalizeSearch(value).replace(/\s+/g, '-').replace(/^-+|-+$/g, '');
  }
  function uid(prefix) { return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`; }
  function nowText() { return new Date().toLocaleString('no-NO'); }
  function formatPct(value) { return `${Math.round(value)}%`; }
  function formatSigned(value) {
    const numeric = Number(value) || 0;
    return numeric >= 0 ? `+${numeric}` : String(numeric);
  }
  function safeFile(value) { return clean(value || 'hyborisk-t12').replace(/[^\w\u00c0-\u024f.-]+/g, '_').slice(0, 80); }
  function stripJsonBom(text) { return String(text || '').replace(/^\uFEFF/, '').trim(); }
  function looksLikeJsonText(text) {
    const trimmed = stripJsonBom(text);
    return trimmed.startsWith('{') || trimmed.startsWith('[');
  }
  function fileDialogResultLabel(result) {
    if (!result) return 'fil';
    return clean(result.path || result.filename || result.name || result.dest || result.source || 'fil');
  }
  function base64ToUint8Array(base64) {
    const binary = atob(base64 || '');
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }
  function arrayBufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer || new ArrayBuffer(0));
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      const chunk = bytes.subarray(i, i + chunkSize);
      binary += String.fromCharCode.apply(null, Array.from(chunk));
    }
    return btoa(binary);
  }
  if (window.__SKOKK_T12_TEST_HOOKS__) {
    window.SkokkT12TestHooks = {
      state,
      normalizeProfile,
      loadStorageContext,
      setGearStorageCarried,
      carriedLoad,
      handleContextActionV2,
      repairKnownEncodingDamage,
      normalizeSearch,
      fuzzySearchMatches,
      fuzzySearchScore,
      buildCommandPaletteItems,
      buildDiceAutocompleteItems,
      resolveDiceInputRoll,
      looksLikeRawDiceInput,
      rawDiceNumericResult,
      rawDiceResult,
      rollRawViaHost,
      fieldIcon,
      logFieldIconKey,
      filterRuleArticles,
      backupProfile,
      readBackups,
      boundedLocalBackups,
      migrateBrowserBackupsToVfs,
      buildRemoteBackupPayload,
      computeRemoteBackupContentHash,
      normalizeRemoteBackupSettings,
      startRemoteBackupScheduler,
      stopRemoteBackupScheduler,
      runScheduledRemoteBackup,
      takeRemoteBackupNow,
      refreshRemoteBackups,
      developmentTargets,
      developmentCostForTarget,
      queueDevelopmentImprovement,
      cancelDevelopmentImprovement,
      confirmDevelopmentImprovement,
      applyDevelopmentImprovement,
      awardBonusXp,
      loadUserInfo,
      isKeeperUserInfo,
      isVerifiedGameGmUserInfo,
      canControlInitiative,
      initiativeControllerLogin,
      normalizeInitiativeTracker,
      normalizeInitiativeEntry,
      initiativeTurnInfo,
      initiativeNextEntry,
      sortInitiativeEntries,
      stepInitiativeTracker,
      initiativeTrackerFromConflict,
      initiativeRollPayloadFromResult,
      applyInitiativeRollPayload,
      renderInitiativeAndTurnBox,
      requestInitiativeTrackerFromGm,
      publishInitiativeTracker,
      stepInitiative,
      diceBroadcastSourceName,
      diceBroadcastDisplayName,
      markRollExpressionWithCharacter,
      stripRollCharacterMarker,
      diceBroadcastMarkedCharacterName,
      parseBroadcastInitiative,
      parseBroadcastT12Result,
      skokkMapTokenStatusSignature,
      skokkMapTokenStatusRequestId,
      buildSkokkMapTokenStatusPayload,
      broadcastQuotedLabel,
      broadcastT12PlanFromLabel,
      currentShadowLimit,
      bloodDeathMarks,
      bloodDeathClockMax,
      bloodClockSummary,
      hasMultipleBloodClocks,
      setResourceValue,
      adjustResource,
      applyForcedPustLoss,
      setDeathMarks,
      adjustDeathMarks,
      prepareShadowLimitRoll,
      prepareResourceLimitRoll,
      parseGearContextFromLabel,
      gearContextLabel,
      decorateGearResult,
      gearCatalogLabel,
      equipmentCatalogMeta,
      finalViolence,
      isBlowpipeGear,
      catalogGearStatValue,
      normalizeGearItem,
      gearUnitLoadLabel,
      gearTotalLoadLabel,
      currencyCatalog,
      valuableTypeCatalog,
      formatMoneyBits,
      parseMoneyValue,
      startCapitalBits,
      startCapitalLabel,
      applyStartCapital,
      normalizeStartCapital,
      storageWealth,
      currencyBreakdown,
      valuableBreakdown,
      payFromStorage,
      addCurrencyToStorage,
      addCurrencyBitsToStorage,
      gearTransactionConfig,
      applyGearTransactionToProfile,
      ensureJournal,
      normalizeJournalEntry,
      journalUsage,
      journalFilteredEntries,
      canReadSyncedPlayerJournals,
      journalDraftFromEntry,
      ensureJournalDraft,
      updateJournalDraftFromControl,
      renderJournalComposer,
      profileForRelay,
      broadcastDiceValues,
      handleDiceBroadcast,
      renderLogOutcome,
      logVisibleSummary,
      logInitiativeTotal,
      initiativeEntryById,
      applyRemoteInitiativeTracker,
      initiativeButtonContextMenuConfig,
      buildSkokkInitiativeMapOverlayPayload,
      buildSkokkInitiativeMapOverlayRemovePayload,
      skokkMapOverlayActionAllowed,
      skokkMapOverlayCoordinatorOwnsLease,
      claimSkokkMapOverlayAction,
      relaySenderMatchesClaimedLogin,
      replaceInitiativeEntriesFromMap,
      handleSkokkMapOverlayAction,
      AdventureClocks,
      canManageAdventureClocks,
      normalizeAdventureClockStore,
      adventureClockStatePath,
      adventureClockAssetDownloadUrl,
      migrateAdventureClockGraphicsToPublicStorage,
      loadAdventureClockState,
      flushAdventureClockSave,
      createAdventureClock,
      duplicateAdventureClock,
      mutateAdventureClock,
      adjustAdventureClock,
      resetAdventureClock,
      buildAdventureClockMapOverlayPayload,
      adventureClockActionWasHandled,
      handleAdventureClockMapAction,
      renderAdventureClocksPane,
      scheduleSkokkInitiativeMapOverlay,
      setSkokkMapInitiativeClockEnabled,
      isSkokkMapInitiativeClockEnabled,
      isSkokkMapInitiativeClockLive,
      skokkMapResourceTier,
      skokkMapDeathClockTier,
      skokkMapTokenStatusNameCandidates,
      skokkMapTokenStatusActiveConditionKey,
      buildSkokkMapTokenStatusVariantDefinitions,
      buildSkokkMapTokenStatusPayload,
      scheduleSkokkMapTokenStatusSync,
      handleHostResume: handleSkokkHostResume,
      isOwnInitiativeEntry,
      clearInitiatives,
      rollSourceName,
      parseImportedProfile,
      importProfileFromText,
      parseFetchedSheetPayload,
      profileFromFetchedSheet,
      mergeFetchedSheetsIntoProfiles,
      sheetSyncPayload,
      sendSheetSyncToGm,
      syncSheet,
      getSheetSyncRunState: () => ({
        manualInFlight: !!manualSheetSyncInFlight,
        autoInFlight: !!playerAutoSyncInFlight,
        autoQueued: playerAutoSyncQueued
      }),
      schedulePlayerAutoSync,
      flushPlayerAutoSync,
      autoSyncCurrentSheet,
      privateProfilePayload,
      sendPrivateProfileToPlayer,
      handleSheetSyncRelay,
      receivePrivatePayload,
      importPrivateProfilePayload,
      parseImportedSlGroups,
      importSlGroupsFromText,
      parseImportedSlpFormularPackage,
      importSlpProfilesFromPackage,
      readProfileImportText,
      slpProfileImportKey,
      profileAdventureValue,
      profileAdventureOptions,
      profilesForAdventureFilter,
      ensureActiveProfileAdventureFilter,
      renderAbilities
    };
  }
  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 500);
  }
  function download(filename, text) {
    const blob = new Blob([text], { type: 'application/json' });
    downloadBlob(blob, filename);
  }
})();
