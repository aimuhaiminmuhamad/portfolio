import { MathUtils, Matrix4, Mesh, Vector3, type BufferAttribute, type Object3D } from 'three'

/** Mesh yang titiknya digerakkan tiap frame, beserta bentuk aslinya. */
export interface SoftMesh {
  position: BufferAttribute
  normal: BufferAttribute
  restPosition: Float32Array
  restNormal: Float32Array
}

/** Bentuk asli disimpan di geometri, karena model di-cache dan bisa dipasang ulang. */
export function collectSoftMeshes(object: Object3D): SoftMesh[] {
  // Node dengan beberapa material dimuat sebagai grup berisi mesh bernama sama; anak lain adalah sendi berikutnya.
  const parts = [object, ...object.children.filter((child) => child.name.startsWith(object.name))]
  return parts.filter((part) => part instanceof Mesh).map(({ geometry }) => {
    const position = geometry.attributes.position as BufferAttribute
    const normal = geometry.attributes.normal as BufferAttribute
    const { userData } = geometry
    userData.restPosition ??= Float32Array.from(position.array)
    userData.restNormal ??= Float32Array.from(normal.array)
    return { position, normal, restPosition: userData.restPosition, restNormal: userData.restNormal }
  })
}

/** Ujung telinga kanan relatif ke pangkalnya; samakan dengan `tip` di build_dev_desk.py. */
const TIP = { x: 0.046, y: 0.137, z: -0.008 }
const ROWS = 8
const COLUMNS = 4
const COUNT = ROWS * COLUMNS
/** Baris terbawah yang menempel di kepala. */
const PINNED = 2

const STEP = 1 / 120
const MAX_STEPS = 6
const ITERATIONS = 3
/** Tulang rawan: daya kembali ke bentuk asli di pangkal dan di ujung (1/s²). */
const STIFF_BASE = 1500
const STIFF_TIP = 190
const DAMPING = 7
/** Dorongan angin per (m/s)³: hampir tidak terasa saat berjalan. */
const WIND = 11
const FLUTTER = 0.6

const point = new Vector3()
const edge = new Vector3()
const toCat = new Matrix4()
const toEar = new Matrix4()
const weights = [0, 0, 0, 0]
const corners = [0, 0, 0, 0]
const along = new Vector3()
const across = new Vector3()
const facing = new Vector3()

interface Skin {
  mesh: SoftMesh
  /** Per titik: kolom, baris, jarak dari kain. */
  coordinates: Float32Array
  /** Normal asli dalam arah kain: melebar, memanjang, tegak lurus. */
  normals: Float32Array
}

/**
 * Satu telinga sebagai lembar kain (partikel Verlet dengan pegas jarak).
 * Simulasi berjalan di ruang kucing, jadi laju kucing masuk sebagai angin dari depan.
 */
export class EarCloth {
  private readonly ear: Object3D
  private readonly head: Object3D
  private readonly body: Object3D
  private readonly side: number
  private readonly rest = new Float32Array(COUNT * 3)
  private readonly goal = new Float32Array(COUNT * 3)
  private readonly now = new Float32Array(COUNT * 3)
  private readonly before = new Float32Array(COUNT * 3)
  private readonly local = new Float32Array(COUNT * 3)
  /** Bentuk kain yang terakhir ditempelkan ke mesh. */
  private readonly drawn = new Float32Array(COUNT * 3)
  /** Arah kain per partikel: melebar, memanjang, tegak lurus. */
  private readonly frames = new Float32Array(COUNT * 9)
  private readonly links: { a: number; b: number; length: number; stiffness: number }[] = []
  private readonly skins: Skin[]
  private ready = false
  private leftover = 0
  private time = 0

