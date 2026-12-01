import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import useTranslation from '../../../../hooks/useTranslation'
import { useToast } from '../../../../context/ToastContext'

/** «Öz dizaynım» — sadə rəsm redaktoru (Paint kimi). Kətan birbaşa 3D etiketin teksturasıdır. */
type Tool = 'pen' | 'eraser' | 'text'
type Props = {
  /** etiketin en / hündürlük nisbəti (seçilmiş butulka və etiket ölçüsünə görə) */
  aspect: number
  /** kətan hazır olanda (və ölçüsü dəyişəndə) çağırılır */
  onCanvas: (c: HTMLCanvasElement) => void
  /** hər dəyişiklikdən sonra — 3D tekstura yenilənsin */
  onChange: () => void
}

const KEY = 'cgt.labelDesign'
const H = 1024
const BG = '#f4efe4'
const COLORS = ['#111111', '#ffffff', '#8e1020', '#c9a24b', '#14365c', '#1f6b45', '#7bc4f1', '#e0662b']
const FONT = '"Onest Variable", "Onest", system-ui, sans-serif'

function store(c: HTMLCanvasElement) {
  try {
    localStorage.setItem(KEY, c.toDataURL('image/png'))
    return true
  } catch {
    return false
  }
}
function stored(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

export default function LabelPainter({ aspect, onCanvas, onChange }: Props) {
  const t = useTranslation().studio.paint
  const { showToast } = useToast()
  const ref = useRef<HTMLCanvasElement>(null)
  const [tool, setTool] = useState<Tool>('pen')
  const [color, setColor] = useState('#111111')
  const [size, setSize] = useState(10)
  const [text, setText] = useState('')
  const bg = useRef(BG)
  const history = useRef<ImageData[]>([])
  const last = useRef<{ x: number; y: number } | null>(null)
  const raf = useRef(0)

  const ctx = () => ref.current!.getContext('2d', { willReadFrequently: true })!
  const changed = useCallback(() => {
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(onChange)
  }, [onChange])
  const snapshot = () => {
    const c = ref.current!
    history.current.push(ctx().getImageData(0, 0, c.width, c.height))
    if (history.current.length > 12) history.current.shift()
  }

  // ilk açılış: yadda saxlanmış dizayn və ya boş (krem) etiket
  useEffect(() => {
    const c = ref.current!
    c.height = H
    c.width = Math.round(H * Math.min(4, Math.max(0.3, aspect)))
    const g = ctx()
    g.fillStyle = BG
    g.fillRect(0, 0, c.width, c.height)
    const src = stored()
    if (src) {
      const img = new Image()
      img.onload = () => { g.drawImage(img, 0, 0, c.width, c.height); changed() }
      img.src = src
    }
    onCanvas(c)
    return () => cancelAnimationFrame(raf.current)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // butulka / etiket ölçüsü dəyişəndə kətanın nisbəti də dəyişir — rəsm yeni ölçüyə uyğunlaşdırılır
  useEffect(() => {
    const c = ref.current!
    const W = Math.round(H * Math.min(4, Math.max(0.3, aspect)))
    if (c.width === W) return
    const tmp = document.createElement('canvas')
    tmp.width = c.width
    tmp.height = c.height
    tmp.getContext('2d')!.drawImage(c, 0, 0)
    c.width = W
    const g = ctx()
    g.drawImage(tmp, 0, 0, W, H)
    history.current = []
    onCanvas(c)
    changed()
  }, [aspect]) // eslint-disable-line react-hooks/exhaustive-deps

  const point = (e: RPointerEvent<HTMLCanvasElement>) => {
    const c = ref.current!
    const r = c.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height }
  }
  const scale = () => ref.current!.width / ref.current!.getBoundingClientRect().width || 1

  const down = (e: RPointerEvent<HTMLCanvasElement>) => {
    e.preventDefault()
    const p = point(e)
    snapshot()
    const g = ctx()
    if (tool === 'text') {
      const s = text.trim()
      if (!s) { history.current.pop(); return }
      g.fillStyle = color
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.font = `600 ${Math.round(size * 5 * scale() * 0.6 + 14)}px ${FONT}`
      g.fillText(s, p.x, p.y)
      changed()
      return
    }
    ref.current!.setPointerCapture(e.pointerId)
    last.current = p
    g.fillStyle = tool === 'eraser' ? bg.current : color
    g.beginPath()
    g.arc(p.x, p.y, (size * scale()) / 2, 0, Math.PI * 2)
    g.fill()
    changed()
  }
  const move = (e: RPointerEvent<HTMLCanvasElement>) => {
    if (!last.current) return
    const p = point(e)
    const g = ctx()
    g.strokeStyle = tool === 'eraser' ? bg.current : color
    g.lineWidth = size * scale()
    g.lineCap = 'round'
    g.lineJoin = 'round'
    g.beginPath()
    g.moveTo(last.current.x, last.current.y)
    g.lineTo(p.x, p.y)
    g.stroke()
    last.current = p
    changed()
  }
  const up = () => { last.current = null }

  const fill = () => {
    snapshot()
    const c = ref.current!
    const g = ctx()
    bg.current = color
    g.fillStyle = color
    g.fillRect(0, 0, c.width, c.height)
    changed()
  }
  const undo = () => {
    const d = history.current.pop()
    if (!d) return
    ctx().putImageData(d, 0, 0)
    changed()
  }
  const clear = () => {
    snapshot()
    const c = ref.current!
    bg.current = BG
    const g = ctx()
    g.fillStyle = BG
    g.fillRect(0, 0, c.width, c.height)
    changed()
  }
  const addImage = (f: File | undefined) => {
    if (!f) return
    const url = URL.createObjectURL(f)
    const img = new Image()
    img.onload = () => {
      snapshot()
      const c = ref.current!
      const k = Math.min((c.width * 0.8) / img.width, (c.height * 0.8) / img.height)
      const w = img.width * k
      const h = img.height * k
      ctx().drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h)
      URL.revokeObjectURL(url)
      changed()
    }
    img.src = url
  }
  const save = () => {
    const ok = store(ref.current!)
    showToast(ok ? t.saved : t.saveError, ok ? 'success' : 'error')
  }
  const download = () => {
    const a = document.createElement('a')
    a.href = ref.current!.toDataURL('image/png')
    a.download = 'etiket-dizayn.png'
    a.click()
  }

  return (
    <div className="lp">
      <div className="lp-tools">
        <div className="sd-row">
          {(['pen', 'eraser', 'text'] as Tool[]).map((k) => (
            <button key={k} type="button" className="chip" aria-pressed={tool === k} onClick={() => setTool(k)}>{t[k]}</button>
          ))}
          <label className="chip lp-file">
            {t.image}
            <input type="file" accept="image/*" onChange={(e) => { addImage(e.target.files?.[0]); e.target.value = '' }} />
          </label>
        </div>
        {tool === 'text' && (
          <label className="sd-input lp-text">
            <span>{t.textHint}</span>
            <input value={text} maxLength={40} placeholder={t.textPlaceholder} onChange={(e) => setText(e.target.value)} />
          </label>
        )}
        <div className="lp-colors">
          {COLORS.map((c) => (
            <button key={c} type="button" className="sd-wx" aria-pressed={color === c} aria-label={c} style={{ background: c }} onClick={() => setColor(c)} />
          ))}
          <label className="sd-wx lp-pick" title={t.color} style={{ background: COLORS.includes(color) ? undefined : color }}>
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} aria-label={t.color} />
          </label>
          <label className="lp-size">
            <span>{t.size}</span>
            <input type="range" min={2} max={60} value={size} onChange={(e) => setSize(Number(e.target.value))} />
          </label>
        </div>
      </div>

      <div className="lp-board" style={{ aspectRatio: `${Math.min(4, Math.max(0.3, aspect))}`, width: `min(100%, ${Math.round(420 * Math.min(4, Math.max(0.3, aspect)))}px)` }}>
        <canvas ref={ref} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up} />
      </div>

      <div className="sd-row lp-actions">
        <button type="button" className="chip" onClick={fill}>{t.fill}</button>
        <button type="button" className="chip" onClick={undo}>{t.undo}</button>
        <button type="button" className="chip" onClick={clear}>{t.clear}</button>
        <span className="lp-gap" />
        <button type="button" className="chip lp-save" onClick={save}>{t.save}</button>
        <button type="button" className="chip" onClick={download}>{t.download}</button>
      </div>
    </div>
  )
}
