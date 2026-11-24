// Caspian Global Trading məhsul kataloqu.
// Mənbə: caspianglobaltrading.com (public API: caspian-vercel.vercel.app/api/public/products).
// Bu fayl offline / ehtiyat versiyadır — services/products.ts canlı API-ni yoxlayır və alınmasa bunu istifadə edir.

import type { GlassKey } from '../components/Bottle3D/presets'
import { getLang } from '../i18n/current'

/** premium/standart/klassik — əsas 90 model (hamısı 3D); sarab — 3D-li şərab/şampan; katalog — 3D-siz geniş kataloq */
export type Series = 'premium' | 'standart' | 'klassik' | 'sarab' | 'katalog'
/** Kataloq kateqoriyaları */
export type Category = 'spirits' | 'vodka' | 'wine' | 'champagne' | 'cognac' | 'beer' | 'soft' | 'water' | 'milk' | 'oil' | 'jars' | 'pharma'
export const CATEGORIES: Category[] = ['spirits', 'vodka', 'wine', 'champagne', 'cognac', 'beer', 'soft', 'water', 'milk', 'oil', 'jars', 'pharma']
/** 3 dildə mətn */
export type L10n = { az: string; en: string; ru: string }
export type BottleShape = 'vodka' | 'slim' | 'square' | 'barrel' | 'cone' | 'wine' | 'whisky' | 'flask' | 'decanter' | 'jar' | 'champagne'

export type BottleVariant = {
  /** ml */
  capacity: number
  /** mm */
  height?: number
  /** q */
  weight?: number
  /** mm */
  diameter?: number
  /** boğaz ölçüsü, mm */
  neck?: string
  /** venc (bağlama) tipi */
  finish?: string
  /** düzbucaqlı kəsik ölçüsü, məs. "80.8×54.4" */
  size?: string
  /** dolum səviyyəsi, mm */
  fill?: number
}

export type Bottle = {
  /** admin paneldə "featured" (ən çox satılan) işarəsi */
  featured?: boolean
  id: number
  slug: string
  name: string
  /** adın 3 dildə variantı (varsa) */
  names?: L10n
  series: Series
  cat: Category
  /** 3D modeli var? (yoxdursa yalnız foto + çertyoj) */
  has3d: boolean
  image: string
  /** texniki çertyoj şəkli */
  drawing?: string
  /** artikul / kod */
  code?: string
  /** mövcud şüşə rəngləri */
  colors?: string[]
  /** 3D-də şüşə rəngi */
  glass?: GlassKey
  shape: BottleShape
  variants: BottleVariant[]
}

export type SimpleProduct = {
  id: number
  name: string | L10n
  image: string
  text?: string | L10n
  tag?: string
  specs?: { l: L10n; v: string | L10n }[]
  /** foto kartı tam doldursun (object-fit: cover) */
  cover?: boolean
}

export type WaxColor = {
  id: number
  name: string | L10n
  code: string
  hex: string
  image: string
  pearl?: boolean
}

const CYR: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o',
  п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
}
/** URL üçün slug — kiril kodları latına çevrilir (КЦ-П-42 → kts-p-42) */
export const slugify = (s: string) =>
  s.toLowerCase().split('').map((ch) => CYR[ch] ?? ch).join('').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

