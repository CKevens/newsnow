import type { NewsItem } from "@shared/types"

// Gamer520（www.gamer520.com，Switch520-Gamer520）：中文 Switch/PC 游戏资源站。
// 官方 WP REST API 按发布时间倒序返回最新游戏，excerpt 自带中文简介，直接作为可见注释。
const API = "https://www.gamer520.com/wp-json/wp/v2/posts?per_page=30&_fields=date,link,title,excerpt"
const H = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
  "Accept": "application/json,*/*",
  "Accept-Language": "zh-CN,zh;q=0.9",
}

interface WPPost {
  date?: string
  link?: string
  title?: { rendered?: string }
  excerpt?: { rendered?: string }
}

const decode = (s: string): string =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/\[&hellip;\]|\[…\]|&hellip;|&#8230;/g, "")

const clean = (html?: string): string =>
  decode((html || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ")).trim()

export default defineSource(async () => {
  const posts: unknown = await myFetch(API, { headers: H, timeout: 20000 })
  if (!Array.isArray(posts)) throw new Error("gamer520: invalid API response")
  return (posts as WPPost[])
    .map<NewsItem>(p => {
      const title = clean(p.title?.rendered)
      const desc = clean(p.excerpt?.rendered)
      const ts = p.date ? Date.parse(p.date.replace(" ", "T") + (p.date.endsWith("Z") ? "" : "+08:00")) : 0
      return {
        id: p.link || title,
        url: p.link || "",
        title,
        pubDate: Number.isFinite(ts) ? ts : undefined,
        extra: desc ? { info: desc.slice(0, 90), hover: desc } : undefined,
      }
    })
    .filter(i => i.title && i.url)
    .slice(0, 30)
})
