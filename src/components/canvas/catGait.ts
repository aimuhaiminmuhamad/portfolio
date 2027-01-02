import { MathUtils, Matrix4, Vector3, type Object3D } from 'three'
import type { FloorPoint } from '../../utils/floorPath'

const { clamp, lerp, smoothstep, damp, euclideanModulo } = MathUtils

const WALK_SPEED = 0.7
const RUN_SPEED = 2.4
/** Sisa jarak yang membuat kucing mulai berlari, dan yang membuatnya kembali berjalan. */
const RUN_FROM = 1.6
const RUN_UNTIL = 0.6
const ACCELERATION = 3.2
const BRAKING = 2.4
const TURN_SPEED = 4.8

/** Lama satu langkah kecil saat merapikan kaki atau berputar di tempat (detik). */
const SHUFFLE_SECONDS = 0.17
/** Telapak diam yang melenceng sejauh ini dari tempatnya akan melangkah. */
const SHUFFLE_FROM = 0.035
/** Telapak tidak boleh tertinggal lebih jauh dari ini (meter). */
const MAX_TRAIL = 0.19
/** Jangkauan terjauh telapak yang terayun ke depan. */
const MAX_LEAD = 0.155

/**
 * Saat telapak mendarat dalam satu siklus (0-1) untuk jalan, trot, dan gallop.
 * Jalan: satu per satu. Trot: berpasangan diagonal. Gallop: dua kaki belakang, dua kaki depan, lalu melayang.
 */
const FOOTFALLS = {
  BL: [0, 0, 0],
  FL: [0.25, 0.5, 0.58],
  BR: [0.5, 0.5, 0.12],
  FR: [0.75, 1, 0.46],
}
export type LegTag = keyof typeof FOOTFALLS
const LEG_TAGS = Object.keys(FOOTFALLS) as LegTag[]
/** Titik siklus gallop saat badan paling meringkuk (melayang). */
const GATHERED = 0.94

/** Ujung jari dari pergelangan: poros telapak saat tumit terangkat. */
const TOE = 0.045

/** Selisih sudut terpendek, -PI..PI. */
export const angleBetween = (from: number, to: number) => euclideanModulo(to - from + Math.PI, Math.PI * 2) - Math.PI

interface Foot {
  tag: LegTag
  /** Posisi pergelangan saat berdiri, relatif ke kucing. */
  home: Vector3
  /** Titik pijak di lantai (koordinat scene). */
  x: number
  z: number
  lift: number
  /** Kemiringan telapak; positif = tumit terangkat. */
  roll: number
  swinging: boolean
  /** Ayunan siklus ini sudah selesai lebih awal. */
  landed: boolean
  swing: number
  from: { x: number; z: number; roll: number }
}

interface Leg {
  upper: Object3D
  lower: Object3D
  paw: Object3D
  joint: Vector3
  /** Panjang dan kemiringan asli paha dan betis. */
  thigh: number
  thighAngle: number
  shin: number
  shinAngle: number
}

const inverse = new Matrix4()
const ankle = new Vector3()
const joint = new Vector3()

/** Sudut di antara sisi a dan b pada segitiga a-b-c. */
const cornerAngle = (a: number, b: number, c: number) => Math.acos(clamp((a * a + b * b - c * c) / (2 * a * b), -1, 1))

/**
 * Gerak kucing: menyusuri jalur, mengatur langkah, dan menekuk kaki.
 * Telapak yang menapak dikunci di lantai, jadi tidak pernah menggeser.
 */
export class CatGait {
  x: number
  z: number
  heading: number
  speed = 0
  yawRate = 0
  /** Selisih arah hadap dengan arah tujuan. */
  turn = 0
  cycle = 0
  /** 0 = jalan, 1 = gallop. */
  gallop = 0
  /** Lengkung punggung: 1 meringkuk, -1 terentang. */
  flex = 0
  /** Jarak telapak yang tidak terjangkau kaki pada frame terakhir; untuk pengujian. */
  reachError = 0
  readonly feet: Foot[]
  private sprinting = false
  private readonly body: Object3D
  private readonly legs: Leg[]

