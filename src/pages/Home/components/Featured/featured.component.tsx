import { useEffect, useRef } from 'react'
import useTranslation from '../../../../hooks/useTranslation'
import { useReveal } from '../../../../hooks/useReveal'
import { useApp } from '../../../../context/AppContext'
import ProductCard from '../../../../components/ProductCard/product-card.component'
import TransitionLink from '../../../../components/TransitionLink/transition-link.component'
import { Arrow } from '../../../../components/Icons/icons.component'
import { BEST_SELLERS } from '../../../../data/best-sellers'
import './featured.css'

/**
 * Ən çox satılanlar — sıra ilə: əvvəl 5 ən çox satılan (data/best-sellers.ts), sonra digər seçilmişlər.
 * Admin paneldə "featured" işarələnmiş butulkalar da bunlardan sonra əlavə olunur.
 */
const PICKS = [...BEST_SELLERS, 'hill', 'roll', 'gradus', 'crown', 'bordo']

/** Seçilmiş butulkalar — üfüqi lent (native scroll + snap, siçanla sürüşdürmək olur) */
export default function FeaturedComponent() {
  const t = useTranslation()
  const f = t.home.featured
  const ref = useRef<HTMLElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  useReveal(ref)
  const { bottles } = useApp()
  const picked = PICKS.map((s) => bottles.find((b) => b.slug === s)).filter(Boolean) as typeof bottles
  const marked = bottles.filter((b) => b.featured && !PICKS.includes(b.slug))
  const list = [...picked.slice(0, BEST_SELLERS.length), ...marked, ...picked.slice(BEST_SELLERS.length)].slice(0, 10)

  // siçanla "drag to scroll" (yalnız pointer: fine)
  useEffect(() => {
    const el = rail.current
    if (!el || !window.matchMedia('(pointer: fine)').matches) return
    let down = false, startX = 0, startLeft = 0, moved = false
    const dn = (e: PointerEvent) => { down = true; moved = false; startX = e.clientX; startLeft = el.scrollLeft }
    const mv = (e: PointerEvent) => {
      if (!down) return
      const dx = e.clientX - startX
      if (Math.abs(dx) > 4) { moved = true; el.classList.add('dragging') }
      el.scrollLeft = startLeft - dx
    }
    const up = () => { down = false; el.classList.remove('dragging') }
    const click = (e: MouseEvent) => { if (moved) { e.preventDefault(); e.stopPropagation() } }
    el.addEventListener('pointerdown', dn)
    window.addEventListener('pointermove', mv, { passive: true })
    window.addEventListener('pointerup', up)
    el.addEventListener('click', click, true)
    return () => {
      el.removeEventListener('pointerdown', dn)
      window.removeEventListener('pointermove', mv)
      window.removeEventListener('pointerup', up)
      el.removeEventListener('click', click, true)
    }
  }, [])

  return (
    <section className="featured paper" ref={ref} aria-label={f.title.replace('\n', ' ')}>
      <div className="wrap fe-head">
        <div>
          <p className="eyebrow eyebrow-ink" data-reveal>{f.eyebrow}</p>
          <h2 className="h-lg" data-split>{f.title}</h2>
        </div>
        <div className="fe-side" data-reveal>
          <p className="lead">{f.text}</p>
          <TransitionLink to="/mehsullar/butulkalar" className="btn btn-ink">{f.all}<Arrow /></TransitionLink>
        </div>
      </div>
      <div className="fe-rail" ref={rail} data-stagger>
        {list.map((b, i) => <div className="fe-item" key={b.id}><ProductCard bottle={b} rank={i + 1} priority={i < 3} /></div>)}
      </div>
    </section>
  )
}
