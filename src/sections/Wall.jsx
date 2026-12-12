import { useEffect, useRef } from 'react'
import { agent, wall } from '../content.js'
import { Button, Heading, Photo, reducedMotion } from '../ui.jsx'

const COLUMNS = 5
const MID = 2
const SET = 5 // photos per column, repeated three times so a column can loop forever
const LEAD = 2 // position of the opening photo within the middle column's set
const SPEEDS = [14, -18, 12, -16, 15] // pixels per second, neighbours in opposite directions

// Mixed heights, arranged so that edges never line up across columns.
const TALL = 'aspect-[4/5]'
const WIDE = 'aspect-[3/2]'
const SQUARE = 'aspect-square'
const SHAPES = [
  [WIDE, TALL, SQUARE, WIDE, TALL],
  [TALL, WIDE, TALL, SQUARE, WIDE],
  [SQUARE, TALL, 'aspect-[4/5] lg:aspect-[3/2]', TALL, WIDE],
  [WIDE, SQUARE, TALL, WIDE, TALL],
  [TALL, WIDE, WIDE, TALL, SQUARE],
]

const clamp = (n, lo = 0, hi = 1) => Math.min(Math.max(n, lo), hi)
const ease = (n) => (n < 0.5 ? 4 * n ** 3 : 1 - (2 - 2 * n) ** 3 / 2)
const phase = (t, from, to) => ease(clamp((t - from) / (to - from)))
const around = (n, m) => ((((n + m / 2) % m) + m) % m) - m / 2 // wraps to -m/2..m/2

/* One photo fills the screen, the camera pulls back to a slowly moving wall of
   homes, then the title box from the hero returns to close the page. */
function useScene() {
  const ref = useRef(null)
  useEffect(() => {
    if (reducedMotion) return
    const stage = ref.current
    const section = stage.parentElement
    const plane = stage.querySelector('[data-plane]')
    const lead = stage.querySelector('[data-centre]')
    const title = stage.querySelector('[data-title]')
    const columns = [...plane.children]
    const drift = SPEEDS.map(() => 0)
    let lastTime = 0
    let frame = 0

    const draw = (now) => {
      frame = requestAnimationFrame(draw)
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now
      const vh = stage.clientHeight
      const box = section.getBoundingClientRect()
      const t = clamp(-box.top / (box.height - vh))
      const back = phase(t, 0, 0.55)
      const show = phase(t, 0.6, 0.85)

      const fill = Math.max(stage.clientWidth / lead.offsetWidth, vh / lead.offsetHeight)
      plane.style.transform = `scale(${(fill ** (1 - back)).toFixed(4)})`

      const gap = parseFloat(getComputedStyle(plane).columnGap)
      columns.forEach((column, i) => {
        const loop = (column.offsetHeight + gap) / 3
        drift[i] = around(drift[i] + (back === 1 ? SPEEDS[i] * dt : 0), loop)
        // The middle column rests with the opening photo dead centre.
        const rest = i === MID ? column.offsetHeight / 2 - lead.offsetTop - lead.offsetHeight / 2 : 0
        column.style.transform = `translate3d(0, ${(rest + drift[i] * back).toFixed(2)}px, 0)`
      })

      title.style.opacity = show
      title.style.visibility = show > 0.02 ? 'visible' : 'hidden'
      title.style.transform = `translate3d(0, ${((1 - show) * 48).toFixed(1)}px, 0)`
    }

    // Only runs while the section is on screen.
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      lastTime = performance.now()
      if (entry.isIntersecting) frame = requestAnimationFrame(draw)
    })
    io.observe(section)
    return () => {
      io.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])
  return ref
}

export default function Wall() {
  const ref = useScene()
  return (
    <section aria-label="Book a call" className="bg-white motion-safe:h-[320vh]">
      <div ref={ref} className="sticky top-0 flex h-svh items-center justify-center overflow-hidden">
        <div data-plane aria-hidden="true" className="flex shrink-0 items-center gap-2.5 lg:gap-4">
          {SHAPES.map((shapes, c) => (
            <div key={c} className="relative flex w-[46vw] shrink-0 flex-col gap-2.5 lg:w-[23vw] lg:gap-4">
              {Array.from({ length: SET * 3 }, (_, r) => {
                const slot = r % SET
                const isLead = c === MID && slot === LEAD
                const id = isLead ? wall[0] : wall[1 + ((c * SET + slot) % (wall.length - 1))]
                return (
                  <div key={r} data-centre={(isLead && r === SET + LEAD) || undefined}>
                    <Photo id={id} parallax={false} sizes={isLead ? 'max(100vw, 150vh)' : '(min-width: 64rem) 50vw, 100vw'} className={shapes[slot]} />
                  </div>
                )
              })}
            </div>
          ))}
        </div>

        <div data-title className="on-dark absolute inset-x-6 mx-auto max-w-[760px] bg-brand px-6 py-12 text-center text-white sm:px-14 lg:py-16">
          <div aria-hidden="true" className="pointer-events-none absolute inset-3 border border-accent/70 lg:inset-4" />
          <Heading text={agent.name} className="optical-center text-[clamp(1.6rem,4vw,3.25rem)]" />
          <p className="mx-auto mt-4 max-w-[40ch] text-white/85">Your next home may not be listed yet. Let’s talk about what you are looking for.</p>
          <Button href="#enquiry" variant="accentOnDark" className="mt-8">Book a Call</Button>
        </div>
      </div>
    </section>
  )
}
