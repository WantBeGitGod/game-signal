<template>
  <header class="site-header">
    <NuxtLink to="/" class="brand" aria-label="游戏信号首页">
      <img src="~/assets/images/signal-press.webp" alt="" class="brand-mark" width="74" height="74" />
      <img src="~/assets/images/masthead.svg" alt="游戏信号 GAME SIGNAL" class="brand-type" width="194" height="64" />
    </NuxtLink>
    <nav aria-label="主导航">
      <NuxtLink v-for="[path, label] in sections" :key="path" :to="path"
        :class="{ 'router-link-active': current === path }"
        :aria-current="current === path && route.path !== path ? 'location' : undefined">{{ label }}</NuxtLink>
    </nav>
  </header>
</template>

<script setup lang="ts">
const sections = [
  ["/find", "找游戏"], ["/news", "资讯"], ["/timeline", "时间轴"], ["/cases", "趋势档案"],
  ["/issues", "往日之星"], ["/articles", "文章"]
] as const
const route = useRoute()
const current = computed(() => route.path.startsWith("/games/") || route.path.startsWith("/weekly") ? "/cases" : "/" + route.path.split("/")[1])
</script>
