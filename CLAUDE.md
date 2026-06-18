# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Bloom 🌸 — a playful, gamified single-page React app for learning English (understand, speak, read, write, listen). Built for a Gujarati-speaking learner, so Gujarati translation support is woven throughout. Deployed to Vercel.

## Commands

```bash
npm run dev       # Vite dev server at http://localhost:5173 (use Chrome for mic/speech features)
npm run build     # Production build to dist/ — also the fastest way to catch compile errors
npm run preview   # Serve the built dist/ locally
```

There is no test suite, linter, or type-checker configured. **Treat `npm run build` as the verification gate** — it transforms all modules and fails on real errors.

## Architecture

Vite + React 18 (JSX, no TypeScript) + React Router + Tailwind + Framer Motion. Three layers worth understanding before editing:

**1. Content engine — `src/api/content.js`**
All learning material comes from free, no-key public APIs (Random Word API, Free Dictionary API `dictionaryapi.dev`, Quotable, MyMemory for EN→Gujarati). Every fetcher has the same contract: try multiple sources, then fall back to a hardcoded local bank (`LOCAL_WORDS`, `LOCAL_QUOTES`) so **the UI never breaks offline or on API failure**. All network calls go through `withTimeout`. Gujarati translations are cached in `localStorage` (`bloom.translations.gu`) to respect MyMemory's anonymous quota — reuse `translateToGujarati` rather than calling the endpoint directly. The "fresh content every visit" requirement means pages re-fetch on mount and on explicit refresh buttons; do not add date-based caching that would defeat this.

**2. Global state — `src/state/AppContext.jsx`**
Single `AppProvider` context (`useApp()`) is the only source of truth for the player: XP, level, daily streak, badges, learned words, per-skill stats, name, and the Gujarati toggle. Persisted to `localStorage` (`bloom.progress.v1`) on every change. Pages award progress by calling the semantic action methods (`learnWord`, `recordSpoken`, `recordSentence`, `recordRead`, `addXp`) — these encapsulate XP amounts and stat bumps. Levels are computed by `levelInfo(xp)` (escalating cost per level); badges are declarative in the `BADGES` array (each has a `test(state)` predicate) and re-evaluated in an effect, surfacing newly-earned ones via `justEarned` for `BadgePopup`.

**3. Speech — `src/hooks/useSpeech.js`**
Wraps the browser Web Speech API. `useSpeak` = text-to-speech (works everywhere); `useListen` = speech recognition (Chrome/Android only — always gate UI on its `supported` flag). `scoreMatch(target, spoken)` returns a 0–100 Levenshtein-based similarity used for pronunciation feedback. **Critical convention:** every function returned from these hooks must be `useCallback`-stable, because pages list them in `useEffect`/`useCallback` dependency arrays — an unstable returned function causes an infinite re-fetch loop (this exact bug occurred with `reset`).

### Routing & pages
`App.jsx` defines routes under a shared `Layout` (`src/components/Layout.jsx`, which owns the header stats bar, XP bar, and bottom nav). Each skill is one page in `src/pages/`: `Home`, `Vocabulary` (Words), `ListenSpeak` (Speak), `Reading`, `Writing`, `Games` (Play). Pages follow a consistent shape: a `load` callback (`useCallback`) that fetches content, a `useEffect(() => load(), [load])`, a loading skeleton, and a refresh button.

### Shared components
`SpeakButton` (🔊 read-aloud), `GujaratiText` (lazy-translates its `text` prop, respects the global toggle, renders nothing when off), `BadgePopup` (toast + confetti on new badge). Celebrations go through `src/lib/celebrate.js` (`celebrate` / `bigCelebrate`).

## Conventions

- Styling is Tailwind utility classes plus a small set of component classes defined in `src/index.css` (`.card`, `.btn-pink/mint/sky/lav`, `.btn-ghost`, `.chip`) and a custom `bloom-*` color palette + animations in `tailwind.config.js`. Reuse these rather than introducing new CSS.
- Tone is warm, playful, and encouraging (emoji, gentle feedback, never harsh on mistakes) — match it in any user-facing copy.
- Add Gujarati support to new content surfaces via the `<GujaratiText>` component / `translateToGujarati`, since the target learner is Gujarati-speaking.

## Deployment

Pre-configured for Vercel via `vercel.json` (Vite framework, `npm run build` → `dist`, SPA rewrite to `/`). Remote: `github.com/dhavalp2511/bloom-english` (`main`). Pushing to `main` triggers Vercel redeploys once the repo is connected.
