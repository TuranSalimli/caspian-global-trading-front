import { stripLang } from '../../i18n/path'
import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap'
import { useMagnetic } from '../../hooks/useMagnetic'
import useTranslation from '../../hooks/useTranslation'
import Logo from '../Logo/logo.component'
import TransitionLink from '../TransitionLink/transition-link.component'
import LangSwitch from '../LangSwitch/lang-switch.component'
import type { NavItem } from '../../locales/az'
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
  const groupActive = (n: NavItem) => (n.children ? n.children.some((c) => isActive(c.to)) : isActive(n.to))
  const [dd, setDd] = useState(false) // açılan siyahı (toxunma ekranları üçün klik ilə də)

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
    setDd(false)
    gsap.to(ref.current, { yPercent: 0, duration: 0.3, overwrite: true })
  }, [pathname])

  return (
    <header className={`hdr${menu ? ' menu-open' : ''}`} ref={ref}>
      <div className="wrap hdr-in">
        <TransitionLink to="/" className="hdr-logo" aria-label={t.common.home}>
          <Logo variant="light" decorative />
        </TransitionLink>
        <nav className="nav" aria-label={t.common.mainMenu}>
          {t.nav.map((n) => n.children ? (
            // İdxal-İxrac: şüşə qablaşdırma + qida və içkilər
            <div key={n.label} className={`nav-dd${dd ? ' open' : ''}`} onMouseLeave={() => setDd(false)}>
              <button type="button" className={`nav-dd-btn${groupActive(n) ? ' is-active' : ''}`} aria-expanded={dd} aria-haspopup="true"
                onClick={() => setDd((v) => !v)} onMouseEnter={() => setDd(true)}>
                <span data-text={n.label}>{n.label}</span>
                <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5 6 7.5 9 4.5" /></svg>
              </button>
              <div className="nav-dd-menu">
                {n.children.map((c) => (
                  <TransitionLink key={c.to} to={c.to} className={isActive(c.to) ? 'is-active' : ''} aria-current={isActive(c.to) ? 'page' : undefined} onClick={() => setDd(false)}>
                    <b>{c.label}</b><small>{c.desc}</small>
                  </TransitionLink>
                ))}
              </div>
            </div>
          ) : (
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
        {t.nav.map((n, i) => n.children ? (
          <div key={n.label} className="mnav-group">
            <p className={groupActive(n) ? 'is-active' : ''}><small>0{i + 1}</small>{n.label}</p>
            {n.children.map((c) => (
              <TransitionLink key={c.to} to={c.to} className={`mnav-sub${isActive(c.to) ? ' is-active' : ''}`}>
                {c.label}<small>{c.desc}</small>
              </TransitionLink>
            ))}
          </div>
        ) : (
          <TransitionLink key={n.to} to={n.to} className={isActive(n.to) ? 'is-active' : ''}>
            <small>0{i + 1}</small>{n.label}
          </TransitionLink>
        ))}
        <LangSwitch className="lang-m" />
      </nav>
    </header>
  )
}
