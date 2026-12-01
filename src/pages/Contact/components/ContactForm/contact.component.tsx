import { useRef, useState, type FormEvent } from 'react'
import useTranslation from '../../../../hooks/useTranslation'
import { useReveal } from '../../../../hooks/useReveal'
import { useApp } from '../../../../context/AppContext'
import { useToast } from '../../../../context/ToastContext'
import { sendContact } from '../../../../services/contact'
import { Arrow, Close, Cube, Mail, Phone, Pin } from '../../../../components/Icons/icons.component'
import './contact.css'

const EMPTY = { name: '', company: '', email: '', phone: '', message: '' }

export default function ContactComponent() {
  const t = useTranslation()
  const c = t.contact
  const f = c.form
  const ref = useRef<HTMLElement>(null)
  useReveal(ref)
  const { attachment, clearAttachment } = useApp()
  const { showToast } = useToast()
  const [form, setForm] = useState(EMPTY)
  const [sending, setSending] = useState(false)
  const [err, setErr] = useState('')

  const set = (k: keyof typeof EMPTY) => (e: { target: { value: string } }) => setForm((s) => ({ ...s, [k]: e.target.value }))

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) return setErr(f.errName)
    if (!form.email.trim() && !form.phone.trim()) return setErr(f.errContact)
    setErr('')
    setSending(true)
    try {
      await sendContact({ ...form, message: [attachment, form.message].filter(Boolean).join('\n\n') })
      setForm(EMPTY)
      clearAttachment()
      showToast(f.ok, 'success')
    } catch {
      showToast(f.fail, 'error')
    } finally {
      setSending(false)
    }
  }

  const info: { icon: JSX.Element; k: string; v: string; href?: string; more?: { v: string; href: string }[] }[] = [
    { icon: <Mail />, k: c.labels.email, v: c.email, href: `mailto:${c.email}` },
    { icon: <Phone />, k: c.labels.phone, v: c.phone, href: c.phoneHref, more: [{ v: '+994 10 212 01 06', href: 'tel:+994102120106' }] },
    { icon: <Pin />, k: c.labels.office, v: c.address },
  ]

  return (
    <section className="contact" ref={ref}>
      <div className="wrap ct-grid">
        <div className="ct-copy">
          <ul className="ct-info" data-stagger>
            {info.map((i) => (
              <li key={i.k}>
                <span className="ct-ico">{i.icon}</span>
                <div>
                  <small>{i.k}</small>
                  {i.more ? (
                    <span className="ct-multi">
                      <a href={i.href}>{i.v}</a>
                      {i.more.map((m) => <a key={m.href} href={m.href}>{m.v}</a>)}
                    </span>
                  ) : i.href ? <a href={i.href}>{i.v}</a> : <p>{i.v}</p>}
                </div>
              </li>
            ))}
          </ul>
        </div>

        <form className="ct-form" onSubmit={submit} noValidate data-reveal>
          <h3>{f.title}</h3>
          {attachment && (
            <div className="ct-attach">
              <div className="ct-attach-head"><Cube size={16} /><b>{f.attached}</b>
                <button type="button" onClick={clearAttachment} aria-label={f.remove}><Close size={14} /></button>
              </div>
              <pre>{attachment}</pre>
            </div>
          )}
          <div className="ct-row">
            <label><span>{f.name}</span><input value={form.name} onChange={set('name')} autoComplete="name" required /></label>
            <label><span>{f.company}</span><input value={form.company} onChange={set('company')} autoComplete="organization" /></label>
          </div>
          <div className="ct-row">
            <label><span>{f.email}</span><input type="email" value={form.email} onChange={set('email')} autoComplete="email" /></label>
            <label><span>{f.phone}</span><input type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" placeholder="+994" /></label>
          </div>
          <label><span>{f.message}</span><textarea rows={4} value={form.message} onChange={set('message')} placeholder={f.messagePh} /></label>
          {err && <p className="ct-err" role="alert">{err}</p>}
          <button className="btn btn-sky btn-lg" type="submit" disabled={sending}>{sending ? f.sending : f.send}<Arrow /></button>
        </form>
      </div>

      {/* Ofisin yeri — xəritə (yalnız ekrana yaxınlaşanda yüklənir) */}
      <div className="wrap">
        <div className="ct-map" data-reveal>
          <iframe
            title={c.map.title}
            src={`https://www.google.com/maps?q=${encodeURIComponent(c.mapQuery)}&z=16&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
          <div className="ct-map-card">
            <span className="ct-map-pin"><Pin size={20} /></span>
            <div>
              <small>{c.map.title}</small>
              <b>{c.address}</b>
            </div>
            <div className="ct-map-links">
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.mapQuery)}`} target="_blank" rel="noopener noreferrer">{c.map.open}</a>
              <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(c.mapQuery)}`} target="_blank" rel="noopener noreferrer">{c.map.route}<Arrow size={14} /></a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
