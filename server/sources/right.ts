import type { NewsItem } from "@shared/types"

const urls = [
  "https://rsshub.rssforever.com/36kr/newsflashes",
  "https://rsshub.rssforever.com/36kr/hot-list",
  "https://feeder.co/discover/2810a5a36d/linux-do-latest",
  "https://www.right.com.cn/forum/forum.php?mod=rss&auth=0",
  "https://www.right.com.cn/forum/forum.php?mod=rss&auth=0&fid=2",
  "https://www.right.com.cn/forum/forum.php?mod=guide&view=hot&mobile=2",
  "https://www-right-com-cn.translate.goog/forum/forum.php?mod=guide&view=hot&_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=en",
  "https://linux-do-translate.goog/latest.rss?_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=en",
  "https://api.codetabs.com/v1/proxy?quest=https://linux.do/latest.rss",
  "https://r.jina.ai/http://www.right.com.cn/forum/forum.php?mod=guide&view=hot",
  "https://rss.shab.fun/linuxdo/latest",
  "https://rsshub.ktsee.com/36kr/newsflashes",
]

export default defineSource(async () => {
  const out: NewsItem[] = []
  for (const url of urls) {
    try {
      const t = await myFetch<string>(url, { responseType: "text", timeout: 12000 })
      const txt = typeof t === "string" ? t : String(t)
      const items = (txt.match(/<item/g) || []).length
      const xst = (txt.match(/class="xst"/g) || []).length
      out.push({ id: url, title: `OK LEN=${txt.length} item=${items} xst=${xst} PREFIX=${txt.slice(0, 70).replace(/\n/g, " ")}`, url })
    } catch (e: any) {
      out.push({ id: url, title: `ERR ${String(e.message || e).slice(0, 100)}`, url })
    }
  }
  return out
})
