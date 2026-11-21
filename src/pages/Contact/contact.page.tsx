import { usePage } from '../../hooks/usePage'
import useTranslation from '../../hooks/useTranslation'
import PageHeader from '../../components/PageHeader/page-header.component'
import ContactComponent from './components/ContactForm/contact.component'

export default function ContactPage() {
  const t = useTranslation()
  const c = t.contact
  usePage(t.pages.contact.title, c.text)
  return (
    <>
      <PageHeader compact eyebrow={c.eyebrow} title={c.title.replace('\n', ' ')} text={c.text}
        crumbs={[{ to: '/', label: t.nav[0].label }, { label: c.eyebrow }]} />
      <ContactComponent />
    </>
  )
}
