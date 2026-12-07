import { app, BrowserWindow, ipcMain, shell } from 'electron'
import path from 'path'
import fs from 'fs'
import axios from 'axios'
import { getCookies, setCookies } from './auth'
import { searchRutor } from '../parsers/rutor'
import { searchNnmClub } from '../parsers/nnmclub'
import { searchRuTracker } from '../parsers/rutracker'
import { searchLostFilm } from '../parsers/lostfilm'
import { searchTapochek } from '../parsers/tapochek'

process.on('uncaughtException', (err) => {
  require('fs').appendFileSync('F:\\!Test AI\\Torsearch\\launch.log', `uncaughtException: ${err}\n`)
})

let settingsWindow: BrowserWindow | null = null
let mainWindow: BrowserWindow | null = null
let settingsFollows = true
let lastMainBounds: Electron.Rectangle | null = null
function createSettingsWindow() {
  if (settingsWindow && !settingsWindow.isDestroyed()) {
    settingsWindow.focus()
    return settingsWindow
  }
  let bounds: any = {}
  try { bounds = JSON.parse(fs.readFileSync(path.join(app.getPath('userData'), 'settings-bounds.json'), 'utf8')) } catch {}
  settingsWindow = new BrowserWindow({
    width: 460,
    height: 660,
    x: bounds.x,
    y: bounds.y,
    resizable: false,
    maximizable: false,
    minimizable: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  })
  settingsWindow.loadFile(path.join(__dirname, '../renderer/settings.html'))
  settingsWindow.on('close', () => {
    try { fs.writeFileSync(path.join(app.getPath('userData'), 'settings-bounds.json'), JSON.stringify(settingsWindow!.getBounds())) } catch {}
  })
  settingsWindow.on('closed', () => { settingsWindow = null; settingsFollows = true })
  return settingsWindow
}

function createWindow() {
  const fs = require('fs')
  fs.appendFileSync('F:\\!Test AI\\Torsearch\\launch.log', 'createWindow\n')
  const path = require('path')
  const boundsFile = path.join(app.getPath('userData'), 'bounds.json')
  let bounds = { width: 1100, height: 700 }
  try { bounds = JSON.parse(fs.readFileSync(boundsFile, 'utf8')) } catch {}
  const win = new BrowserWindow({
    width: bounds.width,
    height: bounds.height,
    x: bounds.x,
    y: bounds.y,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  })
  mainWindow = win
  lastMainBounds = win.getBounds()
  win.on('move', () => {
    if (!settingsWindow || settingsWindow.isDestroyed()) { lastMainBounds = win.getBounds(); return }
    const nb = win.getBounds()
    if (lastMainBounds) {
      const dx = nb.x - lastMainBounds.x
      const dy = nb.y - lastMainBounds.y
      if (dx || dy) {
        const sb = settingsWindow.getBounds()
        settingsWindow.setBounds({ x: sb.x + dx, y: sb.y + dy, width: sb.width, height: sb.height })
      }
    }
    lastMainBounds = nb
  })
  require('fs').appendFileSync('F:\\!Test AI\\Torsearch\\launch.log', 'BrowserWindow created\n')
  if (process.env.ELECTRON_RENDERER_URL) {
    win.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    win.loadFile(path.join(__dirname, '../renderer/index.html'))
  }
  win.on('close', () => {
    if (settingsWindow && !settingsWindow.isDestroyed()) settingsWindow.close()
    fs.writeFileSync(boundsFile, JSON.stringify(win.getBounds()))
  })
  return win
}

app.commandLine.appendSwitch('disable-blink-features', 'AutomationControlled')
app.commandLine.appendSwitch('disable-features', 'IsolateOrigins,site-per-process')
const gotLock = app.requestSingleInstanceLock()
if (!gotLock) {
  app.quit()
  process.exit(0)
}
app.on('second-instance', () => {
  const wins = BrowserWindow.getAllWindows()
  if (wins.length) { wins[0].focus() }
})

