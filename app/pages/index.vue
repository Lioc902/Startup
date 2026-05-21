<template>
  <div class="min-h-screen bg-bg-main flex items-center justify-center">
    <NuxtLoadingIndicator color="#5DD62C" />
    <div class="text-center">
      <div class="w-16 h-16 rounded-2xl bg-gradient-neon flex items-center justify-center mx-auto mb-4 shadow-neon-lg animate-pulse-neon">
        <span class="text-bg-main font-black text-2xl">O</span>
      </div>
      <p class="text-text-secondary text-sm">Redirecionando...</p>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default' })

const user = useSupabaseUser()

watchEffect(() => {
  if (user.value) {
    navigateTo('/dashboard')
  } else {
    navigateTo('/auth/login')
  }
})
</script>
