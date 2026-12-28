import type { NewsItem } from "@shared/types"

// 巨魔商店pro（ipa.g201.com）：iOS 开源应用 / IPA 目录
// 官方分页 JSON 接口 /api/v1/apps，?sort=new 按更新时间倒序返回最新收录应用。
// 详情页格式为 /share/<owner>-<repo>.html（把 id 中的 "/" 替换为 "-"）。
const API = "https://ipa.g201.com/api/v1/apps?sort=new&page_size=30"
const SHARE = "https://ipa.g201.com/share/"

interface G201Item {
  id?: string
  name?: string
  subtitle?: string
  category?: string
  latest_version?: string
  stars?: number
  updated_at?: string
}

export default defineSource(async () => {
  const res = await myFetch<{ items?: G201Item[] }>(API, {
    headers: {
      "Accept": "application/json,text/plain,*/*",
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
    },
    timeout: 15000,
  })
  const items = res?.items ?? []
  return items
    .filter(it => it.name && it.id)
    .map<NewsItem>(it => {
      const url = `${SHARE}${it.id!.replace("/", "-")}.html`
      const ts = it.updated_at ? Date.parse(it.updated_at) : NaN
      const info = [it.category, typeof it.stars === "number" && it.stars > 0 ? `★${it.stars}` : "", (it.subtitle || "").slice(0, 60)]
        .filter(Boolean).join(" · ")
      return {
        id: `${it.id}@${it.latest_version || ""}`,
        url,
        title: it.latest_version ? `${it.name} · ${it.latest_version}` : it.name!,
        pubDate: Number.isFinite(ts) ? ts : undefined,
        extra: info ? { info } : undefined,
      }
    })
    .filter(i => i.title && i.url)
})
