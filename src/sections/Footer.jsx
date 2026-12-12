import { agent, demoNotice, nav, socials } from '../content.js'
import { Letters, Socials, useInView } from '../ui.jsx'

export default function Footer() {
  const name = useInView()
  return (
    <footer className="on-dark border-t border-white/20 bg-brand text-white">
      <div className="gutter py-16 lg:py-20">
        <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <a href="#top" className="display text-2xl">{agent.name}</a>
            <p className="mt-2 text-[13px] text-white/75">{agent.licence}</p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 sm:flex sm:flex-wrap">
            {nav.map(([text, href]) => (
              <a key={href} href={href} className="label py-3 text-white/85 transition-colors hover:text-white">{text}</a>
            ))}
          </nav>
          <Socials items={socials} />
        </div>
        <p ref={name} aria-hidden="true" className="letters display optical-center mt-16 text-[clamp(1.25rem,6.6vw,7rem)] leading-none whitespace-nowrap text-accent/35 lg:mt-24">
          <Letters text={agent.name} step={60} />
        </p>
        <p className="mt-16 text-xs text-white/70">© {new Date().getFullYear()} {agent.name}. All rights reserved. {demoNotice}</p>
      </div>
    </footer>
  )
}
