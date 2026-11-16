import { toggleLang, useLang, useT } from '../i18n'

/**
 * Language key: switches the whole site between English and Vietnamese. Same keycap as the sound and
 * light keys; it carries two legends like a dual-legend key, and the active language is the lit one.
 */
export function LangKnob() {
  const lang = useLang()
  const t = useT()
  return (
    <button type="button" onClick={toggleLang} className="tk tk--lang" aria-label={t.keys.lang} title={t.keys.langTitle} lang={lang === 'en' ? 'vi' : 'en'}>
      <span className="tk__key" aria-hidden>
        <span className="tk__cap">
          <span className="tk__langs">
            <span className={lang === 'en' ? 'is-on' : ''}>EN</span>
            <span className={lang === 'vi' ? 'is-on' : ''}>VI</span>
          </span>
        </span>
      </span>
    </button>
  )
}
