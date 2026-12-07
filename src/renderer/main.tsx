import React, { useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import type { TorrentResult } from '../types'

const api = (window as any).require ? (window as any).require('electron').ipcRenderer : null
const API = api ? { search: (q: string) => api.invoke('search', q), download: (u: string, t?: string) => api.invoke('download-torrent', u, t), invoke: (c: string, ...a: any[]) => api.invoke(c, ...a), openBrowser: (u: string) => api.invoke('open-browser', u) } : null

function App() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<TorrentResult[]>([])
  const [loading, setLoading] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>(() => (localStorage.getItem('theme') as any) || 'dark')
  const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  const bg = isDark ? '#0f1115' : '#f5f7fa'
  const text = isDark ? '#e6e8eb' : '#1a1a1a'
  const border = isDark ? '#2a2f3a' : '#e0e4ea'
  const card = isDark ? '#1a1d24' : '#ffffff'
  const [showAuth, setShowAuth] = useState(false)
  const [authTracker, setAuthTracker] = useState('nnmclub')
  const [statuses, setStatuses] = useState<Record<string, string>>({})
  const [autoUpdate, setAutoUpdate] = useState<number>(() => Number(localStorage.getItem('autoUpdate') || 0))
  const [notifyOnChange, setNotifyOnChange] = useState<boolean>(() => localStorage.getItem('notifyOnChange') === 'true')
  const [checking, setChecking] = useState(false)
  const playSound = () => {
    const ctx = new (window as any).AudioContext()
    for (let i = 0; i < 3; i++) {
      const osc = ctx.createOscillator()
      osc.connect(ctx.destination)
      osc.start(ctx.currentTime + i * 0.3)
      osc.stop(ctx.currentTime + i * 0.3 + 0.1)
    }
  }
  const checkAll = async (manual = false) => {
    try {
      if (manual) setChecking(true)
    const trackers = ['Rutor', 'NNM-Club', 'RuTracker', 'LostFilm']
    const res: Record<string, string> = {}
    await Promise.all(trackers.map(async t => { res[t] = await API?.invoke('check-tracker', t) }))
    // notify if changed
    if (notifyOnChange) {
      let changed = false
      for (const t of trackers) {
        if (prevStatuses.current[t] && prevStatuses.current[t] !== res[t]) { changed = true; break }
      }
      if (changed) {
        playSound()
      }
    }
    prevStatuses.current = res
    setStatuses(res)
    if (manual) setChecking(false)
    } catch (e) {
      const fs = (window as any).require('fs')
      fs.appendFileSync('F:\\!Test AI\\Torsearch\\renderer.log', `error: ${e}\n`)
    }
  }
  useEffect(() => { setChecking(true); checkAll().finally(() => setChecking(false)) }, [])
  useEffect(() => { localStorage.setItem('autoUpdate', String(autoUpdate)) }, [autoUpdate])
  useEffect(() => { localStorage.setItem('notifyOnChange', String(notifyOnChange)) }, [notifyOnChange])
  useEffect(() => {
    if (autoUpdate <= 0) return
    const id = setInterval(() => checkAll(), autoUpdate * 1000)
    return () => clearInterval(id)
  }, [autoUpdate])

  useEffect(() => { const fs = (window as any).require('fs'); fs.appendFileSync('F:\\!Test AI\\Torsearch\\renderer.log', 'mounted\n') }, [])
  useEffect(() => { document.body.style.background = bg; document.body.style.color = text }, [bg, text])

  const onSearch = async () => {
    if (!query.trim() || !API) return
    setLoading(true)
    setProgress(0)
    setProgressTotal(0)
    const ipc = (window as any).require('electron').ipcRenderer
    ipc.on('search-progress', (_e: any, p: any) => { setProgress(p.done); setProgressTotal(p.total) })
    try {
      const r = await API.search(query.trim())
      setResults(r)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <style>{`@keyframes progress { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }`}</style>
      <div style={{ padding: 24, fontFamily: 'Inter, system-ui, sans-serif', background: bg, color: text, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        {['Rutor', 'NNM-Club', 'RuTracker', 'LostFilm'].map(t => (
          <span key={t} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: statuses[t] === 'green' ? '#22c55e' : statuses[t] === 'yellow' ? '#eab308' : '#ef4444', display: 'inline-block' }} />
            {t}
          </span>
        ))}
        <select value={autoUpdate} onChange={e => setAutoUpdate(Number(e.target.value))} style={{ padding: 6, borderRadius: 6, background: card, border: `1px solid ${border}`, color: text }}>
          <option value={0}>Авто: выкл</option>
          <option value={5}>5 сек</option>
          <option value={10}>10 сек</option>
          <option value={30}>30 сек</option>
          <option value={60}>1 мин</option>
          <option value={300}>5 мин</option>
        </select>
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
          <input type="checkbox" checked={notifyOnChange} onChange={e => setNotifyOnChange(e.target.checked)} />
          Сигнал при изменении
        </label>
        <button onClick={() => API?.invoke('open-settings')} style={{ padding: '6px 12px', borderRadius: 6, cursor: 'pointer', background: card, border: `1px solid ${border}`, color: text }}>Настройка</button>
        <button onClick={playSound} style={{ padding: '6px 12px', borderRadius: 6, cursor: 'pointer', background: card, border: `1px solid ${border}`, color: text }}>Тест сигнала</button>
      </div>
      {checking && (
        <div style={{ marginBottom: 12 }}>
          <div style={{ background: border, borderRadius: 4, overflow: 'hidden', height: 4 }}>
            <div style={{ width: '100%', background: '#4a9eff', height: '100%', animation: 'progress 1s linear infinite' }} />
          </div>
        </div>
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>Torsearch</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => setShowAuth(true)} style={{ padding: '8px 16px', borderRadius: 8, cursor: 'pointer', background: card, border: `1px solid ${border}`, color: text }}>Авторизация</button>
          <select value={theme} onChange={e => setTheme(e.target.value as any)} style={{ padding: 8, borderRadius: 8, background: card, border: `1px solid ${border}`, color: text }}>
            <option value="light">Светлая</option>
            <option value="dark">Тёмная</option>
            <option value="system">Система</option>
          </select>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && onSearch()}
          onContextMenu={async (e) => { e.preventDefault(); try { const t = await navigator.clipboard.readText(); setQuery(t) } catch {} }}
          placeholder="Введите запрос..."
          style={{ flex: 1, padding: 12, borderRadius: 10, border: `1px solid ${border}`, background: card, color: text, fontSize: 15 }}
        />
        <button onClick={onSearch} disabled={loading} style={{ padding: '12px 24px', borderRadius: 10, cursor: 'pointer', background: '#4a9eff', color: '#fff', border: 'none', fontWeight: 600 }}>
          {loading ? 'Поиск...' : 'Найти'}
        </button>
      </div>
      {loading && progressTotal > 0 && (
        <div style={{ marginBottom: 24 }}>
          <div style={{ background: border, borderRadius: 4, overflow: 'hidden', height: 6 }}>
            <div style={{ width: `${(progress / progressTotal) * 100}%`, background: '#4a9eff', height: '100%', transition: 'width 0.2s' }} />
          </div>
        </div>
      )}
      {showAuth && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
          <div style={{ background: card, padding: 24, borderRadius: 12, width: 400, border: `1px solid ${border}` }}>
            <h3 style={{ marginTop: 0 }}>Авторизация</h3>
            <select value={authTracker} onChange={e => setAuthTracker(e.target.value)} style={{ width: '100%', padding: 10, marginBottom: 12, borderRadius: 8, background: bg, color: text, border: `1px solid ${border}` }}>
              <option value="nnmclub">NNM-Club</option>
              <option value="rutracker">RuTracker</option>
            </select>
            <p style={{ fontSize: 13, opacity: 0.7 }}>Откроется окно входа. Куки сохранятся автоматически.</p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button onClick={() => setShowAuth(false)} style={{ padding: '8px 16px', borderRadius: 8, cursor: 'pointer', background: 'transparent', border: `1px solid ${border}`, color: text }}>Отмена</button>
              <button onClick={async () => { await API?.invoke('login-tracker', authTracker); setShowAuth(false) }} style={{ padding: '8px 16px', borderRadius: 8, cursor: 'pointer', background: '#4a9eff', color: '#fff', border: 'none' }}>Войти</button>
            </div>
          </div>
        </div>
      )}
      <div style={{ overflow: 'auto', background: card, borderRadius: 12, border: `1px solid ${border}` }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: isDark ? '#22262e' : '#f0f2f5' }}>
            <th style={{ padding: 12, textAlign: 'left' }}>Трекер</th>
            <th style={{ padding: 12, textAlign: 'left' }}>Название</th>
            <th style={{ padding: 12, textAlign: 'left' }}>Размер</th>
            <th style={{ padding: 12, textAlign: 'left' }}>Сиды</th>
            <th style={{ padding: 12, textAlign: 'left' }}>Пиры</th>
            <th style={{ padding: 12, textAlign: 'left' }}>Дата</th>
            <th style={{ padding: 12, textAlign: 'left' }}>Ссылки</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r, i) => (
              <tr key={i} style={{ borderBottom: `1px solid ${border}` }}>
                <td style={{ padding: 12 }}>{r.tracker}</td>
                <td style={{ padding: 12 }}>{r.title}</td>
                <td style={{ padding: 12 }}>{r.size || '—'}</td>
                <td style={{ padding: 12 }}>{r.seeds || '—'}</td>
                <td style={{ padding: 12 }}>{r.peers || '—'}</td>
                <td style={{ padding: 12 }}>{r.date || '—'}</td>
                <td style={{ padding: 12 }}>
                  {r.pageUrl && <button onClick={() => API?.openBrowser(r.pageUrl)} style={{ background: 'none', border: 'none', color: '#4a9eff', cursor: 'pointer', padding: 0, marginRight: 8 }}>Страница</button>}
                  {r.torrentUrl && r.tracker !== 'NNM-Club' && <button onClick={() => API?.download(r.torrentUrl, r.tracker === 'NNM-Club' ? 'nnmclub' : '')} style={{ background: 'none', border: 'none', color: '#4a9eff', cursor: 'pointer', padding: 0 }}>Торрент</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!loading && results.length === 0 && <p style={{ marginTop: 24, opacity: 0.6, textAlign: 'center' }}>Нет результатов</p>}
    </div>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)