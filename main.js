const {app,BrowserWindow,ipcMain,shell}=require('electron'),path=require('path'),fs=require('fs/promises');
const base=()=>path.join(app.getPath('documents'),'Pincel Low Poly');
const limpo=s=>String(s||'').replace(/[<>:"/\\|?*\x00-\x1f]/g,'').replace(/[. ]+$/,'').trim().slice(0,60)||'Sem nome';
const NOMES=new Set(['vista.jpg','de-cima.jpg','4-lados.jpg','projeto.json','notas.txt']);
const {autoUpdater}=require('electron-updater');
let win;
/* atualização: consulta o GitHub Releases ao abrir e a cada 4 horas */
const avisa=(tipo,d={})=>{if(win&&!win.isDestroyed())win.webContents.send('atualiza',{tipo,...d})};
function atualizacoes(){
 autoUpdater.autoDownload=false;autoUpdater.autoInstallOnAppQuit=true;
 const txt=n=>(Array.isArray(n)?n.map(x=>x.note||'').join('\n'):String(n||'')).replace(/<\/(li|p)>/g,'\n').replace(/<[^>]+>/g,'').trim();
 autoUpdater.on('update-available',i=>avisa('nova',{versao:i.version,notas:txt(i.releaseNotes)}));
 autoUpdater.on('update-not-available',()=>avisa('nenhuma'));
 autoUpdater.on('download-progress',p=>avisa('baixando',{pct:p.percent}));
 autoUpdater.on('update-downloaded',i=>avisa('pronta',{versao:i.version}));
 autoUpdater.on('error',()=>avisa('erro'));
 ipcMain.handle('versao',()=>app.getVersion());
 const ver=()=>app.isPackaged&&process.platform==='win32'?autoUpdater.checkForUpdates().catch(()=>{}):avisa('nenhuma');
 ipcMain.handle('verificar',ver);
 ipcMain.handle('baixar',()=>autoUpdater.downloadUpdate().catch(()=>{}));
 ipcMain.handle('instalar',()=>setImmediate(()=>autoUpdater.quitAndInstall(true,true)));
 if(app.isPackaged){setTimeout(ver,4000);setInterval(ver,4*3600e3)}
}
if(!app.requestSingleInstanceLock())app.quit();
else{
 app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
 ipcMain.handle('guardar',async(_e,{nome,id,arquivos})=>{
  const n=limpo(nome),marca=d=>fs.readFile(path.join(d,'.id'),'utf8').catch(()=>null);let dir;
  for(let i=1;i<200;i++){dir=path.join(base(),i>1?`${n} (${i})`:n);const existe=await fs.stat(dir).catch(()=>null);if(!existe||await marca(dir)===String(id))break;dir=null}
  if(!dir)throw Error('nome repetido demais');
  await fs.mkdir(dir,{recursive:true});await fs.writeFile(path.join(dir,'.id'),String(id));
  for(const[k,v]of Object.entries(arquivos))if(NOMES.has(k))await fs.writeFile(path.join(dir,k),typeof v==='string'?v:Buffer.from(v));
  return dir});
 ipcMain.handle('pasta',async()=>{await fs.mkdir(base(),{recursive:true});return shell.openPath(base())});
 app.whenReady().then(()=>{atualizacoes();win=new BrowserWindow({width:1400,height:860,minWidth:700,minHeight:500,backgroundColor:'#241f3d',autoHideMenuBar:true,title:'Pincel low poly',webPreferences:{preload:path.join(__dirname,'preload.js')}});
  win.setMenu(null);win.maximize();win.webContents.setWindowOpenHandler(()=>({action:'deny'}));win.webContents.on('will-navigate',e=>e.preventDefault());
  win.loadFile(path.join(__dirname,'app','index.html'))});
 app.on('window-all-closed',()=>app.quit());
}
