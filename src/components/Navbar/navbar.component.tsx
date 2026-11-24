import { stripLang } from '../../i18n/path'
import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap'
import { useMagnetic } from '../../hooks/useMagnetic'
import useTranslation from '../../hooks/useTranslation'
import Logo from '../Logo/logo.component'
import TransitionLink from '../TransitionLink/transition-link.component'
import LangSwitch from '../LangSwitch/lang-switch.component'
import './navbar.css'

export default function NavbarComponent() {
  const t = useTranslation()
  const ref = useRef<HTMLElement>(null)
  const ctaRef = useRef<HTMLAnchorElement>(null)
  const [menu, setMenu] = useState(false)
  const { pathname } = useLocation()
  useMagnetic(ctaRef)

  const path = stripLang(pathname)
  const isActive = (to: string) => (to === '/' ? path === '/' : path.startsWith(to))

  // Aşağı scroll → gizlənir, yuxarı → qayıdır. Tween yalnız vəziyyət dəyişəndə yaranır.
  useGSAP(() => {
    const el = ref.current!
    let hidden = false
    let scrolled = false
    const st = ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: (self) => {
        const y = self.scroll()
        const s = y > 10
        if (s !== scrolled) { scrolled = s; el.classList.toggle('scrolled', s) }
        const h = self.direction === 1 && y > 500
        if (h !== hidden) {
          hidden = h
          gsap.to(el, { yPercent: h ? -120 : 0, duration: 0.45, ease: 'power3.out', overwrite: true })
        }
      },
    })
    return () => st.kill()
  })

  // səhifə dəyişəndə: menyu bağlanır, header görünür
  useEffect(() => {
    setMenu(false)
    gsap.to(ref.current, { yPercent: 0, duration: 0.3, overwrite: true })
  }, [pathname])

  return (
    <header className={`hdr${menu ? ' menu-open' : ''}`} ref={ref}>
      <div className="wrap hdr-in">
        <TransitionLink to="/" className="hdr-logo" aria-label={t.common.home}>
          <Logo variant="light" decorative />
        </TransitionLink>
        <nav className="nav" aria-label={t.common.mainMenu}>
          {t.nav.map((n) => (
            <TransitionLink key={n.to} to={n.to} className={isActive(n.to) ? 'is-active' : ''} aria-current={isActive(n.to) ? 'page' : undefined}>
              <span data-text={n.label}>{n.label}</span>
            </TransitionLink>
          ))}
        </nav>
        <div className="hdr-right">
          <LangSwitch />
          <TransitionLink className="btn btn-sky btn-sm hdr-cta" to="/elaqe" ref={ctaRef}>{t.common.quote}</TransitionLink>
          <button className="burger" type="button" aria-label={t.common.menu} aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
            <span /><span />
          </button>
        </div>
      </div>
      <nav className="mnav" aria-label={t.common.mobileMenu} hidden={!menu}>
        {t.nav.map((n, i) => (
          <TransitionLink key={n.to} to={n.to} className={isActive(n.to) ? 'is-active' : ''}>
            <small>0{i + 1}</small>{n.label}
          </TransitionLink>
        ))}
        <LangSwitch className="lang-m" />
      </nav>
    </header>
  )
}
