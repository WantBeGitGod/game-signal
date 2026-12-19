<template>
  <div class="page-shell weekly-index">
    <header class="page-intro case-intro">
      <h1>游戏周刊</h1><NuxtLink class="text-link" to="/cases?view=week">查看每周追踪 →</NuxtLink>
      <p>回看每周榜单，看看哪些游戏连续上榜，哪些值得继续追踪。</p>
    </header>
    <div v-if="manifest?.issues.length" class="weekly-shelf">
      <NuxtLink v-for="issue in manifest.issues" :key="issue.slug" :to="`/weekly/${issue.slug}`" class="weekly-cover-card">
        <span class="weekly-folio"><span>第</span> <b>{{ String(issue.issue_number).padStart(3, "0") }}</b> <span>期</span></span>
        <div class="weekly-cover-heading">
          <h2>{{ formatWeeklyTitle(issue.title) }}</h2>
          <p>{{ issue.summary }}</p>
          <time>{{ issue.week_start }} — {{ issue.week_end }}</time>
        </div>
      </NuxtLink>
    </div>
    <div v-else class="empty-state">
      <h2>第一期周刊编辑包正在准备。</h2>
    </div>
  </div>
</template>

<script setup lang="ts">
import { formatWeeklyTitle } from "~/utils/titleTypography"
useEditionSeo({ title: "周刊" })
const { data: manifest } = await useWeeklyManifest()

</script>
