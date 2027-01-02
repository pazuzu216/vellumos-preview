'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const server = require('./serve.cjs');

server.listen(0, '127.0.0.1', async () => {
  let browser;
  try {
    browser = await chromium.launch();
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('websocket', socket => errors.push(socket.url()));
    await page.goto('http://127.0.0.1:' + server.address().port + '/VellumOS/desktop/');
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await page.locator('#notepadTextarea_1').waitFor();
    await page.click('.start-button');
    await page.click('[data-local-menu="App Store"]');
    await page.click('[data-action="store-install"][data-manifest-url="apps/app-template/manifest.json"]');
    await page.getByRole('button', { name: 'Install and Allow', disabled: false }).click();
    await page.waitForFunction(() => getInstalledApps().some(app => app.name === 'Pocket List'));
    await page.click('#closeAppStore');
    await page.evaluate(() => { launchInstalledApp(getInstalledApps().find(app => app.name === 'Pocket List').id); });
    const app = page.frameLocator('iframe[src*="/app-template/index.html"]');
    await app.getByLabel('New task').fill('Test <b>text</b>');
    await app.getByRole('button', { name: 'Add' }).click();
    await app.getByText('1 remaining').waitFor();
    await app.getByRole('checkbox').check();
    await app.getByText('0 remaining').waitFor();
    await page.context().setOffline(true);
    const frame = page.frames().find(f => f.url().includes('/app-template/index.html'));
    await frame.evaluate(() => location.reload());
    await app.getByText('Test <b>text</b>', { exact: true }).waitFor();
    assert.ok(await app.getByRole('checkbox').isChecked());
    await app.getByText('Remove').click();
    await app.getByText('No tasks').waitFor();
    assert.deepEqual(errors, []);
    console.log('PASS Pocket List: install, edit, offline reload and removal');
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    await browser?.close();
    server.close();
  }
});
