import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

// 423Down —— 软件下载资讯（https://www.423down.com/）
// ID 用 down423 而非 423down：源 ID 会以文件名生成 export 名，数字开头会构建失败。
export default defineSource(async () => {
  const html: string = await myFetch("https://www.423down.com/")
  const $ = cheerio.load(html)
  const news: NewsItem[] = []

  // 限定主内容区，排除侧边栏 widget_d_hotpost 里同名的 ul.excerpt
  $(".content-wrap .content > ul.excerpt > li").each((_, el) => {
    const node = $(el)
    const a = node.find("h2 a").first()
    const href = a.attr("href") || ""
    // 置顶项的标题里混有 .sticky-post「置顶」span，优先取 title 属性拿到纯标题
    const title = (a.attr("title") || a.text()).replace(/\s*-\s*423Down\s*$/i, "").trim()
    if (!title || !href) return

    const time = node.find(".info .time").text().trim()
    const note = node.find(".note").text().trim()

    news.push({
      id: href,
      url: href,
      title,
      extra: {
        hover: note || undefined,
        // 页面只给 MM-DD，拼当前年份供展示（跨年会有 1 天误差，仅作相对时间参考）
        date: /^\d{2}-\d{2}$/.test(time) ? `${new Date().getFullYear()}-${time}` : undefined,
      },
    })
  })

  return news
})