/* ---------------------------------------------------------------- Premium (Helios) */
const H = 'https://heliosglass.ru/sites/default/files/styles/product_on_page/public/2025-12/'
type HRow = [id: number, name: string, cap: number[], h: number[], w: number[], d: number[], img: string, shape: BottleShape]
const helios: HRow[] = [
  [1696, 'HILL', [500, 700, 1000], [292, 323, 346], [590, 750, 940], [64, 72, 82], '%D0%A5%D0%98%D0%9B%202.jpg.webp?itok=M1UZQxy-', 'slim'],
  [1697, 'LUX', [500, 700, 1000], [], [], [], '%D0%9B%D0%AE%D0%9A%D0%A1%20_0.jpg.webp?itok=5URhOxv2', 'vodka'],
  [1698, 'VEGA', [500, 700, 1000], [302, 325, 345], [640, 750, 920], [57, 64, 85], '%D0%92%D0%95%D0%93%D0%90%20.jpg.webp?itok=R4n0h-Ws', 'slim'],
  [1699, 'KEG', [500, 700, 1000], [280, 311, 346], [520, 655, 820], [67, 76, 85], '%D0%9A%D0%95%D0%93%202.jpg.webp?itok=l6B9_FOp', 'barrel'],
  [1700, 'ARINA', [250, 500, 700, 1000], [241, 296, 325, 346], [360, 630, 810, 950], [54, 67, 65, 75], '%D0%90%D0%A0%D0%98%D0%9D%D0%90%20%202.jpg.webp?itok=uD-woxJ-', 'vodka'],
  [1701, 'ARINA II', [500, 700, 1000], [290, 320, 342], [500, 650, 820], [65, 73, 83], '%D0%90%D0%A0%D0%98%D0%9D%D0%902%202.jpg.webp?itok=6gv2pH1h', 'vodka'],
  [1702, 'ROLL', [250, 500, 700, 1000], [231, 292, 310, 345], [350, 600, 800, 1000], [54, 67, 77, 85], '%D0%A0%D0%9E%D0%9B%20.jpg.webp?itok=KFqm0quA', 'vodka'],
  [1703, 'ROLL II', [500, 700, 1000], [286, 303, 335], [500, 650, 845], [65, 74, 83], '%D0%A0%D0%9E%D0%9B2%202.jpg.webp?itok=_Cr5J8Ac', 'vodka'],
  [1704, 'AVANGARD', [500, 700, 1000], [283, 312, 342], [500, 625, 796], [66, 73, 62], '%D0%90%D0%92%D0%90%D0%9D%D0%93%D0%90%D0%A0%D0%94%20.jpg.webp?itok=nAwDyQDB', 'slim'],
  [1705, 'DEBOSS', [500, 700, 1000], [269, 298, 320], [525, 650, 845], [67, 75, 83], '%D0%94%D0%95%D0%91%D0%9E%D0%A1%20.jpg.webp?itok=G28u-s4M', 'vodka'],
  [1706, 'ALTAI', [500, 700, 1000], [286, 308, 342], [465, 750, 960], [64, 76, 84], '%D0%90%D0%9B%D0%A2%D0%90%D0%99%202.jpg.webp?itok=6jVWp2aJ', 'vodka'],
  [1707, 'LIKER', [500], [334], [440], [73], '%D0%9B%D0%B8%D0%BA%D0%B5%D1%80.jpg.webp?itok=vq7GR_Bn', 'wine'],
  [1708, 'FRANS', [350, 500], [319, 343], [535, 620], [65, 56], '%D0%A4%D0%A0%D0%90%D0%9D%D0%A1%20.jpg.webp?itok=r3z_vhRU', 'slim'],
  [1709, 'TOP', [500, 700, 1000], [223, 247, 275], [510, 635, 810], [66, 73, 82], '%D0%A2%D0%9E%D0%9F%202.jpg.webp?itok=vdInDJyJ', 'whisky'],
  [1710, 'CUB', [500, 700, 1000], [199, 221, 244], [465, 575, 815], [69, 76, 85], '%D0%9A%D0%A3%D0%91%202.jpg.webp?itok=edJDYU_C', 'square'],
  [1711, 'NEVA', [500, 700], [280, 311], [585, 810], [63, 71], '%D0%9D%D0%95%D0%92%D0%90%20.jpg.webp?itok=_lf3pcRY', 'vodka'],
  [1712, 'CROWN', [500, 700], [223, 243], [470, 600], [93, 104], '%D0%9A%D0%A0%D0%90%D0%A3%D0%9D.jpg.webp?itok=XKuQpAlL', 'decanter'],
  [1713, 'TUBE', [500, 700, 1000], [234, 261, 290], [560, 780, 960], [72, 80, 90], '%D0%A2%D0%A3%D0%91%D0%95.jpg.webp?itok=EuBJmOCr', 'whisky'],
  [1714, 'GRADUS', [500, 700, 1000], [214, 242, 266], [570, 750, 890], [80, 89, 98], '%D0%93%D0%A0%D0%90%D0%94%D0%A3%D0%A1%20.jpg.webp?itok=6sQi_t30', 'square'],
  [1715, 'STANDART', [250, 500, 700, 1000], [173, 215, 240, 262], [345, 510, 750, 890], [63, 78, 87, 97], '%D0%A1%D0%A2%D0%90%D0%9D%D0%94%D0%90%D0%A0%D0%A2%20.jpg.webp?itok=vFJg3T0Z', 'whisky'],
  [1716, 'LUNA', [250, 500, 700, 1000], [209, 272, 304, 334], [235, 370, 455, 560], [52, 62, 69, 78], '%D0%9B%D0%A3%D0%9D%D0%90%202.jpg.webp?itok=59bK3Ndt', 'vodka'],
  [1717, 'BONYA', [500, 700, 1000], [221, 245, 274], [445, 545, 700], [69, 77, 86], '%D0%91%D0%9E%D0%9D%D0%AF%20.jpg.webp?itok=GCyaR0zs', 'whisky'],
  [1718, 'STANDART II', [250, 500, 700, 1000], [169, 213, 237, 263], [240, 413, 513, 670], [62, 78, 84, 95], '%D0%A1%D0%A2%D0%90%D0%9D%D0%94%D0%90%D0%A0%D0%A2%202%202.jpg.webp?itok=M4fmsITc', 'whisky'],
  [1719, 'CONE', [500, 700, 1000], [240, 265, 295], [620, 775, 980], [74, 82, 91], 'CONE%20_3.jpg.webp?itok=hjZRfFp5', 'cone'],
  [1720, 'HELSINKI', [500], [279], [535], [67], '%D0%A5%D0%95%D0%9B%D0%AC%D0%A1%D0%95%D0%9D%D0%9A%D0%98%20.jpg.webp?itok=Tv8KaVDZ', 'vodka'],
  [1721, 'KUPAZH', [500, 700], [248, 284], [395, 475], [72, 79], '%D0%9A%D0%A3%D0%9F%D0%90%D0%96%20.jpg.webp?itok=Jf9eoz1I', 'wine'],
  [1722, 'ROSA', [500, 750], [245, 266], [290, 405], [72, 84], '%D0%A0%D0%9E%D0%A1%D0%90%20.jpg.webp?itok=_SZ6EfNh', 'decanter'],
  [1723, 'ICE CUBE', [250, 500, 700, 1000], [210, 255, 277, 295], [260, 410, 530, 680], [50, 60, 67, 76], '%D0%90%D0%99%D0%A1%D0%9A%D0%A3%D0%91%202.jpg.webp?itok=3GxGbB5B', 'square'],
  [1724, 'SPI', [1000], [302], [560], [86], '%D0%A1%D0%9F%D0%98%202.jpg.webp?itok=JmqpB7AW', 'vodka'],
  [1725, 'BORDO', [750], [310], [490], [75], '%D0%91%D0%9E%D0%A0%D0%94%D0%9E%20.jpg.webp?itok=vzxHnfE0', 'wine'],
  [1726, 'RODNIK', [500, 750], [255, 286], [430, 570], [76, 87], '%D0%A0%D0%9E%D0%94%D0%9D%D0%98%D0%9A%20.jpg.webp?itok=VWzqg2Uf', 'whisky'],
  [1727, 'BURBON', [500], [227], [420], [82], '%D0%91%D0%A3%D0%A0%D0%91%D0%9E%D0%9D%202.jpg.webp?itok=5DMDUM0I', 'whisky'],
  [1728, 'GRAFIN', [500], [210], [440], [70], '%D0%93%D0%A0%D0%90%D0%A4%D0%98%D0%9D%20.jpg.webp?itok=jX1v0nYJ', 'decanter'],
  [1729, 'ORIGINAL', [250, 500, 700, 750, 1000], [231, 293, 323, 325, 345], [350, 320, 425, 530, 500], [54, 64, 71, 74, 85], '%D0%9E%D0%A0%D0%98%D0%93%D0%98%D0%9D%D0%90%D0%9B%D0%AC%D0%9D%D0%90%D0%AF%202.jpg.webp?itok=gg16h8qg', 'vodka'],
  [1730, 'PRIMA', [500], [289], [380], [65], '%D0%9F%D0%A0%D0%98%D0%9C%D0%90%202.jpg.webp?itok=UtWhQs5Y', 'vodka'],
  [1731, '1.75', [1750], [338], [940], [89], '1_75%202.jpg.webp?itok=zKKK76Gf', 'vodka'],
  [1732, 'CLASSIC', [350, 500, 700], [246, 281, 320], [300, 375, 490], [60, 65, 72], '%D0%9A%D0%9B%D0%90%D0%A1%D0%98%D0%9A%202.jpg.webp?itok=o0cPW-cv', 'vodka'],
  [1733, 'BRENDI', [350, 500], [222, 286], [315, 425], [61, 70], '%D0%91%D0%A0%D0%95%D0%9D%D0%94%D0%98.jpg.webp?itok=mRBIiAmM', 'flask'],
  [1734, 'BRENDI II', [500], [286], [425], [70], '%D0%91%D0%A0%D0%95%D0%9D%D0%94%D0%98%202%202.jpg.webp?itok=zIN1Gbp2', 'flask'],
  [1735, 'VESNA', [100, 500], [170, 292], [125, 400], [39, 63], '%D0%92%D0%95%D0%A1%D0%9D%D0%90%20_1.jpg.webp?itok=QC4I9B83', 'slim'],
  [1736, 'WHISKY', [500, 700], [239, 259], [400, 505], [89, 84], '%D0%92%D0%98%D0%A1%D0%9A%D0%98%202.jpg.webp?itok=q7T4iWgv', 'whisky'],
  [1737, 'EVRO 235', [235], [65], [160], [77], '%D0%91%D0%B0%D0%BD%D0%BA%D0%B0%20235%202.jpg.webp?itok=_A1idxSc', 'jar'],
  [1738, 'EVRO 350', [350], [96], [230], [77], '%D0%91%D0%90%D0%9D%D0%9A%D0%90%20350%202.jpg.webp?itok=7-YDC57B', 'jar'],
]

