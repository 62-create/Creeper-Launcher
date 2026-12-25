const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const https = require('node:https');

let win;
let launcher = null;
const settingsPath = () => path.join(app.getPath('userData'), 'settings.json');
function readSettings() {
  try { return JSON.parse(fs.readFileSync(settingsPath(), 'utf8')); }
  catch { return { ram: 4, minRam: 2, width: 1280, height: 720, javaPath: '', clientId: '' }; }
}
function saveSettings(s) {
  const old = readSettings();
  const next = { ...old, ...s };
  fs.writeFileSync(settingsPath(), JSON.stringify(next, null, 2));
  return next;
}
function createWindow() {
  win = new BrowserWindow({
    width: 1320, height: 850, minWidth: 1000, minHeight: 680,
    backgroundColor: '#080d0b',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true, nodeIntegration: false, sandbox: true
    }
  });
  win.loadFile(path.join(__dirname, 'index.html'));
}
function send(channel, payload) { if (win && !win.isDestroyed()) win.webContents.send(channel, payload); }
function getJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, res => {
      let body = '';
      res.on('data', d => body += d);
      res.on('end', () => {
        if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode}`));
        try { resolve(JSON.parse(body)); } catch (e) { reject(e); }
      });
    }).on('error', reject);
  });
}
app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });

ipcMain.handle('versions:list', async () => {
  const manifest = await getJson('https://piston-meta.mojang.com/mc/game/version_manifest_v2.json');
  return {
    latest: manifest.latest,
    versions: manifest.versions.map(v => ({ id: v.id, type: v.type, releaseTime: v.releaseTime }))
  };
});
ipcMain.handle('settings:get', () => readSettings());
ipcMain.handle('settings:save', (_e, s) => saveSettings(s));
ipcMain.handle('folder:open', () => shell.openPath(path.join(app.getPath('appData'), '.creeper-launcher')));
ipcMain.handle('auth:login', async () => {
  const settings = readSettings();
  if (!settings.clientId) throw new Error('Сначала укажи Microsoft OAuth Client ID в настройках. Инструкция есть в README.');
  const { Microsoft } = require('minecraft-java-core');
  const account = await Microsoft.auth({ client_id: settings.clientId, type: 'electron' });
  const profile = account.profile || account;
  const name = profile.name || profile.username || 'Игрок';
  const uuid = profile.id || profile.uuid || '';
  saveSettings({ playerName: name, playerUuid: uuid, authData: account });
  return { name, uuid };
});
ipcMain.handle('game:launch', async (_e, opts) => {
  const settings = readSettings();
  if (!settings.authData) throw new Error('Сначала войди через Microsoft.');
  const { Launch } = require('minecraft-java-core');
  launcher = new Launch();
  launcher.on('progress', p => send('game:progress', p));
  launcher.on('data', line => send('game:log', String(line)));
  launcher.on('close', () => send('game:status', { state: 'closed' }));
  const root = path.join(app.getPath('appData'), '.creeper-launcher');
  const config = {
    root,
    authenticator: settings.authData,
    version: opts.version,
    loader: opts.loader && opts.loader !== 'vanilla'
      ? { type: opts.loader, build: 'latest' } : undefined,
    memory: { min: `${settings.minRam}G`, max: `${settings.ram}G` },
    resolution: { width: settings.width, height: settings.height },
    javaPath: settings.javaPath || undefined
  };
  send('game:status', { state: 'preparing' });
  await launcher.launch(config);
  send('game:status', { state: 'running' });
  return { ok: true };
});
ipcMain.handle('auth:logout', () => {
  saveSettings({ authData: null, playerName: null, playerUuid: null });
  return true;
});