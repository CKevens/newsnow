// 36氪：直连 www.36kr.com / 36kr.com 在 Cloudflare 出口会被 challenge（返回约 14KB 机器人页面），
// 沙箱可正常访问但线上不可。改用项目内置 RSSHub 实例 rsshub.rssforever.com 的 JSON 输出，
// 由其服务端抓取 36氪，CF 出口可达且稳定。
import type { NewsItem } from "@shared/types"

interface RSSHubItem {
  id?: string
  url?: string
  title?: string
  date_published?: string
}
interface RSSHubRes {
  items?: RSSHubItem[]
}

const fetchRoute = async (route: string): Promise<NewsItem[]> => {
  const res = await myFetch<RSSHubRes>(`https://rsshub.rssforever.com/${route}?format=json`)
  return (res.items ?? [])
    .filter(i => i.title && i.url)
    .map<NewsItem>(i => ({
      id: i.id || i.url!,
      title: i.title!,
      url: i.url!,
      pubDate: i.date_published ? new Date(i.date_published).valueOf() : undefined,
    }))
}

// 快讯：官方 newsflashes 流（20 条）；人气榜：官方 hot-list（8 条）
const quick = defineSource(async () => fetchRoute("36kr/newsflashes"))
const renqi = defineSource(async () => fetchRoute("36kr/hot-list"))

export default defineSource({
  "36kr": quick,
  "36kr-quick": quick,
  "36kr-renqi": renqi,
})
