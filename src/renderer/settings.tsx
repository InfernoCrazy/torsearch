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
  const [authTracker, setAuthTracker] = useState('nnmclub')

  useEffect(() => { localStorage.setItem('theme', theme) }, [theme])
  useEffect(() => { localStorage.setItem('autoUpdate', String(autoUpdate)) }, [autoUpdate])
  useEffect(() => { localStorage.setItem('notifyOnChange', String(notifyOnChange)) }, [notifyOnChange])
  useEffect(() => { localStorage.setItem('volume', String(volume)) }, [volume])
  useEffect(() => { document.body.style.background = bg; document.body.style.color = text; document.body.style.overflow = 'hidden' }, [bg, text])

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

  const section = (title: string, children: React.ReactNode, mb = 20) => (
    <div style={{ marginBottom: mb, padding: 16, background: card, borderRadius: 12, border: `1px solid ${border}` }}>
      <h3 style={{ marginTop: 0, marginBottom: 12, fontSize: 15 }}>{title}</h3>
      {children}
    </div>
  )

  return (
    <div style={{ padding: '24px 24px 24px', fontFamily: 'Inter, system-ui, sans-serif', background: bg, color: text, minHeight: '100vh', overflow: 'hidden', boxSizing: 'border-box' }}>
      <h2 style={{ marginTop: 0, marginBottom: 12 }}>Настройки</h2>

      {section('Внешний вид', (
        <div>
          <label>Тема: </label>
          <select value={theme} onChange={e => setTheme(e.target.value as any)}>
            <option value="light">Светлая</option>
            <option value="dark">Тёмная</option>
            <option value="system">Система</option>
          </select>
        </div>
      ))}

      {section('Обновление и уведомления', (
        <>
          <div style={{ marginBottom: 10 }}>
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
          <label><input type="checkbox" checked={notifyOnChange} onChange={e => setNotifyOnChange(e.target.checked)} /> Сигнал при изменении</label>
        </>
      ))}

      {section('Звук', (
        <>
          <div style={{ textAlign: 'center', marginBottom: 6 }}>{volume}%</div>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <input type="range" min={0} max={100} value={volume} onChange={e => setVolume(Number(e.target.value))} style={{ width: 200 }} />
          </div>
          <div style={{ marginTop: 10 }}>
            <button onClick={playSound}>Тест сигнала</button>
          </div>
        </>
      ))}

      {section('Авторизация', (
        <>
          <select value={authTracker} onChange={e => setAuthTracker(e.target.value)} style={{ marginRight: 8 }}>
            <option value="nnmclub">NNM-Club</option>
            <option value="rutracker">RuTracker</option>
            <option value="tapochek">Tapochek</option>
          </select>
          <button onClick={() => api?.invoke('login-tracker', authTracker)}>Войти (браузер)</button>
          <div style={{ marginTop: 10 }}>
            <textarea placeholder="Вставьте cookies сюда" style={{ width: '100%', height: 60 }} id="cookieInput" />
            <button onClick={() => {
              const v = (document.getElementById('cookieInput') as HTMLTextAreaElement).value
              api?.invoke('set-cookies', authTracker, v)
            }} style={{ marginTop: 6 }}>Сохранить cookies</button>
          </div>
        </>
      ), 0)}
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<Settings />)
