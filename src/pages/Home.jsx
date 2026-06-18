import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useApp } from '../state/AppContext'
import { getWordCards, getQuote } from '../api/content'
import SpeakButton from '../components/SpeakButton'
import GujaratiText from '../components/GujaratiText'

const MODES = [
  { to: '/words', icon: '📚', title: 'Words', desc: 'Discover fresh words every visit', cls: 'btn-pink' },
  { to: '/speak', icon: '🗣️', title: 'Speak & Listen', desc: 'Say it out loud, get instant feedback', cls: 'btn-mint' },
  { to: '/read', icon: '📖', title: 'Read', desc: 'New passages with tap-to-translate', cls: 'btn-sky' },
  { to: '/write', icon: '✍️', title: 'Write', desc: 'Build sentences with todayʼs words', cls: 'btn-lav' },
  { to: '/play', icon: '🎮', title: 'Play', desc: 'Quizzes & games to make it stick', cls: 'btn-pink' },
]

function NameCard() {
  const { name, setName } = useApp()
  const [value, setValue] = useState('')
  if (name) return null
  return (
    <div className="card text-center">
      <div className="text-3xl mb-1">👋</div>
      <h2 className="font-display font-extrabold text-xl">What should we call you?</h2>
      <p className="text-bloom-ink/60 mb-3">We’ll cheer you on by name.</p>
      <form
        className="flex gap-2 justify-center"
        onSubmit={(e) => {
          e.preventDefault()
          if (value.trim()) setName(value.trim())
        }}
      >
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Your name"
          className="rounded-2xl border-2 border-bloom-pink/40 px-4 py-2 focus:outline-none focus:border-bloom-rose"
        />
        <button className="btn-pink" type="submit">Let’s go! 🌸</button>
      </form>
    </div>
  )
}

export default function Home() {
  const { name, allBadges, badges, stats, levelInfo } = useApp()
  const [word, setWord] = useState(null)
  const [quote, setQuote] = useState(null)

  useEffect(() => {
    getWordCards(1).then((cards) => setWord(cards[0]))
    getQuote().then(setQuote)
  }, [])

  const greeting = (() => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 18) return 'Good afternoon'
    return 'Good evening'
  })()

  return (
    <div className="space-y-6">
      {/* Hero */}
      <motion.div
        className="text-center pt-2"
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
      >
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl">
          {greeting}{name ? `, ${name}` : ''}! <span className="animate-float inline-block">🌸</span>
        </h1>
        <p className="text-bloom-ink/60 mt-1">
          Let’s learn a little English today — fresh and fun, every single visit.
        </p>
      </motion.div>

      <NameCard />

      <div className="grid sm:grid-cols-2 gap-4">
        {/* Word of the day */}
        <div className="card">
          <div className="chip bg-bloom-pink/20 text-bloom-rose mb-2">✨ Word of the moment</div>
          {word ? (
            <>
              <div className="flex items-baseline gap-2 flex-wrap">
                <h2 className="font-display font-extrabold text-2xl capitalize">{word.word}</h2>
                {word.phonetic && <span className="text-bloom-ink/50">{word.phonetic}</span>}
              </div>
              <p className="text-bloom-ink/80 mt-1">{word.definition}</p>
              <div className="mt-1"><GujaratiText text={word.definition} /></div>
              <div className="mt-3">
                <SpeakButton text={word.word} label="Pronounce" />
              </div>
            </>
          ) : (
            <p className="text-bloom-ink/40">Picking a lovely word…</p>
          )}
        </div>

        {/* Thought of the day */}
        <div className="card">
          <div className="chip bg-bloom-sky/20 text-bloom-sky mb-2">💭 Thought of the moment</div>
          {quote ? (
            <>
              <p className="text-lg leading-snug">“{quote.content}”</p>
              <p className="text-bloom-ink/50 mt-1">— {quote.author}</p>
              <div className="mt-1"><GujaratiText text={quote.content} /></div>
              <div className="mt-3"><SpeakButton text={quote.content} label="Read to me" /></div>
            </>
          ) : (
            <p className="text-bloom-ink/40">Finding a kind thought…</p>
          )}
        </div>
      </div>

      {/* Mode grid */}
      <div>
        <h3 className="font-display font-extrabold text-xl mb-3">Choose your adventure</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {MODES.map((m, i) => (
            <motion.div key={m.to} whileHover={{ y: -4 }} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Link to={m.to} className="card block h-full hover:shadow-pop transition">
                <div className="text-4xl mb-2">{m.icon}</div>
                <h4 className="font-display font-extrabold text-lg">{m.title}</h4>
                <p className="text-bloom-ink/60 text-sm">{m.desc}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Progress + badges */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="card">
          <h3 className="font-display font-extrabold text-lg mb-2">Your garden 🌱</h3>
          <div className="grid grid-cols-2 gap-3 text-center">
            <Stat label="Words learned" value={stats.wordsLearned} />
            <Stat label="Sentences written" value={stats.sentencesWritten} />
            <Stat label="Times spoken" value={stats.spoken} />
            <Stat label="Passages read" value={stats.read} />
          </div>
          <p className="text-center text-bloom-ink/50 text-sm mt-3">You’re at level {levelInfo.level}. Keep blooming! 🌸</p>
        </div>

        <div className="card">
          <h3 className="font-display font-extrabold text-lg mb-2">Badges 🏆</h3>
          <div className="flex flex-wrap gap-2">
            {allBadges.map((b) => {
              const earned = badges.includes(b.id)
              return (
                <span
                  key={b.id}
                  className={`chip ${earned ? 'bg-bloom-peach/30 text-bloom-ink' : 'bg-white/60 text-bloom-ink/30 grayscale'}`}
                  title={earned ? 'Earned!' : 'Locked'}
                >
                  {b.label}
                </span>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl bg-white/70 py-3">
      <div className="font-display font-extrabold text-2xl text-bloom-rose">{value}</div>
      <div className="text-xs text-bloom-ink/60">{label}</div>
    </div>
  )
}
