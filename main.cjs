'use strict';
const { app, BrowserWindow, Menu, ipcMain, session } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { parseServerUrl, readConfig, saveConfig } = require('./server-config.cjs');

app.setName('Shelf Desktop');
app.setPath('userData', path.join(app.getPath('appData'), 'Shelf Desktop'));
const settingsPath = path.join(__dirname, 'server-setup.html');
const settingsUrl = pathToFileURL(settingsPath).href;
const configFile = path.join(app.getPath('userData'), 'server.json');
const configPaths = [configFile, process.env.AUDIO_SHELF_CONFIG, path.join(__dirname, 'server.json')];

let active;
let changing = false;
let current = '';
let message = '';

function replaceWindow(kind, options) {
  changing = true;
  if (active && !active.window.isDestroyed()) active.window.destroy();
  try {
    const window = new BrowserWindow(options);
    const state = { kind, window };
    active = state;
    window.on('closed', () => { if (active === state) active = undefined; });
    return state;
  } finally { changing = false; }
}

function allowed(sender) {
  return active?.kind === 'setup' && sender.sender === active.window.webContents &&
    sender.senderFrame && !sender.senderFrame.parent && sender.senderFrame.url === settingsUrl;
}

function showSetup(note = '') {
  if (active?.kind === 'setup') { active.window.focus(); return; }
  message = note;
  const { window } = replaceWindow('setup', {
    width: 540, height: 390, minWidth: 380, minHeight: 330,
    show: false, title: 'Server settings',
    webPreferences: {
      preload: path.join(__dirname, 'setup-preload.cjs'),
      partition: 'shelf-setup',
      nodeIntegration: false, contextIsolation: true, sandbox: true, webSecurity: true
    }
  });
  const web = window.webContents;
  web.setWindowOpenHandler(() => ({ action: 'deny' }));
  web.on('will-navigate', (event) => event.preventDefault());
  web.on('will-redirect', (event) => event.preventDefault());
  window.once('ready-to-show', () => window.show());
  void window.loadFile(settingsPath);
}

async function showServer(value) {
  const server = parseServerUrl(value);
  const view = replaceWindow('server', {
    width: 1200, height: 800, title: 'AudioShelfDesktop',
    webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true, webSecurity: true }
  });
  const web = view.window.webContents;
  function sameOrigin(target) {
    try { return new URL(target).origin === server.origin; } catch { return false; }
  }
  web.setWindowOpenHandler(() => ({ action: 'deny' }));
  for (const event of ['will-navigate', 'will-redirect']) {
    web.on(event, (details, legacyUrl) => {
      if (!sameOrigin(details.url ?? legacyUrl)) details.preventDefault();
    });
  }
  try { await view.window.loadURL(server.href); }
  catch {
    if (active === view && !view.window.isDestroyed()) {
      showSetup('Could not open this server. Check the address, your network and the server’s HTTPS certificate.');
    }
  }
}

app.whenReady().then(() => {
  for (const s of [session.defaultSession, session.fromPartition('shelf-setup')]) {
    s.setPermissionRequestHandler((_web, _permission, cb) => cb(false));
    s.setPermissionCheckHandler(() => false);
  }
  ipcMain.handle('server-setup:read', (event) => {
    if (!allowed(event)) throw new Error('Server settings are only available in the setup window.');
    return { serverUrl: current, message };
  });
  ipcMain.handle('server-setup:save', (event, value) => {
    if (!allowed(event)) return { ok: false, error: 'Server settings are only available in the setup window.' };
    let target;
    try { target = parseServerUrl(value); }
    catch (error) { return { ok: false, error: error.message }; }
    try { saveConfig(configFile, target); }
    catch { return { ok: false, error: 'Could not save the address. Check your user profile permissions.' }; }
    current = target.href;
    return { ok: true };
  });
  ipcMain.on('server-setup:open', (event) => {
    if (allowed(event) && current) void showServer(current);
  });
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(process.platform === 'darwin' ? [{ role: 'appMenu' }] : []),
    { label: 'Server', submenu: [
      { label: 'Change Server Address', click: () => showSetup() },
      { type: 'separator' }, { role: 'quit' }
    ] },
    { role: 'editMenu' },
    { role: 'viewMenu' }
  ]));
  current = readConfig(configPaths);
  if (current && !process.argv.includes('--configure')) void showServer(current);
  else showSetup();
});

app.on('window-all-closed', () => {
  if (!changing && BrowserWindow.getAllWindows().length === 0) app.quit();
});
