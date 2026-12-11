import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

// 夸克网盘资源分享社区 —— 最新栏目（首页 index.htm）
const base = "https://kuake5.com"

export default defineSource(async () => {
  const html: string = await myFetch(`${base}/index.htm`)
  const $ = cheerio.load(html)
  const news: NewsItem[] = []

  // 最新列表：每条资源的标题都放在 .style3_subject 内，形如 thread-<id>.htm
  $("ul.threadlist .style3_subject a").each((_, el) => {
    const node = $(el)
    const title = node.text().trim()
    const href = node.attr("href") || ""
    // 仅保留真正的主题帖链接，排除标签(forum-*.htm?tagids=)与评论锚点(#comments)
    if (!title || title.length < 4 || !/^thread-\d+\.htm$/.test(href)) return
    const url = `${base}/${href}`
    news.push({ id: url, url, title })
  })

  return news
})
