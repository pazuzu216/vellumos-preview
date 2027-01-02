# Working on VellumOS apps

Use this file for Codex, Claude Code and other coding assistants. Read
[Contributing](CONTRIBUTING.md), [the app guide](docs/ai-app-development.md)
and [the SDK reference](docs/sdk-reference.md) before changing an app.

## Scope

- Work in a separate checkout with synthetic files and test accounts. Run
  `npm run public:check` once on a pristine checkout before installation.
  It verifies the exported snapshot, not a working tree with edits.
- For a new app, start in `examples/<unique-kebab-case-id>/` using
  `examples/app-template/`. Keep the original example and its tests working.
  Edit source, never generated files under `dist/`.
- Default to a local preview. Do not change release checks, public catalogs,
  production settings, account data, existing apps or deployment workflows
  just to try an app. Do not push, publish or restart a service without a request.
  Contributors must leave `vellumos-release.json` to maintainers.
- Keep names, copy, artwork, fonts and data redistributable. Document dependencies
  and credits. Never commit credentials, real campaign material, logs or host paths.

## App contract

- Use one `CocAppSDK` instance per frame. The example build supplies the
  Player Rolls SDK locally. Check the actual SDK and host handler before
  relying on a method. Do not read the parent DOM or invent message types.
- Declare only required permissions. Treat file contents and incoming messages
  as untrusted. Use textContent for user text. Never infer authority from a
  display name. Keep GM and global administrator roles separate.
- Use relative URLs and local assets. Keep edits recoverable on a failed write.
  Do not overwrite data after a failed read. Clean up timers and subscriptions.
- Keep controls usable in a small window, with touch and keyboard. Avoid
  native form submission: app frames may be sandboxed without forms.

## Verification

- Build with `npm run build:example -- <id>`, then `npm run preview:standalone`.
  Install through Start > App Store. Check permission denial, reload, offline
  use, resizing and another app running alongside it.
- `npm run test:example` targets Pocket List only. Build that example with
  `npm run build:example` first. Add a separate regression test for a new app.
- For server features, test authorized and unauthorized accounts, reconnect
  and duplicate delivery. A local frame test does not prove multiplayer works.
- Report changed paths, actual commands and results, limitations and required
  permissions. Follow CONTRIBUTING.md for full submission checks.
