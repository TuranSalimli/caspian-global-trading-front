import TransitionLink from '../TransitionLink/transition-link.component'
import useTranslation from '../../hooks/useTranslation'
import { ArrowDown } from '../Icons/icons.component'
import './footer.css'

export function FooterComponent() {
  const t = useTranslation()
  const year = new Date().getFullYear()

  const c = t.contact

  return (
    <footer className="ft">
      <div className="wrap">
        <div className="ft-top">
          <p className="ft-tag">{t.footer.tagline}</p>
          <div className="ft-cols">
            <div>
              <h4>{t.footer.products}</h4>
              {([['butulkalar', t.catalog.tabs.bottles], ['qapaqlar', t.catalog.tabs.closures], ['etiketler', t.catalog.tabs.labels], ['vosk', t.catalog.tabs.wax]] as const).map(([slug, l]) => (
                <TransitionLink key={slug} to={`/mehsullar/${slug}`}>{l}</TransitionLink>
              ))}
            </div>
            <div>
              <h4>{t.footer.company}</h4>
              {t.nav.flatMap<{ to: string; label: string }>((n) => n.children ?? [n]).map((n) => <TransitionLink key={n.to} to={n.to}>{n.label}</TransitionLink>)}
            </div>
            <div>
              <h4>{t.footer.contact}</h4>
              <a href={`mailto:${c.email}`}>{c.email}</a>
              <a href={c.phoneHref}>{c.phone}</a>
              <a href="tel:+994102120106">+994 10 212 01 06</a>
              <p>{c.address}</p>
            </div>
          </div>
        </div>
        <div className="ft-bottom">
          <p>© {year} Caspian Global Trading. {t.footer.rights}</p>
          <button type="button" className="ft-up" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>{t.footer.top}<ArrowDown size={16} /></button>
        </div>
      </div>
    </footer>
  )
}
