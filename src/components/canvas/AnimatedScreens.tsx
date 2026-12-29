import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  CanvasTexture,
  Euler,
  PlaneGeometry,
  SRGBColorSpace,
  Vector3,
  type BufferGeometry,
  type MeshBasicMaterial,
} from 'three'
import type { NodeId, Vec3 } from '../../data/waypoints'
import { LANGUAGES } from '../../i18n/languages'
import { useLanguageStore } from '../../store/useLanguageStore'
import { useSceneStore } from '../../store/useSceneStore'
import { typedSeconds } from './deskIdle'

const CYAN = '#22d3ee'
const PURPLE = '#c084fc'
const MUTED = '#5b7fa6'
const TEXT = '#dbeafe'
const MONO = 'ui-monospace, Consolas, monospace'
const SANS = 'system-ui, "Segoe UI", sans-serif'

/** Dari node ini layar tidak terlihat, jadi tidak perlu digambar ulang. */
const HIDDEN_AT: NodeId[] = ['timeline', 'contact', 'interactive_wall', 'certificates']

type Draw = (context: CanvasRenderingContext2D, time: number) => void

interface AnimatedScreenProps {
  geometry: BufferGeometry
  /** Ukuran kanvas dalam piksel. */
  size: [width: number, height: number]
  fps: number
  draw: Draw
  position: Vec3
  rotation?: Vec3
}

function AnimatedScreen({ geometry, size: [width, height], fps, draw, position, rotation }: AnimatedScreenProps) {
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
  useEffect(() => () => geometry.dispose(), [geometry])

  useFrame(({ clock }) => {
    const map = material.current?.map
    const frame = Math.floor(clock.elapsedTime * fps)
    if (!map || frame === lastFrame.current) return
    if (lastFrame.current >= 0 && HIDDEN_AT.includes(useSceneStore.getState().activeNode)) return
    lastFrame.current = frame
    draw((map.image as HTMLCanvasElement).getContext('2d')!, clock.elapsedTime)
    map.needsUpdate = true
  })

  return (
    <mesh geometry={geometry} position={position} rotation={rotation}>
      {/* Diredupkan agar teks putih tidak melewati ambang Bloom. */}
      <meshBasicMaterial ref={material} map={texture} color="#d5d9e0" transparent />
    </mesh>
  )
}

function fillPanel(context: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number, radius = 0) {
  context.fillStyle = color
  context.beginPath()
  context.roundRect(x, y, w, h, radius)
  context.fill()
}

function write(context: CanvasRenderingContext2D, text: string, x: number, y: number, color: string, font: string) {
  context.fillStyle = color
  context.font = font
  context.fillText(text, x, y)
}

// ---------------------------------------------------------------- monitor utama: editor kode
const CODE = `using UnityEngine;
using UnityEngine.XR.Hands;

public class PinchGrabber : MonoBehaviour
{
    [SerializeField] float pinchDistance = 0.02f;
    [SerializeField] LayerMask grabbable;

    Rigidbody held;
    Vector3 lastPosition;

    void OnHandUpdated(XRHand hand)
    {
        var thumb = ReadJoint(hand, XRHandJointID.ThumbTip);
        var index = ReadJoint(hand, XRHandJointID.IndexTip);
        var pinch = Vector3.Lerp(thumb, index, 0.5f);

        if (Vector3.Distance(thumb, index) < pinchDistance)
            Grab(pinch);
        else
            Release(pinch - lastPosition);

        lastPosition = pinch;
    }

    void Grab(Vector3 point)
    {
        if (held != null)
        {
            held.MovePosition(point);
            return;
        }
        var hits = Physics.OverlapSphere(point, 0.05f, grabbable);
        if (hits.Length > 0)
            held = hits[0].attachedRigidbody;
    }

    void Release(Vector3 velocity)
    {
        if (held == null) return;
        held.linearVelocity = velocity / Time.deltaTime;
        held = null;
    }
}`
const CODE_START = 420
const CHARS_PER_SECOND = 13
const HOLD_CHARS = 40
const VISIBLE_LINES = 19
const TOKEN = /("[^"]*"|\b(?:using|public|class|void|var|if|else|return|float|null|new)\b|\b\d[\w.]*|\b[A-Z]\w*|\s+|\w+|[^\s\w])/g
const KEYWORD = /^(?:using|public|class|void|var|if|else|return|float|null|new)$/

