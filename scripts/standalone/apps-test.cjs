const {chromium}=require('playwright');
const server=require('./serve.cjs');
const assert=require('node:assert/strict');
const ids=['vellum-iptv','dragon-32','vellum-amiga','dos-machine'];
server.listen(0,'127.0.0.1',async()=>{
  let browser;
  try{
    browser=await chromium.launch();
    const root=process.env.PAGES_TEST_URL||'http://127.0.0.1:'+server.address().port+'/VellumOS/';
    const url=root+'desktop/';
    const page=await browser.newPage({viewport:{width:1500,height:940},serviceWorkers:'block'});
    page.setDefaultTimeout(60000);
    page.on('console',m=>{if(m.type()==='error')console.log('browser:',m.text().slice(0,140))});
    const errors=[];
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
    page.on('response',r=>{if(r.status()>=400)console.error(r.status(),r.url().slice(0,110))});
    await page.route('**/*',route=>{
      const req=route.request().url();
      if(req.startsWith(root)||!req.startsWith('http'))return route.continue();
      if(req.includes('Free-TV/IPTV'))return route.fulfill({contentType:'text/plain',headers:{'access-control-allow-origin':'*'},body:'#EXTM3U\n#EXTINF:-1,Local test channel\nhttps://example.org/test.m3u8\n'});
      console.log('External request',new URL(req).origin);return route.abort();
    });
    await page.goto(url);
    await page.locator('#notepadTextarea_1').waitFor();
    await page.click('.start-button');
    await page.click('[data-local-menu="App Store"]');
    for(const id of ids){
      const row=page.locator('#asAppList [data-manifest-url="apps/'+id+'/manifest.json"]');
      await row.click();
      await page.getByText('Install and Allow',{exact:true}).click();
      await page.waitForFunction(id=>getInstalledApps().some(a=>a.url.includes('/'+id+'/')),id);
      console.log('installed',id);
    }
    await page.click('#closeAppStore');
    for(const id of ids){
      await page.evaluate(id=>{launchInstalledApp(getInstalledApps().find(a=>a.url.includes('/'+id+'/')).id)},id);
      const frame=page.frameLocator('iframe[src*="/'+id+'/index.html"]');
      await frame.locator('body').waitFor();
      if(id==='vellum-iptv')await frame.locator('#channelList').getByText('Local test channel',{exact:true}).first().waitFor();
      if(id==='dragon-32')await frame.getByText('ROM required before boot.',{exact:true}).first().waitFor();
      if(id==='vellum-amiga')await frame.locator('#romStatusText').filter({hasText:'No ROM selected'}).waitFor();
      if(id==='dos-machine'){
        await frame.locator('#logOutput').filter({hasText:'Machine booted in'}).waitFor({state:'attached'});
        await frame.locator('canvas.emulator-canvas').waitFor();
      }
      console.log('PASS',id);
    }
    const dragon=page.frames().find(f=>f.url().includes('/dragon-32/index.html'));
    await dragon.evaluate(async()=>{
      const canvas=document.createElement('canvas');
      document.body.append(canvas);
      const runtime=new Dragon32Runtime(canvas,document.body,{});
      await runtime.boot(new Uint8Array(16384));
    });
    console.log('PASS XRoar init');
    const amiga=page.frames().find(f=>f.url().includes('/vellum-amiga/index.html'));
    await amiga.evaluate(()=>{
      const mount=document.createElement('div');
      document.body.append(mount);
      window.testRuntime=new AmigaRuntime(mount,{});
      return testRuntime.boot({useAros:false,romBytes:new Uint8Array(524288)});
    });
    await amiga.waitForFunction(()=>testRuntime.bootAccepted);
    console.log('PASS vAmiga init');
    assert.deepEqual(errors,[]);
  }catch(e){console.error(e);process.exitCode=1}
  finally{await browser?.close();server.close()}
});
