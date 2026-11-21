import { useRef } from 'react'
import { OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitImpl } from 'three-stdlib'

/**
 * Tam fırlatma: sağa-sola sonsuz, yuxarı-aşağı tam (yuxarıdan və dibdən baxmaq olur).
 * İstifadəçi toxunana qədər yavaş avtomatik fırlanır. Zoom yoxdur — səhifə scroll-u ilə qarışmasın.
 */
export default function OrbitView({ targetY = 0 }: { targetY?: number }) {
  const ref = useRef<OrbitImpl>(null)
  return (
    <OrbitControls
      ref={ref}
      makeDefault
      target={[0, targetY, 0]}
      enablePan={false}
      enableZoom={false}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.85}
      minPolarAngle={0.02}
      maxPolarAngle={Math.PI - 0.02}
      autoRotate
      autoRotateSpeed={0.7}
      onStart={() => { if (ref.current) ref.current.autoRotate = false }}
    />
  )
}
