import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Selection } from '@react-three/postprocessing'
import { Suspense, useState } from 'react'
import { CAMERA_WAYPOINTS } from '../../data/waypoints'
import { useSceneStore } from '../../store/useSceneStore'
import { CameraRig } from './CameraRig'
import { AirParticles } from './AirParticles'
import { ContactBeacon } from './ContactBeacon'
import { CareerTimeline } from './CareerTimeline'
import { DeskScene } from './DeskScene'
import { Effects } from './Effects'
import { GlobalIllumination } from './GlobalIllumination'

const { position, fov } = CAMERA_WAYPOINTS.hero

/** Dari terbaik ke terhemat: resolusi turun dulu, baru AO dan Depth of Field dimatikan. */
const QUALITIES: { dpr: [min: number, max: number]; effects: boolean }[] = [
  { dpr: [1, 1.5], effects: true },
  { dpr: [0.8, 1], effects: true },
  { dpr: [1, 1.25], effects: false },
  { dpr: [0.75, 0.9], effects: false },
]

function Lighting() {
  return (
    <>
      {/* Sisa cahaya langit; pantulan matahari dan neon ada di GlobalIllumination. */}
      <ambientLight intensity={0.5} color="#8fa3c4" />
      <pointLight position={[-2.6, 2.4, 0.8]} intensity={6} color="#22d3ee" />
      <pointLight position={[2.8, 2.4, 0.6]} intensity={6} color="#a855f7" />
      {/* Pantulan dibuat lokal agar tidak mengunduh HDR dari CDN. */}
      <Environment resolution={64} environmentIntensity={0.55}>
        <Lightformer position={[0, 4, 2]} rotation-x={Math.PI / 2} scale={[6, 2, 1]} intensity={2} color="#dfe6f2" />
        <Lightformer position={[-5, 2, 1]} rotation-y={Math.PI / 2} scale={[4, 2, 1]} intensity={2} color="#22d3ee" />
        <Lightformer position={[5, 2, 1]} rotation-y={-Math.PI / 2} scale={[4, 2, 1]} intensity={2} color="#a855f7" />
      </Environment>
    </>
  )
}

export function Experience() {
  // Perangkat sentuh mulai dari kualitas hemat; desktop turun bertahap jika fps rendah.
  const [quality, setQuality] = useState(() =>
    window.matchMedia('(pointer: coarse)').matches ? 2 : 0,
  )
  const { dpr, effects: highQuality } = QUALITIES[quality]
  const isModalOpen = useSceneStore(
    (state) => state.selectedProject !== null || state.selectedCertificate !== null,
  )

  return (
    <Canvas
      shadows="percentage"
      dpr={dpr}
      // Scene tertutup modal: berhenti menggambar agar GPU dipakai untuk video.
      frameloop={isModalOpen ? 'demand' : 'always'}
      camera={{ position, fov, near: 0.05, far: 40 }}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
      style={{ touchAction: 'pan-y' }}
    >
      <color attach="background" args={['#05070d']} />
      <fog attach="fog" args={['#05070d', 11, 22]} />
      <PerformanceMonitor
        // Efek dipertahankan selama masih sekitar 30 fps.
        bounds={() => [27, 60]}
        onDecline={() => setQuality((level) => Math.min(level + 1, QUALITIES.length - 1))}
      />
      <Lighting />
      <CameraRig />
      <Selection>
        <Suspense fallback={null}>
          <DeskScene />
        </Suspense>
        <GlobalIllumination />
        <AirParticles highQuality={highQuality} />
        <CareerTimeline />
        <ContactBeacon />
        <Effects highQuality={highQuality} />
      </Selection>
    </Canvas>
  )
}
