import type { NewsItem } from "@shared/types"

const feed = defineSource(async () => {
  const out: NewsItem[] = []
  for (const url of ["https://www.36kr.com/newsflashes", "https://www.36kr.com/feed", "https://36kr.com/newsflashes"]) {
    try {
      const text = await myFetch<string>(url, {
        headers: { "User-Agent": "Mozilla/5.0" },
        responseType: "text",
      })
      const txt = typeof text === "string" ? text : String(text)
      const nf = (txt.match(/newsflash-item/g) || []).length
      const itm = (txt.match(/<item/g) || []).length
      out.push({
        id: url,
        title: `${url} LEN=${txt.length} newsflash-item=${nf} <item>=${itm} PREFIX=${txt.slice(0, 80).replace(/\n/g, " ")}`,
        url,
      })
    } catch (e: any) {
      out.push({ id: url, title: `${url} ERROR=${String(e.message || e).slice(0, 80)}`, url })
    }
  }
  return out
})

export default defineSource({
  "36kr": feed,
  "36kr-quick": feed,
  "36kr-renqi": feed,
})