function tokenColor(token: string) {
  if (KEYWORD.test(token)) return PURPLE
  if (/^\d/.test(token)) return '#fbbf24'
  if (/^[A-Z]/.test(token)) return CYAN
  return TEXT
}

const FILES = ['Assets', '  Scripts', '    HandInput.cs', '    PinchGrabber.cs', '    KinectBridge.cs', '    LidarTouch.cs', '  Scenes', '    Showroom.unity', '  Prefabs']
const LOGS = ['Build started: Quest 3', 'Compiling shaders...', 'Hand tracking ready', 'LiDAR connected: UDP 10940', 'Scene loaded in 0.42s', 'Kinect: 2 bodies tracked', 'APK installed on device']

const drawEditor: Draw = (context, time) => {
  fillPanel(context, '#050b1c', 0, 0, 1280, 566)
  fillPanel(context, '#0d2b45', 0, 0, 1280, 34)
  fillPanel(context, '#050b1c', 210, 6, 190, 28, 4)
  write(context, 'PinchGrabber.cs', 226, 26, TEXT, `15px ${MONO}`)
  write(context, 'HandInput.cs', 420, 25, MUTED, `15px ${MONO}`)

  fillPanel(context, '#081528', 0, 34, 200, 532)
  FILES.forEach((file, index) => {
    const y = 66 + index * 27
    const isOpen = file.includes('PinchGrabber')
    if (isOpen) fillPanel(context, '#12395a', 0, y - 18, 200, 26)
    write(context, file, 14, y, isOpen ? CYAN : MUTED, `14px ${MONO}`)
  })

  // Kode bertambah seiring ketikan avatar, lalu mulai lagi dari sebagian.
  const cycle = CODE.length - CODE_START + HOLD_CHARS
  const typed = CODE_START + ((typedSeconds(time) * CHARS_PER_SECOND) % cycle)
  const lines = CODE.slice(0, typed).split('\n')
  const firstLine = Math.max(0, lines.length - VISIBLE_LINES)
  context.font = `17px ${MONO}`
  const charWidth = context.measureText('0').width
  lines.slice(firstLine).forEach((line, row) => {
    const y = 64 + row * 26
    const isLast = firstLine + row === lines.length - 1
    if (isLast) fillPanel(context, '#0c1f38', 200, y - 19, 600, 26)
    write(context, String(firstLine + row + 1).padStart(2), 212, y, '#35506f', `15px ${MONO}`)
    context.font = `17px ${MONO}`
    let column = 0
    for (const token of line.match(TOKEN) ?? []) {
      context.fillStyle = tokenColor(token)
      context.fillText(token, 250 + column * charWidth, y)
      column += token.length
    }
    if (isLast && time % 1 < 0.6) fillPanel(context, CYAN, 251 + column * charWidth, y - 16, 9, 21)
  })

  // Panel kanan: grafik performa dan konsol
  fillPanel(context, '#1a0f38', 820, 48, 444, 270, 8)
  write(context, 'Profiler', 840, 78, PURPLE, `600 17px ${SANS}`)
  write(context, `${Math.round(88 + Math.sin(time * 1.7) * 3)} FPS`, 1180, 78, CYAN, `600 17px ${MONO}`)
  for (let index = 0; index < 16; index++) {
    const level = 0.5 + 0.28 * Math.sin(time * 1.3 + index * 0.7) + 0.17 * Math.sin(time * 2.9 + index * 1.9)
    const height = 24 + level * 160
    fillPanel(context, index % 2 ? CYAN : PURPLE, 842 + index * 26, 304 - height, 16, height, 3)
  }
  fillPanel(context, '#081528', 820, 332, 444, 220, 8)
  write(context, 'Console', 840, 360, MUTED, `600 16px ${SANS}`)
  const firstLog = Math.floor(time / 1.8)
  for (let row = 0; row < 6; row++) {
    const log = firstLog + row
    write(context, '>', 840, 392 + row * 28, CYAN, `15px ${MONO}`)
    write(context, LOGS[log % LOGS.length], 860, 392 + row * 28, row === 5 ? TEXT : MUTED, `15px ${MONO}`)
  }
}

// ---------------------------------------------------------------- monitor kedua: editor 3D
const GOLDEN = (1 + Math.sqrt(5)) / 2
const VERTICES = [-1, 1].flatMap((a) =>
  [-GOLDEN, GOLDEN].flatMap((b) => [new Vector3(0, a, b), new Vector3(a, b, 0), new Vector3(b, 0, a)]),
)
/** Rusuk ikosahedron: semua pasangan titik yang berjarak 2. */
const EDGES = VERTICES.flatMap((a, i) =>
  VERTICES.flatMap((b, j) => (j > i && Math.abs(a.distanceTo(b) - 2) < 0.01 ? [[i, j]] : [])),
)
const rotated = VERTICES.map(() => new Vector3())
const spin = new Euler()

