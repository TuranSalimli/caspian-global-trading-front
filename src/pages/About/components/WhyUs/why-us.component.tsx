import { useRef } from 'react'
import useTranslation from '../../../../hooks/useTranslation'
import { useReveal } from '../../../../hooks/useReveal'
import { Feature } from '../../../../components/Icons/icons.component'
import Logo from '../../../../components/Logo/logo.component'
import './why-us.css'

/** Niyə biz — açıq vərəq, 6 üstünlük */
export default function WhyUsComponent() {
  const t = useTranslation()
  const a = t.about
  const ref = useRef<HTMLElement>(null)
  useReveal(ref)

  return (
    <section className="about paper" ref={ref}>
      <div className="wrap">
        <div className="ab-head">
          <div>
            <p className="eyebrow eyebrow-ink" data-reveal>{a.eyebrow}</p>
            <h2 className="h-lg" data-split>{a.title}</h2>
          </div>
          <div className="ab-side" data-reveal>
            <p className="lead">{a.text}</p>
            <div className="ab-mark"><Logo markOnly decorative /></div>
          </div>
        </div>
        <div className="ab-grid" data-stagger>
          {a.items.map((it, i) => (
            <article key={it.t} className="ab-card">
              <span className="ab-num">0{i + 1}</span>
              <span className="ab-ico"><Feature i={i} /></span>
              <h3>{it.t}</h3>
              <p>{it.d}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
