import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

export default defineSource(async () => {
  const out: NewsItem[] = []
  const add = (title: string, info: string) => out.push({ id: title, url: "https://example.com", title, extra: { info } })
  const html: string = await myFetch("https://playzip.com/game/3774", { responseType: "text" })
  const $ = cheerio.load(html)
  const snippet = (kw: string) => {
    const i = html.indexOf(kw)
    return i < 0 ? "NOT FOUND" : html.slice(Math.max(0, i - 400), i + 900).replace(/\s+/g, " ")
  }
  add("about_ctx", snippet("关于 影之刃零"))
  add("size_ctx", snippet("游戏大小"))
  add("class_probe", $("*").filter((_, e) => /desc|about|intro|summary|detail|info/i.test($(e).attr("class") || "")).slice(0, 12).map((_, e) => `${e.tagName}.${$(e).attr("class")}: ${$(e).text().trim().slice(0, 80)}`).join(" || "))
  return out
})
