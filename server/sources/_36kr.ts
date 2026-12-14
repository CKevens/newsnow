import type { NewsItem } from "@shared/types"

export default defineSource(async () => {
  const xml = await myFetch<string>("https://www.36kr.com/feed", {
    headers: { "User-Agent": "Mozilla/5.0" },
    responseType: "text",
  })
  const txt = typeof xml === "string" ? xml : String(xml)
  const itemCount = (txt.match(/<item>/g) || []).length
  return [{
    id: "debug",
    title: `LEN=${txt.length} ITEMS=${itemCount} PREFIX=${txt.slice(0, 100).replace(/\n/g, " ")}`,
    url: "https://36kr.com/",
  }] as NewsItem[]
})
