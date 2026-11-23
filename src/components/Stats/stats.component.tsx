import { useRef } from 'react'
import { gsap, useGSAP, MOTION_OK, playWhileVisible } from '../../lib/gsap'
import useTranslation from '../../hooks/useTranslation'
import { useApp } from '../../context/AppContext'
import './stats.css'

/** Rəqəmlər (sayğac) + sonsuz "məhsul" lenti */
export default function StatsComponent() {
  const t = useTranslation()
  const { bottles } = useApp()
  const ref = useRef<HTMLElement>(null)
  const stats = t.stats.map((s, i) => (i === 0 ? { ...s, value: bottles.length } : s))

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      gsap.utils.toArray<HTMLElement>('.st-num b').forEach((el) => {
        const to = Number(el.dataset.to)
        const o = { v: 0 }
        gsap.to(o, {
          v: to, duration: 2, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 92%', once: true },
          onUpdate: () => { el.textContent = String(Math.round(o.v)) },
        })
      })
      gsap.from('.st-item', { y: 40, autoAlpha: 0, stagger: 0.08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.st-grid', start: 'top 90%', once: true } })
      const tracks = gsap.utils.toArray<HTMLElement>('.mq-track')
      const anims = tracks.map((tr, i) => gsap.to(tr, { xPercent: i % 2 ? 50 : -50, ease: 'none', duration: 38, repeat: -1 }))
      // scroll sürəti lentə təsir edir
      const st = playWhileVisible(ref.current!, anims)
      return () => st.kill()
    })
  }, { scope: ref })

  const items = [...t.marquee, ...t.marquee]
  return (
    <section className="stats" ref={ref} aria-label={t.meta.statsAria}>
      <div className="wrap st-grid">
        {stats.map((s) => (
          <div className="st-item" key={s.label}>
            <p className="st-num"><b data-to={s.value}>{s.value}</b>{s.suffix && <span>{s.suffix}</span>}</p>
            <p className="st-label">{s.label}</p>
          </div>
        ))}
      </div>
      <div className="mq" aria-hidden="true">
        <div className="mq-track">
          {items.map((m, i) => <span key={i}>{m}<i /></span>)}
        </div>
      </div>
    </section>
  )
}
