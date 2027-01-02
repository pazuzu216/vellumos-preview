const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const legacy='packages/server/legacy/',desktop=legacy+'sheet/4/coc/225/',out='dist/VellumOS/';
if(fs.existsSync('dist')&&fs.lstatSync('dist').isSymbolicLink()) throw Error('Unexpected dist link');
fs.rmSync(out,{recursive:true,force:true});
function write(dest,bytes){
  fs.mkdirSync(path.dirname(out+dest),{recursive:true});
  fs.writeFileSync(out+dest,bytes);
}
function copy(src,dest){
  if(fs.lstatSync(src).isSymbolicLink())throw Error(src);
  if(fs.statSync(src).isDirectory()){
    for(const f of fs.readdirSync(src)) copy(src+'/'+f,dest+'/'+f);
  }else write(dest,fs.readFileSync(src));
}
for(const f of fs.readdirSync(desktop)){
  if(['assets','icons','css','js','theme-presets'].includes(f)||/^[\w.-]+\.(png|svg|ico|wasm|gif)$|^brotli.*\.js$/.test(f))copy(desktop+f,f);
}
copy(legacy+'shared/operation-layer.js','shared/operation-layer.js');
copy(legacy+'apps/ttrpg-map','apps/ttrpg-map');
copy(legacy+'apps/vellum-app-lifecycle.js','apps/vellum-app-lifecycle.js');
copy(desktop+'theme-presets/coc-default-look.json.br','themes/vellumos-general/theme.json.br');
const audio='apps/audiobook-player-vellum/';
copy(legacy+audio,audio);
const audiobook=JSON.parse(fs.readFileSync(legacy+audio+'manifest.json'));
// The static worker already caches these files; no server-backed VFS installer.
delete audiobook.package;
audiobook.url='./index.html';
audiobook.icon='./icon.png';
copy(legacy+'apps/ttrpg-map/menu-icon.svg','icons/menu/map.svg');
write(audio+'manifest.json',JSON.stringify(audiobook));
const apps=[
  ['Maps','map','Explore Northwatch with six movable tokens.'],
  ['Paint','paint','Sketch and edit images.'],
  ['Notepad','notepad','Write plain text notes.'],
  ['Calculator','calculator','Calculate and plot functions.'],
  ['PDF Reader','shortcut-pdf','Read local PDF files.'],
  ['Media Player','shortcut-video','Play your audio and video files.'],
  ['File Manager','file-manager','Browse and organize local files.'],
  ['Clipboard Manager','help','Review recent clipboard items.'],
  ['Screenshot Tool','help','Capture a screenshot.'],
  ['Task Manager','programs','Inspect running apps and windows.'],
  ['App Manager','programs','Manage installed apps.'],
  ['Startup Manager','settings','Choose which apps open at startup.'],
  ['Activity Log','help','Review desktop events.'],
  ['System Information','help','Inspect the browser and desktop environment.']
].map(([name,iconName,description])=>({name,iconName,description,builtin:true}));
apps.push({name:audiobook.name,version:audiobook.version,icon:audio+'icon.png',
  manifestUrl:audio+'manifest.json',description:'Listen to local audiobooks and resume playback.'});
require('./runtimes.cjs')({write,copy,apps,legacy});
const extra=['vellum-calc','vellum-editor','graphics-nebula','shader-lab','isolated-scratchpad','sheet-designer','dice-roller','hyborisk-t12-sheet','initiative-tracker'];
for(const id of extra){
  const dir='apps/'+id+'/';
  copy(legacy+dir,dir);
  const m=JSON.parse(fs.readFileSync(out+dir+'manifest.json'));
  delete m.deploymentProfiles;
  if(id==='vellum-editor'){
    write(dir+'index.html',fs.readFileSync(out+dir+'index.html','utf8')
      .replace(/^.*data-menu-command="openRemoteWorkspace".*$/gm,'')
      .replace(' or `remote:/`',''));
    write(dir+'app.js',fs.readFileSync(out+dir+'app.js','utf8')
      .replace("['main:/', 'remote:/']","['main:/']")
      .replaceAll(' or remote:/','').replaceAll(' and remote:/',''));
  }
  if(id==='hyborisk-t12-sheet'){
    m.permissions=[];
    m.description+=' Local rolls only.';
    edit(dir+'index.html','<script src="./js/host-bridge.js?v=0.2.56"></script>','<script src="../dice-roller/roll.js"></script>');
    edit(dir+'index.html','</head>','<style>#t12-bridge-tray{display:none}.t12-menu:after{content:"Lokale slag uten TSim";padding:4px 10px;color:white;font-size:12px}</style></head>');
  }
  write(dir+'manifest.json',JSON.stringify(m));
  apps.push({name:m.name,version:m.version,description:m.description,icon:dir+'icon.svg',manifestUrl:dir+'manifest.json'});
  const file=dir+'index.html';
  write(file,fs.readFileSync(out+file,'utf8')
    .replaceAll('src="/sheet/4/coc/225/','src="../../')
    .replaceAll('src="/shared/','src="../../shared/'));
}
const video='apps/vellum-video-sync/';
const localVideo=JSON.parse(fs.readFileSync(legacy+video+'manifest.json'));
localVideo.permissions=[];
localVideo.minSize={width:320,height:300};
localVideo.description='Play a local file and sync with another tab in this browser.';
write(video+'manifest.json',JSON.stringify(localVideo));
copy(legacy+video+'icon.svg',video+'icon.svg');
copy(__dirname+'/video-local.html.in',video+'index.html');
copy(__dirname+'/video-local.js',video+'local.js');
apps.push({name:localVideo.name,version:localVideo.version,description:localVideo.description,
  icon:video+'icon.svg',manifestUrl:video+'manifest.json'});
