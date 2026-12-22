<template>
  <section class="daily-cover" :class="{ 'home-poster': home }">
    <div class="cover-spread">
      <header class="daily-dateline"><strong><Star :size="18" fill="currentColor" aria-hidden="true" />今日之星</strong><DiscoveryLine v-if="home" /><time :datetime="issue.date">{{ issue.date }}</time></header>
      <div class="daily-lead">
        <figure v-if="!home || (art && !mainCoverFailed)" class="lead-art">
          <NuxtLink :to="home ? '/issues/' + issue.date : '/games/' + starSignal.game.slug">
            <img v-if="art && !mainCoverFailed" ref="coverImage" :src="art" :alt="displayGameName(starSignal.game)" fetchpriority="high" @error="mainCoverFailed = true" />
            <span v-else class="cover-lettering">{{ displayGameName(starSignal.game) }}<small>{{ starSignal.game.developer }}</small></span>
          </NuxtLink>
        </figure>
        <div class="daily-cover-copy">
          <div class="cover-kicker">
            <SignalTag :type="starSignal.type" :label="starSignal.label" />
            <SignalTag v-for="label in starSignal.secondary_labels || []" :key="label" :type="starSignal.type" :label="label" secondary />
          </div>
          <h1>{{ displayGameName(starSignal.game) }}</h1>
          <p class="cover-deck">{{ home && starSignal.quick_take ? starSignal.quick_take.positioning : starSignal.fact_summary }}</p>
          <div class="cover-metrics">
            <div>
              <span>{{ peakMetricLabel }}</span>
              <strong>{{ formatNumber(Number(starSignal.metrics.current_peak)) }}</strong>
            </div>
            <div>
              <span><NuxtLink to="/methodology" title="选星分用于选出今日之星，和玩家评价分开计算">选星分 ↗</NuxtLink></span>
              <strong>{{ starSignal.score.toFixed(1) }}</strong>
            </div>
            <div>
              <span>累计摘星</span>
              <strong>{{ starAppearanceLabel }}</strong>
            </div>
          </div>

          <NuxtLink v-if="!home" :to="`/issues/${issue.date}#main-signal`" class="command-link">
            查看数据与速读
            <ArrowUpRight :size="18" />
          </NuxtLink>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ArrowUpRight, Star } from "lucide-vue-next"
import type { DailyIssue } from "~/types/public"

const props = defineProps<{ issue: DailyIssue; home?: boolean }>()
const mainCoverFailed = ref(false)
const coverImage = ref<HTMLImageElement>()
onMounted(() => {
  // A prerendered image can fail before Vue attaches its error listener.
  if (coverImage.value?.complete && !coverImage.value.naturalWidth) mainCoverFailed.value = true
})
const starSignal = computed(() => props.issue.star_signal || props.issue.main_signal)
const art = computed(() => props.issue.hero_image ? publicAsset(props.issue.hero_image) : starSignal.value.game.cover_image_url)
watch(art, () => { mainCoverFailed.value = false })
const peakMetricLabel = computed(() => {
  const observationKind = starSignal.value.metrics.recovery_observation_kind
  if (observationKind === "players_now") return "归档时点在线"
  if (observationKind === "players_now_and_peak_24h") return "归档 24h 峰值"
  return "观察峰值"
})
const starAppearanceCount = computed(() => {
  const explicit = starSignal.value.star_appearance?.count
  const fallback = Number(starSignal.value.metrics.star_appearance_count || starSignal.value.metrics.total_star_count || 1)
  return Math.max(1, Number(explicit || fallback || 1))
})
const starAppearanceLabel = computed(() => `${starAppearanceCount.value} 次`)

function formatNumber(value: number) {
  return new Intl.NumberFormat("zh-CN").format(value || 0)
}

</script>
