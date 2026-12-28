import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

// SteamUnlocked（steamunlocked.net → .org）：PC 游戏预装版资源站。
// 首页「Recently Added」列出最新游戏卡片；详情页 <meta name="description"> 含英文简介，
// 用 CF 出口可用的 Google gtx 接口批量译为中文，写入 extra.info（可见注释），hover 保留英文原文。
const HOME = "https://steamunlocked.org/"
const H = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
  "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9",
}

const translateZh = async (texts: string[]): Promise<string[]> => {
  const idx = texts.map((t, i) => (t && t.trim() ? i : -1)).filter(i => i >= 0)
  if (!idx.length) return texts
  const out = [...texts]
  const one = async (q: string): Promise<string> => {
    const u = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=zh-CN&dt=t&q=${encodeURIComponent(q)}`
    const raw: string = await myFetch(u, { responseType: "text", timeout: 15000 })
    const j = JSON.parse(raw)
    return (j?.[0] || []).map((x: any) => x?.[0] || "").join("")
  }
  for (let b = 0; b < idx.length; b += 8) {
    const group = idx.slice(b, b + 8)
    try {
      const joined = group.map(i => texts[i].replace(/\s*\n\s*/g, " ").trim()).join("\n")
      const lines = (await one(joined)).split(/\n+/).map(s => s.trim()).filter(Boolean)
      if (lines.length === group.length) {
        group.forEach((orig, k) => { out[orig] = lines[k] })
        continue
      }
    } catch { /* 逐条回退 */ }
    await Promise.all(group.map(async orig => {
      try { out[orig] = (await one(texts[orig])).trim() } catch { /* 保留英文原文 */ }
    }))
  }
  return out
}

const fetchDetailDesc = async (url: string): Promise<string> => {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const html: string = await myFetch(url, { headers: H, timeout: 15000, responseType: "text" })
      const $ = cheerio.load(html)
      const meta = ($('meta[name="description"]').attr("content") || "").trim()
      // 去掉结尾的 "<游戏名> for PC · xxx MB" 冗余尾缀
      return meta.replace(/\s*[A-Za-z0-9:'\-_. ()]+\s+for PC\s*·\s*[\d.]+\s*[KMG]B\.?\s*$/i, "").trim()
    } catch { /* 重试一次 */ }
  }
  return ""
}

export default defineSource(async () => {
  const html: string = await myFetch(HOME, { headers: H, timeout: 25000, responseType: "text" })
  const $ = cheerio.load(html)
  const raw: { url: string; title: string; date: string }[] = []
  $("a.cover-item").each((_, el) => {
    const url = $(el).attr("href") || ""
    const title = $(el).find(".cover-item-content__title").text().trim()
    const date = $(el).find(".cover-item-content__date").text().trim()
    if (url && title) raw.push({ url, title, date })
  })
  const top = raw.slice(0, 30)

  const descs: string[] = new Array(top.length).fill("")
  for (let i = 0; i < top.length; i += 5) {
    const batch = top.slice(i, i + 5)
    const res = await Promise.all(batch.map(e => fetchDetailDesc(e.url)))
    res.forEach((d, k) => { descs[i + k] = d })
  }
  const zh = await translateZh(descs)

  return top.map<NewsItem>((e, i) => {
    const ts = e.date ? Date.parse(e.date) : 0
    return {
      id: e.url,
      url: e.url,
      title: e.title,
      pubDate: Number.isFinite(ts) ? ts : undefined,
      extra: descs[i] ? { info: zh[i].slice(0, 85), hover: descs[i] } : undefined,
    }
  })
})
