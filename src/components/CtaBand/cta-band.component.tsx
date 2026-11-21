import { useRef } from 'react'
import { gsap, useGSAP, MOTION_OK } from '../../lib/gsap'
import useTranslation from '../../hooks/useTranslation'
import { useReveal } from '../../hooks/useReveal'
import { useMagnetic } from '../../hooks/useMagnetic'
import TransitionLink from '../TransitionLink/transition-link.component'
import Logo from '../Logo/logo.component'
import { Arrow, Phone } from '../Icons/icons.component'
import './cta-band.css'

/** Səhifələrin sonunda "Təklif al" zolağı. Arxadakı böyük loqo işarəsi scroll ilə yavaş fırlanır. */
export default function CtaBand() {
  const t = useTranslation()
  const ref = useRef<HTMLElement>(null)
  const btn = useRef<HTMLAnchorElement>(null)
  useReveal(ref)
  useMagnetic(btn)

  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.fromTo('.cta-mark', { rotate: -25, scale: 0.9 }, { rotate: 15, scale: 1.05, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true } })
    })
  }, { scope: ref })

  return (
    <section className="cta" ref={ref}>
      <div className="cta-mark" aria-hidden="true"><Logo markOnly variant="light" decorative /></div>
      <div className="wrap cta-in">
        <h2 className="h-lg" data-split>{t.cta.title}</h2>
        <div className="cta-side" data-reveal>
          <p className="lead">{t.cta.text}</p>
          <div className="cta-btns">
            <TransitionLink to="/elaqe" className="btn btn-sky btn-lg" ref={btn}>{t.cta.button}<Arrow /></TransitionLink>
            <a href={t.contact.phoneHref} className="btn btn-ghost btn-lg"><Phone />{t.contact.phone}</a>
          </div>
        </div>
      </div>
    </section>
  )
}