const drawViewport: Draw = (context, time) => {
  fillPanel(context, '#120a2a', 0, 0, 800, 455)
  fillPanel(context, '#050b1c', 14, 14, 500, 427, 8)
  context.strokeStyle = '#17304f'
  context.lineWidth = 1.5
  context.beginPath()
  for (let line = -6; line <= 6; line++) {
    context.moveTo(264 + line * 26, 300)
    context.lineTo(264 + line * 74, 441)
  }
  for (let row = 0; row < 6; row++) {
    const y = 300 + 141 * (row / 5) ** 1.7
    context.moveTo(14, y)
    context.lineTo(514, y)
  }
  context.stroke()

  spin.set(time * 0.35, time * 0.6, 0)
  rotated.forEach((vertex, index) => vertex.copy(VERTICES[index]).applyEuler(spin))
  const bob = Math.sin(time * 1.2) * 8
  const toX = ({ x, z }: Vector3) => 264 + (x * 560) / (7 - z)
  const toY = ({ y, z }: Vector3) => 205 + bob - (y * 560) / (7 - z)
  for (const [from, to] of EDGES) {
    const [a, b] = [rotated[from], rotated[to]]
    context.globalAlpha = 0.45 + ((a.z + b.z) / 4 + 0.8) * 0.33
    context.strokeStyle = CYAN
    context.lineWidth = 3
    context.beginPath()
    context.moveTo(toX(a), toY(a))
    context.lineTo(toX(b), toY(b))
    context.stroke()
  }
  context.globalAlpha = 1

  write(context, 'Inspector', 540, 46, PURPLE, `600 22px ${SANS}`)
  ;['Rotation X', 'Rotation Y', 'Emission', 'Roughness', 'Scale'].forEach((label, index) => {
    const y = 92 + index * 70
    const value = 0.5 + 0.42 * Math.sin(time * (0.35 + index * 0.13) + index * 1.4)
    write(context, label, 540, y, TEXT, `18px ${SANS}`)
    fillPanel(context, '#2a1b52', 540, y + 14, 236, 10, 5)
    fillPanel(context, index % 2 ? PURPLE : CYAN, 540, y + 14, 236 * value, 10, 5)
  })
}

// ---------------------------------------------------------------- smartphone: layar kunci
const NOTIFICATIONS = [
  { app: 'Unity Build', message: 'Quest 3 build complete' },
  { app: 'AR Viewer', message: 'New model ready to view' },
  { app: 'Studio', message: 'LiDAR demo at 14:00' },
]
const NOTIFICATION_CYCLE = 7
const ICON_COLORS = ['#22d3ee', '#a855f7', '#1e5a86', '#34d399', '#f97316', '#6366f1', '#0e7490', '#db2777']

