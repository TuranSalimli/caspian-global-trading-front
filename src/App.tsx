import { Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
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
 *  /studio                        3D Studio
 *  /haqqimizda, /elaqe            Haqqımızda, Əlaqə
 */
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
            <Route path="/" element={<Pages.home />} />
            <Route path="/mehsullar" element={<Pages.products />} />
            <Route path="/mehsullar/butulkalar/:slug" element={<Pages.product />} />
            <Route path="/mehsullar/:kateqoriya" element={<Pages.products />} />
            <Route path="/studio" element={<Pages.studio />} />
            <Route path="/haqqimizda" element={<Pages.about />} />
            <Route path="/elaqe" element={<Pages.contact />} />
            <Route path="*" element={<Pages.notFound />} />
          </Routes>
        </Suspense>
      </main>
      <FooterComponent />
      <PageTransitionComponent />
    </>
  )
}

export default App
