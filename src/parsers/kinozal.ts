import axios from 'axios'
import * as cheerio from 'cheerio'
import type { TorrentResult } from '../types'

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'

export async function searchKinozal(query: string): Promise<TorrentResult[]> {
  const url = `https://kinozal.tv/browse.php?s=${encodeURIComponent(query)}`
  const { data } = await axios.get(url, { headers: { 'User-Agent': UA }, timeout: 20000 })
  const fs = require('fs')
  fs.writeFileSync('F:\\!Test AI\\Torsearch\\kinozal.html', data)
  const $ = cheerio.load(data)
  const results: TorrentResult[] = []
  $('table.t_peer tr, tr.bg').each((_, el) => {
    const $el = $(el)
    const titleLink = $el.find('a.s').first()
    const title = titleLink.text().trim()
    if (!title) return
    const href = titleLink.attr('href') || ''
    const pageUrl = href.startsWith('http') ? href : `https://kinozal.tv/${href.replace(/^\.\//, '')}`
    const idMatch = href.match(/details\.php\?id=(\d+)/)
    const torrentUrl = idMatch ? `https://kinozal.tv/download.php?id=${idMatch[1]}` : ''
    results.push({ tracker: 'Kinozal', title, size: '', seeds: 0, peers: 0, date: '', pageUrl, torrentUrl })
  })
  return results
}
