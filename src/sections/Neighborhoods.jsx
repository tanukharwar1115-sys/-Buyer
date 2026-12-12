import { useState } from 'react'
import { agent, neighborhoods } from '../content.js'
import { Arrow, Heading, Photo, Reveal } from '../ui.jsx'

/* Tall panels side by side; the one you point at opens up. Stacked on phones. */
export default function Neighborhoods({ onEnquire }) {
  const [open, setOpen] = useState(0)
  return (
    <section id="neighborhoods" className="section-y bg-raised">
      <div className="gutter mb-10 flex flex-col gap-5 lg:mb-16 lg:flex-row lg:items-end lg:justify-between">
        <Heading text="Neighborhoods" className="text-[clamp(2.6rem,6.4vw,5.5rem)]" />
        <p className="max-w-[34ch] text-muted lg:pb-3 lg:text-right">The parts of {agent.city} we know street by street.</p>
      </div>
      <Reveal className="gutter">
        <ul className="flex flex-col gap-3 lg:h-[72vh] lg:min-h-[480px] lg:flex-row">
          {neighborhoods.map((n, i) => (
            <li key={n.name} className={`min-w-0 transition-[flex-grow] duration-[900ms] lg:basis-0 ${i === open ? 'lg:grow-[4]' : 'lg:grow'}`}>
              <button
                type="button"
                onMouseEnter={() => setOpen(i)}
                onFocus={() => setOpen(i)}
                onClick={() => onEnquire(`I am looking for a home in ${n.name}.`)}
                aria-label={`${n.name}: enquire about homes here`}
                className="group relative block h-64 w-full overflow-hidden text-left lg:h-full"
              >
                <Photo id={n.image} alt="" sizes="(min-width: 64rem) 60vw, 100vw" className="!absolute inset-0" />
                <span className={`absolute inset-0 bg-night transition-opacity ${i === open ? 'opacity-25' : 'opacity-25 lg:opacity-55'}`} />
                <span className={`absolute inset-x-0 bottom-0 p-6 transition-opacity lg:w-[420px] lg:p-8 ${i === open ? '' : 'lg:opacity-0'}`}>
                  <span className="display block text-4xl lg:text-5xl">{n.name}</span>
                  <span className="mt-2 flex items-center gap-4">{n.note} <Arrow /></span>
                </span>
                <span aria-hidden="true" className={`display absolute bottom-8 left-1/2 hidden -translate-x-1/2 text-3xl whitespace-nowrap transition-opacity [writing-mode:vertical-rl] rotate-180 lg:block ${i === open ? 'opacity-0' : ''}`}>{n.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  )
}
