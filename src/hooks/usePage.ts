import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useTransition } from '../context/TransitionContext'
import { LANGS } from '../i18n'
import { stripLang, withLang } from '../i18n/path'
import useTranslation from './useTranslation'

const SITE = 'Caspian Global Trading'

/** <head>-də link etiketini yaradır/yeniləyir */
function setLink(rel: string, href: string, hreflang?: string) {
  const sel = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]:not([hreflang])`
  let el = document.head.querySelector<HTMLLinkElement>(sel)
  if (!el) {
    el = document.createElement('link')
    el.rel = rel
    if (hreflang) el.hreflang = hreflang
    document.head.appendChild(el)
  }
  el.href = href
}

/** Hər səhifə: başlıq, dil alternativləri (hreflang) + "hazıram" siqnalı (pərdə qalxır, ScrollTrigger yenilənir) */
export function usePage(title?: string, description?: string) {
  const { pageReady } = useTransition()
  const site = useTranslation().meta.site
  const { pathname } = useLocation()
  useEffect(() => {
    document.title = title ? `${title} — ${SITE}` : `${SITE} — ${site}`
    if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  }, [title, description, site])
  useEffect(() => {
    // axtarış sistemləri üçün: səhifənin hər dildəki ünvanı
    const origin = window.location.origin
    const base = stripLang(pathname)
    setLink('canonical', origin + pathname)
    LANGS.forEach((l) => setLink('alternate', origin + withLang(base, l), l))
    setLink('alternate', origin + base, 'x-default')
  }, [pathname])
  useEffect(() => { pageReady() }, [pageReady])
}
