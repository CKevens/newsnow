import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

export default defineSource(async () => {
  const out: NewsItem[] = []
  const add = (title: string, info: string) => out.push({ id: "P4_" + title, url: "https://example.com", title: "P4_" + title, extra: { info } })
  for (const [name, id] of [["GTA5", "1470"], ["EldenRing", ""]] as [string, string][]) {
    if (!id) continue
    try {
      const html: string = await myFetch(`https://playzip.com/game/${id}`, { responseType: "text", timeout: 20000 })
      const $ = cheerio.load(html)
      $("script, style").remove()
      const plain = $.text().replace(/\s+/g, " ").trim()
      add(name + "_len", `${html.length} plainLen=${plain.length} about=${plain.indexOf("关于")} size=${plain.indexOf("游戏大小")}`)
      add(name + "_head", plain.slice(0, 1200))
    } catch (e: any) {
      add(name + "_ERR", String(e?.message || e))
    }
  }
  return out
})
