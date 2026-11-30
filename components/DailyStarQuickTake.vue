<template>
  <article class="daily-quick-take">
    <h2>游戏速读</h2>

    <div class="daily-quick-intro" :class="{ 'intro-continued': positioningShown }">
      <p v-if="!positioningShown">{{ brief.positioning }}</p>
      <p>{{ brief.reference_frame }}</p>
    </div>

    <section class="daily-loop">
      <p class="daily-quick-label">你会反复做什么</p>
      <ol>
        <li v-for="step in brief.core_loop" :key="step">
          <p>{{ step }}</p>
        </li>
      </ol>
    </section>

    <div class="daily-fit-grid">
      <section>
        <p class="daily-quick-label">适合谁</p>
        <p>{{ brief.for_players }}</p>
      </section>
      <section>
        <p class="daily-quick-label">可能不适合谁</p>
        <p>{{ brief.not_for_players }}</p>
      </section>
    </div>

    <footer class="daily-star-reason">
      <p class="daily-quick-label">为什么今天摘星</p>
      <div>
        <p>{{ brief.star_reason }}</p>
        <p v-if="selectionNote" class="selection-note">{{ selectionNote }}</p>
        <details v-if="selectionContext" class="selection-detail">
          <summary>查看原评分第一名</summary>
          <div class="selection-leader">
            <p><strong>{{ selectionContext.leader.name }}</strong><span>{{ selectionContext.leader.score.toFixed(2) }} 分</span></p>
            <p>{{ selectionContext.leader.reason }}</p>
            <a v-if="selectionContext.leader.url" :href="selectionContext.leader.url" target="_blank" rel="noopener noreferrer">查看游戏 ↗</a>
          </div>
        </details>
      </div>
    </footer>
  </article>
</template>

<script setup lang="ts">
import type { DailyStarQuickTake, Signal } from "~/types/public"

defineProps<{ brief: DailyStarQuickTake; positioningShown?: boolean; selectionNote?: string; selectionContext?: Signal['selection_context'] }>()
</script>
