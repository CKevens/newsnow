import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

const fetchTrending = async (since?: "weekly" | "monthly"): Promise<NewsItem[]> => {
  const baseURL = "https://github.com"
  const params = new URLSearchParams()
  params.set("spoken_language_code", "")
  if (since) params.set("since", since)
  const html: any = await myFetch(`https://github.com/trending?${params.toString()}`)
  const $ = cheerio.load(html)
  const $main = $("main .Box div[data-hpc] > article")
  const news: NewsItem[] = []
  $main.each((_, el) => {
    const a = $(el).find(">h2 a")
    const title = a.text().replace(/\n+/g, "").trim()
    const url = a.attr("href")
    const star = $(el).find("[href$=stargazers]").text().replace(/\s+/g, "").trim()
    const desc = $(el).find(">p").text().replace(/\n+/g, "").trim()
    if (url && title) {
      news.push({
        url: `${baseURL}${url}`,
        title,
        id: url,
        extra: {
          info: `✰ ${star}`,
          hover: desc,
        },
      })
    }
  })
  return news
}

const daily = defineSource(() => fetchTrending())
const weekly = defineSource(() => fetchTrending("weekly"))
const monthly = defineSource(() => fetchTrending("monthly"))

export default defineSource({
  "github": daily,
  "github-trending-today": daily,
  "github-trending-weekly": weekly,
  "github-trending-monthly": monthly,
})
