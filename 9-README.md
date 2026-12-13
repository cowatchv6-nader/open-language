# OPEN LANGUAGE

**A Language Should Open Doors, Not Cost a Fortune.**

A free, open-source language-learning web app. Arabic interface (RTL) by default, with English and Italian. Target languages at launch: **English** and **Italian**, CEFR **A1–A2 content today** (B1–B2 planned). Career tracks: customer service, call center, sales, job interviews, business communication.

No subscriptions, no paid APIs, no accounts, no AI service, no ads. Everything runs in the browser and progress is stored on the learner's own device.

## Live

https://ijygfrt00x.github.io/open-language/

## What works today

- First-run setup: target language, interface language, an eight-question placement test (an estimate, **not** a CEFR certificate), career goal, daily time.
- Dashboard: level, day streak, XP, today's missions.
- Daily mission engine reading a written content library: 56 vocabulary items, 11 dialogues, 24 exercises (English and Italian, A1 and A2), Arabic translations throughout.
- Vocabulary with spaced repetition (simplified SM-2) in IndexedDB. Survives a reload, works offline.
- PWA: installs to the home screen; the app shell and content are cached by a service worker.

## What is not built yet

- Full A1–B2 library (B1/B2 content does not exist yet).
- Audio and pronunciation (no recordings; every exercise is text).
- Speaking Lab, conversation simulator (no AI in the app).
- CEFR certificates — none, and none will be fabricated.
- Backend (FastAPI + Postgres), cloud accounts, teacher dashboard.

The in-app Roadmap page states the same list, so learners are never told something exists when it does not.

## Stack

React 19 + TypeScript + Vite 8 + Tailwind CSS 3, hand-written service worker and web app manifest, IndexedDB for persistence. No runtime dependency beyond React. Total delivery weight: about 320 KB, 86 KB gzipped JavaScript.

## Repository layout

This repository root is the **built site** that GitHub Pages serves. The full source project is in `source.zip`:

```
npm install
npm run dev      # local dev server
npm run build    # tsc -b && vite build -> dist/
```

`dist/` is what sits at the repository root. Asset filenames are fixed (`app.js`, `app.css`) on purpose so the service worker precache list stays valid without hashes.

## Licence

MIT. See `LICENSE`.
