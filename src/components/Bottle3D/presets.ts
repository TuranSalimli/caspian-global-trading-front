// 3D konfiqurator üçün hazır seçimlər

export type GlassKey = 'flint' | 'extraflint' | 'green' | 'olive' | 'amber' | 'cobalt' | 'smoke' | 'frost'
export type ClosureKey = 'camus' | 'camusWood' | 'screw' | 'guala' | 'none'
export type LiquidKey = 'none' | 'vodka' | 'cognac' | 'wine' | 'gin'
export type LabelKey = 'ivory' | 'noir' | 'navy' | 'none'

export const GLASS: Record<GlassKey, { name: string; color: string; roughness: number; attenuation: string; distance: number; swatch: string }> = {
  flint: { name: 'Flint (şəffaf)', color: '#ffffff', roughness: 0.02, attenuation: '#e9f4ff', distance: 2.4, swatch: 'linear-gradient(135deg,#ffffff,#d8e7f3)' },
  extraflint: { name: 'Ekstra-flint', color: '#ffffff', roughness: 0, attenuation: '#ffffff', distance: 8, swatch: 'linear-gradient(135deg,#ffffff,#f3f8fb)' },
  green: { name: 'Yaşıl', color: '#b4f0a0', roughness: 0.02, attenuation: '#2a9a34', distance: 1.4, swatch: 'linear-gradient(135deg,#8fe07a,#1c7a26)' },
  olive: { name: 'Zeytun yaşılı', color: '#b6dca6', roughness: 0.02, attenuation: '#4a7a36', distance: 1.1, swatch: 'linear-gradient(135deg,#7cb26c,#1f4a1c)' },
  amber: { name: 'Kəhrəba', color: '#ffc58a', roughness: 0.02, attenuation: '#a2541a', distance: 0.9, swatch: 'linear-gradient(135deg,#e2a05c,#6b2f08)' },
  cobalt: { name: 'Kobalt', color: '#9cb8ff', roughness: 0.02, attenuation: '#1f44b8', distance: 0.8, swatch: 'linear-gradient(135deg,#6f8fff,#122a86)' },
  smoke: { name: 'Füme', color: '#b9bec6', roughness: 0.03, attenuation: '#2a3038', distance: 0.8, swatch: 'linear-gradient(135deg,#8a9099,#1b1f25)' },
  frost: { name: 'Mat (frost)', color: '#ffffff', roughness: 0.32, attenuation: '#f1f7fb', distance: 3, swatch: 'linear-gradient(135deg,#f4f7f9,#c9d6df)' },
}

export const CLOSURE: Record<ClosureKey, { name: string; short: string; color: string; metal: number; rough: number }> = {
  camus: { name: 'Camus T-tıxac (qara)', short: 'Camus qara', color: '#16181b', metal: 0.1, rough: 0.45 },
  camusWood: { name: 'Camus T-tıxac (taxta)', short: 'Camus taxta', color: '#8a5a33', metal: 0, rough: 0.7 },
  screw: { name: 'Alüminium vint qapaq', short: 'Vint qapaq', color: '#c9ced4', metal: 1, rough: 0.28 },
  guala: { name: '«Guala» dozatorlu qapaq', short: 'Guala', color: '#c9a24a', metal: 1, rough: 0.22 },
  none: { name: 'Qapaqsız', short: 'Yoxdur', color: '#000', metal: 0, rough: 1 },
}

export const LIQUID: Record<LiquidKey, { name: string; color: string; opacity: number }> = {
  none: { name: 'Boş', color: '#fff', opacity: 0 },
  vodka: { name: 'Araq', color: '#eaf6ff', opacity: 0.05 },
  cognac: { name: 'Konyak', color: '#a4520f', opacity: 0.88 },
  wine: { name: 'Şərab', color: '#5c0b1d', opacity: 0.93 },
  gin: { name: 'Cin', color: '#cfe8d8', opacity: 0.3 },
}

export const LABEL: Record<LabelKey, { name: string; bg: string; ink: string; accent: string }> = {
  ivory: { name: 'Fil sümüyü', bg: '#f3eee4', ink: '#10202e', accent: '#b08a46' },
  noir: { name: 'Qara', bg: '#0d0f12', ink: '#f2efe8', accent: '#c9a24a' },
  navy: { name: 'Xəzər göyü', bg: '#03304d', ink: '#eef6fb', accent: '#7bc4f1' },
  none: { name: 'Etiketsiz', bg: '', ink: '', accent: '' },
}

export type StudioConfig = {
  bottleId: number
  capacity: number
  glass: GlassKey
  closure: ClosureKey
  liquid: LiquidKey
  label: LabelKey
  /** etiket ölçüsü: uzun (böyük) və ya qısa (əvvəlki) */
  labelSize?: 'long' | 'short'
  /** «Öz dizaynım» — istifadəçinin çəkdiyi etiket */
  customLabel?: boolean
  brand: string
  wax: string | null
  waxName?: string
}
