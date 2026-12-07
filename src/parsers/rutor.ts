import axios from 'axios'
import * as cheerio from 'cheerio'
import type { TorrentResult } from '../types'

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'

export async function searchRutor(query: string): Promise<TorrentResult[]> {
  const url = `https://rutor.info/search/${encodeURIComponent(query)}`
  const { data } = await axios.get(url, { headers: { 'User-Agent': UA }, timeout: 20000 })
  const $ = cheerio.load(data)
  const results: TorrentResult[] = []
  $('table tr').each((_, el) => {
    const $el = $(el)
    const tds = $el.find('td')
    const titleLink = $el.find('a[href*="/torrent/"]').first()
    const title = titleLink.text().trim()
    if (!title) return
    const href = titleLink.attr('href') || ''
    const pageUrl = href.startsWith('http') ? href : `https://rutor.info${href}`
    const dlLink = $el.find('a[href*="download"]').first().attr('href') || ''
    if (!dlLink) return
    const torrentUrl = dlLink ? (dlLink.startsWith('http') ? dlLink : dlLink.startsWith('//') ? `https:${dlLink}` : `https://rutor.info${dlLink}`) : ''
    // date: first td text if tds.length>=1
    const date = tds.length >= 1 ? tds.eq(0).text().trim() : ''
    // size: find td with text matching GB/MB
    let size = ''
    tds.each((i, td) => {
      const txt = $(td).text().trim()
      if (/\d+(\.\d+)?\s*(GB|MB|KB)/i.test(txt)) size = txt
    })
    // seeds/peers: find td with S/L or arrow
    let seeds = 0, peers = 0
    tds.each((i, td) => {
      const txt = $(td).text().trim()
      const m = txt.match(/S\s*(\d+)\s*L\s*(\d+)/i)
      if (m) { seeds = parseInt(m[1], 10); peers = parseInt(m[2], 10) }
    })
    results.push({ tracker: 'Rutor', title, size, seeds, peers, date, pageUrl, torrentUrl })
  })
  return results
}
