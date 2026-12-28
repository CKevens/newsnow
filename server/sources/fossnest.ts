import type { NewsItem } from "@shared/types"

// FossNest（fossnest.org）：精选带成品安装包的 GitHub 开源软件目录
// 官方目录数据 /directory-data-zh.json，含 600+ 项目的中文简介、最新版本、推送与发版时间、星标。
// 按最近活跃时间（ghPushedAt 与 latestReleaseAt 取较新者）倒序取前 30 条。
// 详情页格式为 /zh-CN/repo/<owner>/<name>。
const DATA = "https://fossnest.org/directory-data-zh.json"
const REPO = "https://fossnest.org/zh-CN/repo/"

interface FossNestRepo {
  owner?: string
  name?: string
  fullName?: string
  descriptionZh?: string
  description?: string
  latestVersion?: string
  latestReleaseAt?: string
  ghPushedAt?: string
  stars?: number
  category?: string
}

const tsOf = (r: FossNestRepo) => {
  const a = r.latestReleaseAt ? Date.parse(r.latestReleaseAt) : 0
  const b = r.ghPushedAt ? Date.parse(r.ghPushedAt) : 0
  return Math.max(Number.isFinite(a) ? a : 0, Number.isFinite(b) ? b : 0)
}

export default defineSource(async () => {
  const res = await myFetch<{ repos?: FossNestRepo[] }>(DATA, {
    headers: {
      "Accept": "application/json,text/plain,*/*",
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
    },
    timeout: 20000,
  })
  const repos = res?.repos ?? []
  return repos
    .filter(r => r.owner && r.name)
    .sort((a, b) => tsOf(b) - tsOf(a))
    .slice(0, 30)
    .map<NewsItem>(r => {
      const url = `${REPO}${r.owner}/${r.name}`
      const ts = tsOf(r)
      const desc = (r.descriptionZh || r.description || "").slice(0, 70)
      const info = [
        r.category || "",
        typeof r.stars === "number" && r.stars > 0 ? `★${r.stars}` : "",
        desc,
      ].filter(Boolean).join(" · ")
      return {
        id: `${r.fullName || `${r.owner}/${r.name}`}@${r.latestVersion || ""}`,
        url,
        title: r.latestVersion ? `${r.name} · ${r.latestVersion}` : r.name!,
        pubDate: ts || undefined,
        extra: info ? { info } : undefined,
      }
    })
    .filter(i => i.title && i.url)
})
