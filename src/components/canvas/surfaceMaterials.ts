import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  MeshStandardMaterial,
  RepeatWrapping,
  RGBAFormat,
  ShaderChunk,
  Vector4,
  type Material,
} from 'three'
import { GI_GRID, SUN_WINDOW_GLSL } from '../../data/lighting'

/** Sifat permukaan per material Blender. Angka 0 mematikan lapisan itu. */
interface Surface {
  /** Ulangan tekstur per meter. */
  scale: number
  /** Kedalaman tonjolan (milimeter). */
  bump: number
  /** Bintik warna halus. */
  grain?: number
  /** Serat memanjang di sumbu X: kayu atau logam sikat. */
  fiber?: number
  stain?: number
  scratch?: number
  /** Debu di sisi yang menghadap ke atas. */
  dust?: number
  /** Variasi kilap (roughness). */
  shine?: number
}

const PLASTIC: Surface = { scale: 5, bump: 0.12, grain: 0.12, scratch: 0.25, dust: 0.18, shine: 0.3 }
const METAL: Surface = { scale: 3, bump: 0.1, grain: 0.08, fiber: 0.25, scratch: 0.5, dust: 0.15, shine: 0.35 }
const CLOTH: Surface = { scale: 9, bump: 0.7, grain: 0.45, fiber: 0.15, shine: 0.1 }
const FUR: Surface = { scale: 6, bump: 0.6, grain: 0.35, fiber: 0.35, shine: 0.1 }

const SURFACES: Record<string, Surface> = {
  wall: { scale: 0.9, bump: 2, grain: 0.3, stain: 0.5, shine: 0.2 },
  panel: { scale: 0.9, bump: 1.8, grain: 0.3, stain: 0.5, scratch: 0.35, shine: 0.25 },
  floor: { scale: 0.8, bump: 1, grain: 0.3, stain: 0.65, scratch: 0.6, shine: 0.55 },
  desk: { scale: 1.6, bump: 0.5, grain: 0.1, fiber: 1, stain: 0.35, scratch: 0.45, dust: 0.12, shine: 0.3 },
  frame: METAL,
  silver: METAL,
  gold: METAL,
  dark: PLASTIC,
  black: PLASTIC,
  gray: PLASTIC,
  white: { ...PLASTIC, grain: 0.06, stain: 0.18, dust: 0.05 },
  keycap: { ...PLASTIC, scale: 9 },
  pcb: { scale: 7, bump: 0.08, grain: 0.15, scratch: 0.2, dust: 0.2, shine: 0.3 },
  glass: { scale: 2.5, bump: 0, scratch: 0.1, dust: 0.05, shine: 0.25 },
  wood: { scale: 4, bump: 0.35, grain: 0.1, fiber: 0.8, shine: 0.3 },
  paper: { scale: 5, bump: 0.25, grain: 0.08, stain: 0.12 },
  note: { scale: 5, bump: 0.2, grain: 0.08 },
  mat: { ...CLOTH, dust: 0.2 },
  fabric: CLOTH,
  shirt: CLOTH,
  sleeve: CLOTH,
  pants: CLOTH,
  cushion: CLOTH,
  strap: CLOTH,
  skin: { scale: 6, bump: 0.15, grain: 0.1, shine: 0.2 },
  hair: { scale: 5, bump: 0.5, grain: 0.2, fiber: 0.5, shine: 0.3 },
  fur: FUR,
  fur_light: FUR,
  fur_dark: FUR,
}
const PLAIN: Surface = { scale: 1, bump: 0 }

const SIZE = 512

