const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('connection',{
 current:()=>ipcRenderer.invoke('connection:current'),
 save:value=>ipcRenderer.invoke('connection:save',value)
});
