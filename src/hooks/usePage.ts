import { useEffect } from 'react'
import { useTransition } from '../context/TransitionContext'

const SITE = 'Caspian Global Trading'

/** Hər səhifə: başlıq + "hazıram" siqnalı (pərdə qalxır, ScrollTrigger yenilənir) */
export function usePage(title?: string, description?: string) {
  const { pageReady } = useTransition()
  useEffect(() => {
    document.title = title ? `${title} — ${SITE}` : `${SITE} — Premium Şüşə Qablaşdırma Həlləri`
    if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  }, [title, description])
  useEffect(() => { pageReady() }, [pageReady])
}
