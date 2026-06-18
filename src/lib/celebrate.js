import confetti from 'canvas-confetti'

const colors = ['#ff7eb3', '#ffb86c', '#7be0ad', '#6cc6ff', '#b08bff', '#ffe04b']

export function celebrate() {
  confetti({ particleCount: 90, spread: 70, origin: { y: 0.7 }, colors })
}

export function bigCelebrate() {
  const end = Date.now() + 700
  ;(function frame() {
    confetti({ particleCount: 6, angle: 60, spread: 55, origin: { x: 0 }, colors })
    confetti({ particleCount: 6, angle: 120, spread: 55, origin: { x: 1 }, colors })
    if (Date.now() < end) requestAnimationFrame(frame)
  })()
}
