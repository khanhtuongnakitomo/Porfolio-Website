import { CREDENTIALS, type Credential } from '../data'
import { SectionHead } from './ui'
import { Proof } from './Media'

/** Prizes and certificates at the bottom of the Work page, each with the certificate or photo as proof. */
const prizes = CREDENTIALS.filter((j) => j.kind === 'prize')
const certificates = CREDENTIALS.filter((j) => j.kind === 'certificate')

/** Small medal for the award cards; 1st, 2nd and 3rd get gold, silver and bronze, everything else a ribbon. */
function medal(title: string) {
  const t = title.toLowerCase()
  if (t.startsWith('1st')) return { fill: '#f6c945', ring: '#c99a12', text: '1' }
  if (t.startsWith('2nd')) return { fill: '#d9dde3', ring: '#9aa1ab', text: '2' }
  if (t.startsWith('3rd')) return { fill: '#e2a36b', ring: '#a8652d', text: '3' }
  return { fill: '#a1ff62', ring: '#5aa827', text: '' }
}

function AwardCard({ j }: { j: Credential }) {
  const m = medal(j.title)
  return (
    <li className="mini-card">
      <div className="p-3 pb-0">{j.proof && <Proof src={j.proof} title={j.title} className="aspect-[4/3] w-full" />}</div>
      <div className="flex flex-1 gap-4 p-5">
        <span
          aria-hidden
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-[17px] font-extrabold text-[#2a1f00]"
          style={{ background: m.fill, boxShadow: `0 0 0 3px ${m.ring}` }}
        >
          {m.text || (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
              <path d="M12 2l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 15.4 6.8 18.1l1-5.8L3.5 8.2l5.9-.9z" />
            </svg>
          )}
        </span>
        <div className="min-w-0">
          <p className="data text-stamp">{j.year}</p>
          <h3 className="step mt-1">{j.title}</h3>
          <p className="mt-1 text-[15px] font-medium text-ink-2">{j.where}</p>
          <p className="mt-3 text-ink-2">{j.detail}</p>
        </div>
      </div>
    </li>
  )
}

function CertificateCard({ j }: { j: Credential }) {
  return (
    <li className="mini-card">
      <div className="p-3 pb-0">
        {j.proof ? (
          <Proof src={j.proof} title={j.title} className="aspect-[4/3] w-full" />
        ) : (
          <div className="grid aspect-[4/3] place-items-center rounded-[6px] border border-dashed border-frame text-center text-[14px] font-semibold text-stamp">
            <span className="px-6">Copy available on request</span>
          </div>
        )}
      </div>
      <div className="p-5">
        <p className="data text-stamp">{j.year}</p>
        <h3 className="step mt-1">{j.title}</h3>
        <p className="mt-1 text-[15px] font-medium text-ink-2">{j.where}</p>
        <p className="mt-3 text-ink-2">{j.detail}</p>
      </div>
    </li>
  )
}

export function Credentials() {
  return (
    <>
      <section id="prizes" aria-labelledby="prizes-h" className="container-x section">
        <SectionHead id="prizes-h" title="Prizes" />
        <p className="body-lg -mt-2 mb-10 max-w-[34em] text-ink-2">
          {prizes.length} prizes from the projects above. Press a certificate to see it full size.
        </p>
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {prizes.map((j) => (
            <AwardCard key={j.title} j={j} />
          ))}
        </ul>
      </section>

      <section id="certificates" aria-labelledby="certs-h" className="container-x section">
        <SectionHead id="certs-h" title="Certificates" />
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {certificates.map((j) => (
            <CertificateCard key={j.title} j={j} />
          ))}
        </ul>
      </section>
    </>
  )
}
