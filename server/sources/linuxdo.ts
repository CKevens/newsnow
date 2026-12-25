import type { NewsItem } from "@shared/types"

const headers = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "Accept": "application/json, text/plain, text/html, application/rss+xml, */*;q=0.8",
  "Accept-Language": "zh-CN,zh;q=0.9",
  "Referer": "https://linux.do/",
}

const targets: [string, string][] = [
  ["direct-latest.json", "https://linux.do/latest.json"],
  ["tg-latest.json", "https://linux-do.translate.goog/latest.json?_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=en"],
  ["tg-latest.rss", "https://linux-do.translate.goog/latest.rss?_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=en"],
  ["jina-latest.json", "https://r.jina.ai/https://linux.do/latest.json"],
  ["jina-latest.rss", "https://r.jina.ai/https://linux.do/latest.rss"],
  ["allorigins", "https://api.allorigins.win/raw?url=https%3A%2F%2Flinux.do%2Flatest.json"],
  ["codetabs", "https://api.codetabs.com/v1/proxy?quest=https://linux.do/latest.json"],
  ["rsshub-forever-rss", "https://rsshub.rssforever.com/linuxdo/latest"],
  ["rsshub-bobooi", "https://rsshub.bobooi.com/linuxdo/latest.json"],
  ["rsshub-feeded", "https://rsshub.feeded.top/linuxdo/latest.json"],
]

export default defineSource(async (): Promise<NewsItem[]> => {
  const out: NewsItem[] = []
  for (const [name, url] of targets) {
    try {
      const res = await myFetch<string>(url, { responseType: "text", headers, timeout: 18000 })
      const t = typeof res === "string" ? res : JSON.stringify(res)
      const dates = t.match(/20\d\d-\d\d-\d\d/g) || []
      dates.sort()
      const maxDate = dates.length ? dates[dates.length - 1] : "NO-DATE"
      out.push({
        id: "probe-" + name,
        title: `[${name}] OK len=${t.length} maxDate=${maxDate} cnt=${dates.length} head=${t.slice(0, 130).replace(/\s+/g, " ")}`,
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
