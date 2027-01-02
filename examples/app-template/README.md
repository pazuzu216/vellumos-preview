# Pocket List

A small VellumOS app with a local checklist, one permission (`storage`)
and an offline browser test. Data belongs to the installed app on the host.
The list holds up to 100 short tasks. It is not a shared list or a backup.

Start with the [setup guide](../../docs/ai-app-development.md). From the
repository root, after installing dependencies:

```sh
npm run build:example
npm run test:example
npm run preview:standalone
```

Open [the local desktop](http://127.0.0.1:4175/VellumOS/desktop/), then
**Start > App Store > Pocket List > Install**. Review and grant storage
access. Launch the installed app from the Start menu or App Manager.

The build copies the SDK alongside the app in the output directory.
Opening this source HTML directly is not supported. For a no-install
example see the [counter](../../docs/examples/counter.html).

To make your own app, copy this directory under `examples/`, edit the
manifest, title, code and icon, and replace this README. Build with
`npm run build:example -- your-folder-name`. Keep only public browser
assets here: everything in the folder is copied into the preview.
