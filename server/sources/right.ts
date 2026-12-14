import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

// 恩山无线论坛（Discuz）：源站对 Cloudflare 出口 IP 返回 520 / JS 挑战页，直连不可用。
// 改用 Google 翻译代理 www-right-com-cn.translate.goog 抓取热门页：
// 由 Google 服务端取回原页面，CF 出口实测可拿到含 20 条 a.xst 帖子的完整 HTML。
// 代理会重写链接，需还原为 right.com.cn 原始地址。
const TR = "https://www-right-com-cn.translate.goog/forum/forum.php?mod=guide&view=hot&_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=en"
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

const parse = (html: string): NewsItem[] => {
  const $ = cheerio.load(html)
  const news: NewsItem[] = []
  $("a.xst").each((_, el) => {
    const a = $(el)
    const title = a.text().replace(/\s+/g, " ").trim()
    const href = a.attr("href") || ""
    if (!title || !/thread-\d+-1-1\.html/.test(href)) return
    const url = normalize(href)
    const dt = a.closest("tbody").find("time, .by em span, .by em").first().attr("datetime") || ""
    news.push({
      id: url,
      url,
      title,
      pubDate: dt && /^\d{4}-\d{2}-\d{2}/.test(dt) ? new Date(dt).valueOf() : undefined,
    })
  })
  return [...new Map(news.map(n => [n.url, n])).values()]
}

export default defineSource(async () => {
  // 1) 翻译代理（主路径，最可靠）
  try {
    const html: string = await myFetch(TR, { headers })
    const items = parse(html)
    if (items.length) return items
  } catch {
    // fall through
  }
  // 2) 直连热门页（偶发可用）
  try {
    const html: string = await myFetch(`${BASE}forum.php?mod=guide&view=hot`, { headers })
    const items = parse(html)
    if (items.length) return items
  } catch {
    // fall through
  }
  // 3) 论坛首页降级
  try {
    const html: string = await myFetch(BASE, { headers })
    const $ = cheerio.load(html)
    const news: NewsItem[] = []
    $("a[href^='thread-'][title]").each((_, el) => {
      const a = $(el)
      const title = (a.attr("title") || a.text()).trim()
      const href = a.attr("href") || ""
      if (!title || !href) return
      news.push({ id: href, title, url: BASE + href })
    })
    return [...new Map(news.map(n => [n.url, n])).values()]
  } catch {
    return []
  }
})
