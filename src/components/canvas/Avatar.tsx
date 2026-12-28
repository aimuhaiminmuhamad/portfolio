import { useFrame } from '@react-three/fiber'
import { MathUtils, type Object3D } from 'three'
import { useLayoutEffect, useRef } from 'react'
import { isTyping } from './deskIdle'

const HANDS = [
  { tag: 'L', side: -1 },
  { tag: 'R', side: 1 },
] as const
const FINGERS = 5
const KEYS_PER_SECOND = 6.5
/** Jari sedikit terangkat saat diam dan turun menyentuh tuts saat menekan (radian). */
const FINGER_REST = 0.2
const FINGER_PRESS = 0.26
/** Menoleh ke kanan, ke arah perangkat di meja dan kamera hero. */
const GLANCE = -1.15

/** Pseudo-acak 0..1 yang sama untuk langkah dan tangan yang sama. */
function noise(step: number, seed: number) {
  const value = Math.sin(step * 127.1 + seed * 311.7) * 43758.5453
  return value - Math.floor(value)
}

interface Rig {
  head: Object3D
  eyes: Object3D
  body: Object3D
  arms: { side: number; forearm: Object3D; hand: Object3D; fingers: Object3D[] }[]
}

/** Avatar mengetik: sendinya adalah objek terpisah dari scripts/build_dev_desk.py. */
export function Avatar({ nodes }: { nodes: Record<string, Object3D> }) {
  const typing = useRef(1)
  const rig = useRef<Rig | null>(null)
  useLayoutEffect(() => {
    rig.current = {
      head: nodes.avatar_head,
      eyes: nodes.avatar_eyes,
      body: nodes.avatar_body,
      arms: HANDS.map(({ tag, side }) => ({
        side,
        forearm: nodes[`avatar_forearm_${tag}`],
        hand: nodes[`avatar_hand_${tag}`],
        fingers: Array.from({ length: FINGERS }, (_, index) => nodes[`avatar_finger_${tag}${index}`]),
      })),
    }
  }, [nodes])

  useFrame(({ clock }, delta) => {
    if (!rig.current) return
    const time = clock.elapsedTime
    const { head, eyes, body, arms } = rig.current
    const active = isTyping(time)
    typing.current = MathUtils.damp(typing.current, active ? 1 : 0, 6, delta)

    arms.forEach(({ side, forearm, hand, fingers }, arm) => {
      const beat = time * KEYS_PER_SECOND + arm * 0.5
      const step = Math.floor(beat)
      const press = Math.sin((beat - step) * Math.PI) * typing.current
      const pressed = Math.floor(noise(step, arm) * FINGERS)
      fingers.forEach((finger, index) => {
        const target = FINGER_REST - (index === pressed ? press * FINGER_PRESS : 0)
        finger.rotation.x = MathUtils.damp(finger.rotation.x, target, 30, delta)
      })
      // Tangan bergeser menyusuri baris tuts.
      const reach = (noise(Math.floor(beat / 4), arm + 7) - 0.5) * 0.11 * typing.current
      forearm.rotation.y = MathUtils.damp(forearm.rotation.y, reach, 5, delta)
      hand.rotation.y = MathUtils.damp(hand.rotation.y, -reach * 0.6 + side * 0.08, 5, delta)
      hand.rotation.x = MathUtils.damp(hand.rotation.x, press * -0.03, 20, delta)
    })

    const breath = Math.sin(time * 1.6)
    body.scale.set(1, 1 + breath * 0.003, 1 + breath * 0.008)
    // Saat mengetik mata berpindah antara monitor dan keyboard, lalu menoleh saat jeda.
    const yaw = active ? Math.sin(time * 0.55) * 0.2 : GLANCE
    const pitch = active ? -0.04 + Math.sin(time * 0.8) * 0.09 : 0.02
    head.rotation.y = MathUtils.damp(head.rotation.y, yaw, 4.5, delta)
    head.rotation.x = MathUtils.damp(head.rotation.x, pitch, 4, delta)
    head.rotation.z = Math.sin(time * 1.1) * 0.025
    eyes.scale.y = time % 3.7 < 0.13 ? 0.08 : 1
  })

  return (
    <>
      <primitive object={nodes.static_chair} />
      <primitive object={nodes.avatar_body} />
      <primitive object={nodes.avatar_head} />
      {HANDS.map(({ tag }) => (
        <primitive key={tag} object={nodes[`avatar_forearm_${tag}`]} />
      ))}
    </>
  )
}
