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
export type HeroMotion = BottleMotion & { rot: number; x: number; y: number; scale: number; tilt: number; enterY: number; enterRot: number; measure: number; spin: number }

/** Hero butulkası — HILL 0,7 L, fotodan çıxarılmış real kontur və real ölçülərlə */
const HILL_BOTTLE = bottles.find((b) => b.id === 1696)!
const HILL = specFor(HILL_BOTTLE, HILL_BOTTLE.variants.find((v) => v.capacity === 700)!)

/** Scroll dəyərlərini 3D modelə ötürür + yüngül "üzmə" və siçana reaksiya. React state yoxdur — hər şey ref ilə. */
function HeroRig({ motion, children }: { motion: MutableRefObject<HeroMotion>; children: ReactNode }) {
  const g = useRef<THREE.Group>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const drift = useRef(0)
  useFrame((state, dt) => {
    const m = motion.current
    if (!g.current) return
    const k = Math.min(1, dt * 3)
    pointer.current.x += (state.pointer.x - pointer.current.x) * k
    pointer.current.y += (state.pointer.y - pointer.current.y) * k
    const t = state.clock.elapsedTime
    // boşda yavaş fırlanma; ssenari öz fırlanmasını verəndə (spin → 1) fırlanma sönür və butulka etiketlə kameraya dönür
    const TAU = Math.PI * 2
    const w = (drift.current + Math.min(dt, 0.05) * 0.14 * (1 - m.spin)) % TAU
    // ən yaxın tam dövrəyə yumşaq qayıdış (geriyə tam fırlanma olmur)
    const target = w > Math.PI ? TAU : 0
    drift.current = w + (target - w) * Math.min(1, dt * 2.2 * m.spin)
    g.current.rotation.y = m.rot + m.enterRot + drift.current + pointer.current.x * 0.25 * (1 - 0.6 * m.spin)
    g.current.rotation.z = m.tilt + Math.sin(t * 0.6) * 0.025
    g.current.rotation.x = -pointer.current.y * 0.06
    g.current.position.set(m.x, m.y + m.enterY + Math.sin(t * 0.9) * 0.05, 0)
    g.current.scale.setScalar(m.scale)
  })
  return <group ref={g}>{children}</group>
}

/** Ölçü xətləri (hündürlük + diametr) — butulkanın yanında, onunla birlikdə hərəkət edir, amma fırlanmır */
function Measure({ motion, h, d }: { motion: MutableRefObject<HeroMotion>; h: number; d: number }) {
  const g = useRef<THREE.Group>(null)
  const v = useRef<THREE.Group>(null)
  const hz = useRef<THREE.Group>(null)
  const mats = useRef<THREE.MeshBasicMaterial[]>([])
  useFrame((state) => {
    const m = motion.current
    if (!g.current || !v.current || !hz.current) return
    const k = Math.max(0, Math.min(1, m.measure))
    g.current.visible = k > 0.005
    g.current.position.set(m.x, m.y + m.enterY + Math.sin(state.clock.elapsedTime * 0.9) * 0.05, 0)
    g.current.scale.setScalar(m.scale)
    const e = 1 - (1 - k) ** 3
    v.current.scale.y = Math.max(0.001, e)
    hz.current.scale.x = Math.max(0.001, Math.min(1, e * 1.4))
    mats.current.forEach((mt) => { mt.opacity = Math.min(1, k * 1.6) * 0.85 })
  })
  const mat = (i: number) => (
    <meshBasicMaterial ref={(r) => { if (r) mats.current[i] = r }} color="#9fd6f7" transparent opacity={0} depthWrite={false} toneMapped={false} />
  )
  const X = -(d / 2 + 0.34)
  const Y = -h / 2 - 0.2
  return (
    <group ref={g} visible={false}>
      <group ref={v} position={[X, 0, 0.2]}>
        <mesh scale={[0.006, h, 0.006]}><boxGeometry />{mat(0)}</mesh>
        <mesh position={[0, h / 2, 0]} scale={[0.12, 0.006, 0.006]}><boxGeometry />{mat(1)}</mesh>
        <mesh position={[0, -h / 2, 0]} scale={[0.12, 0.006, 0.006]}><boxGeometry />{mat(2)}</mesh>
        {Array.from({ length: 13 }, (_, i) => (
          <mesh key={i} position={[0.03, -h / 2 + (h * (i + 1)) / 14, 0]} scale={[i % 2 ? 0.035 : 0.06, 0.004, 0.004]}><boxGeometry />{mat(3 + i)}</mesh>
        ))}
      </group>
      <group ref={hz} position={[0, Y, 0.2]}>
        <mesh scale={[d, 0.006, 0.006]}><boxGeometry />{mat(20)}</mesh>
        <mesh position={[-d / 2, 0, 0]} scale={[0.006, 0.1, 0.006]}><boxGeometry />{mat(21)}</mesh>
        <mesh position={[d / 2, 0, 0]} scale={[0.006, 0.1, 0.006]}><boxGeometry />{mat(22)}</mesh>
      </group>
    </group>
  )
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
      <Measure motion={motion} h={HILL.height * 0.01} d={HILL.diameter * 0.01} />
    </BottleStage>
  )
}
