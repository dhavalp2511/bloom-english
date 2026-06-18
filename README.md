# Bloom 🌸 — Learn English

A playful, interactive website to help someone **understand, speak, read, write, and listen** in English — with **fresh content every visit**.

Built with React + Vite + Tailwind + Framer Motion. No API keys required.

## ✨ What's inside

| Mode | What it does |
|------|--------------|
| 🏠 **Home** | Word & thought of the moment, your garden of stats, badges, and streak |
| 📚 **Words** | Flip-card vocabulary with pronunciation, examples & Gujarati meaning |
| 🗣️ **Speak & Listen** | Hear a word, **say it into the mic**, get a live pronunciation score |
| 📖 **Read** | Fresh passages; **tap any word** to see its meaning + Gujarati |
| ✍️ **Write** | Daily prompts; build sentences using today's words with friendly checks |
| 🎮 **Play** | "Meaning match" quiz built from brand-new words every round |

Plus: XP, levels, daily streaks, unlockable badges 🏆, confetti 🎉, and a Gujarati translation toggle (ગુ).

## 🔌 Free APIs used (no signup, no keys)

- **Random Word API** — fresh words every visit
- **Free Dictionary API** (`dictionaryapi.dev`) — definitions, examples, phonetics, audio
- **Quotable** — reading passages / quotes
- **MyMemory** — English → Gujarati translations (cached locally)
- **Web Speech API** (built into the browser) — text-to-speech + speech recognition

Every API has a built-in local fallback, so the app never breaks even offline.

> 🎤 **Speaking feedback** uses the browser's Speech Recognition — works best in **Google Chrome** (desktop or Android). Other features work everywhere.

## 📲 Install on a phone (PWA)

Bloom is an installable Progressive Web App — no app store needed.

- **Android / Chrome / Edge:** open the site, then tap the **Install** button on the home screen (or browser menu → *Install app*). It launches fullscreen like a native app.
- **iPhone / Safari:** tap **Share ⬆️ → Add to Home Screen → Add**, then open Bloom 🌸 from the home screen.

Once installed it works offline for content she's already practiced (the service worker caches the app shell, fonts, and recent API responses).

## 🚀 Run locally

```bash
npm install
npm run dev      # open the printed http://localhost:5173
```

## ☁️ Deploy to Vercel

The project is pre-configured (`vercel.json`). Two easy ways:

**A. Dashboard (easiest)**
1. Push this folder to a GitHub repo.
2. Go to [vercel.com/new](https://vercel.com/new), import the repo.
3. Vercel auto-detects Vite — just click **Deploy**. Done. 🎉

**B. Vercel CLI**
```bash
npm i -g vercel
vercel login        # run this yourself (interactive)
vercel --prod       # deploys; follow the prompts
```

Build command: `npm run build` · Output directory: `dist` (already set).
