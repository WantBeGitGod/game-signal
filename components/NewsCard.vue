<template>
  <article :id="`event-${event.id}`" class="news-card" :class="{ 'is-featured': isFeatured(event) }">
    <div class="news-meta"><span class="news-category">{{ newsKinds[event.kind] || '游戏动态' }}</span><span v-if="isFeatured(event)" class="news-pick"><Star :size="12" /> 精选</span><span v-if="newsStatus(event) !== '新收录'" class="news-change">{{ newsStatus(event) }}</span><time :datetime="newsTime(event)">{{ newsStatus(event) === '新收录' ? '报道 ' : '进展 ' }}{{ newsTimestamp(newsTime(event)) }}</time></div>
    <h2><NuxtLink :to="`/news/${event.id}`">{{ event.title }}</NuxtLink></h2>
    <p class="news-summary">{{ event.summary }}</p>
    <p v-if="isFeatured(event)" class="news-recommendation"><span>编辑推荐</span>{{ event.recommendation }}</p>
    <div class="news-footer"><div class="news-topics"><NuxtLink v-for="topic in event.topics" :key="topic" :to="{ path: '/news', query: { topic, ...(view && view !== 'all' ? { view } : {}), ...(category ? { category } : {}) } }">{{ topic }}</NuxtLink></div><NuxtLink class="news-read" :to="`/news/${event.id}`">{{ event.sources.length }} 篇来源 · 阅读事件 <ArrowUpRight :size="16" /></NuxtLink></div>
    <details class="news-evidence"><summary>快速查看来源 <ChevronDown :size="14" /></summary><a v-for="source in event.sources" :key="source.url" :href="source.url" target="_blank" rel="noopener noreferrer">{{ source.title }} <ArrowUpRight :size="13" /></a></details>
  </article>
</template>
<script setup lang="ts">
import { ArrowUpRight, ChevronDown, Star } from 'lucide-vue-next'
import type { NewsEvent } from '~/types/news'
import { isFeatured, newsKinds, newsStatus, newsTime, newsTimestamp } from '~/utils/newsFeed'
defineProps<{ event: NewsEvent; featured?: boolean; view?: string; category?: string }>()
</script>
