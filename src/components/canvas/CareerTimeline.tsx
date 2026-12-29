import { useCursor } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import {
  CanvasTexture,
  MathUtils,
  SRGBColorSpace,
  type Group,
  type Mesh,
  type MeshBasicMaterial,
  type PointLight,
} from 'three'
import { playSound } from '../../audio/sound'
import { CAREER, type CareerChapter, type Milestone, type MilestoneKind } from '../../data/timeline'
import { CAMERA_WAYPOINTS, CONTACT_ENVELOPE_WIDTH, TIMELINE_STOPS } from '../../data/waypoints'
import { formatPeriod } from '../../i18n/formatPeriod'
import { LANGUAGES, type Language } from '../../i18n/languages'
import { UI } from '../../i18n/ui'
import { useLanguage } from '../../store/useLanguageStore'
import { useSceneStore } from '../../store/useSceneStore'

const COLORS: Record<MilestoneKind, string> = {
  work: '#22d3ee',
  education: '#a855f7',
  publication: '#fbbf24',
  certificate: '#34d399',
  award: '#fb7185',
}

const RAIL_Y = 1.7
const RAIL_Z = -1.06
const CARD_WIDTH = 1.2
const CARD_HEIGHT = 0.6
/** Jarak pusat kartu dari rel: pekerjaan ke atas, pencapaian lain ke bawah. */
const CARD_OFFSET = 0.43
const STEM_LENGTH = CARD_OFFSET - CARD_HEIGHT / 2
/** Indeks perhentian pertama tiap bab. */
const CHAPTER_STARTS = CAREER.map((_, index) =>
  CAREER.slice(0, index).reduce((total, { items }) => total + items.length, 0),
)
/** Rel berawal di LED dinding dekat sertifikat dan berakhir di amplop kontak. */
const RAIL_START = -3.2
const RAIL_END = CAMERA_WAYPOINTS.contact.target[0] + CONTACT_ENVELOPE_WIDTH / 2
const RAIL_LENGTH = RAIL_START - RAIL_END
const STOP_OFFSET = TIMELINE_STOPS[0].position[0] - TIMELINE_STOPS[0].target[0]

function wrapText(context: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number) {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(' ')) {
    const candidate = line ? `${line} ${word}` : word
    if (!line || context.measureText(candidate).width <= maxWidth) {
      line = candidate
      continue
    }
    lines.push(line)
    line = word
  }
  lines.push(line)
  if (lines.length <= maxLines) return lines
  const last = lines[maxLines - 1].split(' ')
  while (last.length > 1 && context.measureText(`${last.join(' ')}...`).width > maxWidth) last.pop()
  return [...lines.slice(0, maxLines - 1), `${last.join(' ')}...`]
}

/** Teks digambar ke kanvas, jadi tidak perlu mengunduh font 3D. */
function createCardTexture({ kind, period, title, organization }: Milestone, language: Language) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const context = canvas.getContext('2d')!
  const color = COLORS[kind]
  const { dir } = LANGUAGES[language]
  const x = dir === 'rtl' ? 968 : 56
  context.textAlign = dir === 'rtl' ? 'right' : 'left'
  context.fillStyle = 'rgba(6, 12, 28, 0.9)'
  context.fillRect(0, 0, 1024, 512)
  context.strokeStyle = color
  context.lineWidth = 6
  context.strokeRect(3, 3, 1018, 506)
  context.fillStyle = color
  context.direction = dir
  context.font = '600 32px system-ui, "Segoe UI", sans-serif'
  context.fillText(UI[kind][language], x, 82)
  context.fillStyle = '#f1f5f9'
  context.font = '700 78px system-ui, "Segoe UI", sans-serif'
  context.fillText(formatPeriod(period, language), x, 176)
  // Judul dan nama lembaga tidak diterjemahkan, jadi tetap ditulis kiri ke kanan.
  context.direction = 'ltr'
  context.font = '600 42px system-ui, "Segoe UI", sans-serif'
  const titleLines = wrapText(context, title, 912, 3)
  titleLines.forEach((line, index) => context.fillText(line, x, 256 + index * 52))
  context.fillStyle = '#94a3b8'
  context.font = '400 34px system-ui, "Segoe UI", sans-serif'
  context.fillText(wrapText(context, organization, 912, 1)[0], x, 462)

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

interface LaneCardProps {
  milestone: Milestone
  lane: 'top' | 'bottom'
  /** Indeks perhentian pertama dan terakhir saat kartu ini aktif. */
  first: number
  last: number
}