  constructor(nodes: Record<string, Object3D>, tag: 'L' | 'R') {
    this.ear = nodes[`cat_ear_${tag}`]
    this.head = nodes.cat_head
    this.body = nodes.cat_body
    this.side = tag === 'L' ? -1 : 1

    const up = new Vector3(TIP.x * this.side, TIP.y, TIP.z)
    const length = up.length()
    up.normalize()
    const out = new Vector3(1, 0, 0).addScaledVector(up, -up.x).normalize()
    const front = new Vector3().crossVectors(out, up)
    const halfWidth = (v: number) => 0.044 - 0.03 * v
    for (let row = 0; row < ROWS; row++) {
      const v = row / (ROWS - 1)
      for (let column = 0; column < COLUMNS; column++) {
        const u = (column / (COLUMNS - 1)) * 2 - 1
        point.copy(up).multiplyScalar(v * length).addScaledVector(out, u * halfWidth(v))
        point.toArray(this.rest, (row * COLUMNS + column) * 3)
      }
    }

    const link = (row: number, column: number, dRow: number, dColumn: number, stiffness: number) => {
      const [r, c] = [row + dRow, column + dColumn]
      if (r >= ROWS || c >= COLUMNS || c < 0) return
      const [a, b] = [row * COLUMNS + column, r * COLUMNS + c]
      this.links.push({ a, b, length: this.distance(this.rest, a, b), stiffness })
    }
    for (let row = 0; row < ROWS; row++) {
      for (let column = 0; column < COLUMNS; column++) {
        link(row, column, 1, 0, 1)
        link(row, column, 0, 1, 1)
        link(row, column, 1, 1, 0.5)
        link(row, column, 1, -1, 0.5)
        // Penahan tekuk agar kain melengkung, bukan terlipat.
        link(row, column, 2, 0, 0.12)
        link(row, column, 0, 2, 0.25)
      }
    }

    this.skins = collectSoftMeshes(this.ear).map((mesh) => {
      const count = mesh.restPosition.length / 3
      const coordinates = new Float32Array(count * 3)
      const normals = new Float32Array(count * 3)
      for (let index = 0; index < count; index++) {
        point.fromArray(mesh.restPosition, index * 3)
        const v = point.dot(up) / length
        const u = point.dot(out) / halfWidth(Math.min(1, Math.max(0, v)))
        coordinates[index * 3] = ((u + 1) / 2) * (COLUMNS - 1)
        coordinates[index * 3 + 1] = v * (ROWS - 1)
        coordinates[index * 3 + 2] = point.dot(front)
        point.fromArray(mesh.restNormal, index * 3)
        normals.set([point.dot(out), point.dot(up), point.dot(front)], index * 3)
      }
      return { mesh, coordinates, normals }
    })
  }

  private distance(array: Float32Array, a: number, b: number) {
    return Math.hypot(array[a * 3] - array[b * 3], array[a * 3 + 1] - array[b * 3 + 1], array[a * 3 + 2] - array[b * 3 + 2])
  }

  /** `speed`: laju maju kucing (m/s). `yawRate`: laju belok (rad/s). Badan dan kepala harus sudah dipose. */
  update(delta: number, speed: number, yawRate: number) {
    this.body.updateMatrix()
    this.head.updateMatrix()
    this.ear.updateMatrix()
    toCat.multiplyMatrices(this.body.matrix, this.head.matrix).multiply(this.ear.matrix)
    for (let index = 0; index < COUNT; index++) {
      point.fromArray(this.rest, index * 3).applyMatrix4(toCat)
      point.toArray(this.goal, index * 3)
    }
    if (!this.ready) {
      this.now.set(this.goal)
      this.before.set(this.goal)
      this.ready = true
    }
    this.leftover += delta
    let steps = Math.floor(this.leftover / STEP)
    this.leftover -= steps * STEP
    steps = Math.min(steps, MAX_STEPS)
    for (let index = 0; index < steps; index++) this.simulate(speed, yawRate, 1 / (steps - index))
    this.deform()
  }

