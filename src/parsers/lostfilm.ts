import axios from 'axios'
import * as cheerio from 'cheerio'
import type { TorrentResult } from '../types'

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'

export async function searchLostFilm(query: string): Promise<TorrentResult[]> {
  const url = `https://www.lostfilm.tv/search?q=${encodeURIComponent(query)}`
  const { data } = await axios.get(url, { headers: { 'User-Agent': UA }, timeout: 20000 })
  const fs = require('fs')
  fs.writeFileSync('F:\\!Test AI\\Torsearch\\lostfilm.html', data)
  const $ = cheerio.load(data)
  const results: TorrentResult[] = []
  $('div.row-search').each((_, el) => {
    const $el = $(el)
    const titleLink = $el.find('a.no-decoration').first()
    const title = titleLink.find('.title-ru, .title').first().text().trim() || titleLink.text().trim()
    if (!title) return
    const href = titleLink.attr('href') || ''
    const pageUrl = href.startsWith('http') ? href : `https://www.lostfilm.tv${href}`
    results.push({ tracker: 'LostFilm', title, size: '', seeds: 0, peers: 0, date: '', pageUrl, torrentUrl: '' })
  })
  return results
}
