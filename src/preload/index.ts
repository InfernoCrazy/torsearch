import { contextBridge, ipcRenderer } from 'electron'

console.log('preload loaded')
contextBridge.exposeInMainWorld('api', {
  search: (q: string) => ipcRenderer.invoke('search', q)
})
