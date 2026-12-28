import type { NewsItem } from "@shared/types"

// TEMP PROBE4: last check - UA rotation / multi-egress / rest api for sourceforge
const UA = [
  "Googlebot/2.1 (+http://www.google.com/bot.html)",
  "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
  "curl/8.5.0",
  "Mozilla/5.0 (compatible; Feedly/1.0)",
]
const urls = [
  "https://sourceforge.net/rest/p/sevenzip",
  "https://sourceforge.net/api/project/list/json",
  "https://sourceforge.net/export/rss2_projlist.php?group_id=1",
  "https://sourceforge.net/",
]

const probe = async (): Promise<NewsItem[]> => {
  const out: string[] = []
  // 同一 URL 不同 UA
  for (let i = 0; i < UA.length; i++) {
    try {
      const text: string = await myFetch("https://sourceforge.net/projects/sevenzip/rss", {
        headers: { "User-Agent": UA[i], "Accept": "*/*" }, timeout: 12000, responseType: "text",
      })
      out.push(`[UA ${i}] OK len=${text.length} head=${text.slice(0, 100).replace(/\s+/g, " ")}`)
    } catch (e) {
      out.push(`[UA ${i}] ERR ${e instanceof Error ? e.message : String(e)}`)
    }
  }
  // rest / api 路径
  for (const u of urls) {
    try {
      const text: string = await myFetch(u, {
        headers: { "User-Agent": "Mozilla/5.0", "Accept": "*/*" }, timeout: 12000, responseType: "text",
      })
      out.push(`[${u}] OK len=${text.length} head=${text.slice(0, 100).replace(/\s+/g, " ")}`)
    } catch (e) {
      out.push(`[${u}] ERR ${e instanceof Error ? e.message : String(e)}`)
    }
  }
  // 多次请求首页看是否有出口节点放行
  let ok = 0
  for (let i = 0; i < 6; i++) {
    try {
      const text: string = await myFetch("https://sourceforge.net/", {
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36" },
        timeout: 12000, responseType: "text",
      })
      if (text.length > 1000) ok++
    } catch { /* ignore */ }
  }
  out.push(`[home 6x] ok=${ok}/6`)
  return out.map((t, i) => ({ id: `sf4-${i}`, url: "https://sourceforge.net/", title: t }))
}

export default defineSource({ "sourceforge": probe })
