const { app, BrowserWindow } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const http = require('http');

let mainWindow;
let pythonProcess;

function waitForBackend(retries = 30) {
  return new Promise((resolve, reject) => {
    const check = (n) => {
      http.get('http://127.0.0.1:5050/health', (res) => {
        if (res.statusCode === 200) resolve();
        else if (n > 0) setTimeout(() => check(n - 1), 500);
        else reject('Backend not ready');
      }).on('error', () => {
        if (n > 0) setTimeout(() => check(n - 1), 500);
        else reject('Backend not ready');
      });
    };
    check(retries);
  });
}

async function startBackend() {
  const isDev = !app.isPackaged;
  let backendPath, pythonExec;

  if (isDev) {
    backendPath = path.join(__dirname, '..', 'backend');
    pythonExec = 'python3';
  } else {
    backendPath = path.join(process.resourcesPath, 'backend');
    pythonExec = path.join(process.resourcesPath, 'venv', 'bin', 'python3');
  }

  console.log('Starting backend at:', backendPath);
  console.log('Using python:', pythonExec);

  pythonProcess = spawn(pythonExec, ['app.py'], {
    cwd: backendPath,
    env: { ...process.env, PORT: '5050' }
  });

  pythonProcess.stdout.on('data', d => console.log('[Python]', d.toString()));
  pythonProcess.stderr.on('data', d => console.error('[Python ERR]', d.toString()));
  pythonProcess.on('error', e => console.error('[Python SPAWN ERROR]', e));
  pythonProcess.on('exit', code => console.log('[Python EXIT]', code));

  await waitForBackend();
}

async function createWindow() {
  try {
    await startBackend();
    console.log('Backend started successfully');
  } catch (e) {
    console.error('Backend failed to start:', e);
  }

  mainWindow = new BrowserWindow({
    width: 1100,
    height: 780,
    minWidth: 900,
    minHeight: 650,
    titleBarStyle: 'hiddenInset',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    backgroundColor: '#0a0f1e'
  });

  mainWindow.loadFile('index.html');

  // Open devtools to see errors
  mainWindow.webContents.openDevTools();
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (pythonProcess) pythonProcess.kill();
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});