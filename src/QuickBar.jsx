import { useEffect, useState } from 'react'
import { agent } from './content.js'

/* Phones only: one-tap contact, shown between the hero and the contact section. */
export default function QuickBar() {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const update = () => {
      const contact = document.getElementById('contact').getBoundingClientRect().top
      setVisible(scrollY > innerHeight * 0.8 && contact > innerHeight * 0.7)
    }
    update()
    addEventListener('scroll', update, { passive: true })
    return () => removeEventListener('scroll', update)
  }, [])

  const item = 'label flex h-14 items-center justify-center'
  return (
    <nav
      aria-label="Quick contact"
      inert={!visible}
      className={`on-dark fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 bg-raised pb-[env(safe-area-inset-bottom)] text-white transition-transform lg:hidden ${visible ? '' : 'translate-y-full'}`}
    >
      <a href={`tel:${agent.phone.replace(/[^+\d]/g, '')}`} className={item}>Call</a>
      <a href={`https://wa.me/${agent.whatsapp}`} target="_blank" rel="noreferrer" className={`${item} border-l border-ivory/20`}>WhatsApp</a>
      <a href="#enquiry" className={`${item} bg-accent text-night`}>Enquire</a>
    </nav>
  )
}
