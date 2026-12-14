import type { NewsItem } from "@shared/types"

const FR = "https://api.feedly.com/v3/streams/contents?streamId=feed%2Fhttps%3A%2F%2Fwww.right.com.cn%2Fforum%2Fforum.php%3Fmod%3Drss&count=20"
const XHS = "https://www-xiaohongshu-com.translate.goog/explore?_x_tr_sl=auto&_x_tr_tl=zh-CN&_x_tr_hl=en"

export default defineSource(async () => {
  const out: NewsItem[] = []
  try {
    const t = await myFetch<string>(FR, { responseType: "text", timeout: 12000 })
    const d = JSON.parse(typeof t === "string" ? t : String(t))
    out.push({ id: "feedly_keys", title: `KEYS=${Object.keys((d.items || [])[0] || {}).join(",")}`, url: FR })
    ;(d.items || []).slice(0, 3).forEach((i: any, k: number) => {
      out.push({ id: `fr${k}`, title: `F${k} TITLE=${i.title} ALT=${(i.alternate || [{}])[0].href} PUB=${i.published}`, url: FR })
    })
  } catch (e: any) { out.push({ id: "frerr", title: `ERR ${String(e.message || e).slice(0, 100)}`, url: FR }) }
  try {
    const t = await myFetch<string>(XHS, { responseType: "text", timeout: 15000 })
    const txt = typeof t === "string" ? t : String(t)
    out.push({ id: "xhs_len", title: `LEN=${txt.length} note-item=${(txt.match(/note-item/g) || []).length} BASE=${(txt.match(/<base[^>]+>/) || [""])[0].slice(0, 150)}`, url: XHS })
    let m: RegExpExecArray | null
    const re = /note-item/g
    let k = 0
    while ((m = re.exec(txt)) !== null && k < 2) {
      out.push({ id: `xhs${k}`, title: `CTX${k} ${txt.slice(Math.max(0, m.index - 250), m.index + 700).replace(/\n/g, " ").slice(0, 320)}`, url: XHS })
      k++
    }
    const titles = txt.match(/<span[^>]*class="[^"]*title[^"]*"[^>]*>[\s\S]{0,120}?<\/span>/g) || []
    out.push({ id: "xhs_titles", title: `TITLESPAN=${titles.length} SAMPLE=${titles.slice(0, 2).join(" || ").slice(0, 260)}`, url: XHS })
    const hrefs = txt.match(/href="[^"]*\/explore\/[^"]*"/g) || []
    out.push({ id: "xhs_hrefs", title: `EXPLOREHREF=${hrefs.length} SAMPLE=${hrefs.slice(0, 3).join(" || ").slice(0, 280)}`, url: XHS })
  } catch (e: any) { out.push({ id: "xhserr", title: `ERR ${String(e.message || e).slice(0, 100)}`, url: XHS }) }
  return out
})
