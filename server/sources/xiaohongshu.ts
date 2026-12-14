import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

// 小红书探索页：页面内嵌 __INITIAL_STATE__ 含笔记数据（网页版未登录时可能仅部分可见）
export default defineSource(async () => {
  const html: any = await myFetch("https://www.xiaohongshu.com/explore", {
    headers: {
      "Accept-Language": "zh-CN,zh;q=0.9",
    },
  })
  const $ = cheerio.load(html)
  const news: NewsItem[] = []
  $("section.note-item, a.cover").each((_, el) => {
    const $el = $(el)
    const a = $el.is("a") ? $el : $el.find("a.cover, a[href*='/explore/']").first()
    const href = a.attr("href")
    const title = $el.find("span.title, .footer .title, a.title").first().text().trim()
    if (!href || !title) return
    const id = href.split("/").filter(Boolean).pop() ?? href
    news.push({ id, title, url: `https://www.xiaohongshu.com${href.startsWith("/") ? "" : "/"}${href}` })
  })
  return news
})
