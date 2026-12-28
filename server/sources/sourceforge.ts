import type { NewsItem } from "@shared/types"

// TEMP PROBE: enumerate sourceforge.net endpoints from Cloudflare Worker egress
const H = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
  "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9",
}
const urls = [
  "https://sourceforge.net/",
  "https://sourceforge.net/projects/",
  "https://sourceforge.net/directory/",
  "https://sourceforge.net/rss",
  "https://sourceforge.net/rss/",
  "https://sourceforge.net/projects/rss",
  "https://sourceforge.net/export/rss2_projnews.php",
  "https://sourceforge.net/export/rss2_projlist.php",
  "https://sourceforge.net/api/project/list/json",
  "https://sourceforge.net/projects/sevenzip/rss",
]

const probe = async (): Promise<NewsItem[]> => {
  const settled = await Promise.allSettled(
    urls.map(async u => {
      const text: string = await myFetch(u, { headers: H, timeout: 15000, responseType: "text" })
      const title = (text.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || ""
      const items = (text.match(/<item>/gi) || []).length
      const head = text.slice(0, 300).replace(/\s+/g, " ")
      return `[${u}] len=${text.length} title=${title.trim()} items=${items} head=${head}`
    })
  )
  return settled.map((r, i) => ({
    id: `sf-${i}`,
    url: urls[i],
    title: r.status === "fulfilled" ? r.value : `[${urls[i]}] ERR ${r.reason instanceof Error ? r.reason.message : String(r.reason)}`,
  }))
}

export default defineSource({ "sourceforge": probe })
