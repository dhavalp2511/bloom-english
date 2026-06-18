import { useSpeak } from '../hooks/useSpeech'

// A friendly speaker button that reads any text aloud.
export default function SpeakButton({ text, label = 'Hear it', className = '', rate = 0.95 }) {
  const { speak, speaking, supported } = useSpeak()
  if (!supported) return null
  return (
    <button
      type="button"
      onClick={() => speak(text, { rate })}
      className={`btn-ghost ${speaking ? 'animate-wiggle' : ''} ${className}`}
      title="Listen"
    >
      <span className="text-lg">🔊</span> {label}
    </button>
  )
}
