import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { getWordCards, shuffle } from '../api/content'
import { useApp } from '../state/AppContext'
import SpeakButton from '../components/SpeakButton'
import DifficultyPicker from '../components/DifficultyPicker'
import { celebrate, bigCelebrate } from '../lib/celebrate'

// Build multiple-choice questions: show a word, pick its correct meaning.
function buildQuestions(cards) {
  return cards.map((card) => {
    const distractors = shuffle(cards.filter((c) => c.word !== card.word))
      .slice(0, 3)
      .map((c) => c.definition)
    const options = shuffle([card.definition, ...distractors])
    return { word: card.word, phonetic: card.phonetic, answer: card.definition, options }
  })
}

export default function Games() {
  const { addXp, difficulty } = useApp()
  const [questions, setQuestions] = useState([])
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState(0)
  const [loading, setLoading] = useState(true)
  const [finished, setFinished] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    setFinished(false)
    setI(0)
    setScore(0)
    setPicked(null)
    getWordCards(6, difficulty).then((cards) => {
      setQuestions(buildQuestions(cards))
      setLoading(false)
    })
  }, [difficulty])

  useEffect(() => {
    load()
  }, [load])

  const q = questions[i]

  const choose = (opt) => {
    if (picked) return
    setPicked(opt)
    if (opt === q.answer) {
      setScore((s) => s + 1)
      addXp(5)
      celebrate()
    }
  }

  const next = () => {
    if (i + 1 < questions.length) {
      setI((n) => n + 1)
      setPicked(null)
    } else {
      setFinished(true)
      bigCelebrate()
    }
  }

  if (loading) return <div className="card h-72 animate-pulse bg-white/50" />

  if (finished) {
    const pct = Math.round((score / questions.length) * 100)
    return (
      <div className="card text-center space-y-3">
        <div className="text-6xl">{pct >= 80 ? '🏆' : pct >= 50 ? '🌟' : '🌱'}</div>
        <h1 className="font-display font-extrabold text-3xl">
          {score} / {questions.length} correct!
        </h1>
        <p className="text-bloom-ink/60">
          {pct >= 80 ? 'Amazing work — you’re glowing!' : pct >= 50 ? 'Great effort! Let’s keep growing.' : 'Every try makes you stronger. Go again!'}
        </p>
        <button className="btn-pink mx-auto" onClick={load}>🎮 Play again</button>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 flex-wrap">
        <div>
          <h1 className="font-display font-extrabold text-2xl">Meaning match 🎮</h1>
          <p className="text-bloom-ink/60">Pick the correct meaning. New words every game!</p>
        </div>
        <div className="chip bg-bloom-mint/25 ml-auto">⭐ Score {score}</div>
      </div>

      <DifficultyPicker />

      <div className="h-2 rounded-full bg-white/70 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-bloom-rose to-bloom-mint transition-all"
          style={{ width: `${((i + (picked ? 1 : 0)) / questions.length) * 100}%` }}
        />
      </div>

      <div className="card">
        <div className="text-bloom-ink/50 font-semibold mb-1">Question {i + 1} of {questions.length}</div>
        <div className="flex items-center gap-3 flex-wrap">
          <h2 className="font-display font-extrabold text-3xl capitalize">{q.word}</h2>
          {q.phonetic && <span className="text-bloom-ink/50">{q.phonetic}</span>}
          <SpeakButton text={q.word} label="Hear" className="ml-auto" />
        </div>

        <div className="grid gap-3 mt-4">
          {q.options.map((opt) => {
            const isAnswer = opt === q.answer
            const isPicked = opt === picked
            let cls = 'bg-white/80 border-bloom-pink/20 hover:border-bloom-rose'
            if (picked) {
              if (isAnswer) cls = 'bg-bloom-mint/30 border-bloom-mint'
              else if (isPicked) cls = 'bg-bloom-rose/20 border-bloom-rose'
              else cls = 'bg-white/60 border-transparent opacity-60'
            }
            return (
              <motion.button
                key={opt}
                whileTap={{ scale: 0.98 }}
                onClick={() => choose(opt)}
                disabled={!!picked}
                className={`text-left rounded-2xl border-2 p-4 font-semibold transition ${cls}`}
              >
                {picked && isAnswer && '✅ '}
                {picked && isPicked && !isAnswer && '❌ '}
                {opt}
              </motion.button>
            )
          })}
        </div>

        {picked && (
          <button className="btn-pink w-full mt-4" onClick={next}>
            {i + 1 < questions.length ? 'Next question ➡️' : 'See my score 🎉'}
          </button>
        )}
      </div>
    </div>
  )
}
