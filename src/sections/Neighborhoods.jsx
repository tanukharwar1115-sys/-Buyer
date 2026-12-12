import { agent, neighborhoods } from '../content.js'
import { Heading, Photo, Reveal, useScrollEffect } from '../ui.jsx'

// Editorial placement: each card has its own width, offset and colour block.
const layout = [
  { card: 'lg:col-span-7', ratio: 'lg:aspect-[7/5]', block: '-left-6 -bottom-6 lg:-left-16 lg:-bottom-10 right-1/3 top-1/3' },
  { card: 'lg:col-span-4 lg:col-start-9 lg:mt-40', ratio: 'lg:aspect-[4/5]', block: '-right-6 -top-6 lg:-right-16 lg:-top-10 left-1/3 bottom-1/3' },
  { card: 'lg:col-span-4 lg:col-start-2 lg:-mt-4', ratio: 'lg:aspect-[4/5]', block: '-left-6 -top-6 lg:-left-10 lg:-top-10 right-1/3 bottom-1/3' },
  { card: 'lg:col-span-6 lg:col-start-7 lg:mt-28', ratio: 'lg:aspect-[7/5]', block: '-right-6 -bottom-6 lg:-right-16 lg:-bottom-10 left-1/3 top-1/3' },
]

// The blocks drift against the photos as you scroll, which gives the layers depth.
const float = (el, p) => {
  el.style.transform = `translate3d(0, ${(p * (innerWidth < 1024 ? 20 : 56)).toFixed(1)}px, 0)`
}
const NavyBlock = ({ className }) => <div ref={useScrollEffect(float)} aria-hidden="true" className={`absolute bg-brand ${className}`} />

export default function Neighborhoods({ onEnquire }) {
  return (
    <section id="neighborhoods" className="section-y overflow-hidden bg-off">
      <div className="gutter mx-auto max-w-[1440px]">
        <div className="mb-16 lg:mb-24">
          <Heading text="Neighborhoods" className="text-[clamp(1.25rem,3.6vw,2.75rem)] text-brand" />
          <Reveal as="p" delay={300} className="mt-3 max-w-[48ch] text-muted">The parts of {agent.city} we know street by street.</Reveal>
        </div>
        <ul className="grid gap-16 sm:gap-20 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-16">
          {neighborhoods.map((n, i) => (
            <Reveal as="li" key={n.name} className={`relative lg:self-start ${layout[i % 4].card}`}>
              <NavyBlock className={layout[i % 4].block} />
              <button type="button" onClick={() => onEnquire(`I am looking for a home in ${n.name}.`)} className="group relative block w-full text-left" aria-label={`${n.name}: enquire about homes here`}>
                <Photo id={n.image} alt="" sizes="(min-width: 64rem) 55vw, 100vw" className={`aspect-[4/3] ${layout[i % 4].ratio}`} />
                {/* Always visible on touch screens, revealed on hover or focus elsewhere. */}
                <span className="absolute inset-x-0 bottom-0 block bg-brand/85 px-6 py-5 text-white transition-[opacity,translate] lg:px-8 lg:py-6 [@media(hover:hover)]:translate-y-4 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-visible:translate-y-0 [@media(hover:hover)]:group-focus-visible:opacity-100">
                  <span className="display block text-xl lg:text-2xl">{n.name}</span>
                  <span className="mt-1 block text-white/80">{n.note}</span>
                </span>
              </button>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
