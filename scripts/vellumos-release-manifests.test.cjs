'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const r = require('./vellumos-release-lib.cjs');

test('legacy help, icons and browser exceptions are independent of the original host', () => {
  const read = file => fs.readFileSync(path.join(__dirname, '../packages/server/legacy', file), 'latin1');
  for (const file of ['help.html', 'helpSL.html']) {
    assert.doesNotMatch(read(file), /[a-z0-9.-]+\.[a-z]+:8081/i);
  }
  assert.doesNotMatch(read('SLmain.js'), /\/\/https?:\/\/[^\n]*[?&]passord=[^\s&]+/i);
  assert.match(read('lobby.html'), /fallbackFavicon: '\/favicon\.ico'/);
  const browser = read('sheet/4/coc/225/js/ui/window-manager.js');
  const rule = browser.match(/function isWebBrowserDirectFrameUrl\(url\) \{[\s\S]*?\n\}/)[0];
  assert.doesNotMatch(rule, /host(?: === |\.endsWith\()['"][\w.-]+\.[a-z]+['"]/i);
});

test('Windows guide and launcher agree on startup and health URL', () => {
  const read = file => fs.readFileSync(path.join(__dirname,'..',file),'utf8');
  const guide = read('docs/vellumos-install-windows.md');
  assert.doesNotMatch(guide, /serve:dual|start-all\.cmd/);
  assert.match(guide, /node scripts\/windows-run\.cjs/);
  assert.match(read('scripts/windows-run.cjs'), /Health:',player \+ '\/healthz\/deep'/);
});

test('shipped third-party notices retain credits and resolve all local text references', () => {
  const root = path.resolve(__dirname, '..');
  const read = file => fs.readFileSync(path.join(root, file), 'utf8');
  const notices = read('THIRD_PARTY_NOTICES.md');
  for (const [, file] of notices.matchAll(/(?:\]\(|`)(release\/notices\/[^)`]+|packages\/[^)]+\/CREDITS\.txt)(?:\)|`)/g)) {
    assert.ok(read(file).trim(), file);
  }
  const credits = read(r.DESKTOP + 'icons/arkham-archive/CREDITS.txt');
  assert.match(credits, /creativecommons.org\/licenses\/by\/3\.0/);
  for (const artist of ['Lorc', 'Skoll', 'Delapouite']) assert.ok(credits.includes(artist));
  const inline = read('release/notices/inline-MIT.txt');
  for (const name of ['John Resig', 'pieroxy']) assert.ok(inline.includes(name));
  assert.equal(inline.match(/Permission is hereby granted/g)?.length, 2);
  assert.match(read('release/notices/mathjs-9.2.0-NOTICE.txt'), /2013-2021 Jos de Jong/);
  const math = read('release/notices/mathjs-dependencies.txt');
  for (const name of ['complex.js', 'fraction.js', 'decimal.js', 'seedrandom', 'tiny-emitter',
    'typed-function', 'javascript-natural-sort', 'escape-latex']) assert.ok(math.includes(name), name);
  const wasm = read('release/notices/wasm-dependencies.txt');
  const ids = new Set(Array.from(wasm.matchAll(/^\[T(\d+)\]$/gm), m => m[1]));
  const rows = wasm.split(/\r?\n/).filter(line => line.includes(' | '));
  assert.equal(rows.length, 70);
  for (const row of rows) {
    const refs = Array.from(row.matchAll(/\[T(\d+)\]/g), m => m[1]);
    assert.ok(refs.length && refs.every(id => ids.has(id)), row);
  }
});

test('standalone code license matches the owner-approved GPL version and package lock', t => {
  const root = path.resolve(__dirname, '..');
  if (!fs.existsSync(path.join(root, 'vellumos-release.json'))) return t.skip('export only');
  const read = file => fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n');
  assert.equal(read('LICENSE'), read('release/notices/GPL-3.0.txt'));
  const lock = JSON.parse(read('package-lock.json'));
  for (const dir of ['', 'packages/server', 'packages/shared', 'packages/entropy-agent', 'packages/tests']) {
    assert.equal(JSON.parse(read(path.posix.join(dir, 'package.json'))).license, 'GPL-3.0-only');
    assert.equal(lock.packages[dir].license, 'GPL-3.0-only');
  }
});

test('preview excludes development fixtures and keeps active desktop startup assets', t => {
  const root = path.resolve(__dirname, '..');
  if (!fs.existsSync(path.join(root, 'vellumos-release.json'))) return t.skip('export only');
  const files = Object.keys(require('../vellumos-release.json').files);
  const legacy = 'packages/server/legacy/';
  const desktop = legacy + 'sheet/4/coc/225/';
  assert.ok(files.includes(legacy + 'amiga_guru_meditation.gif'));
  assert.ok(files.includes(desktop + 'js/modules/rooms-apps-startup-manifest-fix.js'));
  for (const asset of ['js/rulesets/common.js', 'js/modules/player-rolls.js', 'js/modules/dice-roller.js',
    'js/modules/initiative.js', 'js/modules/handouts.js', 'js/modules/sheet-sync.js', 'js/modules/sheet-designer.js']) {
    assert.ok(files.includes(desktop + asset), asset);
  }
  const index = fs.readFileSync(path.join(root, desktop, 'index.html'), 'utf8');
  assert.doesNotMatch(index, /optional:|id="(?:charCreationWizard|wizardSidebar|sheetContainerFront|sheetContainerMonster)"/);
  const build = fs.readFileSync(path.join(root, desktop, 'js/generated/vellum-build.js'), 'utf8');
  const excluded = /(?:js\/rulesets\/coc-|js\/wizard[_-]|modules\/(?:character-wizard|coc-sheet-help|coc-5e-rules|sheet-generator-5e-1920s)\.js|test-apps\/(?:character|monster)-sheet\/.*\.avif)/;
  for (const entry of [index, build, ...files]) assert.doesNotMatch(entry, excluded);
  for (const file of files.filter(f => f.startsWith(legacy))) {
    assert.doesNotMatch(file, /\/(?:sm_heart\.gif|amiga_guru_mediatation\.gif|(?:compare|extract)_positions\.js|test-[^/]+-storage\.js|tests\/|rooms-apps-startup-(?:checkbox-memory|persist-fix|save-guard)\.js)/);
  }
  const packages = require('../package-lock.json').packages;
  for (const pkg of Object.values(packages)) {
    if (pkg.link) assert.ok(files.includes(pkg.resolved + '/package.json'), pkg.resolved);
  }
});

test('preview retains terminal attribution and the source and notices for the bundled chat worker', t => {
  const root = path.resolve(__dirname, '..');
  if (!fs.existsSync(path.join(root, 'vellumos-release.json'))) return t.skip('export only');
  const files = require('../vellumos-release.json').files;
  const read = file => {
    assert.ok(files[file], file);
    return fs.readFileSync(path.join(root, file), 'utf8');
  };
  for (const terminal of ['RPmain.js', 'SLmain.js']) {
    assert.match(read('packages/server/legacy/' + terminal), /Steven Whitney[\s\S]*GNU General Public License[\s\S]*Version 3/);
  }
  assert.match(read('release/notices/GPL-3.0.txt'), /Version 3/);
  assert.ok(read('scripts/chat-pq-worker.mjs').length);
  const scripts = JSON.parse(read('package.json')).scripts;
  assert.match(scripts['chat:pq-build'], /scripts\/chat-pq-worker\.mjs/);
  assert.match(scripts['vellumos:build'], /npm run chat:pq-build/);
  const notices = read('release/notices/chat-worker-MIT.txt');
  const lock = require('../package-lock.json').packages;
  for (const name of ['@hpke/common', '@hpke/core', '@hpke/hybridkem-x-wing', 'mlkem',
    '@noble/post-quantum', '@noble/post-quantum/node_modules/@noble/hashes', '@rabbit-company/x-wing']) {
    const pkg = lock['node_modules/' + name];
    assert.equal(pkg.license, 'MIT');
    assert.ok(notices.includes(name.split('node_modules/').pop() + ' ' + pkg.version), name);
  }
  assert.equal(notices.match(/Permission is hereby granted/g)?.length, 7);
});

test('preview includes public contribution templates and a self-contained SDK demo', t => {
  const root = path.resolve(__dirname, '..');
  if (!fs.existsSync(path.join(root, 'vellumos-release.json'))) return t.skip('export only');
  const files = Object.keys(require('../vellumos-release.json').files);
  for (const file of ['.github/ISSUE_TEMPLATE/bug.md', '.github/ISSUE_TEMPLATE/feature.md',
    '.github/pull_request_template.md', 'docs/examples/counter.html', 'docs/examples/counter-app.html']) {
    assert.ok(files.includes(file), file);
    const body = fs.readFileSync(path.join(root, file), 'utf8');
    assert.doesNotMatch(body, /github\.com\/[^/\s]+\/tsim\b/i);
    for (const [, src] of body.matchAll(/(?:src\s*=\s*)['"]([^'"]+)['"]/g)) {
      assert.ok(files.includes(path.posix.join(path.posix.dirname(file), src)), src);
    }
  }
});

test('preview catalogs contain all approved apps and only the current VTT inbox', t => {
  const root = path.resolve(__dirname, '..');
  if (!fs.existsSync(path.join(root, 'vellumos-release.json'))) return t.skip('export only');
  const manifest = require('../vellumos-release.json');
  assert.ok(!Object.keys(manifest.files).some(f => f.includes('/bridge-tester')));
  const ids = 'audiobook-player-vellum broadcast connection-diagnostics entropy-admin game-commands keeper-handouts mobile-shake-entropy player-handouts player-rolls ttrpg-map'.split(' ');
  const general = 'audiobook-player-vellum connection-diagnostics vellum-calc vellum-editor graphics-nebula shader-lab isolated-scratchpad sheet-designer dice-roller'.split(' ');
  general.push('initiative-tracker', 'vellum-video-sync');
  ids.push(...general.slice(2), 'hyborisk-t12-sheet');
  for (const file of ['packages/server/legacy/apps/catalog.json', r.DESKTOP + 'test-apps/app-store-catalog.json']) {
    const { apps } = JSON.parse(fs.readFileSync(path.join(root, file)));
    assert.deepEqual(apps.map(a => a.manifestUrl).sort(), ids.map(id => '/apps/' + id + '/manifest.json').sort());
    assert.equal(new Set(apps.map(a => a.name)).size, ids.length);
    for (const app of apps) {
      const info = JSON.parse(fs.readFileSync(path.join(root, 'packages/server/legacy', app.manifestUrl), 'utf8').replace(/^\uFEFF/, ''));
      assert.equal(app.version, info.version);
      if (!general.includes(app.manifestUrl.split('/')[2])) assert.deepEqual(app.deploymentProfiles, ['vtt']);
    }
  }
});

function fixture(t, manifest) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'vellumos-manifest-review-'));
  t.after(() => {
    const target = fs.realpathSync(root);
    assert.equal(path.dirname(target), fs.realpathSync(os.tmpdir()));
    assert.ok(path.basename(target).startsWith('vellumos-manifest-review-'));
    fs.rmSync(target, { recursive: true, force: true });
  });
  const file = r.DESKTOP + 'test-apps/example-manifest.json';
  fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
  fs.writeFileSync(path.join(root, file), JSON.stringify(manifest));
  return { root, file };
}

test('isolated app manifests require their local entrypoint even with nested permissions', t => {
  const f = fixture(t, { id: 'example', name: 'Example', version: '1',
    url: 'example/index.html', security: { tier: 'isolated', permissions: ['graphics.render'] } });
  assert.deepEqual(r.referenceIssues(f.root, [f.file]), [{ file: f.file,
    reference: { base: r.DESKTOP + 'index.html', ref: 'example/index.html' },
    reason: 'missing-local-resource' }]);
});

test('isolated app manifests with a shipped entrypoint retain valid references', t => {
  const f = fixture(t, { id: 'example', name: 'Example', version: '1',
    url: 'example/index.html', security: { tier: 'isolated', permissions: [] } });
  const entry = r.DESKTOP + 'example/index.html';
  fs.mkdirSync(path.dirname(path.join(f.root, entry)), { recursive: true });
  fs.writeFileSync(path.join(f.root, entry), '<!doctype html><title>Example</title>');
  assert.deepEqual(r.referenceIssues(f.root, [f.file, entry]), []);
});

test('demo compatibility manifests belong to the same optional component as their app', () => {
  const file = path.resolve(__dirname, '../release/vellumos-policy.json');
  const policy = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
  const root = path.resolve(__dirname, '..');
  const manifest = policy ? null : JSON.parse(fs.readFileSync(path.join(root, 'vellumos-release.json'), 'utf8'));
  for (const name of ['graphics-nebula', 'shader-lab']) {
    const relative = r.DESKTOP + 'test-apps/' + name + '-manifest.json';
    if (policy) {
      const record = policy.files[relative];
      assert.equal(record.component, 'app:' + name);
      assert.equal(policy.components[record.component].kind, 'optional');
    } else if (!manifest.components.includes('app:' + name)) {
      assert.equal(Object.hasOwn(manifest.files, relative), false);
      assert.equal(fs.existsSync(path.join(root, relative)), false);
      for (const catalog of ['packages/server/legacy/apps/catalog.json', r.DESKTOP + 'test-apps/app-store-catalog.json']) {
        const data = JSON.parse(fs.readFileSync(path.join(root, catalog), 'utf8'));
        assert.equal(data.apps.some(app => app.manifestUrl?.includes('/' + name + '-manifest.json')), false);
      }
    } else {
      assert.ok(manifest.files[relative]);
      assert.ok(fs.existsSync(path.join(root, relative)));
    }
  }
});
