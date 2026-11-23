import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { defaultLanguage, LANGS, type Language } from '../i18n'
import { setCurrentLang } from '../i18n/current'

const KEY = 'cgt-lang'
const HTML_LANG: Record<Language, string> = { az: 'az', en: 'en', ru: 'ru' }

/** İlk dil: ?lang=en → yadda saxlanılan seçim → AZ */
function initial(): Language {
  try {
    const q = new URLSearchParams(window.location.search).get('lang') as Language | null
    if (q && LANGS.includes(q)) return q
    const s = localStorage.getItem(KEY) as Language | null
    if (s && LANGS.includes(s)) return s
  } catch { /* private mode */ }
  return defaultLanguage
}

type LangState = { lang: Language; setLang: (l: Language) => void }
const Ctx = createContext<LangState>({ lang: defaultLanguage, setLang: () => {} })

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, set] = useState<Language>(() => {
    const l = initial()
    setCurrentLang(l)
    return l
  })
  const setLang = useCallback((l: Language) => {
    setCurrentLang(l)
    set(l)
    try { localStorage.setItem(KEY, l) } catch { /* private mode */ }
  }, [])
  useEffect(() => { document.documentElement.lang = HTML_LANG[lang] }, [lang])
  const value = useMemo(() => ({ lang, setLang }), [lang, setLang])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useLang = () => useContext(Ctx)
