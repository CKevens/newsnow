// LINUX DO 基于 Discourse 构建，其 JSON API 对 Cloudflare 出口 IP 返回 403，
// 改用 Discourse 原生 RSS 订阅端点（通常不受同样的 WAF 限制）。
const latest = defineRSSSource("https://linux.do/latest.rss")
const hot = defineRSSSource("https://linux.do/top/daily.rss")

export default defineSource({
  "linuxdo": latest,
  "linuxdo-latest": latest,
  "linuxdo-hot": hot,
})
