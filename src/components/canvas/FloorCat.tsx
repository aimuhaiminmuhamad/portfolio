import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  Color,
  MathUtils,
  type Camera,
  Vector3,
  type Group,
  type Mesh,
  type Object3D,
  type ShaderMaterial,
} from 'three'
import { playSound, type SoundName } from '../../audio/sound'
import { findFloorPath, FLOOR, type FloorPoint } from '../../utils/floorPath'
import { collectSoftMeshes, EarCloth, type SoftMesh } from './catEars'
import { angleBetween, bendSpine, bendSpineNormal, CatGait } from './catGait'

const START: FloorPoint = { x: 3.1, z: 2.3 }
const START_HEADING = 0.6

/** Lengkung dasar tiap ruas ekor, dari pangkal: condong ke belakang lalu naik. */
const TAIL_CURVE = [-0.75, 0.2, 0.25, 0.2, -0.1, -0.35]

const MEOWS: SoundName[] = ['meow-1', 'meow-2', 'meow-3']
/** Jeda minimum antar-meong saat lantai diklik berkali-kali (milidetik). */
const MEOW_COOLDOWN = 3500

const PULSE_COUNT = 3
const PULSE_SECONDS = 1.3
const PULSE_SIZE = 1.5

const PULSE_VERTEX = /* glsl */ `
  varying vec2 vPoint;
  void main() {
    vPoint = uv * 2.0 - 1.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

/** Tiga cincin yang melebar bergantian dan titik terang di tempat yang diklik. */
const PULSE_FRAGMENT = /* glsl */ `
  uniform float uProgress;
  uniform vec3 uInner;
  uniform vec3 uOuter;
  varying vec2 vPoint;

  void main() {
    float r = length(vPoint);
    float light = 0.0;
    for (int i = 0; i < 3; i++) {
      float t = clamp((uProgress - float(i) * 0.16) / 0.68, 0.0, 1.0);
      float radius = (1.0 - pow(1.0 - t, 2.5)) * 0.94;
      float ring = smoothstep(0.035, 0.0, abs(r - radius));
      float trail = smoothstep(radius - 0.3, radius, r) * step(r, radius) * 0.22;
      light += (ring + trail) * (1.0 - t) * step(0.001, t);
    }
    light += smoothstep(0.09, 0.0, r) * (1.0 - uProgress);
    gl_FragColor = vec4(mix(uInner, uOuter, r) * light * 1.7, light);
  }
`

const SHADOW_FRAGMENT = /* glsl */ `
  varying vec2 vPoint;
  void main() {
    gl_FragColor = vec4(0.0, 0.0, 0.0, smoothstep(1.0, 0.1, length(vPoint)) * 0.6);
  }
