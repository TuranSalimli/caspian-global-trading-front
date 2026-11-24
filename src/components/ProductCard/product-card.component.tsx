import { useEffect, useRef, useState } from 'react'
import { gsap } from '../../lib/gsap'
import useTranslation from '../../hooks/useTranslation'
import { useApp } from '../../context/AppContext'
import { cutoutOf } from '../../data/photo-cutouts'
import { bottleName, formatVolume, range, type Bottle } from '../../data/products'
import { silhouettePath, specFor } from '../../lib/bottle-profile'
import TransitionLink from '../TransitionLink/transition-link.component'
import { Cube } from '../Icons/icons.component'
import './product-card.css'

export const productUrl = (b: Bottle) => `/mehsullar/butulkalar/${b.slug}`

/**
 * Kataloq kartı. Siçanla 3D əyilmə — gsap.quickTo (hər hərəkətdə yeni tween yaratmır),
 * şəkil yüklənməsə butulka silueti.
 */
export default function ProductCard({ bottle, priority = false, rank }: { bottle: Bottle; priority?: boolean; rank?: number }) {
  const t = useTranslation()
  const { openInStudio, requestQuote } = useApp()
  const name = bottleName(bottle)
  // əsas modellər üçün hazır fonsuz foto (təmiz, yüngül)
  const cut = cutoutOf(bottle)
  const [cutFail, setCutFail] = useState(false)
  const ref = useRef<HTMLElement>(null)
  const [broken, setBroken] = useState(!bottle.image)
  const v = bottle.variants
  const weight = range(v.map((x) => x.weight))
  const diam = range(v.map((x) => x.diameter))
  const height = range(v.map((x) => x.height))
  const neck = v.find((x) => x.neck)?.neck
  const finish = v.find((x) => x.finish)?.finish
  const dims = v.find((x) => x.height && x.diameter)
  const url = productUrl(bottle)

  useEffect(() => {
    const el = ref.current
    if (!el || !window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
    const rx = gsap.quickTo(el, 'rotateX', { duration: 0.6, ease: 'power3.out' })
    const ry = gsap.quickTo(el, 'rotateY', { duration: 0.6, ease: 'power3.out' })
    let rect: DOMRect | null = null
    const enter = () => { rect = el.getBoundingClientRect() }
    const move = (e: PointerEvent) => {
      if (!rect) rect = el.getBoundingClientRect()
      const x = (e.clientX - rect.left) / rect.width - 0.5
      const y = (e.clientY - rect.top) / rect.height - 0.5
      ry(x * 8)
      rx(-y * 8)
      el.style.setProperty('--mx', `${(x + 0.5) * 100}%`)
      el.style.setProperty('--my', `${(y + 0.5) * 100}%`)
    }
    const leave = () => { rect = null; rx(0); ry(0) }
    el.addEventListener('pointerenter', enter)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointerenter', enter)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <article className="pc" ref={ref}>
      <TransitionLink to={url} className="pc-img" aria-label={`${name} — ${t.common.more}`}>
        {broken ? (
          <svg viewBox="0 0 100 200" aria-hidden="true">
            <path d={silhouettePath(specFor(bottle, dims ?? v[0]), 100, 200)} />
          </svg>
        ) : (
          <img src={cut && !cutFail ? cut.small : bottle.image} alt={name} width={400} height={460} loading={priority ? 'eager' : 'lazy'} decoding="async"
            className={cut && !cutFail ? 'pc-cut' : undefined}
            referrerPolicy="no-referrer" onError={() => (cut && !cutFail ? setCutFail(true) : setBroken(true))} />
        )}
        <span className="pc-series">{bottle.series === 'katalog' || bottle.series === 'sarab' ? t.cats[bottle.cat] : t.series[bottle.series].title.split(' ')[0]}</span>
        {bottle.has3d && rank === undefined && <span className="pc-3d" aria-label={t.product.model3d}>3D</span>}
        {rank !== undefined && <span className="pc-rank" aria-label={`#${rank} ${t.meta.rank}`}>#{String(rank).padStart(2, '0')}</span>}
        <span className="pc-shine" aria-hidden="true" />
      </TransitionLink>
      <div className="pc-body">
        <h3><TransitionLink to={url}>{name}</TransitionLink></h3>
        {bottle.code && <small className="pc-code">№ {bottle.code}</small>}
        <div className="pc-vols">
          {v.map((x, i) => <span key={`${x.capacity}-${i}`}>{formatVolume(x.capacity)}</span>)}
        </div>
        <dl className="pc-specs">
          {height && <div><dt>↕</dt><dd>{height} mm</dd></div>}
          {diam && <div><dt>⌀</dt><dd>{diam} mm</dd></div>}
          {weight && <div><dt>⚖</dt><dd>{weight} {t.common.g}</dd></div>}
          {!diam && neck && <div><dt>◎</dt><dd>{neck} mm</dd></div>}
          {finish && <div><dt>⊤</dt><dd>{finish}</dd></div>}
        </dl>
        {bottle.has3d ? (
          <div className="pc-actions">
            <TransitionLink to={`${url}?view=3d`} className="pc-btn"><Cube size={16} />{t.catalog.view3d}</TransitionLink>
            <button type="button" className="pc-btn pc-btn-ghost" onClick={() => openInStudio(bottle.id)}>{t.catalog.openStudio}</button>
          </div>
        ) : (
          <div className="pc-actions">
            <TransitionLink to={url} className="pc-btn">{t.common.more}</TransitionLink>
            <button type="button" className="pc-btn pc-btn-ghost"
              onClick={() => requestQuote(`${t.catalog.item}: ${name}${bottle.code ? ` (№ ${bottle.code})` : ''} — ${v.map((x) => formatVolume(x.capacity)).join(', ')}`)}>{t.common.quote}</button>
          </div>
        )}
      </div>
    </article>
  )
}
