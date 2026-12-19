<template>
  <section id="home-news" class="home-news print-news" aria-labelledby="home-news-title">
    <div class="page-shell news-desk">
      <header class="news-desk-heading">
        <h2 id="home-news-title"><span>游戏</span><span>资讯</span></h2>
        <NuxtLink :to="picks.length ? '/news' : '/news?view=history'">
          {{ picks.length ? '近期动态' : '历史资讯' }} <ArrowUpRight :size="16" />
        </NuxtLink>
      </header>
      <div v-if="picks.length" class="desk-stories">
        <article v-for="event in picks" :id="`event-${event.id}`" :key="event.id" class="desk-story">
          <div class="desk-meta">
            <span>{{ newsKinds[event.kind] || '游戏动态' }}</span>
            <time :datetime="newsTime(event)">{{ newsTimestamp(newsTime(event)) }}</time>
            <span v-if="isFeatured(event)">精选</span>
            <span v-if="newsStatus(event) !== '新收录'">{{ newsStatus(event) }}</span>
          </div>
          <h3><NuxtLink :to="`/news/${event.id}`">{{ event.title }}</NuxtLink></h3>
          <details class="desk-details">
            <summary>摘要与来源（{{ event.sources.length }}）</summary>
            <p>{{ event.summary }}</p>
            <p v-if="isFeatured(event)"><strong>编辑推荐</strong> {{ event.recommendation }}</p>
            <div v-if="event.topics.length" class="news-topics">
              <NuxtLink v-for="topic in event.topics" :key="topic" :to="{ path: '/news', query: { topic } }">{{ topic }}</NuxtLink>
            </div>
            <a v-for="source in event.sources" :key="source.url" class="desk-source" :href="source.url" target="_blank" rel="noopener noreferrer">{{ source.title }} <ArrowUpRight :size="14" /></a>
          </details>
        </article>
      </div>
      <p v-else class="desk-empty">近十五天暂无新报道。</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ArrowUpRight } from 'lucide-vue-next'
import { homeNews, isFeatured, newsKinds, newsStatus, newsTime, newsTimestamp } from '~/utils/newsFeed'

const newsNow = useNewsNow()
const { data } = await useAsyncData("home-news", async () => {
  const { events } = await readNewsFeed()
  // Keep all recent items so older featured stories can expire after hydration.
  return homeNews(events, events.length, newsNow.value)
})
const picks = computed(() => homeNews(data.value || [], 3, newsNow.value))
</script>
