import BottleStage from '../../../../components/Bottle3D/stage.component'
import BottleModel from '../../../../components/Bottle3D/bottle-model.component'
import OrbitView from '../../../../components/Bottle3D/orbit-view.component'
import type { ClosureKey } from '../../../../components/Bottle3D/presets'
import type { BottleSpec } from '../../../../lib/bottle-profile'

const FLOOR = -1.72

/** Məhsul səhifəsinin 3D baxışı — fotodan qurulmuş real forma, studiya fonu, tam fırlatma */
export default function ProductViewer({ spec, closure, label }: { spec: BottleSpec; closure: ClosureKey; label: string }) {
  const center = FLOOR + (spec.height * 0.01) / 2
  return (
    <BottleStage distance={9.3} fov={26} label={label} backdrop="studio">
      <group position={[0, FLOOR, 0]}>
        <BottleModel spec={spec} center={false} glass="extraflint" closure={closure} liquid="none" label="none" />
      </group>
      <OrbitView targetY={center} />
    </BottleStage>
  )
}
