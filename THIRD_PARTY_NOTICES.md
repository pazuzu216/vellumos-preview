# Third-Party Notices

This inventory supplements the license files shipped with VellumOS and its dependencies.

## Included Vendored Components

Vellum Video Sync includes hls.js 1.6.16, distributed under Apache-2.0.
See [hls.js license](packages/server/legacy/apps/vellum-video-sync/vendor/hls/hls.LICENSE).

Under `packages/server/legacy/apps/`, VellumOS Calc includes HyperFormula
(GPL v3 option, `vellum-calc/vendor/hyperformula/LICENSE.txt`). Calc and
Editor include fflate (MIT; each has a `vendor/fflate/LICENSE`).
VellumOS Editor includes Monaco Editor and its dependency notices in
`vellum-editor/vendor/monaco/LICENSE` and `ThirdPartyNotices.txt`.
The English and Norwegian spelling and synonym datasets, their versions,
sources, modifications and license files are listed in
[`NOTICE.txt`](packages/server/legacy/apps/vellum-editor/assets/dictionaries/NOTICE.txt).

This inventory covers files distributed in the preview, including bundled
code. Packages installed separately by npm retain the license files in
their own archives. A dependency listed in the lockfile is not necessarily
embedded in this checkout.

### brotli-wasm

- Locations: `packages/server/legacy/brotli_wasm*` and the corresponding files
  in `packages/server/legacy/sheet/4/coc/225/`.
- The JavaScript and WASM bytes match the installed, locked `brotli-wasm` 3.0.1
  `pkg.web` files. The lockfile declares Apache-2.0.
- Preserve the upstream license in `release/notices/brotli-wasm-LICENSE.txt`.

### WebAssembly dependency notices

[Rust package notices](release/notices/wasm-dependencies.txt) cover the
upstream lockfiles for brotli-wasm 3.0.1 and the X-Wing module embedded in
the chat worker. The inventory includes optional and build-time dependencies.
It does not claim to reconstruct the exact linked contents of either binary.
The Argon2 bundle has separate notices below.

### hash-wasm Argon2

- Location: `packages/server/legacy/sheet/4/coc/225/js/lib/argon2.umd.min.js`.
- The bytes match hash-wasm 4.11.0's npm distribution; archive integrity was
  checked. Its source commit is `5cba4a8b1be179924bd49c9104e3ffd09368ef00`.
- Preserve `release/notices/hash-wasm-4.11.0-LICENSE.txt` and
  `release/notices/hash-wasm-4.11.0-NOTICE.md`, including Go crypto and BLAKE2
  attributions and their accompanying license texts.

### Legacy Terminal Libraries

- Both `packages/server/legacy/RPmain.js` and `SLmain.js` contain probability
  functions credited to Steven Whitney (2008), starting at `NormalDensityZx`.
  The embedded notices specify GNU GPL version 3. Preserve the notices and
  [GPL text](release/notices/GPL-3.0.txt). Do not treat these as solely
  project-owned code.

- `math.min.js` identifies mathjs 9.2.0. It is a locally bundled variant, not
  claimed to be byte-identical to the upstream browser bundle. Preserve the
  upstream Apache-2.0 license in `release/notices/mathjs-9.2.0-LICENSE.txt`.
  Copyright (C) 2013-2021 Jos de Jong. Retain the [upstream NOTICE](release/notices/mathjs-9.2.0-NOTICE.txt)
  and [reference bundle credits](release/notices/mathjs-dependencies.txt).
  The local file differs even after normalizing whitespace and comments.
  The dependency credits use the upstream 9.2.0 lockfile and original
  browser headers, not a verified bill of materials for the local variant.
- [Inline MIT credits](release/notices/inline-MIT.txt) cover John Resig's
  Array Remove in `token.js` and the separate LZ-String adaptation credited
  to pieroxy in `sheet/4/coc/225/js/modules/sheet-sync.js`.
