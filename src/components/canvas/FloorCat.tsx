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

const START: FloorPoint = { x: 3.1, z: 2.3 }
const START_HEADING = 0.6

const WALK_SPEED = 0.85
const RUN_SPEED = 2.4
/** Sisa jarak yang membuat kucing berlari dengan kecepatan penuh. */
const RUN_DISTANCE = 3.5
const TURN_SPEED = 7
const ARRIVE = 0.03
/** Jarak tempuh satu siklus langkah. */
const STRIDE = 0.46

/** Kaki diagonal bergerak bersamaan. */
const LEGS = [
  { tag: 'FL', phase: 0 },
  { tag: 'BR', phase: 0.35 },
  { tag: 'FR', phase: Math.PI },
  { tag: 'BL', phase: Math.PI + 0.35 },
]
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

/** Selisih sudut terpendek, -PI..PI. */
const angleBetween = (from: number, to: number) =>
  MathUtils.euclideanModulo(to - from + Math.PI, Math.PI * 2) - Math.PI

interface Rig {
  body: Object3D
  head: Object3D
  eyes: Object3D
  legs: { phase: number; upper: Object3D; lower: Object3D }[]
  tail: Object3D[]
}

/** Kucing di lantai. Klik lantai memunculkan pulse, lalu kucing berjalan ke titik itu. */
export function FloorCat({ nodes }: { nodes: Record<string, Object3D> }) {
  const root = useRef<Group>(null)
  const rig = useRef<Rig | null>(null)
  const path = useRef<FloorPoint[]>([])
  const motion = useRef({ heading: START_HEADING, speed: 0, stride: 0 })

  const pulses = useRef<(Mesh | null)[]>([])
  const nextPulse = useRef(0)
  const lastMeow = useRef(-Infinity)
  const pulseUniforms = useMemo(() => Array.from({ length: PULSE_COUNT }, createPulseUniforms), [])

  useLayoutEffect(() => {
    rig.current = {
      body: nodes.cat_body,
      head: nodes.cat_head,
      eyes: nodes.cat_eyes,
      legs: LEGS.map(({ tag, phase }) => ({
        phase,
        upper: nodes[`cat_leg_${tag}`],
        lower: nodes[`cat_shin_${tag}`],
      })),
      tail: TAIL_CURVE.map((_, index) => nodes[`cat_tail_${index}`]),
    }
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
    const state = motion.current

    let turn = 0
    let goalSpeed = 0
    const target = path.current[0]
    if (target) {
      const dx = target.x - position.x
      const dz = target.z - position.z
      const distance = Math.hypot(dx, dz)
      let remaining = distance
      for (let index = 1; index < path.current.length; index++) {
        const [a, b] = [path.current[index - 1], path.current[index]]
        remaining += Math.hypot(a.x - b.x, a.z - b.z)
      }
      turn = angleBetween(state.heading, Math.atan2(dx, dz))
      state.heading += turn * (1 - Math.exp(-TURN_SPEED * delta))
      // Berputar dulu, baru melaju; melambat menjelang tujuan.
      const cruise = MathUtils.lerp(WALK_SPEED, RUN_SPEED, MathUtils.smoothstep(remaining, 1, RUN_DISTANCE))
      goalSpeed = cruise * Math.max(0, Math.cos(turn)) * Math.min(1, 0.25 + remaining * 2.5)
      const step = Math.min(distance, state.speed * delta)
      if (distance > 0) {
        position.x += (dx / distance) * step
        position.z += (dz / distance) * step
      }
      const footfall = Math.floor(state.stride / Math.PI)
      state.stride += (step / STRIDE) * Math.PI * 2
      // Tiap setengah siklus, sepasang kaki diagonal menapak.
      if (Math.floor(state.stride / Math.PI) !== footfall) {
        void playSound(footfall % 2 ? 'step-1' : 'step-2', {
          ...hearFrom(position, camera),
          rate: 1.1 + Math.random() * 0.2,
        })
      }
      if (distance - step < ARRIVE) path.current.shift()
    }
    state.speed = MathUtils.damp(state.speed, goalSpeed, 8, delta)
    root.current.rotation.y = state.heading

    const { body, head, eyes, legs, tail } = rig.current
    const gait = MathUtils.clamp(state.speed / WALK_SPEED, 0, 1)
    const run = MathUtils.smoothstep(state.speed, WALK_SPEED, RUN_SPEED)
    const swing = (0.42 + run * 0.28) * gait
    legs.forEach(({ phase, upper, lower }) => {
      const cycle = state.stride + phase
      upper.rotation.x = -Math.sin(cycle) * swing
      // Lutut menekuk saat kaki terayun ke depan.
      lower.rotation.x = Math.max(0, Math.cos(cycle)) * swing * 1.5
    })
    const breath = Math.sin(time * 2.2)
    body.position.y = Math.abs(Math.sin(state.stride)) * 0.012 * gait + run * 0.006
    body.rotation.x = Math.sin(state.stride * 2) * 0.025 * run
    body.rotation.z = Math.sin(state.stride) * 0.02 * gait

    // Saat berjalan melihat arah tujuan; saat diam sesekali menoleh ke kamera.
    let look = MathUtils.clamp(turn, -0.6, 0.6)
    let nod = 0.04 + Math.sin(state.stride * 2) * 0.03 * gait
    if (!target) {
      toCamera.copy(camera.position).sub(position)
      const attentive = time % 11 < 7
      look = attentive
        ? MathUtils.clamp(angleBetween(state.heading, Math.atan2(toCamera.x, toCamera.z)), -0.95, 0.95)
        : Math.sin(time * 0.9) * 0.5
      nod = attentive ? -0.14 : 0.05
    }
    head.rotation.y = MathUtils.damp(head.rotation.y, look, 5, delta)
    head.rotation.x = MathUtils.damp(head.rotation.x, nod + breath * 0.012, 6, delta)
    eyes.scale.y = time % 4.3 < 0.13 ? 0.08 : 1

    tail.forEach((segment, index) => {
      segment.rotation.x = TAIL_CURVE[index] + Math.sin(time * 1.3 - index * 0.5) * 0.04 - (index === 0 ? run * 0.35 : 0)
      segment.rotation.z = Math.sin(time * (1.7 + gait * 1.6) - index * 0.55) * (0.07 + index * 0.02)
    })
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
