import type { NewsItem } from "@shared/types"

const urls = [
  "https://api.feedly.com/v3/streams/contents?streamId=feed%2Fhttps%3A%2F%2Flinux.do%2Flatest.rss&count=20",
  "https://api.feedly.com/v3/streams/contents?streamId=feed%2Fhttps%3A%2F%2Flinux.do%2Fhot.rss&count=20",
  "https://api.feedly.com/v3/streams/contents?streamId=feed%2Fhttps%3A%2F%2Flinux.do%2Ftop.rss%3Fperiod%3Ddaily&count=20",
]

export default defineSource(async () => {
  const out: NewsItem[] = []
  for (const url of urls) {
    try {
      const t = await myFetch<string>(url, { responseType: "text", timeout: 12000 })
      const txt = typeof t === "string" ? t : String(t)
      let n = 0
      let sample = ""
      try {
        const d = JSON.parse(txt)
        n = (d.items || []).length
        const it = (d.items || [])[0] || {}
        sample = `KEYS=${Object.keys(it).join(",")} TITLE=${it.title} ALT=${(it.alternate || [{}])[0].href} ORIGIN=${it.originId || it.id} PUB=${it.published}`
      } catch { sample = "not json" }
      out.push({ id: url, title: `OK LEN=${txt.length} ITEMS=${n} ${sample.slice(0, 240)}`, url })
    } catch (e: any) {
      out.push({ id: url, title: `ERR ${String(e.message || e).slice(0, 130)}`, url })
    }
  }
  return out
})
