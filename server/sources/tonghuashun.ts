import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

// 同花顺首页新闻：标题在 h3，链接在其外层 <a href=".../20xxxxxx/cXXXX.shtml">
export default defineSource(async () => {
  const baseURL = "https://www.10jqka.com.cn"
  const html: any = await myFetch(baseURL)
  const $ = cheerio.load(html)
  const news: NewsItem[] = []
  const seen = new Set<string>()
  $("h3").each((_, el) => {
    const title = $(el).text().replace(/\s+/g, " ").trim()
    if (title.length < 8 || title.length > 120) return
    const $a = $(el).closest("a[href]")
    let href = $a.attr("href")
    if (!href || !/news\.10jqka\.com\.cn\/\d+\/c\d+\.shtml/.test(href)) return
    if (href.startsWith("//")) href = `https:${href}`
    const url = href.startsWith("http") ? href : `${baseURL}${href}`
    if (seen.has(url)) return
    seen.add(url)
    news.push({ id: url, title, url })
  })
  return news
})
