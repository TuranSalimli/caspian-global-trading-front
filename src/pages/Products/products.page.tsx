import { useParams } from 'react-router-dom'
import { usePage } from '../../hooks/usePage'
import useTranslation from '../../hooks/useTranslation'
import PageHeader from '../../components/PageHeader/page-header.component'
import CtaBand from '../../components/CtaBand/cta-band.component'
import CatalogComponent, { slugToTab } from './components/Catalog/catalog.component'

export default function ProductsPage() {
  const t = useTranslation()
  const { kateqoriya } = useParams()
  const tab = slugToTab(kateqoriya)
  const p = t.pages.products
  usePage(kateqoriya ? t.catalog.tabs[tab] : p.title, p.text)
  return (
    <>
      <PageHeader eyebrow={p.eyebrow} title={p.title} text={p.text}
        crumbs={[{ to: '/', label: t.nav[0].label }, { label: kateqoriya ? t.catalog.tabs[tab] : p.title }]} />
      <CatalogComponent tab={tab} />
      <CtaBand />
    </>
  )
}
