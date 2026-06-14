
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('rcxBridge', {
  minimize:      ()  => ipcRenderer.send('window:minimize'),
  maximize:      ()  => ipcRenderer.send('window:maximize'),
  close:         ()  => ipcRenderer.send('window:close'),
  isMaximized:   ()  => ipcRenderer.invoke('window:isMaximized'),
  onMaximized:   (cb) => ipcRenderer.on('window:maximized', (_e, val) => cb(val)),
  platform: process.platform,
});