import useTranslation from '../../hooks/useTranslation'
import { useRef, useState } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/gsap'
import { allowHeavy, introSeen, markIntroDone, rememberIntro, whenSceneWarm } from '../../lib/intro'
import Logo from '../Logo/logo.component'
import './intro.css'

/**
 * Giriş (~2.6 san, sessiyada 1 dəfə):
 * loqo parçalanmış halda (hissələr səpələnib, fırlanıb, bulanıq) → hər biri öz yerinə uçub birləşir,
 * hərflər dalğa kimi yığılır → parıltı xətti keçir → pərdə loqonun qanad bucağı ilə açılır.
 */
export default function Intro() {
  const t = useTranslation()
  const ref = useRef<HTMLDivElement>(null)
  const [show, setShow] = useState(() => !introSeen() && !prefersReducedMotion())

  useGSAP(() => {
    if (!show) { markIntroDone(); return }
    const root = document.documentElement
    root.style.overflow = 'hidden'
    const rnd = gsap.utils.random

    const tl = gsap.timeline({
      defaults: { ease: 'expo.out' },
      onComplete: () => { root.style.overflow = ''; rememberIntro(); setShow(false) },
    })
    tl.set('.intro-logo', { autoAlpha: 1 })
      .from('.lg-arcTop', { x: -320, y: -180, rotate: -95, scale: 0.4, autoAlpha: 0, duration: 1.5 }, 0)
      .from('.lg-arcOcean', { x: 300, y: 220, rotate: 110, scale: 0.4, autoAlpha: 0, duration: 1.5 }, 0.08)
      .from('.lg-wingSky', { x: 420, y: -260, rotate: 40, autoAlpha: 0, duration: 1.35 }, 0.22)
      .from('.lg-wingNavy', { x: -520, y: 140, rotate: -24, autoAlpha: 0, duration: 1.35 }, 0.3)
      .from('.lg-letter', {
        x: () => rnd(-260, 260), y: () => rnd(-220, 220), rotate: () => rnd(-160, 160), scale: () => rnd(0.2, 1.8),
        autoAlpha: 0, duration: 1.25, stagger: { each: 0.028, from: 'random' },
      }, 0.35)
      .to('.intro-cap', { autoAlpha: 1, y: 0, duration: 0.8 }, 1.3)
      // loqo yığıldı və sakit dayanır → ağır iş (3D səhnə, shader-lər) MƏHZ İNDİ görülür, sonra davam edirik
      .addPause(1.75, () => {
        allowHeavy()
        // səhnə isindi → kadrlar sabitləşənə qədər gözlə (3 ardıcıl sürətli kadr, maks. 1.5 san) → pərdə rəvan açılır
        whenSceneWarm(/^\/(en|ru)?\/?$/.test(window.location.pathname) ? 900 : 200, 1200).then(() => {
          const t0 = performance.now()
          let last = t0, calm = 0
          const step = (now: number) => {
            calm = now - last < 40 ? calm + 1 : 0
            last = now
            if (calm >= 3 || now - t0 > 600) tl.resume()
            else requestAnimationFrame(step)
          }
          requestAnimationFrame(step)
        })
      })
      .fromTo('.intro-shine', { xPercent: -120 }, { xPercent: 220, duration: 1.1, ease: 'power2.inOut' }, 1.76)
      .to('.intro-logo', { scale: 0.94, autoAlpha: 0, duration: 0.5, ease: 'power2.in' }, '+=0.2')
      .to('.intro-cap', { autoAlpha: 0, duration: 0.3 }, '<')
      .to(ref.current, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 22%)', duration: 1.05, ease: 'expo.inOut' }, '-=0.15')
      .add(markIntroDone, '-=0.7')
    tl.timeScale(1.4) // giriş daha tez açılır (eyni animasiya, sürətli)
  }, { scope: ref })

  if (!show) return null
  return (
    <div className="intro" ref={ref} aria-hidden="true">
      <span className="intro-glow" />
      <div className="intro-logo">
        <Logo variant="light" decorative />
        <span className="intro-shine" />
      </div>
      <p className="intro-cap">{t.meta.intro}</p>
    </div>
  )
}
