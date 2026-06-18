import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { getRandomWords, getQuote } from '../api/content'
import { useListen, useSpeak, scoreMatch } from '../hooks/useSpeech'
import { useApp } from '../state/AppContext'
import SpeakButton from '../components/SpeakButton'
import GujaratiText from '../components/GujaratiText'
import DifficultyPicker from '../components/DifficultyPicker'
import { celebrate } from '../lib/celebrate'

export default function ListenSpeak() {
  const { recordSpoken, difficulty } = useApp()
  const { speak } = useSpeak()
  const { start, stop, listening, transcript, supported, reset } = useListen()

  const [items, setItems] = useState([])
  const [idx, setIdx] = useState(0)
  const [score, setScore] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    const words = await getRandomWords(6, difficulty)
    const q = await getQuote()
    // Mix single words with one short phrase from the quote for variety.
    const phrase = q.content.split(/[,.]/)[0].trim()
    const mixed = [...words.slice(0, 5), phrase].filter(Boolean)
    setItems(mixed)
    setIdx(0)
    setScore(null)
    reset()
    setLoading(false)
  }, [reset, difficulty])

  useEffect(() => {
    load()
  }, [load])

  const target = items[idx] || ''

  // When a transcript arrives, score it.
  useEffect(() => {
    if (transcript && target) {
      const s = scoreMatch(target, transcript)
      setScore(s)
      if (s >= 70) {
        recordSpoken()
        celebrate()
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transcript])

  const next = () => {
    setScore(null)
    reset()
    setIdx((i) => (i + 1 < items.length ? i + 1 : 0))
  }

  const feedback = (() => {
    if (score == null) return null
    if (score >= 90) return { emoji: '🌟', text: 'Perfect! That sounded wonderful!', cls: 'text-bloom-mint' }
    if (score >= 70) return { emoji: '😊', text: 'Great job! Very clear.', cls: 'text-bloom-mint' }
    if (score >= 45) return { emoji: '🙂', text: 'Close! Listen again and try once more.', cls: 'text-bloom-peach' }
    return { emoji: '💪', text: 'Keep going — tap the speaker and copy the sound.', cls: 'text-bloom-rose' }
  })()

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 flex-wrap">
        <div>
          <h1 className="font-display font-extrabold text-2xl">Speak & Listen 🗣️</h1>
          <p className="text-bloom-ink/60">Hear it, then say it. I’ll listen and cheer you on.</p>
        </div>
        <button className="btn-pink ml-auto" onClick={load} disabled={loading}>🔄 New set</button>
      </div>

      <DifficultyPicker />

      {!supported && (
        <div className="card border-2 border-bloom-peach">
          <p className="font-semibold">🎤 Your browser can’t listen here.</p>
          <p className="text-bloom-ink/60">
            You can still tap <b>Hear it</b> to practice listening. For speaking feedback, open Bloom in
            Google Chrome on a computer or Android phone.
          </p>
        </div>
      )}

      {loading ? (
        <div className="card h-72 animate-pulse bg-white/50" />
      ) : (
        <div className="card text-center">
          <div className="text-bloom-ink/50 font-semibold mb-1">
            {idx + 1} / {items.length} · {target.includes(' ') ? 'phrase' : 'word'}
          </div>
          <motion.h2
            key={target}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="font-display font-extrabold text-4xl capitalize my-4"
          >
            {target}
          </motion.h2>
          <div className="mb-4"><GujaratiText text={target} /></div>

          <div className="flex flex-wrap justify-center gap-3">
            <SpeakButton text={target} label="Hear it" />
            {supported && (
              <button
                className={`btn-mint ${listening ? 'animate-wiggle' : ''}`}
                onClick={listening ? stop : start}
              >
                {listening ? '🎙️ Listening… (tap to stop)' : '🎤 Say it'}
              </button>
            )}
            <button className="btn-ghost" onClick={next}>Next ➡️</button>
          </div>

          {transcript && (
            <p className="mt-4 text-bloom-ink/70">
              I heard: <b className="capitalize">“{transcript}”</b>
            </p>
          )}

          {feedback && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="mt-3"
            >
              <div className="text-4xl">{feedback.emoji}</div>
              <p className={`font-display font-extrabold text-lg ${feedback.cls}`}>{feedback.text}</p>
              <div className="mx-auto mt-2 h-3 w-48 rounded-full bg-white/70 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-bloom-rose to-bloom-mint"
                  style={{ width: `${score}%` }}
                />
              </div>
              <p className="text-sm text-bloom-ink/50 mt-1">Match: {score}%</p>
            </motion.div>
          )}
        </div>
      )}

      <div className="card bg-bloom-sky/10">
        <p className="font-display font-bold">💡 Tip</p>
        <p className="text-bloom-ink/70">
          Tap <b>Hear it</b> two or three times, watch the mouth shape in your mind, then tap{' '}
          <b>Say it</b> and copy the rhythm. Speaking a little every day is the fastest way to fluency!
        </p>
      </div>
    </div>
  )
}
