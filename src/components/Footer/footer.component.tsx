import { useRef } from 'react'
import { gsap, useGSAP, MOTION_OK } from '../../lib/gsap'
import TransitionLink from '../TransitionLink/transition-link.component'
import useTranslation from '../../hooks/useTranslation'
import Logo from '../Logo/logo.component'
import { ArrowDown } from '../Icons/icons.component'
import './footer.css'

export function FooterComponent() {
  const t = useTranslation()
  const ref = useRef<HTMLElement>(null)
  const year = new Date().getFullYear()

  // footer-dəki böyük loqo — hissələri scroll ilə birləşir (açılış motivinin təkrarı)
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      gsap.from('.ft-big .lg-part, .ft-big .lg-letter', {
        y: (i) => 60 + (i % 5) * 30, rotate: (i) => (i % 2 ? 1 : -1) * (10 + (i % 4) * 12), autoAlpha: 0,
        stagger: { each: 0.02, from: 'random' }, ease: 'none',
        scrollTrigger: { trigger: '.ft-big', start: 'top bottom', end: 'bottom bottom', scrub: 1 },
      })
    })
  }, { scope: ref })

  const c = t.contact

  return (
    <footer className="ft" ref={ref}>
      <div className="wrap">
        <div className="ft-top">
          <p className="ft-tag">{t.footer.tagline}</p>
          <div className="ft-cols">
            <div>
              <h4>{t.footer.products}</h4>
              {([['butulkalar', t.catalog.tabs.bottles], ['qapaqlar', t.catalog.tabs.closures], ['etiketler', t.catalog.tabs.labels], ['mohur-mumu', t.catalog.tabs.wax]] as const).map(([slug, l]) => (
                <TransitionLink key={slug} to={`/mehsullar/${slug}`}>{l}</TransitionLink>
              ))}
            </div>
            <div>
              <h4>{t.footer.company}</h4>
              {t.nav.map((n) => <TransitionLink key={n.to} to={n.to}>{n.label}</TransitionLink>)}
            </div>
            <div>
              <h4>{t.footer.contact}</h4>
              <a href={`mailto:${c.email}`}>{c.email}</a>
              <a href={c.phoneHref}>{c.phone}</a>
              <p>{c.address}</p>
            </div>
          </div>
        </div>
        <div className="ft-big"><Logo variant="light" decorative /></div>
        <div className="ft-bottom">
          <p>© {year} Caspian Global Trading. {t.footer.rights}</p>
          <button type="button" className="ft-up" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>{t.footer.top}<ArrowDown size={16} /></button>
        </div>
      </div>
    </footer>
  )
}
