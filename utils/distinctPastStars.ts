type Identity = { appid?: string; slug: string }
type DatedGame = { date: string } & (
  { game: Identity } | { star_signal?: { game: Identity }; main_signal: { game: Identity } }
)

// Deduplicate by AppID only on the homepage, never in the dated archive.
export function distinctPastStars<T extends DatedGame>(issues: T[], current: DatedGame | null, limit = 3): T[] {
  const identity = (issue: DatedGame) => {
    const game = "game" in issue ? issue.game : (issue.star_signal || issue.main_signal).game
    return game.appid ? "appid:" + game.appid : "slug:" + game.slug
  }
  const seen = new Set(current ? [identity(current)] : [])
  return [...issues].sort((a, b) => b.date.localeCompare(a.date)).filter(issue => {
    const key = identity(issue)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  }).slice(0, limit)
}
