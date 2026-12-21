import { existsSync, readFileSync, readdirSync } from "node:fs"
import { resolve } from "node:path"

const dataRoot = resolve(process.cwd(), "public", "data")
const manifestPath = resolve(dataRoot, "manifest.json")
const manifest = existsSync(manifestPath)
  ? JSON.parse(readFileSync(manifestPath, "utf-8"))
  : { issues: [] }
const issueRoutes = (manifest.issues || []).map((date: string) => `/issues/${date}`)
const weeklyManifestPath = resolve(dataRoot, "weekly", "manifest.json")
const weeklyManifest = existsSync(weeklyManifestPath)
  ? JSON.parse(readFileSync(weeklyManifestPath, "utf-8"))
  : { issues: [] }
const weeklyRoutes = (weeklyManifest.issues || []).map((issue: { slug: string }) => `/weekly/${issue.slug}`)
const gamesRoot = resolve(dataRoot, "games")
const gameRoutes = existsSync(gamesRoot)
  ? readdirSync(gamesRoot)
      .filter(file => file.endsWith(".json"))
      .map(file => `/games/${file.replace(/\.json$/, "")}`)
  : []
const articlesRoot = resolve(process.cwd(), "content", "articles")
const articleRoutes = existsSync(articlesRoot)
  ? readdirSync(articlesRoot)
      .filter(file => file.endsWith(".md"))
      .map(file => `/articles/${file.replace(/\.md$/, "")}`)
  : []
const legacyCaseRoutes = articleRoutes.map(route => route.replace("/articles/", "/cases/"))
const newsPath = resolve(dataRoot, "news.json")
const newsRoutes = existsSync(newsPath)
  ? (JSON.parse(readFileSync(newsPath, "utf-8")).events || []).map((event: { id: number }) => `/news/${event.id}`)
  : []

export default defineNuxtConfig({
  compatibilityDate: "2025-01-01",
  devtools: { enabled: false },
  experimental: {
    appManifest: false
  },
  modules: ["@nuxt/content"],
  css: ["~/assets/css/main.css", "~/assets/css/constructivist.css", "~/assets/css/edition.css"],
  app: {
    head: {
      htmlAttrs: { lang: "zh-CN" },
      titleTemplate: "%s · Game Signal",
      link: [
        { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }
      ],
      meta: [
        { name: "description", content: "从 Steam 异动中寻找值得发行人继续追问的游戏信号。" },
        { name: "theme-color", content: "#f7f4ea" }
      ]
    }
  },
  content: {
    highlight: false,
    documentDriven: false
  },
  runtimeConfig: {
    public: {
      preview: process.env.NUXT_PUBLIC_PREVIEW !== "false"
    }
  },
  nitro: {
    prerender: {
      crawlLinks: true,
      routes: [
        "/",
        "/api/stars.json",
        "/api/trends.json",
        "/api/finder.json",
        "/find",
        "/news",
        "/timeline",
        "/weekly",
        "/issues",
        "/articles",
        "/cases",
        "/companies",
        "/methodology",
        "/system",
        "/author",
        ...weeklyRoutes,
        ...newsRoutes,
        ...issueRoutes,
        ...gameRoutes,
        ...articleRoutes,
        ...legacyCaseRoutes
      ]
    }
  },
  routeRules: {
    "/**": { prerender: true }
  }
})
