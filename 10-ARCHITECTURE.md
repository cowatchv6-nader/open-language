# Architecture (v0.1, as built)

## Shape

A static single-page app. No server, no database service, no third-party API. The whole product is HTML, one CSS file and one JS bundle, served from GitHub Pages, with all state in the browser's IndexedDB.

```
index.html
app.js         React app (built from src/)
app.css        Tailwind output
sw.js          service worker: precache the shell, cache-first for assets, network-first for navigations
manifest.webmanifest
icon-192.png / icon-512.png / icon.svg
```

## Source layout

| Path | Responsibility |
| --- | --- |
| `src/lib.ts` | Domain types (Profile, Card, CEFR, Track), IndexedDB access, spaced-repetition scheduler, streak calculation, seeded RNG. No React. |
| `src/content.ts` | The content library: vocabulary, dialogues with Arabic line translations, exercises, placement test selector. Pure data. |
| `src/engine.ts` | Daily mission selection (deterministic per learner per day), question generation, progress accounting. No React. |
| `src/i18n.ts` | Interface strings for Arabic, English, Italian, plus direction per language. |
| `src/store.tsx` | React context: profile, current UI language, update, navigation. |
| `src/pages/*` | Landing, onboarding, dashboard, mission runner, vocabulary, roadmap. |
| `src/components/Shell.tsx` | Header, bottom navigation, page container. |

The rule the code follows: data and logic never import React, and pages never touch IndexedDB directly except through `lib.ts`.

## Persistence

IndexedDB database `open-language`, version 1:

- `kv` (no key path): `profile` holds the learner profile, XP and per-day logs.
- `srs` (key path `id`, `${lang}:${word}`): one spaced-repetition card per vocabulary item seen.

Spaced repetition is a simplified SM-2: correct answers grow the interval (1 day, 3 days, then interval × ease), a wrong answer resets the interval to half a day and lowers ease, with ease clamped to 1.3–3.0.

Nothing leaves the device. There is no account, so there is no sync and no recovery if the browser storage is cleared. The Vocabulary page has an explicit reset that says so.

## Daily engine

Missions are chosen deterministically from a seed of `language | level | date | mission`, so the same learner sees the same four missions all day, and a different set tomorrow. Vocabulary takes three items from the learner's chosen career track and two from the rest.

## Offline

`sw.js` precaches the shell and content on install. Navigations are network-first with a cached `index.html` fallback, so a new deployment is picked up when online and the app still opens when not. Content is inside the JS bundle, so offline covers every lesson, not only visited ones.

## Deliberate limits

- Routing is hash-based (`#/home`). GitHub Pages has no rewrite rules, and hash routes need no 404 fallback, work offline and survive a hard reload at any URL.
- Asset filenames are fixed rather than content-hashed so the precache list in `sw.js` stays correct across deployments without a build-time manifest plugin.
- No CSS framework runtime, no icon font, no web font: system fonts only, which keeps the first load small on low-bandwidth connections and renders Arabic correctly on Android.

## Next phases

1. Real git history with the source tree in the repository (today the root is the built site and `source.zip` holds the source).
2. Content pipeline: move the library to JSON files fetched per level, so B1/B2 can be added without rebuilding the bundle.
3. Audio: recorded pronunciation for A1 vocabulary, cached on demand.
4. Optional self-hosted backend (FastAPI + Postgres) for accounts and cross-device sync, only when there is demand.
