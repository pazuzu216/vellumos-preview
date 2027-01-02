const pw=require('playwright'),assert=require('node:assert/strict'),server=require('./serve.cjs');
const name=process.argv[2]||'chromium';
server.listen(0,'127.0.0.1',async()=>{
  let browser;
  try{
    browser=await pw[name].launch();
    const root=process.env.PAGES_TEST_URL||'http://127.0.0.1:'+server.address().port+'/VellumOS/';
    const url=root+'desktop/';
    if(name==='chromium'){
      const site=await browser.newPage({serviceWorkers:'block'});
      await site.goto(root);
      for(const width of [320,390,1366]){
        await site.setViewportSize({width,height:768});
        assert.equal(await site.evaluate(()=>document.documentElement.scrollWidth),width);
        assert.ok(await site.locator('figure img').evaluate(img=>img.naturalWidth>0));
      }
      const manifest=await (await site.request.get(root+'manifest.json')).json();
      assert.equal(new URL(manifest.id,root).href,root);
      assert.equal(new URL(manifest.start_url,root).href,url);
      await site.click('.primary');
      await site.waitForURL(url);
      await site.close();
      await require('./portrait.cjs')(browser,url);
    }
    const context=await browser.newContext({viewport:{width:1366,height:768},hasTouch:true});
    let page=await context.newPage();
    page.setDefaultTimeout(process.env.PAGES_TEST_URL?90000:16000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('websocket',s=>errors.push(s.url()));
    page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(root))errors.push(r.url().slice(0,100))});
    page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url().slice(0,100))});
    await context.addInitScript(()=>{if(window!==top)return;window.testStorage=localStorage});
    if(name==='chromium')await page.addInitScript(()=>{
      if(window!==top)return;
      const sw=navigator.serviceWorker;
      const register=sw.register.bind(sw);
      sw.register=()=>new Promise((resolve,reject)=>{
        window.failRegistration=()=>{
          sw.register=register;
          reject(Error('Simulated registration failure'));
        };
      });
    });
    await page.addInitScript(()=>localStorage.setItem('tracker-test','safe'));
    await page.goto(url);
    await page.waitForFunction(()=>document.querySelector('#notepadTextarea_1')?.value.includes('NORTHWATCH'));
    if(name==='chromium'){
      await page.waitForFunction(()=>window.failRegistration&&VellumSafeStartup.getSnapshot().phase==='complete');
      const cache=()=>page.evaluate(()=>VellumSafeStartup.getSnapshot().subsystems.find(s=>s.id==='cache'));
      assert.equal((await cache()).status,'checking');
      await page.evaluate(()=>window.failRegistration());
      assert.equal((await cache()).status,'degraded');
      assert.match((await cache()).message,/Simulated registration failure/);
      await page.evaluate(()=>VellumSafeStartup.retry('cache'));
    }
    await page.locator('#notepadTextarea_1').fill('Keep my changes');
    await page.locator('#paintCanvas_1').evaluate(canvas=>{
      const box=canvas.getBoundingClientRect(),before=canvas.toDataURL();
      for(const [type,x] of [['touchstart',40],['touchmove',95],['touchend',95]]){
        const event=new Event(type,{bubbles:true,cancelable:true});
        const point={clientX:box.left+x,clientY:box.top+40};
        Object.assign(event,{touches:type==='touchend'?[]:[point],changedTouches:[point]});
        canvas.dispatchEvent(event);
      }
      if(canvas.toDataURL()===before)throw Error('Touch drawing did not change Paint');
    });
    await page.evaluate(async()=>{
      const remote=[];
      const originals=new Map();
      for(const key of ['mkdir','uploadFile','downloadFile','deleteFile','listDir']){
        originals.set(key,serverFiles[key]);
        serverFiles[key]=async()=>{remote.push(key);throw Error('Unexpected remote '+key)};
      }
      const path='home/'+userManager.getCurrentUser()+'/Documents/standalone.txt';
      await virtualFS.write(path,'portable','notepad','text/plain');
      const snapshot=await localDocuments.backup();
      await virtualFS.deleteFile(path);
      const restored=await localDocuments.restore(snapshot);
      const data=await virtualFS.read(restored+'/Documents/standalone.txt');
      if(data.data!=='portable')throw Error('Failed storage round trip');
      for(const [key,fn] of originals)serverFiles[key]=fn;
      if(remote.length)throw Error('Remote backup operations: '+remote.join(', '));
    });
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:process.env.PAGES_TEST_URL?300000:120000});
    await page.waitForFunction(()=>VellumSafeStartup.getSnapshot().subsystems.some(s=>s.id==='cache'&&s.status==='ready'));
    if(name==='chromium'){
      const tab=await context.newPage();
      try{
        const client=await context.newCDPSession(tab);
        await client.send('Network.enable');
        await client.send('Network.setBypassServiceWorker',{bypass:true});
        await tab.addInitScript(()=>{
          window.initialController=!!navigator.serviceWorker.controller;
          window.cacheErrors=[];
          window.addEventListener('vellumSafeStartupChanged',e=>{
            for(const issue of e.detail.snapshot.issues)if(issue.id==='cache')cacheErrors.push(issue.message);
          });
        });
        await tab.goto(url,{timeout:90000});
        assert.equal(await tab.evaluate(()=>window.initialController),false);
        await tab.waitForFunction(()=>navigator.serviceWorker.controller&&
          window.VellumSafeStartup?.getSnapshot().subsystems.some(s=>s.id==='cache'&&s.status==='ready'));
        assert.deepEqual(await tab.evaluate(()=>window.cacheErrors),[]);
        console.log('PASS uncontrolled tab recovery');
      }finally{await tab.close()}
    }
    async function checkBackupTray(){
      assert.equal(await page.evaluate(()=>!!(window.dirMirror||window.mirrorMountManager||window.BackupManager)),false);
      await page.click('#localBackupTray');
      await page.locator('#localBackupRestore').waitFor();
      const [file]=await Promise.all([
        page.waitForEvent('download'),
        page.click('#localBackupSave')
      ]);
      const data=JSON.parse(require('node:fs').readFileSync(await file.path(),'utf8'));
      assert.equal(data.format,'vellum-documents-v1');
      assert.ok(data.files.some(f=>Buffer.from(f.data,'base64').toString()==='Keep my changes'));
      await page.click('#closeBackupSettings');
      await page.locator('#backupSettingsPanel').waitFor({state:'hidden'});
    }
    await checkBackupTray();
    async function checkWindows(restored=false){
      const pdf=page.locator('#pdfReaderPanel');
      if(await pdf.isVisible()){
        await page.locator('#closePdfReader').click();
        await pdf.waitFor({state:'hidden'});
      }
      for(const id of ['notepadPanel_1','paintPanel_1']){
        const panel=page.locator('#'+id);
        const task=page.locator('#taskbar [data-panel-id="'+id+'"]');
        // A restored session may have persisted a minimized window.
        if(restored && await panel.locator('.btn-minimize').getAttribute('title')==='Restore'){
          await task.click();
          await panel.waitFor({state:'visible'});
        }
        await panel.locator('.btn-minimize').click();
        await panel.waitFor({state:'hidden'});
        await task.click();
        await panel.waitFor({state:'visible'});
      }
      await page.waitForTimeout(150);
      assert.match(await page.locator('#desktopBackground').evaluate(el=>getComputedStyle(el).backgroundImage),/twilight\.png/);
      const notice=page.locator('.vellum-reduced-mode-dismiss');
      if(await notice.isVisible())await notice.click();
    }
    await checkWindows();
    const start=async name=>{
      assert.equal(await page.locator('#localTools').count(),0);
      await page.locator('.start-button').click();
      await page.locator('[data-local-menu="'+name+'"]').click();
    };
    const store=()=>start('App Store');
    await store();
    await page.locator('#asAppList [data-action="store-install"][data-manifest-url*="audiobook-player-vellum"]').click();
    await page.getByText('Install and Allow',{exact:true}).click();
    await page.locator('#asAppList [data-action="store-update"]').waitFor();
    await page.locator('#closeAppStore').click();
    await page.evaluate(async()=>{
      const doc=new window.jspdf.jsPDF();doc.text('Northwatch',10,10);
      await window.openPdfReaderFromBase64(doc.output('datauristring').split(',')[1],'demo.pdf');
    });
    await page.waitForFunction(()=>document.querySelector('#pdfReaderCanvas')?.width>300);
    const dismiss=page.locator('.vellum-reduced-mode-dismiss');
    if(await dismiss.isVisible())await dismiss.click();
    await page.locator('#closePdfReader').click();
    const snap=n=>page.screenshot({path:require('path').join(require('os').tmpdir(),name+n+'.png')});
    await snap('desktop');
    console.log('boot',errors);
    let map=page.frameLocator('#northwatch');
    const open=async()=>{
      await start('Maps');
      await map.locator('output').waitFor();
    };
    const click=label=>map.getByRole('button',{name:label,exact:true}).click();
    await open();
    await click('Fit');
    await snap('before');
    const saved=()=>page.evaluate(()=>JSON.parse(appStorage.getItem('northwatch-v1')));
    const box=await map.locator('#boardCanvas').boundingBox();
    const scale=(await saved()).view.zoom;
    console.log(box,scale);
    async function drag(x,y,dx=0){
      const left=box.x+box.width/2+(x-400)*scale,top=box.y+box.height/2+(y-280)*scale;
      await page.mouse.move(left,top);await page.mouse.down();
      await page.mouse.move(left+dx*scale,top,{steps:5});await page.mouse.up();
    }
    await click('Multi');await drag(300,380);await drag(380,380);
    console.log('selection',await map.locator('output').textContent(),errors);
    assert.equal(await map.locator('output').textContent(),'2 selected');
    await click('Move');await drag(300,380,40);
    let pos=(await saved()).positions;
    assert.ok(Math.abs(pos[0].x-340)<2&&Math.abs(pos[1].x-420)<2);
    await click('Measure');await drag(100,100,120);
    assert.match(await map.locator('output').textContent(),/3.0 squares/);
    await click('Close');
    // Stop the actual origin. WebKit's network emulation also blocks service worker navigations.
    if(!process.env.PAGES_TEST_URL){server.close();server.closeAllConnections()}
    else await page.context().setOffline(true);
    const offline=await context.newPage();
    offline.on('requestfailed',r=>console.log('offline request failed',r.url().slice(0,140),r.failure()));
    offline.on('pageerror',e=>errors.push(e.message));
    offline.on('websocket',s=>errors.push(s.url()));
    await page.close();
    page=offline;
    map=page.frameLocator('#northwatch');
    await page.goto(url,{waitUntil:'domcontentloaded'});
    await page.waitForTimeout(4200);
    console.log('offline',errors,await page.evaluate(()=>[document.title,document.readyState,!!navigator.serviceWorker?.controller,window.appStorage?.getItem('coc_notepad_instances')?.length]));
    assert.equal(await page.locator('#notepadTextarea_1').inputValue(),'Keep my changes');
    await checkWindows(true);
    await checkBackupTray();
    await store();
    await page.locator('[data-local-app="Maps"]').waitFor();
    assert.equal(await page.locator('#asAppList [data-local-app]').count(),14);
    await page.locator('#closeAppStore').click();
    await open();
    assert.deepEqual((await saved()).positions,pos);
    for(const [width,height] of [[1920,1080],[768,1024],[390,844],[320,568]]){
      await page.setViewportSize({width,height});await click('Fit');
      await map.getByText('Multi',{exact:true}).tap();
      await snap('map'+width);
    }
    page.once('dialog',d=>d.accept());
    await click('Reset Map');
    assert.equal((await saved()).positions[0].x,300);
    await click('Close');
    await snap('mobile');
    await page.evaluate(()=>{launchInstalledApp(getInstalledApps().find(a=>a.name.includes('Audiobook')).id)});
    await page.frameLocator('iframe[src*="audiobook-player-vellum"]').locator('.player-shell').waitFor();
    assert.equal(await page.evaluate(()=>window.testStorage.getItem('tracker-test')),'safe');
    assert.deepEqual(errors,[]);
    console.log('PASS',name);
  }catch(e){console.error(e);process.exitCode=1}
  finally{await browser?.close();server.close();}
});
