import { team } from '../content.js'
import { Heading, Photo, Wipe, useInView } from '../ui.jsx'

function Member({ member, delay }) {
  const ref = useInView()
  return (
    <li ref={ref} className="group text-center">
      <Wipe from="bottom" delay={delay}>
        <Photo id={member.image} alt={`Portrait of ${member.name}`} parallax={false} sizes="(min-width: 64rem) 22vw, 46vw" className="aspect-[3/4]" imgClass="grayscale group-hover:grayscale-0" />
      </Wipe>
      <h3 className="tag-unroll label relative mx-auto -mt-4 w-fit max-w-[94%] bg-accent px-3 py-1.5 text-night sm:px-5">{member.name}</h3>
      <p className="mt-3 text-muted">{member.role}</p>
    </li>
  )
}

export default function Team() {
  return (
    <section id="team" className="section-y">
      <div className="gutter mx-auto max-w-[1440px]">
        <div className="mb-12 lg:mb-20">
          <Heading text="The team" className="text-[clamp(2.6rem,6.4vw,5.5rem)] text-ivory" />
        </div>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-8">
          {team.map((m, i) => <Member key={m.name} member={m} delay={i * 140} />)}
        </ul>
      </div>
    </section>
  )
}
