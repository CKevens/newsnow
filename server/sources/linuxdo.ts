import type { NewsItem } from "@shared/types"

// LINUX DO（Discourse）对 Cloudflare 出口 IP 一律 403，直连 latest.json / latest.rss 不可用；
// Feedly 缓存的 linux.do 官方 RSS 已长期停更（2026-06-30）。
// 主上游改用第三方「linux.do 晚报」热帖逐条 RSS（linuxdo.club）：CF 出口可达、每日出刊、
// 每条链接直达 linux.do 原帖。Feedly 仅作兜底。
const CLUB_RSS = "https://linuxdo.club/issues/latest.xml"
const FEEDLY = "https://api.feedly.com/v3/streams/contents?streamId=feed%2Fhttps%3A%2F%2Flinux.do%2Flatest.rss&count=20"

interface FeedlyItem {
  id?: string
  title?: string
  alternate?: { href?: string }[]
  published?: number
}

const fetchClub = async (): Promise<NewsItem[]> => {
  const rss = await rss2json(CLUB_RSS)
  return (rss?.items ?? [])
    .filter(i => i.title && i.link && /^https:////linux/.do//t///.test(String(i.link)))
    .map<NewsItem>(i => ({
      id: String(i.link),
      title: String(i.title),
      url: String(i.link),
      pubDate: i.created ? Date.parse(String(i.created)) || undefined : undefined,
    }))
}

const fetchFeedly = async (): Promise<NewsItem[]> => {
  const res = await myFetch<{ items?: FeedlyItem[] }>(FEEDLY)
  return (res.items ?? [])
    .filter(i => i.title && i.alternate?.[0]?.href)
    .map<NewsItem>(i => ({
      id: i.id || i.alternate![0].href!,
      title: i.title!,
      url: i.alternate![0].href!,
      pubDate: typeof i.published === "number" ? i.published : undefined,
    }))
}

const latest = defineSource(async () => {
  try {
    const items = await fetchClub()
    if (items.length) return items
  } catch { /* fall through */ }
  return fetchFeedly()
})

// 晚报本身按板块与热度精选收录，靠前条目即当期热帖
const hot = defineSource(async () => (await latest()).slice(0, 20))

export default defineSource({
  "linuxdo": latest,
  "linuxdo-latest": latest,
  "linuxdo-hot": hot,
})
