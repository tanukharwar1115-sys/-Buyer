import { useEffect, useRef, useState } from 'react'
import { agent, nav } from '../content.js'
import { Button } from '../ui.jsx'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const bar = useRef(null)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40)
      const root = document.documentElement
      bar.current.style.setProperty('--read', window.scrollY / Math.max(root.scrollHeight - innerHeight, 1))
    }
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : ''
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    const wide = matchMedia('(min-width: 80rem)')
    const onWide = () => wide.matches && setOpen(false)
    addEventListener('keydown', onKey)
    wide.addEventListener('change', onWide)
    return () => {
      removeEventListener('keydown', onKey)
      wide.removeEventListener('change', onWide)
      document.documentElement.style.overflow = ''
    }
  }, [open])

  const solid = scrolled && !open
  return (
    <header ref={bar} className={`fixed inset-x-0 top-0 z-40 transition-colors ${solid ? 'bg-white text-brand' : 'on-dark text-white'}`}>
      <div className={`gutter relative z-10 flex items-center justify-between transition-[height] xl:grid xl:grid-cols-[1fr_auto_1fr] ${scrolled ? 'h-[72px]' : 'h-[72px] lg:h-24'}`}>
        <a href="#top" onClick={() => setOpen(false)} className="display justify-self-start text-lg font-normal whitespace-nowrap lg:text-xl">
          {agent.name}
        </a>
        <nav aria-label="Main" className="hidden gap-9 xl:flex">
          {nav.map(([text, href]) => (
            <a key={href} href={href} className="label group py-3">
              <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0_1px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] group-hover:bg-[length:100%_1px]">{text}</span>
            </a>
          ))}
        </nav>
        <Button href="#contact" variant={solid ? 'accent' : 'accentOnDark'} className="justify-self-end max-xl:hidden">
          Book a Call
        </Button>
        <button
          type="button"
          className="-mr-3 flex size-12 flex-col items-center justify-center gap-2 xl:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(!open)}
        >
          <span className={`h-px w-7 bg-current transition-transform ${open ? 'translate-y-[4.5px] rotate-45' : ''}`} />
          <span className={`h-px w-7 bg-current transition-transform ${open ? '-translate-y-[4.5px] -rotate-45' : ''}`} />
        </button>
      </div>

      {/* Reading progress along the bottom edge of the bar. */}
      <div aria-hidden="true" className={`absolute inset-x-0 bottom-0 h-0.5 origin-left bg-accent transition-opacity ${solid ? 'opacity-100' : 'opacity-0'}`} style={{ transform: 'scaleX(var(--read, 0))' }} />

      <div
        id="mobile-menu"
        inert={!open}
        className={`gutter fixed inset-0 flex h-dvh flex-col justify-between overflow-y-auto bg-brand pt-28 pb-10 text-white transition-[opacity,visibility] xl:hidden ${open ? 'visible opacity-100' : 'invisible opacity-0'}`}
      >
        <nav aria-label="Mobile" className="flex flex-col gap-5">
          {nav.map(([text, href]) => (
            <a key={href} href={href} onClick={() => setOpen(false)} className="display py-1 text-2xl">
              {text}
            </a>
          ))}
        </nav>
        <Button href="#contact" variant="accentOnDark" onClick={() => setOpen(false)} className="mt-10 self-start">
          Book a Call
        </Button>
      </div>
    </header>
  )
}
