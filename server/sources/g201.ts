import type { NewsItem } from "@shared/types"

// TEMP PROBE 2: locate data API / JSON endpoints for ipa.g201.com
const H = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
  "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "zh-CN,zh;q=0.9",
}
const get = async (u: string): Promise<string> => myFetch(u, { headers: H, timeout: 12000, responseType: "text" })

const probe = async (): Promise<NewsItem[]> => {
  const out: NewsItem[] = []
  const tag = (k: string, v: string) => out.push({ id: `p-${k}`, url: "https://ipa.g201.com/", title: `[${k}] ${v}` })

  // 1) 首页 script src + 内联含 api/json/fetch 的片段
  try {
    const html = await get("https://ipa.g201.com/")
    const scripts = [...html.matchAll(/<script[^>]*src=["']([^"']+)["']/g)].map(m => m[1])
    const apiHints = [...html.matchAll(/["'`]([^"'`]{0,60}(?:\/api\/|\.json|fetch\()[^"'`]{0,60})["'`]/g)].slice(0, 20).map(m => m[1])
    tag("scripts", scripts.join(" | "))
    tag("apihints", apiHints.join(" | "))
  } catch (e: any) { tag("scripts", "ERR " + e.message) }

  // 2) llms.txt
  try {
    const t = await get("https://ipa.g201.com/llms.txt")
    tag("llms", `len=${t.length} ` + t.slice(0, 2500).replace(/\s+/g, " "))
  } catch (e: any) { tag("llms", "ERR " + e.message) }

  // 3) sitemap loc
  try {
    const t = await get("https://ipa.g201.com/sitemap.xml")
    const locs = [...t.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
    tag("sitemap", `count=${locs.length} ` + locs.slice(0, 40).join(" | "))
  } catch (e: any) { tag("sitemap", "ERR " + e.message) }

  // 4) directory.html 结构
  try {
    const t = await get("https://ipa.g201.com/directory.html")
    const scripts = [...t.matchAll(/<script[^>]*src=["']([^"']+)["']/g)].map(m => m[1])
    const hints = [...t.matchAll(/["'`]([^"'`]{0,60}(?:\/api\/|\.json)[^"'`]{0,60})["'`]/g)].slice(0, 20).map(m => m[1])
    tag("directory", `len=${t.length} scripts=${scripts.join(" | ")} hints=${hints.join(" | ")} head=${t.slice(0, 400).replace(/\s+/g, " ")}`)
  } catch (e: any) { tag("directory", "ERR " + e.message) }

  // 5) 常见 API 路径
  const candidates = [
    "/api/apps", "/api/apps.json", "/api/app/list", "/api/v1/apps", "/api/store",
    "/apps.json", "/data/apps.json", "/api/latest", "/api/new", "/api/search",
    "/api/categories", "/data/app.json", "/api/index", "/api/recommend",
  ]
  const settled = await Promise.allSettled(
    candidates.map(async p => {
      const t = await get("https://ipa.g201.com" + p)
      return `[${p}] len=${t.length} ${t.slice(0, 200).replace(/\s+/g, " ")}`
    })
  )
  settled.forEach((r, i) => tag("api" + i, r.status === "fulfilled" ? r.value : `ERR ${r.reason instanceof Error ? r.reason.message : String(r.reason)}`))
  return out
}

export default defineSource({ "g201": probe })
