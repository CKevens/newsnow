import type { NewsItem } from "@shared/types"

const urls = [
  "https://r.jina.ai/https://www.36kr.com/feed",
  "https://r.jina.ai/https://linux.do/latest.rss",
  "https://r.jina.ai/https://www.right.com.cn/forum/forum.php?mod=guide&view=hot",
  "https://api-hot.imsyy.top/36kr",
  "https://api.allorigins.win/raw?url=https%3A%2F%2Fwww.36kr.com%2Ffeed",
  "https://api.allorigins.win/raw?url=https%3A%2F%2Flinux.do%2Flatest.rss",
  "https://api.allorigins.win/raw?url=https%3A%2F%2Fwww.right.com.cn%2Fforum%2Fforum.php%3Fmod%3Dguide%26view%3Dhot",
  "https://rsshub.app/36kr/newsflashes",
  "https://rsshub.rssforever.com/36kr/newsflashes",
  "https://api.vvhan.com/api/hotlist/36kr",
  "https://www.36kr.com/feed",
  "https://linux.do/latest.rss",
  "https://www.right.com.cn/forum/forum.php?mod=guide&view=hot",
]

export default defineSource(async () => {
  const out: NewsItem[] = []
  for (const url of urls) {
    try {
      const t = await myFetch<string>(url, { responseType: "text", timeout: 12000 })
      const txt = typeof t === "string" ? t : String(t)
      out.push({ id: url, title: `OK LEN=${txt.length} PREFIX=${txt.slice(0, 60).replace(/\n/g, " ")}`, url })
    } catch (e: any) {
      out.push({ id: url, title: `ERR ${String(e.message || e).slice(0, 90)}`, url })
    }
  }
  return out
})
