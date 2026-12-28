import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  SRGBColorSpace,
  TextureLoader,
  type DirectionalLight,
  type Group,
  type MeshBasicMaterial,
  type Texture,
} from 'three'
import { CERTIFICATES } from '../../data/certificates'
import type { TravelNodeId } from '../../data/nodes'
import type { Vec3 } from '../../data/waypoints'
import { MonitorScreens, PhoneScreen } from './AnimatedScreens'
import { Avatar } from './Avatar'
import { InteractiveObject } from './InteractiveObject'

// Model dibuat oleh scripts/build_dev_desk.py; dekoder Draco disajikan lokal dari public/draco/.
const MODEL_URL = '/models/dev_desk.glb'
const DRACO_PATH = '/draco/'

const CYAN = '#22d3ee'
const PURPLE = '#a855f7'

interface DeviceConfig {
  node: TravelNodeId
  mesh: string
  labelPosition: Vec3
}

const DEVICES: DeviceConfig[] = [
  { node: 'kinect', mesh: 'mesh_kinect', labelPosition: [0, 1.78, -0.6] },
  { node: 'leap_motion', mesh: 'mesh_leap_motion', labelPosition: [-0.5, 0.89, 0.2] },
  { node: 'arduino', mesh: 'mesh_arduino', labelPosition: [-1.05, 0.94, 0] },
  { node: 'interactive_table', mesh: 'mesh_interactive_table', labelPosition: [1.75, 1.05, 1.2] },
  { node: 'desktop', mesh: 'mesh_monitor', labelPosition: [0.38, 1.6, -0.55] },
  { node: 'mobile', mesh: 'mesh_mobile', labelPosition: [0.95, 1.18, -0.1] },
  { node: 'vr', mesh: 'mesh_vr', labelPosition: [1.45, 1.17, 0] },
  { node: 'hololens', mesh: 'mesh_hololens', labelPosition: [2.05, 1.14, 0] },
  { node: 'interactive_wall', mesh: 'mesh_interactive_wall', labelPosition: [5.3, 2.42, -1.05] },
  { node: 'certificates', mesh: 'mesh_certificates', labelPosition: [-1.6, 2.13, -1.13] },
]

/** Titik asal mesh_interactive_table dan posisi puck di atasnya; samakan dengan skrip Blender. */
const TABLE_POSITION: Vec3 = [1.75, 0.782, 1.7]
const PUCKS: { position: Vec3; color: string }[] = [
  { position: [-0.36, 0.006, 0.08], color: CYAN },
  { position: [0.08, 0.006, -0.18], color: PURPLE },
  { position: [0.38, 0.006, 0.16], color: CYAN },
]
/** Garis antar-puck. Mesh biasa, bukan <Line> drei: geometrinya merusak efek Outline. */
const PUCK_LINKS = PUCKS.map(({ position: [x1, , z1] }, index) => {
  const [x2, , z2] = PUCKS[(index + 1) % PUCKS.length].position
  return {
    position: [(x1 + x2) / 2, 0.004, (z1 + z2) / 2] as Vec3,
    rotation: [0, -Math.atan2(z2 - z1, x2 - x1), 0] as Vec3,
    length: Math.hypot(x2 - x1, z2 - z1),
  }
})
const RING_COUNT = 2

