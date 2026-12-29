import type { NewsItem } from "@shared/types"

// TEMP PROBE: test kuaishou endpoints from Cloudflare Pages egress
const H = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "zh-CN,zh;q=0.9",
}
const cases: [string, string, any][] = [
  ["home-default", "https://www.kuaishou.com/?isHome=1", {}],
  ["home-browserhdr", "https://www.kuaishou.com/?isHome=1", { headers: H }],
  ["root-browserhdr", "https://www.kuaishou.com/", { headers: H }],
  ["short-default", "https://www.kuaishou.com/?isHome=1", { responseType: "text" }],
]

const probe = async (): Promise<NewsItem[]> => {
  const settled = await Promise.allSettled(
    cases.map(async ([name, u, opt]) => {
      const text: string = await myFetch(u, { timeout: 15000, responseType: "text", ...opt })
      const apollo = "__APOLLO_STATE__" in text
      const hot = "visionHotRank" in text
      return `[${name}] len=${text.length} apollo=${apollo} hot=${hot} head=${text.slice(0, 180).replace(/\s+/g, " ")}`
    })
  )
  return settled.map((r, i) => ({
    id: `probe-${i}`,
    url: cases[i][1],
    title: r.status === "fulfilled" ? r.value : `[${cases[i][0]}] ERR ${r.reason instanceof Error ? r.reason.message : String(r.reason)}`,
  }))
}

export default defineSource({ "kuaishou": probe })
