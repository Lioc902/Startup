<template>
  <div class="min-h-screen bg-bg-main flex items-center justify-center">
    <div class="text-center">
      <LoaderIcon class="w-8 h-8 text-brand-neon animate-spin mx-auto mb-4" />
      <p class="text-text-secondary">Confirmando autenticação...</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { LoaderIcon } from 'lucide-vue-next'
definePageMeta({ layout: 'default' })
</script>
