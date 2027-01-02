(() => {
'use strict';
const prefix='vellum-pages:';
if(window.caches){
  const list=caches.keys.bind(caches),remove=caches.delete.bind(caches);
  caches.keys=async()=> (await list()).filter(k=>k.startsWith('vellum-pages-'));
  caches.delete=k=>k.startsWith('vellum-pages-')?remove(k):Promise.resolve(false);
}
if(window.BroadcastChannel){
  const Channel=window.BroadcastChannel;
  window.BroadcastChannel=class extends Channel{constructor(name){super(prefix+name)}};
}
window.VELLUM_DEPLOYMENT_PROFILE={schema:'tsim-deployment-profile-v1',id:'general',features:{vtt:false,dice:false,maps:false}};
for(const key of ['localStorage','sessionStorage']){
  const db=window[key];
  const keys=()=>Object.keys(db).filter(k=>k.startsWith(prefix));
  const api={
    getItem:k=>db.getItem(prefix+k),setItem:(k,v)=>db.setItem(prefix+k,v),
    removeItem:k=>db.removeItem(prefix+k),clear:()=>keys().forEach(k=>db.removeItem(k)),
    key:i=>keys()[i]?.slice(prefix.length)??null,get length(){return keys().length;}
  };
  Object.defineProperty(window,key,{value:new Proxy(api,{
    get:(o,k)=>k in o?o[k]:o.getItem(k),set:(o,k,v)=>{o.setItem(k,v);return true;},
    ownKeys:()=>keys().map(k=>k.slice(prefix.length)),
    getOwnPropertyDescriptor:()=>({enumerable:true,configurable:true})
  }),configurable:true});
}
for(const method of ['open','deleteDatabase']){
  const call=indexedDB[method].bind(indexedDB);
  indexedDB[method]=(name,...args)=>call(prefix+name,...args);
}
if(indexedDB.databases){
  const list=indexedDB.databases.bind(indexedDB);
  indexedDB.databases=async()=> (await list()).filter(x=>x.name.startsWith(prefix)).map(x=>({...x,name:x.name.slice(prefix.length)}));
}
const root=new URL('./',document.baseURI);
window.prepareLocalApp=async manifest=>{
  const url=new URL(manifest,root);
  if(!url.href.startsWith(root.href))return;
  const match=/^apps\/(vellum-editor|hyborisk-t12-sheet)\/manifest\.json$/.exec(url.href.slice(root.href.length));
  if(!match)return;
  if(!navigator.serviceWorker?.controller)throw Error('Wait for offline access to be ready before installing this app.');
  const response=await fetch(new URL('_install/'+match[1],root));
  if(!response.ok)throw Error('Offline download failed. Check storage and connectivity, then retry.');
};
// Install in the background, without delaying desktop startup.
document.addEventListener('DOMContentLoaded',()=>{
  const startup=window.VellumSafeStartup;
  const sw=navigator.serviceWorker;
  const url=new URL('sw.js',root).href;
  const controlled=()=>sw?.controller?.scriptURL===url;
  let timer,claimTimer,watching;
  const ready={status:'ready',message:'Offline desktop ready.'};
  const installing={status:'checking',message:'Preparing offline desktop...',details:{installing:true}};
  function finish(error){
    watching?.();
    watching=null;
    clearTimeout(claimTimer);
    clearTimeout(timer);
    timer=null;
    const state=controlled()?ready:{status:'degraded',message:error,action:'Check your connection and browser storage, then retry.'};
    startup.report('cache',state.status,state);
  }
  async function register(){
    try{
      // A bypassed navigation can leave this tab without a controller even
      // though a previous build is active and a new one is waiting.
      const registration=await sw.register(url,{scope:root.href});
      if(controlled())return finish();
      const worker=registration.active||registration.installing||registration.waiting;
      if(!worker)return finish('No offline worker was installed.');
      function changed(){
        if(controlled())finish();
        else if(worker.state==='redundant')finish('The offline package could not be installed.');
        else if(worker.state==='activated'){
          // Activation and delivery of controllerchange are separate events.
          worker.postMessage({type:'vellum-pages-claim'});
          // Older workers don't understand the claim message. A repeated
          // register() need not check for an update in a bypassed tab.
          if(!registration.installing&&!registration.waiting&&navigator.onLine){
            registration.update().catch(()=>{});
          }
          claimTimer=setTimeout(()=>{
            if(registration.waiting||registration.installing){
              startup.report('cache','checking',{...installing,message:'Offline update pending. Save your work and close other VellumOS tabs and windows.'});
              return;
            }
            finish('Browser did not connect this tab to offline storage. Check service worker permissions and retry.');
          },10000);
        }
      }
      worker.addEventListener('statechange',changed);
      watching=()=>worker.removeEventListener('statechange',changed);
      changed();
    }catch(error){
      finish('Offline registration failed: '+error.message);
    }
  }
  startup.configure({probeCache(){
    if(!sw||!window.caches)return {status:'degraded',message:'Offline storage is unavailable in this browser.'};
    if(controlled())return ready;
    if(!timer){
      timer=setTimeout(()=>finish('Offline installation timed out.'),300000);
      setTimeout(register,0);
    }
    return installing;
  }});
  sw?.addEventListener('controllerchange',()=>{if(controlled())finish()});
  if(controlled())sw.register(url,{scope:root.href}).catch(console.warn);
});
// Paint uses mouse coordinates for all of its drawing tools.
let activeCanvas;
for(const [kind,mouse] of Object.entries({touchstart:'mousedown',touchmove:'mousemove',touchend:'mouseup',touchcancel:'mouseup'})){
  document.addEventListener(kind,e=>{
    if(kind==='touchstart'&&e.touches.length===1&&e.target.matches('canvas[data-original-id="paintCanvas"]'))
      activeCanvas=e.target;
    if(!activeCanvas)return;
    e.preventDefault();
    const touch=e.changedTouches[0];
    activeCanvas.dispatchEvent(new MouseEvent(mouse,{bubbles:true,clientX:touch.clientX,clientY:touch.clientY,buttons:mouse==='mouseup'?0:1}));
    if(mouse==='mouseup')activeCanvas=null;
  },{capture:true,passive:false});
}
window.addEventListener('load',()=>{
  // Session restore can show the PDF panel without invoking its menu launcher.
  window.VellumLazyFeatures.load('pdf').then(()=>window.initPdfReaderPanel()).catch(console.error);
  const dialog=document.createElement('dialog');
  dialog.id='localDesktopDialog';
  document.body.append(dialog);
  function wallpaper(){
    const value=window.appStorage?.getItem(window.getWallpaperSettingsKey?.()||'coc_wallpaper_settings_vellumos-general');
    let s;
    try{s=value&&JSON.parse(value)}catch{}
    const standard=s?.type==='gradient'&&s.gradientColor1==='#f2f3f5'&&s.gradientColor2==='#dfe3e8'&&s.gradientDirection==='to bottom';
    document.documentElement.classList.toggle('twilight-default',!s||standard);
  }
  wallpaper();
  document.addEventListener('click',()=>setTimeout(wallpaper,50));
  const button=(name,action,target=dialog)=>{
    const b=document.createElement('button');
    b.textContent=name;b.onclick=action;target.append(b);
  };
  function openMap(){
    if(document.getElementById('northwatch'))return;
    const frame=document.createElement('iframe');
    frame.id='northwatch';frame.title='Northwatch';
    frame.src='./apps/ttrpg-map/index.html';document.body.append(frame);
  }
  const search=document.querySelector('.start-dropdown .start-search-container');
  for(const [name,icon,action] of [
    ['Maps','map',openMap],
    ['App Store','programs',()=>window.toggleAppStorePanel(true)],
    ['Local desktop','settings',()=>dialog.showModal()]
  ].reverse()){
    const item=document.createElement('button');
    item.className='menu-option';
    item.dataset.startMenuFixed='true';
    item.dataset.localMenu=name;
    item.innerHTML='<span class="menu-option-content"><img class="menu-icon" alt="" src="icons/menu/'+icon+'.svg">'+name+'</span>';
    item.onclick=()=>{
      if(search.closest('.start-dropdown').classList.contains('show'))window.closeVellumStartMenu();
      action();
    };
    search.after(item);
  }
  const launchers=new Map([
    ['Maps',openMap],['Notepad',()=>window.toggleNotepadPanel()],
    ['Paint',()=>window.togglePaintPanel()],['Calculator',()=>window.toggleCalculatorPanel()],
    ['PDF Reader',()=>window.togglePdfReaderPanel()],['Media Player',()=>window.toggleMediaPlayerPanel()],
    ['App Manager',()=>window.toggleAppManagerPanel(true)],
    ['File Manager',()=>document.getElementById('toggleFileManager').click()],
    ['Activity Log',()=>document.getElementById('toggleActivityLog').click()],
    ['Clipboard Manager',()=>window.toggleClipboardManagerPanel()],
    ['Screenshot Tool',()=>window.toggleScreenshotToolPanel()],
    ['Task Manager',()=>window.toggleTaskManagerPanel()],
    ['Startup Manager',()=>window.toggleStartupManagerPanel()],
    ['System Information',()=>window.toggleSystemInfoPanel()]
  ]);
  document.getElementById('asAppList').addEventListener('click',e=>{
    const launch=launchers.get(e.target.closest('[data-local-app]')?.dataset.localApp);
    if(launch){window.toggleAppStorePanel();launch()}
  });
  for(const name of ['Paint','Notepad'])button(name,()=>{dialog.close();window['toggle'+name+'Panel']()},dialog);
  async function example(){
    const last=selector=>Array.from(document.querySelectorAll(selector)).at(-1);
    async function launch(name,selector){
      const previous=last(selector);
      await window[name]();
      for(let i=0;i<120;i++){
        if(last(selector)&&last(selector)!==previous)return last(selector);
        await new Promise(r=>setTimeout(r,100));
      }
      throw Error('Could not open '+name);
    }
    const canvas=await launch('togglePaintPanel','[id^="paintCanvas_"]');
    const panel=document.getElementById(canvas.id.replace('Canvas','Panel'));
    const image=new Image();
    image.src=northwatch();await image.decode();
    canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
    if(innerWidth>=1050)Object.assign(panel.style,{left:'8vw',top:'9vh',width:'54vw',height:'81vh'});
    window.saveAllPaintInstances?.();
    const note=await launch('toggleNotepadPanel','[id^="notepadTextarea_"]');
    note.value='NORTHWATCH  /  Session 03\n========================\n\nThe lighthouse went dark at midnight.\nBy dawn, the last ferry had vanished.\n\nSCENE 1: THE SOUTH PIER\n\n  - Fresh footprints lead to the gate.\n  - A brass key hangs from a mooring post.\n  - The watch captain knows more than she says.';
    note.dispatchEvent(new Event('input',{bubbles:true}));
    const pad=document.getElementById(note.id.replace('Textarea','Panel'));
    if(innerWidth>=1050)Object.assign(pad.style,{left:'64vw',top:'17vh',width:'34vw',height:'59vh'});
    localStorage.setItem('example','1');
  }
  button('Restore example desktop',()=>{if(confirm('Open new copies of the examples?')){dialog.close();example()}},dialog);
  async function downloadBackup(){
    try{
      const snapshot=await localDocuments.backup();
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([JSON.stringify(snapshot)],{type:'application/json'}));
      a.download='VellumOS-documents.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    }catch(e){alert(e.message)}
  }
  function restoreBackup(){
    const input=document.createElement('input');input.type='file';input.accept='.json';
    input.onchange=async()=>{
      if(!confirm('Recover files into a new Documents folder and replace saved map positions?'))return;
      try{alert('Restored to '+await localDocuments.restore(JSON.parse(await input.files[0].text())))}
      catch(e){alert(e.message)}
    };
    input.click();
  }
  button('Back up documents and map',downloadBackup);
  button('Restore documents and map',restoreBackup);
  const panel=document.getElementById('backupSettingsPanel');
  function toggleBackup(){
    if(panel._minimizeState?.isMinimized){
      panel.querySelector('.btn-minimize').click();
    }else if(panel.classList.contains('open')){
      window.closePanel(panel);
    }else{
      panel.style.removeProperty('display');
      panel.classList.add('open');
      window.bringToFront(panel);
      window.updateTaskbarEntry(panel.id,false);
    }
  }
  const tray=document.createElement('button');
  tray.id='localBackupTray';
  tray.className='system-tray-icon';
  tray.title='Backup Settings';
  tray.setAttribute('aria-label',tray.title);
  tray.innerHTML='<img src="icons/menu/backup-settings.svg" alt="">';
  tray.onclick=toggleBackup;
  document.getElementById('systemTray').prepend(tray);
  document.getElementById('openBackupSettings').onclick=toggleBackup;
  document.getElementById('closeBackupSettings').onclick=()=>window.closePanel(panel);
  document.getElementById('localBackupSave').onclick=downloadBackup;
  document.getElementById('localBackupRestore').onclick=restoreBackup;
  button('Close',()=>dialog.close(),dialog);
  setTimeout(()=>{if(!localStorage.getItem('example')&&!appStorage.getItem('coc_notepad_instances')&&!appStorage.getItem('coc_paint_instances'))example();},1600);
});
const request=window.fetch.bind(window);
window.fetch=(input,...args)=>{
  const url=new URL(input.url||input,document.baseURI);
  if(!url.href.startsWith(root.href)&&!['blob:','data:'].includes(url.protocol))
    return Promise.resolve(new Response(null,{status:404}));
  return request(input,...args);
};
})();
