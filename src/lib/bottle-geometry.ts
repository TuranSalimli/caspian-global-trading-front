import * as THREE from 'three'
import type { ProfilePoint } from './bottle-profile'

export * from './bottle-profile'

/** Superellips nöqtəsi */
function se(theta: number, n: number) {
  const c = Math.cos(theta)
  const s = Math.sin(theta)
  const e = 2 / n
  return [Math.sign(c) * Math.abs(c) ** e, Math.sign(s) * Math.abs(s) ** e]
}

/** bucaq əmsalının dövri xətti interpolyasiyası */
export function rsAt(rs: Float32Array, th: number) {
  const n = rs.length
  const x = ((th / (Math.PI * 2)) * n % n + n) % n
  const i = Math.floor(x)
  const f = x - i
  return rs[i] * (1 - f) + rs[(i + 1) % n] * f
}

export function latheSuper(profile: ProfilePoint[], segments = 96, scale = 1, thetaStart = 0, thetaLength = Math.PI * 2) {
  const rows = profile.length
  const cols = segments + 1
  const pos = new Float32Array(rows * cols * 3)
  const uv = new Float32Array(rows * cols * 2)
  // uzunluq üzrə v koordinatı
  let total = 0
  const acc = [0]
  for (let i = 1; i < rows; i++) {
    total += Math.hypot(profile[i].r - profile[i - 1].r, profile[i].y - profile[i - 1].y)
    acc.push(total)
  }
  const arc = new Float32Array(cols)
  for (let i = 0; i < rows; i++) {
    const p = profile[i]
    for (let j = 0; j < cols; j++) {
      const th = thetaStart + (j / segments) * thetaLength
      const [cx, cz] = se(th, p.n)
      const k = (i * cols + j) * 3
      const m = p.rs ? rsAt(p.rs, th) : 1
      pos[k] = cx * p.r * m * scale
      pos[k + 1] = p.y
      pos[k + 2] = cz * p.r * p.z * m * scale
      // u — kəsik boyunca qövs uzunluğu (kvadrat formalarda etiket dartılmasın)
      arc[j] = j === 0 ? 0 : arc[j - 1] + Math.hypot(pos[k] - pos[k - 3], pos[k + 2] - pos[k - 1])
      uv[(i * cols + j) * 2 + 1] = acc[i] / total
    }
    const len = arc[cols - 1] || 1
    for (let j = 0; j < cols; j++) uv[(i * cols + j) * 2] = arc[j] / len
  }
  const idx: number[] = []
  for (let i = 0; i < rows - 1; i++) {
    for (let j = 0; j < segments; j++) {
      const a = i * cols + j
      const b = a + cols
      idx.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  if (thetaLength < Math.PI * 2 - 1e-6) return g
  // tikiş boyunca normalları birləşdir (j=0 və j=segments eyni nöqtədir)
  const nrm = g.getAttribute('normal') as THREE.BufferAttribute
  for (let i = 0; i < rows; i++) {
    const a = i * cols
    const b = a + segments
    const nx = (nrm.getX(a) + nrm.getX(b)) / 2
    const ny = (nrm.getY(a) + nrm.getY(b)) / 2
    const nz = (nrm.getZ(a) + nrm.getZ(b)) / 2
    nrm.setXYZ(a, nx, ny, nz)
    nrm.setXYZ(b, nx, ny, nz)
  }
  nrm.needsUpdate = true
  return g
}

