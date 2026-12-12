import { useState } from 'react'
import { agent, socials } from '../content.js'
import { Button, Heading, Photo, Reveal, Socials, Wipe } from '../ui.jsx'

export default function About() {
  const [open, setOpen] = useState(false)
  return (
    <section id="about" className="section-y bg-off">
      <div className="gutter mx-auto grid max-w-[1440px] items-center gap-12 lg:grid-cols-12 lg:gap-0">
        <Wipe from="bottom" className="group lg:col-span-6">
          <Photo id={agent.portrait} alt={`Portrait of ${agent.name}`} sizes="(min-width: 64rem) 46vw, 100vw" className="aspect-[4/5]" />
        </Wipe>
        <Reveal delay={120} className="stagger-soft lg:col-span-5 lg:col-start-8">
          <Heading text={agent.name} className="text-[clamp(1.75rem,3.6vw,3rem)] text-brand" />
          <p className="label mt-3 text-muted">{agent.title}</p>
          <div className="mt-8 space-y-5">
            {agent.bio.map((p) => <p key={p}>{p}</p>)}
          </div>
          <div id="bio-more" inert={!open} className={`grid transition-[grid-template-rows,opacity] ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
            <div className="space-y-5 overflow-hidden">
              {agent.more.map((p, i) => <p key={p} className={i === 0 ? 'pt-5' : ''}>{p}</p>)}
            </div>
          </div>
          <Button className="mt-8" aria-expanded={open} aria-controls="bio-more" onClick={() => setOpen(!open)}>
            {open ? 'Read Less' : 'Read More'}
          </Button>
          <p className="mt-10 border-t border-brand/15 pt-6 text-[13px] text-muted">{agent.licence}</p>
          <Socials items={socials} className="mt-5 text-brand" />
        </Reveal>
      </div>
    </section>
  )
}
