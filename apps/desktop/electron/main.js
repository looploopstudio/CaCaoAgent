import { app, BrowserWindow, session, desktopCapturer, nativeTheme, ipcMain, dialog } from "electron";
import path from "path";
import { fileURLToPath } from "url";
import pkg from "electron-updater";
const { autoUpdater } = pkg;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isDev = !app.isPackaged;

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    autoHideMenuBar: true,
    icon: path.join(__dirname, "../public/logo.png"),
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (isDev) {
    // Vite dev server URL
    mainWindow.loadURL("http://localhost:5173");
  } else {
    // Production build
    mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
    if (permission === 'media') {
      callback(true);
    } else {
      callback(false);
    }
  });

  session.defaultSession.setPermissionCheckHandler((webContents, permission) => {
    if (permission === 'media') {
      return true;
    }
    return false;
  });

  session.defaultSession.setDisplayMediaRequestHandler((request, callback) => {
    desktopCapturer.getSources({ types: ['screen', 'window'] }).then((sources) => {
      // Tự động cấp quyền stream màn hình đầu tiên (hoặc system audio)
      const selectedSource = sources.find(s => s.name === 'Entire screen') || sources[0];
      callback({ video: selectedSource, audio: 'loopback' });
    }).catch(err => {
      console.log('Error getting sources:', err);
    });
  });

  ipcMain.on("set-theme", (event, theme) => {
    nativeTheme.themeSource = theme;
  });

  createWindow();

  // --- Auto Updater Logic ---
  autoUpdater.logger = console;
  autoUpdater.autoDownload = true;
  
  autoUpdater.on('update-available', (info) => {
    console.log('Update available:', info.version);
  });

  autoUpdater.on('update-downloaded', (info) => {
    dialog.showMessageBox({
      type: 'info',
      title: 'Có bản cập nhật mới (CaCao Agent)',
      message: `Phiên bản mới ${info.version} đã được tải về thành công ngầm dưới nền.\n\nBạn có muốn khởi động lại ứng dụng để cập nhật ngay và luôn không?`,
      buttons: ['Khởi động lại ngay', 'Để sau (Lần sau mở app)']
    }).then((result) => {
      if (result.response === 0) {
        autoUpdater.quitAndInstall();
      }
    });
  });

  if (!isDev) {
    autoUpdater.checkForUpdatesAndNotify();
  }
  // -------------------------

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
