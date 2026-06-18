import { AnimatePresence, motion } from 'framer-motion'
import { useEffect } from 'react'
import { useApp } from '../state/AppContext'
import { bigCelebrate } from '../lib/celebrate'

export default function BadgePopup() {
  const { justEarned, clearEarned } = useApp()

  useEffect(() => {
    if (justEarned) {
      bigCelebrate()
      const t = setTimeout(clearEarned, 4200)
      return () => clearTimeout(t)
    }
  }, [justEarned, clearEarned])

  return (
    <AnimatePresence>
      {justEarned && (
        <motion.div
          className="fixed inset-x-0 top-6 z-50 flex justify-center px-4"
          initial={{ y: -80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -80, opacity: 0 }}
        >
          <button
            onClick={clearEarned}
            className="card flex items-center gap-3 !py-4 !px-6 border-2 border-bloom-peach"
          >
            <span className="text-3xl animate-wiggle">🏆</span>
            <span className="text-left">
              <span className="block font-display text-sm text-bloom-rose">New badge unlocked!</span>
              <span className="block font-display font-extrabold text-lg">{justEarned.label}</span>
            </span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
