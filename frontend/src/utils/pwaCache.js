// src/utils/pwaCache.js
// US-021 PWA: remove the user's saved API data (profile, ride history, stations, bikes)
// from the service-worker cache, so the next person on the same phone cannot see it.
// Called on login, logout and automatic logout (expired token).
// 'api-get' is the cache name set in vite.config.js (runtimeCaching rule B).

export function clearUserCache() {
  if (typeof window !== 'undefined' && 'caches' in window) {
    caches.delete('api-get').catch(() => {});
  }
}
