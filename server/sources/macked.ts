import type { NewsItem } from "@shared/types"

// TEMP PROBE: enumerate macked.app endpoints from Cloudflare Worker egress
const H = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
  "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "zh-CN,zh;q=0.9",
}
const urls = [
  "https://macked.app/",
  "https://macked.app/feed",
  "https://macked.app/rss.xml",
  "https://macked.app/rss",
  "https://macked.app/atom.xml",
  "https://macked.app/sitemap.xml",
  "https://macked.app/sitemap_index.xml",
  "https://macked.app/wp-json/wp/v2/posts?per_page=5",
  "https://macked.app/wp-sitemap.xml",
  "https://macked.app/wp-feed.php",
]

const probe = async (): Promise<NewsItem[]> => {
  const settled = await Promise.allSettled(
    urls.map(async u => {
      const text: string = await myFetch(u, { headers: H, timeout: 15000, responseType: "text" })
      const title = (text.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || ""
      const rss = (text.match(/<link[^>]*rss[^>]*>/gi) || [])
      const items = (text.match(/<item>/gi) || []).length
      const head = text.slice(0, 350).replace(/\s+/g, " ")
      return `[${u}] len=${text.length} title=${title.trim()} rss=${rss.length} items=${items} head=${head}`
    })
  )
  return settled.map((r, i) => ({
    id: `probe-${i}`,
    url: urls[i],
    title: r.status === "fulfilled" ? r.value : `[${urls[i]}] ERR ${r.reason instanceof Error ? r.reason.message : String(r.reason)}`,
  }))
}

export default defineSource({ "macked": probe })
