<template>
  <div v-if="issue" class="home-page">
    <DailyCover :issue="issue" home />
    <div class="page-shell">
      <div class="reading-layout">
        <section id="quick-take" class="home-reading">
          <DailyStarQuickTake v-if="starSignal?.quick_take" :brief="starSignal.quick_take" positioning-shown />
          <div v-else class="quick-take-unavailable"><h2>游戏速读整理中</h2><p>{{ starSignal?.game.description || starSignal?.fact_summary }}</p></div>
          <CommunityNotes v-if="starSignal" :issue-date="issue.date" :appid="starSignal.game.appid" />
          <div class="reading-links">
            <NuxtLink :to="`/issues/${issue.date}#main-signal`" class="text-link">查看数据与来源 <ArrowUpRight :size="16" /></NuxtLink>
            <a v-if="starSignal?.game.steam_url" :href="starSignal.game.steam_url" target="_blank" rel="noopener noreferrer" class="text-link">前往 Steam <ArrowUpRight :size="16" /></a>
          </div>
        </section>
        <aside class="home-rail">
          <section class="home-archive">
            <div class="section-heading"><h2>往日之星</h2><NuxtLink to="/issues">全部 <ArrowRight :size="16" /></NuxtLink></div>
            <div class="home-star-grid">
              <NuxtLink v-for="past in recentIssues" :key="past.date" :to="`/issues/${past.date}`" class="home-star-card">
                <CaseCover :src="(past.star_signal || past.main_signal).game.cover_image_url" :title="displayGameName((past.star_signal || past.main_signal).game)" :appid="(past.star_signal || past.main_signal).game.appid" compact />
                <div class="home-star-copy"><span>{{ past.date }}</span><h3>{{ displayGameName((past.star_signal || past.main_signal).game) }}</h3></div>
              </NuxtLink>
            </div>
          </section>
          <PlatformAttention v-if="starSignal?.platform_attention" :attention="starSignal.platform_attention" compact />
        </aside>
      </div>
    </div>
    <HomeNews />
    <section id="home-articles" class="home-editorial print-features">
      <div class="page-shell">
        <div class="section-heading"><h2>游戏<span>文章</span></h2><NuxtLink to="/articles">全部文章 <ArrowRight :size="16" /></NuxtLink></div>
        <div class="home-article-list">
          <NuxtLink v-for="article in articles" :key="article._path" :to="article._path" class="home-article">
            <CaseCover v-if="article.cover_image_url" :src="article.cover_image_url" :title="article.title || '游戏文章'" compact />
            <div>
              <span class="home-article-kicker"><ArticleFeaturedBadge :featured="article.featured" /><time>{{ article.republished_at || article.published_at || article.created_at }}</time></span>
              <h3>{{ article.title }}</h3>
              <p>{{ article.description }}</p>
            </div>
          </NuxtLink>
          <p v-if="!articles?.length">新的游戏文章正在整理中。</p>
        </div>
      </div>
    </section>
    <div class="page-shell">
      <nav class="home-editions" aria-label="更多栏目">
        <NuxtLink to="/weekly">游戏周刊 <ArrowRight :size="18" /></NuxtLink>
        <NuxtLink to="/timeline">大作时间轴 <ArrowRight :size="18" /></NuxtLink>
      </nav>
      <StatusStrip :status="status" />
    </div>
  </div>
  <div v-else class="empty-page"><h1>第一期正在生成。</h1></div>
</template>

<script setup lang="ts">
import { ArrowRight, ArrowUpRight } from "lucide-vue-next"
import { distinctPastStars } from "~/utils/distinctPastStars"
import { selectHomeArticles } from "~/utils/homeArticles"
import type { DailyIssue } from "~/types/public"
useSeoMeta({ title: "游戏信号", description: "两分钟读懂今日之星，发现值得玩的游戏，深入阅读背后的设计与发行。" })
const { data: manifest } = await useManifest()
const { data: status } = await useStatus()
const latest = manifest.value?.latest_issue
const issue = ref<DailyIssue | null>(null)
if (latest) issue.value = await loadPublicJson<DailyIssue>(`/data/issues/${latest}.json`)
const starSignal = computed(() => issue.value?.star_signal || issue.value?.main_signal)
const { data: recentIssues } = await useAsyncData("home-recent-stars", async () => {
  const past = await Promise.all((manifest.value?.issues || []).filter(date => date !== latest).map(date => loadPublicJson<DailyIssue>(`/data/issues/${date}.json`)))
  return distinctPastStars(past, issue.value, 3)
})
const { data: articles } = await useAsyncData("home-articles", async () => selectHomeArticles(await queryContent("/articles").find()))
</script>

<style src="~/assets/css/home-spread.css"></style>
