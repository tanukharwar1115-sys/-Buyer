import { useEffect, useRef, useState } from 'react'
import { filmAllowed } from '../Film.jsx'
import { agent, hero } from '../content.js'
import { Button, Letters, reducedMotion } from '../ui.jsx'
import { villaReady } from '../ready.js'

const delay = (ms) => ({ '--delay': `${ms}ms` })
const clamp = (n) => Math.min(Math.max(n, 0), 1)
const FLOORS = ['Pool terrace', 'Living and kitchen', 'Three bedrooms', 'Roof terrace']
// When each block of text is on screen, as scroll progress: in, full, full, out.
const CUES = [
  [-1, -1, 0.08, 0.16],
  [0.28, 0.36, 0.56, 0.64],
  [0.78, 0.88, 2, 2],
]

/* A 3D villa that assembles, opens floor by floor, then settles into evening
   as the visitor scrolls. Dragging turns it. */
export default function Hero({ covered, onReplay }) {
  const section = useRef(null)
  const canvas = useRef(null)
  const villa = useRef(null)
  const labels = useRef(null)
  const texts = useRef([])
  const visible = useRef(true)
  const isCovered = useRef(covered)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    import('../villa.js')
      .then(({ createVilla }) => {
        if (cancelled) return
        villa.current = createVilla(canvas.current, {
          still: reducedMotion,
          onLabels(points, opacity) {
            labels.current.style.opacity = opacity
            points.forEach(([x, y], i) => {
              const node = labels.current.children[i]
              node.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
              node.toggleAttribute('data-flip', x > innerWidth - 190)
            })
          },
        })
        if (!isCovered.current && !reducedMotion) {
          villa.current.assemble()
          villa.current.play()
        }
      })
      .catch(() => setFailed(true))
      .finally(villaReady.resolve)
    return () => {
      cancelled = true
      villa.current?.dispose()
      villa.current = null
    }
  }, [])

  // The villa starts building when the opening film lifts.
  useEffect(() => {
    isCovered.current = covered
    if (covered || reducedMotion) return
    villa.current?.assemble()
    villa.current?.play()
  }, [covered])

  useEffect(() => {
    if (reducedMotion) return
    const onScroll = () => {
      const box = section.current.getBoundingClientRect()
      const p = clamp(-box.top / (box.height - innerHeight))
      villa.current?.scrub(p)
      texts.current.forEach((node, i) => {
        const [a, b, c, d] = CUES[i]
        const on = Math.min(clamp((p - a) / (b - a || 1)), 1 - clamp((p - c) / (d - c || 1)))
        node.style.opacity = on
        node.style.visibility = on > 0.02 ? 'visible' : 'hidden'
        node.style.transform = `translate3d(0, ${((p < b ? 1 - on : on - 1) * 40).toFixed(1)}px, 0)`
      })
    }
    const io = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting
      if (entry.isIntersecting && !isCovered.current) villa.current?.play()
      else villa.current?.pause()
    })
    io.observe(section.current)
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    return () => {
      io.disconnect()
      removeEventListener('scroll', onScroll)
    }
  }, [])

  const drag = useRef(null)
  const onPointerDown = (e) => {
    drag.current = e.clientX
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e) => {
    if (drag.current === null) return
    villa.current?.turn((drag.current - e.clientX) * 0.28)
    drag.current = e.clientX
  }
  const onPointerUp = () => (drag.current = null)

  const panel = 'col-start-1 row-start-1 self-end lg:self-center'
  const set = (i) => (node) => void (texts.current[i] = node)
  return (
    <section ref={section} id="top" className="motion-safe:h-[420vh]">
      <div className="sticky top-0 h-svh overflow-hidden bg-[radial-gradient(circle_at_68%_42%,#33312d_0%,#1b1b1b_42%,#121314_72%)]">
        {failed ? (
          <img src={hero.poster} alt="" className="absolute inset-0 size-full object-cover opacity-50" />
        ) : (
          <canvas
            ref={canvas}
            role="img"
            aria-label="3D model of a three-level villa with a pool"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className="absolute inset-0 size-full cursor-grab touch-pan-y active:cursor-grabbing"
          />
        )}
        <ul ref={labels} aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0">
          {FLOORS.map((name) => (
            <li key={name} className="group absolute top-0 left-0">
              <span className="absolute size-2 -translate-1/2 rounded-full bg-accent" />
              <span className="absolute top-0 left-0 h-px w-6 bg-accent group-data-flip:right-0 group-data-flip:left-auto lg:w-12" />
              <span className="label absolute left-7 -translate-y-1/2 group-data-flip:right-7 group-data-flip:left-auto lg:group-data-flip:right-13 lg:group-data-flip:left-auto bg-night/80 px-2 py-1 text-xs whitespace-nowrap lg:left-13 lg:text-sm">{name}</span>
            </li>
          ))}
        </ul>

        <div className="pointer-events-none absolute inset-y-0 left-0 w-3/5 bg-linear-to-r from-night via-night/75 to-transparent max-lg:hidden" />
        <div className="gutter pointer-events-none relative grid h-full grid-cols-1 pt-24 pb-24 lg:max-w-[46%] lg:pb-12 [&_a]:pointer-events-auto">
          <div ref={set(0)} className={panel}>
            <h1 className="hero-play display text-[clamp(2.9rem,6.6vw,6.5rem)] leading-[0.98]">
              <Letters text="Luxury living," start={200} step={28} />{' '}
              <span className="block"><Letters text="redefined" start={560} step={28} /></span>
            </h1>
            <p className="hero-rise mt-5 max-w-[40ch] text-ivory/85 lg:mt-7 lg:text-lg" style={delay(900)}>
              A private collection of homes in {agent.city}, chosen for their setting, their architecture and the life they make possible.
            </p>
            <div className="hero-rise mt-7 flex flex-wrap gap-3 lg:mt-9" style={delay(1100)}>
              <Button href="#properties" variant="accent">View properties</Button>
              <Button href="#about" className="max-sm:hidden">Meet the agent</Button>
            </div>
          </div>
          <div ref={set(1)} className={`${panel} motion-reduce:hidden`}>
            <h2 className="display text-[clamp(2.5rem,5.2vw,5rem)]">Look inside, floor by floor</h2>
            <p className="mt-5 max-w-[38ch] text-ivory/85 lg:text-lg">Know how a home is laid out before you step through the door.</p>
          </div>
          <div ref={set(2)} className={`${panel} motion-reduce:hidden`}>
            <h2 className="display text-[clamp(2.5rem,5.2vw,5rem)]">Then stay for the evening</h2>
            <p className="mt-5 max-w-[38ch] text-ivory/85 lg:text-lg">The pool lit, the lamps on, nobody in a hurry. Come and see one in person.</p>
            <Button href="#contact" variant="accent" className="mt-8">Book a call</Button>
          </div>
        </div>

        {filmAllowed && (
          <div className="absolute right-4 bottom-5 left-6 flex items-center justify-between text-ivory/80 lg:right-14 lg:bottom-8 lg:left-auto lg:gap-2">
            {failed ? <span /> : <span className="label rounded-[3px] bg-night/70 px-3 py-2.5">Drag to turn</span>}
            <button type="button" onClick={onReplay} className="label rounded-[3px] bg-night/70 px-3 py-2.5 transition-colors hover:text-accent">Play film</button>
          </div>
        )}
      </div>
    </section>
  )
}
