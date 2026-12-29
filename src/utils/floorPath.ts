/** Titik di lantai (sumbu x dan z scene). */
export interface FloorPoint {
  x: number
  z: number
}

interface Rect {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
}

/** Batas lantai yang bisa dilalui; dinding belakang berada di z = -1.19. */
export const FLOOR: Rect = { minX: -16, maxX: 8, minZ: -0.85, maxZ: 7 }

/** Tapak perabot dari build_dev_desk.py, sudah dilebarkan sekitar setengah lebar kucing. */
const OBSTACLES: Rect[] = [
  { minX: -2.1, maxX: 2.8, minZ: -2, maxZ: 0.75 }, // meja utama
  { minX: -2.1, maxX: -1, minZ: -2, maxZ: 1.65 }, // sayap kiri meja
  { minX: 2.5, maxX: 3.4, minZ: -2, maxZ: 0.27 }, // alas kubus hologram
  { minX: -0.45, maxX: 0.65, minZ: 0.3, maxZ: 1.6 }, // kursi dan avatar
  { minX: 1.13, maxX: 2.37, minZ: 1.22, maxZ: 2.18 }, // kaki meja interaktif
]
const EDGE = 0.01

const isInside = ({ x, z }: FloorPoint, r: Rect) =>
  x > r.minX && x < r.maxX && z > r.minZ && z < r.maxZ

const isFree = (point: FloorPoint) =>
  point.x >= FLOOR.minX &&
  point.x <= FLOOR.maxX &&
  point.z >= FLOOR.minZ &&
  point.z <= FLOOR.maxZ &&
  !OBSTACLES.some((rect) => isInside(point, rect))

const distance = (a: FloorPoint, b: FloorPoint) => Math.hypot(a.x - b.x, a.z - b.z)

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** Titik bebas terdekat, untuk klik di bawah meja atau di luar batas. */
function nearestFree(point: FloorPoint): FloorPoint {
  const start = {
    x: clamp(point.x, FLOOR.minX, FLOOR.maxX),
    z: clamp(point.z, FLOOR.minZ, FLOOR.maxZ),
  }
  if (isFree(start)) return start
  return OBSTACLES.flatMap((r) => [
    { x: r.minX - EDGE, z: start.z },
    { x: r.maxX + EDGE, z: start.z },
    { x: start.x, z: r.maxZ + EDGE },
    ...corners(r),
  ])
    .filter(isFree)
    .reduce((best, next) => (distance(next, start) < distance(best, start) ? next : best))
}

function corners(r: Rect): FloorPoint[] {
  return [r.minX - EDGE, r.maxX + EDGE].flatMap((x) =>
    [r.minZ - EDGE, r.maxZ + EDGE].map((z) => ({ x, z })),
  )
}

/** Apakah garis a-b melewati bagian dalam kotak (metode slab). */
function crosses(a: FloorPoint, b: FloorPoint, r: Rect) {
  let enter = 0
  let leave = 1
  for (const [from, delta, min, max] of [
    [a.x, b.x - a.x, r.minX, r.maxX],
    [a.z, b.z - a.z, r.minZ, r.maxZ],
  ]) {
    if (delta === 0) {
      if (from <= min || from >= max) return false
      continue
    }
    const t1 = (min - from) / delta
    const t2 = (max - from) / delta
    enter = Math.max(enter, Math.min(t1, t2))
    leave = Math.min(leave, Math.max(t1, t2))
  }
  return enter < leave
}

const canSee = (a: FloorPoint, b: FloorPoint) => !OBSTACLES.some((rect) => crosses(a, b, rect))

const CORNERS = OBSTACLES.flatMap(corners).filter(isFree)

/** Jalur terpendek (Dijkstra pada sudut-sudut perabot) dari `from` ke titik bebas terdekat dari `to`. */
export function findFloorPath(from: FloorPoint, to: FloorPoint): FloorPoint[] {
  const goal = nearestFree(to)
  const points = [from, ...CORNERS, goal]
  const last = points.length - 1
  const cost = points.map((_, index) => (index === 0 ? 0 : Infinity))
  const previous = points.map(() => -1)
  const open = new Set(points.keys())

  while (open.size > 0) {
    const current = [...open].reduce((best, index) => (cost[index] < cost[best] ? index : best))
    if (current === last || cost[current] === Infinity) break
    open.delete(current)
    for (const next of open) {
      const total = cost[current] + distance(points[current], points[next])
      if (total < cost[next] && canSee(points[current], points[next])) {
        cost[next] = total
        previous[next] = current
      }
    }
  }
  if (cost[last] === Infinity) return []

  const path: FloorPoint[] = []
  for (let index = last; index > 0; index = previous[index]) path.unshift(points[index])
  return path
}
