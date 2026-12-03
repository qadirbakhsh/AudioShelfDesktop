'use strict';
const { app, BrowserWindow, dialog } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

function serverUrl(value) {
  if (typeof value !== 'string' || !value.trim()) throw new Error('Enter your Audiobookshelf HTTPS URL in the configuration file.');
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
    throw new Error('Use a trusted HTTPS server URL without credentials, a query, or a fragment.');
  }
  return url;
}

app.setName('Shelf Desktop');
app.setPath('userData', path.join(app.getPath('appData'), 'Shelf Desktop'));

app.whenReady().then(async () => {
  let server;
  const configPath = process.env.AUDIO_SHELF_CONFIG || path.join(__dirname, 'server.json');
  try {
    const settings = fs.readFileSync(configPath, 'utf8').replace(/^\uFEFF/, '');
    server = serverUrl(JSON.parse(settings).serverUrl);
  } catch (error) {
    dialog.showErrorBox('Configure Shelf Desktop', error.code === 'ENOENT'
      ? 'Copy server.example.json to server.json and enter your server HTTPS URL.'
      : error.message + '\n\nConfiguration: ' + configPath);
    app.quit();
    return;
  }

  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    autoHideMenuBar: true,
    webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true, webSecurity: true }
  });
  const web = win.webContents;
  function sameOrigin(target) {
    try { return new URL(target).origin === server.origin; } catch { return false; }
  }
  web.session.setPermissionRequestHandler((_web, _permission, reply) => reply(false));
  web.session.setPermissionCheckHandler(() => false);
  web.setWindowOpenHandler(() => ({ action: 'deny' }));
  for (const event of ['will-navigate', 'will-redirect']) {
    web.on(event, (navigation, legacyUrl) => {
      if (!sameOrigin(navigation.url ?? legacyUrl)) navigation.preventDefault();
    });
  }
  try {
    await win.loadURL(server.href);
  } catch (error) {
    if (!win.isDestroyed()) {
      dialog.showErrorBox('Could not open server', error.message);
      win.close();
    }
  }
});
app.on('window-all-closed', () => app.quit());
