import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

// 恩山无线论坛（Discuz）：源站对 Cloudflare 出口 IP 返回 403，直连不可用。
// 上游用 Google 翻译代理（Google 服务端取回页面，数据实时），仅保留「热门」「精华」两个板块：
//  - 热门：forum.php?mod=guide&view=hot
//  - 精华：forum.php?mod=guide&view=digest
// 不再降级到 Feedly 缓存（那条流是「最新发表」，与热门/精华板块语义不符）。
// 翻译代理按出口 IP 限流（429），因此：
//  1) 用 Cloudflare Cache API 缓存成功结果 30 分钟，命中即零请求；
//  2) 未命中时串行 + 递增退避重试（避免并发请求加剧限流）；
//  3) 仍失败则抛错，由 /api/s 回退旧缓存（绝不返回 status=success 的空数组污染前端缓存）。
const TR_BASE = "https://www-right-com-cn.translate.goog/forum/"
const TR_VARIANTS = [
  "&_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=en",
  "&_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=zh-CN",
  "&_x_tr_sl=zh-CN&_x_tr_tl=zh-CN&_x_tr_hl=zh-CN",
]
const BASE = "https://www.right.com.cn/forum/"
const RETRY_DELAYS = [0, 600, 1200, 1800, 2400, 3000]
const CACHE_TTL = 1800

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

const getEdgeCache = (): any => {
  try {
    return typeof caches !== "undefined" ? caches.default : undefined
  } catch {
    return undefined
  }
}

const fetchBoard = async (view: "hot" | "digest"): Promise<NewsItem[]> => {
  const edgeCache = getEdgeCache()
  const cacheKey = new Request(`https://news.588816.xyz/__cache/right-${view}`)
  if (edgeCache) {
    try {
      const hit = await edgeCache.match(cacheKey)
      if (hit) {
        const cached = await hit.json() as NewsItem[]
        if (cached?.length) return cached
      }
    } catch { /* ignore cache read failure */ }
  }

  const directUrl = `${BASE}forum.php?mod=guide&view=${view}`
  const errors: string[] = []
  for (let attempt = 0; attempt < RETRY_DELAYS.length; attempt++) {
    // 首轮尝试直连（万一源站解封），其余串行请求翻译代理，避免并发打爆限流桶
    const isDirect = attempt === 0
    const url = isDirect
      ? directUrl
      : `${TR_BASE}forum.php?mod=guide&view=${view}${TR_VARIANTS[(attempt - 1) % TR_VARIANTS.length]}`
    try {
      const html: string = await myFetch(url, { headers, timeout: 7000 })
      const items = parseHtml(html)
      if (items.length) {
        if (edgeCache) {
          try {
            await edgeCache.put(cacheKey, new Response(JSON.stringify(items), {
              headers: { "Content-Type": "application/json", "Cache-Control": `public, max-age=${CACHE_TTL}` },
            }))
          } catch { /* ignore cache write failure */ }
        }
        return items
      }
      errors.push(`${isDirect ? "direct" : "tr"}#${attempt}:empty`)
    } catch (e) {
      errors.push(`${isDirect ? "direct" : "tr"}#${attempt}:${e instanceof Error ? e.message : String(e)}`)
    }
    if (attempt < RETRY_DELAYS.length - 1) {
      await new Promise(r => setTimeout(r, RETRY_DELAYS[attempt + 1]))
    }
  }
  throw new Error(`Failed to fetch right.com.cn ${view}: ${errors.join(" | ")}`)
}

const hot = async () => fetchBoard("hot")
const digest = async () => fetchBoard("digest")

export default defineSource({
  "right": hot,
  "right-hot": hot,
  "right-digest": digest,
})
