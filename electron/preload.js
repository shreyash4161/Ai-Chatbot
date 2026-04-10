import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('jarwisDesktop', {
  minimizeWindow: () => ipcRenderer.send('jarwis:window:minimize'),
  closeWindow: () => ipcRenderer.send('jarwis:window:close'),
  onFocusInput: (callback) => {
    const listener = () => callback();
    ipcRenderer.on('jarwis:focus-input', listener);

    return () => {
      ipcRenderer.removeListener('jarwis:focus-input', listener);
    };
  }
});
