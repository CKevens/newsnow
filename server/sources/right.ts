import type { NewsItem } from "@shared/types"

// TEMP PROBE: enumerate candidate upstreams from Cloudflare Worker egress
const target = "https://www.right.com.cn/forum/forum.php?mod=guide&view=digest"
const enc = encodeURIComponent(target)
const H = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
  "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "zh-CN,zh;q=0.9",
}
const cases: { name: string; url: string; headers?: Record<string, string> }[] = [
  { name: "direct", url: target },
  { name: "tr-google", url: "https://www-right-com-cn.translate.goog/forum/forum.php?mod=guide&view=digest&_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=en" },
  { name: "jina-html", url: "https://r.jina.ai/" + target, headers: { "X-Return-Format": "html" } },
  { name: "jina-md", url: "https://r.jina.ai/" + target },
  { name: "jina-http", url: "https://r.jina.ai/" + target.replace("https://", "http://"), headers: { "X-Return-Format": "html" } },
  { name: "allorigins-raw", url: "https://api.allorigins.win/raw?url=" + enc },
  { name: "allorigins-get", url: "https://api.allorigins.win/get?url=" + enc },
  { name: "codetabs", url: "https://api.codetabs.com/v1/proxy?quest=" + enc },
  { name: "corsproxy", url: "https://corsproxy.io/?url=" + enc },
  { name: "tr-google-rss", url: "https://www-right-com-cn.translate.goog/forum/forum.php?mod=rss&_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=en" },
  { name: "feedly", url: "https://api.feedly.com/v3/streams/contents?streamId=feed%2Fhttps%3A%2F%2Fwww.right.com.cn%2Fforum%2Fforum.php%3Fmod%3Drss&count=20" },
]

const probe = async (): Promise<NewsItem[]> => {
  const settled = await Promise.allSettled(
    cases.map(async c => {
      const res = await myFetch<any>(c.url, { headers: { ...H, ...(c.headers || {}) }, timeout: 10000, responseType: "text" })
      const text = typeof res === "string" ? res : JSON.stringify(res)
      const threads = (text.match(/thread-\d+-1-1/g) || []).length
      const xst = (text.match(/class="xst"/g) || []).length
      return `[${c.name}] len=${text.length} threads=${threads} xst=${xst} head=${text.slice(0, 80).replace(/\s+/g, " ")}`
    })
  )
  return settled.map((r, i) => ({
    id: `probe-${cases[i].name}`,
    url: cases[i].url,
    title: r.status === "fulfilled" ? r.value : `[${cases[i].name}] ERR ${r.reason instanceof Error ? r.reason.message : String(r.reason)}`,
  }))
}

export default defineSource({
  "right": probe,
  "right-hot": probe,
  "right-digest": probe,
})
