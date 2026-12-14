import type { NewsItem } from "@shared/types"

export default defineSource(async () => {
  const res = await myFetch<string>("https://m.163.com/fe/api/hot/news/flow", {
    headers: { Referer: "https://m.163.com/" },
    responseType: "text",
  })
  const txt = typeof res === "string" ? res : JSON.stringify(res)
  return [{
    id: "debug",
    title: `LEN=${txt.length} PREFIX=${txt.slice(0, 120).replace(/\n/g, " ")}`,
    url: "https://m.163.com/",
  }] as NewsItem[]
})
