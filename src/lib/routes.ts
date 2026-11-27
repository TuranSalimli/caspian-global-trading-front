import { lazy, type ComponentType } from 'react'

/** Lazy səhifə + əvvəlcədən yükləmə (linkin üzərinə gələndə chunk yüklənir — keçid ani olur) */
function page<T extends ComponentType>(loader: () => Promise<{ default: T }>) {
  let p: Promise<{ default: T }> | null = null
  const load = () => (p ??= loader())
  return Object.assign(lazy(load), { preload: load })
}

export const Pages = {
  home: page(() => import('../pages/Home/home.page')),
  products: page(() => import('../pages/Products/products.page')),
  product: page(() => import('../pages/Product/product.page')),
  trade: page(() => import('../pages/Trade/trade.page')),
  studio: page(() => import('../pages/Studio/studio.page')),
  about: page(() => import('../pages/About/about.page')),
  contact: page(() => import('../pages/Contact/contact.page')),
  notFound: page(() => import('../pages/NotFound/not-found.page')),
}

export function preloadRoute(to: string) {
  const path = to.split('?')[0].replace(/^\/(en|ru)(?=\/|$)/, '') || '/'
  if (path === '/') return Promise.all([Pages.home.preload(), import('../pages/Home/components/HomeHero/hero-scene.component')])
  if (path.startsWith('/mehsullar/butulkalar/')) return Promise.all([Pages.product.preload(), import('../pages/Product/components/ProductViewer/product-viewer.component')])
  if (path.startsWith('/mehsullar')) return Pages.products.preload()
  if (path.startsWith('/idxal-ixrac')) return Pages.trade.preload()
  if (path.startsWith('/studio')) return Pages.studio.preload()
  if (path.startsWith('/haqqimizda')) return Pages.about.preload()
  if (path.startsWith('/elaqe')) return Pages.contact.preload()
}
