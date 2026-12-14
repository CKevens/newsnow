import type { NewsItem } from "@shared/types"

// 网易新闻客户端榜单 API（headline 头条频道）
interface NeteaseRes {
  T1348647853363?: {
    title: string
    docurl?: string
    url?: string
    source?: string
    ptime?: string
  }[]
}

export default defineSource(async () => {
  const res = await myFetch<NeteaseRes>("https://c.m.163.com/nc/article/headline/T1348647853363/0-20.html")
  const list = res.T1348647853363 ?? []
  return list
    .filter(item => item.title && (item.docurl || item.url))
    .map<NewsItem>(item => ({
      id: item.docurl || item.url!,
      title: item.title,
      url: item.docurl || item.url!,
    }))
})
