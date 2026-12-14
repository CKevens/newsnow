import type { NewsItem } from "@shared/types"

// 网易新闻客户端榜单 API（headline 头条频道）
interface NeteaseItem {
  title?: string
  docurl?: string
  url?: string
  url_3w?: string
  docid?: string
}

interface NeteaseRes {
  T1348647853363?: NeteaseItem[]
}

export default defineSource(async () => {
  const res = await myFetch<NeteaseRes>("https://c.m.163.com/nc/article/headline/T1348647853363/0-20.html")
  const list = res.T1348647853363 ?? []
  return list
    .filter(item => item.title)
    .map<NewsItem>(item => {
      let url = item.docurl || item.url_3w || item.url || ""
      if (url.startsWith("//")) url = `https:${url}`
      return {
        id: item.docid || url || item.title!,
        title: item.title!,
        url: url || `https://news.163.com/`,
      }
    })
})
