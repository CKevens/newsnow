import type { NewsItem } from "@shared/types"

const tr = async (q: string): Promise<string> => {
  const u = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=zh-CN&dt=t&q=${encodeURIComponent(q)}`
  const r: any = await myFetch(u, { responseType: "text", timeout: 12000 })
  const j = JSON.parse(r)
  return (j?.[0] || []).map((x: any) => x?.[0] || "").join("")
}

export default defineSource(async () => {
  const out: NewsItem[] = []
  const add = (title: string, info: string) => out.push({ id: title, url: "https://example.com", title, extra: { info } })

  // 1) playzip 详情页
  try {
    const html: string = await myFetch("https://playzip.com/game/3774", { responseType: "text" })
    add("detail_len", String(html.length))
    // 找简介相关文本
    const text = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ")
    const plain = text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
    add("detail_text", plain.slice(0, 1500))
  } catch (e: any) {
    add("detail_ERR", String(e?.message || e))
  }

  // 2) 多行批量翻译测试
  try {
    const q = "Local-first handwriting notebook and PDF studio\nA full-featured download manager\nAn open-source Minecraft launcher"
    const u = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=zh-CN&dt=t&q=${encodeURIComponent(q)}`
    const r: any = await myFetch(u, { responseType: "text", timeout: 12000 })
    const j = JSON.parse(r)
    add("tr_multiline", JSON.stringify((j?.[0] || []).map((x: any) => x?.[0])))
  } catch (e: any) {
    add("tr_multiline_ERR", String(e?.message || e))
  }

  // 3) 并发 5 条翻译
  try {
    const qs = [
      "Unofficial reader for public Telegram channels with local history",
      "Local-first handwriting notebook and PDF studio built in pure Rust",
      "An open-source cross-platform alternative to AirDrop",
      "A full-featured download manager",
      "Termux - a terminal emulator application for Android OS",
    ]
    const res = await Promise.all(qs.map(tr))
    add("tr_concurrent5", res.join(" || "))
  } catch (e: any) {
    add("tr_concurrent5_ERR", String(e?.message || e))
  }
  return out
})
