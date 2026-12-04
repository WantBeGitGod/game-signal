<template>
  <p class="access-notice">
    {{ labels[access || 'free'] || labels.free }}
    <span v-if="availableAt"> · 解锁时间 {{ availableAt }}</span>
  </p>
</template>

<script setup lang="ts">
defineProps<{ access?: string; availableAt?: string }>()
const labels: Record<string, string> = {
  free: '免费公开', members: '会员提前阅读', paid: '付费深度档案', embargo: '延迟公开'
}
</script>
