(function () {
    
    var STORAGE_KEY = 'vellumos:scratchpad.note';
    var noteInput = document.getElementById('noteInput');
    var statusText = document.getElementById('statusText');
    var metaText = document.getElementById('metaText');
    var copyBtn = document.getElementById('copyBtn');
    var clearBtn = document.getElementById('clearBtn');
    var saveTimer = null;

    function setStatus(text) {
        statusText.textContent = String(text || 'Ready');
    }

    function updateMeta() {
        metaText.textContent = String(noteInput.value.length) + ' characters';
    }

    function applyTheme(theme) {
        document.body.setAttribute('data-theme', theme === 'light' ? 'light' : 'dark');
    }

    function queueSave() {
        if (saveTimer) clearTimeout(saveTimer);
        saveTimer = setTimeout(async function () {
            saveTimer = null;
            try {
                localStorage.setItem(STORAGE_KEY, noteInput.value);
                setStatus('Saved locally for this app');
            } catch (error) {
                setStatus('Save failed: ' + ((error && error.message) || 'unknown error'));
            }
        }, 180);
    }

    async function restoreNote() {
        try {
            var saved = localStorage.getItem(STORAGE_KEY);
            noteInput.value = typeof saved === 'string' ? saved : '';
            updateMeta();
            setStatus(noteInput.value ? 'Restored from app storage' : 'Ready');
        } catch (error) {
            setStatus('Restore failed: ' + ((error && error.message) || 'unknown error'));
        }
    }

    async function copyNote() {
        if (!noteInput.value) {
            setStatus('Nothing to copy');
            return;
        }
        try {
            await navigator.clipboard.writeText(noteInput.value);
            setStatus('Copied to clipboard');
        } catch (error) {
            setStatus('Copy failed: ' + ((error && error.message) || 'unknown error'));
        }
    }

    async function clearNote() {
        noteInput.value = '';
        updateMeta();
        await queueImmediateSave();
        setStatus('Cleared');
    }

    async function queueImmediateSave() {
        if (saveTimer) {
            clearTimeout(saveTimer);
            saveTimer = null;
        }
        localStorage.setItem(STORAGE_KEY, noteInput.value);
    }

    noteInput.addEventListener('input', function () {
        updateMeta();
        queueSave();
    });

    copyBtn.addEventListener('click', function () {
        copyNote();
    });

    clearBtn.addEventListener('click', function () {
        clearNote().catch(function (error) {
            setStatus('Clear failed: ' + ((error && error.message) || 'unknown error'));
        });
    });

    window.addEventListener('pagehide', () => { if(saveTimer) queueImmediateSave(); });
    restoreNote();
})();
