<template>
  <span class="signal-tag" :data-type="type" :data-secondary="secondary || undefined">{{ label }}</span>
</template>

<script setup lang="ts">
defineProps<{ label: string; type: string; secondary?: boolean }>()
</script>
