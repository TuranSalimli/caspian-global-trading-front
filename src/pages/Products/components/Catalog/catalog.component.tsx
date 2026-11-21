import { useDeferredValue, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { gsap, useGSAP, MOTION_OK, ScrollTrigger } from '../../../../lib/gsap'
import useTranslation from '../../../../hooks/useTranslation'
import { useApp } from '../../../../context/AppContext'
import { closures, formatVolume, labels, SERIES, waxColors, type Series } from '../../../../data/products'
import { Arrow, Search } from '../../../../components/Icons/icons.component'
import ProductCard from '../../../../components/ProductCard/product-card.component'
import './catalog.css'

export type Tab = 'bottles' | 'closures' | 'labels' | 'wax'
type Sort = 'default' | 'height' | 'volume'
const PAGE = 12
const VOLUME_FILTERS = [100, 250, 350, 500, 700, 750, 1000]

/** URL ↔ kateqoriya */
// eslint-disable-next-line react-refresh/only-export-components
export const TAB_SLUG: Record<Tab, string> = { bottles: 'butulkalar', closures: 'qapaqlar', labels: 'etiketler', wax: 'mohur-mumu' }
// eslint-disable-next-line react-refresh/only-export-components
export const slugToTab = (s?: string): Tab => (Object.keys(TAB_SLUG) as Tab[]).find((k) => TAB_SLUG[k] === s) ?? 'bottles'

/**
 * Kataloq. Kateqoriya URL-dədir (/mehsullar/qapaqlar), filtrlər query-dədir (?seriya=premium&hecm=700)
 * — linki paylaşmaq olur, geri düyməsi işləyir. Kateqoriya dəyişəndə pərdə yox, yerində animasiya.
 */
export default function CatalogComponent({ tab }: { tab: Tab }) {
  const t = useTranslation()
  const c = t.catalog
  const ref = useRef<HTMLElement>(null)
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const { bottles, pickWax, requestQuote } = useApp()

  const series = (params.get('seriya') as Series | null) ?? 'all'
  const vol = params.get('hecm') ? Number(params.get('hecm')) : null
  const sort = (params.get('sira') as Sort | null) ?? 'default'
  const [q, setQ] = useState(params.get('q') ?? '')
  const dq = useDeferredValue(q)
  const [limit, setLimit] = useState(PAGE)

  const setParam = (k: string, v: string | null) => {
    const next = new URLSearchParams(params)
    if (v === null || v === '') next.delete(k)
    else next.set(k, v)
    setParams(next, { replace: true, preventScrollReset: true })
    setLimit(PAGE)
  }

  const filtered = useMemo(() => {
    const qq = dq.trim().toLowerCase()
    let list = bottles.filter((b) =>
      (series === 'all' || b.series === series) &&
      (!vol || b.variants.some((v) => v.capacity === vol)) &&
      (!qq || b.name.toLowerCase().includes(qq) || b.slug.includes(qq)))
    const maxOf = (b: typeof list[number], k: 'height' | 'capacity') => Math.max(...b.variants.map((v) => v[k] ?? 0))
    if (sort === 'height') list = [...list].sort((a, b) => maxOf(b, 'height') - maxOf(a, 'height'))
    if (sort === 'volume') list = [...list].sort((a, b) => maxOf(b, 'capacity') - maxOf(a, 'capacity'))
    return list
  }, [bottles, series, vol, dq, sort])

  const counts: Record<Tab, number> = { bottles: bottles.length, closures: closures.length, labels: labels.length, wax: waxColors.length }
  const filterKey = `${tab}|${series}|${vol}|${dq}|${sort}`

  // filtr/kateqoriya dəyişəndə yalnız görünən kartlar dalğa ilə gəlir (maks. 12 element animasiya olunur)
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const items = gsap.utils.toArray<HTMLElement>('.cat-anim > *').slice(0, 12)
      gsap.fromTo(items, { y: 36, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, ease: 'expo.out', stagger: 0.04, overwrite: true, clearProps: 'transform,opacity,visibility' })
    })
    ScrollTrigger.refresh()
  }, { scope: ref, dependencies: [filterKey] })

  const resetFilters = () => { setQ(''); setParams(new URLSearchParams(), { replace: true, preventScrollReset: true }) }
  const goTab = (k: Tab) => { setLimit(PAGE); navigate(`/mehsullar/${TAB_SLUG[k]}`, { preventScrollReset: true }) }

  return (
    <section className="catalog paper" ref={ref}>
      <div className="wrap">
        <div className="cat-tabs" role="tablist">
          {(Object.keys(c.tabs) as Tab[]).map((k) => (
            <a key={k} href={`/mehsullar/${TAB_SLUG[k]}`} role="tab" aria-selected={tab === k}
              onClick={(e) => { e.preventDefault(); goTab(k) }}>
              {c.tabs[k]}<sup>{counts[k]}</sup>
            </a>
          ))}
        </div>

        {tab === 'bottles' && (
          <>
            <div className="cat-filters">
              <label className="cat-search">
                <Search size={17} />
                <input value={q} onChange={(e) => { setQ(e.target.value); setLimit(PAGE) }} onBlur={() => setParam('q', q.trim())} placeholder={c.search} aria-label={c.search} />
              </label>
              <div className="cat-chips" aria-label={c.series}>
                <button type="button" className="chip" aria-pressed={series === 'all'} onClick={() => setParam('seriya', null)}>{t.common.all}</button>
                {(Object.keys(SERIES) as Series[]).map((s) => (
                  <button key={s} type="button" className="chip" aria-pressed={series === s} onClick={() => setParam('seriya', s)}>{SERIES[s].title}</button>
                ))}
              </div>
              <div className="cat-chips" aria-label={c.volume}>
                {VOLUME_FILTERS.map((v) => (
                  <button key={v} type="button" className="chip chip-sm" aria-pressed={vol === v} onClick={() => setParam('hecm', vol === v ? null : String(v))}>{formatVolume(v)}</button>
                ))}
              </div>
              <select className="cat-sort" value={sort} onChange={(e) => setParam('sira', e.target.value === 'default' ? null : e.target.value)} aria-label="Sıralama">
                {(Object.keys(c.sort) as Sort[]).map((k) => <option key={k} value={k}>{c.sort[k]}</option>)}
              </select>
            </div>
            <p className="cat-count"><b>{filtered.length}</b> {c.found}{series !== 'all' && SERIES[series] && <> · {SERIES[series].text}</>}</p>

            {filtered.length ? (
              <div className="cat-grid cat-anim" key={filterKey}>
                {filtered.slice(0, limit).map((b, i) => <ProductCard key={b.id} bottle={b} priority={i < 4} />)}
              </div>
            ) : (
              <div className="cat-empty">
                <p>{c.empty}</p>
                <button type="button" className="btn btn-line" onClick={resetFilters}>{c.reset}</button>
              </div>
            )}
            {filtered.length > limit && (
              <div className="cat-more">
                <button type="button" className="btn btn-ink btn-lg" onClick={() => setLimit((l) => l + PAGE)}>
                  {t.common.showMore} <small>({filtered.length - limit})</small>
                </button>
              </div>
            )}
          </>
        )}

        {(tab === 'closures' || tab === 'labels') && (
          <div className="cat-grid cat-simple cat-anim" key={filterKey}>
            {(tab === 'closures' ? closures : labels).map((p) => (
              <article key={p.id} className="sp-card">
                <div className="sp-img"><img src={p.image} alt={p.name} width={400} height={300} loading="lazy" decoding="async" referrerPolicy="no-referrer" /></div>
                <div className="sp-body">
                  {p.tag && <span className="sp-tag">{p.tag}</span>}
                  <h3>{p.name}</h3>
                  {p.text && <p>{p.text}</p>}
                  <button type="button" className="sp-link" onClick={() => requestQuote(`Məhsul: ${p.name} (${c.tabs[tab]})`)}>{t.common.quote}<Arrow size={16} /></button>
                </div>
              </article>
            ))}
          </div>
        )}

        {tab === 'wax' && (
          <>
            <p className="cat-waxtext">{c.waxText}</p>
            <div className="wax-grid cat-anim" key={filterKey}>
              {waxColors.map((w) => (
                <button key={w.id} type="button" className="wax" onClick={() => pickWax(w.hex, `${w.name} · ${w.code}`)}>
                  <span className={`wax-drop${w.pearl ? ' pearl' : ''}`} style={{ ['--c' as string]: w.hex }}>
                    <img src={w.image} alt="" width={62} height={62} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.style.display = 'none' }} />
                  </span>
                  <b>{w.name}</b>
                  <small>{w.code}{w.pearl && ` · ${c.pearl}`}</small>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
