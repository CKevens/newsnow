import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

const BASE = "https://www.right.com.cn/forum/"

// 恩山无线论坛（Discuz）导读-最新热门
// 主接口：guide&view=hot，标题链接为 tbody[id^=normalthread] 内的 a.xst[href^=thread-]
// 顶部导航也有 thread- 链接但无 class="xst"，故用 xst 精确过滤
const parseHot = (html: string): NewsItem[] => {
  const $ = cheerio.load(html)
  const news: NewsItem[] = []
  $("a.xst[href^='thread-']").each((_, el) => {
    const $a = $(el)
    const title = $a.text().trim()
    const href = $a.attr("href")
    if (!title || !href) return
    const url = href.startsWith("http") ? href : `${BASE}${href}`
    news.push({ id: href, title, url })
  })
  return news
}

// 降级接口：论坛首页，帖子链接带 title 属性
const parseHome = (html: string): NewsItem[] => {
  const $ = cheerio.load(html)
  const news: NewsItem[] = []
  $("a[href^='thread-'][title]").each((_, el) => {
    const $a = $(el)
    const title = ($a.attr("title") || $a.text()).trim()
    const href = $a.attr("href")
    if (!title || !href) return
    const url = href.startsWith("http") ? href : `${BASE}${href}`
    news.push({ id: href, title, url })
  })
  // 去重（首页轮播 + 列表可能有重复链接）
  return [...new Map(news.map(n => [n.url, n])).values()]
}

const HEADERS = {
  "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
  "Referer": BASE,
}

export default defineSource(async () => {
  // 主接口偶发 520（站点源站不稳定），失败则降级到论坛首页
  try {
    const html = await myFetch<string>(`${BASE}forum.php?mod=guide&view=hot`, { headers: HEADERS })
    const items = parseHot(html)
    if (items.length) return items
  } catch {
    // fall through
  }
  const homeHtml = await myFetch<string>(BASE, { headers: HEADERS })
  return parseHome(homeHtml)
})
