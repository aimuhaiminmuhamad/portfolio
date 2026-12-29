import { useCursor } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef, useState } from 'react'
import { playSound } from '../../audio/sound'
import { MathUtils, type Group, type MeshStandardMaterial } from 'three'
import { CAMERA_WAYPOINTS, CONTACT_ENVELOPE_WIDTH, type Vec3 } from '../../data/waypoints'
import { useSceneStore } from '../../store/useSceneStore'

const { position, target } = CAMERA_WAYPOINTS.contact
const WIDTH = CONTACT_ENVELOPE_WIDTH
const HEIGHT = WIDTH * 0.64
const BAR = 0.016
const WALL_Z = -1.05
/** Titik temu lipatan amplop, sedikit di bawah tengah. */
const FOLD_DEPTH = HEIGHT * 0.56
const FOLD_LENGTH = Math.hypot(WIDTH / 2, FOLD_DEPTH)
const FOLD_ANGLE = Math.atan2(FOLD_DEPTH, WIDTH / 2)

const BARS: { position: Vec3; length: number; angle: number }[] = [
  { position: [0, HEIGHT / 2, 0], length: WIDTH + BAR, angle: 0 },
  { position: [0, -HEIGHT / 2, 0], length: WIDTH + BAR, angle: 0 },
  { position: [-WIDTH / 2, 0, 0], length: HEIGHT, angle: Math.PI / 2 },
  { position: [WIDTH / 2, 0, 0], length: HEIGHT, angle: Math.PI / 2 },
  { position: [-WIDTH / 4, (HEIGHT - FOLD_DEPTH) / 2, 0], length: FOLD_LENGTH, angle: -FOLD_ANGLE },
  { position: [WIDTH / 4, (HEIGHT - FOLD_DEPTH) / 2, 0], length: FOLD_LENGTH, angle: FOLD_ANGLE },
]

/** Amplop neon di ujung rel timeline; menyala saat kamera tiba di node contact. */
export function ContactBeacon() {
  const root = useRef<Group>(null)
  const materials = useRef<(MeshStandardMaterial | null)[]>([])
  const [hovered, setHovered] = useState(false)
  useCursor(hovered)

  useFrame(({ camera, clock }) => {
    if (!root.current) return
    const reveal = 1 - MathUtils.smoothstep(Math.abs(camera.position.x - position[0]), 0.2, 2)
    root.current.visible = camera.position.x < -10
    root.current.scale.setScalar(0.85 + reveal * 0.15)
    const pulse = Math.sin(clock.elapsedTime * 2) * 0.3 * reveal
    const intensity = 0.4 + reveal * 1.8 + pulse + (hovered ? 0.6 : 0)
    for (const material of materials.current) if (material) material.emissiveIntensity = intensity
  })

  return (
    <group
      ref={root}
      position={[target[0], target[1], WALL_Z]}
      onClick={(event) => {
        // Raycaster tidak memeriksa visible.
        if (!root.current?.visible) return
        event.stopPropagation()
        void playSound('click')
        useSceneStore.getState().travelTo('contact')
      }}
      onPointerOver={() => root.current?.visible && setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <mesh position={[0, 0, -0.01]}>
        <planeGeometry args={[WIDTH, HEIGHT]} />
        <meshStandardMaterial color="#0b1730" roughness={0.6} />
      </mesh>
      {BARS.map((bar, index) => (
        <mesh key={index} position={bar.position} rotation-z={bar.angle}>
          <boxGeometry args={[bar.length, BAR, BAR]} />
          <meshStandardMaterial
            ref={(material) => {
              materials.current[index] = material
            }}
            color="#000000"
            emissive="#22d3ee"
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  )
}
