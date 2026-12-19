import type { DailyIssue, GameArchiveManifest, Manifest, PublicGame, PublicStatus, ScoringSnapshot, WeeklyIssue, WeeklyManifest } from "~/types/public"

export function publicAsset(path: string) {
  const base = useRuntimeConfig().app.baseURL || "/"
  return `${base}${path.replace(/^\/+/, "")}`.replace(/\/{2,}/g, "/")
}

export async function loadPublicJson<T>(path: string): Promise<T> {
  if (import.meta.server) {
    const { readFile } = await import("node:fs/promises")
    const { resolve } = await import("node:path")
    const source = resolve(process.cwd(), "public", path.replace(/^\/+/, ""))
    return JSON.parse(await readFile(source, "utf-8")) as T
  }
  return $fetch<T, string>(publicAsset(path))
}

export async function loadPublicJsonOrDefault<T>(path: string, fallback: T): Promise<T> {
  try {
    return await loadPublicJson<T>(path)
  } catch {
    return fallback
  }
}

export function useManifest() {
  return useAsyncData<Manifest>("manifest", () => loadPublicJson("/data/manifest.json"))
}

export function useWeeklyManifest() {
  return useAsyncData<WeeklyManifest>("weekly-manifest", () =>
    loadPublicJsonOrDefault<WeeklyManifest>("/data/weekly/manifest.json", {
      schema_version: "1.0.0",
      generated_at: "",
      issues: [],
      preview: true
    })
  )
}

export function useGameArchive() {
  return useAsyncData<GameArchiveManifest>("game-archive", () =>
    loadPublicJsonOrDefault<GameArchiveManifest>("/data/game-archive.json", {
      schema_version: "1.0.0",
      generated_at: "",
      games: []
    })
  )
}

export function useStatus() {
  return useAsyncData<PublicStatus>("status", async () => {
    const [status, manifest] = await Promise.all([
      loadPublicJson<PublicStatus>("/data/status.json"), loadPublicJson<Manifest>("/data/manifest.json")
    ])
    return { ...status, latest_issue_date: manifest.latest_issue || status.latest_issue_date }
  })
}

export function useScoring() {
  return useAsyncData("scoring", () => loadPublicJson<ScoringSnapshot>("/data/scoring.json"))
}

export function useIssue(date: MaybeRefOrGetter<string>) {
  const value = toValue(date)
  return useAsyncData<DailyIssue>(`issue-${value}`, () => loadPublicJson(`/data/issues/${value}.json`))
}

export function useGame(slug: MaybeRefOrGetter<string>) {
  const value = toValue(slug)
  return useAsyncData<PublicGame>(`game-${value}`, () => loadPublicJson(`/data/games/${value}.json`))
}

export function useLatestGameQuickTake(game: PublicGame, starDates: string[], memberAppids: string[] = []) {
  const dates = [...starDates].sort().reverse()

  return useAsyncData(`game-quick-take-${game.slug}`, async () => {
    for (const date of dates) {
      const issue = await loadPublicJsonOrDefault<DailyIssue | null>(`/data/issues/${date}.json`, null)
      if (!issue) continue

      const signals = [issue.star_signal, issue.main_signal, ...(issue.secondary_signals || [])]
      const matchingSignal = signals.find(signal =>
        signal?.quick_take
        && (
          signal.game.slug === game.slug
          || (game.appid && signal.game.appid === game.appid)
          || Boolean(signal.game.appid && memberAppids.includes(signal.game.appid))
          || (
            game.product_family_identity
            && signal.game.product_family_identity === game.product_family_identity
          )
        )
      )

      if (matchingSignal?.quick_take) {
        return {
          issue_date: date,
          brief: matchingSignal.quick_take
        }
      }
    }

    return {
      issue_date: null,
      brief: null
    }
  })
}

export function useWeeklyIssue(slug: MaybeRefOrGetter<string>) {
  const value = toValue(slug)
  return useAsyncData<WeeklyIssue>(`weekly-${value}`, () => loadPublicJson(`/data/weekly/${value}.json`))
}
