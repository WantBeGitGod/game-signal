import mark from "~/assets/images/signal-press.webp"

export function useEditionSeo(page: {
  title?: string
  description?: string
  ogImage?: string
  ogType?: "website" | "article"
}) {
  const path = useRoute().path.replace(/\/+$/, "") + "/"
  const canonical = "https://ngamesign.com" + path
  const title = page.title?.replace(/\s+/g, " ").trim() || "游戏信号"
  const description = page.description || title + " · 游戏信号的游戏发现、设计观察与发行研究。"
  const image = new URL(page.ogImage || mark, canonical).href
  useHead({ link: [{ rel: "canonical", href: canonical }] })
  useSeoMeta({
    title, description, ogSiteName: "游戏信号 Game Signal", ogLocale: "zh_CN",
    ogTitle: title, ogDescription: description, ogUrl: canonical,
    ogImage: image, ogType: page.ogType || "website",
    twitterCard: page.ogImage ? "summary_large_image" : "summary",
    twitterTitle: title, twitterDescription: description, twitterImage: image
  })
}