  constructor(nodes: Record<string, Object3D>, start: FloorPoint, heading: number) {
    this.x = start.x
    this.z = start.z
    this.heading = heading
    this.body = nodes.cat_body
    this.legs = LEG_TAGS.map((tag) => {
      const upper = nodes[`cat_leg_${tag}`]
      const lower = nodes[`cat_shin_${tag}`]
      const paw = nodes[`cat_paw_${tag}`]
      const [thigh, shin] = [lower.position, paw.position]
      // Disimpan di node: saat komponen dipasang ulang, sendi sudah bergeser oleh pose terakhir.
      upper.userData.joint ??= upper.position.clone()
      return {
        upper,
        lower,
        paw,
        joint: upper.userData.joint as Vector3,
        thigh: Math.hypot(thigh.y, thigh.z),
        thighAngle: Math.atan2(thigh.z, -thigh.y),
        shin: Math.hypot(shin.y, shin.z),
        shinAngle: Math.atan2(shin.z, -shin.y),
      }
    })
    this.feet = this.legs.map((leg, index) => {
      const home = leg.joint.clone().add(leg.lower.position).add(leg.paw.position)
      const { x, z } = this.toScene(home.x, home.z)
      return {
        tag: LEG_TAGS[index],
        home,
        x,
        z,
        lift: 0,
        roll: 0,
        swinging: false,
        landed: false,
        swing: 0,
        from: { x, z, roll: 0 },
      }
    })
  }

  private toScene(x: number, z: number, heading = this.heading): FloorPoint {
    const [sin, cos] = [Math.sin(heading), Math.cos(heading)]
    return { x: this.x + x * cos + z * sin, z: this.z - x * sin + z * cos }
  }

  /** Maju satu frame. Titik yang sudah dicapai dikeluarkan dari `path`; `onStep` dipanggil saat telapak mendarat. */
  update(delta: number, path: FloorPoint[], onStep?: (tag: LegTag) => void) {
    this.steer(delta, path)
    this.step(delta, onStep)
    this.pose(delta)
  }

  private steer(delta: number, path: FloorPoint[]) {
    const target = path[0]
    let goal = 0
    let direction = this.heading
    this.turn = 0
    if (target) {
      const dx = target.x - this.x
      const dz = target.z - this.z
      const distance = Math.hypot(dx, dz)
      const bearing = Math.atan2(dx, dz)
      let remaining = distance
      for (let index = 1; index < path.length; index++) {
        remaining += Math.hypot(path[index].x - path[index - 1].x, path[index].z - path[index - 1].z)
      }
      this.turn = distance > 0.02 ? angleBetween(this.heading, bearing) : 0
      if (remaining > RUN_FROM) this.sprinting = true
      else if (remaining < RUN_UNTIL) this.sprinting = false

      goal = Math.min(this.sprinting ? RUN_SPEED : WALK_SPEED, Math.sqrt(2 * BRAKING * Math.max(0, remaining - 0.005)))
      const next = path[1]
      if (next) {
        // Mengerem sebelum tikungan tajam.
        const bend = Math.abs(angleBetween(bearing, Math.atan2(next.x - target.x, next.z - target.z)))
        const corner = lerp(RUN_SPEED, WALK_SPEED, Math.min(1, bend / 1.1))
        goal = Math.min(goal, Math.sqrt(corner * corner + 2 * BRAKING * distance))
      }
      // Berputar dulu, baru melaju.
      goal *= Math.max(0, Math.cos(this.turn)) ** 2
      // Dekat titik tujuan, arah gerak dibelokkan supaya tidak meleset.
      direction += this.turn * (1 - smoothstep(distance, 0.05, 0.35))

      const passed = Math.abs(this.turn) > Math.PI / 2
      const arrived = next ? distance < 0.06 || (passed && distance < 0.4) : distance < 0.02 || (passed && distance < 0.06)
      if (arrived) path.shift()
    }

    this.yawRate = damp(this.yawRate, clamp(this.turn * 8, -TURN_SPEED, TURN_SPEED), 14, delta)
    this.heading += this.yawRate * delta
    this.speed += clamp(goal - this.speed, -BRAKING * 1.8 * delta, ACCELERATION * delta)
    this.x += Math.sin(direction) * this.speed * delta
    this.z += Math.cos(direction) * this.speed * delta
  }

