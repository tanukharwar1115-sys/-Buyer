import { useRef, useState } from 'react'
import { filmAllowed } from '../Film.jsx'
import { agent, hero } from '../content.js'
import { Button, Letters, reducedMotion, useScrollEffect } from '../ui.jsx'

const delay = (ms) => ({ '--delay': `${ms}ms` })

// The box rises and fades a little faster than the film behind it.
const leave = (el, _p, box, vh) => {
  const t = Math.min(Math.max(-box.top / vh, 0), 1)
  el.style.transform = `translate3d(0, ${(t * -90).toFixed(1)}px, 0)`
  el.style.opacity = Math.max(1 - t * 1.5, 0)
}

// Dips to the brand colour for a moment so the loop has no visible jump.
const soften = ({ currentTarget: v }) => {
  v.style.opacity = v.duration - v.currentTime < 0.8 ? 0 : 1
}

export default function Hero({ onReplay }) {
  const video = useRef(null)
  const [playing, setPlaying] = useState(false)
  const box = useScrollEffect(leave)
  const toggle = () => (video.current.paused ? video.current.play() : video.current.pause())

  return (
    <section id="top" className="on-dark relative flex min-h-svh items-end overflow-hidden bg-brand px-6 pt-32 pb-20 lg:px-16 lg:pb-16">
      <div className="hero-settle absolute inset-0">
        <video
          ref={video}
          src={hero.video}
          poster={hero.poster}
          autoPlay={!reducedMotion}
          muted
          loop
          playsInline
          aria-hidden="true"
          onTimeUpdate={soften}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          className="size-full object-cover transition-opacity duration-700"
        />
      </div>
      <div className="absolute inset-0 bg-brand/20" />

      <div ref={box} className="relative w-full max-w-[600px]">
        <div className="hero-rise relative bg-brand/92 px-7 py-10 text-white sm:px-12 lg:py-12" style={delay(0)}>
          {/* Gold hairline that draws itself around the box. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-3">
            <span className="hero-line-x absolute inset-x-0 top-0 h-px origin-left bg-accent/70" />
            <span className="hero-line-x absolute inset-x-0 bottom-0 h-px origin-right bg-accent/70" />
            <span className="hero-line-y absolute inset-y-0 left-0 w-px origin-bottom bg-accent/70" />
            <span className="hero-line-y absolute inset-y-0 right-0 w-px origin-top bg-accent/70" />
          </div>
          <h1 className="hero-play display text-[clamp(1.75rem,3.2vw,2.6rem)] leading-[1.2]">
            <Letters text="Luxury Living," start={350} step={40} />{' '}
            <span className="block"><Letters text="Redefined" start={750} step={40} /></span>
          </h1>
          <p className="hero-rise mt-5 max-w-[44ch] text-white/85" style={delay(1100)}>
            A private collection of homes in {agent.city}, chosen for their setting, their architecture and the life they make possible.
          </p>
          <div className="hero-rise relative mt-8 flex flex-col items-start gap-4 sm:flex-row" style={delay(1300)}>
            <Button href="#properties" variant="accentOnDark" className="!px-6">View Properties</Button>
            <Button href="#about" variant="light" className="!px-6">Meet the Agent</Button>
          </div>
        </div>
      </div>

      {filmAllowed && (
        <button type="button" onClick={onReplay} className="label absolute right-16 bottom-5 flex h-12 items-center px-3 text-white lg:right-28 lg:bottom-14">
          Play film
        </button>
      )}
      <button type="button" onClick={toggle} aria-label={playing ? 'Pause background video' : 'Play background video'} className="absolute right-4 bottom-5 flex size-12 items-center justify-center text-white lg:right-14 lg:bottom-14">
        <svg viewBox="0 0 12 12" className="size-3.5" fill="currentColor" aria-hidden="true">
          <path d={playing ? 'M1 0h3v12H1zM8 0h3v12H8z' : 'M2 0l10 6-10 6z'} />
        </svg>
      </button>
    </section>
  )
}
