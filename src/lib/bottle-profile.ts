import type { Bottle, BottleShape, BottleVariant } from '../data/products'
import { photoProfile, SECTIONS } from '../data/bottle-profiles'

/**
 * Prosedur butulka həndəsəsi.
 * Real ölçülərdən (hündürlük, diametr — mm) profil qurulur, sonra hər halqa üçün
 * "superellips" kəsiyi ilə fırladılır: dəyirmi (n=2), kvadrat (n≈7), yastı flyaqa (zScale<1).
 * Vahid: 1 = 100 mm.
 * Bu fayl three.js-siz təmiz riyaziyyatdır (SVG siluetlər üçün də istifadə olunur).
 */

import type { ShapeGrid } from './bottle-grid'

/** rs — (istəyə görə) bucaq üzrə radius əmsalları: rs[j] θ = j/len·2π istiqamətində r-i vurur (asimmetrik formalar) */
export type ProfilePoint = { r: number; y: number; n: number; z: number; rs?: Float32Array }

export type BottleSpec = {
  /** məhsul id — real 3D model (public/models) üçün */
  id?: number
  shape: BottleShape
  /** mm */
  height: number
  /** mm */
  diameter: number
  /** fotodan çıxarılmış kontur (‰ hündürlüyə nisbətən radius, dibdən ağıza) — varsa forma bir-bir bundan qurulur */
  profile?: number[]
  /** kəsik: n — superellips eksponenti, z — dərinlik miqyası */
  section?: { n: number; z: number }
  /** dib batığının (punt) dərinliyi, mm — yalnız fotoda dərin batığı olan şərab butulkaları üçün */
  punt?: number
}

/** Dərin dib batığı (mm), fotodan ölçülüb. Bordo Europa: batıq ≈ 39 mm, dibdə Ø ≈ 0,74 × gövdə Ø, üstü yumru */
const PUNT: Record<number, number> = { 30120: 39 }

const MM = 0.01
const smooth = (t: number) => t * t * (3 - 2 * t)
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

type ShapeDef = {
  bodyTop: number // gövdənin bitdiyi yer (H nisbəti)
  neckStart: number // çiynin bitib boğazın başladığı yer
  n: number // kəsik eksponenti (2 = dairə)
  z: number // dərinlik miqyası (flyaqa)
  neck: number // boğaz radiusu, mm
  lip: number // dodaq (venc) hündürlüyü, mm
  body?: (t: number) => number // gövdə radiusunun t∈[0,1] boyunca əmsalı
  shoulder?: 'round' | 'sharp' | 'long' | 'flat'
}

const DEFS: Record<BottleShape, ShapeDef> = {
  vodka: { bodyTop: 0.6, neckStart: 0.73, n: 2, z: 1, neck: 14.5, lip: 12, shoulder: 'round' },
  slim: { bodyTop: 0.68, neckStart: 0.77, n: 2, z: 1, neck: 14, lip: 12, shoulder: 'round' },
  whisky: { bodyTop: 0.76, neckStart: 0.83, n: 2, z: 1, neck: 15.5, lip: 13, shoulder: 'sharp' },
  square: { bodyTop: 0.79, neckStart: 0.85, n: 7, z: 1, neck: 15.5, lip: 13, shoulder: 'flat' },
  barrel: { bodyTop: 0.66, neckStart: 0.76, n: 2, z: 1, neck: 14.5, lip: 12, shoulder: 'round', body: (t) => 0.86 + 0.14 * Math.sin(Math.PI * t) },
  cone: { bodyTop: 0.72, neckStart: 0.8, n: 2, z: 1, neck: 15, lip: 13, shoulder: 'sharp', body: (t) => 1 - 0.2 * t },
  wine: { bodyTop: 0.56, neckStart: 0.72, n: 2, z: 1, neck: 14.5, lip: 10, shoulder: 'long' },
  champagne: { bodyTop: 0.5, neckStart: 0.74, n: 2, z: 1, neck: 15, lip: 14, shoulder: 'long' },
  flask: { bodyTop: 0.72, neckStart: 0.8, n: 3.2, z: 0.55, neck: 14, lip: 12, shoulder: 'round' },
  decanter: { bodyTop: 0.66, neckStart: 0.76, n: 2, z: 1, neck: 15.5, lip: 13, shoulder: 'round', body: (t) => 0.78 + 0.22 * Math.sin(Math.PI * (0.18 + 0.7 * t)) },
  jar: { bodyTop: 0.82, neckStart: 0.88, n: 2, z: 1, neck: 0, lip: 10, shoulder: 'flat' },
}

