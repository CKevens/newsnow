import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

// 恩山无线论坛（Discuz）：仅保留「热门」「精华」两个板块
//  - 热门：forum.php?mod=guide&view=hot
//  - 精华：forum.php?mod=guide&view=digest
// 源站直连在部分 Cloudflare 出口 IP 上会返回 403/520，Google 翻译代理偶发限流返回空壳。
// 因此并行请求「源站直连 + 翻译代理多个变体」，任一返回有效条目即采用；
// 首轮全失败再重试一轮，仍失败则抛错，由 /api/s 回退旧缓存
// （绝不返回 status=success 的空数组，避免前端 staleTime:Infinity 永久缓存空白）。
const TR_BASE = "https://www-right-com-cn.translate.goog/forum/"
const TR_VARIANTS = [
  "&_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=en",
  "&_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=zh-CN",
  "&_x_tr_sl=zh-CN&_x_tr_tl=zh-CN&_x_tr_hl=zh-CN",
]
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

const fetchBoard = async (view: "hot" | "digest"): Promise<NewsItem[]> => {
  const urls = [
    `${BASE}forum.php?mod=guide&view=${view}`,
    ...TR_VARIANTS.map(v => `${TR_BASE}forum.php?mod=guide&view=${view}${v}`),
  ]
  const attempt = async (): Promise<{ items?: NewsItem[]; errors: string[] }> => {
    const errors: string[] = []
    const settled = await Promise.allSettled(
      urls.map(async u => {
        const html: string = await myFetch(u, { headers, timeout: 8000 })
        const items = parseHtml(html)
        if (!items.length) throw new Error("empty html")
        return items
      })
    )
    for (const r of settled) {
      if (r.status === "fulfilled") return { items: r.value, errors }
      errors.push(r.reason instanceof Error ? r.reason.message : String(r.reason))
    }
    return { errors }
  }
  const first = await attempt()
  if (first.items) return first.items
  await new Promise(r => setTimeout(r, 400))
  const second = await attempt()
  if (second.items) return second.items
  throw new Error(
    `Failed to fetch right.com.cn ${view}: ${[...first.errors, ...second.errors].slice(0, 4).join(" | ")}`
  )
}

const hot = async () => fetchBoard("hot")
const digest = async () => fetchBoard("digest")

export default defineSource({
  "right": hot,
  "right-hot": hot,
  "right-digest": digest,
})