/* ---------------------------------------------------------------- Standart (Glass-Decor) */
const G = 'https://glass-decor.ru/upload/r1/'
type GRow = [id: number, name: string, cap: number[], neck: string[], w: number[], h: number[], collar: string[], img: string, shape: BottleShape]
const glassDecor: GRow[] = [
  [1815, 'Vita', [500, 700, 1000], ['28,5/18,5', '33,5/18,5', '31,8'], [620, 890, 855], [291.8, 324.3, 334.4], ['Camus', 'Camus', ''], '07_VITA_500_CAMUS.jpg', 'vodka'],
  [1816, 'Alpha', [500], ['27,1'], [300], [263], ['Vintli'], '01_Alfa_500.jpg', 'vodka'],
  [1817, 'Aqua', [200, 500, 750, 1000], ['31,8', '31,8', '31,8', '31,8'], [191, 370, 492, 612], [147.3, 215.1, 246.8, 278], ['GPI', 'GPI', 'GPI', 'GPI'], 'AQUA_500.jpg', 'whisky'],
  [1818, 'Derby embossing', [500, 700, 1000], ['29/18,5', '29/18,5', '29/18,5'], [385, 484, 616], [228.8, 252.5, 280.9], ['Camus', 'Camus', 'Camus'], '01_DERBY_500e.jpg', 'whisky'],
  [1819, 'Champagne', [750], ['34/18'], [655], [300], ['Ş (şampan)'], '09_SHAMPANKA_750.jpg', 'champagne'],
  [1820, 'OST', [500], ['27/17,5'], [370], [291], ['Camus'], '08_OST_CAMUS_500.jpg', 'vodka'],
  [1821, 'Derby', [500, 700, 1000], ['29/18,5', '29/18,5', '29/18,5'], [385, 484, 616], [228.8, 252.5, 280.9], ['Camus', 'Camus', 'Camus'], '02_DERBY_500.jpg', 'whisky'],
  [1822, 'Bali', [500, 700, 1000], ['31,85', '31,85', '31,85'], [425, 520, 630], [190, 210.1, 233.3], ['GPI', 'GPI', 'GPI'], '04_Bali_500.jpg', 'decanter'],
  [1823, 'KV', [100], ['27,1'], [160], [127], ['Vintli'], '02_KV_100.jpg', 'square'],
  [1824, 'Quadro', [500, 700, 1000], ['40/28', '40/28', '40/28'], [470, 550, 755], [147.2, 161.3, 180], ['Camus', 'Camus', 'Camus'], 'QUADRO_500.jpg', 'square'],
  [1825, 'Standart flask', [250], ['27,1'], [265], [170], ['Vintli'], 'GOST_FLUAJKA.jpg', 'flask'],
]

