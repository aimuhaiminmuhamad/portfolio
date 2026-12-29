import { Euler, Vector3 } from 'three'
import { LANGUAGES } from '../../i18n/languages'
import { useLanguageStore } from '../../store/useLanguageStore'
import { CYAN, fillPanel, PURPLE, SANS, TEXT, write, type Draw } from './screenCanvas'

export const COVER_SIZE: [width: number, height: number] = [372, 585]
export const INNER_SIZE: [width: number, height: number] = [960, 725]

const NOTIFICATIONS = [
  { app: 'Build Server', message: 'Headset build complete' },
  { app: 'AR Viewer', message: 'New model ready to view' },
  { app: 'Studio', message: 'LiDAR demo at 14:00' },
]
const NOTIFICATION_CYCLE = 7
const ICON_COLORS = ['#22d3ee', '#a855f7', '#34d399', '#6366f1', '#f97316', '#0e7490']

function paintWallpaper(context: CanvasRenderingContext2D, [width, height]: [number, number], radius: number, time: number) {
  context.clearRect(0, 0, width, height)
  const drift = Math.sin(time * 0.4) * 160
  const wallpaper = context.createLinearGradient(0, drift, width, height + drift)
  wallpaper.addColorStop(0, '#0b1f4d')
  wallpaper.addColorStop(0.5, '#4c1d95')
  wallpaper.addColorStop(1, '#0e4a6e')
  fillPanel(context, wallpaper, 0, 0, width, height, radius)
}

const clockText = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

