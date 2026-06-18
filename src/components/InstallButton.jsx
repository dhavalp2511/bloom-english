import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

// Standalone = already installed (launched from the home screen).
const isStandalone = () =>
  window.matchMedia?.('(display-mode: standalone)').matches ||
  window.navigator.standalone === true

const isIOS = () =>
  /iphone|ipad|ipod/i.test(window.navigator.userAgent) && !window.MSStream

// "Install Bloom" — uses the native prompt where available, otherwise guides
// iPhone users through Share → Add to Home Screen.
export default function InstallButton() {
  const [deferred, setDeferred] = useState(null)
  const [installed, setInstalled] = useState(() => (typeof window !== 'undefined' ? isStandalone() : true))
  const [showIosHelp, setShowIosHelp] = useState(false)

  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault()
      setDeferred(e)
    }
    const onInstalled = () => {
      setInstalled(true)
      setDeferred(null)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  if (installed) return null

  const ios = isIOS()
  // On non-iOS, only show once the browser says it's installable.
  if (!ios && !deferred) return null

  const handleClick = async () => {
    if (deferred) {
      deferred.prompt()
      const { outcome } = await deferred.userChoice
      if (outcome === 'accepted') setInstalled(true)
      setDeferred(null)
    } else if (ios) {
      setShowIosHelp((v) => !v)
    }
  }

  return (
    <div className="card flex flex-col gap-3 border-2 border-bloom-coral/30 bg-bloom-coral/5">
      <div className="flex items-center gap-3">
        <span className="text-3xl">📲</span>
        <div className="flex-1">
          <h3 className="font-display font-extrabold text-lg leading-tight">Add Bloom to your phone</h3>
          <p className="text-bloom-ink/60 text-sm">Open it like an app, even offline. No app store needed.</p>
        </div>
        <button className="btn-pink shrink-0" onClick={handleClick}>
          {ios && !deferred ? 'How?' : 'Install'}
        </button>
      </div>

      <AnimatePresence>
        {showIosHelp && (
          <motion.ol
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="text-bloom-ink/75 text-sm space-y-1 pl-1 overflow-hidden"
          >
            <li>1. Tap the <b>Share</b> button <span className="text-bloom-coral">⬆️</span> at the bottom of Safari.</li>
            <li>2. Scroll down and tap <b>Add to Home Screen</b>.</li>
            <li>3. Tap <b>Add</b> — then open Bloom 🌸 from your home screen!</li>
          </motion.ol>
        )}
      </AnimatePresence>
    </div>
  )
}
