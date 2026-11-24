import { useLayoutEffect } from 'react'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import BottleStage from '../../../../components/Bottle3D/stage.component'
import BottleModel from '../../../../components/Bottle3D/bottle-model.component'
import HandRotate from '../../../../components/Bottle3D/hand-rotate.component'
import type { GlassKey } from '../../../../components/Bottle3D/presets'
import type { BottleSpec } from '../../../../lib/bottle-profile'

const FLOOR = -1.72
const CAM_Y = 0.15

/**
 * Kameranı butulkaya görə avtomatik yerləşdirir: istənilən hündürlük/en və istənilən ekran (mobil, desktop) —
 * butulka həmişə TAM görünür, yuxarıda-aşağıda və yanlarda rahat boşluqla. Kamera yalnız irəli-geri gedir,
 * ona görə studiya fonunun döşəmə xətti butulkanın dibi ilə uyğun qalır.
 */
function FitCamera({ h, d }: { h: number; d: number }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const size = useThree((s) => s.size)
  useLayoutEffect(() => {
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    const aspect = size.width / Math.max(1, size.height)
    const top = FLOOR + h + 0.32 // ağız + boşluq
    const bottom = FLOOR - 0.38 // kölgə + boşluq
    const halfH = Math.max(top - CAM_Y, CAM_Y - bottom) * 1.06
    const halfW = (d / 2) * 1.9 + 0.25
    const dist = Math.max(halfH / tan, halfW / (tan * aspect), 7.2)
    camera.position.set(0, CAM_Y, dist)
    camera.lookAt(0, CAM_Y, 0)
    camera.updateProjectionMatrix()
  }, [camera, size.width, size.height, h, d])
  return null
}

/** Məhsul səhifəsinin 3D baxışı — fotodan qurulmuş real forma, studiya fonu, qapaqsız (fotodakı kimi); yalnız butulka fırlanır */
export default function ProductViewer({ spec, glass = 'extraflint', label }: { spec: BottleSpec; glass?: GlassKey; label: string }) {
  const h = spec.height * 0.01
  const d = spec.diameter * 0.01
  return (
    <BottleStage distance={9.3} fov={26} label={label} backdrop="studio">
      <FitCamera h={h} d={d} />
      <HandRotate pivotY={FLOOR + h / 2} floorY={FLOOR} shadowSize={d * 2.6}>
        <group position={[0, FLOOR, 0]}>
          <BottleModel spec={spec} center={false} shadow={false} glass={glass} closure="none" liquid="none" label="none" />
        </group>
      </HandRotate>
    </BottleStage>
  )
}
