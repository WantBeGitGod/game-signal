<template>
  <div class="page-shell">
    <header class="page-intro">
      <h1>团队档案</h1>
      <p>从代表作品认识游戏背后的开发与发行团队。</p>
    </header>
    <div v-if="companies?.length" class="content-index">
      <NuxtLink v-for="item in companies" :key="item._path" :to="item._path" class="content-row">
        <div>
          <span>{{ item.role || "TEAM" }}</span>
          <h2>{{ item.title }}</h2>
          <p>{{ item.description }}</p>
        </div>
        <ArrowUpRight :size="22" />
      </NuxtLink>
    </div>
    <div v-else class="empty-state">
      <h2>暂无团队档案。</h2>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ArrowUpRight } from "lucide-vue-next"
useEditionSeo({ title: "团队档案" })
const { data: companies } = await useAsyncData("companies", () => queryContent("/companies").find())
</script>
