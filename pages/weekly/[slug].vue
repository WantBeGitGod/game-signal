<template>
  <div v-if="issue" class="page-shell weekly-page">
    <header class="weekly-hero">
      <div class="weekly-plate">
        <NuxtLink to="/weekly">游戏周刊</NuxtLink>
        <span class="plate-number" :aria-label="`第 ${issue.issue_number} 期`">{{ String(issue.issue_number).padStart(3, '0') }}</span>
        <time>{{ issue.week_start }} — {{ issue.week_end }}</time>
      </div>
      <div class="weekly-opening">
        <h1>{{ formatWeeklyTitle(issue.title) }}</h1>
        <p>{{ issue.summary }}</p>
        <p v-if="coverageNote" class="weekly-coverage-note">{{ coverageNote }}</p>
      </div>
    </header>

    <section class="weekly-deep-section">
      <div class="section-heading">
        <div><h2>本周重点游戏</h2></div>

      </div>
      <article v-for="signal in protagonists" :key="signal.rank" class="weekly-feature">
        <div class="feature-visual">
          <img v-if="signal.game.cover_image_url" :src="signal.game.cover_image_url" :alt="signal.game.name" loading="lazy" />

          <p>{{ formatWeeklyTitle(signal.game.name) }}</p>
        </div>
        <div class="feature-copy">
          <p class="eyebrow">综合 #{{ signal.rank }} · {{ signal.label }}</p>
          <h2>{{ formatWeeklyTitle(feature(signal)?.heading || signal.game.name) }}</h2>
          <div class="feature-stats">
            <span><strong>{{ rankCount(signal, 1) }}</strong> 次第一</span>
            <span><strong>{{ rankCount(signal, 2) }}</strong> 次第二</span>
            <span><strong>{{ metric(signal, "actual_star_count") }}</strong> 次摘星</span>
          </div>
          <template v-if="feature(signal)">
            <p v-for="paragraph in feature(signal)?.paragraphs" :key="paragraph" class="feature-paragraph">{{ paragraph }}</p>
          </template>
          <template v-else><p class="feature-paragraph">{{ signal.game.description }}</p><p class="feature-paragraph">{{ signal.selection_reason }}</p></template>
          <WeeklyTrajectory :issue="issue" :signal="signal" :label="signal.game.name" />
          <div class="feature-links">
            <NuxtLink v-if="articleFor(signal)" :to="`/articles/${articleFor(signal)}`">继续读这款游戏的文章 ↗</NuxtLink>
            <a v-if="signal.game.steam_url" :href="signal.game.steam_url" target="_blank" rel="noopener noreferrer">Steam 游戏介绍 ↗</a>
          </div>
          <details v-if="charts[signal.game.appid || '']" class="observation-detail">
            <summary>展开本期实际在线观测</summary>
            <WeeklyChart :chart="charts[signal.game.appid || '']" :label="signal.game.name" :window-start="issue.week_start" :window-end="issue.week_end" />
          </details>
        </div>
      </article>
      <p class="trajectory-key">日期格记录每日模型名次；★ 单独标记实际今日之星。— 表示当日未进前五，? 表示无已发布日榜记录。名次变化不等于在线人数变化。</p>
    </section>

    <section class="weekly-watch-section">
      <div class="section-heading">
        <div><h2>本周综合排名</h2></div>
      </div>
      <small class="swipe-note">左右滑动查看完整榜单</small>
      <div class="weekly-ranking-table" tabindex="0" role="table" aria-label="本周综合前五">
        <div class="weekly-ranking-row is-head" role="row">
          <span>综合</span><span>游戏</span><span>第一</span><span>第二</span><span>摘星</span><span>上榜天数</span><span>周积分</span>
        </div>
        <div v-for="signal in issue.signals" :key="signal.rank" class="weekly-ranking-row" role="row">
          <strong>#{{ signal.rank }}</strong><span>{{ formatWeeklyTitle(signal.game.name) }}</span>
          <span>{{ rankCount(signal, 1) }} 次</span><span>{{ rankCount(signal, 2) }} 次</span>
          <span>{{ metric(signal, "actual_star_count") }} 次</span><span>{{ metric(signal, "top_five_days") }} 天</span>
          <strong>{{ metric(signal, "weekly_score") }}</strong>
        </div>
      </div>
      <p class="trajectory-key">周积分 = 日榜第一至第五各计 5、4、3、2、1 分，每次摘星另加 3 分。第一、第二指模型名次；实际摘星单独统计。</p>
    </section>

    <section v-if="otherGames.length" class="weekly-deep-section">
      <div class="section-heading"><div><h2>其他上榜游戏</h2></div></div>
      <div class="weekly-notes">
        <article v-for="signal in otherGames" :key="signal.rank" class="weekly-note">
          <img v-if="signal.game.cover_image_url" :src="signal.game.cover_image_url" :alt="signal.game.name" loading="lazy" />
          <p class="eyebrow">综合 #{{ signal.rank }}</p>
          <h3>{{ formatWeeklyTitle(signal.game.name) }}</h3>
          <p>{{ issue.editorial?.notes[signal.game.appid || ''] || signal.selection_reason }}</p>
          <WeeklyTrajectory :issue="issue" :signal="signal" :label="signal.game.name" />
          <NuxtLink v-if="articleFor(signal)" :to="`/articles/${articleFor(signal)}`">阅读全文 ↗</NuxtLink>
          <details v-if="charts[signal.game.appid || '']" class="observation-detail">
            <summary>实际在线观测</summary>
            <WeeklyChart :chart="charts[signal.game.appid || '']" :label="signal.game.name" :window-start="issue.week_start" :window-end="issue.week_end" />
          </details>
        </article>
      </div>
    </section>
    <section v-if="issue.editorial?.next_watch.length" class="weekly-next">
      <h2>下一周，要验证什么</h2>
      <ol><li v-for="question in issue.editorial.next_watch" :key="question">{{ question }}</li></ol>
    </section>
  </div>
