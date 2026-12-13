<template>
  <div v-if="issue">
    <DailyCover :issue="issue" />
    <div class="page-shell">
      <section id="main-signal" class="issue-body">
        <div class="section-heading">
          <div>
            <h2>今日之星</h2>
          </div>
          <span class="data-note">选星分 {{ starSignal.score.toFixed(1) }}</span>
        </div>
        <SignalCard :signal="starSignal" />
        <PlatformAttention v-if="starSignal.platform_attention" :attention="starSignal.platform_attention" />
        <DailyStarQuickTake v-if="starSignal.quick_take" :brief="starSignal.quick_take" />
        <CommunityNotes :issue-date="issue.date" :appid="starSignal.game.appid" />
      </section>
      <aside class="source-note">
        <Database :size="20" />
        <p>每日选出一款游戏。选星分衡量当天的市场信号，与游戏品质评分无关。<NuxtLink class="text-link" to="/methodology">查看评分方法</NuxtLink></p>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Database } from "lucide-vue-next"

const route = useRoute()
const { data: issue } = await useIssue(String(route.params.date))
if (!issue.value) throw createError({ statusCode: 404, statusMessage: "Issue not found" })
const starSignal = computed(() => issue.value!.star_signal || issue.value!.main_signal)
useEditionSeo({ title: displayGameName(starSignal.value.game) + " · " + issue.value.date + " 今日之星", description: starSignal.value.quick_take?.positioning || starSignal.value.fact_summary, ogImage: starSignal.value.game.cover_image_url })
</script>
