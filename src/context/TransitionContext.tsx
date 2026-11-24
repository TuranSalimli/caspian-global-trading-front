import { createContext, useCallback, useContext, useEffect, useMemo, useRef, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ScrollTrigger, prefersReducedMotion } from '../lib/gsap'
import { curtain } from '../components/PageTransition/page-transition.component'
import { whenWarm } from '../lib/intro'
import { preloadRoute } from '../lib/routes'
import { getLang } from '../i18n/current'
import { stripLang, withLang } from '../i18n/path'

type TransitionState = {
  /** Səhifəyə pərdə animasiyası ilə keçid */
  go: (to: string) => void
  /** Yeni səhifə render olunub — pərdəni qaldır */
  pageReady: () => void
  /** Pərdə altında dəyişiklik (məs. dil dəyişmə): örtülür → fn → səhifə yenidən qurulur → açılır */
  swap: (fn: () => void) => void
}

const Ctx = createContext<TransitionState | null>(null)

export function TransitionProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const location = useLocation()
  const busy = useRef(false)
  const covered = useRef(false)
  const loc = useRef(location)
  loc.current = location

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  }, [])

  const go = useCallback((path: string) => {
    // daxili yollar həmişə cari dildə açılır (/studio → /en/studio)
    const to = withLang(path, getLang())
    const url = new URL(to, window.location.origin)
    const same = url.pathname === loc.current.pathname && url.search === loc.current.search
    if (same) {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
      return
    }
    if (busy.current) return
    if (prefersReducedMotion()) { navigate(to); return }
    busy.current = true
    // pərdə örtülənə qədər yeni səhifənin kodu yüklənir
    const ready = Promise.resolve(preloadRoute(stripLang(url.pathname))).catch(() => undefined)
    Promise.all([curtain.cover(), ready]).then(() => {
      covered.current = true
      navigate(to)
    })
  }, [navigate])

  const swap = useCallback((fn: () => void) => {
    if (busy.current) return
    if (prefersReducedMotion()) { fn(); return }
    busy.current = true
    curtain.cover().then(() => {
      covered.current = true
      fn()
    })
  }, [])

  const pageReady = useCallback(() => {
    window.scrollTo(0, 0)
    // layout tam oturduqdan sonra triggerləri yenidən hesabla
    requestAnimationFrame(() => {
      ScrollTrigger.refresh()
      if (!covered.current) { busy.current = false; return }
      covered.current = false
      // 2 kadr gözlə (lazy 3D komponentlər mount olsun), sonra shader-lər hazır olana qədər
      requestAnimationFrame(() => requestAnimationFrame(() => {
        whenWarm().then(() => {
          ScrollTrigger.refresh()
          curtain.reveal().then(() => { busy.current = false })
        })
      }))
    })
  }, [])

  const value = useMemo(() => ({ go, pageReady, swap }), [go, pageReady, swap])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTransition() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useTransition must be inside TransitionProvider')
  return c
}
