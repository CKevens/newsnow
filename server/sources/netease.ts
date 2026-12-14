import type { NewsItem } from "@shared/types"

// 网易新闻热榜：旧接口 c.m.163.com/nc/article/headline/... 已废弃（只返回 2018 年的 1 条），
// 改用 m.163.com 移动端的实时热榜接口，实测返回 100 条当日新闻。
// 注意该接口 Content-Type 为 text/plain，ofetch 不会自动解析 JSON，需 responseType:"text" + 手动 parse。
interface NeteaseItem {
  title?: string
  docid?: string
  url?: string
  publishTime?: string
  source?: string
}
interface NeteaseRes {
  code?: number
  data?: { list?: NeteaseItem[] }
}

export default defineSource(async () => {
  const text = await myFetch<string>("https://m.163.com/fe/api/hot/news/flow", {
    headers: { Referer: "https://m.163.com/" },
    responseType: "text",
  })
  let res: NeteaseRes
  try {
    res = JSON.parse(typeof text === "string" ? text : String(text)) as NeteaseRes
  } catch {
    return []
  }
  const list = res.data?.list ?? []
  return list
    .filter(item => item.title)
    .map<NewsItem>(item => {
      let url = item.url || ""
      if (url.startsWith("//")) url = `https:${url}`
      return {
        id: item.docid || url || item.title!,
        title: item.title!,
        url: url || `https://m.163.com/`,
        pubDate: item.publishTime ? new Date(item.publishTime.replace(/-/g, "/")).valueOf() : undefined,
        extra: item.source ? { info: item.source } : undefined,
      }
    })
})
