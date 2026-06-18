import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { getWordCards } from '../api/content'
import { useApp } from '../state/AppContext'
import SpeakButton from '../components/SpeakButton'
import GujaratiText from '../components/GujaratiText'
import DifficultyPicker from '../components/DifficultyPicker'
import { celebrate } from '../lib/celebrate'

function Flashcard({ card, learned, onLearn }) {
  const [flipped, setFlipped] = useState(false)
  return (
    <div className="[perspective:1200px]">
      <motion.div
        className="relative h-64 cursor-pointer [transform-style:preserve-3d]"
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.5 }}
        onClick={() => setFlipped((f) => !f)}
      >
        {/* Front */}
        <div className="absolute inset-0 card flex flex-col items-center justify-center text-center [backface-visibility:hidden]">
          <div className="chip bg-bloom-pink/20 text-bloom-rose mb-2">{card.partOfSpeech || 'word'}</div>
          <h2 className="font-display font-extrabold text-3xl capitalize">{card.word}</h2>
          {card.phonetic && <p className="text-bloom-ink/50 mt-1">{card.phonetic}</p>}
          <p className="text-bloom-ink/40 text-sm mt-3">tap to flip 🔄</p>
        </div>
        {/* Back */}
        <div className="absolute inset-0 card flex flex-col justify-center [transform:rotateY(180deg)] [backface-visibility:hidden]">
          <p className="font-semibold">{card.definition}</p>
          {card.example && <p className="text-bloom-ink/60 italic mt-2">“{card.example}”</p>}
          <div className="mt-2"><GujaratiText text={card.definition} /></div>
          {card.synonyms?.length > 0 && (
            <p className="text-sm text-bloom-ink/50 mt-2">Similar: {card.synonyms.join(', ')}</p>
          )}
        </div>
      </motion.div>

      <div className="flex items-center gap-2 mt-3">
        <SpeakButton text={card.word} label="Say it" />
        <button
          className={`btn-mint ml-auto ${learned ? 'opacity-60' : ''}`}
          disabled={learned}
          onClick={() => {
            onLearn(card.word)
            if (!learned) celebrate()
          }}
        >
          {learned ? 'Learned ✓' : '+ I learned this'}
        </button>
      </div>
    </div>
  )
}

export default function Vocabulary() {
  const { learnWord, learnedWords, difficulty } = useApp()
  const [cards, setCards] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(() => {
    setLoading(true)
    getWordCards(5, difficulty).then((c) => {
      setCards(c)
      setLoading(false)
    })
  }, [difficulty])

  // Re-fetch whenever the difficulty changes (load identity depends on it).
  useEffect(() => {
    load()
  }, [load])

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 flex-wrap">
        <div>
          <h1 className="font-display font-extrabold h1">Word garden 🌿</h1>
          <p className="text-bloom-ink/60">Flip each card, hear it, and plant it in your memory.</p>
        </div>
        <button className="btn-pink ml-auto" onClick={load} disabled={loading}>
          {loading ? 'Growing…' : '🌱 New words'}
        </button>
      </div>

      <DifficultyPicker />

      {loading ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card h-64 animate-pulse bg-white/50" />
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-5">
          {cards.map((card) => (
            <Flashcard
              key={card.word}
              card={card}
              learned={learnedWords.includes(card.word)}
              onLearn={learnWord}
            />
          ))}
        </div>
      )}

      {learnedWords.length > 0 && (
        <div className="card">
          <h3 className="font-display font-extrabold text-lg mb-2">Words you’ve collected 🌼 ({learnedWords.length})</h3>
          <div className="flex flex-wrap gap-2">
            {learnedWords.slice(0, 40).map((w) => (
              <span key={w} className="chip bg-bloom-mint/25 text-bloom-ink capitalize">{w}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
