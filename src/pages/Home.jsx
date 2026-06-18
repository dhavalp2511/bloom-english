import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useApp } from '../state/AppContext'
import { getWordCards, getQuote } from '../api/content'
import SpeakButton from '../components/SpeakButton'
import GujaratiText from '../components/GujaratiText'
import InstallButton from '../components/InstallButton'

const MODES = [
  { to: '/words', icon: '🌱', title: 'Words', desc: 'Discover fresh words every visit', accent: 'bg-bloom-coral' },
  { to: '/speak', icon: '🗣️', title: 'Speak & Listen', desc: 'Say it out loud, get instant feedback', accent: 'bg-bloom-leaf' },
  { to: '/read', icon: '📖', title: 'Read', desc: 'New passages with tap-to-translate', accent: 'bg-bloom-sky' },
  { to: '/write', icon: '✍️', title: 'Write', desc: 'Build sentences with todayʼs words', accent: 'bg-bloom-iris' },
  { to: '/play', icon: '🎲', title: 'Play', desc: 'Quizzes & games to make it stick', accent: 'bg-bloom-honey' },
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
        className="flex flex-col sm:flex-row gap-2 sm:justify-center"
        onSubmit={(e) => {
          e.preventDefault()
          if (value.trim()) setName(value.trim())
        }}
      >
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Your name"
          className="w-full sm:w-auto rounded-2xl border-2 border-bloom-coral/40 px-4 py-3 focus:outline-none focus:border-bloom-coral"
        />
        <button className="btn-pink shrink-0" type="submit">Let’s go! 🌸</button>
      </form>
    </div>
  )
}

export default function Home() {
  const { name, allBadges, badges, stats, levelInfo, difficulty } = useApp()
  const [word, setWord] = useState(null)
  const [quote, setQuote] = useState(null)

  useEffect(() => {
    getWordCards(1, difficulty).then((cards) => setWord(cards[0]))
    getQuote().then(setQuote)
  }, [difficulty])

  const greeting = (() => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 18) return 'Good afternoon'
    return 'Good evening'
  })()

  return (
    <div className="space-y-6">
      {/* Hero — the thesis: grow a little English today */}
      <motion.div
        className="pt-1"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <p className="font-display italic text-bloom-coral text-lg">{greeting}{name ? `, ${name}` : ''} 🌸</p>
        <h1 className="font-display font-black h-hero text-bloom-ink mt-1">
          Let’s grow a little<br />
          <span className="text-bloom-leaf">English</span> today.
        </h1>
        <p className="text-bloom-ink/60 mt-2 text-lg max-w-md">
          Something fresh every single visit — new words, new voices, new things to read and say.
        </p>
      </motion.div>

      <NameCard />
      <InstallButton />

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

      {/* Mode grid — each skill is a garden bed */}
      <div>
        <h3 className="font-display font-extrabold h2 mb-3">Tend your garden</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          {MODES.map((m, i) => (
            <motion.div key={m.to} whileHover={{ y: -4 }} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Link to={m.to} className="card relative flex items-center gap-4 h-full overflow-hidden hover:shadow-soft transition">
                <span className={`absolute left-0 top-0 h-full w-1.5 ${m.accent}`} aria-hidden />
                <div className="text-4xl shrink-0">{m.icon}</div>
                <div>
                  <h4 className="font-display font-extrabold text-lg leading-tight">{m.title}</h4>
                  <p className="text-bloom-ink/60 text-sm">{m.desc}</p>
                </div>
                <span className="ml-auto text-bloom-ink/30 text-xl">→</span>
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
