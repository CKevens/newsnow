import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

// 夸克网盘资源分享社区 —— 最新栏目（首页 index.htm）
const base = "https://kuake5.com"

export default defineSource(async () => {
  const html: string = await myFetch(`${base}/index.htm`)
  const $ = cheerio.load(html)
  const news: NewsItem[] = []

  // 最新列表：ul.threadlist 内 .style3_subject 下的 thread 链接
  $("ul.threadlist li .style3_subject a, ul.threadlist li a[href^='thread-']").each((_, el) => {
    const node = $(el)
    const title = node.text().trim()
    const href = node.attr("href") || ""
    if (!title || !href) return
    const url = href.startsWith("http") ? href : `${base}/${href.replace(/^\.\//, "")}`
    news.push({ id: url, url, title })
  })

  return news
})
