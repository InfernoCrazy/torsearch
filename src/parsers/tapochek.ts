import axios from 'axios'
import * as cheerio from 'cheerio'
import type { TorrentResult } from '../types'
import { getCookies } from '../main/auth'

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'

export async function searchTapochek(query: string): Promise<TorrentResult[]> {
  const url = `https://tapochek.net/tracker.php?nm=${encodeURIComponent(query)}`
  const cookies = getCookies('tapochek')
  const { data } = await axios.get(url, { headers: { 'User-Agent': UA, 'Cookie': cookies }, timeout: 20000 })
  const $ = cheerio.load(data)
  const results: TorrentResult[] = []
  $('#tor-tbl tbody tr').each((_, el) => {
    const $el = $(el)
    const titleLink = $el.find('a.tp-topic-title-link').first()
    const title = titleLink.text().replace(/\s+/g, ' ').trim()
    if (!title) return
    const href = titleLink.attr('href') || ''
    const pageUrl = href.startsWith('http') ? href : `https://tapochek.net/${href.replace(/^\.\//, '')}`
    const dlHref = $el.find('a.tr-dl').attr('href') || ''
    const idMatch = dlHref.match(/id=(\d+)/)
    const torrentUrl = idMatch ? `https://tapochek.net/download.php?id=${idMatch[1]}` : ''
    const size = $el.find('a.tr-dl').text().replace(/\s+/g, ' ').trim()
    const seeds = parseInt($el.find('.seedmed .seed b, .seedmed b').first().text().trim(), 10) || 0
    const peers = parseInt($el.find('.leechmed .leech b, .leechmed b').first().text().trim(), 10) || 0
    const dateCell = $el.find('td.tracker-added-cell-padding').text().replace(/\s+/g, ' ').trim()
    const date = dateCell
    results.push({ tracker: 'Tapochek', title, size, seeds, peers, date, pageUrl, torrentUrl })
  })
  return results
}