</template>

<script setup lang="ts">
import { formatWeeklyTitle } from "~/utils/titleTypography"
import type { ChartSeries, WeeklyIssue, WeeklySignal } from "~/types/public"
const route = useRoute()
const { data: issue } = await useWeeklyIssue(String(route.params.slug))
if (!issue.value) throw createError({ statusCode: 404, statusMessage: "Weekly issue not found" })
const { data: publishedArticles } = await useAsyncData("weekly-article-slugs", () => queryContent("/articles").only(["slug", "game_appid"]).find())
const protagonists = computed(() => issue.value!.signals.slice(0, 2))
const otherGames = computed(() => issue.value!.signals.slice(2))
const charts = reactive<Record<string, ChartSeries>>({})
for (const signal of issue.value.signals) {
  if (signal.chart_path && signal.game.appid) charts[signal.game.appid] = await loadPublicJson<ChartSeries>(signal.chart_path)
}
const coverageNote = computed(() => {
  const first = (issue.value as WeeklyIssue).signals[0]
  const covered = Number(first?.metrics.coverage_days || 0)
  const total = Number(first?.metrics.coverage_total_days || 0)
  return covered && total && covered !== total ? `历史日榜保留 ${covered}/${total} 天；缺失日期不补造。` : ""
})
useEditionSeo({ title: issue.value.title, description: issue.value.summary })
function feature(signal: WeeklySignal) { return issue.value?.editorial?.features[signal.game.appid || ""] }
function metric(signal: WeeklySignal, key: string) { return signal.metrics[key] ?? "—" }
function rankCount(signal: WeeklySignal, rank: number) {
  const key = rank === 1 ? "first_place_days" : "second_place_days"
  if (typeof signal.metrics[key] === "number") return signal.metrics[key]
  if (!Array.isArray(signal.metrics.daily_ranks)) return "—"
  return (signal.metrics.daily_ranks as Array<{ rank: number }>).filter(day => day.rank === rank).length
}
function articleFor(signal: WeeklySignal) {
  const articles = publishedArticles.value || []
  return articles.find(item => signal.article_slug && item.slug === signal.article_slug)?.slug
    || articles.find(item => signal.game.appid && String(item.game_appid) === signal.game.appid)?.slug
}
</script>
