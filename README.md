# Caspian Global Trading — sayt

Premium şüşə qablaşdırma (butulka, qapaq, etiket, möhür mumu) üçün animasiyalı, 3D sayt.
Stack: **React 18 + TypeScript + Vite**, **GSAP** (ScrollTrigger, SplitText), **Three.js** (@react-three/fiber + drei).
Struktur Flex Finance layihəsi ilə eynidir.

## İşə salmaq

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/
```

Docker: `docker build -t cgt . && docker run -p 8081:8081 cgt` (nginx, `nginx/default.conf`). Vercel üçün `vercel.json` hazırdır.

## Səhifələr (SPA, react-router)

| URL | Səhifə |
|---|---|
| `/` | Ana səhifə: 3D hero (scroll ilə doldurma → qapaq → etiket → mum), loqo hekayəsi, rəqəmlər, seçilmiş butulkalar, kateqoriyalar, Studio dəvəti |
| `/mehsullar`, `/mehsullar/:kateqoriya` | Kataloq — `butulkalar`, `qapaqlar`, `etiketler`, `mohur-mumu`. Filtrlər URL-dədir (`?seriya=premium&hecm=700&q=hill`) |
| `/mehsullar/butulkalar/:slug` | Butulka səhifəsi: 3D model / foto, həcm seçimi, texniki cədvəl, oxşar modellər |
| `/studio` (`?model=hill`) | 3D konfiqurator |
| `/haqqimizda` | Haqqımızda: rəqəmlər, niyə biz, istehsal mərhələləri |
| `/elaqe` | Əlaqə formu (Studio/məhsul konfiqurasiyası avtomatik əlavə olunur) |

Səhifələr arası keçid: loqo işarəsi ilə pərdə animasiyası (`components/PageTransition`). Daxili linklər `TransitionLink` ilə yazılır.

## Performans

- **Kod bölünməsi**: hər səhifə ayrıca chunk; three.js yalnız 3D olan səhifədə yüklənir (ana səhifənin mətni 3D-ni gözləmir). Linkin üzərinə gələndə növbəti səhifənin kodu əvvəlcədən yüklənir.
- **3D adaptiv keyfiyyət**: `PerformanceMonitor` FPS düşəndə əvvəl piksel sıxlığını, sonra şüşə materialını yüngülləşdirir. Zəif/mobil cihazda transmission-suz yüngül şüşə.
- **Donmasız keçid**: shader-lər səhnə yaranan kimi kompilyasiya olunur, pərdə 3D hazır olana qədər qalxmır. Ekrandan çıxan canvas render etmir.
- Scroll zamanı React re-render yoxdur (hero mərhələləri DOM class ilə), `backdrop-filter` və `filter: blur` animasiyaları yoxdur, kartlar `content-visibility: auto`.

## Məlumatlar

- `src/data/products.ts` — bütün məhsullar (caspianglobaltrading.com-dan, AZ dilinə çevrilib).
- `src/services/products.ts` — sayt açılanda **canlı API**-dən (`/api/public/products`) butulkaları çəkir; admin paneldə əlavə olunan yeni butulka avtomatik görünür. API cavab verməsə `products.ts` istifadə olunur.
- 3D forma hər model üçün `shape` sahəsindədir (`vodka`, `slim`, `whisky`, `square`, `barrel`, `cone`, `wine`, `champagne`, `flask`, `decanter`, `jar`). Hündürlük və diametr real rəqəmlərdən götürülür.
- Mətnlər: `src/locales/az.ts`. Yeni dil üçün `locales/en.ts` yaradıb `i18n/index.ts`-ə əlavə edin.
- Loqo: `src/assets/logo/logo-paths.ts` — orijinal `logo.png`-dən vektorlaşdırılıb, hər hissə ayrıca animasiya olunur.

## 3D mühərrik (`src/components/Bottle3D`, `src/lib/bottle-geometry.ts`)

Butulkalar model faylı olmadan, **real ölçülərdən prosedur** qurulur (profil + superellips kəsik — dəyirmi, kvadrat və yastı flyaqa formaları).
Şüşə `MeshTransmissionMaterial` ilə (sınma, xromatik aberasiya). Zəif cihazlarda avtomatik yüngül materiala keçir, ekrandan çıxan səhnə render olunmur.

## Qeydlər

- Məhsul şəkilləri hazırkı sayt kimi təchizatçı saytlarından (heliosglass.ru, glass-decor.ru, luchglass.ru və s.) yüklənir. Şəkil açılmasa kartda avtomatik butulka silueti göstərilir. Uzunmüddətli üçün şəkilləri öz serverinizə köçürmək tövsiyə olunur.
- Əvvəlki versiyadan qalan köhnə fayllar (`src/pages/Home/components/{Catalog,Studio,Process,About,Contact,Stats}`, `src/components/SmoothScroll`) artıq istifadə olunmur — silə bilərsiniz.
