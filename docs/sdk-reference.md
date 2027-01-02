# VellumOS browser SDK reference

This guide targets the [Player Rolls SDK](../packages/server/legacy/apps/player-rolls/coc-app-sdk.js)
copied by `npm run build:example`. Other apps ship different revisions.
Check the [host implementation](../packages/server/legacy/sheet/4/coc/225/js/ui/window-manager.js)
and [permissions](../packages/server/legacy/sheet/4/coc/225/js/modules/vellum-app-permissions.js)
before adding a capability. A method on the client does not guarantee
that a particular desktop profile or server accepts the request.

## Start here

Load the local SDK before your app, once per frame. The constructor name
is historical. It is also used by ordinary desktop tools.

```html
<script defer src="./coc-app-sdk.js"></script>
<script defer src="./app.js"></script>
```

```js
const sdk = new CocAppSDK();
async function start() {
  await sdk.setTitle('My board');
  const cards = await sdk.storage.get('cards.v1');
  if (cards !== null && !Array.isArray(cards)) throw new Error('Invalid board');
  return cards ?? [];
}
start().then(cards => console.log(cards.length)).catch(error => {
  document.querySelector('output').textContent = error.message;
});
```

Declare `"permissions": ["storage"]` in the manifest for this example.
Opening the app outside a VellumOS frame is not an SDK test.
[See a complete example](../examples/app-template/app.js).

## Window and events

Most requests below return promises. `toast`, `setBadge` and
`window.close` send a message without waiting for an acknowledgment.

| Call | Purpose |
| --- | --- |
| `sdk.setTitle(text)`, `sdk.window.resize(width, height)` | Request a title or window size. The host controls the window. |
| `sdk.window.getInfo()`, `sdk.getWindowAppearance()` | Inspect host window information or appearance. |
| `sdk.getTheme()` | Read the current theme. |
| `sdk.toast(text)`, `sdk.setBadge(count)` | Temporary feedback or unread count. |
| `sdk.notifications.send(title, body, type)` | Request a notification; returns an object with an ID. |
| `sdk.window.close()` | Request close after pending edits are saved. |

Use the same callback when unregistering. `on` returns the SDK instance,
not a cleanup function.

```js
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme === 'light' ? 'light' : 'dark';
}
sdk.on('theme', applyTheme);
sdk.getTheme().then(applyTheme).catch(() => applyTheme('dark'));
window.addEventListener('pagehide', () => sdk.off('theme', applyTheme), { once: true });
```

Other events include `focus`, `blur`, `openFile` (path, name, content and MIME
type), `fileDrop` (files), `message`, `channel`, `shortcut` and `intent`.
Treat payloads as untrusted input. Pause unnecessary work when hidden.

## Storage and files

| Namespace | Calls and results |
| --- | --- |
| `sdk.storage` | `get(key)` returns the value or null. `set(key, value)`, `remove(key)` and `keys()` manage app-scoped state. |
| `sdk.fileDialog` | `open(options)`, `save(content, filename, options)` and `saveToVfs(content, filename, options)` ask the host to show file UI. Check `loaded` or `saved` before updating state. |
| `sdk.vfs` | `list(path)`, `mkdir(path)`, `read(path)` returning data and metadata, `write(path, content, {mimeType})`, `delete(path)`, `quota()`. |
| `sdk.fs` | Separate host file operations: `read(path)`, `write(path, content)`, `list(path)`, `delete(path)`. Do not assume arbitrary machine paths are accessible. |
| `sdk.clipboard` | `read()` and `write(text)`. Handle denial and require an explicit user action. |

Use small, versioned JSON values. The host checks a per-value limit of
1,048,576 string characters after serialization for nonstrings. Store
large documents as files. Do not treat an acknowledgment as a backup.
Serialize writes; if reading fails, do not initialize and save an empty
replacement. Request `vfs` for VFS operations. File dialogs may offer
different destinations depending on permissions and the host.

```js
async function exportBoard(cards) {
  const result = await sdk.fileDialog.save(JSON.stringify(cards), 'cards.json', {
    recentApp: 'kanban-board'
  });
  return result?.saved === true;
}
```

Call from a user action. Report failures and leave the original document
untouched on cancellation. Test the exact destination on the intended profile.

## Local messaging and TSim

- `sdk.ipc.discover()` finds app instances. `sdk.ipc.send(instanceId, payload)`
  targets an instance. `subscribe(channel)`, `publish(channel, data)` and
  `unsubscribe(channel)` on `sdk.ipc` use the host's channels. Listen via
  `sdk.on('channel', callback)`. This is not a multiplayer protocol.
- `sdk.player.getInfo()` includes connection and role information.
  `sdk.character.get()` and `getField(id)` depend on a compatible sheet.
  Never authorize a server action based on a name or a client-side flag.
- `sdk.dice.roll('2d6+3')`, `sdk.dice.history(20)` and
  `sdk.dice.replayHistory()` require a compatible dice host. Do not
  silently substitute local random values for a requested server roll.
- In **this SDK**, `sdk.sync.sendToKeeper(sheetData)` sends a sheet
  without waiting for a reply. There is no general `sdk.sync.publish()`.
  Study [Video Sync's bridge](../packages/server/legacy/apps/vellum-video-sync/host-bridge.js)
  and the [server registry](../packages/server/src/services/appMessageRegistry.ts)
  before designing a new shared session. Validate sender, role, schema,
  recipient and room on the server. Reject stale or duplicate actions.

## Debugging

Requests normally time out after 30 seconds; dice rolls use 180 seconds
and some file dialogs use 300 seconds. Check the returned status as well
as catching errors. After a timeout, confirm the operation did not already
happen before retrying a write or a roll. Test with the real host:
the [counter demo](examples/counter.html) only simulates title and theme.

[Back to the walkthrough](ai-app-development.md)
