import type { Lang } from './current'

/**
 * Dil marşrutdan idarə olunur:
 *   /mehsullar          → AZ (əsas dil, prefikssiz)
 *   /en/mehsullar       → EN
 *   /ru/mehsullar       → RU
 */
const LANG_RE = /^\/(en|ru)(?=[/?#]|$)/

export const langOfPath = (pathname: string): Lang => (pathname.match(LANG_RE)?.[1] as Lang | undefined) ?? 'az'

/** Yoldan dil prefiksini çıxarır: /en/studio → /studio, /ru → / */
export function stripLang(path: string) {
  const p = path.replace(LANG_RE, '')
  return p === '' || p.startsWith('?') || p.startsWith('#') ? `/${p}` : p
}

/** Daxili yola dil prefiksi əlavə edir (təkrar çağırmaq təhlükəsizdir) */
export function withLang(path: string, lang: Lang) {
  if (!path.startsWith('/')) return path
  const p = stripLang(path)
  if (lang === 'az') return p
  return p === '/' ? `/${lang}` : p.startsWith('/?') || p.startsWith('/#') ? `/${lang}${p.slice(1)}` : `/${lang}${p}`
}
