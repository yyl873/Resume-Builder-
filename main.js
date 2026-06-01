'use strict';

const { app, BrowserWindow, shell } = require('electron');
const path = require('path');

// Keep a global reference to prevent GC
let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    title: 'Resume Builder — AI简历制作工具',
    icon: path.join(__dirname, 'build', 'icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      // Allow loading CDN scripts (html2canvas, sortablejs, tesseract, pdfjs)
      // and LLM API calls
    }
  });

  // Load the app
  mainWindow.loadFile('resume-builder.html');

  // Hide the default menu bar for a cleaner look
  mainWindow.setMenuBarVisibility(false);

  // Open external links in the default browser (API key pages etc.)
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// App lifecycle
app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  // On macOS, apps typically stay active until Cmd+Q
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  // On macOS, re-create window when dock icon clicked
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
