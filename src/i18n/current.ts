/** Cari dil — React-dən kənar köməkçilər (formatVolume və s.) üçün. LanguageProvider yeniləyir. */
export type Lang = 'az' | 'en' | 'ru'
let current: Lang = 'az'
export const getLang = () => current
export const setCurrentLang = (l: Lang) => { current = l }

/** Mətni cari dildə qaytarır (sadə sətir olduqda olduğu kimi) */
export function tx(v: string | { az: string; en: string; ru: string } | undefined | null, lang: Lang = current): string {
  if (v == null) return ''
  return typeof v === 'string' ? v : v[lang] || v.en || v.az
}
