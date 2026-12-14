import type { NewsItem } from "@shared/types"
const XHS = "https://www-xiaohongshu-com.translate.goog/explore?_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=en"
export default defineSource(async () => {
  const out: NewsItem[] = []
  try {
    const t = await myFetch<string>(XHS, { responseType: "text", timeout: 15000 })
    const txt = typeof t === "string" ? t : String(t)
    for (const k of ["__INITIAL_STATE__", "noteId", "displayTitle", "noteCard", "explore/", "xsec_token", "rednote.com"]) {
      const i = txt.indexOf(k)
      out.push({ id: k, title: `${k} count=${(txt.match(new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")) || []).length} first=${i} ctx=${i > 0 ? txt.slice(Math.max(0, i - 60), i + 160).replace(/\n/g, " ").slice(0, 200) : ""}`, url: XHS })
    }
  } catch (e: any) { out.push({ id: "err", title: `ERR ${String(e.message || e).slice(0, 100)}`, url: XHS }) }
  return out
})
