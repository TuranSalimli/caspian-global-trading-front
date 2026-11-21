import useTranslation from '../../hooks/useTranslation'
import { Check, Close } from '../Icons/icons.component'
import './toast.css'

interface ToastProps {
  message: string
  isActive: boolean
  type: 'success' | 'error'
  onClose: () => void
}

/** Sağ yuxarıda görünən bildiriş (müraciət nəticəsi və s.) */
const ToastMessage = ({ message, isActive, type, onClose }: ToastProps) => {
  const t = useTranslation()
  if (!isActive) return null

  return (
    <div className={`cg-toast cg-toast-${type}`} role={type === 'error' ? 'alert' : 'status'} aria-live="polite">
      <span className="cg-toast-icon" aria-hidden="true">
        {type === 'success' ? <Check size={14} /> : <Close />}
      </span>
      <div className="cg-toast-content">
        <b>{type === 'success' ? t.toast.success : t.toast.error}</b>
        {message && <p>{message}</p>}
      </div>
      <button type="button" className="cg-toast-close" aria-label={t.toast.close} onClick={onClose}>
        <Close />
      </button>
      <i className="cg-toast-timer" aria-hidden="true" />
    </div>
  )
}

export default ToastMessage
