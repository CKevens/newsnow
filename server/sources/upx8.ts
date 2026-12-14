import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

// 黑海洋（UPX8 博客）—— https://blog.upx8.com/all.html
// all.html 为「全部文档」按发布时间倒序，每页 50 篇，ul.arc-list > li.arc-i > a.arc-lk
// 主接口异常时降级到官方 RSS /feed/（10 篇，含全文）。
export default defineSource(async () => {
  let news: NewsItem[] = []
  try {
    const html: string = await myFetch("https://blog.upx8.com/all.html")
    const $ = cheerio.load(html)
    $(".arc-list .arc-i a.arc-lk").each((_, el) => {
      const a = $(el)
      const title = a.find(".arc-ti").text().trim()
      const href = a.attr("href") || ""
      if (!title || !href) return
      const dt = a.find("time.arc-d").attr("datetime") || ""
      news.push({
        id: href,
        url: href,
        title,
        pubDate: dt ? new Date(dt).valueOf() : undefined,
      })
    })
  } catch {
    // fall through to RSS
  }

  if (!news.length) {
    try {
      const xml: string = await myFetch("https://blog.upx8.com/feed/", { responseType: "text" })
      const blocks = xml.match(/<item>[\s\S]*?<\/item>/g) || []
      news = blocks.map((b) => {
        const t = b.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/)
        const l = b.match(/<link>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/link>/)
        const d = b.match(/<pubDate>([\s\S]*?)<\/pubDate>/)
        const title = (t?.[1] || "").trim()
        const url = (l?.[1] || "").trim()
        return {
          id: url || title,
          url: url || "https://blog.upx8.com/all.html",
          title,
          pubDate: d?.[1] ? new Date(d[1]).valueOf() : undefined,
        } as NewsItem
      }).filter(i => i.title && i.url)
    } catch {
      return []
    }
  }

  // 去重
  return [...new Map(news.map(n => [n.url, n])).values()]
})
