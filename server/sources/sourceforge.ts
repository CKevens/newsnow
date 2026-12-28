import type { NewsItem } from "@shared/types"

// TEMP PROBE6: project-level RSS aggregation feasibility & field structure
const H = { "User-Agent": "curl/8.5.0", "Accept": "*/*" }
const ids = [
  "sevenzip", "notepad-plus-plus", "vlc", "calibre", "filezilla",
  "qbittorrent", "handbrake", "inkscape", "audacity", "wireshark",
  "libreoffice", "blender", "gimp", "putty", "obs-studio",
]

const probe = async (): Promise<NewsItem[]> => {
  const out: string[] = []
  const settled = await Promise.allSettled(
    ids.map(async id => {
      const url = `https://sourceforge.net/projects/${id}/rss`
      const text: string = await myFetch(url, { headers: H, timeout: 15000, responseType: "text" })
      const chTitle = (text.match(/<channel>[\s\S]*?<title>([\s\S]*?)<\/title>/i) || [])[1] || ""
      const chDesc = (text.match(/<channel>[\s\S]*?<description>([\s\S]*?)<\/description>/i) || [])[1] || ""
      const blocks = [...text.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m => m[1])
      const pick = (b: string, tag: string) => ((b.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i")) || [])[1] || "").replace(/^<!\[CDATA\[|\]\]>$/g, "").trim()
      const first = blocks[0] ? { title: pick(blocks[0], "title"), pubDate: pick(blocks[0], "pubDate"), desc: pick(blocks[0], "description") } : null
      return `[${id}] items=${blocks.length} chTitle=${chTitle.trim()} chDesc=${chDesc.replace(/<[^>]+>/g, " ").slice(0, 100)} | first=${first ? `${first.title} @ ${first.pubDate}` : "none"}`
    })
  )
  settled.forEach((r, i) => out.push(r.status === "fulfilled" ? r.value : `[${ids[i]}] ERR ${r.reason instanceof Error ? r.reason.message : String(r.reason)}`))
  // 看一个 item 的完整原始 XML 以定位 size 字段
  try {
    const xml: string = await myFetch("https://sourceforge.net/projects/vlc/rss", { headers: H, timeout: 15000, responseType: "text" })
    const b = (xml.match(/<item>([\s\S]*?)<\/item>/i) || [])[1] || ""
    out.push("[VLC ITEM XML] " + b.slice(0, 900).replace(/\s+/g, " "))
  } catch { /* ignore */ }
  return out.map((t, i) => ({ id: `sf6-${i}`, url: "https://sourceforge.net/", title: t }))
}

export default defineSource({ "sourceforge": probe })