// Only include an example when explicitly requested in a development build.
if(process.argv[2]==='--example'){
  const id=process.argv[3]||'app-template';
  if(!/^[a-z][a-z0-9-]{0,63}$/.test(id))throw Error('Expected a folder name under examples/');
  const dir='apps/'+id+'/';
  if(fs.existsSync(out+dir))throw Error('App directory already exists: '+dir);
  copy('examples/'+id,dir);
  copy(legacy+'apps/player-rolls/coc-app-sdk.js',dir+'coc-app-sdk.js');
  const m=JSON.parse(fs.readFileSync(out+dir+'manifest.json'));
  if(m.url!=='./index.html'||m.icon!=='./icon.svg'||!m.name||!m.version||
      !fs.existsSync(out+dir+'index.html')||!fs.existsSync(out+dir+'icon.svg'))
    throw Error('Expected the example manifest layout, index.html and icon.svg');
  if(apps.some(app=>app.name===m.name))throw Error('Duplicate app name: '+m.name);
  apps.push({name:m.name,version:m.version,description:m.description,icon:dir+'icon.svg',manifestUrl:dir+'manifest.json'});
}
write('apps/catalog.json',JSON.stringify({version:1,name:'Local',apps}));
for(const f of ['LICENSE','THIRD_PARTY_NOTICES.md','docs/twilight.png'])copy(f,path.basename(f));
for(const f of ['local.js','northwatch.js','local.css','backup.js'])copy(__dirname+'/'+f,f);
const html=fs.readFileSync(desktop+'index.html','utf8')
  // A static origin has neither a remote App Store mirror nor a backup server.
  .replace(/<script src="js\/modules\/(?:mirror-mount-manager|dir-mirror|mirror-sync|settings-mirror|mirror-tray|backup-manager)\.js[^"]*"><\/script>/g,'')
  .replace(/(<div class="backup-settings-content">)[\s\S]*?(?=<!-- Screensaver Overlay)/,`$1
    <div class="backup-section">
      <h4>Local documents and map</h4>
      <div class="backup-actions">
        <button class="backup-btn" id="localBackupSave">Download backup</button>
        <button class="backup-btn backup-btn-secondary" id="localBackupRestore">Restore from file</button>
      </div>
    </div>
  </div></div>`)
  .replace('</head>','<script src="backup.js"></script></head>')
  .replace('async src="https://cdnjs.cloudflare.com/ajax/libs/jspdf','defer src="https://cdnjs.cloudflare.com/ajax/libs/jspdf')
  .replace(/<iframe id="webBrowserFrame".*?<\/iframe>/,'')
  .replace(/<link\b[^>]*https:\/\/fonts\.[^>]+>/g,'')
  .replaceAll('<option value="server">Remote</option>','')
  .replace('<head>','<head><script src="./local.js"></script><script src="./northwatch.js"></script><link rel="stylesheet" href="./local.css">')
  .replace('<script src="/api/vellumos/runtime-profile.js"></script>','')
  .replaceAll('src="/shared/','src="./shared/');
write('index.html',html.replace('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js','./pdf/jspdf.umd.min.js')
  .replace('https://html2canvas.hertzen.com/dist/html2canvas.min.js','./pdf/html2canvas.min.js'));
