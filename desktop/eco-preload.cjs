const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("readtrackDesktop", {
  connectEcho: (invite) => ipcRenderer.invoke("eco:connect", invite),
});
