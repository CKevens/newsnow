import type { NewsItem } from "@shared/types"

// 36氪官方 RSS（www.36kr.com/feed）：原 newsflashes 页面在 CF 环境解析出 0 条、
// hot-list/renqi 返回 403，改用官方 feed，实测返回 30 条当日文章。
// Content-Type 为 application/rss+xml，用 responseType:"text" 拿原始文本，正则解析避免 cheerio 差异。
const feed = defineSource(async () => {
  const text = await myFetch<string>("https://www.36kr.com/feed", {
    headers: { "User-Agent": "Mozilla/5.0" },
    responseType: "text",
  })
  const xml = typeof text === "string" ? text : String(text)
  const news: NewsItem[] = []
  const blocks = xml.match(/<item[\s\S]*?<\/item>/g) ?? []
  for (const block of blocks) {
    const titleM = block.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/)
    const linkM = block.match(/<link>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/link>/)
    const dateM = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/)
    if (!titleM || !linkM) continue
    const title = titleM[1].trim()
    let url = linkM[1].trim()
    if (url.startsWith("//")) url = `https:${url}`
    if (!title || !url) continue
    const pub = dateM ? dateM[1].trim() : ""
    news.push({
      id: url,
      title,
      url,
      pubDate: pub ? new Date(pub.replace(/-/g, "/")).valueOf() : undefined,
    })
  }
  return news
})

export default defineSource({
  "36kr": feed,
  "36kr-quick": feed,
  "36kr-renqi": feed,
})
