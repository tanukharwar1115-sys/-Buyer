import { useEffect, useRef, useState } from 'react'
import { listings } from '../content.js'
import { Button, Counter, Heading, Photo, Reveal, Wipe } from '../ui.jsx'

const Badge = ({ children }) => <span className="label inline-block bg-accent px-3 py-1 text-night">{children}</span>

const Specs = ({ items }) => (
  <p className="label mt-5 text-[12px]">
    {items.map((s, i) => (
      <span key={s} className="whitespace-nowrap">
        {i > 0 && <span aria-hidden="true" className="px-2 text-ivory/40">|</span>}
        {s}
      </span>
    ))}
  </p>
)

function Details({ item, onOpen, wide }) {
  const button = <Button className="mt-8" onClick={onOpen} aria-label={`View property: ${item.name}`}>View property</Button>
  const price = <p className="figures mt-6 text-[clamp(2.75rem,5vw,4.25rem)] leading-none text-ivory"><Counter value={item.price} /></p>
  if (wide)
    return (
      <div className="grid lg:grid-cols-2 lg:gap-16">
        <div>
          <Badge>{item.badge}</Badge>
          {price}
          <Specs items={item.specs} />
        </div>
        <div className="mt-8 lg:mt-0">
          <h3 className="display text-3xl text-ivory lg:text-4xl">{item.name}</h3>
          <p className="mt-1 text-muted">{item.address}</p>
          <p className="mt-4">{item.text}</p>
          {button}
        </div>
      </div>
    )
  return (
    <>
      <Badge>{item.badge}</Badge>
      {price}
      <Specs items={item.specs} />
      <h3 className="display mt-8 text-3xl text-ivory">{item.name}</h3>
      <p className="mt-1 text-muted">{item.address}</p>
      <p className="mt-4">{item.text}</p>
      {button}
    </>
  )
}

const lean = (e) => {
  if (e.pointerType !== 'mouse') return
  const box = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', ((e.clientX - box.left) / box.width - 0.5).toFixed(3))
  e.currentTarget.style.setProperty('--my', ((e.clientY - box.top) / box.height - 0.5).toFixed(3))
}
const rest = (e) => ['--mx', '--my'].forEach((name) => e.currentTarget.style.removeProperty(name))

/* The first listing opens the section at full width. */
function Feature({ item, onOpen }) {
  return (
    <article>
      <Wipe>
        {/* Pointer shortcut only; the button is the accessible control. */}
        <div className="group cursor-pointer" onClick={onOpen}>
          <Photo id={item.image} alt={item.alt} sizes="(min-width: 64rem) 100vw, 170vw" className="aspect-[4/5] sm:aspect-[3/2] lg:aspect-auto lg:h-[88vh] lg:min-h-[520px]" />
        </div>
      </Wipe>
      <Reveal delay={200} className="gutter relative lg:mx-auto lg:-mt-28 lg:max-w-[1120px]">
        <div className="bg-night pt-8 lg:p-14">
          <Details item={item} onOpen={onOpen} wide />
        </div>
      </Reveal>
    </article>
  )
}

/* The rest alternate sides: the aerial, with a room from inside laid over it. */
function Row({ item, flip, onOpen }) {
  return (
    <article className="grid items-center lg:grid-cols-12">
      <div onPointerMove={lean} onPointerLeave={rest} className={`relative lg:col-span-7 ${flip ? 'lg:order-2' : ''}`}>
        <div className="depth">
        <Wipe from={flip ? 'right' : 'left'}>
          <div className="group cursor-pointer" onClick={onOpen}>
            <Photo id={item.image} alt={item.alt} sizes="(min-width: 64rem) 58vw, 170vw" className="aspect-[4/5] sm:aspect-[3/2] lg:aspect-[6/5]" />
          </div>
        </Wipe>
        <Wipe from="bottom" delay={450} className={`depth-near absolute -bottom-10 w-[44%] lg:-bottom-14 lg:w-[36%] ${flip ? 'right-6 lg:right-auto lg:left-10' : 'right-6 lg:right-10'}`}>
          <div className="border-4 border-night lg:border-8">
            <Photo id={item.gallery[1]} alt={`Inside ${item.name}`} parallax={false} sizes="(min-width: 64rem) 22vw, 45vw" className="aspect-[4/3]" />
          </div>
        </Wipe>
        </div>
      </div>
      <Reveal delay={200} className={`stagger gutter pt-20 lg:col-span-5 lg:pt-0 ${flip ? 'lg:order-1' : ''}`}>
        <div className={`max-w-[420px] ${flip ? 'lg:ml-auto' : 'lg:ml-[8%]'}`}>
          <Details item={item} onOpen={onOpen} />
        </div>
      </Reveal>
    </article>
  )
}

function PropertyDialog({ item, onClose, onEnquire }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    dialog.scrollTop = 0
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
      dialog.close()
    }
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label={item.name}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto h-dvh max-h-none w-full max-w-none overscroll-contain bg-night text-ivory lg:h-[90dvh] lg:max-w-[1120px]"
    >
      <div className="sticky top-0 z-10 flex h-16 items-center justify-between bg-night pr-3 pl-6 lg:pl-12">
        <span className="display text-xl text-ivory">{item.name}</span>
        <button type="button" onClick={onClose} aria-label="Close" className="flex size-12 items-center justify-center text-ivory">
          <svg viewBox="0 0 20 20" className="size-5" stroke="currentColor" aria-hidden="true"><path d="m2 2 16 16M18 2 2 18" /></svg>
        </button>
      </div>
      <Photo id={item.image} alt={item.alt} parallax={false} sizes="(min-width: 70rem) 1120px, 100vw" className="aspect-[4/3] lg:aspect-[2/1]" />
      <div className="grid gap-8 px-6 py-12 lg:grid-cols-2 lg:gap-16 lg:px-12">
        <div>
          <Badge>{item.badge}</Badge>
          <p className="figures mt-5 text-5xl leading-none text-ivory">{item.price}</p>
          <Specs items={item.specs} />
        </div>
        <div>
          <p className="text-muted">{item.address}</p>
          <p className="mt-3">{item.text}</p>
          <Button variant="accent" className="mt-7" onClick={onEnquire}>Arrange a viewing</Button>
        </div>
      </div>
      <div className="grid gap-3 px-6 pb-12 sm:grid-cols-2 lg:px-12">
        {item.gallery.map((id, i) => (
          <Photo key={id} id={id} alt={`${item.name}, view ${i + 2}`} parallax={false} sizes="(min-width: 40rem) 550px, 100vw" className={i === 0 ? 'aspect-[16/9] sm:col-span-2' : 'aspect-[4/3]'} />
        ))}
      </div>
    </dialog>
  )
}

export default function Listings({ onEnquire }) {
  const [active, setActive] = useState(null)
  return (
    <section id="properties" className="section-y">
      <div className="gutter mb-12 lg:mb-24">
        <Heading text="Featured listings" className="text-center text-[clamp(2.6rem,6.4vw,5.5rem)] text-ivory" />
      </div>
      <div className="space-y-20 lg:space-y-40">
        <Feature item={listings[0]} onOpen={() => setActive(listings[0])} />
        {listings.slice(1).map((item, i) => (
          <Row key={item.name} item={item} flip={i % 2 === 0} onOpen={() => setActive(item)} />
        ))}
      </div>
      {active && (
        <PropertyDialog
          item={active}
          onClose={() => setActive(null)}
          onEnquire={() => {
            setActive(null)
            onEnquire(`I would like to arrange a viewing of ${active.name}, ${active.address}.`)
          }}
        />
      )}
    </section>
  )
}
