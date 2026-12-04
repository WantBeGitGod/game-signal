<template>
  <span class="timeline-plate" aria-hidden="true">
    <span class="type-poster">
      <b>{{ artwork?.english_name || title }}</b>
      <small v-if="artwork?.studio">{{ artwork.studio }}</small>
    </span>
    <img v-if="artwork?.image_url" ref="image" :key="artwork.image_url" :src="artwork.image_url" alt=""
      :loading="lead ? 'eager' : 'lazy'" :fetchpriority="lead ? 'high' : 'auto'"
      :style="{ objectPosition: artwork.image_position, objectFit: lead ? 'cover' : artwork.card_fit }"
      @load="showImage">
  </span>
</template>

<script setup lang="ts">
import type { TimelineArtwork } from '~/types/timeline'

defineProps<{ artwork?: TimelineArtwork; title: string; lead?: boolean }>()
const image = ref<HTMLImageElement>()
function showImage() {
  if (image.value?.naturalWidth) image.value.classList.add('loaded')
}
onMounted(showImage)
</script>
