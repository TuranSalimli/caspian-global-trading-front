// Intro bitəndə Hero öz giriş animasiyasını başladır
let resolveIntro: () => void = () => {}
export const introDone = new Promise<void>((r) => { resolveIntro = r })
export const markIntroDone = () => { allowHeavy(); resolveIntro() }

/**
 * Ağır iş qapısı (three.js səhnəsinin yaradılması, shader kompilyasiyası, böyük kataloq).
 * Intro loqosu yığılarkən bağlıdır — loqo animasiyası "donmur". Loqo yığılıb sabit dayananda açılır,
 * ağır iş həmin sakit anda (pərdə altında) görülür.
 */
let heavyOpen = false
let openHeavy: () => void = () => {}
export const heavyGate = new Promise<void>((r) => { openHeavy = r })
export function allowHeavy() { if (!heavyOpen) { heavyOpen = true; openHeavy() } }
export const isHeavyOpen = () => heavyOpen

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

/** 3D səhnə hələ yüklənməyibsə qısa müddət onun qoşulmasını gözləyir, sonra isinməsini */
export function whenSceneWarm(mountWait = 500, timeout = 2000) {
  return new Promise<void>((done) => {
    const t0 = performance.now()
    const tick = () => {
      if (holds > 0 || performance.now() - t0 > mountWait) whenWarm(timeout).then(done)
      else setTimeout(tick, 40)
    }
    tick()
  })
}
