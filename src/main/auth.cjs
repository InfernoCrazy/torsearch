const fs = require('fs')
const path = require('path')
const file = path.join(require('electron').app.getPath('userData'), 'cookies.json')

function load() {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return {} }
}
function save(data) { fs.writeFileSync(file, JSON.stringify(data)) }

function getCookies(tracker) {
  const data = load()
  return data[tracker] || ''
}
function setCookies(tracker, cookies) {
  const data = load()
  data[tracker] = cookies
  save(data)
}

module.exports = { getCookies, setCookies }
