<template>
  <article class="daily-quick-take">
    <h2>游戏速读</h2>

    <div class="daily-quick-intro">
      <p v-if="!positioningShown">{{ brief.positioning }}</p>
      <p>{{ brief.reference_frame }}</p>
    </div>

    <section class="daily-loop">
      <h3 class="daily-quick-label">你会反复做什么</h3>
      <ol>
        <li v-for="step in brief.core_loop" :key="step">
          <p>{{ step }}</p>
        </li>
      </ol>
    </section>

    <div class="daily-fit-grid">
      <section>
        <h3 class="daily-quick-label">适合谁</h3>
        <p>{{ brief.for_players }}</p>
      </section>
      <section>
        <h3 class="daily-quick-label">可能不适合谁</h3>
        <p>{{ brief.not_for_players }}</p>
      </section>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { DailyStarQuickTake } from "~/types/public"

defineProps<{ brief: DailyStarQuickTake; positioningShown?: boolean }>()
</script>