/** Layar luar: layar kunci saat ponsel terlipat. */
export const drawCover: Draw = (context, time) => {
  paintWallpaper(context, COVER_SIZE, 40, time)
  context.textAlign = 'center'
  const { locale } = LANGUAGES[useLanguageStore.getState().language]
  write(context, clockText(), 186, 132, '#f1f5f9', `700 84px ${SANS}`)
  write(context, new Date().toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' }), 186, 168, TEXT, `21px ${SANS}`)
  context.textAlign = 'left'

  // Pemutar musik dengan ekualizer
  fillPanel(context, 'rgba(5, 11, 28, 0.6)', 24, 304, 324, 118, 26)
  write(context, 'Focus Mode', 44, 344, '#f1f5f9', `600 23px ${SANS}`)
  write(context, 'Lo-fi beats to code to', 44, 371, '#a5b4cf', `18px ${SANS}`)
  for (let bar = 0; bar < 5; bar++) {
    const height = 10 + 26 * Math.abs(Math.sin(time * (3 + bar * 0.6) + bar))
    fillPanel(context, CYAN, 280 + bar * 11, 368 - height, 7, height, 3)
  }
  fillPanel(context, '#334155', 44, 394, 284, 7, 3)
  fillPanel(context, CYAN, 44, 394, 284 * ((time / 40) % 1), 7, 3)

  // Notifikasi meluncur dari atas, diam sejenak, lalu hilang
  const phase = (time % NOTIFICATION_CYCLE) / NOTIFICATION_CYCLE
  const shown = Math.min(1, phase / 0.08, Math.max(0, (0.8 - phase) / 0.08))
  if (shown > 0) {
    const { app, message } = NOTIFICATIONS[Math.floor(time / NOTIFICATION_CYCLE) % NOTIFICATIONS.length]
    const y = 200 - (1 - shown) * 40
    context.globalAlpha = shown
    fillPanel(context, 'rgba(226, 232, 240, 0.92)', 24, y, 324, 88, 24)
    fillPanel(context, '#7c3aed', 40, y + 20, 48, 48, 14)
    write(context, app, 102, y + 38, '#0f172a', `700 20px ${SANS}`)
    write(context, message, 102, y + 65, '#334155', `18px ${SANS}`)
    context.globalAlpha = 1
  }

  fillPanel(context, 'rgba(5, 11, 28, 0.5)', 20, 450, 332, 92, 30)
  for (let icon = 0; icon < 4; icon++) fillPanel(context, ICON_COLORS[icon], 34 + icon * 80, 464, 64, 64, 18)
  fillPanel(context, '#e2e8f0', 126, 562, 120, 6, 3)
  fillPanel(context, '#000000', 173, 20, 26, 26, 13)
}

/** Ikosahedron untuk AR Viewer; dua belas titik berjarak sama dari pusat. */
const PHI = (1 + Math.sqrt(5)) / 2
const VERTICES = [-1, 1].flatMap((a) =>
  [-PHI, PHI].flatMap((b) => [new Vector3(0, a, b), new Vector3(a, b, 0), new Vector3(b, 0, a)]),
)
const EDGES = VERTICES.flatMap((from, i) =>
  VERTICES.flatMap((to, j) => (j > i && from.distanceTo(to) < 2.01 ? [[i, j]] : [])),
)
const spin = new Euler()
const rotated = VERTICES.map(() => new Vector3())

const LAYERS = ['Hologram', 'Wireframe', 'Occlusion', 'Shadows']

/** Layar dalam 4:3: aplikasi AR dua panel, memanfaatkan lebar ponsel yang terbuka. */
export const drawInner: Draw = (context, time) => {
  paintWallpaper(context, INNER_SIZE, 44, time)
  write(context, clockText(), 40, 46, TEXT, `600 24px ${SANS}`)

  // Panel kiri: objek AR di atas bidang yang terdeteksi
  fillPanel(context, 'rgba(4, 10, 26, 0.72)', 24, 68, 540, 560, 30)
  write(context, 'AR Viewer', 52, 114, '#f1f5f9', `700 28px ${SANS}`)
  context.strokeStyle = 'rgba(34, 211, 238, 0.45)'
  context.lineWidth = 2
  for (let ring = 0; ring < 4; ring++) {
    const size = ((time * 0.18 + ring / 4) % 1) * 210
    context.globalAlpha = 1 - size / 210
    context.beginPath()
    context.ellipse(294, 528, size, size * 0.28, 0, 0, Math.PI * 2)
    context.stroke()
  }
  spin.set(time * 0.3, time * 0.55, 0)
  rotated.forEach((vertex, index) => vertex.copy(VERTICES[index]).applyEuler(spin))
  const bob = Math.sin(time * 1.2) * 10
  const toX = ({ x, z }: Vector3) => 294 + (x * 560) / (7 - z)
  const toY = ({ y, z }: Vector3) => 320 + bob - (y * 560) / (7 - z)
  context.lineWidth = 4
  for (const [from, to] of EDGES) {
    const [a, b] = [rotated[from], rotated[to]]
    context.globalAlpha = 0.3 + ((a.z + b.z) / 6.5 + 0.5) * 0.7
    context.strokeStyle = (from + to) % 3 ? CYAN : PURPLE
    context.beginPath()
    context.moveTo(toX(a), toY(a))
    context.lineTo(toX(b), toY(b))
    context.stroke()
  }
  context.globalAlpha = 1

  // Panel kanan: lapisan dan grafik pelacakan
  fillPanel(context, 'rgba(4, 10, 26, 0.72)', 584, 68, 352, 292, 30)
  write(context, 'Layers', 612, 114, '#f1f5f9', `700 26px ${SANS}`)
  LAYERS.forEach((layer, index) => {
    const y = 158 + index * 52
    const isOn = index !== Math.floor(time / 4) % LAYERS.length
    write(context, layer, 612, y, TEXT, `22px ${SANS}`)
    fillPanel(context, isOn ? '#0e7490' : '#334155', 850, y - 22, 58, 30, 15)
    fillPanel(context, '#e2e8f0', isOn ? 881 : 853, y - 19, 24, 24, 12)
  })
  fillPanel(context, 'rgba(4, 10, 26, 0.72)', 584, 380, 352, 248, 30)
  write(context, 'Tracking', 612, 426, '#f1f5f9', `700 26px ${SANS}`)
  for (let bar = 0; bar < 12; bar++) {
    const height = 40 + 90 * Math.abs(Math.sin(time * 0.9 + bar * 0.7))
    fillPanel(context, bar % 3 ? CYAN : PURPLE, 612 + bar * 25, 600 - height, 15, height, 6)
  }

  fillPanel(context, 'rgba(5, 11, 28, 0.55)', 270, 642, 420, 62, 24)
  ICON_COLORS.forEach((color, icon) => fillPanel(context, color, 288 + icon * 66, 651, 44, 44, 13))
  fillPanel(context, '#000000', 896, 22, 26, 26, 13)
}
