interface UApiHotItem {
  index: number
  title: string
  url: string
  hot_value: string
  extra?: {
    info?: string[]
    timestamp?: string
  }
}

interface UApiHotRes {
  type: string
  update_time: string
  list: UApiHotItem[]
}

const formatHot = (s?: string): string => {
  if (!s) return ""
  const m = s.match(/(\d+)/)
  if (!m) return ""
  const n = Number(m[1])
  if (n >= 1e8) return (n / 1e8).toFixed(1) + "亿"
  if (n >= 1e4) return (n / 1e4).toFixed(1) + "万"
  return String(n)
}

// 快手官方站点对 Cloudflare Pages 出口不可达，改用免密钥热榜聚合 API（返回具体短视频链接）
export default defineSource(async () => {
  const data: UApiHotRes = await myFetch(
    "https://uapis.cn/api/v1/misc/hotboard?type=kuaishou",
    { timeout: 15000 },
  )
  const list = data?.list
  if (!Array.isArray(list) || !list.length) {
    throw new Error("快手热榜数据为空")
  }
  return list
    .filter(it => it.title && it.url)
    .map((it) => {
      const hot = formatHot(it.extra?.info?.[0])
      const id = (it.url.match(/short-video\/([^/?]+)/) || [])[1] || String(it.index)
      return {
        id,
        title: it.title,
        url: it.url,
        extra: hot ? { info: `🔥 热度 ${hot}` } : {},
      }
    })
})
