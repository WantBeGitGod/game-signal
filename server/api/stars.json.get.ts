import { readFile } from "node:fs/promises"
import { resolve } from "node:path"
import type { DailyIssue, Manifest } from "../../types/public"

// Prerender one lightweight archive. Detail pages retain the original dated records.
export default defineEventHandler(async () => {
  const root = resolve(process.cwd(), "public/data")
  const manifest: Manifest = JSON.parse(await readFile(resolve(root, "manifest.json"), "utf8"))
  return Promise.all(manifest.issues.map(async date => {
    const issue: DailyIssue = JSON.parse(await readFile(resolve(root, "issues", date + ".json"), "utf8"))
    const { game, label, metrics } = issue.star_signal || issue.main_signal
    const { appid, slug, name, name_cn, cover_image_url } = game
    const peak = metrics.current_peak
    return {
      date, label, game: { appid, slug, name, name_cn, cover_image_url },
      peak: typeof peak === "number" && peak >= 0 ? peak : null,
      unit: metrics.recovery_observation_kind === "players_now" ? "归档时点在线"
        : metrics.recovery_observation_kind === "players_now_and_peak_24h" ? "归档 24h 峰值" : "观测峰值"
    }
  }))
})
