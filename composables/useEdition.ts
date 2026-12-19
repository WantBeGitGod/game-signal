import type { GameArchiveManifest } from "~/types/public"

export function useStarIndex() {
  return useFetch("/api/stars.json", { key: "edition-stars" })
}

export function useArticleIndex() {
  return useAsyncData("edition-articles", async () => {
    const articles = await queryContent("/articles").where({ status: "published" })
      .only(["_path", "slug", "title", "description", "published_at", "created_at", "republished_at", "featured", "cover_image_url", "status"]).find()
    return articles.map(item => ({ ...item, date: String(item.republished_at || item.published_at || item.created_at || "").slice(0,10) }))
      .sort((a,b) => b.date.localeCompare(a.date))
  })
}

// Only serialize the selected family on a detail page.
export function useFamily(key: string, matches: (entry: GameArchiveManifest["games"][number]) => boolean) {
  return useAsyncData("family-" + key, async () => {
    const archive = await loadPublicJsonOrDefault<GameArchiveManifest | null>("/data/game-archive.json", null)
    return { entry: archive?.games.find(matches) ?? null }
  })
}

export function useEditionQuery() {
  const route = useRoute()
  const router = useRouter()
  // Static pages are rendered without query strings. Apply deep links after hydration.
  const ready = ref(false)
  onMounted(() => { ready.value = true })
  const get = (key: string) => {
    const value = route.query[key]
    return ready.value && typeof value === "string" ? value : ""
  }
  function set(values: Record<string, string | undefined>) {
    return router.replace({ query: { ...route.query, ...values } })
  }
  return { get, set }
}

export function useRelatedTeams(ids: string[]) {
  return useAsyncData("teams-" + ids.join(","), async () => {
    if (!ids.length) return []
    const teams = await queryContent("/companies").where({ status: "published" }).only(["_path", "slug", "title"]).find()
    return teams.filter(team => ids.includes(team.slug))
  })
}
