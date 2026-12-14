import type { NewsItem } from "@shared/types"

// HelloGitHub —— 精选（https://hellogithub.com/?sort_by=featured）
// 站点为客户端渲染，页面无静态列表，直接调用其公开 API 的主列表接口。
interface HelloGithubItem {
  item_id: string
  full_name: string
  title: string
  name: string
  summary: string
  primary_lang: string
  updated_at: string
}

interface Res {
  success: boolean
  data: HelloGithubItem[]
  has_more: boolean
}

export default defineSource(async () => {
  const res: Res = await myFetch("https://api.hellogithub.com/v1/?sort_by=featured&page=1")
  return res.data
    .filter(k => k.title && k.full_name)
    .map((k): NewsItem => ({
      id: k.item_id || k.full_name,
      url: `https://hellogithub.com/repository/${k.full_name}`,
      title: `${k.name || k.title} · ${k.title}`,
      pubDate: k.updated_at ? new Date(k.updated_at).valueOf() : undefined,
      extra: {
        hover: k.summary,
        info: [k.primary_lang, k.full_name].filter(Boolean).join(" · "),
      },
    }))
})