for(const [name,file] of [['jspdf','jspdf.umd.min.js'],['html2canvas','html2canvas.min.js']]){
  const dep=__dirname+'/node_modules/'+name;
  copy(dep+'/dist/'+file,'pdf/'+file);
  copy(dep+'/LICENSE','pdf/'+name+'-LICENSE.txt');
}
write('css/styles.css',fs.readFileSync(desktop+'css/styles.css','utf8').replace(/^@import .*fonts.googleapis.com.*$/gm,''));
function edit(file,from,to){
  const src=fs.readFileSync(out+file,'utf8').replaceAll('\r\n','\n');
  if(!src.includes(from))throw Error('Missing build hook: '+from);
  write(file,src.replace(from,to));
}
edit('js/modules/login.js','async function initializeLogin() {','async function initializeLogin() { setOfflineMode(); return {success:false,offline:true};');
// Keep the Home provider's existing local data and cache format, without a remote endpoint.
const users='js/modules/user-manager.js';
edit(users,'async function _ensureRemoteHomeServerDir(path, options) {','async function _ensureRemoteHomeServerDir(path, options) { return;');
edit(users,'async function _listRemoteHomeServerEntries(spec, relParentPath) {','async function _listRemoteHomeServerEntries(spec, relParentPath) { return [];');
edit(users,'async function _removeRemoteHomePathRecursive(path) {','async function _removeRemoteHomePathRecursive(path) { return false;');
edit(users,'if (local) return local;\n                var remotePath =','if (local) return local;\n                throw Error("File not found: "+context.path);\n                var remotePath =');
edit(users,'if (cached) return cached.metadata;','if (cached) return cached.metadata; return null;');
const userSource=fs.readFileSync(out+users,'utf8');
const from=userSource.indexOf('                try {\n                    if (parentRemote) {');
const to=userSource.indexOf('                if (storedRel !== rel)',from);
if(from<0||to<0)throw Error('Missing Home write hook');
edit(users,userSource.slice(from,to),`                const saved=await _writeUnderlyingHomeEntry(spec,rel,localPayload,appId,effectiveMimeType);
                if(!saved.ok)throw Error(saved.error);
`);
edit(users,'await _writeUnderlyingHomeEntry(spec, rel, localPayload, appId, effectiveMimeType).catch(function () { return false; });','');
edit('js/modules/websocket-remote.js','function connect() {','function connect() {return;');
edit('js/app.js','sessionStorage.clear();','sessionStorage.clear(); location.reload(); return;');
edit('index.html','navigator.serviceWorker.getRegistrations()','Promise.resolve([])');
edit('index.html','window.caches.keys()','Promise.resolve([])');
edit('js/ui/window-manager.js',"'toggleWebBrowserPanel',\n            'toggleMediaPlayerPanel',\n            'toggleAppStorePanel'","'togglePaintPanel', 'toggleMediaPlayerPanel', 'toggleNotepadPanel'");
edit('js/modules/file-manager.js',"right: { mode: 'server'","right: { mode: 'local'");
edit('js/ui/custom-dialogs.js','var allowServer = options.allowServer !== false;', 'var allowServer = false;');
edit('js/ui/custom-dialogs.js','const showServerOption = options.showServer;', 'const showServerOption = false;');
const pdf=__dirname+'/node_modules/pdfjs-dist/';
for(const file of ['pdf.min.mjs','pdf.worker.min.mjs'])copy(pdf+'build/'+file,'pdf/'+file);
copy(pdf+'LICENSE','pdf/LICENSE');
const reader='js/features/vellum-pdf-reader.js';
const wm='js/ui/window-manager.js';
edit('js/modules/vellum-deployment-profile.js',"'/apps/hyborisk-t12-sheet/',",'');
write(wm,fs.readFileSync(out+wm,'utf8').replaceAll("'/apps/vellum-editor/","'apps/vellum-editor/"));
edit(wm,'if (canUseTransactionalStoreManifestInstaller(manifestUrl, manifest)) {',`await window.prepareLocalApp(manifestUrl);
                        if (canUseTransactionalStoreManifestInstaller(manifestUrl, manifest)) {`);
// A background cache install can outlast the startup watchdog.
edit('js/modules/vellum-safe-startup.js',"if (record.probeStatus !== 'checking') return;",
  "if (record.probeStatus !== 'checking' || (record.id === 'cache' && record.probeDetails?.installing)) return;");
edit(wm,'var startupStatus = startup.mode',`const offline=(startup.subsystems||[]).find(record=>record.id==='cache');
    if(offline){
        cacheText=offline.message;
        cacheStatus=offline.status==='ready'?'ok':offline.status==='checking'?'info':'warning';
    }
    var startupStatus = startup.mode`);
