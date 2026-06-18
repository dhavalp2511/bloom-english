import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { getRandomWords } from '../api/content'
import { useApp } from '../state/AppContext'
import SpeakButton from '../components/SpeakButton'
import GujaratiText from '../components/GujaratiText'
import { celebrate } from '../lib/celebrate'

const PROMPTS = [
  'Describe something that made you smile today.',
  'Write about your favourite food and why you love it.',
  'What would your perfect weekend look like?',
  'Describe the weather outside right now.',
  'Write a kind message to a friend.',
  'What is one thing you want to do this year?',
  'Describe your home in three sentences.',
  'Write about a place you would love to visit.',
  'What made you feel proud recently?',
  'Describe your morning routine.',
]

export default function Writing() {
  const { recordSentence, difficulty } = useApp()
  const [words, setWords] = useState([])
  const [prompt, setPrompt] = useState(PROMPTS[0])
  const [text, setText] = useState('')
  const [checked, setChecked] = useState(false)

  const load = useCallback(() => {
    getRandomWords(4, difficulty).then(setWords)
    setPrompt(PROMPTS[Math.floor(Math.random() * PROMPTS.length)])
    setText('')
    setChecked(false)
  }, [difficulty])

  useEffect(() => {
    load()
  }, [load])

  const trimmed = text.trim()
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0
  const checks = [
    { ok: wordCount >= 4, label: 'At least 4 words' },
    { ok: /^[A-Z]/.test(trimmed), label: 'Starts with a capital letter' },
    { ok: /[.!?]$/.test(trimmed), label: 'Ends with . ! or ?' },
    { ok: words.some((w) => new RegExp(`\\b${w}\\b`, 'i').test(text)), label: 'Uses one of today’s words' },
  ]
  const passed = checks.filter((c) => c.ok).length
  const allGood = passed === checks.length

  const submit = () => {
    setChecked(true)
    if (allGood) {
      recordSentence()
      celebrate()
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 flex-wrap">
        <div>
          <h1 className="font-display font-extrabold text-2xl">Write it out ✍️</h1>
          <p className="text-bloom-ink/60">Build a sentence using today’s words. Mistakes are welcome!</p>
        </div>
        <button className="btn-lav ml-auto" onClick={load}>🔄 New prompt</button>
      </div>

      <div className="card">
        <div className="chip bg-bloom-lav/20 text-bloom-lav mb-2">✍️ Your prompt</div>
        <p className="text-xl font-semibold">{prompt}</p>
        <div className="mt-1"><GujaratiText text={prompt} /></div>

        <p className="mt-4 text-sm text-bloom-ink/60 font-bold">Try to use one of these words:</p>
        <div className="flex flex-wrap gap-2 mt-1">
          {words.map((w) => (
            <span key={w} className="chip bg-bloom-peach/30 text-bloom-ink capitalize">{w}</span>
          ))}
        </div>

        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            setChecked(false)
          }}
          rows={4}
          placeholder="Write your sentence here…"
          className="mt-4 w-full rounded-2xl border-2 border-bloom-lav/30 p-4 text-lg focus:outline-none focus:border-bloom-lav resize-none"
        />

        <div className="flex flex-wrap items-center gap-3 mt-2">
          <span className="text-sm text-bloom-ink/50">{wordCount} words</span>
          <div className="ml-auto flex gap-2">
            <SpeakButton text={text} label="Hear my writing" />
            <button className="btn-lav" onClick={submit} disabled={!trimmed}>Check it ✨</button>
          </div>
        </div>
      </div>

      {checked && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card">
          <h3 className="font-display font-extrabold text-lg">
            {allGood ? '🌟 Beautifully done!' : `Nice start — ${passed}/4 ✓`}
          </h3>
          <ul className="mt-2 space-y-1">
            {checks.map((c) => (
              <li key={c.label} className={c.ok ? 'text-bloom-mint font-semibold' : 'text-bloom-ink/50'}>
                {c.ok ? '✓' : '○'} {c.label}
              </li>
            ))}
          </ul>
          {!allGood && (
            <p className="text-bloom-ink/60 mt-2">
              Tweak it a little and tap <b>Check it</b> again. You’ve got this! 💪
            </p>
          )}
        </motion.div>
      )}
    </div>
  )
}
