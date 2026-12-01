import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { bottles as fallbackBottles, type Bottle } from '../data/products'
import { fetchBottles } from '../services/products'
import { heavyGate } from '../lib/intro'
import type { StudioConfig } from '../components/Bottle3D/presets'
import { useTransition } from './TransitionContext'

type AppState = {
  /** bütün məhsullar: əsas 90 model (canlı API / ehtiyat) + geniş kataloq */
  bottles: Bottle[]
  /** geniş kataloq yüklənib? (ayrıca chunk — ilk yükləməni yüngül saxlayır) */
  catalogReady: boolean
  live: boolean
  config: StudioConfig
  setConfig: (patch: Partial<StudioConfig>) => void
  resetConfig: () => void
  /** Kataloqdan Studioya keçid */
  openInStudio: (bottleId: number, capacity?: number) => void
  /** Mum rəngini seçib Studioya keçid */
  pickWax: (hex: string, name: string) => void
  /** Əlaqə formuna əlavə olunan konfiqurasiya / məhsul mətni */
  attachment: string
  requestQuote: (text: string) => void
  clearAttachment: () => void
}

export const DEFAULT_CONFIG: StudioConfig = {
  bottleId: 1696, // HILL
  capacity: 700,
  glass: 'extraflint',
  closure: 'camus',
  liquid: 'vodka',
  label: 'ivory',
  labelSize: 'long',
  customLabel: false,
  brand: 'CASPIAN',
  wax: '#8e1020',
  waxName: 'Nar qırmızısı · V046',
}

const Ctx = createContext<AppState | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [base, setBottles] = useState<Bottle[]>(fallbackBottles)
  const [extra, setExtra] = useState<Bottle[] | null>(null)
  const bottles = useMemo(() => (extra ? [...base, ...extra] : base), [base, extra])
  useEffect(() => {
    // intro loqosu yığılandan sonra (animasiyanı dondurmasın)
    heavyGate.then(() => import('../data/catalog')).then((m) => setExtra(m.catalogBottles)).catch(() => setExtra([]))
  }, [])
  const catalogReady = extra !== null
  const [live, setLive] = useState(false)
  const [config, setCfg] = useState<StudioConfig>(DEFAULT_CONFIG)
  const [attachment, setAttachment] = useState('')
  const { go } = useTransition()

  // Canlı kataloq (admin paneldən). Alınmasa ehtiyat siyahı qalır.
  useEffect(() => {
    const ac = new AbortController()
    fetchBottles(ac.signal)
      .then((list) => { setBottles(list); setLive(true) })
      .catch(() => { /* offline → ehtiyat siyahı */ })
    return () => ac.abort()
  }, [])

  const setConfig = useCallback((patch: Partial<StudioConfig>) => setCfg((c) => ({ ...c, ...patch })), [])
  const resetConfig = useCallback(() => setCfg(DEFAULT_CONFIG), [])

  const openInStudio = useCallback((bottleId: number, capacity?: number) => {
    const b = bottles.find((x) => x.id === bottleId)
    const cap = capacity ?? b?.variants.find((v) => v.capacity === 700)?.capacity ?? b?.variants[0]?.capacity ?? 500
    // şərab/şampan modelləri öz şüşə rəngi ilə, qapaqsız açılır (fotodakı kimi)
    setCfg((c) => ({ ...c, bottleId, capacity: cap, ...(b?.glass ? { glass: b.glass, closure: 'none' as const, liquid: 'wine' as const } : {}) }))
    go(`/studio${b ? `?model=${b.slug}` : ''}`)
  }, [bottles, go])

  const pickWax = useCallback((hex: string, name: string) => {
    setCfg((c) => ({ ...c, wax: hex, waxName: name, closure: c.closure === 'none' ? 'camus' : c.closure }))
    go('/studio')
  }, [go])

  const requestQuote = useCallback((text: string) => {
    setAttachment(text)
    go('/elaqe')
  }, [go])
  const clearAttachment = useCallback(() => setAttachment(''), [])

  const value = useMemo(
    () => ({ bottles, catalogReady, live, config, setConfig, resetConfig, openInStudio, pickWax, attachment, requestQuote, clearAttachment }),
    [bottles, catalogReady, live, config, setConfig, resetConfig, openInStudio, pickWax, attachment, requestQuote, clearAttachment],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useApp must be used inside AppProvider')
  return c
}
