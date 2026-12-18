# PWA & Offline Features – Setup and Test Guide

**Task:** US-021 – PWA manifest & service worker  
**Branch:** `feature/US-021-pwa-manifest-sw`  
**Owner:** Ahmed Mahmoud     (prepared and tested)
**Follows:** Milestone 4 brief, sections 2, 5.3, 7 and 8

## 1. Files in this branch (folder structure from brief section 5.3)

| File | What it does |
|---|---|
| `frontend/vite.config.js` | `vite-plugin-pwa`: manifest, service worker, caching rules |
| `frontend/public/offline.html` | Page shown when a page cannot be loaded offline |
| `frontend/public/icons/icon-192.png` | App icon 192×192 |
| `frontend/public/icons/icon-512.png` | App icon 512×512 (also the splash screen) |
| `frontend/public/icons/maskable-512.png` | Android adaptive icon (bike inside the safe zone) |
| `frontend/src/components/OfflineBanner.jsx` | "You are offline. Showing saved data." while offline |
| `frontend/src/components/InstallButton.jsx` | "Install app" button; hidden after install |
| `frontend/src/utils/pwaCache.js` | `clearUserCache()`: deletes saved API data on login/logout |
| `docs/PWA_SETUP.md` | This guide |
| `docs/copilot/US-021-copilot-session.png` | Copilot chat screenshot (brief 7.5) |

**Small edits to existing files (already done in this branch):**

| File | Change |
|---|---|
| `frontend/index.html` | Title "Smart Bike Rental", `theme-color` #B8812A, iPhone icon |
| `frontend/src/App.jsx` | `<OfflineBanner />` above the routes |
| `frontend/src/components/Navbar.jsx` | `<InstallButton />` next to Logout |
| `frontend/src/context/AuthContext.jsx` | `clearUserCache()` in `login()` (Seif's `logout()` already clears the cache) |
| `frontend/src/api/client.js` | `clearUserCache()` on automatic logout (401) |

## 2. Setup

Nothing extra is needed: `vite-plugin-pwa` is already in `frontend/package.json` (from US-020), and the components are already connected (see the table above).

## 3. Manifest (brief Prompt 1)

| Setting | Value |
|---|---|
| name / short_name | Smart Bike Rental / SmartBike |
| display | standalone |
| theme_color | #B8812A (Gold) |
| background_color | #F7F5F0 (Surface) |
| icons | 192×192, 512×512, maskable 512×512 |
| updates | `registerType: 'autoUpdate'` |

## 4. Caching rules (brief Prompt 2 and Figure 10)

| Request | Strategy | Why |
|---|---|---|
| App shell: HTML, CSS, JS, icons, offline.html | **Precache** | The app opens without internet |
| App pages (`/`, `/login`, `/stations`, `/history`, `/admin`...) | **App shell** (precached `index.html`) | "Tick Offline + reload" still shows the app (brief 8, step 3) |
| Any other page | NetworkFirst → **offline.html** | Offline fallback page (Prompt 3) |
| `GET /api/stations`, `/api/bikes`, `/api/users/me`, `/api/rentals/history` | **NetworkFirst** (1 day, max 50) | View the last saved data offline |
| OpenStreetMap tiles (ride map) | **StaleWhileRevalidate** (7 days, max 300) | Map shows saved tiles at once |
| `/bikes/:id/lock-status`, `/bikes/:id/location` | Not cached | Live lock and GPS data |
| **POST, PATCH, DELETE, PUT** | **NetworkOnly**, never cached | Unlock, end ride, reports and admin actions must reach the database |

## 5. What works online and offline (brief 7.6)

| Feature | Online | Offline |
|---|---|---|
| Open the app | ✓ | ✓ |
| View stations, bikes, history, profile | ✓ | ✓ (last saved) |
| Login, register | ✓ | × |
| Unlock, end ride, report | ✓ | × |
| Admin actions | ✓ | × |

## 6. How to test (brief section 8)

```bash
cd frontend
npm run build
npm run preview
```
1. **DevTools → Application → Manifest:** name, icons, and no installability errors.
2. **Application → Service Workers:** status *activated and running*.
3. **Offline test:** DevTools → Network → tick **Offline**, then reload. The app and saved stations show, and the red banner appears.
4. **Lighthouse:** newer Chrome versions removed the separate PWA audit. If it's missing, use step 1 as the installability proof.
5. **Phone:** open the deployed **HTTPS** link. Android: **Install app**. iPhone: Share → **Add to Home Screen**.

## 7. Test results (real app from `main` + real backend + PostgreSQL, Chrome)

| # | Test | Result |
|---|---|---|
| 1 | Service worker active in the real app | ✅ |
| 2 | Chrome installability check: no errors | ✅ |
| 3 | Page title "Smart Bike Rental", theme-color #B8812A | ✅ |
| 4 | Rider logs in through the real Login page | ✅ |
| 5 | Real API: GET stations, bikes, users/me, rentals/history, users/me/stats → 200 | ✅ |
| 6 | Cached: stations, bikes, users/me, rentals/history | ✅ |
| 7 | Not cached: /users/me/stats | ✅ |
| 8 | PATCH /users/me works and is not cached | ✅ |
| 9 | Banner "You are offline. Showing saved data." in the real layout | ✅ |
| 10 | Offline reload: app shell shows (Stations page + navbar) | ✅ |
| 11 | Offline: saved ride history returned | ✅ |
| 12 | Offline: POST unlock fails (never cached) | ✅ |
| 13 | Offline: never-opened app page (/history) still opens | ✅ |
| 14 | Offline: address outside the app shows offline.html | ✅ |
| 15 | Logout deletes the saved data | ✅ |
| 16 | Second rider's login starts with no saved data | ✅ |
| 17 | Offline profile shows rider 2, never rider 1 | ✅ |
| 18 | New visitor: first visit → login → offline → reload: app opens | ✅ |
| 19 | Install button shows in the navbar (desktop and phone width) | ✅ |
| 20 | ESLint: all new and changed files pass | ✅ |
| 21 | Ride map tiles (`{s}.tile.openstreetmap.org` in RideMap.jsx) match the map-tile cache rule | ✅ |

## 8. Notes for teammates

- **Privacy:** `/api/users/me` and `/api/rentals/history` are cached, as the brief asks. The cache is private to that browser on that device, and `clearUserCache()` empties it on login, logout and automatic logout, so the next user on the same phone never sees it (tested with two riders). `/api/users/me/stats` and `PATCH /api/users/me` are never cached.
- **Unlock page:** checked. Kenzy's `Unlock.jsx` already shows a clear offline message and disables the button.
- **Deployment (brief 8.1):** add the rewrite rule so every path returns `index.html` (Netlify `public/_redirects`: `/*  /index.html  200`).
