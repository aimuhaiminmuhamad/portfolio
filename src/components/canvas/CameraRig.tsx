import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import Lenis from 'lenis'
import { useEffect, useRef } from 'react'
import { CatmullRomCurve3, MathUtils, PerspectiveCamera, Vector3 } from 'three'
import { playSound } from '../../audio/sound'
import {
  CAMERA_WAYPOINTS,
  MAX_SCROLL_OFFSET,
  TIMELINE_STOPS,
  type NodeId,
} from '../../data/waypoints'
import { useSceneStore } from '../../store/useSceneStore'
import { getFraming } from '../../utils/safeArea'
import { cameraFocus, cameraMotion } from './cameraFocus'

const NODES = (Object.keys(CAMERA_WAYPOINTS) as NodeId[]).filter((node) => node !== 'timeline')
/** Semua perhentian kamera, dari meja sampai kontak. */
const WAYPOINTS = [...NODES.map((node) => CAMERA_WAYPOINTS[node]), ...TIMELINE_STOPS].sort(
  (a, b) => a.scrollOffset - b.scrollOffset,
)
const POSITION_CURVE = new CatmullRomCurve3(WAYPOINTS.map((w) => new Vector3(...w.position)))
const TARGET_CURVE = new CatmullRomCurve3(WAYPOINTS.map((w) => new Vector3(...w.target)))

/** Node dianggap aktif saat scroll berada dalam jarak ini dari waypoint-nya (jarak antar-node 0.1). */
const FOCUS_RANGE = 0.035
/** Panel muncul setelah transisi langsung mencapai 80%. */
const PANEL_REVEAL = 0.8
/** Jarak scroll dari sebuah tonggak yang dianggap tepat di sana (jarak antar-tonggak 0.08). */
const STOP_RANGE = 0.012
const PARALLAX_X = 0.25
const PARALLAX_Y = 0.15
/** Goyangan kamera genggam, sebanding dengan jarak ke objek. */
const HANDHELD = 0.0035
/** Di atas kecepatan ini (meter per detik) kamera dianggap sedang berpindah. */
const MOVING_SPEED = 0.12

/** Node di posisi scroll ini. Timeline aktif terus sejak tonggak pertama sampai mendekati kontak. */
function findNode(progress: number): NodeId | null {
  if (progress >= CAMERA_WAYPOINTS.contact.scrollOffset - FOCUS_RANGE) return 'contact'
  if (progress >= CAMERA_WAYPOINTS.timeline.scrollOffset - FOCUS_RANGE) return 'timeline'
  return (
    NODES.find((id) => Math.abs(CAMERA_WAYPOINTS[id].scrollOffset - progress) <= FOCUS_RANGE) ??
    null
  )
}

function nearestMilestone(progress: number) {
  const distances = TIMELINE_STOPS.map((stop) => Math.abs(stop.scrollOffset - progress))
  return distances.indexOf(Math.min(...distances))
}

interface Pose {
  position: Vector3
  target: Vector3
  fov: number
}

/** Memetakan scroll progress ke kurva, sehingga kamera tepat di waypoint pada scrollOffset-nya. */
function samplePath(progress: number, pose: Pose) {
  const next = WAYPOINTS.findIndex((w, index) => index > 0 && progress <= w.scrollOffset)
  const end = next === -1 ? WAYPOINTS.length - 1 : next
  const from = WAYPOINTS[end - 1]
  const to = WAYPOINTS[end]
  const local = MathUtils.clamp(
    (progress - from.scrollOffset) / (to.scrollOffset - from.scrollOffset),
    0,
    1,
  )
  const t = (end - 1 + local) / (WAYPOINTS.length - 1)
  POSITION_CURVE.getPoint(t, pose.position)
  TARGET_CURVE.getPoint(t, pose.target)
  pose.fov = MathUtils.lerp(from.fov, to.fov, local)
}

