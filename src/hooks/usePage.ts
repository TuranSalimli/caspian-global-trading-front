import { useEffect } from 'react'
import { useTransition } from '../context/TransitionContext'
import useTranslation from './useTranslation'

const SITE = 'Caspian Global Trading'

/** Hər səhifə: başlıq + "hazıram" siqnalı (pərdə qalxır, ScrollTrigger yenilənir) */
export function usePage(title?: string, description?: string) {
  const { pageReady } = useTransition()
  const site = useTranslation().meta.site
  useEffect(() => {
    document.title = title ? `${title} — ${SITE}` : `${SITE} — ${site}`
    if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  }, [title, description, site])
  useEffect(() => { pageReady() }, [pageReady])
}
