import { Suspense, useCallback, useEffect, useRef, useState, useMemo, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { gsap, useGSAP } from '../../../../lib/gsap'
import { useLang } from '../../../../context/LanguageContext'
import { tx } from '../../../../i18n/current'
import useTranslation from '../../../../hooks/useTranslation'
import { useReveal } from '../../../../hooks/useReveal'
import { useApp } from '../../../../context/AppContext'
import BottleStage, { hasWebGL } from '../../../../components/Bottle3D/stage.component'
import BottleModel from '../../../../components/Bottle3D/bottle-model.component'
import HandRotate from '../../../../components/Bottle3D/hand-rotate.component'
import { CLOSURE, GLASS, LABEL, LIQUID, type ClosureKey, type GlassKey, type LabelKey, type LiquidKey } from '../../../../components/Bottle3D/presets'
import { silhouettePath, specFor } from '../../../../lib/bottle-profile'
import { formatVolume, waxColors, type Series } from '../../../../data/products'
import { Arrow, Drag, Reset } from '../../../../components/Icons/icons.component'
import LabelPainter from './label-painter.component'
import './studio.css'

const FLOOR = -1.78
/** Studio-da yalnız 3D modeli olan seriyalar */
const STUDIO_SERIES: Series[] = ['premium', 'standart', 'klassik', 'sarab']

/** Model dəyişəndə yumşaq fırlanma + "nəfəs" animasiyası; boşda yavaş fırlanır */
function Turntable({ swap, children }: { swap: string; children: ReactNode }) {
  const g = useRef<THREE.Group>(null)
  const s = useRef({ spin: 0, scale: 1 })
  useEffect(() => {
    const tl = gsap.timeline()
    tl.fromTo(s.current, { scale: 0.86 }, { scale: 1, duration: 1.1, ease: 'elastic.out(1, 0.6)' })
      .to(s.current, { spin: s.current.spin + Math.PI * 2, duration: 1.4, ease: 'expo.out' }, 0)
    return () => { tl.kill() }
  }, [swap])
  useFrame(() => {
    if (!g.current) return
    g.current.rotation.y = s.current.spin
    g.current.scale.setScalar(s.current.scale)
  })
  return <group ref={g}>{children}</group>
}

/** Real miqyas xətkeşi (hər 50 mm) */
function Ruler({ height }: { height: number }) {
  const ticks = Math.ceil(height / 50)
  return (
    <group position={[-1.25, FLOOR, 0]}>
      <mesh position={[0, (ticks * 0.5) / 2, 0]}>
        <boxGeometry args={[0.006, ticks * 0.5, 0.006]} />
        <meshBasicMaterial color="#7bc4f1" transparent opacity={0.6} />
      </mesh>
      {Array.from({ length: ticks + 1 }, (_, i) => (
        <mesh key={i} position={[0.04, i * 0.5, 0]}>
          <boxGeometry args={[i % 2 ? 0.05 : 0.09, 0.005, 0.005]} />
          <meshBasicMaterial color="#7bc4f1" transparent opacity={0.8} />
        </mesh>
      ))}
    </group>
  )
}

export default function StudioComponent() {
  const t = useTranslation()
  const s = t.studio
  const ref = useRef<HTMLElement>(null)
  useReveal(ref)
  const { bottles, config, setConfig, resetConfig, requestQuote } = useApp()
  const [webgl] = useState(() => hasWebGL())
  const bottle = bottles.find((b) => b.id === config.bottleId && b.has3d) ?? bottles[0]
  const [series, setSeries] = useState<Series>(bottle.series)
  const lang = useLang().lang
  const P = t.presets
  const waxItem = waxColors.find((w) => w.hex === config.wax)
  const waxLabel = waxItem ? `${tx(waxItem.name, lang)} · ${waxItem.code}` : config.waxName ?? config.wax ?? s.noWax
  const [allWax, setAllWax] = useState(false)
  useEffect(() => setSeries(bottle.series), [bottle.series])
  // «Öz dizaynım»: rəsm kətanı birbaşa 3D etiketə tekstura olur
  const [labelAspect, setLabelAspect] = useState(1)
  const [paintCanvas, setPaintCanvas] = useState<HTMLCanvasElement | null>(null)
  const [paintRev, setPaintRev] = useState(0)
  const bumpPaint = useCallback(() => setPaintRev((n) => n + 1), [])
  const onPaintCanvas = useCallback((c: HTMLCanvasElement) => { setPaintCanvas(c); setPaintRev((n) => n + 1) }, [])
  const custom = !!config.customLabel && config.label !== 'none'

  // ?model=hill — kataloqdan/məhsul səhifəsindən gələn link
  const [params] = useSearchParams()
  useEffect(() => {
    const m = bottles.find((b) => b.slug === params.get('model'))
    if (m && m.has3d && m.id !== config.bottleId) setConfig({ bottleId: m.id, capacity: (m.variants.find((v) => v.capacity === config.capacity) ?? m.variants[0]).capacity, ...(m.glass ? { glass: m.glass, closure: 'none' as const } : {}) })
  }, [params, bottles]) // eslint-disable-line react-hooks/exhaustive-deps
  // ?etiket=dizayn — ana səhifədəki «Etiketlər» plitəsindən: «Öz dizaynım» açıq gəlir
  useEffect(() => {
    if (params.get('etiket') === 'dizayn') setConfig({ customLabel: true, label: config.label === 'none' ? 'ivory' : config.label })
  }, [params]) // eslint-disable-line react-hooks/exhaustive-deps

  const variant = bottle.variants.find((v) => v.capacity === config.capacity) ?? bottle.variants[0]
  // fotodan çıxarılmış real kontur + real ölçülər
  const spec = useMemo(() => specFor(bottle, variant), [bottle, variant])
  const est = spec.estimated
  const dims = { height: spec.height, diameter: spec.diameter }
  const list = bottles.filter((b) => b.series === series)
  const waxList = allWax ? waxColors : waxColors.slice(0, 14)
  const swapKey = `${bottle.id}-${variant.capacity}`

  // readout rəqəmləri dəyişəndə "say"
  useGSAP(() => {
    gsap.utils.toArray<HTMLElement>('.sd-read b[data-v]').forEach((el) => {
      const to = Number(el.dataset.v)
      const o = { v: Number(el.dataset.prev || 0) }
      gsap.to(o, { v: to, duration: 0.9, ease: 'power3.out', onUpdate: () => { el.textContent = String(Math.round(o.v)) } })
      el.dataset.prev = String(to)
    })
  }, { scope: ref, dependencies: [swapKey] })

  const quote = () => {
    const lines = [
      s.summary.title,
      `• ${s.summary.model}: ${bottle.name} (${t.series[bottle.series].title}) — ${formatVolume(variant.capacity)}`,
      `• ${s.summary.glass}: ${P.glass[config.glass]}`,
      `• ${s.summary.closure}: ${P.closure[config.closure]}`,
      `• ${s.summary.label}: ${custom ? s.paint.summary : `${P.label[config.label]}${config.label !== 'none' ? ` · "${config.brand}"` : ''}`}${config.label !== 'none' ? ` · ${config.labelSize === 'short' ? s.sizeShort : s.sizeLong}` : ''}`,
      `• ${s.summary.wax}: ${config.wax ? waxLabel : s.noWax}`,
    ]
    requestQuote(lines.join('\n'))
  }

  const sub = `${config.liquid === 'none' ? 'premium' : P.liquid[config.liquid].toLowerCase()} · ${formatVolume(variant.capacity)}`
  const readout = [
    { k: s.specs.height, v: Math.round(dims.height), u: t.common.mm },
    { k: s.specs.diameter, v: Math.round(dims.diameter), u: t.common.mm },
    ...(variant.weight ? [{ k: s.specs.weight, v: variant.weight, u: t.common.g }] : []),
  ]

  return (
    <section className="studio" ref={ref}>
      <div className="wrap sd-grid">
        {/* 3D səhnə */}
        <div className="sd-view" data-reveal>
          <div className="sd-canvas">
            {webgl ? (
              <Suspense fallback={null}>
                <BottleStage distance={8.6} fov={26} backdrop="studio" label={`${bottle.name} — 3D model`}>
                  <HandRotate pivotY={FLOOR + (spec.height * 0.01) / 2} floorY={FLOOR} shadowSize={spec.diameter * 0.01 * 2.6}>
                    <group position={[0, FLOOR, 0]}>
                      <Turntable swap={swapKey}>
                        <BottleModel spec={spec} center={false} shadow={false}
                          glass={config.glass} closure={config.closure} liquid={config.liquid} label={config.label}
                          brand={config.brand} sub={sub} wax={config.closure === 'none' ? null : config.wax}
                          pearlWax={!!config.waxName?.includes('.01')}
                          labelSize={config.labelSize ?? 'long'} labelCanvas={custom ? paintCanvas : null} labelRev={paintRev} onLabelAspect={setLabelAspect} />
                      </Turntable>
                    </group>
                  </HandRotate>
                  <Ruler height={350} />
                </BottleStage>
              </Suspense>
            ) : (
              <svg className="sd-fallback" viewBox="0 0 100 220" aria-hidden="true"><path d={silhouettePath(spec, 100, 220)} /></svg>
            )}
          </div>
          <div className="sd-badge">
            <span className="sd-series">{t.series[bottle.series].title}</span>
            <b>{bottle.name}</b>
            <span>{formatVolume(variant.capacity)}</span>
          </div>
          <div className="sd-read">
            {readout.map((r) => (
              <div key={r.k}>
                <small>{r.k}</small>
                <p>{est && r.u === 'mm' && <em>≈</em>}<b data-v={r.v}>{r.v}</b><span>{r.u}</span></p>
              </div>
            ))}
          </div>
          <p className="sd-hint"><Drag size={16} />{s.hint}</p>
        </div>

        {/* idarəetmə paneli */}
        <div className="sd-panel">
          <fieldset className="sd-group">
            <legend>{s.model}</legend>
            <div className="sd-tabs" role="tablist">
              {STUDIO_SERIES.map((k) => (
                <button key={k} type="button" role="tab" aria-selected={series === k} onClick={() => setSeries(k)}>
                  {t.series[k].title.split(' ')[0]}
                </button>
              ))}
            </div>
            <div className="sd-models">
              {list.map((b) => {
                return (
                  <button key={b.id} type="button" className="sd-model" aria-pressed={b.id === bottle.id}
                    onClick={() => setConfig({ bottleId: b.id, capacity: (b.variants.find((v) => v.capacity === config.capacity) ?? b.variants[0]).capacity, ...(b.glass ? { glass: b.glass, closure: 'none' as const } : {}) })}>
                    <svg viewBox="0 0 40 80" aria-hidden="true"><path d={silhouettePath(specFor(b, b.variants.find((v) => v.height) ?? b.variants[0]), 40, 80)} /></svg>
                    <span>{b.name}</span>
                  </button>
                )
              })}
            </div>
          </fieldset>

          <fieldset className="sd-group">
            <legend>{s.volume}</legend>
            <div className="sd-row">
              {bottle.variants.map((v, i) => (
                <button key={`${v.capacity}-${i}`} type="button" className="chip" aria-pressed={v.capacity === variant.capacity} onClick={() => setConfig({ capacity: v.capacity })}>
                  {formatVolume(v.capacity)}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="sd-group">
            <legend>{s.glass} <em>{P.glass[config.glass]}</em></legend>
            <div className="sd-row">
              {(Object.keys(GLASS) as GlassKey[]).map((k) => (
                <button key={k} type="button" className="sd-swatch" aria-pressed={config.glass === k} aria-label={P.glass[k]} title={P.glass[k]}
                  style={{ background: GLASS[k].swatch }} onClick={() => setConfig({ glass: k })} />
              ))}
            </div>
          </fieldset>

          <div className="sd-two">
            <fieldset className="sd-group">
              <legend>{s.closure}</legend>
              <div className="sd-row">
                {(Object.keys(CLOSURE) as ClosureKey[]).map((k) => (
                  <button key={k} type="button" className="chip" aria-pressed={config.closure === k} onClick={() => setConfig({ closure: k })}>
                    {P.closureShort[k]}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset className="sd-group">
              <legend>{s.liquid}</legend>
              <div className="sd-row">
                {(Object.keys(LIQUID) as LiquidKey[]).map((k) => (
                  <button key={k} type="button" className="chip" aria-pressed={config.liquid === k} onClick={() => setConfig({ liquid: k })}>
                    <i className="dot" style={{ background: k === 'none' ? 'transparent' : LIQUID[k].color }} />{P.liquid[k]}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>

          <fieldset className="sd-group">
            <legend>{s.label}</legend>
            <div className="sd-row">
              {(Object.keys(LABEL) as LabelKey[]).map((k) => (
                <button key={k} type="button" className="chip" aria-pressed={config.label === k && (k === 'none' || !custom)} onClick={() => setConfig({ label: k, customLabel: false })}>
                  {k !== 'none' && <i className="dot" style={{ background: LABEL[k].bg, boxShadow: `inset 0 0 0 2px ${LABEL[k].accent}` }} />}{P.label[k]}
                </button>
              ))}
              <button type="button" className="chip" aria-pressed={custom} onClick={() => setConfig({ customLabel: true, label: config.label === 'none' ? 'ivory' : config.label })}>
                <i className="dot sd-dot-paint" />{s.custom}
              </button>
            </div>
            <div className="sd-size">
              <span>{s.labelSize}</span>
              <div className="sd-row">
                {(['long', 'short'] as const).map((k) => (
                  <button key={k} type="button" className="chip" disabled={config.label === 'none'} aria-pressed={(config.labelSize ?? 'long') === k} onClick={() => setConfig({ labelSize: k })}>
                    {k === 'long' ? s.sizeLong : s.sizeShort}
                  </button>
                ))}
              </div>
            </div>
            {custom ? (
              <LabelPainter aspect={labelAspect} onCanvas={onPaintCanvas} onChange={bumpPaint} />
            ) : (
              <label className="sd-input">
                <span>{s.brand}</span>
                <input value={config.brand} maxLength={16} placeholder={s.brandPlaceholder} disabled={config.label === 'none'}
                  onChange={(e) => setConfig({ brand: e.target.value })} />
              </label>
            )}
          </fieldset>

          <fieldset className="sd-group">
            <legend>{s.wax} <em>{config.wax ? waxLabel : s.noWax}</em></legend>
            <div className="sd-wax">
              <button type="button" className="sd-wx none" aria-pressed={!config.wax} aria-label={s.noWax} onClick={() => setConfig({ wax: null, waxName: undefined })} />
              {waxList.map((w) => (
                <button key={w.id} type="button" className={`sd-wx${w.pearl ? ' pearl' : ''}`} aria-pressed={config.wax === w.hex}
                  title={`${tx(w.name, lang)} · ${w.code}`} aria-label={tx(w.name, lang)} style={{ background: w.hex }}
                  onClick={() => setConfig({ wax: w.hex, waxName: `${tx(w.name, 'az')} · ${w.code}`, closure: config.closure === 'none' ? 'camus' : config.closure })} />
              ))}
              {!allWax && <button type="button" className="sd-more" onClick={() => setAllWax(true)}>{s.allWax}</button>}
            </div>
          </fieldset>

          <div className="sd-actions">
            <button type="button" className="btn btn-sky btn-lg" onClick={quote}>{s.cta}<Arrow /></button>
            <button type="button" className="btn btn-ghost btn-lg sd-reset" onClick={resetConfig} aria-label={s.reset}><Reset /></button>
          </div>
        </div>
      </div>
    </section>
  )
}
