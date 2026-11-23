import { useMemo, useRef } from 'react'
import { gsap, useGSAP, DESKTOP, MOTION_OK } from '../../../../lib/gsap'
import useTranslation from '../../../../hooks/useTranslation'
import { useReveal } from '../../../../hooks/useReveal'
import { silhouettePath, specFor } from '../../../../lib/bottle-profile'
import { bottles } from '../../../../data/products'
import './process.css'

/**
 * İstehsal mərhələləri — üfüqi scroll (pin).
 * Soldakı çertyoj butulka hər mərhələdə "yetişir": eskiz → qəlib → şüşə → dekor → yola çıxır.
 */
export default function ProcessComponent() {
  const t = useTranslation()
  const p = t.process
  const ref = useRef<HTMLElement>(null)
  useReveal(ref)
  const path = useMemo(() => {
    const b = bottles.find((x) => x.id === 1700)! // ARINA — real kontur
    return silhouettePath(specFor(b, b.variants[2]), 120, 300)
  }, [])

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(`${MOTION_OK} and ${DESKTOP}`, () => {
      const track = ref.current!.querySelector<HTMLElement>('.pr-track')!
      const dist = () => track.scrollWidth - track.clientWidth
      const line = ref.current!.querySelector<SVGPathElement>('.pr-line')!
      const len = line.getTotalLength()
      gsap.set(line, { strokeDasharray: len, strokeDashoffset: len })
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: '.pr-pin', start: 'top top', end: () => `+=${dist() + window.innerHeight * 0.6}`, scrub: 1, pin: true, invalidateOnRefresh: true, anticipatePin: 1 },
      })
      tl.to(track, { x: () => -dist(), duration: 5 }, 0)
        .to(line, { strokeDashoffset: 0, duration: 1 }, 0)
        .fromTo('.pr-grid', { autoAlpha: 1 }, { autoAlpha: 0.15, duration: 0.6 }, 0.8)
        .fromTo('.pr-mold', { autoAlpha: 0, x: (i) => (i ? 60 : -60) }, { autoAlpha: 1, x: 0, duration: 0.6 }, 0.9)
        .to('.pr-mold', { autoAlpha: 0, x: (i) => (i ? 80 : -80), duration: 0.5 }, 1.8)
        .fromTo('.pr-glass', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 1.9)
        .fromTo('.pr-label', { scaleY: 0, autoAlpha: 0 }, { scaleY: 1, autoAlpha: 1, duration: 0.5 }, 2.9)
        .fromTo('.pr-cap', { y: -40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5 }, 3.1)
        .to('.pr-art', { x: 140, rotate: 6, autoAlpha: 0, duration: 0.8 }, 4.2)
        .fromTo('.pr-ship', { autoAlpha: 0, x: -80 }, { autoAlpha: 1, x: 0, duration: 0.6 }, 4.3)
        .fromTo('.pr-progress i', { scaleX: 0 }, { scaleX: 1, duration: 5 }, 0)
    })
  }, { scope: ref })

  return (
    <section className="process" id="istehsal" ref={ref}>
      <div className="pr-pin">
        <div className="wrap pr-head">
          <div>
            <p className="eyebrow" data-reveal>{p.eyebrow}</p>
            <h2 className="h-lg" data-split>{p.title}</h2>
          </div>
          <p className="lead" data-reveal>{p.text}</p>
        </div>
        <div className="pr-body">
          <div className="pr-artbox" aria-hidden="true">
            <svg className="pr-grid" viewBox="0 0 120 300">
              {Array.from({ length: 13 }, (_, i) => <line key={`h${i}`} x1="0" x2="120" y1={i * 25} y2={i * 25} />)}
              {Array.from({ length: 6 }, (_, i) => <line key={`v${i}`} y1="0" y2="300" x1={i * 24} x2={i * 24} />)}
            </svg>
            <div className="pr-art">
              <svg viewBox="0 0 120 300">
                <defs>
                  <linearGradient id="prg" x1="0" x2="1">
                    <stop offset="0" stopColor="#7bc4f1" stopOpacity=".55" />
                    <stop offset=".35" stopColor="#e6f3fc" stopOpacity=".2" />
                    <stop offset=".7" stopColor="#7bc4f1" stopOpacity=".12" />
                    <stop offset="1" stopColor="#04679e" stopOpacity=".5" />
                  </linearGradient>
                </defs>
                <path className="pr-glass" d={path} fill="url(#prg)" />
                <rect className="pr-mold" x="6" y="40" width="54" height="250" rx="6" />
                <rect className="pr-mold" x="60" y="40" width="54" height="250" rx="6" />
                <rect className="pr-label" x="34" y="150" width="52" height="70" rx="2" />
                <rect className="pr-cap" x="48" y="0" width="24" height="26" rx="3" />
                <path className="pr-line" d={path} />
              </svg>
            </div>
            <div className="pr-ship">
              <svg viewBox="0 0 120 80"><path d="M6 50h70V20H6zM76 32h22l14 14v4H76M24 60a7 7 0 1 0 0-.1M92 60a7 7 0 1 0 0-.1" /></svg>
              <span>{t.meta.countries}</span>
            </div>
          </div>
          <div className="pr-track">
            {p.steps.map((s) => (
              <article key={s.k} className="pr-step">
                <span className="pr-k">{s.k}</span>
                <h3>{s.t}</h3>
                <ul>{s.items.map((it) => <li key={it}>{it}</li>)}</ul>
              </article>
            ))}
          </div>
        </div>
        <div className="wrap pr-progress" aria-hidden="true"><i /></div>
      </div>
    </section>
  )
}
