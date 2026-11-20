import { LIFE } from '../data'
import { Headline } from '../components/ui'
import { useT } from '../i18n'

function Photo({ src, title, caption }: { src?: string; title: string; caption?: string }) {
  return (
    <figure className="hero-frame">
      {src ? (
        <div className="well aspect-[3/2]">
          <img src={src} alt={caption || title} loading="lazy" decoding="async" className="h-full w-full object-cover" />
        </div>
      ) : (
        // No photo yet: a quiet empty frame, so the page doesn't fill up with black boxes.
        <div aria-hidden className="grid aspect-[3/2] place-items-center rounded-[2px] border border-dashed border-frame bg-canvas">
          <span className="text-[14px] font-semibold text-stamp">{useT().life.photoSoon}</span>
        </div>
      )}
      {caption && <figcaption className="px-1 pt-3 text-[14px] text-stamp">{caption}</figcaption>}
    </figure>
  )
}

export function Life() {
  const t = useT()
  return (
    <>
      <section className="container-x mt-12 lg:mt-16">
        <Headline as="h1" className="display" text={t.life.title} muted={t.life.muted} reveal />
        <p className="body-lg mt-8 max-w-[34em] text-ink-2">{LIFE.intro}</p>
      </section>

      <div className="container-x section space-y-16 lg:space-y-24">
        {LIFE.items.map((item, i) => (
          // Alternate the photo side so the page doesn't read as a grid of identical cards.
          <section key={item.title} aria-labelledby={`life-${i}`} className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
            <div className={i % 2 ? 'lg:order-2' : ''}>
              <Photo src={item.photo} title={item.title} caption={item.caption} />
            </div>
            <div className="max-w-[32em]">
              <h2 id={`life-${i}`} className="heading-sm">
                {item.title}
              </h2>
              <p className="mt-5 text-[18px] leading-relaxed text-ink-2">{item.text}</p>
            </div>
          </section>
        ))}
      </div>
    </>
  )
}
