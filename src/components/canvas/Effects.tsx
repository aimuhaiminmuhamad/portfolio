import { useFrame } from '@react-three/fiber'
import {
  Bloom,
  DepthOfField,
  EffectComposer,
  N8AO,
  Outline,
  ToneMapping,
  Vignette,
} from '@react-three/postprocessing'
import { ToneMappingMode, type DepthOfFieldEffect } from 'postprocessing'
import { useEffect, useRef } from 'react'
import { MathUtils } from 'three'
import { useSceneStore } from '../../store/useSceneStore'
import { cameraFocus, cameraMotion } from './cameraFocus'
import { SunShafts } from './SunShafts'

const HERO_BOKEH = 1.2
const FOCUS_BOKEH = 4
const AO_INTENSITY = 2.6

/** Bagian N8AOPostPass yang dipakai; paket n8ao tidak menyertakan tipe. */
interface AoPass {
  enabled: boolean
  configuration: { intensity: number }
}

/** 1 saat kamera diam, memudar ke 0 saat bergerak; di 0 efeknya tidak dihitung sama sekali. */
function fadeWithMotion(value: number, delta: number) {
  const next = MathUtils.damp(value, cameraMotion.moving ? 0 : 1, cameraMotion.moving ? 14 : 5, delta)
  return next < 0.02 && cameraMotion.moving ? 0 : next
}

/** Bayangan lembut di celah dan pertemuan benda. */
function ContactShade() {
  const pass = useRef<AoPass>(null)
  const strength = useRef(1)

  useFrame((_, delta) => {
    if (!pass.current) return
    strength.current = fadeWithMotion(strength.current, delta)
    pass.current.enabled = strength.current > 0
    pass.current.configuration.intensity = AO_INTENSITY * strength.current
  })

  return <N8AO ref={pass} halfRes quality="performance" aoRadius={0.35} distanceFalloff={0.6} intensity={AO_INTENSITY} />
}

/** Depth of Field yang menguat saat kamera mendekati perangkat dan tipis di hero. */
function FocusBlur() {
  const effect = useRef<DepthOfFieldEffect>(null)
  const strength = useRef(1)

  useEffect(() => {
    const target = effect.current
    if (!target) return
    // Blur dihitung di update(); lewati selama hasilnya tidak terlihat.
    const update = target.update.bind(target)
    target.update = (...args) => {
      if (strength.current > 0) update(...args)
    }
  }, [])

  useFrame(({ camera }, delta) => {
    if (!effect.current) return
    strength.current = fadeWithMotion(strength.current, delta)
    effect.current.blendMode.opacity.value = strength.current
    const { activeNode } = useSceneStore.getState()
    const distance = camera.position.distanceTo(cameraFocus)
    const material = effect.current.cocMaterial
    material.focusDistance = MathUtils.damp(material.focusDistance, distance, 6, delta)
    material.focusRange = Math.max(0.4, distance * (activeNode === 'hero' ? 0.7 : 0.32))
    effect.current.bokehScale = MathUtils.damp(
      effect.current.bokehScale,
      activeNode === 'hero' ? HERO_BOKEH : FOCUS_BOKEH,
      4,
      delta,
    )
  })

  return <DepthOfField ref={effect} focusDistance={7} focusRange={7} bokehScale={0} resolutionScale={0.4} />
}

export function Effects({ highQuality }: { highQuality: boolean }) {
  return (
    <EffectComposer
      // Susunan pass dibangun ulang saat kualitas berubah.
      key={String(highQuality)}
      multisampling={2}
      autoClear={false}
    >
      {highQuality ? <ContactShade /> : <></>}
      {highQuality ? <FocusBlur /> : <></>}
      <SunShafts steps={highQuality ? 28 : 14} />
      {/* Ambang 1: hanya emissive HDR (intensity > 1) yang berpendar. */}
      <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.1} intensity={0.7} />
      <Outline blur edgeStrength={5} visibleEdgeColor={0x22d3ee} hiddenEdgeColor={0x0e4a5c} />
      <Vignette offset={0.25} darkness={0.45} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  )
}
