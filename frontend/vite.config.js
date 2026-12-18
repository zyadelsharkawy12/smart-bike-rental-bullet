// vite.config.js
// Smart Bike Rental App – Milestone 4 – US-021 PWA manifest & service worker
//
// NOTE: if the project's existing vite.config.js already has other settings
// (for example server.proxy for /api), keep them and only add the VitePWA(...)
// block to the plugins array.

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),

    VitePWA({
      // Update the service worker automatically when a new version is deployed
      registerType: 'autoUpdate',
      // Plugin adds the service-worker registration script to index.html for us
      injectRegister: 'auto',
      // Icons are already precached by globPatterns below
      includeManifestIcons: false,

      // ---------------------------------------------------------------
      // 1. WEB APP MANIFEST (name, colors, display mode, icons)
      // ---------------------------------------------------------------
      manifest: {
        name: 'Smart Bike Rental',
        short_name: 'SmartBike',
        description: 'Rent bikes between GIU campus and the Monorail station.',
        start_url: '/',
        scope: '/',
        display: 'standalone',          // opens like a native app (no browser bar)
        orientation: 'portrait',
        theme_color: '#B8812A',         // team Gold
        background_color: '#F7F5F0',    // team Surface (splash screen)
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },

      // ---------------------------------------------------------------
      // 2. SERVICE WORKER (Workbox) + CACHING RULES
      // ---------------------------------------------------------------
      workbox: {
        // Precache the app files: HTML (incl. offline.html), CSS, JavaScript, icons
        globPatterns: ['**/*.{html,css,js,png,svg,ico}'],

        // App pages (the routes in App.jsx) always open from the saved app shell,
        // online or offline, so "tick Offline + reload" still shows the app
        // (Milestone 4 brief, section 8, step 3).
        navigateFallback: 'index.html',
        navigateFallbackAllowlist: [
          /^\/$/,
          /^\/(login|register|stations|bikes|unlock|ride|ride-summary|history|profile|report|admin)(\/.*)?$/,
        ],

        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,

        runtimeCaching: [
          // A) Any other page (not an app route): network first; if offline and
          //    the page can't be loaded, show offline.html (Prompt 3).
          {
            urlPattern: ({ request }) => request.mode === 'navigate',
            handler: 'NetworkFirst',
            options: {
              cacheName: 'pages',
              networkTimeoutSeconds: 3,
              precacheFallback: { fallbackURL: 'offline.html' },
            },
          },

          // B) API data (GET only): stations, bikes, my profile, my ride history.
          //    NetworkFirst = fresh data when online, last saved copy when offline.
          //    (Milestone 4 brief, Prompt 2 and Figure 10)
          //    Live endpoints (/lock-status, /location) are NOT cached.
          {
            urlPattern: ({ url }) =>
              /^\/api\/(stations|bikes|users\/me|rentals\/history)\/?$/.test(url.pathname),
            method: 'GET',
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-get',
              networkTimeoutSeconds: 5,
              expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 }, // 1 day
              cacheableResponse: { statuses: [200] },
            },
          },

          // C) OpenStreetMap tiles for the ride map: show the saved tile at once,
          //    refresh it in the background.
          {
            urlPattern: ({ url }) => url.hostname.endsWith('tile.openstreetmap.org'),
            method: 'GET',
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'map-tiles',
              expiration: { maxEntries: 300, maxAgeSeconds: 60 * 60 * 24 * 7 }, // 7 days
              cacheableResponse: { statuses: [0, 200] },
            },
          },

          // D) Never cache POST, PATCH, DELETE (or PUT): unlock, end ride, reports and
          //    admin actions always go straight to the network.
          { urlPattern: ({ url }) => url.pathname.startsWith('/api/'), method: 'POST',   handler: 'NetworkOnly' },
          { urlPattern: ({ url }) => url.pathname.startsWith('/api/'), method: 'PATCH',  handler: 'NetworkOnly' },
          { urlPattern: ({ url }) => url.pathname.startsWith('/api/'), method: 'DELETE', handler: 'NetworkOnly' },
          { urlPattern: ({ url }) => url.pathname.startsWith('/api/'), method: 'PUT',    handler: 'NetworkOnly' },
        ],
      },

      // The service worker runs only in the production build.
      // Test with: npm run build  then  npm run preview
      devOptions: { enabled: false },
    }),
  ],
});
