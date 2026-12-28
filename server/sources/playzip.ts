import type { NewsItem } from "@shared/types"

export default defineSource(async () => {
  const out: NewsItem[] = []
  const add = (title: string, info: string) => out.push({ id: title, url: "https://example.com", title, extra: { info } })

  // 1) playzip 首页卡片结构
  try {
    const html: string = await myFetch("https://playzip.com/", { responseType: "text" })
    const i = html.indexOf("/game/")
    add("playzip_len", String(html.length))
    add("playzip_card", html.slice(Math.max(0, i - 300), i + 2500).replace(/\s+/g, " "))
  } catch (e: any) {
    add("playzip_ERR", String(e?.message || e))
  }

  // 2) 翻译接口测试
  const q = "An open-source cross-platform alternative to AirDrop"
  const eps: Record<string, string> = {
    "g_single": `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=zh-CN&dt=t&q=${encodeURIComponent(q)}`,
    "g_batch": `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=zh-CN&dt=t&q=${encodeURIComponent(q)}&q=${encodeURIComponent("A full-featured download manager")}`,
    "mymemory": `https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=en|zh-CN`,
    "translate_goog": `https://translate.goog/translate?_x_tr_sl=en&_x_tr_tl=zh-CN&_x_tr_hl=en&u=${encodeURIComponent("https://github.com/termux/termux-app")}`,
  }
  for (const [k, u] of Object.entries(eps)) {
    try {
      const r: string = await myFetch(u, { responseType: "text", timeout: 12000 })
      add("tr_" + k, String(r).slice(0, 500).replace(/\s+/g, " "))
    } catch (e: any) {
      add("tr_" + k + "_ERR", String(e?.message || e))
    }
  }
  return out
})
