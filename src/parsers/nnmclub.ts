import axios from 'axios'
import * as cheerio from 'cheerio'
import type { TorrentResult } from '../types'
const { getCookies } = require('../main/auth.cjs')

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'

export async function searchNnmClub(query: string): Promise<TorrentResult[]> {
  const url = `https://nnmclub.to/forum/tracker.php?nm=${encodeURIComponent(query)}`
  const cookies = getCookies('nnmclub')
  const { data } = await axios.get(url, { headers: { 'User-Agent': UA, 'Cookie': cookies }, timeout: 20000 })
  const $ = cheerio.load(data)
  const results: TorrentResult[] = []
  $('table#tor-tbl tr, table tr').each((_, el) => {
    const $el = $(el)
    const titleLink = $el.find('a.topictitle').first()
    const title = titleLink.text().trim()
    if (!title) return
    const href = titleLink.attr('href') || ''
    const pageUrl = href.startsWith('http') ? href : `https://nnmclub.to/forum/${href.replace(/^\.\//, '')}`
    const idMatch = href.match(/t=(\d+)/)
    const torrentUrl = idMatch ? `https://nnmclub.to/forum/download.php?id=${idMatch[1]}` : ''
    const size = ''
    const seeds = 0
    const peers = 0
    const date = ''
    results.push({ tracker: 'NNM-Club', title, size, seeds, peers, date, pageUrl, torrentUrl })
  })
  return results
}
