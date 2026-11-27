import { useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { gsap, useGSAP, MOTION_OK, ScrollTrigger } from '../../lib/gsap'
import { usePage } from '../../hooks/usePage'
import useTranslation from '../../hooks/useTranslation'
import { useApp } from '../../context/AppContext'
import { useLang } from '../../context/LanguageContext'
import { tx } from '../../i18n/current'
import PageHeader from '../../components/PageHeader/page-header.component'
import CtaBand from '../../components/CtaBand/cta-band.component'
import { Arrow } from '../../components/Icons/icons.component'
import { TRADE, TRADE_CATS, type TradeCat, type TradeItem } from '../../data/trade'
import '../Products/components/Catalog/catalog.css'
import './trade.css'

/** Kart: bir neçə şəkil varsa, altdakı kiçik şəkillərlə dəyişilir */
function TradeCard({ item, onQuote }: { item: TradeItem; onQuote: () => void }) {
  const t = useTranslation()
  const { lang } = useLang()
  const [i, setI] = useState(0)
  const name = tx(item.name, lang)
  const cover = item.cover?.[i]
  return (
    <article className="sp-card tr-card">
      <div className={`sp-img${cover ? ' sp-cover' : ''}`}>
        <img key={item.images[i]} src={item.images[i]} alt={name} width={400} height={300} loading="lazy" decoding="async" />
        {item.images.length > 1 && (
          <div className="tr-thumbs" role="group" aria-label={name}>
            {item.images.map((src, k) => (
              <button key={src} type="button" aria-pressed={k === i} aria-label={`${t.trade.photo} ${k + 1}`}
                onClick={() => setI(k)} onPointerEnter={() => setI(k)}>
                <img src={src} alt="" width={40} height={40} loading="lazy" decoding="async" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="sp-body">
        <span className="sp-tag">{t.trade.cats[item.cat]}</span>
        <h3>{name}</h3>
        <p>{tx(item.text, lang)}</p>
        <dl className="sp-specs">
          {item.specs.map((x, k) => <div key={k}><dt>{tx(x.l, lang)}</dt><dd>{tx(x.v, lang)}</dd></div>)}
        </dl>
        <button type="button" className="sp-link" onClick={onQuote}>{t.common.quote}<Arrow size={16} /></button>
      </div>
    </article>
  )
}

/** İdxal-ixrac: içkilər, dəniz məhsulları, bitki yağları. Kateqoriya URL-də (?kat=seafood) — linki paylaşmaq olur */
export default function TradePage() {
  const t = useTranslation()
  const p = t.pages.trade
  const c = t.trade
  const { lang } = useLang()
  const { requestQuote } = useApp()
  const ref = useRef<HTMLElement>(null)
  const [params, setParams] = useSearchParams()
  const raw = params.get('kat') as TradeCat | null
  const kat: TradeCat | 'all' = raw && TRADE_CATS.includes(raw) ? raw : 'all'
  usePage(kat === 'all' ? p.title : `${c.cats[kat]} — ${p.title}`, p.text)

  const counts = useMemo(() => {
    const m: Record<string, number> = { all: TRADE.length }
    TRADE.forEach((x) => (m[x.cat] = (m[x.cat] ?? 0) + 1))
    return m
  }, [])
  const list = kat === 'all' ? TRADE : TRADE.filter((x) => x.cat === kat)

  const setKat = (k: TradeCat | 'all') => {
    const next = new URLSearchParams(params)
    if (k === 'all') next.delete('kat')
    else next.set('kat', k)
    setParams(next, { replace: true, preventScrollReset: true })
  }

  // kateqoriya dəyişəndə kartlar dalğa ilə gəlir (məhsullar səhifəsindəki kimi)
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const items = gsap.utils.toArray<HTMLElement>('.cat-anim > *').slice(0, 12)
      gsap.fromTo(items, { y: 36, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, ease: 'expo.out', stagger: 0.05, overwrite: true, clearProps: 'transform,opacity,visibility' })
    })
    ScrollTrigger.refresh()
  }, { scope: ref, dependencies: [kat] })

  return (
    <>
      <PageHeader eyebrow={p.eyebrow} title={p.title} text={p.text}
        crumbs={[{ to: '/', label: t.nav[0].label }, { label: kat === 'all' ? p.title : c.cats[kat] }]} />
      <section className="catalog paper trade" ref={ref}>
        <div className="wrap">
          <div className="cat-layout">
            <aside className="cat-side" aria-label={c.categories}>
              <p className="cat-side-t">{c.categories}</p>
              <div className="cat-cats">
                {(['all', ...TRADE_CATS] as const).map((k) => (
                  <button key={k} type="button" className="cat-cat" aria-pressed={kat === k} onClick={() => setKat(k)}>
                    <span>{c.cats[k]}</span><small>{counts[k] ?? 0}</small>
                  </button>
                ))}
              </div>
            </aside>
            <div className="cat-main">
              <p className="cat-count"><b>{list.length}</b> {c.found}</p>
              <div className="cat-grid cat-simple cat-anim" key={kat}>
                {list.map((x) => (
                  <TradeCard key={x.id} item={x} onQuote={() => requestQuote(`${c.item}: ${tx(x.name, lang)} (${c.cats[x.cat]})`)} />
                ))}
              </div>
              <p className="cat-note">{c.note}</p>
            </div>
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  )
}
