import { toggleTheme, useTheme } from '../theme'
import { useT } from '../i18n'

/**
 * Light-bulb key: switches light / dark. Rubber key with a recessed cap (look adapted from
 * "Bluetooth key" by theutkarshmail on 21st.dev); light material in light mode, dark in dark mode.
 * The click sound comes from the site-wide click sounds (src/fx/sound.ts), like every button.
 */
export function ThemeKnob() {
  const lit = useTheme() === 'light'
  const t = useT()
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="tk"
      data-lit={lit || undefined}
      aria-label={lit ? t.keys.toDark : t.keys.toLight}
      title={lit ? t.keys.lightsOff : t.keys.lightsOn}
    >
      <span className="tk__key" aria-hidden>
        <span className="tk__cap">
          <svg viewBox="0 0 24 24" className="tk__icon">
            <path className="tk__glass" d="M12 2.6a6.4 6.4 0 0 0-3.8 11.55c.62.46.95 1.1.95 1.8V16.6h5.7v-.65c0-.7.33-1.34.95-1.8A6.4 6.4 0 0 0 12 2.6z" />
            <path className="tk__filament" d="M10 11.2l1 1.6 1-1.6 1 1.6 1-1.6M11 12.8v3.6M13 12.8v3.6" />
            <path className="tk__base" d="M9.2 18.3h5.6M9.6 20.1h4.8M10.8 21.8h2.4" />
          </svg>
        </span>
      </span>
    </button>
  )
}