/* ---------------------------------------------------------------- Klassik (Luch) */
const L = 'https://luchglass.ru/uploads/s/q/j/w/qjwxeaat6jch/img/full_'
type LRow = [id: number, code: string, cap: number, img: string]
const luch: LRow[] = [
  [1830, 'КЦ-П-42-Б-700', 700, 'I09xGRvD'], [1831, 'АР-П-29-А-1000', 1000, 'zO78IFTO'], [1832, 'АР-П-29-А-700', 700, 'IFqDCCNr'],
  [1833, 'АР-П-27-А-500', 500, 'mwPBcUL9'], [1834, 'АР-П-24-250', 250, '6SV0qwEW'], [1835, 'АР-В-25-1-250', 250, 'nHzKvxH5'],
  [1836, 'АР-П-23-200', 200, '4KlIEs3x'], [1837, 'АР-В-22-1-100', 100, 'DnHfTW42'], [1838, 'ТСР-П-43-700', 700, 'GaLIGvqP'],
  [1839, 'ТСР-П-40-Б-500', 500, 'CoARKil4'], [1840, 'ТР-П-29-В-500', 500, '18oxujLg'], [1841, 'ТР-П-40-Б-250', 250, 'S03FSkRB'],
  [1842, 'ТР-П-29-250', 250, 'dkysZaC1'], [1843, 'АДМ-П-29-В1-700', 700, 'EcnnFugb'], [1844, 'АДМ-П-29-В-500', 500, 'aoAKpW1O'],
  [1845, 'ПТ-П-27-500', 500, 'CB9cc31Z'], [1846, 'ПТ-П-27-250', 250, 'BFmjgNYD'], [1847, 'СТР-П-29-700', 700, 'D7xACeV3'],
  [1848, 'СТР-П-29-500', 500, 'crYN1JyP'], [1849, 'МНТ-П-29-700/750', 750, 'Ck51LEDG'], [1850, 'МНТ-П-29-500', 500, 'zHnnnrDv'],
  [1851, 'МНТ-В-31-3-500', 500, 'ic1NrKbG'], [1852, 'ХНГ-П-36-Б-500', 500, 'NKhHkAwG'], [1853, 'ГРЦ-П-29-А2-500', 500, 'EUq3Mrne'],
  [1854, 'ВРВ-П-27-Б-500', 500, 'voiXD9bv'], [1855, 'СР-П-29-500', 500, 'iKAr5mNt'], [1856, 'АРК-П-29-700/750', 750, 'T8veHJBz'],
  [1857, 'АРК-П-29-500', 500, 'aVLMhR6l'], [1858, 'ТБЛ-П-30-700/750', 750, 'xKmXLva6'], [1859, 'ТБЛ-П-30-Б1-500', 500, 'taRJFikX'],
  [1860, 'БР2-П-40-Б-700/750', 750, 'DeJDbxH2'], [1861, 'БР2-П-40-Б-500', 500, 'TpiQmv0Y'], [1862, 'БР-2П-29-700/750', 750, 'p4l02qyL'],
  [1863, 'БР2-П-29-500', 500, 'IZWIkwiC'], [1864, 'БНК-П-28-500', 500, 'rLi40Yn0'], [1865, 'БНК-В-28-2-500', 500, 'j8nWYAPj'],
]

/** Kodda boğaz tipi: П = kolpak altı, В = vintli; rəqəm boğaz diametri (mm) */
function luchFinish(code: string) {
  const m = code.match(/-(\d?П|В)-(\d{2})/)
  if (!m) return {}
  return { neck: m[2], finish: m[1].includes('В') ? 'Vintli (B)' : 'Kolpak altı (П)' }
}
function luchShape(code: string): BottleShape {
  if (/^(БР|ТБЛ|ХНГ)/.test(code)) return 'whisky'
  if (/^(КЦ|ТСР)/.test(code)) return 'decanter'
  if (/^ПТ/.test(code)) return 'flask'
  if (/^(АРК|МНТ)/.test(code)) return 'wine'
  return 'vodka'
}

export const bottles: Bottle[] = [
  ...helios.map(([id, name, cap, h, w, d, img, shape]): Bottle => ({
    id, name, shape, series: 'premium', cat: 'spirits', has3d: true, slug: slugify(name),
    image: H + img,
    variants: cap.map((c, i) => ({ capacity: c, height: h[i] || undefined, weight: w[i] || undefined, diameter: d[i] || undefined })),
  })),
  ...glassDecor.map(([id, name, cap, neck, w, h, collar, img, shape]): Bottle => ({
    id, name, shape, series: 'standart', cat: 'spirits', has3d: true, slug: slugify(name), image: G + img,
    variants: cap.map((c, i) => ({ capacity: c, height: h[i], weight: w[i], neck: neck[i], finish: collar[i] || undefined })),
  })),
  ...luch.map(([id, code, cap, img]): Bottle => ({
    id, name: code, shape: luchShape(code), series: 'klassik', cat: 'spirits', has3d: true, slug: slugify(code), image: `${L}${img}.jpg`,
    variants: [{ capacity: cap, ...luchFinish(code) }],
  })),
]

