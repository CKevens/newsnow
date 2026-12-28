import type { NewsItem } from "@shared/types"

// SourceForge（sourceforge.net）：全站 RSS 已下线（410 Gone），全站页面对 CF 出口返回 403。
// 可用链路为项目级 RSS：/projects/<id>/rss，需用简单 UA（完整浏览器头会触发 Cloudflare 挑战）。
// 聚合多个活跃开源项目的最新文件发布，按发布时间倒序取前 30 条；
// 注释使用项目中文简介 + 文件大小（比机翻文件名更准确），hover 保留完整文件路径。
const H = { "User-Agent": "curl/8.5.0", "Accept": "*/*" }

const PROJECTS: { id: string; zh: string; desc: string }[] = [
  { id: "qbittorrent", zh: "qBittorrent", desc: "开源 BT 下载客户端，轻量无广告" },
  { id: "handbrake", zh: "HandBrake", desc: "开源视频转码工具，支持多种格式" },
  { id: "blender", zh: "Blender", desc: "开源三维建模与动画制作套件" },
  { id: "sevenzip", zh: "7-Zip", desc: "开源高压缩比解压缩工具" },
  { id: "notepad-plus-plus", zh: "Notepad++", desc: "开源代码编辑器，支持多种编程语言" },
  { id: "audacity", zh: "Audacity", desc: "开源音频录制与编辑软件" },
  { id: "wireshark", zh: "Wireshark", desc: "开源网络协议分析器" },
  { id: "inkscape", zh: "Inkscape", desc: "开源矢量图形编辑工具" },
  { id: "vlc", zh: "VLC", desc: "开源跨平台多媒体播放器" },
  { id: "calibre", zh: "Calibre", desc: "开源电子书管理与格式转换工具" },
  { id: "libreoffice", zh: "LibreOffice", desc: "开源办公软件套件" },
  { id: "filezilla", zh: "FileZilla", desc: "开源 FTP/SFTP 文件传输客户端" },
  { id: "kdenlive", zh: "Kdenlive", desc: "开源非线性视频剪辑软件" },
  { id: "transmission", zh: "Transmission", desc: "开源轻量 BT 下载客户端" },
  { id: "dosbox", zh: "DOSBox", desc: "DOS 模拟器，运行经典老游戏" },
  { id: "openttd", zh: "OpenTTD", desc: "开源模拟运输经营游戏" },
  { id: "sumatrapdf", zh: "SumatraPDF", desc: "开源轻量 PDF 阅读器" },
  { id: "irfanview", zh: "IrfanView", desc: "轻量快速图片查看与转换工具" },
]

const sizeStr = (n: number): string => {
  if (!Number.isFinite(n) || n <= 0) return ""
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)}GB`
  if (n >= 1e6) return `${Math.round(n / 1e6)}MB`
  if (n >= 1e3) return `${Math.round(n / 1e3)}KB`
  return ""
}

const pick = (block: string, tag: string): string => {
  const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"))
  return m ? m[1].replace(/^<!\[CDATA\[|\]\]>$/g, "").trim() : ""
}

const fetchProject = async (p: { id: string; zh: string; desc: string }): Promise<NewsItem[]> => {
  const url = `https://sourceforge.net/projects/${p.id}/rss`
  let xml: string
  try {
    xml = await myFetch(url, { headers: H, timeout: 15000, responseType: "text" })
  } catch {
    return []
  }
  const blocks = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m => m[1])
  return blocks.map<NewsItem | null>(b => {
    const path = pick(b, "title")
    const link = pick(b, "link")
    const pub = pick(b, "pubDate")
    if (!path || !link) return null
    // 过滤 README / 签名 / 校验文件等辅助文件
    if (/\/(readme|changelog|license|copying|news|todo|authors|install|manifest)(\.|$)/i.test(path)) return null
    if (/\.(asc|sig|md5|sha1|sha256|txt|sfv|torrent|dbg|pdb)$/i.test(path)) return null
    const fname = path.split("/").pop() || path
    const ts = Date.parse(pub)
    const sizeMatch = b.match(/filesize="(\d+)"/i)
    const size = sizeMatch ? sizeStr(Number(sizeMatch[1])) : ""
    const info = [p.desc, size ? `📦 ${size}` : ""].filter(Boolean).join(" · ")
    return {
      id: `${p.id}:${link}`,
      url: link,
      title: `${p.zh} · ${fname}`,
      pubDate: Number.isFinite(ts) ? ts : undefined,
      extra: { info, hover: `${p.zh}（${p.id}）最新文件：${path}` },
    }
  }).filter((x): x is NewsItem => x !== null)
}

export default defineSource(async () => {
  const groups = await Promise.all(PROJECTS.map(fetchProject))
  // 每个项目最多取 2 条最新文件，避免单一项目集中发布刷屏
  const balanced = groups.flatMap(items =>
    items.sort((a, b) => (b.pubDate || 0) - (a.pubDate || 0)).slice(0, 2)
  )
  return balanced
    .sort((a, b) => (b.pubDate || 0) - (a.pubDate || 0))
    .slice(0, 30)
})
