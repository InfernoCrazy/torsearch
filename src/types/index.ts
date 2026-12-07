export interface TorrentResult {
  tracker: string
  title: string
  size: string
  seeds: number
  peers: number
  date: string
  pageUrl: string
  torrentUrl: string
  category?: string
}
