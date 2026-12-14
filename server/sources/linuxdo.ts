import type { NewsItem } from "@shared/types"

// LINUX DO（Discourse）对 Cloudflare 出口 IP 一律 403，直连 latest.json / latest.rss 均不可用。
// 改用 Feedly 公开 streams API：Feedly 服务端已抓取并缓存 L 站的 RSS，
// 返回标准 JSON（20 条，含 title / alternate[0].href / published），CF 出口实测稳定可达。
interface FeedlyItem {
  id?: string
  title?: string
  alternate?: { href?: string }[]
  published?: number
  summary?: { content?: string }
}
interface FeedlyRes {
  items?: FeedlyItem[]
}

const fetchStream = async (rss: string): Promise<NewsItem[]> => {
  const streamId = `feed/${rss}`
  const url = `https://api.feedly.com/v3/streams/contents?streamId=${encodeURIComponent(streamId)}&count=20`
  const res = await myFetch<FeedlyRes>(url)
  return (res.items ?? [])
    .filter(i => i.title && i.alternate?.[0]?.href)
    .map<NewsItem>(i => ({
      id: i.id || i.alternate![0].href!,
      title: i.title!,
      url: i.alternate![0].href!,
      pubDate: typeof i.published === "number" ? i.published : undefined,
    }))
}

const latest = defineSource(async () => fetchStream("https://linux.do/latest.rss"))
// hot.rss 为热门话题；人气不足时降级到 top.rss?period=daily
const hot = defineSource(async () => {
  const items = await fetchStream("https://linux.do/hot.rss")
  if (items.length) return items
  return fetchStream("https://linux.do/top.rss?period=daily")
})

export default defineSource({
  "linuxdo": latest,
  "linuxdo-latest": latest,
  "linuxdo-hot": hot,
})
