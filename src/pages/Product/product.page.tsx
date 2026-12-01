import { lazy, Suspense, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { gsap, useGSAP, MOTION_OK } from '../../lib/gsap'
import { pageEnter } from '../../lib/intro'
import { hasWebGL } from '../../lib/webgl'
import { usePage } from '../../hooks/usePage'
import { useReveal } from '../../hooks/useReveal'
import useTranslation from '../../hooks/useTranslation'
import { useApp } from '../../context/AppContext'
import { useTransition } from '../../context/TransitionContext'
import { getLang } from '../../i18n/current'
import { bottleName, formatVolume, type Bottle } from '../../data/products'
import { silhouettePath, specFor } from '../../lib/bottle-profile'
import { loadGrid } from '../../lib/bottle-grid'
import TransitionLink from '../../components/TransitionLink/transition-link.component'
import ProductCard from '../../components/ProductCard/product-card.component'
import CtaBand from '../../components/CtaBand/cta-band.component'
import { Arrow, Check, Cube, Drag } from '../../components/Icons/icons.component'
import NotFoundPage from '../NotFound/not-found.page'
import './product.css'

import ProductShot from './components/ProductShot/product-shot.component'
import { cutoutOf } from '../../data/photo-cutouts'
const ProductViewer = lazy(() => import('./components/ProductViewer/product-viewer.component'))


export default function ProductPage() {
  const { slug } = useParams()
  const { bottles, catalogReady } = useApp()
  const bottle = bottles.find((b) => b.slug === slug)
  if (!bottle) return catalogReady ? <NotFoundPage /> : <div className="page-fallback" />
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
  const navigate = useNavigate()
  const { go } = useTransition()
  const can3d = webgl && bottle.has3d
  const [view, setView] = useState<'3d' | 'photo' | 'drawing'>(() => (can3d && params.get('view') !== 'photo' ? '3d' : 'photo'))
  const name = bottleName(bottle)
  const [vi, setVi] = useState(() => Math.max(0, bottle.variants.findIndex((v) => v.capacity === 700)))
  const [imgOk, setImgOk] = useState(!!bottle.image)
  const v = bottle.variants[vi] ?? bottle.variants[0]
  // fotodan çıxarılmış real kontur + real ölçülər
  const spec = useMemo(() => specFor(bottle, v), [bottle, v])
  useMemo(() => { void loadGrid(bottle.id) }, [bottle.id]) // zavod modelini əvvəlcədən yüklə
  const est = spec.estimated
  const dims = { height: spec.height, diameter: spec.diameter }
  const cols = (['height', 'weight', 'diameter', 'size', 'fill', 'neck', 'finish'] as const).filter((k) => bottle.variants.some((x) => x[k]))
  const wide = bottle.series === 'katalog' || bottle.series === 'sarab'
  const related = bottles.filter((b) => (wide ? b.cat === bottle.cat : b.series === bottle.series) && b.id !== bottle.id).slice(0, 4)
  const series = { title: wide ? t.cats[bottle.cat] : t.series[bottle.series].title, text: t.series[bottle.series].text }
  usePage(`${name} — ${series.title}`, `${name}: ${bottle.variants.map((x) => formatVolume(x.capacity)).join(', ')}. ${series.text}`)
  useReveal(ref)

  const mm = t.common.mm
  const facts = [
    ...(v.height || bottle.has3d ? [{ k: c.table.height, v: v.height ? `${v.height}` : `≈${Math.round(dims.height)}`, u: mm }] : []),
    ...(v.size ? [{ k: c.table.size, v: v.size, u: mm }] : v.diameter || bottle.has3d ? [{ k: c.table.diameter, v: v.diameter ? `${v.diameter}` : `≈${Math.round(dims.diameter)}`, u: mm }] : []),
    ...(v.weight ? [{ k: c.table.weight, v: `${v.weight}`, u: t.common.g }] : []),
    ...(v.fill ? [{ k: c.table.fill, v: `${v.fill}`, u: mm }] : []),
    ...(v.neck ? [{ k: c.table.neck, v: v.neck, u: mm }] : []),
    ...(v.finish ? [{ k: c.table.finish, v: v.finish, u: '' }] : []),
    ...(bottle.code ? [{ k: p.code, v: bottle.code, u: '' }] : []),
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
              {can3d && <button type="button" role="tab" aria-selected={view === '3d'} onClick={() => setView('3d')}><Cube size={15} />{p.model3d}</button>}
              <button type="button" role="tab" aria-selected={view === 'photo'} onClick={() => setView('photo')}>{p.photo}</button>
              {bottle.drawing && <button type="button" role="tab" aria-selected={view === 'drawing'} onClick={() => setView('drawing')}>{p.drawing}</button>}
            </div>
            {!bottle.has3d && <p className="pd-soon"><Cube size={14} />{p.no3d}</p>}
            {view === '3d' ? (
              <>
                <svg className="pd-sil" viewBox="0 0 100 220" aria-hidden="true"><path d={silhouette} /></svg>
                <Suspense fallback={null}>
                  <ProductViewer spec={spec} glass={bottle.glass} label={`${name} 3D`} />
                </Suspense>
                <p className="pd-hint"><Drag size={15} />{t.studio.hint}</p>
              </>
            ) : view === 'drawing' && bottle.drawing ? (
              <ProductShot key="drawing" id={bottle.id} kind="drawing" src={bottle.drawing} alt={`${name} — ${p.drawing}`} />
            ) : imgOk ? (
              <ProductShot key="photo" id={bottle.id} src={bottle.image} alt={name} cutout={cutoutOf(bottle)} onError={() => setImgOk(false)} />
            ) : (
              <svg className="pd-sil pd-sil-static" viewBox="0 0 100 220" aria-hidden="true"><path d={silhouette} /></svg>
            )}
          </div>

          <div className="pd-in">
            <button type="button" className="pd-back" onClick={() => {
              // saytda əvvəlki səhifə varsa ora (filtrlər/scroll qalır), yoxdursa kataloqa
              if ((window.history.state?.idx ?? 0) > 0) navigate(-1)
              else go(wide ? `/mehsullar/butulkalar?kat=${bottle.cat}` : '/mehsullar/butulkalar')
            }}>
              <Arrow size={16} />{({ az: 'Geri', en: 'Back', ru: 'Назад' } as Record<string, string>)[getLang()] ?? 'Geri'}
            </button>
            <nav className="pd-crumbs" aria-label="Breadcrumb">
              <TransitionLink to="/mehsullar">{t.pages.products.title}</TransitionLink>
              <TransitionLink to={wide ? `/mehsullar/butulkalar?kat=${bottle.cat}` : '/mehsullar/butulkalar'}>{wide ? t.cats[bottle.cat] : c.tabs.bottles}</TransitionLink>
              <b>{name}</b>
            </nav>
            <span className="pd-series">{series.title}</span>
            <h1 className={`pd-title${name.length > 14 ? ' pd-title-long' : ''}`}>{name}</h1>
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
            {est && bottle.has3d && <p className="pd-note">{p.estimated}</p>}
            {!!bottle.colors?.length && (
              <div className="pd-colors"><span>{p.colors}</span>{bottle.colors.map((x) => <i key={x} style={{ background: x }} />)}</div>
            )}

            <ul className="pd-features">
              {p.features.map((f) => <li key={f}><Check />{f}</li>)}
            </ul>

            <div className="pd-actions">
              <button type="button" className="btn btn-sky btn-lg" onClick={() => requestQuote(`${c.item}: ${name}${bottle.code ? ` (№ ${bottle.code})` : ''} — ${series.title} — ${formatVolume(v.capacity)}`)}>{p.quote}<Arrow /></button>
              {bottle.has3d && <button type="button" className="btn btn-ghost btn-lg" onClick={() => openInStudio(bottle.id, v.capacity)}><Cube />{p.configure}</button>}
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
                  <span key={k} role="cell">{x[k] ?? '—'}{x[k] && (k === 'height' || k === 'diameter' || k === 'fill' || k === 'size') ? ` ${mm}` : x[k] && k === 'weight' ? ` ${t.common.g}` : ''}</span>
                ))}
              </button>
            ))}
          </div>

          {related.length > 0 && (
            <>
              <div className="pd-rel-head" data-reveal>
                <h2 className="h-md">{wide ? p.relatedCat : p.related}</h2>
                <TransitionLink to={wide ? `/mehsullar/butulkalar?kat=${bottle.cat}` : `/mehsullar/butulkalar?seriya=${bottle.series}`} className="btn btn-line">{p.back}<Arrow /></TransitionLink>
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
