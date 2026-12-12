import { useLayoutEffect, useRef, useState } from 'react'
import Film, { autoplayFilm } from './Film.jsx'
import QuickBar from './QuickBar.jsx'
import Navbar from './sections/Navbar.jsx'
import Hero from './sections/Hero.jsx'
import Listings from './sections/Listings.jsx'
import Projects from './sections/Projects.jsx'
import About from './sections/About.jsx'
import Stats from './sections/Stats.jsx'
import Team from './sections/Team.jsx'
import Neighborhoods from './sections/Neighborhoods.jsx'
import Testimonials from './sections/Testimonials.jsx'
import Wall from './sections/Wall.jsx'
import Contact from './sections/Contact.jsx'
import Footer from './sections/Footer.jsx'

export default function App() {
  const [message, setMessage] = useState('')
  const [film, setFilm] = useState(autoplayFilm)
  const [run, setRun] = useState(0)
  const [covered, setCovered] = useState(film)
  const suggested = useRef('')

  useLayoutEffect(() => {
    document.documentElement.toggleAttribute('data-film-on', covered)
  }, [covered])

  function replay() {
    scrollTo({ top: 0, behavior: 'instant' })
    setRun((n) => n + 1)
    setCovered(true)
    setFilm(true)
  }

  // Jump to the form with a starting message, without overwriting typed text.
  function enquire(text) {
    const previous = suggested.current
    suggested.current = text
    setMessage((m) => (m === '' || m === previous ? text : m))
    requestAnimationFrame(() => {
      document.getElementById('enquiry').scrollIntoView()
      document.getElementById('name').focus({ preventScroll: true })
    })
  }

  return (
    <>
      {film && <Film onReveal={() => setCovered(false)} onDone={() => setFilm(false)} />}
      <div inert={covered}>
      <Navbar />
      <main>
        <Hero key={run} covered={covered} onReplay={replay} />
        <Listings onEnquire={enquire} />
        <Projects onEnquire={enquire} />
        <About />
        <Stats />
        <Team />
        <Neighborhoods onEnquire={enquire} />
        <Testimonials />
        <Wall />
        <Contact message={message} setMessage={setMessage} />
      </main>
      <Footer />
      <QuickBar />
      </div>
    </>
  )
}
