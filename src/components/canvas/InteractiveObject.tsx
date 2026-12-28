import { Html, useCursor } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import { Select } from '@react-three/postprocessing'
import { useState, type ReactNode } from 'react'
import { TRAVEL_NODES, type TravelNodeId } from '../../data/nodes'
import type { Vec3 } from '../../data/waypoints'
import { useLanguage } from '../../store/useLanguageStore'
import { useSceneStore } from '../../store/useSceneStore'

interface InteractiveObjectProps {
  node: TravelNodeId
  /** Posisi label dalam koordinat scene. */
  labelPosition: Vec3
  children: ReactNode
}

/** Pembungkus objek meja: rim glow saat hover atau difokus kamera, label saat hover, zoom saat diklik. */
export function InteractiveObject({
  node,
  labelPosition,
  children,
}: InteractiveObjectProps) {
  const [hovered, setHovered] = useState(false)
  const isTransitioning = useSceneStore((state) => state.isTransitioning)
  const isFocused = useSceneStore((state) => state.focusedNode === node)
  const canTravel = hovered && !isTransitioning && !isFocused
  useCursor(canTravel)
  const language = useLanguage()
  const label = TRAVEL_NODES.find(({ id }) => id === node)?.label[language]

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation()
    setHovered(false)
    useSceneStore.getState().travelTo(node)
  }

  return (
    <group
      onClick={handleClick}
      onPointerOver={(event) => {
        event.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Rim glow digambar efek Outline di Experience. */}
      <Select enabled={canTravel || isFocused}>{children}</Select>
      {canTravel && (
        <Html center position={labelPosition} style={{ pointerEvents: 'none' }}>
          <span className="rounded border border-cyan-400/50 bg-slate-950/80 px-2 py-1 font-mono text-xs whitespace-nowrap text-cyan-200">
            {label}
          </span>
        </Html>
      )}
    </group>
  )
}
