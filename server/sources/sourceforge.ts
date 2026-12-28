import type { NewsItem } from "@shared/types"

// TEMP PROBE2: test proxy links & alternate sourceforge endpoints from CF egress
const BH = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9",
  "Upgrade-Insecure-Requests": "1",
}
const enc = (u: string) => encodeURIComponent(u)
const target = "https://sourceforge.net/projects/sevenzip/rss"
const urls = [
  `https://sourceforge-net.translate.goog/projects/sevenzip/rss?_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=en`,
  `https://r.jina.ai/${target}`,
  `https://api.allorigins.win/raw?url=${enc(target)}`,
  `https://api.codetabs.com/v1/proxy?quest=${enc(target)}`,
  `https://corsproxy.io/?url=${enc(target)}`,
  "https://sourceforge.net/p/forge/site-support/12/",
  "https://downloads.sourceforge.net/",
  "https://sourceforge.net/projects/sevenzip/files/json",
  "https://sourceforge.net/projects/sevenzip/latest/download",
]

const probe = async (): Promise<NewsItem[]> => {
  const settled = await Promise.allSettled(
    urls.map(async u => {
      const text: string = await myFetch(u, { headers: BH, timeout: 18000, responseType: "text" })
      const title = (text.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || ""
      const items = (text.match(/<item>/gi) || []).length
      const head = text.slice(0, 260).replace(/\s+/g, " ")
      return `[${u.slice(0, 80)}] len=${text.length} title=${title.trim()} items=${items} head=${head}`
    })
  )
  return settled.map((r, i) => ({
    id: `sf2-${i}`,
    url: urls[i],
    title: r.status === "fulfilled" ? r.value : `[${urls[i].slice(0, 80)}] ERR ${r.reason instanceof Error ? r.reason.message : String(r.reason)}`,
  }))
}

export default defineSource({ "sourceforge": probe })
