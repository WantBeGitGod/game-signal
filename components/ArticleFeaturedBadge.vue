<template>
  <span v-if="featured === true" class="article-featured-badge"><Star :size="12" aria-hidden="true" /> 精选</span>
</template>

<script setup lang="ts">
import { Star } from "lucide-vue-next"
defineProps<{ featured?: boolean }>()
</script>
