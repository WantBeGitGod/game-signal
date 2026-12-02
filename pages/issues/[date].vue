<template>
  <div v-if="issue">
    <DailyCover :issue="issue" />
    <div class="page-shell">
      <section id="main-signal" class="issue-body">
        <div class="section-heading">
          <div>
            <h2>今日之星</h2>
          </div>
          <span class="data-note">规则评分 {{ starSignal.score.toFixed(1) }}</span>
        </div>
        <SignalCard :signal="starSignal" />
        <PlatformAttention v-if="starSignal.platform_attention" :attention="starSignal.platform_attention" />
        <DailyStarQuickTake v-if="starSignal.quick_take" :brief="starSignal.quick_take" :selection-note="starSignal.selection_note" :selection-context="starSignal.selection_context" />
        <CommunityNotes :issue-date="issue.date" :appid="starSignal.game.appid" />
      </section>
      <aside class="source-note">
        <Database :size="20" />
        <p>公开日更只保留一个今日之星。候选池进入私有编辑包和周刊复选，只有入选游戏才会获得完整 Article。</p>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Database } from "lucide-vue-next"

const route = useRoute()
const { data: issue } = await useIssue(String(route.params.date))
if (!issue.value) throw createError({ statusCode: 404, statusMessage: "Issue not found" })
useSeoMeta({ title: issue.value.title, description: issue.value.summary })
const starSignal = computed(() => issue.value!.star_signal || issue.value!.main_signal)
</script>
