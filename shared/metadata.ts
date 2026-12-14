import { sources } from "./sources"
import { typeSafeObjectEntries, typeSafeObjectFromEntries } from "./type.util"
import type { ColumnID, HiddenColumnID, Metadata, SourceID } from "./types"

export const columns = {
  all: {
    zh: "全部",
  },
  domestic: {
    zh: "国内",
  },
  international: {
    zh: "国际",
  },
  finance: {
    zh: "财经",
  },
  resource: {
    zh: "资源",
  },
  video: {
    zh: "影视",
  },
  focus: {
    zh: "关注",
  },
} as const

/**
 * 导航栏显示的栏目及顺序：全部 → 国内 → 国际 → 财经 → 资源 → 影视
 */
export const navColumnIds = ["all", "domestic", "international", "finance", "resource", "video"] as const satisfies Partial<ColumnID>[]

/**
 * data 结构与路由校验使用的栏目集合。
 * all 为默认落地栏目；focus 保留用于星标收藏与本地/云端同步，不再显示在导航栏。
 */
export const fixedColumnIds = ["all", "domestic", "international", "finance", "resource", "video", "focus"] as const satisfies Partial<ColumnID>[]
export const hiddenColumns = Object.keys(columns).filter(id => !fixedColumnIds.includes(id as any)) as HiddenColumnID[]

export const metadata: Metadata = typeSafeObjectFromEntries(typeSafeObjectEntries(columns).map(([k, v]) => {
  switch (k) {
    case "all":
      return [k, {
        name: v.zh,
        sources: typeSafeObjectEntries(sources).filter(([, s]) => !s.redirect).map(([id]) => id),
      }]
    case "focus":
      return [k, {
        name: v.zh,
        sources: [] as SourceID[],
      }]
    default:
      return [k, {
        name: v.zh,
        sources: typeSafeObjectEntries(sources).filter(([, s]) => s.column === k && !s.redirect).map(([id]) => id),
      }]
  }
}))
