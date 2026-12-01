import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { MeshTransmissionMaterial } from '@react-three/drei'
import { buildProfile, latheSuper, liquidProfile, profileTop, radiusAt, rsAt, type BottleSpec, type ProfilePoint } from '../../lib/bottle-geometry'
import { gridOf, loadGrid, type ShapeGrid } from '../../lib/bottle-grid'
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
  /** butulka əyiləndə ağızdan tökülən axın (0..1) */
  out?: number
}

export const defaultMotion = (): BottleMotion => ({ fill: 0.78, cap: 0, label: 1, wax: 1 })

/** 'tstopper' — tökmə, birkomponentli Camus T-tıxac (bej sintetik): enli baş + boğaza giren gövdə, yan yarıqlarla */
type Closure = ClosureKey | 'tstopper'
const TSTOPPER = { color: '#d8c7a2', slot: '#b7a47c', rough: 0.72 }

type Props = {
  spec: BottleSpec
  glass?: GlassKey
  closure?: Closure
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
  /** etiket ölçüsü: 'long' — böyük (gövdənin demək olar hamısı), 'short' — əvvəlki kiçik etiket */
  labelSize?: LabelSize
  /** istifadəçinin özü çəkdiyi etiket (3D Studio → «Öz dizaynım»); verilsə hazır etiketin yerinə çəkilir */
  labelCanvas?: HTMLCanvasElement | null
  /** labelCanvas dəyişəndə artırılır — tekstura yenilənir */
  labelRev?: number
  /** etiketin en/hündürlük nisbəti (redaktor kətanı üçün) */
  onLabelAspect?: (aspect: number) => void
}

export type LabelSize = 'long' | 'short'

const WALL = 0.04

/* ---------------------------------------------------- köməkçi həndəsələr */

/** profil[9] — dib künclərindən sonrakı ilk gövdə nöqtəsi */
const BODY0 = 9
/** gövdənin ilk sətri: dərin dib batığı (punt) profilə əlavə nöqtələr qoşur */
const bodyIdx = (profile: ProfilePoint[]) => BODY0 + (profile[0].y > 0.05 ? 10 : 0)

