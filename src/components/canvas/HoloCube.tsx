import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { BoxGeometry, DoubleSide, type Group, type ShaderMaterial } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { Vec3 } from '../../data/waypoints'

/** Lantai ruang dalam kubus; samakan dengan mesh_holo_cube di build_dev_desk.py. */
const FLOOR_POSITION: Vec3 = [2.95, 0.862, -0.15]
const HOVER = 0.03

/** Menara utama dengan atap miring dan bangunan rendah di sekitarnya: ukuran, posisi x/z, kemiringan atap. */
const BUILDINGS: { size: Vec3; x: number; z: number; slant: number }[] = [
  { size: [0.07, 0.2, 0.06], x: -0.01, z: 0, slant: 0.35 },
  { size: [0.05, 0.085, 0.05], x: -0.085, z: 0.012, slant: 0 },
  { size: [0.075, 0.065, 0.06], x: 0.07, z: 0.01, slant: 0 },
  { size: [0.045, 0.05, 0.05], x: 0.13, z: -0.005, slant: 0 },
  { size: [0.06, 0.1, 0.04], x: 0.03, z: -0.06, slant: 0 },
  { size: [0.25, 0.014, 0.15], x: 0.015, z: -0.01, slant: 0 },
]

function createBuildings() {
  const parts = BUILDINGS.map(({ size: [width, height, depth], x, z, slant }) => {
    const box = new BoxGeometry(width, height, depth)
    box.translate(x, height / 2, z)
    const { position } = box.attributes
    for (let index = 0; index < position.count; index++) {
      if (position.getY(index) < height / 2) continue
      position.setY(index, height - (position.getX(index) - x + width / 2) * slant)
    }
    return box
  })
  const merged = mergeGeometries(parts)
  for (const part of parts) part.dispose()
  return merged
}

const VERTEX = /* glsl */ `
  varying vec3 vPoint;
  varying vec3 vNormal;
  varying vec3 vWorldNormal;
  void main() {
    vPoint = position;
    vNormal = normal;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

/** Fasad putih kebiruan dengan jendela, garis pindai, dan sedikit kedipan. */
const FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec3 vPoint;
  varying vec3 vNormal;
  varying vec3 vWorldNormal;

  /** 1 di dalam jendela; memudar saat polanya lebih rapat dari piksel. */
  float cell(float value, float gap) {
    float width = fwidth(value);
    float f = fract(value);
    float mask = smoothstep(gap - width, gap + width, f) * smoothstep(1.0, 1.0 - 2.0 * width, f);
    return mix(mask, 1.0 - gap, smoothstep(0.3, 0.8, width));
  }

  void main() {
    float roof = step(0.5, vNormal.y);
    float across = abs(vNormal.x) > 0.5 ? vPoint.z : vPoint.x;
    float window = cell(vPoint.y * 85.0, 0.4) * cell(across * 75.0, 0.25) * (1.0 - roof);

    float shade = 0.62 + 0.38 * max(0.0, dot(vWorldNormal, normalize(vec3(0.5, 0.4, 0.8))));
    vec3 color = mix(vec3(0.6, 1.0, 1.4), vec3(0.05, 0.28, 0.6), window * 0.8) * shade;
    float scan = smoothstep(0.02, 0.0, abs(vPoint.y - fract(uTime * 0.22) * 0.26));
    color += vec3(0.2, 0.7, 0.9) * scan * 0.7;
    float flicker = 0.96 + 0.04 * sin(uTime * 31.0) * sin(uTime * 7.3);
    float lines = 0.92 + 0.08 * sin(gl_FragCoord.y * 1.6 + uTime * 6.0);
    gl_FragColor = vec4(color * flicker * lines, 0.9);
  }
`

/** Gedung hologram yang berputar di dalam mesh_holo_cube. */
export function HoloCube() {
  const model = useRef<Group>(null)
  const material = useRef<ShaderMaterial>(null)
  const geometry = useMemo(() => createBuildings(), [])
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), [])
  useEffect(() => () => geometry.dispose(), [geometry])

  useFrame(({ clock }) => {
    const time = clock.elapsedTime
    if (!model.current || !material.current) return
    material.current.uniforms.uTime.value = time
    model.current.rotation.y = time * 0.35
    model.current.position.y = HOVER + Math.sin(time * 1.2) * 0.005
  })

  return (
    <group position={FLOOR_POSITION}>
      <group ref={model}>
        <mesh geometry={geometry} renderOrder={1}>
          <shaderMaterial ref={material} uniforms={uniforms} vertexShader={VERTEX} fragmentShader={FRAGMENT} transparent toneMapped={false} />
        </mesh>
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
        <ringGeometry args={[0.15, 0.154, 64]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.7} side={DoubleSide} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  )
}
