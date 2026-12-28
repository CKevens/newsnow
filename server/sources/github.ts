import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

// Google gtx 免费翻译接口，按行批量译为中文（CF 出口可达）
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
    } catch {
      // 批量失败则逐条回退
    }
    await Promise.all(group.map(async orig => {
      try { out[orig] = (await one(texts[orig])).trim() } catch { /* 保留英文原文 */ }
    }))
  }
  return out
}

const fetchTrending = async (since?: "weekly" | "monthly"): Promise<NewsItem[]> => {
  const baseURL = "https://github.com"
  const params = new URLSearchParams()
  params.set("spoken_language_code", "")
  if (since) params.set("since", since)
  const html: any = await myFetch(`https://github.com/trending?${params.toString()}`)
  const $ = cheerio.load(html)
  const $main = $("main .Box div[data-hpc] > article")
  const raw: { url: string; title: string; id: string; star: string; desc: string }[] = []
  $main.each((_, el) => {
    const a = $(el).find(">h2 a")
    const title = a.text().replace(/\n+/g, "").trim()
    const url = a.attr("href")
    const star = $(el).find("[href$=stargazers]").text().replace(/\s+/g, "").trim()
    const desc = $(el).find(">p").text().replace(/\n+/g, "").trim()
    if (url && title) raw.push({ url: `${baseURL}${url}`, title, id: url, star, desc })
  })
  const zh = await translateZh(raw.map(r => r.desc))
  return raw.map((r, i) => ({
    url: r.url,
    title: r.title,
    id: r.id,
    extra: {
      info: [r.star ? `✰ ${r.star}` : "", (zh[i] || r.desc).slice(0, 70)].filter(Boolean).join(" · "),
      hover: r.desc,
    },
  }))
}

const daily = defineSource(() => fetchTrending())
const weekly = defineSource(() => fetchTrending("weekly"))
const monthly = defineSource(() => fetchTrending("monthly"))

export default defineSource({
  "github": daily,
  "github-trending-today": daily,
  "github-trending-weekly": weekly,
  "github-trending-monthly": monthly,
})
