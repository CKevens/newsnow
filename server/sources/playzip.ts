import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

export default defineSource(async () => {
  const out: NewsItem[] = []
  const add = (title: string, info: string) => out.push({ id: title, url: "https://example.com", title, extra: { info } })
  for (const [name, id] of [["GTA5增强版", "1470"], ["影之刃零", "3774"], ["赛博朋克2077", ""]] as [string, string][]) {
    if (!id) continue
    try {
      const t0 = Date.now()
      const html: string = await myFetch(`https://playzip.com/game/${id}`, { responseType: "text", timeout: 20000 })
      const $ = cheerio.load(html)
      $("script, style").remove()
      const plain = $.text().replace(/\s+/g, " ").trim()
      add(name + "_ms", `${Date.now() - t0}ms len=${html.length} aboutIdx=${plain.indexOf("关于")} sizeIdx=${plain.indexOf("游戏大小")}`)
      add(name + "_ctx", plain.slice(0, 500))
    } catch (e: any) {
      add(name + "_ERR", String(e?.message || e))
    }
  }
  return out
})
