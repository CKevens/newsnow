import type { NewsItem } from "@shared/types"
import { load } from "cheerio"

// 36氪官方 RSS（www.36kr.com/feed）：原 newsflashes 页面在 CF 环境解析出 0 条、
// hot-list/renqi 返回 403，改用官方 feed，实测返回 30 条当日文章。
const feed = defineSource(async () => {
  const xml = await myFetch<string>("https://www.36kr.com/feed", {
    headers: { "User-Agent": "Mozilla/5.0" },
    responseType: "text",
  })
  const $ = load(xml, { xmlMode: true })
  const news: NewsItem[] = []
  $("item").each((_, el) => {
    const $el = $(el)
    const title = $el.find("title").first().text().trim()
    let url = $el.find("link").first().text().trim()
    if (url.startsWith("//")) url = `https:${url}`
    const pubDate = $el.find("pubDate").first().text().trim()
    if (!title || !url) return
    news.push({
      id: url,
      title,
      url,
      pubDate: pubDate ? new Date(pubDate.replace(/-/g, "/")).valueOf() : undefined,
    })
  })
  return news
})

export default defineSource({
  "36kr": feed,
  "36kr-quick": feed,
  "36kr-renqi": feed,
})
