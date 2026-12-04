<template>
  <section class="home-news">
    <div class="section-heading"><h2>游戏资讯</h2><NuxtLink :to="picks.length ? '/news' : '/news?view=history'">{{ picks.length ? '近期动态' : '历史资讯' }} <ArrowUpRight :size="18" /></NuxtLink></div>
    <p v-if="!picks.length" class="news-scope">近十五天暂无新报道。</p>
    <div v-else class="home-news-grid"><NewsCard v-for="event in picks" :key="event.id" :event="event" /></div>
  </section>
</template>
<script setup lang="ts">
import { ArrowUpRight } from 'lucide-vue-next'
import { homeNews } from '~/utils/newsFeed'
const { data } = await useNews()
const newsNow = useNewsNow()
const picks = computed(() => homeNews(data.value?.events || [], 3, newsNow.value))
</script>
