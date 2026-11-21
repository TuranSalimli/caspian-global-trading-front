import { useEffect, useRef } from 'react'
import { gsap } from '../../lib/gsap'
import { setCurtainDown } from '../../lib/intro'
import Logo from '../Logo/logo.component'
import './page-transition.css'

/**
 * Səhifələr arası pərdə. Loqonun qanad bucağı ilə aşağıdan örtür, loqo işarəsi parçalardan yığılır,
 * yeni səhifə hazır olanda yuxarı çəkilir. Yalnız transform/clip-path/opacity — GPU-da işləyir.
 */
type Curtain = { cover: () => Promise<void>; reveal: () => Promise<void> }
export const curtain: Curtain = {
  cover: () => Promise.resolve(),
  reveal: () => Promise.resolve(),
}

export default function PageTransitionComponent() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current!
    const parts = el.querySelectorAll('.lg-part')
    gsap.set(el, { autoAlpha: 0 })

    curtain.cover = () => new Promise<void>((resolve) => {
      setCurtainDown(true)
      gsap.killTweensOf([el, parts])
      gsap.timeline({ onComplete: resolve })
        .set(el, { autoAlpha: 1, clipPath: 'polygon(0% 100%, 100% 82%, 100% 100%, 0% 100%)' })
        .set(parts, { autoAlpha: 0, x: (i) => [-60, 60, 70, -80][i], y: (i) => [-40, 50, -50, 30][i], rotate: (i) => [-40, 50, 25, -20][i] })
        .to(el, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: 0.62, ease: 'expo.inOut' })
        .to(parts, { autoAlpha: 1, x: 0, y: 0, rotate: 0, duration: 0.55, ease: 'expo.out', stagger: 0.04 }, 0.3)
    })

    curtain.reveal = () => new Promise<void>((resolve) => {
      gsap.timeline({ onComplete: () => { gsap.set(el, { autoAlpha: 0 }); resolve() } })
        .to(parts, { autoAlpha: 0, scale: 0.9, duration: 0.25, ease: 'power2.in', stagger: 0.02 })
        .to(el, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 18%)', duration: 0.75, ease: 'expo.inOut' }, 0.1)
        .add(() => setCurtainDown(false), 0.35)
        .set(parts, { scale: 1 })
    })
  }, [])

  return (
    <div className="ptr" ref={ref} aria-hidden="true">
      <div className="ptr-mark"><Logo markOnly variant="light" decorative /></div>
    </div>
  )
}
