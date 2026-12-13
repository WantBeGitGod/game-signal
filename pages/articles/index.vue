<template>
  <div class="article-shelf">
    <EditionBand tone="gold">
      <template #heading><h1>游戏<span class="cut">文章</span></h1></template>
      <template #tools>
        <div class="edition-options">
          <button :aria-pressed="!featured" @click="query.set({ view: undefined })">全部 {{ articles?.length }}</button>
          <button data-article-feature-filter :aria-pressed="featured" @click="query.set({ view: 'featured' })">精选 {{ picks.length }}</button>
        </div>
      </template>
      <NuxtLink v-if="lead" :to="lead._path" class="edition-lead">
        <CaseCover :src="lead.cover_image_url" :title="lead.title || '游戏文章'" compact priority />
        <div>
          <div class="edition-meta"><time>{{ lead.date }}</time> <ArticleFeaturedBadge :featured="lead.featured" /></div>
          <PrintTitle :title="lead.title || '游戏文章'" tag="h2" />
          <p v-if="lead.description">{{ lead.description }}</p>
          <span class="edition-read">阅读文章 <ArrowUpRight :size="18" /></span>
        </div>
      </NuxtLink>
    </EditionBand>
    <div class="page-shell">
      <div class="index-rule"><h2>{{ featured ? '精选目录' : '文章目录' }}</h2><span aria-live="polite">共 {{ visible.length }} 篇</span></div>
      <p v-if="!visible.length" class="empty-state">{{ featured ? '暂无精选文章' : '暂无文章' }}</p>
      <NuxtLink v-for="item in visible.slice(1)" :key="item._path" :to="item._path" class="index-row article-entry">
        <CaseCover :src="item.cover_image_url" :title="item.title || '游戏文章'" compact />
        <div>
          <div class="edition-meta"><time>{{ item.date }}</time> <ArticleFeaturedBadge :featured="item.featured" /></div>
          <h3>{{ item.title }}</h3>
          <p v-if="item.description">{{ item.description }}</p>
        </div>
        <ArrowUpRight aria-hidden="true" />
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ArrowUpRight } from "lucide-vue-next"
import { filterArticles } from "~/utils/homeArticles"
useEditionSeo({ title: "游戏文章", description: "从玩家体验出发，追踪游戏设计、市场表现与发行选择。" })
const { data: articles } = await useArticleIndex()
const query = useEditionQuery()
const featured = computed(() => query.get("view") === "featured")
const picks = computed(() => filterArticles(articles.value || [], true))
const visible = computed(() => featured.value ? picks.value : articles.value || [])
const lead = computed(() => visible.value[0])
</script>
