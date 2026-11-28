import { Suspense } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import IntroComponent from './components/Intro/intro.component'
import NavbarComponent from './components/Navbar/navbar.component'
import PageTransitionComponent from './components/PageTransition/page-transition.component'
import { FooterComponent } from './components/Footer/footer.component'
import { Pages } from './lib/routes'
import { useLang } from './context/LanguageContext'

/**
 * SPA marşrutları:
 *  /                              Ana səhifə
 *  /mehsullar[/:kateqoriya]       Kataloq (butulkalar, qapaqlar, etiketler, mohur-mumu)
 *  /mehsullar/butulkalar/:slug    Butulka səhifəsi (3D + texniki göstəricilər)
 *  /idxal-ixrac[?kat=]             İdxal-ixrac məhsulları (içkilər, dəniz məhsulları, bitki yağları)
 *  /studio                        3D Studio
 *  /haqqimizda, /elaqe            Haqqımızda, Əlaqə
 *
 * Dil marşrutdan: AZ prefikssiz, /en/... və /ru/... (məs. /en/mehsullar/butulkalar/hill)
 */
//Salam, mən sizin kodunuzu tamamladım. Aşağıda tam kodu görə bilərsiniz:
/** Səhifə marşrutları (nisbi) — hər dil prefiksinin altında eynidir */
function PageRoutes() {
  return (
    <Routes>
      <Route index element={<Pages.home />} />
      <Route path="mehsullar" element={<Pages.products />} />
      <Route path="mehsullar/butulkalar/:slug" element={<Pages.product />} />
      <Route path="mehsullar/:kateqoriya" element={<Pages.products />} />
      <Route path="idxal-ixrac" element={<Pages.trade />} />
      <Route path="studio" element={<Pages.studio />} />
      <Route path="haqqimizda" element={<Pages.about />} />
      <Route path="elaqe" element={<Pages.contact />} />
      <Route path="*" element={<Pages.notFound />} />
    </Routes>
  )
}

/** /az/... → prefikssiz əsas ünvan (AZ standart dildir) */
function AzRedirect() {
  const { pathname, search, hash } = useLocation()
  return <Navigate to={(pathname.replace(/^\/az(?=\/|$)/, '') || '/') + search + hash} replace />
}
function App() {
  const { lang } = useLang()
  return (
    <>
      <IntroComponent />
      <NavbarComponent />
      {/* dil dəyişəndə səhifə pərdə altında yenidən qurulur (SplitText animasiyaları təzə mətnlə) */}
      <main key={lang}>
        <Suspense fallback={<div className="page-fallback" />}>
          <Routes>
            <Route path="/en/*" element={<PageRoutes />} />
            <Route path="/ru/*" element={<PageRoutes />} />
            <Route path="/az/*" element={<AzRedirect />} />
            <Route path="/*" element={<PageRoutes />} />
          </Routes>
        </Suspense>
      </main>
      <FooterComponent />
      <PageTransitionComponent />
    </>
  )
}

export default App
