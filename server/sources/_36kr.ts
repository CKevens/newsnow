import type { NewsItem } from "@shared/types"

const feed = defineSource(async () => {
  const text = await myFetch<string>("https://www.36kr.com/feed", {
    headers: { "User-Agent": "Mozilla/5.0" },
    responseType: "text",
  })
  const txt = typeof text === "string" ? text : String(text)
  const itemCount = (txt.match(/<item/g) || []).length
  return [{
    id: "debug",
    title: `LEN=${txt.length} ITEMS=${itemCount} PREFIX=${txt.slice(0, 120).replace(/\n/g, " ")}`,
    url: "https://36kr.com/",
  }] as NewsItem[]
})

export default defineSource({
  "36kr": feed,
  "36kr-quick": feed,
  "36kr-renqi": feed,
})
