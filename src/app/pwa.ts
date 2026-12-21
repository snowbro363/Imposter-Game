/** Register the offline service worker in production builds. Updates apply on the next visit. */
export function registerServiceWorker() {
  if (import.meta.env.DEV || import.meta.env.MODE === 'android' || !('serviceWorker' in navigator)) return
  void import('virtual:pwa-register').then(({ registerSW }) => registerSW({ immediate: true }))
}
