import { useRef, useState } from 'react'
import { testimonials } from '../content.js'
import { Reveal } from '../ui.jsx'

export default function Testimonials() {
  const track = useRef(null)
  const [index, setIndex] = useState(0)
  const go = (i) => track.current.scrollTo({ left: i * track.current.clientWidth, behavior: 'smooth' })

  return (
    <section aria-label="Client testimonials" className="section-y">
      <Reveal>
        <div
          ref={track}
          tabIndex={0}
          role="group"
          aria-label="Testimonials, scroll sideways"
          onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
        >
          {testimonials.map((t, i) => (
            <figure key={i} className="gutter flex w-full shrink-0 snap-center flex-col items-center justify-center text-center">
              <blockquote className={`max-w-[22em] display text-[clamp(1.75rem,4vw,3.25rem)] !leading-[1.3] text-balance text-ivory ${i === index ? 'quote-active' : ''}`}>
                {`“${t.quote}”`.split(' ').map((word, w) => (
                  <span key={w} className="quote-word" style={{ '--delay': `${200 + w * 55}ms` }}>{word} </span>
                ))}
              </blockquote>
              <figcaption className="mt-8 lg:mt-12">
                <span className="label block">{t.by}</span>
                <span className="text-muted">{t.detail}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-6 flex justify-center lg:mt-10">
          {testimonials.map((_, i) => (
            <button key={i} type="button" onClick={() => go(i)} aria-label={`Testimonial ${i + 1}`} aria-current={i === index} className="flex size-11 items-center justify-center">
              <span className={`size-2 rounded-full border transition-colors ${i === index ? 'border-accent bg-accent' : 'border-ivory'}`} />
            </button>
          ))}
        </div>
      </Reveal>
    </section>
  )
}
