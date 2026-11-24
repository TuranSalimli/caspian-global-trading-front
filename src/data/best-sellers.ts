/**
 * Ən çox satılan 5 məhsul (slug) — "Seçilmişlər" lentində və "Hamısı" siyahısında ilk bu sıra ilə gəlir.
 * ARINA, VEGA, KUB, Bordo Avropa, Burqon Klassik.
 */
export const BEST_SELLERS = ['arina', 'vega', 'cub', 'bordo-europa-527775', 'bourgundy-classic-838875']

/** siyahıda yeri (ən çox satılanlar əvvəl, qalanları sonsuz) */
export const bestRank = (slug: string) => {
  const i = BEST_SELLERS.indexOf(slug)
  return i < 0 ? Infinity : i
}