/* ---------------------------------------------------------------- Qapaqlar */
const T = 'https://static.tildacdn.com/'
const t3 = (az: string, en: string, ru: string): L10n => ({ az, en, ru })
export const closures: SimpleProduct[] = [
  { id: 1866, image: T + 'tild3866-6637-4533-a338-303463353565/v_View010008.png', tag: 'Guala',
    name: t3('«Guala» çoxkomponentli polimer qapaq', '«Guala» multi-component polymer cap', 'Многокомпонентный полимерный колпачок «Guala»'),
    text: t3('Təkrar doldurmadan qoruyan, premium araq və konyak brendləri üçün dekorativ qapaq.', 'Decorative anti-refill cap for premium vodka and cognac brands.', 'Декоративный колпачок с защитой от повторного наполнения для премиальных брендов водки и коньяка.') },
  { id: 1867, image: T + 'tild3062-6536-4832-b132-343065313161/kolpak-polimerniy.jpg', tag: 'K-30',
    name: t3('Polimer kolpak K-30', 'Polymer cap K-30', 'Полимерный колпачок К-30'),
    text: t3('Butulkanın vencinə bərkidilir və hermetik bağlanma təmin edir. İlk açılış lenti ilə açılır.', 'Fixed onto the bottle finish for a hermetic seal. Opened with a tamper-evident tear strip.', 'Фиксируется на венчике горла и обеспечивает герметичность. Вскрывается по ленте первого вскрытия.') },
  { id: 1868, image: T + 'tild3462-3530-4530-a438-653464663766/0023.png', tag: 'B-28',
    name: t3('Polimer kolpak B-28', 'Polymer cap B-28', 'Полимерный колпачок В-28'),
    text: t3('B-28 vintli venc üçün — alüminium qapaqlardan fərqli olaraq xüsusi avadanlıq tələb etmir.', 'For the B-28 screw finish — unlike aluminium caps, it needs no special capping equipment.', 'Для винтового венчика В-28 — в отличие от алюминиевых колпачков не требует специального оборудования.') },
  { id: 1869, image: T + 'tild3133-3266-4732-b737-323437393138/2.png', tag: 'Wine',
    name: t3('Polimer şərab tıxacı', 'Polymer wine stopper', 'Полимерная винная пробка'),
    text: t3('Şərab butulkaları üçün sıx və gigiyenik polimer tıxac.', 'A tight, hygienic polymer stopper for wine bottles.', 'Плотная и гигиеничная полимерная пробка для винных бутылок.') },
  { id: 1870, image: T + 'tild3263-3636-4130-a661-316261363135/0004.png', tag: 'Camus',
    name: t3('«Camus» T-tıxac (tökmə, birkomponentli)', '«Camus» T-stopper (moulded, one-piece)', 'Т-пробка «Camus» (литая, однокомпонентная)'),
    text: t3('Konyak və brendi üçün klassik T-formalı tıxac.', 'Classic T-shaped stopper for cognac and brandy.', 'Классическая Т-образная пробка для коньяка и бренди.') },
  { id: 1871, image: T + 'tild3533-3434-4134-a665-333330653231/4.png', tag: 'Camus',
    name: t3('«Camus» T-tıxac (ikikomponentli)', '«Camus» T-stopper (two-piece)', 'Т-пробка «Camus» (двухкомпонентная)'),
    text: t3('Başlıq və gövdəsi ayrı materialdan — fərdi dizayn imkanı.', 'Head and shank in different materials — room for a custom design.', 'Головка и ножка из разных материалов — возможен индивидуальный дизайн.') },
  { id: 1872, image: T + 'tild6134-3634-4137-a564-326264326234/2__500.png', tag: 'Premium',
    name: t3('«Camus» T-tıxac (alüminium dekorlu)', '«Camus» T-stopper (aluminium decor)', 'Т-пробка «Camus» (с алюминиевым декором)'),
    text: t3('Alüminium başlıqlı premium T-tıxac.', 'Premium T-stopper with an aluminium head.', 'Премиальная Т-пробка с алюминиевой головкой.') },
  { id: 1873, image: T + 'tild6366-3435-4232-a532-623631656661/0032.png', tag: 'Dozator',
    name: t3('Dozatorlu tökücü tıxac', 'Pourer stopper with dispenser', 'Пробка-дозатор'),
    text: t3('Çıxarılmayan dozator və müxtəlif rəng/materialda başlıq. İstəyə görə təkrar doldurmaya qarşı kürəcikli.', 'Non-removable pourer with a head in various colours and materials. Optional anti-refill ball.', 'Несъёмный дозатор и головка разных цветов и материалов. По желанию — с шариком против повторного наполнения.') },
  { id: 1874, image: T + 'tild3531-3337-4362-b332-366134343335/--.png', tag: '28 mm',
    name: t3('JD polimer qapaq', 'JD polymer cap', 'Полимерный колпачок JD'),
    text: t3('28 mm boğazlı PET butulkalar üçün, ilk açılış halqası ilə. Müxtəlif rənglərdə.', 'For 28 mm PET bottle necks, with a tamper ring. Available in many colours.', 'Для ПЭТ-бутылок с горлом 28 мм, с кольцом первого вскрытия. Разные цвета.') },
  { id: 1875, image: T + 'tild6666-3835-4738-b030-663934653537/--.jpg', tag: '28 mm',
    name: t3('Flip-top qapaq', 'Flip-top cap', 'Колпачок Flip-top'),
    text: t3('Kosmetika və qida məhsullarının PET flakonları üçün. Geniş rəng seçimi.', 'For PET bottles of cosmetics and food products. Wide choice of colours.', 'Для ПЭТ-флаконов косметики и пищевых продуктов. Большой выбор цветов.') },
  { id: 1876, image: T + 'tild6562-3863-4239-b361-326532333236/probka-kendo.png', tag: 'Kendo',
    name: t3('«Kendo» tıxacı', '«Kendo» stopper', 'Пробка «Кендо»'),
    text: t3('Spirtli içkilər üçün dekorativ tıxac.', 'Decorative stopper for spirits.', 'Декоративная пробка для крепких напитков.') },
  { id: 1877, image: T + 'tild6633-3037-4231-a137-306437353239/_2.png', tag: 'Capsule',
    name: t3('Termoyığılan kapsul', 'Heat-shrink capsule', 'Термоусадочный колпачок'),
    text: t3('Qızdırıldıqda boğazın formasını alır və tıxacı etibarlı şəkildə fiksasiya edir.', 'Takes the shape of the neck when heated and holds the stopper firmly in place.', 'При нагреве принимает форму горла и надёжно фиксирует пробку.') },
  { id: 1878, image: T + 'tild6139-3365-4032-b230-616532353865/1234.png', tag: 'Capsule',
    name: t3('Polilaminat kapsul', 'Polylaminate capsule', 'Полиламинатный колпачок'),
    text: t3('Saxtakarlıq riskini azaldan yüksək texnologiyalı kapsul. Hər müştəri üçün fərdi dizayn.', 'High-tech capsule that reduces the risk of counterfeiting. Custom design for every client.', 'Высокотехнологичный колпачок, снижающий риск подделки. Индивидуальный дизайн для каждого клиента.') },
]

