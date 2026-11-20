import { CREDENTIALS, type Credential } from '../data'
import { SectionHead } from './ui'
import { Proof } from './Media'
import { Tilt } from './Tilt'
import { fill, useT } from '../i18n'

/** Prizes and certificates at the bottom of the Work page, each with the certificate or photo as proof. */

/**
 * Prize rosette, the same pinned rosette as on the floppy disks: gold for 1st, silver for 2nd, bronze
 * for 3rd, steel for 4th, and green for a finalist placing (top 10, top 30). Shows the short result.
 */
function rosette(title: string) {
  const result = title
    .split(',')[0]
    .replace(/ place| finalist/i, '')
    .trim()
  const t = result.toLowerCase()
  const metal = t.startsWith('1st') ? 'gold' : t.startsWith('2nd') ? 'silver' : t.startsWith('3rd') ? 'bronze' : t.startsWith('4th') ? 'steel' : 'green'
  return { result, metal }
}

export function PrizeRosette({ j }: { j: Credential }) {
  // The short result and its metal come from the data (badge, medal), so it reads right in any language.
  const r = j.badge && j.medal ? { result: j.badge, metal: j.medal } : rosette(j.title)
  return (
    <span aria-hidden className={`award-rosette award-rosette--${r.metal}`}>
      <span className="award-rosette__tails" />
      <span className="award-rosette__medal">
        <span className="award-rosette__text">{r.result}</span>
      </span>
    </span>
  )
}

function CredentialCard({ j }: { j: Credential }) {
  const t = useT()
  return (
    <li className={j.proof ? undefined : 'credential-card--text'}>
      <Tilt>
        <div className="mini-card">
          {(j.proof || j.kind === 'prize') && (
            <div className="credential-thumb relative p-3 pb-0">
              {j.proof && <Proof src={j.proof} title={j.title} detail={j.detail} className="aspect-[4/3] w-full" />}
              {j.kind === 'prize' && <PrizeRosette j={j} />}
            </div>
          )}
          <div className="credential-copy p-5">
            <p className="credential-year data text-stamp">{j.year}</p>
            <h3 className="credential-title step mt-1">{j.title}</h3>
            <p className="credential-issuer mt-1 text-[15px] font-medium text-ink-2">{j.where}</p>
            <p className={`mt-3 text-ink-2${j.proof ? ' credential-detail--in-proof' : ''}`}>{j.detail}</p>
            {!j.proof && j.kind === 'certificate' && (
              <p className="mt-2 text-sm font-semibold text-stamp">{t.creds.onRequest}</p>
            )}
          </div>
        </div>
      </Tilt>
    </li>
  )
}

export function Credentials() {
  const t = useT()
  const prizes = CREDENTIALS.filter((j) => j.kind === 'prize')
  const certificates = CREDENTIALS.filter((j) => j.kind === 'certificate')
  return (
    <>
      <section id="prizes" aria-labelledby="prizes-h" className="container-x section">
        <SectionHead id="prizes-h" title={t.creds.prizes} />
        <p className="credential-intro body-lg -mt-2 mb-10 max-w-[34em] text-ink-2">{fill(t.creds.prizesIntro, { n: prizes.length })}</p>
        <ul className="credential-grid grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {prizes.map((j) => (
            <CredentialCard key={j.title} j={j} />
          ))}
        </ul>
      </section>

      <section id="certificates" aria-labelledby="certs-h" className="container-x section">
        <SectionHead id="certs-h" title={t.creds.certificates} />
        <ul className="credential-grid grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {certificates.map((j) => (
            <CredentialCard key={j.title} j={j} />
          ))}
        </ul>
      </section>
    </>
  )
}
