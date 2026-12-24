import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import { exec } from 'child_process';
import util from 'util';
import fs from 'fs/promises';

process.on('uncaughtException', (err) => {
  if (err.code !== 'EPIPE') {
    console.error('Unhandled exception:', err);
  }
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const execAsync = util.promisify(exec);

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 600,
    height: 400,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true
    },
    autoHideMenuBar: true,
  });

  if (process.env.NODE_ENV === 'development' || !app.isPackaged) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, 'dist', 'index.html'));
  }
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});

// Configuration Persistence
const configPath = path.join(app.getPath('userData'), 'spider_booster_config.json');

ipcMain.handle('load-config', async () => {
  try {
    const data = await fs.readFile(configPath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    return null; // Return null if config doesn't exist
  }
});

ipcMain.handle('save-config', async (event, config) => {
  try {
    await fs.writeFile(configPath, JSON.stringify(config, null, 2), 'utf-8');
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// System Processes
const systemProcesses = [
  'explorer', 'taskmgr', 'searchhost', 'startmenuexperiencehost', 'textinputhost',
  'applicationframehost', 'systemsettings', 'cmd', 'conhost', 'powershell',
  'pwsh', 'svchost', 'dllhost', 'sihost', 'ctfmon', 'taskhostw', 'dwm',
  'csrss', 'lsass', 'winlogon', 'smss', 'services', 'spoolsv', 'fontdrvhost',
  'wininit', 'rtcsrv', 'wlanext', 'rundll32', 'smartscreen', 'securityhealthsystray',
  'wmiprvse', 'antimalware service executable', 'msmpeng', 'nissrv', 'lsaiso',
  'audiodg', 'dashost', 'backgroundtaskhost', 'backgroundtransferhost',
  'searchindexer', 'searchui', 'lockapp', 'shellexperiencehost', 'runtimebroker',
  'widgets', 'wudfhost', 'node'
];

ipcMain.handle('get-processes', async () => {
  try {
    const { stdout } = await execAsync('powershell -Command "Get-Process | Where-Object { $_.MainWindowTitle -and $_.MainWindowTitle.Trim() -ne \'\' -and $_.Path } | Select-Object Name, Id, Path, MainWindowTitle | ConvertTo-Json -Depth 2"');
    if (!stdout.trim()) return [];
    
    let processes = JSON.parse(stdout);
    if (!Array.isArray(processes)) processes = [processes];
    
    return processes.filter(p => {
      if (!p.Name) return false;
      const name = p.Name.toLowerCase();
      if (name.includes('electron') || name.includes('pcfaster') || name.includes('spider')) return false;
      if (systemProcesses.includes(name)) return false;
      return true;
    });
  } catch (error) {
    return [];
  }
});

ipcMain.handle('get-all-processes', async () => {
  try {
    const { stdout } = await execAsync('powershell -Command "Get-Process | Select-Object Name, Id, Path | ConvertTo-Json -Depth 2"');
    if (!stdout.trim()) return [];
    
    let processes = JSON.parse(stdout);
    if (!Array.isArray(processes)) processes = [processes];

    const protectedKeywords = [
      'electron', 'pcfaster', 'spider', 'node', 'code', 'vite', 'esbuild',
      'antigravity', 'language_server', 'gemini', 'windowsterminal', 'openconsole',
      'idle', 'system', 'registry', 'memory compression', 'secure system',
      'intel', 'nvidia', 'nvcontainer', 'nvdisplay', 'igfx', 'amd', 'radeon',
      'realtek', 'nahimic', 'dolby', 'audio', 'wmi', 'defender', 'security',
      'unsecapp', 'font', 'shell', 'runtime', 'search', 'startmenu',
      'textinput', 'widget', 'lockapp', 'wininit', 'winlogon', 'csrss',
      'lsass', 'smss', 'services', 'svchost', 'dwm', 'sihost', 'ctfmon',
      'conhost', 'powershell', 'pwsh', 'cmd', 'taskmgr', 'explorer'
    ];
    
    const seen = new Set();
    return processes.filter(p => {
      if (!p.Name) return false;
      const name = p.Name.toLowerCase();
      if (seen.has(name)) return false;
      if (systemProcesses.includes(name)) return false;
      if (protectedKeywords.some(k => name.includes(k))) return false;
      seen.add(name);
      return true;
    });
  } catch (error) {
    return [];
  }
});

ipcMain.handle('get-icon', async (event, exePath) => {
  if (!exePath) return null;
  try {
    const icon = await app.getFileIcon(exePath, { size: 'small' });
    return icon.toDataURL();
  } catch (error) {
    return null;
  }
});

ipcMain.handle('kill-process', async (event, processId) => {
  if (processId === process.pid) return { success: false, error: 'Cannot kill self' };
  try {
    await execAsync(`powershell -Command "Stop-Process -Id ${processId} -Force"`);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('kill-process-name', async (event, processName) => {
  const name = processName.toLowerCase();
  if (name.includes('electron') || name.includes('spider') || name.includes('node') || name.includes('code')) return { success: false };
  try {
    await execAsync(`powershell -Command "Stop-Process -Name '${processName}' -Force"`);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('set-priority', async (event, processName, priorityClass) => {
  try {
    await execAsync(`powershell -Command "(Get-Process -Name '${processName}').PriorityClass = '${priorityClass}'"`);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('force-gpu', async (event, exePath) => {
  try {
    if (!exePath) return { success: false };
    const key = `HKCU:\\Software\\Microsoft\\DirectX\\UserGpuPreferences`;
    await execAsync(`powershell -Command "if (!(Test-Path '${key}')) { New-Item -Path '${key}' -Force }; Set-ItemProperty -Path '${key}' -Name '${exePath}' -Value 'GpuPreference=2;'"`);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('set-dnd', async (event, enabled) => {
  try {
    const value = enabled ? 0 : 1;
    await execAsync(`powershell -Command "Set-ItemProperty -Path 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Notifications\\Settings' -Name 'NOC_GLOBAL_SETTING_TOASTS_ENABLED' -Value ${value}"`);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('set-power', async (event, mode) => {
  try {
    let guid = '381b4222-f694-41f0-9685-ff5bb260df2e'; // Balanced default
    if (mode === 'saver') guid = 'a1841308-3541-4fab-bc81-f71556f20b4a'; // Power Saver
    if (mode === 'performance') guid = '8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c'; // High Performance
    
    await execAsync(`powercfg -setactive ${guid}`);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('resize-window', (event, width, height) => {
  if (mainWindow) {
    mainWindow.setSize(width, height);
    mainWindow.center();
  }
  return true;
});
