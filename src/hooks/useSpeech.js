import { useCallback, useEffect, useRef, useState } from 'react'

// Text-to-speech using the browser's free Web Speech API.
export function useSpeak() {
  const [speaking, setSpeaking] = useState(false)
  const [supported] = useState(() => typeof window !== 'undefined' && 'speechSynthesis' in window)

  const speak = useCallback(
    (text, { rate = 0.95, pitch = 1 } = {}) => {
      if (!supported || !text) return
      window.speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(text)
      u.lang = 'en-US'
      u.rate = rate
      u.pitch = pitch
      // Prefer a natural English voice when one is available.
      const voices = window.speechSynthesis.getVoices()
      const en = voices.find((v) => /en[-_]US/i.test(v.lang) && /female|samantha|zira|google/i.test(v.name))
      if (en) u.voice = en
      u.onstart = () => setSpeaking(true)
      u.onend = () => setSpeaking(false)
      u.onerror = () => setSpeaking(false)
      window.speechSynthesis.speak(u)
    },
    [supported]
  )

  const stop = useCallback(() => {
    if (supported) window.speechSynthesis.cancel()
    setSpeaking(false)
  }, [supported])

  return { speak, stop, speaking, supported }
}

// Speech recognition (listening to the learner) using the Web Speech API.
export function useListen() {
  const recognitionRef = useRef(null)
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [supported] = useState(
    () =>
      typeof window !== 'undefined' &&
      ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)
  )

  useEffect(() => {
    if (!supported) return
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    const rec = new SR()
    rec.lang = 'en-US'
    rec.interimResults = false
    rec.maxAlternatives = 3
    rec.onresult = (e) => {
      const best = e.results[0][0].transcript
      setTranscript(best)
    }
    rec.onend = () => setListening(false)
    rec.onerror = () => setListening(false)
    recognitionRef.current = rec
    return () => rec.abort()
  }, [supported])

  const start = useCallback(() => {
    if (!supported || !recognitionRef.current) return
    setTranscript('')
    try {
      recognitionRef.current.start()
      setListening(true)
    } catch {
      /* already started */
    }
  }, [supported])

  const stop = useCallback(() => {
    recognitionRef.current?.stop()
    setListening(false)
  }, [])

  // Stable identity so callers can safely list it in dependency arrays.
  const reset = useCallback(() => setTranscript(''), [])

  return { start, stop, listening, transcript, supported, reset }
}

// Simple word-similarity score (0..100) for friendly pronunciation feedback.
export function scoreMatch(target, spoken) {
  const norm = (s) => s.toLowerCase().replace(/[^a-z\s]/g, '').trim()
  const a = norm(target)
  const b = norm(spoken)
  if (!b) return 0
  if (a === b) return 100
  // Levenshtein distance.
  const m = a.length
  const n = b.length
  const dp = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)])
  for (let j = 0; j <= n; j++) dp[0][j] = j
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      )
    }
  }
  const dist = dp[m][n]
  return Math.max(0, Math.round((1 - dist / Math.max(m, n)) * 100))
}
