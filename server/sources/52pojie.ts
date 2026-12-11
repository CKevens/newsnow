import { Buffer } from "node:buffer"
import * as cheerio from "cheerio"
import iconv from "iconv-lite"
import type { NewsItem } from "@shared/types"

// 吾爱破解论坛 —— 人气热门栏目（页面为 GBK 编码）
const base = "https://www.52pojie.cn"
const hot = defineSource(async () => {
  const response: ArrayBuffer = await myFetch(`${base}/forum.php?mod=guide&view=hot`, {
    responseType: "arrayBuffer",
  })
  // 站点声明 GBK，按 gb18030 解码更稳妥（兼容 GBK 全部字符）
  const html = iconv.decode(Buffer.from(response), "gb18030")
  const $ = cheerio.load(html)
  const news: NewsItem[] = []

  // 人气热门列表：标题为 class="xst" 的链接，形如 thread-<id>-1-1.html
  $("a.xst").each((_, el) => {
    const node = $(el)
    const title = node.text().trim()
    const href = node.attr("href") || ""
    if (!title || !href) return
    const url = href.startsWith("http") ? href : `${base}/${href.replace(/^\.\//, "")}`
    news.push({ id: url, url, title })
  })

  return news
})

export default defineSource({
  "52pojie": hot,
  "52pojie-hot": hot,
})
