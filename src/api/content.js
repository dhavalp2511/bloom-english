// ---------------------------------------------------------------------------
// Bloom content engine — all free, no-key APIs, with graceful local fallbacks
// so the app NEVER breaks even when a network/API is unavailable.
// ---------------------------------------------------------------------------

// Curated word banks by difficulty. The random word APIs return obscure,
// archaic words regardless of length, so we drive difficulty from these
// hand-picked, frequency-tiered lists of REAL, useful words instead. Each is
// shuffled per visit, so content still feels fresh every time.
export const WORD_TIERS = {
  easy: [
    'water', 'happy', 'friend', 'family', 'house', 'garden', 'morning', 'music',
    'color', 'book', 'phone', 'money', 'light', 'ocean', 'apple', 'river',
    'flower', 'sun', 'rain', 'food', 'love', 'time', 'work', 'play', 'walk',
    'talk', 'learn', 'kind', 'warm', 'cold', 'fast', 'slow', 'open', 'clean',
    'fresh', 'sweet', 'gift', 'home', 'road', 'tree', 'star', 'smile', 'dream',
    'sleep', 'eat', 'drink', 'help', 'hope', 'nice', 'good', 'bird', 'fish',
    'door', 'room', 'table', 'chair', 'window', 'street', 'school', 'doctor',
    'market', 'kitchen', 'paper', 'letter', 'summer', 'winter', 'cloud', 'beach',
    'happy', 'busy', 'easy', 'early', 'late', 'safe', 'soft', 'quiet',
  ],
  medium: [
    'journey', 'curious', 'gentle', 'brave', 'harmony', 'embrace', 'wander',
    'delight', 'generous', 'patient', 'honest', 'creative', 'confident', 'eager',
    'humble', 'cheerful', 'thoughtful', 'peaceful', 'sincere', 'loyal', 'witty',
    'charming', 'adventure', 'treasure', 'courage', 'kindness', 'wonder',
    'hopeful', 'graceful', 'vivid', 'lively', 'calm', 'achieve', 'improve',
    'decision', 'opinion', 'suggest', 'describe', 'explain', 'imagine', 'memory',
    'surprise', 'comfort', 'balance', 'freedom', 'success', 'effort', 'reason',
    'future', 'promise', 'gratitude', 'cherish', 'radiant', 'serene', 'flourish',
    'mellow', 'nimble', 'sparkle', 'whisper', 'horizon', 'encourage', 'celebrate',
    'discover', 'progress', 'confidence', 'curiosity', 'gracious', 'sincerity',
    'wholesome', 'delicate', 'genuine', 'cozy', 'breeze', 'meadow', 'glimmer',
  ],
  hard: [
    'resilient', 'eloquent', 'meticulous', 'ambiguous', 'profound', 'inevitable',
    'scrutinize', 'articulate', 'pragmatic', 'nuance', 'candid', 'diligent',
    'tenacious', 'benevolent', 'ephemeral', 'vivacious', 'intricate', 'plausible',
    'coherent', 'prudent', 'versatile', 'perseverance', 'contemplate',
    'sophisticated', 'ubiquitous', 'alleviate', 'aesthetic', 'empathy',
    'integrity', 'ambitious', 'spontaneous', 'authentic', 'compelling',
    'inevitably', 'profoundly', 'reciprocate', 'meticulously', 'gregarious',
    'astute', 'cordial', 'fervent', 'lucid', 'pristine', 'quaint', 'reverent',
    'serenity', 'tangible', 'venerable', 'whimsical', 'zealous', 'eloquence',
    'humility', 'optimism', 'rejuvenate', 'illuminate', 'cultivate', 'endeavor',
    'foster', 'nurture', 'aspire', 'flourishing', 'transcend', 'wholehearted',
    'magnificent', 'exquisite', 'luminous', 'tranquil', 'unwavering',
  ],
}

const DIFFICULTIES = ['easy', 'medium', 'hard']
const tierFor = (difficulty) => WORD_TIERS[difficulty] || WORD_TIERS.easy

// Flat bank kept for any generic fallback that doesn't care about difficulty.
const LOCAL_WORDS = [...WORD_TIERS.easy, ...WORD_TIERS.medium, ...WORD_TIERS.hard]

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
// Difficulty is driven by curated tiers (see WORD_TIERS). For "hard" we also
// blend in a few length-filtered API words for extra challenge & freshness;
// easy/medium stay fully curated so beginners never hit obscure words.
export async function getRandomWords(n = 6, difficulty = 'easy') {
  const level = DIFFICULTIES.includes(difficulty) ? difficulty : 'easy'
  const curated = shuffle(tierFor(level))

  if (level !== 'hard') {
    return curated.slice(0, n)
  }

  // Hard: ~half curated advanced words, ~half long words from the API.
  const half = Math.ceil(n / 2)
  let apiWords = []
  try {
    const res = await withTimeout(
      fetch(`https://random-word-api.herokuapp.com/word?number=${n}&length=9`)
    )
    if (res.ok) {
      const data = await res.json()
      if (Array.isArray(data)) {
        apiWords = data.filter((w) => /^[a-zA-Z]+$/.test(w)).map((w) => w.toLowerCase())
      }
    }
  } catch {
    /* curated-only fallback */
  }
  const mixed = shuffle([...new Set([...curated.slice(0, half), ...apiWords])])
  return (mixed.length ? mixed : curated).slice(0, n)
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
export async function getWordCards(n = 5, difficulty = 'easy') {
  const raw = await getRandomWords(n + 6, difficulty)
  const cards = (await Promise.all(raw.map(getDefinition)))
    .filter((d) => d.found)
    .slice(0, n)

  // Top up from the same difficulty tier (in parallel) if the API was stingy.
  if (cards.length < n) {
    const have = new Set(cards.map((c) => c.word))
    const extras = shuffle(tierFor(difficulty))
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
