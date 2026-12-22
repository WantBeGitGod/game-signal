<template>
  <div v-if="game" class="page-shell">
    <NuxtLink class="cut profile-back" to="/cases?view=all">← 趋势档案</NuxtLink>
    <header class="game-profile">
      <div class="game-profile-art">
        <CaseCover :src="game.cover_image_url" :title="displayGameName(game)" compact priority />
        <div v-if="archiveEntry?.star_dates.length" class="star-dates">
          <h2>历次摘星</h2>
          <NuxtLink v-for="day in archiveEntry.star_dates" :key="day" :to="'/issues/' + day">{{ day }} ↗</NuxtLink>
        </div>
      </div>
      <div class="game-profile-copy">
        <h1>{{ displayGameName(game) }}</h1>
        <p class="game-description">{{ latestQuickTake?.brief?.positioning || game.description || "暂无公开简介。" }}</p>
        <div class="tag-row">
          <span v-for="genre in game.genres" :key="genre" class="plain-tag">{{ genre }}</span>
        </div>
        <dl class="fact-list">
          <div><dt>开发团队</dt><dd>{{ game.developer || "待核验" }}</dd></div>
          <div><dt>发行团队</dt><dd>{{ game.publisher || "待核验" }}</dd></div>
          <div><dt>发行日期</dt><dd>{{ game.release_date || "待核验" }}</dd></div>
          <div><dt>玩家评价</dt><dd>{{ game.review_ratio != null && game.review_total ? `${Number(game.review_ratio.toFixed(1))}% · ${game.review_total.toLocaleString()} 条` : "待核验" }}</dd></div>
        </dl>
        <div class="game-profile-actions">
        <NuxtLink v-for="team in teams" :key="team._path" :to="team._path" class="text-link">{{ team.title }} 团队档案 ↗</NuxtLink>
        <a v-if="game.steam_url" :href="game.steam_url" target="_blank" rel="noreferrer" class="command-link">
          查看 Steam 页面
          <ExternalLink :size="17" />
        </a>
        <NuxtLink v-for="article in related" :key="article._path" :to="article._path" class="command-link case-link">
          {{ article.title }}
          <BookOpenText :size="17" />
        </NuxtLink>
        </div>
      </div>
    </header>
    <section v-if="game.trend?.length" class="trend-panel">
      <div>
        <h2>在线人数记录</h2>
        <p>仅显示今日之星或周刊采用的观测数据。</p>
      </div>
      <TrendSparkline :trend="game.trend" :label="displayGameName(game)" />
    </section>
    <DailyStarQuickTake
      v-if="latestQuickTake?.brief"
      class="game-profile-quick-take"
      :brief="latestQuickTake.brief"
    />
  </div>
</template>

<script setup lang="ts">
import { BookOpenText, ExternalLink } from "lucide-vue-next"

const route = useRoute()
const { data: game } = await useGame(String(route.params.slug))
if (!game.value) throw createError({ statusCode: 404, statusMessage: "Game not found" })
const resolvedGame = game.value
const { data: family } = await useFamily("game-" + resolvedGame.slug, entry =>
  entry.game.slug === resolvedGame.slug
  || Boolean(resolvedGame.appid && entry.game.appid === resolvedGame.appid)
  || Boolean(resolvedGame.appid && (entry.member_appids || []).includes(resolvedGame.appid))
  || Boolean(
    resolvedGame.product_family_identity
    && entry.game.product_family_identity === resolvedGame.product_family_identity
  )
)
const archiveEntry = family.value?.entry
const { data: latestQuickTake } = await useLatestGameQuickTake(
  resolvedGame,
  archiveEntry?.star_dates || [],
  archiveEntry?.member_appids || []
)
const { data: related } = await useAsyncData("game-articles-" + resolvedGame.slug, async () => {
  const items = await queryContent("/articles").where({ status: "published" })
    .only(["_path", "title", "game_appid", "slug", "company_slugs"]).find()
  return items.filter(item => Boolean(resolvedGame.appid && String(item.game_appid) === resolvedGame.appid)
    || archiveEntry?.article_slugs.includes(String(item.slug)))
})
const { data: teams } = await useRelatedTeams(related.value?.flatMap(item => item.company_slugs || []) || [])
useEditionSeo({ title: displayGameName(resolvedGame) + " · 游戏档案", description: latestQuickTake.value?.brief?.positioning || resolvedGame.description, ogImage: resolvedGame.cover_image_url })
</script>
