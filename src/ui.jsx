import { useEffect, useRef } from 'react'

// Local copies, made by `npm run photos`.
const src = (id, w) => `/photos/${id}-${w}.webp`
const WIDTHS = [800, 1800]

export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

/* One rAF-throttled scroll loop drives every scroll-linked effect. Each effect
   gets its element, its parent's box and p: 1 entering, 0 centred, -1 leaving. */
const effects = new Map()
let queued = false
function tick() {
  queued = false
  const vh = window.innerHeight
  for (const [el, fn] of effects) {
    const box = el.parentElement.getBoundingClientRect()
    if (box.bottom < -100 || box.top > vh + 100) continue
    fn(el, (box.top + box.height / 2 - vh / 2) / (vh / 2 + box.height / 2), box, vh)
  }
}
function queue() {
  if (queued) return
  queued = true
  requestAnimationFrame(tick)
}

/* fn must be defined at module level so its identity is stable. */
export function useScrollEffect(fn) {
  const ref = useRef(null)
  useEffect(() => {
    if (!fn || reducedMotion) return
    const el = ref.current
    if (!effects.size) {
      addEventListener('scroll', queue, { passive: true })
      addEventListener('resize', queue)
    }
    effects.set(el, fn)
    queue()
    return () => {
      effects.delete(el)
      if (!effects.size) {
        removeEventListener('scroll', queue)
        removeEventListener('resize', queue)
      }
    }
  }, [fn])
  return ref
}

/* Runs the callback once, the first time the element scrolls into view. */
export function useInView(onEnter) {
  const ref = useRef(null)
  const callback = useRef(onEnter)
  useEffect(() => {
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        entry.target.classList.add('is-in')
        callback.current?.()
      },
      { threshold: 0.12 },
    )
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return ref
}

const drift = (el, p) => {
  el.style.transform = `translate3d(0, ${(p * -6).toFixed(2)}%, 0)`
}

/* Cropped image with parallax. Put `group` on an ancestor for the hover zoom. */
export function Photo({ id, alt = '', sizes = '100vw', className = '', imgClass = '', parallax = true }) {
  const ref = useScrollEffect(parallax ? drift : null)
  return (
    <div
      className={`relative overflow-hidden bg-placeholder ${className}`}
    >
      <div ref={ref} className={parallax ? 'absolute inset-x-0 -top-[8%] h-[116%]' : 'absolute inset-0'}>
        <img
          src={src(id, 800)}
          srcSet={WIDTHS.map((w) => `${src(id, w)} ${w}w`).join(', ')}
          sizes={sizes}
          alt={alt}
          loading="lazy"
          decoding="async"
          className={`size-full object-cover transition-[scale,filter] group-hover:scale-105 ${imgClass}`}
        />
      </div>
    </div>
  )
}

export function Reveal({ as: Tag = 'div', delay = 0, className = '', children, ...rest }) {
  const ref = useInView()
  return (
    <Tag ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  )
}

/* Uncovers an image like a drawn curtain. from: 'left' | 'right' | 'bottom' */
export function Wipe({ from = 'left', delay = 0, className = '', children }) {
  const ref = useInView()
  return (
    <div ref={ref} className={`wipe ${className}`} data-from={from} style={{ '--delay': `${delay}ms` }}>
      <div className="wipe-inner">{children}</div>
    </div>
  )
}

/* Letters rise out of a mask one after another. Screen readers get plain text. */
export function Letters({ text, start = 0, step = 28 }) {
  let n = 0
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(' ').map((word, w) => (
          <span key={w}>
            {w > 0 && ' '}
            <span className="letters-word">
              {[...word].map((ch, i) => (
                <span key={i} className="letter" style={{ '--delay': `${start + n++ * step}ms` }}>{ch}</span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </>
  )
}

export function Heading({ text, className = '' }) {
  const ref = useInView()
  return (
    <h2 ref={ref} className={`letters display ${className}`}>
      <Letters text={text} />
    </h2>
  )
}

/* Counts the number inside a string such as "₹2,400 Cr" up from zero. */
export function Counter({ value }) {
  const out = useRef(null)
  const ref = useInView(() => {
    const match = value.match(/[\d,.]+/)
    if (!match || reducedMotion) return
    const target = parseFloat(match[0].replaceAll(',', ''))
    const digits = (match[0].split('.')[1] ?? '').length
    const began = performance.now()
    const step = (now) => {
      if (!out.current) return
      const t = Math.min(Math.max((now - began) / 1800, 0), 1)
      const current = (target * (1 - (1 - t) ** 4)).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })
      out.current.textContent = t === 1 ? value : value.replace(match[0], current)
      if (t < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  })
  return (
    <span ref={ref}>
      <span className="sr-only">{value}</span>
      <span ref={out} aria-hidden="true">{value}</span>
    </span>
  )
}

export function Arrow({ className = '' }) {
  return (
    <svg viewBox="0 0 28 8" className={`h-2 w-7 shrink-0 ${className}`} fill="none" stroke="currentColor" aria-hidden="true">
      <path d="M0 4h27M23.5.5 27 4l-3.5 3.5" />
    </svg>
  )
}

const variants = {
  accent: 'border-accent bg-accent text-brand before:bg-brand hover:border-brand hover:text-white',
  accentOnDark: 'border-accent bg-accent text-brand before:bg-white hover:border-white',
  outline: 'border-brand text-brand before:bg-brand hover:text-white',
  light: 'border-white/70 text-white before:bg-white hover:text-brand',
}

export function Button({ variant = 'outline', href, className = '', children, ...rest }) {
  const Tag = href ? 'a' : 'button'
  return (
    <Tag
      href={href}
      type={href ? undefined : 'button'}
      className={`group/btn btn-fill label inline-flex min-h-12 items-center justify-center gap-4 rounded-full border px-7 whitespace-nowrap transition-colors ${variants[variant]} ${className}`}
      {...rest}
    >
      {children}
      <Arrow className="transition-transform group-hover/btn:translate-x-1.5" />
    </Tag>
  )
}

const icons = {
  Instagram: <path d="M7.5 4h9A3.5 3.5 0 0 1 20 7.5v9a3.5 3.5 0 0 1-3.5 3.5h-9A3.5 3.5 0 0 1 4 16.5v-9A3.5 3.5 0 0 1 7.5 4ZM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM16.6 7.4v.01" />,
  LinkedIn: <path d="M6 10v8M6 6v.01M10.5 18v-8M10.5 13.5c0-2 1.3-3.5 3.5-3.5s3.5 1.4 3.5 3.6V18" />,
  YouTube: <path d="M6 6.5h12A2.5 2.5 0 0 1 20.5 9v6a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 15V9A2.5 2.5 0 0 1 6 6.5ZM10.5 9.5v5l4-2.5-4-2.5Z" />,
  Facebook: <path d="M15.5 5H14a3 3 0 0 0-3 3v12M8 12h7" />,
}

export function Socials({ items, className = '' }) {
  return (
    <ul className={`flex gap-3 ${className}`}>
      {items.map(({ name, url }) => (
        <li key={name}>
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            aria-label={name}
            className="flex size-11 items-center justify-center rounded-full border border-accent bg-accent text-brand transition-colors hover:bg-transparent hover:text-current"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {icons[name]}
            </svg>
          </a>
        </li>
      ))}
    </ul>
  )
}
