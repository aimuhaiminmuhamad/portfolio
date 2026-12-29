import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { Vector2, type ShaderMaterial } from 'three'
import type { Vec3 } from '../../data/waypoints'

/** Bidang tepat di depan layar mesh_interactive_wall; ukurannya sama dengan skrip Blender. */
const SCREEN_POSITION: Vec3 = [4.7, 1.5, -1.088]
const SCREEN_SIZE = new Vector2(2.56, 1.4)

const VERTEX = /* glsl */ `
  uniform vec2 uSize;
  varying vec2 vPoint;
  void main() {
    vPoint = (uv - 0.5) * uSize;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

/** Semua jarak dalam meter dari tengah layar; sensor berada di tengah atas. */
const FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec2 uSize;
  varying vec2 vPoint;

  /* Warna linear, senada dengan LED cyan dan violet di ruangan. */
  const vec3 DEEP = vec3(0.01, 0.16, 0.55);
  const vec3 CYAN = vec3(0.02, 0.5, 0.75);
  const vec3 VIOLET = vec3(0.42, 0.1, 0.95);
  const vec3 HOT = vec3(0.45, 0.85, 1.0);
  const float RAY_STEP = radians(4.6);
  const int STRANDS = 9;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  /* Garis tipis yang meredup, bukan berkedip, saat lebarnya kurang dari satu piksel. */
  float stroke(float distance, float width, float pixel) {
    float w = max(width, pixel);
    float d = distance / w;
    return exp(-d * d) * width / w;
  }

  float waveHeight(float x, float strand, float bundle) {
    float spread = strand * (0.35 + 0.65 * sin(x * 1.1 + bundle * 2.1 + uTime * 0.12));
    return -0.17
      + (0.15 + 0.03 * bundle) * sin(x * (2.5 - bundle * 0.5) + uTime * 0.35 + bundle * 2.4 + spread * 0.9)
      + 0.05 * sin(x * 4.3 - uTime * 0.28 + bundle)
      + spread * 0.075;
  }

  vec3 touchPoint(vec2 center, float phase, float pixel) {
    float r = length(vPoint - center);
    float light = 0.0;
    for (int i = 0; i < 3; i++) {
      float radius = 0.045 + float(i) * 0.03 + 0.006 * sin(uTime * 2.2 + phase - float(i) * 0.9);
      light += stroke(r - radius, 0.0035, pixel) * (1.5 - float(i) * 0.4);
    }
    float age = fract(uTime * 0.4 + phase);
    light += stroke(r - 0.1 - age * 0.14, 0.003, pixel) * (1.0 - age);
    return HOT * light + CYAN * (exp(-r * r * 160.0) * 0.6 + exp(-r * r * 38.0) * 0.22);
  }

  void main() {
    float pixel = length(fwidth(vPoint)) * 0.7;
    vec3 color = vec3(0.004, 0.007, 0.016);

    /* Kipas berkas dari sensor, dengan sapuan terang yang bergerak bolak-balik. */
    vec2 fromSensor = vec2(vPoint.x, uSize.y * 0.5 - vPoint.y);
    float reach = length(fromSensor);
    float angle = atan(fromSensor.x, fromSensor.y);
    float ray = floor(angle / RAY_STEP + 0.5);
    float rayDistance = reach * sin(angle - ray * RAY_STEP);
    float sweep = exp(-pow((angle - sin(uTime * 0.8) * 1.35) * 5.0, 2.0));
    float rayLight = stroke(rayDistance, 0.0015, pixel) * (0.55 + 0.45 * hash(vec2(ray, 3.0)));
    float falloff = exp(-reach * 1.75);
    color += CYAN * rayLight * falloff * (1.5 + sweep * 1.8);
    color += DEEP * sweep * falloff * 0.1;
    color += DEEP * exp(-reach * 3.4) * 0.75 + HOT * exp(-reach * reach * 420.0) * 2.4;

    /* Dua ikat gelombang, terang di sisi kiri dan kanan seperti aliran data. */
    float edge = 0.4 + 0.6 * smoothstep(0.1, 1.2, abs(vPoint.x + 0.1));
    float nearest = 1.0;
    for (int b = 0; b < 2; b++) {
      float bundle = float(b);
      for (int i = 0; i < STRANDS; i++) {
        float strand = float(i) / float(STRANDS - 1) * 2.0 - 1.0;
        float y = waveHeight(vPoint.x, strand, bundle);
        float slope = (waveHeight(vPoint.x + 0.01, strand, bundle) - y) * 100.0;
        float d = abs(vPoint.y - y) / sqrt(1.0 + slope * slope);
        float core = 1.0 - abs(strand);
        float pulse = 0.7 + 0.3 * sin(vPoint.x * 3.0 - uTime * 1.3 + strand * 4.0 + bundle * 2.0);
        color += mix(mix(CYAN, VIOLET, bundle), HOT, core * 0.5) * stroke(d, 0.0017, pixel) * (0.28 + core * 0.75) * edge * pulse;
        nearest = min(nearest, d);
      }
    }
    color += DEEP * exp(-nearest * 26.0) * 0.16 * edge;

    /* Partikel di sekitar gelombang. */
    vec2 drift = vec2(vPoint.x - uTime * 0.035, vPoint.y) / 0.018;
    vec2 cell = floor(drift);
    float seed = hash(cell);
    vec2 offset = vec2(hash(cell + 7.1), hash(cell + 13.7)) * 0.7 + 0.15;
    float grain = length(fract(drift) - offset) * 0.018;
    float twinkle = 0.5 + 0.5 * sin(uTime * (1.0 + seed * 2.0) + seed * 40.0);
    float density = exp(-nearest * 16.0) * edge;
    color += HOT * step(1.0 - 0.6 * density, seed) * stroke(grain, 0.0016, pixel) * twinkle * 1.2;

    color += touchPoint(vec2(-0.5, 0.2), 0.0, pixel);
    color += touchPoint(vec2(0.45, 0.08), 0.5, pixel);

    /* Sambungan antarpanel. */
    float seam = min(abs(vPoint.x + 0.58), abs(vPoint.x - 0.68));
    color *= 1.0 - 0.75 * stroke(seam, 0.003, pixel);

    gl_FragColor = vec4(color, 1.0);
  }
`

const UNIFORMS = { uTime: { value: 0 }, uSize: { value: SCREEN_SIZE } }

/** Isi layar interactive wall: berkas LiDAR, gelombang partikel, dan titik sentuh dalam satu shader. */
export function LidarWall() {
  const material = useRef<ShaderMaterial>(null)

  useFrame(({ clock }) => {
    if (material.current) material.current.uniforms.uTime.value = clock.elapsedTime
  })

  return (
    <mesh position={SCREEN_POSITION}>
      <planeGeometry args={[SCREEN_SIZE.x, SCREEN_SIZE.y]} />
      <shaderMaterial
        ref={material}
        uniforms={UNIFORMS}
        vertexShader={VERTEX}
        fragmentShader={FRAGMENT}
        toneMapped={false}
      />
    </mesh>
  )
}
