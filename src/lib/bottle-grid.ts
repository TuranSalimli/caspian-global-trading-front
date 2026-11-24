/**
 * İstehsalçının real 3D modelindən (STL) çıxarılmış forma şəbəkəsi: K hündürlük × A bucaq radiusları.
 * public/models/<id>.json — { k, a, h (mm), rmax (mm), d: base64 uint8 (r / rmax · 255) }.
 * Bu şəbəkə ilə butulka fotodan yox, birbaşa zavod modelindən — asimmetrik detallar (batıqlar, üzlər) daxil — qurulur.
 */
export type ShapeGrid = { k: number; a: number; h: number; rmax: number; r: Float32Array }

/** STL modeli olan butulkalar (heliosglass) */
export const MODEL_IDS = new Set([
  1696, 1698, 1699, 1700, 1701, 1702, 1703, 1704, 1705, 1706, 1707, 1709, 1710, 1711, 1713, 1714,
  1715, 1716, 1717, 1718, 1719, 1720, 1721, 1723, 1724, 1725, 1726, 1729, 1731, 1735, 1736,
])

const cache = new Map<number, ShapeGrid>()
const pending = new Map<number, Promise<ShapeGrid | null>>()

export const gridOf = (id?: number) => (id == null ? undefined : cache.get(id))

export function loadGrid(id?: number): Promise<ShapeGrid | null> {
  if (id == null || !MODEL_IDS.has(id)) return Promise.resolve(null)
  const hit = cache.get(id)
  if (hit) return Promise.resolve(hit)
  let p = pending.get(id)
  if (!p) {
    p = fetch(`${import.meta.env.BASE_URL}models/${id}.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { k: number; a: number; h: number; rmax: number; d: string } | null) => {
        if (!j) return null
        const bin = atob(j.d)
        const r = new Float32Array(bin.length)
        for (let i = 0; i < bin.length; i++) r[i] = (bin.charCodeAt(i) / 255) * j.rmax
        const g = { k: j.k, a: j.a, h: j.h, rmax: j.rmax, r }
        cache.set(id, g)
        return g
      })
      .catch(() => null)
    pending.set(id, p)
  }
  return p
}
