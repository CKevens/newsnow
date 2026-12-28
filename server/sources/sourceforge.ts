import type { NewsItem } from "@shared/types"

// TEMP PROBE5: simple-UA enumeration of site-wide sourceforge feeds + RSS field sample
const H = { "User-Agent": "curl/8.5.0", "Accept": "*/*" }
const urls = [
  "https://sourceforge.net/rss",
  "https://sourceforge.net/rss/",
  "https://sourceforge.net/export/rss2_projlist.php",
  "https://sourceforge.net/export/rss2_projnews.php",
  "https://sourceforge.net/export/rss2_projlist.php?order=updated",
  "https://sourceforge.net/directory/",
  "https://sourceforge.net/projects/",
  "https://sourceforge.net/projects/sevenzip/rss",
]

const probe = async (): Promise<NewsItem[]> => {
  const out: string[] = []
  for (const u of urls) {
    try {
      const text: string = await myFetch(u, { headers: H, timeout: 15000, responseType: "text" })
      const items = (text.match(/<item>/gi) || []).length
      const title = (text.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || ""
      out.push(`[${u}] len=${text.length} items=${items} title=${title.trim()} head=${text.slice(0, 120).replace(/\s+/g, " ")}`)
      if (u.endsWith("sevenzip/rss") && items) {
        const blocks = [...text.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m => m[1])
        for (const b of blocks.slice(0, 3)) {
          const pick = (tag: string) => ((b.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i")) || [])[1] || "").replace(/^<!\[CDATA\[|\]\]>$/g, "").trim()
          out.push(`   ITEM title=${pick("title")} | link=${pick("link")} | pubDate=${pick("pubDate")} | desc=${pick("description").replace(/<[^>]+>/g, " ").slice(0, 160)}`)
        }
      }
    } catch (e) {
      out.push(`[${u}] ERR ${e instanceof Error ? e.message : String(e)}`)
    }
  }
  return out.map((t, i) => ({ id: `sf5-${i}`, url: "https://sourceforge.net/", title: t }))
}

export default defineSource({ "sourceforge": probe })
