import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

// PlayZip：PC 游戏免费下载
export default defineSource(async () => {
  const html: string = await myFetch("https://playzip.com/")
  const $ = cheerio.load(html)
  const news: NewsItem[] = []
  $('a[href^="/game/"]').each((_, el) => {
    const a = $(el)
    const href = a.attr("href") || ""
    if (!/^\/game\/\d+/.test(href)) return
    const title = a.text().trim() || a.attr("title") || a.find("img").attr("alt") || ""
    if (!title) return
    const url = `https://playzip.com${href}`
    news.push({ id: url, url, title })
  })
  return [...new Map(news.map(n => [n.url, n])).values()].slice(0, 30)
})