/** Ölçü olmadıqda forma üçün tipik nisbətlər */
export function fallbackDims(shape: BottleShape, capacity = 500) {
  const k = Math.cbrt(capacity / 500)
  const base: Record<BottleShape, [number, number]> = {
    vodka: [290, 66], slim: [310, 62], whisky: [235, 78], square: [215, 72], barrel: [290, 70],
    cone: [255, 80], wine: [300, 74], champagne: [300, 88], flask: [230, 70], decanter: [225, 92], jar: [90, 77],
  }
  const [h, d] = base[shape]
  return { height: h * k, diameter: d * k }
}

/* ------------------------------------------------------------------ fotodan qurulan profil */

const median = (a: number[]) => { const b = [...a].sort((x, y) => x - y); return b[b.length >> 1] }

function cleanProfile(raw: number[]) {
  const p = raw.slice()
  // dibdəki əks-sədanı (döşəmə əksi) kəs: ilk 4 nöqtə gövdədən geniş ola bilməz
  const ref = median(p.slice(4, 10))
  for (let i = 0; i < 4; i++) p[i] = Math.min(p[i], ref)
  // yüngül hamarlama (dodaq detalları qalsın)
  return p.map((v, i) => (i === 0 || i >= p.length - 2 ? v : (p[i - 1] + 2 * v + p[i + 1]) / 4))
}

/** Catmull-Rom interpolyasiya */
function sample(p: number[], t: number) {
  const x = t * (p.length - 1)
  const i = Math.floor(x)
  const f = x - i
  const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[Math.min(p.length - 1, i + 1)], p3 = p[Math.min(p.length - 1, i + 2)]
  return 0.5 * (2 * p1 + (-p0 + p2) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (-p0 + 3 * p1 - 3 * p2 + p3) * f * f * f)
}

/** superellipsin sahəsi / dairənin sahəsi */
function areaFactor(n: number) {
  const t: [number, number][] = [[2, 1], [2.6, 1.07], [3.2, 1.12], [4, 1.17], [6, 1.23], [7, 1.245], [10, 1.26]]
  for (let i = 1; i < t.length; i++) if (n <= t[i][0]) { const [a, fa] = t[i - 1], [b, fb] = t[i]; return lerp(fa, fb, (n - a) / (b - a)) }
  return 1.26
}

/**
 * Ölçü bilinməyəndə: fotodakı formanın həcmindən hündürlüyü hesabla.
 * Xarici həcm ≈ tutum × 1.05 + şüşənin həcmi (çəki / 2.5 q/sm³; çəki yoxdursa tutumun 35%-i).
 */
export function dimsFromPhoto(profile: number[], section: { n: number; z: number } | undefined, capacity: number, known: { height?: number; diameter?: number; weight?: number } = {}) {
  const p = cleanProfile(profile)
  const maxRn = Math.max(...p) / 1000
  if (known.height && known.diameter) return { height: known.height, diameter: known.diameter }
  if (known.height) return { height: known.height, diameter: 2 * maxRn * known.height }
  const f = areaFactor(section?.n ?? 2) * (section?.z ?? 1)
  let integral = 0
  for (let i = 0; i < p.length; i++) {
    const rn = p[i] / 1000
    // boğaz hissəsində kəsik dairəvidir
    const w = clamp01((rn / maxRn - 0.42) / 0.25)
    integral += Math.PI * rn * rn * lerp(1, f, w)
  }
  integral /= p.length
  const vOut = capacity * 1.05 + (known.weight ? known.weight / 2.5 : capacity * 0.35)
  const hCm = Math.cbrt(vOut / integral)
  const height = known.diameter ? known.diameter / (2 * maxRn) : hCm * 10
  return { height, diameter: known.diameter ?? 2 * maxRn * height }
}