- `lz-string.min.js` matches the 1.4.4 distribution after removing trailing
  whitespace. Preserve `release/notices/lz-string-1.4.4-LICENSE.txt` (WTFPL v2,
  not the newer package's MIT declaration).
- `excanvas.js` retains its Google 2006 Apache-2.0 notice in the source file.
  An Apache-2.0 license copy is included in `release/notices/`.

### Chat worker

The [worker source](scripts/chat-pq-worker.mjs) is bundled into
`packages/server/legacy/sheet/4/coc/225/js/modules/chat-pq-worker.js`.
The [bundled notices](release/notices/chat-worker-MIT.txt) include the
MIT license texts from the seven packages identified by esbuild. Retain
the inline component notices in the generated worker as well.
The noble-curves code credited inside @hpke/common carries the same
2022 Paul Miller MIT notice as the noble-hashes entry in that file.

After `npm ci` with development dependencies, reproduce the bundle
outside the verified tree from the repository root in PowerShell:

```powershell
npm exec --offline -- esbuild scripts/chat-pq-worker.mjs --bundle --minify "--outfile=$env:TEMP/vellumos-worker-review.js"
Get-FileHash "$env:TEMP/vellumos-worker-review.js"
```

Compare the SHA-256 with the worker entry in `vellumos-release.json`
(not a checkout with converted line endings). Use an unused output path.

### Arkham Archive icons

The [icon credits](packages/server/legacy/sheet/4/coc/225/icons/arkham-archive/CREDITS.txt)
identify five source pictograms from Game-icons.net under CC BY 3.0:
Envelope and Book cover by Lorc, Pocket watch and Dice 10 by Skoll, and
Rolling dice cup by Delapouite. Keep the credits with the icon pack for
the source links, license and adaptation details.

### Project code in the standalone export

Copyright (c) 2026 Gisle Kirkhaug and contributors.

The project's own code in this standalone distribution is free software:
you may redistribute it and/or modify it under the terms of the GNU
General Public License as published by the Free Software Foundation,
version 3 only (SPDX: `GPL-3.0-only`). It comes without any warranty,
including the implied warranties of merchantability or fitness for a
particular purpose. See [the full license](release/notices/GPL-3.0.txt).

This covers project code in the VellumOS desktop, all ten catalog apps,
their SDK copies, both browser terminals, TSim server, shared modules,
entropy agent, tests, examples and build scripts. Third-party code
retains its own notices and terms, including code embedded in these files.

Permission to include project graphics in this distribution is not a
separate grant to reuse all artwork under GPL. The owner confirmed
distribution of the three Maps JPEG textures. Keep the separate icon credits above.
Do not infer a license for non-code assets
from a package's code license.

## Runtime references

The desktop HTML references jsPDF 2.5.1, html2canvas, Google Fonts and
OpenDyslexic via remote URLs. These links do not supply local copies of
the referenced distributions. Recheck the versions and include their
notices before bundling them locally.

## External Runtime Tools

### Caddy

- Optional reverse proxy, installed separately.
- Upstream: https://github.com/caddyserver/caddy
- License: Apache License 2.0.
- Notes: If a packaged release bundles Caddy, include Caddy's license and notices
  in that release package.

## Arkham Archive Icons

Five pictograms by Lorc, Skoll and Delapouite are used and adapted under
[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The
[pack credits](packages/server/legacy/sheet/4/coc/225/icons/arkham-archive/CREDITS.txt)
identify each work, its author, original URL and modifications.

## npm Dependencies

The Node workspaces use npm packages listed in `package.json`,
`packages/*/package.json`, and `package-lock.json`. Public releases should keep
the lockfile available and preserve npm package license notices. Major direct
dependencies include:

- Express, ws, cors, express-session, multer, bcrypt, memorystore and related
  server packages.
- `mathjs`, `brotli-wasm`, `lz-string`, `monaco-editor`.
- `naudiodon` and its native audio stack for entropy/audio capture.
- TypeScript, Jest with its Jasmine runner, jsdom, node-notifier, Playwright,
  esbuild and lint/build tooling. Preserve upstream notices for notification
  helper binaries supplied by the npm packages as well.

Before publishing a binary/package release, run a license inventory over the
lockfile and include generated notices where required.


