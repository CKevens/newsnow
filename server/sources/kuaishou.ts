import type { NewsItem } from "@shared/types"

// TEMP PROBE 2: test proxy / alternate domains from Cloudflare Pages egress
const H = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
}
const ks = "https://www.kuaishou.com/?isHome=1"
const cases: [string, string, any][] = [
  ["jina", "https://r.jina.ai/" + ks, { headers: H }],
  ["allorigins", "https://api.allorigins.win/raw?url=" + encodeURIComponent(ks), {}],
  ["codetabs", "https://api.codetabs.com/v1/proxy?quest=" + encodeURIComponent(ks), {}],
  ["translate.goog", "https://www-kuaishou-com.translate.goog/?isHome=1&_x_tr_sl=auto&_x_tr_tl=en&_x_tr_hl=en", {}],
  ["rsshub-app", "https://rsshub.app/kuaishou/hot", {}],
  ["rsshub-rssforever", "https://rsshub.rssforever.com/kuaishou/hot", {}],
  ["m.kuaishou", "https://m.kuaishou.com/", { headers: H }],
  ["graphql", "https://www.kuaishou.com/graphql", { headers: H }],
]

const probe = async (): Promise<NewsItem[]> => {
  const settled = await Promise.allSettled(
    cases.map(async ([name, u, opt]) => {
      const text: string = await myFetch(u, { timeout: 15000, responseType: "text", ...opt })
      const apollo = "__APOLLO_STATE__" in text
      const hot = "visionHotRank" in text
      return `[${name}] len=${text.length} apollo=${apollo} hot=${hot} head=${text.slice(0, 140).replace(/\s+/g, " ")}`
    })
  )
  return settled.map((r, i) => ({
    id: `probe2-${i}`,
    url: cases[i][1],
    title: r.status === "fulfilled" ? r.value : `[${cases[i][0]}] ERR ${r.reason instanceof Error ? r.reason.message : String(r.reason)}`,
  }))
}

export default defineSource({ "kuaishou": probe })
