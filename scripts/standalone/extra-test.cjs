const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const server=require('./serve.cjs');
const ids=['initiative-tracker','vellum-video-sync','vellum-calc','vellum-editor','graphics-nebula','shader-lab','isolated-scratchpad','sheet-designer','dice-roller','hyborisk-t12-sheet'];
server.listen(0,'127.0.0.1',async()=>{
 let browser;
 try{
  browser=await chromium.launch();
  const root=process.env.PAGES_TEST_URL||'http://127.0.0.1:'+server.address().port+'/VellumOS/';
  const context=await browser.newContext({viewport:{width:1500,height:940}});
  const page=await context.newPage();
  page.setDefaultTimeout(process.env.PAGES_TEST_URL?120000:25000);
  const errors=[];
  page.on('pageerror',e=>{console.error(e.stack?.slice(0,380));errors.push(e.message)});
  page.on('response',r=>{if(r.status()>=400){console.log(r.status(),r.url());errors.push(r.url())}});
  page.on('websocket',s=>errors.push(s.url()));
  page.on('requestfailed',r=>console.log('failed',r.url().slice(0,120),r.failure()));
  await page.goto(root+'desktop/');
  await page.waitForFunction(()=>navigator.serviceWorker.controller);
  await page.locator('#notepadTextarea_1').waitFor();
  await page.click('.start-button');
  await page.click('[data-local-menu="App Store"]');
  for(const id of ids){
    const row=page.locator('#asAppList [data-manifest-url="apps/'+id+'/manifest.json"]');
    await row.click();
    if(['vellum-editor','vellum-calc','sheet-designer'].includes(id))await page.getByRole('button',{name:'Install and Allow',disabled:false}).click();
    await page.waitForFunction(id=>getInstalledApps().some(a=>a.url.includes('/'+id+'/')),id);
    console.log('installed',id);
  }
  await page.click('#closeAppStore');
  for(const id of ['vellum-editor','hyborisk-t12-sheet'])
    assert.ok(await page.evaluate(async url=>!!await caches.match(url),root+'_install/'+id));
  await page.context().setOffline(true);
  for(const id of ids){
    await page.evaluate(id=>{launchInstalledApp(getInstalledApps().find(a=>a.url.includes('/'+id+'/')).id)},id);
    const frame=page.frameLocator('iframe[src*="/'+id+'/index.html"]');
    await frame.locator('body').waitFor({state:'attached'});
    await page.waitForTimeout(900);
    const f=page.frames().find(f=>f.url().includes('/'+id+'/index.html'));
    assert.ok(f,id);
    if(id==='initiative-tracker'){
      for(const [name,score] of [['Alex',5],['Kim',12],['Sam',12]]){
        await frame.locator('#name').fill(name);
        await frame.locator('#score').fill(String(score));
        await frame.locator('#add').click();
      }
      const active=()=>frame.locator('li[aria-current=true] button').first().textContent();
      await frame.locator('#next').click();
      assert.equal(await active(),'Kim');
      await frame.locator('#next').click();
      assert.equal(await active(),'Sam');
      await f.evaluate(()=>location.reload());
      assert.equal(await active(),'Sam');
      await frame.locator('#next').click();
      await frame.locator('#next').click();
      assert.equal(await frame.locator('#round').innerText(),'Round 2');
      await frame.locator('#prev').click();
      assert.equal(await active(),'Alex');
      await frame.locator('#order').selectOption('1');
      assert.equal(await frame.locator('li button').first().innerText(),'Alex');
    }
    if(id==='vellum-video-sync'){
      const bytes=await f.evaluate(async()=>{
        const canvas=document.createElement('canvas');
        canvas.width=canvas.height=64;
        const ctx=canvas.getContext('2d');
        const rec=new MediaRecorder(canvas.captureStream(10),{mimeType:'video/webm'});
        const chunks=[];
        rec.ondataavailable=e=>chunks.push(e.data);
        const finished=new Promise(resolve=>rec.onstop=resolve);
        rec.start();
        for(let i=0;i<30;i++){
          ctx.fillStyle=i%2?'#456':'#abc';
          ctx.fillRect(0,0,64,64);
          await new Promise(resolve=>setTimeout(resolve,100));
        }
        rec.stop();await finished;
        return Array.from(new Uint8Array(await new Blob(chunks).arrayBuffer()));
      });
      const peer=await context.newPage();
      await peer.goto(root+'apps/vellum-video-sync/index.html');
      for(const tab of [f,peer]){
        await tab.locator('input').setInputFiles({name:'test.webm',mimeType:'video/webm',buffer:Buffer.from(bytes)});
        await tab.waitForFunction(()=>document.querySelector('video').readyState>=2);
      }
      await peer.click('#follow');
      await frame.locator('#lead').click();
      await f.evaluate(()=>document.querySelector('video').play());
      await peer.waitForFunction(()=>document.querySelector('video').currentTime>0.1);
      await f.evaluate(()=>document.querySelector('video').pause());
      await peer.waitForFunction(()=>document.querySelector('video').paused);
      await f.evaluate(()=>{document.querySelector('video').currentTime=1.2});
      await peer.waitForFunction(()=>Math.abs(document.querySelector('video').currentTime-1.2)<0.1);
      await peer.close();
    }
    if(id==='vellum-calc'){
      await frame.locator('#formulaInput').fill('=7*6');
      await frame.locator('#formulaInput').press('Enter');
      await frame.locator('.grid-cell').filter({hasText:/^42$/}).first().waitFor();
    }
    if(id==='vellum-editor'){
      await frame.locator('.monaco-editor').first().waitFor();
      await f.evaluate(()=>monaco.editor.getModels()[0].setValue('Public preview'));
      assert.equal(await f.evaluate(()=>monaco.editor.getModels()[0].getValue()),'Public preview');
    }
    if(id==='isolated-scratchpad'){
      await frame.locator('#noteInput').fill('Note for later');
      await frame.getByText('Saved locally for this app').waitFor();
      await f.evaluate(()=>location.reload());
      await f.waitForFunction(()=>document.querySelector('#noteInput')?.value==='Note for later');
    }
    if(id==='sheet-designer'){
      await frame.locator('.toolbox-add-btn[data-type=text]').click();
      assert.equal(await f.evaluate(()=>SheetDesigner.state.elements.length),1);
    }
    if(id==='dice-roller'){
      await frame.getByText('Roll',{exact:true}).click();
      const total=Number(await frame.locator('output').innerText());
      assert.ok(total>=5&&total<=15);
    }
    if(id==='hyborisk-t12-sheet'){
      await frame.locator('#t12-dice-overlay-toggle').click();
      await frame.locator('#dice-input').fill('2T6+3');
      await frame.locator('#dice-input').press('Enter');
      const total=Number(await frame.locator('#dice-status .t12-raw-dice-result').innerText());
      assert.ok(total>=5&&total<=15);
      await frame.locator('[data-roll-skill]').first().click();
      await frame.locator('#dice-status .t12-result-dot[aria-label]').waitFor();
      await frame.locator('#dice-input').fill('init');
      await frame.locator('#dice-input').press('Enter');
      await frame.locator('#dice-status .t12-result-dot-initiative').waitFor();
    }
    if(id==='graphics-nebula'||id==='shader-lab'){
      if(id==='shader-lab')await frame.locator('#effectSelect').selectOption('crt-light');
      await frame.locator('#btnAnimate').click();
      await frame.locator('#log').filter({hasText:'renderer-created'}).waitFor();
      await f.waitForFunction(()=>document.querySelector('#probeCanvas').width>300);
      await frame.locator('#btnAnimate').click();
    }
    console.log('checked',id);
  }
  assert.deepEqual(errors,[]);
 }catch(e){console.error(e);process.exitCode=1}
 finally{await browser?.close();server.close()}
});
