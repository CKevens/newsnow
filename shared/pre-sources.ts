import process from "node:process"
import { Interval } from "./consts"
import { typeSafeObjectFromEntries } from "./type.util"
import type { OriginSource, Source, SourceID } from "./types"

const Time = {
  Test: 1,
  Realtime: 2 * 60 * 1000,
  Fast: 5 * 60 * 1000,
  Default: Interval, // 10min
  Common: 30 * 60 * 1000,
  Slow: 60 * 60 * 1000,
}

export const originSources = {
  "v2ex": {
    name: "V2EX",
    color: "slate",
    home: "https://v2ex.com/",
    sub: {
      share: {
        title: "最新分享",
        column: "forum",
        type: "hottest",
      },
    },
  },
  "zhihu": {
    name: "知乎",
    type: "hottest",
    column: "domestic",
    color: "blue",
    home: "https://www.zhihu.com",
  },
  "weibo": {
    name: "微博",
    title: "实时热搜",
    type: "hottest",
    column: "domestic",
    color: "red",
    interval: Time.Realtime,
    home: "https://weibo.com",
  },
  "zaobao": {
    name: "联合早报",
    interval: Time.Common,
    type: "realtime",
    column: "international",
    color: "red",
    desc: "来自第三方网站: 早晨报",
    home: "https://www.zaobao.com",
  },
  "coolapk": {
    name: "酷安",
    type: "hottest",
    column: "forum",
    color: "green",
    title: "今日最热",
    home: "https://coolapk.com",
  },
  "wallstreetcn": {
    name: "华尔街见闻",
    color: "blue",
    column: "finance",
    home: "https://wallstreetcn.com/",
    sub: {
      quick: {
        type: "realtime",
        interval: Time.Fast,
        title: "快讯",
      },
      news: {
        title: "最新",
        interval: Time.Common,
      },
      hot: {
        title: "最热",
        type: "hottest",
        interval: Time.Common,
      },
    },
  },
  "36kr": {
    name: "36氪",
    type: "realtime",
    color: "blue",
    home: "https://36kr.com",
    column: "finance",
    sub: {
      quick: {
        title: "快讯",
      },
      renqi: {
        type: "hottest",
        title: "人气榜",
      },
    },
  },
  "douyin": {
    name: "抖音",
    type: "hottest",
    column: "video",
    color: "gray",
    home: "https://www.douyin.com",
  },
  "hupu": {
    name: "虎扑",
    home: "https://hupu.com",
    column: "forum",
    color: "red",
    sub: {
      main: {
        title: "主干道热帖",
        type: "hottest",
      },
      gambia: {
        title: "步行街热帖",
        type: "hottest",
      },
    },
  },
  "dongqiudi": {
    name: "懂球帝",
    title: "头条",
    type: "realtime",
    column: "domestic",
    color: "green",
    home: "https://www.dongqiudi.com",
  },
  "aihot": {
    name: "AIHOT",
    type: "realtime",
    column: "domestic",
    color: "blue",
    interval: Time.Fast,
    home: "https://aihot.news/all",
  },
  "tieba": {
    name: "百度贴吧",
    title: "热议",
    column: "domestic",
    type: "hottest",
    color: "blue",
    home: "https://tieba.baidu.com",
  },
  "toutiao": {
    name: "今日头条",
    type: "hottest",
    column: "domestic",
    color: "red",
    home: "https://www.toutiao.com",
  },
  "ithome": {
    name: "IT之家",
    color: "red",
    column: "domestic",
    type: "realtime",
    home: "https://www.ithome.com",
  },
  "thepaper": {
    name: "澎湃新闻",
    interval: Time.Common,
    type: "hottest",
    column: "domestic",
    title: "热榜",
    color: "gray",
    home: "https://www.thepaper.cn",
  },
  "sputniknewscn": {
    name: "卫星通讯社",
    color: "orange",
    column: "international",
    home: "https://sputniknews.cn",
  },
  "cankaoxiaoxi": {
    name: "参考消息",
    color: "red",
    column: "international",
    interval: Time.Common,
    home: "https://china.cankaoxiaoxi.com",
  },
  "cls": {
    name: "财联社",
    color: "red",
    column: "finance",
    home: "https://www.cls.cn",
    sub: {
      telegraph: {
        title: "电报",
        interval: Time.Fast,
        type: "realtime",
      },
      depth: {
        title: "深度",
      },
      hot: {
        title: "热门",
        type: "hottest",
      },
    },
  },
  "gelonghui": {
    name: "格隆汇",
    color: "blue",
    title: "事件",
    column: "finance",
    type: "realtime",
    interval: Time.Realtime,
    home: "https://www.gelonghui.com",
  },
  "fastbull": {
    name: "法布财经",
    color: "emerald",
    home: "https://www.fastbull.cn",
    column: "finance",
    sub: {
      express: {
        title: "快讯",
        type: "realtime",
        interval: Time.Realtime,
      },
      news: {
        title: "头条",
        interval: Time.Common,
      },
    },
  },
  "solidot": {
    name: "Solidot",
    color: "teal",
    column: "international",
    home: "https://solidot.org",
    interval: Time.Slow,
  },
  "github": {
    name: "Github",
    color: "gray",
    home: "https://github.com/",
    column: "resource",
    sub: {
      "trending-today": {
        title: "Today",
        type: "hottest",
      },
      "trending-weekly": {
        title: "本周",
        type: "hottest",
      },
      "trending-monthly": {
        title: "本月",
        type: "hottest",
      },
    },
  },
  "kuaishou": {
    name: "快手",
    type: "hottest",
    column: "video",
    color: "orange",
    // cloudflare pages cannot access
    disable: "cf",
    home: "https://www.kuaishou.com",
  },
  "kaopu": {
    name: "靠谱新闻",
    column: "international",
    color: "gray",
    interval: Time.Common,
    desc: "不一定靠谱，多看多思考",
    home: "https://kaopu.news/",
  },
  "jin10": {
    name: "金十数据",
    column: "finance",
    color: "blue",
    type: "realtime",
    home: "https://www.jin10.com",
  },
  "baidu": {
    name: "百度热搜",
    column: "domestic",
    color: "blue",
    type: "hottest",
    home: "https://www.baidu.com",
  },
  "linuxdo": {
    name: "LINUX DO",
    column: "forum",
    color: "slate",
    home: "https://linux.do/",
    sub: {
      latest: {
        title: "最新",
        home: "https://linux.do/latest",
      },
      hot: {
        title: "今日最热",
        type: "hottest",
        interval: Time.Common,
        home: "https://linux.do/hot",
      },
    },
  },
  "ghxi": {
    name: "果核剥壳",
    column: "resource",
    color: "yellow",
    home: "https://www.ghxi.com/category/all",
    title: "最新",
  },
  "smzdm": {
    name: "什么值得买",
    column: "resource",
    color: "red",
    type: "hottest",
    home: "https://www.smzdm.com",
    disable: true,
  },
  "ifeng": {
    name: "凤凰网",
    column: "domestic",
    color: "red",
    type: "hottest",
    title: "热点资讯",
    home: "https://www.ifeng.com",
  },
  "douban": {
    name: "豆瓣",
    column: "video",
    title: "热门电影",
    color: "green",
    type: "hottest",
    home: "https://www.douban.com",
  },
  "tencent": {
    name: "腾讯新闻",
    column: "domestic",
    color: "blue",
    home: "https://news.qq.com",
    sub: {
      hot: {
        title: "综合早报",
        type: "hottest",
        interval: Time.Common,
        home: "https://news.qq.com/tag/aEWqxLtdgmQ=",
      },
    },
  },
  "qqvideo": {
    name: "腾讯视频",
    column: "video",
    color: "blue",
    home: "https://v.qq.com/",
    sub: {
      "tv-hotsearch": {
        title: "热搜榜",
        type: "hottest",
        interval: Time.Common,
        home: "https://v.qq.com/channel/tv",

      },
    },
  },
  "iqiyi": {
    name: "爱奇艺",
    column: "video",
    color: "green",
    home: "https://www.iqiyi.com",
    sub: {
      "hot-ranklist": {
        title: "热播榜",
        type: "hottest",
        interval: Time.Common,
        home: "https://www.iqiyi.com",
      },
    },
  },
  "wuaipoji": {
    name: "吾爱破解",
    column: "forum",
    color: "red",
    type: "hottest",
    home: "https://www.52pojie.cn/",
  },
  "kuake5": {
    name: "夸克网盘",
    column: "video",
    color: "blue",
    type: "hottest",
    home: "https://kuake5.com/",
  },
  "down423": {
    name: "423Down",
    column: "resource",
    color: "sky",
    title: "最新软件",
    home: "https://www.423down.com/",
  },
  "hellogithub": {
    name: "HelloGitHub",
    column: "resource",
    color: "indigo",
    title: "精选",
    home: "https://hellogithub.com/",
  },
  "huxiu": {
    name: "虎嗅",
    column: "finance",
    color: "red",
    home: "https://www.huxiu.com/article/",
    type: "hottest",
    desc: "虎嗅网精选商业资讯",
  },
  "qbitai": {
    name: "量子位",
    column: "domestic",
    color: "blue",
    home: "https://www.qbitai.com/",
    type: "realtime",
    desc: "AI 科技资讯",
  },
  "appinn": {
    name: "小众软件",
    column: "resource",
    color: "green",
    home: "https://www.appinn.com/",
    type: "realtime",
    desc: "发现好软件",
  },
  "tonghuashun": {
    name: "同花顺",
    column: "finance",
    color: "red",
    home: "https://www.10jqka.com.cn/",
    type: "realtime",
    desc: "财经资讯",
  },
  "netease": {
    name: "网易新闻",
    column: "domestic",
    color: "red",
    home: "https://news.163.com/",
    type: "realtime",
  },
  "xueqiu": {
    name: "雪球",
    column: "finance",
    color: "blue",
    home: "https://xueqiu.com/",
    type: "hottest",
    desc: "热门股票",
  },
  "xiaohongshu": {
    name: "小红书",
    column: "domestic",
    color: "red",
    home: "https://www.xiaohongshu.com/",
    type: "hottest",
    desc: "发现",
  },
  "upx8": {
    name: "黑海洋",
    column: "resource",
    color: "indigo",
    home: "https://blog.upx8.com/all.html",
    type: "realtime",
    title: "最新文章",
    desc: "UPX8 博客 · 全部文档",
  },
  "openapk": {
    name: "OpenAPK",
    column: "resource",
    color: "green",
    home: "https://www.openapk.net/zh/",
    type: "realtime",
    interval: Time.Common,
    title: "最新应用",
    desc: "安卓开源应用 · APK 下载",
  },
  "maofan": {
    name: "猫点饭",
    column: "resource",
    color: "orange",
    home: "https://mao.fan/",
    type: "realtime",
    interval: Time.Common,
    title: "最新文章",
    desc: "路由器 / 光猫 / 固件资讯",
  },
  "hiwiki": {
    name: "GitHub Store",
    column: "resource",
    color: "slate",
    home: "https://git.hiwiki.org/zh-CN",
    type: "realtime",
    interval: Time.Fast,
    title: "最近更新",
    desc: "开源软件聚合平台",
  },
  "yingheapk": {
    name: "硬核APK",
    column: "resource",
    color: "red",
    home: "https://yingheapk.com/",
    type: "realtime",
    interval: Time.Common,
    title: "实测分享",
    desc: "实测软件游戏分享",
  },
  "fossnest": {
    name: "FossNest",
    column: "resource",
    color: "emerald",
    home: "https://fossnest.org/",
    type: "realtime",
    interval: Time.Fast,
    title: "最近更新",
    desc: "精选开源软件 · 全平台安装包",
  },
  "gamer520": {
    name: "Gamer520",
    column: "resource",
    color: "orange",
    home: "https://www.gamer520.com/",
    type: "realtime",
    interval: Time.Fast,
    title: "最新游戏",
    desc: "Switch / PC 游戏资源",
  },
  "steamunlocked": {
    name: "SteamUnlocked",
    column: "resource",
    color: "blue",
    home: "https://steamunlocked.net/",
    type: "realtime",
    interval: Time.Common,
    title: "最新游戏",
    desc: "PC 游戏预装版",
  },
  "sourceforge": {
    name: "SourceForge",
    column: "resource",
    color: "red",
    home: "https://sourceforge.net/",
    type: "realtime",
    interval: Time.Common,
    title: "开源项目",
    desc: "全球开源软件社区",
  },
  "macked": {
    name: "MacKed",
    column: "resource",
    color: "blue",
    home: "https://macked.app/",
    type: "realtime",
    interval: Time.Common,
    title: "最新应用",
    desc: "精品 Mac 软件下载",
  },
  "g201": {
    name: "巨魔商店pro",
    column: "resource",
    color: "indigo",
    home: "https://ipa.g201.com/",
    type: "realtime",
    interval: Time.Common,
    title: "最新应用",
    desc: "iOS 侧载商店 · 开源 IPA 应用目录",
  },
  "playzip": {
    name: "PlayZip",
    column: "resource",
    color: "purple",
    home: "https://playzip.com/",
    type: "realtime",
    interval: Time.Slow,
    title: "PC 游戏",
    desc: "PC 游戏免费下载",
  },
} as const satisfies Record<string, OriginSource>

export function genSources() {
  const _: [SourceID, Source][] = []

  Object.entries(originSources).forEach(([id, source]: [any, OriginSource]) => {
    const parent = {
      name: source.name,
      type: source.type,
      disable: source.disable,
      desc: source.desc,
      column: source.column,
      home: source.home,
      color: source.color ?? "primary",
      interval: source.interval ?? Time.Default,
    }
    if (source.sub && Object.keys(source.sub).length) {
      Object.entries(source.sub).forEach(([subId, subSource], i) => {
        if (i === 0) {
          _.push([
            id,
            {
              redirect: `${id}-${subId}`,
              ...parent,
              ...subSource,
            },
          ] as [any, Source])
        }
        _.push([`${id}-${subId}`, { ...parent, ...subSource }] as [
          any,
          Source,
        ])
      })
    } else {
      _.push([
        id,
        {
          title: source.title,
          ...parent,
        },
      ])
    }
  })

  return typeSafeObjectFromEntries(
    _.filter(([_, v]) => {
      if (v.disable === "cf" && process.env.CF_PAGES) {
        return false
      } else {
        return v.disable !== true
      }
    }),
  )
}
