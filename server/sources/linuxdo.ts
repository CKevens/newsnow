import type { NewsItem } from "@shared/types"

const headers = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "Accept": "application/json, text/plain, text/html, application/rss+xml, */*;q=0.8",
  "Accept-Language": "zh-CN,zh;q=0.9",
}

const targets: [string, string][] = [
  ["linuxdo.club-issues", "https://linuxdo.club/issues/latest.xml"],
  ["linuxdo.club-index", "https://linuxdo.club/index.xml"],
  ["r4l-latest.json", "https://r4l.deno.dev/https://linux.do/latest.json"],
  ["r4l-latest.rss", "https://r4l.deno.dev/https://linux.do/latest.rss"],
  ["r4l-top.rss", "https://r4l.deno.dev/https://linux.do/top.rss?period=daily"],
  ["dailyhot-imsyy", "https://api-hot.imsyy.top/linuxdo"],
  ["dailyhot-pearktrue", "https://api.pearktrue.cn/api/dailyhot/?title=LinuxDO"],
  ["vvhan-linuxdo", "https://api.vvhan.com/api/hotlist/linuxdo"],
  ["jina-http", "https://r.jina.ai/http://linux.do/latest.json"],
]

export default defineSource(async (): Promise<NewsItem[]> => {
  const out: NewsItem[] = []
  for (const [name, url] of targets) {
    try {
      const res = await myFetch<string>(url, { responseType: "text", headers, timeout: 18000 })
      const t = typeof res === "string" ? res : JSON.stringify(res)
      const iso = (t.match(/20\d\d-\d\d-\d\d/g) || []).sort()
      const rfc = (t.match(/\d{1,2}\s+[A-Z][a-z]{2}\s+20\d\d/g) || [])
      const maxDate = iso.length ? iso[iso.length - 1] : (rfc.length ? rfc[rfc.length - 1] : "NO-DATE")
      out.push({
        id: "probe-" + name,
        title: `[${name}] OK len=${t.length} maxDate=${maxDate} iso=${iso.length} rfc=${rfc.length} head=${t.slice(0, 140).replace(/\s+/g, " ")}`,
        url: "https://linux.do/",
        pubDate: Date.now(),
      })
    } catch (e: any) {
      out.push({
        id: "probe-" + name,
        title: `[${name}] ERR ${String(e?.message || e).slice(0, 150)}`,
        url: "https://linux.do/",
        pubDate: Date.now(),
      })
    }
  }
  return out
})
