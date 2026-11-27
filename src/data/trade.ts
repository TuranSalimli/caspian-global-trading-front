/**
 * İdxal-ixrac məhsulları (butulka kataloqundan ayrı). Şəkillər: public/trade/
 * Yeni məhsul əlavə etmək üçün: şəkli public/trade/ qovluğuna qoyun və aşağıdakı siyahıya bir sətir əlavə edin.
 */
type T = { az: string; en: string; ru: string }

export type TradeCat = 'drinks' | 'seafood' | 'oils'
export const TRADE_CATS: TradeCat[] = ['drinks', 'seafood', 'oils']

export type TradeItem = {
  id: string
  cat: TradeCat
  name: T
  text: T
  images: string[]
  /** foto fonlu çəkilib — kartı tam doldurur (ağ fonlu məhsul şəkilləri isə kənarlarla göstərilir) */
  cover?: boolean[]
  specs: { l: T; v: T }[]
}

const img = (n: string) => `/trade/${n}.webp`
const PACK: T = { az: 'Qablaşdırma', en: 'Packaging', ru: 'Упаковка' }
const VOL: T = { az: 'Həcm', en: 'Volume', ru: 'Объём' }
const FORM: T = { az: 'Forma', en: 'Form', ru: 'Форма' }

export const TRADE: TradeItem[] = [
  // ---------- içkilər ----------
  {
    id: 'red-bull', cat: 'drinks',
    name: { az: 'Red Bull Energy Drink', en: 'Red Bull Energy Drink', ru: 'Red Bull Energy Drink' },
    text: { az: 'Enerji içkisi — tək qutu və 24 ədədlik bloklarda.', en: 'Energy drink — single cans and 24-can trays.', ru: 'Энергетический напиток — банки и блоки по 24 шт.' },
    images: [img('redbull-1'), img('redbull-2')],
    specs: [
      { l: VOL, v: { az: '250 ml', en: '250 ml', ru: '250 мл' } },
      { l: PACK, v: { az: 'Alüminium qutu · 24 əd. blok', en: 'Aluminium can · 24-pack', ru: 'Алюминиевая банка · блок 24 шт.' } },
    ],
  },
  {
    id: 'corona', cat: 'drinks',
    name: { az: 'Corona Extra', en: 'Corona Extra', ru: 'Corona Extra' },
    text: { az: 'Meksika pivəsi, şəffaf şüşə butulkada.', en: 'Mexican beer in a clear glass bottle.', ru: 'Мексиканское пиво в прозрачной стеклянной бутылке.' },
    images: [img('corona')],
    specs: [
      { l: VOL, v: { az: '355 ml', en: '355 ml', ru: '355 мл' } },
      { l: PACK, v: { az: 'Şüşə butulka', en: 'Glass bottle', ru: 'Стеклянная бутылка' } },
    ],
  },
  {
    id: 'heineken', cat: 'drinks',
    name: { az: 'Heineken', en: 'Heineken', ru: 'Heineken' },
    text: { az: 'Hollandiya pivəsi, alüminium qutuda.', en: 'Dutch lager in an aluminium can.', ru: 'Голландское пиво в алюминиевой банке.' },
    images: [img('heineken')],
    specs: [
      { l: PACK, v: { az: 'Alüminium qutu', en: 'Aluminium can', ru: 'Алюминиевая банка' } },
    ],
  },

  // ---------- dəniz məhsulları ----------
  {
    id: 'mackerel', cat: 'seafood',
    name: { az: 'Skumbriya', en: 'Mackerel', ru: 'Скумбрия' },
    text: { az: 'Bütöv skumbriya — topdan partiyalarla.', en: 'Whole mackerel — supplied in wholesale lots.', ru: 'Скумбрия целая — оптовыми партиями.' },
    images: [img('mackerel-1'), img('mackerel-2'), img('mackerel-3')],
    cover: [true, false, true],
    specs: [
      { l: FORM, v: { az: 'Bütöv balıq', en: 'Whole fish', ru: 'Целая рыба' } },
    ],
  },
  {
    id: 'tuna', cat: 'seafood',
    name: { az: 'Tunes', en: 'Tuna', ru: 'Тунец' },
    text: { az: 'Bütöv tunes balığı.', en: 'Whole tuna.', ru: 'Тунец целый.' },
    images: [img('tuna')],
    specs: [
      { l: FORM, v: { az: 'Bütöv balıq', en: 'Whole fish', ru: 'Целая рыба' } },
    ],
  },
  {
    id: 'tuna-steak', cat: 'seafood',
    name: { az: 'Tunes steyki', en: 'Tuna steak', ru: 'Стейк тунца' },
    text: { az: 'Porsiya kəsilmiş tunes steyki.', en: 'Portion-cut tuna steak.', ru: 'Порционный стейк тунца.' },
    images: [img('tuna-steak-1')],
    specs: [
      { l: FORM, v: { az: 'Steyk', en: 'Steak', ru: 'Стейк' } },
    ],
  },
  {
    id: 'tuna-steak-vacuum', cat: 'seafood',
    name: { az: 'Tunes steyki — vakuum qablaşdırma', en: 'Tuna steak — vacuum packed', ru: 'Стейк тунца — вакуумная упаковка' },
    text: { az: 'Tək-tək vakuum qablaşdırılmış tunes steykləri.', en: 'Individually vacuum-packed tuna steaks.', ru: 'Стейки тунца в индивидуальной вакуумной упаковке.' },
    images: [img('tuna-steak-2'), img('tuna-steak-4')],
    specs: [
      { l: FORM, v: { az: 'Steyk', en: 'Steak', ru: 'Стейк' } },
      { l: PACK, v: { az: 'Vakuum', en: 'Vacuum pack', ru: 'Вакуум' } },
    ],
  },
  {
    id: 'tuna-loin', cat: 'seafood',
    name: { az: 'Tunes filesi (loin)', en: 'Tuna loin', ru: 'Филе тунца (лоин)' },
    text: { az: 'Tunesin təmizlənmiş fileyə hissəsi.', en: 'Trimmed tuna loin.', ru: 'Зачищенное филе тунца.' },
    images: [img('tuna-steak-3')],
    specs: [
      { l: FORM, v: { az: 'Loin', en: 'Loin', ru: 'Лоин' } },
    ],
  },
  {
    id: 'tuna-saku', cat: 'seafood',
    name: { az: 'Tunes saku (yeməyə hazır)', en: 'Tuna saku (ready to eat)', ru: 'Тунец саку (готов к употреблению)' },
    text: { az: 'Saşimi üçün kəsilmiş tunes bloku, hazır qabda.', en: 'Sashimi-grade tuna block in a ready-to-eat tray.', ru: 'Блок тунца для сашими в готовой упаковке.' },
    images: [img('tuna-saku')],
    specs: [
      { l: PACK, v: { az: 'Hazır qab', en: 'Retail tray', ru: 'Лоток' } },
    ],
  },

  // ---------- bitki yağları ----------
  {
    id: 'oil-kubanochka', cat: 'oils',
    name: { az: 'Günəbaxan yağı «Kubanochka»', en: 'Kubanochka sunflower oil', ru: 'Подсолнечное масло «Кубаночка»' },
    text: { az: 'Rafinə günəbaxan yağı.', en: 'Refined sunflower oil.', ru: 'Рафинированное подсолнечное масло.' },
    images: [img('oil-kubanochka-5l')],
    specs: [
      { l: VOL, v: { az: '5 L', en: '5 L', ru: '5 л' } },
      { l: PACK, v: { az: 'PET butulka', en: 'PET bottle', ru: 'ПЭТ-бутылка' } },
    ],
  },
  {
    id: 'oil-umanskoe', cat: 'oils',
    name: { az: 'Günəbaxan yağı «Umanskoye»', en: 'Umanskoye sunflower oil', ru: 'Подсолнечное масло «Уманское»' },
    text: { az: 'Rafinə günəbaxan yağı.', en: 'Refined sunflower oil.', ru: 'Рафинированное подсолнечное масло.' },
    images: [img('oil-umanskoe-5l')],
    specs: [
      { l: VOL, v: { az: '5 L', en: '5 L', ru: '5 л' } },
      { l: PACK, v: { az: 'PET butulka', en: 'PET bottle', ru: 'ПЭТ-бутылка' } },
    ],
  },
  {
    id: 'oil-flavia', cat: 'oils',
    name: { az: 'Günəbaxan yağı «Flavia»', en: 'Flavia sunflower oil', ru: 'Подсолнечное масло «Flavia»' },
    text: { az: 'Rafinə günəbaxan yağı.', en: 'Refined sunflower oil.', ru: 'Рафинированное подсолнечное масло.' },
    images: [img('oil-flavia')],
    specs: [
      { l: PACK, v: { az: 'PET butulka', en: 'PET bottle', ru: 'ПЭТ-бутылка' } },
    ],
  },
  {
    id: 'oil-tvoya-kuban', cat: 'oils',
    name: { az: 'Günəbaxan yağı «Tvoya Kuban»', en: 'Tvoya Kuban sunflower oil', ru: 'Подсолнечное масло «Твоя Кубань»' },
    text: { az: 'Rafinə günəbaxan yağı.', en: 'Refined sunflower oil.', ru: 'Рафинированное подсолнечное масло.' },
    images: [img('oil-tvoya-kuban-1l')],
    specs: [
      { l: VOL, v: { az: '1 L', en: '1 L', ru: '1 л' } },
      { l: PACK, v: { az: 'PET butulka', en: 'PET bottle', ru: 'ПЭТ-бутылка' } },
    ],
  },
  {
    id: 'oil-refined-1l', cat: 'oils',
    name: { az: 'Rafinə günəbaxan yağı — 1 L', en: 'Refined sunflower oil — 1 L', ru: 'Рафинированное подсолнечное масло — 1 л' },
    text: { az: '1 litrlik butulkalarda rafinə günəbaxan yağı.', en: 'Refined sunflower oil in 1-litre bottles.', ru: 'Рафинированное подсолнечное масло в бутылках 1 л.' },
    images: [img('oil-refined-1l')],
    cover: [true],
    specs: [
      { l: VOL, v: { az: '1 L', en: '1 L', ru: '1 л' } },
      { l: PACK, v: { az: 'PET butulka', en: 'PET bottle', ru: 'ПЭТ-бутылка' } },
    ],
  },
]
