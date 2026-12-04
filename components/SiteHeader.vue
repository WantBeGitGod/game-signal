<template>
  <header class="site-header">
    <NuxtLink to="/" class="brand" aria-label="Game Signal 首页">
      <img src="~/assets/images/signal-press.webp" alt="" class="brand-mark" width="74" height="74" />
      <img src="~/assets/images/masthead.svg" alt="游戏信号 GAME SIGNAL" class="brand-type" width="194" height="64" />
    </NuxtLink>
    <nav aria-label="主导航">
      <NuxtLink to="/news">资讯</NuxtLink>
      <NuxtLink to="/timeline">时间轴</NuxtLink>
      <NuxtLink to="/weekly">周刊</NuxtLink>
      <NuxtLink to="/issues">往日之星</NuxtLink>
      <NuxtLink to="/articles">文章</NuxtLink>
      <NuxtLink to="/cases">游戏档案</NuxtLink>
      <NuxtLink to="/companies">团队</NuxtLink>
    </nav>
    <NuxtLink to="/author" class="icon-link" title="作者">
      <UserRound :size="18" />
      <span class="sr-only">作者</span>
    </NuxtLink>
  </header>
</template>

<script setup lang="ts">
import { UserRound } from "lucide-vue-next"
</script>
