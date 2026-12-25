import type { NewsItem } from "@shared/types"

const targets: [string, string][] = [
  ["direct-latest.json", "https://linux.do/latest.json"],
  ["direct-latest.rss", "https://linux.do/latest.rss"],
  ["tg-latest.json", "https://linux-do.translate.goog/latest.json?_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=en"],
  ["tg-latest.rss", "https://linux-do.translate.goog/latest.rss?_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=en"],
  ["rsshub-forever", "https://rsshub.rssforever.com/linuxdo/latest.json"],
  ["rsshub-app", "https://rsshub.app/linuxdo/latest.json"],
  ["feedly-control", "https://api.feedly.com/v3/streams/contents?streamId=feed%2Fhttps%3A%2F%2Flinux.do%2Flatest.rss&count=5"],
  ["tg-top-daily", "https://linux-do.translate.goog/top.json?period=daily&_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=en"],
]

export default defineSource(async (): Promise<NewsItem[]> => {
  const out: NewsItem[] = []
  for (const [name, url] of targets) {
    try {
      const res = await myFetch<string>(url, { responseType: "text", timeout: 12000 })
      const t = typeof res === "string" ? res : JSON.stringify(res)
      const dates = t.match(/20\d\d-\d\d-\d\d/g) || []
      dates.sort()
      const maxDate = dates.length ? dates[dates.length - 1] : "NO-DATE"
      out.push({
        id: "probe-" + name,
        title: `[${name}] OK len=${t.length} maxDate=${maxDate} cnt=${dates.length} head=${t.slice(0, 120).replace(/\s+/g, " ")}`,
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
