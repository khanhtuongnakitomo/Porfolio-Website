import { useRef, useState, type CSSProperties } from 'react'
import { scrollToSection } from '../router'
import { useT } from '../i18n'

/**
 * Work page header object: a library card-catalogue drawer. Each index card is a section of the page
 * (case files, smaller builds, prizes, certificates) with its count on the tab; pressing one scrolls there.
 * The last card is the CV: pressing it flies the card to the middle of the screen and asks whether to
 * download the PDF. The drawer scrolls sideways when the cards don't fit.
 */
export type DrawerCard = { id: string; label: string; count: number; tone: 'green' | 'blue' | 'gold' | 'grey' }

export function CardDrawer({ cards, cv }: { cards: DrawerCard[]; cv: string }) {
  const t = useT()
  const dialog = useRef<HTMLDialogElement>(null)
  const noRef = useRef<HTMLButtonElement>(null)
  const [from, setFrom] = useState<CSSProperties>({})

  const openCv = (el: HTMLElement) => {
    // Start the dialog card where the index card is, so it reads as the same card flying forward.
    const r = el.getBoundingClientRect()
    setFrom({
      '--from-x': `${r.left + r.width / 2 - innerWidth / 2}px`,
      '--from-y': `${r.top + r.height / 2 - innerHeight / 2}px`,
      '--from-scale': `${r.width / 420}`,
    } as CSSProperties)
    dialog.current?.showModal()
    // Focus "No" by hand: React's autoFocus would call focus() when the page mounts, forcing a full layout.
    noRef.current?.focus()
  }

  return (
    <div className="drawer">
      <div className="drawer__box">
        <ul className="drawer__cards" aria-label={t.drawer.label}>
          {cards.map((c, i) => (
            <li key={c.id} style={{ '--i': i } as CSSProperties}>
              <button type="button" className={`icard icard--${c.tone}`} onClick={() => scrollToSection(c.id)}>
                <span className="icard__tab">{c.count}</span>
                <span className="icard__title">{c.label}</span>
                <span className="icard__lines" aria-hidden />
              </button>
            </li>
          ))}
          <li style={{ '--i': cards.length } as CSSProperties}>
            <button type="button" className="icard icard--cv" onClick={(e) => openCv(e.currentTarget)}>
              <span className="icard__tab">PDF</span>
              <span className="icard__title">{t.drawer.cv}</span>
              <span className="icard__lines" aria-hidden />
            </button>
          </li>
        </ul>
        <span className="drawer__front" aria-hidden>
          <span className="drawer__plate">{t.work.boxTab}</span>
          <span className="drawer__pull" />
        </span>
      </div>

      <dialog
        ref={dialog}
        className="cv-dialog"
        aria-labelledby="cv-q"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
      >
        <div className="cv-card" style={from}>
          <span className="icard__tab cv-card__tab">PDF</span>
          <p id="cv-q" className="cv-card__q">
            {t.drawer.ask}
          </p>
          <p className="cv-card__note">{t.drawer.note}</p>
          <div className="cv-card__actions">
            <a href={cv} download className="pill pill-sm pill-primary" onClick={() => dialog.current?.close()}>
              {t.drawer.yes}
            </a>
            <button type="button" className="pill pill-sm pill-secondary" onClick={() => dialog.current?.close()} ref={noRef}>
              {t.drawer.no}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  )
}
