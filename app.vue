<template>
  <div>
    <SiteHeader />
    <main>
      <NuxtPage />
    </main>
    <SiteFooter />
  </div>
</template>

<script setup lang="ts">
const config = useRuntimeConfig()
const preview = computed(() => String(config.public.preview) !== "false")

useHead(() => ({
  meta: preview.value ? [{ name: "robots", content: "noindex,nofollow" }] : []
}))
</script>
