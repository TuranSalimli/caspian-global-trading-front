import { useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { MeshTransmissionMaterial } from '@react-three/drei'
import { buildProfile, latheSuper, liquidProfile, profileTop, radiusAt, type BottleSpec, type ProfilePoint } from '../../lib/bottle-geometry'
import { makeLabelTexture } from './label-texture'
import { useStageQuality } from './stage.component'
import { CLOSURE, GLASS, LIQUID, type ClosureKey, type GlassKey, type LabelKey, type LiquidKey } from './presets'

/** Scroll/GSAP tərəfindən idarə olunan canlı parametrlər (0..1) */
export type BottleMotion = {
  /** maye səviyyəsi */
  fill: number
  /** qapaq: 0 = yerində, 1 = yuxarıda (görünməz) */
  cap: number
  /** etiket görünürlüyü */
  label: number
  /** mum möhür görünürlüyü */
  wax: number
  /** tökülən maye axını (0..1) — doldurma zamanı yuxarıdan axır */
  pour?: number
}

export const defaultMotion = (): BottleMotion => ({ fill: 0.78, cap: 0, label: 1, wax: 1 })

type Props = {
  spec: BottleSpec
  glass?: GlassKey
  closure?: ClosureKey
  liquid?: LiquidKey
  label?: LabelKey
  brand?: string
  sub?: string
  wax?: string | null
  pearlWax?: boolean
  /** verilməsə Stage-in adaptiv keyfiyyəti istifadə olunur */
  quality?: 'high' | 'low'
  motion?: MutableRefObject<BottleMotion>
  /** modeli şaquli mərkəzləşdir */
  center?: boolean
  /** öz kölgəsi (fırlatma rejimində kölgə ayrıca, sabit çəkilir) */
  shadow?: boolean
}

const WALL = 0.04

/* ---------------------------------------------------- köməkçi həndəsələr */

/** profil[9] — dib künclərindən sonrakı ilk gövdə nöqtəsi */
const BODY = 9

function bodyRange(profile: ProfilePoint[]) {
  // gövdə: radiusun kəskin azaldığı (çiyin) yerə qədər
  let end = profile[BODY].y
  for (let i = BODY + 1; i < profile.length; i++) {
    const a = profile[i - 1]
    const b = profile[i]
    if ((a.r - b.r) / Math.max(1e-4, b.y - a.y) > 0.35) break
    end = b.y
  }
  return { start: 0.07, end }
}

/** Etiket ölçüləri: gövdənin ortasında, eni/hündürlüyü nisbəti tekstura üçün qaytarılır */
function labelLayout(profile: ProfilePoint[]) {
  const { start, end } = bodyRange(profile)
  const p = profile[BODY]
  const flat = p.z < 0.9 || p.n > 2.5
  const len = flat ? 1.5 : 2.0
  const arc = p.r * len * (flat ? 1.12 : 1)
  const bodyH = end - start
  const h = Math.min(bodyH * 0.66, arc * 1.15)
  const mid = start + bodyH * 0.47
  return { y1: mid - h / 2, y2: mid + h / 2, len, aspect: arc / h }
}

function labelGeometry(profile: ProfilePoint[]) {
  const { y1, y2, len } = labelLayout(profile)
  const rows: ProfilePoint[] = []
  for (let i = 0; i <= 24; i++) {
    const y = y1 + ((y2 - y1) * i) / 24
    const p = radiusAt(profile, y)
    rows.push({ ...p, r: p.r + 0.0035, y })
  }
  return latheSuper(rows, 64, 1, Math.PI / 2 - len / 2, len)
}

function closureProfile(kind: ClosureKey, neckR: number, top: number, lipH: number): THREE.Vector2[] {
  const v = (r: number, y: number) => new THREE.Vector2(r, y)
  if (kind === 'camus' || kind === 'camusWood') {
    const R = neckR * 1.5
    const b = top - 0.005
    return [v(0, b), v(R * 0.96, b), v(R, b + 0.02), v(R, b + 0.17), v(R * 0.97, b + 0.2), v(R * 0.85, b + 0.215), v(0, b + 0.218)]
  }
  if (kind === 'screw') {
    const R = neckR * 1.16
    const b = top - lipH - 0.16
    return [v(R * 0.9, b), v(R, b + 0.008), v(R, b + 0.05), v(R * 0.985, b + 0.056), v(R, b + 0.062), v(R, top + 0.05), v(R * 0.97, top + 0.07), v(0, top + 0.075)]
  }
  // guala
  const R = neckR * 1.2
  const b = top - lipH - 0.08
  return [v(R * 0.92, b), v(R, b + 0.01), v(R, b + 0.12), v(R * 0.93, b + 0.135), v(R * 0.93, b + 0.16), v(R * 1.01, b + 0.18), v(R * 1.01, top + 0.36), v(R * 0.9, top + 0.4), v(R * 0.5, top + 0.405), v(R * 0.42, top + 0.44), v(0, top + 0.445)]
}

function closureTop(kind: ClosureKey, neckR: number, top: number, lipH: number) {
  const p = closureProfile(kind, neckR, top, lipH)
  return { topY: p[p.length - 1].y, bottomY: p[0].y, r: Math.max(...p.map((q) => q.x)) }
}

/** Mum möhür — qapağın üstündən axan damcılar */
function waxGeometry(profile: ProfilePoint[], capTop: number, capBottom: number, capR: number) {
  const seg = 96
  const rows = 34
  const pos: number[] = []
  const uv: number[] = []
  const drip = (th: number) =>
    0.05 + 0.2 * Math.max(0, Math.sin(3 * th + 0.7)) ** 3 + 0.14 * Math.max(0, Math.sin(7 * th + 2.1)) ** 5 + 0.03 * Math.sin(11 * th) ** 2
  for (let i = 0; i <= rows; i++) {
    for (let j = 0; j <= seg; j++) {
      const th = (j / seg) * Math.PI * 2
      const bottom = capBottom - drip(th)
      let r: number
      let y: number
      if (i <= 6) {
        // gümbəz
        const a = (i / 6) * (Math.PI / 2)
        r = Math.sin(a) * (capR + 0.012)
        y = capTop + 0.012 + Math.cos(a) * 0.02
      } else {
        const t = (i - 6) / (rows - 6)
        y = capTop + 0.012 - (capTop + 0.012 - bottom) * t
        const base = y > capBottom ? capR : Math.max(radiusAt(profile, y).r, capR * 0.3)
        // damcının ucu yumrulanır
        const tipK = t > 0.92 ? Math.cos(((t - 0.92) / 0.08) * (Math.PI / 2)) : 1
        r = base + 0.012 * tipK + 0.004
      }
      pos.push(Math.cos(th) * r, y, Math.sin(th) * r)
      uv.push(j / seg, i / rows)
    }
  }
  const idx: number[] = []
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < seg; j++) {
      const a = i * (seg + 1) + j
      const b = a + seg + 1
      idx.push(a, b, a + 1, b, b + 1, a + 1)
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

function superDisc(n: number, z: number) {
  const s = new THREE.Shape()
  const N = 64
  for (let i = 0; i <= N; i++) {
    const th = (i / N) * Math.PI * 2
    const c = Math.cos(th)
    const si = Math.sin(th)
    const x = Math.sign(c) * Math.abs(c) ** (2 / n)
    const y = Math.sign(si) * Math.abs(si) ** (2 / n) * z
    if (i === 0) s.moveTo(x, y)
    else s.lineTo(x, y)
  }
  const g = new THREE.ShapeGeometry(s, 4)
  g.rotateX(-Math.PI / 2)
  return g
}

let shadowTex: THREE.Texture | null = null
export function getShadowTexture() {
  if (shadowTex) return shadowTex
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  grd.addColorStop(0, 'rgba(0,0,0,0.55)')
  grd.addColorStop(0.45, 'rgba(0,0,0,0.22)')
  grd.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, 256, 256)
  shadowTex = new THREE.CanvasTexture(c)
  return shadowTex
}

/* ---------------------------------------------------- model */

export default function BottleModel({
  spec, glass = 'flint', closure = 'camus', liquid = 'vodka', label = 'ivory', brand = 'CASPIAN',
  sub = 'premium vodka · 40%', wax = null, pearlWax = false, quality: qualityProp, motion, center = true, shadow = true,
}: Props) {
  const stageQuality = useStageQuality()
  const quality = qualityProp === 'low' ? 'low' : stageQuality
  const fallback = useRef(defaultMotion())
  const m = motion ?? fallback

  const profile = useMemo(() => buildProfile(spec), [spec])
  const top = useMemo(() => profileTop(profile), [profile])
  const neckR = useMemo(() => radiusAt(profile, top - 0.1).r, [profile, top])
  const lipH = 0.12
  const bottleGeo = useMemo(() => latheSuper(profile, 128), [profile])
  const liquidGeo = useMemo(() => latheSuper(liquidProfile(profile, 0.94, WALL), 96), [profile])
  const labelGeo = useMemo(() => labelGeometry(profile), [profile])
  const discGeo = useMemo(() => superDisc(profile[BODY].n, profile[BODY].z), [profile])
  const capKind: ClosureKey = closure
  const capGeo = useMemo(
    () => (capKind === 'none' ? null : new THREE.LatheGeometry(closureProfile(capKind, neckR, top, lipH), 96)),
    [capKind, neckR, top],
  )
  const cap = useMemo(() => closureTop(capKind === 'none' ? 'screw' : capKind, neckR, top, lipH), [capKind, neckR, top])
  const waxGeo = useMemo(
    () => (wax && capKind !== 'none' ? waxGeometry(profile, cap.topY, Math.min(cap.bottomY, top - lipH) - 0.04, cap.r) : null),
    [wax, capKind, profile, cap, top],
  )

  const labelTex = useMemo(() => {
    if (label === 'none') return null
    const t = makeLabelTexture(label, brand, sub, labelLayout(profile).aspect)
    t.wrapS = THREE.RepeatWrapping
    t.repeat.x = -1
    t.offset.x = 1
    return t
  }, [label, brand, sub, profile])
  useEffect(() => () => labelTex?.dispose(), [labelTex])
  useEffect(() => () => { bottleGeo.dispose(); liquidGeo.dispose(); labelGeo.dispose(); discGeo.dispose() }, [bottleGeo, liquidGeo, labelGeo, discGeo])

  // canlı animasiya
  const group = useRef<THREE.Group>(null)
  const capRef = useRef<THREE.Group>(null)
  const liquidMat = useRef<THREE.MeshPhysicalMaterial>(null)
  const discRef = useRef<THREE.Mesh>(null)
  const labelMat = useRef<THREE.MeshStandardMaterial>(null)
  const labelMesh = useRef<THREE.Mesh>(null)
  const waxRef = useRef<THREE.Mesh>(null)
  const streamRef = useRef<THREE.Mesh>(null)
  const streamMat = useRef<THREE.MeshPhysicalMaterial>(null)
  // etiket şüşəyə "sarılır": mərkəzdən iki tərəfə açılır (shader-də kəsilir)
  const reveal = useMemo(() => ({ value: 1 }), [])
  const onLabelCompile = useMemo(() => (sh: THREE.WebGLProgramParametersWithUniforms) => {
    sh.uniforms.uReveal = reveal
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uReveal;')
      .replace('#include <map_fragment>', '#include <map_fragment>\n  if (abs(vMapUv.x - 0.5) * 2.0 > uReveal) discard;')
  }, [reveal])
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, -1, 0), 0), [])
  const tmp = useMemo(() => new THREE.Vector3(), [])
  const lq = LIQUID[liquid]

  useFrame(() => {
    const g = group.current
    if (!g) return
    const s = m.current
    // maye: kəsik müstəvisi dünya koordinatında
    const fillY = 0.06 + (top - 0.32) * Math.min(1, Math.max(0, s.fill))
    tmp.set(0, fillY, 0)
    g.localToWorld(tmp)
    plane.constant = tmp.y
    if (discRef.current) {
      const rr = radiusAt(profile, fillY).r - WALL
      discRef.current.position.y = fillY
      discRef.current.scale.setScalar(Math.max(0.001, rr))
      discRef.current.visible = s.fill > 0.01 && lq.opacity > 0
    }
    if (liquidMat.current) liquidMat.current.visible = s.fill > 0.01 && lq.opacity > 0
    if (capRef.current) {
      // qapaq burularaq oturur
      capRef.current.position.y = s.cap * 1.1
      capRef.current.rotation.y = s.cap * 7
      capRef.current.visible = s.cap < 0.98
    }
    if (labelMat.current && labelMesh.current) {
      const l = Math.min(1, Math.max(0, s.label))
      reveal.value = l
      labelMat.current.opacity = Math.min(1, l * 3)
      labelMesh.current.visible = l > 0.005
    }
    // tökülən axın: boğazın üstündən maye səthinə qədər
    const pour = s.pour ?? 0
    if (streamRef.current && streamMat.current) {
      const visible = pour > 0.01 && lq.opacity > 0
      streamRef.current.visible = visible
      if (visible) {
        const topY = top + 1.4
        const h = Math.max(0.01, topY - fillY)
        const t = performance.now() * 0.001
        streamRef.current.position.y = fillY + h / 2
        streamRef.current.scale.set(pour * (1 + 0.08 * Math.sin(t * 23)), h, pour * (1 + 0.08 * Math.cos(t * 19)))
        streamMat.current.opacity = Math.min(1, lq.opacity + 0.1) * Math.min(1, pour * 1.5)
      }
    }
    if (discRef.current && pour > 0.01) {
      // səth tökülmə zamanı titrəyir
      const t = performance.now() * 0.001
      discRef.current.rotation.x = Math.sin(t * 9) * 0.05 * pour
      discRef.current.rotation.z = Math.cos(t * 7) * 0.05 * pour
    } else if (discRef.current) {
      discRef.current.rotation.x = 0
      discRef.current.rotation.z = 0
    }
    if (waxRef.current) {
      waxRef.current.visible = s.wax > 0.01 && s.cap < 0.02
      waxRef.current.scale.set(1, Math.max(0.001, s.wax), 1)
      waxRef.current.position.y = cap.topY * (1 - Math.max(0.001, s.wax))
    }
  })

  const gl = GLASS[glass]
  const cl = CLOSURE[capKind]

  return (
    <group ref={group} position={[0, center ? -top / 2 : 0, 0]}>
      {/* şüşə */}
      <mesh geometry={bottleGeo} renderOrder={2}>
        {/* Şüşə HƏMİŞƏ real (sınma + əks). Zəif cihazda yalnız nümunə sayı/ölçü azalır — boz "plastik" görünüş yoxdur */}
        <MeshTransmissionMaterial
          transmission={1}
          thickness={0.42}
          backside={quality === 'high'}
          backsideThickness={0.15}
          backsideResolution={quality === 'high' ? 192 : 128}
          roughness={gl.roughness}
          ior={1.5}
          chromaticAberration={quality === 'high' ? 0.05 : 0.02}
          anisotropicBlur={quality === 'high' ? 0.12 : 0}
          distortion={0.05}
          distortionScale={0.2}
          temporalDistortion={0}
          samples={quality === 'high' ? 5 : 3}
          resolution={quality === 'high' ? 384 : 256}
          color={gl.color}
          attenuationColor={gl.attenuation}
          attenuationDistance={gl.distance}
          clearcoat={1}
          clearcoatRoughness={0.05}
          envMapIntensity={1.3}
        />
      </mesh>

      {/* maye */}
      {lq.opacity > 0 && (
        <>
          <mesh geometry={liquidGeo} renderOrder={1}>
            <meshPhysicalMaterial
              ref={liquidMat}
              color={lq.color}
              transparent
              opacity={lq.opacity}
              roughness={0.08}
              clearcoat={1}
              clippingPlanes={[plane]}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh ref={discRef} geometry={discGeo} renderOrder={1}>
            <meshPhysicalMaterial color={lq.color} transparent opacity={Math.min(1, lq.opacity + 0.15)} roughness={0.02} clearcoat={1} depthWrite={false} />
          </mesh>
        </>
      )}

      {/* tökülən maye axını */}
      {lq.opacity > 0 && (
        <mesh ref={streamRef} visible={false} renderOrder={1}>
          <cylinderGeometry args={[0.022, 0.03, 1, 20, 1, true]} />
          <meshPhysicalMaterial ref={streamMat} color={lq.color} transparent opacity={0.8} roughness={0.05} clearcoat={1} depthWrite={false} />
        </mesh>
      )}

      {/* etiket */}
      {labelTex && (
        <mesh ref={labelMesh} geometry={labelGeo} renderOrder={3}>
          <meshStandardMaterial ref={labelMat} map={labelTex} roughness={0.62} metalness={0} transparent side={THREE.FrontSide} onBeforeCompile={onLabelCompile} />
        </mesh>
      )}

      {/* qapaq + mum */}
      {capGeo && (
        <group ref={capRef}>
          <mesh geometry={capGeo} castShadow>
            <meshPhysicalMaterial color={cl.color} metalness={cl.metal} roughness={cl.rough} clearcoat={cl.metal > 0.5 ? 0.6 : 0.2} />
          </mesh>
        </group>
      )}
      {waxGeo && wax && (
        <mesh ref={waxRef} geometry={waxGeo}>
          <meshPhysicalMaterial
            color={wax}
            roughness={pearlWax ? 0.25 : 0.38}
            metalness={pearlWax ? 0.55 : 0}
            clearcoat={0.8}
            clearcoatRoughness={0.25}
            sheen={pearlWax ? 0.6 : 0}
          />
        </mesh>
      )}

      {/* yumşaq kölgə */}
      {shadow && <mesh rotation-x={-Math.PI / 2} position={[0, 0.002, 0]} scale={profile[BODY].r * 5.2}>
        <planeGeometry />
        <meshBasicMaterial map={getShadowTexture()} transparent depthWrite={false} opacity={0.9} />
      </mesh>}
    </group>
  )
}
