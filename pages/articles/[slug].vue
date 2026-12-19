<template>
  <div v-if="doc" class="case-article">
    <EditionBand tone="gold">
      <template #heading><NuxtLink to="/articles" class="cut">← 游戏文章</NuxtLink></template>
      <template #tools><ArticleFeaturedBadge :featured="doc.featured" /><time class="edition-meta">{{ date }}</time></template>
      <div class="edition-lead">
        <PrintTitle tag="h1" :title="doc.title || '游戏文章'" />
        <CaseCover :src="doc.cover_image_url" :title="doc.title || '游戏文章'" compact priority />
      </div>
    </EditionBand>
    <div class="page-shell reading-columns">
      <article>
        <p v-if="doc.featured && doc.featured_reason" class="selection-note">{{ doc.featured_reason }}</p>
        <ContentRenderer :value="readingCopy" class="prose case-prose" />
      </article>
      <aside v-if="entry" class="related-reading">
        <h2>{{ displayGameName(entry.game) }}</h2>
        <NuxtLink :to="'/games/' + entry.game.slug">游戏档案 <ArrowUpRight :size="17" /></NuxtLink>
        <NuxtLink v-for="day in entry.star_dates" :key="day" :to="'/issues/' + day">{{ day }} 摘星记录 <ArrowUpRight :size="17" /></NuxtLink>
        <NuxtLink v-for="team in teams" :key="team._path" :to="team._path">团队档案 · {{ team.title }} <ArrowUpRight :size="17" /></NuxtLink>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ArrowUpRight } from "lucide-vue-next"
const slug = String(useRoute().params.slug)
const { data: doc } = await useAsyncData("article-" + slug, () => queryContent("/articles/" + slug).findOne())
if (!doc.value || doc.value.status !== "published") throw createError({ statusCode: 404, statusMessage: "Article not found" })
const source = doc.value
const date = String(source.republished_at || source.published_at || source.created_at || "").slice(0,10)
// Some earlier articles start with a section. Only move an existing leading H1.
const body = source.body
const readingCopy = body?.children[0]?.tag === "h1"
  ? { ...source, body: { ...body, children: body.children.slice(1) } }
  : source
const { data: family } = await useFamily("article-" + slug, item => item.article_slugs.includes(slug))
const entry = family.value?.entry
const { data: teams } = await useRelatedTeams(source.company_slugs || [])
useEditionSeo({ title: source.title, description: source.description || source.title, ogType: "article", ogImage: source.cover_image_url || undefined })
</script>
