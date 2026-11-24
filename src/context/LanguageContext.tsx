import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { type Language } from '../i18n'
import { setCurrentLang } from '../i18n/current'
import { langOfPath, withLang } from '../i18n/path'

type LangState = {
  lang: Language
  /** Dili dəyişir — eyni səhifənin digər dildəki ünvanına keçir (/elaqe → /en/elaqe) */
  setLang: (l: Language) => void
  /** Daxili yolu cari dilə uyğunlaşdırır: /studio → /ru/studio */
  localize: (path: string) => string
}
const Ctx = createContext<LangState>({ lang: 'az', setLang: () => {}, localize: (p) => p })

/** Dil URL-dən oxunur — URL yeganə mənbədir (paylaşılan link həmişə öz dilində açılır, SEO üçün hər dilin ayrıca ünvanı var) */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const { pathname, search, hash } = useLocation()
  const navigate = useNavigate()
  const lang = langOfPath(pathname)
  setCurrentLang(lang) // React-dən kənar köməkçilər (formatVolume və s.) üçün — render zamanı sinxron
  useEffect(() => { document.documentElement.lang = lang }, [lang])
  const setLang = useCallback((l: Language) => {
    if (l === lang) return
    navigate(withLang(pathname + search + hash, l), { preventScrollReset: true })
  }, [lang, pathname, search, hash, navigate])
  const localize = useCallback((p: string) => withLang(p, lang), [lang])
  const value = useMemo(() => ({ lang, setLang, localize }), [lang, setLang, localize])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useLang = () => useContext(Ctx)
