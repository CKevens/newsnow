import type { NewsItem } from "@shared/types"

// TEMP PROBE 3: test free hotboard APIs from Cloudflare Pages egress
const cases: [string, string][] = [
  ["imsyy", "https://api-hot.imsyy.top/kuaishou"],
  ["imsyy-2", "https://api-hot.imsyy.top/kuaishou?cache=false"],
  ["uapis", "https://uapis.cn/api/v1/misc/hotboard?type=kuaishou"],
  ["vvhan", "https://api.vvhan.com/api/hotlist?type=ksHot"],
  ["pearktrue", "https://api.pearktrue.cn/api/dailyhot/?title=" + encodeURIComponent("快手")],
  ["tenapi", "https://tenapi.cn/v2/kuaishouhot"],
]

const probe = async (): Promise<NewsItem[]> => {
  const settled = await Promise.allSettled(
    cases.map(async ([name, u]) => {
      const text: string = await myFetch(u, { timeout: 15000, responseType: "text" })
      return `[${name}] len=${text.length} head=${text.slice(0, 320).replace(/\s+/g, " ")}`
    })
  )
  return settled.map((r, i) => ({
    id: `probe3-${i}`,
    url: cases[i][1],
    title: r.status === "fulfilled" ? r.value : `[${cases[i][0]}] ERR ${r.reason instanceof Error ? r.reason.message : String(r.reason)}`,
  }))
}

export default defineSource({ "kuaishou": probe })
