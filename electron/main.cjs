const { app, BrowserWindow, screen, ipcMain, protocol, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { autoUpdater } = require('electron-updater');

const MUSIC_DIR = path.join(app.getPath('documents'), 'DesktopPet', 'Music');
const AUDIO_EXT = new Set(['.mp3', '.m4a', '.wav', '.ogg', '.flac']);

protocol.registerSchemesAsPrivileged([
  {
    scheme: 'music',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      stream: true,
      corsEnabled: true,
    },
  },
]);

function ensureMusicDir() {
  try {
    fs.mkdirSync(MUSIC_DIR, { recursive: true });
  } catch (err) {
    console.warn('创建音乐目录失败:', err);
  }
}

function listTracks() {
  try {
    const files = fs.readdirSync(MUSIC_DIR);
    return files
      .filter((f) => AUDIO_EXT.has(path.extname(f).toLowerCase()))
      .map((f) => ({
        src: `music:///${encodeURIComponent(f)}`,
        title: path.basename(f, path.extname(f)),
      }));
  } catch {
    return [];
  }
}

function createWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;

  const win = new BrowserWindow({
    width,
    height,
    x: 0,
    y: 0,
    transparent: true,
    frame: false,
    alwaysOnTop: false,
    skipTaskbar: true,
    resizable: false,
    movable: false,
    hasShadow: false,
    focusable: true,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      backgroundThrottling: false,
    },
  });

  win.setIgnoreMouseEvents(true, { forward: true });

  ipcMain.on('pet:set-ignore-mouse', (_event, ignore) => {
    win.setIgnoreMouseEvents(ignore, { forward: true });
  });

  ipcMain.on('app:quit', () => {
    app.quit();
  });

  // 提醒触发：临时把窗口拉到最上层
  ipcMain.on('pet:bring-to-top', (_event, durationMs = 6000) => {
    const prev = win.isAlwaysOnTop();
    win.setAlwaysOnTop(true, 'screen-saver');
    win.showInactive();
    setTimeout(() => {
      try {
        win.setAlwaysOnTop(prev);
      } catch {}
    }, Math.max(1000, Math.min(20000, durationMs)));
  });

  // --- 自动更新 ---
  autoUpdater.autoDownload = true;       // 发现新版自动下载
  autoUpdater.autoInstallOnAppQuit = true; // 退出时静默安装

  const send = (channel, payload) => {
    if (!win.isDestroyed()) win.webContents.send(channel, payload);
  };

  autoUpdater.on('checking-for-update', () => send('updater:checking'));
  autoUpdater.on('update-available', (info) => send('updater:available', info));
  autoUpdater.on('update-not-available', (info) => send('updater:not-available', info));
  autoUpdater.on('error', (err) => send('updater:error', String(err && err.message || err)));
  autoUpdater.on('download-progress', (p) => send('updater:progress', p));
  autoUpdater.on('update-downloaded', (info) => send('updater:downloaded', info));

  ipcMain.handle('updater:check', async () => {
    try {
      const r = await autoUpdater.checkForUpdates();
      return { ok: true, version: r?.updateInfo?.version };
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  });
  ipcMain.handle('updater:current-version', () => app.getVersion());
  ipcMain.on('updater:quit-and-install', () => {
    autoUpdater.quitAndInstall(false, true);
  });

  // app 启动后延迟 3s 自动后台查一次
  if (process.env.NODE_ENV !== 'development') {
    setTimeout(() => {
      autoUpdater.checkForUpdates().catch((err) => console.warn('[updater] startup check failed:', err.message));
    }, 3000);
  }

  ipcMain.handle('music:list', () => listTracks());
  ipcMain.handle('music:dir', () => MUSIC_DIR);
  ipcMain.on('music:open-dir', async () => {
    ensureMusicDir();
    const result = await shell.openPath(MUSIC_DIR);
    if (result) console.warn('[music] openPath error:', result);
  });

  if (process.env.NODE_ENV === 'development') {
    win.loadURL('http://localhost:5173');
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(() => {
  ensureMusicDir();

  protocol.handle('music', async (request) => {
    try {
      const stripped = request.url.replace(/^music:\/\/+/, '').replace(/\/+$/, '');
      let filename = decodeURIComponent(stripped);
      // 旧 URL 把中文文件名当 hostname 后被 IDNA 编码成 xn--...，转回来
      if (/(^|\.)xn--/i.test(filename)) {
        try {
          filename = require('node:url').domainToUnicode(filename);
        } catch {}
      }
      if (!filename) {
        return new Response('empty filename', { status: 400 });
      }
      const fullPath = path.join(MUSIC_DIR, filename);
      if (!fullPath.startsWith(MUSIC_DIR)) {
        console.warn('[music] forbidden path:', filename);
        return new Response('forbidden', { status: 403 });
      }
      const data = await require('node:fs/promises').readFile(fullPath);
      const ext = path.extname(filename).toLowerCase();
      const mime = {
        '.mp3': 'audio/mpeg',
        '.m4a': 'audio/mp4',
        '.wav': 'audio/wav',
        '.ogg': 'audio/ogg',
        '.flac': 'audio/flac',
      }[ext] || 'audio/mpeg';
      return new Response(data, { headers: { 'Content-Type': mime } });
    } catch (err) {
      console.warn('[music] read failed:', request.url, err.message);
      return new Response('not found', { status: 404 });
    }
  });

  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});


