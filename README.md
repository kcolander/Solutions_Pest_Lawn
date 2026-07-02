# Solutions Pest & Lawn — Website Redesign Concept

A modern, conversion-focused redesign concept for [solutionsstores.com](https://www.solutionsstores.com/), built as a static multi-page site for maximum page speed.

## Highlights

- **New brand identity** — updated split-house logo (green lawn / red pest) with the Archivo wordmark
- **Conversion-first flow** — the "Get My Free Custom Plan" hero captures a phone number or email in two steps, no account required, while preserving the address → Google Maps zoom feature
- **"Text Us" widget** — appears in the bottom-right shortly after page load on every page
- **All original content preserved** — store locations, learning center, programs (rewards, subscriptions, price match, refer-a-neighbor, affiliates, screening), policies, FAQ, and videos
- **Performance** — no framework, no build step, lazy-loaded images, click-to-play YouTube facades, immutable asset caching
- **Accessibility** — semantic landmarks, skip links, focus states, labeled forms, WCAG-AA contrast, reduced-motion support

## Local preview

Any static file server works:

```bash
python3 -m http.server 8000
```

## Deploy

Deployed on Vercel (zero config — `vercel.json` adds clean URLs and cache headers).

---

*Concept site prepared for review. Lead forms store submissions locally in the browser (`localStorage`) for demo purposes — production would connect them to a CRM/SMS provider.*
