import type { NewsItem } from "@shared/types"

// TEMP PROBE3: alternate public proxies / rsshub for sourceforge from CF egress
const BH = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "Accept": "*/*",
  "Accept-Language": "en-US,en;q=0.9",
}
const enc = (u: string) => encodeURIComponent(u)
const target = "https://sourceforge.net/projects/sevenzip/rss"
const urls = [
  `https://r.jina.ai/http://sourceforge.net/projects/sevenzip/rss`,
  `https://api.allorigins.win/get?url=${enc(target)}`,
  `https://api.cors.lol/?url=${enc(target)}`,
  `https://proxy.cors.sh/${target}`,
  `https://cors.eu.org/${target}`,
  `https://rsshub.app/sourceforge/projects`,
  `https://rsshub.rssforever.com/sourceforge/projects`,
  `https://www.sourceforge.net/projects/sevenzip/rss`,
  `https://sourceforge.net/projects/sevenzip/rss?format=xml`,
]

const probe = async (): Promise<NewsItem[]> => {
  const settled = await Promise.allSettled(
    urls.map(async u => {
      const text: string = await myFetch(u, { headers: BH, timeout: 18000, responseType: "text" })
      const title = (text.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || ""
      const items = (text.match(/<item>/gi) || []).length
      const head = text.slice(0, 240).replace(/\s+/g, " ")
      return `[${u.slice(0, 75)}] len=${text.length} title=${title.trim()} items=${items} head=${head}`
    })
  )
  return settled.map((r, i) => ({
    id: `sf3-${i}`,
    url: urls[i],
    title: r.status === "fulfilled" ? r.value : `[${urls[i].slice(0, 75)}] ERR ${r.reason instanceof Error ? r.reason.message : String(r.reason)}`,
  }))
}

export default defineSource({ "sourceforge": probe })
