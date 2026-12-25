import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

// 恩山无线论坛（Discuz）：源站对 Cloudflare 出口 IP 返回 403，直连不可用。
// 上游用 Google 翻译代理（Google 服务端取回页面，数据实时），仅保留「热门」「精华」两个板块：
//  - 热门：forum.php?mod=guide&view=hot
//  - 精华：forum.php?mod=guide&view=digest
// 不再降级到 Feedly 缓存（那条流是「最新发表」，会与热门/精华板块语义不符）。
const TR_BASE = "https://www-right-com-cn.translate.goog/forum/"
const TR_SUFFIX = "&_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=en"
const BASE = "https://www.right.com.cn/forum/"

const headers = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
  "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "zh-CN,zh;q=0.9",
  "Referer": "https://www.right.com.cn/forum/",
}

const normalize = (href: string): string => {
  let u = href.replace(/[?&]_x_tr_.*$/, "")
  u = u.replace(/^https?:\/\/www-right-com-cn\.translate\.goog\/forum\//, BASE)
  if (u.startsWith("thread-")) u = BASE + u
  if (u.startsWith("//")) u = `https:${u}`
  return u
}

const parseHtml = (html: string): NewsItem[] => {
  const $ = cheerio.load(html)
  const news: NewsItem[] = []
  $("a.xst").each((_, el) => {
    const a = $(el)
    const title = a.text().replace(/\s+/g, " ").trim()
    const href = a.attr("href") || ""
    if (!title || !/thread-\d+-1-1\.html/.test(href)) return
    news.push({ id: normalize(href), url: normalize(href), title })
  })
  return [...new Map(news.map(n => [n.url, n])).values()]
}

// 翻译代理偶发限流，重试 2 次；失败返回空数组而非错板块数据
const fetchBoard = async (view: "hot" | "digest"): Promise<NewsItem[]> => {
  const url = `${TR_BASE}forum.php?mod=guide&view=${view}${TR_SUFFIX}`
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const html: string = await myFetch(url, { headers, timeout: 18000 })
      const items = parseHtml(html)
      if (items.length) return items
    } catch { /* retry */ }
  }
  return []
}

const hot = async () => fetchBoard("hot")
const digest = async () => fetchBoard("digest")

export default defineSource({
  "right": hot,
  "right-hot": hot,
  "right-digest": digest,
})
