import { usePage } from '../../hooks/usePage'
import useTranslation from '../../hooks/useTranslation'
import PageHeader from '../../components/PageHeader/page-header.component'
import StudioComponent from './components/Studio/studio.component'

export default function StudioPage() {
  const t = useTranslation()
  const p = t.pages.studio
  usePage(p.title, t.studio.text)
  return (
    <>
      <PageHeader compact eyebrow={p.eyebrow} title={p.title} text={t.studio.text}
        crumbs={[{ to: '/', label: t.nav[0].label }, { label: '3D Studio' }]} />
      <StudioComponent />
    </>
  )
}
