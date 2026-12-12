import { useState } from 'react'
import { agent, budgets, formEndpoint } from '../content.js'
import { Button, Heading, Reveal } from '../ui.jsx'

const Field = ({ id, label, className = '', children }) => (
  <div className={className}>
    <label htmlFor={id} className="label text-muted">{label}</label>
    {children}
  </div>
)

export default function Contact({ message, setMessage }) {
  const [status, setStatus] = useState('idle')

  async function submit(e) {
    e.preventDefault()
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form))

    if (!formEndpoint) {
      const body = `${data.message}\n\nName: ${data.name}\nPhone: ${data.phone}\nEmail: ${data.email}\nBudget: ${data.budget}`
      window.location.href = `mailto:${agent.email}?subject=${encodeURIComponent(`Enquiry from ${data.name}`)}&body=${encodeURIComponent(body)}`
      setStatus('mail')
      return
    }
    setStatus('sending')
    try {
      const res = await fetch(formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error(res.status)
      form.reset()
      setMessage('')
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }

  const notes = {
    mail: 'Your email app should now be open with your enquiry. Press send there to finish.',
    sent: 'Thank you. Your enquiry has been sent, and we will be in touch shortly.',
    error: `Your enquiry could not be sent. Please try again, or write to ${agent.email}.`,
  }

  return (
    <section id="contact" className="grid lg:grid-cols-2">
      <div className="on-dark section-y gutter bg-raised text-white">
        <Reveal className="flex h-full flex-col justify-between gap-14">
          <div>
            <Heading text="Contact" className="text-[clamp(2.6rem,6.4vw,5.5rem)]" />
            <p className="mt-5 max-w-[40ch] text-white/80">Tell us what you are looking for, or what you are thinking of selling. Every conversation is private.</p>
          </div>
          <dl className="space-y-8">
            <div>
              <dt className="label text-white/70">Phone</dt>
              <dd className="figures mt-1 text-2xl lg:text-3xl"><a href={`tel:${agent.phone.replace(/[^+\d]/g, '')}`}>{agent.phone}</a></dd>
            </div>
            <div>
              <dt className="label text-white/70">Email</dt>
              <dd className="figures mt-1 text-2xl break-words lg:text-3xl"><a href={`mailto:${agent.email}`}>{agent.email}</a></dd>
            </div>
            <div>
              <dt className="label text-white/70">Office</dt>
              <dd className="mt-2">{agent.office.map((line) => <span key={line} className="block">{line}</span>)}</dd>
            </div>
          </dl>
        </Reveal>
      </div>

      <div id="enquiry" className="section-y gutter scroll-mt-[72px] bg-night">
        <Reveal>
          <form onSubmit={submit} className="form-draw grid gap-x-8 gap-y-8 sm:grid-cols-2">
            <Field id="name" label="Name" className="sm:col-span-2">
              <input id="name" name="name" required autoComplete="name" className="field" />
            </Field>
            <Field id="phone" label="Phone">
              <input id="phone" name="phone" type="tel" required autoComplete="tel" className="field" />
            </Field>
            <Field id="email" label="Email">
              <input id="email" name="email" type="email" required autoComplete="email" className="field" />
            </Field>
            <Field id="budget" label="Budget" className="sm:col-span-2">
              <div className="relative">
                <select id="budget" name="budget" required defaultValue="" className="field appearance-none pr-8">
                  <option value="" disabled>Select a range</option>
                  {budgets.map((b) => <option key={b}>{b}</option>)}
                </select>
                <svg viewBox="0 0 12 7" className="pointer-events-none absolute top-1/2 right-1 w-3 -translate-y-1/2 text-ivory" fill="none" stroke="currentColor" aria-hidden="true"><path d="m.5.5 5.5 5.5L11.5.5" /></svg>
              </div>
            </Field>
            <Field id="message" label="Message" className="sm:col-span-2">
              <textarea id="message" name="message" rows={4} required value={message} onChange={(e) => setMessage(e.target.value)} className="field resize-y" />
            </Field>
            <div className="sm:col-span-2">
              <Button type="submit" variant="accent" disabled={status === 'sending'}>
                {status === 'sending' ? 'Sending' : 'Send enquiry'}
              </Button>
              <p role="status" className="mt-5 min-h-[1.8em] text-ivory">{notes[status]}</p>
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  )
}