function buildFromPhoto({ height, diameter, profile, section, punt }: BottleSpec, steps: number): ProfilePoint[] {
  const p = cleanProfile(profile!)
  const H = height * MM
  const R = (diameter / 2) * MM
  const maxRn = Math.max(...p)
  const k = R / maxRn
  const sec = section ?? { n: 2, z: 1 }
  const rowNZ = (r: number) => {
    const w = clamp01((r / R - 0.42) / 0.25)
    return { n: lerp(2, sec.n, w), z: lerp(1, sec.z, w) }
  }
  const pts: ProfilePoint[] = []
  const r0 = p[0] * k
  if (punt) {
    // dərin batıq: yumru təpə, maili yanlar, dibdə gövdənin ~74%-i enində (fotodakı kimi)
    const D = punt * MM
    const P: [number, number][] = [[0, 1], [0.12, 0.995], [0.22, 0.975], [0.3, 0.935], [0.36, 0.87], [0.42, 0.76], [0.5, 0.6], [0.58, 0.43], [0.65, 0.26], [0.7, 0.12], [0.73, 0.04]]
    // en gövdənin ən geniş yerinə (R) nisbətən ölçülür — dib sətri yumru künc səbəbindən dardır
    for (const [rf, yf] of P) pts.push({ r: R * rf, y: Math.max(0.012, D * yf), ...rowNZ(r0) })
    pts.push({ r: R * 0.76, y: 0.004, ...rowNZ(r0) })
  } else {
    // dib: yüngül içəri batıq
    pts.push({ r: 0, y: 0.03, ...rowNZ(r0) })
    pts.push({ r: r0 * 0.6, y: 0.006, ...rowNZ(r0) })
  }
  for (let s = 0; s <= steps; s++) {
    const t = s / steps
    const r = Math.max(0.004, sample(p, t) * k)
    if (punt && t * H < 0.02 && r < R * 0.78) continue // batığın kənarından dabana keçid (içə qatlanma olmasın)
    pts.push({ r, y: t * H, ...rowNZ(r) })
  }
  const rTop = pts[pts.length - 1].r
  pts.push({ r: rTop * 0.98, y: H + 0.002, n: 2, z: 1 })
  pts.push({ r: rTop * 0.7, y: H, n: 2, z: 1 })
  pts.push({ r: rTop * 0.7, y: H - 0.12, n: 2, z: 1 })
  return pts
}

/** Məhsul + həcm → 3D spesifikasiya (fotodan kontur varsa onunla) */
export function specFor(bottle: Bottle, variant: BottleVariant): BottleSpec & { estimated: boolean } {
  const profile = photoProfile(bottle.id)
  const section = SECTIONS[bottle.id] ?? (bottle.shape === 'square' ? { n: 7, z: 1 } : bottle.shape === 'flask' ? { n: 3.2, z: 0.55 } : undefined)
  const estimated = !(variant.height && variant.diameter)
  if (profile) {
    const d = dimsFromPhoto(profile, section, variant.capacity, variant)
    return { id: bottle.id, shape: bottle.shape, ...d, profile, section, punt: PUNT[bottle.id], estimated }
  }
  const d = estimated ? fallbackDims(bottle.shape, variant.capacity) : { height: variant.height!, diameter: variant.diameter! }
  return { id: bottle.id, shape: bottle.shape, ...d, estimated }
}

/**
 * Zavod modelinin şəbəkəsindən profil: hər sətir üçün orta radius r + bucaq əmsalları rs.
 * Miqyas: hündürlük → spec.height, gövdənin 4 ox üzrə yarım-eni → spec.diameter / 2.
 */
