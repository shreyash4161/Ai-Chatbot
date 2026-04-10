import { app, BrowserWindow, globalShortcut, ipcMain } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isDevelopment = Boolean(process.env.ELECTRON_RENDERER_URL);

let mainWindow;

const log = (...parts) => {
  console.log('[jarwis-electron]', ...parts);
};

app.disableHardwareAcceleration();
app.commandLine.appendSwitch('disable-gpu');
app.commandLine.appendSwitch('disable-software-rasterizer');

const focusAssistantWindow = () => {
  if (!mainWindow) {
    return;
  }

  if (mainWindow.isMinimized()) {
    mainWindow.restore();
  }

  mainWindow.show();
  mainWindow.focus();
  mainWindow.webContents.send('jarwis:focus-input');
};

const createWindow = async () => {
  if (mainWindow) {
    focusAssistantWindow();
    return;
  }

  mainWindow = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 1080,
    minHeight: 720,
    frame: false,
    show: false,
    backgroundColor: '#050816',
    title: 'JARWIS',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  const rendererUrl = process.env.ELECTRON_RENDERER_URL;
  const distEntry = path.join(__dirname, '../frontend/dist/index.html');

  mainWindow.once('ready-to-show', () => {
    log('window ready to show');
    mainWindow?.show();
    mainWindow?.focus();
  });

  mainWindow.webContents.on('did-fail-load', (_event, code, description, url) => {
    console.error('[jarwis-electron] renderer failed to load', {
      code,
      description,
      url
    });
  });

  mainWindow.webContents.on('render-process-gone', (_event, details) => {
    console.error('[jarwis-electron] renderer process gone', details);
  });

  if (rendererUrl) {
    log('loading renderer url', rendererUrl);
    await mainWindow.loadURL(rendererUrl);
  } else {
    log('loading renderer file', distEntry);
    await mainWindow.loadFile(distEntry);
  }

  mainWindow.on('closed', () => {
    log('window closed');
    mainWindow = null;
  });
};

app.whenReady().then(async () => {
  log('app ready', {
    appPath: app.getAppPath(),
    isDevelopment
  });

  await createWindow();

  globalShortcut.register('CommandOrControl+J', () => {
    log('global shortcut triggered');
    focusAssistantWindow();
  });

  app.on('activate', async () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      await createWindow();
      return;
    }

    focusAssistantWindow();
  });
}).catch((error) => {
  console.error('[jarwis-electron] startup failed', error);
  app.quit();
});

app.on('window-all-closed', () => {
  log('all windows closed');
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('will-quit', () => {
  log('app quitting');
  globalShortcut.unregisterAll();
});

app.on('browser-window-created', () => {
  log('browser window created');
});

app.on('web-contents-created', () => {
  log('web contents created');
});

process.on('uncaughtException', (error) => {
  console.error('[jarwis-electron] uncaught exception', error);
});

process.on('unhandledRejection', (reason) => {
  console.error('[jarwis-electron] unhandled rejection', reason);
});

ipcMain.on('jarwis:window:minimize', () => {
  mainWindow?.minimize();
});

ipcMain.on('jarwis:window:close', () => {
  mainWindow?.close();
});
