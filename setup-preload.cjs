'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('serverSetup', {
  read: () => ipcRenderer.invoke('server-setup:read'),
  save: (value) => ipcRenderer.invoke('server-setup:save', value),
  open: () => ipcRenderer.send('server-setup:open')
});
