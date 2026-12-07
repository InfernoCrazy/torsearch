import axios from 'axios'
import * as cheerio from 'cheerio'
import type { TorrentResult } from '../types'
import { getCookies } from '../main/auth'

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'

export async function searchNnmClub(query: string): Promise<TorrentResult[]> {
  const url = `https://nnmclub.to/forum/tracker.php?nm=${encodeURIComponent(query)}`
  const cookies = getCookies('nnmclub')
  const { data } = await axios.get(url, { headers: { 'User-Agent': UA, 'Cookie': cookies }, timeout: 20000 })
  const $ = cheerio.load(data)
  const results: TorrentResult[] = []
  $('a.topictitle').each((_, el) => {
    const titleLink = $(el)
    const title = titleLink.text().trim()
    if (!title) return
    const row = titleLink.closest('tr')
    const href = titleLink.attr('href') || ''
    const pageUrl = href.startsWith('http') ? href : `https://nnmclub.to/forum/${href.replace(/^\.\//, '')}`
    const idMatch = href.match(/t=(\d+)/) || row.find('a[href*="download.php"]').attr('href')?.match(/id=(\d+)/)
    const dlHref = row.find('a[href*="download.php"]').attr('href') || ''
    const dlId = dlHref.match(/id=(\d+)/)?.[1] || (idMatch ? idMatch[1] : '')
    const torrentUrl = dlId ? `https://nnmclub.to/forum/download.php?id=${dlId}` : ''
    let size = ''
    row.find('td').each((_, td) => {
      const txt = $(td).text().trim()
      const m = txt.match(/\d+(\.\d+)?\s*(GB|MB|KB)/i)
      if (m) size = m[0]
    })
    const seeds = parseInt(row.find('.seedmed, .seed, td[title="Seeders"]').text().trim(), 10) || 0
    const peers = parseInt(row.find('.leechmed, .leech, td[title="Leechers"]').text().trim(), 10) || 0
    const dateMatch = row.find('td').last().text().match(/\d{2}-\d{2}-\d{4}\s*\d{2}:\d{2}/)
    const date = dateMatch ? dateMatch[0] : ''
    results.push({ tracker: 'NNM-Club', title, size, seeds, peers, date, pageUrl, torrentUrl })
  })
  return results
}
