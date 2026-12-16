import type { NewsItem } from "@shared/types"

// GetFoss：免费开源应用目录
// 官方 feed.xml 为「最近更新」列表（50 条，按 GitHub Release 发布时间倒序，含 pubDate）
const feeds = [
  "https://getfoss.space/feed.xml",
  "https://getfoss.space/zh-cn/feed.xml",
]

export default defineSource(async () => {
  for (const feed of feeds) {
    try {
      const data = await rss2json(feed)
      const items = (data?.items ?? []) as any[]
      if (items.length) {
        return items.map(item => ({
          id: item.link ?? item.id ?? item.title,
          url: item.link,
          title: item.title,
          pubDate: item.created,
        }) as NewsItem).filter(i => i.title && i.url)
      }
    } catch {
      // 当前上游不可达时尝试下一个
    }
  }
  return []
})
