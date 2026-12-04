<template>
  <section id="home-news" class="home-news">
    <div class="section-heading"><h2>游戏资讯</h2><NuxtLink :to="picks.length ? '/news' : '/news?view=history'">{{ picks.length ? '近期动态' : '历史资讯' }} <ArrowUpRight :size="18" /></NuxtLink></div>
    <p v-if="!picks.length" class="news-scope">近十五天暂无新报道。</p>
    <div v-else class="news-spread" :class="{ 'single-story': picks.length === 1 }">
      <NewsCard class="lead-story" :event="picks[0]!" />
      <div v-if="picks.length > 1" class="following-stories">
        <NewsCard v-for="event in picks.slice(1)" :key="event.id" :event="event" />
      </div>
    </div>
  </section>
</template>
<script setup lang="ts">
import { ArrowUpRight } from 'lucide-vue-next'
import { homeNews } from '~/utils/newsFeed'
const { data } = await useNews()
const newsNow = useNewsNow()
const picks = computed(() => homeNews(data.value?.events || [], 3, newsNow.value))
</script>
