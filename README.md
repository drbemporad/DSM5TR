# DSM-5-TR Diagnostic Reference — PWA

A fully offline-capable Progressive Web App (PWA) containing DSM-5-TR diagnostic criteria for 60+ diagnoses across all 20 disorder categories.

## Features

- **Offline-first** — works with no network after the first load
- **Installable** — add to Android home screen via Chrome ("Add to Home Screen")
- **Auto-update detection** — a banner appears when a new version is deployed
- **Dark theme**, collapsible category clusters, real-time search

## Deploy to GitHub Pages

1. Fork or push this repository to GitHub
2. Go to **Settings → Pages**
3. Set source to **Deploy from a branch → `main` → `/ (root)`**
4. Your app will be live at `https://<your-username>.github.io/<repo-name>/`

## Add to Android Home Screen

1. Open the GitHub Pages URL in **Chrome for Android**
2. Tap the three-dot menu → **"Add to Home screen"**
3. Chrome will install it as a PWA with a home screen icon
4. The app works fully offline after the first load

## How Updates Work

When you push changes to GitHub and the Pages site rebuilds:

- The service worker (`sw.js`) automatically fetches the new `index.html` in the background
- If the content differs from the cached version, a green banner appears at the bottom of the screen: **"A new version is available"**
- Tap **"Update now"** to reload with the latest content
- Tap **"Later"** to dismiss and continue using the current version

### To force a cache refresh on all users

Bump `CACHE_VERSION` in `sw.js` (e.g. `v1.0.0` → `v1.1.0`). This causes the old cache to be deleted and all assets to be re-fetched on the next visit.

## File Structure

```
├── index.html        ← App (HTML + CSS + JS, self-contained)
├── manifest.json     ← PWA manifest
├── sw.js             ← Service worker (offline + update logic)
├── favicon.ico
└── icons/
    ├── icon-72x72.png
    ├── icon-96x96.png
    ├── icon-128x128.png
    ├── icon-144x144.png
    ├── icon-152x152.png
    ├── icon-192x192.png
    ├── icon-384x384.png
    └── icon-512x512.png
```

## Clinical Disclaimer

This app is a clinical reference tool only. All diagnostic decisions require clinical judgment by a licensed mental health professional.
