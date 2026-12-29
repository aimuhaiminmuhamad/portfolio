import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { AdditiveBlending, Color, type Mesh, type ShaderMaterial } from 'three'
import { SUN, SUN_WINDOW_GLSL } from '../../data/lighting'
import type { Vec3 } from '../../data/waypoints'

/** Kotak tempat debu melayang. */
const DUST_CENTER: Vec3 = [1.4, 1.7, 1.9]
const DUST_SIZE: Vec3 = [9, 3.4, 5.6]
/** Permukaan kopi; samakan dengan mug di skrip Blender. */
const MUG: Vec3 = [0.62, 0.846, -0.5]
const STEAM_HEIGHT = 0.26

const DUST_VERTEX = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uPixels;
  varying float vLight;
  ${SUN_WINDOW_GLSL}

  const vec3 SIZE = vec3(${DUST_SIZE.join(', ')});

  void main() {
    vec3 p = position;
    p += vec3(sin(uTime * 0.11 + aSeed * 40.0), uTime * (0.012 + aSeed * 0.02), cos(uTime * 0.09 + aSeed * 71.0)) * vec3(0.3, -1.0, 0.3);
    p = (fract(p / SIZE + 0.5) - 0.5) * SIZE;
    vec4 world = modelMatrix * vec4(p, 1.0);
    vec4 view = viewMatrix * world;
    gl_Position = projectionMatrix * view;
    float size = uPixels * (0.0022 + aSeed * 0.0032) / -view.z;
    gl_PointSize = clamp(size, 1.5, 14.0);
    /* Hanya debu yang terkena sinar jendela yang terlihat; kerlipnya karena butiran berputar. */
    float glint = 0.55 + 0.45 * sin(uTime * (0.6 + aSeed) + aSeed * 90.0);
    vLight = sunWindow(world.xyz) * glint * min(1.0, size / 1.5) * smoothstep(0.15, 0.6, -view.z);
  }
`
const DUST_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  varying float vLight;
  void main() {
    float disc = smoothstep(0.5, 0.1, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4(uColor * disc * vLight, 1.0);
  }
`

const STEAM_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const STEAM_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }

  void main() {
    float y = vUv.y;
    vec2 flow = vec2(vUv.x * 3.0, y * 3.2 - uTime * 0.42);
    float drift = (noise(vec2(y * 2.5 - uTime * 0.35, 3.0)) - 0.5) * 0.7 * y;
    float width = 0.1 + y * 0.24;
    float column = smoothstep(width, 0.0, abs(vUv.x - 0.5 + drift));
    float wisps = smoothstep(0.35, 0.8, noise(flow + drift) * 0.65 + noise(flow * 2.3 + 7.0) * 0.35);
    float alpha = column * wisps * smoothstep(0.0, 0.08, y) * smoothstep(1.0, 0.35, y) * 0.5;
    gl_FragColor = vec4(uColor * alpha, 1.0);
  }
`

/** Debu yang berkilau saat melintasi sinar matahari. */
function Dust({ count }: { count: number }) {
  const { positions, seeds } = useMemo(() => {
    // Rasio emas: tersebar merata tanpa Math.random saat render.
    const spread = (index: number, step: number) => ((index * step) % 1) - 0.5
    return {
      positions: Float32Array.from({ length: count * 3 }, (_, index) => {
        const axis = index % 3
        return spread(Math.floor(index / 3) + 1, [0.8191725, 0.6710436, 0.5497005][axis]) * DUST_SIZE[axis]
      }),
      seeds: Float32Array.from({ length: count }, (_, index) => (index * 0.6180339) % 1),
    }
  }, [count])
  const material = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uPixels: { value: 1000 }, uColor: { value: new Color(SUN.color).multiplyScalar(0.55) } }),
    [],
  )
  const height = useThree((state) => state.size.height * state.viewport.dpr)

  useFrame(({ clock, camera }) => {
    if (!material.current) return
    const { uTime, uPixels } = material.current.uniforms
    uTime.value = clock.elapsedTime
    // Elemen [5] = 1 / tan(fov / 2): ukuran dunia -> piksel.
    uPixels.value = (height / 2) * camera.projectionMatrix.elements[5]
  })

  return (
    <points position={DUST_CENTER} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={DUST_VERTEX}
        fragmentShader={DUST_FRAGMENT}
        blending={AdditiveBlending}
        transparent
        depthWrite={false}
      />
    </points>
  )
}

/** Uap kopi; bidangnya selalu berputar menghadap kamera pada sumbu tegak. */
function Steam() {
  const mesh = useRef<Mesh>(null)
  const material = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uColor: { value: new Color('#ffe3c4').multiplyScalar(0.5) } }), [])

  useFrame(({ clock, camera }) => {
    if (material.current) material.current.uniforms.uTime.value = clock.elapsedTime
    if (mesh.current) mesh.current.rotation.y = Math.atan2(camera.position.x - MUG[0], camera.position.z - MUG[2])
  })

  return (
    <mesh ref={mesh} position={[MUG[0], MUG[1] + STEAM_HEIGHT / 2, MUG[2]]}>
      <planeGeometry args={[0.16, STEAM_HEIGHT]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={STEAM_VERTEX}
        fragmentShader={STEAM_FRAGMENT}
        blending={AdditiveBlending}
        transparent
        depthWrite={false}
      />
    </mesh>
  )
}

export function AirParticles({ highQuality }: { highQuality: boolean }) {
  return (
    <>
      <Dust key={String(highQuality)} count={highQuality ? 700 : 250} />
      <Steam />
    </>
  )
}
