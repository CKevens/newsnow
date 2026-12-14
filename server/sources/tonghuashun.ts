import type { NewsItem } from "@shared/types"

// 同花顺财经资讯：旧方案抓 www.10jqka.com.cn 首页 h3，线上只能解析出 2 条。
// 改用 news.10jqka.com.cn 的实时资讯 API，一次返回 20 条带标题/链接/时间戳的 JSON。
// 注意该接口 Content-Type 为 text/html，ofetch 不会自动解析 JSON，需 responseType:"text" + 手动 parse。
interface ThsItem {
  id?: string
  title?: string
  url?: string
  ctime?: number
  digest?: string
  source?: string
}
interface ThsRes {
  code?: string
  data?: { list?: ThsItem[] }
}

export default defineSource(async () => {
  const text = await myFetch<string>("https://news.10jqka.com.cn/tapp/news/push/stock/?page=1&tag=&track=website&pagesize=20", {
    headers: { Referer: "https://news.10jqka.com.cn/" },
    responseType: "text",
  })
  let res: ThsRes
  try {
    res = JSON.parse(typeof text === "string" ? text : String(text)) as ThsRes
  } catch {
    return []
  }
  return (res.data?.list ?? [])
    .filter(i => i.title && i.url)
    .map<NewsItem>(i => ({
      id: i.id || i.url!,
      title: i.title!,
      url: i.url!,
      pubDate: typeof i.ctime === "number" ? i.ctime * 1000 : undefined,
      extra: i.digest ? { hover: i.digest } : (i.source ? { info: i.source } : undefined),
    }))
})
