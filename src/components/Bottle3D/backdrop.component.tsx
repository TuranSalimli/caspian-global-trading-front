import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Canlı arxa fon — tək müstəvi üzərində shader (çox ucuz).
 *  hero   — Xəzər suyunun işığı: yavaş üzən mavi işıq ləkələri, suyun altındakı kimi kaustik dalğalar
 *           və loqonun qanadlarını xatırladan, yavaşca dalğalanan 3 işıq xətti.
 *  studio — foto-studiya fonu: butulkanın arxasında yumşaq projektor işığı, tünd döşəmə,
 *           yavaş keçən işıq zolağı. Xətt yoxdur — diqqət yalnız məhsulda.
 * Şüşə arxa fonu sındırdığı üçün butulka da "canlı" görünür.
 */
const vert = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`

const heroFrag = /* glsl */ `
uniform float uTime;
varying vec2 vUv;
float blob(vec2 p, vec2 c, float r) { return exp(-dot(p - c, p - c) / (r * r)); }
float line(vec2 p, float y0, float lift, float amp, float ph, float w) {
  float x = p.x;
  float y = y0 + lift * x * x + amp * sin(x * 2.2 + uTime * 0.35 + ph);
  return exp(-pow((p.y - y) / w, 2.0));
}
void main() {
  vec2 p = (vUv - 0.5) * vec2(1.7, 1.0);
  float t = uTime;
  vec3 col = mix(vec3(0.004, 0.035, 0.07), vec3(0.01, 0.06, 0.11), vUv.y);
  // üzən işıq ləkələri
  col += vec3(0.02, 0.40, 0.62) * 0.55 * blob(p, vec2(-0.42 + 0.08 * sin(t * 0.13), 0.12 + 0.05 * cos(t * 0.17)), 0.34);
  col += vec3(0.48, 0.77, 0.95) * 0.30 * blob(p, vec2(0.40 + 0.07 * cos(t * 0.11), -0.18 + 0.06 * sin(t * 0.15)), 0.26);
  col += vec3(0.66, 0.86, 0.97) * 0.18 * blob(p, vec2(0.05 + 0.1 * sin(t * 0.09), 0.34), 0.22);
  // butulkanın arxasında yumşaq işıq (boş şüşə də "işıqlanır")
  col += vec3(0.48, 0.77, 0.95) * 0.20 * blob(p, vec2(0.0, 0.02), 0.28);
  // kaustika — su altı işıq naxışı
  vec2 q = p * 5.0;
  float c = 0.0;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    q += vec2(sin(q.y * 1.3 + t * 0.4 + fi), cos(q.x * 1.1 - t * 0.33 + fi * 1.7)) * 0.45;
    c += abs(sin(q.x + q.y));
  }
  c = pow(1.0 - clamp(c / 3.0, 0.0, 1.0), 6.0);
  col += vec3(0.48, 0.77, 0.95) * c * 0.16 * smoothstep(0.65, 0.0, length(p));
  // loqo qanadları — dalğalanan işıq xətləri
  col += vec3(0.48, 0.77, 0.95) * 0.75 * line(p, -0.12, 0.32, 0.015, 0.0, 0.006);
  col += vec3(0.90, 0.95, 0.99) * 0.55 * line(p, -0.17, 0.26, 0.012, 1.4, 0.0035);
  col += vec3(0.02, 0.40, 0.62) * 0.90 * line(p, -0.24, 0.20, 0.018, 2.6, 0.011);
  // vinyet
  col *= smoothstep(1.25, 0.25, length(p * vec2(0.8, 1.1)));
  gl_FragColor = vec4(col, 1.0);
}
`

const studioFrag = /* glsl */ `
uniform float uTime;
varying vec2 vUv;
void main() {
  vec2 p = (vUv - 0.5) * vec2(1.7, 1.0);
  float t = uTime;
  // fon: yuxarıdan aşağı tünd-göy, döşəmə bir az açıq
  float floorY = -0.16;
  vec3 wall = mix(vec3(0.012, 0.05, 0.085), vec3(0.03, 0.10, 0.16), smoothstep(0.5, -0.1, p.y));
  vec3 flo = mix(vec3(0.03, 0.09, 0.14), vec3(0.008, 0.03, 0.055), smoothstep(floorY, -0.5, p.y));
  vec3 col = mix(flo, wall, smoothstep(floorY - 0.04, floorY + 0.06, p.y));
  // butulkanın arxasında projektor işığı
  float spot = exp(-dot(p - vec2(0.0, 0.05), p - vec2(0.0, 0.05)) / 0.09);
  col += vec3(0.36, 0.62, 0.82) * 0.42 * spot;
  // döşəmədə işıq dairəsi
  float pool = exp(-pow((p.y - (floorY - 0.06)) / 0.05, 2.0) - pow(p.x / 0.42, 2.0));
  col += vec3(0.48, 0.77, 0.95) * 0.16 * pool;
  // yavaş keçən yumşaq işıq zolağı
  float sweep = exp(-pow((p.x + 0.35 * p.y - 1.4 * sin(t * 0.12)) / 0.18, 2.0));
  col += vec3(0.66, 0.86, 0.97) * 0.05 * sweep;
  col *= smoothstep(1.3, 0.3, length(p * vec2(0.75, 1.0)));
  gl_FragColor = vec4(col, 1.0);
}
`

export type BackdropVariant = 'hero' | 'studio'

export default function Backdrop({ variant = 'hero' }: { variant?: BackdropVariant }) {
  const mat = useRef<THREE.ShaderMaterial>(null)
  const uniforms = useMemo(() => ({ uTime: { value: Math.random() * 100 } }), [])
  useFrame((_, dt) => { if (mat.current) mat.current.uniforms.uTime.value += Math.min(dt, 0.05) })
  return (
    <mesh position={[0, 0.2, -3.6]} renderOrder={-1}>
      <planeGeometry args={[22, 13]} />
      <shaderMaterial ref={mat} key={variant} vertexShader={vert} fragmentShader={variant === 'hero' ? heroFrag : studioFrag}
        uniforms={uniforms} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}