export function CameraRig() {
  /** Pose tanpa parallax; titik awal setiap tween. */
  const pose = useRef<Pose>({
    position: new Vector3(...CAMERA_WAYPOINTS.hero.position),
    target: new Vector3(...CAMERA_WAYPOINTS.hero.target),
    fov: CAMERA_WAYPOINTS.hero.fov,
  })
  const lastPosition = useRef(new Vector3(...CAMERA_WAYPOINTS.hero.position))
  const scrollProgress = useRef(0)
  const smoothProgress = useRef(0)
  /** Tonggak yang tepat di depan kamera; -1 jika di antara tonggak. */
  const currentStop = useRef(-1)
  const parallax = useRef({ pointerX: 0, pointerY: 0, x: 0, y: 0, enabled: true })

  /** Pergeseran dan pelonggaran bingkai agar objek tidak tertutup HUD. */
  const framing = useRef<{ x: number; y: number; zoomOut: number } | null>(null)

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    parallax.current.enabled = !reducedMotion
    const lenis = new Lenis({ autoRaf: true })
    let tween: gsap.core.Tween | undefined

    const syncFromScroll = () => {
      const state = useSceneStore.getState()
      if (state.isTransitioning || lenis.limit <= 0) return
      const progress = MathUtils.clamp(lenis.scroll / lenis.limit, 0, 1) * MAX_SCROLL_OFFSET
      scrollProgress.current = progress
      const node = findNode(progress)
      if (node === 'timeline') {
        const milestone = nearestMilestone(progress)
        if (milestone !== state.activeMilestone) state.setActiveMilestone(milestone)
      }
      if (node && node !== state.activeNode) state.setActiveNode(node)
      if (node !== state.focusedNode) state.setFocusedNode(node)
    }

    const jumpTo = (progress: number) => {
      lenis.resize()
      lenis.scrollTo((progress / MAX_SCROLL_OFFSET) * lenis.limit, { immediate: true, force: true })
      scrollProgress.current = progress
      smoothProgress.current = progress
    }

    const flyTo = (node: NodeId, milestone: number) => {
      const waypoint = node === 'timeline' ? TIMELINE_STOPS[milestone] : CAMERA_WAYPOINTS[node]
      const current = pose.current
      const fromPosition = current.position.clone()
      const fromTarget = current.target.clone()
      const fromFov = current.fov
      const toPosition = new Vector3(...waypoint.position)
      const toTarget = new Vector3(...waypoint.target)
      // Penerbangan jauh sedikit melengkung ke atas agar tidak menembus avatar.
      const lift = Math.min(0.6, Math.hypot(toPosition.x - fromPosition.x, toPosition.z - fromPosition.z) * 0.3)
      const state = { t: 0 }

      lenis.stop()
      tween = gsap.to(state, {
        t: 1,
        duration: reducedMotion ? 0.01 : waypoint.duration,
        ease: 'power3.inOut',
        onUpdate: () => {
          current.position.lerpVectors(fromPosition, toPosition, state.t)
          current.position.y += Math.sin(Math.PI * state.t) * lift
          current.target.lerpVectors(fromTarget, toTarget, state.t)
          current.fov = MathUtils.lerp(fromFov, waypoint.fov, state.t)
          const { focusedNode, setFocusedNode } = useSceneStore.getState()
          if (focusedNode !== node && (tween?.progress() ?? 0) >= PANEL_REVEAL) setFocusedNode(node)
        },
        onComplete: () => {
          tween = undefined
          lenis.start()
          jumpTo(waypoint.scrollOffset)
          useSceneStore.getState().setIsTransitioning(false)
        },
      })
    }

    // Lebar saja: pada mobile, address bar mengubah tinggi viewport saat user sedang scroll.
    let width = window.innerWidth
    const handleResize = () => {
      if (window.innerWidth === width) return
      width = window.innerWidth
      if (!useSceneStore.getState().isTransitioning) jumpTo(scrollProgress.current)
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      parallax.current.pointerX = (event.clientX / window.innerWidth) * 2 - 1
      parallax.current.pointerY = 1 - (event.clientY / window.innerHeight) * 2
    }

    const unsubscribeScroll = lenis.on('scroll', syncFromScroll)
    const unsubscribeStore = useSceneStore.subscribe((state, previous) => {
      if (state.isTransitioning && !previous.isTransitioning) {
        flyTo(state.activeNode, state.activeMilestone)
      }
    })
    window.addEventListener('resize', handleResize)
    window.addEventListener('pointermove', handlePointerMove)
    syncFromScroll()
    smoothProgress.current = scrollProgress.current
    // Menu HUD bisa diklik sebelum scene selesai dimuat; jalankan perjalanan yang tertunda.
    const { activeNode, activeMilestone, isTransitioning } = useSceneStore.getState()
    if (isTransitioning) flyTo(activeNode, activeMilestone)

    return () => {
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('pointermove', handlePointerMove)
      unsubscribeStore()
      unsubscribeScroll()
      if (tween) {
        tween.kill()
        useSceneStore.getState().setIsTransitioning(false)
      }
      lenis.destroy()
    }
  }, [])

  useFrame(({ camera, size, clock }, delta) => {
    const { activeNode, isTransitioning } = useSceneStore.getState()
    const current = pose.current

    if (!isTransitioning) {
      smoothProgress.current = MathUtils.damp(
        smoothProgress.current,
        scrollProgress.current,
        8,
        delta,
      )
      samplePath(smoothProgress.current, current)
      const stop = TIMELINE_STOPS.findIndex(
        ({ scrollOffset }) => Math.abs(scrollOffset - smoothProgress.current) < STOP_RANGE,
      )
      if (stop !== currentStop.current) {
        currentStop.current = stop
        // Nada naik sedikit di tiap tonggak.
        if (stop >= 0) void playSound('timeline', { rate: 0.9 + stop * 0.05 })
      }
    }

    const offset = parallax.current
    const strength = offset.enabled && activeNode === 'hero' && !isTransitioning ? 1 : 0
    offset.x = MathUtils.damp(offset.x, offset.pointerX * PARALLAX_X * strength, 4, delta)
    offset.y = MathUtils.damp(offset.y, offset.pointerY * PARALLAX_Y * strength, 4, delta)

    const traveled = lastPosition.current.distanceTo(current.position) + cameraFocus.distanceTo(current.target)
    cameraMotion.moving = traveled > MOVING_SPEED * delta
    lastPosition.current.copy(current.position)
    cameraFocus.copy(current.target)
    camera.position.copy(current.position)
    camera.lookAt(current.target)
    const time = clock.elapsedTime
    const sway = offset.enabled ? HANDHELD * current.position.distanceTo(current.target) : 0
    camera.translateX(offset.x + (Math.sin(time * 0.61) + Math.sin(time * 1.37 + 1.3) * 0.5) * sway)
    camera.translateY(offset.y + (Math.sin(time * 0.83 + 2.1) + Math.sin(time * 1.71) * 0.4) * sway)
    camera.lookAt(current.target)

    if (!(camera instanceof PerspectiveCamera)) return
    const goal = getFraming(size.width, size.height, activeNode === 'hero')
    const frame = (framing.current ??= { x: goal.offsetX, y: goal.offsetY, zoomOut: goal.zoomOut })
    frame.x = MathUtils.damp(frame.x, goal.offsetX, 5, delta)
    frame.y = MathUtils.damp(frame.y, goal.offsetY, 5, delta)
    frame.zoomOut = MathUtils.damp(frame.zoomOut, goal.zoomOut, 5, delta)
    const halfFov = MathUtils.degToRad(current.fov / 2)
    camera.fov = MathUtils.radToDeg(2 * Math.atan(Math.tan(halfFov) * frame.zoomOut))
    camera.setViewOffset(size.width, size.height, frame.x, frame.y, size.width, size.height)
  })

  return null
}
