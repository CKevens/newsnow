import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

// 猫点饭（mao.fan）：路由器 / 光猫 / 固件资讯
// 前端分页 API /api/articles/全部?page=N 返回 HTML 片段；page 1 为置顶旧文，page>=2 为最新文章
export default defineSource(async () => {
  const news: NewsItem[] = []
  for (let page = 2; page <= 4; page++) {
    try {
      const data: any = await myFetch(
        `https://mao.fan/api/articles/${encodeURIComponent("全部")}?page=${page}`,
        { headers: { Referer: "https://mao.fan/" } },
      )
      const $ = cheerio.load(data?.html || "")
      $("li a[href^='/article/']").each((_, el) => {
        const a = $(el)
        const href = a.attr("href") || ""
        const title = a.find(".tabs-news-tt").text().trim()
        const dateTxt = a.find(".tabs-news-date").last().text().trim()
        const dm = dateTxt.match(/20\d\d-\d\d-\d\d/)
        if (!title || !href) return
        news.push({
          id: href,
          url: `https://mao.fan${href}`,
          title,
          pubDate: dm ? new Date(dm[0]).valueOf() : undefined,
        })
      })
    } catch {
      // 单页失败则跳过
    }
  }
  return [...new Map(news.map(n => [n.url, n])).values()]
})
