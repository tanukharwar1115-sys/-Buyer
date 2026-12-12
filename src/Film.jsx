import { useEffect, useRef, useState } from 'react'
import { agent } from './content.js'
import { villaReady } from './ready.js'
import { Letters, reducedMotion } from './ui.jsx'

/* Opening film, about 13 seconds. Screens live in /public/reel: d-* are desktop
   views of this site, m-* are phone views.

   0.0  the name, and one page of the site
   1.1  the camera pulls back to a wall of pages
   2.1  columns snap past each other with motion blur
   4.4  the camera pushes in on the agent's page
   5.3  it whips away and the phone version whips in
   6.2  a row of phones snaps along
   8.2  phones turn in 3D, scrolling
   10.2 a laptop swings round, scrolling
   12.1 the name again, then the curtain lifts on the real site */
const END = 13.4
const LIFT = 0.9

const WALL = [
  ['cards', 'hero', 'listing3', 'contact', 'areas', 'listing1', 'team', 'projects', 'quote'],
  ['listing2', 'wall', 'team', 'projects', 'listing4', 'hero', 'areas', 'cards', 'listing3'],
  ['quote', 'listing4', 'cards', 'listing1', 'projects', 'wall', 'about', 'listing3', 'team'],
  ['areas', 'contact', 'listing2', 'hero', 'wall', 'team', 'listing3', 'quote', 'projects'],
  ['projects', 'listing1', 'about', 'wall', 'cards', 'listing4', 'hero', 'contact', 'listing2'],
]
const MID = 2
const PHONES = ['team', 'listing1', 'projects', 'about', 'listing2', 'areas', 'listing3', 'wall', 'cards', 'hero', 'listing4', 'quote']
const FIRST_PHONE = 3
const PHONE_SCROLL = [['about', 'listing3', 'areas'], ['hero', 'listing1', 'team']]
const LAPTOP_SCROLL = ['hero', 'listing1', 'projects', 'about']

const clamp = (n, lo = 0, hi = 1) => Math.min(Math.max(n, lo), hi)
const mix = (a, b, n) => a + (b - a) * n
const snap = (n) => (n < 0.5 ? 8 * n ** 4 : 1 - (2 - 2 * n) ** 4 / 2)
const out = (n) => 1 - (1 - n) ** 4
const inn = (n) => n ** 3
const at = (t, from, to, ease = snap) => ease(clamp((t - from) / (to - from)))

// Where things are at time t, in cards. Blur comes from how fast these change.
const wallShift = (t) => at(t, 2.1, 2.75) + at(t, 2.9, 3.55) + at(t, 3.7, 4.35)
const rowShift = (t) => at(t, 6.35, 6.95) + at(t, 7.05, 7.6) + at(t, 7.7, 8.2)
const swapOut = (t) => at(t, 5.2, 5.6, inn)
const swapIn = (t) => 1 - at(t, 5.4, 6, out)
const speed = (fn, t) => Math.abs(fn(t + 0.016) - fn(t - 0.016)) / 0.032

