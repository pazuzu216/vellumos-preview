# Build a VellumOS app

For a guided first project, see [Build an app with Codex or Claude Code](ai-app-development.md).
The [Pocket List template](../examples/app-template/README.md) installs in a
local App Store. See the [browser SDK reference](sdk-reference.md) for calls and events.

TSim serves the desktop and manages accounts and game sessions.
The desktop hosts app windows in frames. Apps use the browser SDK to
request host actions and listen for events. A game GM is not the global
administrator. Do not infer account permissions from a character name.

## Try the example

Open [the counter demo](examples/counter.html) from a **local checkout**
in a browser. No server or credentials are needed. The example uses the
actual SDK shipped with Player Rolls. A small local frame host implements
only title changes and a theme response. It does not simulate accounts,
storage, app installation, permissions or gameplay.

1. Increment the count and check both the number and the host title.
2. Reset to zero. Reload to discard all state.
3. Read [the app](examples/counter-app.html) alongside the
   [SDK](../packages/server/legacy/apps/player-rolls/coc-app-sdk.js).
   The app calls `sdk.setTitle()`; it does not manipulate the parent DOM.

## From demo to a hosted app

Use a separate development checkout. Start with the
[Player Rolls manifest](../packages/server/legacy/apps/player-rolls/manifest.json)
and [entry page](../packages/server/legacy/apps/player-rolls/index.html).
The manifest describes the entry URL, profile, icon, version, window
size, permissions and package files. Keep the base URL and file list
consistent. Include the SDK locally and update the demo's relative script
path for your package. Do not package the demo host.

Request only the permissions your app needs. The counter needs no dice
or file access. Player Rolls uses the dice permission and listens for
updates on the player-rolls channel. Handle failed requests and avoid
attaching duplicate listeners on reconnect.

The example is not a new catalog entry. Editing an exported snapshot
invalidates its release verification. Submit source changes separately
with tests and asset credits; see [Contributing](../CONTRIBUTING.md).
