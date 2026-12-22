import { finderDefaults } from "../../utils/finderDefaults"
import { readFile } from "node:fs/promises"
import { resolve } from "node:path"
import type { GameArchiveManifest, PublicGame } from "../../types/public"

// Read only published game data. Editorial labels are sparse and keyed by the main AppID.
async function read<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(resolve(process.cwd(), path + ".json"), "utf8"))
}

export default defineEventHandler(async () => {
  const [archive, labels, dictionary] = await Promise.all([
    read<GameArchiveManifest>("public/data/game-archive"),
    read<Record<string, Record<string, unknown>>>("server/finder/labels"),
    read<Record<string, unknown>>("server/finder/dictionary")
  ])
  const entries = archive.games.filter(({game}) =>
    game.appid && /^\d+$/.test(game.appid) && /^[a-z0-9-]+$/.test(game.slug) &&
    !/\b(demo|playtest)\b/i.test(game.name) &&
    (game.product_family_role !== "trial" || /\bbeta\b/i.test(game.name))
  )
  const items = await Promise.all(entries.map(async ({game, article_slugs}) => {
    const id = String(game.appid)
    const d = await read<PublicGame>("public/data/games/" + game.slug)
    if (String(d.appid) !== id) throw new Error("Archive ID mismatch for " + game.slug)
    const fallback = {
      name: d.name_cn || d.name, exp: [], legacy: [], cycles: "", score: "-",
      summary: (d.description || "").slice(0, 75) + ((d.description?.length || 0) > 75 ? "…" : ""),
      why: "暂无上手难度判断。"
    }
    return {
      ...fallback, ...(labels[id] || finderDefaults({tags:d.tags || [], description:d.description || "", genres:d.genres || []})), id, slug: game.slug, en: d.name, dev: d.developer || "",
      cover: game.cover_image_url || d.cover_image_url || "",
      day: d.release_date || "", ratio: d.review_total ? d.review_ratio ?? null : null,
      total: d.review_total || 0, trial: /\bbeta\b/i.test(d.name),
      article: article_slugs.find(slug => /^[a-z0-9-]+$/.test(slug)) || "",
      trend: (d.trend || []).filter(t => Number.isFinite(t.peak)).map(({date,peak}) => ({date,peak}))
    }
  }))
  const snapshot = items.flatMap(x => x.trend.map(t => t.date)).sort().pop() || archive.generated_at.slice(0,10)
  return { ...dictionary, items, snapshot }
})
