import type { NewsItem } from "@shared/types"

// MacKed（macked.app）：精品 Mac 破解/开源软件下载站，WordPress 架构。
// 用官方 WP REST API 按发布时间倒序取最新 30 篇，excerpt 自带中文简介，直接作为可见注释。
// RSS /feed 条目顺序非时间序，故不用；API 失败时回退 /feed。
const API = "https://macked.app/wp-json/wp/v2/posts?per_page=30&_fields=date_gmt,link,title,excerpt"
const FEED = "https://macked.app/feed"
const H = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
  "Accept": "application/json,application/xml,text/xml,*/*",
  "Accept-Language": "zh-CN,zh;q=0.9",
}

interface WPPost {
  date_gmt?: string
  link?: string
  title?: { rendered?: string }
  excerpt?: { rendered?: string }
}

const decodeEntities = (s: string): string =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&hellip;|\[&hellip;\]|\[…\]/g, "")
    .replace(/&#8230;|…$/g, "")

const cleanText = (html?: string): string =>
  decodeEntities((html || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " "))
    .trim()
    .replace(/^介绍\s*/, "")
    .trim()

const mapPost = (p: WPPost): NewsItem => {
  const title = cleanText(p.title?.rendered)
  const desc = cleanText(p.excerpt?.rendered)
  const ts = p.date_gmt ? Date.parse(p.date_gmt.replace(" ", "T") + "Z") : 0
  return {
    id: p.link || title,
    url: p.link || "",
    title,
    pubDate: Number.isFinite(ts) ? ts : undefined,
    extra: desc ? { info: desc.slice(0, 80), hover: desc } : undefined,
  }
}

const fromFeed = async (): Promise<NewsItem[]> => {
  const xml: string = await myFetch(FEED, { headers: H, timeout: 20000, responseType: "text" })
  const blocks = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m => m[1])
  return blocks.map(b => {
    const pick = (tag: string) => {
      const m = b.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"))
      return m ? m[1].replace(/^<!\[CDATA\[|\]\]>$/g, "").trim() : ""
    }
    const title = cleanText(pick("title"))
    const desc = cleanText(pick("description"))
    const ts = Date.parse(pick("pubDate"))
    return {
      id: pick("link") || title,
      url: pick("link"),
      title,
      pubDate: Number.isFinite(ts) ? ts : undefined,
      extra: desc ? { info: desc.slice(0, 80), hover: desc } : undefined,
    }
  })
}

export default defineSource(async () => {
  let posts: WPPost[] = []
  try {
    const res: unknown = await myFetch(API, { headers: H, timeout: 20000 })
    if (Array.isArray(res)) posts = res as WPPost[]
  } catch { /* 回退 RSS */ }
  const items = posts.length ? posts.map(mapPost) : await fromFeed()
  return items.filter(i => i.title && i.url).slice(0, 30)
})
