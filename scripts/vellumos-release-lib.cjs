'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const zlib = require('node:zlib');
const { execFileSync } = require('node:child_process');

const MANIFEST_PATH = 'vellumos-release.json';
const DESKTOP = 'packages/server/legacy/sheet/4/coc/225/';
const LEGACY = 'packages/server/legacy/';
const MAX_BLOB = 32 * 1024 * 1024;
const MAX_EXPANDED = 32 * 1024 * 1024;
const sha256 = value => crypto.createHash('sha256').update(value).digest('hex');
const json = value => JSON.stringify(value, null, 2) + '\n';
const parseJson = value => JSON.parse(String(value).replace(/^\uFEFF/, ''));

function fail(code, detail) { throw Object.assign(new Error(code + ': ' + detail), { code }); }
function safePath(value) {
  return typeof value === 'string' && value.length > 0 && !value.includes('\\') &&
    !/[\x00-\x1f:*?"<>|]/.test(value) && !value.startsWith('/') &&
    value.split('/').every(p => p && p !== '.' && p !== '..' && !/[ .]$/.test(p) &&
      !/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(p));
}
function forbiddenPath(value) {
  if (!safePath(value)) return true;
  const p = value.toLowerCase();
  if (p === 'packages/server/config.example.json') return false;
  if (/(?:^|\/)(?:\.tsim-private|config\.json\..*|caddyfile(?:\..*)?)(?:\/|$)/.test(p)) return true;
  return /(?:^|\/)(?:\.git|\.svn|node_modules|users|logs|tmp|backups?|public_html|proofs|agent-debug|release-audit|release-artifacts|ignoredlogs|test-results)(?:\/|$)/.test(p) ||
    /^(?:data|packages\/server\/data)(?:\/|$)/.test(p) ||
    /(?:^|\/)(?:config\.json|server-ed25519\.json|runtime-config\.json|pairings\.json|pairing-events\.jsonl|proof-chain\.jsonl|entropy-agent\.json|google-drive-tokens\.json|refresh-tokens\.json|\.env)$/.test(p) ||
    /\.(?:pem|key|pfx|p12|backup)$|private[^/]*\.jwk$/i.test(p);
}

function inspectContent(file, bytes) {
  const issues = [];
  if (/\.(?:ztxt|zhtml|zcss|zjs|zall|db|sqlite3?)$/i.test(file)) return ['opaque-content-requires-decoded-review'];
  let content = bytes;
  try {
    if (/\.br$/i.test(file)) content = zlib.brotliDecompressSync(bytes, { maxOutputLength: MAX_EXPANDED });
    else if (/\.gz$/i.test(file)) content = zlib.gunzipSync(bytes, { maxOutputLength: MAX_EXPANDED });
    else if (/\.(?:zip|7z|rar|tar|tgz)$/i.test(file)) return ['archive-requires-unpacked-review'];
  } catch (_) { return ['compressed-content-unreadable-or-too-large']; }
  if (content.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04]))) return ['archive-requires-unpacked-review'];
  const text = content.toString('utf8');
  if (/-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/.test(text) ||
      /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{50,}|AKIA[A-Z0-9]{16}|AIza[0-9A-Za-z_-]{35}|sk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{32,})\b/.test(text) ||
      /https?:\/\/[^\s/"'`<>:]+:[^\s/@"'`<>]+@/i.test(text)) issues.push('secret-marker');
  const jsonFile = /\.json(?:\.br|\.gz)?$/i.test(file);
  if (jsonFile || /^[\s\uFEFF]*[\[{]/.test(text)) {
    try {
      const document = parseJson(text);
      const dependencyMaps = new WeakSet();
      if (/(?:^|\/)package-lock\.json$/.test(file) && [2, 3].includes(document.lockfileVersion) && document.packages) {
        for (const pkg of Object.values(document.packages)) {
          for (const field of ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies']) {
            if (pkg?.[field] && typeof pkg[field] === 'object') dependencyMaps.add(pkg[field]);
          }
        }
      }
      const walk = value => {
        if (!value || typeof value !== 'object') return;
        if (value.kty && typeof value.d === 'string' && value.d) issues.push('credential-field');
        for (const [key, child] of Object.entries(value)) {
          const npmCookiePackage = key === 'cookie' && dependencyMaps.has(value);
          if (!npmCookiePackage && /^(?:privateKey|clientSecret|refreshToken|accessToken|sessionId|cookie)$/i.test(key) && typeof child === 'string' && child.trim()) issues.push('credential-field');
          if (child && typeof child === 'object') walk(child);
        }
      };
      walk(document);
    } catch (_) { if (jsonFile) issues.push('invalid-json'); }
  }
  if (/\.(?:rom|kick|adf|adz|hdf|hdz|dms|ipf|iso|pdf|docx?|rtf|odt)$/i.test(file)) issues.push('restricted-container');
  return [...new Set(issues)];
}

function resolveReference(base, reference) {
  if (typeof reference !== 'string' || !reference || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(reference)) return null;
  const raw = reference.split(/[?#]/)[0];
  if (!raw || /[{}<>]/.test(raw) || /^(?:\/api\/|\/terning\.html|\/healthz)/.test(raw)) return null;
  let decoded;
  try { decoded = decodeURIComponent(raw); } catch (_) { fail('INVALID_REFERENCE', base); }
  if (decoded.includes('\\') || decoded.includes('\0')) fail('INVALID_REFERENCE', base);
  const resolved = decoded.startsWith('/') ? path.posix.normalize(LEGACY + decoded.slice(1)) : path.posix.normalize(path.posix.dirname(base) + '/' + decoded);
  if (!safePath(resolved) || !resolved.startsWith(LEGACY)) fail('REFERENCE_ESCAPE', base);
  return resolved;
}

function formIndexEntries(doc, file) {
  const entries = [];
  for (const role of ['GM', 'Player']) {
    const group = doc[role];
    if (!group) { if (doc.defined) fail('INVALID_FORM_INDEX', file + ': ' + role); else continue; }
    if (!Array.isArray(group.subsystem)) fail('INVALID_FORM_INDEX', file);
    for (const system of group.subsystem) {
      const subsystem = group[system];
      if (!subsystem || !Array.isArray(subsystem.Brances)) fail('INVALID_FORM_INDEX', file);
      for (const branch of subsystem.Brances) {
        const branchData = subsystem[branch];
        if (!branchData || !Array.isArray(branchData.versions)) fail('INVALID_FORM_INDEX', file);
        for (const version of branchData.versions) {
          const item = branchData[version];
          if (!item || typeof item.url !== 'string') fail('INVALID_FORM_INDEX', file + ': missing version ' + version);
          const target = resolveReference(LEGACY + 'index_rp.html', item.url);
          if (!target) fail('INVALID_FORM_INDEX', file + ': local form URL required');
          entries.push({ role, system, branch, version, item, target });
        }
      }
    }
  }
  return entries;
}

function walkFiles(root) {
  const result = [];
  function walk(dir, relative = '') {
    for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name, 'en'))) {
      const name = relative + e.name;
      if (e.isSymbolicLink()) fail('SYMLINK', name);
      if (e.isDirectory()) { if (name !== '.git') walk(path.join(dir, e.name), name + '/'); }
      else if (e.isFile()) result.push(name);
      else fail('SPECIAL_FILE', name);
    }
  }
  walk(root); return result.sort();
}
function referenceIssues(root, files) {
  const known = new Set(files), issues = [];
  for (const file of files) {
    if (file === 'README.md' || (file.startsWith('docs/') && file.endsWith('.md'))) {
      const text = fs.readFileSync(path.join(root, file), 'utf8');
      for (const match of text.matchAll(/\[[^\]\n]*\]\(([^)\s]+)\)/g)) {
        const reference = match[1];
        if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(reference)) continue;
        let target;
        try { target = path.posix.normalize(path.posix.dirname(file) + '/' + decodeURIComponent(reference.split(/[?#]/)[0])); }
        catch (_) { target = ''; }
        if (!safePath(target) || !known.has(target)) issues.push({ file, reference, reason: 'missing-installation-document' });
      }
      continue;
    }
    if (!file.startsWith(LEGACY)) continue;
    const refs = [];
    const formIndex = /^packages\/server\/legacy\/sheet\/\d+\/releases\.txt$/.test(file);
    const text = /\.(?:html?|css|json)$/i.test(file) || formIndex ? fs.readFileSync(path.join(root, file), 'utf8') : '';
    if (/\.html?$/i.test(file)) for (const m of text.matchAll(/<(?:script|link|img|source)\b[^>]*?\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)) refs.push(m[1]);
    if (/\.html?$/i.test(file)) for (const m of text.matchAll(/<a\b[^>]*?\bhref\s*=\s*["']([^"']+)["']/gi)) {
      if (/\.(?:html?|js|css|json|txt|ztxt|zall|png|jpe?g|gif|svg|ico|pdf)(?:[?#]|$)/i.test(m[1])) refs.push(m[1]);
    }
    if (formIndex) {
      const doc = parseJson(text);
      refs.push(...formIndexEntries(doc, file).map(entry => ({ base: LEGACY + 'index_rp.html', ref: entry.item.url })));
    }
    if (/\.css$/i.test(file)) for (const m of text.matchAll(/url\(\s*["']?([^\s)'";]+)["']?\s*\)/gi)) refs.push(m[1]);
    if (/\.json$/i.test(file)) {
      const doc = parseJson(text);
      const base = file.startsWith(DESKTOP + 'test-apps/') ? DESKTOP + 'index.html' : file;
      function visit(value, packageBase) {
        if (!value || typeof value !== 'object') return;
        if (value.baseUrl) packageBase = resolveReference(base, value.baseUrl + '/.base');
        for (const [key, child] of Object.entries(value)) {
          if (['manifestUrl', 'icon', 'url', 'backgroundImage', 'favicon', 'startIcon', 'splashImage', 'systemIcon'].includes(key) && typeof child === 'string') refs.push({ base, ref: child });
          else if (['files', 'enabledManifestUrls', 'requiredManifestUrls'].includes(key) && Array.isArray(child)) refs.push(...child.filter(v => typeof v === 'string').map(ref => ({ base: packageBase || base, ref })));
          if (child && typeof child === 'object') visit(child, packageBase);
        }
      }
      if (doc.type === 'room' || Array.isArray(doc.apps) ||
          (doc.url && (doc.permissions || doc.package || doc.files || doc.security || doc.id))) visit(doc);
    }
    for (const ref of refs) {
      const target = resolveReference(typeof ref === 'string' ? file : ref.base, typeof ref === 'string' ? ref : ref.ref);
      if (target && !known.has(target) && !known.has(target.replace(/\/$/, '') + '/index.html')) issues.push({ file, reference: ref, reason: 'missing-local-resource' });
    }
  }
  return issues;
}

function checkPublicText(file, text) {
  // The TypeScript library documentation links to ISO 4217, not a home directory.
  if (file.startsWith(LEGACY + 'apps/vellum-editor/vendor/monaco/'))
    text = text.replace(/http:\/\/www\.currency-iso\.org\/en\/home\/tables\/table-a1\.html/g, '');
  const localPath = /\b[a-z]:[\\/]+(?:users|code|pwa|tsim|dev|projects|workspaces?)[\\/]+|\/(?:home|Users)\/[^/\s]+\//i;
  const internal = /\b(?:windows\s+(?:vm|virtual machine)|vm(?:ware)|private[- ](?:candidate|development|source|repository)|omitted\s+optional\s+components|(?:production|experiment|source)Commit|policy(?:Hash))\b/i;
  const editorial = /(?:optional\s+.{1,60}(?:sheets|wizards).{0,60}not included|private\s+.{1,30}(?:campaign|monster|mutation) packs|private backup\s+repository|on one\s+windows|^\.(?:claude|codex)\/$|loop\d+_debug|[\w-]+-night-results)/im;
  if (localPath.test(text) || internal.test(text) || editorial.test(text)) fail('LOCAL_CONTEXT', file);
}

function verifyCandidate(root) {
  root = fs.realpathSync(root);
  const manifest = parseJson(fs.readFileSync(path.join(root, MANIFEST_PATH), 'utf8'));
  const publicSnapshot = manifest.visibility === 'public' && manifest.distribution === 'public-preview';
  const fields = ['schema', 'profiles', 'components', 'visibility', 'distribution', 'versions', 'files'];
  if (!publicSnapshot || manifest.schema !== 'vellumos-release-v1' ||
      Object.keys(manifest).length !== fields.length || !fields.every(k => Object.hasOwn(manifest, k)))
    fail('INVALID_MANIFEST', MANIFEST_PATH);
  checkPublicText(MANIFEST_PATH, JSON.stringify(manifest));
  const files = walkFiles(root).filter(f => f !== MANIFEST_PATH);
  const expected = Object.keys(manifest.files).sort();
  if (JSON.stringify(files) !== JSON.stringify(expected)) fail('FILE_SET_MISMATCH', 'Unexpected or missing files.');
  for (const file of files) {
    if (forbiddenPath(file)) fail('PRIVATE_PATH', file);
    const content = fs.readFileSync(path.join(root, file));
    if (manifest.distribution === 'public-preview') {
      if (/^(?:release\/[^/]+\.json|scripts\/.*(?:-audit|-ab-control)\.)/i.test(file)) fail('INTERNAL_TOOL', file);
      if (/\.(?:md|txt|yml|yaml|json|cmd|ps1|html|cjs|mjs|ts|js|gitignore)$/i.test(file))
        checkPublicText(file, content.toString('utf8'));
      if (file === 'package.json') {
        for (const command of Object.values(parseJson(content).scripts)) {
          for (const match of command.matchAll(/\bscripts\/[\w./-]+/g))
            if (!Object.hasOwn(manifest.files, match[0])) fail('MISSING_SCRIPT', match[0]);
        }
      }
    }
    if (content.length > MAX_BLOB || sha256(content) !== manifest.files[file]) fail('HASH_MISMATCH', file);
    const issues = inspectContent(file, content);
    if (issues.length) fail('UNSAFE_CONTENT', file + ': ' + issues.join(','));
  }
  const issues = referenceIssues(root, files);
  if (issues.length) fail('MISSING_RESOURCES', json(issues.slice(0, 30)));
  if (manifest.distribution === 'public-preview' && files.includes(LEGACY + 'apps/catalog.json')) {
    const approved = manifest.components.filter(c => c.startsWith('app:')).map(c => '/apps/' + c.slice(4) + '/manifest.json').sort();
    for (const catalog of [LEGACY + 'apps/catalog.json', DESKTOP + 'test-apps/app-store-catalog.json']) {
      const entries = parseJson(fs.readFileSync(path.join(root, catalog))).apps;
      if (approved.length !== 18 || JSON.stringify(approved) !== JSON.stringify(entries.map(a => a.manifestUrl).sort()))
        fail('INVALID_PREVIEW_CATALOG', catalog);
    }
  }
  if (fs.existsSync(path.join(root, DESKTOP, 'index.html'))) {
    const generator = path.join(root, 'scripts/generate-vellumos-build.cjs');
    if (!fs.existsSync(generator)) fail('MISSING_BUILD_CHECK', generator);
    execFileSync(process.execPath, [generator, '--check'], { cwd: root, stdio: 'pipe', windowsHide: true });
  }
  return { status: 'passed', files: files.length };
}

module.exports = { DESKTOP, sha256, referenceIssues, verifyCandidate, checkPublicText };
