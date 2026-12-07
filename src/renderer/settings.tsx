import React, { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'

const api = (window as any).require ? (window as any).require('electron').ipcRenderer : null

function Settings() {
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>(() => (localStorage.getItem('theme') as any) || 'dark')
  const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  const bg = isDark ? '#0f1115' : '#f5f7fa'
  const text = isDark ? '#e6e8eb' : '#1a1a1a'
  const card = isDark ? '#1a1d24' : '#ffffff'
  const border = isDark ? '#2a2f3a' : '#e0e4ea'
  const [autoUpdate, setAutoUpdate] = useState<number>(() => Number(localStorage.getItem('autoUpdate') || 0))
  const [notifyOnChange, setNotifyOnChange] = useState<boolean>(() => localStorage.getItem('notifyOnChange') === 'true')
  const [volume, setVolume] = useState<number>(() => Number(localStorage.getItem('volume') || 50))

  useEffect(() => { localStorage.setItem('theme', theme) }, [theme])
  useEffect(() => { localStorage.setItem('autoUpdate', String(autoUpdate)) }, [autoUpdate])
  useEffect(() => { localStorage.setItem('notifyOnChange', String(notifyOnChange)) }, [notifyOnChange])
  useEffect(() => { localStorage.setItem('volume', String(volume)) }, [volume])
  useEffect(() => { document.body.style.background = bg; document.body.style.color = text }, [bg, text])

  const playSound = () => {
    const ctx = new (window as any).AudioContext()
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(volume / 100, ctx.currentTime)
    gain.connect(ctx.destination)
    for (let i = 0; i < 3; i++) {
      const osc = ctx.createOscillator()
      osc.connect(gain)
      osc.start(ctx.currentTime + i * 0.3)
      osc.stop(ctx.currentTime + i * 0.3 + 0.1)
    }
  }

  return (
    <div style={{ padding: 24, fontFamily: 'Inter, system-ui, sans-serif', background: bg, color: text, minHeight: '100vh' }}>
      <h2>Настройки</h2>
      <div style={{ marginBottom: 16 }}>
        <label>Тема: </label>
        <select value={theme} onChange={e => setTheme(e.target.value as any)}>
          <option value="light">Светлая</option>
          <option value="dark">Тёмная</option>
          <option value="system">Система</option>
        </select>
      </div>
      <div style={{ marginBottom: 16 }}>
        <label>Автообновление: </label>
        <select value={autoUpdate} onChange={e => setAutoUpdate(Number(e.target.value))}>
          <option value={0}>Выкл</option>
          <option value={5}>5 сек</option>
          <option value={10}>10 сек</option>
          <option value={30}>30 сек</option>
          <option value={60}>1 мин</option>
          <option value={300}>5 мин</option>
        </select>
      </div>
      <div style={{ marginBottom: 16 }}>
        <label><input type="checkbox" checked={notifyOnChange} onChange={e => setNotifyOnChange(e.target.checked)} /> Сигнал при изменении</label>
      </div>
      <div style={{ marginBottom: 16 }}>
        <label>Громкость: {volume}%</label>
        <input type="range" min={0} max={100} value={volume} onChange={e => setVolume(Number(e.target.value))} />
      </div>
      <div style={{ marginBottom: 16 }}>
        <button onClick={playSound}>Тест сигнала</button>
      </div>
      <div style={{ marginBottom: 16 }}>
        <button onClick={() => api?.invoke('login-tracker', 'nnmclub')}>Авторизация NNM-Club</button>
        <button onClick={() => api?.invoke('login-tracker', 'rutracker')}>Авторизация RuTracker</button>
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<Settings />)