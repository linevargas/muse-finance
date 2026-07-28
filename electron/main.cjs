const { app, BrowserWindow } = require("electron");

function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      devTools: true,
    },
  });

  win.loadURL("http://localhost:8080/");

  win.webContents.openDevTools();
}

app.whenReady().then(() => {
  createWindow();
});