`

const createPulseUniforms = () => ({
  uProgress: { value: 1 },
  uInner: { value: new Color('#22d3ee') },
  uOuter: { value: new Color('#a855f7') },
})

const toCamera = new Vector3()
const onScreen = new Vector3()

/** Volume mengikuti jarak kamera; arah kiri-kanan mengikuti posisi di layar. */
function hearFrom(position: Vector3, camera: Camera) {
  const distance = camera.position.distanceTo(position)
  return {
    volume: 1 / (1 + Math.max(0, distance - 2) * 0.12),
    pan: onScreen.copy(position).project(camera).x * 0.6,
  }
}

interface Rig {
  gait: CatGait
  ears: EarCloth[]
  torso: SoftMesh[]
  head: Object3D
  headRest: Vector3
  eyes: Object3D
  tail: Object3D[]
  tailRest: Vector3
}

const bent = new Vector3()

/** Melengkungkan mesh badan mengikuti punggung saat gallop. */
function bendTorso(torso: SoftMesh[], flex: number) {
  for (const { position, normal, restPosition, restNormal } of torso) {
    for (let index = 0; index < restPosition.length; index += 3) {
      bendSpine(bent.fromArray(restPosition, index), flex).toArray(position.array, index)
      bendSpineNormal(bent.fromArray(restNormal, index), restPosition[index + 2], flex).toArray(normal.array, index)
    }
    position.needsUpdate = true
    normal.needsUpdate = true
  }
}

/** Kucing di lantai. Klik lantai memunculkan pulse, lalu kucing berjalan ke titik itu. */
export function FloorCat({ nodes }: { nodes: Record<string, Object3D> }) {
  const root = useRef<Group>(null)
  const rig = useRef<Rig | null>(null)
  const path = useRef<FloorPoint[]>([])
  const torsoFlex = useRef(0)
  const headPitch = useRef(0)

  const pulses = useRef<(Mesh | null)[]>([])
  const nextPulse = useRef(0)
  const lastMeow = useRef(-Infinity)
  const pulseUniforms = useMemo(() => Array.from({ length: PULSE_COUNT }, createPulseUniforms), [])

  useLayoutEffect(() => {
    const head = nodes.cat_head
    const tail = TAIL_CURVE.map((_, index) => nodes[`cat_tail_${index}`])
    // Posisi asli disimpan di node, karena model di-cache dan bisa dipasang ulang.
    for (const node of [head, tail[0]]) node.userData.rest ??= node.position.clone()
    rig.current = {
      gait: new CatGait(nodes, START, START_HEADING),
      ears: [new EarCloth(nodes, 'L'), new EarCloth(nodes, 'R')],
      torso: collectSoftMeshes(nodes.cat_body),
      head,
      headRest: head.userData.rest,
      eyes: nodes.cat_eyes,
      tail,
      tailRest: tail[0].userData.rest,
    }
    bendTorso(rig.current.torso, 0)
    torsoFlex.current = 0
    root.current?.position.set(START.x, 0, START.z)
  }, [nodes])

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    // Seretan (delta dalam piksel) bukan klik.
    if (event.delta > 6 || !root.current) return
    event.stopPropagation()
    const { x, z } = event.point
    path.current = findFloorPath(root.current.position, { x, z })
    void playSound('pulse')
    const now = performance.now()
    if (now - lastMeow.current > MEOW_COOLDOWN) {
      lastMeow.current = now
      const meow = MEOWS[Math.floor(Math.random() * MEOWS.length)]
      void playSound(meow, { ...hearFrom(root.current.position, event.camera), rate: 0.95 + Math.random() * 0.15 })
    }

    const index = nextPulse.current
    nextPulse.current = (index + 1) % PULSE_COUNT
    const pulse = pulses.current[index]
    if (!pulse) return
    pulse.position.set(x, 0.006 + index * 0.001, z)
    pulse.visible = true
    ;(pulse.material as ShaderMaterial).uniforms.uProgress.value = 0
  }

  useFrame(({ clock, camera }, frameDelta) => {
    // Setelah tab kembali aktif, delta bisa sangat besar.
    const delta = Math.min(frameDelta, 0.05)

    for (const pulse of pulses.current) {
      if (!pulse?.visible) continue
      const progress = (pulse.material as ShaderMaterial).uniforms.uProgress
      progress.value += delta / PULSE_SECONDS
      if (progress.value >= 1) pulse.visible = false
    }

    if (!root.current || !rig.current) return
    const time = clock.elapsedTime
    const { position } = root.current
    const { gait, ears, torso, head, headRest, eyes, tail, tailRest } = rig.current

    gait.update(delta, path.current, (tag) => {
      // Telapak belakang mendarat pelan, jadi hanya kaki depan yang terdengar.
      if (tag[0] !== 'F' || gait.speed < 0.2) return
      void playSound(tag === 'FL' ? 'step-1' : 'step-2', {
        ...hearFrom(position, camera),
        rate: 1.1 + Math.random() * 0.2,
      })
    })
    position.set(gait.x, 0, gait.z)
    root.current.rotation.y = gait.heading

    const { flex, gallop, turn } = gait
    if (Math.abs(flex - torsoFlex.current) > 0.002) {
      torsoFlex.current = flex
      bendTorso(torso, flex)
    }
    const walk = Math.min(1, gait.speed / 0.7) * (1 - gallop)
    const breath = Math.sin(time * 2.2)
    bendSpine(head.position.copy(headRest), flex)
    // Kepala merendah dan maju saat berlari.
    head.position.y -= gallop * 0.022
    head.position.z += gallop * 0.014

    // Saat berjalan melihat arah tujuan; saat diam sesekali menoleh ke kamera.
    let look = MathUtils.clamp(turn, -0.6, 0.6)
    let nod = 0.04 + Math.sin(gait.cycle * Math.PI * 4) * 0.025 * walk
    if (path.current.length === 0) {
      toCamera.copy(camera.position).sub(position)
      const attentive = time % 11 < 7
      look = attentive
        ? MathUtils.clamp(angleBetween(gait.heading, Math.atan2(toCamera.x, toCamera.z)), -0.95, 0.95)
        : Math.sin(time * 0.9) * 0.5
      nod = attentive ? -0.14 : 0.05
    }
    head.rotation.y = MathUtils.damp(head.rotation.y, look, 5, delta)
    // Kepala tetap stabil walaupun badan mengangguk.
    const pitch = nodes.cat_body.rotation.x
    headPitch.current = MathUtils.damp(headPitch.current, nod + breath * 0.012, 6, delta)
    head.rotation.x = headPitch.current - pitch * 0.8
    head.rotation.z = -nodes.cat_body.rotation.z * 0.7
    eyes.scale.y = time % 4.3 < 0.13 ? 0.08 : 1

    bendSpine(tail[0].position.copy(tailRest), flex)
    tail.forEach((segment, index) => {
      // Saat berlari ekor terentang ke belakang, mengikuti hentakan badan, dan mengimbangi belokan.
      const curve = TAIL_CURVE[index] * (1 - gallop * 0.45) - (index === 0 ? gallop * 0.75 + pitch : 0)
      const whip = Math.sin(gait.cycle * Math.PI * 2 - 1 - index * 0.7) * (0.05 + index * 0.015) * gallop
      segment.rotation.x = curve + Math.sin(time * 1.3 - index * 0.5) * 0.04 + whip
      const sway = Math.sin(time * 1.7 - index * 0.55) * (0.07 + index * 0.02) * (1 - gallop * 0.6)
      const counter = MathUtils.clamp(gait.yawRate * gait.speed * 0.02, -0.16, 0.16)
      segment.rotation.z = MathUtils.damp(segment.rotation.z, sway + counter, 10, delta)
    })
    for (const ear of ears) ear.update(delta, gait.speed, gait.yawRate)
  })

  return (
    <>
      {/* Tidak digambar, hanya menangkap klik: raycaster tidak memeriksa visible. */}
      <mesh
        visible={false}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[(FLOOR.minX + FLOOR.maxX) / 2, 0.001, (FLOOR.maxZ - 1.15) / 2]}
        onClick={handleClick}
      >
        <planeGeometry args={[FLOOR.maxX - FLOOR.minX, FLOOR.maxZ + 1.15]} />
      </mesh>
      {pulseUniforms.map((uniforms, index) => (
        <mesh
          key={index}
          ref={(mesh) => {
            pulses.current[index] = mesh
          }}
          visible={false}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[PULSE_SIZE, PULSE_SIZE]} />
          <shaderMaterial
            uniforms={uniforms}
            vertexShader={PULSE_VERTEX}
            fragmentShader={PULSE_FRAGMENT}
            blending={AdditiveBlending}
            transparent
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}
      <group ref={root}>
        {/* Bayangan semu: shadow map scene tidak digambar ulang tiap frame. */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
          <planeGeometry args={[0.36, 0.62]} />
          <shaderMaterial
            vertexShader={PULSE_VERTEX}
            fragmentShader={SHADOW_FRAGMENT}
            transparent
            depthWrite={false}
          />
        </mesh>
        <primitive object={nodes.cat_body} />
      </group>
    </>
  )
}
