import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useApp } from '../state/AppContext'
import BadgePopup from './BadgePopup'

const NAV = [
  { to: '/', label: 'Home', icon: '🏠', end: true },
  { to: '/words', label: 'Words', icon: '📚' },
  { to: '/speak', label: 'Speak', icon: '🗣️' },
  { to: '/read', label: 'Read', icon: '📖' },
  { to: '/write', label: 'Write', icon: '✍️' },
  { to: '/play', label: 'Play', icon: '🎮' },
]

export default function Layout() {
  const { levelInfo, xp, streak, showGujarati, toggleGujarati, name } = useApp()
  const location = useLocation()

  return (
    <div className="min-h-screen flex flex-col">
      <BadgePopup />

      {/* Header */}
      <header className="sticky top-0 z-30 backdrop-blur bg-white/60 border-b border-white/70">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
          <NavLink to="/" className="flex items-center gap-2 font-display font-extrabold text-xl">
            <span className="text-2xl animate-float">🌸</span>
            <span className="bg-gradient-to-r from-bloom-rose to-bloom-lav bg-clip-text text-transparent">
              Bloom
            </span>
          </NavLink>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <div className="chip bg-bloom-peach/30 text-bloom-ink" title="Day streak">
              🔥 <b>{streak}</b>
            </div>
            <div className="chip bg-bloom-sky/25 text-bloom-ink" title="Level">
              ⭐ Lv <b>{levelInfo.level}</b>
            </div>
            <button
              onClick={toggleGujarati}
              className={`chip border ${
                showGujarati
                  ? 'bg-bloom-lav/20 border-bloom-lav/50 text-bloom-lav'
                  : 'bg-white/60 border-bloom-pink/20 text-bloom-ink/60'
              }`}
              title="Toggle Gujarati translations"
            >
              <span lang="gu">ગુ</span> {showGujarati ? 'on' : 'off'}
            </button>
          </div>
        </div>

        {/* XP bar */}
        <div className="max-w-5xl mx-auto px-4 pb-2">
          <div className="h-2 rounded-full bg-white/70 overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-bloom-rose via-bloom-peach to-bloom-mint"
              initial={{ width: 0 }}
              animate={{ width: `${levelInfo.pct}%` }}
              transition={{ type: 'spring', stiffness: 80 }}
            />
          </div>
          <div className="text-[11px] text-bloom-ink/50 mt-1 font-semibold">
            {xp} XP · {levelInfo.intoLevel}/{levelInfo.levelNeed} to level {levelInfo.level + 1}
            {name ? ` · Hi, ${name}! 💛` : ''}
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-6 pb-28">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Outlet />
        </motion.div>
      </main>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/80 backdrop-blur border-t border-white/70">
        <div className="max-w-5xl mx-auto px-2 py-2 grid grid-cols-6 gap-1">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 py-1.5 rounded-2xl text-xs font-display font-bold transition ${
                  isActive ? 'bg-bloom-rose text-white shadow-soft' : 'text-bloom-ink/60 hover:bg-white'
                }`
              }
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
