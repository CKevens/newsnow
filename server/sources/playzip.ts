import type { NewsItem } from "@shared/types"

const H = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
  "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
  "Referer": "https://playzip.com/",
  "Upgrade-Insecure-Requests": "1",
}

export default defineSource(async () => {
  const out: NewsItem[] = []
  const add = (title: string, info: string) => out.push({ id: "P6_" + title, url: "https://example.com", title: "P6_" + title, extra: { info } })
  const targets: [string, string][] = [
    ["gta5_headers", "https://playzip.com/game/1470"],
    ["elden_headers", "https://playzip.com/game/3701"],
    ["sitemap", "https://playzip.com/sitemap.xml"],
  ]
  for (const [name, u] of targets) {
    try {
      const r: string = await myFetch(u, { responseType: "text", headers: H, timeout: 20000 })
      add(name, `len=${r.length} blocked=${r.includes("You have been Blocked")} about=${r.indexOf("关于")} size=${r.indexOf("游戏大小")} head=${r.slice(0, 160).replace(/\s+/g, " ")}`)
    } catch (e: any) {
      add(name + "_ERR", String(e?.message || e))
    }
  }
  return out
})