app.whenReady().then(() => {
  const fs = require('fs')
  fs.appendFileSync('F:\\!Test AI\\Torsearch\\launch.log', 'whenReady\n')
  createWindow()
  require('fs').appendFileSync('F:\\!Test AI\\Torsearch\\launch.log', 'window created\n')
  ipcMain.handle('search', async (e, query: string) => {
    const fs = require('fs')
    fs.appendFileSync('F:\\!Test AI\\Torsearch\\search.log', `query: ${query}\n`)
    const trackers = [searchRutor, searchNnmClub, searchRuTracker, searchLostFilm, searchTapochek]
    const total = trackers.length
    let done = 0
    const results = []
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    for (const fn of trackers) {
      const fs = require('fs')
      fs.appendFileSync('F:\\!Test AI\\Torsearch\\search.log', `calling ${fn.name}\n`)
      try {
        const r = await fn(query)
        const fs = require('fs')
        fs.appendFileSync('F:\\!Test AI\\Torsearch\\search.log', `${fn.name}: ${r.length}\n`)
        const filtered = r.filter(item => {
          const title = item.title.toLowerCase()
          return words.every(w => title.includes(w))
        })
        results.push(...filtered)
      } catch (err) {
        const fs = require('fs')
        fs.appendFileSync('F:\\!Test AI\\Torsearch\\errors.log', `${fn.name}: ${err}\n`)
      }
      done++
      e.sender.send('search-progress', { done, total })
    }
    return results
  })
  ipcMain.handle('download-torrent', async (_e, url: string, tracker: string) => {
    if (tracker === 'nnmclub' || tracker === 'tapochek') {
      const cookies = getCookies('nnmclub')
      const axios = require('axios')
      const fs = require('fs')
      const path = require('path')
      const os = require('os')
      const resp = await axios.get(url, { headers: { 'User-Agent': 'Mozilla/5.0', 'Cookie': cookies, 'Referer': 'https://nnmclub.to/forum/viewtopic.php?t=1' }, responseType: 'arraybuffer' })
      const buf = Buffer.from(resp.data)
      if (buf.length < 10 || buf[0] !== 0x64) { // 'd'
        await shell.openExternal(url)
        return url
      }
      const fileName = `torsearch_${Date.now()}.torrent`
      const filePath = path.join(os.homedir(), 'Downloads', fileName)
      fs.writeFileSync(filePath, buf)
      shell.openPath(filePath)
      return filePath
    }
    await shell.openExternal(url)
    return url
  })
  ipcMain.handle('check-tracker', async (_e, tracker: string) => {
    const fs = require('fs')
    fs.appendFileSync('F:\\!Test AI\\Torsearch\\diag.log', `check ${tracker}\n`)
    const urls: Record<string, string> = {
      Rutor: 'https://rutor.info/',
      'NNM-Club': 'https://nnmclub.to/forum/',
      RuTracker: 'https://rutracker.org/forum/',
      LostFilm: 'https://www.lostfilm.tv/',
      Tapochek: 'https://tapochek.net/'
    }
    const url = urls[tracker]
    if (!url) return 'red'
    try {
      const resp = await axios.get(url, { timeout: 10000, validateStatus: () => true })
      if (resp.status >= 200 && resp.status < 400) return 'green'
      if (resp.status >= 400 && resp.status < 500) return 'yellow'
      return 'red'
    } catch {
      return 'red'
    }
  })
  ipcMain.handle('open-browser', (_e, url: string) => {
    const { exec } = require('child_process')
    exec(`start chrome "${url}"`)
    return url
  })
  ipcMain.handle('set-cookies', (_e, tracker: string, cookies: string) => {
    setCookies(tracker, cookies)
    return true
  })
  ipcMain.handle('open-settings', () => {
    createSettingsWindow()
    return true
  })
  ipcMain.handle('login-tracker', async (_e, tracker: string) => {
    const urls = { nnmclub: 'https://nnmclub.to/forum/login.php', rutracker: 'https://rutracker.org/forum/login.php', tapochek: 'https://tapochek.net/login.php' }
    const url = urls[tracker]
    if (!url) return false
    if (tracker !== 'tapochek') {
      shell.openExternal(url)
      return true
    }
    const loginWin = new BrowserWindow({ width: 900, height: 700, webPreferences: { javascript: true, nodeIntegration: false, contextIsolation: true } })
    loginWin.webContents.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36')
    loginWin.loadURL(url)
    return new Promise((resolve) => {
      const saveCookies = async () => {
        try {
          const cookies = await loginWin.webContents.session.cookies.get({ domain: 'tapochek.net' })
          const cookieStr = cookies.map(c => `${c.name}=${c.value}`).join('; ')
          if (cookieStr) setCookies('tapochek', cookieStr)
        } catch {}
      }
      loginWin.on('closed', async () => { await saveCookies(); resolve(true) })
      loginWin.webContents.on('did-navigate', async (_e, newUrl) => {
        await saveCookies()
        if (newUrl.includes('tracker.php')) {
          resolve(true)
          loginWin.close()
        }
      })
    })
  })
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  require('fs').appendFileSync('F:\\!Test AI\\Torsearch\\launch.log', 'window-all-closed\n')
  if (process.platform !== 'darwin') app.quit()
})
