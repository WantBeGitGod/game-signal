<template>
  <section v-if="attention.platforms.length" class="platform-attention" :class="{ compact }" aria-label="平台关注概况">
    <div class="attention-head">
      <div><span class="attention-overline">{{ attention.basis }}</span><h2>平台关注概况</h2></div>
      <span class="attention-time">采样 {{ formattedTime }}</span>
    </div>
    <p class="attention-note">近 {{ attention.window_days }} 天的搜索结果抽样；仅展示核对到本游戏的内容，不代表平台总量。</p>
    <div class="attention-platforms">
      <div v-for="platform in attention.platforms" :key="platform.id" class="attention-platform">
        <a :href="platform.search_url" target="_blank" rel="noopener noreferrer" class="attention-name">{{ names[platform.id] }} <ArrowUpRight :size="15" /></a>
        <div class="attention-measure"><strong>{{ platform.sampled_count }}</strong><span>条近期内容</span></div>
        <p v-if="platform.top_views !== null">样本最高播放约 {{ formatNumber(platform.top_views) }}</p>
        <p v-else>已查看 {{ platform.inspected_count }} 条搜索结果</p>
      </div>
    </div>
    <template v-if="!compact">
      <div v-for="platform in attention.platforms.filter(item => item.sources.length)" :key="`${platform.id}-sources`" class="attention-sources">
        <h3>{{ names[platform.id] }} · 内容链接</h3>
        <a v-for="source in platform.sources" :key="source.url" :href="source.url" target="_blank" rel="noopener noreferrer">{{ source.title }} <span>{{ source.published_on }} ↗</span></a>
      </div>
      <div v-for="controversy in attention.controversies" :key="controversy.theme" class="attention-controversy">
        <h3>部分样本讨论：{{ controversy.theme }}</h3><p>{{ controversy.summary }}</p>
        <a v-for="source in controversy.sources" :key="source.url" :href="source.url" target="_blank" rel="noopener noreferrer">{{ source.title }} ↗</a>
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
import { ArrowUpRight } from "lucide-vue-next"
import type { PlatformAttention } from "~/types/public"

const props = defineProps<{ attention: PlatformAttention; compact?: boolean }>()
const names: Record<PlatformAttention["platforms"][number]["id"], string> = { youtube: "YouTube", bilibili: "B 站" }
const formattedTime = computed(() => new Intl.DateTimeFormat("zh-CN", { timeZone: "Asia/Singapore", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(props.attention.sampled_at)))
const formatNumber = (value: number) => new Intl.NumberFormat("zh-CN", { notation: "compact", maximumFractionDigits: 1 }).format(value)
</script>
