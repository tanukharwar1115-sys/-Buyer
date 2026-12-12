import { useEffect, useRef, useState } from 'react'
import { hero, stats } from '../content.js'
import { Counter, Reveal, reducedMotion } from '../ui.jsx'

export default function Stats() {
  const video = useRef(null)
  const stopped = useRef(reducedMotion)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !stopped.current) video.current?.play().catch(() => {})
      else video.current?.pause()
    })
    io.observe(video.current)
    return () => io.disconnect()
  }, [])

  const toggle = () => {
    stopped.current = playing
    if (playing) video.current.pause()
    else video.current.play()
  }

  return (
    <section aria-label="Track record" className="relative flex min-h-[80svh] items-end overflow-hidden py-16 lg:py-20">
      <video ref={video} src={hero.video} poster={hero.poster} muted loop playsInline preload="none" aria-hidden="true" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-night/55" />
      <dl className="gutter relative mx-auto grid w-full max-w-[1440px] grid-cols-3 gap-x-5 gap-y-10 lg:grid-cols-[2fr_1fr_1fr_1fr] lg:gap-x-8">
        {stats.map(([value, name], i) => (
          <Reveal key={name} delay={i * 100} className="flex flex-col-reverse justify-end max-lg:first:col-span-3 border-t border-ivory/40 pt-5">
            <dt className="label mt-2">{name}</dt>
            <dd className="figures text-[clamp(2.4rem,5vw,4.75rem)] leading-none whitespace-nowrap text-accent"><Counter value={value} /></dd>
          </Reveal>
        ))}
      </dl>
      <button type="button" onClick={toggle} aria-label={playing ? 'Pause background video' : 'Play background video'} className="absolute top-5 right-4 flex size-12 items-center justify-center lg:right-14">
        <svg viewBox="0 0 12 12" className="size-3.5" fill="currentColor" aria-hidden="true">
          <path d={playing ? 'M1 0h3v12H1zM8 0h3v12H8z' : 'M2 0l10 6-10 6z'} />
        </svg>
      </button>
    </section>
  )
}
