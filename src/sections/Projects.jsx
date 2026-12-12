import { useEffect, useRef, useState } from 'react'
import { projects, projectsBanner } from '../content.js'
import { Arrow, Button, Heading, Photo, reducedMotion, useScrollEffect } from '../ui.jsx'

// While the banner is pinned, its frame opens from a window to the full screen.
const open = (el, _p, box, vh) => {
  const t = Math.min(Math.max((vh * 0.5 - box.top) / (box.height - vh * 0.6), 0), 1)
  const rest = (1 - t) ** 2
  el.style.setProperty('--inset', `${(rest * 20).toFixed(2)}% ${(rest * 24).toFixed(2)}%`)
}

const count = projects.length
const wrap = (n) => ((n % count) + count) % count

/* A 3D carousel: cards stand in an arc, and dragging or the arrows turn it. */
function useCarousel() {
  const stage = useRef(null)
  const turn = useRef({ at: 0, to: 0, frame: 0, last: 0, drag: null, moved: false })
  const [active, setActive] = useState(0)

  const place = () => {
    const width = stage.current.children[0].offsetWidth
    ;[...stage.current.children].forEach((card, i) => {
      let o = wrap(i - turn.current.at)
      if (o > count / 2) o -= count
      const far = Math.abs(o)
      const side = Math.sign(o) * Math.min(far, 1) * 0.28 + o * 0.56
      card.style.transform = `translate(-50%, -50%) translate3d(${(side * width).toFixed(1)}px, 0, ${(-far * width * 0.62).toFixed(1)}px) rotateY(${(-Math.max(-1, Math.min(1, o)) * 46).toFixed(2)}deg)`
      card.style.opacity = Math.max(0, Math.min(1, 2.75 - far))
      card.style.zIndex = Math.round(20 - far * 4)
    })
  }
  const run = () => {
    const s = turn.current
    cancelAnimationFrame(s.frame)
    s.last = performance.now()
    const step = (now) => {
      const dt = Math.min((now - s.last) / 1000, 0.05)
      s.last = now
      s.at += (s.to - s.at) * (reducedMotion ? 1 : Math.min(dt * 7, 1))
      if (Math.abs(s.to - s.at) < 0.001) s.at = s.to
      place()
      if (s.at !== s.to || s.drag) s.frame = requestAnimationFrame(step)
    }
    s.frame = requestAnimationFrame(step)
  }
  const go = (to) => {
    turn.current.to = to
    setActive(wrap(Math.round(to)))
    run()
  }
  const show = (i) => {
    let o = wrap(i - turn.current.to)
    if (o > count / 2) o -= count
    go(turn.current.to + o)
  }

  useEffect(() => {
    place()
    const resize = new ResizeObserver(place)
    resize.observe(stage.current)
    return () => {
      resize.disconnect()
      cancelAnimationFrame(turn.current.frame)
    }
  }, [])

  const handlers = {
    onPointerDown(e) {
      turn.current.drag = { x: e.clientX, from: turn.current.to }
      turn.current.moved = false
    },
    onPointerMove(e) {
      const s = turn.current
      if (!s.drag) return
      const dx = e.clientX - s.drag.x
      if (!s.moved && Math.abs(dx) < 8) return
      if (!s.moved) {
        s.moved = true
        e.currentTarget.setPointerCapture(e.pointerId)
        run()
      }
      s.to = s.drag.from - dx / (stage.current.children[0].offsetWidth * 0.75)
    },
    onPointerUp() {
      const s = turn.current
      if (s.drag && s.moved) go(Math.round(s.to))
      s.drag = null
    },
    onPointerCancel() {
      const s = turn.current
      if (s.drag) go(Math.round(s.to))
      s.drag = null
    },
  }
  return { stage, active, show, step: (dir) => go(Math.round(turn.current.to) + dir), moved: () => turn.current.moved, handlers }
}

export default function Projects({ onEnquire }) {
  const banner = useScrollEffect(open)
  const { stage, active, show, step, moved, handlers } = useCarousel()
  const project = projects[active]

  return (
    <section id="projects" className="overflow-x-clip pb-16 lg:pb-[120px]">
      <div className="motion-safe:h-[170vh]">
        <div ref={banner} className="sticky top-0 flex h-svh items-center justify-center overflow-hidden">
          <div className="absolute inset-0 [clip-path:inset(var(--inset,0%))]">
            <Photo id={projectsBanner.image} alt={projectsBanner.alt} sizes="max(100vw, 160vh)" className="!absolute inset-0" />
            <div className="absolute inset-0 bg-night/40" />
          </div>
          <Heading text="New projects" className="relative text-[clamp(3.2rem,12vw,12rem)]" />
        </div>
      </div>

      <div {...handlers} className="mt-16 cursor-grab touch-pan-y select-none [perspective:1400px] active:cursor-grabbing lg:mt-24">
        <ul ref={stage} className="relative h-[min(96vw,62vh)] [transform-style:preserve-3d]">
          {projects.map((p, i) => (
            <li key={p.name} className="absolute top-1/2 left-1/2 h-full [aspect-ratio:4/5]">
              <button
                type="button"
                onClick={() => !moved() && (i === active ? onEnquire(`Please send me the details for ${p.name}.`) : show(i))}
                aria-label={i === active ? `Enquire about ${p.name}` : `Show ${p.name}`}
                className="group block size-full [&_img]:pointer-events-none"
              >
                <Photo id={p.image} alt="" parallax={false} sizes="(min-width: 64rem) 45vw, 100vw" className="size-full" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="gutter mx-auto mt-10 flex max-w-[980px] items-center justify-between gap-4">
        <button type="button" onClick={() => step(-1)} aria-label="Previous project" className="flex h-12 w-14 shrink-0 items-center justify-center border border-ivory/45 transition-colors hover:bg-ivory hover:text-night lg:w-16">
          <Arrow className="rotate-180" />
        </button>
        <div aria-live="polite" className="text-center">
          <h3 key={project.name} className="display animate-[fade-up_600ms_ease-out] text-3xl lg:text-5xl">{project.name}</h3>
          <p className="mt-2 text-muted">{project.area}, from <span className="whitespace-nowrap">{project.from}</span>. {project.status}.</p>
        </div>
        <button type="button" onClick={() => step(1)} aria-label="Next project" className="flex h-12 w-14 shrink-0 items-center justify-center border border-ivory/45 transition-colors hover:bg-ivory hover:text-night lg:w-16">
          <Arrow />
        </button>
      </div>
      <div className="mt-8 text-center">
        <Button onClick={() => onEnquire(`Please send me the details for ${project.name}.`)}>Enquire about this project</Button>
      </div>
    </section>
  )
}
