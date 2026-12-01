// Saytın bütün Azərbaycan dilindəki mətnləri.
// Yeni dil əlavə etmək üçün: locales/en.ts (eyni struktur) → i18n/index.ts-ə əlavə edin.

/** Menyu bəndi; children olduqda açılan siyahı */
export type NavItem = { to: string; label: string; children?: { to: string; label: string; desc: string }[] }

const contact = {
  email: 'info@caspianglobaltrading.com',
  phone: '+994 50 212 01 06',
  phoneHref: 'tel:+994502120106',
  address: 'Bakı, Mehdi Hüseyn küçəsi 48',
  mapQuery: 'Mehdi Hüseyn küçəsi 48, Bakı, Azərbaycan',
  city: 'Bakı, Azərbaycan',
}

//test console log

export const az = {
  lang: { label: 'Dil', name: 'Azərbaycan' },
  meta: { site: 'Premium Şüşə Qablaşdırma Həlləri', intro: 'Premium şüşə qablaşdırma', statsAria: 'Rəqəmlərlə', heroModel: '3D şüşə butulka — CUB 0,7 L', heroNote: ['Real ölçülər. Real material.', 'İstənilən konfiqurasiya.'], countries: '50+ ölkə', rank: 'yer' },
  nav: <NavItem[]>[
    { to: '/', label: 'Ana səhifə' },
    {
      to: '/mehsullar', label: 'İdxal-İxrac',
      children: [
        { to: '/mehsullar', label: 'Şüşə qablaşdırma', desc: 'Butulka, qapaq, etiket, vosk' },
        { to: '/idxal-ixrac', label: 'Qida və içkilər', desc: 'İçkilər, dəniz məhsulları, bitki yağları' },
      ],
    },
    { to: '/studio', label: '3D Studio' },
    { to: '/haqqimizda', label: 'Haqqımızda' },
    { to: '/elaqe', label: 'Əlaqə' },
  ],
  common: {
    quote: 'Təklif al',
    menu: 'Menyu',
    mainMenu: 'Əsas menyu',
    mobileMenu: 'Mobil menyu',
    home: 'Caspian Global Trading — ana səhifə',
    close: 'Bağla',
    more: 'Ətraflı',
    showMore: 'Daha çox göstər',
    all: 'Hamısı',
    mm: 'mm',
    g: 'q',
  },

  hero: {
    eyebrow: 'İdxal · İxrac · Şüşə qablaşdırma · Bakı',
    titleLines: ['Şüşədən', 'sərhədlərə', 'qədər.'],
    text: 'Caspian Global Trading idxal-ixrac şirkətidir: içki brendləri üçün premium şüşə butulka, qapaq, etiket və vosk, eləcə də içkilər, dəniz məhsulları və bitki yağları tədarük edir — sifarişdən çatdırılmaya qədər.',
    ctaCatalog: 'Kataloqa bax',
    ctaStudio: '3D Studionu aç',
    scroll: 'Scroll',
    model: 'CUB · 0,7 L',
    steps: [
      { k: '01', t: 'Forma', d: 'Real ölçülərlə modelləşdirilmiş 3D butulka.' },
      { k: '02', t: 'Doldurma', d: 'Şüşənin şəffaflığı və rəngi mayedə necə görünür.' },
      { k: '03', t: 'Bağlama', d: '«Camus» T-tıxac (tökmə, birkomponentli).' },
      { k: '04', t: 'Brend', d: 'Etiketlə bitmiş məhsul.' },
      { k: '05', t: 'Açılış', d: 'Tıxac çıxır, şərab boşalır.' },
    ],
    specs: [
      { label: 'Hündürlük', value: '221', unit: 'mm' },
      { label: 'Diametr', value: '76', unit: 'mm' },
      { label: 'Çəki', value: '575', unit: 'q' },
      { label: 'Həcm', value: '0,7', unit: 'L' },
    ],
  },

  story: {
    eyebrow: 'Bir ünvan',
    title: 'Dörd hissə.\nBir bütöv.',
    pieces: [
      { k: 'arcTop', t: 'Şüşə butulka', d: 'Premium, standart və klassik seriyalar' },
      { k: 'wingSky', t: 'Qapaq və tıxac', d: 'Camus, Guala, vint və kapsullar' },
      { k: 'arcOcean', t: 'Etiket', d: 'Müasir çap texnologiyaları ilə' },
      { k: 'wingNavy', t: 'Vosk', d: '71 rəng, sədəfli seriya daxil' },
    ],
    final: 'Butulkadan voska qədər bütün qablaşdırma — bir tərəfdaşdan, bir müqavilə ilə.',
  },

  stats: [
    { value: 350, suffix: '+', label: 'butulka və banka modeli' },
    { value: 13, suffix: '', label: 'bağlama həlli' },
    { value: 71, suffix: '', label: 'vosk rəngi' },
    { value: 50, suffix: '+', label: 'ixrac ölkəsi' },
    { value: 20, suffix: '+', label: 'il sənaye təcrübəsi' },
  ],
  marquee: ['Butulkalar', 'Camus tıxaclar', 'Etiketlər', 'Vosk', 'Kapsullar', 'Dozatorlar', 'Fərdi dizayn', 'Logistika'],

  studio: {
    eyebrow: '3D Studio',
    title: 'Butulkanızı\nindi yığın.',
    text: 'Model, həcm, şüşə rəngi, qapaq və vosku seçin, etiketə brendinizin adını yazın. Hazır konfiqurasiyanı bir kliklə təklif sorğusuna çevirin.',
    hint: 'Fırlatmaq üçün sürüşdürün',
    model: 'Model',
    volume: 'Həcm',
    glass: 'Şüşə rəngi',
    closure: 'Bağlama',
    liquid: 'Maye',
    label: 'Etiket',
    brand: 'Brend adı',
    brandPlaceholder: 'Brendinizin adı',
    labelSize: 'Etiket ölçüsü',
    sizeLong: 'Uzun',
    sizeShort: 'Qısa',
    custom: 'Öz dizaynım',
    paint: {
      pen: 'Fırça', eraser: 'Pozan', text: 'Yazı', image: 'Şəkil əlavə et', color: 'Rəng seç', size: 'Qalınlıq',
      textHint: 'Yazını yazın, sonra etiketin üstündə yerləşdirmək istədiyiniz yerə klikləyin',
      textPlaceholder: 'Məs. brendinizin adı',
      fill: 'Fonu rənglə', undo: 'Geri al', clear: 'Təmizlə', save: 'Yadda saxla', download: 'PNG yüklə',
      saved: 'Dizayn yadda saxlanıldı — növbəti dəfə burada açılacaq', saveError: 'Yadda saxlamaq alınmadı', summary: 'Öz dizayn',
    },
    sub: 'premium vodka · 40%',
    wax: 'Vosk',
    noWax: 'Yox',
    allWax: 'Bütün 71 rəng',
    specs: { height: 'Hündürlük', diameter: 'Diametr', weight: 'Çəki', neck: 'Boğaz' },
    estimated: '≈ təxmini',
    cta: 'Bu konfiqurasiya üçün təklif al',
    reset: 'Sıfırla',
    series: 'Seriya',
    summary: { title: '3D Studio konfiqurasiyası:', model: 'Model', glass: 'Şüşə', closure: 'Bağlama', liquid: 'Maye', label: 'Etiket', brand: 'Brend', wax: 'Vosk' },
  },

  series: {
    premium: { title: 'Premium seriya', text: 'Dizayner formaları, qalın dib və ağır şüşə — araq, konyak və likör brendləri üçün.' },
    standart: { title: 'Standart seriya', text: 'Camus, GPI və vintli vencli universal formalar. Sürətli tədarük.' },
    klassik: { title: 'Klassik seriya', text: 'Sınaqdan keçmiş, geniş yayılmış formalar — sərfəli seriya istehsalı.' },
    sarab: { title: 'Şərab və şampan', text: 'Bordo, burqund, reyn və şampan formaları — real ölçülərlə 3D modeli ilə.' },
    katalog: { title: 'Kataloq', text: 'Geniş çeşid: şərab, şampan, araq, pivə, su, şirə və yağ butulkaları, bankalar.' },
  },

  cats: {
    all: 'Hamısı', spirits: 'Spirtli içkilər', vodka: 'Araq', wine: 'Şərab', champagne: 'Şampan və köpüklü şərab', cognac: 'Konyak',
    beer: 'Pivə', soft: 'Alkoqolsuz içkilər', water: 'Mineral su', milk: 'Süd', oil: 'Zeytun yağı', jars: 'Bankalar', pharma: 'Əczaçılıq qabları',
  },

  presets: {
    glass: { flint: 'Flint (şəffaf)', extraflint: 'Ekstra-flint', green: 'Yaşıl', olive: 'Zeytun yaşılı', amber: 'Kəhrəba', cobalt: 'Kobalt', smoke: 'Füme', frost: 'Mat (frost)' },
    closure: { camus: 'Camus T-tıxac (qara)', camusWood: 'Camus T-tıxac (taxta)', screw: 'Alüminium vint qapaq', guala: '«Guala» dozatorlu qapaq', none: 'Qapaqsız' },
    closureShort: { camus: 'Camus qara', camusWood: 'Camus taxta', screw: 'Vint qapaq', guala: 'Guala', none: 'Yoxdur' },
    liquid: { none: 'Boş', vodka: 'Araq', cognac: 'Konyak', wine: 'Şərab', gin: 'Cin' },
    label: { ivory: 'Fil sümüyü', noir: 'Qara', navy: 'Xəzər göyü', none: 'Etiketsiz' },
  },

  catalog: {
    eyebrow: 'Kataloq',
    title: 'Məhsullar',
    text: 'Bütün məhsullar real texniki göstəricilərlə. İstənilən butulkanı 3D-də fırladın və ya birbaşa Studioda konfiqurasiya edin.',
    tabs: { bottles: 'Butulka və bankalar', closures: 'Qapaqlar', labels: 'Etiketlər', wax: 'Vosk' },
    search: 'Ad və ya kod üzrə axtar…',
    categories: 'Kateqoriyalar',
    allVolumes: 'İstənilən həcm',
    sortLabel: 'Sıralama',
    only3d: 'Yalnız 3D modellər',
    note: 'Ölçülər məlumat xarakterlidir və toleranslara malikdir. Dəqiqləşdirmək üçün bizimlə əlaqə saxlayın.',
    item: 'Məhsul',
    volume: 'Həcm',
    series: 'Seriya',
    sort: { default: 'Kateqoriyaya görə', name: 'Ada görə', volume: 'Həcm: artan', volumeDesc: 'Həcm: azalan', height: 'Hündürlüyə görə' },
    view3d: '3D bax',
    openStudio: 'Studioda aç',
    empty: 'Bu filtrə uyğun məhsul tapılmadı.',
    reset: 'Filtrləri sıfırla',
    found: 'məhsul tapıldı',
    waxText: 'Vosk butulkanı əsl sənət əsərinə çevirir. Rəngin üzərinə klikləyin — Studioda dərhal butulkanın üzərində görəcəksiniz.',
    pearl: 'Sədəfli',
    table: { volume: 'Həcm', height: 'Hündürlük', weight: 'Çəki', diameter: 'Diametr', neck: 'Boğaz', finish: 'Venc', fill: 'Dolum səviyyəsi', size: 'Ölçü' },
    modalPhoto: 'Foto',
    modal3d: '3D model',
    quoteFor: 'Bu məhsul üçün təklif al',
  },

  process: {
    eyebrow: 'İstehsal',
    title: 'İdeyadan rəfə qədər.',
    text: 'Kiçik və böyük partiyalar üçün butulka və bankaların hazırlanmasının bütün mərhələləri bizimlə.',
    steps: [
      { k: '01', t: 'Dizayn', items: ['Dizayn konsepsiyası', '3D vizualizasiya', 'Texniki çertyoj', 'Maket'] },
      { k: '02', t: 'Sınaq', items: ['Sınaq qəlibi', 'Sınaq nümunəsi', 'Keyfiyyət yoxlaması', 'Təsdiq'] },
      { k: '03', t: 'İstehsal', items: ['Seriya qəlibi', 'İstənilən həcmdə partiya', 'Avropa standartları', 'Ciddi QC'] },
      { k: '04', t: 'Dekor', items: ['Etiket və çap', 'Qapaq və tıxac', 'Vosk', 'Kapsul'] },
      { k: '05', t: 'Logistika', items: ['Bütün regionlar', 'Anbar imkanları', 'Vaxtında çatdırılma', '50+ ölkəyə ixrac'] },
    ],
  },

  about: {
    eyebrow: 'Niyə biz',
    title: 'Premium keyfiyyətin\netibarlı ünvanı.',
    text: 'Aparıcı içki brendləri üçün şüşə qablaşdırma həllərində etibarlı tərəfdaş. Azərbaycandan dünyaya — ticarət, daşıma, qablaşdırma və investisiya.',
    items: [
      { t: 'Yüksək keyfiyyət', d: 'Avropa standartlarına uyğun istehsal prosesləri və ciddi keyfiyyət nəzarəti.' },
      { t: 'Qlobal ixrac', d: '50-dən çox ölkəyə etibarlı çatdırılma şəbəkəsi ilə brendinizi dünyaya çıxarın.' },
      { t: 'Sürətli çatdırılma', d: 'Sifarişlərinizin vaxtında və təhlükəsiz çatdırılmasına zəmanət veririk.' },
      { t: 'Peşəkar dəstək', d: 'Layihədən çatdırılmaya qədər hər addımda mütəxəssislərimiz yanınızdadır.' },
      { t: 'Etibarlılıq', d: '20 ildən çox sənaye təcrübəsi ilə yüzlərlə brendin etibarlı tərəfdaşı.' },
      { t: 'Ekoloji yanaşma', d: 'Davamlı istehsal və ətraf mühitə həssas qablaşdırma həlləri.' },
    ],
  },

  contact: {
    ...contact,
    eyebrow: 'Əlaqə',
    title: 'Təklifinizi\nbirlikdə hazırlayaq.',
    text: 'Brendiniz üçün ideal şüşə qablaşdırmanı birlikdə tapaq. Mütəxəssislərimiz sizə kömək etməyə hazırdır.',
    labels: { email: 'E-poçt', phone: 'Telefon', office: 'Ofis' },
    map: { title: 'Ofisimiz xəritədə', open: 'Google Maps-də aç', route: 'Marşrut qur' },
    form: {
      title: 'Sorğu göndər',
      name: 'Ad, soyad *',
      company: 'Şirkət',
      email: 'E-poçt',
      phone: 'Telefon',
      message: 'Mesaj',
      messagePh: 'Hansı məhsul, həcm və miqdar maraqlandırır?',
      send: 'Göndər',
      sending: 'Göndərilir…',
      attached: 'Seçilmiş konfiqurasiya',
      remove: 'Sil',
      errName: 'Zəhmət olmasa adınızı yazın.',
      errContact: 'E-poçt və ya telefon nömrəsi qeyd edin.',
      ok: 'Sorğunuz göndərildi. Mütəxəssisimiz tezliklə sizinlə əlaqə saxlayacaq.',
      fail: 'Göndərmək alınmadı. Zəhmət olmasa bir az sonra yenidən cəhd edin və ya bizə zəng edin.',
    },
  },

  footer: {
    tagline: 'Azərbaycandan dünyaya — premium şüşə qablaşdırma həlləri.',
    products: 'Məhsullar',
    company: 'Şirkət',
    contact: 'Əlaqə',
    rights: 'Bütün hüquqlar qorunur.',
    top: 'Yuxarı',
  },

  home: {
    featured: {
      eyebrow: 'Bestseller',
      title: 'Ən çox\nsatılanlar',
      text: 'Müştərilərimizin ən çox sifariş etdiyi butulkalar — hər biri real ölçüləri və 3D modeli ilə.',
      all: 'Bütün butulkalar',
      badge: 'Bestseller',
    },
    categories: {
      eyebrow: 'Kateqoriyalar',
      title: 'Qablaşdırmanın\nhər hissəsi',
      items: [
        { slug: 'butulkalar', t: 'Şüşə butulkalar', d: 'Araq, konyak, şərab və likör üçün premium, standart və klassik seriyalar.' },
        { slug: 'qapaqlar', t: 'Qapaq və tıxaclar', d: 'Camus T-tıxaclar, «Guala» dozatorlu qapaqlar, vint qapaqlar və kapsullar.' },
        { slug: 'etiketler', t: 'Etiketlər', d: 'Araq, şərab və köpüklü şərab üçün müasir çap texnologiyaları ilə etiketlər.' },
        { slug: 'vosk', t: 'Vosk', d: 'Butulkanı sənət əsərinə çevirən 71 rəng, sədəfli seriya daxil.' },
      ],
    },
    teaser: {
      eyebrow: '3D Studio',
      title: 'Butulkanı sifarişdən\nəvvəl görün.',
      text: 'Forma, həcm, şüşə rəngi, qapaq, etiket və vosk — hamısını brauzerdə, real ölçülərlə yığın və hazır konfiqurasiyanı təklif sorğusuna çevirin.',
      cta: '3D Studionu aç',
      points: ['96 model 3D-də real ölçülərlə', '8 şüşə rəngi, 71 vosk rəngi', 'Etiketdə öz brendinizin adı'],
    },
  },

  cta: {
    title: 'Brendiniz üçün\nideal qablaşdırma.',
    text: 'Sorğu göndərin — mütəxəssislərimiz sizinlə əlaqə saxlayıb ən uyğun həlli təklif edəcək.',
    button: 'Təklif al',
  },

  trade: {
    categories: 'Kateqoriyalar',
    cats: { all: 'Hamısı', drinks: 'İçkilər', seafood: 'Dəniz məhsulları', oils: 'Bitki yağları' },
    found: 'məhsul',
    item: 'İdxal-ixrac məhsulu',
    note: 'Qiymət, minimal sifariş həcmi və çatdırılma şərtləri sorğu əsasında hazırlanır.',
    photo: 'Şəkil',
  },

  pages: {
    products: { eyebrow: 'Kataloq', title: 'Məhsullar', text: 'Butulkalar, qapaqlar, etiketlər və vosk — bütün məhsullar real texniki göstəricilərlə.' },
    trade: { eyebrow: 'İdxal · İxrac', title: 'Qida və içkilər', text: 'Şüşə qablaşdırmadan əlavə, içkilər, dəniz məhsulları və bitki yağlarının idxalı və ixracı — tədarükdən gömrük rəsmiləşdirməsinə və çatdırılmaya qədər.' },
    studio: { eyebrow: '3D Studio', title: 'Butulkanızı yığın', text: 'Model, həcm, şüşə rəngi, qapaq və vosku seçin, etiketə brendinizin adını yazın.' },
    about: { eyebrow: 'Haqqımızda', title: 'Azərbaycandan dünyaya', text: 'Ticarət, daşıma, qablaşdırma və investisiya sahəsində etibarlı biznes tərəfdaşınız. Bazarınızı Caspian Global Trading ilə genişləndirin.' },
    contact: { eyebrow: 'Əlaqə', title: 'Bizimlə əlaqə', text: 'Brendiniz üçün ideal şüşə qablaşdırmanı birlikdə tapaq.' },
    notFound: { title: 'Səhifə tapılmadı', text: 'Axtardığınız səhifə köçürülüb və ya mövcud deyil.', back: 'Ana səhifəyə qayıt' },
  },

  product: {
    back: 'Bütün məhsullar',
    drawing: 'Çertyoj',
    code: 'Kod',
    colors: 'Şüşə rəngləri',
    no3d: '3D versiya tezliklə — hələlik foto və texniki çertyoj.',
    relatedCat: 'Bu kateqoriyadan digər modellər',
    specs: 'Texniki göstəricilər',
    volume: 'Həcm',
    related: 'Bu seriyadan digər modellər',
    configure: 'Studioda konfiqurasiya et',
    quote: 'Bu model üçün təklif al',
    photo: 'Foto',
    model3d: '3D model',
    estimated: '3D model tipik nisbətlərlə göstərilir — dəqiq çertyoj sorğu ilə təqdim olunur.',
    features: ['Avropa standartlarına uyğun şüşə', 'Camus, GPI və vintli bağlamalar', 'Etiket, kapsul və voskla tam dekor', 'İstənilən həcmdə partiya'],
    notFound: 'Bu model tapılmadı.',
  },

  toast: { success: 'Uğurlu', error: 'Xəta', close: 'Bağla' },
}

export type Dictionary = typeof az
