import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const AppContext = createContext(null)

const STORE_KEY = 'bloom.progress.v1'

const todayStr = () => new Date().toISOString().slice(0, 10)

const defaultState = {
  name: '',
  xp: 0,
  streak: 0,
  lastActive: '',
  badges: [],
  learnedWords: [],
  difficulty: 'easy',
  showGujarati: true,
  stats: { wordsLearned: 0, sentencesWritten: 0, spoken: 0, read: 0 },
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY))
    if (saved) return { ...defaultState, ...saved }
  } catch {
    /* ignore */
  }
  return defaultState
}

// Level math: each level needs a bit more XP. Friendly and forgiving.
export function levelInfo(xp) {
  let level = 1
  let need = 100
  let remaining = xp
  while (remaining >= need) {
    remaining -= need
    level += 1
    need = Math.round(need * 1.25)
  }
  return { level, intoLevel: remaining, levelNeed: need, pct: Math.min(100, Math.round((remaining / need) * 100)) }
}

const BADGES = [
  { id: 'first-step', label: 'First Step 🌱', test: (s) => s.xp >= 10 },
  { id: 'word-collector', label: 'Word Collector 📚', test: (s) => s.stats.wordsLearned >= 10 },
  { id: 'chatterbox', label: 'Chatterbox 🗣️', test: (s) => s.stats.spoken >= 10 },
  { id: 'wordsmith', label: 'Wordsmith ✍️', test: (s) => s.stats.sentencesWritten >= 10 },
  { id: 'bookworm', label: 'Bookworm 🐛', test: (s) => s.stats.read >= 5 },
  { id: 'streak-3', label: 'On Fire 🔥', test: (s) => s.streak >= 3 },
  { id: 'streak-7', label: 'Unstoppable ⭐', test: (s) => s.streak >= 7 },
  { id: 'rising-star', label: 'Rising Star 🌟', test: (s) => levelInfo(s.xp).level >= 5 },
]

export function AppProvider({ children }) {
  const [state, setState] = useState(load)
  const [justEarned, setJustEarned] = useState(null)

  // Persist on every change.
  useEffect(() => {
    localStorage.setItem(STORE_KEY, JSON.stringify(state))
  }, [state])

  // Daily streak bookkeeping on load.
  useEffect(() => {
    setState((s) => {
      const today = todayStr()
      if (s.lastActive === today) return s
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
      const streak = s.lastActive === yesterday ? s.streak + 1 : 1
      return { ...s, streak, lastActive: today }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Re-evaluate badges whenever the relevant numbers change. Kept out of the
  // state updater so it stays pure (updaters can run twice under StrictMode).
  useEffect(() => {
    const fresh = BADGES.filter((b) => b.test(state) && !state.badges.includes(b.id))
    if (fresh.length) {
      setState((s) => ({ ...s, badges: [...s.badges, ...fresh.map((b) => b.id)] }))
      setJustEarned(fresh[0])
    }
  }, [state.xp, state.streak, state.stats, state.badges])

  const api = useMemo(
    () => ({
      ...state,
      levelInfo: levelInfo(state.xp),
      allBadges: BADGES,
      justEarned,
      clearEarned: () => setJustEarned(null),
      setName: (name) => setState((s) => ({ ...s, name })),
      setDifficulty: (difficulty) => setState((s) => ({ ...s, difficulty })),
      toggleGujarati: () => setState((s) => ({ ...s, showGujarati: !s.showGujarati })),
      addXp: (amount) => setState((s) => ({ ...s, xp: s.xp + amount })),
      learnWord: (word) =>
        setState((s) => {
          if (s.learnedWords.includes(word)) return s
          return {
            ...s,
            learnedWords: [word, ...s.learnedWords].slice(0, 200),
            xp: s.xp + 8,
            stats: { ...s.stats, wordsLearned: s.stats.wordsLearned + 1 },
          }
        }),
      recordSpoken: () =>
        setState((s) => ({ ...s, xp: s.xp + 6, stats: { ...s.stats, spoken: s.stats.spoken + 1 } })),
      recordSentence: () =>
        setState((s) => ({
          ...s,
          xp: s.xp + 10,
          stats: { ...s.stats, sentencesWritten: s.stats.sentencesWritten + 1 },
        })),
      recordRead: () =>
        setState((s) => ({ ...s, xp: s.xp + 12, stats: { ...s.stats, read: s.stats.read + 1 } })),
      reset: () => setState(defaultState),
    }),
    [state, justEarned]
  )

  return <AppContext.Provider value={api}>{children}</AppContext.Provider>
}

export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
