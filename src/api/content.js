// ---------------------------------------------------------------------------
// Bloom content engine — all free, no-key APIs, with graceful local fallbacks
// so the app NEVER breaks even when a network/API is unavailable.
// ---------------------------------------------------------------------------

// A curated local word bank used as a fallback and to enrich randomness.
const LOCAL_WORDS = [
  'gratitude', 'journey', 'curious', 'gentle', 'brave', 'whisper', 'sparkle',
  'harmony', 'embrace', 'wander', 'delight', 'cozy', 'breeze', 'meadow',
  'glimmer', 'cherish', 'radiant', 'serene', 'blossom', 'twilight', 'courage',
  'kindness', 'wonder', 'flourish', 'gleam', 'mellow', 'nimble', 'vivid',
  'graceful', 'hopeful', 'playful', 'tender', 'bright', 'lively', 'calm',
  'generous', 'patient', 'honest', 'creative', 'confident', 'eager', 'humble',
  'cheerful', 'thoughtful', 'peaceful', 'joyful', 'sincere', 'loyal', 'witty',
  'charming', 'graceland', 'adventure', 'treasure', 'galaxy', 'horizon',
]

// Local fallback passages for reading practice.
const LOCAL_QUOTES = [
  { content: 'Little by little, one travels far. Every new word you learn is a step on a beautiful journey.', author: 'A friendly proverb' },
  { content: 'The beautiful thing about learning is that nobody can take it away from you.', author: 'B.B. King' },
  { content: 'A different language is a different vision of life. Today you open a new window to the world.', author: 'Federico Fellini' },
  { content: 'Mistakes are proof that you are trying. Speak boldly, and the words will follow.', author: 'Unknown' },
  { content: 'With every sunrise comes a fresh page. Fill it with new words, kind thoughts, and brave sentences.', author: 'Bloom' },
]

const shuffle = (arr) => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const withTimeout = (promise, ms = 7000) =>
  Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms)),
  ])

// --- Random words ----------------------------------------------------------
export async function getRandomWords(n = 6) {
  const sources = [
    `https://random-word-api.herokuapp.com/word?number=${n}`,
    `https://random-word-api.vercel.app/word?number=${n}`,
  ]
  for (const url of sources) {
    try {
      const res = await withTimeout(fetch(url))
      if (!res.ok) continue
      const data = await res.json()
      if (Array.isArray(data) && data.length) {
        return data.filter((w) => /^[a-zA-Z]+$/.test(w)).map((w) => w.toLowerCase())
      }
    } catch {
      /* try next source */
    }
  }
  return shuffle(LOCAL_WORDS).slice(0, n)
}

// --- Dictionary definitions ------------------------------------------------
export async function getDefinition(word) {
  try {
    const res = await withTimeout(
      fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`)
    )
    if (!res.ok) throw new Error('not found')
    const data = await res.json()
    const entry = data[0]
    const meaning = entry.meanings?.[0]
    const def = meaning?.definitions?.[0]
    const audio = entry.phonetics?.find((p) => p.audio)?.audio || ''
    return {
      word: entry.word,
      phonetic: entry.phonetic || entry.phonetics?.find((p) => p.text)?.text || '',
      partOfSpeech: meaning?.partOfSpeech || '',
      definition: def?.definition || 'A lovely English word to explore.',
      example: def?.example || '',
      synonyms: (meaning?.definitions?.flatMap((d) => d.synonyms) || []).slice(0, 4),
      audio,
      found: true,
    }
  } catch {
    return {
      word,
      phonetic: '',
      partOfSpeech: '',
      definition: `"${word}" — try saying it out loud and using it in a sentence!`,
      example: '',
      synonyms: [],
      audio: '',
      found: false,
    }
  }
}

// Fetch n words AND their definitions, keeping only ones with real definitions.
// Definitions are fetched in parallel so the page loads in ~one round-trip.
export async function getWordCards(n = 5) {
  const raw = await getRandomWords(n + 6)
  const cards = (await Promise.all(raw.map(getDefinition)))
    .filter((d) => d.found)
    .slice(0, n)

  // Top up from the local bank (in parallel too) if the APIs were stingy.
  if (cards.length < n) {
    const have = new Set(cards.map((c) => c.word))
    const extras = shuffle(LOCAL_WORDS)
      .filter((w) => !have.has(w))
      .slice(0, n - cards.length)
    cards.push(...(await Promise.all(extras.map(getDefinition))))
  }
  return cards.slice(0, n)
}

// --- Reading passages / quotes ---------------------------------------------
export async function getQuote() {
  const sources = [
    'https://api.quotable.io/random?minLength=80&maxLength=180',
    'https://api.quotable.io/random',
  ]
  for (const url of sources) {
    try {
      const res = await withTimeout(fetch(url))
      if (!res.ok) continue
      const data = await res.json()
      if (data?.content) return { content: data.content, author: data.author || 'Unknown' }
    } catch {
      /* try next */
    }
  }
  return shuffle(LOCAL_QUOTES)[0]
}

// --- Gujarati translation (MyMemory, free, no key) -------------------------
const TR_CACHE_KEY = 'bloom.translations.gu'
const loadCache = () => {
  try {
    return JSON.parse(localStorage.getItem(TR_CACHE_KEY) || '{}')
  } catch {
    return {}
  }
}
const saveCache = (cache) => {
  try {
    localStorage.setItem(TR_CACHE_KEY, JSON.stringify(cache))
  } catch {
    /* ignore quota */
  }
}

export async function translateToGujarati(text) {
  if (!text) return ''
  const key = text.trim().toLowerCase()
  const cache = loadCache()
  if (cache[key]) return cache[key]
  try {
    const res = await withTimeout(
      fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|gu`
      )
    )
    const data = await res.json()
    const tr = data?.responseData?.translatedText
    if (tr && !/MYMEMORY WARNING/i.test(tr)) {
      cache[key] = tr
      saveCache(cache)
      return tr
    }
  } catch {
    /* fall through */
  }
  return ''
}

export { shuffle, LOCAL_WORDS }
