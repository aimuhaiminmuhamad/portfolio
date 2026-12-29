import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { CanvasTexture, SRGBColorSpace, type MeshBasicMaterial } from 'three'
import type { NodeId } from '../../data/waypoints'
import { useSceneStore } from '../../store/useSceneStore'
import { cameraMotion } from './cameraFocus'

export const CYAN = '#22d3ee'
export const PURPLE = '#c084fc'
export const TEXT = '#dbeafe'
export const SANS = 'system-ui, "Segoe UI", sans-serif'

/** Dari node ini layar tidak terlihat, jadi tidak perlu digambar ulang. */
const HIDDEN_AT: NodeId[] = ['timeline', 'contact', 'interactive_wall', 'certificates']

export type Draw = (context: CanvasRenderingContext2D, time: number) => void

/** Tekstur kanvas yang digambar ulang pada fps tertentu; pasang ref material di mesh yang memakainya. */
export function useScreenTexture([width, height]: [width: number, height: number], fps: number, draw: Draw) {
  const lastFrame = useRef(-1)
  const material = useRef<MeshBasicMaterial>(null)
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const result = new CanvasTexture(canvas)
    result.colorSpace = SRGBColorSpace
    result.anisotropy = 8
    return result
  }, [width, height])
  useEffect(() => () => texture.dispose(), [texture])

  useFrame(({ clock }) => {
    const map = material.current?.map
    const frame = Math.floor(clock.elapsedTime * fps)
    if (!map || frame === lastFrame.current) return
    if (lastFrame.current >= 0 && (cameraMotion.moving || HIDDEN_AT.includes(useSceneStore.getState().activeNode))) return
    lastFrame.current = frame
    draw((map.image as HTMLCanvasElement).getContext('2d')!, clock.elapsedTime)
    map.needsUpdate = true
  })

  return { texture, material }
}

export function fillPanel(context: CanvasRenderingContext2D, color: string | CanvasGradient, x: number, y: number, w: number, h: number, radius = 0) {
  context.fillStyle = color
  context.beginPath()
  context.roundRect(x, y, w, h, radius)
  context.fill()
}

export function write(context: CanvasRenderingContext2D, text: string, x: number, y: number, color: string, font: string) {
  context.fillStyle = color
  context.font = font
  context.fillText(text, x, y)
}
