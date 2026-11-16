import { useSyncExternalStore } from 'react'
import { playClick, setSoundEnabled, soundEnabled, subscribeSound } from '../fx/sound'
import { useT } from '../i18n'

/**
 * Speaker key: turns the site-wide click sounds on / off. Same rubber key as the light-bulb
 * ThemeKnob. Shows a speaker with sound waves when on, and a speaker with a cross when muted.
 */
export function SoundKnob() {
  const on = useSyncExternalStore(subscribeSound, soundEnabled)
  const t = useT()
  const toggle = () => {
    const next = !on
    setSoundEnabled(next)
    // The press itself was silent while muted, so confirm "on" with a click.
    if (next) playClick()
  }
  return (
    <button
      type="button"
      onClick={toggle}
      className="tk"
      data-lit={on || undefined}
      aria-pressed={on}
      aria-label={on ? t.keys.soundOff : t.keys.soundOn}
      title={on ? t.keys.soundOnTitle : t.keys.soundOffTitle}
    >
      <span className="tk__key" aria-hidden>
        <span className="tk__cap">
          <svg viewBox="0 0 24 24" className="tk__icon">
            <path className="tk__speaker" d="M3.5 9.2h3.3L11.6 5v14l-4.8-4.2H3.5z" />
            {on ? (
              <path className="tk__waves" d="M14.6 9.3a3.8 3.8 0 0 1 0 5.4M17.2 6.8a7.4 7.4 0 0 1 0 10.4" />
            ) : (
              <path className="tk__mute" d="M15 9.5l5 5M20 9.5l-5 5" />
            )}
          </svg>
        </span>
      </span>
    </button>
  )
}
