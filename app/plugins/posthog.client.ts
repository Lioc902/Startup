import posthog from 'posthog-js'

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()

  if (config.public.posthogApiKey && config.public.posthogApiKey !== 'phc_placeholder') {
    posthog.init(config.public.posthogApiKey, {
      api_host: config.public.posthogHost || 'https://app.posthog.com',
      capture_pageview: false, // Manual control
      persistence: 'localStorage',
    })
  }

  const router = useRouter()
  router.afterEach((to) => {
    posthog.capture('$pageview', { path: to.fullPath })
  })

  return {
    provide: {
      posthog,
    },
  }
})
