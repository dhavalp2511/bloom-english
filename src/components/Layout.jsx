import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useApp } from '../state/AppContext'
import BadgePopup from './BadgePopup'

const NAV = [
  { to: '/', label: 'Home', icon: '🏡', end: true },
  { to: '/words', label: 'Words', icon: '🌱' },
  { to: '/speak', label: 'Speak', icon: '🗣️' },
  { to: '/read', label: 'Read', icon: '📖' },
  { to: '/write', label: 'Write', icon: '✍️' },
  { to: '/play', label: 'Play', icon: '🎲' },
]

// Signature element: progress is a growing vine. The fill is the vine, a
// blooming flower sits at the growing tip, and a leaf sprouts per level.
function Vine({ pct, level }) {
  const leaves = Math.min(level - 1, 6)
  return (
    <div className="relative h-3 rounded-full bg-bloom-leaf/15 overflow-visible">
      <motion.div
        className="h-full rounded-full bg-gradient-to-r from-bloom-leaf via-bloom-leaf to-bloom-honey"
        initial={{ width: 0 }}
        animate={{ width: `${Math.max(pct, 4)}%` }}
        transition={{ type: 'spring', stiffness: 70, damping: 18 }}
      />
      <motion.span
        className="absolute -top-2 text-base"
        initial={{ left: 0 }}
        animate={{ left: `calc(${Math.max(pct, 4)}% - 8px)` }}
        transition={{ type: 'spring', stiffness: 70, damping: 18 }}
        aria-hidden
      >
        🌸
      </motion.span>
      {Array.from({ length: leaves }).map((_, i) => (
        <span
          key={i}
          className="absolute -bottom-1 text-[10px] opacity-70"
          style={{ left: `${((i + 1) / 8) * 100}%` }}
          aria-hidden
        >
          🍃
        </span>
      ))}
    </div>
  )
}

export default function Layout() {
  const { levelInfo, xp, streak, showGujarati, toggleGujarati, name } = useApp()
  const location = useLocation()

  return (
    <div className="min-h-screen flex flex-col">
      <BadgePopup />

      {/* Header */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-bloom-cream/70 border-b border-white/60">
        <div className="max-w-3xl mx-auto px-4 pt-3 flex items-center gap-3">
          <NavLink
            to="/"
            className="flex items-center gap-1.5 font-display font-extrabold text-2xl tracking-tight"
          >
            <span className="text-2xl animate-float">🌸</span>
            <span className="text-bloom-ink">
              Bloom
            </span>
          </NavLink>

          <div className="ml-auto flex items-center gap-2">
            <span className="chip bg-bloom-honey/20 text-bloom-ink" title={`${streak}-day streak`}>
              🔥 <b>{streak}</b>
            </span>
            <span className="chip bg-bloom-leaf/15 text-bloom-ink" title="Level">
              Lv <b>{levelInfo.level}</b>
            </span>
            <button
              onClick={toggleGujarati}
              aria-pressed={showGujarati}
              className={`chip border transition ${
                showGujarati
                  ? 'bg-bloom-iris/15 border-bloom-iris/40 text-bloom-iris'
                  : 'bg-white/60 border-bloom-ink/10 text-bloom-ink/50'
              }`}
              title="Show Gujarati translations"
            >
              <span lang="gu" className="text-base leading-none">ગુ</span>
            </button>
          </div>
        </div>

        {/* Growing-vine progress */}
        <div className="max-w-3xl mx-auto px-4 pt-2.5 pb-3">
          <Vine pct={levelInfo.pct} level={levelInfo.level} />
          <div className="text-[11px] text-bloom-ink/50 mt-2 font-bold">
            {xp} XP · {levelInfo.intoLevel}/{levelInfo.levelNeed} to level {levelInfo.level + 1}
            {name ? ` · welcome back, ${name} 💛` : ''}
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-6 pb-32">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: 'easeOut' }}
        >
          <Outlet />
        </motion.div>
      </main>

      {/* Bottom nav (safe-area aware) */}
      <nav
        className="fixed bottom-0 inset-x-0 z-30 bg-bloom-cream/85 backdrop-blur-md border-t border-white/70"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="max-w-3xl mx-auto px-1.5 py-2 grid grid-cols-6 gap-0.5">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 py-1.5 min-h-[3rem] rounded-2xl text-[11px] font-display font-bold transition ${
                  isActive
                    ? 'bg-bloom-coral text-white shadow-[0_4px_0_0_#d9533f]'
                    : 'text-bloom-ink/55 hover:bg-white/70'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={`text-xl leading-none ${isActive ? 'animate-sway' : ''}`}>{item.icon}</span>
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
