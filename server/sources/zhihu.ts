interface Res {
  data: {
    type: string
    style_type: string
    id: string
    target: {
      id: number
      title: string
      url: string
      excerpt: string
      answer_count: number
      follower_count: number
    }
  }[]
}

export default defineSource({
  zhihu: async () => {
    // www.zhihu.com 的 hot-list-web 接口现已强制要求登录(401/403)，
    // 改用 api.zhihu.com 的 topstory 接口，数据字段基本一致。
    const res: Res = await myFetch("https://api.zhihu.com/topstory/hot-list?limit=20", {
      headers: {
        Referer: "https://www.zhihu.com/",
        "User-Agent": "ZhihuHybrid com.zhihu.android/Futureve/10.4.0 Mozilla/5.0 (Linux; Android 12)",
      },
    })
    return res.data
      .filter((k) => k.target && k.target.title && k.target.url)
      .map((k) => {
        const qid = String(k.target.id ?? k.target.url.match(/(\d+)\/?$/)?.[1] ?? "")
        return {
          id: qid,
          title: k.target.title,
          extra: {
            info: k.target.answer_count ? `${k.target.answer_count} 个回答` : undefined,
            hover: k.target.excerpt,
          },
          // 接口返回 api.zhihu.com/questions/<id>，转成用户可访问的问题页
          url: `https://www.zhihu.com/question/${qid}`,
        }
      })
  },
})
