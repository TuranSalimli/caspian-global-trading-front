import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { gsap, useGSAP, MOTION_OK, ScrollTrigger } from '../../../../lib/gsap'
import useTranslation from '../../../../hooks/useTranslation'
import { useApp } from '../../../../context/AppContext'
import { bestRank } from '../../../../data/best-sellers'
import { bottleName, CATEGORIES, closures, labels, waxColors, type Category, type Series } from '../../../../data/products'
import { catalogClosures } from '../../../../data/catalog'
import { useLang } from '../../../../context/LanguageContext'
import { tx } from '../../../../i18n/current'
import { withLang } from '../../../../i18n/path'
import { Arrow, Cube, Search } from '../../../../components/Icons/icons.component'
import ProductCard from '../../../../components/ProductCard/product-card.component'
import './catalog.css'

export type Tab = 'bottles' | 'closures' | 'labels' | 'wax'
type Sort = 'default' | 'name' | 'volume' | 'volumeDesc' | 'height'
const PAGE = 16
const allClosures = [...closures, ...catalogClosures]

/** URL ↔ kateqoriya */
// eslint-disable-next-line react-refresh/only-export-components
export const TAB_SLUG: Record<Tab, string> = { bottles: 'butulkalar', closures: 'qapaqlar', labels: 'etiketler', wax: 'vosk' }
// eslint-disable-next-line react-refresh/only-export-components
export const slugToTab = (s?: string): Tab => (s === 'mohur-mumu' ? 'wax' : (Object.keys(TAB_SLUG) as Tab[]).find((k) => TAB_SLUG[k] === s) ?? 'bottles') // köhnə link də işləyir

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

  const lang = useLang().lang
  const series = params.get('seriya') as Series | null
  const kat = (params.get('kat') as Category | null) ?? 'all'
  const vol = params.get('hecm') ? Number(params.get('hecm')) : null
  const only3d = params.get('3d') === '1'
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

  // kateqoriyalar (yalnız məhsulu olanlar) və sayları
  const catCounts = useMemo(() => {
    const m = new Map<Category, number>()
    bottles.forEach((b) => m.set(b.cat, (m.get(b.cat) ?? 0) + 1))
    return m
  }, [bottles])
  const cats = CATEGORIES.filter((k) => catCounts.get(k))
  const volumes = useMemo(() => Array.from(new Set(bottles.flatMap((b) => b.variants.map((v) => v.capacity)).filter(Boolean))).sort((a, b) => a - b), [bottles])

  const filtered = useMemo(() => {
    const qq = dq.trim().toLowerCase()
    let list = bottles.filter((b) =>
      (kat === 'all' || b.cat === kat) &&
      (!series || b.series === series) &&
      (!only3d || b.has3d) &&
      (!vol || b.variants.some((v) => v.capacity === vol)) &&
      (!qq || bottleName(b).toLowerCase().includes(qq) || b.name.toLowerCase().includes(qq) || b.slug.includes(qq) || (b.code ?? '').toLowerCase().includes(qq)))
    const maxOf = (b: typeof list[number], k: 'height' | 'capacity') => Math.max(...b.variants.map((v) => v[k] ?? 0))
    const minCap = (b: typeof list[number]) => Math.min(...b.variants.map((v) => v.capacity || 1e9))
    // ən çox satılan 5 məhsul həmişə əvvəldə, sonra kateqoriya sırası
    if (sort === 'default') list = [...list].sort((a, b) => bestRank(a.slug) - bestRank(b.slug) || CATEGORIES.indexOf(a.cat) - CATEGORIES.indexOf(b.cat))
    if (sort === 'name') list = [...list].sort((a, b) => bottleName(a).localeCompare(bottleName(b), lang))
    if (sort === 'height') list = [...list].sort((a, b) => maxOf(b, 'height') - maxOf(a, 'height'))
    if (sort === 'volume') list = [...list].sort((a, b) => minCap(a) - minCap(b))
    if (sort === 'volumeDesc') list = [...list].sort((a, b) => maxOf(b, 'capacity') - maxOf(a, 'capacity'))
    return list
  }, [bottles, kat, series, only3d, vol, dq, sort, lang])

  const counts: Record<Tab, number> = { bottles: bottles.length, closures: allClosures.length, labels: labels.length, wax: waxColors.length }
  const filterKey = `${tab}|${kat}|${series}|${only3d}|${vol}|${dq}|${sort}`

  // filtr/kateqoriya dəyişəndə yalnız görünən kartlar dalğa ilə gəlir (maks. 12 element animasiya olunur)
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const items = gsap.utils.toArray<HTMLElement>('.cat-anim > *').slice(0, 12)
      gsap.fromTo(items, { y: 36, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, ease: 'expo.out', stagger: 0.04, overwrite: true, clearProps: 'transform,opacity,visibility' })
    })
    ScrollTrigger.refresh()
  }, { scope: ref, dependencies: [filterKey] })

  // mobildə seçilmiş kateqoriya lentdə görünsün
  useEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>('.cat-cat[aria-pressed="true"]')
    const row = el?.parentElement
    if (el && row && row.scrollWidth > row.clientWidth) row.scrollTo({ left: row.scrollLeft + el.getBoundingClientRect().left - row.getBoundingClientRect().left - 20, behavior: 'smooth' })
  }, [kat])

  const resetFilters = () => { setQ(''); setParams(new URLSearchParams(), { replace: true, preventScrollReset: true }) }
  const goTab = (k: Tab) => { setLimit(PAGE); navigate(withLang(`/mehsullar/${TAB_SLUG[k]}`, lang), { preventScrollReset: true }) }
  const catBtn = (k: Category | 'all') => (
    <button key={k} type="button" className="cat-cat" aria-pressed={kat === k} onClick={() => setParam('kat', k === 'all' ? null : k)}>
      <span>{t.cats[k]}</span><small>{k === 'all' ? bottles.length : catCounts.get(k)}</small>
    </button>
  )

  return (
    <section className="catalog paper" ref={ref}>
      <div className="wrap">
        <div className="cat-tabs" role="tablist">
          {(Object.keys(c.tabs) as Tab[]).map((k) => (
            <a key={k} href={withLang(`/mehsullar/${TAB_SLUG[k]}`, lang)} role="tab" aria-selected={tab === k}
              onClick={(e) => { e.preventDefault(); goTab(k) }}>
              {c.tabs[k]}<sup>{counts[k]}</sup>
            </a>
          ))}
        </div>

        {tab === 'bottles' && (
          <div className="cat-layout">
            {/* kateqoriyalar — desktopda sol panel, mobildə üfüqi lent */}
            <aside className="cat-side" aria-label={c.categories}>
              <p className="cat-side-t">{c.categories}</p>
              <div className="cat-cats">
                {catBtn('all')}
                {cats.map(catBtn)}
              </div>
            </aside>

            <div className="cat-main">
              <div className="cat-filters">
                <label className="cat-search">
                  <Search size={17} />
                  <input value={q} onChange={(e) => { setQ(e.target.value); setLimit(PAGE) }} onBlur={() => setParam('q', q.trim())} placeholder={c.search} aria-label={c.search} />
                </label>
                <select className="cat-sort" value={vol ?? ''} onChange={(e) => setParam('hecm', e.target.value || null)} aria-label={c.volume}>
                  <option value="">{c.allVolumes}</option>
                  {volumes.map((v) => <option key={v} value={v}>{v} {lang === 'ru' ? 'мл' : 'ml'}</option>)}
                </select>
                <select className="cat-sort" value={sort} onChange={(e) => setParam('sira', e.target.value === 'default' ? null : e.target.value)} aria-label={c.sortLabel}>
                  {(Object.keys(c.sort) as Sort[]).map((k) => <option key={k} value={k}>{c.sort[k]}</option>)}
                </select>
                <button type="button" className="chip cat-3d" aria-pressed={only3d} onClick={() => setParam('3d', only3d ? null : '1')}><Cube size={15} />{c.only3d}</button>
              </div>
              <p className="cat-count">
                <b>{filtered.length}</b> {c.found}
                {series && t.series[series] && <button type="button" className="cat-tag" onClick={() => setParam('seriya', null)}>{t.series[series].title} ×</button>}
              </p>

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
                  <button type="button" className="btn btn-ink btn-lg" onClick={() => setLimit((l) => l + PAGE * 2)}>
                    {t.common.showMore} <small>({filtered.length - limit})</small>
                  </button>
                </div>
              )}
              <p className="cat-note">{c.note}</p>
            </div>
          </div>
        )}

        {(tab === 'closures' || tab === 'labels') && (
          <div className="cat-grid cat-simple cat-anim" key={filterKey}>
            {(tab === 'closures' ? allClosures : labels).map((p) => (
              <article key={p.id} className="sp-card">
                <div className={`sp-img${p.cover ? ' sp-cover' : ''}`}>{p.image
                  ? <img src={p.image} alt={tx(p.name, lang)} width={400} height={300} loading="lazy" decoding="async" referrerPolicy="no-referrer"
                      onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.parentElement?.classList.add('sp-empty') }} />
                  : null}
                  <svg className="sp-ph" viewBox="0 0 48 48" aria-hidden="true"><path d="M14 10h20v8H14zM12 18h24l-2 6H14zM16 24h16v14a4 4 0 0 1-4 4h-8a4 4 0 0 1-4-4z" /></svg>
                </div>
                <div className="sp-body">
                  {p.tag && <span className="sp-tag">{p.tag}</span>}
                  <h3>{tx(p.name, lang)}</h3>
                  {p.text && <p>{tx(p.text, lang)}</p>}
                  {p.specs && (
                    <dl className="sp-specs">
                      {p.specs.map((x, i) => <div key={i}><dt>{tx(x.l, lang)}</dt><dd>{tx(x.v, lang)}</dd></div>)}
                    </dl>
                  )}
                  <button type="button" className="sp-link" onClick={() => requestQuote(`${c.item}: ${tx(p.name, lang)} (${c.tabs[tab]})`)}>{t.common.quote}<Arrow size={16} /></button>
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
                <button key={w.id} type="button" className="wax" onClick={() => pickWax(w.hex, `${tx(w.name, 'az')} · ${w.code}`)}>
                  <span className={`wax-drop${w.pearl ? ' pearl' : ''}`} style={{ ['--c' as string]: w.hex }}>
                    <img src={w.image} alt="" width={62} height={62} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.style.display = 'none' }} />
                  </span>
                  <b>{tx(w.name, lang)}</b>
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
