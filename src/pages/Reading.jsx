import { useCallback, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { getQuote, getDefinition, translateToGujarati } from '../api/content'
import { useApp } from '../state/AppContext'
import SpeakButton from '../components/SpeakButton'
import GujaratiText from '../components/GujaratiText'
import { useSpeak } from '../hooks/useSpeech'
import { celebrate } from '../lib/celebrate'

function WordPopover({ word, onClose }) {
  const [def, setDef] = useState(null)
  const [gu, setGu] = useState('')
  const { speak } = useSpeak()
  const clean = word.replace(/[^a-zA-Z]/g, '')

  useEffect(() => {
    getDefinition(clean).then(setDef)
    translateToGujarati(clean).then(setGu)
  }, [clean])

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      className="card !p-4 border-2 border-bloom-lav/40"
    >
      <div className="flex items-center gap-2">
        <h4 className="font-display font-extrabold text-xl capitalize">{clean}</h4>
        <button className="btn-ghost !py-1 !px-2" onClick={() => speak(clean)}>🔊</button>
        <button className="ml-auto text-bloom-ink/40 text-xl" onClick={onClose}>✕</button>
      </div>
      {def ? (
        <>
          <p className="text-bloom-ink/80 mt-1">{def.definition}</p>
          {gu && <p className="text-bloom-lav font-semibold mt-1" lang="gu">{gu}</p>}
        </>
      ) : (
        <p className="text-bloom-ink/40 mt-1">Looking it up…</p>
      )}
    </motion.div>
  )
}

export default function Reading() {
  const { recordRead } = useApp()
  const [passage, setPassage] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [done, setDone] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    setSelected(null)
    setDone(false)
    getQuote().then((q) => {
      setPassage(q)
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const finish = () => {
    if (!done) {
      recordRead()
      celebrate()
      setDone(true)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 flex-wrap">
        <div>
          <h1 className="font-display font-extrabold text-2xl">Read & understand 📖</h1>
          <p className="text-bloom-ink/60">Tap any word you don’t know to see what it means.</p>
        </div>
        <button className="btn-sky ml-auto" onClick={load} disabled={loading}>📖 New passage</button>
      </div>

      {loading ? (
        <div className="card h-48 animate-pulse bg-white/50" />
      ) : (
        <div className="card">
          <p className="text-xl sm:text-2xl leading-relaxed font-body">
            {passage.content.split(/\s+/).map((w, i) => (
              <span key={i}>
                <button
                  className="hover:bg-bloom-peach/40 rounded-md px-0.5 transition"
                  onClick={() => setSelected(w)}
                >
                  {w}
                </button>{' '}
              </span>
            ))}
          </p>
          <p className="text-bloom-ink/50 mt-3">— {passage.author}</p>

          <div className="mt-3"><GujaratiText text={passage.content} prefix="અર્થ: " /></div>

          <div className="flex flex-wrap gap-3 mt-4">
            <SpeakButton text={passage.content} label="Read it to me" />
            <button className={`btn-mint ${done ? 'opacity-60' : ''}`} onClick={finish} disabled={done}>
              {done ? 'Finished ✓' : '✅ I understood this'}
            </button>
          </div>
        </div>
      )}

      <AnimatePresence>
        {selected && <WordPopover key={selected} word={selected} onClose={() => setSelected(null)} />}
      </AnimatePresence>

      <div className="card bg-bloom-mint/10">
        <p className="font-display font-bold">💡 How to grow</p>
        <p className="text-bloom-ink/70">
          Read it once silently, tap the tricky words, then tap <b>Read it to me</b> and read along out loud.
          Reading aloud builds speaking and listening at the same time!
        </p>
      </div>
    </div>
  )
}
