import type { NewsItem } from "@shared/types"

const TR = "https://www-right-com-cn.translate.goog/forum/forum.php?mod=guide&view=hot&_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=en"
const urls = [
  "https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Flinux.do%2Flatest.rss",
  "https://api.feedly.com/v3/streams/contents?streamId=feed%2Fhttps%3A%2F%2Flinux.do%2Flatest.rss&count=20",
  "https://r.jina.ai/https://linux.do/latest.rss",
  "https://r.jina.ai/https://linux.do/latest.rss?x=2",
  TR,
]

export default defineSource(async () => {
  const out: NewsItem[] = []
  for (const url of urls) {
    try {
      const t = await myFetch<string>(url, { responseType: "text", timeout: 12000 })
      const txt = typeof t === "string" ? t : String(t)
      out.push({ id: url, title: `OK LEN=${txt.length} item=${(txt.match(/<item/g) || []).length} xst=${(txt.match(/class="xst"/g) || []).length} PREFIX=${txt.slice(0, 85).replace(/\n/g, " ")}`, url })
    } catch (e: any) {
      out.push({ id: url, title: `ERR ${String(e.message || e).slice(0, 160)}`, url })
    }
  }
  return out
})
