(function () {
  'use strict';

  var APP_ID = 'vellum-editor';
  var APP_VERSION = '2.12.0';
  var MAX_TEXT_BYTES = 1024 * 1024;
  var MAX_ODT_BYTES = 12 * 1024 * 1024;
  var MAX_INDEX_FILES = 1200;
  var MAX_SYMBOL_TEXT_BYTES = 768 * 1024;
  var AUTOSAVE_DELAY = 1200;
  var MANIFEST_MARKER_OWNER = 'vellum-editor-manifest';
  var WRITING_MARKER_OWNER = 'vellum-editor-writing';
  var ODT_MIME = 'application/vnd.oasis.opendocument.text';
  var ODT_UNSUPPORTED_WARNING = 'This ODT contains advanced LibreOffice features. VellumOS Editor 2.12 saves a compatible subset: text, headings, lists, paragraph styles, page layout, headers/footers, footnotes, images and simple tables.';
  var DOCUMENT_DEFAULT_FONT = 'Arial';
  var DOCUMENT_DEFAULT_FONT_SIZE = '12';
  var DOCUMENT_DEFAULT_FONT_UNIT = 'pt';
  var DOCUMENT_FONT_RECENT_LIMIT = 10;
  var DOCUMENT_HISTORY_LIMIT = 80;
  var DOCUMENT_PAGE_SIZES_MM = {
    A4: { width: 210, height: 297 },
    Letter: { width: 215.9, height: 279.4 }
  };
  var DEFAULT_DOCUMENT_SETTINGS = {
    pageSize: 'A4',
    orientation: 'portrait',
    marginsMm: { top: 20, right: 20, bottom: 20, left: 20 },
    zoom: 1,
    columns: 1,
    headerText: '',
    footerText: ''
  };
  var DOCUMENT_STYLE_DEFS = {
    P: { label: 'Normal', tag: 'p', className: '', css: '' },
    TITLE: { label: 'Title', tag: 'p', className: 'doc-title', css: 'font-size:24pt;font-weight:bold;line-height:1.15;margin-bottom:14pt' },
    H1: { label: 'Heading 1', tag: 'h1', className: '', css: 'font-size:20pt;font-weight:bold;line-height:1.2;margin-top:18pt;margin-bottom:8pt' },
    H2: { label: 'Heading 2', tag: 'h2', className: '', css: 'font-size:16pt;font-weight:bold;line-height:1.25;margin-top:14pt;margin-bottom:6pt' },
    H3: { label: 'Heading 3', tag: 'h3', className: '', css: 'font-size:13pt;font-weight:bold;line-height:1.25;margin-top:12pt;margin-bottom:5pt' },
    QUOTE: { label: 'Quote', tag: 'blockquote', className: 'doc-quote', css: 'margin-left:18pt;color:#31404d' },
    CODE: { label: 'Code', tag: 'pre', className: 'doc-code', css: 'font-family:Consolas;font-size:10pt' },
    CAPTION: { label: 'Caption', tag: 'p', className: 'doc-caption', css: 'font-size:10pt;text-align:center;color:#4d5b66' }
  };
  var DOCUMENT_TEMPLATES = {
    blank: {
      label: 'Blank',
      html: '<p><br></p>'
    },
    session: {
      label: 'Session Notes',
      html: '<p class="doc-title">Session Notes</p><h1>Summary</h1><p><br></p><h2>Scenes</h2><ul><li><p><br></p></li></ul><h2>NPCs</h2><p><br></p><h2>Loose Ends</h2><p><br></p>'
    },
    handout: {
      label: 'Handout',
      html: '<p class="doc-title">Handout Title</p><p><br></p><blockquote class="doc-quote"><p>Read-aloud text or discovered note.</p></blockquote><p><br></p>'
    },
    rules: {
      label: 'Rules Doc',
      html: '<p class="doc-title">Rules Reference</p><h1>Rule</h1><p><br></p><h2>Examples</h2><ul><li><p><br></p></li></ul>'
    },
    letter: {
      label: 'Letter',
      html: '<p style="text-align:right">Date</p><p><br></p><p>Dear recipient,</p><p><br></p><p>Sincerely,</p>'
    },
    npc: {
      label: 'NPC Sheet',
      html: '<p class="doc-title">NPC Name</p><h1>Role</h1><p><br></p><h2>Appearance</h2><p><br></p><h2>Motivation</h2><p><br></p><h2>Notes</h2><p><br></p>'
    }
  };
  var DOCUMENT_FALLBACK_FONTS = [
    'Arial', 'Segoe UI', 'Calibri', 'Cambria', 'Candara', 'Consolas',
    'Courier New', 'Georgia', 'Times New Roman', 'Trebuchet MS', 'Verdana',
    'Tahoma', 'Garamond', 'Palatino Linotype', 'Noto Sans', 'Noto Serif',
    'system-ui', 'sans-serif', 'serif', 'monospace'
  ];

  var KEYS = {
    settings: 'vellum-editor.settings',
    recents: 'vellum-editor.recents',
    dictionary: 'vellum-editor.dictionary',
    writing: 'vellum-editor.writing.v2',
    ignored: 'vellum-editor.dictionary.ignored.v2',
    workspace: 'vellum-editor.workspace.v2',
    tabs: 'vellum-editor.tabs.v2',
    drafts: 'vellum-editor.drafts.v2',
    ui: 'vellum-editor.ui.v2'
  };

  var LANGUAGE_DEFS = [
    { id: 'plaintext', label: 'Text', monaco: 'plaintext', mime: 'text/plain', extensions: ['.txt', '.text'] },
    { id: 'markdown', label: 'Markdown', monaco: 'markdown', mime: 'text/markdown', extensions: ['.md', '.markdown'] },
    { id: 'json', label: 'JSON', monaco: 'json', mime: 'application/json', extensions: ['.json'] },
    { id: 'javascript', label: 'JavaScript', monaco: 'javascript', mime: 'application/javascript', extensions: ['.js', '.mjs', '.cjs', '.jsx'] },
    { id: 'typescript', label: 'TypeScript', monaco: 'typescript', mime: 'application/typescript', extensions: ['.ts', '.tsx'] },
    { id: 'css', label: 'CSS', monaco: 'css', mime: 'text/css', extensions: ['.css'] },
    { id: 'html', label: 'HTML', monaco: 'html', mime: 'text/html', extensions: ['.html', '.htm'] },
    { id: 'xml', label: 'XML', monaco: 'xml', mime: 'application/xml', extensions: ['.xml'] },
    { id: 'yaml', label: 'YAML', monaco: 'yaml', mime: 'text/yaml', extensions: ['.yaml', '.yml'] },
    { id: 'csv', label: 'CSV', monaco: 'plaintext', mime: 'text/csv', extensions: ['.csv'] },
    { id: 'log', label: 'Log', monaco: 'plaintext', mime: 'text/plain', extensions: ['.log'] },
    { id: 'python', label: 'Python', monaco: 'python', mime: 'text/x-python', extensions: ['.py', '.pyw'] },
    { id: 'powershell', label: 'PowerShell', monaco: 'powershell', mime: 'text/x-powershell', extensions: ['.ps1', '.psm1', '.psd1'] },
    { id: 'shell', label: 'Shell', monaco: 'shell', mime: 'text/x-shellscript', extensions: ['.sh', '.bash', '.zsh', '.fish'] },
    { id: 'sql', label: 'SQL', monaco: 'sql', mime: 'application/sql', extensions: ['.sql'] },
    { id: 'php', label: 'PHP', monaco: 'php', mime: 'application/x-php', extensions: ['.php', '.phtml'] },
    { id: 'lua', label: 'Lua', monaco: 'lua', mime: 'text/x-lua', extensions: ['.lua'] },
    { id: 'rust', label: 'Rust', monaco: 'rust', mime: 'text/x-rustsrc', extensions: ['.rs'] },
    { id: 'go', label: 'Go', monaco: 'go', mime: 'text/x-go', extensions: ['.go'] },
    { id: 'java', label: 'Java', monaco: 'java', mime: 'text/x-java-source', extensions: ['.java'] },
    { id: 'csharp', label: 'C#', monaco: 'csharp', mime: 'text/x-csharp', extensions: ['.cs'] },
    { id: 'cpp', label: 'C/C++', monaco: 'cpp', mime: 'text/x-c++src', extensions: ['.c', '.h', '.cc', '.hh', '.cpp', '.hpp', '.cxx', '.hxx'] },
    { id: 'ruby', label: 'Ruby', monaco: 'ruby', mime: 'text/x-ruby', extensions: ['.rb', '.rake'] },
    { id: 'dockerfile', label: 'Dockerfile', monaco: 'dockerfile', mime: 'text/x-dockerfile', extensions: ['.dockerfile'], filenames: ['dockerfile'] },
    { id: 'ini', label: 'INI', monaco: 'ini', mime: 'text/plain', extensions: ['.ini', '.env', '.properties', '.conf'] },
    { id: 'odt', label: 'ODT Document', monaco: 'plaintext', mime: ODT_MIME, extensions: ['.odt'] }
  ];

  var LANGUAGE_BY_ID = buildLanguageDefMap();
  var EXT_LANG = buildExtensionLanguageMap();
  var FILENAME_LANG = buildFilenameLanguageMap();
  var LANGUAGE_LABELS = buildLanguageLabelMap();
  var MIME_BY_LANG = buildLanguageMimeMap();

  var MANIFEST_FIELD_DOCS = {
    id: 'Stable app id used by VellumOS to identify the installed app.',
    name: 'Human readable app name shown in VellumOS.',
    icon: 'App icon path, normally relative to the manifest or app package.',
    iconName: 'System icon fallback name used when the icon path is unavailable.',
    url: 'Entry HTML file for the hosted app.',
    version: 'App version shown by the app store and installer.',
    description: 'Short description shown in the app store.',
    categories: 'App store categories, for example utility or developer.',
    fileTypes: 'File extensions this app can open from File Manager.',
    permissions: 'Legacy permission list for the app.',
    package: 'Package metadata used by VellumOS when installing the app.',
    baseUrl: 'Base URL used when resolving package.files.',
    files: 'Explicit list of files included in the app package.',
    security: 'Isolated runtime security policy.',
    tier: 'Security tier, normally isolated for packaged apps.',
    network: 'Network access policy. The editor normally stays local; document mode may allowlist font hosts.',
    mode: 'Network mode, normally deny or allowlist for offline-first apps.',
    allowlist: 'Network allowlist used for opt-in document fonts or app resources.',
    windowPrefs: 'Preferred initial window size.',
    minSize: 'Minimum usable window size.',
    width: 'Width in pixels.',
    height: 'Height in pixels.'
  };

  var MANIFEST_KEYS = [
    'id', 'name', 'icon', 'iconName', 'url', 'version', 'description', 'author',
    'license', 'categories', 'fileTypes', 'permissions', 'package', 'security',
    'windowPrefs', 'minSize'
  ];

  var MANIFEST_NESTED_KEYS = [
    'baseUrl', 'files', 'tier', 'permissions', 'network', 'mode', 'allowlist',
    'width', 'height'
  ];

  var SNIPPETS = {
    json: [
      { label: 'object', insertText: '{\n  "$1": "$2"\n}', detail: 'JSON object' },
      { label: 'array', insertText: '[\n  $1\n]', detail: 'JSON array' }
    ],
    markdown: [
      { label: 'heading', insertText: '# $1', detail: 'Heading' },
      { label: 'link', insertText: '[$1]($2)', detail: 'Link' },
      { label: 'codeblock', insertText: '```$1\n$2\n```', detail: 'Code block' }
    ],
    html: [
      { label: 'html5', insertText: '<!doctype html>\n<html>\n<head>\n  <meta charset="utf-8">\n  <title>$1</title>\n</head>\n<body>\n  $2\n</body>\n</html>', detail: 'HTML document' },
      { label: 'script', insertText: '<script>\n$1\n</script>', detail: 'Script tag' }
    ],
    css: [
      { label: 'rule', insertText: '$1 {\n  $2: $3;\n}', detail: 'CSS rule' },
      { label: 'media', insertText: '@media ($1) {\n  $2\n}', detail: 'Media query' }
    ],
    javascript: [
      { label: 'function', insertText: 'function $1($2) {\n  $3\n}', detail: 'Function' },
      { label: 'async function', insertText: 'async function $1($2) {\n  $3\n}', detail: 'Async function' }
    ],
    typescript: [
      { label: 'interface', insertText: 'interface $1 {\n  $2: $3;\n}', detail: 'TypeScript interface' },
      { label: 'type', insertText: 'type $1 = $2;', detail: 'Type alias' },
      { label: 'async function', insertText: 'async function $1($2): Promise<$3> {\n  $4\n}', detail: 'Async function' }
    ],
    python: [
      { label: 'def', insertText: 'def $1($2):\n    $3', detail: 'Python function' },
      { label: 'class', insertText: 'class $1:\n    def __init__(self$2):\n        $3', detail: 'Python class' }
    ],
    powershell: [
      { label: 'function', insertText: 'function $1 {\n    param($2)\n    $3\n}', detail: 'PowerShell function' },
      { label: 'param', insertText: 'param(\n    $1\n)', detail: 'PowerShell param block' }
    ],
    shell: [
      { label: 'function', insertText: '$1() {\n  $2\n}', detail: 'Shell function' },
      { label: 'if', insertText: 'if [ $1 ]; then\n  $2\nfi', detail: 'Shell if block' }
    ],
    sql: [
      { label: 'select', insertText: 'SELECT $1\nFROM $2\nWHERE $3;', detail: 'SQL select' },
      { label: 'create table', insertText: 'CREATE TABLE $1 (\n  $2\n);', detail: 'SQL create table' }
    ],
    php: [
      { label: 'function', insertText: 'function $1($2) {\n    $3\n}', detail: 'PHP function' },
      { label: 'class', insertText: 'class $1 {\n    $2\n}', detail: 'PHP class' }
    ],
    lua: [
      { label: 'function', insertText: 'function $1($2)\n  $3\nend', detail: 'Lua function' },
      { label: 'local function', insertText: 'local function $1($2)\n  $3\nend', detail: 'Lua local function' }
    ],
    rust: [
      { label: 'fn', insertText: 'fn $1($2) {\n    $3\n}', detail: 'Rust function' },
      { label: 'struct', insertText: 'struct $1 {\n    $2\n}', detail: 'Rust struct' }
    ],
    go: [
      { label: 'func', insertText: 'func $1($2) $3 {\n    $4\n}', detail: 'Go function' },
      { label: 'struct', insertText: 'type $1 struct {\n    $2\n}', detail: 'Go struct' }
    ],
    java: [
      { label: 'class', insertText: 'class $1 {\n    $2\n}', detail: 'Java class' },
      { label: 'method', insertText: '$1 $2($3) {\n    $4\n}', detail: 'Java method' }
    ],
    csharp: [
      { label: 'class', insertText: 'class $1\n{\n    $2\n}', detail: 'C# class' },
      { label: 'method', insertText: '$1 $2($3)\n{\n    $4\n}', detail: 'C# method' }
    ],
    cpp: [
      { label: 'function', insertText: '$1 $2($3) {\n  $4\n}', detail: 'C/C++ function' },
      { label: 'struct', insertText: 'struct $1 {\n  $2\n};', detail: 'C/C++ struct' }
    ],
    ruby: [
      { label: 'def', insertText: 'def $1($2)\n  $3\nend', detail: 'Ruby method' },
      { label: 'class', insertText: 'class $1\n  $2\nend', detail: 'Ruby class' }
    ],
    dockerfile: [
      { label: 'FROM', insertText: 'FROM $1', detail: 'Docker base image' },
      { label: 'RUN', insertText: 'RUN $1', detail: 'Docker run command' }
    ],
    ini: [
      { label: 'section', insertText: '[$1]\n$2=$3', detail: 'INI section' }
    ]
  };

  var els = {};
  var sdk = null;
  var tabSeq = 1;
  var saveSessionTimer = 0;
  var autosaveTimer = 0;
  var searchAbort = 0;
  var writingTimer = 0;
  var synonymTimer = 0;
  var synonymInputTimer = 0;
  var brotliModulePromise = null;

  var state = {
    monaco: null,
    adapter: null,
    monacoFailed: false,
    workspaceRoot: '',
    treeCache: Object.create(null),
    treeLoading: Object.create(null),
    treeErrors: Object.create(null),
    expanded: Object.create(null),
    selectedTreeEntry: null,
    treeContextEntry: null,
    lastContextMenu: null,
    openingPaths: Object.create(null),
    workspaceIndex: [],
    commands: Object.create(null),
    commandList: [],
    quickMode: 'open',
    navigation: {
      back: [],
      forward: [],
      last: null,
      suppress: false
    },
    editorProblems: [],
    problemSeq: 1,
    project: {
      info: null,
      problems: [],
      syncPreview: null,
      validating: false
    },
    diffEditor: null,
    diffOriginalModel: null,
    diffTabId: '',
    diffOriginalOverride: null,
    diffSummaryOverride: '',
    tabs: [],
    activeTabId: '',
    recents: [],
    drafts: Object.create(null),
    dictionary: [],
    writing: {
      panelOpen: false,
      activeIssues: [],
      dictionaries: Object.create(null),
      dictionaryLists: Object.create(null),
      dictionaryBuckets: Object.create(null),
      dictionaryPromises: Object.create(null),
      synonymMaps: Object.create(null),
      synonymPromises: Object.create(null),
      synonymWord: '',
      commands: Object.create(null)
    },
    ignored: {
      documents: Object.create(null),
      session: Object.create(null)
    },
    pendingClose: false,
    lastAutosaveAt: 0,
    pathModalResolve: null,
    confirmModalResolve: null,
    conflictModalResolve: null,
    documentObject: {
      node: null,
      kind: '',
      cell: null,
      resizing: null
    },
    ui: {
      treeFilter: '',
      treeType: 'all',
      problemsOpen: false,
      lastWorkspaceSearch: '',
      lastQuickQuery: '',
      lastCommandQuery: '',
      sidebarHidden: false,
      activeSidePanel: '',
      projectValidationCache: Object.create(null),
      projectSyncFilter: 'all',
      loadedGoogleDocumentFonts: Object.create(null),
      documentToolbarExpanded: false,
      selectedDocumentHeadingId: '',
      documentObjectLockRatio: true
    },
    settings: {
      profile: 'code',
      writingLanguage: 'nb',
      softWrap: true,
      spellcheck: true,
      readableFont: false,
      focusLine: true,
      lineHeight: 20,
      autosave: false,
      documentFontFamily: DOCUMENT_DEFAULT_FONT,
      documentFontSize: DOCUMENT_DEFAULT_FONT_SIZE,
      documentFontSizeUnit: DOCUMENT_DEFAULT_FONT_UNIT,
      recentDocumentFonts: []
    }
  };

  document.addEventListener('DOMContentLoaded', init);

  async function init() {
    collectElements();
    populateLanguageControls();
    initSdk();
    registerEditorCommands();
    bindUi();
    await loadPersistentState();
    populateDocumentFontControls();
    renderMenus();
    renderSettings();
    renderWorkspace();
    try {
      state.monaco = await loadMonaco();
      state.adapter = createMonacoAdapter(state.monaco, els.editor);
      configureMonaco();
      registerCompletionProviders();
      bindMonacoEvents();
    } catch (error) {
      showMonacoFatal(error);
      setStatus('Monaco failed to start.', 'status-error');
      return;
    }
    var workspaceRestoreFailed = false;
    try {
      await restoreWorkspaceSession();
    } catch (error) {
      workspaceRestoreFailed = true;
      console.warn('VellumOS Editor workspace restore failed:', error);
      state.treeCache = Object.create(null);
      state.expanded = sanitizeExpandedState(state.workspaceRoot, null);
      renderWorkspace();
      setStatus('Workspace restore failed: ' + errorMessage(error), 'status-error');
    }
    if (!state.tabs.length) createUntitledTab();
    if (!workspaceRestoreFailed) setStatus('Ready.', '');
    updateAllUi();
    scheduleWritingCheck(true);
    installCloseGuards();
    setTitle();
  }

  function collectElements() {
    [
      'rootBadge',
      'workspaceRootLabel', 'workspaceTree', 'openWorkspaceBtn', 'refreshWorkspaceBtn',
      'minimizeWorkspaceBtn', 'refreshBranchBtn', 'workspaceFilterInput', 'workspaceTypeFilter',
      'newFileBtn', 'newFolderBtn', 'tabBar', 'findPanel', 'findInput', 'replaceInput',
      'findCaseToggle', 'findPrevBtn', 'findNextBtn', 'replaceBtn', 'replaceAllBtn',
      'closeFindBtn', 'editorWrap', 'editor', 'monacoError', 'documentToolbar',
      'docStyleSelect', 'docFontFamilySelect',
      'docFontStatusText', 'docFontSizeInput', 'docFontSizeUnitSelect',
      'docMoreToolsBtn', 'docTextColorInput', 'docReviewStatusText',
      'docLineHeightSelect', 'docSpacingBeforeInput', 'docSpacingAfterInput',
      'docIndentInput', 'docHangingIndentInput',
      'docInsertImageBtn', 'docInsertTableBtn', 'docCaptionBtn',
      'docInsertFootnoteBtn', 'docAddCommentBtn', 'docPrintBtn',
      'docPageSizeSelect', 'docPageOrientationSelect', 'docMarginsBtn', 'docZoomSelect',
      'docPageBreakBtn', 'docSectionBreakBtn', 'docColumnsSelect',
      'docObjectWidthInput', 'docObjectHeightInput', 'docObjectAlignSelect',
      'docObjectWrapSelect', 'docObjectAltInput', 'docObjectFitWidthBtn',
      'docObjectOriginalBtn', 'docBringForwardBtn',
      'docSendBackwardBtn', 'docObjectRemoveBtn', 'docTableAddRowBtn', 'docTableAddColumnBtn',
      'docTableDeleteRowBtn', 'docTableDeleteColumnBtn', 'docTableMergeBtn',
      'docTableSplitBtn', 'docTableCellColorInput', 'docTablePaddingInput',
      'docTableBorderBtn', 'docTableDeleteBtn',
      'documentImageInput', 'documentHost', 'documentEditor', 'docObjectResizeHandle',
      'documentInspector', 'docOutlineList', 'docInspectorStyles',
      'docInspectorParagraph', 'docInspectorPage', 'docInspectorObject',
      'docInspectorTable', 'docInspectorReviewPanel', 'docInspectorLineHeightSelect',
      'docInspectorSpacingBeforeInput', 'docInspectorSpacingAfterInput',
      'docInspectorIndentInput', 'docInspectorHangingIndentInput',
      'docHeaderInput', 'docFooterInput', 'docInspectorColumnsSelect',
      'docStyleSummary', 'docStyleFontSelect', 'docStyleSizeInput',
      'docStyleColorInput', 'docStyleLineHeightSelect', 'docStyleBeforeInput',
      'docStyleAfterInput', 'docStyleIndentInput', 'docStyleBoldToggle',
      'docStyleItalicToggle', 'docStyleApplyBtn', 'docStyleEditBtn',
      'docStyleUpdateBtn', 'docStyleApplyAllBtn', 'docStyleResetBtn',
      'docOutlineMoveUpBtn', 'docOutlineMoveDownBtn', 'docOutlineDuplicateBtn',
      'docOutlineDeleteBtn', 'docInsertTocBtn',
      'docObjectSummary', 'docObjectPanelWidthInput', 'docObjectPanelHeightInput',
      'docObjectLockRatioToggle', 'docObjectPanelAlignSelect', 'docObjectPanelWrapSelect',
      'docObjectPanelAltInput', 'docObjectPanelApplyBtn', 'docObjectPanelFitWidthBtn',
      'docObjectPanelOriginalBtn', 'docObjectPanelCaptionBtn', 'docObjectPanelRemoveBtn',
      'docTableSummary', 'docTableCellSummary', 'docTableCellAlignSelect',
      'docTableCellVAlignSelect', 'docTableCellColorPanelInput',
      'docTablePaddingPanelInput', 'docTableHeaderRowToggle', 'docTableStyleSelect',
      'docTableCellApplyBtn', 'docTableBorderPanelBtn', 'docTablePanelAddRowBtn',
      'docTablePanelAddColumnBtn', 'docTablePanelDeleteRowBtn',
      'docTablePanelDeleteColumnBtn', 'docTablePanelMergeBtn',
      'docTablePanelSplitBtn', 'docTablePanelDeleteBtn',
      'docFootnoteList', 'docCommentList',
      'docCompatList', 'docInspectorReview',
      'documentWarningText', 'dirtyDot', 'pathLabel',
      'saveStatusText', 'statusText', 'validationText', 'schemaStatusText', 'languageSelect', 'autosaveToggle', 'metaText',
      'settingsPanel', 'closeSettingsBtn', 'profileSelect', 'writingLangSelect',
      'softWrapToggle', 'spellcheckToggle', 'readableFontToggle', 'focusLineToggle',
      'lineHeightRange', 'dictionaryInput', 'saveDictionaryBtn', 'importDictionaryBtn',
      'exportDictionaryBtn', 'dictionaryImportInput', 'recentList', 'draftList',
      'recentMenuList', 'diffPanel', 'closeDiffBtn', 'diffSummary', 'diffEditor',
      'previewPanel', 'refreshPreviewBtn', 'closePreviewBtn', 'previewOutput',
      'quickPanel', 'quickTitle', 'closeQuickBtn', 'quickInput', 'quickResults',
      'workspaceSearchPanel', 'closeWorkspaceSearchBtn', 'workspaceSearchInput',
      'runWorkspaceSearchBtn', 'workspaceSearchResults', 'problemsPanel',
      'closeProblemsBtn', 'problemsList', 'writingPanel', 'closeWritingBtn',
      'writingEnabledToggle', 'writingPanelLangSelect', 'writingRefreshBtn',
      'writingSummary', 'writingIssuesList', 'synonymInput', 'synonymLookupBtn',
      'synonymStatus', 'synonymResults', 'synonymTree', 'synonymPopup',
      'synonymPopupTitle', 'synonymPopupStatus', 'synonymPopupTree',
      'projectPanel', 'closeProjectBtn', 'projectRefreshBtn', 'projectValidateBtn',
      'projectOpenManifestBtn', 'projectSyncFilesBtn', 'projectOpenEntryBtn',
      'projectPreviewAppBtn', 'projectBumpVersionBtn', 'projectUpdateCatalogBtn', 'projectSyncFilter', 'projectSummary',
      'projectIssues', 'projectSyncSection', 'projectSyncList', 'projectApplySyncBtn',
      'closeSynonymPopupBtn', 'treeContextMenu', 'closeModal',
      'pathModal', 'pathModalTitle', 'pathModalText', 'pathModalInput', 'pathModalOkBtn',
      'pathModalCancelBtn', 'confirmModal', 'confirmModalTitle', 'confirmModalText',
      'confirmModalOkBtn', 'confirmModalCancelBtn', 'conflictModal', 'conflictModalText',
      'conflictCompareBtn', 'conflictReloadBtn', 'conflictKeepBtn', 'conflictCancelBtn',
      'closeModalText', 'closeSaveBtn', 'closeDiscardBtn', 'closeCancelBtn'
    ].forEach(function (id) {
      els[id] = document.getElementById(id);
    });
  }

  function populateLanguageControls() {
    if (els.languageSelect) {
      els.languageSelect.innerHTML = '';
      LANGUAGE_DEFS.filter(function (def) { return def.id !== 'odt'; }).forEach(function (def) {
        var option = document.createElement('option');
        option.value = def.id;
        option.textContent = def.label;
        els.languageSelect.appendChild(option);
      });
    }
    if (els.workspaceTypeFilter) {
      els.workspaceTypeFilter.innerHTML = '';
      [
        { id: 'all', label: 'All' },
        { id: 'text', label: 'Text' }
      ].concat(LANGUAGE_DEFS.filter(function (def) {
        return def.id !== 'plaintext';
      }).map(function (def) {
        return { id: def.id, label: def.label };
      })).forEach(function (item) {
        var option = document.createElement('option');
        option.value = item.id;
        option.textContent = item.label;
        els.workspaceTypeFilter.appendChild(option);
      });
    }
  }

  function populateDocumentFontControls() {
    updateDocumentFontList();
    ensureDocumentFontSelectValue(state.settings.documentFontFamily || DOCUMENT_DEFAULT_FONT);
    if (els.docFontSizeInput) {
      els.docFontSizeInput.value = normalizeDocumentFontSizeValue(state.settings.documentFontSize || DOCUMENT_DEFAULT_FONT_SIZE).value;
    }
    if (els.docFontSizeUnitSelect) {
      els.docFontSizeUnitSelect.value = normalizeDocumentFontSizeUnit(state.settings.documentFontSizeUnit || DOCUMENT_DEFAULT_FONT_UNIT);
    }
  }

  function updateDocumentFontList() {
    if (!els.docFontFamilySelect) return;
    var current = normalizeDocumentFontName(state.settings.documentFontFamily || els.docFontFamilySelect.value || DOCUMENT_DEFAULT_FONT);
    els.docFontFamilySelect.innerHTML = '';
    appendDocumentFontGroup('Recent', state.settings.recentDocumentFonts || []);
    appendDocumentFontGroup('System', DOCUMENT_FALLBACK_FONTS);
    appendDocumentFontGroup('Google Fonts', documentGoogleFontFamilies());
    ensureDocumentFontSelectValue(current);
    updateDocumentStyleFontOptions();
  }

  function updateDocumentStyleFontOptions() {
    if (!els.docStyleFontSelect) return;
    var current = normalizeDocumentFontName(els.docStyleFontSelect.value || DOCUMENT_DEFAULT_FONT);
    els.docStyleFontSelect.innerHTML = '';
    documentFontOptions().forEach(function (font) {
      var option = document.createElement('option');
      option.value = font;
      option.textContent = font;
      option.style.fontFamily = '"' + font.replace(/"/g, '') + '", sans-serif';
      els.docStyleFontSelect.appendChild(option);
    });
    ensureSelectOption(els.docStyleFontSelect, current);
    els.docStyleFontSelect.value = current;
  }

  function ensureSelectOption(select, value) {
    if (!select || !value) return;
    var found = Array.prototype.some.call(select.options, function (option) {
      return option.value === value;
    });
    if (found) return;
    var option = document.createElement('option');
    option.value = value;
    option.textContent = value;
    select.insertBefore(option, select.firstChild);
  }

  function appendDocumentFontGroup(label, fonts) {
    if (!els.docFontFamilySelect) return;
    var list = normalizeDocumentFontList(fonts);
    if (!list.length) return;
    var group = document.createElement('optgroup');
    group.label = label;
    list.forEach(function (font) {
      var option = document.createElement('option');
      option.value = font;
      option.textContent = font;
      option.style.fontFamily = '"' + font.replace(/"/g, '') + '", sans-serif';
      group.appendChild(option);
    });
    els.docFontFamilySelect.appendChild(group);
  }

  function ensureDocumentFontSelectValue(font) {
    if (!els.docFontFamilySelect) return;
    font = normalizeDocumentFontName(font || DOCUMENT_DEFAULT_FONT);
    var hasOption = Array.prototype.some.call(els.docFontFamilySelect.options, function (option) {
      return normalizeDocumentFontName(option.value).toLowerCase() === font.toLowerCase();
    });
    if (!hasOption) {
      var option = document.createElement('option');
      option.value = font;
      option.textContent = font;
      option.setAttribute('data-font-fallback', 'true');
      els.docFontFamilySelect.insertBefore(option, els.docFontFamilySelect.firstChild);
    }
    els.docFontFamilySelect.value = font;
  }

  function documentFontOptions() {
    return uniqueStrings([]
      .concat(state.settings.recentDocumentFonts || [])
      .concat(documentGoogleFontFamilies())
      .concat(DOCUMENT_FALLBACK_FONTS)
    );
  }

  function documentGoogleFontFamilies() {
    var catalog = Array.isArray(window.SHEET_DESIGNER_GOOGLE_FONTS) ? window.SHEET_DESIGNER_GOOGLE_FONTS : [];
    return catalog.map(function (entry) { return entry && entry.family || ''; }).filter(Boolean);
  }

  function documentGoogleFontEntry(font) {
    var normalized = normalizeDocumentFontName(font).toLowerCase();
    var catalog = Array.isArray(window.SHEET_DESIGNER_GOOGLE_FONTS) ? window.SHEET_DESIGNER_GOOGLE_FONTS : [];
    return catalog.find(function (entry) {
      return entry && normalizeDocumentFontName(entry.family).toLowerCase() === normalized;
    }) || null;
  }

  function setDocumentFontStatus(message) {
    if (els.docFontStatusText) els.docFontStatusText.textContent = message || '';
  }

  function initSdk() {
    if (!window.CocAppSDK) return;
    try {
      sdk = new window.CocAppSDK();
    } catch (error) {
      sdk = null;
      console.warn('VellumOS Editor SDK init failed:', error);
    }
  }

  async function loadPersistentState() {
    var settings = await storageGet(KEYS.settings);
    if (settings && typeof settings === 'object') {
      Object.assign(state.settings, settings);
    }
    if (Number(state.settings.lineHeight) > 0 && Number(state.settings.lineHeight) < 10) {
      state.settings.lineHeight = Math.round(Number(state.settings.lineHeight) * 14);
    }
    state.settings.documentFontFamily = normalizeDocumentFontName(state.settings.documentFontFamily || DOCUMENT_DEFAULT_FONT);
    state.settings.documentFontSize = normalizeDocumentFontSizeValue(state.settings.documentFontSize || DOCUMENT_DEFAULT_FONT_SIZE).value;
    state.settings.documentFontSizeUnit = normalizeDocumentFontSizeUnit(state.settings.documentFontSizeUnit || DOCUMENT_DEFAULT_FONT_UNIT);
    state.settings.recentDocumentFonts = normalizeDocumentFontList(state.settings.recentDocumentFonts);
    var recents = await storageGet(KEYS.recents);
    state.recents = Array.isArray(recents) ? recents.slice(0, 30) : [];
    var dictionary = await storageGet(KEYS.dictionary);
    state.dictionary = Array.isArray(dictionary) ? dictionary : parseDictionary(String(dictionary || ''));
    var writing = await storageGet(KEYS.writing);
    if (writing && typeof writing === 'object') {
      state.writing.panelOpen = !!writing.panelOpen;
    }
    var ignored = await storageGet(KEYS.ignored);
    if (ignored && typeof ignored === 'object') {
      state.ignored.documents = sanitizeIgnoredDocuments(ignored.documents);
    }
    var drafts = await storageGet(KEYS.drafts);
    state.drafts = drafts && typeof drafts === 'object' ? drafts : Object.create(null);
    var workspace = await storageGet(KEYS.workspace);
    if (workspace && typeof workspace === 'object') {
      state.workspaceRoot = normalizeVfsPathInput(workspace.root || '');
      state.expanded = sanitizeExpandedState(state.workspaceRoot, workspace.expanded);
    }
    var ui = await storageGet(KEYS.ui);
    if (ui && typeof ui === 'object') {
      state.ui.treeFilter = String(ui.treeFilter || '').slice(0, 200);
      state.ui.treeType = normalizeTreeType(ui.treeType);
      state.ui.problemsOpen = !!ui.problemsOpen;
      state.ui.lastWorkspaceSearch = String(ui.lastWorkspaceSearch || '').slice(0, 200);
      state.ui.lastQuickQuery = String(ui.lastQuickQuery || '').slice(0, 200);
      state.ui.lastCommandQuery = String(ui.lastCommandQuery || '').slice(0, 200);
      state.ui.sidebarHidden = !!ui.sidebarHidden;
      state.ui.activeSidePanel = String(ui.activeSidePanel || '').slice(0, 40);
      state.ui.projectValidationCache = sanitizeProjectValidationCache(ui.projectValidationCache);
      state.ui.projectSyncFilter = normalizeProjectSyncFilter(ui.projectSyncFilter);
      state.ui.documentObjectLockRatio = ui.documentObjectLockRatio !== false;
    }
  }

  function bindUi() {
    document.querySelectorAll('.menu-button').forEach(function (button) {
      button.addEventListener('click', function (event) {
        event.stopPropagation();
        toggleMenu(button);
      });
    });
    document.querySelectorAll('[data-menu-command]').forEach(function (button) {
      button.addEventListener('click', function () {
        closeMenus();
        runCommand(button.getAttribute('data-menu-command'));
      });
    });
    document.querySelectorAll('[data-activity-panel]').forEach(function (button) {
      button.addEventListener('click', function () {
        activateActivityPanel(button.getAttribute('data-activity-panel'));
      });
    });
    document.addEventListener('click', function () {
      closeMenus();
      closeTreeContextMenu();
    });
    document.addEventListener('keydown', onDocumentKeyDown, true);
    document.querySelectorAll('[data-tree-command]').forEach(function (button) {
      button.addEventListener('click', function (event) {
        event.stopPropagation();
        var command = button.getAttribute('data-tree-command');
        closeTreeContextMenu();
        runTreeCommand(command);
      });
    });

    els.openWorkspaceBtn.addEventListener('click', openWorkspacePrompt);
    els.refreshWorkspaceBtn.addEventListener('click', refreshWorkspace);
    if (els.minimizeWorkspaceBtn) els.minimizeWorkspaceBtn.addEventListener('click', minimizeWorkspacePanel);
    els.refreshBranchBtn.addEventListener('click', refreshSelectedBranch);
    els.workspaceFilterInput.addEventListener('input', function () {
      state.ui.treeFilter = String(els.workspaceFilterInput.value || '').slice(0, 200);
      renderWorkspace();
      persistUi();
    });
    els.workspaceTypeFilter.addEventListener('change', function () {
      state.ui.treeType = normalizeTreeType(els.workspaceTypeFilter.value);
      renderWorkspace();
      persistUi();
    });
    els.newFileBtn.addEventListener('click', newFilePrompt);
    els.newFolderBtn.addEventListener('click', newFolderPrompt);
    els.languageSelect.addEventListener('change', function () {
      var tab = activeTab();
      if (!tab || isDocumentTab(tab)) return;
      tab.language = els.languageSelect.value || 'plaintext';
      state.adapter.setLanguage(tab.language, tab.model);
      updateAllUi();
      scheduleWritingCheck(true);
      persistSessionSoon();
    });
    els.autosaveToggle.addEventListener('change', function () {
      state.settings.autosave = !!els.autosaveToggle.checked;
      storageSet(KEYS.settings, state.settings);
      scheduleAutosave();
      updateAllUi();
    });
    bindDocumentUi();

    els.findPrevBtn.addEventListener('click', function () { findFromPanel(-1); });
    els.findNextBtn.addEventListener('click', function () { findFromPanel(1); });
    els.replaceBtn.addEventListener('click', replaceFromPanel);
    els.replaceAllBtn.addEventListener('click', replaceAllFromPanel);
    els.closeFindBtn.addEventListener('click', function () {
      els.findPanel.hidden = true;
      if (isDocumentTab(activeTab())) {
        clearDocumentFindHighlights();
        els.documentEditor.focus();
      } else {
        state.adapter.focus();
      }
    });

    els.closeSettingsBtn.addEventListener('click', function () { closeSidePanel('settings'); });
    els.profileSelect.addEventListener('change', updateSettingsFromControls);
    els.writingLangSelect.addEventListener('change', updateSettingsFromControls);
    els.softWrapToggle.addEventListener('change', updateSettingsFromControls);
    els.spellcheckToggle.addEventListener('change', updateSettingsFromControls);
    els.readableFontToggle.addEventListener('change', updateSettingsFromControls);
    els.focusLineToggle.addEventListener('change', updateSettingsFromControls);
    els.lineHeightRange.addEventListener('input', updateSettingsFromControls);
    els.saveDictionaryBtn.addEventListener('click', saveDictionary);
    els.importDictionaryBtn.addEventListener('click', function () { els.dictionaryImportInput.click(); });
    els.exportDictionaryBtn.addEventListener('click', exportDictionary);
    els.dictionaryImportInput.addEventListener('change', importDictionaryFile);

    els.closeDiffBtn.addEventListener('click', closeDiffPanel);
    els.refreshPreviewBtn.addEventListener('click', renderPreview);
    els.closePreviewBtn.addEventListener('click', function () { closeSidePanel('preview'); });

    els.closeQuickBtn.addEventListener('click', hideQuickPanel);
    els.quickInput.addEventListener('input', renderQuickResults);
    els.quickInput.addEventListener('keydown', onQuickKeyDown);
    els.closeWorkspaceSearchBtn.addEventListener('click', function () {
      els.workspaceSearchPanel.hidden = true;
      updateActivityBar();
    });
    els.runWorkspaceSearchBtn.addEventListener('click', runWorkspaceSearch);
    els.workspaceSearchInput.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') runWorkspaceSearch();
      if (event.key === 'Escape') {
        els.workspaceSearchPanel.hidden = true;
        updateActivityBar();
      }
    });
    els.closeProblemsBtn.addEventListener('click', function () {
      closeSidePanel('problems');
    });
    els.closeProjectBtn.addEventListener('click', function () {
      closeSidePanel('project');
    });
    els.projectRefreshBtn.addEventListener('click', refreshProject);
    els.projectValidateBtn.addEventListener('click', validateProject);
    els.projectOpenManifestBtn.addEventListener('click', openProjectManifest);
    els.projectSyncFilesBtn.addEventListener('click', syncPackageFiles);
    els.projectApplySyncBtn.addEventListener('click', applyPackageFilesSync);
    els.projectOpenEntryBtn.addEventListener('click', openProjectAppEntry);
    els.projectPreviewAppBtn.addEventListener('click', previewProjectAppEntry);
    els.projectBumpVersionBtn.addEventListener('click', bumpProjectVersion);
    els.projectUpdateCatalogBtn.addEventListener('click', updateCatalogVersionsFromManifest);
    els.projectSyncFilter.addEventListener('change', function () {
      state.ui.projectSyncFilter = normalizeProjectSyncFilter(els.projectSyncFilter.value);
      state.project.syncPreview = null;
      persistUi();
      renderProjectPanel();
    });
    els.closeWritingBtn.addEventListener('click', function () {
      closeSidePanel('writing');
    });
    els.writingEnabledToggle.addEventListener('change', function () {
      state.settings.spellcheck = !!els.writingEnabledToggle.checked;
      storageSet(KEYS.settings, state.settings);
      renderSettings();
      scheduleWritingCheck(true);
    });
    els.writingPanelLangSelect.addEventListener('change', function () {
      state.settings.writingLanguage = normalizeWritingLanguage(els.writingPanelLangSelect.value);
      storageSet(KEYS.settings, state.settings);
      renderSettings();
      scheduleWritingCheck(true);
      lookupSynonymsFromInput(false);
    });
    els.writingRefreshBtn.addEventListener('click', function () {
      scheduleWritingCheck(true);
      lookupSynonymsFromInput(false);
    });
    els.synonymLookupBtn.addEventListener('click', function () { lookupSynonymsFromInput(true); });
    els.synonymInput.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') {
        event.preventDefault();
        lookupSynonymsFromInput(true);
      }
    });
    els.synonymInput.addEventListener('input', scheduleSynonymInputLookup);
    els.closeSynonymPopupBtn.addEventListener('click', hideSynonymPopup);

    els.pathModalOkBtn.addEventListener('click', function () { resolvePathModal(true); });
    els.pathModalCancelBtn.addEventListener('click', function () { resolvePathModal(false); });
    els.pathModalInput.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') {
        event.preventDefault();
        resolvePathModal(true);
      } else if (event.key === 'Escape') {
        event.preventDefault();
        resolvePathModal(false);
      }
    });
    els.confirmModalOkBtn.addEventListener('click', function () { resolveConfirmModal(true); });
    els.confirmModalCancelBtn.addEventListener('click', function () { resolveConfirmModal(false); });
    els.conflictCompareBtn.addEventListener('click', function () { resolveConflictModal('compare'); });
    els.conflictReloadBtn.addEventListener('click', function () { resolveConflictModal('reload'); });
    els.conflictKeepBtn.addEventListener('click', function () { resolveConflictModal('keep'); });
    els.conflictCancelBtn.addEventListener('click', function () { resolveConflictModal('cancel'); });

    els.closeSaveBtn.addEventListener('click', saveAndClose);
    els.closeDiscardBtn.addEventListener('click', discardAndClose);
    els.closeCancelBtn.addEventListener('click', function () {
      state.pendingClose = false;
      els.closeModal.hidden = true;
    });
    if (sdk && typeof sdk.on === 'function') {
      sdk.on('openFile', handleOpenFileEvent);
      sdk.on('fileDrop', handleFileDropEvent);
    }
  }

  function bindDocumentUi() {
    if (!els.documentEditor) return;
    els.documentEditor.addEventListener('beforeinput', function (event) {
      var tab = activeTab();
      if (!isDocumentTab(tab) || event.inputType === 'historyUndo' || event.inputType === 'historyRedo') return;
      pushDocumentHistory(tab, 'input', { coalesceMs: 1200 });
    });
    els.documentEditor.addEventListener('input', function () {
      var tab = activeTab();
      if (!isDocumentTab(tab)) return;
      tab.documentHtml = els.documentEditor.innerHTML || defaultDocumentHtml();
      onDocumentTabContentChanged(tab);
    });
    els.documentEditor.addEventListener('paste', function (event) {
      var html = event.clipboardData && event.clipboardData.getData('text/html');
      var text = event.clipboardData && event.clipboardData.getData('text/plain');
      if (!html && !text) return;
      event.preventDefault();
      insertDocumentHtml(html ? sanitizeDocumentHtml(html) : escapeHtml(text).replace(/\n/g, '<br>'));
    });
    els.documentEditor.addEventListener('keyup', updateDocumentControlsFromSelection);
    els.documentEditor.addEventListener('mouseup', updateDocumentControlsFromSelection);
    els.documentEditor.addEventListener('focus', updateDocumentControlsFromSelection);
    document.querySelectorAll('[data-doc-command]').forEach(function (button) {
      button.addEventListener('click', function () {
        execDocumentCommand(button.getAttribute('data-doc-command'));
      });
    });
    if (els.docStyleSelect) {
      els.docStyleSelect.addEventListener('change', function () {
        applyDocumentNamedStyle(els.docStyleSelect.value || 'P');
      });
    }
    if (els.docFontFamilySelect) {
      els.docFontFamilySelect.addEventListener('change', applyDocumentFontFamily);
    }
    if (els.docFontSizeInput) {
      els.docFontSizeInput.addEventListener('change', applyDocumentFontSize);
      els.docFontSizeInput.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') {
          event.preventDefault();
          applyDocumentFontSize();
        }
      });
    }
    if (els.docFontSizeUnitSelect) els.docFontSizeUnitSelect.addEventListener('change', applyDocumentFontSize);
    if (els.docMoreToolsBtn) els.docMoreToolsBtn.addEventListener('click', toggleDocumentToolbarExpanded);
    if (els.docTextColorInput) {
      els.docTextColorInput.addEventListener('input', function () {
        execDocumentCommand('foreColor', els.docTextColorInput.value || '#000000');
      });
    }
    if (els.docInsertImageBtn) els.docInsertImageBtn.addEventListener('click', insertDocumentImage);
    if (els.documentImageInput) els.documentImageInput.addEventListener('change', insertDocumentImageFromInput);
    if (els.docInsertTableBtn) els.docInsertTableBtn.addEventListener('click', insertDocumentTablePrompt);
    if (els.docCaptionBtn) els.docCaptionBtn.addEventListener('click', editSelectedObjectCaption);
    if (els.docInsertFootnoteBtn) els.docInsertFootnoteBtn.addEventListener('click', insertDocumentFootnotePrompt);
    if (els.docAddCommentBtn) els.docAddCommentBtn.addEventListener('click', addDocumentCommentPrompt);
    if (els.docPrintBtn) els.docPrintBtn.addEventListener('click', printDocumentTab);
    if (els.docPageBreakBtn) els.docPageBreakBtn.addEventListener('click', insertDocumentPageBreak);
    if (els.docSectionBreakBtn) els.docSectionBreakBtn.addEventListener('click', insertDocumentSectionBreak);
    if (els.docColumnsSelect) els.docColumnsSelect.addEventListener('change', applyDocumentColumnsFromControls);
    [els.docLineHeightSelect, els.docSpacingBeforeInput, els.docSpacingAfterInput, els.docIndentInput, els.docHangingIndentInput,
      els.docInspectorLineHeightSelect, els.docInspectorSpacingBeforeInput, els.docInspectorSpacingAfterInput,
      els.docInspectorIndentInput, els.docInspectorHangingIndentInput].forEach(function (control) {
      if (control) control.addEventListener('change', applyDocumentParagraphControls);
    });
    if (els.docHeaderInput) els.docHeaderInput.addEventListener('change', updateDocumentHeaderFooterFromControls);
    if (els.docFooterInput) els.docFooterInput.addEventListener('change', updateDocumentHeaderFooterFromControls);
    if (els.docInspectorColumnsSelect) els.docInspectorColumnsSelect.addEventListener('change', applyDocumentColumnsFromControls);
    document.querySelectorAll('[data-doc-inspector-tab]').forEach(function (button) {
      button.addEventListener('click', function () {
        showDocumentInspectorTab(button.getAttribute('data-doc-inspector-tab') || 'styles');
      });
    });
    if (els.docPageSizeSelect) els.docPageSizeSelect.addEventListener('change', updateDocumentPageSettingsFromControls);
    if (els.docPageOrientationSelect) els.docPageOrientationSelect.addEventListener('change', updateDocumentPageSettingsFromControls);
    if (els.docZoomSelect) els.docZoomSelect.addEventListener('change', updateDocumentPageSettingsFromControls);
    if (els.docMarginsBtn) els.docMarginsBtn.addEventListener('click', promptDocumentMargins);
    if (els.docObjectWidthInput) els.docObjectWidthInput.addEventListener('change', applySelectedObjectInspector);
    if (els.docObjectHeightInput) els.docObjectHeightInput.addEventListener('change', applySelectedObjectInspector);
    if (els.docObjectAlignSelect) els.docObjectAlignSelect.addEventListener('change', applySelectedObjectInspector);
    if (els.docObjectWrapSelect) els.docObjectWrapSelect.addEventListener('change', applySelectedObjectInspector);
    if (els.docObjectAltInput) els.docObjectAltInput.addEventListener('change', applySelectedObjectInspector);
    if (els.docObjectPanelWidthInput) els.docObjectPanelWidthInput.addEventListener('change', applySelectedObjectInspector);
    if (els.docObjectPanelHeightInput) els.docObjectPanelHeightInput.addEventListener('change', applySelectedObjectInspector);
    if (els.docObjectPanelAlignSelect) els.docObjectPanelAlignSelect.addEventListener('change', applySelectedObjectInspector);
    if (els.docObjectPanelWrapSelect) els.docObjectPanelWrapSelect.addEventListener('change', applySelectedObjectInspector);
    if (els.docObjectPanelAltInput) els.docObjectPanelAltInput.addEventListener('change', applySelectedObjectInspector);
    if (els.docObjectLockRatioToggle) els.docObjectLockRatioToggle.addEventListener('change', function () {
      state.ui.documentObjectLockRatio = !!els.docObjectLockRatioToggle.checked;
      persistUi();
    });
    if (els.docObjectFitWidthBtn) els.docObjectFitWidthBtn.addEventListener('click', fitSelectedDocumentObjectToWidth);
    if (els.docObjectOriginalBtn) els.docObjectOriginalBtn.addEventListener('click', restoreSelectedDocumentObjectOriginalSize);
    if (els.docBringForwardBtn) els.docBringForwardBtn.addEventListener('click', function () { moveSelectedDocumentObject(-1); });
    if (els.docSendBackwardBtn) els.docSendBackwardBtn.addEventListener('click', function () { moveSelectedDocumentObject(1); });
    if (els.docObjectRemoveBtn) els.docObjectRemoveBtn.addEventListener('click', deleteSelectedDocumentObject);
    if (els.docObjectPanelApplyBtn) els.docObjectPanelApplyBtn.addEventListener('click', applySelectedObjectInspector);
    if (els.docObjectPanelFitWidthBtn) els.docObjectPanelFitWidthBtn.addEventListener('click', fitSelectedDocumentObjectToWidth);
    if (els.docObjectPanelOriginalBtn) els.docObjectPanelOriginalBtn.addEventListener('click', restoreSelectedDocumentObjectOriginalSize);
    if (els.docObjectPanelCaptionBtn) els.docObjectPanelCaptionBtn.addEventListener('click', editSelectedObjectCaption);
    if (els.docObjectPanelRemoveBtn) els.docObjectPanelRemoveBtn.addEventListener('click', deleteSelectedDocumentObject);
    if (els.docTableAddRowBtn) els.docTableAddRowBtn.addEventListener('click', function () { editSelectedTable('add-row'); });
    if (els.docTableAddColumnBtn) els.docTableAddColumnBtn.addEventListener('click', function () { editSelectedTable('add-column'); });
    if (els.docTableDeleteRowBtn) els.docTableDeleteRowBtn.addEventListener('click', function () { editSelectedTable('delete-row'); });
    if (els.docTableDeleteColumnBtn) els.docTableDeleteColumnBtn.addEventListener('click', function () { editSelectedTable('delete-column'); });
    if (els.docTableMergeBtn) els.docTableMergeBtn.addEventListener('click', mergeSelectedTableCell);
    if (els.docTableSplitBtn) els.docTableSplitBtn.addEventListener('click', splitSelectedTableCell);
    if (els.docTableCellColorInput) els.docTableCellColorInput.addEventListener('input', applySelectedTableCellStyle);
    if (els.docTablePaddingInput) els.docTablePaddingInput.addEventListener('change', applySelectedTableCellStyle);
    if (els.docTableBorderBtn) els.docTableBorderBtn.addEventListener('click', toggleSelectedTableCellBorder);
    if (els.docTableDeleteBtn) els.docTableDeleteBtn.addEventListener('click', deleteSelectedDocumentObject);
    if (els.docTablePanelAddRowBtn) els.docTablePanelAddRowBtn.addEventListener('click', function () { editSelectedTable('add-row'); });
    if (els.docTablePanelAddColumnBtn) els.docTablePanelAddColumnBtn.addEventListener('click', function () { editSelectedTable('add-column'); });
    if (els.docTablePanelDeleteRowBtn) els.docTablePanelDeleteRowBtn.addEventListener('click', function () { editSelectedTable('delete-row'); });
    if (els.docTablePanelDeleteColumnBtn) els.docTablePanelDeleteColumnBtn.addEventListener('click', function () { editSelectedTable('delete-column'); });
    if (els.docTablePanelMergeBtn) els.docTablePanelMergeBtn.addEventListener('click', mergeSelectedTableCell);
    if (els.docTablePanelSplitBtn) els.docTablePanelSplitBtn.addEventListener('click', splitSelectedTableCell);
    if (els.docTableCellColorPanelInput) els.docTableCellColorPanelInput.addEventListener('input', applySelectedTableCellStyle);
    if (els.docTablePaddingPanelInput) els.docTablePaddingPanelInput.addEventListener('change', applySelectedTableCellStyle);
    if (els.docTableCellAlignSelect) els.docTableCellAlignSelect.addEventListener('change', applySelectedTableCellStyle);
    if (els.docTableCellVAlignSelect) els.docTableCellVAlignSelect.addEventListener('change', applySelectedTableCellStyle);
    if (els.docTableBorderPanelBtn) els.docTableBorderPanelBtn.addEventListener('click', toggleSelectedTableCellBorder);
    if (els.docTableHeaderRowToggle) els.docTableHeaderRowToggle.addEventListener('change', toggleSelectedTableHeaderRow);
    if (els.docTableStyleSelect) els.docTableStyleSelect.addEventListener('change', applySelectedTableStyle);
    if (els.docTableCellApplyBtn) els.docTableCellApplyBtn.addEventListener('click', applySelectedTableCellStyle);
    if (els.docTablePanelDeleteBtn) els.docTablePanelDeleteBtn.addEventListener('click', deleteSelectedDocumentObject);
    if (els.docStyleApplyBtn) els.docStyleApplyBtn.addEventListener('click', applySelectedDocumentStyleFromPanel);
    if (els.docStyleEditBtn) els.docStyleEditBtn.addEventListener('click', editSelectedDocumentStylePrompt);
    if (els.docStyleUpdateBtn) els.docStyleUpdateBtn.addEventListener('click', updateSelectedDocumentStyleFromSelection);
    if (els.docStyleApplyAllBtn) els.docStyleApplyAllBtn.addEventListener('click', applySelectedDocumentStyleToAll);
    if (els.docStyleResetBtn) els.docStyleResetBtn.addEventListener('click', resetSelectedDocumentStyle);
    if (els.docOutlineMoveUpBtn) els.docOutlineMoveUpBtn.addEventListener('click', function () { moveSelectedDocumentSection(-1); });
    if (els.docOutlineMoveDownBtn) els.docOutlineMoveDownBtn.addEventListener('click', function () { moveSelectedDocumentSection(1); });
    if (els.docOutlineDuplicateBtn) els.docOutlineDuplicateBtn.addEventListener('click', duplicateSelectedDocumentSection);
    if (els.docOutlineDeleteBtn) els.docOutlineDeleteBtn.addEventListener('click', deleteSelectedDocumentSection);
    if (els.docInsertTocBtn) els.docInsertTocBtn.addEventListener('click', insertDocumentTableOfContents);
    els.documentEditor.addEventListener('click', onDocumentEditorClick);
    els.documentEditor.addEventListener('keydown', onDocumentEditorKeyDown);
    els.documentEditor.addEventListener('drop', onDocumentEditorDrop);
    els.documentEditor.addEventListener('dragover', function (event) { event.preventDefault(); });
    if (els.documentHost) els.documentHost.addEventListener('scroll', positionDocumentObjectResizeHandle);
    if (els.docObjectResizeHandle) els.docObjectResizeHandle.addEventListener('pointerdown', startDocumentObjectResize);
    window.addEventListener('resize', updateDocumentToolbarLayout);
    window.addEventListener('scroll', positionDocumentObjectResizeHandle, true);
  }

  function showDocumentSurface(tab) {
    if (!els.editorWrap || !els.documentEditor || !els.documentHost) return;
    els.editorWrap.classList.add('document-mode');
    els.editorWrap.classList.remove('code-mode');
    if (els.documentToolbar) els.documentToolbar.hidden = false;
    els.documentHost.hidden = false;
    if (els.editor) els.editor.hidden = true;
    if (els.monacoError && !state.monacoFailed) els.monacoError.hidden = true;
    els.documentEditor.innerHTML = tab.documentHtml || defaultDocumentHtml();
    tab.documentSettings = normalizeDocumentSettings(tab.documentSettings);
    tab.documentStyles = normalizeDocumentStyles(tab.documentStyles);
    tab.documentComments = normalizeDocumentComments(tab.documentComments);
    ensureDocumentHistory(tab);
    if (!tab.documentFind) tab.documentFind = createDocumentFindState();
    applyDocumentSettingsToSurface(tab);
    renderDocumentWarning(tab);
    populateDocumentFontControls();
    updateDocumentPageControls(tab);
    updateDocumentHeaderFooterControls(tab);
    updateDocumentOutlineAndReview();
    updateDocumentToolbarLayout();
    updateDocumentControlsFromSelection();
    setTimeout(function () {
      updateDocumentToolbarLayout();
      if (tab.scroll && els.documentHost) {
        els.documentHost.scrollTop = Number(tab.scroll.top) || 0;
        els.documentHost.scrollLeft = Number(tab.scroll.left) || 0;
      }
      els.documentEditor.focus();
    }, 0);
  }

  function showCodeSurface() {
    if (!els.editorWrap) return;
    syncActiveDocumentTab();
    clearDocumentObjectSelection();
    els.editorWrap.classList.add('code-mode');
    els.editorWrap.classList.remove('document-mode');
    if (els.documentToolbar) els.documentToolbar.hidden = true;
    if (els.documentHost) els.documentHost.hidden = true;
    if (els.editor) els.editor.hidden = false;
  }

  function syncActiveDocumentTab() {
    var tab = activeTab();
    if (!isDocumentTab(tab) || !els.documentEditor || els.documentHost.hidden) return;
    clearDocumentFindHighlights();
    renumberDocumentFootnotes();
    tab.documentHtml = sanitizeDocumentHtml(els.documentEditor.innerHTML || defaultDocumentHtml());
    tab.dirty = isDocumentTabDirty(tab);
  }

  function onDocumentTabContentChanged(tab) {
    if (!isDocumentTab(tab)) return;
    renumberDocumentFootnotes();
    tab.error = '';
    tab.loadError = '';
    tab.loading = false;
    tab.dirty = isDocumentTabDirty(tab);
    clearEditorProblems('tab', tab.path || tab.id);
    if (tab.path) {
      clearEditorProblems('save', tab.path);
      clearEditorProblems('open', tab.path);
      clearEditorProblems('restore', tab.path);
    }
    if (tab.dirty) saveDraft(tab);
    else clearDraft(tab);
    updateDocumentOutlineAndReview();
    scheduleWritingCheck();
    renderTabs();
    updateAllUi();
    persistSessionSoon();
    scheduleAutosave();
  }

  function renderDocumentWarning(tab) {
    if (!els.documentWarningText) return;
    var warnings = tab && tab.documentWarnings || [];
    els.documentWarningText.textContent = warnings.length ? warnings[0] : '';
    els.documentWarningText.title = warnings.join('\n');
    updateDocumentToolbarLayout();
  }

  function updateDocumentToolbarLayout() {
    if (!els.editorWrap || !els.documentToolbar || els.documentToolbar.hidden) return;
    els.documentToolbar.classList.toggle('is-expanded', !!state.ui.documentToolbarExpanded);
    if (els.docMoreToolsBtn) {
      els.docMoreToolsBtn.textContent = state.ui.documentToolbarExpanded ? 'Less' : 'More';
      els.docMoreToolsBtn.setAttribute('aria-expanded', state.ui.documentToolbarExpanded ? 'true' : 'false');
    }
    var height = Math.max(38, Math.ceil(els.documentToolbar.getBoundingClientRect().height || 38));
    els.editorWrap.style.setProperty('--document-toolbar-height', height + 'px');
  }

  function toggleDocumentToolbarExpanded() {
    state.ui.documentToolbarExpanded = !state.ui.documentToolbarExpanded;
    updateDocumentToolbarLayout();
  }

  function applyDocumentFontFamily() {
    var font = normalizeDocumentFontName(els.docFontFamilySelect && els.docFontFamilySelect.value || state.settings.documentFontFamily || DOCUMENT_DEFAULT_FONT);
    ensureDocumentFontSelectValue(font);
    state.settings.documentFontFamily = font;
    addRecentDocumentFont(font);
    storageSet(KEYS.settings, state.settings);
    ensureGoogleDocumentFont(font, false);
    execDocumentCommand('fontName', font);
  }

  function ensureGoogleDocumentFont(font, explicit) {
    font = normalizeDocumentFontName(font);
    if (!font || !documentGoogleFontEntry(font)) {
      if (explicit) setStatus('"' + font + '" is not in the Google Fonts catalog. Type it manually if it is installed locally.', 'status-warning');
      return false;
    }
    var key = font.toLowerCase();
    if (state.ui.loadedGoogleDocumentFonts[key]) {
      if (explicit) setDocumentFontStatus('Google font loaded');
      return true;
    }
    var id = 'vellum-editor-google-font-' + key.replace(/[^a-z0-9]+/g, '-');
    if (document.getElementById(id)) {
      state.ui.loadedGoogleDocumentFonts[key] = true;
      return true;
    }
    var link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(font).replace(/%20/g, '+') + '&display=swap';
    link.onload = function () {
      state.ui.loadedGoogleDocumentFonts[key] = true;
      setDocumentFontStatus('Google font loaded');
    };
    link.onerror = function () {
      delete state.ui.loadedGoogleDocumentFonts[key];
      setDocumentFontStatus('Google font blocked');
      setStatus('Google Font could not be loaded. Network policy or browser privacy settings may block it.', 'status-warning');
    };
    document.head.appendChild(link);
    state.ui.loadedGoogleDocumentFonts[key] = true;
    setDocumentFontStatus('Loading Google font...');
    return true;
  }

  function applyDocumentFontSize() {
    var parsed = normalizeDocumentFontSizeValue(
      els.docFontSizeInput && els.docFontSizeInput.value || state.settings.documentFontSize || DOCUMENT_DEFAULT_FONT_SIZE,
      els.docFontSizeUnitSelect && els.docFontSizeUnitSelect.value || state.settings.documentFontSizeUnit || DOCUMENT_DEFAULT_FONT_UNIT
    );
    if (els.docFontSizeInput) els.docFontSizeInput.value = parsed.value;
    if (els.docFontSizeUnitSelect) els.docFontSizeUnitSelect.value = parsed.unit;
    state.settings.documentFontSize = parsed.value;
    state.settings.documentFontSizeUnit = parsed.unit;
    storageSet(KEYS.settings, state.settings);
    applyDocumentInlineStyle('font-size:' + parsed.value + parsed.unit);
  }

  function addRecentDocumentFont(font) {
    font = normalizeDocumentFontName(font);
    state.settings.recentDocumentFonts = uniqueStrings([font].concat(state.settings.recentDocumentFonts || []))
      .slice(0, DOCUMENT_FONT_RECENT_LIMIT);
    updateDocumentFontList();
  }

  function updateDocumentControlsFromSelection() {
    if (!isDocumentTab(activeTab()) || !els.documentEditor) return;
    var node = documentSelectionNode();
    if (!node) return;
    var styleNode = nearestStyledDocumentNode(node);
    var computed = window.getComputedStyle(styleNode || els.documentEditor);
    var hasInlineStyle = !!(styleNode && styleNode !== els.documentEditor && styleNode.style);
    var fontFamily = hasInlineStyle && styleNode.style.fontFamily
      ? styleNode.style.fontFamily
      : computed.fontFamily;
    var fontSize = hasInlineStyle && styleNode.style.fontSize
      ? styleNode.style.fontSize
      : '';
    if (fontFamily && els.docFontFamilySelect && document.activeElement !== els.docFontFamilySelect) {
      ensureDocumentFontSelectValue(fontFamily);
    }
    if (fontSize && els.docFontSizeInput && document.activeElement !== els.docFontSizeInput) {
      var parsed = normalizeDocumentFontSizeValue(fontSize, state.settings.documentFontSizeUnit || DOCUMENT_DEFAULT_FONT_UNIT);
      els.docFontSizeInput.value = parsed.value;
      if (els.docFontSizeUnitSelect) els.docFontSizeUnitSelect.value = parsed.unit;
    }
    updateDocumentStyleControl(node);
    updateDocumentParagraphControls(node);
    updateDocumentOutlineAndReview();
  }

  function documentSelectionNode() {
    var selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return els.documentEditor;
    var node = selection.getRangeAt(0).commonAncestorContainer;
    if (node && node.nodeType === 3) node = node.parentNode;
    if (!node || !els.documentEditor.contains(node)) return null;
    return node;
  }

  function nearestStyledDocumentNode(node) {
    while (node && node !== els.documentEditor) {
      if (node.nodeType === 1 && node.getAttribute('style')) return node;
      node = node.parentNode;
    }
    return els.documentEditor;
  }

  function nearestDocumentBlockNode(node) {
    var selector = 'p,div,h1,h2,h3,blockquote,pre,li,td,th,section';
    var block = closestElement(node, selector);
    return block && els.documentEditor && els.documentEditor.contains(block) ? block : null;
  }

  function ensureDocumentHistory(tab) {
    if (!isDocumentTab(tab)) return null;
    if (!tab.documentHistory) tab.documentHistory = createDocumentHistoryState();
    return tab.documentHistory;
  }

  function documentSnapshot(tab) {
    if (!isDocumentTab(tab)) return null;
    var html = tab.id === state.activeTabId && els.documentEditor && !els.documentHost.hidden
      ? htmlWithoutTransientDocumentMarks()
      : (tab.documentHtml || defaultDocumentHtml());
    return {
      html: sanitizeDocumentHtml(html || defaultDocumentHtml()),
      settings: normalizeDocumentSettings(tab.documentSettings),
      styles: normalizeDocumentStyles(tab.documentStyles),
      comments: normalizeDocumentComments(tab.documentComments),
      selection: captureDocumentSelectionOffsets()
    };
  }

  function documentSnapshotKey(snapshot) {
    if (!snapshot) return '';
    return JSON.stringify({
      html: snapshot.html || '',
      settings: normalizeDocumentSettings(snapshot.settings),
      styles: normalizeDocumentStyles(snapshot.styles),
      comments: normalizeDocumentComments(snapshot.comments)
    });
  }

  function pushDocumentHistory(tab, reason, options) {
    var history = ensureDocumentHistory(tab);
    if (!history || history.restoring) return;
    var opts = options || {};
    var now = Date.now();
    if (reason === 'input' && opts.coalesceMs && now - Number(history.lastInputAt || 0) < opts.coalesceMs) return;
    var snapshot = documentSnapshot(tab);
    var key = documentSnapshotKey(snapshot);
    if (!key) return;
    var previous = history.undo.length ? documentSnapshotKey(history.undo[history.undo.length - 1]) : '';
    if (key === previous) return;
    history.undo.push(snapshot);
    if (history.undo.length > DOCUMENT_HISTORY_LIMIT) history.undo.shift();
    history.redo = [];
    if (reason === 'input') history.lastInputAt = now;
  }

  function undoDocumentHistory() {
    var tab = activeTab();
    var history = ensureDocumentHistory(tab);
    if (!history || !history.undo.length) return;
    var current = documentSnapshot(tab);
    var target = history.undo.pop();
    if (current) history.redo.push(current);
    applyDocumentSnapshot(tab, target, 'Undo');
  }

  function redoDocumentHistory() {
    var tab = activeTab();
    var history = ensureDocumentHistory(tab);
    if (!history || !history.redo.length) return;
    var current = documentSnapshot(tab);
    var target = history.redo.pop();
    if (current) history.undo.push(current);
    applyDocumentSnapshot(tab, target, 'Redo');
  }

  function applyDocumentSnapshot(tab, snapshot, label) {
    var history = ensureDocumentHistory(tab);
    if (!history || !snapshot) return;
    history.restoring = true;
    try {
      tab.documentHtml = sanitizeDocumentHtml(snapshot.html || defaultDocumentHtml());
      tab.documentSettings = normalizeDocumentSettings(snapshot.settings);
      tab.documentStyles = normalizeDocumentStyles(snapshot.styles);
      tab.documentComments = normalizeDocumentComments(snapshot.comments);
      if (tab.id === state.activeTabId && els.documentEditor) {
        els.documentEditor.innerHTML = tab.documentHtml;
        applyDocumentSettingsToSurface(tab);
        restoreDocumentSelectionOffsets(snapshot.selection);
      }
      onDocumentTabContentChanged(tab);
      if (label) setStatus(label + '.', 'status-ok');
    } finally {
      history.restoring = false;
    }
  }

  function htmlWithoutTransientDocumentMarks() {
    if (!els.documentEditor) return '';
    clearDocumentFindHighlights();
    return els.documentEditor.innerHTML || defaultDocumentHtml();
  }

  function stripTransientDocumentHtml(html) {
    var doc = new DOMParser().parseFromString('<body>' + String(html || '') + '</body>', 'text/html');
    Array.prototype.slice.call(doc.body.querySelectorAll('.doc-find-highlight')).forEach(function (span) {
      var parent = span.parentNode;
      if (!parent) return;
      parent.replaceChild(doc.createTextNode(span.textContent || ''), span);
      parent.normalize();
    });
    return doc.body.innerHTML || '';
  }

  function captureDocumentSelectionOffsets() {
    if (!els.documentEditor) return null;
    var selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return null;
    var range = selection.getRangeAt(0);
    if (!els.documentEditor.contains(range.startContainer) || !els.documentEditor.contains(range.endContainer)) return null;
    return {
      start: documentTextOffsetForPoint(range.startContainer, range.startOffset),
      end: documentTextOffsetForPoint(range.endContainer, range.endOffset)
    };
  }

  function documentTextOffsetForPoint(container, offset) {
    var walker = document.createTreeWalker(els.documentEditor, NodeFilter.SHOW_TEXT, null);
    var total = 0;
    var node;
    while ((node = walker.nextNode())) {
      if (node === container) return total + offset;
      if (node.contains && node.contains(container)) return total;
      total += (node.nodeValue || '').length;
    }
    return total;
  }

  function restoreDocumentSelectionOffsets(saved) {
    if (!saved || !els.documentEditor) return;
    var start = Math.max(0, Number(saved.start) || 0);
    var end = Math.max(start, Number(saved.end) || start);
    var range = document.createRange();
    var startPoint = documentPointForTextOffset(start);
    var endPoint = documentPointForTextOffset(end);
    range.setStart(startPoint.node, startPoint.offset);
    range.setEnd(endPoint.node, endPoint.offset);
    var selection = window.getSelection();
    if (!selection) return;
    selection.removeAllRanges();
    selection.addRange(range);
  }

  function documentPointForTextOffset(offset) {
    var walker = document.createTreeWalker(els.documentEditor, NodeFilter.SHOW_TEXT, null);
    var total = 0;
    var node;
    while ((node = walker.nextNode())) {
      var length = (node.nodeValue || '').length;
      if (total + length >= offset) return { node: node, offset: Math.max(0, Math.min(length, offset - total)) };
      total += length;
    }
    return { node: els.documentEditor, offset: els.documentEditor.childNodes.length };
  }

  function documentContentTransaction(mutator, statusText) {
    var tab = activeTab();
    if (!isDocumentTab(tab) || !els.documentEditor) return;
    try {
      pushDocumentHistory(tab, 'transaction');
      mutator();
      renumberDocumentFootnotes();
      tab.documentHtml = sanitizeDocumentHtml(els.documentEditor.innerHTML || defaultDocumentHtml());
      onDocumentTabContentChanged(tab);
      updateDocumentControlsFromSelection();
      updateDocumentObjectInspector();
      positionDocumentObjectResizeHandle();
      if (statusText) setStatus(statusText, 'status-ok');
    } catch (error) {
      setStatus('Document edit failed: ' + errorMessage(error), 'status-error');
    }
  }

  function replaceElementTag(node, tagName) {
    if (!node || !node.parentNode || !tagName) return node;
    var next = document.createElement(tagName);
    Array.prototype.slice.call(node.attributes).forEach(function (attr) {
      next.setAttribute(attr.name, attr.value);
    });
    while (node.firstChild) next.appendChild(node.firstChild);
    node.parentNode.replaceChild(next, node);
    return next;
  }

  function applyDocumentNamedStyle(styleKey) {
    var tab = activeTab();
    var styles = normalizeDocumentStyles(tab && tab.documentStyles);
    var def = styles[styleKey] || DOCUMENT_STYLE_DEFS[styleKey] || DOCUMENT_STYLE_DEFS.P;
    var node = nearestDocumentBlockNode(documentSelectionNode());
    if (!node || node === els.documentEditor) return;
    var blockTags = { p: true, div: true, h1: true, h2: true, h3: true, blockquote: true, pre: true };
    if (!blockTags[node.tagName.toLowerCase()]) {
      execDocumentCommand('formatBlock', def.tag || 'p');
      node = nearestDocumentBlockNode(documentSelectionNode());
    }
    documentContentTransaction(function () {
      var target = node;
      if (target && target.tagName && target.tagName.toLowerCase() !== def.tag) {
        target = replaceElementTag(target, def.tag);
      }
      if (!target || !target.classList) return;
      Object.keys(DOCUMENT_STYLE_DEFS).forEach(function (key) {
        var className = DOCUMENT_STYLE_DEFS[key].className;
        if (className) target.classList.remove(className);
      });
      if (def.className) target.classList.add(def.className);
      if (def.css) {
        var merged = sanitizeStyleText((target.getAttribute('style') || '') + ';' + def.css);
        if (merged) target.setAttribute('style', merged);
      }
      placeCaretInElement(target);
    }, 'Document style applied.');
  }

  function placeCaretInElement(node) {
    if (!node) return;
    var selection = window.getSelection();
    if (!selection) return;
    var range = document.createRange();
    range.selectNodeContents(node);
    range.collapse(false);
    selection.removeAllRanges();
    selection.addRange(range);
  }

  function updateDocumentStyleControl(node) {
    if (!els.docStyleSelect) return;
    var block = nearestDocumentBlockNode(node);
    var value = 'P';
    if (block && block.tagName) {
      var tag = block.tagName.toLowerCase();
      if (tag === 'h1') value = 'H1';
      else if (tag === 'h2') value = 'H2';
      else if (tag === 'h3') value = 'H3';
      else if (tag === 'blockquote') value = 'QUOTE';
      else if (tag === 'pre') value = 'CODE';
      else if (block.classList && block.classList.contains('doc-title')) value = 'TITLE';
      else if (block.classList && block.classList.contains('doc-caption')) value = 'CAPTION';
    }
    if (document.activeElement !== els.docStyleSelect) els.docStyleSelect.value = value;
    updateDocumentStyleSummary(value);
  }

  function updateDocumentStyleSummary(styleKey) {
    if (!els.docStyleSummary) return;
    var tab = activeTab();
    var styles = normalizeDocumentStyles(tab && tab.documentStyles);
    var def = styles[styleKey || selectedDocumentStyleKey()] || styles.P;
    els.docStyleSummary.textContent = def.label + ' - ' + def.tag + (def.css ? ' - ' + def.css : '');
    updateDocumentStylePanel(def);
  }

  function selectedDocumentStyleKey() {
    return els.docStyleSelect && els.docStyleSelect.value || 'P';
  }

  function updateDocumentStylePanel(def) {
    def = def || DOCUMENT_STYLE_DEFS.P;
    updateDocumentStyleFontOptions();
    var map = cssToMap(def.css || '');
    var font = normalizeDocumentFontName(map['font-family'] || state.settings.documentFontFamily || DOCUMENT_DEFAULT_FONT);
    ensureSelectOption(els.docStyleFontSelect, font);
    setDocumentControlValue(els.docStyleFontSelect, font);
    setDocumentControlValue(els.docStyleSizeInput, cssPtValue(map['font-size']) || DOCUMENT_DEFAULT_FONT_SIZE);
    setDocumentControlValue(els.docStyleColorInput, rgbToHex(map.color || '#17202a'));
    if (map['line-height']) ensureSelectOption(els.docStyleLineHeightSelect, map['line-height']);
    setDocumentControlValue(els.docStyleLineHeightSelect, map['line-height'] || '');
    setDocumentControlValue(els.docStyleBeforeInput, cssPtValue(map['margin-top']));
    setDocumentControlValue(els.docStyleAfterInput, cssPtValue(map['margin-bottom']));
    setDocumentControlValue(els.docStyleIndentInput, cssPtValue(map['padding-left'] || map['margin-left']));
    if (els.docStyleBoldToggle && document.activeElement !== els.docStyleBoldToggle) {
      els.docStyleBoldToggle.checked = !!map['font-weight'] && !/^(normal|400)$/i.test(map['font-weight']);
    }
    if (els.docStyleItalicToggle && document.activeElement !== els.docStyleItalicToggle) {
      els.docStyleItalicToggle.checked = /^(italic|oblique)$/i.test(map['font-style'] || '');
    }
  }

  function documentStyleCssFromPanel() {
    var css = [];
    var font = normalizeDocumentFontName(els.docStyleFontSelect && els.docStyleFontSelect.value || DOCUMENT_DEFAULT_FONT);
    if (font) css.push('font-family:' + font);
    var size = clampNumber(els.docStyleSizeInput && els.docStyleSizeInput.value, 6, 144, Number(DOCUMENT_DEFAULT_FONT_SIZE));
    if (size) css.push('font-size:' + String(size).replace(/\.0$/, '') + 'pt');
    var color = els.docStyleColorInput && els.docStyleColorInput.value || '';
    if (/^#[0-9a-f]{6}$/i.test(color)) css.push('color:' + color);
    css.push('font-weight:' + (els.docStyleBoldToggle && els.docStyleBoldToggle.checked ? 'bold' : 'normal'));
    css.push('font-style:' + (els.docStyleItalicToggle && els.docStyleItalicToggle.checked ? 'italic' : 'normal'));
    var line = els.docStyleLineHeightSelect && els.docStyleLineHeightSelect.value || '';
    if (line) css.push('line-height:' + line);
    var before = els.docStyleBeforeInput && els.docStyleBeforeInput.value;
    var after = els.docStyleAfterInput && els.docStyleAfterInput.value;
    var indent = els.docStyleIndentInput && els.docStyleIndentInput.value;
    if (before !== '') css.push('margin-top:' + clampNumber(before, 0, 96, 0) + 'pt');
    if (after !== '') css.push('margin-bottom:' + clampNumber(after, 0, 96, 0) + 'pt');
    if (indent !== '') css.push('padding-left:' + clampNumber(indent, 0, 160, 0) + 'pt');
    return sanitizeStyleText(css.join(';'));
  }

  function applyDocumentStyleDefinitionToBlock(block, style) {
    if (!block || !style) return null;
    var target = block;
    if (target.tagName && target.tagName.toLowerCase() !== style.tag) target = replaceElementTag(target, style.tag);
    if (!target || !target.classList) return target;
    Object.keys(DOCUMENT_STYLE_DEFS).forEach(function (key) {
      var className = DOCUMENT_STYLE_DEFS[key].className;
      if (className) target.classList.remove(className);
    });
    if (style.className) target.classList.add.apply(target.classList, style.className.split(/\s+/));
    if (style.css) target.setAttribute('style', sanitizeStyleText(style.css));
    else target.removeAttribute('style');
    return target;
  }

  function applySelectedDocumentStyleFromPanel() {
    var tab = activeTab();
    if (!isDocumentTab(tab)) return;
    var key = selectedDocumentStyleKey();
    var block = nearestDocumentBlockNode(documentSelectionNode());
    var font = normalizeDocumentFontName(els.docStyleFontSelect && els.docStyleFontSelect.value || DOCUMENT_DEFAULT_FONT);
    addRecentDocumentFont(font);
    ensureGoogleDocumentFont(font, false);
    documentContentTransaction(function () {
      var styles = normalizeDocumentStyles(tab.documentStyles);
      styles[key].css = documentStyleCssFromPanel();
      tab.documentStyles = styles;
      if (block && block !== els.documentEditor) {
        var target = applyDocumentStyleDefinitionToBlock(block, styles[key]);
        placeCaretInElement(target);
      }
    }, 'Style applied.');
    updateDocumentStyleSummary(key);
  }

  function applySelectedDocumentStyleToAll() {
    var tab = activeTab();
    if (!isDocumentTab(tab)) return;
    var key = selectedDocumentStyleKey();
    var font = normalizeDocumentFontName(els.docStyleFontSelect && els.docStyleFontSelect.value || DOCUMENT_DEFAULT_FONT);
    addRecentDocumentFont(font);
    ensureGoogleDocumentFont(font, false);
    documentContentTransaction(function () {
      var styles = normalizeDocumentStyles(tab.documentStyles);
      styles[key].css = documentStyleCssFromPanel();
      tab.documentStyles = styles;
      applyDocumentStyleToMatchingBlocks(key);
    }, 'Style applied to matching blocks.');
    updateDocumentStyleSummary(key);
  }

  async function editSelectedDocumentStylePrompt() {
    var tab = activeTab();
    if (!isDocumentTab(tab)) return;
    var key = selectedDocumentStyleKey();
    var styles = normalizeDocumentStyles(tab.documentStyles);
    var current = styles[key] || styles.P;
    var raw = await showInputModal({
      title: 'Edit Style',
      message: current.label + ' CSS subset',
      value: current.css || '',
      okLabel: 'Apply'
    });
    if (raw == null) return;
    pushDocumentHistory(tab, 'style-edit');
    styles[key].css = sanitizeStyleText(raw);
    tab.documentStyles = styles;
    applyDocumentStyleToMatchingBlocks(key);
    tab.documentHtml = sanitizeDocumentHtml(els.documentEditor.innerHTML || defaultDocumentHtml());
    onDocumentTabContentChanged(tab);
    updateDocumentStyleSummary(key);
    setStatus('Style updated: ' + styles[key].label + '.', 'status-ok');
  }

  function updateSelectedDocumentStyleFromSelection() {
    var tab = activeTab();
    if (!isDocumentTab(tab)) return;
    var key = selectedDocumentStyleKey();
    var block = nearestDocumentBlockNode(documentSelectionNode());
    if (!block) return;
    pushDocumentHistory(tab, 'style-from-selection');
    var styles = normalizeDocumentStyles(tab.documentStyles);
    styles[key].tag = normalizeDocumentStyleTag(block.tagName && block.tagName.toLowerCase());
    styles[key].css = documentParagraphCssFromElement(block);
    tab.documentStyles = styles;
    applyDocumentStyleToMatchingBlocks(key);
    tab.documentHtml = sanitizeDocumentHtml(els.documentEditor.innerHTML || defaultDocumentHtml());
    onDocumentTabContentChanged(tab);
    updateDocumentStyleSummary(key);
    setStatus('Style captured from selection.', 'status-ok');
  }

  function resetSelectedDocumentStyle() {
    var tab = activeTab();
    if (!isDocumentTab(tab)) return;
    var key = selectedDocumentStyleKey();
    pushDocumentHistory(tab, 'style-reset');
    var styles = normalizeDocumentStyles(tab.documentStyles);
    styles[key] = normalizeDocumentStyles(DOCUMENT_STYLE_DEFS)[key];
    tab.documentStyles = styles;
    applyDocumentStyleToMatchingBlocks(key);
    tab.documentHtml = sanitizeDocumentHtml(els.documentEditor.innerHTML || defaultDocumentHtml());
    onDocumentTabContentChanged(tab);
    updateDocumentStyleSummary(key);
    setStatus('Style reset.', 'status-ok');
  }

  function applyDocumentStyleToMatchingBlocks(styleKey) {
    if (!els.documentEditor) return;
    var tab = activeTab();
    var style = normalizeDocumentStyles(tab && tab.documentStyles)[styleKey];
    if (!style) return;
    var selector = styleKey === 'P' ? 'p:not(.doc-title):not(.doc-caption)' :
      styleKey === 'TITLE' ? '.doc-title' :
      styleKey === 'CAPTION' ? '.doc-caption' :
      styleKey === 'QUOTE' ? 'blockquote.doc-quote' :
      styleKey === 'CODE' ? 'pre.doc-code' :
      style.tag;
    Array.prototype.forEach.call(els.documentEditor.querySelectorAll(selector), function (node) {
      applyDocumentStyleDefinitionToBlock(node, style);
    });
  }

  function paragraphControlValue(primary, secondary, fallback) {
    var active = document.activeElement;
    if (primary && active === primary) return primary.value;
    if (secondary && active === secondary) return secondary.value;
    if (primary && primary.value !== '') return primary.value;
    if (secondary && secondary.value !== '') return secondary.value;
    return fallback || '';
  }

  function applyDocumentParagraphControls() {
    var node = nearestDocumentBlockNode(documentSelectionNode());
    if (!node || node === els.documentEditor) return;
    var lineHeight = paragraphControlValue(els.docLineHeightSelect, els.docInspectorLineHeightSelect, '');
    var before = paragraphControlValue(els.docSpacingBeforeInput, els.docInspectorSpacingBeforeInput, '');
    var after = paragraphControlValue(els.docSpacingAfterInput, els.docInspectorSpacingAfterInput, '');
    var indent = paragraphControlValue(els.docIndentInput, els.docInspectorIndentInput, '');
    var hanging = paragraphControlValue(els.docHangingIndentInput, els.docInspectorHangingIndentInput, '');
    documentContentTransaction(function () {
      node.style.lineHeight = lineHeight ? sanitizeCssValue(lineHeight) : '';
      node.style.marginTop = before !== '' ? clampNumber(before, 0, 72, 0) + 'pt' : '';
      node.style.marginBottom = after !== '' ? clampNumber(after, 0, 72, 0) + 'pt' : '';
      node.style.paddingLeft = indent !== '' ? clampNumber(indent, 0, 120, 0) + 'pt' : '';
      node.style.textIndent = hanging !== '' ? clampNumber(hanging, -72, 72, 0) + 'pt' : '';
    }, 'Paragraph updated.');
  }

  function updateDocumentParagraphControls(node) {
    var block = nearestDocumentBlockNode(node);
    var style = block && block.style || {};
    var line = style.lineHeight || '';
    var before = cssPtValue(style.marginTop);
    var after = cssPtValue(style.marginBottom);
    var indent = cssPtValue(style.paddingLeft || style.marginLeft);
    var hanging = cssPtValue(style.textIndent);
    setDocumentControlValue(els.docLineHeightSelect, line);
    setDocumentControlValue(els.docInspectorLineHeightSelect, line);
    setDocumentControlValue(els.docSpacingBeforeInput, before);
    setDocumentControlValue(els.docInspectorSpacingBeforeInput, before);
    setDocumentControlValue(els.docSpacingAfterInput, after);
    setDocumentControlValue(els.docInspectorSpacingAfterInput, after);
    setDocumentControlValue(els.docIndentInput, indent);
    setDocumentControlValue(els.docInspectorIndentInput, indent);
    setDocumentControlValue(els.docHangingIndentInput, hanging);
    setDocumentControlValue(els.docInspectorHangingIndentInput, hanging);
  }

  function setDocumentControlValue(control, value) {
    if (!control || document.activeElement === control) return;
    control.value = value == null ? '' : String(value);
  }

  function cssPtValue(value) {
    value = String(value || '').trim();
    if (!value) return '';
    var match = /^(-?[0-9]+(?:\.[0-9]+)?)(pt|px|mm|cm|in)?$/i.exec(value);
    if (!match) return '';
    var num = Number(match[1]);
    var unit = (match[2] || 'pt').toLowerCase();
    if (unit === 'px') num = num * 72 / 96;
    else if (unit === 'mm') num = num * 72 / 25.4;
    else if (unit === 'cm') num = num * 72 / 2.54;
    else if (unit === 'in') num = num * 72;
    return String(Math.round(num * 10) / 10).replace(/\.0$/, '');
  }

  function insertDocumentPageBreak() {
    insertDocumentHtml('<div class="doc-page-break" contenteditable="false" data-break="page">Page break</div><p><br></p>');
  }

  function insertDocumentSectionBreak() {
    var columns = clampNumber(els.docColumnsSelect && els.docColumnsSelect.value, 1, 3, 1);
    insertDocumentHtml('<div class="doc-section-break" contenteditable="false" data-break="section">Section break</div><section class="doc-section" data-columns="' + columns + '"><p><br></p></section>');
  }

  function applyDocumentColumnsFromControls(event) {
    var tab = activeTab();
    if (!isDocumentTab(tab)) return;
    pushDocumentHistory(tab, 'columns');
    var source = event && event.target;
    var columns = clampNumber(source && source.value || els.docColumnsSelect && els.docColumnsSelect.value || els.docInspectorColumnsSelect && els.docInspectorColumnsSelect.value, 1, 3, 1);
    var current = normalizeDocumentSettings(tab.documentSettings);
    tab.documentSettings = normalizeDocumentSettings({
      pageSize: current.pageSize,
      orientation: current.orientation,
      marginsMm: current.marginsMm,
      zoom: current.zoom,
      columns: columns,
      headerText: current.headerText,
      footerText: current.footerText
    });
    var section = closestElement(documentSelectionNode(), 'section.doc-section');
    if (section) {
      documentContentTransaction(function () {
        section.setAttribute('data-columns', String(columns));
      }, 'Section columns updated.');
    } else {
      applyDocumentSettingsToSurface(tab);
      onDocumentTabContentChanged(tab);
      setStatus('Default section columns updated.', 'status-ok');
    }
    updateDocumentHeaderFooterControls(tab);
  }

  async function insertDocumentFootnotePrompt() {
    var tab = activeTab();
    if (!isDocumentTab(tab)) return;
    var selection = window.getSelection();
    var savedRange = selection && selection.rangeCount ? selection.getRangeAt(0).cloneRange() : null;
    var text = await showInputModal({
      title: 'Footnote',
      message: 'Footnote text',
      value: '',
      okLabel: 'Insert'
    });
    if (text == null) return;
    var safeText = escapeHtml(text || '');
    documentContentTransaction(function () {
      if (savedRange && selection) {
        selection.removeAllRanges();
        selection.addRange(savedRange);
      }
      els.documentEditor.focus();
      var id = 'fn-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 10000).toString(36);
      var nextNumber = documentFootnoteCount() + 1;
      var ref = document.createElement('sup');
      ref.className = 'doc-footnote-ref';
      ref.setAttribute('data-footnote-id', id);
      ref.textContent = String(nextNumber);
      var range = selection && selection.rangeCount ? selection.getRangeAt(0) : null;
      if (range) {
        range.collapse(false);
        range.insertNode(ref);
        range.setStartAfter(ref);
        range.collapse(true);
        selection.removeAllRanges();
        selection.addRange(range);
      } else {
        els.documentEditor.appendChild(ref);
      }
      var footnotes = ensureDocumentFootnotesElement();
      var div = document.createElement('div');
      div.className = 'doc-footnote';
      div.setAttribute('data-footnote-id', id);
      div.innerHTML = '<span class="doc-footnote-number">' + nextNumber + '</span><span>' + safeText + '</span>';
      footnotes.appendChild(div);
    }, 'Footnote inserted.');
  }

  function documentFootnoteCount() {
    return els.documentEditor ? els.documentEditor.querySelectorAll('.doc-footnote').length : 0;
  }

  function renumberDocumentFootnotes() {
    if (!els.documentEditor) return;
    var refs = Array.prototype.slice.call(els.documentEditor.querySelectorAll('.doc-footnote-ref[data-footnote-id]'));
    var notesById = Object.create(null);
    Array.prototype.forEach.call(els.documentEditor.querySelectorAll('.doc-footnote[data-footnote-id]'), function (note) {
      notesById[note.getAttribute('data-footnote-id')] = note;
    });
    refs.forEach(function (ref, index) {
      var id = ref.getAttribute('data-footnote-id');
      var number = String(index + 1);
      ref.textContent = number;
      if (notesById[id]) {
        var num = notesById[id].querySelector('.doc-footnote-number');
        if (!num) {
          num = document.createElement('span');
          num.className = 'doc-footnote-number';
          notesById[id].insertBefore(num, notesById[id].firstChild);
        }
        num.textContent = number;
      }
    });
  }

  function renderDocumentFootnoteList() {
    if (!els.docFootnoteList || !els.documentEditor) return;
    els.docFootnoteList.innerHTML = '';
    var notes = Array.prototype.slice.call(els.documentEditor.querySelectorAll('.doc-footnote[data-footnote-id]'));
    if (!notes.length) {
      appendDocumentReviewEmpty(els.docFootnoteList, 'No footnotes');
      return;
    }
    notes.forEach(function (note) {
      var id = note.getAttribute('data-footnote-id');
      var item = document.createElement('div');
      item.className = 'document-review-item';
      var text = document.createElement('button');
      text.type = 'button';
      text.textContent = (note.textContent || '').trim().slice(0, 90) || 'Footnote';
      text.addEventListener('click', function () { jumpToDocumentFootnote(id, false); });
      var edit = document.createElement('button');
      edit.type = 'button';
      edit.textContent = 'Edit';
      edit.addEventListener('click', function () { editDocumentFootnote(id); });
      var del = document.createElement('button');
      del.type = 'button';
      del.textContent = 'Delete';
      del.addEventListener('click', function () { deleteDocumentFootnote(id); });
      item.appendChild(text);
      item.appendChild(edit);
      item.appendChild(del);
      els.docFootnoteList.appendChild(item);
    });
  }

  function jumpToDocumentFootnote(id, reference) {
    var selector = reference ? '.doc-footnote-ref[data-footnote-id="' + cssEscape(id) + '"]' : '.doc-footnote[data-footnote-id="' + cssEscape(id) + '"]';
    var node = els.documentEditor && els.documentEditor.querySelector(selector);
    if (!node) return;
    node.scrollIntoView({ block: 'center' });
    placeCaretInElement(node);
  }

  async function editDocumentFootnote(id) {
    var note = els.documentEditor && els.documentEditor.querySelector('.doc-footnote[data-footnote-id="' + cssEscape(id) + '"]');
    if (!note) return;
    var number = note.querySelector('.doc-footnote-number');
    var current = note.textContent || '';
    if (number) current = current.replace(number.textContent || '', '').trim();
    var raw = await showInputModal({ title: 'Footnote', message: 'Edit footnote text', value: current, okLabel: 'Apply' });
    if (raw == null) return;
    documentContentTransaction(function () {
      note.innerHTML = '<span class="doc-footnote-number"></span><span>' + escapeHtml(raw) + '</span>';
    }, 'Footnote updated.');
  }

  function deleteDocumentFootnote(id) {
    documentContentTransaction(function () {
      var ref = els.documentEditor.querySelector('.doc-footnote-ref[data-footnote-id="' + cssEscape(id) + '"]');
      var note = els.documentEditor.querySelector('.doc-footnote[data-footnote-id="' + cssEscape(id) + '"]');
      if (ref) ref.remove();
      if (note) note.remove();
    }, 'Footnote deleted.');
  }

  function ensureDocumentFootnotesElement() {
    var footnotes = els.documentEditor.querySelector('.doc-footnotes');
    if (!footnotes) {
      footnotes = document.createElement('section');
      footnotes.className = 'doc-footnotes';
      footnotes.setAttribute('data-footnotes', 'true');
      footnotes.innerHTML = '<p class="doc-caption">Footnotes</p>';
      els.documentEditor.appendChild(footnotes);
    }
    return footnotes;
  }

  function updateDocumentHeaderFooterControls(tab) {
    var settings = normalizeDocumentSettings(tab && tab.documentSettings);
    if (els.docHeaderInput && document.activeElement !== els.docHeaderInput) els.docHeaderInput.value = settings.headerText || '';
    if (els.docFooterInput && document.activeElement !== els.docFooterInput) els.docFooterInput.value = settings.footerText || '';
    if (els.docColumnsSelect && document.activeElement !== els.docColumnsSelect) els.docColumnsSelect.value = String(settings.columns || 1);
    if (els.docInspectorColumnsSelect && document.activeElement !== els.docInspectorColumnsSelect) els.docInspectorColumnsSelect.value = String(settings.columns || 1);
  }

  function updateDocumentHeaderFooterFromControls() {
    var tab = activeTab();
    if (!isDocumentTab(tab)) return;
    pushDocumentHistory(tab, 'page-setup');
    var current = normalizeDocumentSettings(tab.documentSettings);
    tab.documentSettings = normalizeDocumentSettings({
      pageSize: current.pageSize,
      orientation: current.orientation,
      marginsMm: current.marginsMm,
      zoom: current.zoom,
      columns: current.columns,
      headerText: els.docHeaderInput && els.docHeaderInput.value || '',
      footerText: els.docFooterInput && els.docFooterInput.value || ''
    });
    applyDocumentSettingsToSurface(tab);
    onDocumentTabContentChanged(tab);
    setStatus('Header/footer updated.', 'status-ok');
  }

  function showDocumentInspectorTab(tabName) {
    var panels = {
      styles: els.docInspectorStyles,
      paragraph: els.docInspectorParagraph,
      page: els.docInspectorPage,
      object: els.docInspectorObject,
      table: els.docInspectorTable,
      review: els.docInspectorReviewPanel
    };
    var selected = panels[tabName] ? tabName : 'styles';
    Object.keys(panels).forEach(function (key) {
      if (panels[key]) panels[key].hidden = key !== selected;
    });
    document.querySelectorAll('[data-doc-inspector-tab]').forEach(function (button) {
      button.classList.toggle('active', button.getAttribute('data-doc-inspector-tab') === selected);
    });
  }

  function updateDocumentOutlineAndReview() {
    var tab = activeTab();
    if (!isDocumentTab(tab) || !els.documentEditor) return;
    var text = els.documentEditor.textContent || '';
    var words = text.trim() ? text.trim().split(/\s+/).length : 0;
    var chars = text.replace(/\s/g, '').length;
    var status = words + ' words, ' + chars + ' chars';
    var pages = estimateDocumentPageCount();
    if (els.docReviewStatusText) els.docReviewStatusText.textContent = words + ' words, ' + pages + ' pages';
    if (els.docInspectorReview) els.docInspectorReview.textContent = status + ' - about ' + pages + ' page(s)';
    if (els.docObjectSummary) {
      var objectText = state.documentObject.node
        ? (state.documentObject.kind === 'image' ? 'Image selected' : state.documentObject.kind === 'table' ? 'Table selected' : 'Object selected')
        : 'No object selected';
      els.docObjectSummary.textContent = objectText;
    }
    if (els.docTableSummary) {
      var table = state.documentObject.kind === 'table' ? state.documentObject.node : null;
      var rows = table ? table.querySelectorAll('tr').length : 0;
      var cols = table && table.querySelector('tr') ? table.querySelector('tr').children.length : 0;
      els.docTableSummary.textContent = table ? (rows + ' rows, ' + cols + ' columns') : 'No table selected';
    }
    if (!els.docOutlineList) return;
    renderDocumentFootnoteList();
    renderDocumentCommentList();
    renderDocumentCompatibilityList();
    els.docOutlineList.innerHTML = '';
    var headings = Array.prototype.slice.call(els.documentEditor.querySelectorAll('.doc-title,h1,h2,h3'));
    if (state.ui.selectedDocumentHeadingId && !documentHeadingById(state.ui.selectedDocumentHeadingId)) {
      state.ui.selectedDocumentHeadingId = '';
    }
    updateDocumentOutlineActions();
    if (!headings.length) {
      var empty = document.createElement('div');
      empty.className = 'document-outline-empty';
      empty.textContent = 'No headings yet';
      els.docOutlineList.appendChild(empty);
      return;
    }
    headings.forEach(function (heading, index) {
      if (!heading.id) heading.id = 'doc-heading-' + index + '-' + Date.now().toString(36);
      var button = document.createElement('button');
      button.type = 'button';
      var tag = heading.tagName ? heading.tagName.toLowerCase() : 'p';
      button.className = 'document-outline-item document-outline-' + tag;
      if (heading.id === state.ui.selectedDocumentHeadingId) button.classList.add('is-selected');
      button.setAttribute('data-heading-id', heading.id);
      if (tag === 'h2') button.setAttribute('data-level', '2');
      else if (tag === 'h3') button.setAttribute('data-level', '3');
      button.textContent = (heading.textContent || 'Untitled').trim().slice(0, 80) || 'Untitled';
      button.addEventListener('click', function () {
        selectDocumentHeading(heading);
      });
      els.docOutlineList.appendChild(button);
    });
    updateDocumentOutlineActions();
  }

  function documentHeadingById(id) {
    if (!id || !els.documentEditor) return null;
    return els.documentEditor.querySelector('#' + cssEscape(id));
  }

  function selectDocumentHeading(heading) {
    if (!heading) return;
    if (!heading.id) heading.id = 'doc-heading-' + Date.now().toString(36);
    state.ui.selectedDocumentHeadingId = heading.id;
    heading.scrollIntoView({ block: 'center' });
    placeCaretInElement(heading);
    updateDocumentControlsFromSelection();
    updateDocumentOutlineAndReview();
  }

  function updateDocumentOutlineActions() {
    var hasHeading = !!documentHeadingById(state.ui.selectedDocumentHeadingId);
    [els.docOutlineMoveUpBtn, els.docOutlineMoveDownBtn, els.docOutlineDuplicateBtn, els.docOutlineDeleteBtn].forEach(function (button) {
      if (button) button.disabled = !hasHeading;
    });
    if (els.docInsertTocBtn) els.docInsertTocBtn.disabled = !els.documentEditor || !els.documentEditor.querySelector('.doc-title,h1,h2,h3');
  }

  function isDocumentHeadingNode(node) {
    if (!node || node.nodeType !== 1) return false;
    var tag = node.tagName ? node.tagName.toLowerCase() : '';
    return tag === 'h1' || tag === 'h2' || tag === 'h3' || (node.classList && node.classList.contains('doc-title'));
  }

  function documentHeadingLevel(node) {
    if (!node) return 9;
    if (node.classList && node.classList.contains('doc-title')) return 0;
    var tag = node.tagName ? node.tagName.toLowerCase() : '';
    if (tag === 'h1') return 1;
    if (tag === 'h2') return 2;
    if (tag === 'h3') return 3;
    return 9;
  }

  function documentSectionNodesForHeading(heading) {
    if (!heading || !heading.parentNode) return [];
    var level = documentHeadingLevel(heading);
    var nodes = [];
    var node = heading;
    while (node) {
      if (node !== heading && isDocumentHeadingNode(node) && documentHeadingLevel(node) <= level) break;
      nodes.push(node);
      node = node.nextSibling;
    }
    return nodes;
  }

  function nextDocumentSectionStart(heading) {
    var nodes = documentSectionNodesForHeading(heading);
    return nodes.length ? nodes[nodes.length - 1].nextSibling : null;
  }

  function previousDocumentPeerHeading(heading) {
    var level = documentHeadingLevel(heading);
    var node = heading && heading.previousSibling;
    while (node) {
      if (isDocumentHeadingNode(node) && documentHeadingLevel(node) <= level) return node;
      node = node.previousSibling;
    }
    return null;
  }

  function nextDocumentPeerHeading(heading) {
    var level = documentHeadingLevel(heading);
    var node = nextDocumentSectionStart(heading);
    while (node) {
      if (isDocumentHeadingNode(node) && documentHeadingLevel(node) <= level) return node;
      node = node.nextSibling;
    }
    return null;
  }

  function moveSelectedDocumentSection(direction) {
    var heading = documentHeadingById(state.ui.selectedDocumentHeadingId);
    if (!heading || !heading.parentNode) return;
    var targetHeading = direction < 0 ? previousDocumentPeerHeading(heading) : nextDocumentPeerHeading(heading);
    if (!targetHeading) return;
    documentContentTransaction(function () {
      var parent = heading.parentNode;
      var fragment = document.createDocumentFragment();
      documentSectionNodesForHeading(heading).forEach(function (node) { fragment.appendChild(node); });
      if (direction < 0) {
        parent.insertBefore(fragment, targetHeading);
      } else {
        parent.insertBefore(fragment, nextDocumentSectionStart(targetHeading));
      }
    }, 'Section moved.');
    selectDocumentHeading(documentHeadingById(state.ui.selectedDocumentHeadingId));
  }

  function duplicateSelectedDocumentSection() {
    var heading = documentHeadingById(state.ui.selectedDocumentHeadingId);
    if (!heading || !heading.parentNode) return;
    var newId = '';
    documentContentTransaction(function () {
      var parent = heading.parentNode;
      var fragment = document.createDocumentFragment();
      documentSectionNodesForHeading(heading).forEach(function (node, index) {
        var clone = node.cloneNode(true);
        if (index === 0 && clone.nodeType === 1) {
          newId = 'doc-heading-' + Date.now().toString(36);
          clone.id = newId;
        }
        fragment.appendChild(clone);
      });
      parent.insertBefore(fragment, nextDocumentSectionStart(heading));
    }, 'Section duplicated.');
    if (newId) selectDocumentHeading(documentHeadingById(newId));
  }

  function deleteSelectedDocumentSection() {
    var heading = documentHeadingById(state.ui.selectedDocumentHeadingId);
    if (!heading) return;
    documentContentTransaction(function () {
      documentSectionNodesForHeading(heading).forEach(function (node) { node.remove(); });
    }, 'Section deleted.');
    state.ui.selectedDocumentHeadingId = '';
    updateDocumentOutlineAndReview();
  }

  function insertDocumentTableOfContents() {
    if (!isDocumentTab(activeTab()) || !els.documentEditor) return;
    var headings = Array.prototype.slice.call(els.documentEditor.querySelectorAll('.doc-title,h1,h2,h3'));
    if (!headings.length) {
      setStatus('No headings for table of contents.', 'status-warning');
      return;
    }
    var html = '<div class="doc-toc"><p class="doc-caption">Table of Contents</p>';
    headings.forEach(function (heading) {
      var level = documentHeadingLevel(heading);
      var text = escapeHtml((heading.textContent || 'Untitled').trim() || 'Untitled');
      html += '<p style="padding-left:' + Math.max(0, level) * 12 + 'pt">' + text + '</p>';
    });
    html += '</div><p><br></p>';
    insertDocumentHtml(html);
  }

  function estimateDocumentPageCount() {
    if (!els.documentEditor) return 1;
    var pageHeight = parseCssPixels(window.getComputedStyle(els.documentEditor).minHeight) || els.documentEditor.clientHeight || 1000;
    return Math.max(1, Math.ceil((els.documentEditor.scrollHeight || pageHeight) / Math.max(1, pageHeight)));
  }

  function appendDocumentReviewEmpty(target, text) {
    var empty = document.createElement('div');
    empty.className = 'document-review-empty';
    empty.textContent = text;
    target.appendChild(empty);
  }

  function renderDocumentCommentList() {
    if (!els.docCommentList) return;
    var tab = activeTab();
    var comments = normalizeDocumentComments(tab && tab.documentComments);
    els.docCommentList.innerHTML = '';
    if (!comments.length) {
      appendDocumentReviewEmpty(els.docCommentList, 'No comments');
      return;
    }
    comments.forEach(function (comment) {
      var item = document.createElement('div');
      item.className = 'document-review-item';
      var jump = document.createElement('button');
      jump.type = 'button';
      jump.textContent = comment.text.slice(0, 90);
      jump.addEventListener('click', function () { jumpToDocumentComment(comment.id); });
      var edit = document.createElement('button');
      edit.type = 'button';
      edit.textContent = 'Edit';
      edit.addEventListener('click', function () { editDocumentComment(comment.id); });
      var del = document.createElement('button');
      del.type = 'button';
      del.textContent = 'Delete';
      del.addEventListener('click', function () { deleteDocumentComment(comment.id); });
      item.appendChild(jump);
      item.appendChild(edit);
      item.appendChild(del);
      els.docCommentList.appendChild(item);
    });
  }

  async function addDocumentCommentPrompt() {
    var tab = activeTab();
    if (!isDocumentTab(tab)) return;
    var selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || selection.isCollapsed || !els.documentEditor.contains(selection.getRangeAt(0).commonAncestorContainer)) {
      setStatus('Select document text before adding a comment.', 'status-warning');
      return;
    }
    var savedRange = selection.getRangeAt(0).cloneRange();
    var text = await showInputModal({ title: 'Comment', message: 'Comment for selected text', value: '', okLabel: 'Add' });
    if (text == null || !String(text).trim()) return;
    documentContentTransaction(function () {
      selection.removeAllRanges();
      selection.addRange(savedRange);
      var id = 'comment-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 10000).toString(36);
      var range = selection.getRangeAt(0);
      var span = document.createElement('span');
      span.className = 'doc-comment-anchor';
      span.setAttribute('data-comment-id', id);
      span.title = text;
      span.appendChild(range.extractContents());
      range.insertNode(span);
      tab.documentComments = normalizeDocumentComments((tab.documentComments || []).concat([{
        id: id,
        text: text,
        author: 'VellumOS',
        createdAt: Date.now()
      }]));
    }, 'Comment added.');
  }

  function jumpToDocumentComment(id) {
    var node = els.documentEditor && els.documentEditor.querySelector('.doc-comment-anchor[data-comment-id="' + cssEscape(id) + '"]');
    if (!node) return;
    node.scrollIntoView({ block: 'center' });
    placeCaretInElement(node);
  }

  async function editDocumentComment(id) {
    var tab = activeTab();
    if (!isDocumentTab(tab)) return;
    var comments = normalizeDocumentComments(tab.documentComments);
    var comment = comments.find(function (item) { return item.id === id; });
    if (!comment) return;
    var text = await showInputModal({ title: 'Comment', message: 'Edit comment', value: comment.text, okLabel: 'Apply' });
    if (text == null) return;
    pushDocumentHistory(tab, 'comment-edit');
    comment.text = text;
    tab.documentComments = normalizeDocumentComments(comments);
    var anchor = els.documentEditor && els.documentEditor.querySelector('.doc-comment-anchor[data-comment-id="' + cssEscape(id) + '"]');
    if (anchor) anchor.title = text;
    onDocumentTabContentChanged(tab);
  }

  function deleteDocumentComment(id) {
    var tab = activeTab();
    if (!isDocumentTab(tab)) return;
    documentContentTransaction(function () {
      var anchor = els.documentEditor.querySelector('.doc-comment-anchor[data-comment-id="' + cssEscape(id) + '"]');
      if (anchor) {
        while (anchor.firstChild) anchor.parentNode.insertBefore(anchor.firstChild, anchor);
        anchor.remove();
      }
      tab.documentComments = normalizeDocumentComments(tab.documentComments).filter(function (item) { return item.id !== id; });
    }, 'Comment deleted.');
  }

  function renderDocumentCompatibilityList() {
    if (!els.docCompatList) return;
    var report = documentCompatibilityReport(activeTab());
    els.docCompatList.innerHTML = '';
    report.forEach(function (entry) {
      var item = document.createElement('div');
      item.className = 'document-compat-item document-compat-' + entry.level;
      item.textContent = entry.label;
      els.docCompatList.appendChild(item);
    });
  }

  function documentCompatibilityReport(tab) {
    if (!isDocumentTab(tab)) return [];
    var out = [];
    var html = tab.id === state.activeTabId && els.documentEditor ? stripTransientDocumentHtml(els.documentEditor.innerHTML || '') : (tab.documentHtml || '');
    var doc = new DOMParser().parseFromString('<body>' + html + '</body>', 'text/html');
    if (!tab.documentWarnings || !tab.documentWarnings.length) out.push({ level: 'safe', label: 'Safe ODT subset' });
    else out.push({ level: 'warn', label: 'Will normalize imported advanced features' });
    if (doc.querySelector('table table')) out.push({ level: 'unsupported', label: 'Unsupported: nested tables will flatten' });
    if (doc.querySelector('[rowspan],[colspan]')) out.push({ level: 'warn', label: 'Simple merged cells will be exported' });
    if (doc.querySelector('.doc-table-header,.doc-table-banded')) out.push({ level: 'warn', label: 'Table styling exports as simple cell formatting' });
    if (!sameDocumentStyles(tab.documentStyles, DOCUMENT_STYLE_DEFS)) out.push({ level: 'safe', label: 'Custom paragraph styles supported' });
    if (normalizeDocumentComments(tab.documentComments).length) out.push({ level: 'warn', label: 'Comments export as simple annotations' });
    if (doc.querySelector('.doc-footnote-ref')) out.push({ level: 'safe', label: 'Footnotes supported' });
    if (doc.querySelector('figure.doc-image-frame,img')) out.push({ level: 'safe', label: 'Image size, wrap and alt text supported' });
    return out;
  }

  function printDocumentTab() {
    if (!isDocumentTab(activeTab())) return;
    syncActiveDocumentTab();
    window.print();
  }

  function execDocumentCommand(command, value) {
    var tab = activeTab();
    if (!isDocumentTab(tab)) return;
    els.documentEditor.focus();
    try {
      pushDocumentHistory(tab, command || 'command');
      document.execCommand(command, false, value || null);
    } catch (error) {
      setStatus('Document command failed: ' + errorMessage(error), 'status-error');
      return;
    }
    tab.documentHtml = els.documentEditor.innerHTML || defaultDocumentHtml();
    onDocumentTabContentChanged(tab);
  }

  function insertDocumentHtml(html) {
    var tab = activeTab();
    if (!isDocumentTab(tab)) return;
    els.documentEditor.focus();
    pushDocumentHistory(tab, 'insert-html');
    document.execCommand('insertHTML', false, html || '');
    renumberDocumentFootnotes();
    tab.documentHtml = els.documentEditor.innerHTML || defaultDocumentHtml();
    onDocumentTabContentChanged(tab);
  }

  function applyDocumentInlineStyle(css) {
    var style = sanitizeStyleText(css);
    if (!style) return;
    var tab = activeTab();
    if (isDocumentTab(tab)) pushDocumentHistory(tab, 'inline-style');
    var selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
      execDocumentCommand('insertHTML', '<span style="' + escapeHtml(style) + '">&#8203;</span>');
      return;
    }
    var range = selection.getRangeAt(0);
    var span = document.createElement('span');
    span.setAttribute('style', style);
    span.appendChild(range.extractContents());
    range.insertNode(span);
    range.selectNodeContents(span);
    selection.removeAllRanges();
    selection.addRange(range);
    if (isDocumentTab(tab)) {
      tab.documentHtml = els.documentEditor.innerHTML || defaultDocumentHtml();
      onDocumentTabContentChanged(tab);
    }
  }

  async function insertDocumentImage() {
    var tab = activeTab();
    if (!isDocumentTab(tab)) return;
    if (sdk && sdk.fileDialog && sdk.fileDialog.open) {
      try {
        var result = await sdk.fileDialog.open({
          recentApp: APP_ID,
          title: 'Insert Image',
          allowFile: true,
          allowHome: true,
          allowServer: true,
          maxBytes: 6 * 1024 * 1024
        });
        if (!result || result.content == null) {
          if (els.documentImageInput) els.documentImageInput.click();
          return;
        }
        var bytes = decodeBinaryPayload(result.content, { encoding: result.encoding }, result.filename || '');
        var mime = String(result.mimeType || mimeForImagePath(result.filename || '') || 'image/png').split(';')[0];
        insertDocumentImageDataUrl('data:' + mime + ';base64,' + bytesToBase64(bytes));
        return;
      } catch (error) {
        setStatus('Image insert failed: ' + errorMessage(error), 'status-warning');
      }
    }
    if (els.documentImageInput) els.documentImageInput.click();
  }

  function insertDocumentImageFromInput() {
    var file = els.documentImageInput.files && els.documentImageInput.files[0];
    els.documentImageInput.value = '';
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      insertDocumentImageDataUrl(String(reader.result || ''));
    };
    reader.onerror = function () {
      setStatus('Could not read image file.', 'status-error');
    };
    reader.readAsDataURL(file);
  }

  function onDocumentEditorDrop(event) {
    if (!isDocumentTab(activeTab())) return;
    var files = event.dataTransfer && event.dataTransfer.files;
    if (!files || !files.length) return;
    var file = Array.prototype.find.call(files, function (item) { return /^image\//i.test(item.type || ''); });
    if (!file) return;
    event.preventDefault();
    var reader = new FileReader();
    reader.onload = function () { insertDocumentImageDataUrl(String(reader.result || '')); };
    reader.onerror = function () { setStatus('Could not read dropped image.', 'status-error'); };
    reader.readAsDataURL(file);
  }

  function insertDocumentImageDataUrl(dataUrl) {
    if (!/^data:image\//i.test(String(dataUrl || ''))) {
      setStatus('Only local image data can be inserted into ODT documents.', 'status-warning');
      return;
    }
    insertDocumentHtml('<figure class="doc-image-frame" data-align="center" data-wrap="inline" style="width:360px"><img src="' + escapeHtml(dataUrl) + '" alt=""></figure>');
  }

  function updateDocumentPageControls(tab) {
    var settings = normalizeDocumentSettings(tab && tab.documentSettings);
    if (els.docPageSizeSelect) els.docPageSizeSelect.value = settings.pageSize;
    if (els.docPageOrientationSelect) els.docPageOrientationSelect.value = settings.orientation;
    if (els.docZoomSelect) els.docZoomSelect.value = String(settings.zoom);
  }

  function updateDocumentPageSettingsFromControls() {
    var tab = activeTab();
    if (!isDocumentTab(tab)) return;
    pushDocumentHistory(tab, 'header-footer');
    var current = normalizeDocumentSettings(tab.documentSettings);
    tab.documentSettings = normalizeDocumentSettings({
      pageSize: els.docPageSizeSelect && els.docPageSizeSelect.value || current.pageSize,
      orientation: els.docPageOrientationSelect && els.docPageOrientationSelect.value || current.orientation,
      marginsMm: current.marginsMm,
      zoom: Number(els.docZoomSelect && els.docZoomSelect.value) || current.zoom,
      columns: current.columns,
      headerText: current.headerText,
      footerText: current.footerText
    });
    applyDocumentSettingsToSurface(tab);
    onDocumentTabContentChanged(tab);
    setStatus('Document page setup updated.', 'status-ok');
  }

  async function promptDocumentMargins() {
    var tab = activeTab();
    if (!isDocumentTab(tab)) return;
    var current = normalizeDocumentSettings(tab.documentSettings);
    var m = current.marginsMm;
    var raw = await showInputModal({
      title: 'Page Margins',
      message: 'Margins in mm: top, right, bottom, left',
      value: [m.top, m.right, m.bottom, m.left].join(', '),
      okLabel: 'Apply'
    });
    if (!raw) return;
    var parts = String(raw).split(/[,;\s]+/).map(function (part) { return Number(part.replace(',', '.')); }).filter(function (num) { return Number.isFinite(num); });
    if (parts.length < 1) return;
    pushDocumentHistory(tab, 'margins');
    tab.documentSettings = normalizeDocumentSettings({
      pageSize: current.pageSize,
      orientation: current.orientation,
      zoom: current.zoom,
      columns: current.columns,
      headerText: current.headerText,
      footerText: current.footerText,
      marginsMm: {
        top: parts[0],
        right: parts.length > 1 ? parts[1] : parts[0],
        bottom: parts.length > 2 ? parts[2] : parts[0],
        left: parts.length > 3 ? parts[3] : (parts.length > 1 ? parts[1] : parts[0])
      }
    });
    applyDocumentSettingsToSurface(tab);
    onDocumentTabContentChanged(tab);
    setStatus('Document margins updated.', 'status-ok');
  }

  function applyDocumentSettingsToSurface(tab) {
    if (!els.documentEditor) return;
    var settings = normalizeDocumentSettings(tab && tab.documentSettings);
    var size = documentPageSizeMm(settings);
    var zoom = clampNumber(settings.zoom, 0.5, 2, 1);
    els.documentEditor.style.setProperty('--document-page-width', (size.width * zoom).toFixed(2) + 'mm');
    els.documentEditor.style.setProperty('--document-page-height', (size.height * zoom).toFixed(2) + 'mm');
    els.documentEditor.style.setProperty('--document-margin-top', (settings.marginsMm.top * zoom).toFixed(2) + 'mm');
    els.documentEditor.style.setProperty('--document-margin-right', (settings.marginsMm.right * zoom).toFixed(2) + 'mm');
    els.documentEditor.style.setProperty('--document-margin-bottom', (settings.marginsMm.bottom * zoom).toFixed(2) + 'mm');
    els.documentEditor.style.setProperty('--document-margin-left', (settings.marginsMm.left * zoom).toFixed(2) + 'mm');
    els.documentEditor.setAttribute('data-page-size', settings.pageSize);
    els.documentEditor.setAttribute('data-page-orientation', settings.orientation);
    els.documentEditor.setAttribute('data-columns', String(settings.columns || 1));
    if (settings.headerText) els.documentEditor.setAttribute('data-header', settings.headerText);
    else els.documentEditor.removeAttribute('data-header');
    if (settings.footerText) els.documentEditor.setAttribute('data-footer', settings.footerText);
    else els.documentEditor.removeAttribute('data-footer');
    updateDocumentPageControls({ documentSettings: settings });
    updateDocumentHeaderFooterControls({ documentSettings: settings });
    positionDocumentObjectResizeHandle();
  }

  async function insertDocumentTablePrompt() {
    if (!isDocumentTab(activeTab())) return;
    var raw = await showInputModal({
      title: 'Insert Table',
      message: 'Rows x columns',
      value: '3x3',
      okLabel: 'Insert'
    });
    if (!raw) return;
    var match = /(\d+)\D+(\d+)/.exec(String(raw));
    var rows = clampNumber(match ? Number(match[1]) : 3, 1, 40, 3);
    var cols = clampNumber(match ? Number(match[2]) : 3, 1, 20, 3);
    var html = '<table class="doc-table"><tbody>';
    for (var r = 0; r < rows; r++) {
      html += '<tr>';
      for (var c = 0; c < cols; c++) html += '<td><p><br></p></td>';
      html += '</tr>';
    }
    html += '</tbody></table><p><br></p>';
    insertDocumentHtml(html);
  }

  function onDocumentEditorClick(event) {
    var target = event.target;
    var imageFigure = closestElement(target, 'figure.doc-image-frame');
    var image = imageFigure ? null : closestElement(target, 'img');
    var table = closestElement(target, 'table');
    var cell = closestElement(target, 'td,th');
    if (imageFigure) {
      setDocumentObjectSelection(imageFigure, 'image', null);
    } else if (image) {
      setDocumentObjectSelection(image, 'image', null);
    } else if (table) {
      setDocumentObjectSelection(table, 'table', cell);
    } else {
      clearDocumentObjectSelection();
    }
  }

  function onDocumentEditorKeyDown(event) {
    if (event.key === 'Delete' && state.documentObject.node) {
      event.preventDefault();
      deleteSelectedDocumentObject();
    }
  }

  function setDocumentObjectSelection(node, kind, cell) {
    clearDocumentObjectSelection();
    if (!node || !els.documentEditor || !els.documentEditor.contains(node)) return;
    state.documentObject.node = node;
    state.documentObject.kind = kind || '';
    state.documentObject.cell = cell || null;
    node.classList.add('doc-object-selected');
    if (cell) cell.classList.add('doc-object-selected');
    if (kind === 'table') showDocumentInspectorTab('table');
    else if (kind === 'image') showDocumentInspectorTab('object');
    updateDocumentObjectInspector();
    positionDocumentObjectResizeHandle();
  }

  function clearDocumentObjectSelection() {
    if (state.documentObject.node && state.documentObject.node.classList) state.documentObject.node.classList.remove('doc-object-selected');
    if (state.documentObject.cell && state.documentObject.cell.classList) state.documentObject.cell.classList.remove('doc-object-selected');
    state.documentObject.node = null;
    state.documentObject.kind = '';
    state.documentObject.cell = null;
    if (els.docObjectResizeHandle) els.docObjectResizeHandle.hidden = true;
    updateDocumentObjectInspector();
  }

  function updateDocumentObjectInspector() {
    var node = state.documentObject.node;
    var kind = state.documentObject.kind;
    var isImage = !!node && kind === 'image';
    var isTable = !!node && kind === 'table';
    if (els.documentToolbar) {
      els.documentToolbar.classList.toggle('has-object-selection', !!node);
      els.documentToolbar.classList.toggle('has-image-selection', isImage);
      els.documentToolbar.classList.toggle('has-table-selection', isTable);
    }
    [els.docObjectWidthInput, els.docObjectHeightInput, els.docObjectAlignSelect, els.docObjectWrapSelect,
      els.docObjectAltInput, els.docCaptionBtn, els.docObjectFitWidthBtn, els.docObjectOriginalBtn,
      els.docBringForwardBtn, els.docSendBackwardBtn, els.docObjectRemoveBtn,
      els.docObjectPanelWidthInput, els.docObjectPanelHeightInput, els.docObjectPanelAlignSelect,
      els.docObjectPanelWrapSelect, els.docObjectPanelAltInput, els.docObjectPanelApplyBtn,
      els.docObjectPanelFitWidthBtn, els.docObjectPanelOriginalBtn, els.docObjectPanelCaptionBtn,
      els.docObjectPanelRemoveBtn].forEach(function (control) {
      if (control) control.disabled = !isImage && !isTable;
    });
    [els.docTableAddRowBtn, els.docTableAddColumnBtn, els.docTableDeleteRowBtn, els.docTableDeleteColumnBtn,
      els.docTableMergeBtn, els.docTableSplitBtn, els.docTableCellColorInput, els.docTablePaddingInput,
      els.docTableBorderBtn, els.docTableDeleteBtn, els.docTableCellAlignSelect,
      els.docTableCellVAlignSelect, els.docTableCellColorPanelInput,
      els.docTablePaddingPanelInput, els.docTableHeaderRowToggle, els.docTableStyleSelect,
      els.docTableCellApplyBtn, els.docTableBorderPanelBtn, els.docTablePanelAddRowBtn,
      els.docTablePanelAddColumnBtn, els.docTablePanelDeleteRowBtn,
      els.docTablePanelDeleteColumnBtn, els.docTablePanelMergeBtn,
      els.docTablePanelSplitBtn, els.docTablePanelDeleteBtn].forEach(function (control) {
      if (control) control.disabled = !isTable;
    });
    if (els.docObjectLockRatioToggle) {
      els.docObjectLockRatioToggle.disabled = !isImage;
      els.docObjectLockRatioToggle.checked = state.ui.documentObjectLockRatio !== false;
    }
    if (els.docObjectSummary) els.docObjectSummary.textContent = !node ? 'No object selected' : (isImage ? 'Image selected' : isTable ? 'Table selected' : 'Object selected');
    if (els.docTableSummary) {
      var rows = isTable ? node.querySelectorAll('tr').length : 0;
      var cols = isTable && node.querySelector('tr') ? node.querySelector('tr').children.length : 0;
      els.docTableSummary.textContent = isTable ? (rows + ' rows, ' + cols + ' columns') : 'No table selected';
    }
    if (els.docTableCellSummary) els.docTableCellSummary.textContent = isTable ? selectedTableCellSummary(node, state.documentObject.cell) : 'No cell selected';
    if (!node) return;
    var rect = node.getBoundingClientRect();
    var widthValue = Math.round(rect.width || parseCssPixels(node.style && node.style.width) || 0) || '';
    var heightValue = Math.round(rect.height || parseCssPixels(node.style && node.style.height) || 0) || '';
    var alignValue = node.getAttribute('data-align') || inferDocumentObjectAlign(node);
    var wrapValue = node.getAttribute('data-wrap') || 'inline';
    setDocumentControlValue(els.docObjectWidthInput, widthValue);
    setDocumentControlValue(els.docObjectPanelWidthInput, widthValue);
    setDocumentControlValue(els.docObjectHeightInput, heightValue);
    setDocumentControlValue(els.docObjectPanelHeightInput, heightValue);
    setDocumentControlValue(els.docObjectAlignSelect, alignValue);
    setDocumentControlValue(els.docObjectPanelAlignSelect, alignValue);
    setDocumentControlValue(els.docObjectWrapSelect, wrapValue);
    setDocumentControlValue(els.docObjectPanelWrapSelect, wrapValue);
    if (isTable && state.documentObject.cell) {
      var cell = state.documentObject.cell;
      var cellColor = rgbToHex(cell.style.backgroundColor || '#ffffff');
      var cellPadding = parseCssPixels(cell.style.padding) || '';
      setDocumentControlValue(els.docTableCellColorInput, cellColor);
      setDocumentControlValue(els.docTableCellColorPanelInput, cellColor);
      setDocumentControlValue(els.docTablePaddingInput, cellPadding);
      setDocumentControlValue(els.docTablePaddingPanelInput, cellPadding);
      setDocumentControlValue(els.docTableCellAlignSelect, cell.style.textAlign || '');
      setDocumentControlValue(els.docTableCellVAlignSelect, cell.style.verticalAlign || '');
    }
    if (isTable) {
      if (els.docTableHeaderRowToggle && document.activeElement !== els.docTableHeaderRowToggle) {
        els.docTableHeaderRowToggle.checked = node.getAttribute('data-header-row') === 'true';
      }
      setDocumentControlValue(els.docTableStyleSelect, selectedDocumentTableStyle(node));
    }
    if (els.docObjectAltInput) {
      var img = isImage ? documentImageElementForObject(node) : null;
      var altText = img ? (img.getAttribute('alt') || '') : '';
      setDocumentControlValue(els.docObjectAltInput, altText);
      setDocumentControlValue(els.docObjectPanelAltInput, altText);
      els.docObjectAltInput.disabled = !isImage;
      if (els.docObjectPanelAltInput) els.docObjectPanelAltInput.disabled = !isImage;
    }
  }

  function applySelectedObjectInspector() {
    var node = state.documentObject.node;
    if (!node) return;
    var kind = state.documentObject.kind;
    var width = Number(documentPanelValue(els.docObjectWidthInput, els.docObjectPanelWidthInput));
    var height = Number(documentPanelValue(els.docObjectHeightInput, els.docObjectPanelHeightInput));
    var align = documentPanelValue(els.docObjectAlignSelect, els.docObjectPanelAlignSelect) || 'left';
    var wrap = documentPanelValue(els.docObjectWrapSelect, els.docObjectPanelWrapSelect) || 'inline';
    documentObjectTransaction(function () {
      if (kind === 'image' && state.ui.documentObjectLockRatio !== false) {
        var imgForRatio = documentImageElementForObject(node);
        var rect = node.getBoundingClientRect();
        var ratio = imgForRatio && imgForRatio.naturalWidth && imgForRatio.naturalHeight
          ? imgForRatio.naturalWidth / imgForRatio.naturalHeight
          : (rect.width && rect.height ? rect.width / rect.height : 0);
        var heightFocused = document.activeElement === els.docObjectHeightInput || document.activeElement === els.docObjectPanelHeightInput;
        if (ratio > 0 && heightFocused && Number.isFinite(height) && height > 0) width = height * ratio;
        else if (ratio > 0 && Number.isFinite(width) && width > 0) height = width / ratio;
      }
      if (Number.isFinite(width) && width > 0) node.style.width = Math.round(width) + 'px';
      if (kind === 'image') {
        var img = documentImageElementForObject(node);
        if (img) {
          img.style.height = Number.isFinite(height) && height > 0 ? Math.round(height) + 'px' : '';
          img.style.width = node.tagName && node.tagName.toLowerCase() === 'figure' ? '100%' : (Number.isFinite(width) && width > 0 ? Math.round(width) + 'px' : '');
          img.setAttribute('alt', documentPanelValue(els.docObjectAltInput, els.docObjectPanelAltInput) || '');
        }
      } else if (kind === 'table' && Number.isFinite(height) && height > 0) {
        node.style.minHeight = Math.round(height) + 'px';
      }
      node.setAttribute('data-align', align);
      node.setAttribute('data-wrap', wrap);
      applyDocumentObjectAlignAndWrap(node);
    });
  }

  function documentPanelValue(primary, secondary) {
    var active = document.activeElement;
    if (primary && active === primary) return primary.value;
    if (secondary && active === secondary) return secondary.value;
    if (secondary && secondary.value !== '') return secondary.value;
    if (primary && primary.value !== '') return primary.value;
    return '';
  }

  function selectedTableCellSummary(table, cell) {
    if (!table) return 'No cell selected';
    var rows = Array.prototype.slice.call(table.querySelectorAll('tr'));
    var row = cell && cell.parentNode;
    var rowIndex = row ? rows.indexOf(row) : -1;
    var colIndex = row ? Array.prototype.slice.call(row.children).indexOf(cell) : -1;
    return rowIndex >= 0 && colIndex >= 0
      ? 'Cell row ' + (rowIndex + 1) + ', column ' + (colIndex + 1)
      : 'Table selected; click a cell for cell tools';
  }

  async function editSelectedObjectCaption() {
    var node = state.documentObject.node;
    if (!node) return;
    var current = '';
    if (state.documentObject.kind === 'image') {
      var figcaption = node.querySelector('figcaption');
      current = figcaption ? figcaption.textContent || '' : '';
    } else if (state.documentObject.kind === 'table') {
      var caption = node.querySelector('caption');
      current = caption ? caption.textContent || '' : '';
    }
    var raw = await showInputModal({
      title: 'Caption',
      message: 'Caption text',
      value: current,
      okLabel: 'Apply'
    });
    if (raw == null) return;
    documentObjectTransaction(function () {
      if (state.documentObject.kind === 'image') {
        var captionNode = node.querySelector('figcaption');
        if (!raw) {
          if (captionNode) captionNode.remove();
        } else {
          if (!captionNode) {
            captionNode = document.createElement('figcaption');
            node.appendChild(captionNode);
          }
          captionNode.textContent = raw;
        }
      } else if (state.documentObject.kind === 'table') {
        var tableCaption = node.querySelector('caption');
        if (!raw) {
          if (tableCaption) tableCaption.remove();
        } else {
          if (!tableCaption) {
            tableCaption = document.createElement('caption');
            node.insertBefore(tableCaption, node.firstChild);
          }
          tableCaption.textContent = raw;
        }
      }
    });
  }

  function editSelectedTable(action) {
    var table = state.documentObject.kind === 'table' ? state.documentObject.node : null;
    if (!table) return;
    var cell = state.documentObject.cell || table.querySelector('td,th');
    var row = cell && cell.parentNode;
    var rows = Array.prototype.slice.call(table.querySelectorAll('tr'));
    var rowIndex = row ? rows.indexOf(row) : Math.max(0, rows.length - 1);
    var colIndex = row ? Array.prototype.slice.call(row.children).indexOf(cell) : 0;
    documentObjectTransaction(function () {
      if (action === 'add-row') {
        var source = rows[Math.max(0, rowIndex)] || table.querySelector('tr');
        var cols = source ? source.children.length : 1;
        var tr = document.createElement('tr');
        for (var i = 0; i < cols; i++) tr.appendChild(createDocumentTableCell());
        if (source && source.nextSibling) source.parentNode.insertBefore(tr, source.nextSibling);
        else table.tBodies[0].appendChild(tr);
      } else if (action === 'add-column') {
        rows.forEach(function (tr) {
          var td = createDocumentTableCell();
          if (tr.children[colIndex] && tr.children[colIndex].nextSibling) tr.insertBefore(td, tr.children[colIndex].nextSibling);
          else tr.appendChild(td);
        });
      } else if (action === 'delete-row' && rows.length > 1 && row) {
        row.remove();
      } else if (action === 'delete-column' && rows.length) {
        rows.forEach(function (tr) {
          if (tr.children.length > 1 && tr.children[colIndex]) tr.children[colIndex].remove();
        });
      }
    });
  }

  function createDocumentTableCell() {
    var td = document.createElement('td');
    td.innerHTML = '<p><br></p>';
    return td;
  }

  function mergeSelectedTableCell() {
    var cell = state.documentObject.cell;
    if (!cell) return;
    var next = cell.nextElementSibling;
    if (!next) {
      setStatus('Select a cell with a neighbor to the right to merge.', 'status-warning');
      return;
    }
    documentObjectTransaction(function () {
      var colspan = Math.max(1, Number(cell.getAttribute('colspan')) || 1) + Math.max(1, Number(next.getAttribute('colspan')) || 1);
      cell.setAttribute('colspan', String(colspan));
      while (next.firstChild) cell.appendChild(next.firstChild);
      next.remove();
    });
  }

  function splitSelectedTableCell() {
    var cell = state.documentObject.cell;
    if (!cell) return;
    documentObjectTransaction(function () {
      var colspan = Math.max(1, Number(cell.getAttribute('colspan')) || 1);
      if (colspan > 1) {
        cell.setAttribute('colspan', String(colspan - 1));
        cell.parentNode.insertBefore(createDocumentTableCell(), cell.nextSibling);
      } else {
        cell.parentNode.insertBefore(createDocumentTableCell(), cell.nextSibling);
      }
    });
  }

  function applySelectedTableCellStyle() {
    var cell = state.documentObject.cell;
    if (!cell) return;
    documentObjectTransaction(function () {
      var color = documentPanelValue(els.docTableCellColorInput, els.docTableCellColorPanelInput);
      if (/^#[0-9a-f]{6}$/i.test(color)) cell.style.backgroundColor = color;
      var padding = Number(documentPanelValue(els.docTablePaddingInput, els.docTablePaddingPanelInput));
      if (Number.isFinite(padding)) cell.style.padding = Math.max(0, Math.min(48, padding)) + 'px';
      var align = els.docTableCellAlignSelect && els.docTableCellAlignSelect.value || '';
      var valign = els.docTableCellVAlignSelect && els.docTableCellVAlignSelect.value || '';
      cell.style.textAlign = align;
      cell.style.verticalAlign = valign;
    });
  }

  function toggleSelectedTableCellBorder() {
    var cell = state.documentObject.cell;
    if (!cell) return;
    documentObjectTransaction(function () {
      cell.style.border = cell.style.border && cell.style.border !== 'none' ? 'none' : '1px solid #6b7b86';
    });
  }

  function selectedDocumentTableStyle(table) {
    if (!table || !table.classList) return 'plain';
    if (table.classList.contains('doc-table-banded')) return 'banded';
    if (table.classList.contains('doc-table-header')) return 'header';
    return 'plain';
  }

  function toggleSelectedTableHeaderRow() {
    var table = state.documentObject.kind === 'table' ? state.documentObject.node : null;
    if (!table) return;
    var enabled = !!(els.docTableHeaderRowToggle && els.docTableHeaderRowToggle.checked);
    documentObjectTransaction(function () {
      setDocumentTableHeaderRow(table, enabled);
    });
  }

  function setDocumentTableHeaderRow(table, enabled) {
    if (!table) return;
    if (enabled) {
      table.setAttribute('data-header-row', 'true');
      table.classList.add('doc-table-header');
    } else {
      table.removeAttribute('data-header-row');
      table.classList.remove('doc-table-header');
    }
    var rows = table.querySelectorAll('tr');
    Array.prototype.forEach.call(rows, function (row, index) {
      row.classList.toggle('doc-table-header-row', enabled && index === 0);
    });
  }

  function applySelectedTableStyle() {
    var table = state.documentObject.kind === 'table' ? state.documentObject.node : null;
    if (!table) return;
    var value = els.docTableStyleSelect && els.docTableStyleSelect.value || 'plain';
    documentObjectTransaction(function () {
      table.classList.remove('doc-table-plain', 'doc-table-header', 'doc-table-banded');
      table.classList.add(value === 'banded' ? 'doc-table-banded' : value === 'header' ? 'doc-table-header' : 'doc-table-plain');
      setDocumentTableHeaderRow(table, value === 'header' || value === 'banded');
    });
  }

  function deleteSelectedDocumentObject() {
    var node = state.documentObject.node;
    if (!node) return;
    documentObjectTransaction(function () {
      node.remove();
    });
    clearDocumentObjectSelection();
  }

  function fitSelectedDocumentObjectToWidth() {
    var node = state.documentObject.node;
    if (!node) return;
    documentObjectTransaction(function () {
      node.style.width = '100%';
      var img = documentImageElementForObject(node);
      if (img) {
        img.style.width = node.tagName && node.tagName.toLowerCase() === 'figure' ? '100%' : '100%';
        img.style.height = 'auto';
      }
      applyDocumentObjectAlignAndWrap(node);
    });
  }

  function restoreSelectedDocumentObjectOriginalSize() {
    var node = state.documentObject.node;
    if (!node) return;
    documentObjectTransaction(function () {
      var img = documentImageElementForObject(node);
      if (img && img.naturalWidth) {
        node.style.width = Math.min(img.naturalWidth, 900) + 'px';
        img.style.width = node.tagName && node.tagName.toLowerCase() === 'figure' ? '100%' : Math.min(img.naturalWidth, 900) + 'px';
        img.style.height = 'auto';
      } else {
        node.style.width = '';
      }
    });
  }

  function moveSelectedDocumentObject(direction) {
    var node = state.documentObject.node;
    if (!node || !node.parentNode) return;
    documentObjectTransaction(function () {
      if (direction < 0 && node.previousSibling) node.parentNode.insertBefore(node, node.previousSibling);
      else if (direction > 0 && node.nextSibling) node.parentNode.insertBefore(node.nextSibling, node);
    });
    setDocumentObjectSelection(node, state.documentObject.kind, state.documentObject.cell);
  }

  function documentObjectTransaction(mutator, options) {
    var tab = activeTab();
    if (!isDocumentTab(tab) || !els.documentEditor) return;
    try {
      if (!options || options.skipHistory !== true) pushDocumentHistory(tab, 'object');
      mutator();
      renumberDocumentFootnotes();
      tab.documentHtml = sanitizeDocumentHtml(els.documentEditor.innerHTML || defaultDocumentHtml());
      onDocumentTabContentChanged(tab);
      updateDocumentObjectInspector();
      positionDocumentObjectResizeHandle();
    } catch (error) {
      setStatus('Document object edit failed: ' + errorMessage(error), 'status-error');
    }
  }

  function documentImageElementForObject(node) {
    if (!node) return null;
    if (node.tagName && node.tagName.toLowerCase() === 'img') return node;
    return node.querySelector ? node.querySelector('img') : null;
  }

  function applyDocumentObjectAlignAndWrap(node) {
    if (!node) return;
    var align = node.getAttribute('data-align') || 'left';
    node.style.marginLeft = align === 'center' || align === 'right' ? 'auto' : '';
    node.style.marginRight = align === 'center' || align === 'left' ? 'auto' : '';
    node.style.float = node.getAttribute('data-wrap') === 'square' && align !== 'center' ? align : '';
    node.style.clear = node.getAttribute('data-wrap') === 'top-bottom' ? 'both' : '';
  }

  function inferDocumentObjectAlign(node) {
    if (!node || !node.style) return 'left';
    if (node.style.marginLeft === 'auto' && node.style.marginRight === 'auto') return 'center';
    if (node.style.marginLeft === 'auto') return 'right';
    return 'left';
  }

  function positionDocumentObjectResizeHandle() {
    var handle = els.docObjectResizeHandle;
    var node = state.documentObject.node;
    if (!handle || !node || !els.documentHost || els.documentHost.hidden) {
      if (handle) handle.hidden = true;
      return;
    }
    var rect = node.getBoundingClientRect();
    var hostRect = els.documentHost.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      handle.hidden = true;
      return;
    }
    handle.hidden = false;
    handle.style.left = Math.round(rect.right - hostRect.left + els.documentHost.scrollLeft - 7) + 'px';
    handle.style.top = Math.round(rect.bottom - hostRect.top + els.documentHost.scrollTop - 7) + 'px';
  }

  function startDocumentObjectResize(event) {
    var node = state.documentObject.node;
    if (!node) return;
    event.preventDefault();
    pushDocumentHistory(activeTab(), 'resize');
    var rect = node.getBoundingClientRect();
    state.documentObject.resizing = {
      node: node,
      startX: event.clientX,
      startY: event.clientY,
      width: rect.width,
      height: rect.height
    };
    window.addEventListener('pointermove', onDocumentObjectResizeMove);
    window.addEventListener('pointerup', finishDocumentObjectResize, { once: true });
  }

  function onDocumentObjectResizeMove(event) {
    var resize = state.documentObject.resizing;
    if (!resize || !resize.node) return;
    var width = Math.max(40, resize.width + event.clientX - resize.startX);
    var height = Math.max(30, resize.height + event.clientY - resize.startY);
    if (state.documentObject.kind === 'image' && state.ui.documentObjectLockRatio !== false && resize.width && resize.height) {
      height = Math.max(30, width * (resize.height / resize.width));
    }
    resize.node.style.width = Math.round(width) + 'px';
    if (state.documentObject.kind === 'image') {
      var img = documentImageElementForObject(resize.node);
      if (img) {
        img.style.width = resize.node.tagName && resize.node.tagName.toLowerCase() === 'figure' ? '100%' : Math.round(width) + 'px';
        img.style.height = Math.round(height) + 'px';
      }
    }
    if (els.docObjectWidthInput) els.docObjectWidthInput.value = Math.round(width);
    if (els.docObjectHeightInput) els.docObjectHeightInput.value = Math.round(height);
    if (els.docObjectPanelWidthInput) els.docObjectPanelWidthInput.value = Math.round(width);
    if (els.docObjectPanelHeightInput) els.docObjectPanelHeightInput.value = Math.round(height);
    positionDocumentObjectResizeHandle();
  }

  function finishDocumentObjectResize() {
    window.removeEventListener('pointermove', onDocumentObjectResizeMove);
    state.documentObject.resizing = null;
    documentObjectTransaction(function () {}, { skipHistory: true });
  }

  function closestElement(node, selector) {
    if (!node || node.nodeType !== 1) node = node && node.parentElement;
    return node && node.closest ? node.closest(selector) : null;
  }

  function cssEscape(value) {
    if (window.CSS && typeof window.CSS.escape === 'function') return window.CSS.escape(String(value || ''));
    return String(value || '').replace(/["\\\]]/g, '\\$&');
  }

  function rgbToHex(value) {
    value = String(value || '').trim();
    if (/^#[0-9a-f]{6}$/i.test(value)) return value;
    var match = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/i.exec(value);
    if (!match) return '#ffffff';
    return '#' + [match[1], match[2], match[3]].map(function (part) {
      return Math.max(0, Math.min(255, Number(part) || 0)).toString(16).padStart(2, '0');
    }).join('');
  }

  async function confirmDocumentSubsetSave(tab) {
    if (!isDocumentTab(tab)) return true;
    var report = documentCompatibilityReport(tab).filter(function (item) { return item.level !== 'safe'; });
    var warnings = (tab.documentWarnings || []).concat(report.map(function (item) { return item.label; }));
    if (!warnings.length || tab.documentWarningAcknowledged) return true;
    var ok = await showConfirmModal({
      title: 'ODT subset save',
      message: warnings[0] + ' Save a VellumOS-compatible copy anyway?',
      okLabel: 'Save ODT'
    });
    if (ok) tab.documentWarningAcknowledged = true;
    return ok;
  }

  function showInputModal(options) {
    var opts = options || {};
    if (!els.pathModal || !els.pathModalInput) return Promise.resolve(null);
    if (state.pathModalResolve) state.pathModalResolve(null);
    els.pathModalTitle.textContent = opts.title || 'File action';
    els.pathModalText.textContent = opts.message || '';
    els.pathModalInput.value = opts.value || '';
    els.pathModalOkBtn.textContent = opts.okLabel || 'OK';
    els.pathModal.hidden = false;
    return new Promise(function (resolve) {
      state.pathModalResolve = resolve;
      setTimeout(function () {
        els.pathModalInput.focus();
        els.pathModalInput.select();
      }, 0);
    });
  }

  function resolvePathModal(ok) {
    if (!state.pathModalResolve) return;
    var resolve = state.pathModalResolve;
    state.pathModalResolve = null;
    var value = ok ? String(els.pathModalInput.value || '').trim() : null;
    els.pathModal.hidden = true;
    resolve(value);
  }

  function showConfirmModal(options) {
    var opts = options || {};
    if (!els.confirmModal) return Promise.resolve(false);
    if (state.confirmModalResolve) state.confirmModalResolve(false);
    els.confirmModalTitle.textContent = opts.title || 'Confirm';
    els.confirmModalText.textContent = opts.message || '';
    els.confirmModalOkBtn.textContent = opts.okLabel || 'Confirm';
    els.confirmModalOkBtn.classList.toggle('danger', opts.danger === true);
    els.confirmModal.hidden = false;
    return new Promise(function (resolve) {
      state.confirmModalResolve = resolve;
      setTimeout(function () { els.confirmModalOkBtn.focus(); }, 0);
    });
  }

  function resolveConfirmModal(ok) {
    if (!state.confirmModalResolve) return;
    var resolve = state.confirmModalResolve;
    state.confirmModalResolve = null;
    els.confirmModal.hidden = true;
    resolve(ok === true);
  }

  function showConflictModal(tab) {
    if (!els.conflictModal) return Promise.resolve('cancel');
    if (state.conflictModalResolve) state.conflictModalResolve('cancel');
    els.conflictModalText.textContent = (tab && (tab.displayPath || tab.path || tab.filename) || 'This file') +
      ' changed on disk after it was opened or saved. Compare, reload the disk copy, or keep your editor version.';
    els.conflictModal.hidden = false;
    return new Promise(function (resolve) {
      state.conflictModalResolve = resolve;
      setTimeout(function () { els.conflictCompareBtn.focus(); }, 0);
    });
  }

  function resolveConflictModal(action) {
    if (!state.conflictModalResolve) return;
    var resolve = state.conflictModalResolve;
    state.conflictModalResolve = null;
    els.conflictModal.hidden = true;
    resolve(action || 'cancel');
  }

  function activateActivityPanel(panel) {
    var normalized = String(panel || '').trim();
    if (normalized === 'explorer') {
      if (isExplorerPanelVisible()) {
        minimizeWorkspacePanel();
        return;
      }
      state.ui.sidebarHidden = false;
      closeSidePanel(state.ui.activeSidePanel);
      if (els.workspaceSearchPanel) els.workspaceSearchPanel.hidden = true;
      applyLayoutState();
      persistUi();
      updateActivityBar();
      return;
    }
    if (normalized === 'search') {
      showWorkspaceSearch();
    } else if (normalized === 'problems') {
      showProblemsPanel();
    } else if (normalized === 'project') {
      showProjectOverview();
    } else if (normalized === 'writing') {
      showWritingPanel();
    } else if (normalized === 'settings') {
      showSidePanel('settings');
    }
    updateActivityBar();
  }

  function updateActivityBar() {
    document.querySelectorAll('[data-activity-panel]').forEach(function (button) {
      var panel = button.getAttribute('data-activity-panel');
      var active = false;
      if (panel === 'explorer') active = !state.ui.sidebarHidden && !state.ui.activeSidePanel && (!els.workspaceSearchPanel || els.workspaceSearchPanel.hidden);
      else if (panel === 'search') active = !!(els.workspaceSearchPanel && !els.workspaceSearchPanel.hidden);
      else active = state.ui.activeSidePanel === panel || (panel === 'problems' && state.ui.problemsOpen) || (panel === 'writing' && state.writing.panelOpen);
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function isExplorerPanelVisible() {
    return !state.ui.sidebarHidden &&
      !state.ui.activeSidePanel &&
      (!els.workspaceSearchPanel || els.workspaceSearchPanel.hidden);
  }

  function bindMonacoEvents() {
    state.adapter.onDidChangeCursor(function () {
      updateStatusMeta();
      scheduleSynonymCursorUpdate();
      persistSessionSoon();
    });
    if (typeof state.adapter.onDidChangeSelection === 'function') {
      state.adapter.onDidChangeSelection(function () {
        scheduleSynonymCursorUpdate();
        persistSessionSoon();
      });
    }
    if (typeof state.adapter.onContextMenu === 'function') {
      state.adapter.onContextMenu(function (event) {
        captureEditorContextMenu(event);
      });
    }
    state.monaco.editor.onDidChangeMarkers(function () {
      updateStatusMeta();
      updateProblemsPanel();
      updateWritingPanel();
    });
    window.addEventListener('resize', function () {
      if (state.adapter) state.adapter.layout();
      if (state.diffEditor) state.diffEditor.layout();
    });
  }

  function installCloseGuards() {
    window.addEventListener('beforeunload', function (event) {
      if (!hasDirtyTabs()) return;
      event.preventDefault();
      event.returnValue = '';
    });
    if (sdk && typeof sdk.on === 'function') {
      sdk.on('beforeClose', function () {
        if (!hasDirtyTabs()) return true;
        showCloseModal();
        return false;
      });
    }
  }

  function loadMonaco() {
    return new Promise(function (resolve, reject) {
      if (!window.require || typeof window.require.config !== 'function') {
        reject(new Error('Local Monaco AMD loader is missing: vendor/monaco/vs/loader.js'));
        return;
      }
      var vsPath = new URL('vendor/monaco/vs', window.location.href).toString().replace(/\/$/, '');
      window.MonacoEnvironment = Object.assign({}, window.MonacoEnvironment || {}, {
        globalAPI: true
      });
      try {
        window.require.config({ paths: { vs: vsPath } });
        window.require(['vs/editor/editor.main'], function (monacoModule) {
          var monaco = window.monaco || monacoModule;
          if (!monaco || !monaco.editor || !monaco.editor.create) {
            reject(new Error('Monaco loaded, but editor API was not available.'));
            return;
          }
          resolve(monaco);
        }, function (error) {
          reject(new Error('Monaco runtime failed to load from ' + vsPath + ': ' + errorMessage(error)));
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  function showMonacoFatal(error) {
    state.monacoFailed = true;
    els.editor.hidden = true;
    els.monacoError.hidden = false;
    els.monacoError.innerHTML = '';
    var title = document.createElement('h2');
    title.textContent = 'Monaco could not start';
    var body = document.createElement('p');
    body.textContent = 'VellumOS Editor V2 requires the local Monaco runtime. There is no textarea fallback in this version.';
    var pre = document.createElement('pre');
    pre.textContent = [
      'Version: ' + APP_VERSION,
      'URL: ' + window.location.href,
      'Expected loader: vendor/monaco/vs/loader.js',
      'Error: ' + errorMessage(error)
    ].join('\n');
    els.monacoError.appendChild(title);
    els.monacoError.appendChild(body);
    els.monacoError.appendChild(pre);
  }

  function createMonacoAdapter(monaco, host) {
    var editor = monaco.editor.create(host, {
      value: '',
      language: 'plaintext',
      theme: 'vs-dark',
      automaticLayout: true,
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      renderWhitespace: 'selection',
      tabSize: 2,
      insertSpaces: true,
      wordWrap: state.settings.softWrap ? 'on' : 'off',
      fontFamily: editorFont(),
      lineHeight: Number(state.settings.lineHeight) || 20,
      renderLineHighlight: state.settings.focusLine ? 'all' : 'line',
      accessibilitySupport: 'auto'
    });
    return {
      editor: editor,
      getValue: function () {
        var model = editor.getModel();
        return model ? model.getValue() : '';
      },
      setValue: function (value) {
        var model = editor.getModel();
        if (model) model.setValue(String(value || ''));
      },
      focus: function () { editor.focus(); },
      getSelectionOffsets: function () {
        var model = editor.getModel();
        var selection = editor.getSelection();
        if (!model || !selection) return { start: 0, end: 0 };
        return {
          start: model.getOffsetAt(selection.getStartPosition()),
          end: model.getOffsetAt(selection.getEndPosition())
        };
      },
      setSelectionOffsets: function (start, end) {
        var model = editor.getModel();
        if (!model) return;
        var s = model.getPositionAt(Math.max(0, Number(start) || 0));
        var e = model.getPositionAt(Math.max(0, Number(end == null ? start : end) || 0));
        editor.setSelection(new monaco.Selection(s.lineNumber, s.column, e.lineNumber, e.column));
        editor.revealPositionInCenter(s);
      },
      onChange: function (handler) {
        return editor.onDidChangeModelContent(handler);
      },
      onDidChangeCursor: function (handler) {
        return editor.onDidChangeCursorPosition(handler);
      },
      onDidChangeSelection: function (handler) {
        return editor.onDidChangeCursorSelection(handler);
      },
      onContextMenu: function (handler) {
        return editor.onContextMenu(handler);
      },
      getCursor: function () {
        var pos = editor.getPosition();
        return pos ? { line: pos.lineNumber, column: pos.column } : { line: 1, column: 1 };
      },
      setLanguage: function (language, model) {
        var target = model || editor.getModel();
        if (target) monaco.editor.setModelLanguage(target, monacoLanguage(language));
      },
      layout: function () { editor.layout(); },
      getScroll: function () {
        return {
          top: editor.getScrollTop(),
          left: editor.getScrollLeft()
        };
      },
      setScroll: function (scroll) {
        if (!scroll) return;
        editor.setScrollTop(Number(scroll.top) || 0);
        editor.setScrollLeft(Number(scroll.left) || 0);
      },
      runAction: function (id) {
        var action = editor.getAction(id);
        if (action && typeof action.run === 'function') return action.run();
        editor.trigger('vellum-editor', id, null);
        return Promise.resolve();
      }
    };
  }

  function configureMonaco() {
    state.monaco.editor.defineTheme('vellum-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#0f151c',
        'editorLineNumber.foreground': '#607382',
        'editorCursor.foreground': '#f2c15b',
        'editor.selectionBackground': '#255d70'
      }
    });
    state.monaco.editor.setTheme('vellum-dark');
    configureJsonSchemas();
    registerWritingCommands();
    applyEditorOptions();
  }

  function registerCompletionProviders() {
    var languages = uniqueMonacoLanguagesForCompletion();
    languages.forEach(function (language) {
      state.monaco.languages.registerCompletionItemProvider(language, {
        triggerCharacters: ['.', '"', '<', '#', ' '],
        provideCompletionItems: async function (model, position) {
          var tab = tabForModel(model);
          var effectiveLanguage = tab && tab.language ? tab.language : language;
          var word = model.getWordUntilPosition(position);
          var range = {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: word.startColumn,
            endColumn: word.endColumn
          };
          return {
            suggestions: await completionSuggestions(model, effectiveLanguage, range, word.word || '')
          };
        }
      });
    });
    registerWritingCodeActions();
    registerManifestProviders();
  }

  async function completionSuggestions(model, language, range, prefix) {
    var suggestions = [];
    var kind = state.monaco.languages.CompletionItemKind;
    var normalizedPrefix = normalizeWord(prefix);
    (SNIPPETS[language] || []).forEach(function (snippet) {
      suggestions.push({
        label: snippet.label,
        kind: kind.Snippet,
        detail: snippet.detail,
        insertText: snippet.insertText,
        insertTextRules: state.monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
        range: range
      });
    });
    if (isCodeCompletionLanguage(language)) {
      codeSymbolCompletionSuggestions(model, language, range, prefix).forEach(function (item) {
        suggestions.push(item);
      });
    } else if (normalizedPrefix.length >= 2) {
      var seen = Object.create(null);
      (await writingCompletionWords(model, language, normalizedPrefix)).slice(0, 180).forEach(function (item) {
        var key = normalizeWord(item.word);
        if (!key || seen[key]) return;
        seen[key] = true;
        suggestions.push({
          label: item.word,
          kind: kind.Text,
          detail: item.detail,
          insertText: item.word,
          range: range
        });
      });
    }
    if (language === 'json' && isManifestModel(model)) {
      manifestCompletionSuggestions(range).forEach(function (item) {
        suggestions.push(item);
      });
    }
    return suggestions;
  }

  function uniqueMonacoLanguagesForCompletion() {
    var seen = Object.create(null);
    return LANGUAGE_DEFS.map(function (def) {
      return monacoLanguage(def.id);
    }).filter(function (language) {
      if (!language || seen[language]) return false;
      seen[language] = true;
      return true;
    });
  }

  function codeSymbolCompletionSuggestions(model, language, range, prefix) {
    var normalizedPrefix = normalizeSymbolToken(prefix);
    var suggestions = [];
    var seen = Object.create(null);
    var active = tabForModel(model);
    var tabs = [];
    if (active) tabs.push(active);
    state.tabs.forEach(function (tab) {
      if (tab !== active && tab.model && isCodeCompletionLanguage(tab.language)) tabs.push(tab);
    });
    tabs.some(function (tab, tabIndex) {
      var source = tabIndex === 0 && tab === active ? 'Active file' : (tab.filename || basename(tab.path) || 'Open tab');
      var symbols = extractCodeSymbols(tab.model.getValue(), tab.language).slice(0, tab === active ? 220 : 120);
      symbols.forEach(function (symbol) {
        var token = normalizeSymbolToken(symbol.label);
        if (!token || (normalizedPrefix && token.indexOf(normalizedPrefix) !== 0)) return;
        var key = token + '|' + symbol.kindName + '|' + (symbol.insertText || symbol.label);
        if (seen[key]) return;
        seen[key] = true;
        suggestions.push({
          label: symbol.label,
          kind: completionKindForSymbol(symbol.kindName),
          detail: symbol.detail + ' - ' + source,
          insertText: symbol.insertText || symbol.label,
          range: range,
          sortText: (tab === active ? '0' : '1') + symbol.sortText + symbol.label
        });
      });
      return suggestions.length >= 240;
    });
    return suggestions.slice(0, 240);
  }

  function completionKindForSymbol(kindName) {
    var kind = state.monaco.languages.CompletionItemKind;
    if (kindName === 'function') return kind.Function;
    if (kindName === 'class') return kind.Class;
    if (kindName === 'interface') return kind.Interface;
    if (kindName === 'module') return kind.Module;
    if (kindName === 'property') return kind.Property;
    if (kindName === 'field') return kind.Field;
    if (kindName === 'keyword') return kind.Keyword;
    if (kindName === 'value') return kind.Value;
    return kind.Variable;
  }

  function extractCodeSymbols(text, language) {
    var source = String(text || '');
    if (!source || source.length > MAX_SYMBOL_TEXT_BYTES) source = source.slice(0, MAX_SYMBOL_TEXT_BYTES);
    var out = [];
    var seen = Object.create(null);
    function add(label, kindName, detail, sortRank) {
      label = String(label || '').trim();
      if (!isUsefulSymbolLabel(label)) return;
      var key = kindName + '|' + label;
      if (seen[key]) return;
      seen[key] = true;
      out.push({
        label: label,
        kindName: kindName || 'variable',
        detail: detail || 'Symbol',
        sortText: String(sortRank == null ? 5 : sortRank)
      });
    }
    function addMatches(regex, kindName, detail, sortRank, groupIndex) {
      var match;
      var index = groupIndex || 1;
      while ((match = regex.exec(source)) && out.length < 400) add(match[index], kindName, detail, sortRank);
    }
    if (language === 'javascript' || language === 'typescript') {
      addMatches(/\b(?:export\s+)?(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/g, 'function', 'Function', 1);
      addMatches(/\b(?:export\s+)?(?:class)\s+([A-Za-z_$][\w$]*)/g, 'class', 'Class', 2);
      addMatches(/\b(?:export\s+)?(?:interface)\s+([A-Za-z_$][\w$]*)/g, 'interface', 'Interface', 2);
      addMatches(/\b(?:export\s+)?(?:type|enum)\s+([A-Za-z_$][\w$]*)/g, 'class', 'Type', 2);
      addMatches(/\b(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)/g, 'variable', 'Variable', 3);
      addMatches(/\b([A-Za-z_$][\w$]*)\s*[:=]\s*(?:async\s*)?\([^)]*\)\s*=>/g, 'function', 'Arrow function', 1);
      extractNamedImports(source).forEach(function (name) { add(name, 'module', 'Imported symbol', 4); });
    } else if (language === 'css' || language === 'html') {
      extractCssAndHtmlSymbols(source, add);
    } else if (language === 'python') {
      addMatches(/^\s*(?:async\s+def|def)\s+([A-Za-z_]\w*)\s*\(/gm, 'function', 'Function', 1);
      addMatches(/^\s*class\s+([A-Za-z_]\w*)/gm, 'class', 'Class', 2);
      addMatches(/^\s*([A-Za-z_]\w*)\s*=/gm, 'variable', 'Variable', 3);
    } else if (language === 'ruby') {
      addMatches(/^\s*def\s+([A-Za-z_]\w*[!?=]?)/gm, 'function', 'Method', 1);
      addMatches(/^\s*(?:class|module)\s+([A-Za-z_]\w*(?:::[A-Za-z_]\w*)*)/gm, 'class', 'Class/module', 2);
      addMatches(/^\s*([A-Za-z_]\w*)\s*=/gm, 'variable', 'Variable', 3);
    } else if (language === 'php') {
      addMatches(/\bfunction\s+([A-Za-z_]\w*)\s*\(/g, 'function', 'Function', 1);
      addMatches(/\b(?:class|interface|trait)\s+([A-Za-z_]\w*)/g, 'class', 'Class/interface', 2);
      addMatches(/\$([A-Za-z_]\w*)/g, 'variable', 'Variable', 3);
    } else if (language === 'lua') {
      addMatches(/\bfunction\s+([A-Za-z_][\w.]*)\s*\(/g, 'function', 'Function', 1);
      addMatches(/\blocal\s+function\s+([A-Za-z_]\w*)\s*\(/g, 'function', 'Local function', 1);
      addMatches(/\blocal\s+([A-Za-z_]\w*)\s*=/g, 'variable', 'Local variable', 3);
    } else if (language === 'shell') {
      addMatches(/^\s*([A-Za-z_][\w-]*)\s*\(\)\s*\{/gm, 'function', 'Function', 1);
      addMatches(/^\s*function\s+([A-Za-z_][\w-]*)/gm, 'function', 'Function', 1);
      addMatches(/\$([A-Za-z_]\w*)/g, 'variable', 'Variable', 3);
    } else if (language === 'powershell') {
      addMatches(/^\s*function\s+([A-Za-z_][\w-]*)/gmi, 'function', 'Function', 1);
      addMatches(/\$([A-Za-z_]\w*)/g, 'variable', 'Variable', 3);
    } else if (language === 'rust') {
      addMatches(/\bfn\s+([A-Za-z_]\w*)\s*[<(]/g, 'function', 'Function', 1);
      addMatches(/\b(?:struct|enum|trait|impl)\s+([A-Za-z_]\w*)/g, 'class', 'Type', 2);
      addMatches(/\b(?:let|const|static)\s+(?:mut\s+)?([A-Za-z_]\w*)/g, 'variable', 'Variable', 3);
    } else if (language === 'go') {
      addMatches(/\bfunc\s+(?:\([^)]*\)\s*)?([A-Za-z_]\w*)\s*\(/g, 'function', 'Function', 1);
      addMatches(/\btype\s+([A-Za-z_]\w*)\s+(?:struct|interface)/g, 'class', 'Type', 2);
      addMatches(/\b(?:var|const)\s+([A-Za-z_]\w*)/g, 'variable', 'Variable', 3);
    } else if (language === 'java' || language === 'csharp' || language === 'cpp') {
      addMatches(/\b(?:class|interface|enum|struct)\s+([A-Za-z_]\w*)/g, 'class', 'Type', 2);
      addMatches(/\b(?:[A-Za-z_][\w:<>,\s*&]*\s+)+([A-Za-z_]\w*)\s*\([^;{}]*\)\s*\{/g, 'function', 'Function', 1);
      addMatches(/\b(?:const|var|let|auto|int|long|float|double|decimal|string|bool|char)\s+([A-Za-z_]\w*)/g, 'variable', 'Variable', 3);
    } else if (language === 'sql') {
      addMatches(/\bCREATE\s+(?:TABLE|VIEW|PROCEDURE|FUNCTION|INDEX)\s+(?:IF\s+NOT\s+EXISTS\s+)?([A-Za-z_][\w.]*)/gi, 'class', 'Database object', 2);
      addMatches(/\b(?:FROM|JOIN|INTO|UPDATE)\s+([A-Za-z_][\w.]*)/gi, 'class', 'Table reference', 3);
      addMatches(/\bAS\s+([A-Za-z_]\w*)/gi, 'variable', 'Alias', 4);
    } else if (language === 'json' || language === 'yaml') {
      addMatches(/"([^"\n]{1,80})"\s*:/g, 'property', 'Key', 3);
      addMatches(/^\s*([A-Za-z_][\w.-]{0,79})\s*:/gm, 'property', 'Key', 3);
    } else if (language === 'dockerfile') {
      addMatches(/^\s*FROM\s+\S+\s+AS\s+([A-Za-z_][\w.-]*)/gmi, 'class', 'Build stage', 2);
      addMatches(/^\s*(?:ARG|ENV)\s+([A-Za-z_]\w*)/gmi, 'variable', 'Variable', 3);
    } else if (language === 'ini') {
      addMatches(/^\s*\[([^\]\n]{1,80})\]/gm, 'module', 'Section', 2);
      addMatches(/^\s*([A-Za-z_][\w.-]{0,79})\s*=/gm, 'property', 'Key', 3);
    }
    return out;
  }

  function extractNamedImports(source) {
    var out = [];
    var match;
    var importRegex = /\bimport\s+(?:type\s+)?(?:\{([^}]+)\}|([A-Za-z_$][\w$]*))/g;
    while ((match = importRegex.exec(source))) {
      if (match[2]) out.push(match[2]);
      if (match[1]) {
        match[1].split(',').forEach(function (part) {
          var name = part.trim().split(/\s+as\s+/i).pop().trim();
          if (name) out.push(name);
        });
      }
    }
    return out;
  }

  function extractCssAndHtmlSymbols(source, add) {
    var match;
    var classRegex = /\.(-?[_a-zA-Z]+[\w-]*)/g;
    while ((match = classRegex.exec(source))) add(match[1], 'property', 'CSS class', 2);
    var idRegex = /#([A-Za-z_][\w-]*)/g;
    while ((match = idRegex.exec(source))) add(match[1], 'property', 'HTML/CSS id', 2);
    var customPropRegex = /(--[A-Za-z_][\w-]*)/g;
    while ((match = customPropRegex.exec(source))) add(match[1], 'property', 'CSS custom property', 3);
    var idAttrRegex = /\bid\s*=\s*["']([^"']+)["']/gi;
    while ((match = idAttrRegex.exec(source))) add(match[1], 'property', 'HTML id', 2);
    var classAttrRegex = /\bclass\s*=\s*["']([^"']+)["']/gi;
    while ((match = classAttrRegex.exec(source))) {
      match[1].split(/\s+/).forEach(function (name) { add(name, 'property', 'HTML class', 2); });
    }
    var tagRegex = /<\s*([A-Za-z][\w:-]*)/g;
    while ((match = tagRegex.exec(source))) add(match[1].toLowerCase(), 'keyword', 'HTML tag', 4);
  }

  function isUsefulSymbolLabel(label) {
    if (!label || label.length > 80) return false;
    if (/^\d+$/.test(label)) return false;
    return /^[A-Za-z_$#.-][\w$#.-]*$/.test(label) || /^[A-Za-z_][\w]*(?:::[A-Za-z_]\w*)+$/.test(label);
  }

  function normalizeSymbolToken(value) {
    return String(value || '').toLowerCase().replace(/^[.#$]+/, '');
  }

  function registerWritingCommands() {
    if (!state.adapter || !state.adapter.editor || !state.adapter.editor.addCommand) return;
    state.writing.commands.addWord = state.adapter.editor.addCommand(0, function (_, word) {
      addWordToDictionary(word);
    });
    state.writing.commands.ignoreDocument = state.adapter.editor.addCommand(0, function (_, word) {
      ignoreWritingWord(word, 'document');
    });
    state.writing.commands.ignoreSession = state.adapter.editor.addCommand(0, function (_, word) {
      ignoreWritingWord(word, 'session');
    });
    state.writing.commands.manualReplace = state.adapter.editor.addCommand(0, function (_, word, suggestion) {
      promptReplaceWritingWord(word, suggestion || '');
    });
    if (typeof state.adapter.editor.addAction === 'function') {
      state.adapter.editor.addAction({
        id: 'vellum-editor.find-synonyms',
        label: 'Synonyms...',
        contextMenuGroupId: 'navigation',
        contextMenuOrder: 1.5,
        run: function () {
          showSynonymPopupForSelection();
        }
      });
    }
  }

  function registerWritingCodeActions() {
    var actionLanguages = ['plaintext', 'markdown', 'csv', 'log'];
    var quickFix = quickFixKind();
    actionLanguages.forEach(function (language) {
      state.monaco.languages.registerCodeActionProvider(language, {
        providedCodeActionKinds: [quickFix],
        provideCodeActions: async function (model, range, context) {
          if (!state.settings.spellcheck) return { actions: [], dispose: function () {} };
          var tab = tabForModel(model);
          if (!tab || !isWritingTab(tab)) return { actions: [], dispose: function () {} };
          await ensureWritingDictionary(normalizeWritingLanguage(state.settings.writingLanguage)).catch(function () {});
          var markers = (context && context.markers || []).filter(isWritingMarker);
          if (!markers.length) {
            markers = state.monaco.editor.getModelMarkers({ resource: model.uri }).filter(function (marker) {
              return isWritingMarker(marker) && rangesIntersect(marker, range);
            });
          }
          var actions = [];
          markers.slice(0, 3).forEach(function (marker) {
            writingCodeActionsForMarker(model, marker).forEach(function (action) {
              actions.push(action);
            });
          });
          return { actions: actions, dispose: function () {} };
        }
      });
    });
  }

  function writingCodeActionsForMarker(model, marker) {
    var word = writingWordFromMarker(model, marker);
    if (!word) return [];
    var range = markerRange(marker);
    var suggestions = writingSuggestionsFromMarker(marker);
    if (!suggestions.length) suggestions = spellingSuggestions(word, normalizeWritingLanguage(state.settings.writingLanguage), 5);
    var quickFix = quickFixKind();
    var actions = suggestions.map(function (suggestion, index) {
      return {
        title: 'Replace with "' + matchWordCase(word, suggestion) + '"',
        kind: quickFix,
        diagnostics: [marker],
        isPreferred: index === 0,
        edit: {
          edits: [{
            resource: model.uri,
            versionId: model.getVersionId ? model.getVersionId() : undefined,
            textEdit: {
              range: range,
              text: matchWordCase(word, suggestion)
            }
          }]
        }
      };
    });
    if (state.writing.commands.manualReplace) {
      actions.push({
        title: 'Replace manually...',
        kind: quickFix,
        diagnostics: [marker],
        command: {
          id: state.writing.commands.manualReplace,
          title: 'Replace manually...',
          arguments: [word, suggestions[0] || '']
        }
      });
    }
    if (state.writing.commands.addWord) {
      actions.push({
        title: 'Add "' + word + '" to user dictionary',
        kind: quickFix,
        diagnostics: [marker],
        command: {
          id: state.writing.commands.addWord,
          title: 'Add word',
          arguments: [word]
        }
      });
    }
    if (state.writing.commands.ignoreDocument) {
      actions.push({
        title: 'Ignore "' + word + '" in this document',
        kind: quickFix,
        diagnostics: [marker],
        command: {
          id: state.writing.commands.ignoreDocument,
          title: 'Ignore in document',
          arguments: [word]
        }
      });
    }
    if (state.writing.commands.ignoreSession) {
      actions.push({
        title: 'Ignore "' + word + '" for this session',
        kind: quickFix,
        diagnostics: [marker],
        command: {
          id: state.writing.commands.ignoreSession,
          title: 'Ignore for session',
          arguments: [word]
        }
      });
    }
    return actions;
  }

  function quickFixKind() {
    return state.monaco &&
      state.monaco.languages &&
      state.monaco.languages.CodeActionKind &&
      state.monaco.languages.CodeActionKind.QuickFix ||
      'quickfix';
  }

  function configureJsonSchemas() {
    var json = state.monaco.languages && state.monaco.languages.json;
    if (!json || !json.jsonDefaults || !json.jsonDefaults.setDiagnosticsOptions) return;
    json.jsonDefaults.setDiagnosticsOptions({
      validate: true,
      allowComments: false,
      schemas: [{
        uri: 'vfs://vellum-editor/schema/vellumos-app-manifest.json',
        fileMatch: ['*manifest.json'],
        schema: {
          type: 'object',
          required: ['id', 'name', 'url', 'version'],
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            icon: { type: 'string' },
            iconName: { type: 'string' },
            url: { type: 'string' },
            version: { type: 'string' },
            description: { type: 'string' },
            author: { type: 'string' },
            license: { type: 'string' },
            categories: { type: 'array', items: { type: 'string' } },
            fileTypes: { type: 'array', items: { type: 'string' } },
            permissions: { type: 'array', items: { type: 'string' } },
            package: {
              type: 'object',
              properties: {
                baseUrl: { type: 'string' },
                files: { type: 'array', items: { type: 'string' } }
              }
            },
            security: {
              type: 'object',
              properties: {
                tier: { type: 'string', enum: ['isolated', 'trusted', 'legacy'] },
                permissions: { type: 'array', items: { type: 'string' } },
                network: {
                  type: 'object',
                  properties: {
                    mode: { type: 'string', enum: ['deny', 'allowlist', 'allow'] },
                    allowlist: { type: 'array', items: { type: 'string' } }
                  }
                }
              }
            },
            windowPrefs: {
              type: 'object',
              properties: {
                width: { type: 'number' },
                height: { type: 'number' }
              }
            },
            minSize: {
              type: 'object',
              properties: {
                width: { type: 'number' },
                height: { type: 'number' }
              }
            }
          }
        }
      }, {
        uri: 'vfs://vellum-editor/schema/app-store-catalog.json',
        fileMatch: ['*app-store-catalog.json'],
        schema: {
          oneOf: [
            { type: 'array', items: { '$ref': '#/definitions/catalogItem' } },
            {
              type: 'object',
              properties: {
                apps: { type: 'array', items: { '$ref': '#/definitions/catalogItem' } }
              }
            }
          ],
          definitions: {
            catalogItem: {
              type: 'object',
              required: ['name', 'manifestUrl', 'version'],
              properties: {
                name: { type: 'string' },
                icon: { type: 'string' },
                iconName: { type: 'string' },
                manifestUrl: { type: 'string' },
                version: { type: 'string' },
                description: { type: 'string' },
                categories: { type: 'array', items: { type: 'string' } },
                fileTypes: { type: 'array', items: { type: 'string' } },
                author: { type: 'string' }
              }
            }
          }
        }
      }]
    });
  }

  function registerManifestProviders() {
    state.monaco.languages.registerHoverProvider('json', {
      provideHover: function (model, position) {
        if (!isManifestModel(model)) return null;
        var word = model.getWordAtPosition(position);
        if (!word || !MANIFEST_FIELD_DOCS[word.word]) return null;
        return {
          range: new state.monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn),
          contents: [{ value: '**' + word.word + '**\n\n' + MANIFEST_FIELD_DOCS[word.word] }]
        };
      }
    });
  }

  function manifestCompletionSuggestions(range) {
    var kind = state.monaco.languages.CompletionItemKind;
    var insertRules = state.monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet;
    var out = [];
    MANIFEST_KEYS.concat(MANIFEST_NESTED_KEYS).forEach(function (key) {
      out.push({
        label: key,
        kind: kind.Property,
        detail: 'VellumOS manifest field',
        documentation: MANIFEST_FIELD_DOCS[key] || '',
        insertText: '"' + key + '": $1',
        insertTextRules: insertRules,
        range: range
      });
    });
    ['main:/', 'remote:/'].forEach(function (path) {
      out.push({
        label: path,
        kind: kind.Value,
        detail: 'VellumOS storage path',
        insertText: path,
        range: range
      });
    });
    return out;
  }

  function isManifestModel(model) {
    var tab = tabForModel(model);
    var path = tab ? tab.path || tab.filename : model.uri.toString();
    return isManifestPath(path);
  }

  function isManifestPath(path) {
    var name = basename(String(path || '')).toLowerCase();
    return name === 'manifest.json' || name.indexOf('-manifest.json') >= 0 || name === 'app-store-catalog.json';
  }

  function tabForModel(model) {
    return state.tabs.find(function (tab) { return tab.model === model; }) || null;
  }

  function validateManifestTabSoon(tab) {
    if (!tab) return;
    clearTimeout(tab.manifestValidationTimer);
    tab.manifestValidationTimer = setTimeout(function () {
      validateManifestTab(tab);
    }, 250);
  }

  function validateManifestTab(tab) {
    if (!tab || !tab.model || !isManifestPath(tab.path || tab.filename)) {
      clearManifestMarkers(tab);
      return;
    }
    var text = tab.model.getValue();
    var data = null;
    try {
      data = JSON.parse(text);
    } catch (error) {
      state.monaco.editor.setModelMarkers(tab.model, MANIFEST_MARKER_OWNER, []);
      return;
    }
    var markers = [];
    if (basename(tab.path || tab.filename).toLowerCase() === 'app-store-catalog.json') {
      validateCatalogObject(tab, data, markers);
    } else {
      validateManifestObject(tab, data, markers);
    }
    validateStorageRoots(tab, text, markers);
    state.monaco.editor.setModelMarkers(tab.model, MANIFEST_MARKER_OWNER, markers);
    schedulePackageFileValidation(tab, data, markers);
  }

  function validateManifestObject(tab, data, markers) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      markers.push(markerForOffset(tab.model, 0, 1, 'Manifest must be a JSON object.', 'error'));
      return;
    }
    ['id', 'name', 'url', 'version'].forEach(function (key) {
      if (!data[key]) markers.push(markerForKey(tab.model, key, 'Missing required manifest field "' + key + '".', 'error'));
    });
    if (data.package && typeof data.package === 'object') {
      if (data.package.baseUrl && /^https?:\/\//i.test(String(data.package.baseUrl))) {
        markers.push(markerForKey(tab.model, 'baseUrl', 'package.baseUrl must be a local package path, not a network URL.', 'error'));
      }
      if (data.package.files && !Array.isArray(data.package.files)) {
        markers.push(markerForKey(tab.model, 'files', 'package.files must be an array of package-local file paths.', 'error'));
      }
      if (Array.isArray(data.package.files)) {
        data.package.files.forEach(function (file) {
          if (typeof file !== 'string' || !file.trim()) {
            markers.push(markerForText(tab.model, String(file), 'package.files entries must be non-empty strings.', 'error'));
          } else if (/^https?:\/\//i.test(file)) {
            markers.push(markerForText(tab.model, file, 'package.files must not reference network URLs.', 'error'));
          }
        });
      }
    }
  }

  function validateCatalogObject(tab, data, markers) {
    var apps = Array.isArray(data) ? data : (data && Array.isArray(data.apps) ? data.apps : []);
    if (!apps.length) {
      markers.push(markerForOffset(tab.model, 0, 1, 'App store catalog must contain an app array.', 'warning'));
      return;
    }
    apps.forEach(function (item, index) {
      if (!item || typeof item !== 'object') return;
      ['name', 'manifestUrl', 'version'].forEach(function (key) {
        if (!item[key]) markers.push(markerForText(tab.model, '"' + key + '"', 'Catalog item ' + (index + 1) + ' is missing "' + key + '".', 'warning'));
      });
      if (item.manifestUrl && /^https?:\/\//i.test(String(item.manifestUrl))) {
        markers.push(markerForText(tab.model, String(item.manifestUrl), 'manifestUrl should be a local app-store path.', 'error'));
      }
    });
  }

  function validateStorageRoots(tab, text, markers) {
    var re = /([A-Za-z][A-Za-z0-9_-]*):\//g;
    var match;
    while ((match = re.exec(text))) {
      var root = match[1].toLowerCase();
      if (root !== 'main' && root !== 'remote') {
        markers.push(markerForOffset(tab.model, match.index, match.index + match[0].length, 'Unsupported storage root "' + match[1] + ':/". Editor workspaces support main:/ and remote:/.', 'warning'));
      }
    }
  }

  function schedulePackageFileValidation(tab, data, baseMarkers) {
    if (!sdk || !sdk.vfs || !data || !data.package || !Array.isArray(data.package.files) || !tab.path) return;
    var files = data.package.files.filter(function (file) { return typeof file === 'string' && file && !/^https?:\/\//i.test(file); });
    if (!files.length || files.length > 250) return;
    var seq = (tab.packageValidationSeq || 0) + 1;
    tab.packageValidationSeq = seq;
    var basePath = resolvePackageBasePath(tab.path, data.package.baseUrl);
    Promise.all(files.map(function (file) {
      var path = packageFilePath(basePath, file);
      return sdk.vfs.read(path).then(function () {
        return null;
      }).catch(function () {
        return markerForText(tab.model, file, 'Package file was not found under ' + basePath + '.', 'warning');
      });
    })).then(function (missingMarkers) {
      if (!tab.model || tab.packageValidationSeq !== seq) return;
      var markers = baseMarkers.slice();
      missingMarkers.forEach(function (marker) {
        if (marker) markers.push(marker);
      });
      state.monaco.editor.setModelMarkers(tab.model, MANIFEST_MARKER_OWNER, markers);
    }).catch(function () {});
  }

  function clearProjectState() {
    state.project.info = null;
    state.project.problems = [];
    state.project.syncPreview = null;
    state.project.validating = false;
    clearEditorProblems('project');
    renderProjectPanel();
  }

  async function showProjectOverview() {
    activateSidePanel('project');
    if (!state.project.info || state.project.info.root !== state.workspaceRoot) {
      await refreshProject();
    } else {
      renderProjectPanel();
    }
  }

  async function refreshProject() {
    if (!state.workspaceRoot) {
      activateSidePanel('project');
      setStatus('Open a workspace before using Project tools.', 'status-warning');
      renderProjectPanel();
      return null;
    }
    activateSidePanel('project');
    state.project.validating = true;
    state.project.syncPreview = null;
    renderProjectPanel();
    try {
      state.project.info = await analyzeProject(false);
      state.project.problems = state.project.info.problems || [];
      cacheProjectValidation(state.project.info, state.project.problems);
      setStatus('Project refreshed: ' + projectTypeLabel(state.project.info.type) + '.', 'status-ok');
      return state.project.info;
    } catch (error) {
      recordEditorProblem('project', state.workspaceRoot, errorMessage(error), 'error');
      setStatus('Project refresh failed: ' + errorMessage(error), 'status-error');
      return null;
    } finally {
      state.project.validating = false;
      renderProjectPanel();
    }
  }

  async function validateProject() {
    if (!state.workspaceRoot) {
      activateSidePanel('project');
      setStatus('Open a workspace before validating a project.', 'status-warning');
      return null;
    }
    activateSidePanel('project');
    clearEditorProblems('project');
    state.project.validating = true;
    state.project.syncPreview = null;
    renderProjectPanel();
    try {
      var info = await analyzeProject(true);
      state.project.info = info;
      state.project.problems = info.problems || [];
      state.project.problems.forEach(function (problem) {
        recordEditorProblem('project', problem.path || info.root, problem.message, problem.severity || 'warning');
      });
      cacheProjectValidation(info, state.project.problems);
      setStatus('Project validation found ' + state.project.problems.length + ' problem(s).', state.project.problems.length ? 'status-warning' : 'status-ok');
      return info;
    } catch (error) {
      recordEditorProblem('project', state.workspaceRoot, errorMessage(error), 'error');
      setStatus('Project validation failed: ' + errorMessage(error), 'status-error');
      return null;
    } finally {
      state.project.validating = false;
      renderProjectPanel();
    }
  }

  async function ensureProjectInfo(validate) {
    if (state.project.info && state.project.info.root === state.workspaceRoot && (!validate || state.project.info.validated)) {
      return state.project.info;
    }
    return validate ? validateProject() : refreshProject();
  }

  async function analyzeProject(validate) {
    var root = trimVfsPath(state.workspaceRoot || '');
    var info = {
      root: root,
      type: 'workspace',
      files: [],
      fileCount: 0,
      manifestPath: '',
      catalogPath: '',
      manifest: null,
      catalog: null,
      packageBase: '',
      packageFiles: [],
      packageMissing: [],
      packageCandidates: [],
      catalogUpdates: [],
      entryPath: '',
      iconPath: '',
      problems: [],
      validated: !!validate,
      updatedAt: Date.now()
    };
    if (!root) return info;
    var files = await ensureProjectFileIndex(root);
    info.files = files;
    info.fileCount = files.length;
    var active = activeTab();
    var activePath = active && active.path || '';
    var catalogPaths = files.map(function (item) { return item.path; }).filter(isCatalogPath);
    var manifestPaths = files.map(function (item) { return item.path; }).filter(isAppManifestPath);
    info.catalogPath = chooseProjectPath(catalogPaths, activePath, isCatalogPath);
    info.manifestPath = chooseProjectPath(manifestPaths, activePath, isAppManifestPath);
    if (info.catalogPath) info.type = 'catalog';
    else if (info.manifestPath) info.type = 'app';
    else info.type = 'workspace';

    if (info.manifestPath) await analyzeManifestProject(info, validate);
    if (info.catalogPath) await analyzeCatalogProject(info, validate);
    if (validate && info.type === 'workspace') {
      addProjectIssue(info, 'info', root, 'No VellumOS manifest or app-store catalog was found in this workspace.');
    }
    return info;
  }

  async function analyzeManifestProject(info, validate) {
    var result = await readProjectJson(info.manifestPath, info, 'manifest', validate);
    if (!result.ok) return;
    var data = result.data;
    info.manifest = data;
    info.packageFiles = Array.isArray(data.package && data.package.files) ? data.package.files.slice() : [];
    info.packageBase = resolvePackageBasePath(info.manifestPath, data.package && data.package.baseUrl || '.');
    info.entryPath = data.url ? resolveManifestAssetPath(info.manifestPath, data, data.url) : '';
    info.iconPath = data.icon ? resolveManifestAssetPath(info.manifestPath, data, data.icon) : '';
    if (!data.id || !data.name || !data.url || !data.version) {
      addProjectIssue(info, 'error', info.manifestPath, 'Manifest is missing one or more required fields: id, name, url, version.');
    }
    if (validate && data.url) await checkProjectPathExists(info, info.entryPath, 'Manifest entry file was not found: ' + data.url, 'error');
    if (validate && data.icon && !/^https?:\/\//i.test(String(data.icon))) {
      await checkProjectPathExists(info, info.iconPath, 'Manifest icon was not found: ' + data.icon, 'warning');
    }
    if (validate && data.package && Array.isArray(data.package.files)) {
      await validatePackageFiles(info);
    } else if (validate) {
      addProjectIssue(info, 'warning', info.manifestPath, 'Manifest has no package.files array to validate.');
    }
  }

  async function analyzeCatalogProject(info, validate) {
    var result = await readProjectJson(info.catalogPath, info, 'catalog', validate);
    if (!result.ok) return;
    var data = result.data;
    info.catalog = data;
    if (!validate) return;
    var apps = catalogApps(data);
    if (!apps.length) {
      addProjectIssue(info, 'warning', info.catalogPath, 'Catalog has no app entries.');
      return;
    }
    for (var i = 0; i < apps.length; i++) {
      await validateCatalogItem(info, apps[i], i);
    }
  }

  async function validateCatalogItem(info, item, index) {
    if (!item || typeof item !== 'object') return;
    if (!item.manifestUrl) {
      addProjectIssue(info, 'warning', info.catalogPath, 'Catalog item ' + (index + 1) + ' has no manifestUrl.');
      return;
    }
    var manifestPath = resolvePathRelativeToFile(info.catalogPath, item.manifestUrl);
    var manifestExists = await projectPathExists(info, manifestPath);
    if (!manifestExists) {
      addProjectIssue(info, 'error', manifestPath, 'Catalog manifestUrl was not found: ' + item.manifestUrl);
      return;
    }
    var manifest = await readProjectJson(manifestPath, info, 'catalog manifest', true);
    if (!manifest.ok) return;
    var manifestVersion = String(manifest.data && manifest.data.version || '');
    if (manifestVersion && String(item.version || '') !== manifestVersion) {
      info.catalogUpdates.push({
        index: index,
        name: item.name || item.id || item.manifestUrl,
        manifestPath: manifestPath,
        version: manifestVersion,
        oldVersion: String(item.version || '')
      });
      addProjectIssue(info, 'warning', info.catalogPath, 'Catalog version for "' + (item.name || item.manifestUrl) + '" is ' + (item.version || 'missing') + ', manifest is ' + manifestVersion + '.');
    }
    if (!info.manifestPath) info.manifestPath = manifestPath;
    if (item.icon && !/^https?:\/\//i.test(String(item.icon))) {
      var iconPath = resolvePathRelativeToFile(info.catalogPath, item.icon);
      await checkProjectPathExists(info, iconPath, 'Catalog icon was not found: ' + item.icon, 'warning');
    }
  }

  async function validatePackageFiles(info) {
    var seen = Object.create(null);
    var base = info.packageBase;
    for (var i = 0; i < info.packageFiles.length; i++) {
      var file = info.packageFiles[i];
      if (typeof file !== 'string' || !file.trim()) {
        addProjectIssue(info, 'error', info.manifestPath, 'package.files entry ' + (i + 1) + ' is not a non-empty string.');
        continue;
      }
      if (/^https?:\/\//i.test(file)) {
        addProjectIssue(info, 'error', info.manifestPath, 'package.files entry must be local, not network: ' + file);
        continue;
      }
      var key = file.replace(/\\/g, '/').replace(/^\/+/, '');
      if (seen[key.toLowerCase()]) {
        addProjectIssue(info, 'warning', info.manifestPath, 'Duplicate package.files entry: ' + file);
      }
      seen[key.toLowerCase()] = true;
      var path = packageFilePath(base, file);
      if (!(await projectPathExists(info, path))) {
        info.packageMissing.push(file);
        addProjectIssue(info, 'warning', path, 'Package file was not found under ' + base + ': ' + file);
      }
    }
  }

  async function syncPackageFiles() {
    activateSidePanel('project');
    var info = await analyzeProject(false);
    state.project.info = info;
    state.project.problems = info.problems || [];
    if (!info || !info.manifestPath || !info.manifest) {
      setStatus('No app manifest found for package.files sync.', 'status-warning');
      renderProjectPanel();
      return;
    }
    if (!info.manifest.package || !Array.isArray(info.manifest.package.files)) {
      setStatus('Manifest has no package.files array to sync.', 'status-warning');
      return;
    }
    var candidates = await packageFileCandidates(info);
    var existing = Object.create(null);
    info.manifest.package.files.forEach(function (file) {
      existing[String(file || '').replace(/\\/g, '/').toLowerCase()] = true;
    });
    var additions = candidates.filter(function (file) {
      return !existing[file.toLowerCase()];
    }).sort(function (a, b) {
      return a.localeCompare(b, undefined, { sensitivity: 'base' });
    });
    state.project.syncPreview = {
      manifestPath: info.manifestPath,
      packageBase: info.packageBase,
      filter: normalizeProjectSyncFilter(state.ui.projectSyncFilter),
      additions: additions,
      selected: additions.reduce(function (acc, file) {
        acc[file] = true;
        return acc;
      }, Object.create(null)),
      generatedAt: Date.now()
    };
    renderProjectPanel();
    setStatus(additions.length ? 'package.files preview has ' + additions.length + ' addition(s).' : 'package.files is already in sync for this filter.', additions.length ? 'status-warning' : 'status-ok');
  }

  async function applyPackageFilesSync() {
    var preview = state.project.syncPreview;
    if (!preview || !preview.additions || !preview.additions.length) {
      setStatus('No package.files preview to apply.', 'status-warning');
      return;
    }
    var selectedAdditions = selectedPackageSyncFiles(preview);
    if (!selectedAdditions.length) {
      setStatus('No package.files entries are selected.', 'status-warning');
      return;
    }
    if (!(await showConfirmModal({
      title: 'Apply package.files sync',
      message: 'Add ' + selectedAdditions.length + ' selected file(s) to package.files?\n\nExisting entries will not be removed.',
      okLabel: 'Apply'
    }))) return;
    await openEditorPath(preview.manifestPath);
    var tab = findTabByPath(preview.manifestPath);
    if (!tab) return;
    try {
      var data = JSON.parse(tab.model.getValue());
      if (!data.package || typeof data.package !== 'object') data.package = {};
      if (!Array.isArray(data.package.files)) data.package.files = [];
      var seen = Object.create(null);
      data.package.files.forEach(function (file) {
        seen[String(file || '').replace(/\\/g, '/').toLowerCase()] = true;
      });
      selectedAdditions.forEach(function (file) {
        if (!seen[file.toLowerCase()]) data.package.files.push(file);
      });
      tab.model.setValue(JSON.stringify(data, null, 2) + '\n');
      state.project.syncPreview = null;
      validateManifestTabSoon(tab);
      renderProjectPanel();
      setStatus('package.files updated in editor. Save the manifest to persist it.', 'status-ok');
    } catch (error) {
      recordEditorProblem('project', preview.manifestPath, errorMessage(error), 'error', tab.id);
      setStatus('Could not apply package.files sync: ' + errorMessage(error), 'status-error');
    }
  }

  async function openProjectManifest() {
    var info = await ensureProjectInfo(false);
    var path = info && (info.manifestPath || (info.catalogUpdates[0] && info.catalogUpdates[0].manifestPath));
    if (!path) {
      setStatus('No related manifest found in this project.', 'status-warning');
      return;
    }
    await openEditorPath(path);
  }

  async function openProjectAppEntry() {
    var info = await analyzeProject(false);
    state.project.info = info;
    state.project.problems = info.problems || [];
    if (!info || !info.entryPath) {
      setStatus('No app entry file found in the active project.', 'status-warning');
      renderProjectPanel();
      return;
    }
    await openEditorPath(info.entryPath);
    var tab = findTabByPath(info.entryPath);
    if (tab && (tab.language === 'html' || extensionOf(tab.path) === '.html' || extensionOf(tab.path) === '.htm')) {
      renderPreview();
      setStatus('Host app-launch API is not available; opened the app entry in editor preview.', 'status-warning');
    } else {
      setStatus('Opened app entry: ' + info.entryPath, 'status-ok');
    }
  }

  async function previewProjectAppEntry() {
    await openProjectAppEntry();
    renderPreview();
  }

  function bumpVersionString(version) {
    var value = String(version || '').trim();
    var match = value.match(/^(\d+)\.(\d+)\.(\d+)(.*)$/);
    if (match) return match[1] + '.' + match[2] + '.' + (Number(match[3]) + 1) + (match[4] || '');
    match = value.match(/^(\d+)\.(\d+)(.*)$/);
    if (match) return match[1] + '.' + match[2] + '.1' + (match[3] || '');
    if (/^\d+$/.test(value)) return value + '.0.1';
    return '0.1.0';
  }

  async function bumpProjectVersion() {
    var info = await ensureProjectInfo(false);
    if (!info || !info.manifestPath) {
      setStatus('No app manifest found for version bump.', 'status-warning');
      return;
    }
    await openEditorPath(info.manifestPath);
    var manifestTab = findTabByPath(info.manifestPath);
    if (!manifestTab) return;
    try {
      var manifest = JSON.parse(manifestTab.model.getValue());
      var oldVersion = String(manifest.version || '');
      var nextVersion = bumpVersionString(oldVersion);
      manifest.version = nextVersion;
      manifestTab.model.setValue(JSON.stringify(manifest, null, 2) + '\n');
      validateManifestTabSoon(manifestTab);
      if (info.catalogPath) await updateCatalogVersionForManifest(info, nextVersion);
      setStatus('Version bumped from ' + (oldVersion || 'missing') + ' to ' + nextVersion + '. Save changed files to persist.', 'status-ok');
    } catch (error) {
      recordEditorProblem('project', info.manifestPath, 'Version bump failed: ' + errorMessage(error), 'error', manifestTab.id);
      setStatus('Version bump failed: ' + errorMessage(error), 'status-error');
    }
  }

  async function updateCatalogVersionForManifest(info, nextVersion) {
    if (!info || !info.catalogPath || !nextVersion) return false;
    await openEditorPath(info.catalogPath);
    var catalogTab = findTabByPath(info.catalogPath);
    if (!catalogTab) return false;
    try {
      var data = JSON.parse(catalogTab.model.getValue());
      var apps = catalogApps(data);
      var manifestKey = comparableVfsPath(info.manifestPath);
      var changed = false;
      apps.forEach(function (item) {
        if (!item || typeof item !== 'object') return;
        var itemManifestPath = item.manifestUrl ? comparableVfsPath(resolvePathRelativeToFile(info.catalogPath, item.manifestUrl)) : '';
        var sameManifest = itemManifestPath && itemManifestPath === manifestKey;
        var sameId = info.manifest && item.id && info.manifest.id && String(item.id) === String(info.manifest.id);
        var sameName = info.manifest && item.name && info.manifest.name && String(item.name) === String(info.manifest.name);
        if (sameManifest || sameId || sameName) {
          item.version = nextVersion;
          changed = true;
        }
      });
      if (!changed) return false;
      catalogTab.model.setValue(JSON.stringify(data, null, 2) + '\n');
      validateManifestTabSoon(catalogTab);
      return true;
    } catch (error) {
      recordEditorProblem('project', info.catalogPath, 'Catalog version update failed: ' + errorMessage(error), 'warning', catalogTab.id);
      return false;
    }
  }

  async function updateCatalogVersionsFromManifest() {
    var info = await ensureProjectInfo(true);
    if (!info || !info.catalogPath || !info.catalogUpdates.length) {
      setStatus('No catalog version mismatches to update.', 'status-ok');
      return;
    }
    var confirmed = await showConfirmModal({
      title: 'Update Catalog Versions',
      message: 'Update ' + info.catalogUpdates.length + ' catalog version value(s) from their manifests? The catalog tab will become dirty; save it to persist.',
      okLabel: 'Update'
    });
    if (!confirmed) return;
    await openEditorPath(info.catalogPath);
    var tab = findTabByPath(info.catalogPath);
    if (!tab) return;
    try {
      var data = JSON.parse(tab.model.getValue());
      var apps = catalogApps(data);
      info.catalogUpdates.forEach(function (update) {
        if (apps[update.index]) apps[update.index].version = update.version;
      });
      tab.model.setValue(JSON.stringify(data, null, 2) + '\n');
      validateManifestTabSoon(tab);
      state.project.syncPreview = null;
      setStatus('Catalog versions updated in editor. Save the catalog to persist it.', 'status-ok');
      if (state.project.info) state.project.info.catalogUpdates = [];
      renderProjectPanel();
    } catch (error) {
      recordEditorProblem('project', info.catalogPath, errorMessage(error), 'error', tab.id);
      setStatus('Could not update catalog versions: ' + errorMessage(error), 'status-error');
    }
  }

  async function packageFileCandidates(info) {
    var base = info.packageBase || dirname(info.manifestPath);
    var files = await ensureProjectFileIndex(base);
    var filter = normalizeProjectSyncFilter(state.ui.projectSyncFilter);
    var out = [];
    files.forEach(function (item) {
      var rel = relativeToBase(base, item.path);
      if (!rel || rel === 'manifest.json' || rel.charAt(0) === '.') return;
      var lower = rel.toLowerCase();
      if (filter === 'app' && lower.indexOf('vendor/') === 0) return;
      if (filter === 'vendor' && lower.indexOf('vendor/') !== 0 && lower.indexOf('assets/') !== 0) return;
      out.push(rel);
    });
    return uniqueStrings(out);
  }

  async function ensureProjectFileIndex(root) {
    var out = [];
    await projectIndexDir(trimVfsPath(root || state.workspaceRoot), out, 0, Object.create(null));
    return out;
  }

  async function projectIndexDir(path, out, depth, visited) {
    if (!path || out.length >= 5000 || depth > 16) return;
    var key = comparableVfsPath(path);
    if (!key || visited[key]) return;
    visited[key] = true;
    var entries = state.treeCache[path];
    if (!entries) {
      await loadDir(path).catch(function () {});
      entries = state.treeCache[path] || [];
    }
    for (var i = 0; i < entries.length && out.length < 5000; i++) {
      var entry = entries[i];
      if (entry.isDir) await projectIndexDir(entry.path, out, depth + 1, visited);
      else out.push({
        path: entry.path,
        name: entry.name,
        size: entry.size || 0,
        mimeType: entry.mimeType || '',
        language: languageForPath(entry.path, entry.mimeType)
      });
    }
  }

  async function readProjectJson(path, info, label, record) {
    try {
      var tab = findTabByPath(path);
      var text = tab && tab.model ? tab.model.getValue() : (await readVfsText(path)).text;
      return { ok: true, data: JSON.parse(text), text: text };
    } catch (error) {
      if (record) addProjectIssue(info, 'error', path, 'Could not read ' + label + ' JSON: ' + errorMessage(error));
      return { ok: false, data: null, text: '' };
    }
  }

  async function checkProjectPathExists(info, path, message, severity) {
    if (!path || !(await projectPathExists(info, path))) {
      addProjectIssue(info, severity || 'warning', path || info.root, message);
      return false;
    }
    return true;
  }

  async function projectPathExists(info, path) {
    if (!path) return false;
    var key = comparableVfsPath(path);
    if (info && Array.isArray(info.files) && info.files.some(function (item) { return comparableVfsPath(item.path) === key; })) return true;
    try {
      await sdk.vfs.read(path);
      return true;
    } catch (_) {
      return false;
    }
  }

  function addProjectIssue(info, severity, path, message) {
    var issue = {
      severity: severity || 'warning',
      path: path || info.root || '',
      message: message || 'Project issue.',
      updatedAt: Date.now()
    };
    info.problems.push(issue);
    return issue;
  }

  function cacheProjectValidation(info, problems) {
    if (!info || !info.root) return;
    state.ui.projectValidationCache[info.root] = {
      root: info.root,
      type: info.type,
      manifestPath: info.manifestPath || '',
      catalogPath: info.catalogPath || '',
      problemCount: Array.isArray(problems) ? problems.length : 0,
      updatedAt: Date.now()
    };
    persistUi();
  }

  function renderProjectPanel() {
    if (!els.projectSummary || !els.projectIssues) return;
    var info = state.project.info;
    var title = els.projectPanel && els.projectPanel.querySelector('.panel-header h2');
    if (title) title.textContent = info && info.type !== 'workspace' ? 'App Project' : 'Project';
    els.projectSummary.innerHTML = '';
    els.projectIssues.innerHTML = '';
    els.projectSyncSection.hidden = !state.project.syncPreview;
    els.projectSyncList.innerHTML = '';
    els.projectApplySyncBtn.disabled = true;
    if (state.project.validating) {
      appendEmpty(els.projectSummary, 'Scanning project...');
      return;
    }
    if (!state.workspaceRoot) {
      appendEmpty(els.projectSummary, 'Open a main:/ or remote:/ workspace to use project tools.');
      appendEmpty(els.projectIssues, 'No workspace.');
      updateProjectButtons(null);
      return;
    }
    if (!info) {
      appendEmpty(els.projectSummary, 'No project scan yet. Use Refresh or Validate.');
      renderCachedProjectSummary();
      updateProjectButtons(null);
      return;
    }
    renderProjectSummary(info);
    renderProjectIssues(info);
    renderProjectSyncPreview();
    updateProjectButtons(info);
  }

  function renderProjectSummary(info) {
    var rows = [
      ['Type', projectTypeLabel(info.type)],
      ['Workspace', info.root || ''],
      ['Files', String(info.fileCount || 0)],
      ['Manifest', info.manifestPath || 'Not found'],
      ['Catalog', info.catalogPath || 'Not found']
    ];
    if (info.manifest) {
      rows.push(['App', [info.manifest.id, info.manifest.name, info.manifest.version].filter(Boolean).join(' / ') || 'Unknown']);
      rows.push(['Package base', info.packageBase || '']);
      rows.push(['package.files', String(info.packageFiles.length || 0)]);
      rows.push(['Entry', info.entryPath || 'Not found']);
    }
    if (info.catalogUpdates && info.catalogUpdates.length) rows.push(['Catalog updates', String(info.catalogUpdates.length)]);
    rows.push(['Problems', String((info.problems && info.problems.length) || 0)]);
    rows.forEach(function (row) {
      var item = document.createElement('div');
      item.className = 'project-row';
      var key = document.createElement('span');
      key.textContent = row[0];
      var value = document.createElement('strong');
      value.textContent = row[1];
      item.appendChild(key);
      item.appendChild(value);
      els.projectSummary.appendChild(item);
    });
  }

  function renderCachedProjectSummary() {
    var cached = state.ui.projectValidationCache[state.workspaceRoot];
    if (!cached) return;
    var item = document.createElement('div');
    item.className = 'project-cache-note';
    item.textContent = 'Last validation: ' + projectTypeLabel(cached.type) + ', ' + cached.problemCount + ' problem(s).';
    els.projectSummary.appendChild(item);
  }

  function renderProjectIssues(info) {
    var problems = info && info.problems || [];
    if (!problems.length) {
      appendEmpty(els.projectIssues, 'No project problems from the latest scan.');
      return;
    }
    problems.forEach(function (problem) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'project-issue project-' + (problem.severity || 'warning');
      button.addEventListener('click', function () {
        if (problem.path && isTextPath(problem.path)) openEditorPath(problem.path);
      });
      var title = document.createElement('strong');
      title.textContent = (problem.severity || 'warning').toUpperCase() + ' - ' + (problem.path || 'Project');
      var msg = document.createElement('span');
      msg.textContent = problem.message || '';
      button.appendChild(title);
      button.appendChild(msg);
      els.projectIssues.appendChild(button);
      appendProjectIssueQuickActions(problem);
    });
  }

  function appendProjectIssueQuickActions(problem) {
    if (!problem || !problem.message) return;
    var message = String(problem.message || '');
    var actions = [];
    if (/package\.files/i.test(message)) actions.push(['Sync package.files', syncPackageFiles]);
    if (/Catalog version/i.test(message)) actions.push(['Update Catalog Version', updateCatalogVersionsFromManifest]);
    if (/Manifest entry file|Manifest icon/i.test(message)) actions.push(['Open Manifest', openProjectManifest]);
    if (!actions.length) return;
    var row = document.createElement('div');
    row.className = 'problem-actions';
    actions.forEach(function (pair) {
      var actionButton = document.createElement('button');
      actionButton.type = 'button';
      actionButton.textContent = pair[0];
      actionButton.addEventListener('click', function () {
        var result = pair[1]();
        if (result && typeof result.catch === 'function') result.catch(function (error) {
          setStatus(pair[0] + ' failed: ' + errorMessage(error), 'status-error');
        });
      });
      row.appendChild(actionButton);
    });
    els.projectIssues.appendChild(row);
  }

  function renderProjectSyncPreview() {
    var preview = state.project.syncPreview;
    if (!preview) return;
    els.projectSyncSection.hidden = false;
    els.projectSyncList.innerHTML = '';
    var additions = preview.additions || [];
    els.projectApplySyncBtn.disabled = !selectedPackageSyncFiles(preview).length;
    if (!additions.length) {
      appendEmpty(els.projectSyncList, 'No package.files additions for the selected filter.');
      return;
    }
    additions.slice(0, 200).forEach(function (file) {
      var label = document.createElement('label');
      label.className = 'project-sync-item';
      var checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = !preview.selected || preview.selected[file] !== false;
      checkbox.addEventListener('change', function () {
        if (!preview.selected) preview.selected = Object.create(null);
        preview.selected[file] = checkbox.checked;
        renderProjectSyncPreview();
      });
      var text = document.createElement('span');
      text.textContent = file;
      label.appendChild(checkbox);
      label.appendChild(text);
      els.projectSyncList.appendChild(label);
    });
    if (additions.length > 200) appendEmpty(els.projectSyncList, (additions.length - 200) + ' more file(s) not shown.');
  }

  function selectedPackageSyncFiles(preview) {
    if (!preview || !Array.isArray(preview.additions)) return [];
    return preview.additions.filter(function (file) {
      return !preview.selected || preview.selected[file] !== false;
    });
  }

  function updateProjectButtons(info) {
    var hasManifest = !!(info && info.manifestPath);
    var hasEntry = !!(info && info.entryPath);
    var hasCatalogUpdates = !!(info && info.catalogUpdates && info.catalogUpdates.length);
    els.projectOpenManifestBtn.disabled = !hasManifest;
    els.projectSyncFilesBtn.disabled = !hasManifest;
    els.projectOpenEntryBtn.disabled = !hasEntry;
    els.projectPreviewAppBtn.disabled = !hasEntry;
    els.projectBumpVersionBtn.disabled = !hasManifest;
    els.projectUpdateCatalogBtn.disabled = !hasCatalogUpdates;
  }

  function chooseProjectPath(paths, activePath, predicate) {
    var active = activePath && predicate(activePath) ? activePath : '';
    if (active) return active;
    return paths.slice().sort(function (a, b) {
      var aBase = basename(a).toLowerCase() === 'manifest.json' ? -10 : 0;
      var bBase = basename(b).toLowerCase() === 'manifest.json' ? -10 : 0;
      var score = (aBase + vfsPathDepth(a)) - (bBase + vfsPathDepth(b));
      if (score !== 0) return score;
      return a.localeCompare(b, undefined, { sensitivity: 'base' });
    })[0] || '';
  }

  function isCatalogPath(path) {
    return basename(path).toLowerCase() === 'app-store-catalog.json';
  }

  function isAppManifestPath(path) {
    var name = basename(path).toLowerCase();
    return name !== 'app-store-catalog.json' && (name === 'manifest.json' || name.indexOf('-manifest.json') >= 0);
  }

  function catalogApps(data) {
    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.apps)) return data.apps;
    return [];
  }

  function projectTypeLabel(type) {
    if (type === 'app') return 'VellumOS app';
    if (type === 'catalog') return 'App catalog';
    return 'Workspace';
  }

  function normalizeProjectSyncFilter(value) {
    value = String(value || 'all').toLowerCase();
    return ['all', 'app', 'vendor'].indexOf(value) >= 0 ? value : 'all';
  }

  function sanitizeProjectValidationCache(cache) {
    var out = Object.create(null);
    if (!cache || typeof cache !== 'object') return out;
    Object.keys(cache).slice(-20).forEach(function (key) {
      var item = cache[key];
      if (!item || typeof item !== 'object') return;
      var root = normalizeVfsPathInput(item.root || key);
      if (!root) return;
      out[root] = {
        root: root,
        type: String(item.type || 'workspace'),
        manifestPath: normalizeVfsPathInput(item.manifestPath || ''),
        catalogPath: normalizeVfsPathInput(item.catalogPath || ''),
        problemCount: Number(item.problemCount) || 0,
        updatedAt: Number(item.updatedAt) || 0
      };
    });
    return out;
  }

  function resolvePathRelativeToFile(filePath, value) {
    var raw = String(value || '').trim().replace(/\\/g, '/');
    if (!raw) return '';
    if (/^(main|remote|home|server|srv):\//i.test(raw) || raw.charAt(0) === '/') return normalizeVfsPathInput(raw);
    var dir = dirname(filePath);
    var firstSegment = raw.split('/')[0];
    if (firstSegment && firstSegment === basename(dir)) {
      return joinVfs(dirname(dir), raw);
    }
    return joinVfs(dir, raw);
  }

  function resolveManifestAssetPath(manifestPath, manifest, value) {
    var raw = String(value || '').trim().replace(/\\/g, '/');
    if (!raw) return '';
    if (/^(main|remote|home|server|srv):\//i.test(raw) || raw.charAt(0) === '/') return normalizeVfsPathInput(raw);
    var manifestDir = dirname(manifestPath);
    var firstSegment = raw.split('/')[0];
    if (firstSegment && firstSegment === basename(manifestDir)) {
      return resolvePathRelativeToFile(manifestPath, raw);
    }
    if (manifest && manifest.package && manifest.package.baseUrl) {
      return packageFilePath(resolvePackageBasePath(manifestPath, manifest.package.baseUrl), raw);
    }
    return resolvePathRelativeToFile(manifestPath, raw);
  }

  function relativeToBase(base, path) {
    var root = trimVfsPath(base || '');
    var value = trimVfsPath(path || '');
    var rootKey = comparableVfsPath(root);
    var valueKey = comparableVfsPath(value);
    if (!rootKey || !valueKey) return '';
    if (valueKey === rootKey) return '';
    if (valueKey.indexOf(rootKey + '/') !== 0) return '';
    return value.slice(root.length + 1).replace(/\\/g, '/');
  }

  function uniqueStrings(items) {
    var seen = Object.create(null);
    var out = [];
    (items || []).forEach(function (item) {
      var value = String(item || '').replace(/\\/g, '/').replace(/^\/+/, '');
      var key = value.toLowerCase();
      if (!value || seen[key]) return;
      seen[key] = true;
      out.push(value);
    });
    return out;
  }

  function clearManifestMarkers(tab) {
    if (tab && tab.model && state.monaco) {
      state.monaco.editor.setModelMarkers(tab.model, MANIFEST_MARKER_OWNER, []);
    }
  }

  function clearWritingMarkers(tab) {
    if (tab && tab.model && state.monaco) {
      state.monaco.editor.setModelMarkers(tab.model, WRITING_MARKER_OWNER, []);
    }
  }

  function markerForKey(model, key, message, severity) {
    var text = model.getValue();
    var index = text.indexOf('"' + key + '"');
    return markerForOffset(model, index >= 0 ? index : 0, index >= 0 ? index + key.length + 2 : 1, message, severity);
  }

  function markerForText(model, value, message, severity) {
    var text = model.getValue();
    var needle = String(value || '');
    var index = needle ? text.indexOf(needle) : -1;
    return markerForOffset(model, index >= 0 ? index : 0, index >= 0 ? index + needle.length : 1, message, severity);
  }

  function markerForOffset(model, start, end, message, severity) {
    var s = model.getPositionAt(Math.max(0, start));
    var e = model.getPositionAt(Math.max(start + 1, end));
    return {
      severity: severity === 'error' ? state.monaco.MarkerSeverity.Error : severity === 'info' ? state.monaco.MarkerSeverity.Info : state.monaco.MarkerSeverity.Warning,
      message: message,
      startLineNumber: s.lineNumber,
      startColumn: s.column,
      endLineNumber: e.lineNumber,
      endColumn: e.column
    };
  }

  function createUntitledTab() {
    var id = 'untitled-' + (tabSeq++);
    var file = {
      source: 'untitled',
      path: '',
      filename: 'untitled.txt',
      displayPath: 'Untitled',
      language: 'plaintext',
      mimeType: 'text/plain',
      isUntitled: true
    };
    var tab = createTab(file, '', { id: id, dirty: false, savedValue: '' });
    activateTab(tab.id);
    return tab;
  }

  function createTab(file, content, options) {
    var opts = options || {};
    var path = canonicalEditorPath(file.path || '');
    var existing = path ? findTabByPath(path) : null;
    if (existing && !opts.allowDuplicate) {
      if (opts.replaceContent && !existing.dirty) {
        setTabCleanContent(existing, String(content || ''), file.mimeType || existing.mimeType || '');
      }
      return existing;
    }
    var editorKind = normalizeEditorKind(opts.editorKind || file.editorKind || (isOdtPath(path || file.filename || '') ? 'document' : 'code'));
    var language = editorKind === 'document'
      ? 'odt'
      : normalizeLanguage(file.language || languageForPath(path || file.filename || '', file.mimeType || ''));
    var id = opts.id || tabIdForPath(path) || ('tab-' + (tabSeq++));
    while (state.tabs.some(function (tab) { return tab.id === id; })) id = 'tab-' + (tabSeq++);
    var uri = modelUriFor(id, path || file.filename || id);
    var model = editorKind === 'code'
      ? state.monaco.editor.createModel(String(content || ''), monacoLanguage(language), uri)
      : null;
    var documentHtml = editorKind === 'document'
      ? sanitizeDocumentHtml(String(content || defaultDocumentHtml()))
      : '';
    var documentSettings = editorKind === 'document'
      ? normalizeDocumentSettings(opts.documentSettings || file.documentSettings)
      : null;
    var documentStyles = editorKind === 'document'
      ? normalizeDocumentStyles(opts.documentStyles || file.documentStyles)
      : null;
    var documentComments = editorKind === 'document'
      ? normalizeDocumentComments(opts.documentComments || file.documentComments)
      : [];
    var tab = {
      id: id,
      source: file.source || (path ? 'vfs' : 'untitled'),
      path: path,
      filename: file.filename || basename(path) || (editorKind === 'document' ? 'untitled.odt' : 'untitled.txt'),
      displayPath: file.displayPath || path || file.filename || 'Untitled',
      editorKind: editorKind,
      mimeType: editorKind === 'document' ? ODT_MIME : (file.mimeType || MIME_BY_LANG[language] || 'text/plain'),
      language: language,
      isUntitled: !!file.isUntitled,
      model: model,
      documentHtml: documentHtml,
      documentSettings: documentSettings,
      savedDocumentSettings: editorKind === 'document'
        ? normalizeDocumentSettings(opts.savedDocumentSettings || opts.documentSettings || file.documentSettings)
        : null,
      documentStyles: documentStyles,
      savedDocumentStyles: editorKind === 'document'
        ? normalizeDocumentStyles(opts.savedDocumentStyles || opts.documentStyles || file.documentStyles)
        : null,
      documentComments: documentComments,
      savedDocumentComments: editorKind === 'document'
        ? normalizeDocumentComments(opts.savedDocumentComments || opts.documentComments || file.documentComments)
        : [],
      documentHistory: editorKind === 'document' ? createDocumentHistoryState() : null,
      documentFind: editorKind === 'document' ? createDocumentFindState() : null,
      documentWarnings: normalizeDocumentWarnings(opts.documentWarnings || file.documentWarnings),
      documentWarningAcknowledged: !!opts.documentWarningAcknowledged,
      dirty: !!opts.dirty,
      loading: !!opts.loading,
      error: opts.error || '',
      loadError: opts.loadError || opts.error || '',
      lastReadAt: Number(opts.lastReadAt) || 0,
      lastSaveAt: Number(opts.lastSaveAt) || 0,
      savedValue: opts.savedValue != null
        ? String(opts.savedValue)
        : (editorKind === 'document' ? documentHtml : String(content || '')),
      viewState: opts.viewState || null,
      scroll: opts.scroll || null,
      disposable: null
    };
    if (model) {
      tab.disposable = model.onDidChangeContent(function () {
        onTabContentChanged(tab);
      });
    }
    state.tabs.push(tab);
    if (tab.dirty) saveDraft(tab);
    if (tab.model) validateManifestTabSoon(tab);
    renderTabs();
    return tab;
  }

  function onTabContentChanged(tab) {
    if (!tab || isDocumentTab(tab)) {
      onDocumentTabContentChanged(tab);
      return;
    }
    tab.error = '';
    tab.loadError = '';
    tab.loading = false;
    tab.dirty = tab.model.getValue() !== tab.savedValue;
    clearEditorProblems('tab', tab.path || tab.id);
    if (tab.path) {
      clearEditorProblems('save', tab.path);
      clearEditorProblems('open', tab.path);
      clearEditorProblems('restore', tab.path);
    }
    if (tab.dirty) saveDraft(tab);
    else clearDraft(tab);
    validateManifestTabSoon(tab);
    scheduleWritingCheck();
    if (!els.diffPanel.hidden && state.diffTabId === tab.id) updateDiffEditor();
    renderTabs();
    updateAllUi();
    persistSessionSoon();
    scheduleAutosave();
  }

  function setTabContent(tab, content, options) {
    if (!tab) return;
    if (isDocumentTab(tab)) {
      setDocumentTabContent(tab, content, options);
      return;
    }
    if (!tab.model) return;
    var opts = options || {};
    var text = String(content == null ? '' : content);
    if (opts.savedValue !== undefined) tab.savedValue = String(opts.savedValue);
    else if (opts.dirty !== true) tab.savedValue = text;
    if (opts.mimeType) {
      tab.mimeType = opts.mimeType;
      tab.language = languageForPath(tab.path || tab.filename || '', opts.mimeType);
      if (state.adapter) state.adapter.setLanguage(tab.language, tab.model);
    }
    tab.loading = false;
    tab.error = opts.error || '';
    tab.loadError = opts.loadError || opts.error || '';
    if (opts.lastReadAt) tab.lastReadAt = Number(opts.lastReadAt) || Date.now();
    tab.model.setValue(text);
    tab.dirty = opts.dirty === true ? true : tab.model.getValue() !== tab.savedValue;
    if (tab.dirty) saveDraft(tab);
    else clearDraft(tab);
    validateManifestTabSoon(tab);
    scheduleWritingCheck(true);
    renderTabs();
    updateAllUi();
    persistSessionSoon();
  }

  function setDocumentTabContent(tab, content, options) {
    var opts = options || {};
    var html = sanitizeDocumentHtml(String(content == null ? '' : content));
    if (opts.savedValue !== undefined) tab.savedValue = String(opts.savedValue);
    else if (opts.dirty !== true) tab.savedValue = html;
    tab.editorKind = 'document';
    tab.language = 'odt';
    tab.mimeType = ODT_MIME;
    tab.documentHtml = html;
    tab.documentSettings = normalizeDocumentSettings(opts.documentSettings || tab.documentSettings);
    tab.documentStyles = normalizeDocumentStyles(opts.documentStyles || tab.documentStyles);
    tab.documentComments = normalizeDocumentComments(opts.documentComments || tab.documentComments);
    if (opts.savedDocumentSettings !== undefined || opts.dirty !== true) {
      tab.savedDocumentSettings = normalizeDocumentSettings(opts.savedDocumentSettings || tab.documentSettings);
    }
    if (opts.savedDocumentStyles !== undefined || opts.dirty !== true) {
      tab.savedDocumentStyles = normalizeDocumentStyles(opts.savedDocumentStyles || tab.documentStyles);
    }
    if (opts.savedDocumentComments !== undefined || opts.dirty !== true) {
      tab.savedDocumentComments = normalizeDocumentComments(opts.savedDocumentComments || tab.documentComments);
    }
    if (opts.documentWarnings) tab.documentWarnings = normalizeDocumentWarnings(opts.documentWarnings);
    tab.loading = false;
    tab.error = opts.error || '';
    tab.loadError = opts.loadError || opts.error || '';
    if (opts.lastReadAt) tab.lastReadAt = Number(opts.lastReadAt) || Date.now();
    tab.dirty = opts.dirty === true ? true : isDocumentTabDirty(tab);
    if (tab.id === state.activeTabId && els.documentEditor) {
      els.documentEditor.innerHTML = tab.documentHtml || defaultDocumentHtml();
      applyDocumentSettingsToSurface(tab);
    }
    if (tab.dirty) saveDraft(tab);
    else clearDraft(tab);
    clearManifestMarkers(tab);
    clearWritingMarkers(tab);
    renderDocumentWarning(tab);
    scheduleWritingCheck(true);
    renderTabs();
    updateAllUi();
    persistSessionSoon();
  }

  function setTabCleanContent(tab, content, mimeType) {
    var saved = isDocumentTab(tab) ? sanitizeDocumentHtml(String(content == null ? '' : content)) : String(content == null ? '' : content);
    setTabContent(tab, content, {
      savedValue: saved,
      dirty: false,
      mimeType: mimeType || tab.mimeType || '',
      lastReadAt: Date.now()
    });
  }

  function setTabLoadState(tab, loadState, message) {
    if (!tab) return;
    var stateName = String(loadState || '').toLowerCase();
    var text = String(message || '');
    if (stateName === 'loading') {
      tab.loading = true;
      tab.error = '';
      tab.loadError = '';
      clearEditorProblems('tab', tab.path || tab.id);
    } else if (stateName === 'error') {
      tab.loading = false;
      tab.error = text || 'File operation failed.';
      tab.loadError = tab.error;
    } else {
      tab.loading = false;
      tab.error = '';
      tab.loadError = '';
      clearEditorProblems('tab', tab.path || tab.id);
    }
    renderTabs();
    updateAllUi();
    persistSessionSoon();
  }

  async function refreshTabFromDisk(tab, options) {
    if (!tab || !tab.path) return tab;
    if (tab.dirty) {
      await checkExternalChangeForDirtyTab(tab).catch(function () {});
      return tab;
    }
    setTabLoadState(tab, 'loading');
    try {
      if (isDocumentTab(tab) || isOdtPath(tab.path)) {
        var doc = await readOdtDocument(tab.path);
        tab.documentWarnings = doc.warnings;
        setTabContent(tab, doc.html, {
          savedValue: doc.html,
          dirty: false,
          mimeType: ODT_MIME,
          documentWarnings: doc.warnings,
          documentSettings: doc.settings,
          documentComments: doc.comments || [],
          lastReadAt: Date.now()
        });
      } else {
        var file = await readVfsText(tab.path);
        setTabCleanContent(tab, file.text, file.mimeType);
      }
      tab.lastReadAt = Date.now();
      setTabLoadState(tab, 'ready');
      clearEditorProblems('restore', tab.path);
      clearEditorProblems('open', tab.path);
      if (!options || !options.quiet) setStatus('Refreshed ' + tab.path + '.', 'status-ok');
      return tab;
    } catch (error) {
      setTabLoadState(tab, 'error', errorMessage(error));
      throw error;
    }
  }

  function detachTabFromPath(tab, reason) {
    if (!tab || !tab.path) return tab;
    var oldPath = tab.path;
    var oldDraftKey = draftKey(tab);
    var baseName = basename(oldPath) || tab.filename || 'untitled.txt';
    tab.path = '';
    tab.source = 'untitled';
    tab.isUntitled = true;
    tab.filename = uniqueUntitledName(baseName.replace(/(\.[^.]+)?$/, ' conflict copy$1'));
    tab.displayPath = reason || ('Unsaved copy of ' + oldPath);
    tab.mimeType = tab.mimeType || MIME_BY_LANG[tab.language] || 'text/plain';
    tab.dirty = true;
    delete state.drafts[oldDraftKey];
    saveDraft(tab);
    renderTabs();
    updateAllUi();
    persistSessionSoon();
    return tab;
  }

  function uniqueUntitledName(preferred) {
    var base = String(preferred || 'untitled.txt').trim() || 'untitled.txt';
    var dot = base.lastIndexOf('.');
    var stem = dot > 0 ? base.slice(0, dot) : base;
    var ext = dot > 0 ? base.slice(dot) : '';
    var candidate = base;
    var n = 2;
    while (state.tabs.some(function (tab) { return !tab.path && tab.filename === candidate; })) {
      candidate = stem + ' ' + n + ext;
      n += 1;
    }
    return candidate;
  }

  function tabContent(tab) {
    if (!tab) return '';
    if (isDocumentTab(tab)) {
      if (tab.id === state.activeTabId) syncActiveDocumentTab();
      return tab.documentHtml || '';
    }
    return tab.model ? tab.model.getValue() : '';
  }

  function resolveDuplicateTab(drop, keep) {
    if (!drop || !keep || drop === keep) return;
    if (!drop.dirty || tabContent(drop) === tabContent(keep)) {
      closeTab(drop.id, true);
      return;
    }
    detachTabFromPath(drop, 'Unsaved duplicate of ' + keep.path);
  }

  function preferredDuplicateTab(a, b, preferredId) {
    if (preferredId && a.id === preferredId) return a;
    if (preferredId && b.id === preferredId) return b;
    if (a.dirty && !b.dirty) return a;
    if (b.dirty && !a.dirty) return b;
    return a;
  }

  function dedupeOpenTabs(preferredId) {
    var byPath = Object.create(null);
    state.tabs.slice().forEach(function (tab) {
      var key = tabPathKey(tab.path);
      if (!key) return;
      var existing = byPath[key];
      if (!existing) {
        byPath[key] = tab;
        return;
      }
      var keep = preferredDuplicateTab(existing, tab, preferredId);
      var drop = keep === existing ? tab : existing;
      byPath[key] = keep;
      resolveDuplicateTab(drop, keep);
    });
  }

  function activateTab(id) {
    if (!state.adapter) return;
    var current = activeTab();
    if (current) {
      recordNavigationLocation(current);
      if (isDocumentTab(current)) {
        syncActiveDocumentTab();
        current.scroll = els.documentHost ? { top: els.documentHost.scrollTop, left: els.documentHost.scrollLeft } : current.scroll;
      } else {
        current.viewState = state.adapter.editor.saveViewState();
        current.scroll = state.adapter.getScroll();
      }
    }
    var tab = state.tabs.find(function (item) { return item.id === id; });
    if (!tab) return;
    state.activeTabId = tab.id;
    if (isDocumentTab(tab)) {
      state.adapter.editor.setModel(null);
      showDocumentSurface(tab);
    } else {
      showCodeSurface(tab);
      state.adapter.editor.setModel(tab.model);
      if (tab.viewState) state.adapter.editor.restoreViewState(tab.viewState);
      if (tab.scroll) state.adapter.setScroll(tab.scroll);
      state.adapter.focus();
    }
    renderTabs();
    updateAllUi();
    if (!els.diffPanel.hidden) updateDiffEditor();
    scheduleWritingCheck(true);
    persistSessionSoon();
  }

  function closeActiveTab() {
    var tab = activeTab();
    if (tab) closeTab(tab.id, false);
  }

  function activateAdjacentTab(delta) {
    if (!state.tabs.length) return;
    var currentIndex = state.tabs.findIndex(function (tab) { return tab.id === state.activeTabId; });
    var nextIndex = currentIndex < 0 ? 0 : (currentIndex + delta + state.tabs.length) % state.tabs.length;
    activateTab(state.tabs[nextIndex].id);
  }

  function currentNavigationLocation(tab) {
    var target = tab || activeTab();
    if (!target || !state.adapter || target.id !== state.activeTabId) return null;
    var selection = state.adapter.getSelectionOffsets();
    var cursor = state.adapter.getCursor();
    return {
      tabId: target.id,
      path: target.path || '',
      filename: target.filename || '',
      start: selection.start || 0,
      end: selection.end || selection.start || 0,
      line: cursor.line || 1,
      column: cursor.column || 1
    };
  }

  function navigationLocationKey(location) {
    if (!location) return '';
    return [location.tabId, location.path, location.start, location.end, location.line, location.column].join(':');
  }

  function recordNavigationLocation(tab) {
    if (state.navigation.suppress) return;
    var location = currentNavigationLocation(tab);
    if (!location) return;
    var key = navigationLocationKey(location);
    if (!key || key === state.navigation.last) return;
    state.navigation.back.push(location);
    state.navigation.back = state.navigation.back.slice(-80);
    state.navigation.forward = [];
    state.navigation.last = key;
  }

  function applyNavigationLocation(location) {
    if (!location) return;
    var tab = state.tabs.find(function (item) {
      return item.id === location.tabId || (location.path && sameVfsPath(item.path, location.path));
    });
    if (!tab) {
      setStatus('Navigation target is no longer open.', 'status-warning');
      return;
    }
    state.navigation.suppress = true;
    activateTab(tab.id);
    state.navigation.suppress = false;
    if (state.adapter) {
      state.adapter.setSelectionOffsets(location.start || 0, location.end || location.start || 0);
      state.adapter.focus();
    }
    state.navigation.last = navigationLocationKey(location);
  }

  function navigateHistory(direction) {
    var current = currentNavigationLocation(activeTab());
    var source = direction < 0 ? state.navigation.back : state.navigation.forward;
    var target = null;
    while (source.length && !target) {
      var candidate = source.pop();
      if (navigationLocationKey(candidate) !== navigationLocationKey(current)) target = candidate;
    }
    if (!target) {
      setStatus(direction < 0 ? 'No previous editor location.' : 'No next editor location.', 'status-warning');
      return;
    }
    if (current) {
      (direction < 0 ? state.navigation.forward : state.navigation.back).push(current);
    }
    applyNavigationLocation(target);
  }

  async function closeTab(id, force) {
    var tab = state.tabs.find(function (item) { return item.id === id; });
    if (!tab) return;
    if (tab.dirty && !force) {
      var confirmed = await showConfirmModal({
        title: 'Close Dirty Tab',
        message: 'Close ' + tab.filename + ' without saving?',
        okLabel: 'Close',
        danger: true
      });
      if (!confirmed) return;
    }
    var index = state.tabs.indexOf(tab);
    if (tab.disposable) tab.disposable.dispose();
    clearManifestMarkers(tab);
    clearWritingMarkers(tab);
    if (state.diffTabId === id) closeDiffPanel();
    if (tab.model && typeof tab.model.dispose === 'function') tab.model.dispose();
    clearDraft(tab);
    state.tabs.splice(index, 1);
    if (state.activeTabId === id) {
      var next = state.tabs[Math.max(0, index - 1)] || state.tabs[0] || null;
      state.activeTabId = '';
      if (next) activateTab(next.id);
      else createUntitledTab();
    }
    renderTabs();
    updateAllUi();
    persistSessionSoon();
  }

  async function restoreWorkspaceSession() {
    if (state.workspaceRoot) {
      state.expanded[state.workspaceRoot] = true;
      await loadDir(state.workspaceRoot).catch(function () {});
      renderWorkspace();
    }
    var saved = await storageGet(KEYS.tabs);
    var tabs = saved && Array.isArray(saved.tabs) ? saved.tabs : [];
    for (var i = 0; i < tabs.length; i++) {
      await restoreTab(tabs[i]);
    }
    dedupeOpenTabs(saved && saved.activeTabId);
    if (saved && saved.activeTabId) state.activeTabId = saved.activeTabId;
    if (state.tabs.length) {
      var active = state.tabs.find(function (tab) { return tab.id === state.activeTabId; }) || state.tabs[0];
      activateTab(active.id);
    }
  }

  async function restoreTab(saved) {
    if (!saved || typeof saved !== 'object') return;
    var path = canonicalEditorPath(saved.path || '');
    var editorKind = normalizeEditorKind(saved.editorKind || (isOdtPath(path || saved.filename || '') ? 'document' : 'code'));
    var draftKey = path || saved.id || '';
    var draft = draftKey ? state.drafts[draftKey] : null;
    var content = saved.content || '';
    var savedValue = saved.savedValue != null ? String(saved.savedValue) : content;
    var loadError = saved.loadError || saved.error || '';
    var lastReadAt = Number(saved.lastReadAt) || 0;
    var lastSaveAt = Number(saved.lastSaveAt) || 0;
    if (path && !saved.dirty) {
      try {
        if (editorKind === 'document') {
          var doc = await readOdtDocument(path);
          content = doc.html;
          savedValue = doc.html;
          saved.documentWarnings = doc.warnings;
          saved.documentSettings = doc.settings;
          saved.savedDocumentSettings = doc.settings;
          saved.documentStyles = defaultDocumentStyles();
          saved.savedDocumentStyles = defaultDocumentStyles();
          saved.documentComments = doc.comments || [];
          saved.savedDocumentComments = doc.comments || [];
        } else {
          var read = await readVfsText(path);
          content = read.text;
          savedValue = read.text;
        }
        loadError = '';
        lastReadAt = Date.now();
      } catch (error) {
        content = saved.content || '';
        loadError = errorMessage(error);
        recordEditorProblem('restore', path, loadError, 'error', saved.id || '');
      }
    }
    if (saved.dirty && draft && draft.content != null) {
      content = String(draft.content);
      saved.documentSettings = draft.documentSettings || saved.documentSettings;
      saved.savedDocumentSettings = draft.savedDocumentSettings || saved.savedDocumentSettings;
      saved.documentStyles = draft.documentStyles || saved.documentStyles;
      saved.savedDocumentStyles = draft.savedDocumentStyles || saved.savedDocumentStyles;
      saved.documentComments = draft.documentComments || saved.documentComments;
      saved.savedDocumentComments = draft.savedDocumentComments || saved.savedDocumentComments;
      loadError = '';
    }
    var existing = path ? findTabByPath(path) : null;
    if (existing) {
      if (saved.dirty && !existing.dirty) {
        setTabContent(existing, content, {
          savedValue: savedValue,
          dirty: true,
          mimeType: saved.mimeType || existing.mimeType || '',
          documentSettings: saved.documentSettings,
          savedDocumentSettings: saved.savedDocumentSettings,
          documentStyles: saved.documentStyles,
          savedDocumentStyles: saved.savedDocumentStyles,
          documentComments: saved.documentComments,
          savedDocumentComments: saved.savedDocumentComments
        });
      } else if (!existing.dirty && !saved.dirty) {
        setTabContent(existing, content, {
          savedValue: content,
          dirty: false,
          mimeType: saved.mimeType || existing.mimeType || '',
          documentSettings: saved.documentSettings,
          savedDocumentSettings: saved.savedDocumentSettings,
          documentStyles: saved.documentStyles,
          savedDocumentStyles: saved.savedDocumentStyles,
          documentComments: saved.documentComments,
          savedDocumentComments: saved.savedDocumentComments
        });
      }
      return;
    }
    createTab({
      source: saved.source || (path ? 'vfs' : 'untitled'),
      path: path,
      filename: saved.filename || basename(path) || 'untitled.txt',
      displayPath: saved.displayPath || path || saved.filename || 'Untitled',
      language: saved.language || languageForPath(path || saved.filename || ''),
      mimeType: saved.mimeType || '',
      editorKind: editorKind,
      documentWarnings: saved.documentWarnings || [],
      documentSettings: saved.documentSettings,
      savedDocumentSettings: saved.savedDocumentSettings,
      documentStyles: saved.documentStyles,
      savedDocumentStyles: saved.savedDocumentStyles,
      documentComments: saved.documentComments,
      savedDocumentComments: saved.savedDocumentComments
    }, content, {
      id: saved.id,
      editorKind: editorKind,
      dirty: !!saved.dirty,
      error: loadError,
      loadError: loadError,
      savedValue: savedValue,
      lastReadAt: lastReadAt,
      lastSaveAt: lastSaveAt,
      documentSettings: saved.documentSettings,
      savedDocumentSettings: saved.savedDocumentSettings,
      documentStyles: saved.documentStyles,
      savedDocumentStyles: saved.savedDocumentStyles,
      documentComments: saved.documentComments,
      savedDocumentComments: saved.savedDocumentComments,
      documentWarnings: saved.documentWarnings || [],
      viewState: saved.viewState || null,
      scroll: saved.scroll || null
    });
  }

  function renderTabs() {
    els.tabBar.innerHTML = '';
    state.tabs.forEach(function (tab) {
      var button = document.createElement('div');
      button.className = 'tab' + (tab.id === state.activeTabId ? ' active' : '');
      button.setAttribute('role', 'tab');
      button.setAttribute('tabindex', '0');
      button.title = tab.displayPath || tab.filename;
      button.addEventListener('click', function () { activateTab(tab.id); });
      button.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          activateTab(tab.id);
        }
      });
      var dirty = document.createElement('span');
      dirty.className = 'tab-dirty';
      dirty.textContent = tab.loading ? '...' : (tab.error ? '!' : (tab.dirty ? '*' : ''));
      var label = document.createElement('span');
      label.className = 'tab-label';
      label.textContent = tab.filename;
      var close = document.createElement('button');
      close.type = 'button';
      close.className = 'tab-close';
      close.textContent = 'x';
      close.title = 'Close tab';
      close.addEventListener('click', function (event) {
        event.stopPropagation();
        closeTab(tab.id, false);
      });
      button.appendChild(dirty);
      button.appendChild(label);
      button.appendChild(close);
      els.tabBar.appendChild(button);
    });
  }

  async function openWorkspacePrompt() {
    if (!sdk || !sdk.vfs) {
      setStatus('Workspace requires VellumOS VFS.', 'status-error');
      return;
    }
    var path = '';
    if (sdk.fileDialog && sdk.fileDialog.pickDirectory) {
      try {
        var picked = await sdk.fileDialog.pickDirectory({
          recentApp: APP_ID,
          title: 'Open Workspace',
          message: 'Choose a main:/ or remote:/ folder.',
          allowHome: true,
          allowServer: true,
          pickLocalFiles: false
        });
        path = picked && canonicalEditorPath(picked.canonicalPath || picked.displayPath || picked.path || picked.directory || picked.vfsPath || '');
      } catch (error) {
        setStatus('Workspace picker failed: ' + errorMessage(error), 'status-warning');
      }
    }
    if (!isAllowedRoot(path)) {
      path = canonicalEditorPath(await showInputModal({
        title: 'Open Workspace',
        message: 'Workspace root under main:/ or remote:/.',
        value: state.workspaceRoot || 'main:/Documents',
        okLabel: 'Open'
      }));
    }
    if (!path) return;
    if (!isAllowedRoot(path)) {
      setStatus('Workspace must be under main:/ or remote:/.', 'status-error');
      return;
    }
    await openWorkspace(path);
  }

  async function openMainWorkspace() {
    await openWorkspace('main:/');
  }

  async function openRemoteWorkspace() {
    await openWorkspace('remote:/');
  }

  async function openAppProjectWorkspace() {
    var active = activeTab();
    var candidate = '';
    if (state.project.info && state.project.info.root) candidate = state.project.info.root;
    else if (active && active.path) candidate = dirname(active.path);
    else candidate = state.workspaceRoot || 'main:/';
    await openWorkspace(candidate);
    await refreshProject();
  }

  async function openWorkspace(path) {
    state.workspaceRoot = trimVfsPath(canonicalEditorPath(path)) || 'main:/';
    state.treeCache = Object.create(null);
    state.expanded = Object.create(null);
    state.treeErrors = Object.create(null);
    state.expanded[state.workspaceRoot] = true;
    state.workspaceIndex = [];
    clearProjectState();
    await loadDir(state.workspaceRoot);
    renderWorkspace();
    persistWorkspace();
    setStatus('Workspace opened: ' + state.workspaceRoot, 'status-ok');
  }

  async function refreshWorkspace() {
    if (!state.workspaceRoot) return openWorkspacePrompt();
    state.treeCache = Object.create(null);
    state.treeErrors = Object.create(null);
    state.workspaceIndex = [];
    clearProjectState();
    try {
      await loadDir(state.workspaceRoot);
      renderWorkspace();
      setStatus('Workspace refreshed.', 'status-ok');
    } catch (error) {
      setStatus('Refresh failed: ' + errorMessage(error), 'status-error');
      renderWorkspace();
    }
  }

  async function loadDir(path) {
    path = normalizeVfsPathInput(path);
    if (!path || state.treeLoading[path]) return;
    state.treeLoading[path] = true;
    try {
      var entries = await sdk.vfs.list(path);
      state.treeCache[path] = normalizeEntries(path, entries);
      delete state.treeErrors[path];
      clearEditorProblems('workspace', path);
    } catch (error) {
      state.treeErrors[path] = errorMessage(error);
      recordEditorProblem('workspace', path, errorMessage(error), 'error');
      throw error;
    } finally {
      delete state.treeLoading[path];
    }
  }

  function normalizeEntries(parent, entries) {
    var parentPath = trimVfsPath(parent || '');
    var seen = Object.create(null);
    var normalized = [];
    (Array.isArray(entries) ? entries : []).forEach(function (entry) {
      if (!entry || typeof entry !== 'object') return;
      var rawPath = entry.canonicalPath || entry.displayPath || entry.path || '';
      var name = String(entry.name || basename(rawPath) || '').trim();
      if (!name || name === '.' || name === '..') return;
      var path = normalizeEntryPath(parentPath, rawPath, name);
      if (!path || sameVfsPath(path, parentPath)) return;
      if (parentPath && !sameVfsPath(dirname(path), parentPath)) {
        path = trimVfsPath(joinVfs(parentPath, basename(name) || name));
      }
      var type = String(entry.type || entry.kind || '').toLowerCase();
      var isDir = !!(entry.isDir || entry.isDirectory || entry.directory || type === 'directory' || type === 'folder' || type === 'dir' || entry.mimeType === 'inode/directory');
      if (isSuspiciousRecursiveEntry(parentPath, path, isDir, name)) return;
      var key = comparableVfsPath(path);
      if (!key || seen[key]) return;
      seen[key] = true;
      normalized.push({
        name: name || basename(path),
        path: path,
        isDir: isDir,
        size: Number(entry.size || (entry.metadata && entry.metadata.size) || 0) || 0,
        mimeType: entry.mimeType || (entry.metadata && entry.metadata.mimeType) || ''
      });
    });
    return normalized.sort(function (a, b) {
      if (a.isDir !== b.isDir) return a.isDir ? -1 : 1;
      return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
    });
  }

  function normalizeEntryPath(parent, rawPath, name) {
    var parentPath = trimVfsPath(parent || '');
    var raw = String(rawPath || '').trim().replace(/\\/g, '/');
    var cleanName = String(name || basename(raw) || '').trim().replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
    if (cleanName.indexOf('/') !== -1) cleanName = basename(cleanName);
    var path = '';
    if (/^(main|remote|home|server|srv):\//i.test(raw) || raw.charAt(0) === '/') {
      path = normalizeVfsPathInput(raw);
    } else if (raw) {
      path = joinVfs(parentPath, basename(raw));
    } else {
      path = joinVfs(parentPath, cleanName);
    }
    path = trimVfsPath(path);
    if (parentPath && path && !sameVfsPath(path, parentPath) && !sameVfsPath(dirname(path), parentPath)) {
      path = trimVfsPath(joinVfs(parentPath, cleanName || basename(path)));
    }
    return trimVfsPath(path);
  }

  function isSuspiciousRecursiveEntry(parentPath, path, isDir, name) {
    if (!isDir || !parentPath || !path) return false;
    if (sameVfsPath(parentPath, path)) return true;
    var parentName = basename(parentPath).toLowerCase();
    var childName = String(name || basename(path) || '').toLowerCase();
    if (parentName && childName === parentName && comparableVfsPath(path).indexOf(comparableVfsPath(parentPath) + '/') === 0) {
      return true;
    }
    var parts = trimVfsPath(path).replace(/^(main|remote):\/?/i, '').split('/').filter(Boolean);
    return parts.length >= 2 && parts[parts.length - 1].toLowerCase() === parts[parts.length - 2].toLowerCase();
  }

  function renderWorkspace() {
    els.workspaceRootLabel.textContent = state.workspaceRoot || 'No workspace';
    els.workspaceTree.innerHTML = '';
    if (!state.workspaceRoot) {
      var empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = 'Open a main:/ or remote:/ workspace.';
      els.workspaceTree.appendChild(empty);
      return;
    }
    if (state.ui.treeFilter || normalizeTreeType(state.ui.treeType) !== 'all') {
      var filterBanner = document.createElement('div');
      filterBanner.className = 'tree-filter-summary';
      filterBanner.textContent = 'Filtered: ' + (state.ui.treeFilter || 'all names') + ' / ' + treeTypeLabel(state.ui.treeType);
      els.workspaceTree.appendChild(filterBanner);
    }
    renderDirRows(state.workspaceRoot, 0, []);
  }

  function renderDirRows(path, depth, ancestors) {
    path = trimVfsPath(path || '');
    var key = comparableVfsPath(path);
    var trail = Array.isArray(ancestors) ? ancestors : [];
    if (!key || trail.indexOf(key) !== -1) return;
    if (depth > 24) {
      var maxDepth = document.createElement('div');
      maxDepth.className = 'empty-state';
      maxDepth.style.paddingLeft = (8 + depth * 16) + 'px';
      maxDepth.textContent = 'Folder nesting stopped to avoid a recursive listing.';
      els.workspaceTree.appendChild(maxDepth);
      return;
    }
    var nextTrail = trail.concat([key]);
    var entries = state.treeCache[path];
    if (!entries) {
      var loading = document.createElement('div');
      loading.className = 'empty-state';
      loading.style.paddingLeft = (8 + depth * 16) + 'px';
      loading.textContent = state.treeErrors[path]
        ? ('Could not load: ' + state.treeErrors[path])
        : (state.treeLoading[path] ? 'Loading...' : 'Not loaded. Click the folder to retry.');
      els.workspaceTree.appendChild(loading);
      return;
    }
    var rendered = 0;
    entries.forEach(function (entry) {
      if (!treeEntryVisible(entry)) return;
      rendered += 1;
      var row = document.createElement('button');
      row.type = 'button';
      var isActive = activeTab() && activeTab().path && sameVfsPath(activeTab().path, entry.path);
      var isSelected = state.selectedTreeEntry && sameVfsPath(state.selectedTreeEntry.path, entry.path);
      row.className = 'tree-row' + (isActive ? ' active' : '') + (isSelected ? ' selected' : '');
      row.style.setProperty('--tree-indent', (7 + depth * 16) + 'px');
      row.setAttribute('role', 'treeitem');
      row.title = entry.path;
      row.addEventListener('click', function () {
        state.selectedTreeEntry = entry;
        if (entry.isDir) toggleDir(entry.path);
        else openEditorPath(entry.path);
      });
      row.addEventListener('contextmenu', function (event) {
        event.preventDefault();
        event.stopPropagation();
        state.selectedTreeEntry = entry;
        showTreeContextMenu(entry, event.clientX, event.clientY);
        renderWorkspace();
      });
      var twist = document.createElement('span');
      twist.className = 'tree-twist';
      twist.textContent = entry.isDir ? (state.expanded[entry.path] ? '-' : '+') : '';
      var kind = document.createElement('span');
      kind.className = 'tree-kind';
      kind.textContent = entry.isDir ? 'dir' : languageForPath(entry.path, entry.mimeType);
      var name = document.createElement('span');
      name.className = 'tree-name';
      name.textContent = entry.name;
      var meta = document.createElement('span');
      meta.className = 'tree-path';
      meta.textContent = relativePath(entry.path);
      row.appendChild(twist);
      row.appendChild(kind);
      row.appendChild(name);
      row.appendChild(meta);
      els.workspaceTree.appendChild(row);
      if (entry.isDir && state.expanded[entry.path] && nextTrail.indexOf(comparableVfsPath(entry.path)) === -1) {
        renderDirRows(entry.path, depth + 1, nextTrail);
      }
    });
    if (!rendered && depth === 0) {
      appendEmpty(els.workspaceTree, 'No files match the current tree filter.');
    }
  }

  function treeEntryVisible(entry) {
    if (!entry) return false;
    var filter = String(state.ui.treeFilter || '').trim().toLowerCase();
    var type = normalizeTreeType(state.ui.treeType);
    var directNameMatch = !filter || entry.name.toLowerCase().indexOf(filter) !== -1 || relativePath(entry.path).toLowerCase().indexOf(filter) !== -1;
    var typeMatch = entry.isDir || type === 'all' || treeTypeForPath(entry.path) === type;
    if (directNameMatch && typeMatch) return true;
    if (!entry.isDir) return false;
    return treeEntryHasVisibleDescendant(entry.path, filter, type, 0);
  }

  function treeEntryHasVisibleDescendant(path, filter, type, depth) {
    if (depth > 8) return false;
    var entries = state.treeCache[path] || [];
    for (var i = 0; i < entries.length; i++) {
      var entry = entries[i];
      var nameMatch = !filter || entry.name.toLowerCase().indexOf(filter) !== -1 || relativePath(entry.path).toLowerCase().indexOf(filter) !== -1;
      var typeMatch = entry.isDir || type === 'all' || treeTypeForPath(entry.path) === type;
      if (nameMatch && typeMatch) return true;
      if (entry.isDir && treeEntryHasVisibleDescendant(entry.path, filter, type, depth + 1)) return true;
    }
    return false;
  }

  async function toggleDir(path) {
    if (state.expanded[path]) {
      delete state.expanded[path];
    } else {
      state.expanded[path] = true;
      await loadDir(path).catch(function (error) {
        setStatus('Could not load folder: ' + errorMessage(error), 'status-error');
      });
    }
    renderWorkspace();
    persistWorkspace();
  }

  function showTreeContextMenu(entry, x, y) {
    state.treeContextEntry = entry;
    var menu = els.treeContextMenu;
    if (!menu) return;
    var isTextFile = !!entry && !entry.isDir && isTextPath(entry.path);
    menu.querySelectorAll('[data-tree-command]').forEach(function (button) {
      var command = button.getAttribute('data-tree-command');
      if (!entry) {
        button.disabled = true;
      } else if (command === 'copyPath' || command === 'refreshBranch') {
        button.disabled = false;
      } else if (entry.isDir && (command === 'renameFile' || command === 'deleteFile')) {
        button.disabled = false;
      } else {
        button.disabled = !isTextFile;
      }
    });
    menu.hidden = false;
    menu.style.left = Math.min(x, window.innerWidth - menu.offsetWidth - 8) + 'px';
    menu.style.top = Math.min(y, window.innerHeight - menu.offsetHeight - 8) + 'px';
  }

  function closeTreeContextMenu() {
    if (els.treeContextMenu) els.treeContextMenu.hidden = true;
  }

  function runTreeCommand(command) {
    var entry = state.treeContextEntry || state.selectedTreeEntry;
    if (!entry) return;
    if (command === 'open') {
      if (!entry.isDir) openEditorPath(entry.path);
    } else if (command === 'renameFile') {
      renameFileEntry(entry);
    } else if (command === 'deleteFile') {
      deleteFileEntry(entry);
    } else if (command === 'copyPath') {
      copyPath(entry.path);
    } else if (command === 'refreshBranch') {
      refreshTreeBranch(entry);
    }
  }

  function selectedDirectoryPath() {
    var entry = state.selectedTreeEntry;
    if (entry && entry.isDir) return entry.path;
    if (entry && entry.path) return dirname(entry.path);
    return state.workspaceRoot || 'main:/';
  }

  function invalidateWorkspaceIndex() {
    state.workspaceIndex = [];
  }

  function refreshSelectedBranch() {
    return refreshTreeBranch(state.selectedTreeEntry || null);
  }

  async function revealActiveFileInTree() {
    var tab = activeTab();
    if (!tab || !tab.path) {
      setStatus('Active tab has no VFS path to reveal.', 'status-warning');
      return;
    }
    if (!state.workspaceRoot) {
      await openWorkspace(dirname(tab.path));
    }
    var rootKey = comparableVfsPath(state.workspaceRoot);
    var pathKey = comparableVfsPath(tab.path);
    if (!rootKey || (pathKey !== rootKey && pathKey.indexOf(rootKey + '/') !== 0)) {
      setStatus('Active file is outside the current workspace.', 'status-warning');
      return;
    }
    var path = dirname(tab.path);
    var chain = [];
    while (path && !sameVfsPath(path, state.workspaceRoot)) {
      chain.unshift(path);
      path = dirname(path);
    }
    state.expanded[state.workspaceRoot] = true;
    for (var i = 0; i < chain.length; i++) {
      state.expanded[chain[i]] = true;
      if (!state.treeCache[chain[i]]) await loadDir(chain[i]).catch(function () {});
    }
    if (!state.treeCache[state.workspaceRoot]) await loadDir(state.workspaceRoot).catch(function () {});
    state.selectedTreeEntry = {
      name: basename(tab.path),
      path: tab.path,
      isDir: false,
      mimeType: tab.mimeType || MIME_BY_LANG[tab.language] || 'text/plain'
    };
    renderWorkspace();
    persistWorkspace();
    requestAnimationFrame(function () {
      var row = els.workspaceTree.querySelector('.tree-row.selected, .tree-row.active');
      if (row && row.scrollIntoView) row.scrollIntoView({ block: 'nearest' });
    });
    setStatus('Revealed ' + relativePath(tab.path) + '.', 'status-ok');
  }

  function collapseWorkspaceTree() {
    if (!state.workspaceRoot) {
      setStatus('Open a workspace first.', 'status-warning');
      return;
    }
    state.expanded = Object.create(null);
    state.expanded[state.workspaceRoot] = true;
    renderWorkspace();
    persistWorkspace();
    setStatus('Workspace collapsed.', 'status-ok');
  }

  async function refreshTreeBranch(entry) {
    var path = entry && entry.isDir ? entry.path : selectedDirectoryPath();
    await reloadDir(path);
    invalidateWorkspaceIndex();
    setStatus('Refreshed ' + path + '.', 'status-ok');
  }

  async function reloadDir(path) {
    path = normalizeVfsPathInput(path || state.workspaceRoot || '');
    if (!path) return;
    delete state.treeCache[path];
    await loadDir(path).catch(function (error) {
      setStatus('Could not refresh folder: ' + errorMessage(error), 'status-error');
    });
    renderWorkspace();
  }

  async function openEditorPath(path, options) {
    var canonical = canonicalEditorPath(path);
    if (!canonical || !isAllowedRoot(canonical)) {
      setStatus('Only main:/ and remote:/ files are supported by the editor.', 'status-error');
      recordEditorProblem('open', String(path || ''), 'Unsupported editor path: ' + String(path || ''), 'error');
      return null;
    }
    clearEditorProblems('open', canonical);
    await openVfsFile(canonical, options && options.selection);
    return findTabByPath(canonical);
  }

  async function renameFileEntry(entry) {
    if (!entry) {
      setStatus('Select a file before renaming.', 'status-warning');
      return;
    }
    if (entry.isDir) {
      setStatus('Folder rename is not available because the current VFS host exposes no move/rename API for folders.', 'status-warning');
      recordEditorProblem('rename', entry.path, 'Folder rename is unavailable in the current VFS host.', 'warning');
      return;
    }
    if (!isTextPath(entry.path) && !isOdtPath(entry.path)) {
      setStatus('Rename is only enabled for supported editor files.', 'status-warning');
      return;
    }
    var oldPath = canonicalTabPath(entry.path);
    var parent = dirname(oldPath);
    var newName = await showInputModal({
      title: 'Rename File',
      message: 'Rename inside ' + parent + '.',
      value: basename(oldPath)
    });
    if (!newName || newName === basename(oldPath)) return;
    var newPath = canonicalTabPath(joinVfs(parent, newName));
    if (!isAllowedRoot(newPath) || dirname(newPath) !== parent) {
      setStatus('Rename must stay in the same folder.', 'status-error');
      return;
    }
    if (!isTextPath(newPath) && !isOdtPath(newPath)) {
      setStatus('Rename target must use a supported editor extension.', 'status-error');
      return;
    }
    if (isOdtPath(oldPath) !== isOdtPath(newPath)) {
      setStatus('Rename cannot convert between ODT documents and text/code files.', 'status-error');
      return;
    }
    if (findTabByPath(newPath)) {
      setStatus('A tab for the target path is already open.', 'status-error');
      return;
    }
    var openTab = findTabByPath(oldPath);
    if (openTab && openTab.dirty && !(await showConfirmModal({
      title: 'Rename dirty file',
      message: 'This file has unsaved changes. Rename will save the current editor contents to the new path.',
      okLabel: 'Rename'
    }))) {
      return;
    }
    try {
      var content = openTab ? tabContent(openTab) : '';
      var bytes = null;
      var mimeType = isOdtPath(newPath) ? ODT_MIME : (MIME_BY_LANG[languageForPath(newPath)] || 'text/plain');
      if (!openTab && isOdtPath(oldPath)) bytes = await readVfsBytes(oldPath);
      else if (!openTab) content = (await readVfsText(oldPath)).text;
      var targetExists = false;
      try {
        await sdk.vfs.read(newPath);
        targetExists = true;
      } catch (error) {
        targetExists = false;
      }
      if (targetExists && !(await showConfirmModal({
        title: 'Overwrite existing file',
        message: newPath,
        okLabel: 'Overwrite',
        danger: true
      }))) return;
      if (isOdtPath(newPath)) {
        await writeVfsBytes(newPath, bytes || await buildOdtBytesFromHtml(content, openTab && openTab.documentSettings, openTab && openTab.documentStyles, openTab && openTab.documentComments), ODT_MIME);
      } else {
        var payload = await encodeTextForVfsWrite(newPath, content, mimeType);
        await sdk.vfs.write(newPath, payload.content, { mimeType: payload.mimeType, encoding: payload.encoding });
      }
      await sdk.vfs.delete(oldPath);
      if (openTab) {
        var oldDraftKey = draftKey(openTab);
        updateTabFileMeta(openTab, newPath, { keepDirty: true });
        openTab.savedValue = content;
        openTab.dirty = false;
        openTab.error = '';
        openTab.loadError = '';
        openTab.lastSaveAt = Date.now();
        openTab.lastReadAt = openTab.lastSaveAt;
        delete state.drafts[oldDraftKey];
        clearDraft(openTab);
        addRecent(openTab);
      }
      state.recents = state.recents.filter(function (item) { return item.path !== oldPath; });
      storageSet(KEYS.recents, state.recents);
      state.selectedTreeEntry = { name: basename(newPath), path: newPath, isDir: false, mimeType: mimeType };
      invalidateWorkspaceIndex();
      await reloadDir(parent);
      clearEditorProblems('save', oldPath);
      clearEditorProblems('save', newPath);
      clearEditorProblems('tab', oldPath);
      clearEditorProblems('tab', newPath);
      renderTabs();
      updateAllUi();
      persistSessionSoon();
      setStatus('Renamed to ' + newPath + '.', 'status-ok');
    } catch (error) {
      recordEditorProblem('rename', oldPath, errorMessage(error), 'error', openTab && openTab.id);
      setStatus('Rename failed: ' + errorMessage(error), 'status-error');
    }
  }

  async function deleteFileEntry(entry) {
    if (!entry) {
      setStatus('Select a file before deleting.', 'status-warning');
      return;
    }
    if (entry.isDir) {
      setStatus('Folder delete is not available because the current VFS host exposes no recursive folder delete API.', 'status-warning');
      recordEditorProblem('delete', entry.path, 'Folder delete is unavailable in the current VFS host.', 'warning');
      return;
    }
    if (!isTextPath(entry.path)) {
      setStatus('Delete is only enabled for text files in the editor tree.', 'status-warning');
      return;
    }
    var path = normalizeVfsPathInput(entry.path);
    var openTab = findTabByPath(path);
    var warning = 'Delete this file from VellumOS storage?\n\n' + path + '\n\nThis cannot be undone from the editor.';
    if (openTab && openTab.dirty) warning += '\n\nThe open tab has unsaved changes.';
    if (!(await showConfirmModal({
      title: 'Delete File',
      message: warning,
      okLabel: 'Delete',
      danger: true
    }))) return;
    try {
      await sdk.vfs.delete(path);
      if (openTab) closeTab(openTab.id, true);
      state.recents = state.recents.filter(function (item) { return item.path !== path; });
      storageSet(KEYS.recents, state.recents);
      if (state.selectedTreeEntry && state.selectedTreeEntry.path === path) state.selectedTreeEntry = null;
      invalidateWorkspaceIndex();
      clearEditorProblems('open', path);
      clearEditorProblems('save', path);
      clearEditorProblems('tab', path);
      await reloadDir(dirname(path));
      renderRecents();
      setStatus('Deleted ' + path + '.', 'status-ok');
    } catch (error) {
      recordEditorProblem('delete', path, errorMessage(error), 'error', openTab && openTab.id);
      setStatus('Delete failed: ' + errorMessage(error), 'status-error');
    }
  }

  async function openVfsFile(path, selection) {
    path = canonicalEditorPath(path);
    if (!isAllowedRoot(path)) {
      setStatus('Only main:/ and remote:/ files are supported by the editor.', 'status-error');
      recordEditorProblem('open', String(path || ''), 'Unsupported editor path.', 'error');
      return;
    }
    var existing = findTabByPath(path);
    if (existing) {
      if (selection) recordNavigationLocation(activeTab());
      activateTab(existing.id);
      if (!existing.dirty) {
        await refreshTabFromDisk(existing, { quiet: true }).catch(function (error) {
          setStatus('Refresh failed: ' + errorMessage(error), 'status-warning');
        });
      } else {
        await checkExternalChangeForDirtyTab(existing).catch(function () {});
      }
      if (selection) state.adapter.setSelectionOffsets(selection.start, selection.end);
      return;
    }
    if (!isTextPath(path) && !isOdtPath(path)) {
      recordEditorProblem('open', path, 'Skipped unsupported file.', 'warning');
      setStatus('Skipped unsupported file: ' + path, 'status-warning');
      return;
    }
    var key = tabPathKey(path);
    if (state.openingPaths[key]) {
      try {
        var pendingTab = await state.openingPaths[key];
        if (pendingTab) {
          activateTab(pendingTab.id);
          if (selection) state.adapter.setSelectionOffsets(selection.start, selection.end);
        }
      } catch (error) {
        setStatus('Open failed: ' + errorMessage(error), 'status-error');
      }
      return;
    }
    setStatus('Opening ' + path + '...', '');
    var loadingTab = createTab({
      source: 'vfs',
      path: path,
      filename: basename(path),
      displayPath: path,
      language: isOdtPath(path) ? 'odt' : languageForPath(path),
      mimeType: isOdtPath(path) ? ODT_MIME : (MIME_BY_LANG[languageForPath(path)] || 'text/plain'),
      editorKind: isOdtPath(path) ? 'document' : 'code'
    }, isOdtPath(path) ? defaultDocumentHtml() : '', { dirty: false, savedValue: isOdtPath(path) ? defaultDocumentHtml() : '', loading: true, editorKind: isOdtPath(path) ? 'document' : 'code' });
    activateTab(loadingTab.id);
    state.openingPaths[key] = (async function () {
      var file = isOdtPath(path) ? await readOdtDocument(path) : await readVfsText(path);
      var existingAfterRead = findTabByPath(path);
      if (existingAfterRead) {
        if (!existingAfterRead.dirty || existingAfterRead.loading) {
          if (isOdtPath(path)) {
            existingAfterRead.documentWarnings = file.warnings || [];
            setTabContent(existingAfterRead, file.html, {
              savedValue: file.html,
              dirty: false,
              mimeType: ODT_MIME,
              documentWarnings: file.warnings || [],
              documentSettings: file.settings,
              documentComments: file.comments || [],
              lastReadAt: Date.now()
            });
          } else {
            setTabCleanContent(existingAfterRead, file.text, file.mimeType);
          }
        }
        return existingAfterRead;
      }
      return createTab({
        source: 'vfs',
        path: path,
        filename: basename(path),
        displayPath: path,
        language: isOdtPath(path) ? 'odt' : languageForPath(path, file.mimeType),
        mimeType: isOdtPath(path) ? ODT_MIME : file.mimeType,
        editorKind: isOdtPath(path) ? 'document' : 'code',
        documentWarnings: file.warnings || [],
        documentSettings: file.settings,
        documentComments: file.comments || []
      }, isOdtPath(path) ? file.html : file.text, {
        dirty: false,
        savedValue: isOdtPath(path) ? file.html : file.text,
        editorKind: isOdtPath(path) ? 'document' : 'code',
        documentWarnings: file.warnings || [],
        documentSettings: file.settings,
        documentComments: file.comments || []
      });
    })();
    try {
      var tab = await state.openingPaths[key];
      setTabLoadState(tab, 'ready');
      tab.lastReadAt = Date.now();
      if (selection) recordNavigationLocation(activeTab());
      activateTab(tab.id);
      if (selection) state.adapter.setSelectionOffsets(selection.start, selection.end);
      addRecent(tab);
      clearEditorProblems('open', path);
      setStatus('Opened ' + path + '.', 'status-ok');
    } catch (error) {
      setTabLoadState(loadingTab, 'error', errorMessage(error));
      recordEditorProblem('open', path, errorMessage(error), 'error', loadingTab.id);
      setStatus('Open failed: ' + errorMessage(error), 'status-error');
    } finally {
      delete state.openingPaths[key];
    }
  }

  async function checkExternalChangeForDirtyTab(tab) {
    if (!tab || !tab.path || !tab.dirty) return false;
    var disk = isDocumentTab(tab) || isOdtPath(tab.path)
      ? { text: (await readOdtDocument(tab.path)).html, mimeType: ODT_MIME }
      : await readVfsText(tab.path);
    var diskText = String(disk.text || '');
    if (diskText === tab.savedValue || diskText === tabContent(tab)) return false;
    recordEditorProblem('open', tab.path, 'Open file has newer disk content than the dirty editor copy.', 'warning', tab.id);
    var action = await showConflictModal(tab);
    if (action === 'reload') {
      setTabCleanContent(tab, diskText, disk.mimeType || tab.mimeType || '');
      setStatus('Reloaded disk version of ' + tab.path + '.', 'status-warning');
      return true;
    }
    if (action === 'compare') {
      showDiffAgainstText(tab, diskText, 'Disk copy of ' + tab.path);
      return true;
    }
    if (action === 'keep') {
      setStatus('Kept dirty editor copy.', 'status-warning');
      return true;
    }
    return false;
  }

  async function readVfsText(path) {
    var result = await sdk.vfs.read(path);
    var data = result && result.data != null ? result.data : '';
    var text = await decodeTextPayload(data, result && result.metadata, path);
    if (!isMostlyText(text)) throw new Error('File does not look like text.');
    return {
      text: text,
      mimeType: result && result.metadata ? result.metadata.mimeType || '' : ''
    };
  }

  async function decodeTextPayload(data, metadata, path) {
    if (data == null) return '';
    if (data instanceof ArrayBuffer) {
      return decodeTextBytes(new Uint8Array(data), metadata, path);
    }
    if (ArrayBuffer.isView(data)) {
      return decodeTextBytes(new Uint8Array(data.buffer, data.byteOffset, data.byteLength), metadata, path);
    }
    if (typeof data !== 'string') return String(data);
    var encoding = String(metadata && metadata.encoding || '').toLowerCase();
    if (encoding !== 'base64' && !looksLikeBase64(data)) {
      if (isBrotliTextPath(path, metadata)) {
        throw new Error('Compressed Brotli file was not delivered as bytes.');
      }
      return data;
    }
    var bytes = base64ToBytes(data);
    return decodeTextBytes(bytes, metadata, path);
  }

  async function decodeTextBytes(bytes, metadata, path) {
    if (isBrotliTextPath(path, metadata)) {
      return decompressBrotliBytes(bytes);
    }
    var decoded = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
    if (!isMostlyText(decoded)) throw new Error('File does not look like text.');
    return decoded;
  }

  function base64ToBytes(data) {
    var normalized = String(data || '').replace(/\s+/g, '');
    var padLen = (4 - (normalized.length % 4)) % 4;
    var padded = normalized + '='.repeat(padLen);
    var binary = window.atob(padded);
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }

  function bytesToBase64(bytes) {
    var binary = '';
    var chunkSize = 0x8000;
    for (var i = 0; i < bytes.length; i += chunkSize) {
      var sub = bytes.subarray(i, i + chunkSize);
      binary += String.fromCharCode.apply(null, sub);
    }
    return window.btoa(binary);
  }

  function decodeBinaryPayload(data, metadata, path) {
    if (data == null) return new Uint8Array(0);
    if (data instanceof ArrayBuffer) return new Uint8Array(data);
    if (ArrayBuffer.isView(data)) return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    if (typeof data !== 'string') return new TextEncoder().encode(String(data));
    var encoding = String(metadata && metadata.encoding || '').toLowerCase();
    if (encoding === 'base64' || looksLikeBase64(data) || isOdtPath(path)) {
      try {
        return base64ToBytes(data);
      } catch (_) {}
    }
    return new TextEncoder().encode(data);
  }

  async function readVfsBytes(path) {
    var result = await sdk.vfs.read(path);
    return decodeBinaryPayload(result && result.data, result && result.metadata, path);
  }

  async function writeVfsBytes(path, bytes, mimeType) {
    await sdk.vfs.write(path, bytesToBase64(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || 0)), {
      mimeType: mimeType || 'application/octet-stream',
      encoding: 'base64'
    });
  }

  async function readOdtDocument(path) {
    return parseOdtBytes(await readVfsBytes(path));
  }

  function ensureFflate() {
    if (!window.fflate || typeof window.fflate.unzipSync !== 'function' || typeof window.fflate.zipSync !== 'function') {
      throw new Error('ODT zip support is missing: vendor/fflate/fflate.js');
    }
    return window.fflate;
  }

  async function parseOdtBytes(bytes) {
    var zip = ensureFflate();
    if (!bytes || bytes.length > MAX_ODT_BYTES) throw new Error('ODT file is too large for the local document editor.');
    var files = zip.unzipSync(bytes);
    var contentFile = files['content.xml'];
    if (!contentFile) throw new Error('ODT content.xml is missing.');
    var contentXml = zip.strFromU8(contentFile);
    var stylesXml = files['styles.xml'] ? zip.strFromU8(files['styles.xml']) : '';
    var manifestXml = files['META-INF/manifest.xml'] ? zip.strFromU8(files['META-INF/manifest.xml']) : '';
    var parser = new DOMParser();
    var contentDoc = parser.parseFromString(contentXml, 'application/xml');
    assertXmlParsed(contentDoc, 'content.xml');
    var stylesDoc = stylesXml ? parser.parseFromString(stylesXml, 'application/xml') : null;
    if (stylesDoc) assertXmlParsed(stylesDoc, 'styles.xml');
    var manifestDoc = manifestXml ? parser.parseFromString(manifestXml, 'application/xml') : null;
    var styleMap = collectOdtStyles(contentDoc, stylesDoc);
    var settings = collectOdtPageSettings(contentDoc, stylesDoc);
    var imageMap = collectOdtImages(files, manifestDoc);
    var warnings = detectUnsupportedOdt(contentDoc);
    var textRoot = firstElementByLocalName(contentDoc, 'text');
    if (!textRoot) throw new Error('ODT text body is missing.');
    var importState = { footnotes: [], footnoteSeq: 0, comments: [], commentSeq: 0 };
    var html = importOdtChildren(textRoot.childNodes, styleMap, imageMap, importState).trim();
    if (importState.footnotes.length) {
      html += '<section class="doc-footnotes" data-footnotes="true"><p class="doc-caption">Footnotes</p>' +
        importState.footnotes.map(function (note) {
          return '<div class="doc-footnote" data-footnote-id="' + escapeHtml(note.id) + '"><span class="doc-footnote-number">' +
            escapeHtml(note.citation) + '</span><span>' + note.body + '</span></div>';
        }).join('') + '</section>';
    }
    if (!html) html = defaultDocumentHtml();
    return {
      html: sanitizeDocumentHtml(html),
      warnings: warnings,
      settings: settings,
      comments: normalizeDocumentComments(importState.comments)
    };
  }

  function assertXmlParsed(doc, label) {
    if (!doc || doc.getElementsByTagName('parsererror').length) throw new Error('Could not parse ODT ' + label + '.');
  }

  function collectOdtStyles(contentDoc, stylesDoc) {
    var out = Object.create(null);
    [stylesDoc, contentDoc].forEach(function (doc) {
      if (!doc) return;
      Array.prototype.forEach.call(doc.getElementsByTagName('*'), function (node) {
        if (node.localName !== 'style') return;
        var name = odtAttr(node, 'style', 'name');
        if (!name) return;
        var css = [];
        var textProps = firstChildByLocalName(node, 'text-properties');
        var paraProps = firstChildByLocalName(node, 'paragraph-properties');
        if (textProps) {
          if (odtAttr(textProps, 'fo', 'font-weight') === 'bold') css.push('font-weight:bold');
          if (odtAttr(textProps, 'fo', 'font-style') === 'italic') css.push('font-style:italic');
          if (odtAttr(textProps, 'style', 'text-underline-style')) css.push('text-decoration:underline');
          if (odtAttr(textProps, 'fo', 'font-size')) css.push('font-size:' + sanitizeCssValue(odtAttr(textProps, 'fo', 'font-size')));
          if (odtAttr(textProps, 'fo', 'color')) css.push('color:' + sanitizeCssValue(odtAttr(textProps, 'fo', 'color')));
          if (odtAttr(textProps, 'style', 'font-name')) css.push('font-family:' + sanitizeCssFont(odtAttr(textProps, 'style', 'font-name')));
        }
        if (paraProps) {
          if (odtAttr(paraProps, 'fo', 'text-align')) css.push('text-align:' + sanitizeCssValue(odtAttr(paraProps, 'fo', 'text-align')));
          if (odtAttr(paraProps, 'fo', 'line-height')) css.push('line-height:' + sanitizeCssValue(odtAttr(paraProps, 'fo', 'line-height')));
          if (odtAttr(paraProps, 'fo', 'margin-top')) css.push('margin-top:' + sanitizeCssValue(odtAttr(paraProps, 'fo', 'margin-top')));
          if (odtAttr(paraProps, 'fo', 'margin-bottom')) css.push('margin-bottom:' + sanitizeCssValue(odtAttr(paraProps, 'fo', 'margin-bottom')));
          if (odtAttr(paraProps, 'fo', 'margin-left')) css.push('margin-left:' + sanitizeCssValue(odtAttr(paraProps, 'fo', 'margin-left')));
          if (odtAttr(paraProps, 'fo', 'text-indent')) css.push('text-indent:' + sanitizeCssValue(odtAttr(paraProps, 'fo', 'text-indent')));
        }
        out[name] = css.join(';');
      });
    });
    return out;
  }

  function collectOdtPageSettings(contentDoc, stylesDoc) {
    var props = null;
    [stylesDoc, contentDoc].some(function (doc) {
      if (!doc) return false;
      var nodes = doc.getElementsByTagName('*');
      for (var i = 0; i < nodes.length; i++) {
        if (nodes[i].localName === 'page-layout-properties') {
          props = nodes[i];
          return true;
        }
      }
      return false;
    });
    if (!props) return defaultDocumentSettings();
    var width = odtLengthToMm(odtAttr(props, 'fo', 'page-width'));
    var height = odtLengthToMm(odtAttr(props, 'fo', 'page-height'));
    var pageSize = nearestDocumentPageSize(width, height);
    var headerText = '';
    var footerText = '';
    var columns = 1;
    [stylesDoc, contentDoc].some(function (doc) {
      if (!doc) return false;
      var masters = doc.getElementsByTagName('*');
      for (var i = 0; i < masters.length; i++) {
        if (masters[i].localName !== 'master-page') continue;
        var header = firstChildByLocalName(masters[i], 'header');
        var footer = firstChildByLocalName(masters[i], 'footer');
        if (header) headerText = stripHtmlText(importOdtChildren(header.childNodes, {}, {}, { footnotes: [], footnoteSeq: 0 }));
        if (footer) footerText = stripHtmlText(importOdtChildren(footer.childNodes, {}, {}, { footnotes: [], footnoteSeq: 0 }));
        return true;
      }
      return false;
    });
    var columnsNode = firstChildByLocalName(props, 'columns');
    if (columnsNode) columns = Math.round(clampNumber(odtAttr(columnsNode, 'fo', 'column-count') || odtAttr(columnsNode, 'style', 'column-count'), 1, 3, 1));
    return normalizeDocumentSettings({
      pageSize: pageSize,
      orientation: width > height ? 'landscape' : 'portrait',
      marginsMm: {
        top: odtLengthToMm(odtAttr(props, 'fo', 'margin-top')) || DEFAULT_DOCUMENT_SETTINGS.marginsMm.top,
        right: odtLengthToMm(odtAttr(props, 'fo', 'margin-right')) || DEFAULT_DOCUMENT_SETTINGS.marginsMm.right,
        bottom: odtLengthToMm(odtAttr(props, 'fo', 'margin-bottom')) || DEFAULT_DOCUMENT_SETTINGS.marginsMm.bottom,
        left: odtLengthToMm(odtAttr(props, 'fo', 'margin-left')) || DEFAULT_DOCUMENT_SETTINGS.marginsMm.left
      },
      zoom: 1,
      columns: columns,
      headerText: headerText,
      footerText: footerText
    });
  }

  function nearestDocumentPageSize(widthMm, heightMm) {
    if (!Number.isFinite(widthMm) || !Number.isFinite(heightMm)) return DEFAULT_DOCUMENT_SETTINGS.pageSize;
    var shortSide = Math.min(widthMm, heightMm);
    var longSide = Math.max(widthMm, heightMm);
    var best = DEFAULT_DOCUMENT_SETTINGS.pageSize;
    var bestScore = Infinity;
    Object.keys(DOCUMENT_PAGE_SIZES_MM).forEach(function (key) {
      var size = DOCUMENT_PAGE_SIZES_MM[key];
      var score = Math.abs(Math.min(size.width, size.height) - shortSide) + Math.abs(Math.max(size.width, size.height) - longSide);
      if (score < bestScore) {
        best = key;
        bestScore = score;
      }
    });
    return best;
  }

  function odtLengthToMm(value) {
    var match = /^(-?[0-9]+(?:\.[0-9]+)?)(cm|mm|in|pt|px)?$/i.exec(String(value || '').trim());
    if (!match) return NaN;
    var num = Number(match[1]);
    var unit = (match[2] || 'mm').toLowerCase();
    if (unit === 'cm') return num * 10;
    if (unit === 'in') return num * 25.4;
    if (unit === 'pt') return num * 25.4 / 72;
    if (unit === 'px') return num * 25.4 / 96;
    return num;
  }

  function collectOdtImages(files, manifestDoc) {
    var mimeByPath = Object.create(null);
    if (manifestDoc) {
      Array.prototype.forEach.call(manifestDoc.getElementsByTagName('*'), function (node) {
        if (node.localName !== 'file-entry') return;
        var path = odtAttr(node, 'manifest', 'full-path');
        if (path) mimeByPath[path] = odtAttr(node, 'manifest', 'media-type') || mimeForImagePath(path);
      });
    }
    var out = Object.create(null);
    Object.keys(files).forEach(function (path) {
      if (path.indexOf('Pictures/') !== 0) return;
      var mime = mimeByPath[path] || mimeForImagePath(path);
      out[path] = 'data:' + mime + ';base64,' + bytesToBase64(files[path]);
    });
    return out;
  }

  function detectUnsupportedOdt(contentDoc) {
    var unsupported = {
      'covered-table-cell': 'merged table cells',
      'table-template': 'advanced table styles',
      'table-source': 'linked tables',
      'tracked-changes': 'tracked changes',
      'change-start': 'tracked changes',
      'change-end': 'tracked changes',
      'user-field-get': 'fields',
      'bookmark-start': 'bookmarks'
    };
    var seen = Object.create(null);
    Array.prototype.forEach.call(contentDoc.getElementsByTagName('*'), function (node) {
      var label = unsupported[node.localName];
      if (label) seen[label] = true;
    });
    var list = Object.keys(seen);
    if (!list.length) return [];
    return [ODT_UNSUPPORTED_WARNING + ' Unsupported feature(s) seen: ' + list.join(', ') + '.'];
  }

  function importOdtChildren(nodes, styleMap, imageMap, importState) {
    var html = '';
    Array.prototype.forEach.call(nodes, function (node) {
      html += importOdtNode(node, styleMap, imageMap, importState);
    });
    return html;
  }

  function importOdtNode(node, styleMap, imageMap, importState) {
    if (!node) return '';
    if (node.nodeType === Node.TEXT_NODE) return escapeHtml(node.nodeValue || '');
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    var local = node.localName;
    if (local === 'p') return '<p' + styleAttrForOdtNode(node, styleMap) + '>' + importOdtChildren(node.childNodes, styleMap, imageMap, importState) + '</p>';
    if (local === 'h') {
      var level = Math.max(1, Math.min(3, Number(odtAttr(node, 'text', 'outline-level')) || 1));
      return '<h' + level + styleAttrForOdtNode(node, styleMap) + '>' + importOdtChildren(node.childNodes, styleMap, imageMap, importState) + '</h' + level + '>';
    }
    if (local === 'list') {
      var listTag = /num|number|ol/i.test(odtAttr(node, 'text', 'style-name')) ? 'ol' : 'ul';
      return '<' + listTag + '>' + importOdtChildren(node.childNodes, styleMap, imageMap, importState) + '</' + listTag + '>';
    }
    if (local === 'list-item') return '<li>' + importOdtChildren(node.childNodes, styleMap, imageMap, importState) + '</li>';
    if (local === 'span') return '<span' + styleAttrForOdtNode(node, styleMap) + '>' + importOdtChildren(node.childNodes, styleMap, imageMap, importState) + '</span>';
    if (local === 's') return ' '.repeat(Math.max(1, Number(odtAttr(node, 'text', 'c')) || 1));
    if (local === 'tab') return '&nbsp;&nbsp;&nbsp;&nbsp;';
    if (local === 'line-break') return '<br>';
    if (local === 'frame') return importOdtFrame(node, styleMap, imageMap, importState);
    if (local === 'image') {
      var href = odtAttr(node, 'xlink', 'href') || node.getAttribute('href') || '';
      var src = imageMap[href] || imageMap[href.replace(/^\.\//, '')] || '';
      return src ? '<img src="' + escapeHtml(src) + '" alt="">' : '';
    }
    if (local === 'section') return '<section class="doc-section">' + importOdtChildren(node.childNodes, styleMap, imageMap, importState) + '</section>';
    if (local === 'note') return importOdtFootnote(node, styleMap, imageMap, importState);
    if (local === 'annotation') return importOdtAnnotation(node, styleMap, imageMap, importState);
    if (local === 'table') return importOdtTable(node, styleMap, imageMap, importState);
    if (local === 'table-row') return '<tr>' + importOdtChildren(node.childNodes, styleMap, imageMap, importState) + '</tr>';
    if (local === 'table-cell') return importOdtTableCell(node, styleMap, imageMap, importState);
    return importOdtChildren(node.childNodes, styleMap, imageMap, importState);
  }

  function importOdtFootnote(node, styleMap, imageMap, importState) {
    importState = importState || { footnotes: [], footnoteSeq: 0 };
    importState.footnoteSeq = Number(importState.footnoteSeq || 0) + 1;
    var citationNode = firstChildByLocalName(node, 'note-citation');
    var bodyNode = firstChildByLocalName(node, 'note-body');
    var id = odtAttr(node, 'text', 'id') || ('fn-import-' + importState.footnoteSeq);
    var citation = citationNode ? (citationNode.textContent || String(importState.footnoteSeq)) : String(importState.footnoteSeq);
    var body = bodyNode ? importOdtChildren(bodyNode.childNodes, styleMap, imageMap, importState) : '';
    importState.footnotes.push({ id: id, citation: citation, body: body || '<p><br></p>' });
    return '<sup class="doc-footnote-ref" data-footnote-id="' + escapeHtml(id) + '">' + escapeHtml(citation) + '</sup>';
  }

  function importOdtAnnotation(node, styleMap, imageMap, importState) {
    importState = importState || { comments: [], commentSeq: 0 };
    var id = odtAttr(node, 'office', 'name') || ('comment-import-' + (++importState.commentSeq));
    var text = stripHtmlText(importOdtChildren(node.childNodes, styleMap, imageMap, importState));
    if (text) {
      importState.comments.push({ id: id, text: text, author: 'ODT', createdAt: Date.now() });
      return '<span class="doc-comment-anchor" data-comment-id="' + escapeHtml(id) + '"></span>';
    }
    return '';
  }

  function importOdtFrame(node, styleMap, imageMap, importState) {
    var imageNode = null;
    Array.prototype.some.call(node.getElementsByTagName('*'), function (child) {
      if (child.localName === 'image') {
        imageNode = child;
        return true;
      }
      return false;
    });
    if (!imageNode) return importOdtChildren(node.childNodes, styleMap, imageMap, importState);
    var href = odtAttr(imageNode, 'xlink', 'href') || imageNode.getAttribute('href') || '';
    var src = imageMap[href] || imageMap[href.replace(/^\.\//, '')] || '';
    if (!src) return '';
    var width = odtLengthToPx(odtAttr(node, 'svg', 'width'));
    var height = odtLengthToPx(odtAttr(node, 'svg', 'height'));
    var style = [];
    if (width) style.push('width:' + Math.round(width) + 'px');
    var html = '<figure class="doc-image-frame" data-align="center" data-wrap="' +
      (odtAttr(node, 'text', 'anchor-type') === 'as-char' ? 'inline' : 'top-bottom') + '"' +
      (style.length ? ' style="' + escapeHtml(style.join(';')) + '"' : '') + '>' +
      '<img src="' + escapeHtml(src) + '" alt=""' + (height ? ' style="height:' + Math.round(height) + 'px;width:100%"' : '') + '>';
    var captions = [];
    Array.prototype.forEach.call(node.childNodes, function (child) {
      if (child.localName === 'p') captions.push(stripHtmlText(importOdtNode(child, styleMap, imageMap, importState)));
    });
    if (captions.length) html += '<figcaption>' + escapeHtml(captions.join(' ')) + '</figcaption>';
    return html + '</figure>';
  }

  function importOdtTable(node, styleMap, imageMap, importState) {
    var caption = '';
    var rows = '';
    Array.prototype.forEach.call(node.childNodes, function (child) {
      if (child.nodeType !== Node.ELEMENT_NODE) return;
      if (child.localName === 'table-row') rows += importOdtNode(child, styleMap, imageMap, importState);
      else if (child.localName === 'p' && !caption) caption = stripHtmlText(importOdtNode(child, styleMap, imageMap, importState));
    });
    if (!rows) rows = '<tr><td><p><br></p></td></tr>';
    return '<table class="doc-table">' + (caption ? '<caption>' + escapeHtml(caption) + '</caption>' : '') + '<tbody>' + rows + '</tbody></table>';
  }

  function importOdtTableCell(node, styleMap, imageMap, importState) {
    var repeated = Math.max(1, Math.min(20, Number(odtAttr(node, 'table', 'number-columns-repeated')) || 1));
    var html = importOdtChildren(node.childNodes, styleMap, imageMap, importState).trim() || '<p><br></p>';
    var colspan = Math.max(1, Math.min(20, Number(odtAttr(node, 'table', 'number-columns-spanned')) || 1));
    var rowspan = Math.max(1, Math.min(20, Number(odtAttr(node, 'table', 'number-rows-spanned')) || 1));
    var spanAttrs = (colspan > 1 ? ' colspan="' + colspan + '"' : '') + (rowspan > 1 ? ' rowspan="' + rowspan + '"' : '');
    var out = '';
    for (var i = 0; i < repeated; i++) out += '<td' + spanAttrs + '>' + html + '</td>';
    return out;
  }

  function odtLengthToPx(value) {
    var mm = odtLengthToMm(value);
    return Number.isFinite(mm) ? mm * 96 / 25.4 : 0;
  }

  function styleAttrForOdtNode(node, styleMap) {
    var styleName = odtAttr(node, 'text', 'style-name') || odtAttr(node, 'draw', 'style-name');
    var css = styleName && styleMap[styleName] ? styleMap[styleName] : '';
    return css ? ' style="' + escapeHtml(css) + '"' : '';
  }

  function odtAttr(node, prefix, localName) {
    if (!node || !localName) return '';
    var direct = node.getAttribute(prefix + ':' + localName);
    if (direct != null && direct !== '') return direct;
    return node.getAttribute(localName) || '';
  }

  function firstElementByLocalName(doc, localName) {
    var nodes = doc ? doc.getElementsByTagName('*') : [];
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].localName === localName) return nodes[i];
    }
    return null;
  }

  function firstChildByLocalName(node, localName) {
    if (!node) return null;
    for (var i = 0; i < node.childNodes.length; i++) {
      var child = node.childNodes[i];
      if (child.nodeType === Node.ELEMENT_NODE && child.localName === localName) return child;
    }
    return null;
  }

  async function buildOdtBytesFromHtml(html, documentSettings, documentStyles, documentComments) {
    var zip = ensureFflate();
    var exportData = exportDocumentHtmlToOdtParts(sanitizeDocumentHtml(html), documentSettings, documentStyles, documentComments);
    var files = {
      mimetype: [zip.strToU8(ODT_MIME), { level: 0 }],
      'content.xml': zip.strToU8(exportData.contentXml),
      'styles.xml': zip.strToU8(exportData.stylesXml),
      'meta.xml': zip.strToU8(exportData.metaXml),
      'META-INF/manifest.xml': zip.strToU8(exportData.manifestXml)
    };
    exportData.pictures.forEach(function (pic) {
      files[pic.path] = pic.bytes;
    });
    return zip.zipSync(files, { level: 6 });
  }

  function exportDocumentHtmlToOdtParts(html, documentSettings, documentStyles, documentComments) {
    var doc = new DOMParser().parseFromString('<body>' + html + '</body>', 'text/html');
    var context = {
      spanStyles: Object.create(null),
      paragraphStyles: Object.create(null),
      graphicStyles: Object.create(null),
      tableCellStyles: Object.create(null),
      pictures: [],
      footnotes: collectDocumentFootnotes(doc.body),
      comments: documentCommentsById(documentComments)
    };
    context.documentSettings = normalizeDocumentSettings(documentSettings);
    context.documentStyles = normalizeDocumentStyles(documentStyles);
    var bodyXml = exportHtmlChildrenToOdt(doc.body.childNodes, context);
    var automaticStyles = odtAutomaticStylesXml(context);
    var pageStyles = odtPageStylesXml(context.documentSettings);
    var contentXml = '<?xml version="1.0" encoding="UTF-8"?>' +
      '<office:document-content ' + odtNamespaces() + ' office:version="1.2">' +
      '<office:automatic-styles>' + automaticStyles + '</office:automatic-styles>' +
      '<office:body><office:text>' + bodyXml + '</office:text></office:body>' +
      '</office:document-content>';
    var stylesXml = '<?xml version="1.0" encoding="UTF-8"?>' +
      '<office:document-styles ' + odtNamespaces() + ' office:version="1.2">' +
      '<office:styles>' +
      '<text:list-style style:name="BulletList"><text:list-level-style-bullet text:level="1" text:bullet-char="•"/></text:list-style>' +
      '<text:list-style style:name="NumberList"><text:list-level-style-number text:level="1" style:num-format="1"/></text:list-style>' +
      '</office:styles><office:automatic-styles>' + pageStyles.automaticStyles + '</office:automatic-styles>' +
      '<office:master-styles>' + pageStyles.masterStyles + '</office:master-styles></office:document-styles>';
    var metaXml = '<?xml version="1.0" encoding="UTF-8"?>' +
      '<office:document-meta ' + odtNamespaces() + ' office:version="1.2"><office:meta><meta:generator>VellumOS Editor ' +
      escapeXml(APP_VERSION) + '</meta:generator></office:meta></office:document-meta>';
    var manifestXml = odtManifestXml(context.pictures);
    return { contentXml: contentXml, stylesXml: stylesXml, metaXml: metaXml, manifestXml: manifestXml, pictures: context.pictures };
  }

  function exportHtmlChildrenToOdt(nodes, context) {
    var xml = '';
    Array.prototype.forEach.call(nodes, function (node) {
      xml += exportHtmlNodeToOdt(node, context);
    });
    return xml;
  }

  function exportHtmlNodeToOdt(node, context) {
    if (!node) return '';
    if (node.nodeType === Node.TEXT_NODE) return escapeXml(node.nodeValue || '');
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    var tag = node.tagName.toLowerCase();
    if (tag === 'br') return '<text:line-break/>';
    if (tag === 'section' && node.classList.contains('doc-footnotes')) return '';
    if (tag === 'section') return exportHtmlChildrenToOdt(node.childNodes, context);
    if (tag === 'div' && node.classList.contains('doc-page-break')) return '<text:p text:style-name="PageBreak"/>';
    if (tag === 'div' && node.classList.contains('doc-section-break')) return '<text:p text:style-name="PageBreak"/>';
    if (tag === 'h1' || tag === 'h2' || tag === 'h3') {
      var level = tag.slice(1);
      return '<text:h text:outline-level="' + level + '"' + odtParagraphStyleAttr(node, context) + '>' + exportHtmlChildrenToOdt(node.childNodes, context) + '</text:h>';
    }
    if (tag === 'p' || tag === 'div' || tag === 'blockquote' || tag === 'pre') return '<text:p' + odtParagraphStyleAttr(node, context) + '>' + exportHtmlChildrenToOdt(node.childNodes, context) + '</text:p>';
    if (tag === 'ul' || tag === 'ol') {
      return '<text:list text:style-name="' + (tag === 'ol' ? 'NumberList' : 'BulletList') + '">' + exportHtmlChildrenToOdt(node.childNodes, context) + '</text:list>';
    }
    if (tag === 'li') return exportListItemToOdt(node, context);
    if (tag === 'strong' || tag === 'b') return '<text:span text:style-name="' + registerOdtSpanStyle(context, 'font-weight:bold') + '">' + exportHtmlChildrenToOdt(node.childNodes, context) + '</text:span>';
    if (tag === 'em' || tag === 'i') return '<text:span text:style-name="' + registerOdtSpanStyle(context, 'font-style:italic') + '">' + exportHtmlChildrenToOdt(node.childNodes, context) + '</text:span>';
    if (tag === 'u') return '<text:span text:style-name="' + registerOdtSpanStyle(context, 'text-decoration:underline') + '">' + exportHtmlChildrenToOdt(node.childNodes, context) + '</text:span>';
    if (tag === 'span' && node.classList.contains('doc-comment-anchor')) return exportCommentAnchorToOdt(node, context);
    if (tag === 'sup' && node.classList.contains('doc-footnote-ref')) return exportFootnoteReferenceToOdt(node, context);
    if (tag === 'span' || tag === 'font' || tag === 'sup') {
      var css = inlineCssFromElement(node);
      if (!css) return exportHtmlChildrenToOdt(node.childNodes, context);
      return '<text:span text:style-name="' + registerOdtSpanStyle(context, css) + '">' + exportHtmlChildrenToOdt(node.childNodes, context) + '</text:span>';
    }
    if (tag === 'figure') return exportFigureNodeToOdt(node, context);
    if (tag === 'img') return exportImageNodeToOdt(node, context);
    if (tag === 'table') return exportTableNodeToOdt(node, context);
    if (tag === 'caption' || tag === 'figcaption') return '<text:p>' + exportHtmlChildrenToOdt(node.childNodes, context) + '</text:p>';
    return exportHtmlChildrenToOdt(node.childNodes, context);
  }

  function collectDocumentFootnotes(root) {
    var out = Object.create(null);
    if (!root || !root.querySelectorAll) return out;
    Array.prototype.forEach.call(root.querySelectorAll('.doc-footnote'), function (node) {
      var id = node.getAttribute('data-footnote-id') || '';
      if (!id) return;
      var clone = node.cloneNode(true);
      var number = clone.querySelector('.doc-footnote-number');
      if (number) number.remove();
      out[id] = {
        citation: (node.querySelector('.doc-footnote-number') && node.querySelector('.doc-footnote-number').textContent || '').trim(),
        body: (clone.textContent || '').trim()
      };
    });
    return out;
  }

  function documentCommentsById(comments) {
    var out = Object.create(null);
    normalizeDocumentComments(comments).forEach(function (comment) {
      out[comment.id] = comment;
    });
    return out;
  }

  function exportFootnoteReferenceToOdt(node, context) {
    var id = node.getAttribute('data-footnote-id') || ('fn-' + Math.floor(Math.random() * 100000));
    var note = context.footnotes && context.footnotes[id] || {};
    var citation = note.citation || (node.textContent || '1').trim() || '1';
    var body = note.body || '';
    return '<text:note text:id="' + escapeXml(id) + '" text:note-class="footnote">' +
      '<text:note-citation>' + escapeXml(citation) + '</text:note-citation>' +
      '<text:note-body><text:p>' + escapeXml(body) + '</text:p></text:note-body></text:note>';
  }

  function exportCommentAnchorToOdt(node, context) {
    var id = node.getAttribute('data-comment-id') || '';
    var comment = context.comments && context.comments[id];
    var annotation = comment
      ? '<office:annotation office:name="' + escapeXml(id) + '"><dc:creator>' + escapeXml(comment.author || 'VellumOS') +
        '</dc:creator><text:p>' + escapeXml(comment.text || '') + '</text:p></office:annotation>'
      : '';
    return annotation + exportHtmlChildrenToOdt(node.childNodes, context);
  }

  function exportListItemToOdt(node, context) {
    var blockXml = '';
    var inlineNodes = [];
    Array.prototype.forEach.call(node.childNodes, function (child) {
      var tag = child.nodeType === Node.ELEMENT_NODE ? child.tagName.toLowerCase() : '';
      if (tag === 'p' || tag === 'div' || tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'ul' || tag === 'ol') {
        if (inlineNodes.length) {
          blockXml += '<text:p>' + exportHtmlChildrenToOdt(inlineNodes, context) + '</text:p>';
          inlineNodes = [];
        }
        blockXml += exportHtmlNodeToOdt(child, context);
      } else {
        inlineNodes.push(child);
      }
    });
    if (inlineNodes.length || !blockXml) blockXml += '<text:p>' + exportHtmlChildrenToOdt(inlineNodes, context) + '</text:p>';
    return '<text:list-item>' + blockXml + '</text:list-item>';
  }

  function exportFigureNodeToOdt(node, context) {
    var img = node.querySelector('img');
    if (!img) return exportHtmlChildrenToOdt(node.childNodes, context);
    var xml = exportImageFrameToOdt(img, context, node);
    var caption = node.querySelector('figcaption');
    if (caption && caption.textContent.trim()) xml += '<text:p>' + exportHtmlChildrenToOdt(caption.childNodes, context) + '</text:p>';
    return xml;
  }

  function exportImageNodeToOdt(node, context) {
    return exportImageFrameToOdt(node, context, null);
  }

  function exportImageFrameToOdt(node, context, frameNode) {
    var src = node.getAttribute('src') || '';
    var match = /^data:([^;,]+)?(?:;[^,]*)?;base64,(.+)$/i.exec(src);
    if (!match) return '';
    var mime = match[1] || 'image/png';
    var bytes = base64ToBytes(match[2]);
    var ext = imageExtensionForMime(mime);
    var path = 'Pictures/image-' + (context.pictures.length + 1) + ext;
    context.pictures.push({ path: path, mime: mime, bytes: bytes });
    var frame = frameNode || node;
    var width = odtCssLengthToIn(frame.style && frame.style.width, 6);
    var height = odtCssLengthToIn(node.style && node.style.height, 4);
    var wrap = frame.getAttribute && frame.getAttribute('data-wrap') || 'inline';
    var align = frame.getAttribute && frame.getAttribute('data-align') || 'center';
    var styleName = registerOdtGraphicStyle(context, wrap, align);
    return '<draw:frame draw:name="Image' + context.pictures.length + '" draw:style-name="' + styleName +
      '" text:anchor-type="' + (wrap === 'inline' ? 'as-char' : 'paragraph') +
      '" svg:width="' + width.toFixed(3).replace(/\.?0+$/, '') + 'in" svg:height="' + height.toFixed(3).replace(/\.?0+$/, '') + 'in">' +
      '<draw:image xlink:href="' + escapeXml(path) + '" xlink:type="simple" xlink:show="embed" xlink:actuate="onLoad"/>' +
      '</draw:frame>';
  }

  function exportTableNodeToOdt(node, context) {
    var rows = Array.prototype.slice.call(node.querySelectorAll('tr'));
    if (!rows.length) return '';
    var maxCols = rows.reduce(function (max, row) { return Math.max(max, row.children.length); }, 0);
    var xml = '<table:table table:name="Table' + (++context.tableSeq || (context.tableSeq = 1)) + '">';
    for (var c = 0; c < maxCols; c++) xml += '<table:table-column/>';
    rows.forEach(function (row) {
      xml += '<table:table-row>';
      Array.prototype.forEach.call(row.children, function (cell) {
        var tag = cell.tagName && cell.tagName.toLowerCase();
        if (tag !== 'td' && tag !== 'th') return;
        var spanAttrs = '';
        var colspan = Math.max(1, Number(cell.getAttribute('colspan')) || 1);
        var rowspan = Math.max(1, Number(cell.getAttribute('rowspan')) || 1);
        if (colspan > 1) spanAttrs += ' table:number-columns-spanned="' + colspan + '"';
        if (rowspan > 1) spanAttrs += ' table:number-rows-spanned="' + rowspan + '"';
        var cellStyle = tableCellCssFromElement(cell);
        var styleAttr = cellStyle ? ' table:style-name="' + registerOdtTableCellStyle(context, cellStyle) + '"' : '';
        xml += '<table:table-cell office:value-type="string"' + spanAttrs + styleAttr + '>' + exportTableCellChildrenToOdt(cell, context) + '</table:table-cell>';
      });
      xml += '</table:table-row>';
    });
    xml += '</table:table>';
    var caption = node.querySelector('caption');
    if (caption && caption.textContent.trim()) xml = '<text:p>' + exportHtmlChildrenToOdt(caption.childNodes, context) + '</text:p>' + xml;
    return xml;
  }

  function exportTableCellChildrenToOdt(cell, context) {
    var blockXml = '';
    Array.prototype.forEach.call(cell.childNodes, function (child) {
      var tag = child.nodeType === Node.ELEMENT_NODE ? child.tagName.toLowerCase() : '';
      if (tag === 'p' || tag === 'div' || tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'ul' || tag === 'ol' || tag === 'table') {
        blockXml += exportHtmlNodeToOdt(child, context);
      } else if (child.nodeType === Node.TEXT_NODE && child.nodeValue.trim()) {
        blockXml += '<text:p>' + escapeXml(child.nodeValue) + '</text:p>';
      }
    });
    return blockXml || '<text:p/>';
  }

  function tableCellCssFromElement(cell) {
    var css = [];
    if (cell && cell.style) {
      if (cell.style.backgroundColor) css.push('background-color:' + sanitizeCssValue(cell.style.backgroundColor));
      if (cell.style.padding) css.push('padding:' + sanitizeCssValue(cell.style.padding));
      if (cell.style.border) css.push('border:' + sanitizeCssValue(cell.style.border));
      if (cell.style.verticalAlign) css.push('vertical-align:' + sanitizeCssValue(cell.style.verticalAlign));
    }
    if (cell && cell.parentElement && cell.parentElement.classList && cell.parentElement.classList.contains('doc-table-header-row')) {
      css.push('background-color:#d9e8ef');
    }
    return sanitizeStyleText(css.join(';'));
  }

  function odtParagraphStyleAttr(node, context) {
    var css = documentParagraphCssFromElement(node);
    if (!css) return '';
    var name = registerOdtParagraphStyle(context, css);
    return ' text:style-name="' + name + '"';
  }

  function documentParagraphCssFromElement(node) {
    var css = [];
    if (node && node.classList) {
      if (node.classList.contains('doc-title')) css.push('font-size:24pt;font-weight:bold;margin-bottom:14pt');
      if (node.classList.contains('doc-caption')) css.push('font-size:10pt;text-align:center;color:#4d5b66');
      if (node.classList.contains('doc-quote')) css.push('margin-left:18pt');
      if (node.classList.contains('doc-code')) css.push('font-family:Consolas;font-size:10pt');
    }
    if (node && node.style) {
      if (node.style.textAlign) css.push('text-align:' + sanitizeCssValue(node.style.textAlign));
      if (node.style.lineHeight) css.push('line-height:' + sanitizeCssValue(node.style.lineHeight));
      if (node.style.marginTop) css.push('margin-top:' + sanitizeCssValue(node.style.marginTop));
      if (node.style.marginBottom) css.push('margin-bottom:' + sanitizeCssValue(node.style.marginBottom));
      if (node.style.paddingLeft) css.push('padding-left:' + sanitizeCssValue(node.style.paddingLeft));
      if (node.style.marginLeft) css.push('margin-left:' + sanitizeCssValue(node.style.marginLeft));
      if (node.style.textIndent) css.push('text-indent:' + sanitizeCssValue(node.style.textIndent));
      if (node.style.fontSize) css.push('font-size:' + sanitizeCssValue(node.style.fontSize));
      if (node.style.fontFamily) css.push('font-family:' + sanitizeCssFont(node.style.fontFamily));
      if (node.style.color) css.push('color:' + sanitizeCssValue(node.style.color));
      if (node.style.fontWeight && node.style.fontWeight !== 'normal') css.push('font-weight:' + sanitizeCssValue(node.style.fontWeight));
      if (node.style.fontStyle && node.style.fontStyle !== 'normal') css.push('font-style:' + sanitizeCssValue(node.style.fontStyle));
    }
    return sanitizeStyleText(css.join(';'));
  }

  function inlineCssFromElement(node) {
    var css = [];
    if (node.style) {
      if (node.style.fontWeight && node.style.fontWeight !== 'normal') css.push('font-weight:' + sanitizeCssValue(node.style.fontWeight));
      if (node.style.fontStyle && node.style.fontStyle !== 'normal') css.push('font-style:' + sanitizeCssValue(node.style.fontStyle));
      if (node.style.textDecorationLine && node.style.textDecorationLine !== 'none') css.push('text-decoration:' + sanitizeCssValue(node.style.textDecorationLine));
      if (node.style.fontSize) css.push('font-size:' + sanitizeCssValue(node.style.fontSize));
      if (node.style.color) css.push('color:' + sanitizeCssValue(node.style.color));
      if (node.style.fontFamily) css.push('font-family:' + sanitizeCssFont(node.style.fontFamily));
    }
    var fontColor = node.getAttribute && node.getAttribute('color');
    if (fontColor) css.push('color:' + sanitizeCssValue(fontColor));
    var fontFace = node.getAttribute && node.getAttribute('face');
    if (fontFace) css.push('font-family:' + sanitizeCssFont(fontFace));
    return uniqueStrings(css).join(';');
  }

  function registerOdtSpanStyle(context, css) {
    css = sanitizeStyleText(css);
    if (!css) return '';
    if (context.spanStyles[css]) return context.spanStyles[css];
    var name = 'T' + (Object.keys(context.spanStyles).length + 1);
    context.spanStyles[css] = name;
    return name;
  }

  function registerOdtParagraphStyle(context, css) {
    css = sanitizeStyleText(css);
    if (!css) return '';
    if (context.paragraphStyles[css]) return context.paragraphStyles[css];
    var name = 'P' + (Object.keys(context.paragraphStyles).length + 1);
    context.paragraphStyles[css] = name;
    return name;
  }

  function registerOdtGraphicStyle(context, wrap, align) {
    var key = String(wrap || 'inline') + '|' + String(align || 'center');
    if (context.graphicStyles[key]) return context.graphicStyles[key];
    var name = 'G' + (Object.keys(context.graphicStyles).length + 1);
    context.graphicStyles[key] = name;
    return name;
  }

  function registerOdtTableCellStyle(context, css) {
    css = sanitizeStyleText(css);
    if (!css) return '';
    if (context.tableCellStyles[css]) return context.tableCellStyles[css];
    var name = 'TC' + (Object.keys(context.tableCellStyles).length + 1);
    context.tableCellStyles[css] = name;
    return name;
  }

  function odtCssLengthToIn(value, fallback) {
    var raw = String(value || '').trim();
    var match = /^([0-9]+(?:\.[0-9]+)?)(px|pt|mm|cm|in)?$/i.exec(raw);
    if (!match) return fallback;
    var num = Number(match[1]);
    var unit = (match[2] || 'px').toLowerCase();
    if (unit === 'in') return num;
    if (unit === 'cm') return num / 2.54;
    if (unit === 'mm') return num / 25.4;
    if (unit === 'pt') return num / 72;
    return num / 96;
  }

  function odtPageStylesXml(settings) {
    settings = normalizeDocumentSettings(settings);
    var size = documentPageSizeMm(settings);
    var props = ' fo:page-width="' + odtMm(size.width) + '" fo:page-height="' + odtMm(size.height) + '"' +
      ' fo:margin-top="' + odtMm(settings.marginsMm.top) + '" fo:margin-right="' + odtMm(settings.marginsMm.right) + '"' +
      ' fo:margin-bottom="' + odtMm(settings.marginsMm.bottom) + '" fo:margin-left="' + odtMm(settings.marginsMm.left) + '"';
    var columns = settings.columns > 1
      ? '<style:columns fo:column-count="' + settings.columns + '" fo:column-gap="8mm"/>'
      : '';
    var header = settings.headerText
      ? '<style:header><text:p>' + escapeXml(settings.headerText) + '</text:p></style:header>'
      : '';
    var footer = settings.footerText
      ? '<style:footer><text:p>' + escapeXml(settings.footerText) + '</text:p></style:footer>'
      : '';
    return {
      automaticStyles: '<style:page-layout style:name="VellumPage"><style:page-layout-properties' + props + '>' + columns + '</style:page-layout-properties></style:page-layout>',
      masterStyles: '<style:master-page style:name="Standard" style:page-layout-name="VellumPage">' + header + footer + '</style:master-page>'
    };
  }

  function odtMm(value) {
    return (Math.round(Number(value) * 100) / 100).toString().replace(/\.?0+$/, '') + 'mm';
  }

  function odtAutomaticStylesXml(context) {
    var xml = '<style:style style:name="PageBreak" style:family="paragraph"><style:paragraph-properties fo:break-before="page"/></style:style>';
    Object.keys(context.spanStyles).forEach(function (css) {
      xml += '<style:style style:name="' + context.spanStyles[css] + '" style:family="text"><style:text-properties' +
        odtTextPropertiesFromCss(css) + '/></style:style>';
    });
    Object.keys(context.paragraphStyles).forEach(function (css) {
      xml += '<style:style style:name="' + context.paragraphStyles[css] + '" style:family="paragraph"><style:paragraph-properties' +
        odtParagraphPropertiesFromCss(css) + '/><style:text-properties' + odtTextPropertiesFromCss(css) + '/></style:style>';
    });
    Object.keys(context.graphicStyles || {}).forEach(function (key) {
      var name = context.graphicStyles[key];
      var parts = key.split('|');
      var wrap = parts[0];
      var align = parts[1];
      xml += '<style:style style:name="' + name + '" style:family="graphic"><style:graphic-properties' +
        (wrap === 'square' ? ' style:wrap="parallel"' : wrap === 'top-bottom' ? ' style:wrap="none"' : '') +
        (align ? ' style:horizontal-pos="' + escapeXml(align === 'center' ? 'center' : align) + '" style:horizontal-rel="paragraph"' : '') +
        '/></style:style>';
    });
    Object.keys(context.tableCellStyles || {}).forEach(function (css) {
      xml += '<style:style style:name="' + context.tableCellStyles[css] + '" style:family="table-cell"><style:table-cell-properties' +
        odtTableCellPropertiesFromCss(css) + '/></style:style>';
    });
    return xml;
  }

  function odtTextPropertiesFromCss(css) {
    var map = cssToMap(css);
    var attrs = '';
    if (map['font-weight']) attrs += ' fo:font-weight="' + escapeXml(map['font-weight']) + '"';
    if (map['font-style']) attrs += ' fo:font-style="' + escapeXml(map['font-style']) + '"';
    if (map['text-decoration']) attrs += ' style:text-underline-style="solid"';
    if (map['font-size']) attrs += ' fo:font-size="' + escapeXml(map['font-size']) + '"';
    if (map.color) attrs += ' fo:color="' + escapeXml(map.color) + '"';
    if (map['font-family']) attrs += ' style:font-name="' + escapeXml(map['font-family'].replace(/["']/g, '')) + '"';
    return attrs;
  }

  function odtParagraphPropertiesFromCss(css) {
    var map = cssToMap(css);
    var attrs = '';
    if (map['text-align']) attrs += ' fo:text-align="' + escapeXml(map['text-align']) + '"';
    if (map['line-height']) attrs += ' fo:line-height="' + escapeXml(odtLineHeightValue(map['line-height'])) + '"';
    if (map['margin-top']) attrs += ' fo:margin-top="' + escapeXml(map['margin-top']) + '"';
    if (map['margin-bottom']) attrs += ' fo:margin-bottom="' + escapeXml(map['margin-bottom']) + '"';
    if (map['margin-left'] || map['padding-left']) attrs += ' fo:margin-left="' + escapeXml(map['margin-left'] || map['padding-left']) + '"';
    if (map['text-indent']) attrs += ' fo:text-indent="' + escapeXml(map['text-indent']) + '"';
    return attrs;
  }

  function odtTableCellPropertiesFromCss(css) {
    var map = cssToMap(css);
    var attrs = '';
    if (map['background-color']) attrs += ' fo:background-color="' + escapeXml(map['background-color']) + '"';
    if (map.padding) attrs += ' fo:padding="' + escapeXml(map.padding) + '"';
    if (map.border) attrs += ' fo:border="' + escapeXml(map.border) + '"';
    if (map['vertical-align']) attrs += ' style:vertical-align="' + escapeXml(map['vertical-align']) + '"';
    return attrs;
  }

  function odtLineHeightValue(value) {
    value = String(value || '').trim();
    if (/^[0-9]+(?:\.[0-9]+)?$/.test(value)) return Math.round(Number(value) * 100) + '%';
    return value;
  }

  function cssToMap(css) {
    var out = Object.create(null);
    String(css || '').split(';').forEach(function (part) {
      var idx = part.indexOf(':');
      if (idx < 0) return;
      var key = part.slice(0, idx).trim().toLowerCase();
      var value = part.slice(idx + 1).trim();
      if (key && value) out[key] = value;
    });
    return out;
  }

  function odtManifestXml(pictures) {
    var entries = [
      '<manifest:file-entry manifest:full-path="/" manifest:media-type="' + ODT_MIME + '"/>',
      '<manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/>',
      '<manifest:file-entry manifest:full-path="styles.xml" manifest:media-type="text/xml"/>',
      '<manifest:file-entry manifest:full-path="meta.xml" manifest:media-type="text/xml"/>'
    ];
    pictures.forEach(function (pic) {
      entries.push('<manifest:file-entry manifest:full-path="' + escapeXml(pic.path) + '" manifest:media-type="' + escapeXml(pic.mime) + '"/>');
    });
    return '<?xml version="1.0" encoding="UTF-8"?><manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.2">' +
      entries.join('') + '</manifest:manifest>';
  }

  function odtNamespaces() {
    return [
      'xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"',
      'xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"',
      'xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"',
      'xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"',
      'xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"',
      'xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0"',
      'xmlns:xlink="http://www.w3.org/1999/xlink"',
      'xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"',
      'xmlns:meta="urn:oasis:names:tc:opendocument:xmlns:meta:1.0"',
      'xmlns:dc="http://purl.org/dc/elements/1.1/"'
    ].join(' ');
  }

  function mimeForImagePath(path) {
    var ext = extensionOf(path).toLowerCase();
    if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
    if (ext === '.gif') return 'image/gif';
    if (ext === '.webp') return 'image/webp';
    if (ext === '.svg') return 'image/svg+xml';
    return 'image/png';
  }

  function imageExtensionForMime(mime) {
    mime = String(mime || '').toLowerCase();
    if (mime.indexOf('jpeg') >= 0 || mime.indexOf('jpg') >= 0) return '.jpg';
    if (mime.indexOf('gif') >= 0) return '.gif';
    if (mime.indexOf('webp') >= 0) return '.webp';
    return '.png';
  }

  async function decompressBrotliBytes(bytes) {
    var base64 = bytesToBase64(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || 0));
    if (sdk && sdk.brotli && typeof sdk.brotli.decompressBase64 === 'function') {
      return sdk.brotli.decompressBase64(base64);
    }
    if (window.brotliReady) await window.brotliReady;
    if (typeof window.brotliDecompress === 'function' && (!window.brotliAvailable || window.brotliAvailable())) {
      var decompressed = window.brotliDecompress(bytes);
      return new TextDecoder('utf-8', { fatal: false }).decode(decompressed);
    }
    throw new Error('Brotli decompression is not available.');
  }

  async function encodeTextForVfsWrite(path, text, mimeType) {
    if (!isBrotliTextPath(path, { mimeType: mimeType })) {
      return {
        content: text,
        encoding: '',
        mimeType: mimeType || MIME_BY_LANG[languageForPath(path)] || 'text/plain'
      };
    }
    if (!sdk || !sdk.brotli || typeof sdk.brotli.compressText !== 'function') {
      throw new Error('Brotli compression is not available.');
    }
    return {
      content: await sdk.brotli.compressText(text),
      encoding: 'base64',
      mimeType: 'application/x-brotli'
    };
  }

  function legacyDecodeTextPayload(data, metadata) {
    if (data == null) return '';
    if (typeof data !== 'string') return String(data);
    var encoding = String(metadata && metadata.encoding || '').toLowerCase();
    if (encoding !== 'base64' && !looksLikeBase64(data)) return data;
    try {
      var bytes = base64ToBytes(data);
      var decoded = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
      return isMostlyText(decoded) ? decoded : '';
    } catch (error) {
      return data;
    }
  }

  async function openFileDialog() {
    if (!sdk || !sdk.fileDialog) return openPathPrompt();
    try {
      var result = sdk.fileDialog.open
        ? await sdk.fileDialog.open({
            recentApp: APP_ID,
            allowFile: false,
            allowHome: true,
            allowServer: true,
            maxBytes: MAX_ODT_BYTES
          })
        : (sdk.fileDialog.openFromVfs ? await sdk.fileDialog.openFromVfs({ recentApp: APP_ID }) : null);
      var rawResultPath = result && (result.canonicalPath || result.displayPath || result.path || '');
      var path = pathLooksLikeStorageReference(rawResultPath) ? canonicalEditorPath(rawResultPath) : '';
      if (path) {
        await openEditorPath(path);
      } else if (result && result.content != null) {
        if (isOdtPath(result.filename || '') || String(result.mimeType || '').split(';')[0].toLowerCase() === ODT_MIME) {
          var doc = await parseOdtBytes(decodeBinaryPayload(result.content, { encoding: result.encoding }, result.filename || 'opened.odt'));
          var docTab = createTab({
            source: 'host',
            path: '',
            filename: result.filename || 'opened-document.odt',
            displayPath: result.filename || 'Opened ODT document',
            language: 'odt',
            mimeType: ODT_MIME,
            editorKind: 'document',
            documentWarnings: doc.warnings,
            documentSettings: doc.settings,
            documentComments: doc.comments || []
          }, doc.html, { dirty: false, savedValue: doc.html, editorKind: 'document', documentWarnings: doc.warnings, documentSettings: doc.settings, documentComments: doc.comments || [] });
          activateTab(docTab.id);
          return;
        }
        var text = await decodeTextPayload(String(result.content), { encoding: result.encoding, mimeType: result.mimeType }, result.filename || '');
        var tab = createTab({
          source: 'host',
          path: '',
          filename: result.filename || 'opened-file.txt',
          displayPath: result.filename || 'Opened file',
          language: languageForPath(result.filename || '', result.mimeType || ''),
          mimeType: result.mimeType || ''
        }, text, { dirty: false, savedValue: text });
        activateTab(tab.id);
      } else {
        await openPathPrompt();
      }
    } catch (error) {
      recordEditorProblem('open', 'Open dialog', errorMessage(error), 'error');
      setStatus('Open failed: ' + errorMessage(error), 'status-error');
    }
  }

  async function handleOpenFileEvent(file) {
    if (!file) return;
    if (!state.adapter) {
      setTimeout(function () { handleOpenFileEvent(file); }, 250);
      return;
    }
    var rawPath = String(file.canonicalPath || file.displayPath || file.path || file.vfsPath || '');
    var path = pathLooksLikeStorageReference(rawPath) ? canonicalEditorPath(rawPath) : '';
    if (path && isAllowedRoot(path)) {
      await openEditorPath(path);
      return;
    }
    if (file.content == null) return;
    try {
      if (isOdtPath(file.name || '') || String(file.mimeType || '').split(';')[0].toLowerCase() === ODT_MIME) {
        var doc = await parseOdtBytes(decodeBinaryPayload(file.content, { encoding: file.encoding }, file.name || 'opened.odt'));
        var docTab = createTab({
          source: 'host',
          path: '',
          filename: file.name || 'opened-document.odt',
          displayPath: file.name || 'File Manager ODT',
          language: 'odt',
          mimeType: ODT_MIME,
          editorKind: 'document',
          documentWarnings: doc.warnings,
          documentSettings: doc.settings,
          documentComments: doc.comments || []
        }, doc.html, { dirty: false, savedValue: doc.html, editorKind: 'document', documentWarnings: doc.warnings, documentSettings: doc.settings, documentComments: doc.comments || [] });
        activateTab(docTab.id);
        setStatus('Opened ODT from host event.', 'status-ok');
        return;
      }
      var text = await decodeTextPayload(String(file.content), { encoding: file.encoding, mimeType: file.mimeType }, file.name || '');
      var tab = createTab({
        source: 'host',
        path: '',
        filename: file.name || 'opened-file.txt',
        displayPath: file.name || 'File Manager file',
        language: languageForPath(file.name || '', file.mimeType || ''),
        mimeType: file.mimeType || ''
      }, text, { dirty: false, savedValue: text });
      activateTab(tab.id);
      setStatus('Opened file from host event.', 'status-ok');
    } catch (error) {
      recordEditorProblem('open', file.name || 'host file', errorMessage(error), 'error');
      setStatus('Open failed: ' + errorMessage(error), 'status-error');
    }
  }

  function handleFileDropEvent(files) {
    (Array.isArray(files) ? files : []).forEach(function (file) {
      handleOpenFileEvent(file);
    });
  }

  async function openPathPrompt() {
    var initial = activeTab() && activeTab().path ? activeTab().path : (state.workspaceRoot || 'main:/');
    var raw = await showInputModal({
      title: 'Open Path',
      message: 'Open a main:/ or remote:/ text file.',
      value: initial
    });
    var path = canonicalEditorPath(raw);
    if (path) await openEditorPath(path);
  }

  async function newFilePrompt() {
    if (!state.workspaceRoot) {
      createUntitledTab();
      return;
    }
    var rel = await showInputModal({
      title: 'New File',
      message: 'Create a text file under the selected workspace folder.',
      value: 'untitled.txt'
    });
    if (!rel) return;
    var baseDir = selectedDirectoryPath();
    var path = normalizeVfsPathInput(joinVfs(baseDir, rel));
    if (isOdtPath(path)) {
      var docTab = createOdtTab(path, true);
      activateTab(docTab.id);
      invalidateWorkspaceIndex();
      return;
    }
    if (!isTextPath(path)) {
      setStatus('New file must use a supported text extension.', 'status-error');
      return;
    }
    var tab = createTab({
      source: 'vfs',
      path: path,
      filename: basename(path),
      displayPath: path,
      language: languageForPath(path),
      mimeType: MIME_BY_LANG[languageForPath(path)]
    }, '', { dirty: true, savedValue: '' });
    activateTab(tab.id);
    invalidateWorkspaceIndex();
  }

  async function newOdtDocument() {
    var choices = Object.keys(DOCUMENT_TEMPLATES).map(function (key) {
      return key + '=' + DOCUMENT_TEMPLATES[key].label;
    }).join(', ');
    var raw = await showInputModal({
      title: 'New ODT Document',
      message: 'Template: ' + choices,
      value: 'blank',
      okLabel: 'Create'
    });
    if (raw == null) return;
    var templateKey = String(raw || 'blank').trim().toLowerCase();
    if (!DOCUMENT_TEMPLATES[templateKey]) templateKey = 'blank';
    var path = '';
    if (state.workspaceRoot) path = joinVfs(selectedDirectoryPath(), uniqueUntitledName('untitled.odt'));
    var tab = createOdtTab(path, true, templateKey);
    activateTab(tab.id);
    setStatus('New ODT ' + DOCUMENT_TEMPLATES[templateKey].label + ' created. Use Save or Save As to persist it.', 'status-ok');
  }

  function createOdtTab(path, dirty, templateKey) {
    var cleanPath = canonicalEditorPath(path || '');
    var template = DOCUMENT_TEMPLATES[templateKey || 'blank'] || DOCUMENT_TEMPLATES.blank;
    var settings = defaultDocumentSettings();
    return createTab({
      source: cleanPath ? 'vfs' : 'untitled',
      path: cleanPath,
      filename: basename(cleanPath) || uniqueUntitledName('untitled.odt'),
      displayPath: cleanPath || 'Untitled ODT',
      language: 'odt',
      mimeType: ODT_MIME,
      editorKind: 'document',
      isUntitled: !cleanPath,
      documentSettings: settings,
      documentStyles: defaultDocumentStyles(),
      documentComments: []
    }, template.html || defaultDocumentHtml(), {
      editorKind: 'document',
      dirty: dirty !== false,
      savedValue: cleanPath ? '' : (template.html || defaultDocumentHtml()),
      documentSettings: settings,
      documentStyles: defaultDocumentStyles(),
      documentComments: []
    });
  }

  async function newFolderPrompt() {
    if (!state.workspaceRoot) {
      setStatus('Open a workspace first.', 'status-warning');
      return;
    }
    var rel = await showInputModal({
      title: 'New Folder',
      message: 'Create a folder under the selected workspace folder.',
      value: 'New Folder'
    });
    if (!rel) return;
    var baseDir = selectedDirectoryPath();
    var path = normalizeVfsPathInput(joinVfs(baseDir, rel));
    try {
      await sdk.vfs.mkdir(path);
      invalidateWorkspaceIndex();
      await reloadDir(baseDir);
      setStatus('Folder created: ' + path, 'status-ok');
    } catch (error) {
      setStatus('New folder failed: ' + errorMessage(error), 'status-error');
    }
  }

  async function saveActive() {
    var tab = activeTab();
    if (!tab) return false;
    if (!tab.path) return saveActiveAs();
    return saveTab(tab);
  }

  async function ensureNoExternalConflictBeforeWrite(tab) {
    if (!tab || !tab.path || !tab.lastReadAt) return true;
    try {
      var disk = isDocumentTab(tab) || isOdtPath(tab.path)
        ? { text: (await readOdtDocument(tab.path)).html, mimeType: ODT_MIME }
        : await readVfsText(tab.path);
      var diskText = String(disk.text || '');
      var current = tabContent(tab);
      if (diskText === tab.savedValue || diskText === current) return true;
      recordEditorProblem('save', tab.path, 'File changed on disk after it was opened.', 'warning', tab.id);
      var action = await showConflictModal(tab);
      if (action === 'keep') return true;
      if (action === 'reload') {
        setTabCleanContent(tab, diskText, disk.mimeType || tab.mimeType || '');
        setStatus('Reloaded disk version of ' + tab.path + '.', 'status-warning');
        return false;
      }
      if (action === 'compare') {
        showDiffAgainstText(tab, diskText, 'Disk copy of ' + tab.path);
        setStatus('Compare disk copy before saving.', 'status-warning');
        return false;
      }
      setStatus('Save cancelled because the file changed on disk.', 'status-warning');
      return false;
    } catch (error) {
      recordEditorProblem('save', tab.path, 'Could not check disk version before saving: ' + errorMessage(error), 'warning', tab.id);
      return true;
    }
  }

  async function saveTab(tab) {
    if (!tab || !tab.path) return false;
    try {
      tab.error = '';
      tab.loadError = '';
      var value = tabContent(tab);
      if (!(await ensureNoExternalConflictBeforeWrite(tab))) return false;
      if (isDocumentTab(tab) || isOdtPath(tab.path)) {
        if (!(await confirmDocumentSubsetSave(tab))) return false;
        var odtBytes = await buildOdtBytesFromHtml(value, tab.documentSettings, tab.documentStyles, tab.documentComments);
        await writeVfsBytes(tab.path, odtBytes, ODT_MIME);
        tab.documentHtml = sanitizeDocumentHtml(value);
        value = tab.documentHtml;
      } else {
        var payload = await encodeTextForVfsWrite(tab.path, value, tab.mimeType || MIME_BY_LANG[tab.language] || 'text/plain');
        await sdk.vfs.write(tab.path, payload.content, { mimeType: payload.mimeType, encoding: payload.encoding });
      }
      tab.savedValue = value;
      if (isDocumentTab(tab)) {
        tab.savedDocumentSettings = normalizeDocumentSettings(tab.documentSettings);
        tab.savedDocumentStyles = normalizeDocumentStyles(tab.documentStyles);
        tab.savedDocumentComments = normalizeDocumentComments(tab.documentComments);
      }
      tab.dirty = false;
      tab.lastSaveAt = Date.now();
      tab.lastReadAt = tab.lastSaveAt;
      clearDraft(tab);
      addRecent(tab);
      clearEditorProblems('save', tab.path);
      clearEditorProblems('tab', tab.path || tab.id);
      invalidateWorkspaceIndex();
      if (!els.diffPanel.hidden && state.diffTabId === tab.id) updateDiffEditor();
      reloadDir(dirname(tab.path)).catch(function () {});
      renderTabs();
      updateAllUi();
      persistSessionSoon();
      setStatus('Saved to ' + mountLabelForPath(tab.path) + ': ' + tab.path + '.', 'status-ok');
      return true;
    } catch (error) {
      tab.error = errorMessage(error);
      tab.loadError = tab.error;
      recordEditorProblem('save', tab.path, tab.error, 'error', tab.id);
      updateProblemsPanel();
      setStatus('Save failed: ' + errorMessage(error), 'status-error');
      return false;
    }
  }

  async function saveActiveAs() {
    var tab = activeTab();
    if (!tab) return false;
    var value = tabContent(tab);
    if (sdk && sdk.fileDialog && sdk.fileDialog.saveToVfs) {
      try {
        var saveContent = value;
        var saveOptions = {
          recentApp: APP_ID,
          title: 'Save As',
          message: 'Choose main:/ or remote:/ for this editor file.',
          mimeType: tab.mimeType || MIME_BY_LANG[tab.language] || 'text/plain',
          rawText: true,
          noCompress: true,
          allowHome: true,
          allowServer: true
        };
        if (isDocumentTab(tab)) {
          if (!(await confirmDocumentSubsetSave(tab))) return false;
          var odtBytes = await buildOdtBytesFromHtml(value, tab.documentSettings, tab.documentStyles, tab.documentComments);
          saveContent = bytesToBase64(odtBytes);
          saveOptions.mimeType = ODT_MIME;
          saveOptions.rawText = false;
          saveOptions.encoding = 'base64';
        }
        var saved = await sdk.fileDialog.saveToVfs(saveContent, tab.filename || (isDocumentTab(tab) ? 'untitled.odt' : 'untitled.txt'), saveOptions);
        if (!saved || !saved.saved) return false;
        var savedPath = canonicalEditorPath(saved.canonicalPath || saved.displayPath || saved.path || '');
        if (isDocumentTab(tab) && savedPath && !isOdtPath(savedPath)) savedPath += '.odt';
        if (savedPath && isAllowedRoot(savedPath)) {
          if (isDocumentTab(tab) || isOdtPath(savedPath)) {
            await writeVfsBytes(savedPath, await buildOdtBytesFromHtml(value, tab.documentSettings, tab.documentStyles, tab.documentComments), ODT_MIME);
            tab.editorKind = 'document';
            tab.language = 'odt';
            tab.mimeType = ODT_MIME;
            value = sanitizeDocumentHtml(value);
          } else if (isBrotliTextPath(savedPath, { mimeType: tab.mimeType })) {
            var payload = await encodeTextForVfsWrite(savedPath, value, tab.mimeType || MIME_BY_LANG[tab.language] || 'text/plain');
            await sdk.vfs.write(savedPath, payload.content, { mimeType: payload.mimeType, encoding: payload.encoding });
          }
          applySavedPath(tab, savedPath, value);
          clearEditorProblems('save', savedPath);
          reloadDir(dirname(savedPath)).catch(function () {});
          setStatus('Saved to ' + mountLabelForPath(savedPath) + ': ' + savedPath + '.', 'status-ok');
          return true;
        }
        recordEditorProblem('save', savedPath || 'Save As', 'Save dialog returned an unsupported path.', 'error', tab.id);
        setStatus('Save dialog returned an unsupported path. Use main:/ or remote:/.', 'status-error');
      } catch (error) {
        recordEditorProblem('save', tab.path || tab.filename, errorMessage(error), 'error', tab.id);
        setStatus('Save dialog failed: ' + errorMessage(error), 'status-warning');
      }
    }
    var suggested = tab.path || joinVfs(state.workspaceRoot || 'main:/Documents', tab.filename || 'untitled.txt');
    var path = canonicalEditorPath(await showInputModal({
      title: 'Save As',
      message: 'Choose a main:/ or remote:/ path.',
      value: suggested,
      okLabel: 'Save'
    }));
    if (!path) return false;
    if (isDocumentTab(tab) && !isOdtPath(path)) path += '.odt';
    if (!isAllowedRoot(path)) {
      recordEditorProblem('save', path, 'Save As supports main:/ and remote:/ paths.', 'error', tab.id);
      setStatus('Save As supports main:/ and remote:/ paths.', 'status-error');
      return false;
    }
    var existing = findTabByPath(path, tab.id);
    if (existing) {
      if (existing.dirty && tabContent(existing) !== value) {
        detachTabFromPath(existing, 'Unsaved copy of ' + path);
      } else {
        closeTab(existing.id, true);
      }
    }
    updateTabFileMeta(tab, path, { keepDirty: true });
    return saveTab(tab);
  }

  function applySavedPath(tab, path, value) {
    path = canonicalTabPath(path);
    var existing = findTabByPath(path, tab.id);
    if (existing) {
      if (existing.dirty && tabContent(existing) !== value) {
        detachTabFromPath(existing, 'Unsaved copy of ' + path);
      } else {
        setTabCleanContent(existing, value, tab.mimeType || existing.mimeType || '');
        existing.lastSaveAt = Date.now();
        existing.lastReadAt = existing.lastSaveAt;
        tab.dirty = false;
        clearDraft(tab);
        closeTab(tab.id, true);
        activateTab(existing.id);
        addRecent(existing);
        invalidateWorkspaceIndex();
        persistSessionSoon();
        return existing;
      }
    }
    var oldDraftKey = draftKey(tab);
    updateTabFileMeta(tab, path, { keepDirty: true });
    tab.savedValue = value;
    if (isDocumentTab(tab)) {
      tab.savedDocumentSettings = normalizeDocumentSettings(tab.documentSettings);
      tab.savedDocumentStyles = normalizeDocumentStyles(tab.documentStyles);
      tab.savedDocumentComments = normalizeDocumentComments(tab.documentComments);
    }
    tab.dirty = false;
    tab.error = '';
    tab.loadError = '';
    tab.lastSaveAt = Date.now();
    tab.lastReadAt = tab.lastSaveAt;
    delete state.drafts[oldDraftKey];
    clearDraft(tab);
    clearEditorProblems('save', path);
    clearEditorProblems('tab', path);
    addRecent(tab);
    invalidateWorkspaceIndex();
    renderTabs();
    updateAllUi();
    persistSessionSoon();
    return tab;
  }

  function updateTabFileMeta(tab, path, options) {
    if (!tab || !path) return;
    path = canonicalTabPath(path);
    var opts = options || {};
    var wasActive = state.activeTabId === tab.id;
    var value = tabContent(tab);
    var targetKind = isOdtPath(path) || isDocumentTab(tab) ? 'document' : 'code';
    var viewState = wasActive && state.adapter && !isDocumentTab(tab) ? state.adapter.editor.saveViewState() : tab.viewState;
    var oldDisposable = tab.disposable;
    var oldModel = tab.model;
    if (oldDisposable) oldDisposable.dispose();
    clearManifestMarkers(tab);
    if (targetKind === 'document') {
      tab.model = null;
      tab.disposable = null;
      tab.documentHtml = sanitizeDocumentHtml(value || defaultDocumentHtml());
      tab.documentSettings = normalizeDocumentSettings(tab.documentSettings);
      tab.savedDocumentSettings = normalizeDocumentSettings(tab.savedDocumentSettings || tab.documentSettings);
      tab.language = 'odt';
      tab.mimeType = ODT_MIME;
    } else {
      var language = languageForPath(path);
      var newModel = state.monaco.editor.createModel(value, monacoLanguage(language), modelUriFor(tab.id, path));
      tab.model = newModel;
      tab.disposable = newModel.onDidChangeContent(function () {
        onTabContentChanged(tab);
      });
      tab.language = language;
      tab.mimeType = MIME_BY_LANG[language] || tab.mimeType || 'text/plain';
    }
    tab.path = path;
    tab.source = 'vfs';
    tab.isUntitled = false;
    tab.filename = basename(path);
    tab.displayPath = path;
    tab.editorKind = targetKind;
    if (!opts.keepDirty) tab.dirty = tabContent(tab) !== tab.savedValue;
    if (wasActive && state.adapter) {
      if (targetKind === 'document') {
        state.adapter.editor.setModel(null);
        showDocumentSurface(tab);
      } else {
        state.adapter.editor.setModel(tab.model);
        showCodeSurface(tab);
        if (viewState) state.adapter.editor.restoreViewState(viewState);
      }
    }
    if (oldModel) oldModel.dispose();
    if (tab.model) validateManifestTabSoon(tab);
  }

  async function saveAll() {
    var ok = true;
    for (var i = 0; i < state.tabs.length; i++) {
      if (state.tabs[i].dirty) ok = (await saveTabOrSaveAs(state.tabs[i])) && ok;
    }
    return ok;
  }

  async function saveTabOrSaveAs(tab) {
    if (!tab.path) {
      activateTab(tab.id);
      return saveActiveAs();
    }
    return saveTab(tab);
  }

  function scheduleAutosave() {
    clearTimeout(autosaveTimer);
    if (!state.settings.autosave) return;
    autosaveTimer = setTimeout(function () {
      var dirtyWritable = state.tabs.filter(function (tab) {
        return tab.dirty && tab.path && isAllowedRoot(tab.path);
      });
      dirtyWritable.reduce(function (promise, tab) {
        return promise.then(function () { return saveTab(tab); });
      }, Promise.resolve()).then(function () {
        if (dirtyWritable.length) {
          state.lastAutosaveAt = Date.now();
          updateStatusMeta();
        }
      });
    }, AUTOSAVE_DELAY);
  }

  async function revertActiveToSaved() {
    var tab = activeTab();
    if (!tab) return;
    if (tab.dirty) {
      var confirmed = await showConfirmModal({
        title: 'Revert File',
        message: 'Revert active tab to last saved content?',
        okLabel: 'Revert',
        danger: true
      });
      if (!confirmed) return;
    }
    if (isDocumentTab(tab)) setTabContent(tab, tab.savedValue || defaultDocumentHtml(), { savedValue: tab.savedValue || defaultDocumentHtml(), dirty: false });
    else tab.model.setValue(tab.savedValue || '');
    tab.dirty = false;
    clearDraft(tab);
    renderTabs();
    updateAllUi();
  }

  async function downloadActiveCopy() {
    var tab = activeTab();
    if (!tab) return;
    var blob = isDocumentTab(tab)
      ? new Blob([await buildOdtBytesFromHtml(tabContent(tab), tab.documentSettings, tab.documentStyles, tab.documentComments)], { type: ODT_MIME })
      : new Blob([tab.model.getValue()], { type: tab.mimeType || 'text/plain' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = tab.filename || (isDocumentTab(tab) ? 'document.odt' : 'document.txt');
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 500);
  }

  function renderSettings() {
    els.profileSelect.value = state.settings.profile;
    state.settings.writingLanguage = normalizeWritingLanguage(state.settings.writingLanguage);
    els.writingLangSelect.value = state.settings.writingLanguage;
    els.softWrapToggle.checked = !!state.settings.softWrap;
    els.spellcheckToggle.checked = !!state.settings.spellcheck;
    els.readableFontToggle.checked = !!state.settings.readableFont;
    els.focusLineToggle.checked = !!state.settings.focusLine;
    els.lineHeightRange.value = String(Number(state.settings.lineHeight) || 20);
    els.autosaveToggle.checked = !!state.settings.autosave;
    els.dictionaryInput.value = state.dictionary.join('\n');
    els.workspaceFilterInput.value = state.ui.treeFilter || '';
    els.workspaceTypeFilter.value = normalizeTreeType(state.ui.treeType);
    els.workspaceSearchInput.value = state.ui.lastWorkspaceSearch || '';
    els.settingsPanel.hidden = state.ui.activeSidePanel !== 'settings';
    els.problemsPanel.hidden = !state.ui.problemsOpen;
    els.projectPanel.hidden = state.ui.activeSidePanel !== 'project';
    els.projectSyncFilter.value = normalizeProjectSyncFilter(state.ui.projectSyncFilter);
    els.writingPanel.hidden = !state.writing.panelOpen;
    els.writingEnabledToggle.checked = !!state.settings.spellcheck;
    els.writingPanelLangSelect.value = state.settings.writingLanguage;
    document.body.classList.toggle('profile-accessibility', state.settings.profile === 'accessibility');
    applyLayoutState();
    renderRecents();
    renderDrafts();
    renderProjectPanel();
    updateProblemsPanel();
    updateWritingPanel();
    updateActivityBar();
  }

  function applyLayoutState() {
    document.body.classList.toggle('sidebar-hidden', !!state.ui.sidebarHidden);
    if (state.adapter) setTimeout(function () { state.adapter.layout(); }, 0);
    if (state.diffEditor) setTimeout(function () { state.diffEditor.layout(); }, 0);
  }

  function toggleSidebar() {
    state.ui.sidebarHidden = !state.ui.sidebarHidden;
    if (!state.ui.sidebarHidden) {
      closeSidePanel(state.ui.activeSidePanel);
      if (els.workspaceSearchPanel) els.workspaceSearchPanel.hidden = true;
    }
    applyLayoutState();
    persistUi();
    updateActivityBar();
    setStatus(state.ui.sidebarHidden ? 'Sidebar hidden.' : 'Sidebar shown.', 'status-ok');
  }

  function minimizeWorkspacePanel() {
    state.ui.sidebarHidden = true;
    applyLayoutState();
    persistUi();
    updateActivityBar();
    setStatus('Workspace panel minimized. Use Files to show it again.', 'status-ok');
  }

  function panelElement(name) {
    if (name === 'settings') return els.settingsPanel;
    if (name === 'diff') return els.diffPanel;
    if (name === 'preview') return els.previewPanel;
    if (name === 'problems') return els.problemsPanel;
    if (name === 'project') return els.projectPanel;
    if (name === 'writing') return els.writingPanel;
    return null;
  }

  function activateSidePanel(name) {
    ['settings', 'diff', 'preview', 'problems', 'project', 'writing'].forEach(function (panel) {
      var node = panelElement(panel);
      if (node) node.hidden = panel !== name;
    });
    state.ui.activeSidePanel = name || '';
    state.ui.problemsOpen = name === 'problems';
    state.writing.panelOpen = name === 'writing';
    persistUi();
    persistWritingState();
    if (state.adapter) setTimeout(function () { state.adapter.layout(); }, 0);
    if (state.diffEditor) setTimeout(function () { state.diffEditor.layout(); }, 0);
  }

  function showSidePanel(name) {
    var panel = panelElement(name);
    if (!panel) return;
    activateSidePanel(name);
    panel.hidden = false;
    persistUi();
    updateActivityBar();
  }

  function closeSidePanel(name) {
    var panel = panelElement(name);
    if (panel) panel.hidden = true;
    if (state.ui.activeSidePanel === name) state.ui.activeSidePanel = '';
    if (name === 'problems') state.ui.problemsOpen = false;
    if (name === 'writing') state.writing.panelOpen = false;
    persistUi();
    persistWritingState();
    updateActivityBar();
    if (state.adapter) setTimeout(function () { state.adapter.layout(); }, 0);
  }

  function updateSettingsFromControls() {
    state.settings.profile = els.profileSelect.value || 'code';
    state.settings.writingLanguage = normalizeWritingLanguage(els.writingLangSelect.value || 'nb');
    state.settings.softWrap = !!els.softWrapToggle.checked;
    state.settings.spellcheck = !!els.spellcheckToggle.checked;
    state.settings.readableFont = !!els.readableFontToggle.checked;
    state.settings.focusLine = !!els.focusLineToggle.checked;
    state.settings.lineHeight = Number(els.lineHeightRange.value) || 20;
    storageSet(KEYS.settings, state.settings);
    applyEditorOptions();
    renderSettings();
    scheduleWritingCheck(true);
  }

  function applyEditorOptions() {
    if (!state.adapter) return;
    state.adapter.editor.updateOptions({
      wordWrap: state.settings.softWrap ? 'on' : 'off',
      fontFamily: editorFont(),
      fontSize: state.settings.profile === 'accessibility' ? 16 : 14,
      lineHeight: Number(state.settings.lineHeight) || 20,
      renderLineHighlight: state.settings.focusLine ? 'all' : 'line',
      accessibilitySupport: state.settings.profile === 'accessibility' ? 'on' : 'auto',
      minimap: { enabled: state.settings.profile === 'code' }
    });
  }

  function saveDictionary() {
    state.dictionary = parseDictionary(els.dictionaryInput.value);
    storageSet(KEYS.dictionary, state.dictionary);
    setStatus('Dictionary saved.', 'status-ok');
    scheduleWritingCheck(true);
  }

  function importDictionaryFile() {
    var file = els.dictionaryImportInput.files && els.dictionaryImportInput.files[0];
    els.dictionaryImportInput.value = '';
    if (!file) return;
    file.text().then(function (text) {
      var merged = parseDictionary(state.dictionary.concat(parseDictionary(text)).join('\n'));
      state.dictionary = merged;
      els.dictionaryInput.value = state.dictionary.join('\n');
      storageSet(KEYS.dictionary, state.dictionary);
      setStatus('Imported ' + file.name + ' into user dictionary.', 'status-ok');
      scheduleWritingCheck(true);
    }).catch(function (error) {
      setStatus('Dictionary import failed: ' + errorMessage(error), 'status-error');
    });
  }

  function exportDictionary() {
    var blob = new Blob([state.dictionary.join('\n') + '\n'], { type: 'text/plain' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'vellum-editor-user-dictionary.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 500);
    setStatus('Dictionary exported.', 'status-ok');
  }

  function renderRecents() {
    var targets = [els.recentList, els.recentMenuList];
    targets.forEach(function (target) {
      if (!target) return;
      target.innerHTML = '';
      if (!state.recents.length) {
        var empty = document.createElement('div');
        empty.className = 'menu-recent-empty';
        empty.textContent = 'No recent files.';
        target.appendChild(empty);
        return;
      }
      state.recents.slice(0, 12).forEach(function (item) {
        var button = document.createElement('button');
        button.type = 'button';
        button.className = target === els.recentMenuList ? '' : 'recent-item';
        button.title = item.path;
        button.addEventListener('click', function () {
          closeMenus();
          openEditorPath(item.path);
        });
        var strong = document.createElement('strong');
        strong.textContent = item.filename || basename(item.path);
        var small = document.createElement('small');
        small.textContent = item.path;
        button.appendChild(strong);
        button.appendChild(small);
        target.appendChild(button);
      });
    });
  }

  function renderDrafts() {
    if (!els.draftList) return;
    els.draftList.innerHTML = '';
    var keys = Object.keys(state.drafts || {}).sort(function (a, b) {
      return Number((state.drafts[b] && state.drafts[b].updatedAt) || 0) - Number((state.drafts[a] && state.drafts[a].updatedAt) || 0);
    });
    if (!keys.length) {
      appendEmpty(els.draftList, 'No recovered drafts.');
      return;
    }
    keys.slice(0, 20).forEach(function (key) {
      var draft = state.drafts[key] || {};
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'draft-item';
      button.title = draft.path || draft.filename || key;
      button.addEventListener('click', async function () {
        if (draft.path) {
          var opened = await openEditorPath(draft.path);
          if (!opened || draft.content == null) return;
          if (opened.dirty && tabContent(opened) !== String(draft.content || '')) {
            var confirmed = await showConfirmModal({
              title: 'Recover Draft',
              message: 'Replace the current dirty editor content with this recovered draft?',
              okLabel: 'Recover',
              danger: true
            });
            if (!confirmed) return;
          }
          setTabContent(opened, draft.content || '', {
            savedValue: opened.savedValue,
            dirty: true,
            mimeType: opened.mimeType || MIME_BY_LANG[draft.language] || 'text/plain',
            documentSettings: draft.documentSettings,
            savedDocumentSettings: draft.savedDocumentSettings,
            documentStyles: draft.documentStyles,
            savedDocumentStyles: draft.savedDocumentStyles,
            documentComments: draft.documentComments,
            savedDocumentComments: draft.savedDocumentComments
          });
          setStatus('Recovered draft for ' + draft.path + '.', 'status-ok');
        }
        else {
          var tab = createTab({
            source: 'untitled',
            path: '',
            filename: draft.filename || (draft.editorKind === 'document' ? 'recovered-draft.odt' : 'recovered-draft.txt'),
            displayPath: 'Recovered draft',
            language: draft.language || (draft.editorKind === 'document' ? 'odt' : 'plaintext'),
            mimeType: draft.mimeType || MIME_BY_LANG[draft.language] || (draft.editorKind === 'document' ? ODT_MIME : 'text/plain'),
            editorKind: draft.editorKind || 'code',
            isUntitled: true
          }, draft.content || '', {
            dirty: true,
            savedValue: '',
            editorKind: draft.editorKind || 'code',
            documentWarnings: draft.documentWarnings || [],
            documentSettings: draft.documentSettings,
            savedDocumentSettings: draft.savedDocumentSettings,
            documentStyles: draft.documentStyles,
            savedDocumentStyles: draft.savedDocumentStyles,
            documentComments: draft.documentComments,
            savedDocumentComments: draft.savedDocumentComments
          });
          activateTab(tab.id);
        }
      });
      var strong = document.createElement('strong');
      strong.textContent = draft.filename || basename(draft.path) || key;
      var small = document.createElement('small');
      small.textContent = (draft.path || 'Untitled') + ' - ' + formatClockTime(draft.updatedAt);
      button.appendChild(strong);
      button.appendChild(small);
      els.draftList.appendChild(button);
    });
  }

  function addRecent(tab) {
    if (!tab || !tab.path) return;
    var path = canonicalTabPath(tab.path);
    state.recents = state.recents.filter(function (item) { return tabPathKey(item.path) !== tabPathKey(path); });
    state.recents.unshift({
      path: path,
      filename: tab.filename,
      language: tab.language,
      updatedAt: Date.now()
    });
    state.recents = state.recents.slice(0, 30);
    storageSet(KEYS.recents, state.recents);
    renderRecents();
  }

  function formatJson() {
    var tab = activeTab();
    if (!tab || isDocumentTab(tab) || !tab.model) return;
    try {
      var parsed = JSON.parse(tab.model.getValue());
      tab.model.setValue(JSON.stringify(parsed, null, 2) + '\n');
      setStatus('JSON formatted.', 'status-ok');
      validateActive();
    } catch (error) {
      setStatus('JSON format failed: ' + errorMessage(error), 'status-error');
    }
  }

  async function formatDocument() {
    var tab = activeTab();
    if (!tab) return;
    if (isDocumentTab(tab)) {
      setStatus('ODT documents use the rich-text toolbar, not code formatting.', 'status-warning');
      return;
    }
    try {
      if (tab.language === 'json' || extensionOf(tab.filename) === '.json') {
        formatJson();
        return;
      }
      await runEditorAction('editor.action.formatDocument');
      setStatus('Document formatted.', 'status-ok');
    } catch (error) {
      setStatus('Format document failed: ' + errorMessage(error), 'status-error');
    }
  }

  function validateActive() {
    var tab = activeTab();
    if (!tab) return;
    if (isDocumentTab(tab)) {
      setStatus('ODT document validation is limited to save-time import/export checks.', 'status-warning');
      return;
    }
    if (isManifestPath(tab.path || tab.filename)) {
      validateWorkspaceManifest();
      return;
    }
    if (tab.language === 'json' || extensionOf(tab.filename) === '.json') {
      try {
        JSON.parse(tab.model.getValue());
        els.validationText.textContent = 'JSON valid';
        els.validationText.className = 'status-ok';
        setStatus('JSON valid.', 'status-ok');
      } catch (error) {
        els.validationText.textContent = 'JSON invalid';
        els.validationText.className = 'status-error';
        setStatus('JSON invalid: ' + errorMessage(error), 'status-error');
      }
      return;
    }
    var markers = diagnosticsCount(tab);
    els.validationText.textContent = markers ? markers + ' diagnostics' : 'No JSON validation for ' + displayLanguage(tab.language);
    els.validationText.className = markers ? 'status-warning' : '';
  }

  function validateWorkspaceManifest() {
    var tab = activeTab();
    if (!tab || !isManifestPath(tab.path || tab.filename)) {
      setStatus('Active file is not a VellumOS manifest/catalog JSON.', 'status-warning');
      return;
    }
    try {
      JSON.parse(tab.model.getValue());
    } catch (error) {
      setStatus('Manifest JSON invalid: ' + errorMessage(error), 'status-error');
      return;
    }
    validateManifestTab(tab);
    var markers = diagnosticsCount(tab);
    setStatus(markers ? 'Manifest has ' + markers + ' diagnostic(s).' : 'Manifest checks passed.', markers ? 'status-warning' : 'status-ok');
  }

  function showProblemsPanel() {
    activateSidePanel('problems');
    updateProblemsPanel();
  }

  function updateProblemsPanel() {
    if (!els.problemsList || els.problemsPanel.hidden || !state.monaco) return;
    var problems = collectProblems();
    els.problemsList.innerHTML = '';
    if (!problems.length) {
      appendEmpty(els.problemsList, 'No problems in open editor tabs.');
      return;
    }
    var groups = Object.create(null);
    problems.forEach(function (problem) {
      var key = problem.path || problem.file || problem.title || 'Editor';
      if (!groups[key]) groups[key] = [];
      groups[key].push(problem);
    });
    Object.keys(groups).sort(function (a, b) { return a.localeCompare(b, undefined, { sensitivity: 'base' }); }).forEach(function (key) {
      var groupProblems = groups[key].sort(function (a, b) {
        var severityOrder = { error: 0, warning: 1, info: 2 };
        var score = (severityOrder[a.severity] || 3) - (severityOrder[b.severity] || 3);
        if (score !== 0) return score;
        return (a.line || 0) - (b.line || 0);
      });
      var group = document.createElement('section');
      group.className = 'problem-group';
      var header = document.createElement('div');
      header.className = 'problem-group-header problem-' + (groupProblems[0].severity || 'warning');
      var label = document.createElement('strong');
      label.textContent = key;
      var count = document.createElement('span');
      count.textContent = groupProblems.length + ' issue' + (groupProblems.length === 1 ? '' : 's');
      header.appendChild(label);
      header.appendChild(count);
      group.appendChild(header);
      groupProblems.forEach(function (problem) {
      var item = document.createElement('div');
      item.className = 'problem-item problem-' + problem.severity;
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'problem-jump';
      button.addEventListener('click', function () {
        if (problem.tabId) activateTab(problem.tabId);
        var tab = activeTab();
        if (tab && state.adapter && problem.line) {
          state.adapter.editor.setPosition({ lineNumber: problem.line, column: problem.column || 1 });
          state.adapter.editor.revealLineInCenter(problem.line);
          state.adapter.focus();
        }
      });
      var strong = document.createElement('strong');
      strong.textContent = problem.title;
      var small = document.createElement('small');
      small.textContent = problem.message;
      button.appendChild(strong);
      button.appendChild(small);
      item.appendChild(button);
      if (problem.kind === 'tab-error' && problem.tabId) {
        var actions = document.createElement('div');
        actions.className = 'problem-actions';
        var reload = document.createElement('button');
        reload.type = 'button';
        reload.textContent = 'Reload from disk';
        reload.addEventListener('click', function () { reloadFailedTab(problem.tabId); });
        var clear = document.createElement('button');
        clear.type = 'button';
        clear.textContent = 'Clear failed tab';
        clear.addEventListener('click', function () { clearFailedTab(problem.tabId); });
        actions.appendChild(reload);
        actions.appendChild(clear);
        item.appendChild(actions);
      }
        group.appendChild(item);
      });
      els.problemsList.appendChild(group);
    });
  }

  async function reloadFailedTab(tabId) {
    var tab = state.tabs.find(function (item) { return item.id === tabId; });
    if (!tab || !tab.path) return;
    if (tab.dirty) {
      var confirmed = await showConfirmModal({
        title: 'Reload File',
        message: 'Reload will discard unsaved changes in ' + tab.filename + '. Continue?',
        okLabel: 'Reload',
        danger: true
      });
      if (!confirmed) return;
    }
    tab.dirty = false;
    clearDraft(tab);
    refreshTabFromDisk(tab).catch(function (error) {
      setStatus('Reload failed: ' + errorMessage(error), 'status-error');
    });
  }

  function clearFailedTab(tabId) {
    var tab = state.tabs.find(function (item) { return item.id === tabId; });
    if (!tab) return;
    closeTab(tab.id, true);
  }

  function collectProblems() {
    var out = [];
    state.editorProblems.forEach(function (problem) {
      var problemTab = problem.tabId ? state.tabs.find(function (tab) { return tab.id === problem.tabId; }) : null;
      if (problemTab && problemTab.error && problemTab.error === problem.message) return;
      out.push({
        id: problem.id,
        tabId: problem.tabId || '',
        severity: problem.severity || 'warning',
        path: problem.path || problem.source || 'Editor',
        title: (problem.path || problem.source || 'Editor') + ' - ' + (problem.source || 'editor'),
        message: problem.message || '',
        line: problem.line || 0,
        column: problem.column || 0
      });
    });
    state.tabs.forEach(function (tab) {
      if (tab.error) {
        out.push({
          tabId: tab.id,
          severity: 'error',
          kind: 'tab-error',
          path: tab.displayPath || tab.path || tab.filename,
          title: (tab.displayPath || tab.filename) + ' - VFS',
          message: tab.error
        });
      }
      if (!tab.model || !state.monaco) return;
      state.monaco.editor.getModelMarkers({ resource: tab.model.uri }).forEach(function (marker) {
        var severity = 'info';
        if (marker.severity === state.monaco.MarkerSeverity.Error) severity = 'error';
        else if (marker.severity === state.monaco.MarkerSeverity.Warning) severity = 'warning';
        out.push({
          tabId: tab.id,
          severity: severity,
          path: tab.displayPath || tab.path || tab.filename,
          title: (tab.displayPath || tab.filename) + ':' + marker.startLineNumber + ':' + marker.startColumn,
          message: marker.message,
          line: marker.startLineNumber,
          column: marker.startColumn
        });
      });
    });
    return out;
  }

  function recordEditorProblem(source, path, message, severity, tabId) {
    var problem = {
      id: 'problem-' + (state.problemSeq++),
      source: String(source || 'editor'),
      path: String(path || ''),
      message: String(message || 'Unknown editor problem.'),
      severity: severity || 'warning',
      tabId: tabId || '',
      updatedAt: Date.now()
    };
    var key = problem.source + '\n' + problem.path + '\n' + problem.message;
    state.editorProblems = state.editorProblems.filter(function (item) {
      return (item.source + '\n' + item.path + '\n' + item.message) !== key;
    });
    state.editorProblems.unshift(problem);
    state.editorProblems = state.editorProblems.slice(0, 80);
    updateProblemsPanel();
    updateStatusMeta();
    return problem;
  }

  function clearEditorProblems(source, path) {
    var wantedSource = source == null ? '' : String(source);
    var wantedPath = path == null ? '' : String(path);
    var before = state.editorProblems.length;
    state.editorProblems = state.editorProblems.filter(function (item) {
      if (wantedSource && item.source !== wantedSource) return true;
      if (wantedPath && item.path !== wantedPath) return true;
      return false;
    });
    if (before !== state.editorProblems.length) {
      updateProblemsPanel();
      updateStatusMeta();
    }
  }

  function showWritingPanel() {
    activateSidePanel('writing');
    setSynonymLookupWord(activeEditorWord(), true);
    scheduleWritingCheck(true);
    updateWritingPanel();
  }

  function showSynonymsForSelection() {
    var word = activeEditorWord();
    showWritingPanel();
    if (!word) {
      if (els.synonymStatus) els.synonymStatus.textContent = 'Select a word, place the cursor on a word, or type one below.';
      if (els.synonymResults) els.synonymResults.innerHTML = '';
      if (els.synonymInput) {
        els.synonymInput.focus();
        els.synonymInput.select();
      }
      setStatus('Select a word before looking up synonyms.', 'status-warning');
      return;
    }
    setSynonymLookupWord(word, true);
  }

  function captureEditorContextMenu(event) {
    var source = event && event.event || {};
    state.lastContextMenu = {
      x: Number(source.posx || source.browserEvent && source.browserEvent.clientX || 0) || 0,
      y: Number(source.posy || source.browserEvent && source.browserEvent.clientY || 0) || 0
    };
    var targetPosition = event && event.target && event.target.position;
    if (targetPosition && state.adapter && state.adapter.editor) {
      var selection = state.adapter.editor.getSelection();
      if (!selection || isMonacoSelectionEmpty(selection) || !isPositionInsideSelection(selection, targetPosition)) {
        state.adapter.editor.setPosition(targetPosition);
      }
    }
  }

  function hideSynonymPopup() {
    if (els.synonymPopup) els.synonymPopup.hidden = true;
  }

  function showSynonymPopupForSelection() {
    var word = activeEditorWord();
    if (!word && state.lastContextMenu && state.adapter && state.adapter.editor) {
      var position = state.adapter.editor.getPosition();
      var tab = activeTab();
      var token = position && tab && tab.model ? tab.model.getWordAtPosition(position) : null;
      word = token && token.word || '';
    }
    var anchor = state.lastContextMenu || {
      x: Math.round(window.innerWidth / 2),
      y: 80
    };
    showSynonymPopupForWord(word, normalizeWritingLanguage(state.settings.writingLanguage), anchor);
  }

  function showSynonymPopupForWord(word, preferredLanguage, anchor) {
    if (!els.synonymPopup || !els.synonymPopupTree || !els.synonymPopupStatus) return;
    word = normalizeSynonymKey(word);
    els.synonymPopup.hidden = false;
    positionSynonymPopup(anchor);
    els.synonymPopupTitle.textContent = word ? 'Synonyms: ' + word : 'Synonyms';
    els.synonymPopupTree.innerHTML = '';
    if (!word) {
      els.synonymPopupStatus.textContent = 'Right-click a word or place the cursor on one first.';
      return;
    }
    els.synonymPopupStatus.textContent = 'Loading synonyms for "' + word + '"...';
    lookupSynonymsForWord(word, preferredLanguage).then(function (result) {
      var synonyms = result.synonyms || [];
      if (!synonyms.length) {
        els.synonymPopupStatus.textContent = 'No local synonyms for "' + word + '" in Norwegian or English.';
        return;
      }
      els.synonymPopupStatus.textContent = synonyms.length + ' synonym(s) - ' + writingLanguageLabel(result.language);
      renderSynonymTreeInto(els.synonymPopupTree, word, result.language, synonyms, {
        onWord: function (nextWord, nextLanguage) {
          showSynonymPopupForWord(nextWord, nextLanguage || result.language, state.lastContextMenu);
        }
      });
    }).catch(function (error) {
      els.synonymPopupStatus.textContent = 'Synonym lookup failed: ' + errorMessage(error);
    });
  }

  function positionSynonymPopup(anchor) {
    if (!els.synonymPopup) return;
    var margin = 10;
    var x = anchor && Number(anchor.x) || Math.round(window.innerWidth / 2);
    var y = anchor && Number(anchor.y) || 80;
    els.synonymPopup.style.left = Math.max(margin, Math.min(x, window.innerWidth - margin - 320)) + 'px';
    els.synonymPopup.style.top = Math.max(margin, Math.min(y + 8, window.innerHeight - margin - 220)) + 'px';
    requestAnimationFrame(function () {
      if (!els.synonymPopup || els.synonymPopup.hidden) return;
      var rect = els.synonymPopup.getBoundingClientRect();
      var left = Math.max(margin, Math.min(rect.left, window.innerWidth - rect.width - margin));
      var top = Math.max(margin, Math.min(rect.top, window.innerHeight - rect.height - margin));
      els.synonymPopup.style.left = left + 'px';
      els.synonymPopup.style.top = top + 'px';
    });
  }

  function scheduleWritingCheck(immediate) {
    clearTimeout(writingTimer);
    writingTimer = setTimeout(function () {
      runWritingCheck().catch(function (error) {
        state.writing.activeIssues = [];
        updateWritingPanel();
        setStatus('Writing check failed: ' + errorMessage(error), 'status-warning');
      });
    }, immediate ? 20 : 350);
  }

  async function runWritingCheck() {
    if (!state.monaco) return;
    var active = activeTab();
    if (!state.settings.spellcheck) {
      state.tabs.forEach(function (tab) {
        tab.writingIssues = [];
        clearWritingMarkers(tab);
      });
      state.writing.activeIssues = [];
      updateWritingPanel();
      updateStatusMeta();
      return;
    }
    var language = normalizeWritingLanguage(state.settings.writingLanguage);
    var dictionary = await ensureWritingDictionary(language);
    state.tabs.forEach(function (tab) {
      if (!isWritingTab(tab)) {
        tab.writingIssues = [];
        clearWritingMarkers(tab);
        return;
      }
      var result = collectWritingIssues(tab, dictionary, language);
      tab.writingIssues = result.issues;
      state.monaco.editor.setModelMarkers(tab.model, WRITING_MARKER_OWNER, result.markers);
    });
    state.writing.activeIssues = active && active.writingIssues ? active.writingIssues : [];
    updateWritingPanel();
    updateStatusMeta();
  }

  function updateWritingPanel() {
    if (!els.writingIssuesList || els.writingPanel.hidden) return;
    var tab = activeTab();
    var issues = tab && tab.writingIssues ? tab.writingIssues : [];
    els.writingSummary.textContent = writingSummaryText(tab, issues);
    els.writingIssuesList.innerHTML = '';
    if (!tab) {
      appendEmpty(els.writingIssuesList, 'No active file.');
      return;
    }
    if (!isWritingTab(tab)) {
      appendEmpty(els.writingIssuesList, 'Writing help runs on text, Markdown, log and CSV files.');
      return;
    }
    if (!state.settings.spellcheck) {
      appendEmpty(els.writingIssuesList, 'Writing help is turned off.');
      return;
    }
    if (!issues.length) {
      appendEmpty(els.writingIssuesList, 'No writing suggestions for this file.');
      return;
    }
    issues.slice(0, 80).forEach(function (issue) {
      els.writingIssuesList.appendChild(renderWritingIssue(issue));
    });
  }

  function renderWritingIssue(issue) {
    var wrap = document.createElement('div');
    wrap.className = 'writing-item';
    var head = document.createElement('div');
    head.className = 'writing-item-head';
    var title = document.createElement('strong');
    title.textContent = issue.word;
    var count = document.createElement('small');
    count.textContent = issue.count + ' occurrence' + (issue.count === 1 ? '' : 's');
    head.appendChild(title);
    head.appendChild(count);
    wrap.appendChild(head);

    var suggestions = issue.suggestions || spellingSuggestions(issue.word, normalizeWritingLanguage(state.settings.writingLanguage), 5);
    var suggestionRow = document.createElement('div');
    suggestionRow.className = 'writing-suggestions';
    if (suggestions.length) {
      suggestions.forEach(function (suggestion) {
        var button = document.createElement('button');
        button.type = 'button';
        button.textContent = suggestion;
        button.title = 'Replace all "' + issue.word + '" in active file';
        button.addEventListener('click', function () { replaceWritingWord(issue.word, suggestion); });
        suggestionRow.appendChild(button);
      });
    } else {
      var none = document.createElement('span');
      none.textContent = 'Use Replace... to enter a correction';
      suggestionRow.appendChild(none);
    }
    var manual = document.createElement('button');
    manual.type = 'button';
    manual.textContent = 'Replace...';
    manual.title = 'Enter a replacement for "' + issue.word + '"';
    manual.addEventListener('click', function () { promptReplaceWritingWord(issue.word, suggestions[0] || ''); });
    suggestionRow.appendChild(manual);
    wrap.appendChild(suggestionRow);

    var actions = document.createElement('div');
    actions.className = 'writing-actions';
    [
      ['Add word', function () { addWordToDictionary(issue.word); }],
      ['Synonyms', function () { setSynonymLookupWord(issue.word, true); }],
      ['Ignore document', function () { ignoreWritingWord(issue.word, 'document'); }],
      ['Ignore session', function () { ignoreWritingWord(issue.word, 'session'); }]
    ].forEach(function (pair) {
      var button = document.createElement('button');
      button.type = 'button';
      button.textContent = pair[0];
      button.addEventListener('click', pair[1]);
      actions.appendChild(button);
    });
    wrap.appendChild(actions);
    return wrap;
  }

  function collectWritingIssues(tab, dictionary, language) {
    var known = dictionary || Object.create(null);
    var userWords = dictionarySet(state.dictionary);
    var ignoredDocument = documentIgnoredSet(tab);
    var ignoredSession = state.ignored.session || Object.create(null);
    var text = tab.model.getValue();
    var tokens = extractWritingTokens(text, tab.language);
    var grouped = Object.create(null);
    var suggestionCache = Object.create(null);
    var markers = [];
    tokens.forEach(function (token) {
      var key = normalizeWord(token.word);
      if (!key || shouldSkipWritingWord(token.word, key)) return;
      if (isKnownWritingWord(key, known, userWords) || ignoredDocument[key] || ignoredSession[key]) return;
      var suggestions = suggestionCache[key];
      if (!suggestions) {
        suggestions = spellingSuggestions(token.word, language, 5);
        suggestionCache[key] = suggestions;
      }
      if (!suggestions.length) return;
      if (!grouped[key]) {
        grouped[key] = {
          key: key,
          word: token.word,
          count: 0,
          firstOffset: token.start,
          language: language,
          suggestions: suggestions
        };
      }
      grouped[key].count += 1;
      if (markers.length < 250) {
        markers.push(markerForOffset(
          tab.model,
          token.start,
          token.end,
          'Possible spelling issue: "' + token.word + '". Suggestions: ' + suggestions.join(', '),
          'warning'
        ));
      }
    });
    var issues = Object.keys(grouped).map(function (key) { return grouped[key]; }).sort(function (a, b) {
      return a.firstOffset - b.firstOffset;
    });
    return { issues: issues, markers: markers };
  }

  function extractWritingTokens(text, language) {
    var source = String(text || '');
    var masks = maskedWritingRanges(source, language);
    var tokenRe = /[A-Za-zÆØÅæøåÄÖÜäöüÉÈéè][A-Za-zÆØÅæøåÄÖÜäöüÉÈéè'’.-]{1,}/g;
    var out = [];
    var match;
    while ((match = tokenRe.exec(source))) {
      var word = match[0].replace(/^[.'’-]+|[.'’-]+$/g, '');
      if (!word) continue;
      var start = match.index + match[0].indexOf(word);
      var end = start + word.length;
      if (isMaskedOffset(masks, start)) continue;
      out.push({ word: word, start: start, end: end });
    }
    return out;
  }

  function maskedWritingRanges(text, language) {
    var ranges = [];
    addMaskRanges(ranges, text, /\b(?:https?:\/\/|www\.)\S+/gi);
    addMaskRanges(ranges, text, /\b(?:main|remote):\/\S+/gi);
    addMaskRanges(ranges, text, /\b[A-Za-z]:\\\S+/g);
    addMaskRanges(ranges, text, /(^|\s)(?:\.{0,2}\/)?[\w.-]+\/[\w./-]+/g);
    if (language === 'markdown') {
      addMaskRanges(ranges, text, /```[\s\S]*?```/g);
      addMaskRanges(ranges, text, /`[^`\n]+`/g);
    }
    return ranges.sort(function (a, b) { return a.start - b.start; });
  }

  function addMaskRanges(ranges, text, re) {
    var match;
    while ((match = re.exec(text))) {
      ranges.push({ start: match.index, end: match.index + match[0].length });
    }
  }

  function isMaskedOffset(ranges, offset) {
    for (var i = 0; i < ranges.length; i++) {
      if (offset >= ranges[i].start && offset < ranges[i].end) return true;
      if (ranges[i].start > offset) return false;
    }
    return false;
  }

  function shouldSkipWritingWord(word, key) {
    if (key.length < 3) return true;
    if (/[0-9_]/.test(word)) return true;
    if (/^[A-ZÆØÅ]{2,}$/.test(word)) return true;
    if (/[a-zæøå][A-ZÆØÅ]/.test(word)) return true;
    if (/^\.+|\.+$/.test(word)) return true;
    return false;
  }

  function addWordToDictionary(word) {
    var value = String(word || '').trim();
    if (!value) return;
    state.dictionary = parseDictionary(state.dictionary.concat([value]).join('\n'));
    els.dictionaryInput.value = state.dictionary.join('\n');
    storageSet(KEYS.dictionary, state.dictionary);
    setStatus('Added "' + value + '" to user dictionary.', 'status-ok');
    scheduleWritingCheck(true);
  }

  function ignoreWritingWord(word, scope) {
    var tab = activeTab();
    var key = normalizeWord(word);
    if (!key) return;
    if (scope === 'session') {
      state.ignored.session[key] = true;
      setStatus('Ignored "' + word + '" for this session.', 'status-ok');
    } else if (tab) {
      var docKey = documentIgnoreKey(tab);
      if (!state.ignored.documents[docKey]) state.ignored.documents[docKey] = [];
      state.ignored.documents[docKey] = parseDictionary(state.ignored.documents[docKey].concat([word]).join('\n'));
      persistIgnoredDocuments();
      setStatus('Ignored "' + word + '" in this document.', 'status-ok');
    }
    scheduleWritingCheck(true);
  }

  function replaceWritingWord(word, replacement) {
    var tab = activeTab();
    if (!tab || !tab.model || !word || !replacement) return;
    var text = tab.model.getValue();
    var key = normalizeWord(word);
    var tokens = extractWritingTokens(text, tab.language).filter(function (token) {
      return normalizeWord(token.word) === key;
    }).sort(function (a, b) { return b.start - a.start; });
    if (!tokens.length) return;
    var value = text;
    tokens.forEach(function (token) {
      value = value.slice(0, token.start) + matchWordCase(token.word, replacement) + value.slice(token.end);
    });
    tab.model.setValue(value);
    setStatus('Replaced "' + word + '" with "' + replacement + '".', 'status-ok');
    scheduleWritingCheck(true);
  }

  async function promptReplaceWritingWord(word, suggested) {
    var replacement = await showInputModal({
      title: 'Replace Word',
      message: 'Replace "' + word + '" with:',
      value: suggested || word,
      okLabel: 'Replace'
    });
    if (replacement == null) return;
    replacement = String(replacement || '').trim();
    if (!replacement || replacement === word) return;
    replaceWritingWord(word, replacement);
  }

  function scheduleSynonymCursorUpdate() {
    if (!els.writingPanel || els.writingPanel.hidden) return;
    if (document.activeElement === els.synonymInput) return;
    clearTimeout(synonymTimer);
    synonymTimer = setTimeout(function () {
      var selected = activeEditorSelectedWord();
      if (selected) {
        if (selected !== state.writing.synonymWord || !els.synonymResults || !els.synonymResults.childElementCount) {
          setSynonymLookupWord(selected, true);
        }
        return;
      }
      var word = activeEditorWord();
      if (word && (word !== state.writing.synonymWord || !els.synonymResults || !els.synonymResults.childElementCount)) {
        setSynonymLookupWord(word, true);
      }
    }, 250);
  }

  function scheduleSynonymInputLookup() {
    clearTimeout(synonymInputTimer);
    synonymInputTimer = setTimeout(function () {
      var word = normalizeSynonymKey(els.synonymInput && els.synonymInput.value);
      if (!word) {
        clearSynonymOutput('Select or type a word.');
        return;
      }
      state.writing.synonymWord = word;
      if (word.length < 2) {
        renderSynonymHint(word);
        return;
      }
      lookupSynonymsFromInput(false);
    }, 320);
  }

  function setSynonymLookupWord(word, runLookup) {
    var value = normalizeSynonymKey(word);
    if (!value || !els.synonymInput) return;
    els.synonymInput.value = value;
    state.writing.synonymWord = value;
    if (runLookup) lookupSynonymsFromInput(true);
    else renderSynonymHint(value);
  }

  function renderSynonymHint(word) {
    if (!els.synonymStatus || !els.synonymResults) return;
    els.synonymStatus.textContent = word ? 'Synonyms for "' + word + '"' : 'Select or type a word.';
    els.synonymResults.innerHTML = '';
    if (els.synonymTree) els.synonymTree.innerHTML = '';
  }

  function clearSynonymOutput(message) {
    if (els.synonymStatus) els.synonymStatus.textContent = message || '';
    if (els.synonymResults) els.synonymResults.innerHTML = '';
    if (els.synonymTree) els.synonymTree.innerHTML = '';
  }

  async function lookupSynonymsFromInput(showMissingStatus) {
    if (!els.synonymInput || !els.synonymStatus || !els.synonymResults) return;
    var word = normalizeSynonymKey(els.synonymInput.value || activeEditorWord());
    if (!word) {
      clearSynonymOutput('Select or type a word.');
      return;
    }
    els.synonymInput.value = word;
    state.writing.synonymWord = word;
    els.synonymStatus.textContent = 'Loading synonyms for "' + word + '"...';
    els.synonymResults.innerHTML = '';
    if (els.synonymTree) els.synonymTree.innerHTML = '';
    try {
      var result = await lookupSynonymsForWord(word, normalizeWritingLanguage(state.settings.writingLanguage));
      var synonyms = result.synonyms || [];
      if (!synonyms.length) {
        els.synonymStatus.textContent = showMissingStatus
          ? 'No local synonyms for "' + word + '" in Norwegian or English.'
          : 'Synonyms for "' + word + '"';
        return;
      }
      renderSynonymLookup(word, result);
    } catch (error) {
      els.synonymStatus.textContent = 'Synonym lookup failed: ' + errorMessage(error);
    }
  }

  function renderSynonymLookup(word, result) {
    var synonyms = result && result.synonyms || [];
    var language = result && result.language || normalizeWritingLanguage(state.settings.writingLanguage);
    els.synonymStatus.textContent = synonyms.length + ' synonym(s) for "' + word + '" - ' + writingLanguageLabel(language);
    els.synonymResults.innerHTML = '';
    synonyms.slice(0, 24).forEach(function (synonym) {
      var button = document.createElement('button');
      button.type = 'button';
      button.textContent = synonym;
      button.title = 'Replace selected/current word with "' + synonym + '"';
      button.addEventListener('click', function () { replaceCurrentWordWithSynonym(synonym); });
      els.synonymResults.appendChild(button);
    });
    renderSynonymTree(word, language, synonyms);
  }

  function renderSynonymTree(word, language, synonyms) {
    if (!els.synonymTree) return;
    renderSynonymTreeInto(els.synonymTree, word, language, synonyms, null);
  }

  function renderSynonymTreeInto(container, word, language, synonyms, options) {
    if (!container) return;
    container.innerHTML = '';
    var root = document.createElement('div');
    root.className = 'synonym-tree-root';
    var title = document.createElement('strong');
    title.textContent = word;
    var meta = document.createElement('small');
    meta.textContent = writingLanguageLabel(language);
    root.appendChild(title);
    root.appendChild(meta);
    container.appendChild(root);
    var list = document.createElement('div');
    list.className = 'synonym-tree-list';
    container.appendChild(list);
    var chain = [normalizeSynonymKey(word)];
    synonyms.slice(0, 18).forEach(function (synonym) {
      appendSynonymTreeNode(list, synonym, language, 1, chain, options);
    });
  }

  function appendSynonymTreeNode(parent, word, language, depth, chain, options) {
    var key = normalizeSynonymKey(word);
    if (!key || chain.indexOf(key) !== -1 || depth > 4) return;
    var node = document.createElement('div');
    node.className = 'synonym-tree-node depth-' + depth;
    var row = document.createElement('div');
    row.className = 'synonym-tree-row';
    var expand = document.createElement('button');
    expand.type = 'button';
    expand.className = 'synonym-expand';
    expand.textContent = '+';
    expand.title = 'Show related synonyms';
    var label = document.createElement('button');
    label.type = 'button';
    label.className = 'synonym-word';
    label.textContent = word;
    label.title = 'Use "' + word + '" as the current thesaurus word';
    var replace = document.createElement('button');
    replace.type = 'button';
    replace.className = 'synonym-replace';
    replace.textContent = 'Replace';
    replace.title = 'Replace selected/current word with "' + word + '"';
    var children = document.createElement('div');
    children.className = 'synonym-tree-children';
    children.hidden = true;
    row.appendChild(expand);
    row.appendChild(label);
    row.appendChild(replace);
    node.appendChild(row);
    node.appendChild(children);
    parent.appendChild(node);

    var expandNode = function () {
      if (node.dataset.loading === '1') return;
      if (node.dataset.loaded === '1') {
        children.hidden = !children.hidden;
        expand.textContent = children.hidden ? '+' : '-';
        return;
      }
      node.dataset.loading = '1';
      expand.textContent = '...';
      lookupSynonymsForWord(word, language).then(function (result) {
        var nextChain = chain.concat([key]);
        var childSynonyms = (result.synonyms || []).filter(function (item) {
          return nextChain.indexOf(normalizeSynonymKey(item)) === -1;
        }).slice(0, 14);
        if (!childSynonyms.length) {
          var empty = document.createElement('div');
          empty.className = 'synonym-tree-empty';
          empty.textContent = 'No further local synonyms.';
          children.appendChild(empty);
        } else {
          childSynonyms.forEach(function (child) {
            appendSynonymTreeNode(children, child, result.language || language, depth + 1, nextChain, options);
          });
        }
        node.dataset.loaded = '1';
        children.hidden = false;
        expand.textContent = '-';
      }).catch(function (error) {
        var failed = document.createElement('div');
        failed.className = 'synonym-tree-empty';
        failed.textContent = 'Lookup failed: ' + errorMessage(error);
        children.appendChild(failed);
        children.hidden = false;
        expand.textContent = '!';
      }).finally(function () {
        node.dataset.loading = '0';
      });
    };
    expand.addEventListener('click', expandNode);
    label.addEventListener('click', function () {
      if (options && typeof options.onWord === 'function') options.onWord(word, language);
      else setSynonymLookupWord(word, true);
    });
    replace.addEventListener('click', function () {
      replaceCurrentWordWithSynonym(word);
    });
  }

  async function lookupSynonymsForWord(word, preferredLanguage) {
    var preferred = normalizeWritingLanguage(preferredLanguage);
    var fallback = preferred === 'en' ? 'nb' : 'en';
    var langs = [preferred, fallback];
    var lastError = null;
    for (var i = 0; i < langs.length; i++) {
      try {
        var map = await ensureSynonymDictionary(langs[i]);
        var synonyms = synonymSuggestions(word, map);
        if (synonyms.length) return { language: langs[i], synonyms: synonyms };
      } catch (error) {
        lastError = error;
      }
    }
    if (lastError) throw lastError;
    return { language: preferred, synonyms: [] };
  }

  async function ensureSynonymDictionary(language) {
    var lang = normalizeWritingLanguage(language);
    if (state.writing.synonymMaps[lang]) return state.writing.synonymMaps[lang];
    if (!state.writing.synonymPromises[lang]) {
      state.writing.synonymPromises[lang] = fetchJson('assets/dictionaries/' + lang + '-synonyms.json.br')
        .then(function (map) {
          state.writing.synonymMaps[lang] = sanitizeSynonymMap(map);
          return state.writing.synonymMaps[lang];
        });
    }
    return state.writing.synonymPromises[lang];
  }

  function sanitizeSynonymMap(map) {
    var out = Object.create(null);
    if (!map || typeof map !== 'object') return out;
    Object.keys(map).forEach(function (key) {
      var normalized = normalizeSynonymKey(key);
      var values = Array.isArray(map[key]) ? map[key] : [];
      var parsed = parseDictionary(values.join('\n'), 64);
      if (normalized && parsed.length) out[normalized] = parsed;
    });
    return out;
  }

  function synonymSuggestions(word, map) {
    var key = normalizeSynonymKey(word);
    if (!key || !map) return [];
    var keys = [key].concat(writingWordStemsV2(key));
    var seen = Object.create(null);
    var out = [];
    keys.forEach(function (candidateKey) {
      (map[candidateKey] || []).forEach(function (synonym) {
        var normalized = normalizeSynonymKey(synonym);
        if (!normalized || normalized === key || seen[normalized]) return;
        seen[normalized] = true;
        out.push(synonym);
      });
    });
    return out.slice(0, 48);
  }

  function replaceCurrentWordWithSynonym(synonym) {
    var tab = activeTab();
    if (!tab || !tab.model || !state.adapter || !state.adapter.editor) return;
    var editor = state.adapter.editor;
    var selection = editor.getSelection();
    var range = null;
    var original = '';
    if (selection && !isMonacoSelectionEmpty(selection)) {
      range = selection;
      original = tab.model.getValueInRange(selection);
    } else {
      var position = editor.getPosition();
      var word = position ? tab.model.getWordAtPosition(position) : null;
      if (word && word.word) {
        range = new state.monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn);
        original = word.word;
      }
    }
    var text = matchWordCase(original, synonym);
    if (!range) {
      editor.trigger('vellum-editor', 'type', { text: text });
    } else {
      editor.executeEdits('vellum-editor-synonym', [{ range: range, text: text, forceMoveMarkers: true }]);
    }
    editor.focus();
  }

  function spellingSuggestions(word, language, limit) {
    var key = normalizeWord(word);
    if (!key) return [];
    var seen = Object.create(null);
    var scored = spellingCandidateEntries(key, language).map(function (candidate) {
      var normalized = candidate.key || normalizeWord(candidate.word);
      if (!normalized || seen[normalized] || normalized === key) return null;
      seen[normalized] = true;
      var score = spellingCandidateScore(normalized, key);
      if (!score) return null;
      return Object.assign({ word: candidate.word }, score);
    }).filter(Boolean).sort(function (a, b) {
      return a.rank - b.rank || a.distance - b.distance || b.similarity - a.similarity || a.lengthDelta - b.lengthDelta || a.word.localeCompare(b.word);
    });
    return scored.slice(0, limit || 5).map(function (item) { return item.word; });
  }

  function spellingCandidateEntries(key, language) {
    var foldedKey = foldWord(key);
    if (!foldedKey) return [];
    var maxDistance = foldedKey.length > 10 ? 4 : foldedKey.length > 7 ? 3 : 2;
    var first = foldedKey.charAt(0);
    var buckets = state.writing.dictionaryBuckets[language] || Object.create(null);
    var lengthBuckets = buckets[first] || Object.create(null);
    var out = [];
    for (var length = foldedKey.length - maxDistance - 1; length <= foldedKey.length + maxDistance + 1; length++) {
      if (lengthBuckets[length]) {
        lengthBuckets[length].forEach(function (word) {
          out.push({ word: word, key: normalizeWord(word) });
        });
      }
    }
    buildDictionaryEntries(state.dictionary || []).forEach(function (entry) {
      if (Math.abs(entry.length - foldedKey.length) <= maxDistance + 1) out.push(entry);
    });
    return out;
  }

  function spellingCandidateScore(candidate, key) {
    var foldedCandidate = foldWord(candidate);
    var foldedKey = foldWord(key);
    var lengthDelta = Math.abs(foldedCandidate.length - foldedKey.length);
    var maxDistance = foldedKey.length > 10 ? 4 : foldedKey.length > 7 ? 3 : 2;
    if (lengthDelta > maxDistance + 1) return null;
    var distance = levenshteinDistance(foldedCandidate, foldedKey, maxDistance + 1);
    var similarity = bigramSimilarity(foldedCandidate, foldedKey);
    var sameStart = foldedCandidate.charAt(0) === foldedKey.charAt(0);
    var nearPrefix = levenshteinPrefix(foldedCandidate, foldedKey) <= 1;
    if (hasAdjacentTransposition(foldedCandidate, foldedKey)) {
      return { distance: 1, similarity: similarity + 0.05, lengthDelta: lengthDelta, rank: sameStart ? 0 : 1 };
    }
    if (distance <= maxDistance) {
      return { distance: distance, similarity: similarity, lengthDelta: lengthDelta, rank: sameStart ? 0 : 1 };
    }
    if ((sameStart || nearPrefix) && similarity >= 0.48) {
      return { distance: distance, similarity: similarity, lengthDelta: lengthDelta, rank: 2 };
    }
    if (foldedKey.length >= 6 && similarity >= 0.58) {
      return { distance: distance, similarity: similarity, lengthDelta: lengthDelta, rank: 3 };
    }
    return null;
  }

  function hasAdjacentTransposition(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    var mismatch = [];
    for (var i = 0; i < a.length; i++) {
      if (a.charAt(i) !== b.charAt(i)) mismatch.push(i);
      if (mismatch.length > 2) return false;
    }
    return mismatch.length === 2 &&
      mismatch[1] === mismatch[0] + 1 &&
      a.charAt(mismatch[0]) === b.charAt(mismatch[1]) &&
      a.charAt(mismatch[1]) === b.charAt(mismatch[0]);
  }

  function tabForModel(model) {
    if (!model) return null;
    return state.tabs.find(function (tab) { return tab.model === model; }) || null;
  }

  function isWritingMarker(marker) {
    return !!(marker && typeof marker.message === 'string' && marker.message.indexOf('Possible spelling issue:') === 0);
  }

  function writingWordFromMarker(model, marker) {
    var range = markerRange(marker);
    var text = '';
    try {
      text = model.getValueInRange(range);
    } catch (_) {
      text = '';
    }
    text = String(text || '').trim();
    if (text) return text;
    var match = /"([^"]+)"/.exec(marker.message || '');
    return match ? match[1] : '';
  }

  function writingSuggestionsFromMarker(marker) {
    var message = String(marker && marker.message || '');
    var match = /Suggestions:\s*(.+)$/i.exec(message);
    if (!match) return [];
    return match[1].split(',').map(function (item) {
      return item.trim();
    }).filter(Boolean).slice(0, 5);
  }

  function markerRange(marker) {
    return new state.monaco.Range(
      marker.startLineNumber,
      marker.startColumn,
      marker.endLineNumber,
      marker.endColumn
    );
  }

  function rangesIntersect(marker, range) {
    if (!range) return true;
    if (marker.endLineNumber < range.startLineNumber || marker.startLineNumber > range.endLineNumber) return false;
    if (marker.endLineNumber === range.startLineNumber && marker.endColumn < range.startColumn) return false;
    if (marker.startLineNumber === range.endLineNumber && marker.startColumn > range.endColumn) return false;
    return true;
  }

  async function writingCompletionWords(model, language, prefix) {
    var normalizedPrefix = normalizeWord(prefix);
    var out = [];
    function addWords(words, detail, maxCount) {
      var count = 0;
      (words || []).some(function (word) {
        var key = normalizeWord(word);
        if (!key) return false;
        if (normalizedPrefix && key.indexOf(normalizedPrefix) !== 0) return false;
        out.push({ word: word, detail: detail, score: completionScore(key, normalizedPrefix) });
        count++;
        return !!(maxCount && count >= maxCount);
      });
    }
    addWords(state.dictionary, 'User dictionary', 200);
    addWords(documentWords(model.getValue()), 'Document word', 200);
    if (isWritingLanguage(language) && normalizedPrefix.length >= 2) {
      var lang = normalizeWritingLanguage(state.settings.writingLanguage);
      await ensureWritingDictionary(lang).catch(function () { return Object.create(null); });
      addWords(state.writing.dictionaryLists[lang] || [], lang === 'en' ? 'English word' : 'Norwegian word', 250);
    }
    out.sort(function (a, b) {
      return a.score - b.score || a.word.length - b.word.length || a.word.localeCompare(b.word);
    });
    return out;
  }

  function completionScore(word, prefix) {
    if (!prefix) return 10;
    if (word === prefix) return 0;
    if (word.indexOf(prefix) === 0) return 1;
    return 9;
  }

  async function ensureWritingDictionary(language) {
    var lang = normalizeWritingLanguage(language);
    if (state.writing.dictionaries[lang]) return state.writing.dictionaries[lang];
    if (!state.writing.dictionaryPromises[lang]) {
      state.writing.dictionaryPromises[lang] = fetchJson('assets/dictionaries/' + lang + '-common.json.br')
        .then(function (words) {
          var list = parseDictionary(Array.isArray(words) ? words.join('\n') : '', 0);
          state.writing.dictionaryLists[lang] = list;
          state.writing.dictionaryBuckets[lang] = buildDictionaryBuckets(list);
          state.writing.dictionaries[lang] = dictionarySet(list);
          return state.writing.dictionaries[lang];
        });
    }
    return state.writing.dictionaryPromises[lang];
  }

  async function fetchJson(url) {
    var response = await fetch(url, { cache: 'force-cache' });
    if (!response.ok) throw new Error('Dictionary HTTP ' + response.status + ' for ' + url);
    var fallback = response.clone();
    try {
      return await response.json();
    } catch (error) {
      if (!/\.json\.br(?:[?#]|$)/i.test(String(url || ''))) throw error;
      try {
        return await parseBrotliJsonResponse(fallback);
      } catch (brotliError) {
        throw new Error(errorMessage(error) + ' (Brotli fallback failed: ' + errorMessage(brotliError) + ')');
      }
    }
  }

  async function parseBrotliJsonResponse(response) {
    var bytes = new Uint8Array(await response.arrayBuffer());
    if (!bytes.length) throw new Error('Empty dictionary response');
    try {
      return JSON.parse(new TextDecoder('utf-8').decode(bytes));
    } catch (_) {}
    var text = await decodeBrotliText(bytes);
    return JSON.parse(text);
  }

  async function decodeBrotliText(bytes) {
    var streamText = await tryBrotliDecompressionStream(bytes);
    if (streamText != null) return streamText;
    var mod = await loadBrotliModule();
    var decoded = mod.decompress(bytes);
    return new TextDecoder('utf-8').decode(decoded);
  }

  async function tryBrotliDecompressionStream(bytes) {
    if (typeof DecompressionStream !== 'function') return null;
    var formats = ['br', 'brotli'];
    for (var i = 0; i < formats.length; i++) {
      try {
        var stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream(formats[i]));
        var buffer = await new Response(stream).arrayBuffer();
        return new TextDecoder('utf-8').decode(buffer);
      } catch (_) {}
    }
    return null;
  }

  async function loadBrotliModule() {
    if (!brotliModulePromise) {
      var moduleUrl = new URL('brotli_wasm.js', vellumHostRootUrl()).href;
      brotliModulePromise = import(moduleUrl).then(async function (mod) {
        if (typeof mod.default === 'function') await mod.default();
        if (typeof mod.decompress !== 'function') throw new Error('Brotli module has no decompress export');
        return mod;
      });
    }
    return brotliModulePromise;
  }

  function vellumHostRootUrl() {
    try {
      var pathName = String(window.location && window.location.pathname || '');
      var match = /^(.*\/)(?:test-apps\/vellum-editor\/|_vfs\/|_vfsu\/)/.exec(pathName);
      if (match && match[1]) return window.location.origin + match[1];
    } catch (_) {}
    return new URL('../../', window.location.href).href;
  }

  function writingSummaryText(tab, issues) {
    var lang = normalizeWritingLanguage(state.settings.writingLanguage);
    var label = lang === 'en' ? 'English' : 'Norwegian';
    if (!tab) return label + ' writing help';
    if (!state.settings.spellcheck) return label + ' writing help is off';
    return label + ' writing help - ' + (issues ? issues.length : 0) + ' suggestion(s)';
  }

  function showDiff() {
    var tab = activeTab();
    if (!tab) return;
    state.diffOriginalOverride = null;
    state.diffSummaryOverride = '';
    activateSidePanel('diff');
    state.diffTabId = tab.id;
    updateDiffEditor();
  }

  function showDiffAgainstText(tab, originalText, summary) {
    if (!tab) return;
    state.diffOriginalOverride = String(originalText == null ? '' : originalText);
    state.diffSummaryOverride = summary || 'Custom comparison';
    activateSidePanel('diff');
    state.diffTabId = tab.id;
    updateDiffEditor();
  }

  async function compareActiveWithDisk() {
    var tab = activeTab();
    if (!tab || !tab.path) {
      setStatus('Active tab has no disk path to compare.', 'status-warning');
      return;
    }
    try {
      var diskText = isDocumentTab(tab) || isOdtPath(tab.path) ? (await readOdtDocument(tab.path)).html : (await readVfsText(tab.path)).text;
      showDiffAgainstText(tab, diskText, 'Current editor content compared to disk copy: ' + tab.path);
      setStatus('Comparing active file with disk.', 'status-ok');
    } catch (error) {
      recordEditorProblem('diff', tab.path, errorMessage(error), 'error', tab.id);
      setStatus('Compare with disk failed: ' + errorMessage(error), 'status-error');
    }
  }

  function compareActiveWithSaved() {
    var tab = activeTab();
    if (!tab) return;
    showDiffAgainstText(tab, tab.savedValue || '', 'Current editor content compared to last saved content.');
  }

  function closeDiffPanel() {
    closeSidePanel('diff');
    state.diffTabId = '';
    state.diffOriginalOverride = null;
    state.diffSummaryOverride = '';
    if (state.diffEditor) state.diffEditor.setModel(null);
    if (state.diffOriginalModel) {
      state.diffOriginalModel.dispose();
      state.diffOriginalModel = null;
    }
    if (state.diffModifiedModel) {
      state.diffModifiedModel.dispose();
      state.diffModifiedModel = null;
    }
  }

  function updateDiffEditor() {
    var tab = activeTab();
    if (!tab || els.diffPanel.hidden || !state.monaco) return;
    state.diffTabId = tab.id;
    if (!state.diffEditor) {
      state.diffEditor = state.monaco.editor.createDiffEditor(els.diffEditor, {
        automaticLayout: true,
        renderSideBySide: true,
        originalEditable: false,
        readOnly: false,
        minimap: { enabled: false },
        scrollBeyondLastLine: false
      });
    }
    if (state.diffOriginalModel) state.diffOriginalModel.dispose();
    var originalText = state.diffOriginalOverride != null ? state.diffOriginalOverride : (tab.savedValue || '');
    if (state.diffModifiedModel) {
      state.diffModifiedModel.dispose();
      state.diffModifiedModel = null;
    }
    var modifiedModel = tab.model;
    if (isDocumentTab(tab)) {
      modifiedModel = state.monaco.editor.createModel(
        tabContent(tab),
        'html',
        state.monaco.Uri.parse('vfs://vellum-editor-diff/modified/' + encodeURIComponent(tab.id + '-' + tab.filename))
      );
      state.diffModifiedModel = modifiedModel;
    }
    state.diffOriginalModel = state.monaco.editor.createModel(
      originalText,
      isDocumentTab(tab) ? 'html' : monacoLanguage(tab.language),
      state.monaco.Uri.parse('vfs://vellum-editor-diff/original/' + encodeURIComponent(tab.id + '-' + tab.filename))
    );
    state.diffEditor.setModel({
      original: state.diffOriginalModel,
      modified: modifiedModel
    });
    els.diffSummary.textContent = (tab.displayPath || tab.filename) + ' - ' + (state.diffSummaryOverride || 'current editor content compared to last saved content.');
    setTimeout(function () {
      if (state.diffEditor) state.diffEditor.layout();
    }, 0);
  }

  function renderPreview() {
    var tab = activeTab();
    if (!tab) return;
    activateSidePanel('preview');
    els.previewOutput.innerHTML = '';
    var value = tabContent(tab);
    if (isDocumentTab(tab)) {
      var doc = document.createElement('div');
      doc.className = 'document-editor';
      doc.innerHTML = sanitizeDocumentHtml(value);
      els.previewOutput.appendChild(doc);
    } else if (tab.language === 'html') {
      var iframe = document.createElement('iframe');
      iframe.setAttribute('sandbox', '');
      iframe.style.width = '100%';
      iframe.style.height = '100%';
      iframe.style.minHeight = '420px';
      iframe.style.border = '0';
      iframe.srcdoc = value;
      els.previewOutput.appendChild(iframe);
    } else if (tab.language === 'markdown') {
      els.previewOutput.innerHTML = renderMarkdownLite(value);
    } else {
      var pre = document.createElement('pre');
      pre.textContent = value;
      els.previewOutput.appendChild(pre);
    }
  }

  function showQuickOpen() {
    state.quickMode = 'open';
    els.quickTitle.textContent = 'Quick Open';
    els.quickPanel.hidden = false;
    els.quickInput.value = state.ui.lastQuickQuery || '';
    els.quickInput.placeholder = 'Type a file name...';
    els.quickResults.innerHTML = state.workspaceRoot ? '<div class="empty-state">Indexing workspace...</div>' : '';
    els.quickInput.focus();
    els.quickInput.select();
    (state.workspaceRoot ? ensureWorkspaceIndex() : Promise.resolve([])).then(renderQuickResults).catch(function (error) {
      els.quickResults.innerHTML = '';
      appendEmpty(els.quickResults, 'Index failed: ' + errorMessage(error));
    });
  }

  function showCommandPalette() {
    state.quickMode = 'command';
    els.quickTitle.textContent = 'Command Palette';
    els.quickPanel.hidden = false;
    els.quickInput.value = state.ui.lastCommandQuery || '';
    els.quickInput.placeholder = 'Type a command...';
    els.quickInput.focus();
    els.quickInput.select();
    renderQuickResults();
  }

  function hideQuickPanel() {
    els.quickPanel.hidden = true;
    els.quickInput.placeholder = 'Type a file name...';
  }

  function renderQuickResults() {
    if (state.quickMode === 'command') return renderCommandPaletteResults();
    var query = String(els.quickInput.value || '').trim().toLowerCase();
    state.ui.lastQuickQuery = query.slice(0, 200);
    persistUi();
    els.quickResults.innerHTML = '';
    var candidates = quickOpenCandidates();
    var results = candidates.map(function (item) {
      return Object.assign({}, item, { score: fuzzyScore(query, item.name + ' ' + relativePath(item.path) + ' ' + item.path) + quickSourceBoost(item.source) });
    }).filter(function (item) {
      return !query || item.score > 0;
    }).sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return relativePath(a.path).localeCompare(relativePath(b.path), undefined, { sensitivity: 'base' });
    }).slice(0, 80);
    if (!results.length) {
      appendEmpty(els.quickResults, query ? 'No matching files.' : (candidates.length ? 'Type to filter files.' : 'No open, recent, or workspace files.'));
      return;
    }
    results.forEach(function (item, index) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'quick-item' + (index === 0 ? ' active' : '');
      button.addEventListener('click', function () {
        hideQuickPanel();
        openEditorPath(item.path);
      });
      var strong = document.createElement('strong');
      strong.textContent = relativePath(item.path);
      var small = document.createElement('small');
      small.textContent = item.sourceLabel + ' - ' + displayLanguage(item.language) + ' - ' + item.path;
      button.appendChild(strong);
      button.appendChild(small);
      els.quickResults.appendChild(button);
    });
  }

  function renderCommandPaletteResults() {
    var query = String(els.quickInput.value || '').trim().toLowerCase();
    state.ui.lastCommandQuery = query.slice(0, 200);
    persistUi();
    els.quickResults.innerHTML = '';
    var results = state.commandList.filter(function (command) {
      return !command.hidden;
    }).map(function (command) {
      var text = command.label + ' ' + command.group + ' ' + command.id + ' ' + (command.shortcut || '');
      return Object.assign({}, command, { score: fuzzyScore(query, text) + (query && command.label.toLowerCase().indexOf(query) === 0 ? 60 : 0) });
    }).filter(function (command) {
      return !query || command.score > 0;
    }).sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return a.label.localeCompare(b.label, undefined, { sensitivity: 'base' });
    }).slice(0, 80);
    if (!results.length) {
      appendEmpty(els.quickResults, query ? 'No matching commands.' : 'Type to filter commands.');
      return;
    }
    results.forEach(function (command, index) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'quick-item' + (index === 0 ? ' active' : '');
      button.addEventListener('click', function () {
        hideQuickPanel();
        runCommand(command.id);
      });
      var strong = document.createElement('strong');
      strong.textContent = command.label;
      var small = document.createElement('small');
      small.textContent = command.group + (command.shortcut ? ' - ' + command.shortcut : '');
      button.appendChild(strong);
      button.appendChild(small);
      els.quickResults.appendChild(button);
    });
  }

  function quickOpenCandidates() {
    var seen = Object.create(null);
    var out = [];
    function push(item, source, label) {
      if (!item || !item.path) return;
      var key = tabPathKey(item.path);
      if (!key || seen[key]) return;
      seen[key] = true;
      out.push({
        path: canonicalTabPath(item.path),
        name: item.name || item.filename || basename(item.path),
        language: item.language || languageForPath(item.path),
        source: source,
        sourceLabel: label
      });
    }
    state.tabs.forEach(function (tab) { if (tab.path) push(tab, 'open', 'Open tab'); });
    state.recents.forEach(function (item) { push(item, 'recent', 'Recent'); });
    state.workspaceIndex.forEach(function (item) { push(item, 'workspace', 'Workspace'); });
    return out;
  }

  function quickSourceBoost(source) {
    if (source === 'open') return 300;
    if (source === 'recent') return 150;
    return 0;
  }

  function fuzzyScore(query, text) {
    if (!query) return 1;
    var haystack = String(text || '').toLowerCase();
    var pos = 0;
    var score = 0;
    for (var i = 0; i < query.length; i++) {
      var hit = haystack.indexOf(query.charAt(i), pos);
      if (hit < 0) return 0;
      score += hit === pos ? 12 : 3;
      pos = hit + 1;
    }
    if (haystack.indexOf(query) >= 0) score += 80;
    return score;
  }

  function onQuickKeyDown(event) {
    if (event.key === 'Escape') {
      hideQuickPanel();
      return;
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      moveQuickSelection(event.key === 'ArrowDown' ? 1 : -1);
      return;
    }
    if (event.key !== 'Enter') return;
    var active = els.quickResults.querySelector('.quick-item.active') || els.quickResults.querySelector('.quick-item');
    if (active) active.click();
  }

  function moveQuickSelection(delta) {
    var items = Array.prototype.slice.call(els.quickResults.querySelectorAll('.quick-item'));
    if (!items.length) return;
    var current = items.findIndex(function (item) { return item.classList.contains('active'); });
    var next = current < 0 ? 0 : (current + delta + items.length) % items.length;
    items.forEach(function (item) { item.classList.remove('active'); });
    items[next].classList.add('active');
    items[next].scrollIntoView({ block: 'nearest' });
  }

  function showWorkspaceSearch() {
    if (!state.workspaceRoot) {
      setStatus('Open a workspace first.', 'status-warning');
      return;
    }
    els.workspaceSearchPanel.hidden = false;
    els.workspaceSearchInput.value = state.ui.lastWorkspaceSearch || els.workspaceSearchInput.value || '';
    els.workspaceSearchInput.focus();
    updateActivityBar();
  }

  async function runWorkspaceSearch() {
    var query = String(els.workspaceSearchInput.value || '');
    if (!query) return;
    state.ui.lastWorkspaceSearch = query.slice(0, 200);
    persistUi();
    var token = ++searchAbort;
    els.workspaceSearchResults.innerHTML = '<div class="empty-state">Searching...</div>';
    try {
      var index = await ensureWorkspaceIndex();
      var results = [];
      var skipped = [];
      var searched = 0;
      for (var i = 0; i < index.length && results.length < 200; i++) {
        if (token !== searchAbort) return;
        var item = index[i];
        if (item.size > MAX_TEXT_BYTES) {
          skipped.push({ path: item.path, reason: 'larger than 1 MB' });
          continue;
        }
        try {
          var file = await readVfsText(item.path);
          searched += 1;
          collectSearchMatches(file.text, query, item, results);
        } catch (error) {
          skipped.push({ path: item.path, reason: errorMessage(error) });
        }
      }
      renderWorkspaceSearchResults(results, query, skipped, searched, index.length);
    } catch (error) {
      els.workspaceSearchResults.innerHTML = '';
      appendEmpty(els.workspaceSearchResults, 'Search failed: ' + errorMessage(error));
    }
  }

  function collectSearchMatches(text, query, item, results) {
    var lowerQuery = query.toLowerCase();
    var lines = String(text || '').split(/\r\n|\r|\n/);
    var offset = 0;
    for (var i = 0; i < lines.length && results.length < 200; i++) {
      var line = lines[i];
      var hit = line.toLowerCase().indexOf(lowerQuery);
      if (hit >= 0) {
        results.push({
          path: item.path,
          name: item.name,
          language: item.language,
          line: i + 1,
          text: line.trim(),
          start: offset + hit,
          end: offset + hit + query.length
        });
      }
      offset += line.length + 1;
    }
  }

  function renderWorkspaceSearchResults(results, query, skipped, searched, total) {
    els.workspaceSearchResults.innerHTML = '';
    var summary = document.createElement('div');
    summary.className = 'search-summary';
    summary.textContent = (searched || 0) + ' file(s) searched, ' + ((skipped && skipped.length) || 0) + ' skipped, ' + results.length + ' match(es)' + (total ? ' / ' + total + ' indexed' : '') + '.';
    els.workspaceSearchResults.appendChild(summary);
    if (!results.length) {
      appendEmpty(els.workspaceSearchResults, 'No matches for "' + query + '".');
      if (skipped && skipped.length) appendEmpty(els.workspaceSearchResults, skipped.length + ' file(s) skipped: binary, unavailable, or too large.');
      return;
    }
    var grouped = groupSearchHits(results);
    Object.keys(grouped).forEach(function (path) {
      var header = document.createElement('div');
      header.className = 'search-file-header';
      header.textContent = relativePath(path) + ' (' + grouped[path].length + ')';
      els.workspaceSearchResults.appendChild(header);
      grouped[path].forEach(function (hit) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'quick-item';
      button.addEventListener('click', function () {
        openEditorPath(hit.path, { selection: { start: hit.start, end: hit.end } });
      });
      var strong = document.createElement('strong');
      strong.textContent = relativePath(hit.path) + ':' + hit.line;
      var small = document.createElement('small');
      small.textContent = displayLanguage(hit.language || languageForPath(hit.path)) + ' - ' + (hit.text || hit.path);
      button.appendChild(strong);
      button.appendChild(small);
      els.workspaceSearchResults.appendChild(button);
      });
    });
    if (skipped && skipped.length) appendEmpty(els.workspaceSearchResults, skipped.length + ' file(s) skipped: binary, unavailable, or too large.');
  }

  function groupSearchHits(results) {
    return results.reduce(function (acc, hit) {
      if (!acc[hit.path]) acc[hit.path] = [];
      acc[hit.path].push(hit);
      return acc;
    }, Object.create(null));
  }

  async function ensureWorkspaceIndex() {
    if (state.workspaceIndex.length) return state.workspaceIndex;
    if (!state.workspaceRoot) return [];
    var out = [];
    await indexDir(state.workspaceRoot, out, 0, Object.create(null));
    state.workspaceIndex = out;
    return out;
  }

  async function indexDir(path, out, depth, visited) {
    if (out.length >= MAX_INDEX_FILES || depth > 12) return;
    var key = comparableVfsPath(path);
    if (!key || visited[key]) return;
    visited[key] = true;
    var entries = state.treeCache[path];
    if (!entries) {
      await loadDir(path);
      entries = state.treeCache[path] || [];
    }
    for (var i = 0; i < entries.length && out.length < MAX_INDEX_FILES; i++) {
      var entry = entries[i];
      if (entry.isDir) {
        await indexDir(entry.path, out, depth + 1, visited);
      } else if (isTextPath(entry.path) && !isOdtPath(entry.path)) {
        out.push({
          path: entry.path,
          name: entry.name,
          size: entry.size || 0,
          language: languageForPath(entry.path, entry.mimeType)
        });
      }
    }
  }

  function showFindPanel(replace) {
    if (isDocumentTab(activeTab())) {
      els.findPanel.hidden = false;
      if (replace) els.replaceInput.hidden = false;
      els.findInput.focus();
      els.findInput.select();
      return;
    }
    if (replace) {
      runEditorAction('editor.action.startFindReplaceAction');
      return;
    }
    runEditorAction('actions.find');
  }

  function findFromPanel(direction) {
    var tab = activeTab();
    if (isDocumentTab(tab)) {
      findInDocumentFromPanel(direction);
      return;
    }
    if (!tab || !tab.model) return;
    var query = els.findInput.value;
    if (!query) return;
    var value = tab.model.getValue();
    var selection = state.adapter.getSelectionOffsets();
    var haystack = els.findCaseToggle.checked ? value : value.toLowerCase();
    var needle = els.findCaseToggle.checked ? query : query.toLowerCase();
    var start = direction < 0 ? Math.max(0, selection.start - 1) : selection.end;
    var hit = direction < 0 ? haystack.lastIndexOf(needle, start) : haystack.indexOf(needle, start);
    if (hit < 0 && direction > 0) hit = haystack.indexOf(needle, 0);
    if (hit < 0 && direction < 0) hit = haystack.lastIndexOf(needle);
    if (hit >= 0) {
      recordNavigationLocation(tab);
      state.adapter.setSelectionOffsets(hit, hit + query.length);
    }
  }

  function replaceFromPanel() {
    var tab = activeTab();
    if (isDocumentTab(tab)) {
      replaceDocumentFindMatch();
      return;
    }
    var selection = state.adapter.getSelectionOffsets();
    if (!tab || !tab.model) return;
    var value = tab.model.getValue();
    var selected = value.slice(selection.start, selection.end);
    var query = els.findInput.value;
    if (!query) return;
    var matches = els.findCaseToggle.checked ? selected === query : selected.toLowerCase() === query.toLowerCase();
    if (matches) {
      replaceRange(selection.start, selection.end, els.replaceInput.value);
    }
    findFromPanel(1);
  }

  function replaceAllFromPanel() {
    var tab = activeTab();
    if (isDocumentTab(tab)) {
      replaceAllDocumentFindMatches();
      return;
    }
    if (!tab || !tab.model) return;
    var query = els.findInput.value;
    if (!query) return;
    var flags = els.findCaseToggle.checked ? 'g' : 'gi';
    var re = new RegExp(escapeRegex(query), flags);
    tab.model.setValue(tab.model.getValue().replace(re, els.replaceInput.value));
  }

  function replaceRange(start, end, text) {
    var tab = activeTab();
    if (!tab || isDocumentTab(tab) || !tab.model) return;
    var model = tab.model;
    var s = model.getPositionAt(start);
    var e = model.getPositionAt(end);
    model.pushEditOperations([], [{
      range: new state.monaco.Range(s.lineNumber, s.column, e.lineNumber, e.column),
      text: text
    }], function () { return null; });
  }

  function findInDocumentFromPanel(direction) {
    var tab = activeTab();
    if (!isDocumentTab(tab) || !els.documentEditor) return;
    var query = els.findInput.value || '';
    if (!query) {
      clearDocumentFindHighlights();
      return;
    }
    var matches = markDocumentFindMatches(query, !!els.findCaseToggle.checked);
    if (!matches.length) {
      setStatus('No document matches.', 'status-warning');
      return;
    }
    tab.documentFind = tab.documentFind || createDocumentFindState();
    var current = Number(tab.documentFind.currentIndex);
    current = Number.isFinite(current) ? current : -1;
    current += direction < 0 ? -1 : 1;
    if (current < 0) current = matches.length - 1;
    if (current >= matches.length) current = 0;
    tab.documentFind.currentIndex = current;
    matches.forEach(function (node, index) { node.classList.toggle('active', index === current); });
    matches[current].scrollIntoView({ block: 'center' });
    placeCaretInElement(matches[current]);
    setStatus('Document match ' + (current + 1) + ' of ' + matches.length + '.', 'status-ok');
  }

  function markDocumentFindMatches(query, caseSensitive) {
    clearDocumentFindHighlights();
    var flags = caseSensitive ? 'g' : 'gi';
    var re = new RegExp(escapeRegex(query), flags);
    var textNodes = documentTextNodes(els.documentEditor).filter(function (node) {
      re.lastIndex = 0;
      return node.nodeValue && re.test(node.nodeValue);
    });
    textNodes.forEach(function (node) {
      var parent = node.parentNode;
      var text = node.nodeValue;
      re.lastIndex = 0;
      var frag = document.createDocumentFragment();
      var last = 0;
      var match;
      while ((match = re.exec(text))) {
        if (match.index > last) frag.appendChild(document.createTextNode(text.slice(last, match.index)));
        var span = document.createElement('span');
        span.className = 'doc-find-highlight';
        span.textContent = match[0];
        frag.appendChild(span);
        last = match.index + match[0].length;
        if (match[0].length === 0) re.lastIndex++;
      }
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      parent.replaceChild(frag, node);
    });
    return Array.prototype.slice.call(els.documentEditor.querySelectorAll('.doc-find-highlight'));
  }

  function clearDocumentFindHighlights() {
    if (!els.documentEditor) return;
    Array.prototype.slice.call(els.documentEditor.querySelectorAll('.doc-find-highlight')).forEach(function (span) {
      var parent = span.parentNode;
      if (!parent) return;
      parent.replaceChild(document.createTextNode(span.textContent || ''), span);
      parent.normalize();
    });
  }

  function documentTextNodes(root) {
    var out = [];
    if (!root) return out;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var parent = node.parentElement;
        if (!parent || closestElement(parent, '.doc-footnotes')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var node;
    while ((node = walker.nextNode())) out.push(node);
    return out;
  }

  function replaceDocumentFindMatch() {
    var active = els.documentEditor && els.documentEditor.querySelector('.doc-find-highlight.active');
    if (!active) {
      findInDocumentFromPanel(1);
      active = els.documentEditor && els.documentEditor.querySelector('.doc-find-highlight.active');
    }
    if (!active) return;
    documentContentTransaction(function () {
      active.replaceWith(document.createTextNode(els.replaceInput.value || ''));
    }, 'Document match replaced.');
    findInDocumentFromPanel(1);
  }

  function replaceAllDocumentFindMatches() {
    var query = els.findInput.value || '';
    if (!query || !els.documentEditor) return;
    var re = new RegExp(escapeRegex(query), els.findCaseToggle.checked ? 'g' : 'gi');
    documentContentTransaction(function () {
      clearDocumentFindHighlights();
      documentTextNodes(els.documentEditor).forEach(function (node) {
        node.nodeValue = (node.nodeValue || '').replace(re, els.replaceInput.value || '');
      });
    }, 'Document matches replaced.');
  }

  function registerEditorCommand(id, label, run, options) {
    if (!id || typeof run !== 'function') return;
    var command = Object.assign({
      id: id,
      label: label || id,
      shortcut: '',
      group: 'General',
      hidden: false
    }, options || {}, { run: run });
    state.commands[id] = command;
    state.commandList = state.commandList.filter(function (item) { return item.id !== id; });
    state.commandList.push(command);
  }

  function registerEditorCommands() {
    state.commands = Object.create(null);
    state.commandList = [];
    registerEditorCommand('newFile', 'New File', newFilePrompt, { shortcut: 'Ctrl+N', group: 'File' });
    registerEditorCommand('newOdtDocument', 'New ODT Document', newOdtDocument, { group: 'File' });
    registerEditorCommand('open', 'Open File', openFileDialog, { shortcut: 'Ctrl+O', group: 'File' });
    registerEditorCommand('openPath', 'Open Path', openPathPrompt, { group: 'File' });
    registerEditorCommand('save', 'Save', saveActive, { shortcut: 'Ctrl+S', group: 'File' });
    registerEditorCommand('saveAs', 'Save As', saveActiveAs, { shortcut: 'Ctrl+Shift+S', group: 'File' });
    registerEditorCommand('saveAll', 'Save All', saveAll, { shortcut: 'Ctrl+Alt+S', group: 'File' });
    registerEditorCommand('closeTab', 'Close Tab', closeActiveTab, { shortcut: 'Ctrl+W', group: 'File' });
    registerEditorCommand('closeOthers', 'Close Other Tabs', closeOtherTabs, { group: 'File' });
    registerEditorCommand('download', 'Download Copy', downloadActiveCopy, { group: 'File' });
    registerEditorCommand('revertSaved', 'Revert Active Tab', revertActiveToSaved, { group: 'File' });
    registerEditorCommand('copyPath', 'Copy Active Path', copyActivePath, { group: 'File' });
    registerEditorCommand('openMainWorkspace', 'Open Main Workspace', openMainWorkspace, { group: 'Workspace' });
    registerEditorCommand('openRemoteWorkspace', 'Open Remote Workspace', openRemoteWorkspace, { group: 'Workspace' });
    registerEditorCommand('openAppProject', 'Open App Project', openAppProjectWorkspace, { group: 'Workspace' });
    registerEditorCommand('openWorkspace', 'Open Workspace', openWorkspacePrompt, { group: 'Workspace' });
    registerEditorCommand('refreshWorkspace', 'Refresh Workspace', refreshWorkspace, { group: 'Workspace' });
    registerEditorCommand('refreshBranch', 'Refresh Branch', refreshSelectedBranch, { group: 'Workspace' });
    registerEditorCommand('newFolder', 'New Folder', newFolderPrompt, { group: 'Workspace' });
    registerEditorCommand('renameFile', 'Rename File', function () { renameFileEntry(state.selectedTreeEntry || activeTabAsEntry()); }, { group: 'Workspace' });
    registerEditorCommand('deleteFile', 'Delete File', function () { deleteFileEntry(state.selectedTreeEntry || activeTabAsEntry()); }, { group: 'Workspace' });
    registerEditorCommand('revealActiveFile', 'Reveal Active File', revealActiveFileInTree, { group: 'Workspace' });
    registerEditorCommand('collapseAll', 'Collapse All', collapseWorkspaceTree, { group: 'Workspace' });
    registerEditorCommand('projectOverview', 'Project Overview', showProjectOverview, { group: 'Project' });
    registerEditorCommand('validateProject', 'Validate Project', validateProject, { group: 'Project' });
    registerEditorCommand('openProjectManifest', 'Open Manifest', openProjectManifest, { group: 'Project' });
    registerEditorCommand('refreshProject', 'Refresh Project', refreshProject, { group: 'Project' });
    registerEditorCommand('syncPackageFiles', 'Sync package.files', syncPackageFiles, { group: 'Project' });
    registerEditorCommand('openAppEntry', 'Open App Entry', openProjectAppEntry, { group: 'Project' });
    registerEditorCommand('previewAppEntry', 'Preview App Entry', previewProjectAppEntry, { group: 'Project' });
    registerEditorCommand('bumpProjectVersion', 'Bump Project Version', bumpProjectVersion, { group: 'Project' });
    registerEditorCommand('updateCatalogVersion', 'Update Catalog Version From Manifest', updateCatalogVersionsFromManifest, { group: 'Project' });
    registerEditorCommand('toggleSidebar', 'Toggle Sidebar', toggleSidebar, { group: 'View' });
    registerEditorCommand('quickOpen', 'Quick Open', showQuickOpen, { shortcut: 'Ctrl+P', group: 'Navigate' });
    registerEditorCommand('commandPalette', 'Command Palette', showCommandPalette, { shortcut: 'Ctrl+Shift+P / F1', group: 'Navigate' });
    registerEditorCommand('searchWorkspace', 'Search Workspace', showWorkspaceSearch, { shortcut: 'Ctrl+Shift+F', group: 'Search' });
    registerEditorCommand('formatJson', 'Format JSON', formatJson, { group: 'Tools' });
    registerEditorCommand('formatDocument', 'Format Document', formatDocument, { group: 'Tools' });
    registerEditorCommand('validate', 'Validate', validateActive, { group: 'Tools' });
    registerEditorCommand('validateWorkspaceManifest', 'Validate Workspace Manifest', validateWorkspaceManifest, { group: 'Tools' });
    registerEditorCommand('problems', 'Problems', showProblemsPanel, { group: 'Tools' });
    registerEditorCommand('writing', 'Writing', showWritingPanel, { group: 'Tools' });
    registerEditorCommand('synonyms', 'Synonyms for Selection', showSynonymsForSelection, { group: 'Tools' });
    registerEditorCommand('diff', 'Diff', showDiff, { group: 'Tools' });
    registerEditorCommand('compareSaved', 'Compare With Saved', compareActiveWithSaved, { group: 'Tools' });
    registerEditorCommand('compareDisk', 'Compare With Disk', compareActiveWithDisk, { group: 'Tools' });
    registerEditorCommand('preview', 'Preview', renderPreview, { group: 'Tools' });
    registerEditorCommand('settings', 'Settings', function () { showSidePanel('settings'); }, { group: 'View' });
    registerEditorCommand('shortcuts', 'Keyboard Shortcuts', showShortcuts, { group: 'Help' });
    registerEditorCommand('about', 'About VellumOS Editor', showAbout, { group: 'Help' });
    registerEditorCommand('gotoLine', 'Go To Line', gotoLinePrompt, { shortcut: 'Ctrl+G', group: 'Navigate' });
    registerEditorCommand('trimWhitespace', 'Trim Trailing Whitespace', trimTrailingWhitespace, { group: 'Edit' });
    registerEditorCommand('sortLines', 'Sort Selected Lines', sortSelectedLines, { group: 'Edit' });
    registerEditorCommand('find', 'Find', function () { showFindPanel(false); }, { shortcut: 'Ctrl+F', group: 'Search' });
    registerEditorCommand('findReplace', 'Find/Replace', function () { showFindPanel(true); }, { shortcut: 'Ctrl+H', group: 'Search' });
    registerEditorCommand('suggestions', 'Suggestions', function () { if (!isDocumentTab(activeTab())) runEditorAction('editor.action.triggerSuggest'); }, { shortcut: 'Ctrl+Space', group: 'Edit' });
    registerEditorCommand('undo', 'Undo', function () { isDocumentTab(activeTab()) ? undoDocumentHistory() : runEditorAction('undo'); }, { shortcut: 'Ctrl+Z', group: 'Edit' });
    registerEditorCommand('redo', 'Redo', function () { isDocumentTab(activeTab()) ? redoDocumentHistory() : runEditorAction('redo'); }, { shortcut: 'Ctrl+Y', group: 'Edit' });
    registerEditorCommand('cut', 'Cut', function () { focusActiveEditingSurface(); document.execCommand('cut'); }, { shortcut: 'Ctrl+X', group: 'Edit' });
    registerEditorCommand('copy', 'Copy', function () { focusActiveEditingSurface(); document.execCommand('copy'); }, { shortcut: 'Ctrl+C', group: 'Edit' });
    registerEditorCommand('paste', 'Paste', function () { focusActiveEditingSurface(); document.execCommand('paste'); }, { shortcut: 'Ctrl+V', group: 'Edit' });
    registerEditorCommand('selectAll', 'Select All', function () { isDocumentTab(activeTab()) ? execDocumentCommand('selectAll') : runEditorAction('editor.action.selectAll'); }, { shortcut: 'Ctrl+A', group: 'Edit' });
  }

  function runCommand(command) {
    var action = state.commands[command];
    if (!action || typeof action.run !== 'function') return;
    try {
      var result = action.run();
      if (result && typeof result.catch === 'function') {
        result.catch(function (error) {
          setStatus(action.label + ' failed: ' + errorMessage(error), 'status-error');
        });
      }
    } catch (error) {
      setStatus(action.label + ' failed: ' + errorMessage(error), 'status-error');
    }
  }

  function onDocumentKeyDown(event) {
    if (event.key === 'F1') {
      event.preventDefault();
      showCommandPalette();
      return;
    }
    if (event.key === 'Escape') {
      closeMenus();
      if (els.pathModal && !els.pathModal.hidden) {
        event.preventDefault();
        resolvePathModal(false);
        return;
      }
      if (els.confirmModal && !els.confirmModal.hidden) {
        event.preventDefault();
        resolveConfirmModal(false);
        return;
      }
      if (els.conflictModal && !els.conflictModal.hidden) {
        event.preventDefault();
        resolveConflictModal('cancel');
        return;
      }
      hideSynonymPopup();
      hideQuickPanel();
      els.workspaceSearchPanel.hidden = true;
      updateActivityBar();
      return;
    }
    if (event.altKey && !event.ctrlKey && !event.metaKey && event.key === 'ArrowLeft') {
      event.preventDefault();
      navigateHistory(-1);
      return;
    }
    if (event.altKey && !event.ctrlKey && !event.metaKey && event.key === 'ArrowRight') {
      event.preventDefault();
      navigateHistory(1);
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key === 'Tab') {
      event.preventDefault();
      activateAdjacentTab(event.shiftKey ? -1 : 1);
      return;
    }
    if (!event.ctrlKey && !event.metaKey) return;
    var key = event.key.toLowerCase();
    if (key === 'p' && event.shiftKey) {
      event.preventDefault();
      showCommandPalette();
    } else if (key === 's' && event.shiftKey) {
      event.preventDefault();
      saveActiveAs();
    } else if (key === 's' && event.altKey) {
      event.preventDefault();
      saveAll();
    } else if (key === 's') {
      event.preventDefault();
      saveActive();
    } else if (key === 'o') {
      event.preventDefault();
      openFileDialog();
    } else if (key === 'n') {
      event.preventDefault();
      newFilePrompt();
    } else if (key === 'w') {
      event.preventDefault();
      closeActiveTab();
    } else if (key === 'p') {
      event.preventDefault();
      showQuickOpen();
    } else if (key === 'f' && event.shiftKey) {
      event.preventDefault();
      showWorkspaceSearch();
    } else if (key === ' ') {
      event.preventDefault();
      if (!isDocumentTab(activeTab())) runEditorAction('editor.action.triggerSuggest');
    } else if (key === 'g') {
      event.preventDefault();
      gotoLinePrompt();
    }
  }

  function runEditorAction(id) {
    if (!state.adapter) return Promise.resolve();
    if (isDocumentTab(activeTab())) return Promise.resolve();
    return state.adapter.runAction(id).catch(function () {
      state.adapter.editor.trigger('vellum-editor', id, null);
    });
  }

  function focusActiveEditingSurface() {
    if (isDocumentTab(activeTab()) && els.documentEditor) els.documentEditor.focus();
    else if (state.adapter) state.adapter.focus();
  }

  function copyActivePath() {
    var tab = activeTab();
    if (!tab || !tab.path) return;
    copyPath(tab.path);
  }

  function copyPath(path) {
    if (!path) return;
    if (sdk && sdk.clipboard && sdk.clipboard.writeText) {
      sdk.clipboard.writeText(path).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(path).catch(function () {});
    }
    setStatus('Path copied.', 'status-ok');
  }

  async function closeOtherTabs() {
    var active = activeTab();
    if (!active) return;
    var others = state.tabs.filter(function (tab) { return tab.id !== active.id; });
    var dirty = others.filter(function (tab) { return tab.dirty; }).length;
    if (dirty) {
      var confirmed = await showConfirmModal({
        title: 'Close Other Tabs',
        message: 'Close ' + dirty + ' dirty tab(s) without saving?',
        okLabel: 'Close Tabs',
        danger: true
      });
      if (!confirmed) return;
    }
    others.forEach(function (tab) {
      if (tab.disposable) tab.disposable.dispose();
      if (tab.model && typeof tab.model.dispose === 'function') tab.model.dispose();
      clearDraft(tab);
    });
    state.tabs = [active];
    renderTabs();
    updateAllUi();
    persistSessionSoon();
  }

  async function gotoLinePrompt() {
    var tab = activeTab();
    if (!tab) return;
    if (isDocumentTab(tab)) {
      setStatus('Go To Line is for code/text tabs.', 'status-warning');
      return;
    }
    var value = await showInputModal({
      title: 'Go To Line',
      message: 'Line number',
      value: String(state.adapter.getCursor().line || 1),
      okLabel: 'Go'
    });
    if (value == null) return;
    var line = Math.max(1, Number(value) || 1);
    recordNavigationLocation(tab);
    state.adapter.editor.setPosition({ lineNumber: line, column: 1 });
    state.adapter.editor.revealLineInCenter(line);
    state.adapter.focus();
  }

  function trimTrailingWhitespace() {
    var tab = activeTab();
    if (!tab || isDocumentTab(tab) || !tab.model) return;
    tab.model.setValue(tab.model.getValue().replace(/[ \t]+$/gm, ''));
    setStatus('Trailing whitespace trimmed.', 'status-ok');
  }

  function sortSelectedLines() {
    var tab = activeTab();
    if (!tab || isDocumentTab(tab) || !tab.model) return;
    var selection = state.adapter.editor.getSelection();
    if (!selection) return;
    var model = tab.model;
    var startLine = selection.startLineNumber;
    var endLine = selection.endLineNumber;
    var lines = [];
    for (var line = startLine; line <= endLine; line++) lines.push(model.getLineContent(line));
    lines.sort(function (a, b) { return a.localeCompare(b); });
    var range = new state.monaco.Range(startLine, 1, endLine, model.getLineMaxColumn(endLine));
    model.pushEditOperations([], [{ range: range, text: lines.join('\n') }], function () { return null; });
  }

  function showShortcuts() {
    window.alert('VellumOS Editor ' + APP_VERSION + ' shortcuts\n\nCtrl+N: New file\nCtrl+O: Open file\nCtrl+S: Save\nCtrl+Shift+S: Save As\nCtrl+Alt+S: Save All\nCtrl+W: Close tab\nCtrl+P: Quick Open\nCtrl+Shift+P / F1: Command Palette\nCtrl+Shift+F: Search Workspace\nCtrl+Tab / Ctrl+Shift+Tab: Next/previous tab\nAlt+Left / Alt+Right: Navigate locations\nCtrl+F: Monaco Find\nCtrl+H: Monaco Replace\nCtrl+G: Go To Line\nCtrl+Space: Suggestions');
  }

  function showAbout() {
    window.alert('VellumOS Editor ' + APP_VERSION + '\n\nMonaco workspace editor for main:/ and remote:/ VellumOS storage, with workspace filters, project tools, search, problems panel and local offline writing help.\nMonaco and the writing dictionaries are vendored locally in the app package.');
  }

  function updateAllUi() {
    var tab = activeTab();
    document.body.classList.toggle('dirty', hasDirtyTabs());
    if (els.rootBadge) {
      els.rootBadge.textContent = state.workspaceRoot ? (mountLabelForPath(state.workspaceRoot) + ' ' + state.workspaceRoot) : 'No workspace';
      els.rootBadge.title = state.workspaceRoot || 'No workspace';
    }
    els.pathLabel.textContent = tab ? (tab.displayPath || tab.path || tab.filename) : 'No file selected';
    var docMode = isDocumentTab(tab);
    if (els.languageSelect) {
      els.languageSelect.value = tab && !docMode ? tab.language : 'plaintext';
      els.languageSelect.disabled = docMode;
      var langControl = els.languageSelect.closest('.status-control');
      if (langControl) langControl.hidden = docMode;
    }
    els.autosaveToggle.checked = !!state.settings.autosave;
    renderWorkspace();
    updateStatusMeta();
    updateProblemsPanel();
    updateWritingPanel();
    updateActivityBar();
    setTitle();
  }

  function updateStatusMeta() {
    var tab = activeTab();
    if (!tab) {
      els.metaText.textContent = 'No file';
      updateSaveStatus(null);
      updateSchemaStatus(null);
      return;
    }
    var cursor = isDocumentTab(tab) ? { line: 1, column: 1 } : (state.adapter ? state.adapter.getCursor() : { line: 1, column: 1 });
    var chars = isDocumentTab(tab) ? stripHtmlText(tabContent(tab)).length : (tab.model ? tab.model.getValueLength() : 0);
    var dirtyCount = state.tabs.filter(function (item) { return item.dirty; }).length;
    var diagnostics = diagnosticsCount(tab);
    var allDiagnostics = collectProblems().length;
    var writingCount = tab.writingIssues ? tab.writingIssues.length : 0;
    var parts = [
      state.workspaceRoot ? 'Workspace ' + state.workspaceRoot : '',
      tab.path ? mountLabelForPath(tab.path) : (tab.source || 'untitled'),
      isDocumentTab(tab) ? 'ODT document' : ('Ln ' + cursor.line + ', Col ' + cursor.column),
      chars + ' chars'
    ].filter(Boolean);
    if (dirtyCount) parts.push(dirtyCount + ' dirty');
    if (allDiagnostics) parts.push(allDiagnostics + ' problems');
    if (diagnostics && allDiagnostics !== diagnostics) parts.push(diagnostics + ' active');
    if (isWritingTab(tab) && state.settings.spellcheck) parts.push(writingCount + ' writing');
    parts.push(profileLabel() + '/' + writingLanguageLabel(normalizeWritingLanguage(state.settings.writingLanguage)));
    els.metaText.textContent = parts.join(' - ');
    updateSaveStatus(tab);
    updateSchemaStatus(tab);
  }

  function updateSaveStatus(tab) {
    if (!els.saveStatusText) return;
    if (!tab) {
      els.saveStatusText.textContent = 'No file';
      els.saveStatusText.className = 'save-status';
      return;
    }
    var cls = 'save-status';
    var text = 'Saved';
    if (tab.error) {
      text = 'Save failed';
      cls += ' status-error';
    } else if (tab.dirty) {
      text = tab.path ? 'Dirty' : 'Unsaved';
      cls += ' status-warning';
      if (state.drafts[draftKey(tab)]) text += ' / draft';
    } else if (tab.lastSaveAt) {
      text = 'Saved ' + formatClockTime(tab.lastSaveAt);
      cls += ' status-ok';
    } else if (tab.lastReadAt) {
      text = 'Opened ' + formatClockTime(tab.lastReadAt);
      cls += ' status-ok';
    }
    if (state.lastAutosaveAt && tab.dirty === false && state.settings.autosave) {
      text += ' / autosave ' + formatClockTime(state.lastAutosaveAt);
    }
    els.saveStatusText.textContent = text;
    els.saveStatusText.className = cls;
  }

  function updateSchemaStatus(tab) {
    if (!els.schemaStatusText) return;
    if (!tab || !isManifestPath(tab.path || tab.filename)) {
      els.schemaStatusText.textContent = '';
      els.schemaStatusText.className = 'schema-status';
      return;
    }
    var count = diagnosticsCount(tab);
    els.schemaStatusText.textContent = count ? ('Schema ' + count) : 'Schema OK';
    els.schemaStatusText.className = 'schema-status ' + (count ? 'status-warning' : 'status-ok');
  }

  function formatClockTime(value) {
    var time = Number(value) || 0;
    if (!time) return '';
    try {
      return new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (_) {
      return '';
    }
  }

  function setStatus(text, className) {
    els.statusText.textContent = text || '';
    els.statusText.className = className || '';
  }

  function setTitle() {
    var tab = activeTab();
    var dirty = hasDirtyTabs() ? '* ' : '';
    var title = 'VellumOS Editor - ' + dirty + (tab ? tab.filename : 'No file');
    document.title = title;
    if (sdk && sdk.window && sdk.window.setTitle) {
      sdk.window.setTitle(title).catch(function () {});
    }
  }

  function activeTab() {
    return state.tabs.find(function (tab) { return tab.id === state.activeTabId; }) || null;
  }

  function activeTabAsEntry() {
    var tab = activeTab();
    if (!tab || !tab.path) return null;
    return {
      name: tab.filename || basename(tab.path),
      path: tab.path,
      isDir: false,
      mimeType: tab.mimeType || MIME_BY_LANG[tab.language] || 'text/plain'
    };
  }

  function hasDirtyTabs() {
    return state.tabs.some(function (tab) { return tab.dirty; });
  }

  function saveDraft(tab) {
    if (!tab) return;
    var key = draftKey(tab);
    state.drafts[key] = {
      path: tab.path,
      filename: tab.filename,
      language: tab.language,
      editorKind: tab.editorKind || 'code',
      mimeType: tab.mimeType || '',
      documentWarnings: tab.documentWarnings || [],
      documentSettings: isDocumentTab(tab) ? normalizeDocumentSettings(tab.documentSettings) : null,
      savedDocumentSettings: isDocumentTab(tab) ? normalizeDocumentSettings(tab.savedDocumentSettings) : null,
      documentStyles: isDocumentTab(tab) ? normalizeDocumentStyles(tab.documentStyles) : null,
      savedDocumentStyles: isDocumentTab(tab) ? normalizeDocumentStyles(tab.savedDocumentStyles) : null,
      documentComments: isDocumentTab(tab) ? normalizeDocumentComments(tab.documentComments) : [],
      savedDocumentComments: isDocumentTab(tab) ? normalizeDocumentComments(tab.savedDocumentComments) : [],
      content: tabContent(tab),
      updatedAt: Date.now()
    };
    renderDrafts();
    persistDraftsSoon();
  }

  function clearDraft(tab) {
    if (!tab) return;
    delete state.drafts[draftKey(tab)];
    renderDrafts();
    persistDraftsSoon();
  }

  function draftKey(tab) {
    return tab.path || tab.id;
  }

  function persistWorkspace() {
    state.expanded = sanitizeExpandedState(state.workspaceRoot, state.expanded);
    storageSet(KEYS.workspace, {
      root: state.workspaceRoot,
      expanded: state.expanded
    });
  }

  function persistUi() {
    storageSet(KEYS.ui, {
      treeFilter: state.ui.treeFilter || '',
      treeType: normalizeTreeType(state.ui.treeType),
      problemsOpen: !!state.ui.problemsOpen,
      lastWorkspaceSearch: state.ui.lastWorkspaceSearch || '',
      lastQuickQuery: state.ui.lastQuickQuery || '',
      lastCommandQuery: state.ui.lastCommandQuery || '',
      sidebarHidden: !!state.ui.sidebarHidden,
      activeSidePanel: state.ui.activeSidePanel || '',
      projectValidationCache: sanitizeProjectValidationCache(state.ui.projectValidationCache),
      projectSyncFilter: normalizeProjectSyncFilter(state.ui.projectSyncFilter),
      documentObjectLockRatio: state.ui.documentObjectLockRatio !== false
    });
  }

  function persistWritingState() {
    storageSet(KEYS.writing, {
      panelOpen: !!state.writing.panelOpen
    });
  }

  function persistIgnoredDocuments() {
    storageSet(KEYS.ignored, {
      documents: state.ignored.documents || Object.create(null)
    });
  }

  function persistDraftsSoon() {
    clearTimeout(saveSessionTimer);
    saveSessionTimer = setTimeout(function () {
      storageSet(KEYS.drafts, state.drafts);
      persistTabs();
    }, 250);
  }

  function persistSessionSoon() {
    clearTimeout(saveSessionTimer);
    saveSessionTimer = setTimeout(function () {
      persistWorkspace();
      persistTabs();
    }, 300);
  }

  function persistTabs() {
    state.tabs.forEach(function (tab) {
      if (state.adapter && tab.id === state.activeTabId) {
        if (isDocumentTab(tab)) {
          syncActiveDocumentTab();
          tab.scroll = els.documentHost ? { top: els.documentHost.scrollTop, left: els.documentHost.scrollLeft } : tab.scroll;
        } else {
          tab.viewState = state.adapter.editor.saveViewState();
          tab.scroll = state.adapter.getScroll();
        }
      }
    });
    storageSet(KEYS.tabs, {
      activeTabId: state.activeTabId,
      tabs: state.tabs.map(function (tab) {
        return {
          id: tab.id,
          source: tab.source,
          path: tab.path,
          filename: tab.filename,
          displayPath: tab.displayPath,
          editorKind: tab.editorKind || 'code',
          mimeType: tab.mimeType,
          language: tab.language,
          dirty: tab.dirty,
          error: tab.error || '',
          loadError: tab.loadError || '',
          lastReadAt: tab.lastReadAt || 0,
          lastSaveAt: tab.lastSaveAt || 0,
          content: tab.dirty || !tab.path ? tabContent(tab) : '',
          savedValue: tab.savedValue,
          documentWarnings: tab.documentWarnings || [],
          documentSettings: isDocumentTab(tab) ? normalizeDocumentSettings(tab.documentSettings) : null,
          savedDocumentSettings: isDocumentTab(tab) ? normalizeDocumentSettings(tab.savedDocumentSettings) : null,
          documentStyles: isDocumentTab(tab) ? normalizeDocumentStyles(tab.documentStyles) : null,
          savedDocumentStyles: isDocumentTab(tab) ? normalizeDocumentStyles(tab.savedDocumentStyles) : null,
          documentComments: isDocumentTab(tab) ? normalizeDocumentComments(tab.documentComments) : [],
          savedDocumentComments: isDocumentTab(tab) ? normalizeDocumentComments(tab.savedDocumentComments) : [],
          documentWarningAcknowledged: !!tab.documentWarningAcknowledged,
          viewState: tab.viewState,
          scroll: tab.scroll
        };
      })
    });
  }

  function showCloseModal() {
    state.pendingClose = true;
    var dirtyCount = state.tabs.filter(function (tab) { return tab.dirty; }).length;
    els.closeModalText.textContent = dirtyCount + ' open file(s) have unsaved changes.';
    els.closeModal.hidden = false;
  }

  async function saveAndClose() {
    var ok = await saveAll();
    if (!ok) return;
    els.closeModal.hidden = true;
    requestHostClose();
  }

  function discardAndClose() {
    state.tabs.forEach(function (tab) {
      tab.dirty = false;
      clearDraft(tab);
    });
    els.closeModal.hidden = true;
    requestHostClose();
  }

  function requestHostClose() {
    if (sdk && sdk.window && sdk.window.close) sdk.window.close();
    else window.close();
  }

  function toggleMenu(button) {
    var group = button.closest('.menu-group');
    var dropdown = group ? group.querySelector('.menu-dropdown') : null;
    var open = dropdown && dropdown.hidden;
    closeMenus();
    if (!dropdown) return;
    dropdown.hidden = !open;
    button.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function closeMenus() {
    document.querySelectorAll('.menu-dropdown').forEach(function (dropdown) {
      dropdown.hidden = true;
    });
    document.querySelectorAll('.menu-button').forEach(function (button) {
      button.setAttribute('aria-expanded', 'false');
    });
  }

  function renderMenus() {
    renderRecents();
  }

  function storageGet(key) {
    if (sdk && sdk.storage && sdk.storage.get) {
      return sdk.storage.get(key).catch(function () { return localStorageGet(key); });
    }
    return Promise.resolve(localStorageGet(key));
  }

  function storageSet(key, value) {
    if (sdk && sdk.storage && sdk.storage.set) {
      return sdk.storage.set(key, value).catch(function () { localStorageSet(key, value); });
    }
    localStorageSet(key, value);
    return Promise.resolve(true);
  }

  function localStorageGet(key) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  function localStorageSet(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      // Best effort only when the host storage is not available.
    }
  }

  function pathLooksLikeStorageReference(path) {
    var value = String(path || '').trim();
    return /^(main|remote|home|server|srv):\/?/i.test(value) ||
      /^file:/i.test(value) ||
      /^[A-Za-z]:[\\/]/.test(value) ||
      /^\/[^/]/.test(value) ||
      /^\/\//.test(value);
  }

  function canonicalEditorPath(input) {
    var value = String(input || '').trim().replace(/\\/g, '/');
    if (!value) return '';
    if (/^file:\/\/\//i.test(value)) value = value.replace(/^file:\/\/\//i, '');
    else if (/^file:\/\//i.test(value)) value = value.replace(/^file:\/\/[^/]*\/?/i, '/');
    if (/^\/[A-Za-z]:\//.test(value)) value = value.slice(1);
    if (/^home:$/i.test(value)) return 'main:/';
    if (/^(server|srv):$/i.test(value)) return 'remote:/';
    if (/^(main|remote):$/i.test(value)) return value.toLowerCase() + '/';
    if (/^home:\//i.test(value)) return value.replace(/^home:/i, 'main:');
    if (/^(server|srv):\//i.test(value)) return value.replace(/^(server|srv):/i, 'remote:');
    if (/^(main|remote):\//i.test(value)) {
      return value.replace(/^(main|remote):/i, function (match) { return match.toLowerCase(); });
    }
    var pwaUserMatch = value.match(/(?:^|\/)pwa\/users\/[^/]+\/(.+)$/i);
    if (pwaUserMatch && pwaUserMatch[1]) return 'main:/' + pwaUserMatch[1].replace(/^\/+/, '');
    if (/^[A-Za-z]:\//.test(value) || /^\/\//.test(value)) return '';
    if (value[0] === '/') return 'main:' + value;
    return 'main:/' + value.replace(/^\/+/, '');
  }

  function normalizeVfsPathInput(path) {
    return canonicalEditorPath(path);
  }

  function trimVfsPath(path) {
    var value = normalizeVfsPathInput(path || '');
    if (/^(main|remote):\/$/i.test(value)) return value;
    return value.replace(/\/+$/, '');
  }

  function canonicalTabPath(path) {
    return trimVfsPath(path || '');
  }

  function comparableVfsPath(path) {
    var value = trimVfsPath(path || '');
    return value.toLowerCase();
  }

  function tabPathKey(path) {
    var value = canonicalTabPath(path || '');
    return value ? comparableVfsPath(value) : '';
  }

  function findTabByPath(path, excludeId) {
    var key = tabPathKey(path);
    if (!key) return null;
    return state.tabs.find(function (tab) {
      return tab.id !== excludeId && tab.path && tabPathKey(tab.path) === key;
    }) || null;
  }

  function sameVfsPath(a, b) {
    return comparableVfsPath(a) === comparableVfsPath(b);
  }

  function vfsPathDepth(path) {
    var value = trimVfsPath(path || '');
    var body = value.replace(/^(main|remote):\/?/i, '');
    if (!body) return 0;
    return body.split('/').filter(Boolean).length;
  }

  function sanitizeExpandedState(root, expanded) {
    var result = Object.create(null);
    var rootPath = trimVfsPath(root || '');
    var rootKey = comparableVfsPath(rootPath);
    if (rootPath) result[rootPath] = true;
    if (!expanded || typeof expanded !== 'object') return result;
    var rootDepth = vfsPathDepth(rootPath);
    Object.keys(expanded).forEach(function (key) {
      if (!expanded[key]) return;
      var path = trimVfsPath(key || '');
      if (!path || !isAllowedRoot(path)) return;
      var cmp = comparableVfsPath(path);
      if (rootKey && cmp !== rootKey && cmp.indexOf(rootKey + '/') !== 0) return;
      if (vfsPathDepth(path) - rootDepth > 24) return;
      result[path] = true;
    });
    return result;
  }

  function isAllowedRoot(path) {
    return /^(main|remote):\//i.test(String(path || ''));
  }

  function joinVfs(root, child) {
    var base = normalizeVfsPathInput(root || 'main:/').replace(/\/+$/, '');
    var tail = String(child || '').replace(/\\/g, '/').replace(/^\/+/, '');
    return base + '/' + tail;
  }

  function pathRoot(path) {
    var match = /^(main|remote):\//i.exec(String(path || ''));
    return match ? match[1].toLowerCase() : '';
  }

  function mountLabelForPath(path) {
    var root = pathRoot(path);
    if (root === 'main') return 'main:/';
    if (root === 'remote') return 'remote:/';
    return root || 'unsaved';
  }

  function dirname(path) {
    var value = normalizeVfsPathInput(path || '').replace(/\/+$/, '');
    var match = value.match(/^(main|remote):/i);
    var root = match ? match[1].toLowerCase() + ':/' : '';
    if (!value || value === root || value === root.replace(/\/$/, '')) return root;
    var slash = value.lastIndexOf('/');
    if (slash < 0) return root;
    if (root && slash < root.length) return root;
    return value.slice(0, slash) || root;
  }

  function basename(path) {
    var value = String(path || '').replace(/\\/g, '/').replace(/\/+$/, '');
    var slash = value.lastIndexOf('/');
    return slash >= 0 ? value.slice(slash + 1) : value;
  }

  function relativePath(path) {
    var value = normalizeVfsPathInput(path || '');
    var root = normalizeVfsPathInput(state.workspaceRoot || '').replace(/\/+$/, '');
    if (root && value.toLowerCase().indexOf(root.toLowerCase() + '/') === 0) {
      return value.slice(root.length + 1);
    }
    return value;
  }

  function resolvePackageBasePath(manifestPath, baseUrl) {
    var base = String(baseUrl || '.').trim().replace(/\\/g, '/').replace(/\/+$/, '');
    var manifestDir = dirname(manifestPath);
    if (!base || base === '.') return manifestDir;
    if (/^(main|remote):\//i.test(base)) return normalizeVfsPathInput(base);
    if (base[0] === '/') return normalizeVfsPathInput(base);
    var firstSegment = base.split('/')[0];
    if (firstSegment && firstSegment === basename(manifestDir)) {
      return joinVfs(dirname(manifestDir), base);
    }
    return joinVfs(manifestDir, base);
  }

  function packageFilePath(basePath, file) {
    var value = String(file || '').trim().replace(/\\/g, '/');
    if (/^(main|remote):\//i.test(value)) return normalizeVfsPathInput(value);
    return joinVfs(basePath, value);
  }

  function buildLanguageDefMap() {
    var out = Object.create(null);
    LANGUAGE_DEFS.forEach(function (def) { out[def.id] = def; });
    return out;
  }

  function buildExtensionLanguageMap() {
    var out = Object.create(null);
    LANGUAGE_DEFS.forEach(function (def) {
      (def.extensions || []).forEach(function (ext) {
        out[String(ext || '').toLowerCase()] = def.id;
      });
    });
    return out;
  }

  function buildFilenameLanguageMap() {
    var out = Object.create(null);
    LANGUAGE_DEFS.forEach(function (def) {
      (def.filenames || []).forEach(function (name) {
        out[String(name || '').toLowerCase()] = def.id;
      });
    });
    return out;
  }

  function buildLanguageLabelMap() {
    var out = Object.create(null);
    LANGUAGE_DEFS.forEach(function (def) { out[def.id] = def.label; });
    return out;
  }

  function buildLanguageMimeMap() {
    var out = Object.create(null);
    LANGUAGE_DEFS.forEach(function (def) { out[def.id] = def.mime || 'text/plain'; });
    return out;
  }

  function languageForMime(mime) {
    var value = String(mime || '').split(';')[0].toLowerCase();
    if (!value) return '';
    if (value === 'text/x-c' || value === 'text/x-csrc' || value === 'text/x-c++src') return 'cpp';
    if (value === 'text/x-csharp') return 'csharp';
    for (var i = 0; i < LANGUAGE_DEFS.length; i++) {
      if (String(LANGUAGE_DEFS[i].mime || '').toLowerCase() === value) return LANGUAGE_DEFS[i].id;
    }
    return '';
  }

  function extensionOf(path) {
    var name = basename(path).toLowerCase();
    var dot = name.lastIndexOf('.');
    return dot >= 0 ? name.slice(dot) : '';
  }

  function textExtensionOf(path) {
    var ext = extensionOf(path);
    if (ext !== '.br') return ext;
    var name = basename(path).toLowerCase();
    var withoutBr = name.slice(0, -3);
    var dot = withoutBr.lastIndexOf('.');
    return dot >= 0 ? withoutBr.slice(dot) : '';
  }

  function isBrotliTextPath(path, metadata) {
    var mime = String(metadata && metadata.mimeType || '').split(';')[0].toLowerCase();
    if (mime === 'application/x-brotli' || mime === 'application/brotli') {
      return extensionOf(path) === '.br' && !!EXT_LANG[textExtensionOf(path)];
    }
    return extensionOf(path) === '.br' && !!EXT_LANG[textExtensionOf(path)];
  }

  function isTextPath(path) {
    var name = basename(path).toLowerCase();
    if (FILENAME_LANG[name]) return true;
    var ext = extensionOf(path);
    if (ext === '.br') return isBrotliTextPath(path, null);
    return !!EXT_LANG[ext] || ext === '';
  }

  function isOdtPath(path) {
    return extensionOf(path).toLowerCase() === '.odt';
  }

  function normalizeEditorKind(value) {
    return String(value || '').toLowerCase() === 'document' ? 'document' : 'code';
  }

  function isDocumentTab(tab) {
    return !!tab && tab.editorKind === 'document';
  }

  function defaultDocumentHtml() {
    return '<p><br></p>';
  }

  function defaultDocumentSettings() {
    return normalizeDocumentSettings(DEFAULT_DOCUMENT_SETTINGS);
  }

  function defaultDocumentStyles() {
    return normalizeDocumentStyles(DOCUMENT_STYLE_DEFS);
  }

  function normalizeDocumentStyles(input) {
    var source = input && typeof input === 'object' ? input : {};
    var out = {};
    Object.keys(DOCUMENT_STYLE_DEFS).forEach(function (key) {
      var base = DOCUMENT_STYLE_DEFS[key];
      var value = source[key] && typeof source[key] === 'object' ? source[key] : {};
      out[key] = {
        label: String(value.label || base.label || key).slice(0, 40),
        tag: normalizeDocumentStyleTag(value.tag || base.tag),
        className: sanitizeDocumentClassName(value.className || base.className || ''),
        css: sanitizeStyleText(value.css || base.css || '')
      };
    });
    return out;
  }

  function normalizeDocumentStyleTag(tag) {
    tag = String(tag || 'p').toLowerCase();
    return /^(p|h1|h2|h3|blockquote|pre)$/.test(tag) ? tag : 'p';
  }

  function sanitizeDocumentClassName(value) {
    return String(value || '').split(/\s+/).map(function (cls) {
      return cls.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
    }).filter(Boolean).join(' ');
  }

  function normalizeDocumentComments(input) {
    return (Array.isArray(input) ? input : []).map(function (comment) {
      return {
        id: String(comment && comment.id || '').replace(/[^a-zA-Z0-9_.:-]/g, '').slice(0, 80),
        text: String(comment && comment.text || '').slice(0, 2000),
        author: String(comment && comment.author || 'VellumOS').slice(0, 80),
        createdAt: Number(comment && comment.createdAt) || Date.now()
      };
    }).filter(function (comment) { return comment.id && comment.text; }).slice(0, 250);
  }

  function sameDocumentStyles(a, b) {
    return JSON.stringify(normalizeDocumentStyles(a)) === JSON.stringify(normalizeDocumentStyles(b));
  }

  function sameDocumentComments(a, b) {
    return JSON.stringify(normalizeDocumentComments(a)) === JSON.stringify(normalizeDocumentComments(b));
  }

  function createDocumentHistoryState() {
    return { undo: [], redo: [], restoring: false, lastInputAt: 0 };
  }

  function createDocumentFindState() {
    return { query: '', caseSensitive: false, currentIndex: -1 };
  }

  function isDocumentTabDirty(tab) {
    if (!isDocumentTab(tab)) return false;
    return (tab.documentHtml || '') !== (tab.savedValue || '') ||
      !sameDocumentSettings(tab.documentSettings, tab.savedDocumentSettings) ||
      !sameDocumentStyles(tab.documentStyles, tab.savedDocumentStyles) ||
      !sameDocumentComments(tab.documentComments, tab.savedDocumentComments);
  }

  function normalizeDocumentSettings(input) {
    var value = input && typeof input === 'object' ? input : {};
    var pageSize = String(value.pageSize || DEFAULT_DOCUMENT_SETTINGS.pageSize);
    if (!DOCUMENT_PAGE_SIZES_MM[pageSize]) pageSize = DEFAULT_DOCUMENT_SETTINGS.pageSize;
    var orientation = String(value.orientation || DEFAULT_DOCUMENT_SETTINGS.orientation).toLowerCase();
    if (orientation !== 'landscape') orientation = 'portrait';
    var rawMargins = value.marginsMm && typeof value.marginsMm === 'object' ? value.marginsMm : {};
    var fallbackMargins = DEFAULT_DOCUMENT_SETTINGS.marginsMm;
    return {
      pageSize: pageSize,
      orientation: orientation,
      marginsMm: {
        top: clampNumber(rawMargins.top, 5, 60, fallbackMargins.top),
        right: clampNumber(rawMargins.right, 5, 60, fallbackMargins.right),
        bottom: clampNumber(rawMargins.bottom, 5, 60, fallbackMargins.bottom),
        left: clampNumber(rawMargins.left, 5, 60, fallbackMargins.left)
      },
      zoom: clampNumber(value.zoom, 0.5, 2, DEFAULT_DOCUMENT_SETTINGS.zoom),
      columns: Math.round(clampNumber(value.columns, 1, 3, DEFAULT_DOCUMENT_SETTINGS.columns)),
      headerText: String(value.headerText || '').slice(0, 500),
      footerText: String(value.footerText || '').slice(0, 500)
    };
  }

  function sameDocumentSettings(a, b) {
    a = normalizeDocumentSettings(a);
    b = normalizeDocumentSettings(b);
    return JSON.stringify(a) === JSON.stringify(b);
  }

  function documentPageSizeMm(settings) {
    settings = normalizeDocumentSettings(settings);
    var base = DOCUMENT_PAGE_SIZES_MM[settings.pageSize] || DOCUMENT_PAGE_SIZES_MM.A4;
    return settings.orientation === 'landscape'
      ? { width: base.height, height: base.width }
      : { width: base.width, height: base.height };
  }

  function clampNumber(value, min, max, fallback) {
    var number = Number(value);
    if (!Number.isFinite(number)) number = Number(fallback);
    if (!Number.isFinite(number)) number = min;
    return Math.max(min, Math.min(max, number));
  }

  function parseCssPixels(value) {
    var match = /^([0-9]+(?:\.[0-9]+)?)px$/i.exec(String(value || '').trim());
    return match ? Number(match[1]) : 0;
  }

  function normalizeDocumentWarnings(input) {
    if (!input) return [];
    return (Array.isArray(input) ? input : [String(input)]).map(function (item) {
      return String(item || '').trim();
    }).filter(Boolean).slice(0, 8);
  }

  function sanitizeDocumentHtml(html) {
    var doc = new DOMParser().parseFromString('<body>' + String(html || defaultDocumentHtml()) + '</body>', 'text/html');
    sanitizeDocumentNode(doc.body);
    var out = doc.body.innerHTML.trim();
    return out || defaultDocumentHtml();
  }

  function sanitizeDocumentNode(root) {
    var allowed = {
      p: true,
      div: true,
      h1: true,
      h2: true,
      h3: true,
      ul: true,
      ol: true,
      li: true,
      span: true,
      strong: true,
      b: true,
      em: true,
      i: true,
      u: true,
      br: true,
      img: true,
      font: true,
      figure: true,
      figcaption: true,
      blockquote: true,
      pre: true,
      sup: true,
      section: true,
      table: true,
      caption: true,
      thead: true,
      tbody: true,
      tr: true,
      td: true,
      th: true,
      colgroup: true,
      col: true
    };
    Array.prototype.slice.call(root.querySelectorAll('*')).forEach(function (node) {
      var tag = node.tagName.toLowerCase();
      if (!allowed[tag]) {
        var parent = node.parentNode;
        while (node.firstChild) parent.insertBefore(node.firstChild, node);
        parent.removeChild(node);
        return;
      }
      Array.prototype.slice.call(node.attributes).forEach(function (attr) {
        var name = attr.name.toLowerCase();
        if (name === 'style') {
          var cleaned = sanitizeStyleText(attr.value);
          if (cleaned) node.setAttribute('style', cleaned);
          else node.removeAttribute('style');
        } else if (tag === 'img' && (name === 'src' || name === 'alt')) {
          if (name === 'src' && !/^data:image\//i.test(attr.value)) node.removeAttribute(name);
        } else if (tag === 'font' && (name === 'color' || name === 'face')) {
          node.setAttribute(name, name === 'face' ? sanitizeCssFont(attr.value) : sanitizeCssValue(attr.value));
        } else if (name === 'class') {
          var classes = String(attr.value || '').split(/\s+/).filter(function (cls) {
            return cls === 'doc-image-frame' ||
              cls === 'doc-table' ||
              cls === 'doc-title' ||
              cls === 'doc-quote' ||
              cls === 'doc-code' ||
              cls === 'doc-caption' ||
              cls === 'doc-toc' ||
              cls === 'doc-page-break' ||
              cls === 'doc-section-break' ||
              cls === 'doc-section' ||
              cls === 'doc-footnote-ref' ||
              cls === 'doc-footnotes' ||
              cls === 'doc-footnote' ||
              cls === 'doc-footnote-number' ||
              cls === 'doc-table-plain' ||
              cls === 'doc-table-header' ||
              cls === 'doc-table-banded' ||
              cls === 'doc-table-header-row' ||
              cls === 'doc-comment-anchor';
          });
          if (classes.length) node.setAttribute('class', classes.join(' '));
          else node.removeAttribute(attr.name);
        } else if ((name === 'data-align' || name === 'data-wrap') && (tag === 'figure' || tag === 'table')) {
          var cleanData = sanitizeCssValue(attr.value);
          if (cleanData) node.setAttribute(name, cleanData);
          else node.removeAttribute(attr.name);
        } else if (name === 'data-columns' && tag === 'section') {
          node.setAttribute(name, String(Math.round(clampNumber(attr.value, 1, 3, 1))));
        } else if (name === 'data-footnotes' && tag === 'section') {
          node.setAttribute(name, 'true');
        } else if (name === 'data-header-row' && tag === 'table') {
          if (String(attr.value || '').toLowerCase() === 'true') node.setAttribute(name, 'true');
          else node.removeAttribute(attr.name);
        } else if (name === 'data-footnote-id' && (tag === 'sup' || tag === 'div')) {
          var cleanId = String(attr.value || '').replace(/[^a-zA-Z0-9_.:-]/g, '').slice(0, 80);
          if (cleanId) node.setAttribute(name, cleanId);
          else node.removeAttribute(attr.name);
        } else if (name === 'data-comment-id' && tag === 'span') {
          var cleanCommentId = String(attr.value || '').replace(/[^a-zA-Z0-9_.:-]/g, '').slice(0, 80);
          if (cleanCommentId) node.setAttribute(name, cleanCommentId);
          else node.removeAttribute(attr.name);
        } else if (name === 'data-break' && tag === 'div') {
          var cleanBreak = String(attr.value || '').toLowerCase() === 'section' ? 'section' : 'page';
          node.setAttribute(name, cleanBreak);
        } else if ((name === 'colspan' || name === 'rowspan') && (tag === 'td' || tag === 'th')) {
          var span = Math.max(1, Math.min(20, Number(attr.value) || 1));
          node.setAttribute(name, String(span));
        } else {
          node.removeAttribute(attr.name);
        }
      });
    });
  }

  function stripHtmlText(html) {
    var doc = new DOMParser().parseFromString('<body>' + String(html || '') + '</body>', 'text/html');
    return doc.body ? doc.body.textContent || '' : '';
  }

  function sanitizeStyleText(style) {
    var allowed = {
      'font-weight': true,
      'font-style': true,
      'text-decoration': true,
      'text-decoration-line': true,
      'font-size': true,
      'font-family': true,
      color: true,
      'background-color': true,
      'text-align': true,
      'line-height': true,
      'text-indent': true,
      width: true,
      height: true,
      'min-height': true,
      'max-width': true,
      margin: true,
      'margin-left': true,
      'margin-right': true,
      'margin-top': true,
      'margin-bottom': true,
      float: true,
      clear: true,
      border: true,
      'border-collapse': true,
      padding: true,
      'padding-left': true,
      'padding-right': true,
      'padding-top': true,
      'padding-bottom': true,
      'break-before': true,
      'break-after': true,
      'page-break-before': true,
      'page-break-after': true,
      'column-count': true,
      'column-gap': true,
      'vertical-align': true
    };
    var out = [];
    String(style || '').split(';').forEach(function (part) {
      var idx = part.indexOf(':');
      if (idx < 0) return;
      var key = part.slice(0, idx).trim().toLowerCase();
      var value = part.slice(idx + 1).trim();
      if (!allowed[key] || !value) return;
      if (key === 'font-family') value = sanitizeCssFont(value);
      else value = sanitizeCssValue(value);
      if (value) out.push(key + ':' + value);
    });
    return uniqueStrings(out).join(';');
  }

  function normalizeDocumentFontName(value) {
    return sanitizeCssFont(value || DOCUMENT_DEFAULT_FONT).split(',')[0].trim() || DOCUMENT_DEFAULT_FONT;
  }

  function normalizeDocumentFontList(fonts) {
    return uniqueStrings((Array.isArray(fonts) ? fonts : []).map(function (font) {
      return normalizeDocumentFontName(font);
    }).filter(Boolean));
  }

  function normalizeDocumentFontSizeUnit(unit) {
    unit = String(unit || '').trim().toLowerCase();
    return unit === 'px' ? 'px' : 'pt';
  }

  function normalizeDocumentFontSizeValue(value, fallbackUnit) {
    var raw = String(value || '').trim().replace(',', '.');
    var match = /^([0-9]+(?:\.[0-9]+)?)(?:\s*(pt|px))?$/i.exec(raw);
    var unit = normalizeDocumentFontSizeUnit(match && match[2] || fallbackUnit || DOCUMENT_DEFAULT_FONT_UNIT);
    var number = match ? Number(match[1]) : Number(String(value || '').replace(',', '.'));
    if (!Number.isFinite(number)) number = Number(DOCUMENT_DEFAULT_FONT_SIZE);
    number = Math.max(8, Math.min(144, number));
    var rounded = Math.round(number * 10) / 10;
    return {
      value: String(rounded).replace(/\.0$/, ''),
      unit: unit
    };
  }

  function sanitizeCssValue(value) {
    value = String(value || '').trim();
    if (!value || /[<>{};]/.test(value) || /url\s*\(/i.test(value) || /expression\s*\(/i.test(value)) return '';
    return value.slice(0, 80);
  }

  function sanitizeCssFont(value) {
    return String(value || '').replace(/[<>{};]/g, '').split(',').map(function (part) {
      return part.trim().replace(/^['"]|['"]$/g, '');
    }).filter(Boolean).slice(0, 3).join(', ') || 'Arial';
  }

  function languageForPath(path, mimeType) {
    var mime = String(mimeType || '').split(';')[0].toLowerCase();
    if (mime === ODT_MIME) return 'odt';
    if (mime === 'application/json') return 'json';
    if (mime === 'application/javascript' || mime === 'text/javascript' || mime === 'text/jsx') return 'javascript';
    if (mime === 'application/typescript' || mime === 'text/typescript' || mime === 'text/tsx') return 'typescript';
    var mimeMatch = languageForMime(mime);
    if (mimeMatch && mime !== 'text/plain') return mimeMatch;
    var name = basename(path).toLowerCase();
    if (FILENAME_LANG[name]) return FILENAME_LANG[name];
    return EXT_LANG[textExtensionOf(path)] || mimeMatch || 'plaintext';
  }

  function normalizeLanguage(language) {
    var value = String(language || '').toLowerCase();
    if (value === 'text') return 'plaintext';
    if (value === 'js') return 'javascript';
    if (value === 'ts') return 'typescript';
    if (value === 'ps') return 'powershell';
    if (value === 'bash') return 'shell';
    if (value === 'c' || value === 'c++') return 'cpp';
    if (value === 'cs') return 'csharp';
    return LANGUAGE_LABELS[value] ? value : 'plaintext';
  }

  function monacoLanguage(language) {
    language = normalizeLanguage(language);
    var def = LANGUAGE_BY_ID[language];
    var target = def && def.monaco || language;
    if (!state.monaco || !state.monaco.languages || typeof state.monaco.languages.getLanguages !== 'function') return target || 'plaintext';
    var registered = state.monaco.languages.getLanguages().some(function (item) { return item.id === target; });
    return registered ? target : 'plaintext';
  }

  function displayLanguage(language) {
    return LANGUAGE_LABELS[normalizeLanguage(language)] || 'Text';
  }

  function normalizeTreeType(type) {
    var value = String(type || 'all').toLowerCase();
    return value === 'all' || value === 'text' || LANGUAGE_LABELS[value] ? value : 'all';
  }

  function treeTypeLabel(type) {
    var value = normalizeTreeType(type);
    if (value === 'all') return 'all types';
    if (value === 'text') return 'text files';
    return displayLanguage(value);
  }

  function treeTypeForPath(path) {
    var language = languageForPath(path);
    if (language === 'plaintext' || language === 'csv') return 'text';
    return language;
  }

  function editorFont() {
    if (state.settings.readableFont || state.settings.profile === 'accessibility') {
      return '"OpenDyslexic", "Atkinson Hyperlegible", "Segoe UI", Arial, sans-serif';
    }
    return 'Consolas, "Cascadia Mono", "SFMono-Regular", Menlo, monospace';
  }

  function tabIdForPath(path) {
    if (!path) return '';
    return 'path-' + hashString(path);
  }

  function modelUriFor(id, path) {
    var safe = encodeURIComponent(String(path || id)).replace(/%2F/g, '/');
    return state.monaco.Uri.parse('vfs://vellum-editor/' + safe + '?id=' + encodeURIComponent(id));
  }

  function hashString(value) {
    var hash = 0;
    var text = String(value || '');
    for (var i = 0; i < text.length; i++) {
      hash = ((hash << 5) - hash + text.charCodeAt(i)) | 0;
    }
    return Math.abs(hash).toString(36);
  }

  function looksLikeBase64(text) {
    var compact = String(text || '').replace(/\s+/g, '');
    return compact.length >= 64 && compact.length % 4 === 0 && /^[A-Za-z0-9+/]+={0,2}$/.test(compact);
  }

  function isMostlyText(text) {
    if (!text) return true;
    var bad = 0;
    var limit = Math.min(text.length, 3000);
    for (var i = 0; i < limit; i++) {
      var code = text.charCodeAt(i);
      if (code === 0xfffd) bad++;
      if (code < 32 && code !== 9 && code !== 10 && code !== 13) bad++;
    }
    return bad / Math.max(1, limit) < 0.02;
  }

  function parseDictionary(text, limit) {
    var seen = Object.create(null);
    var words = String(text || '').split(/\r\n|\r|\n/).map(function (line) {
      return line.trim();
    }).filter(function (word) {
      var key = normalizeWord(word);
      if (!key || seen[key]) return false;
      seen[key] = true;
      return true;
    });
    var max = limit == null ? 1000 : Number(limit);
    return max > 0 ? words.slice(0, max) : words;
  }

  function dictionarySet(words) {
    var set = Object.create(null);
    (words || []).forEach(function (word) {
      var key = normalizeWord(word);
      if (key) set[key] = true;
    });
    return set;
  }

  function buildDictionaryEntries(words) {
    var seen = Object.create(null);
    var entries = [];
    (words || []).forEach(function (word) {
      var key = normalizeWord(word);
      var folded = foldWord(key);
      if (!key || !folded || seen[key]) return;
      seen[key] = true;
      entries.push({
        word: word,
        key: key,
        folded: folded,
        first: folded.charAt(0),
        length: folded.length
      });
    });
    return entries;
  }

  function buildDictionaryBuckets(words) {
    var buckets = Object.create(null);
    (words || []).forEach(function (word) {
      var folded = foldWord(word);
      var first = folded.charAt(0);
      var length = folded.length;
      if (!first || !length) return;
      if (!buckets[first]) buckets[first] = Object.create(null);
      if (!buckets[first][length]) buckets[first][length] = [];
      buckets[first][length].push(word);
    });
    return buckets;
  }

  function isKnownWritingWord(key, known, userWords) {
    if (!key) return false;
    if (known[key] || userWords[key]) return true;
    return writingWordStemsV2(key).some(function (stem) {
      return !!(known[stem] || userWords[stem]);
    });
  }

  function normalizeWord(word) {
    return String(word || '').trim().toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
  }

  function normalizeSynonymKey(word) {
    return normalizeWord(word).replace(/\s+/g, ' ').slice(0, 80);
  }

  function isMonacoSelectionEmpty(selection) {
    return !selection ||
      (selection.startLineNumber === selection.endLineNumber &&
        selection.startColumn === selection.endColumn);
  }

  function isPositionInsideSelection(selection, position) {
    if (!selection || !position || isMonacoSelectionEmpty(selection)) return false;
    var afterStart = position.lineNumber > selection.startLineNumber ||
      (position.lineNumber === selection.startLineNumber && position.column >= selection.startColumn);
    var beforeEnd = position.lineNumber < selection.endLineNumber ||
      (position.lineNumber === selection.endLineNumber && position.column <= selection.endColumn);
    return afterStart && beforeEnd;
  }

  function activeEditorWord() {
    return activeEditorSelectedWord() || activeEditorCursorWord();
  }

  function activeEditorSelectedWord() {
    var tab = activeTab();
    if (!tab || !tab.model || !state.adapter || !state.adapter.editor) return '';
    var editor = state.adapter.editor;
    var selection = editor.getSelection();
    if (selection && !isMonacoSelectionEmpty(selection)) {
      var selected = normalizeSynonymKey(tab.model.getValueInRange(selection));
      if (/^[A-Za-zÆØÅæøåÄÖÜäöüÉÈéè][A-Za-zÆØÅæøåÄÖÜäöüÉÈéè -]{1,79}$/.test(selected)) {
        return selected;
      }
    }
    return '';
  }

  function activeEditorCursorWord() {
    var tab = activeTab();
    if (!tab || !tab.model || !state.adapter || !state.adapter.editor) return '';
    var editor = state.adapter.editor;
    var position = editor.getPosition();
    var word = position ? tab.model.getWordAtPosition(position) : null;
    return word && word.word ? word.word : '';
  }

  function foldWord(word) {
    return normalizeWord(word)
      .replace(/[àáâãā]/g, 'a')
      .replace(/[èéêëē]/g, 'e')
      .replace(/[ìíîïī]/g, 'i')
      .replace(/[òóôõō]/g, 'o')
      .replace(/[ùúûū]/g, 'u')
      .replace(/[ýÿ]/g, 'y')
      .replace(/æ/g, 'ae')
      .replace(/ø/g, 'o')
      .replace(/å/g, 'a')
      .replace(/ä/g, 'a')
      .replace(/ö/g, 'o')
      .replace(/ü/g, 'u')
      .replace(/[^a-z0-9]/g, '');
  }

  function writingWordStemsV2(key) {
    var value = normalizeWord(key);
    var suffixes = [
      'hetene', 'heten', 'heter', 'ingene', 'ingen', 'inger',
      'ende', 'ene', 'ane', 'er', 'en', 'et', 'a', 'e', 's'
    ];
    var stems = [];
    suffixes.forEach(function (suffix) {
      if (value.length > suffix.length + 2 && value.slice(-suffix.length) === suffix) {
        stems.push(value.slice(0, -suffix.length));
      }
    });
    if (value.length > 5 && value.slice(-3) === 'ene') stems.push(value.slice(0, -3));
    if (value.length > 5 && value.slice(-3) === 'ane') stems.push(value.slice(0, -3));
    if (value.length > 6 && value.slice(-4) === 'ende') stems.push(value.slice(0, -4));
    return stems.filter(function (stem, index) {
      return stem && stems.indexOf(stem) === index;
    });
  }

  function normalizeWritingLanguage(language) {
    var value = String(language || '').toLowerCase();
    if (value === 'en' || value === 'eng' || value === 'english') return 'en';
    return 'nb';
  }

  function writingLanguageLabel(language) {
    return normalizeWritingLanguage(language) === 'en' ? 'English' : 'Norwegian';
  }

  function profileLabel() {
    var profile = String(state.settings.profile || 'code');
    if (profile === 'accessibility') return 'Accessibility';
    if (profile === 'plain') return 'Plain';
    return 'Code';
  }

  function isWritingLanguage(language) {
    language = normalizeLanguage(language);
    return language === 'plaintext' || language === 'markdown' || language === 'log' || language === 'csv';
  }

  function isCodeCompletionLanguage(language) {
    return !isWritingLanguage(language);
  }

  function isWritingTab(tab) {
    return !!(tab && tab.model && isWritingLanguage(tab.language));
  }

  function documentIgnoreKey(tab) {
    return tab && (tab.path || tab.displayPath || tab.filename || tab.id) || 'untitled';
  }

  function documentIgnoredSet(tab) {
    var key = documentIgnoreKey(tab);
    return dictionarySet(state.ignored.documents[key] || []);
  }

  function sanitizeIgnoredDocuments(input) {
    var out = Object.create(null);
    if (!input || typeof input !== 'object') return out;
    Object.keys(input).slice(0, 200).forEach(function (key) {
      var words = Array.isArray(input[key]) ? input[key] : parseDictionary(String(input[key] || ''));
      var parsed = parseDictionary(words.join('\n'));
      if (parsed.length) out[key] = parsed;
    });
    return out;
  }

  function documentWords(text) {
    var seen = Object.create(null);
    var matches = String(text || '').match(/[A-Za-zÆØÅæøåÄÖÜäöüÉÈéè][A-Za-zÆØÅæøåÄÖÜäöüÉÈéè0-9_-]{2,}/g) || [];
    var out = [];
    matches.forEach(function (word) {
      var key = normalizeWord(word);
      if (seen[key]) return;
      seen[key] = true;
      out.push(word);
    });
    return out;
  }

  function matchWordCase(original, replacement) {
    var value = String(replacement || '');
    if (/^[A-ZÆØÅ]+$/.test(original)) return value.toUpperCase();
    if (/^[A-ZÆØÅ]/.test(original)) return value.charAt(0).toUpperCase() + value.slice(1);
    return value;
  }

  function levenshteinPrefix(a, b) {
    return levenshteinDistance(String(a || '').slice(0, 3), String(b || '').slice(0, 3), 2);
  }

  function bigramSimilarity(a, b) {
    a = String(a || '');
    b = String(b || '');
    if (!a || !b) return 0;
    if (a === b) return 1;
    var aBigrams = bigramCounts(a);
    var bBigrams = bigramCounts(b);
    var overlap = 0;
    var aTotal = 0;
    var bTotal = 0;
    Object.keys(aBigrams).forEach(function (key) {
      aTotal += aBigrams[key];
      if (bBigrams[key]) overlap += Math.min(aBigrams[key], bBigrams[key]);
    });
    Object.keys(bBigrams).forEach(function (key) {
      bTotal += bBigrams[key];
    });
    return (2 * overlap) / Math.max(1, aTotal + bTotal);
  }

  function bigramCounts(text) {
    var source = String(text || '');
    if (source.length < 2) source = source + ' ';
    var counts = Object.create(null);
    for (var i = 0; i < source.length - 1; i++) {
      var key = source.slice(i, i + 2);
      counts[key] = (counts[key] || 0) + 1;
    }
    return counts;
  }

  function levenshteinDistance(a, b, maxDistance) {
    a = String(a || '');
    b = String(b || '');
    if (a === b) return 0;
    if (Math.abs(a.length - b.length) > maxDistance) return maxDistance + 1;
    var prev = [];
    var curr = [];
    for (var j = 0; j <= b.length; j++) prev[j] = j;
    for (var i = 1; i <= a.length; i++) {
      curr[0] = i;
      var rowMin = curr[0];
      for (j = 1; j <= b.length; j++) {
        var cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
        curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
        if (curr[j] < rowMin) rowMin = curr[j];
      }
      if (rowMin > maxDistance) return maxDistance + 1;
      var temp = prev;
      prev = curr;
      curr = temp;
    }
    return prev[b.length];
  }

  function diagnosticsCount(tab) {
    if (!tab || !tab.model || !state.monaco) return 0;
    return state.monaco.editor.getModelMarkers({ resource: tab.model.uri }).length;
  }

  function appendEmpty(target, text) {
    var div = document.createElement('div');
    div.className = 'empty-state';
    div.textContent = text;
    target.appendChild(div);
  }

  function makeLineDiff(before, after) {
    var oldLines = String(before || '').split(/\r\n|\r|\n/);
    var newLines = String(after || '').split(/\r\n|\r|\n/);
    var max = Math.max(oldLines.length, newLines.length);
    var changes = 0;
    var out = [];
    for (var i = 0; i < max; i++) {
      if (oldLines[i] === newLines[i]) {
        out.push('  ' + (oldLines[i] || ''));
      } else {
        changes++;
        if (oldLines[i] != null) out.push('- ' + oldLines[i]);
        if (newLines[i] != null) out.push('+ ' + newLines[i]);
      }
    }
    return {
      summary: changes ? changes + ' changed line(s).' : 'No changes from last saved content.',
      text: out.join('\n')
    };
  }

  function renderMarkdownLite(markdown) {
    var html = escapeHtml(markdown)
      .replace(/^### (.*)$/gm, '<h3>$1</h3>')
      .replace(/^## (.*)$/gm, '<h2>$1</h2>')
      .replace(/^# (.*)$/gm, '<h1>$1</h1>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\n{2,}/g, '</p><p>')
      .replace(/\n/g, '<br>');
    return '<p>' + html + '</p>';
  }

  function escapeHtml(text) {
    return String(text || '').replace(/[&<>"']/g, function (ch) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[ch];
    });
  }

  function escapeXml(text) {
    return escapeHtml(text);
  }

  function escapeRegex(text) {
    return String(text || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function errorMessage(error) {
    if (!error) return 'Unknown error';
    return error.message || String(error);
  }
})();
