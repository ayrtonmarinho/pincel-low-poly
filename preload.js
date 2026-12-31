const {contextBridge,ipcRenderer}=require('electron');const i=(c,d)=>ipcRenderer.invoke(c,d);
contextBridge.exposeInMainWorld('pincel',{guardar:d=>i('guardar',d),tts:d=>i('tts',d),pasta:()=>i('pasta'),versao:()=>i('versao'),verificar:()=>i('verificar'),baixar:()=>i('baixar'),instalar:()=>i('instalar'),aoAtualizar:f=>ipcRenderer.on('atualiza',(_e,d)=>f(d))});