function buildFromGrid({ height, diameter }: BottleSpec, g: ShapeGrid): ProfilePoint[] {
  const { k: K, a: A } = g
  const at = (k: number, j: number) => g.r[k * A + (((j % A) + A) % A)]
  // gövdənin ən geniş yerindəki yarım-en (x və z oxları üzrə ortalama)
  let ref = 0
  for (let k = 0; k < K; k++) ref = Math.max(ref, (at(k, 0) + at(k, A / 2) + at(k, A / 4) + at(k, (3 * A) / 4)) / 4)
  const sr = ((diameter / 2) * MM) / ref
  const sy = (height * MM) / g.h
  const rows: ProfilePoint[] = []
  for (let k = 0; k < K; k++) {
    // bucaq üzrə yüngül hamarlama (1-2-1) — kvantlaşma pillələri görünməsin
    const raw = new Float32Array(A)
    for (let j = 0; j < A; j++) raw[j] = (at(k, j - 1) + 2 * at(k, j) + at(k, j + 1)) / 4
    let mean = 0
    for (let j = 0; j < A; j++) mean += raw[j]
    mean /= A
    const rs = new Float32Array(A)
    let round = true
    for (let j = 0; j < A; j++) { rs[j] = raw[j] / (mean || 1); if (Math.abs(rs[j] - 1) > 0.004) round = false }
    const y = g.h * (0.002 + (0.996 * k) / (K - 1)) * sy
    rows.push({ r: Math.max(0.004, mean * sr), y, n: 2, z: 1, rs: round ? undefined : rs })
  }
  rows[0] = { ...rows[0], y: 0 }
  const b = rows[0]
  const pts: ProfilePoint[] = [
    { r: 0, y: 0.03, n: 2, z: 1, rs: b.rs },
    { r: b.r * 0.6, y: 0.006, n: 2, z: 1, rs: b.rs },
    ...rows,
  ]
  const t = rows[rows.length - 1]
  const H = height * MM
  pts.push({ r: t.r * 0.98, y: H + 0.002, n: 2, z: 1 })
  pts.push({ r: t.r * 0.7, y: H, n: 2, z: 1 })
  pts.push({ r: t.r * 0.7, y: H - 0.12, n: 2, z: 1 })
  return pts
}

export function buildProfile(spec: BottleSpec, steps = 90, grid?: ShapeGrid | null): ProfilePoint[] {
  if (grid) return buildFromGrid(spec, grid)
  if (spec.profile) return buildFromPhoto(spec, Math.round(steps * 1.6))
  const { shape, height, diameter } = spec
  const d = DEFS[shape]
  const H = height * MM
  const R = (diameter / 2) * MM
  const neckR = (d.neck || diameter * 0.43) * MM
  const lipH = d.lip * MM
  const bodyTop = d.bodyTop * H
  const neckStart = d.neckStart * H
  const lipStart = H - lipH
  const pts: ProfilePoint[] = []

  // dib: içəri batıq (punt) + yumru künc
  const corner = Math.min(R * 0.12, 0.06)
  pts.push({ r: 0, y: 0.035, n: d.n, z: d.z })
  pts.push({ r: R * 0.55, y: 0.004, n: d.n, z: d.z })
  for (let i = 0; i <= 6; i++) {
    const a = (Math.PI / 2) * (i / 6)
    const bodyR = R * (d.body ? d.body(0) : 1)
    pts.push({ r: bodyR - corner + Math.sin(a) * corner, y: corner - Math.cos(a) * corner, n: d.n, z: d.z })
  }

  for (let i = 1; i <= steps; i++) {
    const y = corner + (H - corner) * (i / steps)
    let r: number
    let n = d.n
    if (y <= bodyTop) {
      const t = (y - corner) / (bodyTop - corner)
      r = R * (d.body ? d.body(t) : 1)
    } else if (y <= neckStart) {
      const t = (y - bodyTop) / (neckStart - bodyTop)
      const top = R * (d.body ? d.body(1) : 1)
      let k: number
      switch (d.shoulder) {
        case 'sharp': k = Math.sin((t * Math.PI) / 2) ** 0.6; break
        case 'flat': k = 1 - Math.cos((t * Math.PI) / 2) ** 0.35; break
        case 'long': k = smooth(t); break
        default: k = smooth(Math.sqrt(t))
      }
      r = lerp(top, neckR, k)
      n = lerp(d.n, 2, smooth(t))
    } else if (y <= lipStart) {
      const t = clamp01((y - neckStart) / (lipStart - neckStart))
      r = neckR * (1 + 0.06 * (1 - t) ** 2)
      n = 2
    } else {
      // venc: iki halqa
      const t = (y - lipStart) / lipH
      const bead = Math.max(0, Math.sin(t * Math.PI)) * 0.19 + (t < 0.35 ? 0.08 * Math.sin((t / 0.35) * Math.PI) : 0)
      r = neckR * (1 + bead)
      n = 2
    }
    pts.push({ r, y, n, z: n > 2.05 ? d.z : lerp(d.z, 1, clamp01((y - bodyTop) / (neckStart - bodyTop + 1e-6))) })
  }
  // ağız: içəri qatlanır
  const inner = neckR * 0.72
  pts.push({ r: neckR * 1.02, y: H + 0.002, n: 2, z: 1 })
  pts.push({ r: inner, y: H, n: 2, z: 1 })
  pts.push({ r: inner, y: H - 0.12, n: 2, z: 1 })
  return pts
}

