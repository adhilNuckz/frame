const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const os = require('os');

// Start servers
require('./server/httpServer');
require('./server/signaling');

let mainWindow = null;

// Function to get LAN IP address
function getLanIP() {
  const interfaces = os.networkInterfaces();
  for (const devName in interfaces) {
    const iface = interfaces[devName];
    for (let i = 0; i < iface.length; i++) {
      const alias = iface[i];
      if (alias.family === 'IPv4' && !alias.internal && alias.address.startsWith('192.168.')) {
        return alias.address;
      }
    }
  }
  // Fallback to other private network ranges
  for (const devName in interfaces) {
    const iface = interfaces[devName];
    for (let i = 0; i < iface.length; i++) {
      const alias = iface[i];
      if (alias.family === 'IPv4' && !alias.internal) {
        return alias.address;
      }
    }
  }
  return 'localhost';
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 700,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true
    },
    resizable: true,
    title: 'Screen Share',
    icon: path.join(__dirname, 'assets/icon.png')
  });

  // Load the owner interface
  mainWindow.loadFile(path.join(__dirname, 'renderer/owner.html'));

  // Open DevTools in development
  // mainWindow.webContents.openDevTools();

  mainWindow.on('closed', () => {
    mainWindow = null;
    app.quit();
  });
}

// IPC handler to get LAN IP
ipcMain.handle('get-lan-ip', async () => {
  return getLanIP();
});

// IPC handler to get desktop sources
ipcMain.handle('get-sources', async () => {
  const { desktopCapturer } = require('electron');
  const sources = await desktopCapturer.getSources({ 
    types: ['screen'],
    thumbnailSize: { width: 1920, height: 1080 }
  });
  return sources;
});

app.whenReady().then(() => {
  createWindow();
  
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Log the LAN IP on startup
console.log('LAN IP Address:', getLanIP());
console.log('Share this URL with viewers: http://' + getLanIP() + ':3000');
