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
    // 从 h3 向上找最近的带 href 的 a（可能隔着多层 div）
    let $a = $(el).closest("a[href]")
    if (!$a.length) $a = $(el).parents("a[href]").first()
    let href = $a.attr("href")
    if (!href) return
    if (href.startsWith("//")) href = `https:${href}`
    const url = href.startsWith("http") ? href : new URL(href, baseURL).toString()
    // 只保留新闻详情页（含 /20xxxxxx/cXXXX.shtml 形态）
    if (!/\/\d{6,8}\/c\d+\.shtml/.test(url)) return
    if (seen.has(url)) return
    seen.add(url)
    news.push({ id: url, title, url })
  })
  return news
})
