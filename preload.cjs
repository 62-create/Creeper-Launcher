const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('creeper', {
  listVersions: () => ipcRenderer.invoke('versions:list'),
  getSettings: () => ipcRenderer.invoke('settings:get'),
  saveSettings: s => ipcRenderer.invoke('settings:save', s),
  login: () => ipcRenderer.invoke('auth:login'),
  launch: o => ipcRenderer.invoke('game:launch', o),
  logout: () => ipcRenderer.invoke('auth:logout'),
  openFolder: () => ipcRenderer.invoke('folder:open'),
  onProgress: cb => ipcRenderer.on('game:progress', (_e, d) => cb(d)),
  onLog: cb => ipcRenderer.on('game:log', (_e, d) => cb(d)),
  onStatus: cb => ipcRenderer.on('game:status', (_e, d) => cb(d))
});