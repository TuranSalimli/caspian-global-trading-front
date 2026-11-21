import * as THREE from 'three'
import { LABEL, type LabelKey } from './presets'

const DISPLAY = '"Unbounded Variable", "Unbounded", system-ui, sans-serif'
const BODY = '"Geologica Variable", "Geologica", system-ui, sans-serif'

/** Etiket üçün canlı canvas teksturası — istifadəçinin yazdığı brend adı ilə. aspect = en / hündürlük */
export function makeLabelTexture(theme: LabelKey, brand: string, sub: string, aspect = 0.8) {
  const t = LABEL[theme]
  const H = 900
  const W = Math.round(H * aspect)
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')!
  g.fillStyle = t.bg
  g.fillRect(0, 0, W, H)

  // kağız teksturası
  g.globalAlpha = 0.05
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = i % 2 ? '#000' : '#fff'
    g.fillRect(Math.random() * W, Math.random() * H, 2, 2)
  }
  g.globalAlpha = 1

  const pad = Math.min(W, H) * 0.06
  g.strokeStyle = t.accent
  g.lineWidth = 4
  g.strokeRect(pad, pad, W - pad * 2, H - pad * 2)
  g.lineWidth = 1.5
  g.strokeRect(pad + 14, pad + 14, W - pad * 2 - 28, H - pad * 2 - 28)

  const cx = W / 2
  // emblem — loqodakı dairə + qanad motivi
  const er = Math.min(W, H) * 0.075
  const ey = H * 0.24
  g.lineWidth = 6
  g.beginPath()
  g.arc(cx, ey, er, Math.PI * 0.9, Math.PI * 2.1)
  g.stroke()
  g.beginPath()
  g.moveTo(cx - er * 1.5, ey + er * 0.35)
  g.quadraticCurveTo(cx, ey + er * 0.1, cx + er * 1.35, ey - er * 0.45)
  g.stroke()

  const name = (brand.trim() || 'CASPIAN').toUpperCase().slice(0, 16)
  g.fillStyle = t.ink
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  let size = H * 0.13
  const maxW = W - pad * 2 - 60
  const font = (sz: number) => `600 ${sz}px ${DISPLAY}`
  g.font = font(size)
  while (g.measureText(name).width > maxW && size > 20) {
    size -= 2
    g.font = font(size)
  }
  g.fillText(name, cx, H * 0.47)

  g.fillStyle = t.accent
  g.fillRect(cx - W * 0.12, H * 0.57, W * 0.24, 3)

  g.fillStyle = t.ink
  g.globalAlpha = 0.85
  let s2 = H * 0.042
  g.font = `500 ${s2}px ${BODY}`
  const subU = sub.toUpperCase()
  while (g.measureText(subU).width > maxW && s2 > 12) {
    s2 -= 1
    g.font = `500 ${s2}px ${BODY}`
  }
  g.fillText(subU, cx, H * 0.65)
  g.globalAlpha = 0.6
  g.font = `400 ${H * 0.032}px ${BODY}`
  g.fillText('MADE IN AZERBAIJAN', cx, H * 0.78)
  g.globalAlpha = 1

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}
