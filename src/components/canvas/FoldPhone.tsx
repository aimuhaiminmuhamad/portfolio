import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { MathUtils, PlaneGeometry, type Group, type Object3D } from 'three'
import type { Vec3 } from '../../data/waypoints'
import { useSceneStore } from '../../store/useSceneStore'
import { COVER_SIZE, drawCover, drawInner, INNER_SIZE } from './phoneScreens'
import { useScreenTexture } from './screenCanvas'

/** Samakan dengan mesh_mobile, FOLD_W, FOLD_H, dan FOLD_T di build_dev_desk.py. */
const STAND_POSITION: Vec3 = [0.95, 0.95, -0.1]
const STAND_TILT = -0.25
const HALF_WIDTH = 0.153
const HEIGHT = 0.235
const THICKNESS = 0.0095
/** Tepi bawah ponsel bertumpu di dudukan. */
const REST_Y = -0.0255

const BEZEL = 0.005
const SCREEN_HEIGHT = HEIGHT - BEZEL * 2
const HALF_SCREEN = HALF_WIDTH - BEZEL
const COVER_WIDTH = HALF_WIDTH - BEZEL * 2
const SCREEN_GAP = 0.0012

/** Sisa tekukan saat terbuka, agar lipatannya tetap terbaca. */
const OPEN_ANGLE = 0.22
const FOLD_SPEED = 4.5
/** Bayangan digambar ulang setiap sekian frame; tiap kali menggambar seluruh scene. */
const SHADOW_INTERVAL = 8

/** Setengah layar dalam; uv-nya mengambil sisi kiri atau kanan dari satu tekstur. */
function createHalfScreen(side: 0 | 1) {
  const plane = new PlaneGeometry(HALF_SCREEN, SCREEN_HEIGHT)
  const { uv } = plane.attributes
  for (let index = 0; index < uv.count; index++) uv.setX(index, (uv.getX(index) + side) / 2)
  return plane
}

interface FoldPhoneProps {
  base: Object3D
  cover: Object3D
  /** Dipanggil beberapa kali selama lipatan bergerak dan sekali saat selesai. */
  onMove: () => void
}

/** Ponsel lipat di dudukan: terbuka saat node mobile dipilih, tertutup jika tidak. */
export function FoldPhone({ base, cover, onMove }: FoldPhoneProps) {
  const body = useRef<Group>(null)
  const hinge = useRef<Group>(null)
  const openness = useRef(0)
  const frame = useRef(0)
  const reducedMotion = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])

  const outer = useScreenTexture(COVER_SIZE, 15, drawCover)
  const inner = useScreenTexture(INNER_SIZE, 20, drawInner)
  const left = useMemo(() => createHalfScreen(0), [])
  const right = useMemo(() => createHalfScreen(1), [])
  useEffect(
    () => () => {
      left.dispose()
      right.dispose()
    },
    [left, right],
  )

  useFrame((_, delta) => {
    if (!body.current || !hinge.current) return
    const { activeNode, focusedNode, isTransitioning } = useSceneStore.getState()
    const isSelected = focusedNode === 'mobile' || (isTransitioning && activeNode === 'mobile')
    const goal = isSelected ? 1 : 0
    if (openness.current === goal) return
    const next = reducedMotion ? goal : MathUtils.damp(openness.current, goal, FOLD_SPEED, delta)
    openness.current = Math.abs(next - goal) < 0.001 ? goal : next

    const open = openness.current
    hinge.current.rotation.y = MathUtils.lerp(Math.PI, OPEN_ANGLE, open)
    // Terlipat, ponsel hanya mengisi sisi kanan engsel; geser agar selalu di tengah dudukan.
    body.current.position.x = (-HALF_WIDTH / 2) * (1 - open)
    body.current.rotation.y = (-OPEN_ANGLE / 2) * open
    frame.current++
    if (open === goal || frame.current % SHADOW_INTERVAL === 0) onMove()
  })

  return (
    <group position={STAND_POSITION} rotation={[STAND_TILT, 0, 0]}>
      <group ref={body} position={[-HALF_WIDTH / 2, REST_Y, 0]}>
        <primitive object={base} />
        <mesh geometry={right} position={[HALF_SCREEN / 2, 0, SCREEN_GAP]}>
          {/* Diredupkan agar teks putih tidak melewati ambang Bloom. */}
          <meshBasicMaterial ref={inner.material} map={inner.texture} color="#d5d9e0" transparent />
        </mesh>
        <group ref={hinge} rotation={[0, Math.PI, 0]}>
          <primitive object={cover} />
          <mesh geometry={left} position={[-HALF_SCREEN / 2, 0, SCREEN_GAP]}>
            <meshBasicMaterial map={inner.texture} color="#d5d9e0" transparent />
          </mesh>
          <mesh position={[-HALF_WIDTH / 2, 0, -THICKNESS - SCREEN_GAP]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[COVER_WIDTH, SCREEN_HEIGHT]} />
            <meshBasicMaterial ref={outer.material} map={outer.texture} color="#d5d9e0" transparent />
          </mesh>
        </group>
      </group>
    </group>
  )
}
