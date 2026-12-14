import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

// 雪球热门话题：先访问首页取得 cookie，再调用热帖 API（雪球 API 需 xq_a_token cookie）
interface HotRes {
  items?: {
    id: string
    title: string
    description?: string
    created_at?: number
  }[]
}

export default defineSource(async () => {
  // 触发 cookie 下发
  await myFetch("https://xueqiu.com/", { responseType: "text" }).catch(() => null)
  const res = await myFetch<HotRes>("https://xueqiu.com/statuses/hot/list.json?count=20", {
    headers: { Referer: "https://xueqiu.com/" },
  })
  return (res.items ?? [])
    .filter(item => item.title)
    .map<NewsItem>(item => ({
      id: item.id,
      title: item.title,
      url: `https://xueqiu.com/T!${item.id}`,
    }))
})
