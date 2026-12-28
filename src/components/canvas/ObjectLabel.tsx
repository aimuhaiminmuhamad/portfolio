import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Vector3 } from 'three'
import type { Vec3 } from '../../data/waypoints'

interface ObjectLabelProps {
  text: string
  position: Vec3
  visible: boolean
}

const projected = new Vector3()

/**
 * Label DOM di atas objek 3D. Tidak memakai Html dari drei: root React terpisahnya bisa hilang
 * saat scene masih memuat dan memunculkan error saat dilepas di tengah render.
 */
export function ObjectLabel({ text, position, visible }: ObjectLabelProps) {
  const container = useThree((state) => state.gl.domElement.parentElement)
  const element = useRef<HTMLSpanElement | null>(null)

  useEffect(() => {
    if (!container) return
    const span = document.createElement('span')
    span.className =
      'pointer-events-none absolute top-0 left-0 rounded border border-cyan-400/50 bg-slate-950/80 px-2.5 py-1 font-mono text-sm whitespace-nowrap text-cyan-200'
    span.hidden = true
    container.append(span)
    element.current = span
    return () => {
      span.remove()
      element.current = null
    }
  }, [container])

  useFrame(({ camera, size }) => {
    const span = element.current
    if (!span) return
    if (visible) {
      camera.updateMatrixWorld()
      projected.set(...position).project(camera)
    }
    // z > 1 berarti titiknya berada di belakang kamera.
    span.hidden = !visible || projected.z > 1
    if (span.hidden) return
    if (span.textContent !== text) span.textContent = text
    const x = ((projected.x + 1) / 2) * size.width
    const y = ((1 - projected.y) / 2) * size.height
    span.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`
  })

  return null
}
