<template>
  <div class="page-shell news-page">
    <header class="news-front" :class="{ compact: !deskPick }">
      <div class="news-nameplate"><h1>游戏资讯</h1><span class="news-transmitter" aria-hidden="true" /></div>
      <NuxtLink v-if="deskPick" :id="`event-${deskPick.id}`" :to="`/news/${deskPick.id}`" class="desk-pick">
        <span>近期头条 · {{ newsTimestamp(newsTime(deskPick)) }}</span>
        <h2>{{ deskPick.title }}</h2>
        <p>{{ deskPick.summary }}</p>
        <ArrowUpRight :size="22" aria-hidden="true" />
      </NuxtLink>
    </header>
    <div class="news-layout"><div class="news-main">
      <nav class="news-tabs" aria-label="资讯范围"><button v-for="tab in tabs" :key="tab.value" :aria-pressed="view === tab.value" @click="view = tab.value">{{ tab.label }}<small>{{ counts[tab.value] }}</small></button></nav>
      <p class="news-scope">{{ scopeNote }}</p>
      <div class="news-filters"><label class="news-search"><Search :size="17" /><input v-model="search" type="search" placeholder="搜索游戏、厂商或事件" aria-label="搜索资讯"></label></div>
      <label class="mobile-category">资讯类型 <select v-model="category"><option value="">全部类型</option><option v-for="item in categoryChoices" :key="item.value" :value="item.value">{{ item.label }}（{{ item.count }}）</option></select></label>
      <div v-if="hasFilters" class="news-active"><span>{{ activeLabels ? `${activeLabels} · ` : '' }}找到 {{ filtered.length }} 件事</span><button @click="clearFilters">清除筛选 <X :size="13" /></button></div>
      <div v-if="groups.length"><section v-for="group in groups" :key="group.day" class="news-day"><div class="news-day-heading"><h2>{{ group.day.replaceAll('-', ' / ') }}</h2><span>{{ group.items.length }} 件事</span></div><NewsCard v-for="event in group.items" :key="event.id" :event="event" :view="view" :category="category" /></section></div>
      <div v-else-if="!deskPick" class="news-empty"><Radio :size="30" /><h2>{{ view === 'featured' && !hasFilters ? '暂无精选' : '暂时没有匹配的资讯' }}</h2><p>{{ view === 'featured' && !hasFilters ? '有依据、有影响的消息才进入精选，不凑数量。' : hasFilters ? '试试其他关键词或主题。' : view === 'history' ? '超过十五天的已发布消息会保留在这里。' : '近十五天没有匹配的消息，可以回看历史资讯。' }}</p><button @click="view = view === 'all' ? 'history' : 'all'; clearFilters()">{{ view === 'all' ? '浏览历史资讯' : '查看近期动态' }} <ArrowUpRight :size="15" /></button></div>
      <button v-if="visible.length < stories.length" class="news-more" @click="limit += 20">继续阅读 <span>{{ stories.length - visible.length }} 件</span></button>
      <p v-if="data?.generated_at" class="news-updated">页面资料整理于 {{ newsTimestamp(data.generated_at) }} · UTC+8</p>
    </div><aside class="news-sidebar"><section><h2>按资讯类型</h2><div class="news-category-list"><button :aria-pressed="!category" @click="category = ''"><span>全部类型</span><small>{{ scopedEvents.length }}</small></button><button v-for="item in categoryChoices" :key="item.value" :aria-pressed="category === item.value" @click="category = item.value"><span>{{ item.label }}</span><small>{{ item.count }}</small></button></div></section><section class="news-reading-note"><h2>收录范围</h2><p>近期动态展示近十五天的消息，较早的内容可在历史资讯中回看；精选不设时间限制。消息按原始报道或实质进展排序，转载不刷新时间。精选关注重要厂商变动、全球展会与发布会；更新公告和单家评分作为普通资讯。定档、延期或取消发售会影响玩家购买或游玩安排时，我们会报道具体变化。仅公布日期的消息不单独收录。</p></section><NuxtLink to="/articles" class="news-deeper">阅读游戏文章 <ArrowUpRight :size="19" /><small>游戏设计与发行观察</small></NuxtLink></aside></div>
  </div>
</template>
<script setup lang="ts">
import { ArrowUpRight, Radio, Search, X } from 'lucide-vue-next'
import { groupNews, newsCategories, newsTime, newsTimestamp, selectNews } from '~/utils/newsFeed'
useEditionSeo({ title: '游戏资讯', description: '按事件阅读游戏新闻、重点精选、后续进展与原始来源。' })
const { data } = await useNews()
const route = useRoute(), router = useRouter()
const scalar = (key: string) => typeof route.query[key] === 'string' ? route.query[key] as string : ''
const readCategory = () => newsCategories.some(c => c.value === scalar('category')) ? scalar('category') : ''
const view = ref(scalar('view') || 'all'), search = ref(scalar('q')), topic = ref(scalar('topic')), limit = ref(20)
const category = ref(readCategory())
const tabs = [{ value: 'all', label: '近期动态' }, { value: 'featured', label: '精选' }, { value: 'history', label: '历史资讯' }]
const newsNow = useNewsNow()
const deskPick = computed(() => view.value === 'all' && !hasFilters.value ? scopedEvents.value[0] : undefined)
const scopedEvents = computed(() => selectNews(data.value?.events || [], { view: view.value, now: newsNow.value }))
const counts = computed(() => Object.fromEntries(tabs.map(t => [t.value, selectNews(data.value?.events || [], { view: t.value, now: newsNow.value }).length])))
const categoryChoices = computed(() => newsCategories.map(c => ({ ...c, count: selectNews(scopedEvents.value, { view: view.value, category: c.value, now: newsNow.value }).length })))
const activeLabels = computed(() => [newsCategories.find(c => c.value === category.value)?.label, topic.value].filter(Boolean).join(' · '))
const scopeNote = computed(() => view.value === 'featured' ? '值得持续关注的精选，不限报道时间。' : view.value === 'history' ? '回看超过十五天的已发布资讯。' : '近十五天的消息，按原始报道或实质进展排序。')
const hasFilters = computed(() => Boolean(search.value || topic.value || category.value))
const filtered = computed(() => selectNews(scopedEvents.value, { view: view.value, search: search.value, topic: topic.value, category: category.value, now: newsNow.value }))
const stories = computed(() => filtered.value.filter(event => event.id !== deskPick.value?.id))
const visible = computed(() => stories.value.slice(0, limit.value))
const groups = computed(() => groupNews(visible.value))
function clearFilters() { search.value = ''; topic.value = ''; category.value = '' }
watch([view, search, topic, category], () => {
  limit.value = 20
  const query: Record<string, string> = {}
  for (const [key, value] of Object.entries({ view: view.value === 'all' ? '' : view.value, q: search.value, topic: topic.value, category: category.value })) if (value) query[key] = value
  void router.replace({ query })
})
watch(() => route.query, () => {
  view.value = scalar('view') || 'all'; search.value = scalar('q'); topic.value = scalar('topic'); category.value = readCategory()
})
</script>
