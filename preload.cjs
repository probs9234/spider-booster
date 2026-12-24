const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getProcesses: () => ipcRenderer.invoke('get-processes'),
  getAllProcesses: () => ipcRenderer.invoke('get-all-processes'),
  getIcon: (path) => ipcRenderer.invoke('get-icon', path),
  killProcess: (processId) => ipcRenderer.invoke('kill-process', processId),
  killProcessByName: (processName) => ipcRenderer.invoke('kill-process-name', processName),
  setPriority: (processName, priorityClass) => ipcRenderer.invoke('set-priority', processName, priorityClass),
  loadConfig: () => ipcRenderer.invoke('load-config'),
  saveConfig: (config) => ipcRenderer.invoke('save-config', config),
  forceGpu: (exePath) => ipcRenderer.invoke('force-gpu', exePath),
  setDnd: (enabled) => ipcRenderer.invoke('set-dnd', enabled),
  setPower: (mode) => ipcRenderer.invoke('set-power', mode),
  resizeWindow: (w, h) => ipcRenderer.invoke('resize-window', w, h)
});
