import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

// 恩山无线论坛（Discuz）：源站对 Cloudflare 出口 IP 返回 520 / JS 挑战页，直连不可用。
// 上游优先级：
//  1) Google 翻译代理（Google 服务端取回热门页，数据最新，偶发限流）
//  2) Feedly 公开 streams API（Feedly 已缓存恩山官方 RSS，稳定但略滞后）
//  3) 直连热门页 / 论坛首页
const TR = "https://www-right-com-cn.translate.goog/forum/forum.php?mod=guide&view=hot&_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=en"
const FR = "https://api.feedly.com/v3/streams/contents?streamId=feed%2Fhttps%3A%2F%2Fwww.right.com.cn%2Fforum%2Fforum.php%3Fmod%3Drss&count=20"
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

interface FeedlyItem { id?: string; title?: string; alternate?: { href?: string }[]; published?: number }
const fetchFeedly = async (): Promise<NewsItem[]> => {
  const res = await myFetch<{ items?: FeedlyItem[] }>(FR)
  return (res.items ?? [])
    .filter(i => i.title && i.alternate?.[0]?.href)
    .map<NewsItem>(i => ({
      id: i.id || i.alternate![0].href!,
      title: i.title!,
      url: i.alternate![0].href!,
      pubDate: typeof i.published === "number" ? i.published : undefined,
    }))
}

export default defineSource(async () => {
  // 1) 翻译代理：数据实时
  try {
    const html: string = await myFetch(TR, { headers })
    const items = parseHtml(html)
    if (items.length) return items
  } catch { /* fall through */ }
  // 2) Feedly 缓存：稳定兜底
  try {
    const items = await fetchFeedly()
    if (items.length) return items
  } catch { /* fall through */ }
  // 3) 直连热门页
  try {
    const html: string = await myFetch(`${BASE}forum.php?mod=guide&view=hot`, { headers })
    const items = parseHtml(html)
    if (items.length) return items
  } catch { /* fall through */ }
  // 4) 论坛首页
  try {
    const html: string = await myFetch(BASE, { headers })
    const $ = cheerio.load(html)
    const news: NewsItem[] = []
    $("a[href^='thread-'][title]").each((_, el) => {
      const a = $(el)
      const title = (a.attr("title") || a.text()).trim()
      const href = a.attr("href") || ""
      if (title && href) news.push({ id: href, title, url: BASE + href })
    })
    return [...new Map(news.map(n => [n.url, n])).values()]
  } catch {
    return []
  }
})
