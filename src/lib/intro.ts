// Intro bitəndə Hero öz giriş animasiyasını başladır
let resolveIntro: () => void = () => {}
export const introDone = new Promise<void>((r) => { resolveIntro = r })
export const markIntroDone = () => resolveIntro()

const KEY = 'cgt-intro-seen'
export function introSeen() {
  try { return sessionStorage.getItem(KEY) === '1' } catch { return false }
}
export function rememberIntro() {
  try { sessionStorage.setItem(KEY, '1') } catch { /* private mode */ }
}

// Səhifə keçidi pərdəsi: pərdə örtülü olanda giriş animasiyaları gözləyir, pərdə qalxanda başlayır
let curtainDown = false
let waiting: (() => void)[] = []
export function setCurtainDown(v: boolean) {
  curtainDown = v
  if (!v) { waiting.forEach((r) => r()); waiting = [] }
}
/** Səhifənin giriş animasiyasını nə vaxt başlatmaq olar: intro bitib və pərdə qalxır */
export const pageEnter = () =>
  introDone.then(() => (curtainDown ? new Promise<void>((r) => waiting.push(r)) : undefined))

// 3D səhnələr shader-ləri hazırlayana qədər pərdə qalxmır (ilk kadrın "donması" pərdə altında qalır)
let holds = 0
let warmWaiters: (() => void)[] = []
export function holdReveal() {
  holds += 1
  let released = false
  return () => {
    if (released) return
    released = true
    holds = Math.max(0, holds - 1)
    if (holds === 0) { warmWaiters.forEach((r) => r()); warmWaiters = [] }
  }
}
export const whenWarm = (timeout = 1600) =>
  holds === 0 ? Promise.resolve() : new Promise<void>((r) => { warmWaiters.push(r); setTimeout(r, timeout) })