  /** `approach`: bagian jarak ke pose kepala yang ditempuh pangkal telinga pada sub-langkah ini. */
  private simulate(speed: number, yawRate: number, approach: number) {
    const { now, before, goal, side } = this
    this.time += STEP
    const keep = Math.exp(-DAMPING * STEP)
    const wind = speed ** 3 * WIND
    for (let index = 0; index < COUNT; index++) {
      const i = index * 3
      const row = Math.floor(index / COLUMNS)
      if (row < PINNED) {
        for (let axis = 0; axis < 3; axis++) now[i + axis] += (goal[i + axis] - now[i + axis]) * approach
        continue
      }
      const v = (row - PINNED + 1) / (ROWS - PINNED)
      const stiffness = STIFF_BASE + (STIFF_TIP - STIFF_BASE) * Math.sqrt(v)
      // Gelombang kibaran merambat dari pangkal ke ujung, tidak serempak di kedua telinga.
      const ripple =
        Math.sin(this.time * 41 - row * 0.9 + side * 1.3) * 0.6 +
        Math.sin(this.time * 67 - row * 1.4 + (index % COLUMNS) * 0.8 + side) * 0.4
      // Kain yang sudah rebah menangkap lebih sedikit angin.
      const exposed = Math.max(0.25, 1 - Math.max(0, goal[i + 2] - now[i + 2]) / 0.14)
      const push = [
        wind * 0.12 * side + yawRate * speed * -1.5 * v,
        wind * (0.05 + ripple * 0.15) * v,
        -wind * v * exposed * (1 + ripple * FLUTTER),
      ]
      for (let axis = 0; axis < 3; axis++) {
        const value = now[i + axis]
        const acceleration = (goal[i + axis] - value) * stiffness + push[axis]
        now[i + axis] = value + (value - before[i + axis]) * keep + acceleration * STEP * STEP
        before[i + axis] = value
      }
    }

    for (let pass = 0; pass < ITERATIONS; pass++) {
      for (const { a, b, length, stiffness } of this.links) {
        const [fixedA, fixedB] = [a < PINNED * COLUMNS, b < PINNED * COLUMNS]
        if (fixedA && fixedB) continue
        const current = this.distance(now, a, b) || 1e-6
        const correction = ((current - length) / current) * stiffness * (fixedA || fixedB ? 1 : 0.5)
        for (let axis = 0; axis < 3; axis++) {
          const shift = (now[b * 3 + axis] - now[a * 3 + axis]) * correction
          if (!fixedA) now[a * 3 + axis] += shift
          if (!fixedB) now[b * 3 + axis] -= shift
        }
      }
    }
  }

  /** Menempelkan mesh telinga ke kain. */
  private deform() {
    const { local, frames, now } = this
    toEar.copy(toCat).invert()
    for (let index = 0; index < COUNT; index++) {
      point.fromArray(now, index * 3).applyMatrix4(toEar).toArray(local, index * 3)
    }
    // Telinga yang diam tidak perlu dikirim ulang ke GPU.
    if (local.every((value, index) => Math.abs(value - this.drawn[index]) < 0.0002)) return
    this.drawn.set(local)
    const particle = (row: number, column: number, out: Vector3) =>
      out.fromArray(
        local,
        (MathUtils.clamp(row, 0, ROWS - 1) * COLUMNS + MathUtils.clamp(column, 0, COLUMNS - 1)) * 3,
      )
    for (let row = 0; row < ROWS; row++) {
      for (let column = 0; column < COLUMNS; column++) {
        const at = (row * COLUMNS + column) * 9
        particle(row + 1, column, along).sub(particle(row - 1, column, edge)).normalize()
        particle(row, column + 1, across).sub(particle(row, column - 1, edge))
        across.addScaledVector(along, -across.dot(along)).normalize()
        facing.crossVectors(across, along)
        across.toArray(frames, at)
        along.toArray(frames, at + 3)
        facing.toArray(frames, at + 6)
      }
    }

    for (const { mesh, coordinates, normals } of this.skins) {
      const positions = mesh.position.array
      const directions = mesh.normal.array
      for (let i = 0; i < coordinates.length; i += 3) {
        // Titik di luar kain (jambul) mengikuti sel terdekat.
        const column = MathUtils.clamp(Math.floor(coordinates[i]), 0, COLUMNS - 2)
        const row = MathUtils.clamp(Math.floor(coordinates[i + 1]), 0, ROWS - 2)
        const [s, t] = [coordinates[i] - column, coordinates[i + 1] - row]
        const first = row * COLUMNS + column
        corners[0] = first
        corners[1] = first + 1
        corners[2] = first + COLUMNS
        corners[3] = first + COLUMNS + 1
        weights[0] = (1 - s) * (1 - t)
        weights[1] = s * (1 - t)
        weights[2] = (1 - s) * t
        weights[3] = s * t
        for (let axis = 0; axis < 3; axis++) {
          let position = 0
          let direction = 0
          for (let corner = 0; corner < 4; corner++) {
            const frame = corners[corner] * 9 + axis
            position += weights[corner] * (local[corners[corner] * 3 + axis] + frames[frame + 6] * coordinates[i + 2])
            direction +=
              weights[corner] *
              (frames[frame] * normals[i] + frames[frame + 3] * normals[i + 1] + frames[frame + 6] * normals[i + 2])
          }
          positions[i + axis] = position
          directions[i + axis] = direction
        }
      }
      mesh.position.needsUpdate = true
      mesh.normal.needsUpdate = true
    }
  }
}
