import type { NewsItem } from "@shared/types"

// TEMP PROBE 4: verify sort=new ordering + share detail page URL pattern
const H = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
  "Accept": "application/json,text/html,*/*",
}
const get = async (u: string): Promise<any> => myFetch(u, { headers: H, timeout: 12000, responseType: "text" })

const probe = async (): Promise<NewsItem[]> => {
  const out: NewsItem[] = []
  const tag = (k: string, v: string) => out.push({ id: `p-${k}`, url: "https://ipa.g201.com/", title: `[${k}] ${v}` })
  const d = JSON.parse(await get("https://ipa.g201.com/api/v1/apps?sort=new&page_size=30"))
  const items = d.items || []
  tag("count", `total=${d.total} count=${items.length}`)
  items.slice(0, 8).forEach((it: any, i: number) => {
    tag("item" + i, `${it.name} | id=${it.id} | ver=${it.latest_version} | cat=${it.category} | upd=${it.updated_at} | stars=${it.stars} | sub=${(it.subtitle || "").slice(0, 60)}`)
  })
  // 验证详情页 URL 构造
  for (const idx of [0, 1]) {
    const it = items[idx]
    if (!it) continue
    for (const pat of [`https://ipa.g201.com/share/${it.id.replace("/", "-")}.html`, `https://ipa.g201.com/share/${it.slug}.html`]) {
      try {
        const html = await get(pat)
        const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || ""
        tag("url" + idx, `${pat} -> len=${html.length} title=${title.trim().slice(0, 80)}`)
      } catch (e: any) { tag("url" + idx, `${pat} -> ERR ${e.message}`) }
    }
  }
  return out
}

export default defineSource({ "g201": probe })
