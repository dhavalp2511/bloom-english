import { useApp } from '../state/AppContext'

const LEVELS = [
  { id: 'easy', label: 'Easy', icon: '🌼', hint: 'Everyday words' },
  { id: 'medium', label: 'Medium', icon: '🌿', hint: 'Step it up' },
  { id: 'hard', label: 'Hard', icon: '🌳', hint: 'A real challenge' },
]

// Segmented control for the global word-difficulty setting.
export default function DifficultyPicker({ className = '' }) {
  const { difficulty, setDifficulty } = useApp()
  return (
    <div className={className}>
      <div
        role="radiogroup"
        aria-label="Word difficulty"
        className="inline-flex gap-1 rounded-2xl bg-white/70 p-1 border border-bloom-coral/20"
      >
        {LEVELS.map((l) => {
          const active = difficulty === l.id
          return (
            <button
              key={l.id}
              role="radio"
              aria-checked={active}
              onClick={() => setDifficulty(l.id)}
              title={l.hint}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-2 font-display font-bold text-sm transition ${
                active
                  ? 'bg-bloom-leaf text-white shadow-[0_3px_0_0_#25855c]'
                  : 'text-bloom-ink/60 hover:bg-white'
              }`}
            >
              <span className="text-base leading-none">{l.icon}</span>
              {l.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
