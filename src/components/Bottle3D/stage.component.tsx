import { heavyGate, holdReveal, isHeavyOpen } from '../../lib/intro'
import { createContext, Suspense, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, PerformanceMonitor, Sparkles } from '@react-three/drei'
import Backdrop, { type BackdropVariant } from './backdrop.component'
import * as THREE from 'three'

type Props = {
  children: ReactNode
  className?: string
  /** kamera məsafəsi */
  distance?: number
  fov?: number
  /** arxa fondakı rəngli "işıq ləkələri" — şüşədə sınaraq görünür */
  /** arxa fon: hero (canlı su işığı) | studio (təmiz foto-studiya) | false */
  backdrop?: BackdropVariant | false
  /** havada üzən işıq zərrəcikləri */
  sparkles?: boolean
  label?: string
}

/** Cihaz zəifdirsə yüngül material istifadə et */
export function detectQuality(): 'high' | 'low' {
  if (typeof window === 'undefined') return 'low'
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8
  const coarse = window.matchMedia('(pointer: coarse)').matches
  return mem < 4 || (coarse && window.innerWidth < 900) ? 'low' : 'high'
}

export { hasWebGL } from '../../lib/webgl'

export type Quality = 'high' | 'low'
const QualityCtx = createContext<Quality>('high')
/** Canvas daxilində cari keyfiyyət (PerformanceMonitor FPS-ə görə dəyişə bilər) */
// eslint-disable-next-line react-refresh/only-export-components
export const useStageQuality = () => useContext(QualityCtx)

/** Shader-ləri səhnə yaranan kimi kompilyasiya edir — sonra scroll zamanı "donma" olmur */
function Prewarm({ onWarm }: { onWarm: () => void }) {
  const { gl, scene, camera } = useThree()
  const frames = useRef(0)
  useEffect(() => { gl.compile(scene, camera) }, [gl, scene, camera])
  useFrame(() => {
    frames.current += 1
    if (frames.current === 3) onWarm()
  })
  return null
}

/**
 * Bütün 3D səhnələr üçün ortaq studiya: işıqlar, mühit, kamera.
 * Performans: ekrandan çıxanda render dayanır, FPS düşəndə piksel sıxlığı və şüşə materialı avtomatik yüngülləşir,
 * shader-lər əvvəlcədən hazırlanır.
 */
export default function BottleStage({ children, className = '', distance = 8.6, fov = 26, backdrop = 'hero', sparkles = false, label }: Props) {
  const wrap = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [warm, setWarm] = useState(false)
  const [quality, setQuality] = useState<Quality>(() => detectQuality())
  const maxDpr = quality === 'high' ? Math.min(window.devicePixelRatio || 1, 1.6) : Math.min(window.devicePixelRatio || 1, 1.25)
  const [dpr, setDpr] = useState(maxDpr)
  const release = useRef<() => void>(() => {})
  // intro loqosu yığılarkən Canvas yaradılmır (ağır iş loqo animasiyasını dondurmasın)
  const [ready, setReady] = useState(isHeavyOpen)
  useEffect(() => { if (!ready) heavyGate.then(() => setReady(true)) }, [ready])
  useEffect(() => {
    release.current = holdReveal()
    return () => release.current()
  }, [])

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '80px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={wrap} className={`stage ${className}${warm ? ' is-warm' : ''}`} role="img" aria-label={label}>
      {ready && <Canvas
        frameloop={visible || !warm ? 'always' : 'never'}
        dpr={dpr}
        camera={{ position: [0, 0.15, distance], fov }}
        gl={{ antialias: quality === 'high', alpha: true, powerPreference: 'high-performance', stencil: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
        onCreated={({ gl }) => { gl.localClippingEnabled = true }}
      >
        <PerformanceMonitor
          flipflops={3}
          onDecline={() => {
            // əvvəl piksel sıxlığı, sonra şüşənin nümunə sayı — şüşə HƏMİŞƏ real qalır
            setDpr((d) => {
              if (d > 1.05) return Math.max(1, d - 0.3)
              setQuality('low')
              return d
            })
          }}
          onIncline={() => setDpr((d) => Math.min(maxDpr, d + 0.25))}
          onFallback={() => { setQuality('low'); setDpr(1) }}
        />
        <Prewarm onWarm={() => { setWarm(true); release.current() }} />
        <ambientLight intensity={0.35} />
        <directionalLight position={[3, 5, 4]} intensity={1.6} />
        <directionalLight position={[-4, 2, -3]} intensity={0.8} color="#7bc4f1" />
        <Suspense fallback={null}>
          <Environment resolution={quality === 'high' ? 256 : 128} frames={1}>
            <group rotation={[-Math.PI / 3, 0, 1]}>
              <Lightformer form="circle" intensity={4} rotation-x={Math.PI / 2} position={[0, 5, -9]} scale={2} />
              <Lightformer form="circle" intensity={2} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={2} />
              <Lightformer form="circle" intensity={2} rotation-y={Math.PI / 2} position={[-5, -1, -1]} scale={2} />
              <Lightformer form="circle" intensity={2} rotation-y={-Math.PI / 2} position={[10, 1, 0]} scale={8} />
            </group>
            <Lightformer form="rect" intensity={6} position={[-3.2, 0.5, 3]} scale={[0.35, 8, 1]} color="#ffffff" />
            <Lightformer form="rect" intensity={4} position={[3.4, 0.5, 2.6]} scale={[0.25, 8, 1]} color="#dff1ff" />
            <Lightformer form="rect" intensity={1.6} position={[0, 4, 0]} rotation-x={Math.PI / 2} scale={[8, 8, 1]} color="#8fc9f2" />
            <Lightformer form="ring" intensity={2.2} position={[0, 0, -6]} scale={6} color="#0a6fb0" />
          </Environment>
          {backdrop && <Backdrop variant={backdrop} />}
          {sparkles && <Sparkles count={quality === 'high' ? 46 : 24} scale={[7, 4.5, 3]} position={[0, 0.2, -1]} size={2.2} speed={0.25} opacity={0.55} color="#a9dbf8" noise={0.6} />}
          <QualityCtx.Provider value={quality}>{children}</QualityCtx.Provider>
        </Suspense>
      </Canvas>}
    </div>
  )
}
