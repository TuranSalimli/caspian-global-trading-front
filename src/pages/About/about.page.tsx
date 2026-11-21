import { usePage } from '../../hooks/usePage'
import useTranslation from '../../hooks/useTranslation'
import PageHeader from '../../components/PageHeader/page-header.component'
import StatsComponent from '../../components/Stats/stats.component'
import CtaBand from '../../components/CtaBand/cta-band.component'
import Logo from '../../components/Logo/logo.component'
import WhyUsComponent from './components/WhyUs/why-us.component'
import ProcessComponent from './components/Process/process.component'

export default function AboutPage() {
  const t = useTranslation()
  const p = t.pages.about
  usePage(p.title, p.text)
  return (
    <>
      <PageHeader eyebrow={p.eyebrow} title={p.title} text={p.text}
        crumbs={[{ to: '/', label: t.nav[0].label }, { label: p.eyebrow }]}
        aside={<div style={{ width: 'min(220px, 40vw)', opacity: 0.9 }}><Logo markOnly variant="light" decorative /></div>} />
      <StatsComponent />
      <WhyUsComponent />
      <ProcessComponent />
      <CtaBand />
    </>
  )
}
