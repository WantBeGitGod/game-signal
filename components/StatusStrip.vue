<template>
  <p v-if="status" class="edition-status">
    <span>{{ status.is_delayed ? '采集延迟，最近采集' : '数据采集于' }} {{ status.latest_collection_at || '时间待确认' }}（UTC+8）</span>
    <span v-if="detailed">连续运行 {{ status.continuous_live_days }} 天</span>
    <NuxtLink v-else to="/methodology">选星方法</NuxtLink>
  </p>
</template>

<script setup lang="ts">
import type { PublicStatus } from "~/types/public"
defineProps<{ status?: PublicStatus | null; detailed?: boolean }>()
</script>
