import fs from 'fs'
import path from 'path'
import { app } from 'electron'

const file = path.join(app.getPath('userData'), 'cookies.json')

function load(): Record<string, string> {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return {} }
}
function save(data: Record<string, string>) { fs.writeFileSync(file, JSON.stringify(data)) }

export function getCookies(tracker: string): string {
  const data = load()
  return data[tracker] || ''
}
export function setCookies(tracker: string, cookies: string) {
  const data = load()
  data[tracker] = cookies
  save(data)
}