/* ---------------------------------------------------------------- Etiketlər */
const P = 'https://pressrost.ru/assets/images/Products/alco/'
export const labels: SimpleProduct[] = [
  { id: 1810, image: P + 'etiketka-alkogol-6.jpg', tag: 'Alcohol', name: t3('Spirtli içki etiketləri', 'Spirits labels', 'Этикетки для алкоголя') },
  { id: 1811, image: P + 'etiketka-alkogol-1.jpg', tag: 'Vodka', name: t3('Araq etiketləri — I', 'Vodka labels — I', 'Этикетки для водки — I') },
  { id: 1812, image: P + 'etiketka-alkogol-2.jpg', tag: 'Vodka', name: t3('Araq etiketləri — II', 'Vodka labels — II', 'Этикетки для водки — II') },
  { id: 1813, image: P + 'etiketka-alkogol-4.jpg', tag: 'Vodka', name: t3('Araq etiketləri — III', 'Vodka labels — III', 'Этикетки для водки — III') },
  { id: 1814, image: P + 'etiketka-alkogol-3.jpg', tag: 'Wine', name: t3('Köpüklü şərab etiketləri', 'Sparkling wine labels', 'Этикетки для игристых вин') },
]

/* ---------------------------------------------------------------- Möhür mumu */
const W = 'https://bottlewax.ru/wp-content/uploads/'
type WRow = [id: number, name: L10n, code: string, hex: string, img: string]
const wax: WRow[] = [
  [1739, t3('Qara', 'Black', 'Чёрный'), 'V002', '#141414', '2016/06/BlackVV002.jpg'],
  [1740, t3('Qırmızı ağac', 'Red wood', 'Красное дерево'), 'V039', '#5b1f14', '2016/06/Red-wood-VV039.jpg'],
  [1741, t3('Şokolad N', 'Chocolate N', 'Шоколад N'), 'V010', '#3d2219', '2016/06/Chocolate-N-VV040.jpg'],
  [1742, t3('Qəhvəyi', 'Brown', 'Коричневый'), 'V037', '#5a3420', '2016/06/Brown-VV037.jpg'],
  [1743, t3('Qəhvəyi (gil)', 'Clay brown', 'Коричневый (глина)'), 'V038', '#7a4a2c', '2016/06/Clay-Brown-VV038.jpg'],
  [1744, t3('Bordo', 'Bordeaux', 'Бордо'), 'V179', '#5e0f1f', '2016/05/bordeaux-v179-e1721901157603-300x300.jpg'],
  [1745, t3('Tünd qırmızı', 'Dark red', 'Тёмно-красный'), 'V045', '#7a1016', '2016/06/Dark-Red-VV045.jpg'],
  [1746, t3('Nar qırmızısı', 'Pomegranate red', 'Гранатовый'), 'V046', '#8e1020', '2016/06/Red-Pomegranate-VV046.jpg'],
  [1747, t3('Qırmızı A', 'Red A', 'Красный A'), 'V047', '#b0141c', '2016/06/Red-A-VV007-300x300.png'],
  [1748, t3('Al qırmızı', 'Bright red', 'Ярко-красный'), 'V044', '#d0161f', '2016/06/Bright-Red-N-VV044.png'],
  [1749, t3('Moruq', 'Raspberry', 'Малиновый'), 'V117', '#a3124a', '2016/05/malinovyj-v117.jpg'],
  [1750, t3('Alov qırmızısı', 'Flame red', 'Огненно-красный'), 'V175', '#e0301e', '2016/05/v175-300x300.jpg'],
  [1751, t3('Narıncı', 'Orange', 'Оранжевый'), 'V070', '#e8701a', '2016/05/oranzhevyjv70.jpg'],
  [1752, t3('İtburnu', 'Sea buckthorn', 'Облепиха'), 'V006', '#f08a24', '2016/06/Sea-Buckthorn-VV006.png'],
  [1753, t3('Sarı', 'Yellow', 'Жёлтый'), 'V042', '#f2c418', '2016/06/Yellow-VV042.png'],
  [1754, t3('Sarı standart', 'Yellow standard', 'Жёлтый стандарт'), 'V007', '#eab51a', '2016/06/Yellow-standart-VV007.png'],
  [1755, t3('Limon', 'Lemon', 'Лимонный'), 'V071', '#f4dc3a', '2016/05/limonnyj-v071.jpg'],
  [1756, t3('Sarı qovun', 'Yellow melon', 'Жёлтая дыня'), 'V130', '#f1d36a', '2016/05/1d130-zheltaya-dynya--e1660634818886-300x300.jpg'],
  [1757, t3('Göy-yaşıl', 'Blue-green', 'Сине-зелёный'), 'V176', '#0d6f6a', '2016/05/blue-green-vv176-2-300x300.png'],
  [1758, t3('Tünd yaşıl', 'Dark green', 'Тёмно-зелёный'), 'V004', '#123d26', '2016/06/Dark-Green-N-VV004.jpg'],
  [1759, t3('Yaşıl (ot)', 'Grass green', 'Травяной'), 'V034/1', '#4b8a2c', '2016/05/light-v034-1-e1721901240268-300x300.jpg'],
  [1760, t3('Zeytun', 'Olive', 'Оливковый'), 'V036', '#5f6a22', '2016/06/Olive-VV036.png'],
  [1761, t3('Açıq yaşıl', 'Light green', 'Светло-зелёный'), 'V030', '#6fb24a', '2016/06/Light-green-VV030.jpg'],
  [1762, t3('Salat flüor', 'Fluo lime', 'Салатовый флуор'), 'V181', '#9be03a', '2016/05/green-v181-e1721901024796.jpg'],
  [1763, t3('Firuzəyi', 'Turquoise', 'Бирюзовый'), 'V128', '#20b0b0', '2016/05/1d128-biryuzovyj--e1660634927421-300x300.jpg'],
  [1764, t3('Tünd göy', 'Dark blue', 'Тёмно-синий'), 'V026', '#14225e', '2016/06/Blue-VV026.jpg'],
  [1765, t3('Dəniz dalğası', 'Sea wave', 'Морская волна'), 'V035', '#0f6e8c', '2016/06/Sea-Wave-VV035-300x300.png'],
  [1766, t3('Yaşıl', 'Green', 'Зелёный'), 'V032', '#1f7a35', '2016/06/Grass-Green-VV032.jpg'],
  [1767, t3('Parlaq yaşıl', 'Bright green', 'Ярко-зелёный'), 'V031', '#1f9a3a', '2016/06/Green-VV031.jpg'],
  [1768, t3('Salat', 'Lime', 'Салатовый'), 'V129', '#8cc83c', '2016/05/1d129-salatovyj--e1660634891110-300x300.jpg'],
  [1769, t3('Göy I', 'Blue I', 'Синий I'), 'V024', '#1c3a8c', '2016/06/Blue-VV024.png'],
  [1770, t3('Göy II', 'Blue II', 'Синий II'), 'V025', '#1d4aa0', '2016/06/Blue-VV025.png'],
  [1771, t3('Göy III', 'Blue III', 'Синий III'), 'V180', '#1a52b8', '2016/05/bluev180-e1721901192712-300x300.jpg'],
  [1772, t3('Göy A', 'Blue A', 'Синий A'), 'V023', '#2357b0', '2016/06/Blue-A-VV023.png'],
  [1773, t3('Parlaq göy', 'Bright blue', 'Ярко-синий'), 'V022', '#2470d8', '2016/06/Bright-blue-VV022.png'],
  [1774, t3('Mavi topaz', 'Blue topaz', 'Голубой топаз'), 'V127', '#58b4e0', '2016/05/1d127-goluboj-topaz--e1660634953692-300x300.jpg'],
  [1775, t3('Tünd bənövşəyi', 'Dark violet', 'Тёмно-фиолетовый'), 'V029', '#3a1650', '2016/06/Dark-Violet-VV029.jpg'],
  [1776, t3('Yasəmən', 'Lilac', 'Сиреневый'), 'V028', '#8a4f9e', '2016/06/Lilac-VV028.jpg'],
  [1777, t3('Bənövşəyi', 'Violet', 'Фиолетовый'), 'V027', '#5e2a84', '2016/06/Violet-VV027.jpg'],
  [1778, t3('Mərsin', 'Lingonberry', 'Брусничный'), 'V178', '#8c1838', '2016/05/lingonberry-v178-e1721901219192-300x300.jpg'],
  [1779, t3('Parlaq çəhrayı', 'Bright pink', 'Ярко-розовый'), 'V043', '#e2468a', '2016/06/Bright-Pink-VV043.png'],
  [1780, t3('Çəhrayı-mərcan', 'Coral pink', 'Коралловый'), 'V177', '#ec6c6c', '2016/05/coralv177-e1721901124444-300x300.jpg'],
  [1781, t3('Alma', 'Green apple', 'Зелёное яблоко'), 'V185', '#7fbf3a', '2024/10/green-apple-v185-2-e1738313670305.jpg'],
  [1782, t3('Portağal', 'Orange fruit', 'Апельсин'), 'V184', '#f28a1c', '2024/10/orange-v184.jpg'],
  [1783, t3('Karmin qırmızı', 'Carmine red', 'Карминовый'), 'V187', '#a0102a', '2024/10/carminev187-e1738313937543.jpg'],
  [1784, t3('Boz', 'Grey', 'Серый'), 'V182', '#7b7f84', '2016/05/grayv182-e1721901063431-300x300.jpg'],
  [1785, t3('Ağ', 'White', 'Белый'), 'V001', '#f2f0ea', '2016/06/WhiteVV001.jpg'],
  [1786, t3('Vanil', 'Vanilla', 'Ванильный'), 'V131', '#f1e2b8', '2016/05/1d131-vanil--e1660634766152-300x300.jpg'],
  [1787, t3('Çəhrayı (sakura)', 'Sakura pink', 'Розовая сакура'), 'V125', '#f2b3c6', '2016/05/1d125-rozovyj-sakura--e1660635002344-300x300.jpg'],
  [1788, t3('Lavanda', 'Lavender', 'Лавандовый'), 'V126', '#b5a3d8', '2016/05/1d126-lavandovyj--e1660634977163-300x300.jpg'],
  [1789, t3('Yaş asfalt', 'Wet asphalt', 'Мокрый асфальт'), 'V052.01', '#5d6066', '2016/06/Silver-Grey-VV052.01.jpg'],
  [1790, t3('Parlaq çəhrayı sədəf', 'Bright pink pearl', 'Ярко-розовый перламутр'), 'V059.01', '#e07aa8', '2016/06/Pink-Pearl-VV059.01.png'],
  [1791, t3('Çəhrayı sədəf', 'Pink pearl', 'Розовый перламутр'), 'V016.01', '#e8b4c4', '2016/06/Light-Pink-Pearl-VV016.01-300x300.jpg'],
  [1792, t3('Gümüşü', 'Silver', 'Серебряный'), 'V011.01', '#c3c7cc', '2016/06/Silver-VV011.01-300x300.png'],
  [1793, t3('Bataqlıq sədəfi', 'Marsh pearl', 'Болотный перламутр'), 'V063.01', '#6f7448', '2016/06/Marsch-Pearl-VV063.01-300x300.jpg'],
  [1794, t3('Ərik sədəfi', 'Apricot pearl', 'Абрикосовый перламутр'), 'V066.01', '#e9a26b', '2016/06/Apricot-Pearl-VV066.01-300x300.png'],
  [1795, t3('Qızıl A', 'Gold A', 'Золото A'), 'V049.01', '#c99a3a', '2016/06/Gold-A-VV049.01.jpg'],
  [1796, t3('Açıq qızıl', 'Light gold', 'Светлое золото'), 'V014.01', '#dcbc6a', '2016/06/Light-Gold-VV014.01.jpg'],
  [1797, t3('Qızıl', 'Gold', 'Золото'), 'V012.01', '#c08d2e', '2016/06/Gold-VV012.01-300x300.png'],
  [1798, t3('Yaşıl sədəf A', 'Green pearl A', 'Зелёный перламутр A'), 'V072.01', '#3f8a5a', '2016/05/greenav072-e1721901289459-300x300.jpg'],
  [1799, t3('Sarı sədəf', 'Yellow pearl', 'Жёлтый перламутр'), 'V057.01', '#e5c650', '2016/06/Yellow-Pearl-VV057.01.png'],
  [1800, t3('Göy sədəf A', 'Blue pearl A', 'Синий перламутр A'), 'V062.01', '#3864b0', '2016/06/Blue-Pearl-A-VV062.01-300x300.png'],
  [1801, t3('Mavi sədəf', 'Light blue pearl', 'Голубой перламутр'), 'V058.01', '#6aa8d8', '2021/06/bluev058.01-300x300.jpg'],
  [1802, t3('Bürünc', 'Bronze', 'Бронза'), 'V013.01', '#9a6230', '2016/06/Bronze-VV013.01.jpg'],
  [1803, t3('Süd sədəfi', 'Milk pearl', 'Молочный перламутр'), 'V055.01', '#efe8da', '2016/06/Milk-Pearl-VV055.01.png'],
  [1804, t3('Limon-inci sədəfi', 'Lemon pearl', 'Лимонный перламутр'), 'V017.01', '#efe39a', '2016/06/Lemon-Pearl-VV017.01.png'],
  [1805, t3('Qırmızı şərab', 'Red wine', 'Красное вино'), 'V054.01', '#7a1630', '2016/06/Red-Wine-VV054.01.jpg'],
  [1806, t3('Bürünc-1', 'Red bronze', 'Бронза-1'), 'V050.01', '#8c4a2a', '2016/06/Red-Bronze-VV053.01.png'],
  [1807, t3('Qızıl-1', 'Gold-1', 'Золото-1'), 'V226.01', '#d1a640', '2016/05/gold-1-v226-e1721901092931-300x300.jpg'],
  [1808, t3('Narıncı sədəf', 'Orange pearl', 'Оранжевый перламутр'), 'V064.01', '#ea8a3a', '2016/06/Orange-Pearl-VV064.01.png'],
  [1809, t3('Yasəmən sədəfi', 'Lilac pearl', 'Сиреневый перламутр'), 'V068.01', '#b8a0d8', '2025/03/lilac-vv068.01.png'],
]
export const waxColors: WaxColor[] = wax.map(([id, name, code, hex, img]) => ({
  id, name, code, hex, image: W + img, pearl: code.includes('.01'),
}))

/* ---------------------------------------------------------------- köməkçilər */
export const formatVolume = (ml: number) => {
  const l = ml / 1000
  return `${l.toLocaleString(getLang() === 'en' ? 'en-US' : getLang() === 'ru' ? 'ru-RU' : 'az-AZ', { maximumFractionDigits: 3 })} ${getLang() === 'ru' ? 'л' : 'L'}`
}

export function range(values: (number | undefined)[]) {
  const v = values.filter((x): x is number => typeof x === 'number' && x > 0)
  if (!v.length) return null
  const min = Math.min(...v)
  const max = Math.max(...v)
  return min === max ? `${min}` : `${min}–${max}`
}

export const allVolumes = Array.from(new Set(bottles.flatMap((b) => b.variants.map((v) => v.capacity)))).sort((a, b) => a - b)

export const productCounts = {
  bottles: bottles.length,
  closures: closures.length,
  labels: labels.length,
  wax: waxColors.length,
  total: bottles.length + closures.length + labels.length + waxColors.length,
}

/** Məhsulun adı cari dildə */
export const bottleName = (b: Pick<Bottle, 'name' | 'names'>) => (b.names ? b.names[getLang()] || b.names.en : b.name)
