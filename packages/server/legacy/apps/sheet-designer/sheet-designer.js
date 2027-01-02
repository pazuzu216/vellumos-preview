// Sheet Designer Module
(function () {
    'use strict';

    const Designer = {
        state: {
            scale: 1.0,
            elements: [],
            selectedId: null,
            selectedIds: [], // Multi-selection support
            dragTarget: null,
            isDragging: false,
            isResizing: false,
            resizeHandle: null,
            // Rubber band selection
            isSelecting: false,
            selectionStart: { x: 0, y: 0 },
            startX: 0,
            startY: 0,
            startLeft: 0,
            startTop: 0,
            startWidth: 0,
            startHeight: 0,
            // Store initial positions for multi-drag
            dragStartPositions: [],
            backgroundImage: null,
            canvasWidth: 0,
            canvasHeight: 0,
            systemId: 'custom-system',
            // Defaults for Labels
            defaultFontFamily: 'inherit',
            defaultFontWeight: 'normal',
            // Clipboard for copy/paste (now supports arrays)
            clipboard: null,
            // Undo stack
            undoStack: [],
            maxUndoSteps: 50,
            // Preview mode
            previewMode: false
        },

        init: function () {
            this.cacheDOM();
            this.initializeGoogleFontCatalog();
            this.ensureGoogleFontSelectorsReady();
            this.loadAutoSave();
            this.bindEvents();

            // Debug: Check if panel exists
            if (this.panel) {
            } else {
                console.error('Sheet Designer: Panel NOT found');
            }
        },

        cacheDOM: function () {
            this.panel = document.getElementById('sheetDesignerPanel');
            this.workspaceScroll = document.querySelector('.designer-workspace'); // Scrollable container
            this.workspace = document.querySelector('.designer-canvas-container');
            this.overlay = document.querySelector('.designer-overlay');
            this.propPanel = document.querySelector('.designer-properties');
            this.canvasImage = document.querySelector('.designer-canvas-image');

            // Toolbar inputs
            this.systemIdInput = document.getElementById('designerSystemId');

            // Zoom controls
            this.zoomInBtn = document.getElementById('designerZoomIn');
            this.zoomOutBtn = document.getElementById('designerZoomOut');
            this.zoomLevelSelect = document.getElementById('designerZoomLevel');
            this.zoomResetBtn = document.getElementById('designerZoomReset');

            // Property inputs
            this.propId = document.getElementById('prop-id');
            this.propType = document.getElementById('prop-type');
            this.propText = document.getElementById('prop-text');
            this.propFont = document.getElementById('prop-font');
            this.propWeight = document.getElementById('prop-weight');
            this.propX = document.getElementById('prop-x');
            this.propY = document.getElementById('prop-y');
            this.propW = document.getElementById('prop-w');
            this.propH = document.getElementById('prop-h');
            this.propFontSize = document.getElementById('prop-fontsize');
            this.propDatalist = document.getElementById('prop-datalist');
            this.propParentGroup = document.getElementById('prop-parentgroup');
            this.groupNamesList = document.getElementById('groupNames');
            this.propBorderWidth = document.getElementById('prop-borderwidth');
            this.propBorderColor = document.getElementById('prop-bordercolor');
            this.elementSelector = document.getElementById('elementSelector');
            this.previewModeToggle = document.getElementById('designerPreviewMode');
            this.undoBtn = document.getElementById('designerUndoBtn');
            this.deleteBtn = document.getElementById('designerDeleteBtn');
            this.copyBtn = document.getElementById('designerCopyBtn');
            this.propLines = document.getElementById('prop-lines');
            this.propLineHeight = document.getElementById('prop-lineheight');
            this.propTextIndent = document.getElementById('prop-textindent');
            this.propMultiText = document.getElementById('prop-multitext');
            this.propImageSrc = document.getElementById('prop-imagesrc');
            this.propImageSrcBtn = document.getElementById('prop-imagesrc-btn');
            this.propZIndex = document.getElementById('prop-zindex');
            this.propTitle = document.getElementById('prop-title');
            this.propTitleFont = document.getElementById('prop-titlefont');
            this.propTitleSize = document.getElementById('prop-titlesize');
            this.propTitleHeight = document.getElementById('prop-titleheight');
            this.propAlign = document.getElementById('prop-align');
            this.propVAlign = document.getElementById('prop-valign');
            this.propTextDir = document.getElementById('prop-textdir');
            this.propLineOrient = document.getElementById('prop-lineorient');
            this.propPadLR = document.getElementById('prop-padlr');

            // Property Groups (for toggling visibility)
            this.propGroupTitle = document.getElementById('prop-group-title');
            this.propGroupText = document.getElementById('prop-group-text');
            this.propGroupFont = document.getElementById('prop-group-font');
            this.propGroupWeight = document.getElementById('prop-group-weight');
            this.propGroupDatalist = document.getElementById('prop-group-datalist');
            this.propGroupBorderWidth = document.getElementById('prop-group-borderwidth');
            this.propGroupBorderColor = document.getElementById('prop-group-bordercolor');
            this.propGroupLines = document.getElementById('prop-group-lines');
            this.propGroupLineHeight = document.getElementById('prop-group-lineheight');
            this.propGroupTextIndent = document.getElementById('prop-group-textindent');
            this.propGroupMultiText = document.getElementById('prop-group-multitext');
            this.propGroupImageSrc = document.getElementById('prop-group-imagesrc');
            this.propGroupLayer = document.getElementById('prop-group-layer');
            this.layerToBack = document.getElementById('layer-to-back');
            this.layerBack = document.getElementById('layer-back');
            this.layerForward = document.getElementById('layer-forward');
            this.layerToFront = document.getElementById('layer-to-front');
            this.layerValue = document.getElementById('layer-value');
            this.propGroupTitleFont = document.getElementById('prop-group-titlefont');
            this.propGroupTitleSize = document.getElementById('prop-group-titlesize');
            this.propGroupTitleHeight = document.getElementById('prop-group-titleheight');
            this.propGroupAlign = document.getElementById('prop-group-align');
            this.propGroupVAlign = document.getElementById('prop-group-valign');
            this.propGroupTextDir = document.getElementById('prop-group-textdir');
            this.propGroupLineOrient = document.getElementById('prop-group-lineorient');
            this.propGroupPadLR = document.getElementById('prop-group-padlr');

            // Checkbox properties
            this.propCheckSymbol = document.getElementById('prop-checksymbol');
            this.propGroupCheckSymbol = document.getElementById('prop-group-checksymbol');
            this.propCheckShape = document.getElementById('prop-checkshape');
            this.propGroupCheckShape = document.getElementById('prop-group-checkshape');
            this.propCheckBorder = document.getElementById('prop-checkborder');
            this.propGroupCheckBorder = document.getElementById('prop-group-checkborder');
            this.propCheckTransparent = document.getElementById('prop-checktransparent');
            this.propGroupCheckTransparent = document.getElementById('prop-group-checktransparent');
            this.propInvertColors = document.getElementById('prop-invertcolors');
            this.propGroupInvertColors = document.getElementById('prop-group-invertcolors');

            // Portrait properties
            this.propPortraitShadow = document.getElementById('prop-portraitshadow');
            this.propGroupPortraitShadow = document.getElementById('prop-group-portraitshadow');
            this.propPortraitBorder = document.getElementById('prop-portraitborder');
            this.propGroupPortraitBorder = document.getElementById('prop-group-portraitborder');

            // Grid Property inputs and groups
            this.propGridRows = document.getElementById('prop-gridrows');
            this.propGridCols = document.getElementById('prop-gridcols');
            this.propCellWidth = document.getElementById('prop-cellwidth');
            this.propCellHeight = document.getElementById('prop-cellheight');
            this.propCellGap = document.getElementById('prop-cellgap');
            this.propGridSkip = document.getElementById('prop-gridskip');
            this.propGroupGridRows = document.getElementById('prop-group-gridrows');
            this.propGroupGridCols = document.getElementById('prop-group-gridcols');
            this.propGroupCellWidth = document.getElementById('prop-group-cellwidth');
            this.propGroupCellHeight = document.getElementById('prop-group-cellheight');
            this.propGroupCellGap = document.getElementById('prop-group-cellgap');
            this.propGroupGridSkip = document.getElementById('prop-group-gridskip');
            this.propCellBorder = document.getElementById('prop-cellborder');
            this.propGroupCellBorder = document.getElementById('prop-group-cellborder');
            this.propGridNumbers = document.getElementById('prop-gridnumbers');
            this.propGroupGridNumbers = document.getElementById('prop-group-gridnumbers');
            this.propGridNumStart = document.getElementById('prop-gridnumstart');
            this.propGroupGridNumStart = document.getElementById('prop-group-gridnumstart');
            this.propGridNumSize = document.getElementById('prop-gridnumsize');
            this.propGroupGridNumSize = document.getElementById('prop-group-gridnumsize');
            this.propGridNumFont = document.getElementById('prop-gridnumfont');
            this.propGroupGridNumFont = document.getElementById('prop-group-gridnumfont');

            // Create selection box element for rubber band selection
            this.selectionBox = document.createElement('div');
            this.selectionBox.className = 'selection-box';
            if (this.overlay) {
                this.overlay.appendChild(this.selectionBox);
            }
        },

        initializeGoogleFontCatalog: function () {
            const rawCatalog = Array.isArray(window.SHEET_DESIGNER_GOOGLE_FONTS) ? window.SHEET_DESIGNER_GOOGLE_FONTS : [];
            if (!this.loadedGoogleFonts) this.loadedGoogleFonts = new Set();
            this.setGoogleFontCatalog(rawCatalog);

        },

        setGoogleFontCatalog: function (catalog) {
            this.googleFontCatalog = (Array.isArray(catalog) ? catalog : [])
                .filter(entry => entry && typeof entry.family === 'string' && entry.family.trim())
                .map(entry => ({
                    family: entry.family.trim(),
                    category: (entry.category || 'Sans Serif').toString()
                }))
                .sort((a, b) => a.family.localeCompare(b.family));

            this.googleFontFamilySet = new Set(
                this.googleFontCatalog.map(font => this.normalizeFontFamilyName(font.family))
            );
            this.googleFontSelectorsReady = false;
        },

        loadGoogleFontCatalogFallback: function () {
            fetch('js/data/google-font-catalog.json?v=1.00', { cache: 'no-store' })
                .then(response => {
                    if (!response.ok) {
                        throw new Error('Font catalog fallback unavailable');
                    }
                    return response.json();
                })
                .then(catalog => {
                    this.setGoogleFontCatalog(catalog);
                    this.ensureGoogleFontSelectorsReady();
                    if (this.state && this.state.selectedId) {
                        this.updatePropsPanel(this.state.selectedId);
                    }
                })
                .catch(() => {
                    // Keep default fonts only if fallback is unavailable.
                });
        },

        ensureGoogleFontSelectorsReady: function () {
            if (this.googleFontSelectorsReady) return;
            if (!Array.isArray(this.googleFontCatalog) || this.googleFontCatalog.length === 0) return;
            this.appendGoogleFontsToSelect(this.propFont, 'Google Fonts (All)');
            this.appendGoogleFontsToSelect(this.propTitleFont, 'Google Fonts (All)');
            this.appendGoogleFontsToSelect(this.propGridNumFont, 'Google Fonts (All)');
            this.googleFontSelectorsReady = true;
        },

        appendGoogleFontsToSelect: function (selectEl, label) {
            if (!selectEl || !Array.isArray(this.googleFontCatalog) || this.googleFontCatalog.length === 0) return;

            const existingFamilies = new Set();
            Array.from(selectEl.options).forEach(option => {
                const familyName = this.extractPrimaryFontFamilyName(option.value);
                if (familyName) {
                    existingFamilies.add(this.normalizeFontFamilyName(familyName));
                }
            });

            const optGroup = document.createElement('optgroup');
            optGroup.label = label || 'Google Fonts';
            optGroup.setAttribute('data-google-font-catalog', 'true');

            const fragment = document.createDocumentFragment();
            this.googleFontCatalog.forEach(font => {
                const normalizedFamily = this.normalizeFontFamilyName(font.family);
                if (existingFamilies.has(normalizedFamily)) return;

                const option = document.createElement('option');
                option.value = this.buildGoogleFontValue(font.family, font.category);
                option.textContent = font.family;
                fragment.appendChild(option);
            });

            optGroup.appendChild(fragment);
            selectEl.appendChild(optGroup);
        },

        normalizeFontFamilyName: function (fontName) {
            return String(fontName || '').trim().toLowerCase();
        },

        extractPrimaryFontFamilyName: function (fontValue) {
            if (!fontValue || fontValue === 'inherit') return '';
            const primary = String(fontValue).split(',')[0].trim();
            return primary.replace(/^['"]/, '').replace(/['"]$/, '').trim();
        },

        getFallbackFromCategory: function (category) {
            const normalizedCategory = String(category || '').trim().toLowerCase();
            if (normalizedCategory === 'serif') return 'serif';
            if (normalizedCategory === 'monospace') return 'monospace';
            if (normalizedCategory === 'handwriting') return 'cursive';
            if (normalizedCategory === 'display') return 'fantasy';
            return 'sans-serif';
        },

        buildGoogleFontValue: function (family, category) {
            const familyQuoted = JSON.stringify(String(family || '').trim());
            const fallback = this.getFallbackFromCategory(category);
            return `${familyQuoted}, ${fallback}`;
        },

        ensureSelectValueWithFallback: function (selectEl, value) {
            if (!selectEl) return;
            const safeValue = value || 'inherit';
            const hasOption = Array.from(selectEl.options).some(option => option.value === safeValue);

            if (!hasOption) {
                const fallbackOption = document.createElement('option');
                fallbackOption.value = safeValue;
                fallbackOption.textContent = this.extractPrimaryFontFamilyName(safeValue) || safeValue;
                fallbackOption.setAttribute('data-font-fallback', 'true');
                selectEl.appendChild(fallbackOption);
            }

            selectEl.value = safeValue;
            this.ensureGoogleFontLoaded(safeValue);
        },

        ensureGoogleFontLoaded: function (fontValue) {
            const familyName = this.extractPrimaryFontFamilyName(fontValue);
            if (!familyName) return;

            const normalizedFamily = this.normalizeFontFamilyName(familyName);
            if (!this.googleFontFamilySet || !this.googleFontFamilySet.has(normalizedFamily)) return;
            if (this.loadedGoogleFonts && this.loadedGoogleFonts.has(normalizedFamily)) return;

            const hrefFamily = encodeURIComponent(familyName).replace(/%20/g, '+');
            const linkEl = document.createElement('link');
            linkEl.rel = 'stylesheet';
            linkEl.href = `https://fonts.googleapis.com/css2?family=${hrefFamily}&display=swap`;
            linkEl.setAttribute('data-google-font-family', familyName);
            document.head.appendChild(linkEl);

            if (!this.loadedGoogleFonts) this.loadedGoogleFonts = new Set();
            this.loadedGoogleFonts.add(normalizedFamily);
        },

        // Find a design element within the overlay (avoids ID conflicts with main app)
        getElement: function (id) {
            if (!this.overlay || !id) return null;
            return this.overlay.querySelector('[data-id="' + id + '"]');
        },

        saveAutoSave: function () {
            const data = {
                systemId: this.state.systemId,
                elements: this.state.elements,
                canvasWidth: this.state.canvasWidth,
                canvasHeight: this.state.canvasHeight,
                defaultFontFamily: this.state.defaultFontFamily,
                defaultFontWeight: this.state.defaultFontWeight,
                backgroundImageName: this.state.backgroundImage,
                // Save reference image settings
                refOpacity: this.refOpacitySlider ? this.refOpacitySlider.value : 50,
                refVisible: this.refToggle ? this.refToggle.checked : true,
                // Save zoom level
                zoomLevel: this.state.scale,
                timestamp: Date.now()
            };
            try {
                appStorage.setItem('sheetDesignerAutosave', JSON.stringify(data));
            } catch (e) {
                console.warn('Auto-save failed (quota?)', e);
            }
        },

        saveBackgroundImage: function (dataUrl) {
            try {
                appStorage.setItem('sheetDesignerBackgroundImage', dataUrl);
            } catch (e) {
                console.warn('Background image save failed (quota exceeded?). Image may be too large.', e);
            }
        },

        loadBackgroundImage: function () {
            try {
                return appStorage.getItem('sheetDesignerBackgroundImage');
            } catch (e) {
                console.warn('Failed to load background image', e);
                return null;
            }
        },

        clearBackgroundImage: function () {
            try {
                appStorage.removeItem('sheetDesignerBackgroundImage');
            } catch (e) {
                console.warn('Failed to clear background image', e);
            }
        },

        loadAutoSave: function () {
            try {
                const saved = appStorage.getItem('sheetDesignerAutosave');
                if (saved) {
                    const data = JSON.parse(saved);

                    if (data.systemId) this.state.systemId = data.systemId;
                    if (data.elements) this.state.elements = data.elements;
                    if (data.canvasWidth) this.state.canvasWidth = data.canvasWidth;
                    if (data.canvasHeight) this.state.canvasHeight = data.canvasHeight;
                    if (data.defaultFontFamily) this.state.defaultFontFamily = data.defaultFontFamily;
                    if (data.defaultFontWeight) this.state.defaultFontWeight = data.defaultFontWeight;
                    if (data.backgroundImageName) this.state.backgroundImage = data.backgroundImageName;

                    // Update UI
                    if (this.systemIdInput) this.systemIdInput.value = this.state.systemId || 'custom-system';

                    // Sanitize element data (fix NaN/null from corrupted autosave)
                    this.state.elements.forEach(el => {
                        if (!Number.isFinite(el.left)) el.left = 0;
                        if (!Number.isFinite(el.top)) el.top = 0;
                        if (!Number.isFinite(el.width) || el.width <= 0) el.width = 50;
                        if (!Number.isFinite(el.height) || el.height <= 0) el.height = 20;
                    });

                    // Render Elements
                    this.overlay.innerHTML = ''; // Clear
                    this.state.elements.forEach(el => this.renderElement(el));

                    // Update element selector
                    this.updateElementSelector();

                    // Restore Canvas Size
                    if (this.state.canvasWidth && this.state.canvasHeight) {
                        this.overlay.style.width = this.state.canvasWidth + 'px';
                        this.overlay.style.height = this.state.canvasHeight + 'px';
                        this.workspace.style.width = this.state.canvasWidth + 'px';
                        this.workspace.style.height = this.state.canvasHeight + 'px';
                    }

                    // Restore background reference image
                    const bgImageData = this.loadBackgroundImage();
                    if (bgImageData && this.canvasImage) {
                        this.canvasImage.src = bgImageData;
                        this.canvasImage.style.pointerEvents = 'none';

                        // Restore opacity and visibility settings
                        const opacity = data.refOpacity !== undefined ? data.refOpacity : 50;
                        const visible = data.refVisible !== undefined ? data.refVisible : true;

                        this.canvasImage.style.opacity = opacity / 100;
                        this.canvasImage.style.display = visible ? 'block' : 'none';

                        if (this.refOpacitySlider) this.refOpacitySlider.value = opacity;
                        if (this.refToggle) this.refToggle.checked = visible;
                    }

                    // Restore zoom level
                    if (data.zoomLevel !== undefined) {
                        this.setZoom(data.zoomLevel);
                    }
                }
            } catch (e) {
                console.error('Failed to load auto-save', e);
            }
        },

        bindEvents: function () {
            // Menu Toggle - Use delegation for robustness
            document.addEventListener('click', (e) => {
                const toggleBtn = e.target.closest('#toggleSheetDesigner');
                if (toggleBtn) {
                    this.toggle();
                }
            });

            // Window Controls - close button only, minimize/maximize handled by window-manager
            if (this.panel) {
                const closeBtn = this.panel.querySelector('.btn-close');
                if (closeBtn) closeBtn.addEventListener('click', this.toggle.bind(this));
                // Note: makePanelDraggable and setupPanelControls in window-manager.js handle
                // dragging, minimize, and maximize - don't add duplicate handlers here
            }

            // Global drag/resize handling
            document.addEventListener('mousemove', this.handleMouseMove.bind(this));
            document.addEventListener('mouseup', this.handleMouseUp.bind(this));

            // Keyboard shortcuts (Delete, Ctrl+C, Ctrl+V)
            document.addEventListener('keydown', (e) => {
                // Only handle if designer panel is visible and focused
                if (!this.panel || this.panel.style.display === 'none') return;

                // Don't handle if typing in an input field
                if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

                // Delete selected element(s)
                if (e.key === 'Delete' && (this.state.selectedId || this.state.selectedIds.length > 0)) {
                    e.preventDefault();
                    this.deleteSelectedElements();
                }

                // Copy (Ctrl+C) - works with single or multiple selection
                if (e.key === 'c' && (e.ctrlKey || e.metaKey) && (this.state.selectedId || this.state.selectedIds.length > 0)) {
                    e.preventDefault();
                    this.copySelectedElements();
                }

                // Paste (Ctrl+V)
                if (e.key === 'v' && (e.ctrlKey || e.metaKey) && this.state.clipboard) {
                    e.preventDefault();
                    this.pasteElements();
                }

                // Select All (Ctrl+A)
                if (e.key === 'a' && (e.ctrlKey || e.metaKey)) {
                    e.preventDefault();
                    this.selectAllElements();
                }

                // Escape to deselect all
                if (e.key === 'Escape') {
                    this.clearSelection();
                }
            });

            // Workspace interaction
            if (this.overlay) {
                this.overlay.addEventListener('mousedown', this.handleMouseDown.bind(this));
            }

            // ID field: only apply on blur, with duplicate check
            if (this.propId) {
                this.propId.addEventListener('blur', () => {
                    this._applyIdChange();
                });
                this.propId.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        this.propId.blur();
                    }
                });
            }

            // Property updates
            const inputs = [
                this.propX, this.propY,
                this.propW, this.propH, this.propFontSize,
                this.propText, this.propFont, this.propWeight, this.propAlign, this.propVAlign,
                this.propTextDir, this.propLineOrient, this.propPadLR,
                this.propDatalist, this.propParentGroup,
                this.propBorderWidth, this.propBorderColor,
                this.propLines, this.propLineHeight, this.propTextIndent,
                this.propMultiText, this.propTitle,
                this.propTitleFont, this.propTitleSize, this.propTitleHeight,
                this.propGridRows, this.propGridCols, this.propCellWidth, this.propCellHeight, this.propCellGap, this.propGridSkip,
                this.propCellBorder, this.propGridNumbers, this.propGridNumStart, this.propGridNumSize, this.propGridNumFont,
                this.propCheckBorder,
                this.propPortraitBorder
            ];
            inputs.forEach(input => {
                if (input) {
                    input.addEventListener('input', (e) => {
                        this.updateElementFromProps();
                        this.saveAutoSave();
                    });
                    // Number inputs need 'change' event too (backup for browser quirks)
                    if (input.type === 'number') {
                        input.addEventListener('change', (e) => {
                            this.updateElementFromProps();
                            this.saveAutoSave();
                        });
                    }
                }
            });
            // Select elements need 'change' event too
            if (this.propGridNumbers) {
                this.propGridNumbers.addEventListener('change', (e) => {
                    this.updateElementFromProps();
                    this.saveAutoSave();
                });
            }
            if (this.propGridNumFont) {
                this.propGridNumFont.addEventListener('change', (e) => {
                    this.updateElementFromProps();
                    this.saveAutoSave();
                });
            }
            if (this.propCheckSymbol) {
                this.propCheckSymbol.addEventListener('change', (e) => {
                    this.updateElementFromProps();
                    this.saveAutoSave();
                });
            }
            if (this.propCheckShape) {
                this.propCheckShape.addEventListener('change', (e) => {
                    this.updateElementFromProps();
                    this.saveAutoSave();
                });
            }
            if (this.propCheckTransparent) {
                this.propCheckTransparent.addEventListener('change', (e) => {
                    this.updateElementFromProps();
                    this.saveAutoSave();
                });
            }
            if (this.propPortraitShadow) {
                this.propPortraitShadow.addEventListener('change', (e) => {
                    this.updateElementFromProps();
                    this.saveAutoSave();
                });
            }

            // Type change handler (select uses 'change' event)
            if (this.propType) {
                this.propType.addEventListener('change', (e) => {
                    this.handleTypeChange(e.target.value);
                    this.saveAutoSave();
                });
            }

            // Image upload for image elements
            if (this.propImageSrcBtn) {
                this.propImageSrcBtn.addEventListener('click', () => {
                    if (this.propImageSrc) this.propImageSrc.click();
                });
            }
            if (this.propImageSrc) {
                this.propImageSrc.addEventListener('change', this.handleElementImageUpload.bind(this));
            }

            // Element selector
            if (this.elementSelector) {
                this.elementSelector.addEventListener('change', (e) => {
                    const id = e.target.value;
                    if (id) {
                        this.selectElement(id);
                    }
                });
            }

            // File upload
            const fileInput = document.getElementById('designerBgUpload');
            if (fileInput) {
                fileInput.addEventListener('change', this.handleImageUpload.bind(this));
            }

            // Import - file input handler (when file is selected from file dialog)
            const importInput = document.getElementById('designerImportInput');
            if (importInput) {
                importInput.addEventListener('change', (e) => {
                    if (e.target.files && e.target.files[0]) {
                        this._applyImportedJSON(e.target.files[0], e);
                    }
                });
            }

            // Import button - asks source (server or file)
            const importBtn = document.getElementById('designerImportBtn');
            if (importBtn) {
                importBtn.addEventListener('click', () => this.importJSON());
            }

            // Export
            const exportBtn = document.getElementById('designerExportBtn');
            if (exportBtn) {
                exportBtn.addEventListener('click', () => this.exportJSON());
            }

            // Reference Controls
            this.refOpacitySlider = document.getElementById('designerRefOpacity');
            if (this.refOpacitySlider) {
                this.refOpacitySlider.addEventListener('input', this.handleRefOpacity.bind(this));
            }
            this.refToggle = document.getElementById('designerRefToggle');
            if (this.refToggle) {
                this.refToggle.addEventListener('change', this.handleRefToggle.bind(this));
            }

            // Preview Mode Toggle
            if (this.previewModeToggle) {
                this.previewModeToggle.addEventListener('change', this.handlePreviewToggle.bind(this));
            }

            // Undo Button
            if (this.undoBtn) {
                this.undoBtn.addEventListener('click', this.undo.bind(this));
            }

            // Delete Button
            if (this.deleteBtn) {
                this.deleteBtn.addEventListener('click', this.deleteSelectedElements.bind(this));
            }

            // Copy Button
            if (this.copyBtn) {
                this.copyBtn.addEventListener('click', this.copySelectedElements.bind(this));
            }

            // Layer buttons
            if (this.layerToBack) this.layerToBack.addEventListener('click', () => this.moveLayer('toBack'));
            if (this.layerBack) this.layerBack.addEventListener('click', () => this.moveLayer('back'));
            if (this.layerForward) this.layerForward.addEventListener('click', () => this.moveLayer('forward'));
            if (this.layerToFront) this.layerToFront.addEventListener('click', () => this.moveLayer('toFront'));

            // Zoom Controls
            if (this.zoomInBtn) {
                this.zoomInBtn.addEventListener('click', () => this.zoomIn());
            }
            if (this.zoomOutBtn) {
                this.zoomOutBtn.addEventListener('click', () => this.zoomOut());
            }
            if (this.zoomLevelSelect) {
                this.zoomLevelSelect.addEventListener('change', (e) => {
                    this.setZoom(parseFloat(e.target.value));
                });
            }
            if (this.zoomResetBtn) {
                this.zoomResetBtn.addEventListener('click', () => this.setZoom(1));
            }

            // Mouse wheel zoom (Ctrl+scroll)
            if (this.workspaceScroll) {
                this.workspaceScroll.addEventListener('wheel', (e) => {
                    if (e.ctrlKey) {
                        e.preventDefault();
                        if (e.deltaY < 0) {
                            this.zoomIn();
                        } else {
                            this.zoomOut();
                        }
                    }
                }, { passive: false });
            }

            // Keyboard shortcuts (Ctrl+Z for undo, P for preview)
            document.addEventListener('keydown', (e) => {
                // Only handle if designer panel is visible
                if (!this.panel || this.panel.style.display === 'none') return;

                // Ctrl+Z for undo
                if (e.ctrlKey && e.key === 'z') {
                    e.preventDefault();
                    this.undo();
                }

                // P for preview toggle (when not in input field)
                if (e.key === 'p' || e.key === 'P') {
                    if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA' && e.target.tagName !== 'SELECT') {
                        e.preventDefault();
                        if (this.previewModeToggle) {
                            this.previewModeToggle.checked = !this.previewModeToggle.checked;
                            this.handlePreviewToggle();
                        }
                    }
                }

                // Zoom keyboard shortcuts (when not in input field)
                if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA' && e.target.tagName !== 'SELECT') {
                    if (e.key === '+' || e.key === '=') {
                        e.preventDefault();
                        this.zoomIn();
                    } else if (e.key === '-' || e.key === '_') {
                        e.preventDefault();
                        this.zoomOut();
                    } else if (e.key === '0') {
                        e.preventDefault();
                        this.setZoom(1);
                    }
                }
            });

            // System ID Input
            if (this.systemIdInput) {
                this.systemIdInput.addEventListener('input', (e) => {
                    this.state.systemId = e.target.value;
                    this.saveAutoSave();
                });
            }

            // Add buttons
            const addBtns = document.querySelectorAll('.toolbox-add-btn');
            addBtns.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const type = e.currentTarget.dataset.type;
                    this.addElement(type);
                });
            });
        },

        toggle: function () {
            if (!this.panel) {
                return;
            }

            const isVisible = this.panel.style.display !== 'none';

            this.panel.style.display = isVisible ? 'none' : 'block';

            if (!isVisible) {
                this.ensureGoogleFontSelectorsReady();
                this.bringToFront();
                this.panel.classList.remove('minimized'); // Ensure not minimized
                // Only center if first open or reset
                if (!this.panel.style.top || this.panel.style.top === '') {
                    this.panel.style.top = '50px';
                    this.panel.style.left = '100px';
                }
            }

            // Update Taskbar
            if (window.updateTaskbarEntry) {
                if (isVisible) {
                    if (window.removeTaskbarEntry) window.removeTaskbarEntry('sheetDesignerPanel');
                } else {
                    window.updateTaskbarEntry('sheetDesignerPanel');
                }
            }

            // Save window state for persistence
            if (window.saveWindowState) {
                window.saveWindowState('sheetDesignerPanel');
            }
        },

        // Note: minimize and maximize are handled by window-manager.js via setupPanelControls
        // and initMaximizeButtons - these use the standard panel-maximized class and minimize state

        bringToFront: function () {
            if (!this.panel) return;
            // Use window-manager's bringToFront if available
            if (window.bringToFront) {
                window.bringToFront(this.panel);
            } else {
                // Fallback z-index increment
                const currentZ = parseInt(this.panel.style.zIndex) || 2000;
                const maxZ = Math.max(...Array.from(document.querySelectorAll('.draggable-panel')).map(p => parseInt(p.style.zIndex) || 2000));
                if (currentZ <= maxZ) {
                    this.panel.style.zIndex = maxZ + 1;
                }
            }
            if (window.updateTaskbarActiveState) {
                window.updateTaskbarActiveState('sheetDesignerPanel');
            }
        },

        handleImageUpload: function (e) {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (event) => {
                const dataUrl = event.target.result;
                this.canvasImage.src = dataUrl;
                this.canvasImage.onload = () => {
                    this.state.canvasWidth = this.canvasImage.naturalWidth;
                    this.state.canvasHeight = this.canvasImage.naturalHeight;
                    this.state.backgroundImage = file.name;

                    // Set initial transparency for reference
                    this.canvasImage.style.opacity = '0.5';
                    this.canvasImage.style.pointerEvents = 'none';

                    // Update slider if it exists to match 50%
                    if (this.refOpacitySlider) this.refOpacitySlider.value = 50;
                    if (this.refToggle) this.refToggle.checked = true;

                    // Reset overlay size
                    this.overlay.style.width = this.state.canvasWidth + 'px';
                    this.overlay.style.height = this.state.canvasHeight + 'px';

                    // Explicitly set container size to ensure background covers image
                    this.workspace.style.width = this.state.canvasWidth + 'px';
                    this.workspace.style.height = this.state.canvasHeight + 'px';

                    // Save background image to localStorage for persistence
                    this.saveBackgroundImage(dataUrl);

                    // Save settings
                    this.saveAutoSave();
                };
            };
            reader.readAsDataURL(file);
        },

        handleRefOpacity: function (e) {
            if (!this.canvasImage) return;
            const opacity = e.target.value / 100;
            this.canvasImage.style.opacity = opacity;
            // Save settings for persistence
            this.saveAutoSave();
        },

        handleRefToggle: function (e) {
            if (!this.canvasImage) return;
            this.canvasImage.style.display = e.target.checked ? 'block' : 'none';
            // Save settings for persistence
            this.saveAutoSave();
        },

        handlePreviewToggle: function () {
            if (!this.overlay) return;
            this.state.previewMode = this.previewModeToggle ? this.previewModeToggle.checked : false;
            if (this.state.previewMode) {
                this.overlay.classList.add('preview-mode');
            } else {
                this.overlay.classList.remove('preview-mode');
            }
        },

        handleElementImageUpload: function (e) {
            const file = e.target.files[0];
            if (!file || !this.state.selectedId) return;

            const elData = this.state.elements.find(el => el.id === this.state.selectedId);
            if (!elData || elData.type !== 'image') return;

            // Save undo state before image change
            this.saveUndoState();

            const reader = new FileReader();
            reader.onload = (event) => {
                // Store as base64 data URL
                elData.imageSrc = event.target.result;

                // Re-render the element
                this.renderElement(elData);

                // Re-select to show selection handles
                this.selectElement(elData.id);

                // Update button text
                if (this.propImageSrcBtn) {
                    this.propImageSrcBtn.textContent = 'Change...';
                }

                // Auto-save
                this.saveAutoSave();
            };
            reader.readAsDataURL(file);

            // Reset file input so same file can be selected again
            e.target.value = '';
        },

        saveUndoState: function () {
            // Deep copy current elements state
            const stateCopy = JSON.parse(JSON.stringify(this.state.elements));
            this.state.undoStack.push(stateCopy);

            // Limit undo stack size
            if (this.state.undoStack.length > this.state.maxUndoSteps) {
                this.state.undoStack.shift();
            }
        },

        undo: function () {
            if (this.state.undoStack.length === 0) {
                return;
            }

            // Pop previous state
            const previousState = this.state.undoStack.pop();

            // Clear current elements from DOM
            this.overlay.innerHTML = '';

            // Restore elements
            this.state.elements = previousState;

            // Re-render all elements
            this.state.elements.forEach(el => this.renderElement(el));

            // Clear selection
            this.state.selectedId = null;

            // Update element selector
            this.updateElementSelector();

            // Save to autosave
            this.saveAutoSave();
        },

        // Zoom functions
        zoomIn: function () {
            const zoomLevels = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4];
            const currentIndex = zoomLevels.indexOf(this.state.scale);
            if (currentIndex < zoomLevels.length - 1) {
                this.setZoom(zoomLevels[currentIndex + 1]);
            }
        },

        zoomOut: function () {
            const zoomLevels = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4];
            const currentIndex = zoomLevels.indexOf(this.state.scale);
            if (currentIndex > 0) {
                this.setZoom(zoomLevels[currentIndex - 1]);
            }
        },

        setZoom: function (scale) {
            this.state.scale = scale;

            // Apply zoom transform to workspace
            if (this.workspace) {
                this.workspace.style.transform = `scale(${scale})`;
                this.workspace.style.transformOrigin = 'top left';
            }

            // Update dropdown to reflect current zoom
            if (this.zoomLevelSelect) {
                this.zoomLevelSelect.value = scale.toString();
            }

            // Save zoom level
            this.saveAutoSave();
        },

        addElement: function (type = 'text') {
            // Save undo state before adding
            this.saveUndoState();

            // Calculate center of visible workspace area
            let centerX = 100;
            let centerY = 100;

            if (this.workspaceScroll) {
                const scrollLeft = this.workspaceScroll.scrollLeft || 0;
                const scrollTop = this.workspaceScroll.scrollTop || 0;
                const viewWidth = this.workspaceScroll.clientWidth || 400;
                const viewHeight = this.workspaceScroll.clientHeight || 300;
                const scale = this.state.scale || 1;

                // Center of visible area, adjusted for zoom
                centerX = (scrollLeft + (viewWidth / 2)) / scale;
                centerY = (scrollTop + (viewHeight / 2)) / scale;
            }

            const id = 'el_' + Date.now();

            // Default dimensions based on type
            let width = 200;
            let height = 40;
            if (type === 'image') {
                width = 150;
                height = 150;
            } else if (type === 'portrait') {
                width = 170;
                height = 215;
            } else if (type === 'checkbox') {
                width = 20;
                height = 20;
            } else if (type === 'grid') {
                width = 100;
                height = 100;
            }

            // Position element centered in visible area
            const element = {
                id: id,
                type: type,
                left: Math.round(centerX - (width / 2)),
                top: Math.round(centerY - (height / 2)),
                width: width,
                height: height,
                fontSize: 16
            };

            // Set type-specific defaults
            if (type === 'portrait') {
                element.portraitShadow = 'medium';
                element.portraitBorder = 1;
            }

            // Images go to the back (start of array), others to front (end)
            if (type === 'image') {
                this.state.elements.unshift(element);
            } else {
                this.state.elements.push(element);
            }
            this.renderElement(element);
            this.selectElement(id);
        },

        renderElement: function (elData) {
            const existing = this.getElement(elData.id);
            if (existing) existing.remove();

            const el = document.createElement('div');
            el.id = 'designer__' + elData.id;
            el.className = 'design-element';
            el.dataset.id = elData.id;
            // Sanitize position/size values (guard against NaN/null from corrupted data)
            if (!Number.isFinite(elData.left)) elData.left = 0;
            if (!Number.isFinite(elData.top)) elData.top = 0;
            if (!Number.isFinite(elData.width) || elData.width <= 0) elData.width = 50;
            if (!Number.isFinite(elData.height) || elData.height <= 0) elData.height = 20;

            el.style.left = elData.left + 'px';
            el.style.top = elData.top + 'px';
            el.style.width = elData.width + 'px';
            el.style.height = elData.height + 'px';
            el.style.zIndex = elData.zIndex !== undefined ? elData.zIndex : 0;



            // Create title bar if title exists (black bar with white text)
            let titleEl = null;
            const titleHeight = elData.titleHeight || 18; // Height of title bar in pixels
            if (elData.title) {
                titleEl = document.createElement('div');
                titleEl.className = 'element-title-bar';
                titleEl.textContent = elData.title;
                titleEl.style.height = titleHeight + 'px';
                // Apply custom title font
                if (elData.titleFont && elData.titleFont !== 'inherit') {
                    this.ensureGoogleFontLoaded(elData.titleFont);
                    titleEl.style.fontFamily = elData.titleFont;
                }
                // Apply custom title font size
                if (elData.titleSize) {
                    titleEl.style.fontSize = elData.titleSize + 'px';
                }
                el.appendChild(titleEl);
            }

            // Create Inner Content Wrapper to avoid handle clipping
            const contentEl = document.createElement('div');
            contentEl.className = 'element-content-wrapper';
            contentEl.style.width = '100%';
            // Adjust height if title bar exists (uses dynamic titleHeight)
            // Grid elements should not have height: 100% as grid defines its own size
            if (elData.type !== 'grid') {
                contentEl.style.height = elData.title ? `calc(100% - ${titleHeight}px)` : '100%';
            }
            // contentEl.style.pointerEvents = 'none'; // No, we need drag

            // Type specific styling
            if (elData.type === 'checkbox') {
                contentEl.classList.add('element-checkbox');
                const checkSymbol = elData.checkSymbol || 'check';
                contentEl.classList.add(checkSymbol === 'cross' ? 'check-cross' : 'check-mark');
                const checkSize = Math.min(elData.width, elData.height);
                contentEl.style.setProperty('--check-size', checkSize + 'px');
                const checkBorder = elData.checkBorder !== undefined ? elData.checkBorder : 1;
                contentEl.style.borderWidth = checkBorder + 'px';
                contentEl.style.borderStyle = checkBorder > 0 ? 'solid' : 'none';
                contentEl.style.borderRadius = elData.checkShape === 'round' ? '50%' : '0';
                if (!elData.checkTransparent) {
                    contentEl.classList.add('check-opaque');
                }
                // Apply inverted color class if enabled
                if (elData.invertColors) {
                    contentEl.classList.add('check-inverted');
                } else {
                    // Only set black border color if not inverted (let CSS handle inverted)
                    contentEl.style.borderColor = '#000000';
                }
            } else if (elData.type === 'textarea') {
                contentEl.classList.add('element-textarea');
                // Wrap text in span for proper alignment control
                const textSpan = document.createElement('span');
                textSpan.className = 'element-text-content';
                textSpan.textContent = elData.textContent || '';
                contentEl.appendChild(textSpan);
                // Apply textarea-specific styles
                contentEl.style.lineHeight = (elData.lineHeight || 1.5);
                contentEl.style.textIndent = (elData.textIndent || 0) + 'px';
            } else if (elData.type === 'button') {
                contentEl.classList.add('element-button');
                const textSpan = document.createElement('span');
                textSpan.className = 'element-text-content';
                textSpan.textContent = elData.textContent || '▼';
                contentEl.appendChild(textSpan);
            } else if (elData.type === 'group') {
                contentEl.classList.add('element-group');
                const textSpan = document.createElement('span');
                textSpan.className = 'element-text-content';
                textSpan.textContent = elData.textContent || elData.id || 'Group';
                contentEl.appendChild(textSpan);
            } else if (elData.type === 'frame') {
                contentEl.classList.add('element-frame');
                // Frames are just borders, no text content - apply border styles
                contentEl.style.borderWidth = (elData.borderWidth || 1) + 'px';
                contentEl.style.borderColor = elData.borderColor || '#000000';
                contentEl.style.borderStyle = 'solid';
            } else if (elData.type === 'hline') {
                contentEl.classList.add('element-hline');
                // Line - horizontal or vertical based on orientation
                const lineWidth = (elData.borderWidth || 1) + 'px';
                const lineColor = elData.borderColor || '#000000';
                if (elData.lineOrientation === 'vertical') {
                    contentEl.style.borderRightWidth = lineWidth;
                    contentEl.style.borderRightColor = lineColor;
                    contentEl.style.borderRightStyle = 'solid';
                    contentEl.style.borderBottom = 'none';
                } else {
                    contentEl.style.borderBottomWidth = lineWidth;
                    contentEl.style.borderBottomColor = lineColor;
                    contentEl.style.borderBottomStyle = 'solid';
                    contentEl.style.borderRight = 'none';
                }
            } else if (elData.type === 'portrait') {
                contentEl.classList.add('element-portrait');
                // Portrait border
                const pBorder = elData.portraitBorder !== undefined ? elData.portraitBorder : 1;
                contentEl.style.borderWidth = pBorder + 'px';
                contentEl.style.borderStyle = pBorder > 0 ? 'solid' : 'none';
                contentEl.style.borderColor = '#000000';
                // Portrait inset shadow
                const shadow = elData.portraitShadow || 'none';
                if (shadow === 'light') {
                    contentEl.style.boxShadow = 'inset 2px 2px 6px rgba(0,0,0,0.25), inset -1px -1px 4px rgba(0,0,0,0.15)';
                } else if (shadow === 'medium') {
                    contentEl.style.boxShadow = 'inset 3px 3px 10px rgba(0,0,0,0.4), inset -2px -2px 6px rgba(0,0,0,0.25)';
                } else if (shadow === 'heavy') {
                    contentEl.style.boxShadow = 'inset 5px 5px 15px rgba(0,0,0,0.55), inset -3px -3px 10px rgba(0,0,0,0.35)';
                } else {
                    contentEl.style.boxShadow = 'none';
                }
                contentEl.textContent = '👤 Portrait';
            } else if (elData.type === 'image') {
                contentEl.classList.add('element-image');
                // Image element - display as background or img tag
                if (elData.imageSrc) {
                    const img = document.createElement('img');
                    img.src = elData.imageSrc;
                    img.style.width = '100%';
                    img.style.height = '100%';
                    img.style.objectFit = 'contain';
                    img.style.pointerEvents = 'none';
                    img.draggable = false;
                    contentEl.appendChild(img);
                } else {
                    contentEl.textContent = '🖼 No Image';
                    contentEl.style.justifyContent = 'center';
                }
            } else if (elData.type === 'grid') {
                contentEl.classList.add('element-grid');
                // Allow clicks to pass through to parent .design-element for selection
                contentEl.style.pointerEvents = 'none';
                // Grid element - creates a grid of cells (for checkbox grids like MP, HP, SAN)
                const rows = elData.gridRows || 5;
                const cols = elData.gridCols || 5;
                const cellWidth = elData.cellWidth || 16;
                const cellHeight = elData.cellHeight || 16;
                const cellGap = elData.cellGap !== undefined ? elData.cellGap : 1;
                const gridSkip = elData.gridSkip || 0;
                const cellBorder = elData.cellBorder !== undefined ? elData.cellBorder : 1;
                const showNumbers = elData.gridNumbers === 'on';
                const numSize = elData.gridNumSize || 8;
                const numFont = elData.gridNumFont || 'inherit';
                this.ensureGoogleFontLoaded(numFont);

                // Set up CSS Grid layout - grid template defines cell sizes
                contentEl.style.gridTemplateColumns = `repeat(${cols}, ${cellWidth}px)`;
                contentEl.style.gridTemplateRows = `repeat(${rows}, ${cellHeight}px)`;
                contentEl.style.gap = cellGap + 'px';

                // Create cells (grid template controls their size)
                // Skip first N cells in first row (empty spacers)
                const totalCells = rows * cols;
                const numStart = elData.gridNumStart || 0;
                let cellNumber = numStart; // Counter for visible cell numbers
                for (let i = 0; i < totalCells; i++) {
                    const cell = document.createElement('div');
                    cell.style.pointerEvents = 'none'; // Allow clicks to pass through
                    if (i < gridSkip) {
                        // Skipped cells - no border, invisible
                        cell.className = 'grid-cell-skip';
                    } else {
                        cell.className = 'grid-cell';
                        cell.style.borderWidth = cellBorder + 'px';
                        cell.style.borderStyle = cellBorder > 0 ? 'solid' : 'none';
                        if (showNumbers) {
                            cell.textContent = cellNumber;
                            cell.style.fontSize = numSize + 'px';
                            cell.style.fontFamily = numFont;
                        }
                        cellNumber++;
                    }
                    contentEl.appendChild(cell);
                }
            } else {
                // Label or Input
                if (elData.type === 'label') {
                    contentEl.classList.add('element-label');
                    const textSpan = document.createElement('span');
                    textSpan.className = 'element-text-content';
                    textSpan.textContent = elData.textContent || 'Label';
                    contentEl.appendChild(textSpan);
                } else {
                    contentEl.classList.add('element-input');
                    const textSpan = document.createElement('span');
                    textSpan.className = 'element-text-content';
                    textSpan.textContent = elData.textContent || '';
                    contentEl.appendChild(textSpan);
                }
            }

            // Common Text & Interaction Styles
            // Don't override display for grid elements (they use CSS Grid)
            if (elData.type !== 'grid') {
                contentEl.style.display = 'flex';
            }

            contentEl.style.userSelect = 'none';
            contentEl.style.webkitUserSelect = 'none';
            contentEl.style.cursor = 'move';

            const baseFont = elData.fontFamily || 'inherit';
            this.ensureGoogleFontLoaded(baseFont);
            contentEl.style.fontFamily = baseFont;
            if (elData.fontWeight === 'italic') {
                contentEl.style.fontWeight = 'normal';
                contentEl.style.fontStyle = 'italic';
            } else {
                contentEl.style.fontWeight = elData.fontWeight || 'normal';
                contentEl.style.fontStyle = 'normal';
            }

            // Apply inverted text color for labels
            if (elData.type === 'label' && elData.invertColors) {
                contentEl.style.color = '#ffffff';
            } else if (elData.type === 'label') {
                contentEl.style.color = '#000000';
            }

            // Text alignment - map to justify-content for flex containers
            const alignMap = { 'left': 'flex-start', 'center': 'center', 'right': 'flex-end' };
            contentEl.style.justifyContent = alignMap[elData.textAlign] || 'flex-start';
            contentEl.style.textAlign = elData.textAlign || 'left'; // Also set for text-based alignment

            // Vertical alignment - map to align-items for flex containers
            const vAlignMap = { 'top': 'flex-start', 'middle': 'center', 'bottom': 'flex-end' };
            contentEl.style.alignItems = vAlignMap[elData.verticalAlign] || 'center';

            // Padding left/right for text inputs
            if (elData.type === 'text' && elData.padLR) {
                contentEl.style.paddingLeft = elData.padLR + 'px';
                contentEl.style.paddingRight = elData.padLR + 'px';
                contentEl.style.boxSizing = 'border-box';
            }

            // Text direction (vertical text) for text and label elements using transform rotation
            // Apply to text span to keep content wrapper bounded within parent
            const textSpan = contentEl.querySelector('.element-text-content');
            if (textSpan && (elData.textDirection === 'rotate-cw' || elData.textDirection === 'rotate-ccw')) {
                contentEl.style.overflow = 'visible'; // Allow text to show during design
                contentEl.style.position = 'relative';

                textSpan.style.position = 'absolute';
                textSpan.style.whiteSpace = 'nowrap';
                textSpan.style.maxWidth = 'none'; // Remove width constraint for vertical text

                if (elData.textDirection === 'rotate-cw') {
                    // Rotate 90° clockwise - text reads top to bottom
                    // Position at top-left, rotate, then use width as the "height" after rotation
                    textSpan.style.left = '0';
                    textSpan.style.top = '0';
                    textSpan.style.width = elData.height + 'px';
                    textSpan.style.transformOrigin = 'top left';
                    textSpan.style.transform = 'rotate(90deg) translateY(-100%)';
                } else {
                    // Rotate 90° counter-clockwise - text reads bottom to top
                    textSpan.style.left = '0';
                    textSpan.style.top = '100%';
                    textSpan.style.width = elData.height + 'px';
                    textSpan.style.transformOrigin = 'top left';
                    textSpan.style.transform = 'rotate(-90deg)';
                }
            }

            if (elData.fontSize) contentEl.style.fontSize = elData.fontSize + 'px';

            el.appendChild(contentEl);

            // Add visual resize handles (for display only)
            const handles = ['nw', 'n', 'ne', 'w', 'e', 'sw', 's', 'se'];
            handles.forEach(h => {
                const handle = document.createElement('div');
                handle.className = 'resize-handle handle-' + h;
                handle.dataset.handle = h;
                el.appendChild(handle);
            });

            // Detect resize vs drag based on mouse position near edges
            el.addEventListener('mousedown', (e) => {
                e.stopPropagation();
                e.preventDefault();

                const rect = el.getBoundingClientRect();
                const edgeThreshold = 12; // pixels from edge to trigger resize

                const mouseX = e.clientX;
                const mouseY = e.clientY;

                const nearLeft = mouseX - rect.left < edgeThreshold;
                const nearRight = rect.right - mouseX < edgeThreshold;
                const nearTop = mouseY - rect.top < edgeThreshold;
                const nearBottom = rect.bottom - mouseY < edgeThreshold;

                let resizeHandle = '';

                // Determine which edges are near
                if (nearTop) resizeHandle += 'n';
                if (nearBottom) resizeHandle += 's';
                if (nearLeft) resizeHandle += 'w';
                if (nearRight) resizeHandle += 'e';

                // If near an edge, resize; otherwise drag
                if (resizeHandle) {
                    this.startResize(e, elData.id, resizeHandle);
                } else {
                    this.startDrag(e, elData.id, e.ctrlKey || e.metaKey);
                }
            });

            // Update cursor based on mouse position for resize feedback
            el.addEventListener('mousemove', (e) => {
                if (this.state.isDragging || this.state.isResizing) return;

                const rect = el.getBoundingClientRect();
                const edgeThreshold = 12;

                const mouseX = e.clientX;
                const mouseY = e.clientY;

                const nearLeft = mouseX - rect.left < edgeThreshold;
                const nearRight = rect.right - mouseX < edgeThreshold;
                const nearTop = mouseY - rect.top < edgeThreshold;
                const nearBottom = rect.bottom - mouseY < edgeThreshold;

                let cursor = 'move';

                if (nearTop && nearLeft) cursor = 'nw-resize';
                else if (nearTop && nearRight) cursor = 'ne-resize';
                else if (nearBottom && nearLeft) cursor = 'sw-resize';
                else if (nearBottom && nearRight) cursor = 'se-resize';
                else if (nearTop) cursor = 'n-resize';
                else if (nearBottom) cursor = 's-resize';
                else if (nearLeft) cursor = 'w-resize';
                else if (nearRight) cursor = 'e-resize';

                el.style.cursor = cursor;
                // Also update contentEl cursor so it doesn't override parent
                contentEl.style.cursor = cursor;
            });

            this.overlay.appendChild(el);
        },

        selectElement: function (id, addToSelection = false) {
            if (addToSelection) {
                // Add to multi-selection
                this.addToSelection(id);
            } else {
                // Clear previous selection and select only this element
                this.clearSelection();

                this.state.selectedId = id;
                const current = this.getElement(id);
                if (current) {
                    current.classList.add('selected');
                    this.updatePropsPanel(id);
                }
            }
        },

        clearSelection: function () {
            // Clear single selection
            if (this.state.selectedId) {
                const prev = this.getElement(this.state.selectedId);
                if (prev) prev.classList.remove('selected');
                this.state.selectedId = null;
            }

            // Clear multi-selection
            this.state.selectedIds.forEach(id => {
                const el = this.getElement(id);
                if (el) {
                    el.classList.remove('selected');
                    el.classList.remove('multi-selected');
                }
            });
            this.state.selectedIds = [];
        },

        addToSelection: function (id) {
            // Don't add duplicates
            if (this.state.selectedIds.includes(id)) return;

            // If this is first addition to multi-select, convert single selection
            if (this.state.selectedId && !this.state.selectedIds.includes(this.state.selectedId)) {
                this.state.selectedIds.push(this.state.selectedId);
                const prevEl = this.getElement(this.state.selectedId);
                if (prevEl) {
                    prevEl.classList.remove('selected');
                    prevEl.classList.add('multi-selected');
                }
            }

            this.state.selectedIds.push(id);
            const el = this.getElement(id);
            if (el) {
                el.classList.add('multi-selected');
            }

            // Set as primary selection for props panel
            this.state.selectedId = id;
            this.updatePropsPanel(id);
        },

        removeFromSelection: function (id) {
            const index = this.state.selectedIds.indexOf(id);
            if (index > -1) {
                this.state.selectedIds.splice(index, 1);
                const el = this.getElement(id);
                if (el) {
                    el.classList.remove('multi-selected');
                    el.classList.remove('selected');
                }
            }

            // If removed the primary, set a new one
            if (this.state.selectedId === id) {
                this.state.selectedId = this.state.selectedIds.length > 0 ? this.state.selectedIds[0] : null;
                if (this.state.selectedId) {
                    this.updatePropsPanel(this.state.selectedId);
                }
            }
        },

        toggleSelection: function (id) {
            if (this.state.selectedIds.includes(id)) {
                this.removeFromSelection(id);
            } else {
                this.addToSelection(id);
            }
        },

        selectAllElements: function () {
            this.clearSelection();
            this.state.elements.forEach(elData => {
                this.state.selectedIds.push(elData.id);
                const el = this.getElement(elData.id);
                if (el) {
                    el.classList.add('multi-selected');
                }
            });
            // Set first as primary
            if (this.state.selectedIds.length > 0) {
                this.state.selectedId = this.state.selectedIds[0];
                this.updatePropsPanel(this.state.selectedId);
            }
        },

        getSelectedIds: function () {
            // Return all selected IDs (multi or single)
            if (this.state.selectedIds.length > 0) {
                return this.state.selectedIds;
            } else if (this.state.selectedId) {
                return [this.state.selectedId];
            }
            return [];
        },

        deleteSelectedElements: function () {
            const idsToDelete = this.getSelectedIds();
            if (idsToDelete.length === 0) return;

            // Save undo state before deleting
            this.saveUndoState();

            // Remove elements
            idsToDelete.forEach(id => {
                // Remove from DOM
                const el = this.getElement(id);
                if (el) el.remove();

                // Remove from state
                this.state.elements = this.state.elements.filter(e => e.id !== id);
            });

            // Clear selection
            this.clearSelection();

            // Clear properties panel
            if (this.propId) this.propId.value = '';
            if (this.propType) this.propType.value = '';
            if (this.propX) this.propX.value = '';
            if (this.propY) this.propY.value = '';
            if (this.propW) this.propW.value = '';
            if (this.propH) this.propH.value = '';

            // Update element selector
            this.updateElementSelector();

            // Auto-save
            this.saveAutoSave();
        },

        copySelectedElements: function () {
            const idsToCopy = this.getSelectedIds();
            if (idsToCopy.length === 0) return;

            // Deep copy all selected elements
            const elementsToCopy = [];
            idsToCopy.forEach(id => {
                const elData = this.state.elements.find(e => e.id === id);
                if (elData) {
                    elementsToCopy.push(JSON.parse(JSON.stringify(elData)));
                }
            });

            this.state.clipboard = elementsToCopy;
        },

        pasteElements: function () {
            if (!this.state.clipboard || this.state.clipboard.length === 0) return;

            // Save undo state
            this.saveUndoState();

            // Clear current selection
            this.clearSelection();

            const newIds = [];
            const baseTime = Date.now();

            // Create new elements with unique IDs and offset positions
            this.state.clipboard.forEach((elementData, index) => {
                const newElement = JSON.parse(JSON.stringify(elementData));
                newElement.id = 'el_' + (baseTime + index);
                newElement.left += 20; // Offset so visible
                newElement.top += 20;

                // Add to state and render
                this.state.elements.push(newElement);
                this.renderElement(newElement);
                newIds.push(newElement.id);
            });

            // Select all pasted elements
            if (newIds.length === 1) {
                this.selectElement(newIds[0]);
            } else {
                newIds.forEach(id => this.addToSelection(id));
            }

            // Auto-save
            this.saveAutoSave();
        },

        updatePropsPanel: function (id) {
            const elData = this.state.elements.find(e => e.id === id);
            if (!elData) return;
            this.ensureGoogleFontSelectorsReady();

            if (this.propId) {
                // Determine ID type for suggestions using global KNOWN_IDS
                const suggestions = document.getElementById('idSuggestions');
                if (suggestions && window.KNOWN_IDS) {
                    suggestions.innerHTML = ''; // Clear
                    const type = elData.type;
                    let list = [];

                    if (type === 'checkbox') {
                        list = window.KNOWN_IDS.checkbox || [];
                    } else if (type === 'label') {
                        list = window.KNOWN_IDS.label || [];
                    } else {
                        // Default to text fields for text, textarea, and anything else
                        list = window.KNOWN_IDS.text || [];
                    }

                    list.forEach(suggestionId => {
                        const opt = document.createElement('option');
                        opt.value = suggestionId;
                        suggestions.appendChild(opt);
                    });

                    // Link input to datalist
                    this.propId.setAttribute('list', 'idSuggestions');
                }
                this.propId.value = elData.id;
            }
            if (this.propType) this.propType.value = elData.type;
            if (this.propX) this.propX.value = elData.left;
            if (this.propY) this.propY.value = elData.top;
            if (this.propW) this.propW.value = elData.width;
            if (this.propH) this.propH.value = elData.height;
            if (this.propFontSize) this.propFontSize.value = elData.fontSize || '';

            // Handle Label Specifics
            // Handle Text & Font Properties
            // Allow text/font editing for Label and generic inputs (text, number, etc), but not checkbox, frame, image, or grid
            const hasText = elData.type !== 'checkbox' && elData.type !== 'frame' && elData.type !== 'hline' && elData.type !== 'image' && elData.type !== 'grid';
            const isTextarea = elData.type === 'textarea';
            const isImage = elData.type === 'image';

            // Title header available for text, textarea, checkbox, frame (not for hline, group, image, label, button)
            const hasTitle = elData.type === 'text' || elData.type === 'textarea' || elData.type === 'checkbox' || elData.type === 'frame';
            if (this.propGroupTitle) this.propGroupTitle.style.display = hasTitle ? 'flex' : 'none';
            // Show title styling options only when title exists
            const showTitleStyles = hasTitle && elData.title;
            if (this.propGroupTitleFont) this.propGroupTitleFont.style.display = showTitleStyles ? 'flex' : 'none';
            if (this.propGroupTitleSize) this.propGroupTitleSize.style.display = showTitleStyles ? 'flex' : 'none';
            if (this.propGroupTitleHeight) this.propGroupTitleHeight.style.display = showTitleStyles ? 'flex' : 'none';
            if (hasTitle && this.propTitle) {
                this.propTitle.value = elData.title || '';
            }
            if (showTitleStyles) {
                if (this.propTitleFont) this.ensureSelectValueWithFallback(this.propTitleFont, elData.titleFont || 'inherit');
                if (this.propTitleSize) this.propTitleSize.value = elData.titleSize || 11;
                if (this.propTitleHeight) this.propTitleHeight.value = elData.titleHeight || 18;
            }

            // For textareas, show multi-line text field; for others, show single-line
            if (this.propGroupText) this.propGroupText.style.display = (hasText && !isTextarea) ? 'flex' : 'none';
            if (this.propGroupMultiText) this.propGroupMultiText.style.display = isTextarea ? 'flex' : 'none';
            if (this.propGroupFont) this.propGroupFont.style.display = hasText ? 'flex' : 'none';
            if (this.propGroupWeight) this.propGroupWeight.style.display = hasText ? 'flex' : 'none';
            if (this.propGroupAlign) this.propGroupAlign.style.display = hasText ? 'flex' : 'none';
            if (this.propGroupVAlign) this.propGroupVAlign.style.display = hasText ? 'flex' : 'none';

            // Text direction (vertical text) for text and label elements
            const hasTextDir = elData.type === 'text' || elData.type === 'label';
            if (this.propGroupTextDir) this.propGroupTextDir.style.display = hasTextDir ? 'flex' : 'none';
            if (hasTextDir && this.propTextDir) {
                this.propTextDir.value = elData.textDirection || 'horizontal';
            }

            // Line orientation for hline elements
            const isLine = elData.type === 'hline';
            if (this.propGroupLineOrient) this.propGroupLineOrient.style.display = isLine ? 'flex' : 'none';
            if (isLine && this.propLineOrient) {
                this.propLineOrient.value = elData.lineOrientation || 'horizontal';
            }

            // Padding L/R for text inputs
            const hasPadLR = elData.type === 'text';
            if (this.propGroupPadLR) this.propGroupPadLR.style.display = hasPadLR ? 'flex' : 'none';
            if (hasPadLR && this.propPadLR) {
                this.propPadLR.value = elData.padLR || 0;
            }

            // Checkbox properties
            const isCheckbox = elData.type === 'checkbox';
            if (this.propGroupCheckSymbol) this.propGroupCheckSymbol.style.display = isCheckbox ? 'flex' : 'none';
            if (this.propGroupCheckShape) this.propGroupCheckShape.style.display = isCheckbox ? 'flex' : 'none';
            if (this.propGroupCheckBorder) this.propGroupCheckBorder.style.display = isCheckbox ? 'flex' : 'none';
            if (this.propGroupCheckTransparent) this.propGroupCheckTransparent.style.display = isCheckbox ? 'flex' : 'none';
            if (isCheckbox) {
                if (this.propCheckSymbol) this.propCheckSymbol.value = elData.checkSymbol || 'check';
                if (this.propCheckShape) this.propCheckShape.value = elData.checkShape || 'square';
                if (this.propCheckBorder) this.propCheckBorder.value = elData.checkBorder !== undefined ? elData.checkBorder : 1;
                if (this.propCheckTransparent) this.propCheckTransparent.value = elData.checkTransparent ? 'true' : 'false';
            }

            // Invert Colors property (for checkboxes and labels)
            const hasInvertColors = isCheckbox || elData.type === 'label';
            if (this.propGroupInvertColors) this.propGroupInvertColors.style.display = hasInvertColors ? 'flex' : 'none';
            if (hasInvertColors && this.propInvertColors) {
                this.propInvertColors.value = elData.invertColors ? 'true' : 'false';
            }

            // Portrait properties
            const isPortrait = elData.type === 'portrait';
            if (this.propGroupPortraitShadow) this.propGroupPortraitShadow.style.display = isPortrait ? 'flex' : 'none';
            if (this.propGroupPortraitBorder) this.propGroupPortraitBorder.style.display = isPortrait ? 'flex' : 'none';
            if (isPortrait) {
                if (this.propPortraitShadow) this.propPortraitShadow.value = elData.portraitShadow || 'none';
                if (this.propPortraitBorder) this.propPortraitBorder.value = elData.portraitBorder !== undefined ? elData.portraitBorder : 1;
            }

            if (hasText) {
                if (isTextarea) {
                    if (this.propMultiText) this.propMultiText.value = elData.textContent || '';
                } else {
                    if (this.propText) this.propText.value = elData.textContent || '';
                }
                if (this.propFont) this.ensureSelectValueWithFallback(this.propFont, elData.fontFamily || 'inherit');
                if (this.propWeight) this.propWeight.value = elData.fontWeight || 'normal';
                if (this.propAlign) this.propAlign.value = elData.textAlign || 'left';
                if (this.propVAlign) this.propVAlign.value = elData.verticalAlign || 'middle';
            }

            // Handle Datalist reference (only for text inputs, not labels, checkboxes, or buttons)
            const hasDatalist = elData.type === 'text';
            if (this.propGroupDatalist) this.propGroupDatalist.style.display = hasDatalist ? 'flex' : 'none';
            if (hasDatalist && this.propDatalist) {
                // Show datalist reference name (e.g., 'weaponList', 'sexList')
                this.propDatalist.value = elData.datalist || '';
            }

            // Handle Border properties (for frames and hlines)
            const hasBorder = elData.type === 'frame' || elData.type === 'hline';
            if (this.propGroupBorderWidth) this.propGroupBorderWidth.style.display = hasBorder ? 'flex' : 'none';
            if (this.propGroupBorderColor) this.propGroupBorderColor.style.display = hasBorder ? 'flex' : 'none';
            if (hasBorder) {
                if (this.propBorderWidth) this.propBorderWidth.value = elData.borderWidth || 1;
                if (this.propBorderColor) this.propBorderColor.value = elData.borderColor || '#000000';
            }

            // Handle Textarea properties (lines, lineHeight, textIndent)
            if (this.propGroupLines) this.propGroupLines.style.display = isTextarea ? 'flex' : 'none';
            if (this.propGroupLineHeight) this.propGroupLineHeight.style.display = isTextarea ? 'flex' : 'none';
            if (this.propGroupTextIndent) this.propGroupTextIndent.style.display = isTextarea ? 'flex' : 'none';
            if (isTextarea) {
                if (this.propLines) this.propLines.value = elData.lines || 5;
                if (this.propLineHeight) this.propLineHeight.value = elData.lineHeight || 1.5;
                if (this.propTextIndent) this.propTextIndent.value = elData.textIndent || 0;
            }

            // Handle Image properties
            if (this.propGroupImageSrc) this.propGroupImageSrc.style.display = isImage ? 'flex' : 'none';
            if (isImage && this.propImageSrcBtn) {
                this.propImageSrcBtn.textContent = elData.imageSrc ? 'Change...' : 'Upload...';
            }

            // Handle Layer order (for all elements)
            if (this.propGroupLayer) {
                this.propGroupLayer.style.display = 'flex';
                // Update Z-Index input if available
                if (this.propZIndex) {
                    this.propZIndex.value = elData.zIndex !== undefined ? elData.zIndex : 0;
                }
                // Update relative layer display (e.g., "Layer 5 of 10")
                this.updateRelativeLayerDisplay(id);
            }

            // Handle Grid properties
            const isGrid = elData.type === 'grid';
            if (this.propGroupGridRows) this.propGroupGridRows.style.display = isGrid ? 'flex' : 'none';
            if (this.propGroupGridCols) this.propGroupGridCols.style.display = isGrid ? 'flex' : 'none';
            if (this.propGroupCellWidth) this.propGroupCellWidth.style.display = isGrid ? 'flex' : 'none';
            if (this.propGroupCellHeight) this.propGroupCellHeight.style.display = isGrid ? 'flex' : 'none';
            if (this.propGroupCellGap) this.propGroupCellGap.style.display = isGrid ? 'flex' : 'none';
            if (this.propGroupGridSkip) this.propGroupGridSkip.style.display = isGrid ? 'flex' : 'none';
            if (this.propGroupCellBorder) this.propGroupCellBorder.style.display = isGrid ? 'flex' : 'none';
            if (this.propGroupGridNumbers) this.propGroupGridNumbers.style.display = isGrid ? 'flex' : 'none';
            const showNumConfig = isGrid && elData.gridNumbers === 'on';
            if (this.propGroupGridNumStart) this.propGroupGridNumStart.style.display = showNumConfig ? 'flex' : 'none';
            if (this.propGroupGridNumSize) this.propGroupGridNumSize.style.display = showNumConfig ? 'flex' : 'none';
            if (this.propGroupGridNumFont) this.propGroupGridNumFont.style.display = showNumConfig ? 'flex' : 'none';
            if (isGrid) {
                if (this.propGridRows) this.propGridRows.value = elData.gridRows || 5;
                if (this.propGridCols) this.propGridCols.value = elData.gridCols || 5;
                if (this.propCellWidth) this.propCellWidth.value = elData.cellWidth || 16;
                if (this.propCellHeight) this.propCellHeight.value = elData.cellHeight || 16;
                if (this.propCellGap) this.propCellGap.value = elData.cellGap !== undefined ? elData.cellGap : 1;
                if (this.propGridSkip) this.propGridSkip.value = elData.gridSkip || 0;
                if (this.propCellBorder) this.propCellBorder.value = elData.cellBorder !== undefined ? elData.cellBorder : 1;
                if (this.propGridNumbers) this.propGridNumbers.value = elData.gridNumbers || 'off';
                if (showNumConfig) {
                    if (this.propGridNumStart) this.propGridNumStart.value = elData.gridNumStart || 0;
                    if (this.propGridNumSize) this.propGridNumSize.value = elData.gridNumSize || 8;
                    if (this.propGridNumFont) this.ensureSelectValueWithFallback(this.propGridNumFont, elData.gridNumFont || 'inherit');
                }
            }

            // Handle Parent Group assignment (for all element types except groups themselves)
            if (this.propParentGroup) {
                this.propParentGroup.value = elData.parentGroup || '';
            }

            // Populate group names datalist with all group elements
            if (this.groupNamesList) {
                this.groupNamesList.innerHTML = '';
                const groups = this.state.elements.filter(e => e.type === 'group');
                groups.forEach(g => {
                    const opt = document.createElement('option');
                    opt.value = g.id;
                    this.groupNamesList.appendChild(opt);
                });
            }

            // Update element selector
            this.updateElementSelector();
        },

        updateElementSelector: function () {
            if (!this.elementSelector) return;

            const currentValue = this.state.selectedId || '';
            this.elementSelector.innerHTML = '<option value="">--</option>';

            this.state.elements.forEach(el => {
                const opt = document.createElement('option');
                opt.value = el.id;
                // Show type prefix for clarity
                const typePrefix = el.type.charAt(0).toUpperCase();
                opt.textContent = typePrefix + ': ' + el.id;
                opt.title = el.id + ' (' + el.type + ')';
                if (el.id === currentValue) {
                    opt.selected = true;
                }
                this.elementSelector.appendChild(opt);
            });
        },

        handleTypeChange: function (newType) {
            const id = this.state.selectedId;
            if (!id) return;

            const elData = this.state.elements.find(e => e.id === id);
            if (!elData) return;

            // Don't do anything if type hasn't changed
            if (elData.type === newType) return;

            // Save undo state before changing type
            this.saveUndoState();

            const oldType = elData.type;
            elData.type = newType;

            // Clean up type-specific properties when changing types
            // Remove properties that don't apply to the new type
            if (newType === 'checkbox' || newType === 'frame' || newType === 'hline' || newType === 'grid' || newType === 'portrait') {
                // These types don't have text content
                delete elData.textContent;
                delete elData.fontFamily;
                delete elData.fontWeight;
                delete elData.textAlign;
                delete elData.verticalAlign;
                delete elData.textDirection;
            }

            if (newType === 'hline' || newType === 'grid' || newType === 'portrait') {
                // Lines, grids, and portraits don't have title
                delete elData.title;
                delete elData.titleFont;
                delete elData.titleSize;
                delete elData.titleHeight;
            }

            if (newType !== 'frame' && newType !== 'hline') {
                // Non-frame/line types don't have border properties
                delete elData.borderWidth;
                delete elData.borderColor;
                delete elData.lineOrientation;
            }

            if (newType !== 'textarea') {
                // Non-textarea types don't have these
                delete elData.lineHeight;
                delete elData.textIndent;
                delete elData.lines;
            }

            if (newType !== 'image') {
                delete elData.imageSrc;
            }

            if (newType !== 'text') {
                delete elData.datalist;
            }

            if (newType !== 'checkbox') {
                delete elData.checkBorder;
                delete elData.checkSymbol;
                delete elData.checkShape;
                delete elData.checkTransparent;
            }

            if (newType !== 'portrait') {
                delete elData.portraitShadow;
                delete elData.portraitBorder;
            }

            if (newType !== 'text' && newType !== 'label') {
                delete elData.textDirection;
            }

            if (newType !== 'grid') {
                // Non-grid types don't have grid properties
                delete elData.gridRows;
                delete elData.gridCols;
                delete elData.cellWidth;
                delete elData.cellHeight;
                delete elData.cellGap;
                delete elData.gridSkip;
                delete elData.cellBorder;
                delete elData.gridNumbers;
                delete elData.gridNumStart;
                delete elData.gridNumSize;
                delete elData.gridNumFont;
            }

            // Set default values for the new type
            if ((newType === 'label' || newType === 'text' || newType === 'textarea' || newType === 'button' || newType === 'group') && !elData.textContent) {
                if (newType === 'label') elData.textContent = 'Label';
                else if (newType === 'button') elData.textContent = '▼';
                else if (newType === 'group') elData.textContent = elData.id || 'Group';
            }

            if (newType === 'portrait') {
                if (elData.portraitShadow === undefined) elData.portraitShadow = 'medium';
                if (elData.portraitBorder === undefined) elData.portraitBorder = 1;
            }

            if (newType === 'grid') {
                // Set default grid values
                if (!elData.gridRows) elData.gridRows = 5;
                if (!elData.gridCols) elData.gridCols = 5;
                if (!elData.cellWidth) elData.cellWidth = 16;
                if (!elData.cellHeight) elData.cellHeight = 16;
                if (!elData.cellGap) elData.cellGap = 1;
            }

            // Re-render the element with new type
            this.renderElement(elData);
            this.selectElement(id);

            // Update props panel to show/hide relevant fields for new type
            this.updatePropsPanel(id);
        },

        updateElementFromProps: function () {
            const id = this.state.selectedId;
            if (!id) return;

            const elData = this.state.elements.find(e => e.id === id);
            if (!elData) return;

            // Snapshot primary element before applying changes (for multi-select diff)
            const multiSelectProps = [
                'left', 'top', 'width', 'height', 'fontSize',
                'textContent', 'textAlign', 'verticalAlign', 'fontFamily', 'fontWeight',
                'textDirection', 'datalist', 'padLR', 'parentGroup',
                'checkBorder', 'checkSymbol', 'checkShape', 'checkTransparent', 'invertColors',
                'borderWidth', 'borderColor', 'lineOrientation',
                'lines', 'lineHeight', 'textIndent',
                'portraitShadow', 'portraitBorder',
                'gridRows', 'gridCols', 'cellWidth', 'cellHeight', 'cellGap',
                'gridSkip', 'cellBorder', 'gridNumbers', 'gridNumStart', 'gridNumSize', 'gridNumFont',

                'title', 'titleFont', 'titleSize', 'titleHeight', 'zIndex'
            ];
            const snapshot = {};
            for (const key of multiSelectProps) {
                snapshot[key] = elData[key];
            }

            // Update data (ID changes handled separately via blur event)

            if (this.propX && !isNaN(parseInt(this.propX.value))) elData.left = parseInt(this.propX.value);
            if (this.propY && !isNaN(parseInt(this.propY.value))) elData.top = parseInt(this.propY.value);
            if (this.propW && !isNaN(parseInt(this.propW.value))) elData.width = parseInt(this.propW.value);
            if (this.propH && !isNaN(parseInt(this.propH.value))) elData.height = parseInt(this.propH.value);
            if (this.propFontSize && !isNaN(parseFloat(this.propFontSize.value))) elData.fontSize = parseFloat(this.propFontSize.value);

            // Handle Title property (for text, textarea, checkbox, frame)
            const hasTitle = elData.type === 'text' || elData.type === 'textarea' || elData.type === 'checkbox' || elData.type === 'frame';
            if (hasTitle && this.propTitle) {
                const oldTitle = elData.title;
                const oldTitleFont = elData.titleFont;
                const oldTitleSize = elData.titleSize;
                const oldTitleHeight = elData.titleHeight;

                elData.title = this.propTitle.value.trim() || undefined;

                // Save title styling properties
                if (elData.title) {
                    if (this.propTitleFont) elData.titleFont = this.propTitleFont.value || 'inherit';
                    if (this.propTitleSize) elData.titleSize = parseInt(this.propTitleSize.value) || 11;
                    if (this.propTitleHeight) elData.titleHeight = parseInt(this.propTitleHeight.value) || 18;
                } else {
                    // Clear title styling if no title
                    delete elData.titleFont;
                    delete elData.titleSize;
                    delete elData.titleHeight;
                }

                // If title or title styling changed, re-render the element
                if (oldTitle !== elData.title ||
                    oldTitleFont !== elData.titleFont ||
                    oldTitleSize !== elData.titleSize ||
                    oldTitleHeight !== elData.titleHeight) {
                    this.renderElement(elData);
                    this.selectElement(elData.id);
                    this._propagateToMultiSelection(elData, snapshot, multiSelectProps);
                    return; // Return early since we re-rendered
                }
            }

            const hasText = elData.type !== 'checkbox' && elData.type !== 'frame' && elData.type !== 'hline' && elData.type !== 'image' && elData.type !== 'grid';
            if (hasText) {
                // For textareas, read from multi-line text field; for others, single-line
                if (elData.type === 'textarea') {
                    if (this.propMultiText) elData.textContent = this.propMultiText.value;
                } else {
                    if (this.propText) elData.textContent = this.propText.value;
                }
                if (this.propFont) elData.fontFamily = this.propFont.value;
                if (this.propWeight) elData.fontWeight = this.propWeight.value;
                if (this.propAlign) elData.textAlign = this.propAlign.value;
                if (this.propVAlign) elData.verticalAlign = this.propVAlign.value;

                // Persist Defaults (only for labels as per original req, or maybe for all?)
                // Let's keep it for Labels for now to avoid side effects.
                if (elData.type === 'label') {
                    if (elData.fontFamily) this.state.defaultFontFamily = elData.fontFamily;
                    if (elData.fontWeight) this.state.defaultFontWeight = elData.fontWeight;
                }
            }

            // Handle text direction (vertical text) for text and label elements
            if ((elData.type === 'text' || elData.type === 'label') && this.propTextDir) {
                elData.textDirection = this.propTextDir.value || 'horizontal';
            }

            // Handle line orientation for hline elements
            if (elData.type === 'hline' && this.propLineOrient) {
                elData.lineOrientation = this.propLineOrient.value || 'horizontal';
            }

            // Handle Datalist reference (only for text inputs)
            if (elData.type === 'text' && this.propDatalist) {
                // Store datalist reference name (e.g., 'weaponList', 'sexList')
                elData.datalist = this.propDatalist.value.trim() || undefined;
            }

            // Handle Padding L/R (for text inputs)
            if (elData.type === 'text' && this.propPadLR) {
                elData.padLR = parseInt(this.propPadLR.value) || 0;
            }

            // Handle Portrait properties
            if (elData.type === 'portrait') {
                const oldShadow = elData.portraitShadow;
                const oldBorder = elData.portraitBorder;
                if (this.propPortraitShadow) elData.portraitShadow = this.propPortraitShadow.value || 'none';
                if (this.propPortraitBorder) elData.portraitBorder = parseFloat(this.propPortraitBorder.value);
                if (oldShadow !== elData.portraitShadow || oldBorder !== elData.portraitBorder) {
                    this.renderElement(elData);
                    this.selectElement(elData.id);
                    this._propagateToMultiSelection(elData, snapshot, multiSelectProps);
                    return;
                }
            }

            // Handle Checkbox properties
            if (elData.type === 'checkbox') {
                const oldCheckBorder = elData.checkBorder;
                const oldCheckSymbol = elData.checkSymbol;
                const oldCheckShape = elData.checkShape;
                const oldCheckTransparent = elData.checkTransparent;
                const oldInvertColors = elData.invertColors;
                if (this.propCheckBorder) elData.checkBorder = parseFloat(this.propCheckBorder.value);
                if (this.propCheckSymbol) elData.checkSymbol = this.propCheckSymbol.value || 'check';
                if (this.propCheckShape) elData.checkShape = this.propCheckShape.value || 'square';
                if (this.propCheckTransparent) elData.checkTransparent = this.propCheckTransparent.value === 'true';
                if (this.propInvertColors) elData.invertColors = this.propInvertColors.value === 'true';
                if (oldCheckBorder !== elData.checkBorder || oldCheckSymbol !== elData.checkSymbol || oldCheckShape !== elData.checkShape || oldCheckTransparent !== elData.checkTransparent || oldInvertColors !== elData.invertColors) {
                    this.renderElement(elData);
                    this.selectElement(elData.id);
                    this._propagateToMultiSelection(elData, snapshot, multiSelectProps);
                    return;
                }
            }

            // Handle Invert Colors for labels
            if (elData.type === 'label') {
                const oldInvertColors = elData.invertColors;
                if (this.propInvertColors) elData.invertColors = this.propInvertColors.value === 'true';
                if (oldInvertColors !== elData.invertColors) {
                    this.renderElement(elData);
                    this.selectElement(elData.id);
                    this._propagateToMultiSelection(elData, snapshot, multiSelectProps);
                    return;
                }
            }

            // Handle Border properties (for frames and hlines)
            if (elData.type === 'frame' || elData.type === 'hline') {
                if (this.propBorderWidth) elData.borderWidth = parseInt(this.propBorderWidth.value) || 1;
                if (this.propBorderColor) elData.borderColor = this.propBorderColor.value || '#000000';
            }

            // Handle Z-Index
            if (this.propZIndex) {
                const newZ = parseInt(this.propZIndex.value);
                if (!isNaN(newZ) && elData.zIndex !== newZ) {
                    elData.zIndex = newZ;
                    this.renderElement(elData);
                    this.selectElement(elData.id);
                    this._propagateToMultiSelection(elData, snapshot, multiSelectProps);
                    return; // Render triggered
                }
            }



            // Handle Textarea properties
            if (elData.type === 'textarea') {
                if (this.propLines) elData.lines = parseInt(this.propLines.value) || 5;
                if (this.propLineHeight) elData.lineHeight = parseFloat(this.propLineHeight.value) || 1.5;
                if (this.propTextIndent) elData.textIndent = parseInt(this.propTextIndent.value) || 0;
            }

            // Handle Grid properties
            if (elData.type === 'grid') {
                const oldRows = elData.gridRows;
                const oldCols = elData.gridCols;
                const oldCellWidth = elData.cellWidth;
                const oldCellHeight = elData.cellHeight;
                const oldCellGap = elData.cellGap;
                const oldGridSkip = elData.gridSkip;
                const oldCellBorder = elData.cellBorder;
                const oldGridNumbers = elData.gridNumbers;
                const oldGridNumStart = elData.gridNumStart;
                const oldGridNumSize = elData.gridNumSize;
                const oldGridNumFont = elData.gridNumFont;

                if (this.propGridRows) elData.gridRows = parseInt(this.propGridRows.value) || 5;
                if (this.propGridCols) elData.gridCols = parseInt(this.propGridCols.value) || 5;
                if (this.propCellWidth) elData.cellWidth = parseFloat(this.propCellWidth.value) || 16;
                if (this.propCellHeight) elData.cellHeight = parseFloat(this.propCellHeight.value) || 16;
                if (this.propCellGap) elData.cellGap = parseFloat(this.propCellGap.value);
                if (this.propGridSkip) elData.gridSkip = parseInt(this.propGridSkip.value) || 0;
                if (this.propCellBorder) elData.cellBorder = parseFloat(this.propCellBorder.value);
                if (this.propGridNumbers) elData.gridNumbers = this.propGridNumbers.value || 'off';
                if (this.propGridNumStart) elData.gridNumStart = parseInt(this.propGridNumStart.value) || 0;
                if (this.propGridNumSize) elData.gridNumSize = parseFloat(this.propGridNumSize.value) || 8;
                if (this.propGridNumFont) elData.gridNumFont = this.propGridNumFont.value || 'inherit';

                // If grid structure changed, re-render the element
                if (oldRows !== elData.gridRows || oldCols !== elData.gridCols ||
                    oldCellWidth !== elData.cellWidth || oldCellHeight !== elData.cellHeight ||
                    oldCellGap !== elData.cellGap || oldGridSkip !== elData.gridSkip ||
                    oldCellBorder !== elData.cellBorder || oldGridNumbers !== elData.gridNumbers ||
                    oldGridNumStart !== elData.gridNumStart ||
                    oldGridNumSize !== elData.gridNumSize || oldGridNumFont !== elData.gridNumFont) {
                    this.renderElement(elData);
                    this.selectElement(elData.id);
                    // Update props panel to show/hide number font options
                    this.updatePropsPanel(elData.id);
                    this._propagateToMultiSelection(elData, snapshot, multiSelectProps);
                    return; // Return early since we re-rendered
                }
            }

            // Handle Parent Group assignment
            if (this.propParentGroup) {
                elData.parentGroup = this.propParentGroup.value.trim() || undefined;
            }

            // Re-render visual property (guard against NaN/null values)
            if (!Number.isFinite(elData.left)) elData.left = 0;
            if (!Number.isFinite(elData.top)) elData.top = 0;
            if (!Number.isFinite(elData.width) || elData.width <= 0) elData.width = 50;
            if (!Number.isFinite(elData.height) || elData.height <= 0) elData.height = 20;

            const el = this.getElement(id);
            if (el) {
                el.style.left = elData.left + 'px';
                el.style.top = elData.top + 'px';
                el.style.width = elData.width + 'px';
                el.style.height = elData.height + 'px';

                // Find inner wrapper
                const contentEl = el.querySelector('.element-content-wrapper');
                if (contentEl) {
                    if (elData.fontSize) contentEl.style.fontSize = elData.fontSize + 'px';

                    // Update Text/Font for text-capable elements
                    if (elData.type !== 'checkbox' && elData.type !== 'frame' && elData.type !== 'image' && elData.type !== 'hline' && elData.type !== 'grid') {
                        // Find the text span element
                        let textSpan = contentEl.querySelector('.element-text-content');
                        if (!textSpan) {
                            // Create span if it doesn't exist (for backward compatibility)
                            textSpan = document.createElement('span');
                            textSpan.className = 'element-text-content';
                            contentEl.innerHTML = ''; // Clear existing content
                            contentEl.appendChild(textSpan);
                        }

                        if (elData.type === 'button') {
                            textSpan.textContent = elData.textContent || '▼';
                        } else if (elData.type === 'label') {
                            textSpan.textContent = elData.textContent || 'Label';
                        } else if (elData.type === 'group') {
                            textSpan.textContent = elData.textContent || elData.id || 'Group';
                        } else {
                            textSpan.textContent = elData.textContent || '';
                        }

                        if (elData.fontFamily) {
                            this.ensureGoogleFontLoaded(elData.fontFamily);
                            contentEl.style.fontFamily = elData.fontFamily;
                        }
                        if (elData.fontWeight === 'italic') {
                            contentEl.style.fontWeight = 'normal';
                            contentEl.style.fontStyle = 'italic';
                        } else if (elData.fontWeight) {
                            contentEl.style.fontWeight = elData.fontWeight;
                            contentEl.style.fontStyle = 'normal';
                        }
                        // Update text alignment
                        if (elData.textAlign) {
                            const alignMap = { 'left': 'flex-start', 'center': 'center', 'right': 'flex-end' };
                            contentEl.style.justifyContent = alignMap[elData.textAlign] || 'flex-start';
                            contentEl.style.textAlign = elData.textAlign;
                        }
                        // Update vertical alignment
                        if (elData.verticalAlign) {
                            const vAlignMap = { 'top': 'flex-start', 'middle': 'center', 'bottom': 'flex-end' };
                            contentEl.style.alignItems = vAlignMap[elData.verticalAlign] || 'center';
                        }
                        // Update padding L/R for text inputs
                        if (elData.type === 'text') {
                            contentEl.style.paddingLeft = (elData.padLR || 0) + 'px';
                            contentEl.style.paddingRight = (elData.padLR || 0) + 'px';
                        }
                        // Update text direction (vertical text) using transform rotation
                        // Apply to text span to keep content wrapper bounded within parent
                        if (elData.textDirection === 'rotate-cw' || elData.textDirection === 'rotate-ccw') {
                            contentEl.style.overflow = 'visible';
                            contentEl.style.position = 'relative';

                            textSpan.style.position = 'absolute';
                            textSpan.style.whiteSpace = 'nowrap';
                            textSpan.style.maxWidth = 'none';

                            if (elData.textDirection === 'rotate-cw') {
                                // Rotate 90° clockwise - text reads top to bottom
                                textSpan.style.left = '0';
                                textSpan.style.top = '0';
                                textSpan.style.bottom = '';
                                textSpan.style.width = elData.height + 'px';
                                textSpan.style.transformOrigin = 'top left';
                                textSpan.style.transform = 'rotate(90deg) translateY(-100%)';
                            } else {
                                // Rotate 90° counter-clockwise - text reads bottom to top
                                textSpan.style.left = '0';
                                textSpan.style.top = '100%';
                                textSpan.style.bottom = '';
                                textSpan.style.width = elData.height + 'px';
                                textSpan.style.transformOrigin = 'top left';
                                textSpan.style.transform = 'rotate(-90deg)';
                            }
                        } else {
                            // Reset to horizontal
                            contentEl.style.overflow = '';
                            contentEl.style.position = '';

                            textSpan.style.position = '';
                            textSpan.style.transform = '';
                            textSpan.style.transformOrigin = '';
                            textSpan.style.whiteSpace = '';
                            textSpan.style.maxWidth = '';
                            textSpan.style.width = '';
                            textSpan.style.left = '';
                            textSpan.style.top = '';
                            textSpan.style.bottom = '';
                        }
                    }

                    // Update border styles for frames
                    if (elData.type === 'frame') {
                        contentEl.style.borderWidth = (elData.borderWidth || 1) + 'px';
                        contentEl.style.borderColor = elData.borderColor || '#000000';
                    }

                    // Update border styles for hlines (horizontal or vertical)
                    if (elData.type === 'hline') {
                        const lineWidth = (elData.borderWidth || 1) + 'px';
                        const lineColor = elData.borderColor || '#000000';
                        if (elData.lineOrientation === 'vertical') {
                            contentEl.style.borderRightWidth = lineWidth;
                            contentEl.style.borderRightColor = lineColor;
                            contentEl.style.borderRightStyle = 'solid';
                            contentEl.style.borderBottom = 'none';
                        } else {
                            contentEl.style.borderBottomWidth = lineWidth;
                            contentEl.style.borderBottomColor = lineColor;
                            contentEl.style.borderBottomStyle = 'solid';
                            contentEl.style.borderRight = 'none';
                        }
                    }

                    // Update textarea styles
                    if (elData.type === 'textarea') {
                        contentEl.style.lineHeight = (elData.lineHeight || 1.5);
                        contentEl.style.textIndent = (elData.textIndent || 0) + 'px';
                    }
                }
            }

            // Multi-select: propagate changed properties to other selected elements
            this._propagateToMultiSelection(elData, snapshot, multiSelectProps);
        },

        // Apply ID change on blur with duplicate validation
        _applyIdChange: function () {
            var id = this.state.selectedId;
            if (!id || !this.propId) return;

            var newId = this.propId.value.trim();
            if (!newId || newId === id) return;

            // Check for duplicate
            var existing = this.state.elements.find(function (e) { return e.id === newId; });
            if (existing) {
                alert('Error: An element with ID "' + newId + '" already exists.');
                this.propId.value = id; // revert
                return;
            }

            var elData = this.state.elements.find(function (e) { return e.id === id; });
            if (!elData) return;

            this.saveUndoState();

            var oldId = elData.id;
            elData.id = newId;
            this.state.selectedId = newId;

            // Update multi-selection array if applicable
            var idx = this.state.selectedIds.indexOf(oldId);
            if (idx !== -1) {
                this.state.selectedIds[idx] = newId;
            }

            // Update DOM element
            var el = this.getElement(oldId);
            if (el) {
                el.id = 'designer__' + newId;
                el.dataset.id = newId;
            }

            this.saveAutoSave();
        },

        // Calculate relative layer position for display (e.g., "Layer 5 of 10")
        updateRelativeLayerDisplay: function (elementId) {
            const elements = this.state.elements;
            const selectedEl = elements.find(e => e.id === elementId);

            if (!selectedEl) {
                if (this.layerValue) this.layerValue.textContent = 'No selection';
                return;
            }

            // Get all z-index values, sorted
            const zIndices = elements.map(e => e.zIndex !== undefined ? e.zIndex : 0).sort((a, b) => a - b);
            const uniqueZ = [...new Set(zIndices)];

            const elementZ = selectedEl.zIndex !== undefined ? selectedEl.zIndex : 0;
            const position = uniqueZ.indexOf(elementZ) + 1; // 1-based position
            const totalLayers = uniqueZ.length;

            if (this.layerValue) {
                this.layerValue.textContent = `Layer ${position} of ${totalLayers}`;
                this.layerValue.title = `Relative layer position. Z-Index: ${elementZ}`;
            }
        },

        // Move element(s) in the stacking order
        moveLayer: function (direction) {
            const ids = this.getSelectedIds();
            if (ids.length === 0) return;

            this.saveUndoState();

            const elements = this.state.elements;

            // Calculate current min/max z-index
            let maxZ = -Infinity;
            let minZ = Infinity;
            elements.forEach(function (el) {
                const z = el.zIndex !== undefined ? el.zIndex : 0;
                if (z > maxZ) maxZ = z;
                if (z < minZ) minZ = z;
            });

            if (maxZ === -Infinity) maxZ = 0;
            if (minZ === Infinity) minZ = 0;

            const self = this; // Capture this for inner function if using non-arrow
            ids.forEach(function (id) {
                const el = elements.find(function (e) { return e.id === id; });
                if (!el) return;

                if (el.zIndex === undefined) el.zIndex = 0;

                if (direction === 'toBack') {
                    el.zIndex = minZ - 1;
                    minZ--;
                } else if (direction === 'back') {
                    el.zIndex--;
                } else if (direction === 'forward') {
                    el.zIndex++;
                } else if (direction === 'toFront') {
                    el.zIndex = maxZ + 1;
                    maxZ++;
                }

                self.renderElement(el);
            });

            // Update properties panel to show new Z value and relative layer position
            if (ids.length === 1) {
                const el = elements.find(function (e) { return e.id === ids[0]; });
                if (el) {
                    if (this.propZIndex) this.propZIndex.value = el.zIndex;
                    this.updateRelativeLayerDisplay(el.id);
                }
            }

            this.saveAutoSave();
        },

        // Apply only changed properties from primary element to all other selected elements
        _propagateToMultiSelection: function (primaryData, snapshot, propKeys) {
            var otherIds = this.getSelectedIds().filter(function (sid) { return sid !== primaryData.id; });
            if (otherIds.length === 0) return;

            // Diff: find which properties actually changed
            var changed = {};
            for (var i = 0; i < propKeys.length; i++) {
                var key = propKeys[i];
                if (snapshot[key] !== primaryData[key]) {
                    changed[key] = primaryData[key];
                }
            }

            if (Object.keys(changed).length === 0) return;

            // Skip ID — never propagate it
            delete changed.id;

            for (var j = 0; j < otherIds.length; j++) {
                var otherId = otherIds[j];
                var otherData = this.state.elements.find(function (e) { return e.id === otherId; });
                if (!otherData) continue;

                // Only apply properties that are relevant to this element's type
                var needsRerender = false;
                for (var prop in changed) {
                    if (!changed.hasOwnProperty(prop)) continue;

                    // Skip type-specific properties that don't apply
                    var checkboxOnly = ['checkBorder', 'checkSymbol', 'checkShape', 'checkTransparent'];
                    var frameOnly = ['borderWidth', 'borderColor'];
                    var textareaOnly = ['lines', 'lineHeight', 'textIndent'];
                    var portraitOnly = ['portraitShadow', 'portraitBorder'];
                    var gridOnly = ['gridRows', 'gridCols', 'cellWidth', 'cellHeight', 'cellGap',
                        'gridSkip', 'cellBorder', 'gridNumbers', 'gridNumStart', 'gridNumSize', 'gridNumFont'];
                    var hlineOnly = ['lineOrientation'];
                    var textProps = ['textContent', 'textAlign', 'verticalAlign', 'fontFamily', 'fontWeight', 'textDirection', 'datalist', 'padLR'];

                    if (checkboxOnly.indexOf(prop) !== -1 && otherData.type !== 'checkbox') continue;
                    if (portraitOnly.indexOf(prop) !== -1 && otherData.type !== 'portrait') continue;
                    if (gridOnly.indexOf(prop) !== -1 && otherData.type !== 'grid') continue;
                    if (hlineOnly.indexOf(prop) !== -1 && otherData.type !== 'hline') continue;
                    if (textareaOnly.indexOf(prop) !== -1 && otherData.type !== 'textarea') continue;
                    if (frameOnly.indexOf(prop) !== -1 && otherData.type !== 'frame' && otherData.type !== 'hline') continue;
                    if (textProps.indexOf(prop) !== -1) {
                        var noText = ['checkbox', 'frame', 'hline', 'image', 'grid'];
                        if (noText.indexOf(otherData.type) !== -1) continue;
                    }

                    otherData[prop] = changed[prop];

                    // Certain properties require a full re-render
                    if (checkboxOnly.indexOf(prop) !== -1 || portraitOnly.indexOf(prop) !== -1 ||
                        gridOnly.indexOf(prop) !== -1 ||
                        prop === 'title' || prop === 'titleFont' || prop === 'titleSize' || prop === 'titleHeight') {
                        needsRerender = true;
                    }
                }

                // Update DOM for this element
                if (needsRerender) {
                    this.renderElement(otherData);
                } else {
                    var otherEl = this.getElement(otherId);
                    if (otherEl) {
                        otherEl.style.left = otherData.left + 'px';
                        otherEl.style.top = otherData.top + 'px';
                        otherEl.style.width = otherData.width + 'px';
                        otherEl.style.height = otherData.height + 'px';

                        var contentEl = otherEl.querySelector('.element-content-wrapper');
                        if (contentEl) {
                            if (changed.fontSize) contentEl.style.fontSize = otherData.fontSize + 'px';

                            var noText = ['checkbox', 'frame', 'image', 'hline', 'grid'];
                            if (noText.indexOf(otherData.type) === -1) {
                                var textSpan = contentEl.querySelector('.element-text-content');
                                if (textSpan && changed.textContent !== undefined) {
                                    textSpan.textContent = otherData.textContent || '';
                                }
                                if (changed.fontFamily) contentEl.style.fontFamily = otherData.fontFamily;
                                if (changed.fontWeight) {
                                    if (otherData.fontWeight === 'italic') {
                                        contentEl.style.fontWeight = 'normal';
                                        contentEl.style.fontStyle = 'italic';
                                    } else {
                                        contentEl.style.fontWeight = otherData.fontWeight;
                                        contentEl.style.fontStyle = 'normal';
                                    }
                                }
                                if (changed.textAlign) {
                                    var alignMap = { 'left': 'flex-start', 'center': 'center', 'right': 'flex-end' };
                                    contentEl.style.justifyContent = alignMap[otherData.textAlign] || 'flex-start';
                                    contentEl.style.textAlign = otherData.textAlign;
                                }
                                if (changed.verticalAlign) {
                                    var vAlignMap = { 'top': 'flex-start', 'middle': 'center', 'bottom': 'flex-end' };
                                    contentEl.style.alignItems = vAlignMap[otherData.verticalAlign] || 'center';
                                }
                                if (changed.padLR !== undefined && otherData.type === 'text') {
                                    contentEl.style.paddingLeft = (otherData.padLR || 0) + 'px';
                                    contentEl.style.paddingRight = (otherData.padLR || 0) + 'px';
                                }
                            }

                            if (otherData.type === 'frame') {
                                if (changed.borderWidth) contentEl.style.borderWidth = (otherData.borderWidth || 1) + 'px';
                                if (changed.borderColor) contentEl.style.borderColor = otherData.borderColor || '#000000';
                            }

                            if (otherData.type === 'hline') {
                                if (changed.borderWidth || changed.borderColor || changed.lineOrientation) {
                                    var lineWidth = (otherData.borderWidth || 1) + 'px';
                                    var lineColor = otherData.borderColor || '#000000';
                                    if (otherData.lineOrientation === 'vertical') {
                                        contentEl.style.borderRightWidth = lineWidth;
                                        contentEl.style.borderRightColor = lineColor;
                                        contentEl.style.borderRightStyle = 'solid';
                                        contentEl.style.borderBottom = 'none';
                                    } else {
                                        contentEl.style.borderBottomWidth = lineWidth;
                                        contentEl.style.borderBottomColor = lineColor;
                                        contentEl.style.borderBottomStyle = 'solid';
                                        contentEl.style.borderRight = 'none';
                                    }
                                }
                            }

                            if (otherData.type === 'textarea') {
                                if (changed.lineHeight) contentEl.style.lineHeight = otherData.lineHeight || 1.5;
                                if (changed.textIndent) contentEl.style.textIndent = (otherData.textIndent || 0) + 'px';
                            }
                        }
                    }
                }

                // Re-apply selection highlight if element was re-rendered
                if (needsRerender) {
                    var reEl = this.getElement(otherId);
                    if (reEl) reEl.classList.add('multi-selected');
                }
            }
        },

        startDrag: function (e, id, ctrlKey = false) {
            // Save undo state before drag
            this.saveUndoState();

            this.state.isDragging = true;
            this.state.dragTarget = id;
            this.state.startX = e.clientX;
            this.state.startY = e.clientY;

            const elData = this.state.elements.find(el => el.id === id);
            this.state.startLeft = elData.left;
            this.state.startTop = elData.top;

            // Check if this element is part of multi-selection
            const isInMultiSelection = this.state.selectedIds.includes(id);

            if (ctrlKey) {
                // Ctrl+click toggles selection
                this.toggleSelection(id);
            } else if (!isInMultiSelection) {
                // If not in multi-selection, select only this element
                this.selectElement(id);
            }
            // If already in multi-selection and not holding Ctrl, keep the selection

            // Store start positions of all selected elements for multi-drag
            const selectedIds = this.getSelectedIds();
            this.state.dragStartPositions = selectedIds.map(selId => {
                const data = this.state.elements.find(el => el.id === selId);
                return data ? { id: selId, left: data.left, top: data.top } : null;
            }).filter(Boolean);

            this.bringToFront();
        },

        startResize: function (e, id, handle) {
            // Save undo state before resize
            this.saveUndoState();
            this.state.isResizing = true;
            this.state.dragTarget = id;
            this.state.resizeHandle = handle;
            this.state.startX = e.clientX;
            this.state.startY = e.clientY;

            const elData = this.state.elements.find(el => el.id === id);
            if (!elData) {
                console.error('Element data not found for id:', id);
                return;
            }
            this.state.startLeft = elData.left;
            this.state.startTop = elData.top;
            this.state.startWidth = elData.width;
            this.state.startHeight = elData.height;

            this.selectElement(id);
            this.bringToFront();
        },

        handleMouseMove: function (e) {
            const GRID = 1;
            const snap = (val) => Math.round(val / GRID) * GRID;

            // Rubber band selection
            if (this.state.isSelecting) {
                const rect = this.overlay.getBoundingClientRect();
                const scale = this.state.scale || 1;
                const currentX = (e.clientX - rect.left + this.overlay.parentElement.scrollLeft) / scale;
                const currentY = (e.clientY - rect.top + this.overlay.parentElement.scrollTop) / scale;

                const startX = this.state.selectionStart.x;
                const startY = this.state.selectionStart.y;

                const left = Math.min(startX, currentX);
                const top = Math.min(startY, currentY);
                const width = Math.abs(currentX - startX);
                const height = Math.abs(currentY - startY);

                if (this.selectionBox) {
                    this.selectionBox.style.left = left + 'px';
                    this.selectionBox.style.top = top + 'px';
                    this.selectionBox.style.width = width + 'px';
                    this.selectionBox.style.height = height + 'px';
                }
                return;
            }

            if (this.state.isDragging) {
                const scale = this.state.scale || 1;
                const dx = (e.clientX - this.state.startX) / scale;
                const dy = (e.clientY - this.state.startY) / scale;

                // Multi-drag: move all selected elements
                if (this.state.selectedIds.length > 0 && this.state.dragStartPositions.length > 0) {
                    this.state.selectedIds.forEach((id, index) => {
                        const elData = this.state.elements.find(el => el.id === id);
                        const startPos = this.state.dragStartPositions[index];
                        if (elData && startPos) {
                            elData.left = snap(startPos.left + dx);
                            elData.top = snap(startPos.top + dy);

                            const el = this.getElement(id);
                            if (el) {
                                el.style.left = elData.left + 'px';
                                el.style.top = elData.top + 'px';
                            }
                        }
                    });
                    // Update props for the primary selected element
                    if (this.state.selectedId) {
                        this.updatePropsPanel(this.state.selectedId);
                    }
                } else {
                    // Single element drag
                    const elData = this.state.elements.find(e => e.id === this.state.dragTarget);
                    const rawLeft = this.state.startLeft + dx;
                    const rawTop = this.state.startTop + dy;

                    elData.left = snap(rawLeft);
                    elData.top = snap(rawTop);

                    const el = this.getElement(this.state.dragTarget);
                    if (el) {
                        el.style.left = elData.left + 'px';
                        el.style.top = elData.top + 'px';
                    }
                    this.updatePropsPanel(this.state.dragTarget);
                }
            } else if (this.state.isResizing) {
                const scale = this.state.scale || 1;
                const dx = (e.clientX - this.state.startX) / scale;
                const dy = (e.clientY - this.state.startY) / scale;
                const elData = this.state.elements.find(e => e.id === this.state.dragTarget);
                const handle = this.state.resizeHandle;

                if (handle.includes('e')) {
                    elData.width = Math.max(GRID, snap(this.state.startWidth + dx));
                }
                if (handle.includes('s')) {
                    elData.height = Math.max(GRID, snap(this.state.startHeight + dy));
                }
                if (handle.includes('w')) {
                    const oldRight = this.state.startLeft + this.state.startWidth;
                    let newLeft = snap(this.state.startLeft + dx);
                    let newWidth = oldRight - newLeft;

                    if (newWidth < GRID) {
                        newWidth = GRID;
                        newLeft = oldRight - GRID;
                    }
                    elData.left = newLeft;
                    elData.width = newWidth;
                }
                if (handle.includes('n')) {
                    const oldBottom = this.state.startTop + this.state.startHeight;
                    let newTop = snap(this.state.startTop + dy);
                    let newHeight = oldBottom - newTop;

                    if (newHeight < GRID) {
                        newHeight = GRID;
                        newTop = oldBottom - GRID;
                    }
                    elData.top = newTop;
                    elData.height = newHeight;
                }

                const el = this.getElement(this.state.dragTarget);
                if (el) {
                    el.style.left = elData.left + 'px';
                    el.style.top = elData.top + 'px';
                    el.style.width = elData.width + 'px';
                    el.style.height = elData.height + 'px';
                }
                this.updatePropsPanel(this.state.dragTarget);
            }
        },

        handleMouseUp: function (e) {
            // Complete rubber band selection
            if (this.state.isSelecting) {
                this.state.isSelecting = false;

                // Get selection box bounds
                if (this.selectionBox) {
                    const boxLeft = parseInt(this.selectionBox.style.left) || 0;
                    const boxTop = parseInt(this.selectionBox.style.top) || 0;
                    const boxWidth = parseInt(this.selectionBox.style.width) || 0;
                    const boxHeight = parseInt(this.selectionBox.style.height) || 0;
                    const boxRight = boxLeft + boxWidth;
                    const boxBottom = boxTop + boxHeight;

                    // Only select if box has some size (not just a click)
                    if (boxWidth > 5 || boxHeight > 5) {
                        // Find elements that intersect with selection box
                        this.state.elements.forEach(elData => {
                            const elRight = elData.left + elData.width;
                            const elBottom = elData.top + elData.height;

                            // Check intersection
                            if (elData.left < boxRight && elRight > boxLeft &&
                                elData.top < boxBottom && elBottom > boxTop) {
                                this.addToSelection(elData.id);
                            }
                        });
                    }

                    // Hide selection box
                    this.selectionBox.style.display = 'none';
                }
            }

            if (this.state.isDragging || this.state.isResizing) {
                this.saveAutoSave();
            }
            this.state.isDragging = false;
            this.state.isResizing = false;
            this.state.dragTarget = null;
            this.state.dragStartPositions = [];
        },

        handleMouseDown: function (e) {
            if (e.target === this.overlay || e.target === this.selectionBox) {
                // Start rubber band selection on empty space
                e.preventDefault();

                // Get position relative to overlay, accounting for zoom
                const rect = this.overlay.getBoundingClientRect();
                const scale = this.state.scale || 1;
                const x = (e.clientX - rect.left + this.overlay.parentElement.scrollLeft) / scale;
                const y = (e.clientY - rect.top + this.overlay.parentElement.scrollTop) / scale;

                this.state.isSelecting = true;
                this.state.selectionStart = { x, y };
                this.state.startX = e.clientX;
                this.state.startY = e.clientY;

                // Initialize selection box
                if (this.selectionBox) {
                    this.selectionBox.style.left = x + 'px';
                    this.selectionBox.style.top = y + 'px';
                    this.selectionBox.style.width = '0px';
                    this.selectionBox.style.height = '0px';
                    this.selectionBox.style.display = 'block';
                }

                // Clear selection if not holding Ctrl/Shift
                if (!e.ctrlKey && !e.shiftKey) {
                    this.clearSelection();
                }
            }
        },

        exportJSON: async function () {
            const data = {
                metadata: {
                    systemId: this.state.systemId || 'custom-system',
                    imageWidth: this.state.canvasWidth,
                    imageHeight: this.state.canvasHeight,
                    generatedBy: 'SheetDesigner',
                },
                elements: {}
            };

            this.state.elements.forEach(el => {
                const props = {};
                for (const key in el) {
                    if (key === 'id') continue;
                    if (el[key] !== undefined) {
                        props[key] = el[key];
                    }
                }
                data.elements[el.id] = props;
            });

            const dataStr = JSON.stringify(data, null, 2);
            const filename = (this.state.systemId || 'sheet-design') + '.json';

            // Ask destination
            let dest = 'file';
            if (typeof window.showSaveDestinationDialog === 'function') {
                const r = await window.showSaveDestinationDialog('');
                dest = r.destination || null;
                if (!dest) return;
            }

            if (dest === 'server' && typeof window.showServerSaveDialog === 'function') {
                await window.showServerSaveDialog(filename, dataStr, { recentApp: 'sheet-designer' });
            } else if (dest === 'vfs' && typeof window.showVfsSaveDialog === 'function') {
                await window.showVfsSaveDialog(filename, dataStr, { recentApp: 'sheet-designer', mimeType: 'application/json' });
            } else {
                const blob = new Blob([dataStr], { type: 'application/json' });
                await window.saveFileLocally(filename, blob);
            }
        },

        importJSON: async function (e) {
            // If called with an event (file input change), use file directly
            if (e && e.target && e.target.files && e.target.files[0]) {
                this._applyImportedJSON(e.target.files[0], e);
                return;
            }

            // Otherwise ask source
            let source = 'file';
            if (typeof window.showLoadSourceDialog === 'function') {
                const r = await window.showLoadSourceDialog();
                source = r.source || null;
                if (!source) return;
            }

            if (source === 'server' && typeof window.showServerOpenDialog === 'function') {
                const result = await window.showServerOpenDialog({ recentApp: 'sheet-designer' });
                if (result.loaded && result.content) {
                    try {
                        this._loadDesignerData(JSON.parse(result.content));
                    } catch (err) {
                        alert('Failed to import JSON: ' + err.message);
                    }
                }
            } else if (source === 'vfs' && typeof window.showVfsOpenDialog === 'function') {
                const vfsResult = await window.showVfsOpenDialog({ recentApp: 'sheet-designer' });
                if (vfsResult.loaded && vfsResult.content) {
                    try {
                        this._loadDesignerData(JSON.parse(vfsResult.content));
                    } catch (err) {
                        alert('Failed to import JSON: ' + err.message);
                    }
                }
            } else {
                // Trigger file input
                const importInput = document.getElementById('designerImportInput');
                if (importInput) importInput.click();
            }
        },

        _applyImportedJSON: function (file, e) {
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    this._loadDesignerData(JSON.parse(event.target.result));
                } catch (err) {
                    alert('Failed to import JSON file: ' + err.message);
                }
                if (e && e.target) e.target.value = '';
            };
            reader.readAsText(file);
        },

        _loadDesignerData: function (data) {
            // Clear existing
            this.state.elements = [];
            this.overlay.innerHTML = '';

            // Restore Metadata if available
            if (data.metadata) {
                if (data.metadata.systemId) {
                    this.state.systemId = data.metadata.systemId;
                    if (this.systemIdInput) this.systemIdInput.value = this.state.systemId;
                }
                if (data.metadata.imageWidth) this.state.canvasWidth = data.metadata.imageWidth;
                if (data.metadata.imageHeight) this.state.canvasHeight = data.metadata.imageHeight;

                this.overlay.style.width = this.state.canvasWidth + 'px';
                this.overlay.style.height = this.state.canvasHeight + 'px';
                this.workspace.style.width = this.state.canvasWidth + 'px';
                this.workspace.style.height = this.state.canvasHeight + 'px';
            } else if (data.canvasWidth) {
                this.state.canvasWidth = data.canvasWidth;
                this.state.canvasHeight = data.canvasHeight;
                this.overlay.style.width = this.state.canvasWidth + 'px';
                this.overlay.style.height = this.state.canvasHeight + 'px';
                this.workspace.style.width = this.state.canvasWidth + 'px';
                this.workspace.style.height = this.state.canvasHeight + 'px';
            }

            let elementsToLoad = [];
            if (Array.isArray(data.elements)) {
                elementsToLoad = data.elements;
            } else if (typeof data.elements === 'object') {
                elementsToLoad = Object.entries(data.elements).map(([id, props]) => ({
                    id: id,
                    ...props
                }));
            }

            elementsToLoad.forEach(elData => {
                this.state.elements.push(elData);
                this.renderElement(elData);
            });

            this.saveAutoSave();
        }
    };

    window.SheetDesigner = Designer;

    document.addEventListener('DOMContentLoaded', () => {
        SheetDesigner.init();
    });

})();
