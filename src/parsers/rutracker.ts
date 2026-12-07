import axios from 'axios'
import * as cheerio from 'cheerio'
import type { TorrentResult } from '../types'
const { getCookies } = require('../main/auth.cjs')

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'

export async function searchRuTracker(query: string): Promise<TorrentResult[]> {
  const url = `https://rutracker.org/forum/tracker.php?nm=${encodeURIComponent(query)}`
  const cookies = getCookies('rutracker')
  const { data } = await axios.get(url, { headers: { 'User-Agent': UA, 'Cookie': cookies }, timeout: 20000 })
  const fs = require('fs')
  fs.writeFileSync('F:\\!Test AI\\Torsearch\\rutracker.html', data)
  const $ = cheerio.load(data)
  const results: TorrentResult[] = []
  $('tr.tCenter, tr.hl-tr').each((_, el) => {
    const $el = $(el)
    const titleLink = $el.find('a.tLink, a.topic-title').first()
    const title = titleLink.text().trim()
    if (!title) return
    const href = titleLink.attr('href') || ''
    const pageUrl = href.startsWith('http') ? href : `https://rutracker.org/forum/${href.replace(/^\.\//, '')}`
    const idMatch = href.match(/t=(\d+)/)
    const torrentUrl = idMatch ? `https://rutracker.org/forum/dl.php?t=${idMatch[1]}` : ''
    results.push({ tracker: 'RuTracker', title, size: '', seeds: 0, peers: 0, date: '', pageUrl, torrentUrl })
  })
  return results
}
