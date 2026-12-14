import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

// 恩山无线论坛（Discuz）导读-最新热门
// 热门帖列表位于 tbody[id^="normalthread"] 内，标题链接为 a.xst[href^="thread-"]
// 顶部导航里也有 thread- 链接但无 class="xst"，故用 .xst 精确过滤
export default defineSource(async () => {
  const html: string = await myFetch("https://www.right.com.cn/forum/forum.php?mod=guide&view=hot")
  const $ = cheerio.load(html)
  const news: NewsItem[] = []
  $("a.xst[href^='thread-']").each((_, el) => {
    const $a = $(el)
    const title = $a.text().trim()
    const href = $a.attr("href")
    if (!title || !href) return
    const url = href.startsWith("http") ? href : `https://www.right.com.cn/forum/${href}`
    news.push({ id: href, title, url })
  })
  return news
})
