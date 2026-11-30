<template>
  <section v-if="picks.length" class="home-news">
    <div class="section-heading"><h2>游戏资讯</h2><NuxtLink to="/news">近期动态 <ArrowUpRight :size="18" /></NuxtLink></div>
    <div class="home-news-grid"><NewsCard v-for="event in picks" :key="event.id" :event="event" /></div>
  </section>
</template>
<script setup lang="ts">
import { ArrowUpRight } from 'lucide-vue-next'
import { homeNews } from '~/utils/newsFeed'
const { data } = await useNews()
const newsNow = useNewsNow()
const picks = computed(() => homeNews(data.value?.events || [], 3, newsNow.value))
</script>
