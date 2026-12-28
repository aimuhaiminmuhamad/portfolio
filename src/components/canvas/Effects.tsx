import { useFrame } from '@react-three/fiber'
import {
  Bloom,
  DepthOfField,
  EffectComposer,
  Outline,
  ToneMapping,
  Vignette,
} from '@react-three/postprocessing'
import { ToneMappingMode, type DepthOfFieldEffect } from 'postprocessing'
import { useRef } from 'react'
import { MathUtils } from 'three'
import { useSceneStore } from '../../store/useSceneStore'
import { cameraFocus } from './cameraFocus'

const FOCUS_BOKEH = 2.5

/** Depth of Field yang menguat saat kamera mendekati perangkat dan hilang di hero. */
function FocusBlur() {
  const effect = useRef<DepthOfFieldEffect>(null)

  useFrame(({ camera }, delta) => {
    if (!effect.current) return
    const { activeNode } = useSceneStore.getState()
    const distance = camera.position.distanceTo(cameraFocus)
    const material = effect.current.cocMaterial
    material.focusDistance = MathUtils.damp(material.focusDistance, distance, 6, delta)
    material.focusRange = Math.max(1.2, distance)
    effect.current.bokehScale = MathUtils.damp(
      effect.current.bokehScale,
      activeNode === 'hero' ? 0 : FOCUS_BOKEH,
      4,
      delta,
    )
  })

  return <DepthOfField ref={effect} focusDistance={7} focusRange={7} bokehScale={0} />
}

export function Effects({ highQuality }: { highQuality: boolean }) {
  return (
    <EffectComposer
      // Susunan pass dibangun ulang saat kualitas berubah.
      key={String(highQuality)}
      multisampling={highQuality ? 4 : 2}
      autoClear={false}
    >
      {highQuality ? <FocusBlur /> : <></>}
      {/* Ambang 1: hanya emissive HDR (intensity > 1) yang berpendar. */}
      <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.1} intensity={0.7} />
      <Outline blur edgeStrength={5} visibleEdgeColor={0x22d3ee} hiddenEdgeColor={0x0e4a5c} />
      <Vignette offset={0.25} darkness={0.45} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  )
}
