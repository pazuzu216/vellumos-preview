# Build a VellumOS app with Codex or Claude Code

Start with a working app, then ask the assistant to change one behavior at
a time. This walkthrough builds a local desktop with an installable app.
You do not need a TSim account, GitHub token or public deployment.

## Choose the right starting point

| Goal | Start here | What you can test |
| --- | --- | --- |
| See a single SDK call | [Counter](app-development.md#try-the-example) | Local frame, title and theme, no install |
| Make a personal tool | [Pocket List](../examples/app-template/README.md) | Real App Store, host storage, offline reload |
| Read or save files | [Calc](../packages/server/legacy/apps/vellum-calc/app.js) | File dialogs, local documents, cancellation |
| Use a TSim game service | [Player Rolls](../packages/server/legacy/apps/player-rolls/index.html) | Rolls and game events with a server |
| Coordinate multiple players | [Video Sync](../packages/server/legacy/apps/vellum-video-sync/sync-session.js) | Session identity, timing, reconnect and delivery |

## 1. Open a clean workspace

Install Git, Node.js with npm, curl and tar. The CI build uses Node 22.24.0.
The first build downloads runtime files and Playwright needs Chromium.
Use a new folder, not a running installation. Run these commands one
line at a time in a terminal, or ask your coding assistant to run them.

```sh
git clone https://github.com/pazuzu216/VellumOS.git
cd VellumOS
npm run public:check
git switch -c app/kanban-board
npm ci
npm ci --prefix scripts/standalone --omit=optional --ignore-scripts
npx playwright install chromium
```

If the snapshot check fails on a fresh clone, stop and inspect the reported
file before editing. Once you install dependencies or edit source, the
checkout no longer matches the release snapshot. Do not regenerate the
release manifest to make that check pass.

Open the **repository root** in Codex or Claude Code. Ask it to read
[AGENTS.md](../AGENTS.md) and the [SDK reference](sdk-reference.md).
Claude Code also has a [CLAUDE.md](../CLAUDE.md) entry point. Give the
assistant sample data, not your server password or real user files.

## 2. Try the template first

```sh
npm run build:example
npm run test:example
npm run preview:standalone
```

The test opens Chromium and runs without the preview server. The last
command starts a local server and stays running. Open the
[desktop](http://127.0.0.1:4175/VellumOS/desktop/) in a disposable browser
profile. Choose **Start > App Store**, find **Pocket List**, and install it.
Approve storage, launch the app, add a task and check it off. Close and
reopen the app. The checkmark should remain. Stop the server with Ctrl+C.

The example build includes only one development app in addition to the
normal catalog. It does not change GitHub Pages or the server catalog.
The app runs inside the desktop. Opening its source HTML directly will
not provide its SDK or a host.

## 3. Describe your app

Give the assistant a name, the user's main task, what should be saved and
what should happen offline. Here is a complete first request:

> Read AGENTS.md and docs/sdk-reference.md. Copy examples/app-template
> to examples/kanban-board without editing the original. Build a Kanban
> Board with To do, Doing and Done columns. Let me create, rename, move
> and remove cards using buttons as well as drag and drop. Keep a single
> column usable at 320 pixels. Use only the storage permission, a versioned
> key and relative assets. Preserve edits when saving fails. Do not contact
> a server, change public catalogs or publish. Build with npm run
> build:example -- kanban-board and test the actual App Store installation
> in Chromium. Report the files changed and what you verified.

The folder name becomes the URL identifier. Use a unique lowercase name
starting with a letter, with digits and hyphens allowed. Use a distinct
display name too. Keep the ID stable after people start saving data.

| File in your app folder | What to change |
| --- | --- |
| [manifest.json](../examples/app-template/manifest.json) | Name, version, description, permissions and window sizes |
| [index.html](../examples/app-template/index.html) | Title, accessible controls and relative script paths |
| [app.js](../examples/app-template/app.js) | State, events, storage and errors |
| [style.css](../examples/app-template/style.css) | Layout for narrow and wide windows |
| [icon.svg](../examples/app-template/icon.svg) | Your own artwork |
| README.md | Purpose, permissions, limits, dependency credits and tests |

The example builder requires `./index.html` and `./icon.svg`. It supplies
`./coc-app-sdk.js` from Player Rolls. Do not put a different SDK, secrets,
dependency folders or local data in the example. The builder copies the
whole app directory and includes its files in the offline cache.

## 4. Verify your own app

```sh
npm run build:example -- kanban-board
npm run preview:standalone
```

Return to the local desktop. If an earlier version appears, close all
preview tabs and reopen the desktop to let the service worker update.
Use a fresh browser profile to verify first install. Do not clear a
profile that holds work you need. Rebuild after source changes.

> Add a separate Playwright test based on scripts/standalone/template-test.cjs.
> Target apps/kanban-board/manifest.json and the new app's actual controls.
> Install, add two cards, move one, reload offline and verify both titles
> and columns. Check a narrow window, empty input, storage denial and
> HTML-like text. Run the test and show the first failing action if any.
> Keep the original Pocket List test intact.

The [template test](../scripts/standalone/template-test.cjs) is specific to
Pocket List. It will not validate a different app. Run your new test with
Node against the matching build. Run `npm run build:standalone` to restore
the normal output without the example. Never edit `dist/VellumOS/` by hand.

## 5. Add TSim only when needed

For files, try this follow-up:

> Add JSON import and export via the host file dialog. Check the actual
> permission mapping. Validate schema, types and size before replacing
> state. Cancel must leave the board unchanged. Test a round trip and a
> damaged file.

For a multiplayer version:

> Inspect Video Sync's host bridge and the server app message registry.
> Propose the smallest room-scoped protocol for a shared board. Identify
> who may edit, how messages are authorized, how duplicates are handled
> and how a late joiner recovers state. Keep local mode independent.
> Show the design before changing the server.

Use a separate [test installation](vellumos-install-windows.md). A hosted
app normally lives under `packages/server/legacy/apps/<id>/`. Include its
SDK explicitly and use relative URLs. Register it in a development copy
of the [server catalog](../packages/server/legacy/apps/catalog.json) and
[desktop catalog](../packages/server/legacy/sheet/4/coc/225/test-apps/app-store-catalog.json)
with matching versions, paths and deployment profiles. Use `["vtt"]` for
game-only apps. Rebuild the desktop and server. Use two test accounts in
different browser profiles and check reconnect, denied actions and a
second room. Browser tabs alone do not prove server synchronization.

## 6. Share the result

For a first contribution, submit the example folder, its test and a short
description of permissions, licenses and limitations. Keep public catalog
and release changes separate for maintainer review. Follow
[Contributing](../CONTRIBUTING.md). An accepted server app does not
automatically appear on Pages: that build has its own
[static catalog](../scripts/standalone/build.cjs) and offline tests.
Never publish user data, API keys or assets you cannot redistribute.