/** Kartu di atas atau bawah rel. Kartu dengan rentang lebih dari satu perhentian ikut bergeser bersama kamera. */
function LaneCard({ milestone, lane, first, last }: LaneCardProps) {
  const root = useRef<Group>(null)
  const card = useRef<Mesh>(null)
  const stem = useRef<Group>(null)
  const [hovered, setHovered] = useState(false)
  useCursor(hovered)

  const language = useLanguage()
  const direction = lane === 'top' ? 1 : -1
  const startX = TIMELINE_STOPS[first].target[0]
  const endX = TIMELINE_STOPS[last].target[0]
  const texture = useMemo(() => createCardTexture(milestone, language), [milestone, language])
  useEffect(() => () => texture.dispose(), [texture])

  // Raycaster tidak memeriksa opacity, jadi kartu yang belum tampil harus diabaikan di sini.
  const isReachable = () => useSceneStore.getState().activeNode === 'timeline'

  useFrame(({ camera }) => {
    if (!root.current || !card.current || !stem.current) return
    const viewX = camera.position.x - STOP_OFFSET
    const x = MathUtils.clamp(viewX, endX, startX)
    const distance = viewX - x
    const reveal = 1 - MathUtils.smoothstep(Math.abs(distance), 0.2, 1.7)
    root.current.position.x = x
    root.current.visible = reveal > 0.01
    card.current.position.y = RAIL_Y + direction * (CARD_OFFSET - (1 - reveal) * 0.25)
    card.current.rotation.y = MathUtils.clamp(distance, -1.5, 1.5) * 0.45 * (1 - reveal)
    card.current.scale.setScalar(0.72 + reveal * 0.28)
    ;(card.current.material as MeshBasicMaterial).opacity = reveal
    stem.current.scale.y = Math.max(0.001, reveal)
  })

  return (
    <group ref={root}>
      <mesh
        ref={card}
        position={[0, RAIL_Y + direction * CARD_OFFSET, -0.98]}
        onClick={(event) => {
          if (!isReachable()) return
          event.stopPropagation()
          void playSound('click')
          useSceneStore.getState().travelTo('timeline', first)
        }}
        onPointerOver={(event) => {
          if (!isReachable()) return
          event.stopPropagation()
          setHovered(true)
        }}
        onPointerOut={() => setHovered(false)}
      >
        <planeGeometry args={[CARD_WIDTH, CARD_HEIGHT]} />
        {/* Diredupkan agar teks putih tidak melewati ambang Bloom. */}
        <meshBasicMaterial map={texture} color="#d5d9e0" transparent />
      </mesh>
      {/* Tiang tumbuh dari rel ke kartu; poros group berada di rel. */}
      <group ref={stem} position={[0, RAIL_Y, RAIL_Z]}>
        <mesh position={[0, (direction * STEM_LENGTH) / 2, 0]}>
          <boxGeometry args={[0.008, STEM_LENGTH, 0.008]} />
          <meshBasicMaterial color={COLORS[milestone.kind]} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

/** Titik pada rel; cincinnya membesar dan berdenyut saat kamera mendekat. */
function RailDot({ index, color }: { index: number; color: string }) {
  const ring = useRef<Mesh>(null)
  const { position, target } = TIMELINE_STOPS[index]

  useFrame(({ camera, clock }) => {
    if (!ring.current) return
    const reveal = 1 - MathUtils.smoothstep(Math.abs(camera.position.x - position[0]), 0.2, 1.4)
    ring.current.scale.setScalar(0.6 + reveal * (0.4 + Math.sin(clock.elapsedTime * 2.5) * 0.08))
    ;(ring.current.material as MeshBasicMaterial).opacity = 0.25 + reveal * 0.75
  })

  return (
    <group position={[target[0], RAIL_Y, RAIL_Z]}>
      <mesh position={[0, 0, 0.012]}>
        <circleGeometry args={[0.028, 32]} />
        <meshStandardMaterial color="#000000" emissive={color} emissiveIntensity={2.2} toneMapped={false} />
      </mesh>
      <mesh ref={ring} position={[0, 0, 0.014]}>
        <ringGeometry args={[0.06, 0.068, 48]} />
        <meshBasicMaterial color={color} transparent toneMapped={false} />
      </mesh>
    </group>
  )
}

function Chapter({ chapter, first }: { chapter: CareerChapter; first: number }) {
  const { job, items } = chapter
  return (
    <>
      {job && <LaneCard milestone={job} lane="top" first={first} last={first + items.length - 1} />}
      {items.map((item, offset) => (
        <Fragment key={item.id}>
          <LaneCard milestone={item} lane="bottom" first={first + offset} last={first + offset} />
          <RailDot index={first + offset} color={COLORS[item.kind]} />
        </Fragment>
      ))}
    </>
  )
}

/** Rel waktu di dinding kiri: pekerjaan di atas, pencapaian lain di bawah. Terisi cahaya mengikuti kamera, tonggak menyala saat dilewati. */
export function CareerTimeline() {
  const root = useRef<Group>(null)
  const progress = useRef<Mesh>(null)
  const light = useRef<PointLight>(null)

  useFrame(({ camera }) => {
    if (!root.current || !progress.current || !light.current) return
    const cameraX = camera.position.x
    root.current.visible = cameraX < 0
    // Kamera berdiri sedikit di kanan tonggak yang dilihatnya; cahaya rel berhenti tepat di tonggak.
    const filled = MathUtils.clamp(RAIL_START - cameraX + STOP_OFFSET, 0.001, RAIL_LENGTH)
    progress.current.scale.x = filled
    progress.current.position.x = RAIL_START - filled / 2
    light.current.position.x = cameraX
    light.current.intensity = 5 * (1 - MathUtils.smoothstep(cameraX, -4.5, -2.5))
  })

  return (
    <>
      {/* Di luar root: menyembunyikan lampu mengubah jumlah lampu dan memicu kompilasi shader. */}
      <pointLight ref={light} position={[0, 2.3, 0.2]} intensity={0} distance={6} color="#38bdf8" />
      <group ref={root}>
        <mesh position={[(RAIL_START + RAIL_END) / 2, RAIL_Y, RAIL_Z]}>
          <boxGeometry args={[RAIL_LENGTH, 0.01, 0.01]} />
          <meshStandardMaterial color="#1e3a5f" roughness={0.5} />
        </mesh>
        <mesh ref={progress} position={[RAIL_START, RAIL_Y, RAIL_Z + 0.003]}>
          <boxGeometry args={[1, 0.014, 0.01]} />
          <meshStandardMaterial color="#000000" emissive="#22d3ee" emissiveIntensity={2.2} toneMapped={false} />
        </mesh>
        {CAREER.map((chapter, index) => (
          <Chapter key={chapter.items[0].id} chapter={chapter} first={CHAPTER_STARTS[index]} />
        ))}
      </group>
    </>
  )
}
