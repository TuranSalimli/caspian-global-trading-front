import { useRef } from 'react'
import { gsap, useGSAP, MOTION_OK } from '../../../../lib/gsap'
import useTranslation from '../../../../hooks/useTranslation'
import { useReveal } from '../../../../hooks/useReveal'
import { useApp } from '../../../../context/AppContext'
import { closures, labels, waxColors } from '../../../../data/products'
import { silhouettePath, specFor } from '../../../../lib/bottle-profile'
import TransitionLink from '../../../../components/TransitionLink/transition-link.component'
import { Arrow } from '../../../../components/Icons/icons.component'
import { getLang } from '../../../../i18n/current'
import { LABEL } from '../../../../components/Bottle3D/presets'
import './categories.css'

/** 4 kateqoriya plitəsi — hər biri öz səhifəsinə aparır. Giriş: plitələr loqo qanadı bucağı ilə açılır */
export default function CategoriesComponent() {
  const t = useTranslation()
  const c = t.home.categories
  const ref = useRef<HTMLElement>(null)
  useReveal(ref)
  const { bottles } = useApp()
  const meta = [
    { count: bottles.length, img: bottles[0]?.image },
    { count: closures.length, img: closures[0].image },
    { count: labels.length, img: labels[0]?.image },
    { count: waxColors.length, img: waxColors[0].image, swatches: waxColors.filter((_, i) => i % 7 === 0).slice(0, 9) },
  ]

  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.from('.cg-tile', {
        clipPath: 'polygon(0% 100%, 100% 70%, 100% 100%, 0% 100%)', y: 40, duration: 1.2, ease: 'expo.out', stagger: 0.1,
        clearProps: 'clipPath', scrollTrigger: { trigger: '.cg-grid', start: 'top 85%', once: true },
      })
    })
  }, { scope: ref })

  return (
    <section className="cats" ref={ref}>
      <div className="wrap">
        <div className="cg-head">
          <p className="eyebrow" data-reveal>{c.eyebrow}</p>
          <h2 className="h-lg" data-split>{c.title}</h2>
        </div>
        <div className="cg-grid">
          {c.items.map((it, i) => (
            <TransitionLink key={it.slug} to={i === 2 && !meta[i].img ? '/studio?etiket=dizayn' : `/mehsullar/${it.slug}`} className={`cg-tile t${i}`}>
              <span className="cg-num">0{i + 1}</span>
              <div className="cg-img" aria-hidden="true">
                {i === 0 && (
                  <svg className="cg-sils" viewBox="0 0 300 300">
                    {[1725, 1696, 1709].map((id, k) => {
                      const b = bottles.find((x) => x.id === id)
                      return b && <path key={id} transform={`translate(${k * 90 - 10} ${k === 1 ? 0 : 30})`} d={silhouettePath(specFor(b, b.variants.find((v) => v.height) ?? b.variants[0]), 120, 270)} />
                    })}
                  </svg>
                )}
                {meta[i].swatches ? (
                  <div className="cg-swatches">{meta[i].swatches!.map((w) => <i key={w.id} style={{ background: w.hex }} />)}</div>
                ) : !meta[i].img ? (
                  // hazır etiket şəkilləri olmayanda: 3 etiket nümunəsi + 3D Studio-da «Öz dizaynım»a keçid
                  <div className="cg-labels">
                    {(['navy', 'ivory', 'noir'] as const).map((k) => (
                      <span key={k} className={`cg-lb ${k}`} style={{ background: LABEL[k].bg, color: LABEL[k].ink, borderColor: LABEL[k].accent }}>
                        <i style={{ borderColor: LABEL[k].accent }} />
                        <b>CASPIAN</b>
                        <em style={{ background: LABEL[k].accent }} />
                        <small>{k === 'navy' ? 'vodka' : k === 'ivory' ? 'wine' : 'cognac'}</small>
                      </span>
                    ))}
                    <span className="cg-lb-tag">{({ az: 'Öz dizaynınızı yaradın', en: 'Design your own', ru: 'Создайте свой дизайн' } as Record<string, string>)[getLang()] ?? 'Öz dizaynınızı yaradın'}</span>
                  </div>
                ) : (
                  <img src={meta[i].img} alt="" width={360} height={360} loading="lazy" decoding="async" referrerPolicy="no-referrer"
                    onError={(e) => { e.currentTarget.style.visibility = 'hidden' }} />
                )}
              </div>
              <div className="cg-body">
                <h3>{it.t}{meta[i].count > 0 && <sup>{meta[i].count}</sup>}</h3>
                <p>{it.d}</p>
                <span className="cg-go"><Arrow /></span>
              </div>
            </TransitionLink>
          ))}
        </div>
      </div>
    </section>
  )
}
