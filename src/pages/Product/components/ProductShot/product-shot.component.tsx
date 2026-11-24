import { useState, type CSSProperties } from 'react'
import { PHOTO_BOX } from '../../../../data/photo-boxes'
import './product-shot.css'

type Props = { id: number; src: string; alt: string; kind?: 'photo' | 'drawing'; onError?: () => void; cutout?: { big: string; ar: number } | null }

/**
 * Fotonun studiya fonunda göstərilməsi (3D baxışla eyni fon):
 *  • ağ fonlu fotolar (əsas 90 model) — butulkanın kənarlarına qədər kəsilir, ağ fon şəffaflaşır,
 *    şəffaf şüşə isə yarımşəffaf qalır (real şüşə kimi);
 *  • fonsuz (şəffaf) kataloq şəkilləri — olduğu kimi;
 *  • çertyoj — "blueprint": açıq xətlər tünd göy fonda.
 * Butulka döşəmənin üstündə dayanır, altında kölgə və yumşaq əks var; mobil və desktopda tam görünür.
 */
export default function ProductShot({ id, src, alt, kind = 'photo', onError, cutout }: Props) {
  // hazır yüksək keyfiyyətli fonsuz foto (əsas 90 model) — filtr və kəsmə lazım deyil
  const [cutFail, setCutFail] = useState(false)
  if (kind === 'photo' && cutout && !cutFail) {
    return (
      <div className="shot shot-photo shot-cut">
        <div className="shot-area">
          <div className="shot-fig" style={{ ['--ar' as string]: cutout.ar }}>
            <img src={cutout.big} alt={alt} decoding="async" onError={() => setCutFail(true)} />
          </div>
        </div>
        <span className="shot-shadow" aria-hidden="true" />
      </div>
    )
  }
  return <KeyedShot id={id} src={src} alt={alt} kind={kind} onError={onError} />
}

/** Ehtiyat yol: ağ fonlu foto brauzerdə SVG filtrlə şəffaflaşdırılır */
function KeyedShot({ id, src, alt, kind = 'photo', onError }: Props) {
  // ölçülər yalnız ölçdüyümüz orijinal fotolara aiddir (admin başqa şəkil qoyubsa — kəsmədən göstərilir)
  const box = kind === 'photo' && /heliosglass\.ru|glass-decor\.ru|luchglass\.ru/.test(src) ? PHOTO_BOX[id] : undefined
  const [ar, setAr] = useState<number | null>(null)
  let style: CSSProperties | undefined
  let imgStyle: CSSProperties | undefined
  if (box) {
    const [x0, y0, x1, y1, W, H] = box
    const bw = x1 - x0, bh = y1 - y0
    style = { ['--ar' as string]: ((bw * W) / (bh * H)).toFixed(4) }
    imgStyle = { width: `${100 / bw}%`, height: `${100 / bh}%`, left: `${(-x0 / bw) * 100}%`, top: `${(-y0 / bh) * 100}%` }
  } else if (ar) {
    style = { ['--ar' as string]: ar.toFixed(4) }
  }
  return (
    <div className={`shot shot-${kind}${box ? ' shot-keyed' : ''}`}>
      <svg width="0" height="0" className="shot-defs" aria-hidden="true">
        {/* ağ fonu şəffaf edir: alpha = 3·(3 − (R+G+B)) — ağ → 0, açıq şüşə → yarımşəffaf, tünd → tam */}
        <filter id="shot-key" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -3 -3 -3 0 9" />
        </filter>
      </svg>
      <div className="shot-area">
        <div className="shot-fig" style={style}>
          <img src={src} alt={alt} style={imgStyle} referrerPolicy="no-referrer" decoding="async"
            onLoad={(e) => { if (!box) setAr(e.currentTarget.naturalWidth / Math.max(1, e.currentTarget.naturalHeight)) }}
            onError={onError} />
        </div>
      </div>
      {kind === 'photo' && <span className="shot-shadow" aria-hidden="true" />}
    </div>
  )
}
