import { useRef, type ReactNode } from 'react'
import { gsap, SplitText, useGSAP, MOTION_OK } from '../../lib/gsap'
import { pageEnter } from '../../lib/intro'
import TransitionLink from '../TransitionLink/transition-link.component'
import './page-header.css'

type Crumb = { to?: string; label: string }

/**
 * Daxili səhifələrin başlığı. Loqonun qanad xətləri arxada "çəkilir", başlıq hərf-hərf qalxır.
 * Animasiyalar yalnız transform/opacity/stroke ilə.
 */
export default function PageHeader({ eyebrow, title, text, crumbs, aside, compact = false }: {
  eyebrow: string; title: string; text?: string; crumbs?: Crumb[]; aside?: ReactNode; compact?: boolean
}) {
  const ref = useRef<HTMLElement>(null)

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const split = new SplitText('.ph-title', { type: 'lines,words', mask: 'lines', linesClass: 'split-line' })
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
      tl.from(split.words, { yPercent: 110, duration: 1.1, stagger: 0.05 })
        .from('.ph-fade', { y: 24, autoAlpha: 0, duration: 0.9, stagger: 0.08 }, 0.2)
        .from('.ph-lines path', { strokeDashoffset: 1, duration: 1.8, ease: 'power3.inOut', stagger: 0.12 }, 0)
      let cancelled = false
      pageEnter().then(() => { if (!cancelled) tl.play() })
      // scroll edəndə xətlər yavaş sürüşür (parallaks)
      gsap.to('.ph-lines', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true } })
      return () => { cancelled = true; split.revert() }
    })
  }, { scope: ref })

  return (
    <header className={`ph${compact ? ' ph-compact' : ''}`} ref={ref}>
      <svg className="ph-lines" viewBox="0 0 1200 400" preserveAspectRatio="none" aria-hidden="true">
        <path pathLength={1} d="M-20 300 Q 600 360 1220 90" />
        <path pathLength={1} d="M-20 330 Q 620 380 1220 150" />
        <path pathLength={1} d="M-20 370 Q 640 410 1220 230" />
      </svg>
      <div className="wrap ph-in">
        <div className="ph-main">
          {crumbs && (
            <nav className="ph-crumbs ph-fade" aria-label="Breadcrumb">
              {crumbs.map((c, i) => (
                <span key={i}>{c.to ? <TransitionLink to={c.to}>{c.label}</TransitionLink> : <b>{c.label}</b>}</span>
              ))}
            </nav>
          )}
          <p className="eyebrow ph-fade">{eyebrow}</p>
          <h1 className="ph-title h-xl">{title}</h1>
          {text && <p className="lead ph-fade">{text}</p>}
        </div>
        {aside && <div className="ph-aside ph-fade">{aside}</div>}
      </div>
    </header>
  )
}