  private step(delta: number, onStep?: (tag: LegTag) => void) {
    const { speed } = this
    const trot = smoothstep(speed, WALK_SPEED, 1.2)
    this.gallop = smoothstep(speed, 1.3, 2)
    const run = smoothstep(speed, WALK_SPEED, RUN_SPEED)
    // Langkah memanjang saat cepat, bukan hanya lebih sering.
    const stride = 0.16 + speed * 0.29
    const duty = lerp(0.62, 0.3, run)
    const frequency = speed / stride
    const moving = speed > 0.06
    this.cycle = (this.cycle + frequency * delta) % 1

    const swingingFeet = this.feet.filter((foot) => foot.swinging)
    for (const foot of this.feet) {
      const [walkAt, trotAt, gallopAt] = FOOTFALLS[foot.tag]
      const phase = euclideanModulo(this.cycle - lerp(lerp(walkAt, trotAt, trot), gallopAt, this.gallop), 1)
      const home = this.toScene(foot.home.x, foot.home.z)
      const offset = Math.hypot(foot.x - home.x, foot.z - home.z)
      if (phase < duty) foot.landed = false

      if (!foot.swinging) {
        // Saat diam, hanya satu kaki atau pasangan diagonalnya yang boleh terangkat.
        const canShuffle =
          offset > SHUFFLE_FROM && swingingFeet.every((other) => other.tag[0] !== foot.tag[0] && other.tag[1] !== foot.tag[1])
        const lifts = moving ? phase >= duty && !foot.landed : canShuffle
        if (lifts || offset > MAX_TRAIL) {
          foot.swinging = true
          foot.swing = 0
          foot.from = { x: foot.x, z: foot.z, roll: foot.roll }
          swingingFeet.push(foot)
        }
      }

      if (foot.swinging) {
        const paced = moving && phase >= duty
        const advance = frequency * delta
        const byPhase = paced ? ((1 - foot.swing) * advance) / (1 - phase + advance) : 0
        foot.swing = Math.min(1, foot.swing + Math.max(byPhase, delta / (paced ? 0.4 : SHUFFLE_SECONDS)))
        // Mendarat di tempat badan akan berada, setengah langkah tumpuan di depannya.
        const wait = paced ? (1 - phase) / frequency : (1 - foot.swing) * SHUFFLE_SECONDS
        const ahead = speed * wait + (moving ? (duty * stride) / 2 : 0)
        const heading = this.heading + clamp(this.yawRate * wait, -0.6, 0.6)
        const landing = this.toScene(foot.home.x, foot.home.z, heading)
        landing.x += Math.sin(heading) * ahead
        landing.z += Math.cos(heading) * ahead

        const s = foot.swing
        const ease = s * s * s * (s * (s * 6 - 15) + 10)
        foot.x = lerp(foot.from.x, landing.x, ease)
        foot.z = lerp(foot.from.z, landing.z, ease)
        const lead = (foot.x - home.x) * Math.sin(this.heading) + (foot.z - home.z) * Math.cos(this.heading)
        if (lead > MAX_LEAD) {
          foot.x -= Math.sin(this.heading) * (lead - MAX_LEAD)
          foot.z -= Math.cos(this.heading) * (lead - MAX_LEAD)
        }
        foot.lift = Math.sin(Math.PI * s ** 0.8) * lerp(lerp(0.02, 0.036, Math.min(1, speed / WALK_SPEED)), 0.07, run)
        // Telapak terlipat setelah terangkat, lalu rata sebelum mendarat.
        foot.roll = foot.from.roll * (1 - smoothstep(s, 0, 0.8)) + Math.sin(Math.PI * s) * (1 - s) * lerp(0.9, 1.3, run)
        if (s === 1) {
          foot.swinging = false
          foot.landed = moving && phase >= duty
          foot.lift = 0
          foot.roll = 0
          onStep?.(foot.tag)
        }
      } else {
        // Tumit terangkat saat badan sudah jauh di depan telapak.
        const trail = -((foot.x - home.x) * Math.sin(this.heading) + (foot.z - home.z) * Math.cos(this.heading))
        foot.roll = smoothstep(trail, 0.03, 0.14) * 0.75
      }
    }
  }

