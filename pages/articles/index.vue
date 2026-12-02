<template>
  <div class="page-shell case-index articles-index">
    <header class="page-intro case-intro">
      <h1>文章</h1>
      <p>玩法设计、玩家表现与发行观察。</p>
    </header>
    <div class="article-filters">
      <button type="button" :aria-pressed="featuredOnly" data-article-feature-filter @click="featuredOnly = !featuredOnly">只看精选</button>
      <span aria-live="polite">{{ visibleArticles.length }} 篇文章</span>
    </div>
    <div v-if="visibleArticles.length" class="content-index">
      <NuxtLink v-for="item in visibleArticles" :key="item._path" :to="item._path" class="content-row">
        <div class="content-row-copy">
          <div class="content-row-meta">
            <span>{{ item.republished_at || item.published_at || item.created_at || "研究中" }}</span>
            <ArticleFeaturedBadge :featured="item.featured" />
            <span class="mini-access-badge" :data-access="item.access || 'free'">{{ accessLabel(item.access) }}</span>
          </div>
          <h2>{{ item.title }}</h2>
          <p>{{ item.description }}</p>
        </div>
        <CaseCover :src="item.cover_image_url" :title="item.title || '未命名文章'" :appid="item.game_appid" compact />
        <ArrowUpRight class="content-row-arrow" :size="22" />
      </NuxtLink>
    </div>
    <p v-else class="article-empty">{{ featuredOnly ? "暂无精选文章" : "暂无文章" }}</p>
  </div>
</template>

<script setup lang="ts">
import { ArrowUpRight } from "lucide-vue-next"
import { filterArticles } from "~/utils/homeArticles"
useSeoMeta({ title: "文章" })
const { data: articles } = await useAsyncData("articles", () => queryContent("/articles").sort({ republished_at: -1, published_at: -1, created_at: -1 }).find())
const featuredOnly = ref(false)
const visibleArticles = computed(() => filterArticles(articles.value || [], featuredOnly.value))

function accessLabel(access?: string) {
  if (access === "members") return "会员提前看"
  if (access === "paid") return "深度档案"
  if (access === "embargo") return "延迟公开"
  return "免费"
}
</script>