function bodyRange(profile: ProfilePoint[]) {
  // gövdə: radiusun kəskin azaldığı (çiyin) yerə qədər
  const BODY = bodyIdx(profile)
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
function labelLayout(profile: ProfilePoint[], size: LabelSize = 'long') {
  const { start, end } = bodyRange(profile)
  const p = profile[bodyIdx(profile)]
  if (size === 'short') {
    // əvvəlki (qısa) etiket
    const flat = p.z < 0.9 || p.n > 2.5
    const len = flat ? 1.5 : 2.0
    const arc = p.r * len * (flat ? 1.12 : 1)
    const bodyH = end - start
    const h = Math.min(bodyH * 0.66, arc * 1.15)
    const mid = start + bodyH * 0.47
    return { y1: mid - h / 2, y2: mid + h / 2, len, aspect: arc / h }
  }
  // kvadrat/yastı kəsik (superellips və ya zavod modelindəki bucaq əmsalları) — etiket yalnız ön üzdədir
  const rsFlat = p.rs ? Math.max(...p.rs) / Math.max(1e-4, Math.min(...p.rs)) > 1.08 : false
  const flat = p.z < 0.9 || p.n > 2.5 || rsFlat
  // böyük etiket (klassik araq butulkası kimi): gövdənin demək olar bütün hündürlüyü, önü tam əhatə edir
  const len = flat ? 1.55 : Math.PI * 1.15
  const arc = p.r * len * (flat ? 1.12 : 1)
  const bodyH = end - start
  const h = bodyH * 0.84
  const mid = start + bodyH * 0.5
  return { y1: mid - h / 2, y2: mid + h / 2, len, aspect: arc / h }
}

function labelGeometry(profile: ProfilePoint[], size: LabelSize = 'long') {
  const { y1, y2, len } = labelLayout(profile, size)
  const rows: ProfilePoint[] = []
  for (let i = 0; i <= 24; i++) {
    const y = y1 + ((y2 - y1) * i) / 24
    const p = radiusAt(profile, y)
    rows.push({ ...p, r: p.r + 0.0035, y })
  }
  return latheSuper(rows, 64, 1, Math.PI / 2 - len / 2, len)
}

/** T-tıxacın ölçüləri (foto nisbətləri: baş Ø ≈ 1,57 × gövdə Ø, baş hündürlüyü ≈ 0,4 × baş Ø, gövdə uzunluğu ≈ 0,8 × baş Ø) */
function tstopperDims(neckR: number, top: number) {
  const R = neckR * 1.06
  const rs = R * 0.635
  const H = R * 0.82
  const L = R * 1.62
  return { R, rs, H, L, b: top - 0.004 }
}

function closureProfile(kind: Closure, neckR: number, top: number, lipH: number): THREE.Vector2[] {
  const v = (r: number, y: number) => new THREE.Vector2(r, y)
  // bütün Camus T-tıxacları (hero, 3D Studio) eyni formadadır: enli baş + boğaza girən gövdə
  if (kind === 'tstopper' || kind === 'camus' || kind === 'camusWood') {
    const { R, rs, H, L, b } = tstopperDims(neckR, top)
    const yb = b - L
    const pts = [v(0, yb)]
    // gövdənin günbəzli ucu
    for (let i = 1; i <= 8; i++) {
      const a = (i / 8) * (Math.PI / 2)
      pts.push(v(rs * Math.sin(a), yb + rs * 0.85 * (1 - Math.cos(a))))
    }
    pts.push(v(rs, b - 0.002))
    // baş: düz alt, yumşaq yuvarlanmış kənarlar
    pts.push(v(R * 0.97, b), v(R, b + 0.01), v(R, b + H - 0.022))
    for (let i = 1; i <= 6; i++) {
      const a = (i / 6) * (Math.PI / 2)
      pts.push(v(R - 0.022 + 0.022 * Math.cos(a), b + H - 0.022 + 0.022 * Math.sin(a)))
    }
    pts.push(v(0, b + H))
    return pts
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

function closureTop(kind: Closure, neckR: number, top: number, lipH: number) {
  const p = closureProfile(kind, neckR, top, lipH)
  // T-tıxacda görünən hissə başdır (gövdə boğazın içindədir) — vosk başdan aşağı axır
  const bottomY = kind === 'tstopper' || kind === 'camus' || kind === 'camusWood' ? tstopperDims(neckR, top).b : p[0].y
  return { topY: p[p.length - 1].y, bottomY, r: Math.max(...p.map((q) => q.x)) }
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

/* ---------------------------------------------------- maye effektləri */

/** Maye: mərkəzdən işıq keçir (parlaq, isti), kənarlarda qalın qat — tünd və sıx. Real içki kimi dərinlik verir. */
function liquidCompile(glow: number) {
  return (sh: THREE.WebGLProgramParametersWithUniforms) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <opaque_fragment>',
      `float lqF = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition)));
      outgoingLight *= mix(1.05, 0.32, pow(lqF, 1.2));
      outgoingLight += diffuseColor.rgb * ${glow.toFixed(2)} * (1.0 - lqF);
      diffuseColor.a = mix(diffuseColor.a, 1.0, pow(lqF, 2.0) * 0.55);
      #include <opaque_fragment>`,
    )
  }
}

/** Tökülən axın: yuxarıdan aşağı axan parlaq zolaqlar, kənarlarda işıq, yüngül dalğalanma */
const STREAM_VERT = `
uniform float uTime; uniform float uH;
varying vec2 vUv; varying vec3 vN; varying vec3 vV;
void main() {
  vUv = uv;
  vec3 p = position;
  float w = (1.0 - uv.y);
  p.x += sin(uv.y * uH * 6.0 + uTime * 11.0) * 0.006 * w;
  p.z += cos(uv.y * uH * 5.0 + uTime * 9.0) * 0.005 * w;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vN = normalize(normalMatrix * normal);
  vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`
const STREAM_FRAG = `
uniform float uTime; uniform float uH; uniform vec3 uColor; uniform float uOpacity;
varying vec2 vUv; varying vec3 vN; varying vec3 vV;
void main() {
  float fr = 1.0 - abs(dot(vN, vV));
  float flow = sin(vUv.y * uH * 55.0 + uTime * 30.0) * 0.5 + 0.5;
  float streak = smoothstep(0.8, 1.0, flow) * (1.0 - fr);
  vec3 c = uColor * (0.85 + 0.45 * (1.0 - fr)) * (1.0 + streak * 0.18) + pow(fr, 3.0) * 0.25;
  float a = uOpacity * (0.82 + 0.18 * fr);
  // yuxarı ucu yumşaq görünür (kadrdan kənardan gəlir)
  a *= smoothstep(1.0, 0.86, vUv.y);
  gl_FragColor = vec4(c, a);
  #include <colorspace_fragment>
}`

const BUBBLES = 34

/* ---------------------------------------------------- model */

export default function BottleModel({
  spec, glass = 'flint', closure = 'camus', liquid = 'vodka', label = 'ivory', brand = 'CASPIAN',
  sub = 'premium vodka · 40%', wax = null, pearlWax = false, quality: qualityProp, motion, center = true, shadow = true,
  labelSize = 'long', labelCanvas = null, labelRev = 0, onLabelAspect,
}: Props) {
  const stageQuality = useStageQuality()
  const quality = qualityProp === 'low' ? 'low' : stageQuality
  const fallback = useRef(defaultMotion())
  const m = motion ?? fallback

  // zavod 3D modeli (varsa) — yüklənənə qədər fotodan qurulmuş forma
  const [grid, setGrid] = useState<ShapeGrid | undefined>(() => gridOf(spec.id))
  useEffect(() => {
    let live = true
    setGrid(gridOf(spec.id))
    loadGrid(spec.id).then((g) => { if (live && g) setGrid(g) })
    return () => { live = false }
  }, [spec.id])
  const profile = useMemo(() => buildProfile(spec, 90, grid), [spec, grid])
  const top = useMemo(() => profileTop(profile), [profile])
  const neckR = useMemo(() => radiusAt(profile, top - 0.1).r, [profile, top])
  const lipH = 0.12
  const bottleGeo = useMemo(() => latheSuper(profile, 128), [profile])
  // dərin dib batığı: fotodakı kimi şüşənin qalın hissəsi tünd görünür — batığın içinə tünd, yarışəffaf təbəqə
  const puntGeo = useMemo(() => {
    if (profile[0].y <= 0.05) return null
    const rows = profile.slice(0, 12).map((p) => ({ ...p, r: p.r * 0.985 }))
    return latheSuper(rows, 96)
  }, [profile])
  useEffect(() => () => puntGeo?.dispose(), [puntGeo])
  const liquidGeo = useMemo(() => latheSuper(liquidProfile(profile, 0.94, WALL), 96), [profile])
  const labelGeo = useMemo(() => labelGeometry(profile, labelSize), [profile, labelSize])
  const labelAspect = useMemo(() => labelLayout(profile, labelSize).aspect, [profile, labelSize])
  useEffect(() => { onLabelAspect?.(labelAspect) }, [labelAspect, onLabelAspect])
  const BODY = bodyIdx(profile)
  const discGeo = useMemo(() => superDisc(profile[BODY].n, profile[BODY].z), [profile, BODY])
  const capKind: Closure = closure
  const isStopper = capKind === 'tstopper' || capKind === 'camus' || capKind === 'camusWood'
  // T-tıxacın gövdəsindəki iki yan yarıq
  const slots = useMemo(() => {
    if (!isStopper) return null
    const { rs, L, b } = tstopperDims(neckR, top)
    const len = L * 0.42
    return { r: rs, y: b - L * 0.62, len, w: rs * 0.2 }
  }, [isStopper, neckR, top])
  // kvadrat/asimmetrik butulka: maye səthi kəsiyin formasını izləsin
  const hasRs = useMemo(() => profile.some((p) => p.rs), [profile])
  const discBase = useMemo(() => Float32Array.from(discGeo.attributes.position.array as Float32Array), [discGeo])
  const lastDiscY = useRef(-1)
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
    const t = labelCanvas ? new THREE.CanvasTexture(labelCanvas) : makeLabelTexture(label, brand, sub, labelAspect)
    if (labelCanvas) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8 }
    t.wrapS = THREE.RepeatWrapping
    t.repeat.x = -1
    t.offset.x = 1
    return t
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [label, brand, sub, labelAspect, labelCanvas, labelCanvas?.width])
  // öz dizaynı: hər fırça hərəkətindən sonra tekstura yenilənir
  useEffect(() => { if (labelCanvas && labelTex) labelTex.needsUpdate = true }, [labelRev, labelCanvas, labelTex])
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
  const streamUni = useMemo(() => ({ uTime: { value: 0 }, uH: { value: 1 }, uColor: { value: new THREE.Color() }, uOpacity: { value: 0 } }), [])
  const rippleRef = useRef<THREE.Group>(null)
  const bubbleRef = useRef<THREE.InstancedMesh>(null)
  const bubbleSeed = useMemo(() => Array.from({ length: BUBBLES }, () => ({ a: Math.random() * Math.PI * 2, r: Math.sqrt(Math.random()), o: Math.random(), s: 0.6 + Math.random() * 0.8, z: 0.5 + Math.random() * 0.9 })), [])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const fizz = useRef(0)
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
  const tmp2 = useMemo(() => new THREE.Vector3(), [])
  const axis = useMemo(() => new THREE.Vector3(), [])
  const wq = useMemo(() => new THREE.Quaternion(), [])
  const iq = useMemo(() => new THREE.Quaternion(), [])
  const outRef = useRef<THREE.Mesh>(null)
  const outUni = useMemo(() => ({ uTime: { value: 0 }, uH: { value: 1 }, uColor: { value: new THREE.Color() }, uOpacity: { value: 0 } }), [])
  const outGeo = useMemo(() => {
    const geo = new THREE.CylinderGeometry(0.019, 0.034, 1, 24, 40, true)
    geo.rotateX(Math.PI) // ensiz uc aşağıda; şeyderdəki solğunlaşma axının aşağı ucunda olur
    geo.translate(0, -0.5, 0)
    return geo
  }, [])
  useEffect(() => () => outGeo.dispose(), [outGeo])
  const lq = LIQUID[liquid]
  useEffect(() => {
    streamUni.uColor.value.set(lq.color).convertSRGBToLinear()
    outUni.uColor.value.set(lq.color).convertSRGBToLinear()
  }, [lq.color, streamUni, outUni])
  const onLiquidCompile = useMemo(() => liquidCompile(liquid === 'vodka' || liquid === 'gin' ? 0.1 : 0.16), [liquid])

  useFrame((_, dt) => {
    const g = group.current
    if (!g) return
    const s = m.current
    // maye: kəsik müstəvisi dünya koordinatında
    const fillY = 0.06 + (top - 0.32) * Math.min(1, Math.max(0, s.fill))
    // maye səthi dünyada həmişə üfüqidir: butulka əyiləndə də kəsik müstəvisi butulkanın
    // dünyadakı şaquli ölçüsünə görə hesablanır (dik vəziyyətdə əvvəlki ilə eynidir)
    g.updateWorldMatrix(true, false)
    tmp.set(0, 0.06, 0); g.localToWorld(tmp); const yb = tmp.y
    tmp.set(0, top, 0); g.localToWorld(tmp); const ym = tmp.y
    g.getWorldQuaternion(wq)
    axis.set(0, 1, 0).applyQuaternion(wq)
    const upright = axis.y
    if (upright > 0.995) {
      tmp.set(0, fillY, 0)
      g.localToWorld(tmp)
      plane.constant = tmp.y
    } else {
      const sc = tmp.set(1, 0, 0).applyQuaternion(wq).length() * g.getWorldScale(tmp2).x
      const rW = profile[BODY].r * sc * Math.sqrt(Math.max(0, 1 - upright * upright))
      const lo = Math.min(yb, ym) - rW
      const hi = Math.max(yb, ym) + rW
      const q = (fillY - 0.06) / (top - 0.06)
      plane.constant = lo + q * (hi - lo)
    }
    if (discRef.current && hasRs && Math.abs(lastDiscY.current - fillY) > 1e-4) {
      lastDiscY.current = fillY
      const rsr = radiusAt(profile, fillY).rs
      const pa = discGeo.attributes.position as THREE.BufferAttribute
      for (let i = 0; i < pa.count; i++) {
        const x = discBase[i * 3], z = discBase[i * 3 + 2]
        const k = rsr ? rsAt(rsr, Math.atan2(z, x)) : 1
        pa.setXYZ(i, x * k, discBase[i * 3 + 1], z * k)
      }
      pa.needsUpdate = true
    }
    if (discRef.current) {
      const r0 = radiusAt(profile, fillY).r - WALL
      discRef.current.position.y = fillY
      discRef.current.scale.setScalar(Math.max(0.001, r0))
      // əyilmiş butulkada lokal disk üfüqi olmur — gizlədilir
      discRef.current.visible = s.fill > 0.01 && lq.opacity > 0 && upright > 0.97
    }
    if (liquidMat.current) liquidMat.current.visible = s.fill > 0.01 && lq.opacity > 0
    if (capRef.current) {
      // qapaq burularaq oturur
      capRef.current.position.y = s.cap * 1.1
      // tıxac düz basılır (yüngül fırlanma), qapaq isə burulur
      capRef.current.rotation.y = s.cap * (isStopper ? 1.2 : 7)
      capRef.current.visible = s.cap < 0.98
    }
    if (labelMat.current && labelMesh.current) {
      const l = Math.min(1, Math.max(0, s.label))
      reveal.value = l
      labelMat.current.opacity = Math.min(1, l * 3)
      labelMesh.current.visible = l > 0.005
    }
    // tökülən axın: kadrın yuxarısından maye səthinə qədər
    const pour = s.pour ?? 0
    const t = performance.now() * 0.001
    const rr = radiusAt(profile, fillY).r - WALL
    if (streamRef.current) {
      const visible = pour > 0.01 && lq.opacity > 0
      streamRef.current.visible = visible
      if (visible) {
        const topY = top + 2.4
        const h = Math.max(0.01, topY - fillY)
        streamRef.current.position.y = fillY + h / 2
        streamRef.current.scale.set(0.35 + 0.65 * pour, h, 0.35 + 0.65 * pour)
        streamUni.uTime.value = t
        streamUni.uH.value = h
        streamUni.uOpacity.value = Math.min(1, lq.opacity + 0.12) * Math.min(1, pour * 1.6)
      }
    }
    // səthdə dalğa halqaları (axın düşən yerdə)
    if (rippleRef.current) {
      const on = pour > 0.02 && s.fill > 0.02
      rippleRef.current.visible = on
      if (on) {
        rippleRef.current.position.y = fillY + 0.004
        rippleRef.current.children.forEach((c, i) => {
          const ph = (t * 1.6 + i / rippleRef.current!.children.length) % 1
          c.scale.setScalar(Math.max(0.01, rr * (0.12 + ph * 0.85)))
          ;((c as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = (1 - ph) * 0.45 * pour
        })
      }
    }
    if (discRef.current && pour > 0.01) {
      // səth tökülmə zamanı titrəyir
      discRef.current.rotation.x = Math.sin(t * 9) * 0.04 * pour
      discRef.current.rotation.z = Math.cos(t * 7) * 0.04 * pour
    } else if (discRef.current) {
      discRef.current.rotation.x = 0
      discRef.current.rotation.z = 0
    }
    // qabarcıqlar: tökülmə zamanı yaranır, sonra yavaş sönür
    fizz.current = Math.max(pour, fizz.current - dt * 0.35)
    const bm = bubbleRef.current
    if (bm) {
      const on = fizz.current > 0.01 && s.fill > 0.05 && lq.opacity > 0
      bm.visible = on
      if (on) {
        const base = 0.1
        const span = Math.max(0.05, fillY - base - 0.03)
        bubbleSeed.forEach((b, i) => {
          const life = (b.o + t * 0.22 * b.s) % 1
          const y = base + life * span
          const R = (radiusAt(profile, y).r - WALL) * 0.82 * b.r
          dummy.position.set(Math.cos(b.a + life * 2) * R, y, Math.sin(b.a + life * 2) * R * profile[BODY].z)
          dummy.scale.setScalar((0.004 + 0.008 * b.z * (0.4 + life)) * fizz.current)
          dummy.updateMatrix()
          bm.setMatrixAt(i, dummy.matrix)
        })
        bm.instanceMatrix.needsUpdate = true
      }
    }
    // ağızdan tökülən axın: həmişə dünyada şaquli aşağı
    if (outRef.current) {
      const o = s.out ?? 0
      const on = o > 0.01 && lq.opacity > 0 && s.fill > 0.005
      outRef.current.visible = on
      if (on) {
        outRef.current.position.set(0, top + 0.01, 0)
        iq.copy(wq).invert()
        outRef.current.quaternion.copy(iq)
        const len = 4.5
        const ws = g.getWorldScale(tmp2).x || 1
        outRef.current.scale.set((0.45 + 0.55 * o) / ws, len / ws, (0.45 + 0.55 * o) / ws)
        outUni.uTime.value = performance.now() * 0.001
        outUni.uH.value = len
        outUni.uOpacity.value = Math.min(1, lq.opacity + 0.12) * Math.min(1, o * 1.6)
      }
    }
    if (waxRef.current) {
      waxRef.current.visible = s.wax > 0.01 && s.cap < 0.02
      waxRef.current.scale.set(1, Math.max(0.001, s.wax), 1)
      waxRef.current.position.y = cap.topY * (1 - Math.max(0.001, s.wax))
    }
  })

  const gl = GLASS[glass]
  const cl = capKind === 'tstopper' ? { color: TSTOPPER.color, metal: 0, rough: TSTOPPER.rough } : CLOSURE[capKind]
  // yarıq — tıxac rəngindən bir az tünd
  const slotColor = capKind === 'tstopper' ? TSTOPPER.slot : new THREE.Color(cl.color).multiplyScalar(0.72).getStyle()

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

      {puntGeo && (
        <mesh geometry={puntGeo} renderOrder={5}>
          <meshStandardMaterial color={new THREE.Color(gl.attenuation).multiplyScalar(0.06)} roughness={0.35} metalness={0} transparent opacity={0.85} side={THREE.FrontSide} depthTest={false} depthWrite={false} />
        </mesh>
      )}

      {/* maye */}
      {lq.opacity > 0 && (
        <>
          <mesh geometry={liquidGeo} renderOrder={1}>
            <meshPhysicalMaterial
              ref={liquidMat}
              color={lq.color}
              transparent
              opacity={lq.opacity}
              roughness={0.06}
              clearcoat={1}
              clearcoatRoughness={0.04}
              envMapIntensity={1.4}
              clippingPlanes={[plane]}
              depthWrite={false}
              side={THREE.DoubleSide}
              onBeforeCompile={onLiquidCompile}
            />
          </mesh>
          <mesh ref={discRef} geometry={discGeo} renderOrder={1}>
            <meshPhysicalMaterial color={lq.color} emissive={lq.color} emissiveIntensity={0.28} transparent opacity={Math.min(1, lq.opacity + 0.1)} roughness={0.01} clearcoat={1} envMapIntensity={2} depthWrite={false} />
          </mesh>
          <group ref={rippleRef} visible={false}>
            {[0, 1, 2].map((i) => (
              <mesh key={i} rotation-x={-Math.PI / 2} renderOrder={1}>
                <ringGeometry args={[0.86, 1, 48]} />
                <meshBasicMaterial color="#ffe2b8" transparent opacity={0} depthWrite={false} />
              </mesh>
            ))}
          </group>
          <instancedMesh ref={bubbleRef} args={[undefined, undefined, BUBBLES]} visible={false} renderOrder={1}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshBasicMaterial color="#fff4e0" transparent opacity={0.32} depthWrite={false} />
          </instancedMesh>
        </>
      )}

      {/* tökülən maye axını */}
      {lq.opacity > 0 && (
        <mesh ref={streamRef} visible={false} renderOrder={1}>
          <cylinderGeometry args={[0.036, 0.021, 1, 24, 40, true]} />
          <shaderMaterial uniforms={streamUni} vertexShader={STREAM_VERT} fragmentShader={STREAM_FRAG} transparent depthWrite={false} />
        </mesh>
      )}

      {/* əyiləndə ağızdan tökülən axın */}
      {lq.opacity > 0 && (
        <mesh ref={outRef} geometry={outGeo} visible={false} renderOrder={1} frustumCulled={false}>
          <shaderMaterial uniforms={outUni} vertexShader={STREAM_VERT} fragmentShader={STREAM_FRAG} transparent depthWrite={false} />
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
            <meshPhysicalMaterial color={cl.color} metalness={cl.metal} roughness={cl.rough} clearcoat={isStopper ? 0 : cl.metal > 0.5 ? 0.6 : 0.2} />
          </mesh>
          {slots && [0, Math.PI].map((a) => (
            <mesh key={a} position={[Math.cos(a) * slots.r * 0.93, slots.y, Math.sin(a) * slots.r * 0.93]} rotation={[0, -a, 0]} scale={[0.35, 1, 1]}>
              <capsuleGeometry args={[slots.w, slots.len, 4, 12]} />
              <meshStandardMaterial color={slotColor} roughness={0.85} />
            </mesh>
          ))}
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
