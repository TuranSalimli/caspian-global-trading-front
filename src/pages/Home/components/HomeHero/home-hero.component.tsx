import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { gsap, ScrollTrigger, SplitText, useGSAP, MOTION_OK, prefersReducedMotion } from '../../../../lib/gsap'
import { heavyGate, isHeavyOpen, pageEnter } from '../../../../lib/intro'
import useTranslation from '../../../../hooks/useTranslation'
import { useMagnetic } from '../../../../hooks/useMagnetic'
import { Arrow, Cube } from '../../../../components/Icons/icons.component'
import TransitionLink from '../../../../components/TransitionLink/transition-link.component'
import { hasWebGL } from '../../../../lib/webgl'
import type { HeroMotion } from './hero-scene.component'
import { silhouettePath, specFor } from '../../../../lib/bottle-profile'
import { bottles } from '../../../../data/products'
import './home-hero.css'


const HeroScene = lazy(() => import('./hero-scene.component'))
/** Hero butulkası — CUB 0,7 L */
const CUB_BOTTLE = bottles.find((b) => b.id === 1710)!
const CUB = specFor(CUB_BOTTLE, CUB_BOTTLE.variants.find((v) => v.capacity === 700)!)

export default function HomeHeroComponent() {
  const t = useTranslation()
  const ref = useRef<HTMLElement>(null)
  const ctaRef = useRef<HTMLAnchorElement>(null)
  useMagnetic(ctaRef)
  const mobile = typeof window !== 'undefined' && window.innerWidth < 901
  /** mobil ekranda butulka kiçik və yuxarıda — başlıq altda qalsın */
  const restY = mobile ? 0.42 : 0
  /** scroll-un başlanğıc vəziyyəti — yuxarı qayıdanda dəqiq bura qayıdır */
  const REST = { fill: 0, pour: 0, out: 0, cap: 1, label: 0, wax: 0, measure: 0, spin: 0, rot: 0.15, x: mobile ? 0 : 0.9, y: restY, scale: mobile ? 0.74 : 1 }
  const motion = useRef<HeroMotion>({ ...REST, tilt: 0.1, enterY: -3.4, enterRot: -0.65 })
  const [webgl] = useState(() => hasWebGL())
  // three.js chunk-ı intro loqosu yığılandan sonra yüklənir (intro donmasın)
  const [heavy, setHeavy] = useState(isHeavyOpen)
  useEffect(() => { if (!heavy) heavyGate.then(() => setHeavy(true)) }, [heavy])
  const fallback = useMemo(() => silhouettePath(CUB, 100, 260), [])

  useGSAP(() => {
    const m = motion.current
    const mm = gsap.matchMedia()
    const reduce = prefersReducedMotion()

    // Giriş: intro bitəndən sonra
    // words+chars: hərflər animasiya olunur, amma söz ortadan sətrə keçmir
    const split = new SplitText('.hero-title .ht-line', { type: 'words,chars', wordsClass: 'ht-word', charsClass: 'ht-char' })
    // Timeline sinxron yaranır (gsap context-ə düşür, unmount-da təmizlənir) və pərdə/intro bitəndə oynayır.
    // fromTo — son dəyərlər dəqiqdir, ikiqat işə düşsə də element gizli qalmır.
    let cancelled = false
    const enter = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
    if (reduce) {
      Object.assign(m, { enterY: 0, enterRot: 0, tilt: 0 })
    } else {
      enter.fromTo(split.chars, { yPercent: 120, rotate: 8 }, { yPercent: 0, rotate: 0, duration: 1.3, stagger: 0.022 })
        .fromTo('.hero-eyebrow, .hero-text, .hero-ctas > *, .hero-meta', { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.1, stagger: 0.08 }, 0.35)
        .fromTo('.hero-ring', { scale: 0.6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 2, stagger: 0.15 }, 0.1)
        .to(m, { enterY: 0, enterRot: 0, tilt: 0, duration: 2.2, ease: 'expo.out' }, 0)
    }
    pageEnter().then(() => { if (!cancelled) enter.play() })

    // Scroll ssenarisi: forma → doldurma → bağlama → brend
    mm.add(MOTION_OK, () => {
      const isDesk = window.matchMedia('(min-width: 901px)').matches
      const steps = gsap.utils.toArray<HTMLElement>('.hero-steps li')
      let current = -1
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: ref.current, start: 'top top', end: '+=500%', scrub: 1, pin: true, anticipatePin: 1,
          // React state yox — yalnız mərhələ dəyişəndə DOM class-ı (scroll zamanı re-render olmur)
          onUpdate: (s) => {
            const time = s.progress * tl.duration()
            const step = time >= 3.95 ? 4 : time >= 3.3 ? 3 : time >= 2.45 ? 2 : time >= 1.4 ? 1 : 0
            if (step === current) return
            current = step
            steps.forEach((li, i) => { li.classList.toggle('on', i === step); li.classList.toggle('done', i < step) })
          },
        },
      })
      const PI = Math.PI
      // kadr: hekayə boyu butulka qapaq + axınla birlikdə TAM görünür
      const SX = isDesk ? 0.3 : 0
      const SY = isDesk ? -0.2 : 0.18
      const SS = isDesk ? 0.8 : 0.72
      // tökmə bucağı (~110°): ağız aşağı-sola baxır
      const TILT = 1.92
      tl.to('.hero-copy', { yPercent: -10, autoAlpha: 0, filter: 'blur(6px)', duration: 0.36, ease: 'power2.in' }, 0)
        .to('.hero-ring', { scale: 1.25, autoAlpha: 0.35, duration: 1 }, 0)
        .fromTo(m, { x: REST.x, y: REST.y, scale: REST.scale, rot: REST.rot }, { x: SX, y: SY, scale: SS, rot: PI, duration: 0.9, ease: 'power2.inOut', immediateRender: false }, 0)
        .fromTo('.hero-story', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, 0.42)
        .fromTo('.hero-steps li > *', { x: -40, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.35, stagger: 0.05, ease: 'power3.out', immediateRender: false }, 0.45)
        // 01 forma — 3D ölçü xətləri + rəqəmlər
        .fromTo(m, { measure: 0 }, { measure: 1, duration: 0.55, immediateRender: false }, 0.7)
        .from('.hero-spec', { autoAlpha: 0, x: (i) => (i % 2 ? 30 : -30), duration: 0.4, stagger: 0.08 }, 0.8)
        .to('.hero-spec', { autoAlpha: 0, duration: 0.25 }, 1.3)
        .fromTo(m, { measure: 1 }, { measure: 0, duration: 0.25, immediateRender: false }, 1.3)
        // 02 doldurma — axın, dalğa, qabarcıqlar
        .fromTo(m, { pour: 0 }, { pour: 1, duration: 0.18, immediateRender: false }, 1.32)
        .fromTo(m, { fill: 0, rot: PI }, { fill: 0.82, rot: PI * 1.3, duration: 1.05, ease: 'power1.inOut', immediateRender: false }, 1.42)
        .fromTo(m, { pour: 1 }, { pour: 0, duration: 0.22, immediateRender: false }, 2.4)
        // 03 bağlama — qapaq burularaq oturur
        .fromTo(m, { cap: 1, rot: PI * 1.3 }, { cap: 0, rot: PI * 2, duration: 0.75, ease: 'power2.inOut', immediateRender: false }, 2.5)
        // 04 brend — bir tam dövrə, etiket açılır, sonda etiket kameraya baxır
        .fromTo(m, { spin: 0 }, { spin: 1, duration: 0.3, immediateRender: false }, 3.2)
        .fromTo(m, { rot: PI * 2 }, { rot: PI * 4, duration: 0.85, ease: 'power3.inOut', immediateRender: false }, 3.25)
        .fromTo(m, { label: 0 }, { label: 1, duration: 0.6, ease: 'power2.inOut', immediateRender: false }, 3.3)
        // 05 açılış — tıxac çıxır, butulka əyilir, şərab ağızdan tökülür, butulka yenidən düzəlir
        .fromTo(m, { cap: 0 }, { cap: 1, duration: 0.5, ease: 'power2.in', immediateRender: false }, 4.0)
        .fromTo(m, { tilt: 0 }, { tilt: TILT, duration: 0.5, ease: 'power2.inOut', immediateRender: false }, 4.45)
        .fromTo(m, { out: 0 }, { out: 1, duration: 0.15, immediateRender: false }, 4.85)
        .fromTo(m, { fill: 0.82 }, { fill: 0, duration: 0.9, ease: 'power1.in', immediateRender: false }, 4.85)
        .fromTo(m, { out: 1 }, { out: 0, duration: 0.15, immediateRender: false }, 5.65)
        .fromTo(m, { tilt: TILT }, { tilt: 0, duration: 0.45, ease: 'power2.inOut', immediateRender: false }, 5.8)
        .fromTo(m, { x: SX, scale: SS }, { x: isDesk ? 0.75 : 0, scale: isDesk ? 0.86 : SS, duration: 0.6, immediateRender: false }, 6.2)
        .to('.hero-steps', { autoAlpha: 0, x: -30, duration: 0.4 }, 6.25)
        .to('.hero-final', { autoAlpha: 1, y: 0, duration: 0.5 }, 6.4)
        .to({}, { duration: 0.4 })
      return () => { /* matchMedia revert */ }
    })

    // reduced motion: bitmiş butulka
    mm.add('(prefers-reduced-motion: reduce)', () => { Object.assign(m, { fill: 0.82, pour: 0, cap: 0, label: 1, wax: 0, spin: 1, enterY: 0, enterRot: 0, tilt: 0 }) })
    ScrollTrigger.refresh()
    return () => { cancelled = true; split.revert() }
  }, { scope: ref })

  return (
    <section className="hero" ref={ref}>
      <div className="hero-bg" aria-hidden="true">
        <span className="hero-ring r1" /><span className="hero-ring r2" /><span className="hero-ring r3" />
        <span className="hero-grain" />
      </div>

      <div className="hero-canvas">
        <svg className="hero-fallback" viewBox="0 0 100 260" aria-hidden="true"><path d={fallback} /></svg>
        {webgl && heavy && (
          <Suspense fallback={null}>
            <HeroScene motion={motion} />
          </Suspense>
        )}
      </div>

      <div className="hero-ui wrap">
        <div className="hero-copy">
          <p className="eyebrow hero-eyebrow">{t.hero.eyebrow}</p>
          <h1 className="hero-title h-xl">
            {t.hero.titleLines.map((l, i) => (
              <span key={i} className={`ht-line l${i}`}>{l}</span>
            ))}
          </h1>
          <p className="hero-text lead">{t.hero.text}</p>
          <div className="hero-ctas">
            <TransitionLink className="btn btn-sky btn-lg" to="/mehsullar" ref={ctaRef}>{t.hero.ctaCatalog}<Arrow /></TransitionLink>
            <TransitionLink className="btn btn-ghost btn-lg" to="/studio"><Cube />{t.hero.ctaStudio}</TransitionLink>
          </div>
        </div>

        <div className="hero-meta" aria-hidden="true">
          <span className="hero-scroll"><i />{t.hero.scroll}</span>
          <span>{t.hero.model}</span>
        </div>

        {/* scroll hekayəsi */}
        <div className="hero-story" aria-live="polite">
          <ol className="hero-steps">
            {t.hero.steps.map((s, i) => (
              <li key={s.k} className={i === 0 ? 'on' : ''}>
                <span className="hs-k">{s.k}</span>
                <div><b>{s.t}</b><p>{s.d}</p></div>
              </li>
            ))}
          </ol>
          <div className="hero-specs" aria-hidden="true">
            {t.hero.specs.map((s, i) => (
              <div key={s.label} className={`hero-spec sp${i}`}>
                <i />
                <small>{s.label}</small>
                <b>{s.value}<em>{s.unit}</em></b>
              </div>
            ))}
          </div>
          <div className="hero-final">
            <p>{t.meta.heroNote[0]}<br />{t.meta.heroNote[1]}</p>
            <TransitionLink className="btn btn-sky" to="/studio"><Cube />{t.hero.ctaStudio}</TransitionLink>
          </div>
        </div>
      </div>
    </section>
  )
}