/** Cincin radial yang melebar dan garis sapuan yang berputar di sekitar satu puck. */
function ScanningRing({ position, color, phase }: { position: Vec3; color: string; phase: number }) {
  const rings = useRef<(Mesh | null)[]>([])
  const sweep = useRef<Group>(null)

  useFrame(({ clock }) => {
    const time = clock.elapsedTime
    rings.current.forEach((ring, index) => {
      if (!ring) return
      const progress = (time * 0.45 + phase + index / RING_COUNT) % 1
      ring.scale.setScalar(0.08 + progress * 0.13)
      ;(ring.material as MeshBasicMaterial).opacity = (1 - progress) * 0.9
    })
    if (sweep.current) sweep.current.rotation.y = -time * 1.8 - phase * Math.PI * 2
  })

  return (
    <group position={position}>
      {Array.from({ length: RING_COUNT }, (_, index) => (
        <mesh
          key={index}
          ref={(mesh) => {
            rings.current[index] = mesh
          }}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.94, 1, 64]} />
          <meshBasicMaterial color={color} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
      <group ref={sweep}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
          <ringGeometry args={[0.085, 0.1, 48, 1, 0, Math.PI * 0.6]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

function TableScanner() {
  return (
    <group position={TABLE_POSITION}>
      {PUCK_LINKS.map(({ position, rotation, length }, index) => (
        <mesh key={index} position={position} rotation={rotation}>
          <boxGeometry args={[length, 0.001, 0.004]} />
          <meshBasicMaterial color={CYAN} transparent opacity={0.5} toneMapped={false} />
        </mesh>
      ))}
      {PUCKS.map((puck, index) => (
        <ScanningRing key={index} {...puck} phase={index / PUCKS.length} />
      ))}
    </group>
  )
}

/** Pusat layar mesh_interactive_wall; sensor LiDAR berada di tengah atasnya. */
const WALL_POSITION: Vec3 = [4.7, 1.5, -1.085]
const WALL_HALF_WIDTH = 1.28
const WALL_HALF_HEIGHT = 0.7
const BEAM_SWING = MathUtils.degToRad(84)
const TOUCHES: { position: Vec3; color: string }[] = [
  { position: [-0.78, 0.12, 0], color: CYAN },
  { position: [0.32, -0.3, 0], color: PURPLE },
  { position: [0.95, 0.25, 0], color: CYAN },
  { position: [-0.25, -0.45, 0], color: CYAN },
]

/** Berkas LiDAR menyapu bidang layar; titik sentuh beriak saat dilewati berkas. */
function LidarScanner() {
  const beam = useRef<Group>(null)
  const ripples = useRef<(Mesh | null)[]>([])
  const age = useRef(TOUCHES.map(() => 1))
  const lastAngle = useRef(0)

  useFrame(({ clock }, delta) => {
    if (!beam.current) return
    const angle = Math.sin(clock.elapsedTime * 0.9) * BEAM_SWING
    // Panjang berkas berhenti di tepi layar.
    const toSide = WALL_HALF_WIDTH / Math.max(0.001, Math.abs(Math.sin(angle)))
    const toBottom = (WALL_HALF_HEIGHT * 2) / Math.cos(angle)
    beam.current.rotation.z = angle
    beam.current.scale.y = Math.min(toSide, toBottom)

    TOUCHES.forEach(({ position: [x, y] }, index) => {
      const touchAngle = Math.atan2(x, WALL_HALF_HEIGHT - y)
      const crossed = (lastAngle.current - touchAngle) * (angle - touchAngle) < 0
      age.current[index] = crossed ? 0 : Math.min(1, age.current[index] + delta / 1.4)
      const ripple = ripples.current[index]
      if (!ripple) return
      ripple.scale.setScalar(0.04 + age.current[index] * 0.16)
      ;(ripple.material as MeshBasicMaterial).opacity = 1 - age.current[index]
    })
    lastAngle.current = angle
  })

  return (
    <group position={WALL_POSITION}>
      {/* Poros group berada di sensor; berkas menjulur ke bawah darinya. */}
      <group ref={beam} position={[0, WALL_HALF_HEIGHT, 0.004]}>
        <mesh position={[0, -0.5, 0]}>
          <planeGeometry args={[0.012, 1]} />
          <meshBasicMaterial color="#f87171" transparent opacity={0.75} depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
      {TOUCHES.map(({ position, color }, index) => (
        <mesh
          key={index}
          ref={(mesh) => {
            ripples.current[index] = mesh
          }}
          position={position}
        >
          <ringGeometry args={[0.88, 1, 48]} />
          <meshBasicMaterial color={color} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

/** Tengah ketiga bidang kertas di bingkai (cert_image_0..2), sedikit di depannya. */
const FRAME_SLOTS: Vec3[] = [-0.52, 0, 0.52].map((x) => [-1.6 + x, 1.85, -1.121])
const FRAME_WIDTH = 0.41
const FRAME_HEIGHT = 0.29

/** Gambar sertifikat di bingkai. Jika file belum ada, kertas placeholder dari model tetap tampil. */
function CertificateImage({ url, position }: { url: string; position: Vec3 }) {
  const [texture, setTexture] = useState<Texture | null>(null)

  useEffect(() => {
    let cancelled = false
    let loaded: Texture | undefined
    new TextureLoader().load(
      url,
      (result) => {
        if (cancelled) return result.dispose()
        result.colorSpace = SRGBColorSpace
        result.anisotropy = 8
        loaded = result
        setTexture(result)
      },
      undefined,
      () => {}, // Placeholder sudah menjadi fallback.
    )
    return () => {
      cancelled = true
      loaded?.dispose()
    }
  }, [url])

  if (!texture) return null
  const { width, height } = texture.image as HTMLImageElement
  const scale = Math.min(FRAME_WIDTH / width, FRAME_HEIGHT / height)
  return (
    <group position={position}>
      <mesh position={[0, 0, -0.001]}>
        <planeGeometry args={[FRAME_WIDTH, FRAME_HEIGHT]} />
        <meshStandardMaterial color="#10141f" roughness={0.9} />
      </mesh>
      <mesh>
        <planeGeometry args={[width * scale, height * scale]} />
        {/* Diredupkan agar kertas putih tidak melewati ambang Bloom. */}
        <meshStandardMaterial map={texture} color="#a8aeb8" roughness={0.9} />
      </mesh>
    </group>
  )
}

export function DeskScene() {
  const { nodes } = useGLTF(MODEL_URL, DRACO_PATH)
  const model = useRef<Group>(null)
  const light = useRef<DirectionalLight>(null)

  useLayoutEffect(() => {
    model.current?.traverse((object) => {
      // Cincin pemindai (MeshBasicMaterial) bergerak, jadi tidak ikut membuat bayangan.
      if (!(object instanceof Mesh) || !(object.material instanceof MeshStandardMaterial)) return
      object.castShadow = true
      object.receiveShadow = true
    })
    if (light.current) light.current.shadow.needsUpdate = true
  }, [])

  return (
    <group>
      {/* Model diam, jadi shadow map cukup digambar sekali setelah model dimuat. */}
      <directionalLight
        ref={light}
        castShadow
        shadow-autoUpdate={false}
        position={[2, 5, 4]}
        intensity={2.6}
        color="#c7d7ff"
        shadow-mapSize={[2048, 2048]}
        shadow-normalBias={0.01}
        shadow-camera-left={-3.5}
        shadow-camera-right={6.5}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
      />
      <primitive object={nodes.static_lights} />
      <group ref={model}>
        <primitive object={nodes.static_room} />
        <primitive object={nodes.static_desk} />
        <Avatar nodes={nodes} />
        {DEVICES.map(({ node, mesh, labelPosition }) => (
          <InteractiveObject key={node} node={node} labelPosition={labelPosition}>
            <primitive object={nodes[mesh]} />
            {node === 'desktop' && <MonitorScreens />}
            {node === 'mobile' && <PhoneScreen />}
            {node === 'interactive_table' && <TableScanner />}
            {node === 'interactive_wall' && <LidarScanner />}
            {node === 'certificates' &&
              FRAME_SLOTS.slice(0, CERTIFICATES.length).map((position, index) => (
                <CertificateImage
                  key={CERTIFICATES[index].id}
                  url={CERTIFICATES[index].image}
                  position={position}
                />
              ))}
          </InteractiveObject>
        ))}
      </group>
    </group>
  )
}

useGLTF.preload(MODEL_URL, DRACO_PATH)
