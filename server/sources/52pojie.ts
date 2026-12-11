import { Buffer } from "node:buffer"
import * as cheerio from "cheerio"
import iconv from "iconv-lite"
import type { NewsItem } from "@shared/types"

// 吾爱破解论坛 —— 全站最新主题（RSS 为 GBK 编码）
const latest = defineSource(async () => {
  const response: ArrayBuffer = await myFetch("https://www.52pojie.cn/forum.php?mod=rss", {
    responseType: "arrayBuffer",
  })
  // 站点声明 GBK，按 gb18030 解码更稳妥（兼容 GBK 全部字符）
  const xml = iconv.decode(Buffer.from(response), "gb18030")
  const $ = cheerio.load(xml, { xmlMode: true })
  const news: NewsItem[] = []

  $("item").each((_, el) => {
    const node = $(el)
    const title = node.find("title").first().text().trim()
    const url = node.find("link").first().text().trim()
    const pubDate = node.find("pubDate").first().text().trim()
    if (url && title) {
      news.push({
        id: url,
        url,
        title,
        pubDate: pubDate ? new Date(pubDate).valueOf() : undefined,
      })
    }
  })

  return news
})

export default defineSource({
  "52pojie": latest,
  "52pojie-latest": latest,
})
