import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

// PlayZip：PC 游戏免费下载
// 首页列出 /game/<id>，详情页含中文简介、游戏大小与版本。
const BASE = "https://playzip.com"

// 详情页有 WAF，需带完整浏览器头（含 Referer / Accept-Language）才不会被 403
const BROWSER_HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
  "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
  "Referer": "https://playzip.com/",
  "Upgrade-Insecure-Requests": "1",
}

const fetchOnce = async (url: string): Promise<string> => {
  const html: string = await myFetch(url, { responseType: "text", timeout: 20000, headers: BROWSER_HEADERS })
  const $ = cheerio.load(html)
  $("script, style").remove()
  return $.text().replace(/\s+/g, " ").trim()
}

const fetchDetail = async (url: string, title: string): Promise<{ info?: string; hover?: string }> => {
  let plain = ""
  for (let attempt = 0; attempt < 3 && !plain; attempt++) {
    try {
      const t = await fetchOnce(url)
      if (t && !t.includes("You have been Blocked")) plain = t
    } catch { /* 重试 */ }
  }
  if (!plain) return {}

  // 简介："关于 <游戏名> ..." 到日期/存档位置/如何下载
  const marker = `关于 ${title}`
  let start = plain.indexOf(marker)
  if (start < 0) start = plain.indexOf("关于 ")
  let about = ""
  if (start >= 0) {
    const body = plain.slice(start + (start === plain.indexOf(marker) ? marker.length : 3))
    const end = body.search(/\d{1,2}\/\d{1,2}\/\d{4}|存档位置|如何下载/)
    about = (end > 0 ? body.slice(0, end) : body.slice(0, 200)).trim()
  }
  const size = plain.match(/游戏大小\s*(\S+)/)?.[1] || ""
  const ver = plain.match(/游戏版本\s*(\S+)/)?.[1] || ""
  const info = [size && `大小 ${size}`, ver, about.slice(0, 70)].filter(Boolean).join(" · ")
  return { info: info || undefined, hover: about || undefined }
}

export default defineSource(async () => {
  const html: string = await myFetch(`${BASE}/`)
  const $ = cheerio.load(html)
  const entries: { id: string; url: string; title: string }[] = []
  $('a[href^="/game/"]').each((_, el) => {
    const a = $(el)
    const href = a.attr("href") || ""
    if (!/^\/game\/\d+/.test(href)) return
    const title = a.text().trim() || a.attr("title") || a.find("img").attr("alt") || ""
    if (!title) return
    const url = `${BASE}${href}`
    entries.push({ id: url, url, title })
  })
  const unique = [...new Map(entries.map(n => [n.url, n])).values()].slice(0, 30)
  const result: NewsItem[] = []
  for (let i = 0; i < unique.length; i += 2) {
    const batch = unique.slice(i, i + 2)
    const details = await Promise.all(batch.map(e => fetchDetail(e.url, e.title)))
    batch.forEach((e, idx) => {
      const d = details[idx]
      result.push({ id: e.id, url: e.url, title: e.title, extra: d.info || d.hover ? { info: d.info, hover: d.hover } : undefined })
    })
  }
  return result
})
