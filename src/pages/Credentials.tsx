import { AWARDS, CERTIFICATES } from '../data'
import { Headline, SectionHead, Stamp } from '../components/ui'

export function Credentials() {
  return (
    <>
      <section className="container-x mt-[30px]">
        <Stamp className="mb-6">
          CREDENTIALS · {AWARDS.length} AWARDS · {CERTIFICATES.length} CERTIFICATES
        </Stamp>
        <Headline as="h1" className="display" text={'The receipts,'} serif="framed." reveal />
        <p className="body-lg mt-7 max-w-[520px] text-ink-2">Awards for the work, and certificates you can check yourself.</p>
      </section>

      <section id="awards" className="container-x section">
        <SectionHead stamp="AWARDS · NEWEST FIRST" text="Selected" serif="awards" />
        <ol className="ruled">
          {AWARDS.map((a) => (
            <li key={a.title}>
              <span className="stamp tabular text-stamp">{a.year}</span>
              <p className="step">
                {a.title}
                <span className="mt-1 block text-[15px] font-medium text-ink-2">@ {a.org}</span>
              </p>
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
                <p className="max-w-[46ch] text-ink-2">{a.detail}</p>
                <span className="tag-outline">{a.place}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="certificates" className="container-x section">
        <SectionHead stamp="CERTIFICATES · ALL VERIFIABLE" text="Verified" serif="certificates" />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CERTIFICATES.map((c) => (
            <li key={c.credentialId} className="tile flex flex-col gap-3 p-4">
              <Stamp>
                {c.issuer} · {c.issued}
              </Stamp>
              <h3 className="text-[19px] leading-tight font-bold tracking-[-0.01em]">{c.title}</h3>
              <p className="stamp mt-auto pt-4 text-stamp">ID · {c.credentialId}</p>
              <a href={c.url} className="ghost-link self-start text-[15px]" aria-label={`Verify ${c.title}`}>
                Verify ↗
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
