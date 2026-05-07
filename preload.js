const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getPomodoros: () => ipcRenderer.invoke('getPomodoros'),
  incrementPomodoros: () => ipcRenderer.invoke('incrementPomodoros'),
  showNotification: (title, body) => ipcRenderer.invoke('showNotification', title, body),
  onUpdatePomodoros: (callback) => ipcRenderer.on('updatePomodoros', callback)
});