edit(wm,"recoveryCenterStatusDot(socketStatus) + escapeAppText(socketText)","recoveryCenterStatusDot('info') + 'Local desktop'");
// local.js registers the static worker; the server's upgrade protocol doesn't apply.
edit('js/app.js',"if ('serviceWorker' in navigator) {","if (false) {");
edit(audio+'index.html','/sheet/4/coc/225/js/','../../js/');
// Event listeners are not cloned with the panel template. Track bound nodes by identity.
edit(wm,"if (panel.dataset.vellumPanelControlsSetup === 'true') return;","if (panel._localControlsBound) return;");
edit(wm,"panel.dataset.vellumPanelControlsSetup = 'true';","panel._localControlsBound = true;");
edit(wm,"var DEFAULT_APP_STORE_CATALOG_URL = '/apps/catalog.json';","var DEFAULT_APP_STORE_CATALOG_URL = './apps/catalog.json';");
edit(wm,"addUrl(normalizeAppStoreCatalogUrl(url));","// Browser edition uses only the bundled catalog.");
edit(wm,"addUrl('test-apps/app-store-catalog.json');","");
edit(wm,'var actionHtml;\n        if (hasUpdate) {',`var actionHtml;
        if (app.builtin) {
            actionHtml = '<button class="am-btn am-btn-install" data-local-app="'+escapeAppText(app.name)+'">Open</button>';
        } else if (hasUpdate) {`);
// Lazy first launch can save the example before delayed session restoration runs.
for(const [app,panel] of [['Paint','paint'],['Notepad','notepad']]){
  edit('js/features/vellum-'+panel+'.js','const panelId = `'+panel+'Panel_${instanceNum}`;',
    'const panelId = `'+panel+'Panel_${instanceNum}`; if(document.getElementById(panelId)) return;');
}
edit(reader,'function ensurePdfJsLoaded() {',`async function ensurePdfJsLoaded() {
    window.pdfjsLib ||= await import(new URL('pdf/pdf.min.mjs',document.baseURI));
    window.pdfjsLib.GlobalWorkerOptions.workerSrc=new URL('pdf/pdf.worker.min.mjs',document.baseURI).href;
    return window.pdfjsLib;
}
function unusedPdfLoader() {`);
edit('apps/ttrpg-map/index.html','src="/shared/','src="../../shared/');
edit('apps/ttrpg-map/index.html','<head>','<head><script src="../../northwatch.js"></script>');
edit('apps/ttrpg-map/js/app.js','if (object.label && !terrain) {','if (object.label && !terrain && zoom>2) {');
edit('apps/ttrpg-map/js/app.js','async function boot() {','async function boot() {\n'+fs.readFileSync(__dirname+'/map-body.js','utf8')+'\nreturn;');
// Keep asset URLs, installed app references and the PWA identity stable.
write(wm,fs.readFileSync(out+wm,'utf8').replace(/, (?:window\.)?location\.href\)/g,', document.baseURI)'));
edit('index.html','<head>','<head><base href="../">');
for(const module of ['content-security','app-registry','asset-store']){
  const file='js/modules/vellum-'+module+'.js';
  write(file,fs.readFileSync(out+file,'utf8').replace(/(?:global|window)\.location\.href/g,'document.baseURI'));
}
copy(out+'index.html','desktop/index.html');
copy(__dirname+'/site.html.in','index.html');
copy(__dirname+'/site.css','site.css');
for(const f of ['northwatch-desktop.png','northwatch-vtt.png'])copy('docs/'+f,f);
const {share_target,...manifest}=JSON.parse(fs.readFileSync(desktop+'manifest.json'));
write('manifest.json',JSON.stringify({...manifest,id:'./',scope:'./',start_url:'./desktop/',description:'Local VellumOS desktop'}));
const files=fs.readdirSync(out,{recursive:true}).filter(f=>fs.statSync(out+f).isFile()).map(f=>f.replaceAll('\\','/')).sort();
const hash=crypto.createHash('sha256');
for(const f of files)hash.update(f.replaceAll('\\','/')).update(fs.readFileSync(out+f));
const sw=fs.readFileSync(__dirname+'/worker.js','utf8');
const optional={};
const core=files.filter(f=>{
  const match=/^apps\/(vellum-editor|hyborisk-t12-sheet)\/(?!manifest\.json$|icon\.svg$)/.exec(f);
  if(!match)return true;
  (optional[match[1]]??=[]).push(f);
  return false;
});
write('sw.js','const cacheId="vellum-pages-'+hash.update(sw).digest('hex').slice(0,16)+'",files='+JSON.stringify(core)+',optional='+JSON.stringify(optional)+';\n'+sw);
console.log('Standalone files:',files.length);
