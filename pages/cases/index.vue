<template>
  <div>
    <EditionBand tone="ink">
      <template #heading><h1>游戏<span class="cut">档案</span></h1></template>
      <template #tools><span class="edition-meta">收录 {{ games.length }} 款游戏</span></template>
      <label class="catalog-search"><Search :size="22" /><input type="search" v-model="search" placeholder="搜索游戏或开发团队" aria-label="搜索游戏或开发团队" /></label>
    </EditionBand>
    <div class="page-shell">
      <div class="index-rule">
        <div class="edition-options">
          <button v-for="item in options" :key="item.id" :aria-pressed="filter === item.id" @click="query.set({ filter: item.id || undefined, page: undefined })">{{ item.label }}</button>
        </div>
        <span aria-live="polite">{{ results.length }} 款</span>
      </div>
      <NuxtLink v-for="(entry,index) in results.slice(0,limit)" :key="entry.game.slug" :to="'/games/' + entry.game.slug" class="index-row game-entry">
        <CaseCover :src="entry.game.cover_image_url" :title="displayGameName(entry.game)" compact :priority="index < 3" />
        <div><small>{{ entry.game.genres.slice(0,2).join(" / ") }}</small>
          <h3>{{ displayGameName(entry.game) }}</h3><small>{{ entry.game.developer }}</small></div>
        <span class="entry-stat">摘星 <b>{{ entry.star_dates.length }}</b> 次</span>
        <span class="entry-stat">文章 <b>{{ entry.article_count }}</b> 篇</span>
        <ArrowUpRight aria-hidden="true" />
      </NuxtLink>
      <button v-if="limit < results.length" class="index-more" @click="query.set({ page: String(limit / 12 + 1) })">继续浏览 ↓</button>
      <div v-if="!results.length" class="empty-state"><h2>没有匹配的游戏</h2>
        <button class="text-link" @click="query.set({ q: undefined, filter: undefined, page: undefined })">清除筛选</button>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ArrowUpRight, Search } from "lucide-vue-next"
useEditionSeo({ title: "游戏档案", description: "按游戏名或开发团队查找 Steam 游戏的摘星记录、在线趋势和相关文章。" })
const { data: archive } = await useGameArchive()
const games = computed(() => archive.value?.games || [])
const options = [{ id: "", label: "全部" }, { id: "stars", label: "曾摘星" }, { id: "articles", label: "有文章" }]
const query = useEditionQuery()
const filter = computed(() => options.find(item => item.id === query.get("filter"))?.id || "")
const search = computed({ get: () => query.get("q"), set: value => { query.set({ q: value || undefined, page: undefined }) } })
const limit = computed(() => 12 * Math.max(1, Math.trunc(Number(query.get("page"))) || 1))
const normalize = (text: string) => text.normalize("NFKC").toLowerCase().replace(/\s/g, "")
const results = computed(() => {
  const term = normalize(search.value)
  return games.value.filter(entry => {
    if (filter.value === "stars" && !entry.star_dates.length) return false
    if (filter.value === "articles" && !entry.article_count) return false
    const g = entry.game
    return normalize([g.name_cn, g.name, g.developer, entry.article_title].join(" ")).includes(term)
  })
})
</script>
