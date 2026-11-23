import { useEffect, useRef, type ReactNode } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { getShadowTexture } from './bottle-model.component'

const AX_X = new THREE.Vector3(1, 0, 0)
const AX_Y = new THREE.Vector3(0, 1, 0)
const UP = new THREE.Vector3()
const qa = new THREE.Quaternion()

/**
 * Butulkanı "əldə fırlatmaq": kamera, fon və işıqlar yerində qalır — yalnız butulka fırlanır.
 * Sağa-sola və yuxarı-aşağı tam (dibinə və ağzına baxmaq olur), ətalətlə yumşaq dayanır.
 * Toxunana qədər yavaş öz oxu ətrafında fırlanır. Kölgə döşəmədə sabit qalır.
 *
 * pivotY — fırlanma mərkəzi (dünya koordinatında, adətən butulkanın ortası)
 * floorY / shadowSize — sabit yumşaq kölgə
 */
export default function HandRotate({ pivotY, floorY, shadowSize = 1.6, children }: { pivotY: number; floorY: number; shadowSize?: number; children: ReactNode }) {
  const pivot = useRef<THREE.Group>(null)
  const shadow = useRef<THREE.Mesh>(null)
  const st = useRef({ down: false, x: 0, y: 0, vx: 0, vy: 0, touched: false, idle: 0 })
  const gl = useThree((s) => s.gl)

  useEffect(() => {
    const el = gl.domElement
    el.style.touchAction = 'none'
    el.style.cursor = 'grab'
    const s = st.current
    const down = (e: PointerEvent) => {
      s.down = true; s.touched = true; s.x = e.clientX; s.y = e.clientY; s.vx = 0; s.vy = 0
      el.setPointerCapture?.(e.pointerId)
      el.style.cursor = 'grabbing'
    }
    const move = (e: PointerEvent) => {
      if (!s.down) return
      const k = 0.0085
      s.vx = (e.clientX - s.x) * k
      s.vy = (e.clientY - s.y) * k
      s.x = e.clientX; s.y = e.clientY
      s.idle = 0
    }
    const up = (e: PointerEvent) => {
      s.down = false
      el.releasePointerCapture?.(e.pointerId)
      el.style.cursor = 'grab'
    }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
    }
  }, [gl])

  useFrame((_, dt) => {
    const g = pivot.current
    if (!g) return
    const s = st.current
    const d = Math.min(dt, 0.05)
    if (!s.touched) {
      // avtomatik yavaş fırlanma (yalnız öz oxu ətrafında)
      g.rotateY(d * 0.45)
    } else {
      // dünya oxları ətrafında: üfüqi sürüşdürmə → Y, şaquli → X (tam dövrə)
      if (s.vx) { qa.setFromAxisAngle(AX_Y, s.vx); g.quaternion.premultiply(qa) }
      if (s.vy) { qa.setFromAxisAngle(AX_X, s.vy); g.quaternion.premultiply(qa) }
      if (s.down) { s.vx *= 0.5; s.vy *= 0.5 } // barmaq dayananda dayanır
      else { const f = Math.pow(0.04, d); s.vx *= f; s.vy *= f } // buraxanda ətalət
      if (Math.abs(s.vx) < 1e-5) s.vx = 0
      if (Math.abs(s.vy) < 1e-5) s.vy = 0
    }
    // kölgə: butulka dik duranda tünd, əyildikcə solğun
    if (shadow.current) {
      UP.set(0, 1, 0).applyQuaternion(g.quaternion)
      const m = shadow.current.material as THREE.MeshBasicMaterial
      m.opacity = 0.25 + 0.65 * Math.abs(UP.y)
    }
  })

  return (
    <>
      <group position={[0, pivotY, 0]}>
        <group ref={pivot}>
          <group position={[0, -pivotY, 0]}>{children}</group>
        </group>
      </group>
      <mesh ref={shadow} rotation-x={-Math.PI / 2} position={[0, floorY + 0.002, 0]} scale={shadowSize}>
        <planeGeometry />
        <meshBasicMaterial map={getShadowTexture()} transparent depthWrite={false} opacity={0.9} />
      </mesh>
    </>
  )
}
