# VellumOS in your browser

[Open the desktop](https://pazuzu216.github.io/VellumOS/desktop/) directly or
visit the [website](https://pazuzu216.github.io/VellumOS/) for installation options.
The browser edition runs locally without an account or a TSim connection.
Use the self-hosted edition for shared rooms, server storage and multiplayer.

## Start with Northwatch

On first launch, Paint opens an editable island illustration and Notepad
opens the session notes. Use the taskbar to switch between windows on a
phone. **Start > Local desktop > Restore example desktop** opens new copies of
both examples. It does not reset the map.

Open **Start > App Store** to launch built-in tools or install an app.

- Use **VellumOS Calc** for ODS and CSV spreadsheets, **VellumOS Editor**
  for code and documents, and **Scratchpad** for a quick note.
- **Vellum Nebula** and **Vellum Shader Lab** render animated scenes.
  Some effects require WebGL2. Choose **Animate** to start.
- **Sheet Designer** creates custom layouts from a reference image.
  Use **Export JSON** to keep a copy.
- **Initiative Tracker** stores a local encounter. Add names and scores,
  choose the order, then use **Start** and **Next turn**. Select a name
  to change the active participant. Equal scores keep their original order.
- **Vellum Video Sync** plays local files. Open the same file in two tabs
  in one browser profile, choose **Lead** in one and **Follow** in the other.
  Matching uses the file name and size. The video stays on your device.
  For separate computers, use the TSim edition with a GM and a shared
  video URL such as `/~user/movie.mp4` accessible to all players.
- **Local Dice Roller** accepts expressions such as `2d6+3`. **Skokk RPG**
  is a Norwegian T12 sheet with a journal and inventory. Both roll locally,
  without server verification, shared history or player synchronization.

Install Editor and Skokk while online. Their larger files download during
installation. Wait for offline access to be ready before disconnecting.
Export sheets and save documents separately. The desktop backup does not
include app preferences, Scratchpad notes or private app storage.

The audiobook player and DOS Machine use local files. Dragon 32 needs a
16 KiB Dragon 32 BASIC ROM; Amiga needs a Kickstart ROM. Import your own
authorized copies. No ROMs, games or disk images are included.

IPTV downloads a public playlist when launched. Providers must allow direct
HTTPS playback and browser access (CORS). There is no TSim proxy. Source
settings may include credentials; use only trusted sources and do not
share exported settings. Live streams require a connection.

Select **Start > Maps** to explore Northwatch with six tokens. Drag a token to
move it or drag empty ground to pan. Tap **Multi**, tap several tokens,
then choose **Move** and drag one of them. On a keyboard you can also
Ctrl-click to select. Pinch, scroll or use **+** and **-** to zoom.
**Measure** shows distances in squares. Use **Fit** after changing screen
size. **Reset Map** resets the view and positions after confirmation.
The playable map and the drawing in Paint are separate.

## Keep your work

Return in the same browser profile. Data is local to this site and is
not synced between devices. Private browsing, storage limits or clearing
site data can remove your changes. Do not store sensitive data here.

Choose **Backup Settings** in the taskbar tray, then **Download backup**,
or **Start > Local desktop > Back up documents and map** to download a JSON
file. It includes regular files in Documents, Desktop, Pictures, Downloads,
Music and Videos, open notes, Paint canvases and the saved map view and
positions. It is not an encrypted backup or a full desktop image.
**Restore documents and map** puts files in a new folder under Documents
and replaces saved map state. Only restore a file you trust.

## Install and use offline

Stay online for the first load while the browser caches the app. Use the
browser's install or Add to Home Screen option where available. Test by
reopening the desktop offline before relying on it. Reconnect and close
all open VellumOS tabs and windows to allow an update to take effect.

## Run the static build locally

From the project root with Node.js, npm, curl and tar installed, with
network access for the [runtime downloads](../scripts/standalone/SOURCES.md):

```sh
npm ci --prefix scripts/standalone --omit=optional --ignore-scripts
npm run build:standalone
npm run preview:standalone
```

Open [the local preview](http://127.0.0.1:4175/VellumOS/). The build
outputs static files in `dist/VellumOS/`. Opening the HTML from disk
does not provide a service worker. CI tests Chromium, Firefox and WebKit,
including simulated portrait and touch interactions. This does not verify
installation on a physical phone.
