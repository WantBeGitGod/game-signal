<template>
  <section class="daily-cover" :class="{ 'home-poster': home }">
    <div class="cover-spread">
      <header class="daily-dateline"><strong><Star :size="18" fill="currentColor" aria-hidden="true" />今日之星</strong><time :datetime="issue.date">{{ issue.date }}</time></header>
      <div class="daily-lead">
        <figure v-if="art && !mainCoverFailed" class="lead-art">
          <img ref="coverImage" :src="art" :alt="displayGameName(starSignal.game)" fetchpriority="high" @error="mainCoverFailed = true" />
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
              <span>规则评分</span>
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
<style scoped>
/* This cover is the homepage edition. Issue detail pages share the content template. */
.home-poster {
  background: var(--paper);
  color: var(--ink);
  overflow: clip;
}
.home-poster::before {
  background: var(--red);
  clip-path: polygon(79% 0, 100% 0, 100% 100%, 53% 100%);
}
.home-poster .cover-spread {
  display: grid;
  grid-template-columns: minmax(0, .92fr) minmax(0, 1.08fr);
  gap: 24px clamp(30px, 5vw, 80px);
  padding-block: clamp(36px, 4vw, 68px) clamp(30px, 3.8vw, 60px);
}
.home-poster .daily-lead { display: contents; }
.home-poster .daily-dateline {
  grid-area: 1 / 1;
  justify-content: start;
  gap: 18px;
  margin: 0;
}
.home-poster .daily-dateline::after { content: none; }
.home-poster .daily-dateline strong {
  padding: 4px 12px;
  color: var(--paper);
  background: var(--ink);
  line-height: 1.25;
  transform: rotate(-6deg);
}
.home-poster .daily-dateline time { color: var(--ink); }
.home-poster .lead-art {
  position: relative;
  grid-area: 1 / 2 / span 2;
  margin-inline: 1%;
  transform: rotate(-6deg);
}
.home-poster .daily-cover-copy { grid-area: 2 / 1; }
.home-poster .daily-cover-copy:only-child { grid-column: 1 / -1; max-width: min(52%, 68ch); }
.home-poster .cover-kicker :deep(.signal-tag) { color: var(--muted); }
.home-poster h1 {
  font-size: clamp(40px, 4.2vw, 66px);
  line-height: 1;
  text-wrap: balance;
  margin-block: 8px 16px;
}
.home-poster .cover-deck { max-width: 34em; margin-left: clamp(12px, 1.5vw, 26px); }
.home-poster .cover-metrics {
  width: fit-content;
  gap: 12px clamp(16px, 2vw, 32px);
  margin-left: clamp(12px, 1.5vw, 26px);
  border-color: var(--ink);
}
.home-poster .cover-metrics span { color: var(--muted); }
.home-poster .cover-metrics > div:first-child strong { color: var(--red); }
@media (max-width: 720px) {
  .home-poster::before { content: none; }
  .home-poster .cover-spread { grid-template-columns: minmax(0,1fr); gap: 22px; padding-block: 22px; }
  .home-poster .daily-dateline { justify-content: space-between; }
  .home-poster .lead-art {
    grid-area: 2 / 1;
    isolation: isolate;
    width: 94%;
    margin: 8px auto;
    transform: rotate(-4deg);
  }
  .home-poster .lead-art::before {
    content: "";
    position: absolute;
    inset: -6% -15% -7% 37%;
    background: var(--red);
    clip-path: polygon(22% 0, 100% 0, 100% 100%, 0 100%);
    z-index: -1;
  }
  .home-poster .daily-cover-copy { grid-area: auto / 1; }
  .home-poster .daily-cover-copy:only-child { max-width: none; }
  .home-poster h1 { font-size: var(--title); }
  .home-poster .cover-deck, .home-poster .cover-metrics { margin-left: 0; }
}
</style>
