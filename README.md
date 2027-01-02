# VellumOS

**[Try VellumOS in your browser](https://pazuzu216.github.io/VellumOS/desktop/)** | [Website](https://pazuzu216.github.io/VellumOS/) | [Browser edition guide](docs/standalone.md)

No account or server setup needed. Sketch in Paint, edit the session notes
or move tokens in Northwatch with Maps. Changes stay in this browser
profile. Use the self-hosted edition for multiplayer and shared files.

VellumOS is a **self-hosted desktop and app platform** you can run on your
own computer or share with a group. Open it in a browser or install it as
a web app.

Write notes, sketch, read documents and play media with the built-in apps.
You can also [build your own apps](docs/app-development.md) or turn the
desktop into a virtual tabletop for game night.

**[Build an app with Codex or Claude Code](docs/ai-app-development.md)** | [Starter app](examples/app-template/README.md) | [SDK reference](docs/sdk-reference.md)

![VellumOS with a Northwatch island map in Paint and session notes in Notepad against a twilight mountain wallpaper](docs/northwatch-desktop.png)

*Preparing Northwatch in Paint and Notepad.* [Download the Twilight desktop wallpaper](docs/twilight.png).

**[Read the User Guide](docs/guide/README.md)** | [Download PDF](https://github.com/pazuzu216/VellumOS/releases/download/v0.1.0-preview.5/VellumOS-Getting-Started.pdf) | [SHA-256](https://github.com/pazuzu216/VellumOS/releases/download/v0.1.0-preview.5/VellumOS-Getting-Started.pdf.sha256)

## What can you do with it?

The **General** profile gives you the desktop and its everyday tools:

- **Create and capture.** Write notes, sketch in Paint, take screenshots
  and reuse items from the Clipboard Manager.
- **Read, watch and listen.** Open PDFs, browse bookmarked pages, play
  audio and video or listen to audiobooks.
- **Manage your data.** Search for files, copy them between your device
  and the server, configure backups and check storage in the Recovery Center.
- **Organize your work.** Give each project its own room with a saved
  window layout. Choose startup apps, add widgets and customize the taskbar,
  wallpaper and window appearance.
- **Run and build apps.** Browse the App Store, review app permissions
  and inspect running apps in Task Manager. Try the
  [browser SDK example](docs/app-development.md#try-the-example) to see
  how an app interacts with its desktop window.

The **Virtual tabletop (VTT)** profile adds a game lobby, shared maps,
movable tokens, dice rolls and handouts. A game master can send a clue
to one player while everyone else follows the same map. Players can
reopen handouts on their own desktops. Bring your own game materials.

![Northwatch in the GM's map editor with Climb and Perception results in Player Rolls](docs/northwatch-vtt.png)

### Distributed randomness and verifiable dice rolls

**Radio static can contribute to a dice roll.** Tune a radio between
stations and feed its audio into the TSim server's line input. TSim can
mix fluctuations in the sampled signal with randomness from the operating
system. [Set up radio noise and check a roll](docs/radio-noise.md).

TSim can also combine contributions from **multiple computers**. Each
participating entropy agent signs a commitment before revealing its
contribution. Shake to Roll can add motion data from a player's device.

For a roll with a proof, open **Entropy Admin** to inspect the contributing
sources, run the integrity checks again or download the receipt. The receipt
shows whether enough external sources participated or an allowed fallback
was used. A fallback can use software randomness alone. The checks make
changes to recorded contributions detectable; they do not certify the
physical quality of every source.

## Ways to run VellumOS

- **Use it locally:** Run the included **TSim** server on your own computer
  and open VellumOS on that same machine. The default `local` mode needs
  no separate server computer, domain name or public network access.
- **Install the desktop as an app:** Open the player desktop on localhost
  or HTTPS. If your browser offers **Install app**, select it to launch
  VellumOS in its own window. This installs the client, not TSim. Local
  desktop data stays in that browser profile. Shared files, live games
  and other server features still need a connection to TSim.
- **Join a group:** One person hosts TSim. Everyone else opens the player
  address supplied by the host. Guests do not need the server kit.

TSim runs on **Node.js**. Windows is the tested installation path for this
preview. See [Linux from source](#linux-from-source-experimental) for an
untested alternative.

**[Download the Windows kit](https://github.com/pazuzu216/VellumOS/releases/download/v0.1.0-preview.5/VellumOS-Windows-Preview.zip)** ·
[Installation guide in English](docs/vellumos-install-windows.md) ·
[Norsk installasjonsguide (PDF)](https://github.com/pazuzu216/VellumOS/releases/download/v0.1.0-preview.5/VellumOS-Installation-Guide.pdf) ·
[Release notes and checksums](https://github.com/pazuzu216/VellumOS/releases/tag/v0.1.0-preview.5)

## Install on Windows

The current release is a **preview for local testing**. The Windows kit
builds the server from source. It is not a standalone executable.

**Before you start:** Use Windows 10 or 11 x64 with at least 3 GiB free,
internet access, Git, Node.js 22 x64, npm 10.8.1, Python 3 (3.12 recommended)
and Visual Studio 2022 Build Tools. Select **Desktop development with C++**
with MSVC v143 and the Windows 10 or 11 SDK. See the
[tool setup guide](release/windows/READ-ME.txt) for local Node and npm versions.

1. Download **VellumOS-Windows-Preview.zip** above, not GitHub's automatic
   source ZIP. Extract the whole kit to a new folder. Leave the inner ZIP intact.
2. Run `Install.cmd`. Building dependencies can take several minutes. If a
   check fails, fix the reported problem and run the installer again to resume.
3. Choose **1** for VTT or **2** for General. For a first test, choose
   `local`, keep the default ports if available and set a private administrator
   password of at least 12 characters.
4. Run `Start.cmd`. Keep the window open and wait for **READY (local)**.
   Use the addresses printed there if you chose different ports.

## Your first session

1. Open the [administrator page](http://127.0.0.1:8082/) on the server PC.
   Sign in as `SL` with the password you chose and create a regular user.
2. In a separate browser profile, open the [player desktop](http://127.0.0.1:8081/)
   and sign in with the regular account.
3. **General:** Open File Manager, choose **This Device** on the left and
   **Remote** on the right. Select a test file and click **F5 Copy**.
   **VTT:** Open Game Lobby, enter a game name, select **General** as the
   game system and click **Create**. The creator becomes GM of that game,
   not administrator of the server.

The default addresses work only on the server PC. To invite others, stop
the server with **Ctrl+C**, run `Configure.cmd` and choose **Network and ports**.
Use LAN only on a trusted test network, or see the
[HTTPS and Caddy guide](docs/windows-hosting.md). Restart with `Start.cmd`
and share the **player** address, not the administrator address.

Already running an older version? [Back up and upgrade offline](docs/windows-hosting.md)
instead of installing over existing accounts or files.

## Build from source

Skip this section if you used the Windows kit. Start in a fresh checkout
or extract [VellumOS-Source.zip](https://github.com/pazuzu216/VellumOS/releases/download/v0.1.0-preview.5/VellumOS-Source.zip).
Run commands from the directory containing `vellumos-release.json`.

### Linux from source (experimental)

This preview has no Linux installer. The following commands use the
Node.js entry point directly and have **not been verified on Linux**.
Start with Node.js 22, npm 10.8.1, Git, Python 3, Make and a C++ compiler.
Native dependencies such as `naudiodon` may require additional libraries
or a compatible CPU architecture. Run as a regular user, not root.

```sh
node --version
npm --version
npm run public:check &&
  npm ci &&
  npm run build &&
  npm run setup:tsim
```

Choose `local` during setup. Only after setup succeeds, run
`npm run serve:dual` and follow [Your first session](#your-first-session)
on the same computer. Use the same start command on subsequent launches.
This starts TSim directly without the Windows kit's watchdog or managed Caddy.

### Windows from source

Run each command from the repository root in PowerShell. Stop at the
first error. Check the untouched files before installing dependencies.

```powershell
node --version
npm.cmd --version
npm.cmd run public:check
node scripts/vellumos-install-check.cjs
npm.cmd ci
npm.cmd run setup:tsim
npm.cmd run build
node scripts/windows-run.cjs
```

When setup asks for a profile, choose `general` for the desktop and media
apps or `vtt` for tabletop play. Choose the ports and set a new administrator
password. Stop if dependency installation or the build
fails; do not bypass native installation scripts to obtain a successful exit.

With the default ports, open:

- Desktop/login: <http://127.0.0.1:8081/>
- Global administrator: <http://127.0.0.1:8082/>
- Health: <http://127.0.0.1:8081/healthz/deep>

The global administrator login defaults to `SL`. It is distinct from a game's
GM. No existing accounts, campaigns, credentials or user files are supplied.

Keep the server terminal open. Press **Ctrl+C** there to stop this installation
before an update or restart. Do not terminate every Node process on the machine.

Full instructions for ports, private data, HTTPS, updates, backup and removal:
[Windows Installation](docs/vellumos-install-windows.md).

If startup fails, check the preflight output, free ports and disk space, then
inspect the local health response. Do not publish raw server logs. If an update
fails, stop the test instance and restore the previous checkout together with
the matching backup of configuration, data and users. Never overwrite the only
copy of a backup. Preserve the original client browser profiles too: server
backups alone do not restore browser-local app data.

## Configuration And Data

`packages/server/config.json` is created by setup and ignored by Git. Its default
paths are relative to that file: `./legacy`, `./data` and `./users`. They do not
depend on a network drive or the developer's directory layout.

Back up the private configuration, data and user directories outside Git.
Never publish their contents or copy them into a source release.

## Development And Distribution

The project code in this distribution is licensed under [GNU GPL version 3 only](release/notices/GPL-3.0.txt) (`GPL-3.0-only`). Third-party code and artwork have separate notices.

- [Build an app](docs/app-development.md)

- [Contributing](CONTRIBUTING.md)
- [Remote acceptance check](docs/remote-check.md)
- [Security And Vulnerability Reporting](SECURITY.md)
- [License](LICENSE) and [Third-Party Notices](THIRD_PARTY_NOTICES.md)

This repository is a distribution snapshot. Changes are reviewed in the
development source and exported again. Do not copy configuration or runtime
data from another installation into the checkout.
