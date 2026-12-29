import type { Vec3 } from './waypoints'

const normalize = ([x, y, z]: Vec3): Vec3 => {
  const length = Math.hypot(x, y, z)
  return [x / length, y / length, z / length]
}

/** Satu matahari sore yang masuk lewat deretan jendela di dinding depan (di belakang kamera). */
export const SUN = {
  /** Arah dari scene menuju matahari. */
  direction: normalize([-0.62, 0.5, 0.6]),
  color: '#ffd3a6',
  intensity: 6,
  /** Titik tengah area yang digambar di shadow map. */
  target: [1.4, 0, 0.6] as Vec3,
}

/** Jendela pada bidang z = planeZ; berulang sepanjang x agar timeline juga mendapat cahaya. */
export const WINDOW = {
  planeZ: 8.5,
  offsetX: -10.4,
  spacing: 5.7,
  width: 4.2,
  bottom: 5.9,
  top: 9.5,
  columns: 3,
  rows: 3,
  bar: 0.13,
}

/** Volume probe cahaya pantul (GI). Setelah mengubah cahaya atau perabot, hitung ulang: lihat GlobalIllumination.tsx. */
export const GI_GRID = {
  center: [0.4, 2, 2.4] as Vec3,
  size: [15, 4, 7.2] as Vec3,
  probes: [15, 4, 7] as Vec3,
  intensity: 1.25,
}

const f = (value: number) => value.toFixed(4)

/**
 * GLSL sunWindow(p): 0..1, seberapa banyak matahari yang lolos lewat jendela ke titik dunia p.
 * Dipakai bersama oleh material, berkas cahaya, dan debu agar polanya selalu sama.
 */
export const SUN_WINDOW_GLSL = /* glsl */ `
  const vec3 SUN_DIRECTION = vec3(${SUN.direction.map(f).join(', ')});

  float windowBand(float value, float low, float high, float blur) {
    return smoothstep(low - blur, low + blur, value) * (1.0 - smoothstep(high - blur, high + blur, value));
  }

  float sunWindow(vec3 p) {
    float travel = max(0.0, (${f(WINDOW.planeZ)} - p.z) / SUN_DIRECTION.z);
    vec3 hit = p + SUN_DIRECTION * travel;
    float blur = 0.012 + travel * 0.0045;
    float x = mod(hit.x - (${f(WINDOW.offsetX)}), ${f(WINDOW.spacing)});
    float y = hit.y - ${f(WINDOW.bottom)};
    float light = windowBand(x, 0.0, ${f(WINDOW.width)}, blur) * windowBand(y, 0.0, ${f(WINDOW.top - WINDOW.bottom)}, blur);
    vec2 pane = vec2(${f(WINDOW.width / WINDOW.columns)}, ${f((WINDOW.top - WINDOW.bottom) / WINDOW.rows)});
    vec2 edge = abs(fract(vec2(x, y) / pane + 0.5) - 0.5) * pane;
    vec2 bars = smoothstep(vec2(${f(WINDOW.bar / 2)} - blur), vec2(${f(WINDOW.bar / 2)} + blur), edge);
    return light * bars.x * bars.y;
  }
`
