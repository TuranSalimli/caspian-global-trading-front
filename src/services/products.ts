import { bottles as fallbackBottles, slugify, type Bottle, type BottleShape, type Series } from '../data/products'

/**
 * Canlı məhsul siyahısı: caspianglobaltrading.com admin panelindən (public API).
 * Admin paneldə yeni butulka əlavə olunanda sayt onu avtomatik göstərir.
 * API cavab verməsə — data/products.ts-dəki ehtiyat siyahı istifadə olunur.
 */
export const API_BASE = 'https://caspian-vercel.vercel.app/api/public'

type ApiProduct = {
  id: number
  category: string
  name: string
  image: string
  volumes: string
  features: string
  visible?: boolean
  featured?: boolean
  displayOrder?: number
}

const num = (s: string | undefined) => {
  if (!s) return undefined
  const n = parseFloat(String(s).replace(',', '.'))
  return Number.isFinite(n) && n > 0 ? n : undefined
}

function seriesOf(category: string): Series | null {
  if (category === 'Butulka') return 'premium'
  if (category.startsWith('стандарт')) return 'standart'
  if (category === 'Bottle') return 'klassik'
  return null
}

/** API-dən gələn məhsulu bizim formata çevirir. Forma (3D üçün) ehtiyat siyahıdan götürülür, yoxdursa ölçülərdən təxmin edilir */
function mapProduct(p: ApiProduct, known: Map<number, Bottle>): Bottle | null {
  const series = seriesOf(p.category)
  if (!series || p.visible === false) return null
  const prev = known.get(p.id)
  let f: Record<string, string[]> = {}
  try { f = p.features ? JSON.parse(p.features) : {} } catch { f = {} }
  const caps = (f.capacity ?? []).map(num)
  const vols = p.volumes.split(',').map((v) => num(v)).filter(Boolean) as number[]
  const count = Math.max(caps.length, vols.length, f.height?.length ?? 0, 1)
  const variants = Array.from({ length: count }, (_, i) => ({
    capacity: caps[i] ?? (vols[i] ? (vols[i] < 20 ? vols[i] * 1000 : vols[i]) : 500),
    height: num(f.height?.[i]),
    weight: num(f.weight?.[i]),
    diameter: num(f.diameter?.[i]),
    neck: f.neck?.[i] || undefined,
    finish: f.collar?.[i] || undefined,
  }))
  if (prev && series === 'klassik') variants[0] = { ...prev.variants[0], ...variants[0], neck: prev.variants[0].neck, finish: prev.variants[0].finish }
  const v = variants.find((x) => x.height && x.diameter)
  const guess: BottleShape = v && v.height! / v.diameter! < 2.7 ? (v.height! < 120 ? 'jar' : 'whisky') : 'vodka'
  return {
    id: p.id,
    featured: !!p.featured,
    name: p.name,
    slug: prev?.slug ?? slugify(p.name),
    series,
    cat: 'spirits',
    has3d: true,
    image: p.image || prev?.image || '',
    shape: prev?.shape ?? guess,
    variants,
  }
}

export async function fetchBottles(signal?: AbortSignal): Promise<Bottle[]> {
  const res = await fetch(`${API_BASE}/products?limit=1000`, { signal })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = (await res.json()) as { products: ApiProduct[] }
  const known = new Map(fallbackBottles.map((b) => [b.id, b]))
  const list = data.products.map((p) => mapProduct(p, known)).filter((b): b is Bottle => !!b)
  if (list.length < 10) throw new Error('too few products')
  // təkrarlanan slug-lar unikal olsun
  const seen = new Set<string>()
  for (const b of list) {
    if (seen.has(b.slug)) b.slug = `${b.slug}-${b.id}`
    seen.add(b.slug)
  }
  return list
}
