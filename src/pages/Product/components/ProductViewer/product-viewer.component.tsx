import BottleStage from '../../../../components/Bottle3D/stage.component'
import BottleModel from '../../../../components/Bottle3D/bottle-model.component'
import HandRotate from '../../../../components/Bottle3D/hand-rotate.component'
import type { ClosureKey, GlassKey } from '../../../../components/Bottle3D/presets'
import type { BottleSpec } from '../../../../lib/bottle-profile'

const FLOOR = -1.72

/** Məhsul səhifəsinin 3D baxışı — fotodan qurulmuş real forma, studiya fonu; fon sabit, yalnız butulka fırlanır */
export default function ProductViewer({ spec, closure, glass = 'extraflint', label }: { spec: BottleSpec; closure: ClosureKey; glass?: GlassKey; label: string }) {
  const center = FLOOR + (spec.height * 0.01) / 2
  return (
    <BottleStage distance={9.3} fov={26} label={label} backdrop="studio">
      <HandRotate pivotY={center} floorY={FLOOR} shadowSize={spec.diameter * 0.01 * 2.6}>
        <group position={[0, FLOOR, 0]}>
          <BottleModel spec={spec} center={false} shadow={false} glass={glass} closure={closure} liquid="none" label="none" />
        </group>
      </HandRotate>
    </BottleStage>
  )
}
