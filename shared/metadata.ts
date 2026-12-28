import { sources } from "./sources"
import { typeSafeObjectEntries, typeSafeObjectFromEntries } from "./type.util"
import type { ColumnID, HiddenColumnID, Metadata, Source, SourceID } from "./types"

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
  forum: {
    zh: "论坛",
  },
  focus: {
    zh: "关注",
  },
} as const

/**
 * 导航栏显示的栏目及顺序：全部 → 国内 → 国际 → 财经 → 资源 → 影视 → 论坛
 */
export const navColumnIds = ["all", "domestic", "international", "finance", "resource", "video", "forum"] as const satisfies Partial<ColumnID>[]

/**
 * data 结构与路由校验使用的栏目集合。
 * all 为默认落地栏目；focus 保留用于星标收藏与本地/云端同步，不再显示在导航栏。
 */
export const fixedColumnIds = ["all", "domestic", "international", "finance", "resource", "video", "forum", "focus"] as const satisfies Partial<ColumnID>[]
export const hiddenColumns = Object.keys(columns).filter(id => !fixedColumnIds.includes(id as any)) as HiddenColumnID[]

/**
 * 资源栏目按内容类型分组：同一分类的源挨在一起，组内按 interval 升序（更新越快越靠前）。
 * 未列出的源归入末尾兜底组，仍按 interval 升序。
 */
const resourceGroups: SourceID[][] = [
  // 游戏
  ["gamer520", "steamunlocked"],
  // 安卓 / iOS 应用
  ["openapk", "yingheapk", "g201"],
  // 开源软件
  ["hellogithub", "hiwiki", "fossnest", "sourceforge", "github-trending-today", "github-trending-weekly", "github-trending-monthly"],
  // 综合软件下载
  ["ghxi", "down423", "appinn", "upx8", "macked"],
  // 路由器 / 光猫 / 固件
  ["maofan"],
]

/** 论坛栏目手动置底顺序：酷安固定排在板块最后 */
const forumTailOrder: SourceID[] = [
  "coolapk",
]

/**
 * 按更新频率排序：interval 越小（更新越快）排在板块越靠前。
 * 过滤掉 redirect 源；interval 相同时保持 sources 原始相对顺序（稳定排序）。
 * forum 栏目额外把对应置底列表中的源移到末尾。
 */
const sortByInterval = (entries: [SourceID, Source][], column?: ColumnID): SourceID[] => {
  const tailOrder = column === "forum" ? forumTailOrder : []
  const normal: [SourceID, Source][] = []
  const tail: [SourceID, Source][] = []
  for (const entry of entries) {
    const [id, s] = entry
    if (s.redirect) continue
    if (tailOrder.includes(id)) tail.push(entry)
    else normal.push(entry)
  }
  normal.sort((a, b) => a[1].interval - b[1].interval)
  tail.sort((a, b) => tailOrder.indexOf(a[0]) - tailOrder.indexOf(b[0]))
  return [...normal, ...tail].map(([id]) => id)
}

/** 资源栏目分组排序：按内容类型聚拢，组内按更新频率升序 */
const sortByResourceGroup = (entries: [SourceID, Source][]): SourceID[] => {
  const groupOf = new Map<SourceID, number>()
  resourceGroups.forEach((group, i) => group.forEach(id => groupOf.set(id, i)))
  const groups: [SourceID, Source][][] = resourceGroups.map(() => [])
  const rest: [SourceID, Source][] = []
  for (const entry of entries) {
    const [id, s] = entry
    if (s.redirect) continue
    const gi = groupOf.get(id)
    if (gi === undefined) rest.push(entry)
    else groups[gi].push(entry)
  }
  groups.push(rest)
  return groups.flatMap(group => {
    group.sort((a, b) => a[1].interval - b[1].interval)
    return group.map(([id]) => id)
  })
}

export const metadata: Metadata = typeSafeObjectFromEntries(typeSafeObjectEntries(columns).map(([k, v]) => {
  switch (k) {
    case "all":
      return [k, {
        name: v.zh,
        sources: sortByInterval(typeSafeObjectEntries(sources)),
      }]
    case "focus":
      return [k, {
        name: v.zh,
        sources: [] as SourceID[],
      }]
    case "resource":
      return [k, {
        name: v.zh,
        sources: sortByResourceGroup(typeSafeObjectEntries(sources).filter(([, s]) => s.column === k)),
      }]
    default:
      return [k, {
        name: v.zh,
        sources: sortByInterval(typeSafeObjectEntries(sources).filter(([, s]) => s.column === k), k),
      }]
  }
}))
