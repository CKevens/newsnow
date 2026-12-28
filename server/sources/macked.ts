import type { NewsItem } from "@shared/types"

const H = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
  "Accept": "application/xml,text/xml,application/json,*/*",
  "Accept-Language": "zh-CN,zh;q=0.9",
}

const probe = async (): Promise<NewsItem[]> => {
  const xml: string = await myFetch("https://macked.app/feed", { headers: H, timeout: 20000, responseType: "text" })
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m => m[1])
  const pick = (block: string, tag: string) => {
    const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"))
    return m ? m[1].replace(/^<!\[CDATA\[|\]\]>$/g, "").trim() : ""
  }
  const out = items.slice(0, 5).map((b, i) => {
    const desc = pick(b, "description").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
    return `[item ${i}] title=${pick(b, "title")} | link=${pick(b, "link")} | pubDate=${pick(b, "pubDate")} | desc=${desc.slice(0, 260)}`
  })
  const api: string = await myFetch("https://macked.app/wp-json/wp/v2/posts?per_page=3&_fields=date,link,title,excerpt", { headers: H, timeout: 20000, responseType: "text" })
  out.push("[API] " + api.slice(0, 1200).replace(/\s+/g, " "))
  return out.map((t, i) => ({ id: `p2-${i}`, url: "https://macked.app/feed", title: t }))
}

export default defineSource({ "macked": probe })
