import { useEffect, useState } from 'react'
import { translateToGujarati } from '../api/content'
import { useApp } from '../state/AppContext'

// Shows the Gujarati translation of `text` when the user has translations on.
// Translations are fetched lazily and cached.
export default function GujaratiText({ text, className = '', prefix = '' }) {
  const { showGujarati } = useApp()
  const [gu, setGu] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let alive = true
    if (!showGujarati || !text) {
      setGu('')
      return
    }
    setLoading(true)
    translateToGujarati(text).then((t) => {
      if (alive) {
        setGu(t)
        setLoading(false)
      }
    })
    return () => {
      alive = false
    }
  }, [text, showGujarati])

  if (!showGujarati) return null
  if (loading) return <span className={`text-bloom-lav/70 italic ${className}`}>અનુવાદ…</span>
  if (!gu) return null
  return (
    <span className={`text-bloom-lav font-semibold ${className}`} lang="gu">
      {prefix}
      {gu}
    </span>
  )
}
