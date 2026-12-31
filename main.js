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
 /* Tabletop Simulator: modelos na pasta do cenário e objeto salvo direto no jogo */
 ipcMain.handle('tts',async(_e,{nome,arquivos,modelo})=>{
  const n=limpo(nome),d=new Date(),p2=v=>String(v).padStart(2,'0'),dir=path.join(base(),'Tabletop Simulator',n,`${d.getFullYear()}${p2(d.getMonth()+1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}${p2(d.getSeconds())}`);
  await fs.mkdir(dir,{recursive:true});
  for(const[k,v]of Object.entries(arquivos))if(/^(bloco|colisor)_\w{2,8}\.obj$|^paleta\.png$/.test(k))await fs.writeFile(path.join(dir,k),Buffer.from(v));
  const json=String(modelo).split('@@BASE@@').join(JSON.stringify('file:///'+dir+path.sep).slice(1,-1));JSON.parse(json);
  await fs.writeFile(path.join(dir,'cenario-tts.json'),json);
  const jogo=path.join(app.getPath('documents'),'My Games','Tabletop Simulator');let ok=false;
  if(await fs.stat(jogo).catch(()=>null)){const alvo=path.join(jogo,'Saves','Saved Objects','Pincel Low Poly');await fs.mkdir(alvo,{recursive:true});await fs.writeFile(path.join(alvo,n+'.json'),json);await fs.copyFile(path.join(dir,'paleta.png'),path.join(alvo,n+'.png')).catch(()=>{});ok=true}
  return{jogo:ok,nome:n,pasta:dir}});
 ipcMain.handle('pasta',async()=>{await fs.mkdir(base(),{recursive:true});return shell.openPath(base())});
 app.whenReady().then(()=>{atualizacoes();win=new BrowserWindow({width:1400,height:860,minWidth:700,minHeight:500,backgroundColor:'#241f3d',autoHideMenuBar:true,title:'Pincel low poly',webPreferences:{preload:path.join(__dirname,'preload.js')}});
  win.setMenu(null);win.maximize();win.webContents.setWindowOpenHandler(()=>({action:'deny'}));win.webContents.on('will-navigate',e=>e.preventDefault());
  win.loadFile(path.join(__dirname,'app','index.html'))});
 app.on('window-all-closed',()=>app.quit());
}
