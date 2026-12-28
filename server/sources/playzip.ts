import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

// PlayZip：PC 游戏免费下载
// 首页列出 /game/<id>，详情页含中文简介、分类（面包屑）、游戏大小与版本。
const BASE = "https://playzip.com"

const fetchDetail = async (url: string, title: string): Promise<{ info?: string; hover?: string }> => {
  try {
    const html: string = await myFetch(url, { responseType: "text", timeout: 12000 })
    const $ = cheerio.load(html)
    $("script, style").remove()
    const plain = $.text().replace(/\s+/g, " ").trim()

    // 分类：面包屑 "首页 <分类> <游戏名> 下载"
    const cat = plain.match(/首页\s+(\S+)\s+/)?.[1] || ""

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

    // 游戏大小、版本
    const size = plain.match(/游戏大小\s*(\S+)/)?.[1] || ""
    const ver = plain.match(/游戏版本\s*(\S+)/)?.[1] || ""

    const parts = [cat, size && `大小 ${size}`, ver && ver, about.slice(0, 70)]
    const info = parts.filter(Boolean).join(" · ")
    return { info: info || undefined, hover: about || undefined }
  } catch {
    return {}
  }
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
  // 并发抓取详情页简介（每批 6 条）
  const result: NewsItem[] = []
  for (let i = 0; i < unique.length; i += 6) {
    const batch = unique.slice(i, i + 6)
    const details = await Promise.all(batch.map(e => fetchDetail(e.url, e.title)))
    batch.forEach((e, idx) => {
      const d = details[idx]
      result.push({ id: e.id, url: e.url, title: e.title, extra: d.info || d.hover ? { info: d.info, hover: d.hover } : undefined })
    })
  }
  return result
})
