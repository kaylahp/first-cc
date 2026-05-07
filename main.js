const { app, BrowserWindow, Tray, Menu, Notification, nativeImage, ipcMain } = require('electron');
const path = require('path');
const Store = require('electron-store');

const store = new Store();

let mainWindow;
let tray;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 320,
    height: 420,
    resizable: false,
    center: true,
    title: '番茄钟',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js')
    }
  });

  mainWindow.loadFile('index.html');

  mainWindow.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });
}

function createTray() {
  const icon = nativeImage.createFromDataURL('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAABHNCSVQICAgIfAhkiAAAAAlwSFlzAAAA7AAAAOwBeShxvQAAABl0RVh0U29mdHdhcmUAd3d3Lmlua3NjYXBlLm9yZ5vuPBoAAAKdSURBVFiFvddPaBNRHMD/5y1Na1OtWqmDThoigh6KiHrxIIiIeBAPXrx4EA96EERBnwQ9eREvnjx4EQ96EERB9OCJ4MGDePAgHrx4UBy0Dtqitfad9Oa9Lo3pTW/60h+S3ryZhPve9/7x3tvFXDKZhBBCaAkhhBBCCCGEEEIIIYQQQgghhBBCCCH+OJICvQKsA6NAFWgA+4f7jwG1sA7sA9eAN8BtYL2n1xcBvQIsAZ+AW0APeH+4/0vAb+AKsAhUAdeAm0Cj19cvA0eA+8AocBd4APQHfH0JOA7cBE4Ab4FHwL0CX18BjgN3gZPAQ+AJcK/A15eBE8Ad4ATwAHgM3C/w9RXgOHAHOM47wH3gUYmvLwEngdvACd4B7gFPLvYLXAKWAteBY8B14OGyX+AKsBC4BhwBbgIPV/oFLgMLgavAMeAK8GjFL3AJWAxcAY4Al4E/X/YLXAbmA5eBI8BF4M+lf4HLwEzgEnAYuAA8/rFf4DIwG7gIHAIuAI+W/QKXgZnAReA6cAR4sOIXuAzMBi4BR4HzwIMVv8BlYC5wCTgGnAPur/gFLgPzgWPAaeA0cGfFX8Bl4CBwEjgFnAJOA6eW/QVCAqeBU8Ap4BRwCjgFnAJOA6eB08Bp4DRwGjgNnAZOA6eB08Bp4DRwGjgNnAZOA6eB08Bp4DRw+h9c+g1t9m8R8rL3KAAAAABJRU5ErkJggg==');

  tray = new Tray(icon);

  const contextMenu = Menu.buildFromTemplate([
    { label: '显示', click: () => mainWindow.show() },
    { type: 'separator' },
    { label: '退出', click: () => { app.isQuitting = true; app.quit(); } }
  ]);

  tray.setContextMenu(contextMenu);
  tray.on('click', () => mainWindow.show());
}

function getResetDate() {
  return store.get('resetDate', '');
}

function setResetDate(date) {
  store.set('resetDate', date);
}

function getPomodoros() {
  const today = new Date().toDateString();
  if (getResetDate() !== today) {
    setResetDate(today);
    store.set('pomodoros', 0);
  }
  return store.get('pomodoros', 0);
}

function incrementPomodoros() {
  const count = getPomodoros() + 1;
  store.set('pomodoros', count);
  return count;
}

function showNotification(title, body) {
  if (Notification.isSupported()) {
    new Notification({ title, body }).show();
  }
}

ipcMain.handle('getPomodoros', () => getPomodoros());
ipcMain.handle('incrementPomodoros', () => incrementPomodoros());
ipcMain.handle('showNotification', (event, title, body) => showNotification(title, body));

app.whenReady().then(() => {
  createWindow();
  createTray();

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

app.on('before-quit', () => {
  app.isQuitting = true;
});
