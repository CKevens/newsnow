import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

const headers = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
  "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "zh-CN,zh;q=0.9",
  "Referer": "https://www.right.com.cn/forum/",
}

const targets: [string, string][] = [
  ["direct-hot", "https://www.right.com.cn/forum/forum.php?mod=guide&view=hot"],
  ["direct-digest", "https://www.right.com.cn/forum/forum.php?mod=guide&view=digest"],
  ["tg-hot", "https://www-right-com-cn.translate.goog/forum/forum.php?mod=guide&view=hot&_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=en"],
  ["tg-digest", "https://www-right-com-cn.translate.goog/forum/forum.php?mod=guide&view=digest&_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=en"],
  ["allorigins-hot", "https://api.allorigins.win/raw?url=https%3A%2F%2Fwww.right.com.cn%2Fforum%2Fforum.php%3Fmod%3Dguide%26view%3Dhot"],
  ["feedly", "https://api.feedly.com/v3/streams/contents?streamId=feed%2Fhttps%3A%2F%2Fwww.right.com.cn%2Fforum%2Fforum.php%3Fmod%3Drss&count=20"],
]

export default defineSource(async (): Promise<NewsItem[]> => {
  const out: NewsItem[] = []
  for (const [name, url] of targets) {
    try {
      const res = await myFetch<string>(url, { responseType: "text", headers, timeout: 18000 })
      const t = typeof res === "string" ? res : JSON.stringify(res)
      const $ = cheerio.load(t)
      const titles = $("a.xst").map((_, el) => $(el).text().replace(/\s+/g, " ").trim()).get()
      const title = $("title").first().text().trim()
      out.push({
        id: "probe-" + name,
        title: `[${name}] OK len=${t.length} pageTitle=${title.slice(0, 30)} xst=${titles.length} first=${titles[0]?.slice(0, 55) || "NONE"}`,
        url: "https://www.right.com.cn/forum/",
        pubDate: Date.now(),
      })
    } catch (e: any) {
      out.push({
        id: "probe-" + name,
        title: `[${name}] ERR ${String(e?.message || e).slice(0, 130)}`,
        url: "https://www.right.com.cn/forum/",
        pubDate: Date.now(),
      })
    }
  }
  return out
})