function direct(stage) {
  const $ = (name) => stage.querySelector(`[data-film="${name}"]`)
  const $$ = (name) => [...stage.querySelectorAll(`[data-film="${name}"]`)]
  const el = {
    name: $('name'), wall: $('wall'), columns: $$('column'), row: $('row'), phones: $$('phone'),
    devices: $('devices'), turning: $$('turning'), turningScreens: $$('turning-screen'),
    laptop: $('laptop'), laptopBody: $('laptop-body'), laptopScreen: $('laptop-screen'), end: $('end'),
    blurX: stage.querySelector('#film-blur-x feGaussianBlur'), blurY: stage.querySelector('#film-blur-y feGaussianBlur'),
  }
  const show = (node, on) => (node.style.visibility = on ? 'visible' : 'hidden')
  const blur = (node, axis, px) => {
    const amount = clamp(px, 0, 22)
    node.style.filter = amount < 0.6 ? '' : `url(#film-blur-${axis})`
    if (amount >= 0.6) el[axis === 'x' ? 'blurX' : 'blurY'].setAttribute('stdDeviation', axis === 'x' ? `${amount.toFixed(1)} 0` : `0 ${amount.toFixed(1)}`)
  }

  return (t) => {
    const W = stage.clientWidth
    const H = stage.clientHeight
    const tall = W < H
    const leadWidth = tall ? W * 0.86 : Math.min(W * 0.6, H * 0.92)

    // Name above the first page
    const leave = at(t, 1.1, 1.7)
    el.name.style.opacity = 1 - leave
    el.name.style.transform = `translate3d(0, ${(-leave * H * 0.2).toFixed(1)}px, 0)`

    // Wall of pages
    show(el.wall, t < 5.65)
    if (t < 5.65) {
      const back = at(t, 1.1, 2.1)
      const push = at(t, 4.4, 5.1)
      const column = el.columns[MID]
      const cw = column.offsetWidth
      const ch = column.firstElementChild.offsetHeight
      const gap = cw * 0.07
      const drop = (1 - back) * (tall ? 0.04 : 0.07) * H
      const x = -swapOut(t) * W * 1.1
      const scale = mix(mix(leadWidth / cw, 1, back), leadWidth / cw, push)
      el.wall.style.transform = `translate3d(${x.toFixed(1)}px, ${drop.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`
      el.wall.style.setProperty('--others', (at(t, 1.15, 1.7, out) * (1 - at(t, 4.5, 5))).toFixed(3))
      const shift = wallShift(t)
      el.columns.forEach((node, i) => {
        const row = i === MID ? 3 + shift : i % 2 ? 6 - shift : 2.5 + shift
        const spread = 1 + (1 - back) * 0.7 + push * 0.8
        node.style.transform = `translate3d(${((i - MID) * (cw + gap) * spread - cw / 2).toFixed(1)}px, ${(-(row * (ch + gap) + ch / 2)).toFixed(1)}px, 0)`
      })
      if (t > 5.1) blur(el.wall, 'x', speed(swapOut, t) * W * 0.006)
      else blur(el.wall, 'y', speed(wallShift, t) * ch * 0.016)
    }

    // Row of phones
    const rowOn = t > 5.35 && t < 8.75
    show(el.row, rowOn)
    if (rowOn) {
      const pw = el.phones[0].offsetWidth
      const ph = el.phones[0].offsetHeight
      const settle = at(t, 5.95, 6.5)
      const gone = at(t, 8.2, 8.75, inn)
      const step = pw * 1.14
      const shift = rowShift(t) * (tall ? 1 : 2)
      const x = swapIn(t) * W - shift * step
      const scale = mix(1.32, 1, settle) * (1 + gone * 1.4)
      el.row.style.transform = `scale(${scale.toFixed(4)}) translate3d(${x.toFixed(1)}px, 0, 0)`
      el.row.style.opacity = 1 - gone
      el.phones.forEach((node, i) => {
        const spread = 1 + (1 - settle) * 0.6
        node.style.transform = `translate3d(${((i - FIRST_PHONE) * step * spread - pw / 2).toFixed(1)}px, ${-ph / 2}px, 0)`
        node.style.opacity = i === FIRST_PHONE ? 1 : settle
      })
      blur(el.row, 'x', (speed(swapIn, t) * W + speed(rowShift, t) * step * (tall ? 1 : 2)) * 0.008)
    }

    // Phones turning in 3D
    const devicesOn = t > 8.2 && t < 10.75
    show(el.devices, devicesOn)
    if (devicesOn) {
      const enter = at(t, 8.2, 9.1, out)
      const exit = at(t, 10.15, 10.7, inn)
      const turn = clamp((t - 8.2) / 2.5)
      el.turning.forEach((node, i) => {
        const side = i ? 1 : -1
        const w = node.offsetWidth
        const h = node.offsetHeight
        const x = (tall ? 0 : side * W * 0.15) - w / 2
        const y = (1 - enter) * H * 0.9 * (i ? 1.25 : 1) - exit * H * 1.15 - h / 2 + (tall ? 0 : side * H * 0.06)
        const ry = side * mix(tall ? -48 : -44, tall ? 14 : -12, turn)
        node.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotateX(${mix(22, 6, turn).toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${(side * mix(-11, -4, turn)).toFixed(2)}deg)`
        const list = el.turningScreens[i]
        const page = list.firstElementChild.offsetHeight
        list.style.transform = `translate3d(0, ${(-page * (at(t, 8.95, 9.45) + at(t, 9.6, 10.1))).toFixed(1)}px, 0)`
      })
    }

    // Laptop
    const laptopOn = t > 10.15 && t < 12.3
    show(el.laptop, laptopOn)
    if (laptopOn) {
      const enter = at(t, 10.15, 11.2, out)
      const exit = at(t, 11.8, 12.3, inn)
      el.laptop.style.opacity = 1 - exit
      el.laptopBody.style.transform = `translate3d(${((1 - enter) * W * 0.5).toFixed(1)}px, ${((1 - enter) * H * 0.25).toFixed(1)}px, 0) scale(${(mix(1.9, 1, enter) + (t - 10.15) * 0.03 - exit * 0.25).toFixed(4)}) rotateX(${mix(16, 4, enter).toFixed(2)}deg) rotateY(${(mix(-52, -9, enter) + (t - 10.15) * 7).toFixed(2)}deg)`
      const page = el.laptopScreen.firstElementChild.offsetHeight
      el.laptopScreen.style.transform = `translate3d(0, ${(-page * (at(t, 10.75, 11.2) + at(t, 11.3, 11.75))).toFixed(1)}px, 0)`
    }

    show(el.end, t > 12)
    el.end.classList.toggle('film-end-on', t > 12.05)
    stage.style.transform = t > END - LIFT ? `translate3d(0, ${(-at(t, END - LIFT, END) * 100).toFixed(2)}%, 0)` : ''
  }
}

const Screen = ({ name, className = '' }) => <img src={`/reel/${name}.jpg`} alt="" draggable="false" className={`block w-full ${className}`} />

// Stacked slices give the phone a solid edge when it turns.
const Slices = () =>
  Array.from({ length: 9 }, (_, i) => (
    <div key={i} className={`absolute inset-0 rounded-[inherit] ${i % 8 ? 'bg-[#8d8a80]' : 'bg-[#26282d]'}`} style={{ transform: `translateZ(${-i * 3}px)` }} />
  ))

export const filmAllowed = !reducedMotion
// Plays by itself once per browser tab, and never when landing on a deep link.
export const autoplayFilm = () => filmAllowed && !location.hash && !sessionStorage.getItem('film')

export default function Film({ onReveal, onDone }) {
  const ref = useRef(null)
  const actions = useRef({ onReveal, onDone })
  const skip = useRef(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const stage = ref.current
    const draw = direct(stage)
    const root = document.documentElement
    let frame = 0
    let time = 0
    let last = 0
    let revealed = false
    let cancelled = false
    sessionStorage.setItem('film', '1')
    root.style.overflow = 'hidden'
    draw(0)
    stage.focus({ preventScroll: true })

    const tick = (now) => {
      // A slow frame stretches the film instead of skipping part of it.
      time += Math.min((now - last) / 1000, 0.05)
      last = now
      draw(time)
      if (!revealed && time > END - LIFT + 0.25) {
        revealed = true
        actions.current.onReveal()
      }
      if (time >= END) actions.current.onDone()
      else frame = requestAnimationFrame(tick)
    }
    skip.current = () => (time = Math.max(time, END - LIFT))
    const onKey = (e) => e.key === 'Escape' && skip.current()
    addEventListener('keydown', onKey)

    const images = [...stage.querySelectorAll('img')].map((img) => img.decode().catch(() => {}))
    Promise.race([Promise.all([...images, villaReady.promise]), new Promise((done) => setTimeout(done, 4000))]).then(() => {
      if (cancelled) return
      setReady(true)
      last = performance.now()
      frame = requestAnimationFrame(tick)
    })
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      removeEventListener('keydown', onKey)
      root.style.overflow = ''
    }
  }, [])

  const layer = 'absolute top-1/2 left-1/2'
  return (
    <div ref={ref} role="dialog" aria-modal="true" tabIndex={-1} aria-label={`${agent.name}, opening film`} className={`film on-dark fixed inset-0 z-50 overflow-hidden text-white outline-none ${ready ? 'film-ready' : ''}`}>
      <svg aria-hidden="true" className="absolute size-0">
        <filter id="film-blur-x" x="-5%" width="110%"><feGaussianBlur stdDeviation="0 0" /></filter>
        <filter id="film-blur-y" y="-5%" height="110%"><feGaussianBlur stdDeviation="0 0" /></filter>
      </svg>

      <div aria-hidden="true">
        <div data-film="wall" className={`${layer} film-lead`}>
          {WALL.map((names, c) => (
            <div key={c} data-film="column" className="absolute flex w-[60vw] flex-col gap-[4.2vw] md:w-[30vw] md:gap-[2.1vw]">
              {names.map((name, r) => (
                <div key={r} className={c === MID && (r === 3 || r === 6) ? '' : 'film-other'}>
                  <Screen name={`d-${name}`} className="aspect-[8/5]" />
                </div>
              ))}
            </div>
          ))}
        </div>

        <div data-film="row" className={layer}>
          {PHONES.map((name, i) => (
            <div key={i} data-film="phone" className="absolute h-[min(56vh,112vw)] overflow-hidden rounded-[min(2.4vh,4.8vw)] [aspect-ratio:390/844]">
              <Screen name={`m-${name}`} />
            </div>
          ))}
        </div>

        <div data-film="devices" className="absolute inset-0 [perspective:1500px]">
          {PHONE_SCROLL.map((names, i) => (
            <div key={i} data-film="turning" className={`${layer} h-[min(92vh,165vw)] rounded-[min(5.5vh,10vw)] [aspect-ratio:400/854] [transform-style:preserve-3d] ${i ? 'max-md:hidden' : ''}`}>
              <Slices />
              <div className="absolute inset-0 overflow-hidden rounded-[inherit] border-[min(1.1vh,2vw)] border-[#0b0c0f] bg-night [transform:translateZ(1px)]">
                <div data-film="turning-screen">{names.map((name) => <Screen key={name} name={`m-${name}`} />)}</div>
              </div>
            </div>
          ))}
        </div>

        <div data-film="laptop" className="absolute inset-0 flex items-center justify-center [perspective:1800px]">
          <div data-film="laptop-body" className="w-[128vw] md:w-[min(88vw,112vh)] [transform-style:preserve-3d]">
            <div className="relative overflow-hidden rounded-t-[1.6vmin] border-[1.3vmin] border-b-[1.8vmin] border-[#0b0c0f] bg-black">
              <div className="aspect-[8/5] overflow-hidden">
                <div data-film="laptop-screen">{LAPTOP_SCROLL.map((name) => <Screen key={name} name={`d-${name}`} />)}</div>
              </div>
            </div>
            <div className="relative -mx-[7%] h-[2.4vmin] rounded-b-[2vmin] bg-[#a9a69c]">
              <div className="mx-auto h-[0.8vmin] w-[16%] rounded-b-[1vmin] bg-[#77746b]" />
            </div>
          </div>
        </div>

        <p data-film="name" className="letters is-in display text-center absolute inset-x-0 top-[24%] text-[clamp(1.4rem,3.4vw,2.6rem)] md:top-[9%]">
          <Letters text={agent.name} start={100} step={35} />
        </p>
        <div data-film="end" className="film-end absolute inset-0 flex flex-col items-center justify-center">
          <p className="display text-center text-[clamp(1.6rem,5vw,4rem)]">{agent.name}</p>
          <span className="film-line mt-5 block h-px w-[min(60vw,420px)] bg-accent" />
          <p className="label text-center mt-5 text-white/80">Luxury Real Estate, {agent.city}</p>
        </div>
      </div>

      <button type="button" onClick={() => skip.current?.()} className="label absolute right-4 bottom-6 flex h-11 items-center rounded-[3px] border border-ivory/40 bg-night px-6 text-white transition-colors hover:bg-night hover:text-ivory lg:right-12 lg:bottom-10">
        Skip
      </button>
    </div>
  )
}