const drawPhone: Draw = (context, time) => {
  context.clearRect(0, 0, 372, 828)
  context.save()
  context.beginPath()
  context.roundRect(0, 0, 372, 828, 52)
  context.clip()
  const drift = Math.sin(time * 0.4) * 160
  const wallpaper = context.createLinearGradient(0, drift, 372, 828 + drift)
  wallpaper.addColorStop(0, '#0b1f4d')
  wallpaper.addColorStop(0.5, '#4c1d95')
  wallpaper.addColorStop(1, '#0e4a6e')
  context.fillStyle = wallpaper
  context.fillRect(0, 0, 372, 828)

  context.textAlign = 'center'
  const now = new Date()
  const { locale } = LANGUAGES[useLanguageStore.getState().language]
  write(context, now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }), 186, 164, '#f1f5f9', `700 92px ${SANS}`)
  write(context, now.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' }), 186, 204, TEXT, `22px ${SANS}`)
  context.textAlign = 'left'

  // Pemutar musik dengan ekualizer
  fillPanel(context, 'rgba(5, 11, 28, 0.6)', 24, 344, 324, 118, 26)
  write(context, 'Focus Mode', 44, 384, '#f1f5f9', `600 23px ${SANS}`)
  write(context, 'Lo-fi beats to code to', 44, 411, '#a5b4cf', `18px ${SANS}`)
  for (let bar = 0; bar < 5; bar++) {
    const height = 10 + 26 * Math.abs(Math.sin(time * (3 + bar * 0.6) + bar))
    fillPanel(context, CYAN, 280 + bar * 11, 408 - height, 7, height, 3)
  }
  fillPanel(context, '#334155', 44, 434, 284, 7, 3)
  fillPanel(context, CYAN, 44, 434, 284 * ((time / 40) % 1), 7, 3)

  // Notifikasi meluncur dari atas, diam sejenak, lalu hilang
  const phase = (time % NOTIFICATION_CYCLE) / NOTIFICATION_CYCLE
  const shown = Math.min(1, phase / 0.08, Math.max(0, (0.8 - phase) / 0.08))
  if (shown > 0) {
    const { app, message } = NOTIFICATIONS[Math.floor(time / NOTIFICATION_CYCLE) % NOTIFICATIONS.length]
    const y = 238 - (1 - shown) * 40
    context.globalAlpha = shown
    fillPanel(context, 'rgba(226, 232, 240, 0.92)', 24, y, 324, 88, 24)
    fillPanel(context, '#7c3aed', 40, y + 20, 48, 48, 14)
    write(context, app, 102, y + 38, '#0f172a', `700 20px ${SANS}`)
    write(context, message, 102, y + 65, '#334155', `18px ${SANS}`)
    context.globalAlpha = 1
  }

  for (let icon = 0; icon < 12; icon++) {
    const isDock = icon >= 8
    const x = 34 + (icon % 4) * 80
    const y = isDock ? 712 : 500 + Math.floor(icon / 4) * 88
    if (icon === 8) fillPanel(context, 'rgba(5, 11, 28, 0.5)', 20, 698, 332, 92, 30)
    fillPanel(context, ICON_COLORS[(icon * 3) % ICON_COLORS.length], x, y, 64, 64, 18)
  }
  fillPanel(context, '#e2e8f0', 126, 806, 120, 6, 3)
  fillPanel(context, '#000000', 173, 22, 26, 26, 13)
  context.restore()
}

// ---------------------------------------------------------------- posisi; samakan dengan build_dev_desk.py
const MONITOR_POSITION: Vec3 = [0, 1.25, -0.6]
const MONITOR_BEND = 2.2
const MONITOR_FRONT = 0.0205
/** Tengah layar kedua: origin monitor + (-1.08, -0.03, 0.1), diputar 0.42 rad, maju 0.018. */
const SECOND_POSITION: Vec3 = [-1.08 + Math.sin(0.42) * 0.018, 1.22, -0.5 + Math.cos(0.42) * 0.018]
const PHONE_TILT = -0.25
const PHONE_FRONT = 0.0092
const PHONE_POSITION: Vec3 = [0.95, 0.95 - Math.sin(PHONE_TILT) * PHONE_FRONT, -0.1 + Math.cos(PHONE_TILT) * PHONE_FRONT]

/** Bidang dengan lengkung yang sama seperti Model.curved() di skrip Blender. */
function createCurvedPlane(width: number, height: number) {
  const plane = new PlaneGeometry(width, height, 26, 1)
  const { position } = plane.attributes
  const radius = MONITOR_BEND - MONITOR_FRONT
  for (let index = 0; index < position.count; index++) {
    const angle = position.getX(index) / MONITOR_BEND
    position.setX(index, radius * Math.sin(angle))
    position.setZ(index, MONITOR_BEND - radius * Math.cos(angle))
  }
  return plane
}

export function MonitorScreens() {
  const main = useMemo(() => createCurvedPlane(1.265, 0.56), [])
  const second = useMemo(() => new PlaneGeometry(0.695, 0.395), [])
  return (
    <>
      <AnimatedScreen geometry={main} size={[1280, 566]} fps={12} draw={drawEditor} position={MONITOR_POSITION} />
      <AnimatedScreen
        geometry={second}
        size={[800, 455]}
        fps={20}
        draw={drawViewport}
        position={SECOND_POSITION}
        rotation={[0, 0.42, 0]}
      />
    </>
  )
}

export function PhoneScreen() {
  const geometry = useMemo(() => new PlaneGeometry(0.124, 0.276), [])
  return (
    <AnimatedScreen
      geometry={geometry}
      size={[372, 828]}
      fps={15}
      draw={drawPhone}
      position={PHONE_POSITION}
      rotation={[PHONE_TILT, 0, 0]}
    />
  )
}
