'use strict';

// Preload script — runs before the renderer process loads
// In this app, the renderer only uses standard Web APIs (DOM, localStorage, fetch),
// so the preload is minimal. contextIsolation is enabled for security.

const { contextBridge } = require('electron');

// Expose a simple API to the renderer if needed in the future
contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  isElectron: true
});
