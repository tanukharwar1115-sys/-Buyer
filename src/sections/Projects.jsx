import { useEffect, useRef } from 'react'
import { projects, projectsBanner } from '../content.js'
import { Arrow, Heading, Photo, Reveal, reducedMotion, useScrollEffect } from '../ui.jsx'

// While the banner is pinned, its frame opens from a window to the full screen.
const open = (el, _p, box, vh) => {
  const t = Math.min(Math.max((vh * 0.5 - box.top) / (box.height - vh * 0.6), 0), 1)
  const rest = (1 - t) ** 2
  el.style.setProperty('--inset', `${(rest * 20).toFixed(2)}% ${(rest * 24).toFixed(2)}%`)
}

/* Mouse users can drag the row; touch already scrolls it natively. */
function useDragScroll() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    let drag = null
    let timer = 0
    const down = (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return
      clearTimeout(timer)
      drag = { x: e.clientX, left: el.scrollLeft, moved: false }
    }
    const move = (e) => {
      if (!drag) return
      const dx = e.clientX - drag.x
      if (!drag.moved && Math.abs(dx) < 6) return
      drag.moved = true
      el.style.scrollSnapType = 'none'
      el.scrollLeft = drag.left - dx
    }
    const up = () => {
      if (!drag) return
      const { moved, left } = drag
      drag = null
      if (!moved) return
      // Settle on a card in the direction of the drag, then restore snapping.
      const step = el.firstElementChild.offsetWidth
      const round = el.scrollLeft > left ? Math.ceil : Math.floor
      el.scrollTo({ left: round(el.scrollLeft / step) * step, behavior: reducedMotion ? 'auto' : 'smooth' })
      timer = setTimeout(() => (el.style.scrollSnapType = ''), 800)
      // The click that follows a drag should not press a button.
      const swallow = (e) => e.stopPropagation()
      addEventListener('click', swallow, { capture: true, once: true })
      setTimeout(() => removeEventListener('click', swallow, { capture: true }), 0)
    }
    el.addEventListener('pointerdown', down)
    addEventListener('pointermove', move)
    addEventListener('pointerup', up)
    addEventListener('pointercancel', up)
    return () => {
      clearTimeout(timer)
      el.removeEventListener('pointerdown', down)
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', up)
      removeEventListener('pointercancel', up)
    }
  }, [])
  return ref
}

export default function Projects({ onEnquire }) {
  const track = useDragScroll()
  const banner = useScrollEffect(open)
  const move = (dir) => track.current.scrollBy({ left: dir * track.current.firstElementChild.offsetWidth, behavior: 'smooth' })

  return (
    <section id="projects" className="pb-16 lg:pb-[120px]">
      <div className="motion-safe:h-[170vh]">
        <div ref={banner} className="sticky top-0 flex h-svh items-center justify-center overflow-hidden">
          <div className="absolute inset-0 [clip-path:inset(var(--inset,0%))]">
            <Photo id={projectsBanner.image} alt={projectsBanner.alt} sizes="max(100vw, 160vh)" className="!absolute inset-0" />
          </div>
          <div className="relative bg-brand px-8 py-8 text-white sm:px-16 sm:py-12">
            <Heading text="New Projects" className="optical-center text-[clamp(1.4rem,3.6vw,2.75rem)]" />
          </div>
        </div>
      </div>

      <div className="gutter flex justify-end gap-3 py-8 text-brand">
        {[-1, 1].map((dir) => (
          <button
            key={dir}
            type="button"
            onClick={() => move(dir)}
            aria-label={dir < 0 ? 'Previous projects' : 'More projects'}
            className="flex h-11 w-16 items-center justify-center rounded-full border border-brand transition-colors hover:bg-brand hover:text-white"
          >
            <Arrow className={dir < 0 ? 'rotate-180' : ''} />
          </button>
        ))}
      </div>

      <ul ref={track} className="no-scrollbar flex snap-x snap-mandatory scroll-pl-6 overflow-x-auto cursor-grab overscroll-x-contain pl-6 select-none active:cursor-grabbing lg:scroll-pl-16 lg:pl-16 [&_img]:pointer-events-none">
        {projects.map((p, i) => (
          <Reveal as="li" key={p.name} delay={Math.min(i, 3) * 120} className="w-[78vw] max-w-[400px] shrink-0 snap-start pr-5 lg:pr-8">
            <div className="group">
              <Photo id={p.image} alt="" parallax={false} sizes="400px" className="aspect-[4/5]" />
              <p className="label mt-5 text-muted">{p.status}</p>
              <h3 className="display mt-2 text-xl text-brand">{p.name}</h3>
              <p className="mt-1">{p.area}, from <span className="whitespace-nowrap">{p.from}</span></p>
              <button type="button" onClick={() => onEnquire(`Please send me the details for ${p.name}.`)} className="label mt-2 flex min-h-11 items-center gap-4 text-brand" aria-label={`Enquire about ${p.name}`}>
                Enquire
                <Arrow className="transition-transform group-hover:translate-x-2" />
              </button>
            </div>
          </Reveal>
        ))}
      </ul>
    </section>
  )
}
