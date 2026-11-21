import { lazy, Suspense, useMemo, useRef, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { gsap, useGSAP, MOTION_OK } from '../../lib/gsap'
import { pageEnter } from '../../lib/intro'
import { hasWebGL } from '../../lib/webgl'
import { usePage } from '../../hooks/usePage'
import { useReveal } from '../../hooks/useReveal'
import useTranslation from '../../hooks/useTranslation'
import { useApp } from '../../context/AppContext'
import { formatVolume, SERIES, type Bottle, type BottleVariant } from '../../data/products'
import { silhouettePath, specFor } from '../../lib/bottle-profile'
import type { ClosureKey } from '../../components/Bottle3D/presets'
import TransitionLink from '../../components/TransitionLink/transition-link.component'
import ProductCard from '../../components/ProductCard/product-card.component'
import CtaBand from '../../components/CtaBand/cta-band.component'
import { Arrow, Check, Cube, Drag } from '../../components/Icons/icons.component'
import NotFoundPage from '../NotFound/not-found.page'
import './product.css'

const ProductViewer = lazy(() => import('./components/ProductViewer/product-viewer.component'))

function closureFor(v: BottleVariant, b: Bottle): ClosureKey {
  const f = (v.finish ?? '').toLowerCase()
  if (f.includes('camus') || f.includes('ş')) return 'camus'
  if (f.includes('gpi') || f.includes('vint') || f.includes('(b)')) return 'screw'
  return b.series === 'premium' ? 'camus' : 'screw'
}

export default function ProductPage() {
  const { slug } = useParams()
  const { bottles } = useApp()
  const bottle = bottles.find((b) => b.slug === slug)
  if (!bottle) return <NotFoundPage />
  return <ProductView key={bottle.id} bottle={bottle} />
}

function ProductView({ bottle }: { bottle: Bottle }) {
  const t = useTranslation()
  const p = t.product
  const c = t.catalog
  const ref = useRef<HTMLDivElement>(null)
  const [params] = useSearchParams()
  const { bottles, openInStudio, requestQuote } = useApp()
  const [webgl] = useState(() => hasWebGL())
  const [view, setView] = useState<'3d' | 'photo'>(() => (webgl && params.get('view') !== 'photo' ? '3d' : 'photo'))
  const [vi, setVi] = useState(() => Math.max(0, bottle.variants.findIndex((v) => v.capacity === 700)))
  const [imgOk, setImgOk] = useState(!!bottle.image)
  const v = bottle.variants[vi] ?? bottle.variants[0]
  // fotodan çıxarılmış real kontur + real ölçülər
  const spec = useMemo(() => specFor(bottle, v), [bottle, v])
  const est = spec.estimated
  const dims = { height: spec.height, diameter: spec.diameter }
  const cols = (['height', 'weight', 'diameter', 'neck', 'finish'] as const).filter((k) => bottle.variants.some((x) => x[k]))
  const related = bottles.filter((b) => b.series === bottle.series && b.id !== bottle.id).slice(0, 4)
  const series = SERIES[bottle.series]
  usePage(`${bottle.name} — ${series.title}`, `${bottle.name}: ${bottle.variants.map((x) => formatVolume(x.capacity)).join(', ')} şüşə butulka. ${series.text}`)
  useReveal(ref)

  const facts = [
    { k: c.table.height, v: v.height ? `${v.height}` : `≈${Math.round(dims.height)}`, u: 'mm' },
    { k: c.table.diameter, v: v.diameter ? `${v.diameter}` : `≈${Math.round(dims.diameter)}`, u: 'mm' },
    ...(v.weight ? [{ k: c.table.weight, v: `${v.weight}`, u: 'q' }] : []),
    ...(v.neck ? [{ k: c.table.neck, v: v.neck, u: 'mm' }] : []),
    ...(v.finish ? [{ k: c.table.finish, v: v.finish, u: '' }] : []),
  ]

  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
      tl.from('.pd-title', { yPercent: 40, autoAlpha: 0, duration: 1.1 })
        .from('.pd-in > *:not(.pd-title)', { y: 26, autoAlpha: 0, duration: 0.9, stagger: 0.06 }, 0.1)
        .from('.pd-view', { clipPath: 'inset(12% 8% 12% 8% round 32px)', autoAlpha: 0, duration: 1.3 }, 0)
      let cancelled = false
      pageEnter().then(() => { if (!cancelled) tl.play() })
      return () => { cancelled = true }
    })
  }, { scope: ref })

  // həcm dəyişəndə rəqəm kartları yüngülcə "yenilənir"
  useGSAP(() => {
    gsap.fromTo('.pd-fact b', { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.6, ease: 'expo.out', stagger: 0.04 })
  }, { scope: ref, dependencies: [vi], revertOnUpdate: false })

  const silhouette = silhouettePath(spec, 100, 220)

  return (
    <div ref={ref}>
      <section className="pd">
        <div className="wrap pd-grid">
          <div className="pd-view">
            <div className="pd-switch" role="tablist">
              {webgl && <button type="button" role="tab" aria-selected={view === '3d'} onClick={() => setView('3d')}><Cube size={15} />{p.model3d}</button>}
              <button type="button" role="tab" aria-selected={view === 'photo'} onClick={() => setView('photo')}>{p.photo}</button>
            </div>
            {view === '3d' ? (
              <>
                <svg className="pd-sil" viewBox="0 0 100 220" aria-hidden="true"><path d={silhouette} /></svg>
                <Suspense fallback={null}>
                  <ProductViewer spec={spec} closure={closureFor(v, bottle)} label={`${bottle.name} 3D`} />
                </Suspense>
                <p className="pd-hint"><Drag size={15} />{t.studio.hint}</p>
              </>
            ) : imgOk ? (
              <img className="pd-photo" src={bottle.image} alt={bottle.name} referrerPolicy="no-referrer" onError={() => setImgOk(false)} />
            ) : (
              <svg className="pd-sil pd-sil-static" viewBox="0 0 100 220" aria-hidden="true"><path d={silhouette} /></svg>
            )}
          </div>

          <div className="pd-in">
            <nav className="pd-crumbs" aria-label="Breadcrumb">
              <TransitionLink to="/mehsullar">{t.pages.products.title}</TransitionLink>
              <TransitionLink to="/mehsullar/butulkalar">{c.tabs.bottles}</TransitionLink>
              <b>{bottle.name}</b>
            </nav>
            <span className="pd-series">{series.title}</span>
            <h1 className="pd-title">{bottle.name}</h1>
            <p className="pd-text">{series.text}</p>

            <div className="pd-vols" role="radiogroup" aria-label={p.volume}>
              {bottle.variants.map((x, i) => (
                <button key={`${x.capacity}-${i}`} type="button" role="radio" aria-checked={i === vi} onClick={() => setVi(i)}>{formatVolume(x.capacity)}</button>
              ))}
            </div>

            <dl className="pd-facts">
              {facts.map((f) => (
                <div key={f.k} className="pd-fact"><dt>{f.k}</dt><dd><b>{f.v}</b>{f.u && <span>{f.u}</span>}</dd></div>
              ))}
            </dl>
            {est && <p className="pd-note">{p.estimated}</p>}

            <ul className="pd-features">
              {p.features.map((f) => <li key={f}><Check />{f}</li>)}
            </ul>

            <div className="pd-actions">
              <button type="button" className="btn btn-sky btn-lg" onClick={() => requestQuote(`Məhsul: ${bottle.name} (${series.title}) — ${formatVolume(v.capacity)}`)}>{p.quote}<Arrow /></button>
              <button type="button" className="btn btn-ghost btn-lg" onClick={() => openInStudio(bottle.id, v.capacity)}><Cube />{p.configure}</button>
            </div>
          </div>
        </div>
      </section>

      <section className="pd-more paper">
        <div className="wrap">
          <h2 className="h-md" data-reveal>{p.specs}</h2>
          <div className="pd-table" role="table" data-reveal>
            <div className="pd-tr pd-th" role="row">
              <span role="columnheader">{c.table.volume}</span>
              {cols.map((k) => <span key={k} role="columnheader">{c.table[k]}</span>)}
            </div>
            {bottle.variants.map((x, i) => (
              <button type="button" key={`${x.capacity}-${i}`} className="pd-tr" role="row" aria-pressed={i === vi} onClick={() => { setVi(i); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>
                <span role="cell"><b>{formatVolume(x.capacity)}</b></span>
                {cols.map((k) => (
                  <span key={k} role="cell">{x[k] ?? '—'}{x[k] && (k === 'height' || k === 'diameter') ? ' mm' : x[k] && k === 'weight' ? ' q' : ''}</span>
                ))}
              </button>
            ))}
          </div>

          {related.length > 0 && (
            <>
              <div className="pd-rel-head" data-reveal>
                <h2 className="h-md">{p.related}</h2>
                <TransitionLink to={`/mehsullar/butulkalar?seriya=${bottle.series}`} className="btn btn-line">{p.back}<Arrow /></TransitionLink>
              </div>
              <div className="cat-grid" data-stagger>
                {related.map((b) => <ProductCard key={b.id} bottle={b} />)}
              </div>
            </>
          )}
        </div>
      </section>
      <CtaBand />
    </div>
  )
}
