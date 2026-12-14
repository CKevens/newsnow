import type { NewsItem } from "@shared/types"

const TR = "https://www-right-com-cn.translate.goog/forum/forum.php?mod=guide&view=hot&_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=en"

const urls = [
  "https://translate.google.com/translate?sl=auto&tl=zh-CN&u=https://linux.do/latest.rss",
  "https://r.jina.ai/https://linux.do/latest.rss",
  "https://r.jina.ai/https://linux.do/latest",
  "https://feeder.co/discover/2810a5a36d/linux-do-latest",
  "https://api.allorigins.win/get?url=https%3A%2F%2Flinux.do%2Flatest.rss",
]

export default defineSource(async () => {
  const out: NewsItem[] = []
  try {
    const t = await myFetch<string>(TR, { responseType: "text", timeout: 15000 })
    const txt = typeof t === "string" ? t : String(t)
    const re = /<a[^>]*class="xst"[^>]*>/g
    let m: RegExpExecArray | null
    let k = 0
    while ((m = re.exec(txt)) !== null && k < 3) {
      out.push({ id: `xst${k}`, title: `CTX${k} ${m[0].slice(0, 220)} | AFTER=${txt.slice(m.index, m.index + 320).replace(/\n/g, " ")}`, url: TR })
      k++
    }
    out.push({ id: "len", title: `TOTAL LEN=${txt.length} xst=${(txt.match(/class="xst"/g) || []).length} thread=${(txt.match(/thread-\d+/g) || []).length}`, url: TR })
  } catch (e: any) {
    out.push({ id: "trerr", title: `TRERR ${String(e.message || e).slice(0, 100)}`, url: TR })
  }
  for (const url of urls) {
    try {
      const t = await myFetch<string>(url, { responseType: "text", timeout: 12000 })
      const txt = typeof t === "string" ? t : String(t)
      out.push({ id: url, title: `OK LEN=${txt.length} item=${(txt.match(/<item/g) || []).length} PREFIX=${txt.slice(0, 70).replace(/\n/g, " ")}`, url })
    } catch (e: any) {
      out.push({ id: url, title: `ERR ${String(e.message || e).slice(0, 100)}`, url })
    }
  }
  return out
})