  private pose(delta: number) {
    const { body, gallop, cycle, speed } = this
    const walk = Math.min(1, speed / WALK_SPEED) * (1 - gallop)
    const wave = Math.PI * 2
    const arch = Math.cos(wave * (cycle - GATHERED))
    // Rentangan dibatasi: punggung yang terlalu cekung menenggelamkan bintik bulu.
    this.flex = gallop * (arch > 0 ? arch : arch * 0.5)

    body.position.y = damp(
      body.position.y,
      -0.006 - walk * 0.006 - gallop * 0.016 - Math.cos(wave * 2 * cycle) * 0.004 * walk + this.flex * 0.02,
      30,
      delta,
    )
    body.position.x = Math.sin(wave * (cycle - 0.05)) * -0.006 * walk
    // Hidung naik saat kaki belakang mendorong, turun saat kaki depan menapak.
    body.rotation.x = -Math.cos(wave * (cycle - 0.28)) * 0.1 * gallop
    body.rotation.y = Math.sin(wave * cycle) * 0.03 * walk
    // Condong ke dalam tikungan.
    const lean = clamp(-this.yawRate * speed * 0.035, -0.22, 0.22)
    body.rotation.z = damp(body.rotation.z, lean + Math.sin(wave * cycle) * 0.025 * walk, 12, delta)

    body.updateMatrix()
    inverse.copy(body.matrix).invert()
    const [sin, cos] = [Math.sin(this.heading), Math.cos(this.heading)]
    this.reachError = 0
    this.legs.forEach((leg, index) => {
      const foot = this.feet[index]
      const [dx, dz] = [foot.x - this.x, foot.z - this.z]
      // Telapak berputar pada ujung jari: tumit naik dan maju.
      const height = foot.home.y
      ankle.set(
        dx * cos - dz * sin,
        foot.lift + TOE * Math.sin(foot.roll) + height * Math.cos(foot.roll),
        dx * sin + dz * cos + TOE * (1 - Math.cos(foot.roll)) + height * Math.sin(foot.roll),
      )
      ankle.applyMatrix4(inverse)

      // Bahu dan pinggul ikut bergeser ke arah telapak, seperti tulang belikat kucing.
      bendSpine(joint.copy(leg.joint), this.flex)
      joint.z += clamp((ankle.z - foot.home.z) * 0.25, -0.025, 0.025)
      ankle.sub(joint)
      const reach = (leg.thigh + leg.shin) * 0.998
      const excess = ankle.length() - reach
      if (excess > 0) {
        const pull = Math.min(excess, 0.03) / ankle.length()
        joint.addScaledVector(ankle, pull)
        ankle.multiplyScalar(1 - pull)
        this.reachError = Math.max(this.reachError, excess - 0.03)
      }
      leg.upper.position.copy(joint)

      const drop = Math.hypot(ankle.x, ankle.y)
      const length = clamp(Math.hypot(drop, ankle.z), Math.abs(leg.thigh - leg.shin) + 0.01, reach)
      const aim = Math.atan2(ankle.z, drop)
      // Lutut selalu menekuk ke depan.
      const thighAim = aim + cornerAngle(leg.thigh, length, leg.shin)
      const shinAim = aim - cornerAngle(leg.shin, length, leg.thigh)
      const hip = leg.thighAngle - thighAim
      const knee = leg.shinAngle - shinAim - hip
      leg.upper.rotation.set(hip, 0, Math.atan2(ankle.x, -ankle.y), 'ZXY')
      leg.lower.rotation.x = knee
      leg.paw.rotation.x = foot.roll - body.rotation.x - hip - knee
    })
  }
}

const ARCH = 0.95
const SQUEEZE = 0.1

/** Melengkungkan punggung: ujung depan dan belakang turun serta mendekat saat meringkuk. */
export function bendSpine(point: Vector3, flex: number) {
  point.y += flex * ARCH * (0.008 - point.z * point.z)
  point.z *= 1 - flex * SQUEEZE
  return point
}

/** Turunan bendSpine untuk normal permukaan (tidak dinormalkan; shader yang melakukannya). */
export function bendSpineNormal(normal: Vector3, z: number, flex: number) {
  normal.z = (normal.z + 2 * flex * ARCH * z * normal.y) / (1 - flex * SQUEEZE)
  return normal
}
