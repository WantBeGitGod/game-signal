<template>
  <header class="edition-band" :class="'edition-' + tone">
    <div class="page-shell">
      <div class="edition-line">
        <slot name="heading" />
        <span class="edition-rule" aria-hidden="true" />
        <slot name="tools" />
      </div>
      <slot />
    </div>
  </header>
</template>

<script setup lang="ts">
defineProps<{ tone: "gold" | "stars" | "ink" }>()
</script>
