import { useEffect, useMemo } from 'react'
import { Euler, PlaneGeometry, Vector3, type BufferGeometry } from 'three'
import type { Vec3 } from '../../data/waypoints'
import { typedSeconds } from './deskIdle'
import { CYAN, fillPanel, PURPLE, SANS, TEXT, useScreenTexture, write, type Draw } from './screenCanvas'

const MUTED = '#5b7fa6'
const MONO = 'ui-monospace, Consolas, monospace'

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
  const { texture, material } = useScreenTexture([width, height], fps, draw)
  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <mesh geometry={geometry} position={position} rotation={rotation}>
      {/* Diredupkan agar teks putih tidak melewati ambang Bloom. */}
      <meshBasicMaterial ref={material} map={texture} color="#d5d9e0" transparent />
    </mesh>
  )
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

// ---------------------------------------------------------------- posisi; samakan dengan build_dev_desk.py
const MONITOR_POSITION: Vec3 = [0, 1.25, -0.6]
const MONITOR_BEND = 2.2
const MONITOR_FRONT = 0.0205
/** Tengah layar kedua: origin monitor + (-1.08, -0.03, 0.1), diputar 0.42 rad, maju 0.018. */
const SECOND_POSITION: Vec3 = [-1.08 + Math.sin(0.42) * 0.018, 1.22, -0.5 + Math.cos(0.42) * 0.018]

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
