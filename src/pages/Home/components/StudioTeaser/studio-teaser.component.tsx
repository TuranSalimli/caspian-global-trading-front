import { useMemo, useRef } from 'react'
import { gsap, useGSAP, MOTION_OK, playWhileVisible } from '../../../../lib/gsap'
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin'
import useTranslation from '../../../../hooks/useTranslation'
import { useReveal } from '../../../../hooks/useReveal'
import { silhouettePath, specFor } from '../../../../lib/bottle-profile'
import { bottles } from '../../../../data/products'
import TransitionLink from '../../../../components/TransitionLink/transition-link.component'
import { Arrow, Check, Cube } from '../../../../components/Icons/icons.component'
import './studio-teaser.css'

gsap.registerPlugin(MorphSVGPlugin)

const SHAPES: { id: number; name: string; glass: string }[] = [
  { id: 1696, name: 'HILL', glass: '#7bc4f1' },
  { id: 1709, name: 'TOP', glass: '#e2a05c' },
  { id: 1710, name: 'CUB', glass: '#a9dbf8' },
  { id: 1712, name: 'CROWN', glass: '#7cb26c' },
  { id: 1725, name: 'BORDO', glass: '#9b2c4a' },
  { id: 1699, name: 'KEG', glass: '#6f8fff' },
]
/** fotodan çıxarılmış real siluet */
const realPath = (id: number, w: number, h: number) => {
  const b = bottles.find((x) => x.id === id)!
  return silhouettePath(specFor(b, b.variants.find((v) => v.height) ?? b.variants[0]), w, h)
}

/**
 * Ana səhifədə Studio-ya dəvət. WebGL yox — yüngül SVG: butulka silueti bir formadan digərinə "axır"
 * (MorphSVG), rəng dəyişir. Ekrandan çıxanda dayanır.
 */
export default function StudioTeaserComponent() {
  const t = useTranslation()
  const s = t.home.teaser
  const ref = useRef<HTMLElement>(null)
  useReveal(ref)
  const paths = useMemo(() => SHAPES.map((x) => realPath(x.id, 160, 320)), [])

  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      const tl = gsap.timeline({ repeat: -1 })
      SHAPES.forEach((_, i) => {
        const next = (i + 1) % SHAPES.length
        tl.to('.st-shape, .st-gloss', { morphSVG: paths[next], duration: 1.1, ease: 'expo.inOut' }, '+=1.3')
          .to('.st-shape', { fill: SHAPES[next].glass, duration: 1.1, ease: 'power2.inOut' }, '<')
          .to('.st-shape-line', { morphSVG: paths[next], duration: 1.1, ease: 'expo.inOut' }, '<0.06')
          .set('.st-name', { textContent: SHAPES[next].name }, '<0.5')
      })
      const st = playWhileVisible(ref.current!, [tl])
      return () => st.kill()
    })
  }, { scope: ref })

  return (
    <section className="steaser" ref={ref}>
      <div className="wrap st-grid">
        <div className="st-copy">
          <p className="eyebrow" data-reveal>{s.eyebrow}</p>
          <h2 className="h-lg" data-split>{s.title}</h2>
          <p className="lead" data-reveal>{s.text}</p>
          <ul className="st-points" data-stagger>
            {s.points.map((p) => <li key={p}><Check />{p}</li>)}
          </ul>
          <div data-reveal>
            <TransitionLink to="/studio" className="btn btn-sky btn-lg"><Cube />{s.cta}<Arrow /></TransitionLink>
          </div>
        </div>
        <div className="st-art" aria-hidden="true">
          <div className="st-ring" /><div className="st-ring r2" />
          <svg viewBox="0 0 160 320">
            <defs>
              <linearGradient id="stg" x1="0" x2="1">
                <stop offset="0" stopColor="#fff" stopOpacity=".55" />
                <stop offset=".25" stopColor="#fff" stopOpacity=".05" />
                <stop offset=".8" stopColor="#fff" stopOpacity="0" />
                <stop offset="1" stopColor="#fff" stopOpacity=".3" />
              </linearGradient>
            </defs>
            <path className="st-shape" d={paths[0]} fill={SHAPES[0].glass} />
            <path className="st-gloss" d={paths[0]} fill="url(#stg)" />
            <path className="st-shape-line" d={paths[0]} />
          </svg>
          <p className="st-name">{SHAPES[0].name}</p>
        </div>
      </div>
    </section>
  )
}
