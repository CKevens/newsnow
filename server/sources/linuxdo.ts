// LINUX DO 基于 Discourse 构建。其 API/RSS 端点对 Cloudflare 出口 IP 返回 403，
// 这里尝试携带完整浏览器请求头（Accept / Referer / Accept-Language）绕过 WAF 的 UA 检查。
import type { NewsItem } from "@shared/types"

const headers = {
  "Accept": "application/json, text/plain, */*",
  "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
  "Referer": "https://linux.do/",
  "Sec-Fetch-Mode": "cors",
  "Sec-Fetch-Site": "same-origin",
}

interface DiscourseRes {
  topic_list: {
    topics: {
      id: number
      title: string
      created_at: string
      visible: boolean
      archived: boolean
      pinned: boolean
    }[]
  }
}

const fetchTopics = async (url: string): Promise<NewsItem[]> => {
  const res = await myFetch<DiscourseRes>(url, { headers })
  return res.topic_list.topics
    .filter(k => k.visible && !k.archived && !k.pinned)
    .map(k => ({
      id: k.id,
      title: k.title,
      pubDate: new Date(k.created_at).valueOf(),
      url: `https://linux.do/t/topic/${k.id}`,
    }))
}

const latest = defineSource(async () => fetchTopics("https://linux.do/latest.json?order=created"))
const hot = defineSource(async () => fetchTopics("https://linux.do/top/daily.json"))

export default defineSource({
  "linuxdo": latest,
  "linuxdo-latest": latest,
  "linuxdo-hot": hot,
})
