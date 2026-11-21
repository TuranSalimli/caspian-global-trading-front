import { usePage } from '../../hooks/usePage'
import useTranslation from '../../hooks/useTranslation'
import PageHeader from '../../components/PageHeader/page-header.component'
import TransitionLink from '../../components/TransitionLink/transition-link.component'
import { Arrow } from '../../components/Icons/icons.component'

export default function NotFoundPage() {
  const t = useTranslation()
  const p = t.pages.notFound
  usePage(p.title)
  return (
    <PageHeader eyebrow="404" title={p.title} text={p.text}
      aside={<TransitionLink to="/" className="btn btn-sky btn-lg">{p.back}<Arrow /></TransitionLink>} />
  )
}
