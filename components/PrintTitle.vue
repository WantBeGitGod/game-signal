<template>
  <component :is="tag" class="print-title"><span v-if="parts.kicker" class="print-kicker">{{ parts.kicker }}<span class="sr-only">{{ parts.mark }}</span></span><span v-for="(phrase,i) in phrases" :key="i" class="print-phrase">{{ phrase }}</span></component>
</template>

<script setup lang="ts">
import { titleParts } from "~/utils/titleTypography"
const props = defineProps<{ title: string; tag: "h1" | "h2" }>()
const parts = computed(() => titleParts(props.title))
const phrases = computed(() => parts.value.headline.split(/(?<=[，。！？、])/u))
</script>
