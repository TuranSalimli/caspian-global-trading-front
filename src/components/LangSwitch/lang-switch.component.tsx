import { LANGS, type Language } from '../../i18n'
import { useLang } from '../../context/LanguageContext'
import { useTransition } from '../../context/TransitionContext'
import useTranslation from '../../hooks/useTranslation'
import './lang-switch.css'

/** Dil seçicisi (AZ · EN · RU). Dəyişmə pərdə keçidi ilə olur — mətnlər animasiyalarla birlikdə yenilənir. */
export default function LangSwitch({ className = '' }: { className?: string }) {
  const { lang, setLang } = useLang()
  const { swap } = useTransition()
  const t = useTranslation()
  const pick = (l: Language) => { if (l !== lang) swap(() => setLang(l)) }
  return (
    <div className={`lang ${className}`} role="group" aria-label={t.lang.label}>
      {LANGS.map((l) => (
        <button key={l} type="button" lang={l} aria-pressed={l === lang} onClick={() => pick(l)}>{l.toUpperCase()}</button>
      ))}
      <span className="lang-dot" style={{ ['--i' as string]: LANGS.indexOf(lang) }} aria-hidden="true" />
    </div>
  )
}
