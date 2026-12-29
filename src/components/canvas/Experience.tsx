import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Selection } from '@react-three/postprocessing'
import { Suspense, useState } from 'react'
import { CAMERA_WAYPOINTS } from '../../data/waypoints'
import { useSceneStore } from '../../store/useSceneStore'
import { CameraRig } from './CameraRig'
import { ContactBeacon } from './ContactBeacon'
import { CareerTimeline } from './CareerTimeline'
import { DeskScene } from './DeskScene'
import { Effects } from './Effects'

const { position, fov } = CAMERA_WAYPOINTS.hero

function Lighting() {
  return (
    <>
      <ambientLight intensity={1.4} color="#8ea6d8" />
      <pointLight position={[-2.6, 2.4, 0.8]} intensity={18} color="#22d3ee" />
      <pointLight position={[2.8, 2.4, 0.6]} intensity={18} color="#a855f7" />
      {/* Pantulan dibuat lokal agar tidak mengunduh HDR dari CDN. */}
      <Environment resolution={64} environmentIntensity={1.4}>
        <Lightformer position={[0, 4, 2]} rotation-x={Math.PI / 2} scale={[6, 2, 1]} intensity={1.5} color="#c7d7ff" />
        <Lightformer position={[-5, 2, 1]} rotation-y={Math.PI / 2} scale={[4, 2, 1]} intensity={2} color="#22d3ee" />
        <Lightformer position={[5, 2, 1]} rotation-y={-Math.PI / 2} scale={[4, 2, 1]} intensity={2} color="#a855f7" />
      </Environment>
    </>
  )
}

export function Experience() {
  // Perangkat sentuh mulai dari kualitas hemat; desktop turun otomatis jika fps rendah.
  const [highQuality, setHighQuality] = useState(
    () => !window.matchMedia('(pointer: coarse)').matches,
  )
  const isModalOpen = useSceneStore(
    (state) => state.selectedProject !== null || state.selectedCertificate !== null,
  )

  return (
    <Canvas
      shadows="percentage"
      dpr={highQuality ? [1, 1.75] : [1, 1.5]}
      // Scene tertutup modal: berhenti menggambar agar GPU dipakai untuk video.
      frameloop={isModalOpen ? 'demand' : 'always'}
      camera={{ position, fov, near: 0.05, far: 40 }}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
      style={{ touchAction: 'pan-y' }}
    >
      <color attach="background" args={['#05070d']} />
      <fog attach="fog" args={['#05070d', 11, 22]} />
      <PerformanceMonitor onDecline={() => setHighQuality(false)} />
      <Lighting />
      <CameraRig />
      <Selection>
        <Suspense fallback={null}>
          <DeskScene />
        </Suspense>
        <CareerTimeline />
        <ContactBeacon />
        <Effects highQuality={highQuality} />
      </Selection>
    </Canvas>
  )
}
