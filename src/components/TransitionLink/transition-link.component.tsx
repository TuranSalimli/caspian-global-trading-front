import { forwardRef, type AnchorHTMLAttributes, type MouseEvent } from 'react'
import { useTransition } from '../../context/TransitionContext'
import { preloadRoute } from '../../lib/routes'

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }

/** Daxili keçid: adi <a href> (SEO, yeni tabda açmaq işləyir), klikdə pərdə animasiyası ilə SPA naviqasiya */
const TransitionLink = forwardRef<HTMLAnchorElement, Props>(({ to, onClick, onPointerEnter, onFocus, ...rest }, ref) => {
  const { go } = useTransition()
  const click = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    go(to)
  }
  const warm = () => { void preloadRoute(to) }
  return (
    <a ref={ref} href={to} onClick={click} {...rest}
      onPointerEnter={(e) => { warm(); onPointerEnter?.(e) }}
      onFocus={(e) => { warm(); onFocus?.(e) }}
      onTouchStart={warm} />
  )
})
TransitionLink.displayName = 'TransitionLink'
export default TransitionLink
