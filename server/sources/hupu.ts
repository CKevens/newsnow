import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

interface HotItem {
  id: string
  title: string
  url: string
  mobileUrl: string
}

// 主干道热帖（原有）
const main = defineSource(async () => {
  const html = await myFetch(`https://bbs.hupu.com/topic-daily-hot`)
  const regex = /<li class="bbs-sl-web-post-body">[\s\S]*?<a href="(\/[^"]+?\.html)"[^>]*?class="p-title"[^>]*>([^<]+)<\/a>/g
  const result: HotItem[] = []
  let match
  while (true) {
    match = regex.exec(html)
    if (!match) break
    const [, path, title] = match
    const url = `https://bbs.hupu.com${path}`
    result.push({ id: path, title: title.trim(), url, mobileUrl: url })
  }
  return result
})

// 步行街热帖（用户新增）：列表项 .list-item-wrap .t-info a 内的 span.t-title
const gambia = defineSource(async () => {
  const html: any = await myFetch("https://bbs.hupu.com/all-gambia")
  const $ = cheerio.load(html)
  const news: NewsItem[] = []
  $(".list-item-wrap .t-info a[href]").each((_, el) => {
    const $a = $(el)
    const title = $a.find(".t-title").text().trim()
    const href = $a.attr("href")
    if (!title || !href || !/\.html$/.test(href)) return
    const url = href.startsWith("http") ? href : `https://bbs.hupu.com${href}`
    news.push({ id: url, title, url })
  })
  return news
})

export default defineSource({
  "hupu-main": main,
  "hupu-gambia": gambia,
})
