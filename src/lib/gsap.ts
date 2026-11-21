import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)

gsap.defaults({ ease: 'power3.out', duration: 0.8 })

// Mobil ünvan çubuğu gizlənəndə bütün triggerləri yenidən hesablamasın
ScrollTrigger.config({ ignoreMobileResize: true, limitCallbacks: true })
gsap.ticker.lagSmoothing(500, 33)

export const MOTION_OK = '(prefers-reduced-motion: no-preference)'
export const DESKTOP = '(min-width: 901px)'

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Sonsuz animasiyaları yalnız element ekranda olanda işlədir */
export function playWhileVisible(trigger: Element | string, anims: gsap.core.Animation[]) {
  anims.forEach((a) => a.pause())
  return ScrollTrigger.create({
    trigger, start: 'top bottom', end: 'bottom top',
    onToggle: (s) => anims.forEach((a) => (s.isActive ? a.resume() : a.pause())),
  })
}

export { gsap, ScrollTrigger, SplitText, useGSAP }
