import useTranslation from '../../../../hooks/useTranslation'
import { useRef, type MutableRefObject, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { bottles } from '../../../../data/products'
import { specFor } from '../../../../lib/bottle-profile'
import BottleStage from '../../../../components/Bottle3D/stage.component'
import BottleModel, { type BottleMotion } from '../../../../components/Bottle3D/bottle-model.component'

/**
 * x/y/rot/scale — scroll ssenarisi idarə edir (həmişə sabit başlanğıcdan, fromTo).
 * enterY/enterRot/tilt — yalnız giriş animasiyası. Ayrı saxlanır ki, yuxarı qayıdanda butulka itməsin.
 */
export type HeroMotion = BottleMotion & { rot: number; x: number; y: number; scale: number; tilt: number; enterY: number; enterRot: number }

/** Hero butulkası — HILL 0,7 L, fotodan çıxarılmış real kontur və real ölçülərlə */
const HILL_BOTTLE = bottles.find((b) => b.id === 1696)!
const HILL = specFor(HILL_BOTTLE, HILL_BOTTLE.variants.find((v) => v.capacity === 700)!)

/** Scroll dəyərlərini 3D modelə ötürür + yüngül "üzmə" və siçana reaksiya. React state yoxdur — hər şey ref ilə. */
function HeroRig({ motion, children }: { motion: MutableRefObject<HeroMotion>; children: ReactNode }) {
  const g = useRef<THREE.Group>(null)
  const pointer = useRef({ x: 0, y: 0 })
  useFrame((state, dt) => {
    const m = motion.current
    if (!g.current) return
    const k = Math.min(1, dt * 3)
    pointer.current.x += (state.pointer.x - pointer.current.x) * k
    pointer.current.y += (state.pointer.y - pointer.current.y) * k
    const t = state.clock.elapsedTime
    g.current.rotation.y = m.rot + m.enterRot + t * 0.12 + pointer.current.x * 0.25
    g.current.rotation.z = m.tilt + Math.sin(t * 0.6) * 0.025
    g.current.rotation.x = -pointer.current.y * 0.06
    g.current.position.set(m.x, m.y + m.enterY + Math.sin(t * 0.9) * 0.05, 0)
    g.current.scale.setScalar(m.scale)
  })
  return <group ref={g}>{children}</group>
}

/** Ayrıca chunk: hero mətni three.js yüklənməsini gözləmədən görünür */
export default function HeroScene({ motion }: { motion: MutableRefObject<HeroMotion> }) {
  const t = useTranslation()
  return (
    <BottleStage distance={8.4} fov={28} label={t.meta.heroModel} backdrop="hero" sparkles>
      <HeroRig motion={motion}>
        <BottleModel spec={HILL} motion={motion} glass="extraflint" closure="camus"
          liquid="cognac" label="noir" brand="CASPIAN" sub="premium cognac · 0,7 L" wax="#5e0f1f" />
      </HeroRig>
    </BottleStage>
  )
}
