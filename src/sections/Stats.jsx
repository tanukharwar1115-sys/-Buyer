import { stats } from '../content.js'
import { Counter, Reveal } from '../ui.jsx'

export default function Stats() {
  return (
    <section aria-label="Track record" className="bg-brand py-16 text-white lg:py-24">
      <dl className="gutter mx-auto grid max-w-[1440px] grid-cols-2 gap-y-12 lg:grid-cols-4">
        {stats.map(([value, name], i) => (
          <Reveal key={name} delay={i * 100} className={`flex flex-col-reverse px-2 text-center ${i % 2 ? 'border-l border-white/20' : ''} ${i === 2 ? 'lg:border-l' : ''}`}>
            <dt className="label optical-center mt-4 text-white/75">{name}</dt>
            <dd className="figures text-accent text-[clamp(2.25rem,5.4vw,5rem)] leading-none whitespace-nowrap"><Counter value={value} /></dd>
          </Reveal>
        ))}
      </dl>
    </section>
  )
}
