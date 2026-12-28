import type { NewsItem } from "@shared/types"

// TEMP PROBE: enumerate ipa.g201.com endpoints from Cloudflare Worker egress
const H = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
  "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "zh-CN,zh;q=0.9",
}
const urls = [
  "https://ipa.g201.com/",
  "https://ipa.g201.com/feed",
  "https://ipa.g201.com/rss.xml",
  "https://ipa.g201.com/rss",
  "https://ipa.g201.com/atom.xml",
  "https://ipa.g201.com/sitemap.xml",
  "https://ipa.g201.com/api/list",
  "https://ipa.g201.com/api.php",
]

const probe = async (): Promise<NewsItem[]> => {
  const settled = await Promise.allSettled(
    urls.map(async u => {
      const text: string = await myFetch(u, { headers: H, timeout: 12000, responseType: "text" })
      const title = (text.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || ""
      const links = [...text.matchAll(/href=["']([^"']+)["']/g)].slice(0, 12).map(m => m[1])
      const rss = (text.match(/<link[^>]*rss[^>]*>/gi) || [])
      const head = text.slice(0, 300).replace(/\s+/g, " ")
      return `[${u}] len=${text.length} title=${title.trim()} rss=${rss.length} head=${head} links=${links.join(" | ")}`
    })
  )
  return settled.map((r, i) => ({
    id: `probe-${i}`,
    url: urls[i],
    title: r.status === "fulfilled" ? r.value : `[${urls[i]}] ERR ${r.reason instanceof Error ? r.reason.message : String(r.reason)}`,
  }))
}

export default defineSource({ "g201": probe })
