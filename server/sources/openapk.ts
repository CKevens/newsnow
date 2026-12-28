import type { NewsItem } from "@shared/types"

// OpenAPK：安卓开源应用 APK 下载站
// 官方 https://www.openapk.net/rss 为最近收录应用（30 条，含 pubDate 与英文简介），链接改写为中文站 /zh/
// 英文简介经 Google gtx 批量译为中文后作为条目可见注释（extra.info）。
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

// 从 RSS <description> 的 HTML 中剥离出纯简介文本
const extractDesc = (block: string): string => {
  const m = block.match(/<description>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/description>/i)
  if (!m) return ""
  return m[1]
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z0-9#]+;/gi, " ")
    .split("\n")
    .map(s => s.trim())
    .filter(s => s && !/^Download\b/i.test(s))
    .join(" ")
    .trim()
}

export default defineSource(async () => {
  const xml: string = await myFetch("https://www.openapk.net/rss", { responseType: "text" })
  const blocks = xml.match(/<item>[\s\S]*?<\/item>/gi) || []
  const raw = blocks.map(b => {
    const t = b.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i)
    const l = b.match(/<link>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/link>/i)
    const d = b.match(/<pubDate>([\s\S]*?)<\/pubDate>/i)
    return {
      title: (t?.[1] || "").trim(),
      url: (l?.[1] || "").trim().replace("https://www.openapk.net/", "https://www.openapk.net/zh/"),
      pubDate: d?.[1]?.trim(),
      desc: extractDesc(b),
    }
  }).filter(i => i.title && i.url)
  const zh = await translateZh(raw.map(r => r.desc))
  return raw.map((r, i) => ({
    id: r.url,
    url: r.url,
    title: r.title,
    pubDate: r.pubDate,
    extra: {
      info: (zh[i] || r.desc || "").slice(0, 70) || undefined,
      hover: r.desc || undefined,
    },
  })) as NewsItem[]
})