/** Acak berulang (seeded) supaya permukaan sama di setiap kunjungan. */
function createRandom(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

/** Derau halus yang tepinya menyambung; cellsX/cellsY = jumlah sel per tekstur. */
function addNoise(target: Float32Array, cellsX: number, cellsY: number, weight: number, random: () => number) {
  const grid = Float32Array.from({ length: cellsX * cellsY }, random)
  const fade = (t: number) => t * t * (3 - 2 * t)
  for (let y = 0; y < SIZE; y++) {
    const gy = (y / SIZE) * cellsY
    const y0 = Math.floor(gy)
    const ty = fade(gy - y0)
    const row0 = y0 * cellsX
    const row1 = ((y0 + 1) % cellsY) * cellsX
    for (let x = 0; x < SIZE; x++) {
      const gx = (x / SIZE) * cellsX
      const x0 = Math.floor(gx)
      const x1 = (x0 + 1) % cellsX
      const tx = fade(gx - x0)
      const top = grid[row0 + x0] * (1 - tx) + grid[row0 + x1] * tx
      const bottom = grid[row1 + x0] * (1 - tx) + grid[row1 + x1] * tx
      target[y * SIZE + x] += (top * (1 - ty) + bottom * ty) * weight
    }
  }
}

function addScratches(target: Float32Array, count: number, random: () => number) {
  for (let index = 0; index < count; index++) {
    let x = random() * SIZE
    let y = random() * SIZE
    let angle = random() * Math.PI * 2
    const bend = (random() - 0.5) * 0.012
    const length = 20 + random() ** 3 * 260
    const strength = 0.25 + random() * 0.75
    for (let step = 0; step < length; step++) {
      const fade = Math.sin((step / length) * Math.PI)
      const cell = (Math.floor(y) & (SIZE - 1)) * SIZE + (Math.floor(x) & (SIZE - 1))
      target[cell] = Math.max(target[cell], strength * fade)
      x += Math.cos(angle)
      y += Math.sin(angle)
      angle += bend
    }
  }
}

/** Satu tekstur untuk semua permukaan. R: butiran, G: goresan, B: noda, A: serat. */
function createSurfaceTexture() {
  const random = createRandom(29)
  const [grain, scratch, stain, fiber] = Array.from({ length: 4 }, () => new Float32Array(SIZE * SIZE))
  for (const [cells, weight] of [[16, 0.2], [64, 0.3], [128, 0.25], [256, 0.25]]) addNoise(grain, cells, cells, weight, random)
  for (const [cells, weight] of [[4, 0.45], [9, 0.3], [23, 0.17], [61, 0.08]]) addNoise(stain, cells, cells, weight, random)
  for (const [x, y, weight] of [[2, 14, 0.4], [4, 60, 0.35], [10, 230, 0.25]]) addNoise(fiber, x, y, weight, random)
  addScratches(scratch, 90, random)

  const data = new Uint8Array(SIZE * SIZE * 4)
  for (let index = 0; index < SIZE * SIZE; index++) {
    data[index * 4] = grain[index] * 255
    data[index * 4 + 1] = scratch[index] * 255
    data[index * 4 + 2] = stain[index] * 255
    data[index * 4 + 3] = fiber[index] * 255
  }
  const texture = new DataTexture(data, SIZE, SIZE, RGBAFormat)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.magFilter = LinearFilter
  texture.minFilter = LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}

let surfaceTexture: DataTexture | undefined

const VERTEX_HEADER = /* glsl */ `
  varying vec3 vSurfacePoint;
  varying vec3 vSurfaceNormal;
  varying vec3 vSurfaceWorld;
  varying float vSurfaceUp;
`
const VERTEX_BODY = /* glsl */ `
  vSurfacePoint = position;
  vSurfaceNormal = normal;
  vSurfaceWorld = (modelMatrix * vec4(position, 1.0)).xyz;
  vSurfaceUp = normalize(mat3(modelMatrix) * normal).y;
`

const FRAGMENT_HEADER = /* glsl */ `
  uniform sampler2D uSurface;
  uniform vec4 uLook;   /* skala, tonjolan (m), butiran, serat */
  uniform vec4 uWear;   /* noda, goresan, debu, variasi kilap */
  varying vec3 vSurfacePoint;
  varying vec3 vSurfaceNormal;
  varying vec3 vSurfaceWorld;
  varying float vSurfaceUp;
  ${SUN_WINDOW_GLSL}

  const vec3 GI_CENTER = vec3(${GI_GRID.center.join(', ')}) + 0.0;
  const vec3 GI_HALF = vec3(${GI_GRID.size.map((side) => side / 2).join(', ')}) + 0.0;

  /* Cahaya pantul memudar di tepi volume probe, bukan terpotong. */
  float giFade(vec3 p) {
    vec2 inside = GI_HALF.xz - abs(p.xz - GI_CENTER.xz);
    /* Dinding belakang berada di tepi volume dan harus tetap penuh. */
    float front = p.z < GI_CENTER.z ? 1.0 : smoothstep(0.0, 1.5, inside.y);
    return smoothstep(0.0, 2.5, inside.x) * front * smoothstep(0.0, 1.5, GI_CENTER.y + GI_HALF.y - p.y);
  }

  vec4 surfaceAt(float scale, vec3 weight) {
    vec3 p = vSurfacePoint * scale;
    return texture2D(uSurface, p.zy) * weight.x
      + texture2D(uSurface, p.xz) * weight.y
      + texture2D(uSurface, p.xy) * weight.z;
  }

  float surfaceHeight = 0.0;
  float surfaceGloss = 0.0;
`

const FRAGMENT_COLOR = /* glsl */ `
  #include <color_fragment>
  {
    vec3 weight = pow(abs(normalize(vSurfaceNormal)), vec3(6.0));
    weight /= weight.x + weight.y + weight.z;
    vec4 fine = surfaceAt(uLook.x, weight);
    vec4 broad = surfaceAt(uLook.x * 0.23, weight);
    float stain = smoothstep(0.5, 0.68, broad.b) * uWear.x;
    float scratch = max(fine.g, broad.g * 0.7) * uWear.y;
    float dust = smoothstep(0.55, 1.0, vSurfaceUp) * smoothstep(0.35, 0.7, fine.b) * uWear.z;

    diffuseColor.rgb *= 1.0 + (fine.r - 0.5) * 2.0 * uLook.z + (broad.b - 0.5) * uLook.z;
    diffuseColor.rgb *= mix(1.0, 0.25 + 1.5 * fine.a, uLook.w);
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.42, 0.37, 0.32), stain);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.8 + 0.02, scratch * 0.6);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.19, 0.18), dust * 0.4);

    surfaceHeight = uLook.y * (fine.r + (fine.a - 0.5) * uLook.w - scratch * 0.8);
    surfaceGloss = uWear.w * ((broad.b - 0.5) * 1.6 + (fine.r - 0.5) * 0.6) + scratch * 0.12 + dust * 0.5 - stain * 0.12;
  }
`

const FRAGMENT_ROUGHNESS = /* glsl */ `
  #include <roughnessmap_fragment>
  roughnessFactor = clamp(roughnessFactor + surfaceGloss, 0.05, 1.0);
`

const FRAGMENT_NORMAL = /* glsl */ `
  #include <normal_fragment_maps>
  if (uLook.y > 0.0) {
    vec3 dpdx = dFdx(-vViewPosition);
    vec3 dpdy = dFdy(-vViewPosition);
    vec3 r1 = cross(dpdy, normal);
    vec3 r2 = cross(normal, dpdx);
    float det = dot(dpdx, r1) * faceDirection;
    vec3 slope = sign(det) * (dFdx(surfaceHeight) * r1 + dFdy(surfaceHeight) * r2);
    normal = normalize(abs(det) * normal - slope);
  }
`

function replaceOnce(source: string, search: string, replacement: string) {
  // Gagal jelas jika three.js mengubah potongan shader ini, bukan diam-diam kehilangan efek.
  if (!source.includes(search)) throw new Error(`Potongan shader tidak ditemukan: ${search}`)
  return source.replace(search, replacement)
}

const LIGHTS = replaceOnce(
  replaceOnce(
    ShaderChunk.lights_fragment_begin,
    'getDirectionalLightInfo( directionalLight, directLight );',
    'getDirectionalLightInfo( directionalLight, directLight );\n directLight.color *= sunWindow( vSurfaceWorld );',
  ),
  'irradiance += getLightProbeGridIrradiance(',
  'irradiance += giFade( vSurfaceWorld ) * getLightProbeGridIrradiance(',
)

function applySurface(material: MeshStandardMaterial) {
  if (material.userData.surface) return
  material.userData.surface = true
  const surface = SURFACES[material.name] ?? PLAIN
  const { scale, bump, grain = 0, fiber = 0, stain = 0, scratch = 0, dust = 0, shine = 0 } = surface
  surfaceTexture ??= createSurfaceTexture()
  const uniforms = {
    uSurface: { value: surfaceTexture },
    uLook: { value: new Vector4(scale, bump / 1000, grain, fiber) },
    uWear: { value: new Vector4(stain, scratch, dust, shine) },
  }
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = VERTEX_HEADER + replaceOnce(shader.vertexShader, '#include <begin_vertex>', `#include <begin_vertex>\n${VERTEX_BODY}`)
    let fragment = shader.fragmentShader
    fragment = replaceOnce(fragment, 'void main() {', `${FRAGMENT_HEADER}\nvoid main() {`)
    fragment = replaceOnce(fragment, '#include <color_fragment>', FRAGMENT_COLOR)
    fragment = replaceOnce(fragment, '#include <roughnessmap_fragment>', FRAGMENT_ROUGHNESS)
    fragment = replaceOnce(fragment, '#include <normal_fragment_maps>', FRAGMENT_NORMAL)
    shader.fragmentShader = replaceOnce(fragment, '#include <lights_fragment_begin>', LIGHTS)
  }
  material.customProgramCacheKey = () => 'surface'
  material.needsUpdate = true
}

/** Memberi butiran, tonjolan, goresan, noda, dan cahaya jendela pada semua material standar dari model. */
export function applySurfaces(materials: Record<string, Material>) {
  for (const material of Object.values(materials)) {
    if (material instanceof MeshStandardMaterial) applySurface(material)
  }
}
