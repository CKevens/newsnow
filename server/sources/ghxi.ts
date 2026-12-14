import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

// 果核剥壳 —— 最新（https://www.ghxi.com/category/all）
// 站点已改版为 article-item 结构，旧 sec-panel/post-loop 选择器失效，2026-12 更新。
export default defineSource(async () => {
  const html: string = await myFetch("https://www.ghxi.com/category/all")
  const $ = cheerio.load(html)
  const news: NewsItem[] = []

  $(".article-item").each((_, el) => {
    const node = $(el)
    const titleNode = node.find(".article-item__title a")
    const title = titleNode.text().trim()
    const href = titleNode.attr("href") || ""
    if (!title || !href) return

    const date = node.find(".article-item__date").text().trim()
    const excerpt = node.find(".article-item__excerpt").text().trim()
    const url = href.startsWith("http") ? href : `https://www.ghxi.com/${href.replace(/^\//, "")}`

    const pubDate = /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(date).valueOf() : undefined

    news.push({
      id: url,
      url,
      title,
      pubDate,
      extra: {
        hover: excerpt || undefined,
      },
    })
  })

  return news
})
