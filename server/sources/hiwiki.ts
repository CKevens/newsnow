import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

// GitHub Store（git.hiwiki.org）：最近更新的开源软件
// /zh-CN/recent 为 Nuxt SSR 页面，卡片列表直接包含在 HTML 中
function parseAgo(text: string): number | undefined {
  const m = text.match(/(\d+)\s*(秒|分钟|小时|天)前/)
  if (!m) return undefined
  const n = Number(m[1])
  const ms = m[2] === "秒" ? 1000 : m[2] === "分钟" ? 60000 : m[2] === "小时" ? 3600000 : 86400000
  return Date.now() - n * ms
}

export default defineSource(async () => {
  const html: string = await myFetch("https://git.hiwiki.org/zh-CN/recent")
  const $ = cheerio.load(html)
  const news: NewsItem[] = []
  $('a[href^="/zh-CN/repo/"]').each((_, el) => {
    const a = $(el)
    const href = a.attr("href") || ""
    const title = a.find("h3").first().text().trim()
    const desc = a.find("p.line-clamp-2").first().text().trim()
    const star = a.find('use[href="#i-star"]').first().parent().parent().text().trim()
    const ago = a.text().match(/作者更新于\s*(\d+\s*(?:秒|分钟|小时|天)前)/)
    if (!title || !href) return
    const info = [star ? `★${star}` : "", desc].filter(Boolean).join(" · ")
    news.push({
      id: href,
      url: `https://git.hiwiki.org${href}`,
      title,
      pubDate: ago ? parseAgo(ago[1]) : undefined,
      extra: info ? { info, hover: desc || undefined } : undefined,
    })
  })
  return [...new Map(news.map(n => [n.url, n])).values()]
})
