# Contributing to VellumOS

Read [Windows setup](docs/vellumos-install-windows.md) and [Security](SECURITY.md).
For an SDK example, see [App development](docs/app-development.md).
For coding assistants, start with [AGENTS.md](AGENTS.md) and the
[app walkthrough](docs/ai-app-development.md).
Use a separate installation, test accounts and synthetic files only.
Verify the untouched checkout with npm run public:check before installing.
Run npm ci, npm run vellumos:build, npm run build, npm run test:release and npm test before submitting.
CI builds proposed changes. Release and Extended tests require an unmodified, verified snapshot.
Send a focused change with a regression test. Do not regenerate the release manifest;
maintainers apply accepted changes to the source and re-export a verified snapshot.
Never include runtime settings, credentials, logs, campaigns or personal data.
