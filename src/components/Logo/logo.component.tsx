import { LOGO_COLORS, MARK, WORDS } from '../../assets/logo/logo-paths'
import './logo.css'

type Props = {
  /** dark — açıq fon üçün (orijinal rənglər), light — tünd fon üçün (yazı ağ) */
  variant?: 'dark' | 'light'
  /** yalnız dairəvi işarə */
  markOnly?: boolean
  className?: string
  decorative?: boolean
}

/**
 * Caspian Global Trading loqosu — orijinal PNG-dən vektorlaşdırılmış konturlar.
 * Hər hissənin öz class-ı var (.lg-arcTop, .lg-wingSky, .lg-arcOcean, .lg-wingNavy, .lg-letter),
 * beləliklə GSAP ilə "parçalanmış → bütöv" animasiya edilə bilir.
 */
export default function Logo({ variant = 'dark', markOnly = false, className = '', decorative = false }: Props) {
  const light = variant === 'light'
  const text = light ? '#F2F7FA' : LOGO_COLORS.navy
  const navyWing = light ? '#E3F1FA' : LOGO_COLORS.navy
  const viewBox = markOnly ? '0 -2 276 240' : '0 -2 584 240'

  return (
    <svg
      className={`logo logo-${variant} ${className}`}
      viewBox={viewBox}
      {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': 'Caspian Global Trading' })}
    >
      <g className="lg-mark">
        <path className="lg-part lg-arcTop" fill={LOGO_COLORS.sky} d={MARK.arcTop} />
        <path className="lg-part lg-arcOcean" fill={LOGO_COLORS.ocean} d={MARK.arcOcean} />
        <path className="lg-part lg-wingSky" fill={LOGO_COLORS.sky} d={MARK.wingSky} />
        <path className="lg-part lg-wingNavy" fill={navyWing} d={MARK.wingNavy} />
      </g>
      {!markOnly && (
        <g className="lg-text" fill={text}>
          {WORDS.map((w, wi) => (
            <g key={w.word} className={`lg-word lg-word-${wi}`}>
              {w.letters.map((d, li) => (
                <path key={li} className="lg-letter" fillRule="evenodd" d={d} />
              ))}
            </g>
          ))}
        </g>
      )}
    </svg>
  )
}
