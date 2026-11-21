import { useRef } from 'react'
import { gsap, useGSAP, MOTION_OK } from '../../../../lib/gsap'
import useTranslation from '../../../../hooks/useTranslation'
import Logo from '../../../../components/Logo/logo.component'
import './logo-story.css'

/**
 * "Dörd hissə. Bir bütöv." — loqonun parçalanmış halından scroll ilə birləşməsi.
 * Hər qanad/qövs bir məhsul qrupudur (butulka, qapaq, etiket, mum). Sonda hərflər yığılır.
 */
export default function LogoStoryComponent() {
  const t = useTranslation()
  const ref = useRef<HTMLElement>(null)

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const isDesk = window.matchMedia('(min-width: 901px)').matches
      const k = isDesk ? 1 : 0.55
      const scatter: Record<string, gsap.TweenVars> = {
        '.ls-logo .lg-arcTop': { x: -260 * k, y: -150 * k, rotate: -70, scale: 0.7 },
        '.ls-logo .lg-wingSky': { x: 330 * k, y: -200 * k, rotate: 35, scale: 1.2 },
        '.ls-logo .lg-arcOcean': { x: 240 * k, y: 230 * k, rotate: 80, scale: 0.75 },
        '.ls-logo .lg-wingNavy': { x: -360 * k, y: 200 * k, rotate: -28, scale: 1.15 },
      }
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: ref.current, start: 'top top', end: '+=260%', scrub: 1.2, pin: true, anticipatePin: 1 },
      })
      t.story.pieces.forEach((p, i) => {
        const sel = `.ls-logo .lg-${p.k}`
        tl.fromTo(sel, { ...scatter[sel], autoAlpha: 0.12 }, { x: 0, y: 0, rotate: 0, scale: 1, autoAlpha: 1, duration: 1, ease: 'power2.inOut' }, i * 0.85)
          .fromTo(`.ls-item.i${i}`, { autoAlpha: 0.25 }, { autoAlpha: 1, duration: 0.3 }, i * 0.85 + 0.3)
          .fromTo(`.ls-item.i${i} .ls-bar`, { scaleX: 0 }, { scaleX: 1, duration: 0.7 }, i * 0.85 + 0.3)
      })
      tl.fromTo('.ls-logo .lg-letter',
        { x: () => gsap.utils.random(-140, 140) * k, y: () => gsap.utils.random(-120, 120) * k, rotate: () => gsap.utils.random(-90, 90), autoAlpha: 0, scale: 0.4 },
        { x: 0, y: 0, rotate: 0, autoAlpha: 1, scale: 1, duration: 1.2, stagger: { each: 0.03, from: 'random' }, ease: 'power3.out' }, 3.3)
        .fromTo('.ls-final', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 4.2)
        .fromTo('.ls-glow', { scale: 0.5, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.5 }, 3.4)
        .to({}, { duration: 0.6 })
    })
  }, { scope: ref })

  return (
    <section className="lstory" id="bir-unvan" ref={ref}>
      <div className="ls-rings" aria-hidden="true"><i /><i /><i /></div>
      <div className="wrap ls-in">
        <div className="ls-copy">
          <p className="eyebrow">{t.story.eyebrow}</p>
          <h2 className="h-lg">{t.story.title}</h2>
          <ol className="ls-list">
            {t.story.pieces.map((p, i) => (
              <li key={p.k} className={`ls-item i${i}`}>
                <span className="ls-num">0{i + 1}</span>
                <div>
                  <b>{p.t}</b>
                  <p>{p.d}</p>
                </div>
                <span className="ls-bar" aria-hidden="true" />
              </li>
            ))}
          </ol>
        </div>
        <div className="ls-stage">
          <span className="ls-glow" aria-hidden="true" />
          <div className="ls-logo"><Logo variant="light" decorative /></div>
          <p className="ls-final">{t.story.final}</p>
        </div>
      </div>
    </section>
  )
}
