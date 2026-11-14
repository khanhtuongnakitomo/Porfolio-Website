import { SKILLS, SOFT_SKILLS } from '../data'
import { Headline, Meter, Stamp } from '../components/ui'

export function Skills() {
  const total = SKILLS.reduce((n, g) => n + g.skills.length, 0)
  return (
    <>
      <section className="container-x mt-[30px]">
        <Stamp className="mb-6">
          SKILLS · {total} TOOLS · {SKILLS.length} GROUPS
        </Stamp>
        <Headline as="h1" className="display" text={'Tools I'} serif="trust." reveal />
        <p className="body-lg mt-7 max-w-[520px] text-ink-2">Rated honestly, 1 to 5. Five means I'd teach it; three means I ship with it and check the docs.</p>
      </section>

      <div className="container-x section grid gap-x-16 gap-y-14 lg:grid-cols-2">
        {SKILLS.map((g) => (
          <section key={g.id} aria-labelledby={`${g.id}-h`}>
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <h2 id={`${g.id}-h`} className="step">
                {g.ai ? <span className="ai-highlight">{g.title}</span> : g.title}
              </h2>
              <Stamp>{g.ai ? 'AI + HUMAN' : g.id.replace('_', '-')}</Stamp>
            </div>
            <ul className="ruled">
              {g.skills.map((s) => (
                <li key={s.name} className="grid-cols-[1fr_auto]! py-3.5!">
                  <span>{s.name}</span>
                  <span className="max-md:col-start-2!">
                    <Meter level={s.level} />
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section aria-labelledby="soft-h" className="container-x section">
        <h2 id="soft-h" className="stamp mb-4 text-stamp">
          ALSO ON THE BENCH
        </h2>
        <ul className="flex flex-wrap gap-2">
          {SOFT_SKILLS.map((s) => (
            <li key={s} className="tag-outline">
              {s}
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
