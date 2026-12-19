<template>
  <div>
    <EditionBand tone="stars">
      <template #heading><h1><span class="cut">往日</span>之星</h1></template>
      <template #tools>
        <label v-if="years.length > 1"><select aria-label="刊期年份" :value="year" @change="chooseYear(($event.target as HTMLSelectElement).value)">
          <option v-for="y in years" :key="y" :value="y">{{ y }} 年</option>
        </select></label>
        <span v-else>{{ year }} 年</span>
        <span class="edition-meta">共 {{ stars?.length || 0 }} 期</span>
      </template>
      <nav class="months" aria-label="刊期月份">
        <button v-for="m in months" :key="m" :aria-pressed="m === month" @click="query.set({ month: m })">{{ Number(m.slice(5)) }}月</button>
      </nav>
    </EditionBand>
    <div class="page-shell">
      <div class="index-rule"><h2>{{ month ? Number(month.slice(5)) + ' 月刊期' : '暂无刊期' }}</h2><span aria-live="polite">{{ visible.length }} 期</span></div>
      <NuxtLink v-for="(star,index) in visible" :key="star.date" :to="'/issues/' + star.date" class="index-row star-entry">
        <time :datetime="star.date">{{ star.date.slice(8) }}</time>
        <CaseCover :src="star.game.cover_image_url" :title="displayGameName(star.game)" compact :priority="index < 3" />
        <div><h3>{{ displayGameName(star.game) }}</h3><small>{{ star.label }}</small></div>
        <div class="entry-peak"><small>{{ star.unit }}</small><strong>{{ star.peak?.toLocaleString('zh-CN') ?? '—' }}</strong></div>
        <ArrowUpRight aria-hidden="true" />
      </NuxtLink>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ArrowUpRight } from "lucide-vue-next"
useEditionSeo({ title: "往日之星", description: "按月份回看游戏信号历期今日之星、Steam 在线峰值与摘星记录。" })
const { data: stars } = await useStarIndex()
const query = useEditionQuery()
const allMonths = computed(() => [...new Set(stars.value?.map(item => item.date.slice(0,7)))].sort().reverse())
const years = computed(() => [...new Set(allMonths.value.map(m => m.slice(0,4)))])
const month = computed(() => allMonths.value.find(m => m === query.get("month")) || allMonths.value[0] || "")
const year = computed(() => month.value.slice(0,4))
const months = computed(() => allMonths.value.filter(m => m.startsWith(year.value)))
const visible = computed(() => stars.value?.filter(item => item.date.startsWith(month.value)) || [])
function chooseYear(y: string) {
  query.set({ month: allMonths.value.find(m => m.startsWith(y)) })
}
</script>
