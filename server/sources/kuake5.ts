import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

// 夸克网盘资源分享社区 —— 首页最新资源帖
const latest = defineSource(async () => {
  const base = "https://kuake5.com/"
  const html: string = await myFetch(base)
  const $ = cheerio.load(html)
  const news: NewsItem[] = []

  $("ul.threadlist li.media.thread").each((_, el) => {
    const a = $(el).find(".style3_subject a").first()
    const url = a.attr("href")
    const title = a.text().trim()
    if (url && title) {
      news.push({
        id: url,
        url: new URL(url, base).href,
        title,
      })
    }
  })

  return news
})

export default defineSource({
  "kuake5": latest,
  "kuake5-latest": latest,
})
