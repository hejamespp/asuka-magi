'use strict';
const {app, BrowserWindow, Menu, protocol, dialog, session, shell} = require('electron');
const {fork} = require('node:child_process');
const {randomBytes} = require('node:crypto');
const path = require('node:path');
const fs = require('node:fs');
const profile = require('./environment.cjs');
const { nativeText } = require('./native-l10n.cjs');
// This reads the same persisted language as the renderer. Startup errors can
// therefore be localized even if the monitor cannot serve its web interface.
const message = key => nativeText(key, app.getPath('userData'), app);
const name = 'ASUKA MAGI';
app.setName(name);
app.setAppUserModelId('io.github.hejamespp.asukamagi');
app.commandLine.appendSwitch('class','asuka-magi');
app.commandLine.appendSwitch('disable-background-networking');
if(process.platform==='linux')app.setDesktopName('asuka-magi.desktop');
app.enableSandbox();
app.setPath('userData', path.join(app.getPath('appData'),'asuka-magi'));
protocol.registerSchemesAsPrivileged([{scheme:'magi',privileges:{
  standard:true, secure:true, supportFetchAPI:true, corsEnabled:true, stream:true
}}]);
const local = s => { try{ const u=new URL(s);return u.protocol==='magi:' && u.host==='terminal' }catch{return false} };
let view, worker, ending=false;
function show() {
  if (!view || view.isDestroyed()) return;
  if(view.isMinimized())view.restore();
  view.show();view.focus();
}
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance',show);
  app.on('window-all-closed',()=>app.quit());
  app.on('before-quit',()=>{ending=true; if(worker?.connected)worker.disconnect()});
  app.whenReady().then(launch).catch(fatal);
}
function fatal(err){
  if(ending)return;
  ending=true;
  dialog.showErrorBox(name, message('startupFailed') + '\n' + String(err?.message || err || ''));
  app.exit(1);
}
async function launch(){
  const dir=app.getPath('userData');
  const key=randomBytes(32).toString('hex');
  const env={...process.env,...profile(dir),ELECTRON_RUN_AS_NODE:'1',PORT:'0',AGENT_STANDUP_CHILD:'1',MAGI_SESSION:key};
  delete env.NODE_OPTIONS;
  delete env.ANTHROPIC_API_KEY;
  Menu.setApplicationMenu(null);
  worker=fork(path.join(__dirname,'../core/server.js'),[],{env,windowsHide:true,stdio:['ignore','ignore','inherit','ipc']});
  const port=await new Promise((ok,fail)=>{
    worker.once('message',m=>m.port ? ok(m.port) : fail(new Error(m.error)));
    worker.once('error',fail);
    worker.once('exit',()=>{if(!ending)fatal(new Error(message('monitorExited')))});
  });
  // A stable renderer origin keeps each operator's outfit across random loopback ports.
  protocol.handle('magi',async req=>{
    if(!local(req.url))return new Response(null,{status:403});
    const u=new URL(req.url);
    const headers={'x-magi-session':key};
    const type=req.headers.get('content-type');
    if(type)headers['content-type']=type;
    try{
      const response=await fetch('http://127.0.0.1:'+port+u.pathname+u.search,{
        method:req.method,headers,body:req.body?await req.arrayBuffer():undefined,redirect:'error',signal:req.signal
      });
      return response;
    }catch{return new Response(message('monitorUnavailable'),{status:503,headers:{'content-type':'text/plain; charset=utf-8'}})}
  });
  const ses=session.defaultSession;
  ses.setPermissionRequestHandler((wc,p,done)=>done(p==='notifications' && local(wc.getURL())));
  ses.setPermissionCheckHandler((wc,p)=>p==='notifications' && !!wc && local(wc.getURL()));
  ses.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*']},(_,done)=>done({cancel:true}));
  const boundsFile=path.join(dir,'window.json');
  let bounds={};try{bounds=JSON.parse(fs.readFileSync(boundsFile,'utf8'))}catch{}
  view=new BrowserWindow({
    title:name,width:Number(bounds.width)||1216,height:Number(bounds.height)||884,
    minWidth:620,minHeight:480,show:false,autoHideMenuBar:true,backgroundColor:'#0c1012',
    icon:path.join(__dirname,'../assets/magi.png'),
    webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true,webviewTag:false}
  });
  view.on('close',()=>{
    const {width,height}=view.getNormalBounds();
    try{fs.writeFileSync(boundsFile,JSON.stringify({width,height,maximized:view.isMaximized()}))}catch{}
  });
  view.webContents.setWindowOpenHandler(({url})=>{
    if(/^https:\/\/github\.com\/hejamespp\/asuka-magi(?:\/|$)/.test(url))shell.openExternal(url);
    return {action:'deny'};
  });
  view.webContents.on('will-navigate',(e,url)=>{if(!local(url))e.preventDefault()});
  view.webContents.on('before-input-event',(e,input)=>{
    if(input.type!=='keyDown')return;
    if(input.key==='F5'||(input.control && input.key.toLowerCase()==='r'))view.reload();
    if(input.key==='F11')view.setFullScreen(!view.isFullScreen());
    if(input.control&&input.key.toLowerCase()==='w')view.close();
    if(input.control && ['+','=','-','0'].includes(input.key)){
      const zoom=view.webContents.getZoomFactor();
      view.webContents.setZoomFactor(input.key==='0'?1:Math.min(2,Math.max(.65,zoom+(input.key==='-'?-.1:.1))));
    }
  });
  if(bounds.maximized)view.maximize();
  view.once('ready-to-show',show);
  await view.loadURL('magi://terminal/');
}
