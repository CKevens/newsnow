import type { NewsItem } from "@shared/types"

// TEMP PROBE 3: inspect /api/v1/apps item schema + sort params
const H = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
  "Accept": "application/json,text/plain,*/*",
  "Accept-Language": "zh-CN,zh;q=0.9",
}
const get = async (u: string): Promise<any> => myFetch(u, { headers: H, timeout: 12000 })

const probe = async (): Promise<NewsItem[]> => {
  const out: NewsItem[] = []
  const tag = (k: string, v: string) => out.push({ id: `p-${k}`, url: "https://ipa.g201.com/", title: `[${k}] ${v}` })
  const short = (o: any) => JSON.stringify(o).replace(/\s+/g, " ")

  try {
    const d = await get("https://ipa.g201.com/api/v1/apps")
    tag("keys", Object.keys(d).join(", "))
    tag("meta", short({ data_version: d.data_version, total: d.total, page: d.page, page_size: d.page_size, has_more: d.has_more }))
    if (d.items?.length) {
      tag("item0", short(d.items[0]).slice(0, 1800))
      tag("item1", short(d.items[1]).slice(0, 1200))
      tag("itemFields", Object.keys(d.items[0]).join(", "))
    }
  } catch (e: any) { tag("base", "ERR " + e.message) }

  const variants = [
    "?sort=updated", "?sort=new", "?sort=latest", "?order=desc", "?page=2",
    "?per_page=30", "?page_size=50", "?sort=updated_at&order=desc",
  ]
  const settled = await Promise.allSettled(
    variants.map(async q => {
      const d = await get("https://ipa.g201.com/api/v1/apps" + q)
      const first = d.items?.[0]
      return `[${q}] total=${d.total} page=${d.page} size=${d.page_size} count=${d.items?.length} first=${short(first).slice(0, 180)}`
    })
  )
  settled.forEach((r, i) => tag("v" + i, r.status === "fulfilled" ? r.value : `ERR ${r.reason instanceof Error ? r.reason.message : String(r.reason)}`))
  return out
}

export default defineSource({ "g201": probe })
