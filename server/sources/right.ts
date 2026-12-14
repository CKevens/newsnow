import type { NewsItem } from "@shared/types"

const urls = [
  "https://api.feedly.com/v3/streams/contents?streamId=feed%2Fhttps%3A%2F%2Fwww.right.com.cn%2Fforum%2Fforum.php%3Fmod%3Drss&count=20",
  "https://www-xiaohongshu-com.translate.goog/explore?_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=en",
  "https://www.xiaohongshu.com/explore",
  "https://r.jina.ai/https://www.xiaohongshu.com/explore",
  "https://rsshub.rssforever.com/xiaohongshu/hot",
  "https://www-right-com-cn.translate.goog/forum/forum.php?mod=guide&view=hot&_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=en",
]

export default defineSource(async () => {
  const out: NewsItem[] = []
  for (const url of urls) {
    try {
      const t = await myFetch<string>(url, { responseType: "text", timeout: 12000 })
      const txt = typeof t === "string" ? t : String(t)
      let extra = ""
      try { const d = JSON.parse(txt); extra = ` JSONITEMS=${(d.items || []).length}` } catch { /* noop */ }
      out.push({ id: url, title: `OK LEN=${txt.length}${extra} xst=${(txt.match(/class="xst"/g) || []).length} note=${(txt.match(/note-item/g) || []).length} PREFIX=${txt.slice(0, 70).replace(/\n/g, " ")}`, url })
    } catch (e: any) {
      out.push({ id: url, title: `ERR ${String(e.message || e).slice(0, 120)}`, url })
    }
  }
  return out
})
