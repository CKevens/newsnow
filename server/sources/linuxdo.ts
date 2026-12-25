import type { NewsItem } from "@shared/types"

// LINUX DO（Discourse）对 Cloudflare 出口 IP 一律 403，直连 latest.json / latest.rss 不可用；
// Feedly 缓存的 linux.do 官方 RSS 已长期停更（2026-06-30）。
// 主上游改用第三方「linux.do 晚报」热帖逐条 RSS（linuxdo.club）：CF 出口可达、每日出刊、
// 每条链接直达 linux.do 原帖。
const club = defineRSSSource("https://linuxdo.club/issues/latest.xml")

const latest = async (): Promise<NewsItem[]> => club()
const hot = async (): Promise<NewsItem[]> => (await club()).slice(0, 20)

export default defineSource({
  "linuxdo": latest,
  "linuxdo-latest": latest,
  "linuxdo-hot": hot,
})
