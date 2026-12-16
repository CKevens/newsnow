import type { NewsItem } from "@shared/types"

// OpenAPK：安卓开源应用 APK 下载站
// 官方 https://www.openapk.net/rss 为最近收录应用（30 条，含 pubDate），链接改写为中文站 /zh/
export default defineSource(async () => {
  const xml: string = await myFetch("https://www.openapk.net/rss", { responseType: "text" })
  const blocks = xml.match(/<item>[\s\S]*?<\/item>/gi) || []
  const news: NewsItem[] = blocks.map((b) => {
    const t = b.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i)
    const l = b.match(/<link>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/link>/i)
    const d = b.match(/<pubDate>([\s\S]*?)<\/pubDate>/i)
    const title = (t?.[1] || "").trim()
    const url = (l?.[1] || "").trim().replace(
      "https://www.openapk.net/",
      "https://www.openapk.net/zh/",
    )
    return {
      id: url,
      url,
      title,
      pubDate: d?.[1]?.trim(),
    } as NewsItem
  }).filter(i => i.title && i.url)
  return news
})
