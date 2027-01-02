(function () {
  'use strict';

  var APP_ID = 'vellum-calc';
  var APP_VERSION = '1.2.1';
  var ODS_MIME = 'application/vnd.oasis.opendocument.spreadsheet';
  var CSV_MIME = 'text/csv;charset=utf-8';
  var DEFAULT_ROWS = 1000;
  var DEFAULT_COLS = 100;
  var DEFAULT_ROW_HEIGHT = 24;
  var DEFAULT_COL_WIDTH = 96;
  var HEADER_HEIGHT = 26;
  var ROW_HEADER_WIDTH = 52;
  var MIN_COL_WIDTH = 44;
  var MIN_ROW_HEIGHT = 18;
  var MAX_HISTORY = 80;
  var MAX_ODS_BYTES = 20 * 1024 * 1024;
  var FORMULA_FUNCTIONS = [
    'SUM', 'AVERAGE', 'MIN', 'MAX', 'COUNT', 'COUNTA', 'IF', 'IFS', 'AND', 'OR', 'NOT',
    'ROUND', 'ROUNDUP', 'ROUNDDOWN', 'ABS', 'SQRT', 'POWER', 'MOD', 'MEDIAN',
    'VLOOKUP', 'HLOOKUP', 'LOOKUP', 'INDEX', 'MATCH', 'CONCAT', 'CONCATENATE',
    'LEFT', 'RIGHT', 'MID', 'LEN', 'LOWER', 'UPPER', 'TRIM', 'TODAY', 'NOW'
  ];
  var FORMULA_HELP = {
    SUM: { signature: 'SUM(number1, [number2], ...)', description: 'Adds numbers or ranges.' },
    AVERAGE: { signature: 'AVERAGE(number1, [number2], ...)', description: 'Returns the arithmetic mean.' },
    IF: { signature: 'IF(test, value_if_true, value_if_false)', description: 'Chooses between two values.' },
    VLOOKUP: { signature: 'VLOOKUP(search_key, range, index, [is_sorted])', description: 'Looks up a value in the first column.' },
    INDEX: { signature: 'INDEX(reference, row, [column])', description: 'Returns a value from a range.' },
    MATCH: { signature: 'MATCH(search_key, range, [type])', description: 'Finds a relative position.' },
    COUNT: { signature: 'COUNT(value1, [value2], ...)', description: 'Counts numeric values.' },
    CONCAT: { signature: 'CONCAT(text1, [text2], ...)', description: 'Joins text values.' },
    ROUND: { signature: 'ROUND(value, places)', description: 'Rounds a number.' }
  };
  var CELL_STYLE_PRESETS = {
    normal: { fontFamily: 'Arial', fontSize: 11, numberFormat: 'general', fillColor: '#ffffff', textColor: '#111827' },
    header: { bold: true, fillColor: '#dbeafe', textColor: '#1e3a8a', align: 'center', border: true },
    total: { bold: true, fillColor: '#dcfce7', textColor: '#14532d', border: true, numberFormat: 'number' },
    warning: { bold: true, fillColor: '#fef3c7', textColor: '#92400e', border: true },
    input: { fillColor: '#f0fdfa', textColor: '#134e4a', border: true }
  };

  var sdk = null;
  try {
    sdk = window.CocAppSDK ? new window.CocAppSDK() : null;
  } catch (error) {
    sdk = null;
  }

  var els = {};
  var state = {
    workbook: null,
    selection: { sheetId: '', row: 0, col: 0, anchorRow: 0, anchorCol: 0, endRow: 0, endCol: 0 },
    engine: null,
    engineSheetIds: new Map(),
    formulaBackend: 'pending',
    warnings: [],
    history: [],
    redo: [],
    editing: null,
    resize: null,
    fillDrag: null,
    formulaPick: null,
    formulaSuggest: { input: null, items: [], index: 0 },
    find: { open: false, query: '', replace: '', scope: 'sheet', caseSensitive: false, hits: [], index: -1 },
    context: { type: '', row: 0, col: 0, sheetId: '' },
    clipboard: '',
    formatPainter: null,
    selectedNamedRange: '',
    localOpenMode: 'workbook',
    zoom: 1,
    autosaveTimer: 0,
    renderTimer: 0
  };

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    cacheElements();
    state.workbook = createWorkbook();
    state.selection.sheetId = activeSheet().id;
    bindEvents();
    initSdk();
    recalcWorkbook();
    renderAll();
    restoreDraft().catch(function () {});
    setStatus('Ready. HyperFormula uses licenseKey "gpl-v3".');
  }

  function cacheElements() {
    [
      'fileLabel', 'saveState', 'newBtn', 'openBtn', 'saveBtn', 'saveAsBtn', 'undoBtn', 'redoBtn',
      'findBtn', 'findPanel', 'findInput', 'replaceInput', 'findScope', 'findCase', 'findPrevBtn', 'findNextBtn',
      'replaceBtn', 'replaceAllBtn', 'closeFindBtn', 'findStatus',
      'fontFamily', 'fontSize', 'boldBtn', 'italicBtn', 'underlineBtn', 'textColor', 'fillColor',
      'numberFormat', 'align', 'borderBtn', 'mergeBtn', 'unmergeBtn', 'sortAscBtn', 'sortDescBtn', 'filterBtn',
      'sortDialogBtn', 'removeDupBtn', 'textColumnsBtn', 'importCsvBtn', 'exportCsvBtn', 'hideRowBtn', 'hideColBtn', 'showAllBtn',
      'freezeTopBtn', 'freezeFirstBtn', 'freezePanesBtn', 'unfreezeBtn',
      'condFormatBtn', 'validationBtn', 'namedRangesBtn', 'numberFormatBtn', 'formatPainterBtn', 'cellStyleSelect',
      'nameBox', 'formulaInput', 'functionHint', 'gridViewport', 'gridCanvas', 'cellEditor',
      'sheetTabs', 'addSheetBtn', 'renameSheetBtn', 'duplicateSheetBtn', 'deleteSheetBtn',
      'moveSheetLeftBtn', 'moveSheetRightBtn', 'warningsPanel', 'statusText', 'summaryText',
      'rulesPanel', 'zoomInput', 'localOpenInput', 'formulaSuggest', 'contextMenu', 'filterPopup', 'validationOptions',
      'sortDialog', 'sortHasHeader', 'sortCol1', 'sortDir1', 'sortCol2', 'sortDir2', 'applySortDialogBtn',
      'conditionalDialog', 'condType', 'condValue', 'condFill', 'condText', 'clearCondBtn', 'applyCondBtn',
      'validationDialog', 'validationType', 'validationList', 'validationMin', 'validationMax', 'validationRequired', 'clearValidationBtn', 'applyValidationBtn',
      'namedRangesDialog', 'namedRangeName', 'namedRangeRef', 'namedRangesList', 'deleteNamedRangeBtn', 'jumpNamedRangeBtn', 'saveNamedRangeBtn',
      'numberFormatDialog', 'formatPreset', 'formatDecimals', 'formatThousands', 'formatCurrency', 'formatPattern', 'applyNumberFormatBtn',
      'textColumnsDialog', 'textColumnsDelimiter', 'textColumnsCustom', 'applyTextColumnsBtn'
    ].forEach(function (id) {
      els[id] = document.getElementById(id);
    });
  }

  function bindEvents() {
    on(els.newBtn, 'click', newWorkbookFlow);
    on(els.openBtn, 'click', openWorkbookFlow);
    on(els.saveBtn, 'click', function () { saveWorkbook(false); });
    on(els.saveAsBtn, 'click', function () { saveWorkbook(true); });
    on(els.undoBtn, 'click', undo);
    on(els.redoBtn, 'click', redo);
    on(els.findBtn, 'click', function () { openFindPanel(false); });
    on(els.findInput, 'input', runFind);
    on(els.replaceInput, 'input', function () { state.find.replace = els.replaceInput.value; });
    on(els.findScope, 'change', runFind);
    on(els.findCase, 'change', runFind);
    on(els.findPrevBtn, 'click', function () { moveFind(-1); });
    on(els.findNextBtn, 'click', function () { moveFind(1); });
    on(els.replaceBtn, 'click', replaceCurrentFind);
    on(els.replaceAllBtn, 'click', replaceAllFind);
    on(els.closeFindBtn, 'click', closeFindPanel);
    on(els.importCsvBtn, 'click', importCsvFlow);
    on(els.exportCsvBtn, 'click', exportCsvFlow);
    on(els.boldBtn, 'click', function () { toggleStyle('bold', true); });
    on(els.italicBtn, 'click', function () { toggleStyle('italic', true); });
    on(els.underlineBtn, 'click', function () { toggleStyle('underline', true); });
    on(els.borderBtn, 'click', function () { toggleStyle('border', true); });
    on(els.mergeBtn, 'click', mergeSelection);
    on(els.unmergeBtn, 'click', unmergeSelection);
    on(els.textColor, 'input', function () { applyStyleToSelection({ textColor: els.textColor.value }); });
    on(els.fillColor, 'input', function () { applyStyleToSelection({ fillColor: els.fillColor.value }); });
    on(els.fontFamily, 'change', function () { applyStyleToSelection({ fontFamily: els.fontFamily.value }); });
    on(els.fontSize, 'change', function () { applyStyleToSelection({ fontSize: clamp(parseInt(els.fontSize.value, 10) || 11, 6, 72) }); });
    on(els.numberFormat, 'change', function () { applyStyleToSelection({ numberFormat: els.numberFormat.value || 'general' }); });
    on(els.align, 'change', function () { applyStyleToSelection({ align: els.align.value || '' }); });
    on(els.sortAscBtn, 'click', function () { sortSelection(true); });
    on(els.sortDescBtn, 'click', function () { sortSelection(false); });
    on(els.filterBtn, 'click', toggleFilter);
    on(els.sortDialogBtn, 'click', openSortDialog);
    on(els.applySortDialogBtn, 'click', applySortDialog);
    on(els.removeDupBtn, 'click', removeDuplicates);
    on(els.textColumnsBtn, 'click', function () { openDialog(els.textColumnsDialog); });
    on(els.applyTextColumnsBtn, 'click', applyTextToColumns);
    on(els.hideRowBtn, 'click', hideSelectedRows);
    on(els.hideColBtn, 'click', hideSelectedCols);
    on(els.showAllBtn, 'click', showAllRowsCols);
    on(els.freezeTopBtn, 'click', freezeTopRow);
    on(els.freezeFirstBtn, 'click', freezeFirstColumn);
    on(els.freezePanesBtn, 'click', freezeAtSelection);
    on(els.unfreezeBtn, 'click', unfreezePanes);
    on(els.condFormatBtn, 'click', function () { openDialog(els.conditionalDialog); });
    on(els.clearCondBtn, 'click', clearConditionalRules);
    on(els.applyCondBtn, 'click', applyConditionalRule);
    on(els.validationBtn, 'click', function () { openDialog(els.validationDialog); });
    on(els.clearValidationBtn, 'click', clearValidationRules);
    on(els.applyValidationBtn, 'click', applyValidationRule);
    on(els.namedRangesBtn, 'click', openNamedRangesDialog);
    on(els.saveNamedRangeBtn, 'click', saveNamedRange);
    on(els.deleteNamedRangeBtn, 'click', deleteNamedRange);
    on(els.jumpNamedRangeBtn, 'click', jumpNamedRange);
    on(els.numberFormatBtn, 'click', openNumberFormatDialog);
    on(els.applyNumberFormatBtn, 'click', applyNumberFormatBuilder);
    on(els.formatPainterBtn, 'click', toggleFormatPainter);
    on(els.cellStyleSelect, 'change', applyCellStylePreset);
    on(els.nameBox, 'keydown', handleNameBoxKeydown);
    on(els.formulaInput, 'keydown', handleFormulaKeydown);
    on(els.formulaInput, 'input', function () { updateFormulaHint(); renderFormulaSuggest(els.formulaInput); });
    on(els.gridViewport, 'scroll', scheduleRender);
    on(els.gridViewport, 'mousedown', handleGridMouseDown);
    on(els.gridViewport, 'contextmenu', handleGridContextMenu);
    on(els.gridViewport, 'dblclick', handleGridDblClick);
    on(els.gridViewport, 'keydown', handleGridKeyDown);
    on(document, 'mousemove', handleDocumentMouseMove);
    on(document, 'mouseup', handleDocumentMouseUp);
    on(els.cellEditor, 'keydown', handleCellEditorKeydown);
    on(els.cellEditor, 'input', function () { renderFormulaSuggest(els.cellEditor); });
    on(els.cellEditor, 'blur', commitCellEdit);
    on(els.addSheetBtn, 'click', addSheet);
    on(els.renameSheetBtn, 'click', renameActiveSheet);
    on(els.duplicateSheetBtn, 'click', duplicateActiveSheet);
    on(els.deleteSheetBtn, 'click', deleteActiveSheet);
    on(els.moveSheetLeftBtn, 'click', function () { moveActiveSheet(-1); });
    on(els.moveSheetRightBtn, 'click', function () { moveActiveSheet(1); });
    on(els.zoomInput, 'input', function () {
      state.zoom = clamp(parseInt(els.zoomInput.value, 10) || 100, 75, 150) / 100;
      scheduleRender();
    });
    on(els.localOpenInput, 'change', handleLocalFilePicked);
    on(els.sheetTabs, 'contextmenu', handleSheetContextMenu);
    on(document, 'keydown', handleGlobalKeydown);
    on(document, 'mousedown', closeTransientMenus);
    on(document, 'paste', handleDocumentPaste);
    on(document, 'copy', handleDocumentCopy);
    on(document, 'cut', handleDocumentCut);
    bindMenuBehavior();
  }

  function bindMenuBehavior() {
    var menus = Array.prototype.slice.call(document.querySelectorAll('.menu'));
    menus.forEach(function (menu) {
      menu.addEventListener('toggle', function () {
        if (!menu.open) return;
        menus.forEach(function (other) {
          if (other !== menu) other.removeAttribute('open');
        });
      });
      menu.addEventListener('click', function (event) {
        if (event.target && event.target.closest && event.target.closest('button')) {
          window.setTimeout(function () { menu.removeAttribute('open'); }, 0);
        }
      });
    });
    document.addEventListener('mousedown', function (event) {
      if (event.target && event.target.closest && event.target.closest('.menu')) return;
      menus.forEach(function (menu) { menu.removeAttribute('open'); });
    });
  }

  function initSdk() {
    if (!sdk) return;
    try {
      sdk.setTitle('VellumOS Calc');
      sdk.on('openFile', function (file) {
        openFromHostFile(file).catch(function (error) {
          setStatus('Open failed: ' + errorMessage(error), 'error');
        });
      });
      sdk.on('beforeClose', function () {
        if (!state.workbook || !state.workbook.dirty) return true;
        return window.confirm('Workbook has unsaved changes. Close anyway?');
      });
    } catch (error) {
      setStatus('SDK init warning: ' + errorMessage(error), 'warning');
    }
  }

  function on(node, event, handler) {
    if (node) node.addEventListener(event, handler);
  }

  function createWorkbook() {
    var sheet = createSheet('Sheet1', { allowDuplicate: true });
    return {
      version: 1,
      appVersion: APP_VERSION,
      filename: 'Untitled.ods',
      path: '',
      format: 'ods',
      sheets: [sheet],
      activeSheetId: sheet.id,
      namedRanges: [],
      cellStyles: clone(CELL_STYLE_PRESETS),
      dirty: false,
      lastSaveAt: 0,
      warnings: []
    };
  }

  function createSheet(name, options) {
    var desiredName = String(name || 'Sheet').trim() || 'Sheet';
    var finalName = options && options.allowDuplicate ? desiredName : uniqueSheetName(desiredName);
    return {
      id: makeId('sheet'),
      name: finalName,
      cells: {},
      rows: {},
      cols: {},
      hiddenRows: {},
      hiddenCols: {},
      merges: [],
      filters: null,
      freeze: { rows: 0, cols: 0 },
      conditionalFormats: [],
      validations: [],
      sortSpecs: [],
      filterState: null
    };
  }

  function makeId(prefix) {
    return prefix + '-' + Math.random().toString(36).slice(2, 9) + '-' + Date.now().toString(36);
  }

  function activeSheet() {
    if (!state.workbook) state.workbook = createWorkbook();
    ensureWorkbookShape(state.workbook);
    var id = state.workbook.activeSheetId;
    var sheet = state.workbook.sheets.find(function (item) { return item.id === id; });
    if (!sheet) {
      sheet = state.workbook.sheets[0] || createSheet('Sheet1');
      if (!state.workbook.sheets.length) state.workbook.sheets.push(sheet);
      state.workbook.activeSheetId = sheet.id;
    }
    return sheet;
  }

  function ensureWorkbookShape(workbook) {
    if (!workbook) return;
    if (!Array.isArray(workbook.namedRanges)) workbook.namedRanges = [];
    if (!workbook.cellStyles) workbook.cellStyles = clone(CELL_STYLE_PRESETS);
    (workbook.sheets || []).forEach(ensureSheetShape);
  }

  function ensureSheetShape(sheet) {
    if (!sheet) return;
    if (!Array.isArray(sheet.conditionalFormats)) sheet.conditionalFormats = [];
    if (!Array.isArray(sheet.validations)) sheet.validations = [];
    if (!Array.isArray(sheet.sortSpecs)) sheet.sortSpecs = [];
    if (!sheet.filterState) sheet.filterState = null;
    if (!sheet.freeze) sheet.freeze = { rows: 0, cols: 0 };
  }

  function setActiveSheet(sheetId) {
    var sheet = state.workbook.sheets.find(function (item) { return item.id === sheetId; });
    if (!sheet) return;
    commitCellEdit();
    state.workbook.activeSheetId = sheet.id;
    state.selection = { sheetId: sheet.id, row: 0, col: 0, anchorRow: 0, anchorCol: 0, endRow: 0, endCol: 0 };
    renderAll();
  }

  function uniqueSheetName(base, ignoreId) {
    var normalized = String(base || 'Sheet').trim() || 'Sheet';
    var used = new Set((state.workbook && state.workbook.sheets || []).filter(function (s) {
      return s.id !== ignoreId;
    }).map(function (s) {
      return s.name.toLowerCase();
    }));
    if (!used.has(normalized.toLowerCase())) return normalized;
    var index = 2;
    while (used.has((normalized + ' ' + index).toLowerCase())) index++;
    return normalized + ' ' + index;
  }

  function cellKey(row, col) {
    return colToName(col) + (row + 1);
  }

  function parseCellRef(ref) {
    var match = /^\$?([A-Za-z]+)\$?([1-9][0-9]*)$/.exec(String(ref || '').trim());
    if (!match) return null;
    return { col: nameToCol(match[1]), row: parseInt(match[2], 10) - 1 };
  }

  function parseRangeRef(ref) {
    var parts = String(ref || '').trim().split(':');
    var first = parseCellRef(parts[0]);
    if (!first) return null;
    var second = parts[1] ? parseCellRef(parts[1]) : first;
    if (!second) return null;
    return {
      minRow: Math.min(first.row, second.row),
      maxRow: Math.max(first.row, second.row),
      minCol: Math.min(first.col, second.col),
      maxCol: Math.max(first.col, second.col)
    };
  }

  function rangeToA1(range) {
    return cellKey(range.minRow, range.minCol) + (range.minRow === range.maxRow && range.minCol === range.maxCol ? '' : ':' + cellKey(range.maxRow, range.maxCol));
  }

  function rangeContains(range, row, col) {
    return !!range && row >= range.minRow && row <= range.maxRow && col >= range.minCol && col <= range.maxCol;
  }

  function forRange(range, callback) {
    for (var row = range.minRow; row <= range.maxRow; row++) {
      for (var col = range.minCol; col <= range.maxCol; col++) callback(row, col);
    }
  }

  function filterRangeLabel(range) {
    return range ? rangeToA1(range) : '';
  }

  function colToName(index) {
    var n = index + 1;
    var name = '';
    while (n > 0) {
      var mod = (n - 1) % 26;
      name = String.fromCharCode(65 + mod) + name;
      n = Math.floor((n - mod) / 26);
    }
    return name;
  }

  function nameToCol(name) {
    var value = 0;
    String(name || '').toUpperCase().replace(/[^A-Z]/g, '').split('').forEach(function (ch) {
      value = value * 26 + ch.charCodeAt(0) - 64;
    });
    return Math.max(0, value - 1);
  }

  function getCell(sheet, row, col) {
    return sheet.cells[cellKey(row, col)] || null;
  }

  function ensureCell(sheet, row, col) {
    var key = cellKey(row, col);
    if (!sheet.cells[key]) {
      sheet.cells[key] = { value: '', formula: '', style: {} };
    }
    return sheet.cells[key];
  }

  function cleanCell(cell) {
    if (!cell) return null;
    if (!cell.value && !cell.formula && (!cell.style || !Object.keys(cell.style).length)) return null;
    return cell;
  }

  function setCellRaw(sheet, row, col, raw, options) {
    var value = raw == null ? '' : String(raw);
    var key = cellKey(row, col);
    var cell = ensureCell(sheet, row, col);
    if (value.charAt(0) === '=') {
      cell.formula = value;
      cell.value = '';
    } else {
      cell.formula = '';
      cell.value = value;
    }
    cleanCell(cell);
    if (!sheet.cells[key] || cleanCell(sheet.cells[key])) {
      sheet.cells[key] = cell;
    } else {
      delete sheet.cells[key];
    }
    if (!options || !options.silent) {
      markDirty();
      recalcWorkbook();
      renderAll();
    }
  }

  function getCellRaw(sheet, row, col) {
    var cell = getCell(sheet, row, col);
    if (!cell) return '';
    return cell.formula || cell.value || '';
  }

  function getDisplayValue(sheet, row, col) {
    var cell = getCell(sheet, row, col);
    if (!cell) return '';
    if (cell.formula) {
      var computed = getComputedFormulaValue(sheet, row, col);
      return formatDisplayValue(computed, cell.style || {});
    }
    return formatDisplayValue(parseLiteral(cell.value), cell.style || {});
  }

  function parseLiteral(value) {
    var text = String(value == null ? '' : value);
    if (text.trim() === '') return '';
    var n = Number(text.replace(',', '.'));
    if (/^-?\d+(?:[.,]\d+)?$/.test(text.trim()) && Number.isFinite(n)) return n;
    return text;
  }

  function formatDisplayValue(value, style) {
    if (value == null) return '';
    if (isFormulaError(value)) return formulaErrorText(value);
    if (typeof value === 'number' && Number.isFinite(value)) {
      var fmt = style && style.numberFormat || 'general';
      var decimals = style && style.decimals != null ? clamp(Number(style.decimals), 0, 12) : 2;
      var grouping = !(style && style.thousands === false);
      if (fmt === 'currency') return (style.currency || '$') + new Intl.NumberFormat(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: grouping }).format(value);
      if (fmt === 'percent') return new Intl.NumberFormat(undefined, { style: 'percent', minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value);
      if (fmt === 'number') return new Intl.NumberFormat(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: grouping }).format(value);
      if (fmt === 'custom' && style.pattern) return applyCustomNumberPattern(value, style.pattern);
      if (fmt === 'date') {
        var epoch = new Date(Date.UTC(1899, 11, 30));
        var date = new Date(epoch.getTime() + value * 86400000);
        return Number.isFinite(date.getTime()) ? date.toLocaleDateString() : String(value);
      }
      return String(Math.round(value * 1000000000000) / 1000000000000);
    }
    if (value && typeof value === 'object') {
      if (value.value != null) return String(value.value);
      if (value.message) return String(value.message);
    }
    return String(value);
  }

  function isFormulaError(value) {
    if (!value) return false;
    if (typeof value === 'string') return /^#(?:DIV\/0!|VALUE!|REF!|NAME\?|N\/A|NUM!|NULL!|ERROR!)$/.test(value);
    return typeof value === 'object' && (value.type || value.value) && /ERROR|DIV|VALUE|REF|NAME|N\/A|NUM|NULL/i.test(String(value.type || value.value));
  }

  function applyCustomNumberPattern(value, pattern) {
    var text = String(pattern || '');
    var decimals = 0;
    var match = /\.(0+)/.exec(text);
    if (match) decimals = match[1].length;
    var out = new Intl.NumberFormat(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: text.indexOf(',') >= 0 }).format(value);
    if (text.indexOf('%') >= 0) out = new Intl.NumberFormat(undefined, { style: 'percent', minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value);
    return out;
  }

  function formulaErrorText(value) {
    if (typeof value === 'string') return value;
    if (value && value.value) return String(value.value);
    if (value && value.type) {
      var type = String(value.type).toUpperCase();
      if (type.indexOf('DIV') >= 0) return '#DIV/0!';
      if (type.indexOf('REF') >= 0) return '#REF!';
      if (type.indexOf('VALUE') >= 0) return '#VALUE!';
      if (type.indexOf('NAME') >= 0) return '#NAME?';
      if (type.indexOf('NUM') >= 0) return '#NUM!';
      if (type.indexOf('NA') >= 0 || type.indexOf('N_A') >= 0) return '#N/A';
    }
    return '#ERROR!';
  }

  function getHyperFormulaClass() {
    var hf = window.HyperFormula;
    if (!hf) return null;
    return hf.HyperFormula || hf.default || hf;
  }

  function recalcWorkbook() {
    state.warnings = [];
    var HF = getHyperFormulaClass();
    state.engine = null;
    state.engineSheetIds = new Map();
    if (!HF || typeof HF.buildFromSheets !== 'function') {
      state.formulaBackend = 'fallback';
      state.warnings.push('HyperFormula bundle was not available. Using limited fallback formulas.');
      renderWarnings();
      return;
    }
    try {
      var sheets = {};
      state.workbook.sheets.forEach(function (sheet) {
        sheets[sheet.name] = sheetToMatrix(sheet);
      });
      state.engine = HF.buildFromSheets(sheets, {
        licenseKey: 'gpl-v3',
        useColumnIndex: true,
        useStats: false
      });
      state.workbook.sheets.forEach(function (sheet) {
        state.engineSheetIds.set(sheet.id, state.engine.getSheetId(sheet.name));
      });
      state.formulaBackend = 'HyperFormula';
    } catch (error) {
      state.formulaBackend = 'fallback';
      state.warnings.push('HyperFormula failed for this workbook: ' + errorMessage(error));
    }
    renderWarnings();
  }

  function sheetToMatrix(sheet) {
    var bounds = usedBounds(sheet);
    var rows = Math.max(1, bounds.maxRow + 1);
    var cols = Math.max(1, bounds.maxCol + 1);
    var matrix = [];
    for (var r = 0; r < rows; r++) {
      var line = [];
      for (var c = 0; c < cols; c++) {
        var cell = getCell(sheet, r, c);
        if (!cell) {
          line.push(null);
        } else if (cell.formula) {
          line.push(formulaForEngine(cell.formula));
        } else {
          line.push(parseLiteral(cell.value));
        }
      }
      matrix.push(line);
    }
    return matrix;
  }

  function formulaForEngine(formula) {
    var out = String(formula || '');
    (state.workbook && state.workbook.namedRanges || []).forEach(function (item) {
      var targetSheet = state.workbook.sheets.find(function (s) { return s.id === item.sheetId; });
      if (!targetSheet) return;
      var replacement = "'" + targetSheet.name.replace(/'/g, "''") + "'!" + item.range;
      out = out.replace(new RegExp('\\b' + escapeRegExp(item.name) + '\\b', 'g'), replacement);
    });
    return out;
  }

  function getComputedFormulaValue(sheet, row, col) {
    if (state.engine) {
      try {
        var sheetId = state.engineSheetIds.get(sheet.id);
        if (sheetId != null) {
          return state.engine.getCellValue({ sheet: sheetId, row: row, col: col });
        }
      } catch (error) {
        return '#ERROR!';
      }
    }
    return computeFallbackFormula(sheet, row, col);
  }

  function computeFallbackFormula(sheet, row, col) {
    var cell = getCell(sheet, row, col);
    if (!cell || !cell.formula) return '';
    try {
      var parser = new FormulaParser(sheet, row, col, cell.formula.slice(1));
      return parser.parse();
    } catch (error) {
      return '#ERROR!';
    }
  }

  function FormulaParser(sheet, row, col, text) {
    this.sheet = sheet;
    this.row = row;
    this.col = col;
    this.text = text;
    this.pos = 0;
  }

  FormulaParser.prototype.parse = function () {
    var value = this.parseComparison();
    this.skip();
    if (this.pos < this.text.length) throw new Error('Unexpected token');
    return value;
  };
  FormulaParser.prototype.peek = function () { return this.text.charAt(this.pos); };
  FormulaParser.prototype.skip = function () { while (/\s/.test(this.peek())) this.pos++; };
  FormulaParser.prototype.consume = function (ch) {
    this.skip();
    if (this.text.charAt(this.pos) === ch) {
      this.pos++;
      return true;
    }
    return false;
  };
  FormulaParser.prototype.parseComparison = function () {
    var left = this.parseExpression();
    this.skip();
    var ops = ['>=', '<=', '<>', '>', '<', '='];
    for (var i = 0; i < ops.length; i++) {
      var op = ops[i];
      if (this.text.slice(this.pos, this.pos + op.length) === op) {
        this.pos += op.length;
        var right = this.parseExpression();
        if (op === '>=') return numeric(left) >= numeric(right);
        if (op === '<=') return numeric(left) <= numeric(right);
        if (op === '<>') return left !== right;
        if (op === '>') return numeric(left) > numeric(right);
        if (op === '<') return numeric(left) < numeric(right);
        return String(left) === String(right);
      }
    }
    return left;
  };
  FormulaParser.prototype.parseExpression = function () {
    var value = this.parseTerm();
    while (true) {
      this.skip();
      if (this.consume('+')) value = numeric(value) + numeric(this.parseTerm());
      else if (this.consume('-')) value = numeric(value) - numeric(this.parseTerm());
      else return value;
    }
  };
  FormulaParser.prototype.parseTerm = function () {
    var value = this.parsePower();
    while (true) {
      this.skip();
      if (this.consume('*')) value = numeric(value) * numeric(this.parsePower());
      else if (this.consume('/')) {
        var divisor = numeric(this.parsePower());
        if (!divisor) return '#DIV/0!';
        value = numeric(value) / divisor;
      } else return value;
    }
  };
  FormulaParser.prototype.parsePower = function () {
    var value = this.parseFactor();
    this.skip();
    if (this.consume('^')) value = Math.pow(numeric(value), numeric(this.parsePower()));
    return value;
  };
  FormulaParser.prototype.parseFactor = function () {
    this.skip();
    if (this.consume('+')) return this.parseFactor();
    if (this.consume('-')) return -numeric(this.parseFactor());
    if (this.consume('(')) {
      var inner = this.parseComparison();
      if (!this.consume(')')) throw new Error('Missing )');
      return inner;
    }
    var ch = this.peek();
    if (ch === '"' || ch === "'") return this.parseString();
    if (/[0-9.]/.test(ch)) return this.parseNumber();
    if (/[A-Za-z_]/.test(ch)) return this.parseIdentifier();
    throw new Error('Unexpected factor');
  };
  FormulaParser.prototype.parseNumber = function () {
    var start = this.pos;
    while (/[0-9.]/.test(this.peek())) this.pos++;
    return Number(this.text.slice(start, this.pos)) || 0;
  };
  FormulaParser.prototype.parseString = function () {
    var quote = this.peek();
    this.pos++;
    var out = '';
    while (this.pos < this.text.length && this.peek() !== quote) out += this.text.charAt(this.pos++);
    this.consume(quote);
    return out;
  };
  FormulaParser.prototype.parseIdentifier = function () {
    var start = this.pos;
    while (/[A-Za-z0-9_.$]/.test(this.peek())) this.pos++;
    var name = this.text.slice(start, this.pos);
    this.skip();
    if (this.consume('!')) {
      var targetSheet = state.workbook.sheets.find(function (s) { return s.name.toLowerCase() === name.toLowerCase(); }) || this.sheet;
      return this.parseReferenceOrRange(targetSheet);
    }
    if (this.consume('(')) return this.callFunction(name);
    var ref = parseCellRef(name);
    if (ref) return this.readRef(this.sheet, ref.row, ref.col);
    if (/^(TRUE|FALSE)$/i.test(name)) return /^TRUE$/i.test(name);
    return name;
  };
  FormulaParser.prototype.parseReferenceOrRange = function (targetSheet) {
    this.skip();
    var start = this.pos;
    while (/[A-Za-z0-9$]/.test(this.peek())) this.pos++;
    var first = parseCellRef(this.text.slice(start, this.pos));
    if (!first) throw new Error('Bad reference');
    this.skip();
    if (this.consume(':')) {
      var secondStart = this.pos;
      while (/[A-Za-z0-9$]/.test(this.peek())) this.pos++;
      var second = parseCellRef(this.text.slice(secondStart, this.pos));
      return this.readRange(targetSheet, first, second);
    }
    return this.readRef(targetSheet, first.row, first.col);
  };
  FormulaParser.prototype.readRef = function (sheet, row, col) {
    var cell = getCell(sheet, row, col);
    if (!cell) return 0;
    if (cell.formula && !(sheet === this.sheet && row === this.row && col === this.col)) return computeFallbackFormula(sheet, row, col);
    return parseLiteral(cell.value);
  };
  FormulaParser.prototype.readRange = function (sheet, first, second) {
    var out = [];
    var minRow = Math.min(first.row, second.row);
    var maxRow = Math.max(first.row, second.row);
    var minCol = Math.min(first.col, second.col);
    var maxCol = Math.max(first.col, second.col);
    for (var r = minRow; r <= maxRow; r++) {
      for (var c = minCol; c <= maxCol; c++) out.push(this.readRef(sheet, r, c));
    }
    return out;
  };
  FormulaParser.prototype.callFunction = function (name) {
    var args = [];
    while (this.pos < this.text.length && !this.consume(')')) {
      this.skip();
      var rangeStart = this.pos;
      while (/[A-Za-z0-9$]/.test(this.peek())) this.pos++;
      var maybeFirst = parseCellRef(this.text.slice(rangeStart, this.pos));
      this.skip();
      if (maybeFirst && this.consume(':')) {
        var secondStart = this.pos;
        while (/[A-Za-z0-9$]/.test(this.peek())) this.pos++;
        var maybeSecond = parseCellRef(this.text.slice(secondStart, this.pos));
        args.push(this.readRange(this.sheet, maybeFirst, maybeSecond));
      } else {
        this.pos = rangeStart;
        args.push(this.parseComparison());
      }
      this.skip();
      this.consume(',');
    }
    var flat = args.reduce(function (acc, arg) { return acc.concat(Array.isArray(arg) ? arg : [arg]); }, []);
    var upper = String(name).toUpperCase();
    if (upper === 'SUM') return flat.reduce(function (a, b) { return a + numeric(b); }, 0);
    if (upper === 'AVERAGE') return flat.length ? flat.reduce(function (a, b) { return a + numeric(b); }, 0) / flat.length : 0;
    if (upper === 'MIN') return Math.min.apply(Math, flat.map(numeric));
    if (upper === 'MAX') return Math.max.apply(Math, flat.map(numeric));
    if (upper === 'COUNT') return flat.filter(function (v) { return Number.isFinite(Number(v)); }).length;
    if (upper === 'IF') return args[0] ? args[1] : args[2];
    if (upper === 'ROUND') return Number(numeric(args[0]).toFixed(clamp(numeric(args[1]), 0, 12)));
    if (upper === 'ABS') return Math.abs(numeric(args[0]));
    if (upper === 'CONCAT' || upper === 'CONCATENATE') return flat.join('');
    return '#NAME?';
  };

  function numeric(value) {
    if (Array.isArray(value)) return numeric(value[0]);
    if (typeof value === 'boolean') return value ? 1 : 0;
    if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
    var n = Number(String(value == null ? '' : value).replace(',', '.'));
    return Number.isFinite(n) ? n : 0;
  }

  function usedBounds(sheet) {
    var maxRow = 0;
    var maxCol = 0;
    Object.keys(sheet.cells || {}).forEach(function (key) {
      var ref = parseCellRef(key);
      if (!ref) return;
      maxRow = Math.max(maxRow, ref.row);
      maxCol = Math.max(maxCol, ref.col);
    });
    Object.keys(sheet.rows || {}).forEach(function (row) { maxRow = Math.max(maxRow, Number(row) || 0); });
    Object.keys(sheet.cols || {}).forEach(function (col) { maxCol = Math.max(maxCol, Number(col) || 0); });
    (sheet.merges || []).forEach(function (merge) {
      maxRow = Math.max(maxRow, merge.row + merge.rowspan - 1);
      maxCol = Math.max(maxCol, merge.col + merge.colspan - 1);
    });
    return { maxRow: maxRow, maxCol: maxCol };
  }

  function renderAll() {
    renderTop();
    renderFormulaBar();
    renderTabs();
    renderWarnings();
    renderRulesPanel();
    renderGrid();
    updateToolbarState();
  }

  function scheduleRender() {
    if (state.renderTimer) return;
    state.renderTimer = window.requestAnimationFrame(function () {
      state.renderTimer = 0;
      renderGrid();
    });
  }

  function renderTop() {
    var wb = state.workbook;
    els.fileLabel.textContent = wb.path || wb.filename || 'Untitled workbook';
    els.saveState.textContent = wb.dirty ? 'Dirty' : 'Saved';
    els.saveState.classList.toggle('dirty', !!wb.dirty);
    els.saveState.classList.remove('error');
  }

  function renderFormulaBar() {
    var sheet = activeSheet();
    var sel = normalizedSelection();
    var ref = cellKey(state.selection.row, state.selection.col);
    els.nameBox.value = sel.minRow === sel.maxRow && sel.minCol === sel.maxCol
      ? ref
      : cellKey(sel.minRow, sel.minCol) + ':' + cellKey(sel.maxRow, sel.maxCol);
    els.formulaInput.value = getCellRaw(sheet, state.selection.row, state.selection.col);
    updateFormulaHint();
    var cell = getCell(sheet, state.selection.row, state.selection.col);
    var style = cell && cell.style || {};
    els.fontFamily.value = style.fontFamily || 'Arial';
    els.fontSize.value = style.fontSize || 11;
    els.numberFormat.value = style.numberFormat || 'general';
    els.align.value = style.align || '';
    els.textColor.value = safeColor(style.textColor || '#111827');
    els.fillColor.value = safeColor(style.fillColor || '#ffffff');
    els.boldBtn.classList.toggle('active', !!style.bold);
    els.italicBtn.classList.toggle('active', !!style.italic);
    els.underlineBtn.classList.toggle('active', !!style.underline);
    els.borderBtn.classList.toggle('active', !!style.border);
  }

  function updateToolbarState() {
    var freeze = normalizedFreeze(activeSheet());
    els.undoBtn.disabled = !state.history.length;
    els.redoBtn.disabled = !state.redo.length;
    els.deleteSheetBtn.disabled = state.workbook.sheets.length <= 1;
    els.moveSheetLeftBtn.disabled = state.workbook.sheets.findIndex(function (s) { return s.id === state.workbook.activeSheetId; }) <= 0;
    els.moveSheetRightBtn.disabled = state.workbook.sheets.findIndex(function (s) { return s.id === state.workbook.activeSheetId; }) >= state.workbook.sheets.length - 1;
    els.findBtn.classList.toggle('active', !els.findPanel.hidden);
    els.freezeTopBtn.classList.toggle('active', freeze.rows > 0);
    els.freezeFirstBtn.classList.toggle('active', freeze.cols > 0);
    els.freezePanesBtn.classList.toggle('active', freeze.rows > 0 || freeze.cols > 0);
  }

  function renderWarnings() {
    var warnings = [].concat(state.warnings || [], state.workbook && state.workbook.warnings || []);
    if (!warnings.length) {
      els.warningsPanel.textContent = 'No warnings.';
      els.warningsPanel.classList.remove('has-warning');
      return;
    }
    els.warningsPanel.textContent = warnings.join('\n');
    els.warningsPanel.classList.add('has-warning');
  }

  function renderRulesPanel() {
    if (!els.rulesPanel) return;
    var sheet = activeSheet();
    var parts = [];
    var filter = sheet.filterState;
    if (filter && filter.active) parts.push('Filter: ' + filterRangeLabel(filter.range) + ', ' + visibleRowCount(sheet) + ' visible row(s).');
    if ((sheet.conditionalFormats || []).length) parts.push('Conditional rules: ' + sheet.conditionalFormats.length);
    if ((sheet.validations || []).length) parts.push('Validation rules: ' + sheet.validations.length);
    if ((state.workbook.namedRanges || []).length) parts.push('Named ranges: ' + state.workbook.namedRanges.length);
    if (!parts.length) {
      els.rulesPanel.textContent = 'No filters or rules.';
      els.rulesPanel.classList.remove('has-warning');
      return;
    }
    els.rulesPanel.textContent = parts.join('\n');
    els.rulesPanel.classList.add('has-warning');
  }

  function renderTabs() {
    els.sheetTabs.innerHTML = '';
    state.workbook.sheets.forEach(function (sheet) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'sheet-tab' + (sheet.id === state.workbook.activeSheetId ? ' active' : '');
      button.textContent = sheet.name;
      button.dataset.sheetId = sheet.id;
      button.addEventListener('click', function () { setActiveSheet(sheet.id); });
      button.addEventListener('dblclick', renameActiveSheet);
      els.sheetTabs.appendChild(button);
    });
  }

  function renderGrid() {
    var sheet = activeSheet();
    var viewport = els.gridViewport;
    var canvas = els.gridCanvas;
    var scrollLeft = viewport.scrollLeft;
    var scrollTop = viewport.scrollTop;
    var scale = state.zoom || 1;
    var rowHeightDefault = Math.round(DEFAULT_ROW_HEIGHT * scale);
    var colWidthDefault = Math.round(DEFAULT_COL_WIDTH * scale);
    var totalWidth = ROW_HEADER_WIDTH + estimateSheetWidth(sheet, colWidthDefault);
    var totalHeight = HEADER_HEIGHT + estimateSheetHeight(sheet, rowHeightDefault);
    canvas.style.width = totalWidth + 'px';
    canvas.style.height = totalHeight + 'px';
    canvas.innerHTML = '';

    appendCorner(canvas);
    var freeze = normalizedFreeze(sheet);
    var visibleCols = mergeFrozenIndexes(sheet, 'col', visibleIndexes(sheet, 'col', scrollLeft, viewport.clientWidth, ROW_HEADER_WIDTH, colWidthDefault, DEFAULT_COLS), freeze.cols, colWidthDefault, DEFAULT_COLS);
    var visibleRows = mergeFrozenIndexes(sheet, 'row', visibleIndexes(sheet, 'row', scrollTop, viewport.clientHeight, HEADER_HEIGHT, rowHeightDefault, DEFAULT_ROWS), freeze.rows, rowHeightDefault, DEFAULT_ROWS);
    visibleCols.forEach(function (info) { appendColHeader(canvas, sheet, info, scrollLeft, freeze); });
    visibleRows.forEach(function (info) { appendRowHeader(canvas, sheet, info, scrollTop, freeze); });
    visibleRows.forEach(function (rowInfo) {
      visibleCols.forEach(function (colInfo) {
        appendCell(canvas, sheet, rowInfo, colInfo, scrollLeft, scrollTop, freeze);
      });
    });
    appendFreezeSplits(canvas, sheet, freeze, scrollLeft, scrollTop, colWidthDefault, rowHeightDefault);
  }

  function appendCorner(canvas) {
    var node = document.createElement('div');
    node.className = 'grid-corner';
    setBox(node, 0, 0, ROW_HEADER_WIDTH, HEADER_HEIGHT);
    node.textContent = '';
    canvas.appendChild(node);
  }

  function appendColHeader(canvas, sheet, info, scrollLeft, freeze) {
    var node = document.createElement('div');
    node.className = 'grid-col-header';
    if (state.selection.col === info.index) node.classList.add('selected');
    if (sheet.hiddenCols[info.index]) node.classList.add('hidden-marker');
    setBox(node, ROW_HEADER_WIDTH + info.offset, 0, info.size, HEADER_HEIGHT);
    applyFrozenTransform(node, info.index < freeze.cols, false, scrollLeft, 0);
    node.textContent = colToName(info.index);
    node.dataset.col = String(info.index);
    node.addEventListener('click', function (event) {
      if (event.shiftKey) extendSelection(DEFAULT_ROWS - 1, info.index);
      else selectRange(0, info.index, DEFAULT_ROWS - 1, info.index);
    });
    var handle = document.createElement('span');
    handle.className = 'col-resize-handle';
    handle.addEventListener('mousedown', function (event) {
      event.preventDefault();
      pushHistoryPoint();
      state.resize = { type: 'col', index: info.index, start: event.clientX, original: info.size };
    });
    handle.addEventListener('dblclick', function (event) {
      event.preventDefault();
      autoFitCols(info.index, info.index);
    });
    node.appendChild(handle);
    canvas.appendChild(node);
  }

  function appendRowHeader(canvas, sheet, info, scrollTop, freeze) {
    var node = document.createElement('div');
    node.className = 'grid-row-header';
    if (state.selection.row === info.index) node.classList.add('selected');
    if (sheet.hiddenRows[info.index]) node.classList.add('hidden-marker');
    setBox(node, 0, HEADER_HEIGHT + info.offset, ROW_HEADER_WIDTH, info.size);
    applyFrozenTransform(node, false, info.index < freeze.rows, 0, scrollTop);
    node.textContent = String(info.index + 1);
    node.dataset.row = String(info.index);
    node.addEventListener('click', function (event) {
      if (event.shiftKey) extendSelection(info.index, DEFAULT_COLS - 1);
      else selectRange(info.index, 0, info.index, DEFAULT_COLS - 1);
    });
    var handle = document.createElement('span');
    handle.className = 'row-resize-handle';
    handle.addEventListener('mousedown', function (event) {
      event.preventDefault();
      pushHistoryPoint();
      state.resize = { type: 'row', index: info.index, start: event.clientY, original: info.size };
    });
    handle.addEventListener('dblclick', function (event) {
      event.preventDefault();
      autoFitRows(info.index, info.index);
    });
    node.appendChild(handle);
    canvas.appendChild(node);
  }

  function appendCell(canvas, sheet, rowInfo, colInfo, scrollLeft, scrollTop, freeze) {
    var row = rowInfo.index;
    var col = colInfo.index;
    var merge = mergeAt(sheet, row, col);
    if (merge && (merge.row !== row || merge.col !== col)) return;
    var cell = getCell(sheet, row, col);
    var node = document.createElement('div');
    node.className = 'grid-cell';
    node.dataset.row = String(row);
    node.dataset.col = String(col);
    var width = merge ? mergedWidth(sheet, col, merge.colspan) : colInfo.size;
    var height = merge ? mergedHeight(sheet, row, merge.rowspan) : rowInfo.size;
    setBox(node, ROW_HEADER_WIDTH + colInfo.offset, HEADER_HEIGHT + rowInfo.offset, width, height);
    applyFrozenTransform(node, col < freeze.cols, row < freeze.rows, scrollLeft, scrollTop);
    var display = getDisplayValue(sheet, row, col);
    node.textContent = display;
    var value = cell && cell.formula ? getComputedFormulaValue(sheet, row, col) : parseLiteral(cell && cell.value);
    if (typeof value === 'number') node.classList.add('number');
    if (isFormulaError(value)) node.classList.add('formula-error');
    applyCellStyle(node, cell && cell.style || {});
    applyCellStyle(node, conditionalStyleForCell(sheet, row, col));
    if (isValidationError(sheet, row, col)) node.classList.add('validation-error');
    if (isInSelection(row, col)) node.classList.add('in-selection');
    if (state.selection.row === row && state.selection.col === col) {
      node.classList.add('selected', 'active-cell', 'fill-source');
    }
    if (isFindHit(sheet.id, row, col)) node.classList.add('find-hit');
    if (isCurrentFindHit(sheet.id, row, col)) node.classList.add('find-current');
    if (filterColumnHasRule(sheet, col)) appendFilterGlyph(node, sheet, row, col);
    node.addEventListener('mousedown', function (event) {
      if (isFormulaEditing()) {
        beginFormulaPick(row, col, event);
        event.preventDefault();
        return;
      }
      if (event.target === node && event.offsetX >= node.clientWidth - 9 && event.offsetY >= node.clientHeight - 9) {
        state.fillDrag = { source: normalizedSelection(), startRow: row, startCol: col, endRow: row, endCol: col };
        event.preventDefault();
        return;
      }
      if (event.shiftKey) {
        extendSelection(row, col);
      } else {
        selectCell(row, col);
      }
      event.preventDefault();
    });
    canvas.appendChild(node);
  }

  function mergeAt(sheet, row, col) {
    var merges = sheet.merges || [];
    for (var i = 0; i < merges.length; i++) {
      var merge = merges[i];
      if (row >= merge.row && row < merge.row + merge.rowspan && col >= merge.col && col < merge.col + merge.colspan) return merge;
    }
    return null;
  }

  function mergedWidth(sheet, col, colspan) {
    var total = 0;
    for (var c = col; c < col + colspan; c++) total += sheet.hiddenCols[c] ? 8 : colWidth(sheet, c, DEFAULT_COL_WIDTH * state.zoom);
    return total;
  }

  function mergedHeight(sheet, row, rowspan) {
    var total = 0;
    for (var r = row; r < row + rowspan; r++) total += sheet.hiddenRows[r] ? 8 : rowHeight(sheet, r, DEFAULT_ROW_HEIGHT * state.zoom);
    return total;
  }

  function setBox(node, left, top, width, height) {
    node.style.left = Math.round(left) + 'px';
    node.style.top = Math.round(top) + 'px';
    node.style.width = Math.round(width) + 'px';
    node.style.height = Math.round(height) + 'px';
  }

  function applyCellStyle(node, style) {
    if (!style) return;
    if (style.fontFamily) node.style.fontFamily = style.fontFamily;
    if (style.fontSize) node.style.fontSize = style.fontSize + 'px';
    if (style.bold) node.style.fontWeight = '700';
    if (style.italic) node.style.fontStyle = 'italic';
    if (style.underline) node.style.textDecoration = 'underline';
    if (style.textColor) node.style.color = style.textColor;
    if (style.fillColor) node.style.backgroundColor = style.fillColor;
    if (style.align) node.style.justifyContent = style.align === 'right' ? 'flex-end' : style.align === 'center' ? 'center' : 'flex-start';
    if (style.border) node.style.boxShadow = 'inset 0 0 0 1px #334155';
  }

  function appendFilterGlyph(node, sheet, row, col) {
    var filter = sheet.filterState;
    if (!filter || !filter.range || row !== filter.range.minRow) return;
    var glyph = document.createElement('button');
    glyph.type = 'button';
    glyph.textContent = filter.columns && filter.columns[col] ? 'F' : 'v';
    glyph.title = 'Filter column';
    glyph.style.cssText = 'position:absolute;right:2px;top:2px;width:18px;height:18px;min-height:18px;padding:0;font-size:10px;';
    glyph.addEventListener('mousedown', function (event) {
      event.preventDefault();
      event.stopPropagation();
      openFilterPopup(sheet, col, glyph.getBoundingClientRect());
    });
    node.appendChild(glyph);
  }

  function filterColumnHasRule(sheet, col) {
    var filter = sheet.filterState;
    return !!(filter && filter.active && filter.range && col >= filter.range.minCol && col <= filter.range.maxCol);
  }

  function conditionalStyleForCell(sheet, row, col) {
    var out = {};
    (sheet.conditionalFormats || []).forEach(function (rule) {
      if (!rangeContains(rule.range, row, col)) return;
      if (conditionalRuleMatches(sheet, rule, row, col)) Object.assign(out, rule.type === 'colorScale' ? colorScaleStyle(sheet, rule, row, col) : (rule.style || {}));
    });
    return out;
  }

  function conditionalRuleMatches(sheet, rule, row, col) {
    var value = getCellDisplayComparable(sheet, row, col);
    var target = rule.value || '';
    if (rule.type === 'greater') return Number(value) > Number(target);
    if (rule.type === 'less') return Number(value) < Number(target);
    if (rule.type === 'equal') return String(value) === String(target);
    if (rule.type === 'contains') return String(value).toLowerCase().indexOf(String(target).toLowerCase()) >= 0;
    if (rule.type === 'duplicate') return duplicateValueInRange(sheet, rule.range, value);
    if (rule.type === 'colorScale') return Number.isFinite(Number(value));
    return false;
  }

  function colorScaleStyle(sheet, rule, row, col) {
    var values = [];
    forRange(rule.range, function (r, c) {
      var n = Number(getCellDisplayComparable(sheet, r, c));
      if (Number.isFinite(n)) values.push(n);
    });
    var n = Number(getCellDisplayComparable(sheet, row, col));
    if (!values.length || !Number.isFinite(n)) return rule.style || {};
    var min = Math.min.apply(Math, values);
    var max = Math.max.apply(Math, values);
    var t = max === min ? 1 : (n - min) / (max - min);
    return { fillColor: mixColor('#fee2e2', '#bbf7d0', t), textColor: '#111827' };
  }

  function mixColor(a, b, t) {
    t = clamp(t, 0, 1);
    var ar = parseInt(a.slice(1, 3), 16), ag = parseInt(a.slice(3, 5), 16), ab = parseInt(a.slice(5, 7), 16);
    var br = parseInt(b.slice(1, 3), 16), bg = parseInt(b.slice(3, 5), 16), bb = parseInt(b.slice(5, 7), 16);
    return '#' + [ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t].map(function (v) {
      return Math.round(v).toString(16).padStart(2, '0');
    }).join('');
  }

  function duplicateValueInRange(sheet, range, value) {
    var count = 0;
    forRange(range, function (row, col) {
      if (String(getCellDisplayComparable(sheet, row, col)) === String(value)) count++;
    });
    return value !== '' && count > 1;
  }

  function getCellDisplayComparable(sheet, row, col) {
    var cell = getCell(sheet, row, col);
    if (!cell) return '';
    if (cell.formula) return getComputedFormulaValue(sheet, row, col);
    return parseLiteral(cell.value);
  }

  function isValidationError(sheet, row, col) {
    var rules = sheet.validations || [];
    for (var i = 0; i < rules.length; i++) {
      var rule = rules[i];
      if (rangeContains(rule.range, row, col) && !validationRuleAllows(sheet, rule, row, col)) return true;
    }
    return false;
  }

  function validationRuleAllows(sheet, rule, row, col) {
    var raw = getCellRaw(sheet, row, col);
    if (!raw) return !rule.required;
    if (rule.type === 'list') {
      return (rule.values || []).map(String).indexOf(String(raw)) >= 0;
    }
    if (rule.type === 'number') {
      var n = Number(raw);
      if (!Number.isFinite(n)) return false;
      if (rule.min !== '' && rule.min != null && n < Number(rule.min)) return false;
      if (rule.max !== '' && rule.max != null && n > Number(rule.max)) return false;
    }
    return true;
  }

  function estimateSheetWidth(sheet, defaultWidth) {
    var total = 0;
    for (var c = 0; c < DEFAULT_COLS; c++) total += sheet.hiddenCols[c] ? 8 : colWidth(sheet, c, defaultWidth);
    return total;
  }

  function estimateSheetHeight(sheet, defaultHeight) {
    var total = 0;
    for (var r = 0; r < DEFAULT_ROWS; r++) total += sheet.hiddenRows[r] ? 8 : rowHeight(sheet, r, defaultHeight);
    return total;
  }

  function visibleIndexes(sheet, type, scroll, viewportSize, headerOffset, defaultSize, max) {
    var result = [];
    var offset = 0;
    var start = Math.max(0, scroll - headerOffset - defaultSize * 3);
    var end = scroll - headerOffset + viewportSize + defaultSize * 3;
    for (var i = 0; i < max; i++) {
      var size = type === 'col' ? (sheet.hiddenCols[i] ? 8 : colWidth(sheet, i, defaultSize)) : (sheet.hiddenRows[i] ? 8 : rowHeight(sheet, i, defaultSize));
      if (offset + size >= start && offset <= end) result.push({ index: i, offset: offset, size: size });
      offset += size;
      if (offset > end && result.length) break;
    }
    return result;
  }

  function normalizedFreeze(sheet) {
    var freeze = sheet.freeze || {};
    return {
      rows: clamp(parseInt(freeze.rows || 0, 10) || 0, 0, 100),
      cols: clamp(parseInt(freeze.cols || 0, 10) || 0, 0, 50)
    };
  }

  function mergeFrozenIndexes(sheet, type, visible, freezeCount, defaultSize, max) {
    var byIndex = new Map();
    visible.forEach(function (info) { byIndex.set(info.index, info); });
    for (var i = 0; i < Math.min(freezeCount, max); i++) {
      if (!byIndex.has(i)) byIndex.set(i, indexInfo(sheet, type, i, defaultSize));
    }
    return Array.from(byIndex.values()).sort(function (a, b) { return a.index - b.index; });
  }

  function indexInfo(sheet, type, index, defaultSize) {
    var offset = 0;
    for (var i = 0; i < index; i++) {
      offset += type === 'col'
        ? (sheet.hiddenCols[i] ? 8 : colWidth(sheet, i, defaultSize))
        : (sheet.hiddenRows[i] ? 8 : rowHeight(sheet, i, defaultSize));
    }
    var size = type === 'col'
      ? (sheet.hiddenCols[index] ? 8 : colWidth(sheet, index, defaultSize))
      : (sheet.hiddenRows[index] ? 8 : rowHeight(sheet, index, defaultSize));
    return { index: index, offset: offset, size: size };
  }

  function applyFrozenTransform(node, frozenCol, frozenRow, scrollLeft, scrollTop) {
    if (!frozenCol && !frozenRow) return;
    node.classList.add('frozen-pane');
    if (frozenCol && frozenRow) node.classList.add('frozen-both');
    node.style.transform = 'translate(' + (frozenCol ? scrollLeft : 0) + 'px,' + (frozenRow ? scrollTop : 0) + 'px)';
  }

  function appendFreezeSplits(canvas, sheet, freeze, scrollLeft, scrollTop, colDefault, rowDefault) {
    if (freeze.cols > 0) {
      var x = ROW_HEADER_WIDTH;
      for (var c = 0; c < freeze.cols; c++) x += sheet.hiddenCols[c] ? 8 : colWidth(sheet, c, colDefault);
      var v = document.createElement('div');
      v.className = 'freeze-split-v';
      v.style.left = Math.round(x + scrollLeft) + 'px';
      v.style.top = scrollTop + 'px';
      v.style.height = els.gridViewport.clientHeight + 'px';
      canvas.appendChild(v);
    }
    if (freeze.rows > 0) {
      var y = HEADER_HEIGHT;
      for (var r = 0; r < freeze.rows; r++) y += sheet.hiddenRows[r] ? 8 : rowHeight(sheet, r, rowDefault);
      var h = document.createElement('div');
      h.className = 'freeze-split-h';
      h.style.left = scrollLeft + 'px';
      h.style.top = Math.round(y + scrollTop) + 'px';
      h.style.width = els.gridViewport.clientWidth + 'px';
      canvas.appendChild(h);
    }
  }

  function colWidth(sheet, col, fallback) {
    var meta = sheet.cols[col];
    return clamp(meta && meta.width || fallback || DEFAULT_COL_WIDTH, MIN_COL_WIDTH, 400);
  }

  function rowHeight(sheet, row, fallback) {
    var meta = sheet.rows[row];
    return clamp(meta && meta.height || fallback || DEFAULT_ROW_HEIGHT, MIN_ROW_HEIGHT, 120);
  }

  function selectCell(row, col) {
    var sheet = activeSheet();
    state.selection = { sheetId: sheet.id, row: clamp(row, 0, DEFAULT_ROWS - 1), col: clamp(col, 0, DEFAULT_COLS - 1), anchorRow: row, anchorCol: col, endRow: row, endCol: col };
    ensureCellVisible(state.selection.row, state.selection.col);
    renderAll();
    els.gridViewport.focus();
  }

  function selectRange(row1, col1, row2, col2) {
    var sheet = activeSheet();
    state.selection = { sheetId: sheet.id, row: row1, col: col1, anchorRow: row1, anchorCol: col1, endRow: row2, endCol: col2 };
    if (state.formatPainter) {
      applyStyleToSelection(clone(state.formatPainter));
      state.formatPainter = null;
      if (els.formatPainterBtn) els.formatPainterBtn.classList.remove('active');
    }
    renderAll();
    els.gridViewport.focus();
  }

  function extendSelection(row, col) {
    state.selection.endRow = clamp(row, 0, DEFAULT_ROWS - 1);
    state.selection.endCol = clamp(col, 0, DEFAULT_COLS - 1);
    renderAll();
  }

  function normalizedSelection() {
    var sel = state.selection;
    return {
      minRow: Math.min(sel.anchorRow, sel.endRow),
      maxRow: Math.max(sel.anchorRow, sel.endRow),
      minCol: Math.min(sel.anchorCol, sel.endCol),
      maxCol: Math.max(sel.anchorCol, sel.endCol)
    };
  }

  function isInSelection(row, col) {
    var sel = normalizedSelection();
    return row >= sel.minRow && row <= sel.maxRow && col >= sel.minCol && col <= sel.maxCol;
  }

  function ensureCellVisible(row, col) {
    var sheet = activeSheet();
    var x = ROW_HEADER_WIDTH;
    for (var c = 0; c < col; c++) x += sheet.hiddenCols[c] ? 8 : colWidth(sheet, c, DEFAULT_COL_WIDTH * state.zoom);
    var y = HEADER_HEIGHT;
    for (var r = 0; r < row; r++) y += sheet.hiddenRows[r] ? 8 : rowHeight(sheet, r, DEFAULT_ROW_HEIGHT * state.zoom);
    var w = colWidth(sheet, col, DEFAULT_COL_WIDTH * state.zoom);
    var h = rowHeight(sheet, row, DEFAULT_ROW_HEIGHT * state.zoom);
    var vp = els.gridViewport;
    if (x < vp.scrollLeft + ROW_HEADER_WIDTH) vp.scrollLeft = Math.max(0, x - ROW_HEADER_WIDTH);
    if (x + w > vp.scrollLeft + vp.clientWidth) vp.scrollLeft = x + w - vp.clientWidth + 8;
    if (y < vp.scrollTop + HEADER_HEIGHT) vp.scrollTop = Math.max(0, y - HEADER_HEIGHT);
    if (y + h > vp.scrollTop + vp.clientHeight) vp.scrollTop = y + h - vp.clientHeight + 8;
  }

  function handleGridMouseDown(event) {
    if (event.target === els.gridViewport) els.gridViewport.focus();
  }

  function handleGridDblClick(event) {
    var cell = closestCell(event.target);
    if (!cell) return;
    beginCellEdit(getCellRaw(activeSheet(), Number(cell.dataset.row), Number(cell.dataset.col)));
  }

  function closestCell(target) {
    return target && target.closest ? target.closest('.grid-cell') : null;
  }

  function handleDocumentMouseMove(event) {
    if (state.formulaPick) {
      var pickElement = document.elementFromPoint(event.clientX, event.clientY);
      var pickCell = closestCell(pickElement);
      if (pickCell) {
        updateFormulaPick(Number(pickCell.dataset.row), Number(pickCell.dataset.col));
      }
      return;
    }
    if (state.resize) {
      var sheet = activeSheet();
      if (state.resize.type === 'col') {
        var width = clamp(state.resize.original + (event.clientX - state.resize.start), MIN_COL_WIDTH, 400);
        sheet.cols[state.resize.index] = Object.assign({}, sheet.cols[state.resize.index] || {}, { width: width });
      } else {
        var height = clamp(state.resize.original + (event.clientY - state.resize.start), MIN_ROW_HEIGHT, 120);
        sheet.rows[state.resize.index] = Object.assign({}, sheet.rows[state.resize.index] || {}, { height: height });
      }
      markDirty();
      renderGrid();
      return;
    }
    if (state.fillDrag) {
      var element = document.elementFromPoint(event.clientX, event.clientY);
      var cell = closestCell(element);
      if (cell) {
        state.fillDrag.endRow = Number(cell.dataset.row);
        state.fillDrag.endCol = Number(cell.dataset.col);
        extendSelection(state.fillDrag.endRow, state.fillDrag.endCol);
      }
    }
  }

  function handleDocumentMouseUp() {
    state.formulaPick = null;
    if (state.resize) {
      state.resize = null;
      renderAll();
    }
    if (state.fillDrag) {
      var drag = state.fillDrag;
      state.fillDrag = null;
      fillFromSource(drag);
    }
  }

  function beginCellEdit(initial) {
    var sheet = activeSheet();
    var row = state.selection.row;
    var col = state.selection.col;
    var pos = cellPosition(sheet, row, col);
    var editor = els.cellEditor;
    editor.hidden = false;
    editor.value = initial != null ? String(initial) : getCellRaw(sheet, row, col);
    setupValidationDatalist(sheet, row, col);
    editor.style.left = pos.left + 'px';
    editor.style.top = pos.top + 'px';
    editor.style.width = pos.width + 'px';
    editor.style.height = pos.height + 'px';
    state.editing = { row: row, col: col };
    editor.focus();
    editor.select();
  }

  function setupValidationDatalist(sheet, row, col) {
    els.cellEditor.removeAttribute('list');
    if (!els.validationOptions) return;
    els.validationOptions.innerHTML = '';
    var rule = (sheet.validations || []).find(function (item) { return item.type === 'list' && rangeContains(item.range, row, col); });
    if (!rule) return;
    (rule.values || []).forEach(function (value) {
      var option = document.createElement('option');
      option.value = value;
      els.validationOptions.appendChild(option);
    });
    els.cellEditor.setAttribute('list', 'validationOptions');
  }

  function cellPosition(sheet, row, col) {
    var x = ROW_HEADER_WIDTH;
    for (var c = 0; c < col; c++) x += sheet.hiddenCols[c] ? 8 : colWidth(sheet, c, DEFAULT_COL_WIDTH * state.zoom);
    var y = HEADER_HEIGHT;
    for (var r = 0; r < row; r++) y += sheet.hiddenRows[r] ? 8 : rowHeight(sheet, r, DEFAULT_ROW_HEIGHT * state.zoom);
    return {
      left: x,
      top: y,
      width: colWidth(sheet, col, DEFAULT_COL_WIDTH * state.zoom),
      height: rowHeight(sheet, row, DEFAULT_ROW_HEIGHT * state.zoom)
    };
  }

  function commitCellEdit() {
    if (!state.editing || els.cellEditor.hidden) return;
    var edit = state.editing;
    var value = els.cellEditor.value;
    els.cellEditor.hidden = true;
    state.editing = null;
    pushHistoryPoint();
    setCellRaw(activeSheet(), edit.row, edit.col, value);
  }

  function cancelCellEdit() {
    els.cellEditor.hidden = true;
    state.editing = null;
    els.gridViewport.focus();
  }

  function handleCellEditorKeydown(event) {
    if (handleFormulaSuggestKey(event, els.cellEditor)) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      commitCellEdit();
      moveSelection(1, 0);
    } else if (event.key === 'Tab') {
      event.preventDefault();
      commitCellEdit();
      moveSelection(0, event.shiftKey ? -1 : 1);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      cancelCellEdit();
    }
  }

  function handleGridKeyDown(event) {
    if (state.editing) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      beginCellEdit(getCellRaw(activeSheet(), state.selection.row, state.selection.col));
      return;
    }
    if (event.key === 'F2') {
      event.preventDefault();
      beginCellEdit(getCellRaw(activeSheet(), state.selection.row, state.selection.col));
      return;
    }
    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      clearSelection();
      return;
    }
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown' || event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Tab') {
      event.preventDefault();
      var delta = keyDelta(event.key, event.shiftKey);
      if (event.ctrlKey || event.metaKey) {
        var jump = jumpTarget(delta.row, delta.col);
        if (event.shiftKey) extendSelection(jump.row, jump.col);
        else selectCell(jump.row, jump.col);
      } else if (event.shiftKey && event.key !== 'Tab') {
        extendSelection(state.selection.endRow + delta.row, state.selection.endCol + delta.col);
      } else {
        moveSelection(delta.row, delta.col);
      }
      return;
    }
    if (!event.ctrlKey && !event.metaKey && !event.altKey && event.key.length === 1) {
      event.preventDefault();
      beginCellEdit(event.key);
    }
  }

  function handleGlobalKeydown(event) {
    var target = event.target;
    var inInput = target && (/INPUT|TEXTAREA|SELECT/.test(target.tagName));
    if (event.key === 'Escape') {
      hideContextMenu();
      hideFormulaSuggest();
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
      event.preventDefault();
      saveWorkbook(false);
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'f') {
      event.preventDefault();
      openFindPanel(false);
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'h') {
      event.preventDefault();
      openFindPanel(true);
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a' && document.activeElement === els.gridViewport) {
      event.preventDefault();
      selectRange(0, 0, DEFAULT_ROWS - 1, DEFAULT_COLS - 1);
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key === ' ' && (document.activeElement === els.formulaInput || document.activeElement === els.cellEditor)) {
      event.preventDefault();
      renderFormulaSuggest(document.activeElement);
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'o') {
      event.preventDefault();
      openWorkbookFlow();
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z' && !inInput) {
      event.preventDefault();
      if (event.shiftKey) redo(); else undo();
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'y' && !inInput) {
      event.preventDefault();
      redo();
    }
  }

  function keyDelta(key, shift) {
    if (key === 'ArrowUp') return { row: -1, col: 0 };
    if (key === 'ArrowDown' || key === 'Enter') return { row: 1, col: 0 };
    if (key === 'ArrowLeft') return { row: 0, col: -1 };
    if (key === 'ArrowRight') return { row: 0, col: 1 };
    if (key === 'Tab') return { row: 0, col: shift ? -1 : 1 };
    return { row: 0, col: 0 };
  }

  function moveSelection(rowDelta, colDelta) {
    selectCell(clamp(state.selection.row + rowDelta, 0, DEFAULT_ROWS - 1), clamp(state.selection.col + colDelta, 0, DEFAULT_COLS - 1));
  }

  function jumpTarget(rowDelta, colDelta) {
    var sheet = activeSheet();
    var row = state.selection.row;
    var col = state.selection.col;
    if (rowDelta < 0) {
      while (row > 0 && !getCell(sheet, row - 1, col)) row--;
      if (row > 0) row--;
    } else if (rowDelta > 0) {
      while (row < DEFAULT_ROWS - 1 && !getCell(sheet, row + 1, col)) row++;
      if (row < DEFAULT_ROWS - 1) row++;
    }
    if (colDelta < 0) {
      while (col > 0 && !getCell(sheet, row, col - 1)) col--;
      if (col > 0) col--;
    } else if (colDelta > 0) {
      while (col < DEFAULT_COLS - 1 && !getCell(sheet, row, col + 1)) col++;
      if (col < DEFAULT_COLS - 1) col++;
    }
    return { row: clamp(row, 0, DEFAULT_ROWS - 1), col: clamp(col, 0, DEFAULT_COLS - 1) };
  }

  function handleFormulaKeydown(event) {
    if (handleFormulaSuggestKey(event, els.formulaInput)) return;
    if (event.key !== 'Enter') return;
    event.preventDefault();
    pushHistoryPoint();
    setCellRaw(activeSheet(), state.selection.row, state.selection.col, els.formulaInput.value);
    els.gridViewport.focus();
  }

  function handleNameBoxKeydown(event) {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    var text = String(els.nameBox.value || '').trim();
    var parts = text.split(':');
    var first = parseCellRef(parts[0]);
    if (!first) return;
    if (parts[1]) {
      var second = parseCellRef(parts[1]) || first;
      selectRange(first.row, first.col, second.row, second.col);
    } else {
      selectCell(first.row, first.col);
    }
  }

  function updateFormulaHint() {
    var text = String(els.formulaInput.value || '');
    if (text.charAt(0) !== '=') {
      els.functionHint.textContent = state.formulaBackend === 'HyperFormula' ? 'Values or formulas starting with =' : 'Limited fallback formula mode';
      return;
    }
    var token = text.slice(1).split(/[^A-Za-z]/).pop().toUpperCase();
    var matches = FORMULA_FUNCTIONS.filter(function (fn) { return !token || fn.indexOf(token) === 0; }).slice(0, 8);
    if (matches.length) {
      var help = FORMULA_HELP[matches[0]];
      els.functionHint.textContent = help ? help.signature + ' - ' + help.description : matches.join(', ');
    } else {
      els.functionHint.textContent = 'A1 refs, ranges and sheet refs supported';
    }
  }

  function renderFormulaSuggest(input) {
    if (!input || String(input.value || '').charAt(0) !== '=') {
      hideFormulaSuggest();
      return;
    }
    var tokenInfo = formulaTokenAtCursor(input);
    var token = tokenInfo.token.toUpperCase();
    if (!token && input.value.slice(0, input.selectionStart).slice(-1) !== '=') {
      hideFormulaSuggest();
      return;
    }
    var items = FORMULA_FUNCTIONS.filter(function (fn) { return !token || fn.indexOf(token) === 0; }).slice(0, 10);
    if (!items.length) {
      hideFormulaSuggest();
      return;
    }
    state.formulaSuggest = { input: input, items: items, index: 0 };
    els.formulaSuggest.innerHTML = '';
    items.forEach(function (fn, index) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = index === 0 ? 'active' : '';
      var help = FORMULA_HELP[fn] || { signature: fn + '()', description: 'HyperFormula function' };
      button.innerHTML = '<strong>' + fn + '</strong><span class="signature">' + help.signature + ' - ' + help.description + '</span>';
      button.addEventListener('mousedown', function (event) {
        event.preventDefault();
        insertFormulaFunction(fn, input);
      });
      els.formulaSuggest.appendChild(button);
    });
    var rect = input.getBoundingClientRect();
    els.formulaSuggest.style.left = Math.round(rect.left) + 'px';
    els.formulaSuggest.style.top = Math.round(rect.bottom + 4) + 'px';
    els.formulaSuggest.hidden = false;
  }

  function hideFormulaSuggest() {
    if (els.formulaSuggest) els.formulaSuggest.hidden = true;
    state.formulaSuggest.items = [];
  }

  function handleFormulaSuggestKey(event, input) {
    if (!state.formulaSuggest.items.length || state.formulaSuggest.input !== input || els.formulaSuggest.hidden) return false;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      var delta = event.key === 'ArrowDown' ? 1 : -1;
      state.formulaSuggest.index = (state.formulaSuggest.index + delta + state.formulaSuggest.items.length) % state.formulaSuggest.items.length;
      Array.prototype.forEach.call(els.formulaSuggest.querySelectorAll('button'), function (button, index) {
        button.classList.toggle('active', index === state.formulaSuggest.index);
      });
      return true;
    }
    if (event.key === 'Tab' || event.key === 'Enter') {
      event.preventDefault();
      insertFormulaFunction(state.formulaSuggest.items[state.formulaSuggest.index], input);
      return true;
    }
    if (event.key === 'Escape') {
      hideFormulaSuggest();
      return false;
    }
    return false;
  }

  function formulaTokenAtCursor(input) {
    var pos = input.selectionStart == null ? input.value.length : input.selectionStart;
    var before = input.value.slice(0, pos);
    var match = /([A-Za-z_][A-Za-z0-9_]*)$/.exec(before);
    return { token: match ? match[1] : '', start: match ? pos - match[1].length : pos, end: pos };
  }

  function insertFormulaFunction(fn, input) {
    var token = formulaTokenAtCursor(input);
    var help = FORMULA_HELP[fn] || { signature: fn + '()' };
    var args = help.signature.replace(/^[A-Z]+\(/, '').replace(/\)$/, '');
    var insert = fn + '(' + (args ? '' : '') + ')';
    input.value = input.value.slice(0, token.start) + insert + input.value.slice(token.end);
    var cursor = token.start + fn.length + 1;
    input.focus();
    input.setSelectionRange(cursor, cursor);
    hideFormulaSuggest();
    updateFormulaHint();
  }

  function isFormulaEditing() {
    var input = document.activeElement === els.formulaInput ? els.formulaInput : (!els.cellEditor.hidden && document.activeElement === els.cellEditor ? els.cellEditor : null);
    return !!input && String(input.value || '').charAt(0) === '=';
  }

  function formulaEditInput() {
    return document.activeElement === els.formulaInput ? els.formulaInput : (!els.cellEditor.hidden && document.activeElement === els.cellEditor ? els.cellEditor : null);
  }

  function beginFormulaPick(row, col, event) {
    var input = formulaEditInput();
    if (!input) return;
    var token = formulaTokenAtCursor(input);
    state.formulaPick = {
      input: input,
      startRow: row,
      startCol: col,
      endRow: row,
      endCol: col,
      token: token,
      prefix: input.value.slice(0, token.start),
      suffix: input.value.slice(token.end)
    };
    updateFormulaPick(row, col);
    input.focus();
  }

  function updateFormulaPick(row, col) {
    var pick = state.formulaPick;
    if (!pick || !pick.input) return;
    pick.endRow = row;
    pick.endCol = col;
    var ref = formulaRangeRef(pick.startRow, pick.startCol, row, col);
    var input = pick.input;
    input.value = pick.prefix + ref + pick.suffix;
    input.setSelectionRange(pick.prefix.length + ref.length, pick.prefix.length + ref.length);
    updateFormulaHint();
  }

  function formulaRangeRef(row1, col1, row2, col2) {
    var first = cellKey(Math.min(row1, row2), Math.min(col1, col2));
    var second = cellKey(Math.max(row1, row2), Math.max(col1, col2));
    return first === second ? first : first + ':' + second;
  }

  function openFindPanel(replaceMode) {
    state.find.open = true;
    els.findPanel.hidden = false;
    if (replaceMode) {
      els.replaceInput.focus();
      els.replaceInput.select();
    } else {
      els.findInput.focus();
      els.findInput.select();
    }
    runFind();
  }

  function closeFindPanel() {
    state.find.open = false;
    state.find.hits = [];
    state.find.index = -1;
    els.findPanel.hidden = true;
    renderAll();
  }

  function runFind() {
    state.find.query = els.findInput.value || '';
    state.find.replace = els.replaceInput.value || '';
    state.find.scope = els.findScope.value || 'sheet';
    state.find.caseSensitive = !!els.findCase.checked;
    state.find.hits = [];
    state.find.index = -1;
    if (!state.find.query) {
      els.findStatus.textContent = 'No search';
      renderGrid();
      return;
    }
    var sheets = state.find.scope === 'workbook' ? state.workbook.sheets : [activeSheet()];
    var needle = state.find.caseSensitive ? state.find.query : state.find.query.toLowerCase();
    sheets.forEach(function (sheet) {
      Object.keys(sheet.cells || {}).forEach(function (key) {
        var ref = parseCellRef(key);
        if (!ref) return;
        var raw = getCellRaw(sheet, ref.row, ref.col);
        var display = getDisplayValue(sheet, ref.row, ref.col);
        var haystack = raw + '\n' + display;
        if (!state.find.caseSensitive) haystack = haystack.toLowerCase();
        if (haystack.indexOf(needle) >= 0) state.find.hits.push({ sheetId: sheet.id, row: ref.row, col: ref.col });
      });
    });
    if (state.find.hits.length) {
      state.find.index = 0;
      focusFindHit(state.find.hits[0]);
    } else {
      els.findStatus.textContent = '0 matches';
      renderGrid();
    }
  }

  function moveFind(delta) {
    if (!state.find.hits.length) {
      runFind();
      return;
    }
    state.find.index = (state.find.index + delta + state.find.hits.length) % state.find.hits.length;
    focusFindHit(state.find.hits[state.find.index]);
  }

  function focusFindHit(hit) {
    if (!hit) return;
    var sheet = state.workbook.sheets.find(function (item) { return item.id === hit.sheetId; });
    if (!sheet) return;
    state.workbook.activeSheetId = sheet.id;
    state.selection = { sheetId: sheet.id, row: hit.row, col: hit.col, anchorRow: hit.row, anchorCol: hit.col, endRow: hit.row, endCol: hit.col };
    ensureCellVisible(hit.row, hit.col);
    els.findStatus.textContent = (state.find.index + 1) + ' / ' + state.find.hits.length;
    renderAll();
  }

  function replaceCurrentFind() {
    if (!state.find.hits.length) runFind();
    var hit = state.find.hits[state.find.index];
    if (!hit) return;
    pushHistoryPoint();
    var sheet = state.workbook.sheets.find(function (item) { return item.id === hit.sheetId; });
    replaceInCell(sheet, hit.row, hit.col, state.find.query, state.find.replace, state.find.caseSensitive);
    markDirty();
    recalcWorkbook();
    runFind();
  }

  function replaceAllFind() {
    if (!state.find.query) return;
    runFind();
    if (!state.find.hits.length) return;
    pushHistoryPoint();
    var hits = state.find.hits.slice();
    hits.forEach(function (hit) {
      var sheet = state.workbook.sheets.find(function (item) { return item.id === hit.sheetId; });
      replaceInCell(sheet, hit.row, hit.col, state.find.query, state.find.replace, state.find.caseSensitive);
    });
    markDirty();
    recalcWorkbook();
    runFind();
    setStatus('Replaced ' + hits.length + ' cell(s).');
  }

  function replaceInCell(sheet, row, col, query, replacement, caseSensitive) {
    if (!sheet) return;
    var raw = getCellRaw(sheet, row, col);
    if (!raw) return;
    var flags = caseSensitive ? 'g' : 'gi';
    var next = raw.replace(new RegExp(escapeRegExp(query), flags), replacement);
    setCellRaw(sheet, row, col, next, { silent: true });
  }

  function isFindHit(sheetId, row, col) {
    return state.find.open && state.find.hits.some(function (hit) { return hit.sheetId === sheetId && hit.row === row && hit.col === col; });
  }

  function isCurrentFindHit(sheetId, row, col) {
    var hit = state.find.hits[state.find.index];
    return !!hit && hit.sheetId === sheetId && hit.row === row && hit.col === col;
  }

  function applyStyleToSelection(stylePatch) {
    pushHistoryPoint();
    var sheet = activeSheet();
    forEachSelectedCell(function (row, col) {
      var cell = ensureCell(sheet, row, col);
      cell.style = Object.assign({}, cell.style || {}, stylePatch);
    });
    markDirty();
    renderAll();
  }

  function toggleStyle(prop) {
    var sheet = activeSheet();
    var cell = getCell(sheet, state.selection.row, state.selection.col);
    var next = !(cell && cell.style && cell.style[prop]);
    var patch = {};
    patch[prop] = next;
    applyStyleToSelection(patch);
  }

  function forEachSelectedCell(callback) {
    var sel = normalizedSelection();
    for (var row = sel.minRow; row <= sel.maxRow; row++) {
      for (var col = sel.minCol; col <= sel.maxCol; col++) {
        callback(row, col);
      }
    }
  }

  function clearSelection() {
    pushHistoryPoint();
    var sheet = activeSheet();
    forEachSelectedCell(function (row, col) {
      delete sheet.cells[cellKey(row, col)];
    });
    markDirty();
    recalcWorkbook();
    renderAll();
  }

  function fillFromSource(drag) {
    var source = drag.source || { minRow: drag.startRow, maxRow: drag.startRow, minCol: drag.startCol, maxCol: drag.startCol };
    var endRow = drag.endRow;
    var endCol = drag.endCol;
    if (source.minRow === endRow && source.minCol === endCol && source.maxRow === endRow && source.maxCol === endCol) return;
    pushHistoryPoint();
    var sheet = activeSheet();
    var minRow = Math.min(source.minRow, endRow);
    var maxRow = Math.max(source.maxRow, endRow);
    var minCol = Math.min(source.minCol, endCol);
    var maxCol = Math.max(source.maxCol, endCol);
    var series = inferFillSeries(sheet, source, endRow, endCol);
    for (var row = minRow; row <= maxRow; row++) {
      for (var col = minCol; col <= maxCol; col++) {
        if (row >= source.minRow && row <= source.maxRow && col >= source.minCol && col <= source.maxCol) continue;
        var raw = fillValueFor(sheet, source, row, col, series);
        setCellRaw(sheet, row, col, raw, { silent: true });
        var styleSource = getCell(sheet, source.minRow, source.minCol);
        if (styleSource && styleSource.style) ensureCell(sheet, row, col).style = clone(styleSource.style);
      }
    }
    markDirty();
    recalcWorkbook();
    renderAll();
  }

  function inferFillSeries(sheet, source, endRow, endCol) {
    var vertical = Math.abs(endRow - source.maxRow) >= Math.abs(endCol - source.maxCol);
    var first = getCellRaw(sheet, source.minRow, source.minCol);
    var second = vertical ? getCellRaw(sheet, Math.min(source.maxRow, source.minRow + 1), source.minCol) : getCellRaw(sheet, source.minRow, Math.min(source.maxCol, source.minCol + 1));
    var firstNumber = parseSeriesNumber(first);
    var secondNumber = parseSeriesNumber(second);
    if (firstNumber && secondNumber && (source.maxRow > source.minRow || source.maxCol > source.minCol)) {
      return { type: firstNumber.type, start: firstNumber.value, step: secondNumber.value - firstNumber.value, vertical: vertical };
    }
    if (firstNumber) return { type: firstNumber.type, start: firstNumber.value, step: 0, vertical: vertical };
    return { type: 'copy', vertical: vertical };
  }

  function fillValueFor(sheet, source, row, col, series) {
    var sourceHeight = source.maxRow - source.minRow + 1;
    var sourceWidth = source.maxCol - source.minCol + 1;
    var srcRow = source.minRow + mod(row - source.minRow, sourceHeight);
    var srcCol = source.minCol + mod(col - source.minCol, sourceWidth);
    var raw = getCellRaw(sheet, srcRow, srcCol);
    if (raw && raw.charAt(0) === '=') return shiftFormula(raw, row - srcRow, col - srcCol);
    if (series.type !== 'copy' && sourceHeight * sourceWidth <= 2) {
      var offset = series.vertical ? row - source.minRow : col - source.minCol;
      var value = series.start + series.step * offset;
      if (series.type === 'date') return serialToIsoDate(value);
      if (series.step !== 0) return String(value);
    }
    return raw;
  }

  function parseSeriesNumber(value) {
    var text = String(value || '').trim();
    if (/^-?\d+(?:[.,]\d+)?$/.test(text)) return { type: 'number', value: Number(text.replace(',', '.')) };
    var timestamp = Date.parse(text);
    if (/^\d{4}-\d{2}-\d{2}$/.test(text) && Number.isFinite(timestamp)) return { type: 'date', value: Math.round(timestamp / 86400000) };
    return null;
  }

  function serialToIsoDate(value) {
    var date = new Date(Math.round(value) * 86400000);
    return date.toISOString().slice(0, 10);
  }

  function mod(value, divisor) {
    return ((value % divisor) + divisor) % divisor;
  }

  function shiftFormula(raw, rowDelta, colDelta) {
    if (!raw || raw.charAt(0) !== '=') return raw;
    return raw.replace(/\$?([A-Z]{1,3})\$?([1-9][0-9]*)/gi, function (match, colName, rowName) {
      if (match.indexOf('$') >= 0) return match;
      return colToName(Math.max(0, nameToCol(colName) + colDelta)) + Math.max(1, Number(rowName) + rowDelta);
    });
  }

  function sortSelection(ascending) {
    var sel = normalizedSelection();
    if (sel.minRow === sel.maxRow) return;
    pushHistoryPoint();
    var sheet = activeSheet();
    var rows = [];
    for (var row = sel.minRow; row <= sel.maxRow; row++) {
      var data = [];
      for (var col = sel.minCol; col <= sel.maxCol; col++) {
        var cell = getCell(sheet, row, col);
        data.push(cell ? clone(cell) : null);
      }
      rows.push(data);
    }
    rows.sort(function (a, b) {
      var av = a[0] ? getSortableValue(a[0]) : '';
      var bv = b[0] ? getSortableValue(b[0]) : '';
      return ascending ? compareValues(av, bv) : compareValues(bv, av);
    });
    rows.forEach(function (data, offset) {
      data.forEach(function (cell, colOffset) {
        var key = cellKey(sel.minRow + offset, sel.minCol + colOffset);
        if (cell) sheet.cells[key] = cell; else delete sheet.cells[key];
      });
    });
    markDirty();
    recalcWorkbook();
    renderAll();
  }

  function getSortableValue(cell) {
    if (!cell) return '';
    if (cell.formula) return cell.formula;
    return parseLiteral(cell.value);
  }

  function compareValues(a, b) {
    if (typeof a === 'number' && typeof b === 'number') return a - b;
    return String(a).localeCompare(String(b), undefined, { numeric: true });
  }

  function toggleFilter() {
    var sheet = activeSheet();
    pushHistoryPoint();
    if (sheet.filterState && sheet.filterState.active) {
      clearFilter(sheet);
    } else {
      var range = normalizedSelection();
      sheet.filters = range;
      sheet.filterState = { active: true, range: range, columns: {} };
      applyFilterState(sheet);
    }
    markDirty();
    setStatus(sheet.filterState && sheet.filterState.active ? 'Filter enabled. Use header dropdowns to choose values.' : 'Filter cleared.');
    renderAll();
  }

  function clearFilter(sheet) {
    sheet.filterState = null;
    sheet.filters = null;
    Object.keys(sheet.hiddenRows || {}).forEach(function (row) {
      if (sheet.hiddenRows[row] === 'filter') delete sheet.hiddenRows[row];
    });
  }

  function openFilterPopup(sheet, col, rect) {
    var filter = sheet.filterState;
    if (!filter || !filter.range) return;
    var values = filterValuesForColumn(sheet, filter.range, col);
    var selected = new Set(filter.columns && filter.columns[col] ? filter.columns[col].values : values.map(function (v) { return v.key; }));
    els.filterPopup.innerHTML = '';
    var search = document.createElement('input');
    search.type = 'search';
    search.placeholder = 'Search values';
    els.filterPopup.appendChild(search);
    var list = document.createElement('div');
    list.className = 'filter-values';
    els.filterPopup.appendChild(list);
    var actions = document.createElement('div');
    actions.style.display = 'flex';
    actions.style.gap = '6px';
    actions.innerHTML = '<button type="button" data-action="all">All</button><button type="button" data-action="none">None</button><button type="button" data-action="apply">Apply</button><button type="button" data-action="clear">Clear</button>';
    els.filterPopup.appendChild(actions);
    function draw() {
      var q = search.value.toLowerCase();
      list.innerHTML = '';
      values.filter(function (v) { return !q || v.label.toLowerCase().indexOf(q) >= 0; }).forEach(function (v) {
        var label = document.createElement('label');
        var cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = selected.has(v.key);
        cb.addEventListener('change', function () { if (cb.checked) selected.add(v.key); else selected.delete(v.key); });
        label.appendChild(cb);
        label.appendChild(document.createTextNode(' ' + v.label));
        list.appendChild(label);
      });
    }
    search.addEventListener('input', draw);
    actions.addEventListener('mousedown', function (event) {
      event.preventDefault();
      var action = event.target && event.target.dataset && event.target.dataset.action;
      if (!action) return;
      if (action === 'all') selected = new Set(values.map(function (v) { return v.key; }));
      if (action === 'none') selected = new Set();
      if (action === 'clear') {
        if (filter.columns) delete filter.columns[col];
        applyFilterState(sheet);
        hideFilterPopup();
        markDirty();
        renderAll();
        return;
      }
      if (action === 'apply') {
        if (!filter.columns) filter.columns = {};
        filter.columns[col] = { values: Array.from(selected) };
        applyFilterState(sheet);
        hideFilterPopup();
        markDirty();
        renderAll();
        return;
      }
      draw();
    });
    draw();
    els.filterPopup.style.left = Math.min(rect.left, window.innerWidth - 280) + 'px';
    els.filterPopup.style.top = Math.min(rect.bottom + 4, window.innerHeight - 320) + 'px';
    els.filterPopup.hidden = false;
    search.focus();
  }

  function hideFilterPopup() {
    if (els.filterPopup) els.filterPopup.hidden = true;
  }

  function filterValuesForColumn(sheet, range, col) {
    var map = new Map();
    for (var row = range.minRow + 1; row <= range.maxRow; row++) {
      var raw = getCellRaw(sheet, row, col);
      var key = raw === '' ? '__BLANK__' : String(raw);
      map.set(key, raw === '' ? '(blanks)' : String(raw));
    }
    return Array.from(map.entries()).map(function (entry) { return { key: entry[0], label: entry[1] }; }).sort(function (a, b) { return a.label.localeCompare(b.label, undefined, { numeric: true }); });
  }

  function applyFilterState(sheet) {
    Object.keys(sheet.hiddenRows || {}).forEach(function (row) {
      if (sheet.hiddenRows[row] === 'filter') delete sheet.hiddenRows[row];
    });
    var filter = sheet.filterState;
    if (!filter || !filter.active || !filter.range) return;
    for (var row = filter.range.minRow + 1; row <= filter.range.maxRow; row++) {
      var visible = true;
      Object.keys(filter.columns || {}).forEach(function (colKey) {
        var col = Number(colKey);
        var allowed = new Set(filter.columns[colKey].values || []);
        var raw = getCellRaw(sheet, row, col);
        var key = raw === '' ? '__BLANK__' : String(raw);
        if (!allowed.has(key)) visible = false;
      });
      if (!visible) sheet.hiddenRows[row] = 'filter';
    }
  }

  function visibleRowCount(sheet) {
    var filter = sheet.filterState;
    if (!filter || !filter.range) return DEFAULT_ROWS;
    var count = 0;
    for (var row = filter.range.minRow + 1; row <= filter.range.maxRow; row++) if (!sheet.hiddenRows[row]) count++;
    return count;
  }

  function openSortDialog() {
    var sel = normalizedSelection();
    els.sortCol1.value = colToName(sel.minCol);
    els.sortCol2.value = '';
    openDialog(els.sortDialog);
  }

  function applySortDialog() {
    var sel = normalizedSelection();
    var specs = [];
    var c1 = nameToCol(els.sortCol1.value || colToName(sel.minCol));
    specs.push({ col: c1, dir: els.sortDir1.value || 'asc' });
    if (els.sortCol2.value.trim()) specs.push({ col: nameToCol(els.sortCol2.value), dir: els.sortDir2.value || 'asc' });
    multiSortSelection(specs, !!els.sortHasHeader.checked);
    closeDialog(els.sortDialog);
  }

  function multiSortSelection(specs, hasHeader) {
    var sel = normalizedSelection();
    var sheet = activeSheet();
    var startRow = hasHeader ? sel.minRow + 1 : sel.minRow;
    if (startRow > sel.maxRow) return;
    pushHistoryPoint();
    var rows = [];
    for (var row = startRow; row <= sel.maxRow; row++) {
      var data = [];
      for (var col = sel.minCol; col <= sel.maxCol; col++) data.push(getCell(sheet, row, col) ? clone(getCell(sheet, row, col)) : null);
      rows.push({ row: row, data: data });
    }
    rows.sort(function (a, b) {
      for (var i = 0; i < specs.length; i++) {
        var spec = specs[i];
        var offset = spec.col - sel.minCol;
        var av = a.data[offset] ? getSortableValue(a.data[offset]) : '';
        var bv = b.data[offset] ? getSortableValue(b.data[offset]) : '';
        var cmp = compareValues(av, bv);
        if (cmp) return spec.dir === 'desc' ? -cmp : cmp;
      }
      return 0;
    });
    rows.forEach(function (rowData, index) {
      rowData.data.forEach(function (cell, offset) {
        var key = cellKey(startRow + index, sel.minCol + offset);
        if (cell) sheet.cells[key] = cell; else delete sheet.cells[key];
      });
    });
    sheet.sortSpecs = specs.map(function (spec) { return Object.assign({ hasHeader: hasHeader }, spec); });
    markDirty();
    recalcWorkbook();
    renderAll();
  }

  function removeDuplicates() {
    var sel = normalizedSelection();
    var sheet = activeSheet();
    var seen = new Set();
    var removed = 0;
    pushHistoryPoint();
    for (var row = sel.minRow; row <= sel.maxRow; row++) {
      var keyParts = [];
      for (var col = sel.minCol; col <= sel.maxCol; col++) keyParts.push(getCellRaw(sheet, row, col));
      var key = keyParts.join('\u0001');
      if (seen.has(key)) {
        for (var c = sel.minCol; c <= sel.maxCol; c++) delete sheet.cells[cellKey(row, c)];
        removed++;
      } else {
        seen.add(key);
      }
    }
    markDirty();
    recalcWorkbook();
    renderAll();
    setStatus('Removed ' + removed + ' duplicate row(s) from selection.');
  }

  function applyTextToColumns() {
    var delimiter = els.textColumnsDelimiter.value;
    if (delimiter === 'tab') delimiter = '\t';
    if (delimiter === 'custom') delimiter = els.textColumnsCustom.value || ',';
    var sel = normalizedSelection();
    var sheet = activeSheet();
    pushHistoryPoint();
    for (var row = sel.minRow; row <= sel.maxRow; row++) {
      var raw = getCellRaw(sheet, row, sel.minCol);
      String(raw).split(delimiter).forEach(function (part, offset) {
        setCellRaw(sheet, row, sel.minCol + offset, part, { silent: true });
      });
    }
    markDirty();
    recalcWorkbook();
    closeDialog(els.textColumnsDialog);
    renderAll();
  }

  function handleGridContextMenu(event) {
    var target = event.target;
    var cell = closestCell(target);
    var rowHeader = target && target.closest ? target.closest('.grid-row-header') : null;
    var colHeader = target && target.closest ? target.closest('.grid-col-header') : null;
    if (!cell && !rowHeader && !colHeader) return;
    event.preventDefault();
    if (cell) {
      var row = Number(cell.dataset.row);
      var col = Number(cell.dataset.col);
      if (!isInSelection(row, col)) selectCell(row, col);
      showContextMenu(event.clientX, event.clientY, 'cell', row, col);
      return;
    }
    if (rowHeader) {
      var r = Number(rowHeader.dataset.row);
      selectRange(r, 0, r, DEFAULT_COLS - 1);
      showContextMenu(event.clientX, event.clientY, 'row', r, 0);
      return;
    }
    if (colHeader) {
      var c = Number(colHeader.dataset.col);
      selectRange(0, c, DEFAULT_ROWS - 1, c);
      showContextMenu(event.clientX, event.clientY, 'col', 0, c);
    }
  }

  function handleSheetContextMenu(event) {
    var tab = event.target && event.target.closest ? event.target.closest('.sheet-tab') : null;
    if (!tab) return;
    event.preventDefault();
    var sheetId = tab.dataset.sheetId || state.workbook.activeSheetId;
    setActiveSheet(sheetId);
    showContextMenu(event.clientX, event.clientY, 'sheet', 0, 0, sheetId);
  }

  function showContextMenu(x, y, type, row, col, sheetId) {
    state.context = { type: type, row: row || 0, col: col || 0, sheetId: sheetId || activeSheet().id };
    var items = contextItems(type);
    els.contextMenu.innerHTML = '';
    items.forEach(function (item) {
      if (item === '-') {
        var sep = document.createElement('div');
        sep.className = 'separator';
        els.contextMenu.appendChild(sep);
        return;
      }
      var button = document.createElement('button');
      button.type = 'button';
      button.textContent = item.label;
      button.addEventListener('mousedown', function (event) {
        event.preventDefault();
        hideContextMenu();
        item.action();
      });
      els.contextMenu.appendChild(button);
    });
    els.contextMenu.style.left = Math.min(x, window.innerWidth - 220) + 'px';
    els.contextMenu.style.top = Math.min(y, window.innerHeight - 260) + 'px';
    els.contextMenu.hidden = false;
  }

  function contextItems(type) {
    if (type === 'sheet') {
      return [
        { label: 'Rename Sheet', action: renameActiveSheet },
        { label: 'Duplicate Sheet', action: duplicateActiveSheet },
        { label: 'Delete Sheet', action: deleteActiveSheet },
        '-',
        { label: 'Move Left', action: function () { moveActiveSheet(-1); } },
        { label: 'Move Right', action: function () { moveActiveSheet(1); } }
      ];
    }
    var common = [
      { label: 'Copy', action: copySelectionToClipboard },
      { label: 'Cut', action: cutSelectionToClipboard },
      { label: 'Paste', action: pasteFromClipboard },
      { label: 'Clear', action: clearSelection },
      '-',
      { label: 'Merge Cells', action: mergeSelection },
      { label: 'Unmerge Cells', action: unmergeSelection }
    ];
    if (type === 'row') {
      return common.concat([
        '-',
        { label: 'Insert Row Above', action: function () { insertRows(state.context.row, 1); } },
        { label: 'Delete Row', action: function () { deleteRows(state.context.row, 1); } },
        { label: 'Hide Row', action: hideSelectedRows },
        { label: 'Show All Rows/Columns', action: showAllRowsCols },
        { label: 'Auto-fit Row', action: function () { autoFitRows(normalizedSelection().minRow, normalizedSelection().maxRow); } }
      ]);
    }
    if (type === 'col') {
      return common.concat([
        '-',
        { label: 'Insert Column Left', action: function () { insertCols(state.context.col, 1); } },
        { label: 'Delete Column', action: function () { deleteCols(state.context.col, 1); } },
        { label: 'Hide Column', action: hideSelectedCols },
        { label: 'Show All Rows/Columns', action: showAllRowsCols },
        { label: 'Auto-fit Column', action: function () { autoFitCols(normalizedSelection().minCol, normalizedSelection().maxCol); } }
      ]);
    }
    return common.concat([
      '-',
      { label: 'Insert Row Above', action: function () { insertRows(state.selection.row, 1); } },
      { label: 'Insert Column Left', action: function () { insertCols(state.selection.col, 1); } },
      { label: 'Auto-fit Column', action: function () { autoFitCols(normalizedSelection().minCol, normalizedSelection().maxCol); } },
      { label: 'Freeze Panes Here', action: freezeAtSelection }
    ]);
  }

  function hideContextMenu() {
    if (els.contextMenu) els.contextMenu.hidden = true;
  }

  function closeTransientMenus(event) {
    if (!event || !event.target) return;
    if (els.contextMenu && els.contextMenu.contains(event.target)) return;
    if (els.formulaSuggest && els.formulaSuggest.contains(event.target)) return;
    if (els.filterPopup && els.filterPopup.contains(event.target)) return;
    hideContextMenu();
    hideFilterPopup();
    if (event.target !== els.formulaInput && event.target !== els.cellEditor) hideFormulaSuggest();
  }

  async function copySelectionToClipboard() {
    var text = selectionToTsv();
    state.clipboard = text;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(text);
    } catch (_) {}
    setStatus('Copied selection.');
  }

  async function cutSelectionToClipboard() {
    await copySelectionToClipboard();
    clearSelection();
    setStatus('Cut selection.');
  }

  async function pasteFromClipboard() {
    var text = state.clipboard;
    try {
      if (navigator.clipboard && navigator.clipboard.readText) text = await navigator.clipboard.readText();
    } catch (_) {}
    if (text) pasteTsv(text);
  }

  function insertRows(rowIndex, count) {
    pushHistoryPoint();
    var sheet = activeSheet();
    var next = {};
    Object.keys(sheet.cells || {}).forEach(function (key) {
      var ref = parseCellRef(key);
      var targetRow = ref.row >= rowIndex ? ref.row + count : ref.row;
      next[cellKey(targetRow, ref.col)] = sheet.cells[key];
    });
    sheet.cells = next;
    shiftNumericMap(sheet.rows, rowIndex, count);
    shiftNumericMap(sheet.hiddenRows, rowIndex, count);
    (sheet.merges || []).forEach(function (merge) { if (merge.row >= rowIndex) merge.row += count; });
    markDirty();
    recalcWorkbook();
    renderAll();
  }

  function deleteRows(rowIndex, count) {
    pushHistoryPoint();
    var sheet = activeSheet();
    var next = {};
    Object.keys(sheet.cells || {}).forEach(function (key) {
      var ref = parseCellRef(key);
      if (ref.row >= rowIndex && ref.row < rowIndex + count) return;
      var targetRow = ref.row > rowIndex ? ref.row - count : ref.row;
      next[cellKey(targetRow, ref.col)] = sheet.cells[key];
    });
    sheet.cells = next;
    shiftNumericMap(sheet.rows, rowIndex + count, -count, rowIndex, rowIndex + count - 1);
    shiftNumericMap(sheet.hiddenRows, rowIndex + count, -count, rowIndex, rowIndex + count - 1);
    sheet.merges = (sheet.merges || []).filter(function (merge) {
      if (merge.row >= rowIndex && merge.row < rowIndex + count) return false;
      if (merge.row > rowIndex) merge.row -= count;
      return true;
    });
    markDirty();
    recalcWorkbook();
    renderAll();
  }

  function insertCols(colIndex, count) {
    pushHistoryPoint();
    var sheet = activeSheet();
    var next = {};
    Object.keys(sheet.cells || {}).forEach(function (key) {
      var ref = parseCellRef(key);
      var targetCol = ref.col >= colIndex ? ref.col + count : ref.col;
      next[cellKey(ref.row, targetCol)] = sheet.cells[key];
    });
    sheet.cells = next;
    shiftNumericMap(sheet.cols, colIndex, count);
    shiftNumericMap(sheet.hiddenCols, colIndex, count);
    (sheet.merges || []).forEach(function (merge) { if (merge.col >= colIndex) merge.col += count; });
    markDirty();
    recalcWorkbook();
    renderAll();
  }

  function deleteCols(colIndex, count) {
    pushHistoryPoint();
    var sheet = activeSheet();
    var next = {};
    Object.keys(sheet.cells || {}).forEach(function (key) {
      var ref = parseCellRef(key);
      if (ref.col >= colIndex && ref.col < colIndex + count) return;
      var targetCol = ref.col > colIndex ? ref.col - count : ref.col;
      next[cellKey(ref.row, targetCol)] = sheet.cells[key];
    });
    sheet.cells = next;
    shiftNumericMap(sheet.cols, colIndex + count, -count, colIndex, colIndex + count - 1);
    shiftNumericMap(sheet.hiddenCols, colIndex + count, -count, colIndex, colIndex + count - 1);
    sheet.merges = (sheet.merges || []).filter(function (merge) {
      if (merge.col >= colIndex && merge.col < colIndex + count) return false;
      if (merge.col > colIndex) merge.col -= count;
      return true;
    });
    markDirty();
    recalcWorkbook();
    renderAll();
  }

  function shiftNumericMap(map, start, delta, dropStart, dropEnd) {
    var next = {};
    Object.keys(map || {}).forEach(function (key) {
      var index = Number(key);
      if (dropStart != null && index >= dropStart && index <= dropEnd) return;
      next[index >= start ? index + delta : index] = map[key];
    });
    Object.keys(map || {}).forEach(function (key) { delete map[key]; });
    Object.assign(map, next);
  }

  function autoFitCols(minCol, maxCol) {
    pushHistoryPoint();
    var sheet = activeSheet();
    for (var col = minCol; col <= maxCol; col++) {
      var maxLen = colToName(col).length;
      var bounds = usedBounds(sheet);
      for (var row = 0; row <= bounds.maxRow; row++) maxLen = Math.max(maxLen, String(getDisplayValue(sheet, row, col) || '').length);
      sheet.cols[col] = Object.assign({}, sheet.cols[col] || {}, { width: clamp(maxLen * 8 + 22, MIN_COL_WIDTH, 400) });
    }
    markDirty();
    renderAll();
  }

  function autoFitRows(minRow, maxRow) {
    pushHistoryPoint();
    var sheet = activeSheet();
    for (var row = minRow; row <= maxRow; row++) {
      var maxLines = 1;
      var bounds = usedBounds(sheet);
      for (var col = 0; col <= bounds.maxCol; col++) maxLines = Math.max(maxLines, String(getDisplayValue(sheet, row, col) || '').split(/\r?\n/).length);
      sheet.rows[row] = Object.assign({}, sheet.rows[row] || {}, { height: clamp(maxLines * 18 + 6, MIN_ROW_HEIGHT, 120) });
    }
    markDirty();
    renderAll();
  }

  function mergeSelection() {
    var sheet = activeSheet();
    var sel = normalizedSelection();
    if (sel.minRow === sel.maxRow && sel.minCol === sel.maxCol) return;
    pushHistoryPoint();
    sheet.merges = (sheet.merges || []).filter(function (merge) {
      return !rangesOverlap(sel.minRow, sel.minCol, sel.maxRow, sel.maxCol, merge.row, merge.col, merge.row + merge.rowspan - 1, merge.col + merge.colspan - 1);
    });
    sheet.merges.push({
      row: sel.minRow,
      col: sel.minCol,
      rowspan: sel.maxRow - sel.minRow + 1,
      colspan: sel.maxCol - sel.minCol + 1
    });
    for (var row = sel.minRow; row <= sel.maxRow; row++) {
      for (var col = sel.minCol; col <= sel.maxCol; col++) {
        if (row !== sel.minRow || col !== sel.minCol) delete sheet.cells[cellKey(row, col)];
      }
    }
    markDirty();
    recalcWorkbook();
    renderAll();
  }

  function unmergeSelection() {
    var sheet = activeSheet();
    var sel = normalizedSelection();
    var before = (sheet.merges || []).length;
    pushHistoryPoint();
    sheet.merges = (sheet.merges || []).filter(function (merge) {
      return !rangesOverlap(sel.minRow, sel.minCol, sel.maxRow, sel.maxCol, merge.row, merge.col, merge.row + merge.rowspan - 1, merge.col + merge.colspan - 1);
    });
    if (sheet.merges.length === before) {
      state.history.pop();
      return;
    }
    markDirty();
    renderAll();
  }

  function rangesOverlap(aRow1, aCol1, aRow2, aCol2, bRow1, bCol1, bRow2, bCol2) {
    return aRow1 <= bRow2 && aRow2 >= bRow1 && aCol1 <= bCol2 && aCol2 >= bCol1;
  }

  function hideSelectedRows() {
    pushHistoryPoint();
    var sheet = activeSheet();
    var sel = normalizedSelection();
    for (var row = sel.minRow; row <= sel.maxRow; row++) sheet.hiddenRows[row] = true;
    markDirty();
    renderAll();
  }

  function hideSelectedCols() {
    pushHistoryPoint();
    var sheet = activeSheet();
    var sel = normalizedSelection();
    for (var col = sel.minCol; col <= sel.maxCol; col++) sheet.hiddenCols[col] = true;
    markDirty();
    renderAll();
  }

  function showAllRowsCols() {
    pushHistoryPoint();
    var sheet = activeSheet();
    sheet.hiddenRows = {};
    sheet.hiddenCols = {};
    markDirty();
    renderAll();
  }

  function freezeTopRow() {
    setFreeze(1, normalizedFreeze(activeSheet()).cols);
  }

  function freezeFirstColumn() {
    setFreeze(normalizedFreeze(activeSheet()).rows, 1);
  }

  function freezeAtSelection() {
    setFreeze(state.selection.row, state.selection.col);
  }

  function unfreezePanes() {
    setFreeze(0, 0);
  }

  function setFreeze(rows, cols) {
    var sheet = activeSheet();
    var next = { rows: clamp(rows, 0, 100), cols: clamp(cols, 0, 50) };
    var current = normalizedFreeze(sheet);
    if (current.rows === next.rows && current.cols === next.cols) return;
    pushHistoryPoint();
    sheet.freeze = next;
    markDirty();
    renderAll();
    setStatus(next.rows || next.cols ? 'Freeze panes: ' + next.rows + ' row(s), ' + next.cols + ' column(s).' : 'Freeze panes cleared.');
  }

  function applyConditionalRule() {
    var sheet = activeSheet();
    pushHistoryPoint();
    sheet.conditionalFormats.push({
      id: makeId('cf'),
      range: normalizedSelection(),
      type: els.condType.value,
      value: els.condValue.value,
      style: { fillColor: els.condFill.value, textColor: els.condText.value }
    });
    markDirty();
    closeDialog(els.conditionalDialog);
    renderAll();
  }

  function clearConditionalRules() {
    var sheet = activeSheet();
    var sel = normalizedSelection();
    pushHistoryPoint();
    sheet.conditionalFormats = (sheet.conditionalFormats || []).filter(function (rule) {
      return !rangesOverlap(sel.minRow, sel.minCol, sel.maxRow, sel.maxCol, rule.range.minRow, rule.range.minCol, rule.range.maxRow, rule.range.maxCol);
    });
    markDirty();
    closeDialog(els.conditionalDialog);
    renderAll();
  }

  function applyValidationRule() {
    var sheet = activeSheet();
    var type = els.validationType.value;
    pushHistoryPoint();
    sheet.validations.push({
      id: makeId('val'),
      range: normalizedSelection(),
      type: type,
      values: type === 'list' ? splitListValues(els.validationList.value) : [],
      min: els.validationMin.value,
      max: els.validationMax.value,
      required: !!els.validationRequired.checked
    });
    markDirty();
    closeDialog(els.validationDialog);
    renderAll();
  }

  function clearValidationRules() {
    var sheet = activeSheet();
    var sel = normalizedSelection();
    pushHistoryPoint();
    sheet.validations = (sheet.validations || []).filter(function (rule) {
      return !rangesOverlap(sel.minRow, sel.minCol, sel.maxRow, sel.maxCol, rule.range.minRow, rule.range.minCol, rule.range.maxRow, rule.range.maxCol);
    });
    markDirty();
    closeDialog(els.validationDialog);
    renderAll();
  }

  function splitListValues(text) {
    return String(text || '').split(',').map(function (item) { return item.trim(); }).filter(Boolean);
  }

  function openNamedRangesDialog() {
    renderNamedRangesList();
    var sel = normalizedSelection();
    els.namedRangeRef.value = rangeToA1(sel);
    openDialog(els.namedRangesDialog);
  }

  function renderNamedRangesList() {
    els.namedRangesList.innerHTML = '';
    (state.workbook.namedRanges || []).forEach(function (item) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = item.name === state.selectedNamedRange ? 'active' : '';
      button.textContent = item.name + ' = ' + item.range;
      button.addEventListener('click', function () {
        state.selectedNamedRange = item.name;
        els.namedRangeName.value = item.name;
        els.namedRangeRef.value = item.range;
        renderNamedRangesList();
      });
      els.namedRangesList.appendChild(button);
    });
  }

  function saveNamedRange() {
    var name = sanitizeName(els.namedRangeName.value);
    var range = parseRangeRef(els.namedRangeRef.value) ? els.namedRangeRef.value.toUpperCase() : rangeToA1(normalizedSelection());
    if (!name) return;
    pushHistoryPoint();
    var existing = state.workbook.namedRanges.find(function (item) { return item.name === name; });
    if (existing) {
      existing.range = range;
      existing.sheetId = activeSheet().id;
    } else {
      state.workbook.namedRanges.push({ name: name, sheetId: activeSheet().id, range: range });
    }
    state.selectedNamedRange = name;
    markDirty();
    recalcWorkbook();
    renderNamedRangesList();
    renderAll();
  }

  function deleteNamedRange() {
    if (!state.selectedNamedRange) return;
    pushHistoryPoint();
    state.workbook.namedRanges = (state.workbook.namedRanges || []).filter(function (item) { return item.name !== state.selectedNamedRange; });
    state.selectedNamedRange = '';
    markDirty();
    recalcWorkbook();
    renderNamedRangesList();
    renderAll();
  }

  function jumpNamedRange() {
    var item = (state.workbook.namedRanges || []).find(function (range) { return range.name === state.selectedNamedRange; });
    if (!item) return;
    var sheet = state.workbook.sheets.find(function (s) { return s.id === item.sheetId; });
    var range = parseRangeRef(item.range);
    if (!sheet || !range) return;
    state.workbook.activeSheetId = sheet.id;
    selectRange(range.minRow, range.minCol, range.maxRow, range.maxCol);
    closeDialog(els.namedRangesDialog);
  }

  function openNumberFormatDialog() {
    var cell = getCell(activeSheet(), state.selection.row, state.selection.col);
    var style = cell && cell.style || {};
    els.formatPreset.value = style.numberFormat || 'general';
    els.formatDecimals.value = style.decimals != null ? style.decimals : 2;
    els.formatThousands.checked = style.thousands !== false;
    els.formatCurrency.value = style.currency || '$';
    els.formatPattern.value = style.pattern || '';
    openDialog(els.numberFormatDialog);
  }

  function applyNumberFormatBuilder() {
    applyStyleToSelection({
      numberFormat: els.formatPreset.value,
      decimals: clamp(Number(els.formatDecimals.value), 0, 12),
      thousands: !!els.formatThousands.checked,
      currency: els.formatCurrency.value || '$',
      pattern: els.formatPattern.value || ''
    });
    closeDialog(els.numberFormatDialog);
  }

  function toggleFormatPainter() {
    if (state.formatPainter) {
      state.formatPainter = null;
      els.formatPainterBtn.classList.remove('active');
      return;
    }
    var cell = getCell(activeSheet(), state.selection.row, state.selection.col);
    state.formatPainter = clone(cell && cell.style || {});
    els.formatPainterBtn.classList.add('active');
    setStatus('Format painter armed. Select a target range.');
  }

  function applyCellStylePreset() {
    var key = els.cellStyleSelect.value;
    if (!key) return;
    var style = state.workbook.cellStyles && state.workbook.cellStyles[key] || CELL_STYLE_PRESETS[key];
    applyStyleToSelection(clone(style));
    els.cellStyleSelect.value = '';
  }

  function sanitizeName(name) {
    return String(name || '').trim().replace(/[^A-Za-z0-9_]/g, '_').replace(/^[0-9]+/, '');
  }

  function openDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', 'open');
  }

  function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  }

  function handleDocumentCopy(event) {
    if (document.activeElement !== els.gridViewport) return;
    event.preventDefault();
    var text = selectionToTsv();
    state.clipboard = text;
    if (event.clipboardData) event.clipboardData.setData('text/plain', text);
  }

  function handleDocumentCut(event) {
    if (document.activeElement !== els.gridViewport) return;
    event.preventDefault();
    var text = selectionToTsv();
    state.clipboard = text;
    if (event.clipboardData) event.clipboardData.setData('text/plain', text);
    clearSelection();
  }

  function handleDocumentPaste(event) {
    if (document.activeElement !== els.gridViewport) return;
    var html = event.clipboardData && event.clipboardData.getData('text/html');
    var data = event.clipboardData && event.clipboardData.getData('text/plain');
    var rows = html ? parseHtmlTable(html) : null;
    if (!rows && data) rows = parseTsv(data);
    if (!rows) return;
    event.preventDefault();
    pasteRows(rows);
  }

  function selectionToTsv() {
    var sheet = activeSheet();
    var sel = normalizedSelection();
    var rows = [];
    for (var row = sel.minRow; row <= sel.maxRow; row++) {
      var cols = [];
      for (var col = sel.minCol; col <= sel.maxCol; col++) cols.push(getCellRaw(sheet, row, col));
      rows.push(cols.join('\t'));
    }
    return rows.join('\n');
  }

  function pasteTsv(text) {
    pasteRows(parseTsv(text));
  }

  function parseTsv(text) {
    return String(text || '').replace(/\r\n/g, '\n').split('\n').map(function (line) { return line.split('\t'); });
  }

  function parseHtmlTable(html) {
    try {
      var doc = new DOMParser().parseFromString(String(html || ''), 'text/html');
      var table = doc.querySelector('table');
      if (!table) return null;
      return Array.prototype.map.call(table.querySelectorAll('tr'), function (tr) {
        return Array.prototype.map.call(tr.children, function (cell) { return cell.textContent || ''; });
      }).filter(function (row) { return row.length; });
    } catch (_) {
      return null;
    }
  }

  function pasteRows(rows) {
    if (!rows || !rows.length) return;
    pushHistoryPoint();
    var sheet = activeSheet();
    rows.forEach(function (rowValues, r) {
      rowValues.forEach(function (value, c) {
        setCellRaw(sheet, state.selection.row + r, state.selection.col + c, value, { silent: true });
      });
    });
    markDirty();
    recalcWorkbook();
    renderAll();
  }

  function addSheet() {
    pushHistoryPoint();
    var sheet = createSheet('Sheet' + (state.workbook.sheets.length + 1));
    state.workbook.sheets.push(sheet);
    state.workbook.activeSheetId = sheet.id;
    state.selection = { sheetId: sheet.id, row: 0, col: 0, anchorRow: 0, anchorCol: 0, endRow: 0, endCol: 0 };
    markDirty();
    recalcWorkbook();
    renderAll();
  }

  function renameActiveSheet() {
    var sheet = activeSheet();
    var name = window.prompt('Sheet name', sheet.name);
    if (name == null) return;
    name = uniqueSheetName(name, sheet.id);
    if (!name || name === sheet.name) return;
    pushHistoryPoint();
    sheet.name = name;
    markDirty();
    recalcWorkbook();
    renderAll();
  }

  function duplicateActiveSheet() {
    var source = activeSheet();
    pushHistoryPoint();
    var duplicate = clone(source);
    duplicate.id = makeId('sheet');
    duplicate.name = uniqueSheetName(source.name + ' Copy');
    var index = state.workbook.sheets.findIndex(function (s) { return s.id === source.id; });
    state.workbook.sheets.splice(index + 1, 0, duplicate);
    state.workbook.activeSheetId = duplicate.id;
    markDirty();
    recalcWorkbook();
    renderAll();
  }

  function deleteActiveSheet() {
    if (state.workbook.sheets.length <= 1) return;
    var sheet = activeSheet();
    if (!window.confirm('Delete sheet "' + sheet.name + '"?')) return;
    pushHistoryPoint();
    var index = state.workbook.sheets.findIndex(function (s) { return s.id === sheet.id; });
    state.workbook.sheets.splice(index, 1);
    state.workbook.activeSheetId = state.workbook.sheets[Math.max(0, index - 1)].id;
    markDirty();
    recalcWorkbook();
    renderAll();
  }

  function moveActiveSheet(delta) {
    var sheets = state.workbook.sheets;
    var index = sheets.findIndex(function (s) { return s.id === state.workbook.activeSheetId; });
    var target = index + delta;
    if (target < 0 || target >= sheets.length) return;
    pushHistoryPoint();
    var item = sheets.splice(index, 1)[0];
    sheets.splice(target, 0, item);
    markDirty();
    renderAll();
  }

  function newWorkbookFlow() {
    if (state.workbook && state.workbook.dirty && !window.confirm('Discard unsaved workbook changes?')) return;
    state.workbook = createWorkbook();
    state.selection = { sheetId: activeSheet().id, row: 0, col: 0, anchorRow: 0, anchorCol: 0, endRow: 0, endCol: 0 };
    state.history = [];
    state.redo = [];
    recalcWorkbook();
    renderAll();
    setStatus('New workbook.');
  }

  async function openWorkbookFlow() {
    if (state.workbook && state.workbook.dirty && !window.confirm('Discard unsaved workbook changes?')) return;
    if (sdk && sdk.fileDialog && sdk.fileDialog.open) {
      try {
        var result = await sdk.fileDialog.open({
          recentApp: APP_ID,
          title: 'Open spreadsheet',
          message: 'Open an ODS workbook or CSV sheet.',
          accept: '.ods,.csv,text/csv,application/vnd.oasis.opendocument.spreadsheet',
          binary: true,
          rawBinary: true,
          allowHome: true,
          allowServer: true,
          allowFile: true
        });
        if (!result || !result.loaded) return;
        await openLoadedContent(result.content, result.filename || result.path || 'workbook.ods', result);
        return;
      } catch (error) {
        setStatus('Host open failed, using browser picker: ' + errorMessage(error), 'warning');
      }
    }
    state.localOpenMode = 'workbook';
    els.localOpenInput.accept = '.ods,.csv,text/csv,application/vnd.oasis.opendocument.spreadsheet';
    els.localOpenInput.value = '';
    els.localOpenInput.click();
  }

  async function handleLocalFilePicked() {
    var file = els.localOpenInput.files && els.localOpenInput.files[0];
    if (!file) return;
    var bytes = new Uint8Array(await file.arrayBuffer());
    if (state.localOpenMode === 'importCsv') {
      importCsvText(decodeTextBytes(bytes));
    } else {
      await openBytes(bytes, file.name, '', { source: 'local' });
    }
    state.localOpenMode = 'workbook';
  }

  async function openFromHostFile(file) {
    if (state.workbook && state.workbook.dirty && !window.confirm('Discard unsaved workbook changes?')) return;
    if (file && file.content != null) {
      await openLoadedContent(file.content, file.displayPath || file.name || file.path || 'workbook.ods', file);
      return;
    }
    if (file && file.path && sdk && sdk.vfs) {
      var result = await sdk.vfs.read(file.path);
      await openLoadedContent(result.data, file.path, { metadata: result.metadata, path: file.path });
    }
  }

  async function openLoadedContent(content, filename, metadata) {
    var lower = String(filename || '').toLowerCase();
    if (lower.endsWith('.csv')) {
      var text = typeof content === 'string' && !(metadata && metadata.encoding === 'base64') ? content : decodeTextBytes(decodeBinaryPayload(content, metadata && metadata.metadata || metadata, filename));
      loadCsvIntoWorkbook(text, filename, metadata && metadata.path || '');
      return;
    }
    var bytes = decodeBinaryPayload(content, metadata && metadata.metadata || metadata, filename);
    await openBytes(bytes, filename, metadata && metadata.path || '', metadata);
  }

  async function openBytes(bytes, filename, path, metadata) {
    var lower = String(filename || '').toLowerCase();
    if (lower.endsWith('.csv')) {
      loadCsvIntoWorkbook(decodeTextBytes(bytes), filename, path);
      return;
    }
    if (!lower.endsWith('.ods')) {
      state.workbook = createWorkbook();
      state.workbook.warnings.push('Opened as ODS because the file extension was not recognized.');
    }
    var workbook = parseOdsBytes(bytes);
    workbook.filename = basename(filename || 'workbook.ods');
    workbook.path = path || '';
    workbook.format = 'ods';
    workbook.dirty = false;
    state.workbook = workbook;
    state.selection = { sheetId: activeSheet().id, row: 0, col: 0, anchorRow: 0, anchorCol: 0, endRow: 0, endCol: 0 };
    state.history = [];
    state.redo = [];
    recalcWorkbook();
    renderAll();
    setStatus('Opened ' + state.workbook.filename + '.');
  }

  function loadCsvIntoWorkbook(text, filename, path) {
    var sheet = createSheet('Sheet1');
    var rows = parseCsv(text);
    rows.forEach(function (row, r) {
      row.forEach(function (value, c) {
        setCellRaw(sheet, r, c, value, { silent: true });
      });
    });
    state.workbook = {
      version: 1,
      appVersion: APP_VERSION,
      filename: basename(filename || 'sheet.csv'),
      path: path || '',
      format: 'csv',
      sheets: [sheet],
      activeSheetId: sheet.id,
      namedRanges: [],
      cellStyles: clone(CELL_STYLE_PRESETS),
      dirty: false,
      lastSaveAt: 0,
      warnings: []
    };
    state.selection = { sheetId: sheet.id, row: 0, col: 0, anchorRow: 0, anchorCol: 0, endRow: 0, endCol: 0 };
    state.history = [];
    state.redo = [];
    recalcWorkbook();
    renderAll();
    setStatus('Opened CSV active sheet.');
  }

  async function saveWorkbook(forceSaveAs) {
    commitCellEdit();
    var wb = state.workbook;
    var format = wb.format || 'ods';
    if (forceSaveAs || !wb.path) return saveWorkbookAs();
    try {
      if (format === 'csv') {
        await writeVfsText(wb.path, exportCsv(activeSheet()), CSV_MIME);
      } else {
        await writeVfsBytes(wb.path, buildOdsBytes(wb), ODS_MIME);
      }
      wb.dirty = false;
      wb.lastSaveAt = Date.now();
      state.history = [];
      clearDraft();
      renderAll();
      setStatus('Saved ' + wb.path + '.');
      return true;
    } catch (error) {
      els.saveState.classList.add('error');
      els.saveState.textContent = 'Save failed';
      setStatus('Save failed: ' + errorMessage(error), 'error');
      return false;
    }
  }

  async function saveWorkbookAs() {
    var format = inferSaveFormat(state.workbook.filename || '');
    var defaultName = state.workbook.filename || (format === 'csv' ? 'sheet.csv' : 'workbook.ods');
    if (state.workbook.format === 'csv') defaultName = ensureExtension(defaultName, '.csv');
    else defaultName = ensureExtension(defaultName, '.ods');
    var asCsv = defaultName.toLowerCase().endsWith('.csv');
    if (asCsv && state.workbook.sheets.length > 1 && !window.confirm('CSV saves only the active sheet. Continue?')) return false;
    var content = asCsv ? exportCsv(activeSheet()) : bytesToBase64(buildOdsBytes(state.workbook));
    var options = {
      recentApp: APP_ID,
      title: 'Save spreadsheet',
      message: 'Choose main:/ or remote:/ for the spreadsheet file.',
      mimeType: asCsv ? CSV_MIME : ODS_MIME,
      rawText: asCsv,
      noCompress: true,
      allowHome: true,
      allowServer: true
    };
    if (!asCsv) options.encoding = 'base64';
    if (sdk && sdk.fileDialog && sdk.fileDialog.saveToVfs) {
      try {
        var saved = await sdk.fileDialog.saveToVfs(content, defaultName, options);
        if (!saved || !saved.saved) return false;
        var path = saved.canonicalPath || saved.displayPath || saved.path || '';
        if (!path) {
          setStatus('Save dialog did not return a VFS path.', 'warning');
          return false;
        }
        state.workbook.path = path;
        state.workbook.filename = basename(path);
        state.workbook.format = path.toLowerCase().endsWith('.csv') ? 'csv' : 'ods';
        if (state.workbook.format === 'csv') await writeVfsText(path, exportCsv(activeSheet()), CSV_MIME);
        else await writeVfsBytes(path, buildOdsBytes(state.workbook), ODS_MIME);
        state.workbook.dirty = false;
        clearDraft();
        renderAll();
        if (state.workbook.format === 'csv') setStatus('Saved ' + path + '. CSV includes active sheet values only; formatting and data rules are not included.', 'warning');
        else setStatus('Saved ' + path + '.');
        return true;
      } catch (error) {
        setStatus('Save As failed: ' + errorMessage(error), 'warning');
      }
    }
    downloadLocal(asCsv ? new TextEncoder().encode(content) : buildOdsBytes(state.workbook), defaultName, asCsv ? CSV_MIME : ODS_MIME);
    state.workbook.dirty = false;
    renderAll();
    if (asCsv) setStatus('Downloaded ' + defaultName + '. CSV includes active sheet values only; formatting and data rules are not included.', 'warning');
    else setStatus('Downloaded ' + defaultName + '.');
    return true;
  }

  function inferSaveFormat(filename) {
    return String(filename || '').toLowerCase().endsWith('.csv') ? 'csv' : 'ods';
  }

  async function importCsvFlow() {
    if (sdk && sdk.fileDialog && sdk.fileDialog.open) {
      try {
        var result = await sdk.fileDialog.open({
          recentApp: APP_ID,
          title: 'Import CSV into active sheet',
          accept: '.csv,text/csv',
          binary: false,
          allowHome: true,
          allowServer: true,
          allowFile: true
        });
        if (!result || !result.loaded) return;
        importCsvText(typeof result.content === 'string' ? result.content : decodeTextBytes(decodeBinaryPayload(result.content, result.metadata, result.filename)));
        return;
      } catch (error) {
        setStatus('CSV import failed: ' + errorMessage(error), 'warning');
      }
    }
    state.localOpenMode = 'importCsv';
    els.localOpenInput.value = '';
    els.localOpenInput.accept = '.csv,text/csv';
    els.localOpenInput.click();
  }

  function importCsvText(text) {
    pushHistoryPoint();
    var sheet = activeSheet();
    sheet.cells = {};
    parseCsv(text).forEach(function (row, r) {
      row.forEach(function (value, c) {
        setCellRaw(sheet, r, c, value, { silent: true });
      });
    });
    markDirty();
    recalcWorkbook();
    renderAll();
    setStatus('Imported CSV into active sheet.');
  }

  function exportCsvFlow() {
    var text = exportCsv(activeSheet());
    var name = ensureExtension(state.workbook.filename || activeSheet().name + '.csv', '.csv');
    downloadLocal(new TextEncoder().encode(text), name, CSV_MIME);
    setStatus('Exported active sheet as CSV. Formatting, data rules and other sheets remain in the workbook only.', 'warning');
  }

  function markDirty() {
    if (!state.workbook) return;
    state.workbook.dirty = true;
    renderTop();
    scheduleAutosave();
  }

  function pushHistoryPoint() {
    if (!state.workbook) return;
    state.history.push(JSON.stringify(state.workbook));
    if (state.history.length > MAX_HISTORY) state.history.shift();
    state.redo = [];
    updateToolbarState();
  }

  function undo() {
    if (!state.history.length) return;
    state.redo.push(JSON.stringify(state.workbook));
    state.workbook = JSON.parse(state.history.pop());
    recalcWorkbook();
    renderAll();
    setStatus('Undo.');
  }

  function redo() {
    if (!state.redo.length) return;
    state.history.push(JSON.stringify(state.workbook));
    state.workbook = JSON.parse(state.redo.pop());
    recalcWorkbook();
    renderAll();
    setStatus('Redo.');
  }

  function scheduleAutosave() {
    window.clearTimeout(state.autosaveTimer);
    state.autosaveTimer = window.setTimeout(saveDraft, 1500);
  }

  async function saveDraft() {
    if (!state.workbook || !state.workbook.dirty) return;
    var payload = {
      updatedAt: Date.now(),
      workbook: state.workbook
    };
    await storageSet('draft', payload);
  }

  async function restoreDraft() {
    var draft = await storageGet('draft');
    if (!draft || !draft.workbook || !draft.workbook.dirty) return;
    if (!window.confirm('Recover unsaved VellumOS Calc draft?')) return;
    state.workbook = draft.workbook;
    state.selection = { sheetId: activeSheet().id, row: 0, col: 0, anchorRow: 0, anchorCol: 0, endRow: 0, endCol: 0 };
    recalcWorkbook();
    renderAll();
    setStatus('Recovered autosave draft from ' + new Date(draft.updatedAt || Date.now()).toLocaleString() + '.');
  }

  async function clearDraft() {
    await storageSet('draft', null);
  }

  async function storageGet(key) {
    try {
      if (sdk && sdk.storage && sdk.storage.get) return await sdk.storage.get(key);
    } catch (_) {}
    try {
      return JSON.parse(localStorage.getItem(APP_ID + ':' + key) || 'null');
    } catch (_) {
      return null;
    }
  }

  async function storageSet(key, value) {
    try {
      if (sdk && sdk.storage && sdk.storage.set) {
        await sdk.storage.set(key, value);
        return;
      }
    } catch (_) {}
    try {
      if (value == null) localStorage.removeItem(APP_ID + ':' + key);
      else localStorage.setItem(APP_ID + ':' + key, JSON.stringify(value));
    } catch (_) {}
  }

  function parseCsv(text) {
    var delimiter = detectDelimiter(text);
    var rows = [];
    var row = [];
    var field = '';
    var quoted = false;
    var input = String(text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    for (var i = 0; i < input.length; i++) {
      var ch = input.charAt(i);
      if (quoted) {
        if (ch === '"') {
          if (input.charAt(i + 1) === '"') {
            field += '"';
            i++;
          } else quoted = false;
        } else field += ch;
      } else if (ch === '"') {
        quoted = true;
      } else if (ch === delimiter) {
        row.push(field);
        field = '';
      } else if (ch === '\n') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
    row.push(field);
    if (row.length > 1 || row[0] !== '') rows.push(row);
    return rows;
  }

  function detectDelimiter(text) {
    var sample = String(text || '').split(/\r?\n/).slice(0, 8).join('\n');
    var counts = [',', ';', '\t'].map(function (delimiter) {
      return { delimiter: delimiter, count: (sample.match(new RegExp(escapeRegExp(delimiter), 'g')) || []).length };
    });
    counts.sort(function (a, b) { return b.count - a.count; });
    return counts[0].count ? counts[0].delimiter : ',';
  }

  function exportCsv(sheet) {
    var bounds = usedBounds(sheet);
    var lines = [];
    for (var row = 0; row <= bounds.maxRow; row++) {
      var cols = [];
      for (var col = 0; col <= bounds.maxCol; col++) cols.push(csvEscape(getCellRaw(sheet, row, col)));
      lines.push(cols.join(','));
    }
    return lines.join('\r\n');
  }

  function csvEscape(value) {
    var text = String(value == null ? '' : value);
    return /[",\r\n;]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  }

  function buildOdsBytes(workbook) {
    var zip = ensureFflate();
    var files = {};
    files.mimetype = zip.strToU8(ODS_MIME);
    files['content.xml'] = zip.strToU8(buildOdsContentXml(workbook));
    files['styles.xml'] = zip.strToU8(buildOdsStylesXml(workbook));
    files['meta.xml'] = zip.strToU8(buildOdsMetaXml(workbook));
    files['META-INF/manifest.xml'] = zip.strToU8(buildOdsManifestXml());
    return zip.zipSync(files, { level: 6 });
  }

  function buildOdsContentXml(workbook) {
    var styleMap = collectOdsCellStyles(workbook);
    var xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<office:document-content ' + odsNamespaces() + ' office:version="1.2">',
      '<office:scripts/>',
      '<office:automatic-styles>',
      styleMap.xml,
      '</office:automatic-styles>',
      '<office:body><office:spreadsheet>'
    ];
    workbook.sheets.forEach(function (sheet) {
      xml.push('<table:table table:name="' + xmlAttr(sheet.name) + '">');
      appendOdsColumns(xml, sheet);
      var bounds = usedBounds(sheet);
      for (var row = 0; row <= bounds.maxRow; row++) {
        var rowStyle = sheet.rows[row] && sheet.rows[row].height ? ' table:style-name="ro' + row + '"' : '';
        xml.push('<table:table-row' + rowStyle + '>');
        for (var col = 0; col <= bounds.maxCol; col++) {
          var merge = mergeAt(sheet, row, col);
          if (merge && (merge.row !== row || merge.col !== col)) {
            xml.push('<table:covered-table-cell/>');
            continue;
          }
          var cell = getCell(sheet, row, col);
          xml.push(buildOdsCell(cell, styleMap.map.get(styleKey(cell && cell.style || {})), merge));
        }
        xml.push('</table:table-row>');
      }
      xml.push('</table:table>');
    });
    xml.push('</office:spreadsheet></office:body></office:document-content>');
    return xml.join('');
  }

  function appendOdsColumns(xml, sheet) {
    var bounds = usedBounds(sheet);
    for (var col = 0; col <= bounds.maxCol; col++) {
      var width = sheet.cols[col] && sheet.cols[col].width;
      if (width) xml.push('<table:table-column table:style-name="co' + col + '"/>');
      else xml.push('<table:table-column/>');
    }
  }

  function buildOdsCell(cell, styleName, merge) {
    var mergeAttrs = '';
    if (merge && merge.colspan > 1) mergeAttrs += ' table:number-columns-spanned="' + Number(merge.colspan) + '"';
    if (merge && merge.rowspan > 1) mergeAttrs += ' table:number-rows-spanned="' + Number(merge.rowspan) + '"';
    if (!cell) return '<table:table-cell' + mergeAttrs + '/>';
    var raw = cell.formula || cell.value || '';
    var attrs = (styleName ? ' table:style-name="' + xmlAttr(styleName) + '"' : '') + mergeAttrs;
    var text = cell.formula ? '' : String(cell.value || '');
    var parsed = parseLiteral(text);
    if (cell.formula) {
      attrs += ' table:formula="' + xmlAttr(toOdsFormula(cell.formula)) + '" office:value-type="string"';
      text = cell.formula;
    } else if (typeof parsed === 'number') {
      attrs += ' office:value-type="float" office:value="' + parsed + '"';
    } else {
      attrs += ' office:value-type="string"';
    }
    return '<table:table-cell' + attrs + '><text:p>' + xmlText(text) + '</text:p></table:table-cell>';
  }

  function collectOdsCellStyles(workbook) {
    var map = new Map();
    var parts = [];
    var index = 1;
    workbook.sheets.forEach(function (sheet) {
      Object.keys(sheet.cells || {}).forEach(function (key) {
        var style = sheet.cells[key].style || {};
        var skey = styleKey(style);
        if (!skey || map.has(skey)) return;
        var name = 'ce' + index++;
        map.set(skey, name);
        parts.push('<style:style style:name="' + name + '" style:family="table-cell">');
        parts.push('<style:text-properties');
        if (style.fontFamily) parts.push(' fo:font-family="' + xmlAttr(style.fontFamily) + '"');
        if (style.fontSize) parts.push(' fo:font-size="' + Number(style.fontSize) + 'pt"');
        if (style.bold) parts.push(' fo:font-weight="bold"');
        if (style.italic) parts.push(' fo:font-style="italic"');
        if (style.underline) parts.push(' style:text-underline-style="solid" style:text-underline-width="auto"');
        if (style.textColor) parts.push(' fo:color="' + xmlAttr(style.textColor) + '"');
        parts.push('/>');
        parts.push('<style:table-cell-properties');
        if (style.fillColor) parts.push(' fo:background-color="' + xmlAttr(style.fillColor) + '"');
        if (style.border) parts.push(' fo:border="0.75pt solid #64748b"');
        parts.push('/>');
        if (style.align) parts.push('<style:paragraph-properties fo:text-align="' + xmlAttr(style.align) + '"/>');
        parts.push('</style:style>');
      });
    });
    workbook.sheets.forEach(function (sheet) {
      Object.keys(sheet.cols || {}).forEach(function (col) {
        if (sheet.cols[col].width) parts.push('<style:style style:name="co' + col + '" style:family="table-column"><style:table-column-properties style:column-width="' + pxToCm(sheet.cols[col].width) + 'cm"/></style:style>');
      });
      Object.keys(sheet.rows || {}).forEach(function (row) {
        if (sheet.rows[row].height) parts.push('<style:style style:name="ro' + row + '" style:family="table-row"><style:table-row-properties style:row-height="' + pxToCm(sheet.rows[row].height) + 'cm"/></style:style>');
      });
    });
    return { map: map, xml: parts.join('') };
  }

  function styleKey(style) {
    if (!style || !Object.keys(style).length) return '';
    return JSON.stringify(style);
  }

  function buildOdsStylesXml() {
    return '<?xml version="1.0" encoding="UTF-8"?>' +
      '<office:document-styles ' + odsNamespaces() + ' office:version="1.2">' +
      '<office:styles><style:default-style style:family="table-cell"><style:text-properties fo:font-size="11pt" fo:font-family="Arial"/></style:default-style></office:styles>' +
      '<office:automatic-styles/>' +
      '<office:master-styles><style:master-page style:name="Default"/></office:master-styles>' +
      '</office:document-styles>';
  }

  function buildOdsMetaXml(workbook) {
    var vellumMeta = xmlText(JSON.stringify(buildVellumMetadata(workbook)));
    return '<?xml version="1.0" encoding="UTF-8"?>' +
      '<office:document-meta ' + odsNamespaces() + ' office:version="1.2"><office:meta>' +
      '<meta:generator>VellumOS Calc ' + xmlText(APP_VERSION) + '</meta:generator>' +
      '<meta:creation-date>' + new Date().toISOString() + '</meta:creation-date>' +
      '<meta:user-defined meta:name="vellum-calc-metadata">' + vellumMeta + '</meta:user-defined>' +
      '</office:meta></office:document-meta>';
  }

  function buildVellumMetadata(workbook) {
    return {
      version: APP_VERSION,
      namedRanges: (workbook.namedRanges || []).map(function (item) {
        var sheet = workbook.sheets.find(function (candidate) { return candidate.id === item.sheetId; });
        return {
          name: item.name,
          sheetId: item.sheetId,
          sheetName: sheet && sheet.name || '',
          range: item.range
        };
      }),
      cellStyles: workbook.cellStyles || clone(CELL_STYLE_PRESETS),
      sheets: (workbook.sheets || []).map(function (sheet) {
        return {
          name: sheet.name,
          freeze: normalizedFreeze(sheet),
          conditionalFormats: sheet.conditionalFormats || [],
          validations: sheet.validations || [],
          filterState: sheet.filterState || null,
          sortSpecs: sheet.sortSpecs || []
        };
      })
    };
  }

  function buildOdsManifestXml() {
    return '<?xml version="1.0" encoding="UTF-8"?>' +
      '<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.2">' +
      '<manifest:file-entry manifest:full-path="/" manifest:media-type="' + ODS_MIME + '"/>' +
      '<manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/>' +
      '<manifest:file-entry manifest:full-path="styles.xml" manifest:media-type="text/xml"/>' +
      '<manifest:file-entry manifest:full-path="meta.xml" manifest:media-type="text/xml"/>' +
      '</manifest:manifest>';
  }

  function odsNamespaces() {
    return [
      'xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"',
      'xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"',
      'xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"',
      'xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"',
      'xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0"',
      'xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"',
      'xmlns:meta="urn:oasis:names:tc:opendocument:xmlns:meta:1.0"'
    ].join(' ');
  }

  function parseOdsBytes(bytes) {
    if (!bytes || bytes.length > MAX_ODS_BYTES) throw new Error('ODS file is too large for the local spreadsheet app.');
    var zip = ensureFflate();
    var files = zip.unzipSync(bytes);
    if (!files['content.xml']) throw new Error('ODS content.xml is missing.');
    var contentXml = zip.strFromU8(files['content.xml']);
    var doc = new DOMParser().parseFromString(contentXml, 'application/xml');
    if (doc.getElementsByTagName('parsererror').length) throw new Error('ODS content.xml could not be parsed.');
    var workbook = createWorkbook();
    workbook.sheets = [];
    workbook.warnings = detectUnsupportedOds(doc);
    var vellumMeta = parseOdsVellumMetadata(files);
    var styleMaps = parseOdsStyleMaps(doc);
    var tables = Array.prototype.filter.call(doc.getElementsByTagName('*'), function (node) { return node.localName === 'table'; });
    tables.forEach(function (table, index) {
      var name = table.getAttribute('table:name') || table.getAttribute('name') || ('Sheet' + (index + 1));
      var sheet = createSheet(name, { allowDuplicate: true });
      sheet.name = uniqueNameInList(name, workbook.sheets.map(function (s) { return s.name; }));
      importOdsTable(table, sheet, styleMaps);
      applySheetMetadata(sheet, vellumMeta.sheetsByName[sheet.name]);
      workbook.sheets.push(sheet);
    });
    workbook.namedRanges = remapImportedNamedRanges(vellumMeta.namedRanges || [], workbook);
    workbook.cellStyles = vellumMeta.cellStyles || clone(CELL_STYLE_PRESETS);
    if (!workbook.sheets.length) workbook.sheets.push(createSheet('Sheet1'));
    workbook.activeSheetId = workbook.sheets[0].id;
    return workbook;
  }

  function remapImportedNamedRanges(namedRanges, workbook) {
    return (namedRanges || []).map(function (item) {
      var sheet = null;
      if (item.sheetName) {
        sheet = workbook.sheets.find(function (candidate) { return candidate.name === item.sheetName; });
      }
      if (!sheet && item.sheetId) {
        sheet = workbook.sheets.find(function (candidate) { return candidate.id === item.sheetId; });
      }
      if (!sheet) sheet = workbook.sheets[0];
      return {
        name: item.name,
        sheetId: sheet && sheet.id || '',
        range: item.range
      };
    }).filter(function (item) {
      return item.name && item.sheetId && parseRangeRef(item.range);
    });
  }

  function importOdsTable(table, sheet, styleMaps) {
    var rowIndex = 0;
    var colIndexForColumns = 0;
    childElements(table).forEach(function (rowNode) {
      if (rowNode.localName === 'table-column') {
        var repeatColsMeta = clamp(parseInt(anyAttr(rowNode, 'number-columns-repeated') || '1', 10) || 1, 1, 10000);
        var colStyle = styleMaps.columns[anyAttr(rowNode, 'style-name') || ''] || {};
        for (var cm = 0; cm < repeatColsMeta; cm++) {
          if (colStyle.width) sheet.cols[colIndexForColumns] = Object.assign({}, sheet.cols[colIndexForColumns] || {}, { width: colStyle.width });
          colIndexForColumns++;
        }
        return;
      }
      if (rowNode.localName !== 'table-row') return;
      var repeatRows = clamp(parseInt(anyAttr(rowNode, 'number-rows-repeated') || '1', 10) || 1, 1, 10000);
      var rowStyle = styleMaps.rows[anyAttr(rowNode, 'style-name') || ''] || {};
      for (var rr = 0; rr < repeatRows; rr++) {
        if (rowStyle.height) sheet.rows[rowIndex] = Object.assign({}, sheet.rows[rowIndex] || {}, { height: rowStyle.height });
        var colIndex = 0;
        childElements(rowNode).forEach(function (cellNode) {
          if (cellNode.localName !== 'table-cell' && cellNode.localName !== 'covered-table-cell') return;
          var repeatCols = clamp(parseInt(anyAttr(cellNode, 'number-columns-repeated') || '1', 10) || 1, 1, 10000);
          for (var rc = 0; rc < repeatCols; rc++) {
            if (cellNode.localName === 'table-cell') {
              var formula = fromOdsFormula(anyAttr(cellNode, 'formula') || '');
              var value = formula ? formula : extractText(cellNode);
              var officeValue = anyAttr(cellNode, 'value');
              if (!formula && officeValue != null && officeValue !== '') value = officeValue;
              if (value !== '') setCellRaw(sheet, rowIndex, colIndex, value, { silent: true });
              var styleName = anyAttr(cellNode, 'style-name') || '';
              if (styleName && styleMaps.cells[styleName]) ensureCell(sheet, rowIndex, colIndex).style = clone(styleMaps.cells[styleName]);
              var colspan = clamp(parseInt(anyAttr(cellNode, 'number-columns-spanned') || '1', 10) || 1, 1, 1000);
              var rowspan = clamp(parseInt(anyAttr(cellNode, 'number-rows-spanned') || '1', 10) || 1, 1, 1000);
              if (colspan > 1 || rowspan > 1) sheet.merges.push({ row: rowIndex, col: colIndex, rowspan: rowspan, colspan: colspan });
            }
            colIndex++;
          }
        });
        rowIndex++;
      }
    });
  }

  function parseOdsVellumMetadata(files) {
    var out = { sheetsByName: {}, namedRanges: [], cellStyles: null };
    try {
      if (!files['meta.xml']) return out;
      var zip = ensureFflate();
      var metaXml = zip.strFromU8(files['meta.xml']);
      var metaDoc = new DOMParser().parseFromString(metaXml, 'application/xml');
      var userDefined = Array.prototype.filter.call(metaDoc.getElementsByTagName('*'), function (node) {
        return node.localName === 'user-defined' && (anyAttr(node, 'name') === 'vellum-calc-metadata' || anyAttr(node, 'name') === 'vellum-calc-freeze');
      })[0];
      if (!userDefined) return out;
      var parsed = JSON.parse(userDefined.textContent || '{}');
      if (Array.isArray(parsed)) {
        parsed.forEach(function (item) {
          if (item && item.name) out.sheetsByName[item.name] = { freeze: item.freeze };
        });
        return out;
      }
      out.namedRanges = Array.isArray(parsed.namedRanges) ? parsed.namedRanges : [];
      out.cellStyles = parsed.cellStyles || null;
      (parsed.sheets || []).forEach(function (item) {
        if (item && item.name) out.sheetsByName[item.name] = item;
      });
    } catch (_) {}
    return out;
  }

  function applySheetMetadata(sheet, meta) {
    if (!meta) return;
    if (meta.freeze) sheet.freeze = { rows: clamp(meta.freeze.rows || 0, 0, 100), cols: clamp(meta.freeze.cols || 0, 0, 50) };
    sheet.conditionalFormats = Array.isArray(meta.conditionalFormats) ? meta.conditionalFormats : [];
    sheet.validations = Array.isArray(meta.validations) ? meta.validations : [];
    sheet.filterState = meta.filterState || null;
    sheet.sortSpecs = Array.isArray(meta.sortSpecs) ? meta.sortSpecs : [];
    if (sheet.filterState) applyFilterState(sheet);
  }

  function parseOdsStyleMaps(doc) {
    var maps = { cells: {}, columns: {}, rows: {} };
    Array.prototype.forEach.call(doc.getElementsByTagName('*'), function (node) {
      if (node.localName !== 'style') return;
      var family = anyAttr(node, 'family');
      var name = anyAttr(node, 'name');
      if (!name) return;
      if (family === 'table-cell') maps.cells[name] = parseOdsCellStyle(node);
      if (family === 'table-column') maps.columns[name] = parseOdsColumnStyle(node);
      if (family === 'table-row') maps.rows[name] = parseOdsRowStyle(node);
    });
    return maps;
  }

  function parseOdsCellStyle(styleNode) {
    var style = {};
    Array.prototype.forEach.call(styleNode.getElementsByTagName('*'), function (child) {
      if (child.localName === 'text-properties') {
        var fontFamily = anyAttr(child, 'font-family');
        var fontSize = anyAttr(child, 'font-size');
        var color = anyAttr(child, 'color');
        if (fontFamily) style.fontFamily = fontFamily.replace(/^['"]|['"]$/g, '');
        if (fontSize) style.fontSize = clamp(parseFloat(fontSize), 6, 72);
        if (String(anyAttr(child, 'font-weight')).toLowerCase() === 'bold') style.bold = true;
        if (String(anyAttr(child, 'font-style')).toLowerCase() === 'italic') style.italic = true;
        if (anyAttr(child, 'text-underline-style')) style.underline = true;
        if (/^#[0-9a-f]{6}$/i.test(color)) style.textColor = color;
      }
      if (child.localName === 'table-cell-properties') {
        var bg = anyAttr(child, 'background-color');
        var border = anyAttr(child, 'border');
        if (/^#[0-9a-f]{6}$/i.test(bg)) style.fillColor = bg;
        if (border && border !== 'none') style.border = true;
      }
      if (child.localName === 'paragraph-properties') {
        var align = anyAttr(child, 'text-align');
        if (/^(left|center|right)$/i.test(align)) style.align = align.toLowerCase();
      }
    });
    return style;
  }

  function parseOdsColumnStyle(styleNode) {
    var result = {};
    Array.prototype.forEach.call(styleNode.getElementsByTagName('*'), function (child) {
      if (child.localName === 'table-column-properties') {
        var width = anyAttr(child, 'column-width');
        if (width) result.width = cssLengthToPx(width);
      }
    });
    return result;
  }

  function parseOdsRowStyle(styleNode) {
    var result = {};
    Array.prototype.forEach.call(styleNode.getElementsByTagName('*'), function (child) {
      if (child.localName === 'table-row-properties') {
        var height = anyAttr(child, 'row-height');
        if (height) result.height = cssLengthToPx(height);
      }
    });
    return result;
  }

  function detectUnsupportedOds(doc) {
    var warnings = [];
    var unsupported = {
      'chart': 'Charts are not preserved in this safe subset.',
      'forms': 'Form controls are not preserved.',
      'script': 'Macros/scripts are ignored.',
      'database-range': 'Advanced database ranges may be normalized.',
      'tracked-changes': 'Tracked changes are not preserved.',
      'annotation': 'Cell comments are not preserved in this first Calc version.'
    };
    Object.keys(unsupported).forEach(function (local) {
      var found = Array.prototype.some.call(doc.getElementsByTagName('*'), function (node) { return node.localName === local; });
      if (found) warnings.push(unsupported[local]);
    });
    return warnings;
  }

  function childElements(node) {
    return Array.prototype.filter.call(node.childNodes || [], function (child) { return child.nodeType === 1; });
  }

  function extractText(node) {
    var parts = [];
    var paragraphs = Array.prototype.filter.call(node.getElementsByTagName('*'), function (child) { return child.localName === 'p'; });
    if (!paragraphs.length) return '';
    paragraphs.forEach(function (p, index) {
      if (index) parts.push('\n');
      parts.push(p.textContent || '');
    });
    return parts.join('');
  }

  function toOdsFormula(formula) {
    var body = String(formula || '').replace(/^=/, '');
    var placeholders = [];
    body = body.replace(/'([^']+)'!([A-Z]+\d+):([A-Z]+\d+)/gi, function (_, sheetName, first, second) {
      var token = '__ODS_REF_' + placeholders.length + '__';
      placeholders.push("['" + sheetName + "'." + first.toUpperCase() + ":.'" + sheetName + "'." + second.toUpperCase() + ']');
      return token;
    });
    body = body.replace(/'([^']+)'!([A-Z]+\d+)/gi, function (_, sheetName, ref) {
      var token = '__ODS_REF_' + placeholders.length + '__';
      placeholders.push("['" + sheetName + "'." + ref.toUpperCase() + ']');
      return token;
    });
    body = body.replace(/\b([A-Za-z_][A-Za-z0-9_]*)!([A-Z]+\d+):([A-Z]+\d+)\b/gi, function (_, sheetName, first, second) {
      var token = '__ODS_REF_' + placeholders.length + '__';
      placeholders.push('[' + sheetName + '.' + first.toUpperCase() + ':' + sheetName + '.' + second.toUpperCase() + ']');
      return token;
    });
    body = body.replace(/\b([A-Za-z_][A-Za-z0-9_]*)!([A-Z]+\d+)\b/gi, function (_, sheetName, ref) {
      var token = '__ODS_REF_' + placeholders.length + '__';
      placeholders.push('[' + sheetName + '.' + ref.toUpperCase() + ']');
      return token;
    });
    body = body.replace(/\b([A-Z]+\d+):([A-Z]+\d+)\b/gi, function (_, first, second) {
      var token = '__ODS_REF_' + placeholders.length + '__';
      placeholders.push('[.' + first.toUpperCase() + ':.' + second.toUpperCase() + ']');
      return token;
    });
    body = body.replace(/\b([A-Z]+\d+)\b/gi, function (_, ref) {
      var token = '__ODS_REF_' + placeholders.length + '__';
      placeholders.push('[.' + ref.toUpperCase() + ']');
      return token;
    });
    placeholders.forEach(function (value, index) {
      body = body.replace('__ODS_REF_' + index + '__', value);
    });
    return 'of:=' + body;
  }

  function fromOdsFormula(formula) {
    var text = String(formula || '').trim();
    if (!text) return '';
    text = text.replace(/^of:=/i, '=');
    text = text.replace(/\['([^']+)'\.([A-Z]+\d+)\]/gi, "'$1'!$2");
    text = text.replace(/\[([A-Za-z_][A-Za-z0-9_]*)\.([A-Z]+\d+):\1\.([A-Z]+\d+)\]/gi, '$1!$2:$3');
    text = text.replace(/\[([A-Za-z_][A-Za-z0-9_]*)\.([A-Z]+\d+)\]/gi, '$1!$2');
    text = text.replace(/\[\.([A-Z]+\d+):\.([A-Z]+\d+)\]/gi, '$1:$2');
    text = text.replace(/\[\.([A-Z]+\d+)\]/gi, '$1');
    if (text.charAt(0) !== '=') text = '=' + text;
    return text;
  }

  function ensureFflate() {
    if (!window.fflate || typeof window.fflate.zipSync !== 'function' || typeof window.fflate.unzipSync !== 'function') throw new Error('fflate vendor bundle is missing.');
    return window.fflate;
  }

  async function writeVfsBytes(path, bytes, mimeType) {
    if (!sdk || !sdk.vfs) throw new Error('VFS is not available.');
    await sdk.vfs.write(path, bytesToBase64(bytes), { mimeType: mimeType || 'application/octet-stream', encoding: 'base64' });
  }

  async function writeVfsText(path, text, mimeType) {
    if (!sdk || !sdk.vfs) throw new Error('VFS is not available.');
    await sdk.vfs.write(path, text, { mimeType: mimeType || 'text/plain', encoding: 'utf-8' });
  }

  function decodeBinaryPayload(data, metadata, path) {
    if (data == null) return new Uint8Array(0);
    if (data instanceof ArrayBuffer) return new Uint8Array(data);
    if (ArrayBuffer.isView(data)) return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    if (typeof data !== 'string') return new TextEncoder().encode(String(data));
    var encoding = String(metadata && metadata.encoding || '').toLowerCase();
    if (encoding === 'base64' || looksLikeBase64(data) || String(path || '').toLowerCase().endsWith('.ods')) {
      try { return base64ToBytes(data); } catch (_) {}
    }
    return new TextEncoder().encode(data);
  }

  function decodeTextBytes(bytes) {
    return new TextDecoder('utf-8', { fatal: false }).decode(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || 0));
  }

  function base64ToBytes(data) {
    var normalized = String(data || '').replace(/\s+/g, '');
    var padLen = (4 - normalized.length % 4) % 4;
    var binary = window.atob(normalized + '='.repeat(padLen));
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }

  function bytesToBase64(bytes) {
    var input = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || 0);
    var binary = '';
    for (var i = 0; i < input.length; i += 0x8000) binary += String.fromCharCode.apply(null, input.subarray(i, i + 0x8000));
    return window.btoa(binary);
  }

  function looksLikeBase64(text) {
    var value = String(text || '').trim();
    return value.length > 16 && value.length % 4 === 0 && /^[A-Za-z0-9+/=\s]+$/.test(value);
  }

  function downloadLocal(bytes, filename, mimeType) {
    var blob = new Blob([bytes], { type: mimeType || 'application/octet-stream' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function setStatus(text, tone) {
    els.statusText.textContent = text || '';
    if (tone === 'error') els.statusText.style.color = '#fecaca';
    else if (tone === 'warning') els.statusText.style.color = '#fde68a';
    else els.statusText.style.color = '';
    updateSummary();
  }

  function updateSummary() {
    var sheet = activeSheet();
    var sel = normalizedSelection();
    var values = [];
    var errors = [];
    var validationErrors = 0;
    for (var row = sel.minRow; row <= sel.maxRow; row++) {
      for (var col = sel.minCol; col <= sel.maxCol; col++) {
        var value = getCell(sheet, row, col);
        if (!value) continue;
        var parsed = value.formula ? getComputedFormulaValue(sheet, row, col) : parseLiteral(value.value);
        if (typeof parsed === 'number' && Number.isFinite(parsed)) values.push(parsed);
        if (isFormulaError(parsed)) errors.push(cellKey(row, col) + ' ' + formulaErrorText(parsed) + ' ' + formulaErrorExplanation(parsed));
        if (isValidationError(sheet, row, col)) validationErrors++;
      }
    }
    var label = els.nameBox ? els.nameBox.value : cellKey(state.selection.row, state.selection.col);
    var summary = 'Selection: ' + label;
    if (values.length) {
      var sum = values.reduce(function (a, b) { return a + b; }, 0);
      summary += ' | Count ' + values.length + ' | Sum ' + formatDisplayValue(sum, {}) + ' | Avg ' + formatDisplayValue(sum / values.length, {});
    }
    if (errors.length) summary += ' | Errors: ' + errors.slice(0, 3).join(', ');
    if (validationErrors) summary += ' | Validation: ' + validationErrors + ' invalid';
    if (sheet.filterState && sheet.filterState.active) summary += ' | Filter: ' + visibleRowCount(sheet) + ' visible';
    if (state.formulaBackend) summary += ' | ' + state.formulaBackend;
    els.summaryText.textContent = summary;
  }

  function errorMessage(error) {
    return error && (error.message || error.toString()) || 'Unknown error';
  }

  function formulaErrorExplanation(value) {
    var text = formulaErrorText(value);
    if (text === '#DIV/0!') return '(division by zero)';
    if (text === '#REF!') return '(bad reference)';
    if (text === '#VALUE!') return '(wrong value type)';
    if (text === '#NAME?') return '(unknown name/function)';
    if (text === '#N/A') return '(not available)';
    if (text === '#NUM!') return '(invalid number)';
    return '(formula error)';
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value || {}));
  }

  function clamp(value, min, max) {
    value = Number(value);
    if (!Number.isFinite(value)) value = min;
    return Math.max(min, Math.min(max, value));
  }

  function safeColor(value) {
    return /^#[0-9a-f]{6}$/i.test(String(value || '')) ? value : '#000000';
  }

  function basename(path) {
    return String(path || '').split(/[\\/]/).pop() || String(path || '');
  }

  function ensureExtension(name, extension) {
    var lower = String(name || '').toLowerCase();
    return lower.endsWith(extension) ? name : name.replace(/\.[^.]+$/, '') + extension;
  }

  function xmlText(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function xmlAttr(value) {
    return xmlText(value).replace(/"/g, '&quot;');
  }

  function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function anyAttr(node, localName) {
    if (!node || !node.attributes) return '';
    for (var i = 0; i < node.attributes.length; i++) {
      var attr = node.attributes[i];
      if (attr.localName === localName || attr.name === localName || attr.name.split(':').pop() === localName) return attr.value || '';
    }
    return '';
  }

  function uniqueNameInList(base, list) {
    var name = String(base || 'Sheet').trim() || 'Sheet';
    var used = new Set(list.map(function (item) { return String(item).toLowerCase(); }));
    if (!used.has(name.toLowerCase())) return name;
    var index = 2;
    while (used.has((name + ' ' + index).toLowerCase())) index++;
    return name + ' ' + index;
  }

  function pxToCm(px) {
    return (Number(px || 0) / 37.7952755906).toFixed(3);
  }

  function cssLengthToPx(value) {
    var text = String(value || '').trim();
    var number = parseFloat(text);
    if (!Number.isFinite(number)) return 0;
    if (/cm$/i.test(text)) return number * 37.7952755906;
    if (/mm$/i.test(text)) return number * 3.7795275591;
    if (/in$/i.test(text)) return number * 96;
    if (/pt$/i.test(text)) return number * 1.3333333333;
    return number;
  }

  window.__vellumCalcTest = {
    getWorkbook: function () { return state.workbook; },
    newWorkbook: function () { state.workbook = createWorkbook(); state.selection.sheetId = activeSheet().id; recalcWorkbook(); renderAll(); },
    setCell: function (ref, value, sheetName) {
      var sheet = sheetName ? state.workbook.sheets.find(function (s) { return s.name === sheetName; }) : activeSheet();
      var parsed = parseCellRef(ref);
      if (!sheet || !parsed) throw new Error('Bad cell reference');
      setCellRaw(sheet, parsed.row, parsed.col, value);
    },
    getDisplay: function (ref, sheetName) {
      var sheet = sheetName ? state.workbook.sheets.find(function (s) { return s.name === sheetName; }) : activeSheet();
      var parsed = parseCellRef(ref);
      return getDisplayValue(sheet, parsed.row, parsed.col);
    },
    addSheet: function (name) {
      var sheet = createSheet(name || 'Sheet');
      state.workbook.sheets.push(sheet);
      recalcWorkbook();
      renderAll();
      return sheet.name;
    },
    importCsvText: importCsvText,
    exportCsv: function () { return exportCsv(activeSheet()); },
    buildOdsBytes: function () { return buildOdsBytes(state.workbook); },
    openOdsBytes: function (bytes) { state.workbook = parseOdsBytes(bytes); state.selection.sheetId = activeSheet().id; recalcWorkbook(); renderAll(); },
    selectRange: selectRange,
    setFreeze: setFreeze,
    runFind: function (query, scope) {
      els.findPanel.hidden = false;
      els.findInput.value = query || '';
      els.findScope.value = scope || 'sheet';
      runFind();
      return state.find.hits.length;
    },
    replaceAll: function (query, replacement) {
      els.findPanel.hidden = false;
      els.findInput.value = query || '';
      els.replaceInput.value = replacement || '';
      runFind();
      replaceAllFind();
      return state.find.hits.length;
    },
    applyFilter: function (rangeRef, columns) {
      var sheet = activeSheet();
      var range = parseRangeRef(rangeRef || rangeToA1(normalizedSelection()));
      if (!range) throw new Error('Bad range reference');
      sheet.filterState = { active: true, range: range, columns: columns || {} };
      applyFilterState(sheet);
      renderAll();
      return visibleRowCount(sheet);
    },
    clearFilter: function () { clearFilter(activeSheet()); renderAll(); },
    multiSort: function (rangeRef, specs, hasHeader) {
      var range = parseRangeRef(rangeRef || rangeToA1(normalizedSelection()));
      if (!range) throw new Error('Bad range reference');
      selectRange(range.minRow, range.minCol, range.maxRow, range.maxCol);
      multiSortSelection(specs || [{ col: range.minCol, dir: 'asc' }], !!hasHeader);
    },
    removeDuplicates: function (rangeRef) {
      var range = parseRangeRef(rangeRef || rangeToA1(normalizedSelection()));
      if (!range) throw new Error('Bad range reference');
      selectRange(range.minRow, range.minCol, range.maxRow, range.maxCol);
      removeDuplicates();
    },
    textToColumns: function (rangeRef, delimiter) {
      var range = parseRangeRef(rangeRef || rangeToA1(normalizedSelection()));
      if (!range) throw new Error('Bad range reference');
      selectRange(range.minRow, range.minCol, range.maxRow, range.maxCol);
      els.textColumnsDelimiter.value = delimiter === '\t' ? 'tab' : (delimiter === ',' || delimiter === ';' ? delimiter : 'custom');
      els.textColumnsCustom.value = delimiter && delimiter !== '\t' && delimiter !== ',' && delimiter !== ';' ? delimiter : '';
      applyTextToColumns();
    },
    addConditionalRule: function (rangeRef, type, value, style) {
      var range = parseRangeRef(rangeRef || rangeToA1(normalizedSelection()));
      if (!range) throw new Error('Bad range reference');
      activeSheet().conditionalFormats.push({
        id: makeId('cf'),
        range: range,
        type: type || 'greater',
        value: value || '',
        style: style || { fillColor: '#fef3c7', textColor: '#111827' }
      });
      markDirty();
      renderAll();
    },
    addValidation: function (rangeRef, rule) {
      var range = parseRangeRef(rangeRef || rangeToA1(normalizedSelection()));
      if (!range) throw new Error('Bad range reference');
      activeSheet().validations.push(Object.assign({
        id: makeId('val'),
        range: range,
        type: 'list',
        values: [],
        min: '',
        max: '',
        required: false
      }, rule || {}, { range: range }));
      markDirty();
      renderAll();
    },
    addNamedRange: function (name, rangeRef) {
      var clean = sanitizeName(name);
      var range = parseRangeRef(rangeRef || rangeToA1(normalizedSelection()));
      if (!clean || !range) throw new Error('Bad named range');
      state.workbook.namedRanges.push({ name: clean, sheetId: activeSheet().id, range: rangeToA1(range) });
      recalcWorkbook();
      renderAll();
    },
    applyNumberFormat: function (rangeRef, style) {
      var range = parseRangeRef(rangeRef || rangeToA1(normalizedSelection()));
      if (!range) throw new Error('Bad range reference');
      selectRange(range.minRow, range.minCol, range.maxRow, range.maxCol);
      applyStyleToSelection(style || {});
    },
    pasteRows: pasteRows,
    formulaBackend: function () { return state.formulaBackend; }
  };
})();