/** İçki (maye) üçün profil: içəridə, verilmiş səviyyəyə qədər */
export function liquidProfile(profile: ProfilePoint[], level: number, wall = 0.045): ProfilePoint[] {
  const top = profile.reduce((m, p) => Math.max(m, p.y), 0)
  const y0 = Math.max(0.05, profile[0].y + 0.03) // dərin batıq varsa, maye onun üstündən başlayır
  const cut = y0 + (top - 0.15 - y0) * level
  const out: ProfilePoint[] = [{ r: 0, y: y0, n: profile[3].n, z: profile[3].z }]
  for (const p of profile.slice(2)) {
    if (p.y < y0) continue
    if (p.y > cut) break
    out.push({ ...p, r: Math.max(0.001, p.r - wall) })
  }
  const last = out[out.length - 1]
  out.push({ ...last, y: cut })
  out.push({ r: 0, y: cut, n: last.n, z: last.z })
  return out
}

export function profileTop(profile: ProfilePoint[]) {
  return profile.reduce((m, p) => Math.max(m, p.y), 0)
}

function mixRs(a: Float32Array | undefined, b: Float32Array | undefined, t: number) {
  if (!a && !b) return undefined
  if (!a || !b || a.length !== b.length) return t < 0.5 ? a : b
  const o = new Float32Array(a.length)
  for (let i = 0; i < a.length; i++) o[i] = lerp(a[i], b[i], t)
  return o
}

/** Verilmiş hündürlükdə profil radiusu (etiket və qapaq üçün) */
export function radiusAt(profile: ProfilePoint[], y: number) {
  for (let i = 1; i < profile.length; i++) {
    const a = profile[i - 1]
    const b = profile[i]
    if ((a.y <= y && b.y >= y) && b.y > a.y) {
      const t = (y - a.y) / (b.y - a.y)
      return { r: lerp(a.r, b.r, t), n: lerp(a.n, b.n, t), z: lerp(a.z, b.z, t), rs: mixRs(a.rs, b.rs, t) }
    }
  }
  return { r: profile[3].r, n: profile[3].n, z: profile[3].z, rs: profile[3].rs }
}

/** SVG siluet (şəkil yüklənmədikdə və xətt animasiyaları üçün) */
export function silhouettePath(spec: BottleSpec, w = 100, h = 200) {
  const all = buildProfile(spec, 48)
  const top = profileTop(all)
  const p = all.filter((q) => q.y <= top + 1e-6)
  const maxR = Math.max(...p.map((q) => q.r))
  const s = Math.min((h * 0.96) / top, (w * 0.46) / maxR)
  const cx = w / 2
  const base = h - (h - top * s) / 2
  const outline = p.slice(p[0].y > 0.05 ? 12 : 1, -2) // dib batığı siluetə daxil deyil
  const right = outline.map((q) => `${(cx + q.r * s).toFixed(1)} ${(base - q.y * s).toFixed(1)}`)
  const left = [...outline].reverse().map((q) => `${(cx - q.r * s).toFixed(1)} ${(base - q.y * s).toFixed(1)}`)
  return `M${cx} ${base}L${right.join('L')}L${left.join('L')}Z`
}
