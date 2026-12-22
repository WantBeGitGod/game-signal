import { readFile } from "node:fs/promises"
import { resolve } from "node:path"
import type { DailyIssue, GameArchiveManifest, WeeklyIssue, WeeklyManifest } from "../../types/public"
import { classify, editorialLabels, supplement } from "../../utils/playStyles"
import { titleParts } from "../../utils/titleTypography"

async function data<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(resolve(process.cwd(), "public/data", file + ".json"), "utf8"))
}
const quantity = (x: unknown) => typeof x === "number" && Number.isInteger(x) && x >= 0 ? x : null

export default defineEventHandler(async () => {
  const [archive, manifest] = await Promise.all([
    data<GameArchiveManifest>("game-archive"), data<WeeklyManifest>("weekly/manifest")
  ])
  const games = await Promise.all(archive.games.map(async entry => {
    const { game, article_title, star_dates, article_published_at } = entry
    const ids = [...new Set([game.appid,...(entry.member_appids || [])].filter((id): id is string => Boolean(id)))]
    const stars = [...new Set(star_dates)].sort()
    let premise = game.description || ""
    let labels = classify("", [], premise)
    let source = ""
    for (const date of stars.slice().reverse()) {
      const issue = await data<DailyIssue>("issues/" + date)
      const signal = issue.star_signal || issue.main_signal
      if (!signal.quick_take || !signal.game.appid || !ids.includes(signal.game.appid)) continue
      const { positioning, core_loop } = signal.quick_take
      premise = positioning
      labels = classify(positioning,core_loop)
      source = date
      break
    }
    let articleEvidence = ""
    for (const slug of entry.article_slugs) {
      if (!/^[a-z0-9-]+$/.test(slug)) continue
      const text = await readFile(resolve(process.cwd(), "content/articles", slug + ".md"), "utf8")
      if (!/^status: ["']?published["']?$/m.test(text)) continue
      const enriched = supplement(labels, premise, text.split(/^---\s*$/m).slice(2).join("\n"))
      if (enriched.length > labels.length) {
        labels = enriched
        articleEvidence = slug
        break
      }
    }
    const override = game.appid && editorialLabels[game.appid]
    const shortTitle = titleParts(article_title || "").kicker
    const printedName = shortTitle.includes("：") && !shortTitle.match(/[一-龥]/) ? shortTitle.split("：")[0] : shortTitle
    const first = [...stars, ...(entry.finder_since ? [entry.finder_since] : []), ...(article_published_at ? [article_published_at.slice(0,10)] : [])].sort()[0] || ""
    const genres = game.genres.filter(t => !["独立","免费","抢先体验"].includes(t))
    return {
      ids, articleEvidence, slug: game.slug, first, stars, genres, labels: override || labels,
      evidence: override ? "编辑校订" : source || "游戏简介",
      name: game.name_cn || printedName || game.name,
      original: game.name, developer: game.developer, title: article_title, count: entry.article_count, cover: game.cover_image_url
    }
  }))
  const byId = new Map(games.flatMap(g => g.ids.map(id => [id, g] as const)))
  const weeks = await Promise.all(manifest.issues.map(async item => {
    const issue = await data<WeeklyIssue>("weekly/" + item.slug)
    return {
      slug: item.slug, number: item.issue_number, start: item.week_start, end: item.week_end,
      days: issue.published_days?.length || quantity(issue.signals[0]?.metrics.coverage_days),
      items: issue.signals.map(({ game, rank, metrics }) => {
        const match = game.appid && byId.get(game.appid)
        return { slug: match ? match.slug : "", name: match ? match.name : game.name,
          rank, id: match ? match.slug : game.appid || "", days: quantity(metrics.top_five_days), stars: quantity(metrics.actual_star_count) }
      })
    }
  }))
  return { games, weeks: weeks.sort((a,b) => b.start.localeCompare(a.start)) }
})
