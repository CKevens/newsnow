import type { NewsItem } from "@shared/types"

const urls = [
  "https://linux-do.translate.goog/latest.rss?_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=en",
  "https://linux-do.translate.goog/latest?_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=en",
  "https://linux-do.translate.goog/hot.rss?_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=en",
  "https://www-right-com-cn.translate.goog/forum/forum.php?mod=guide&view=hot&_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=en",
  "https://www-36kr-com.translate.goog/feed?_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=en",
]

export default defineSource(async () => {
  const out: NewsItem[] = []
  for (const url of urls) {
    try {
      const t = await myFetch<string>(url, { responseType: "text", timeout: 15000 })
      const txt = typeof t === "string" ? t : String(t)
      const items = (txt.match(/<item/g) || []).length
      const xst = (txt.match(/class="xst"/g) || []).length
      out.push({ id: url, title: `OK LEN=${txt.length} item=${items} xst=${xst} PREFIX=${txt.slice(0, 90).replace(/\n/g, " ")}`, url })
    } catch (e: any) {
      out.push({ id: url, title: `ERR ${String(e.message || e).slice(0, 110)}`, url })
    }
  }
  return out
})
