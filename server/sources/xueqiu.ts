import type { NewsItem } from "@shared/types"

// 雪球热门股票：原 statuses/hot/list.json 需要登录态（400016），
// 改用 stock.xueqiu.com 热门股票接口，只需匿名 cookie（xq_a_token，首页即可下发）。
// cookie 处理沿用项目内 douyin.ts 的 $fetch.raw(...).headers.getSetCookie() 范式。
interface HotStock {
  name?: string
  symbol?: string
  percent?: number
  current?: number
  chg?: number
}
interface HotRes {
  error_code?: number
  data?: { items?: HotStock[] }
}

export default defineSource(async () => {
  // 1) 访问首页获取匿名 cookie
  let cookies: string[] = []
  try {
    cookies = (await $fetch.raw("https://www.xueqiu.com/")).headers.getSetCookie()
  } catch {
    // ignore
  }

  // 2) 带 cookie 请求热门股票接口
  const res = await myFetch<HotRes>("https://stock.xueqiu.com/v5/stock/hot_stock/list.json?size=20&_type=10&type=10", {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
      "Referer": "https://www.xueqiu.com/",
      "Accept": "application/json",
      cookie: cookies.join("; "),
    },
  })
  const items = res.data?.items ?? []
  return items
    .filter(item => item.name && item.symbol)
    .map<NewsItem>(item => {
      const pct = typeof item.percent === "number" ? item.percent.toFixed(2) : "-"
      const price = typeof item.current === "number" ? item.current.toFixed(2) : "-"
      return {
        id: item.symbol!,
        title: `${item.name}（${item.symbol}） 现价 ${price}  涨跌 ${pct}%`,
        url: `https://xueqiu.com/S/${item.symbol}`,
      }
    })
})
