import type { RefObject } from 'react'
import { gsap, ScrollTrigger, SplitText, useGSAP, MOTION_OK } from '../lib/gsap'

/**
 * Bölmə daxilində standart giriş animasiyaları:
 *  [data-split]   — başlıq sətir-sətir maskadan çıxır
 *  [data-reveal]  — element aşağıdan yumşaq çıxır
 *  [data-stagger] — uşaq elementlər növbə ilə çıxır
 */
export function useReveal(scope: RefObject<HTMLElement>) {
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const root = scope.current!
      const splits: SplitText[] = []
      root.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
        const s = new SplitText(el, { type: 'lines', mask: 'lines', linesClass: 'split-line' })
        splits.push(s)
        gsap.from(s.lines, {
          yPercent: 115, rotate: 2, duration: 1.15, ease: 'expo.out', stagger: 0.09,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        })
      })
      root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 44, autoAlpha: 0, duration: 1.1, ease: 'expo.out', delay: parseFloat(el.dataset.reveal || '0') || 0,
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        })
      })
      root.querySelectorAll<HTMLElement>('[data-stagger]').forEach((el) => {
        gsap.from(el.children, {
          y: 50, autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: 0.07,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        })
      })
      ScrollTrigger.refresh()
      return () => splits.forEach((s) => s.revert())
    })
  }, { scope })
}
