import { useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  Data3DTexture,
  DataUtils,
  HalfFloatType,
  LinearFilter,
  RGBAFormat,
  type Scene,
  type Texture,
  type WebGLRenderer,
} from 'three'
import { LightProbeGridWebGL } from 'three/addons/lighting/LightProbeGridWebGL.js'
import { GI_GRID } from '../../data/lighting'

/**
 * Cahaya pantul (GI) yang sudah dihitung sebelumnya, jadi pengunjung hanya mengunduh file kecil.
 *
 * Hitung ulang setelah mengubah cahaya, warna, atau perabot: jalankan `npm run dev`, buka
 * http://localhost:5173/?bakegi di browser, lalu pindahkan gi_probes.bin yang terunduh ke public/models/.
 */
const GI_URL = '/models/gi_probes.bin'
const BOUNCES = 3
const [NX, NY, NZ] = GI_GRID.probes
/** Tujuh sub-volume koefisien SH, masing-masing dengan satu irisan penyangga di tiap ujung. */
const DEPTH = 7 * (NZ + 2)
const VALUES = NX * NY * DEPTH * 4

function createTexture(data: Uint16Array<ArrayBuffer>) {
  const texture = new Data3DTexture(data, NX, NY, DEPTH)
  texture.format = RGBAFormat
  texture.type = HalfFloatType
  texture.minFilter = texture.magFilter = LinearFilter
  texture.needsUpdate = true
  return texture
}

function readAtlas(renderer: WebGLRenderer, texture: Texture) {
  const gl = renderer.getContext() as WebGL2RenderingContext
  const { __webglTexture } = renderer.properties.get(texture) as { __webglTexture: WebGLTexture }
  const pixels = new Float32Array(VALUES)
  const framebuffer = gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
  for (let layer = 0; layer < DEPTH; layer++) {
    gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, __webglTexture, 0, layer)
    const start = layer * NX * NY * 4
    gl.readPixels(0, 0, NX, NY, gl.RGBA, gl.FLOAT, pixels.subarray(start, start + NX * NY * 4))
  }
  gl.deleteFramebuffer(framebuffer)
  renderer.resetState()
  return Uint16Array.from(pixels, (value) => DataUtils.toHalfFloat(value))
}

function bake(renderer: WebGLRenderer, scene: Scene, grid: LightProbeGridWebGL) {
  grid.bake(renderer, scene, { cubemapSize: 16, near: 0.03, far: 40, bounces: BOUNCES })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([readAtlas(renderer, grid.texture!)]))
  link.download = 'gi_probes.bin'
  link.click()
}

export function GlobalIllumination() {
  const renderer = useThree((state) => state.gl)
  const scene = useThree((state) => state.scene)
  const invalidate = useThree((state) => state.invalidate)
  const live = useRef<LightProbeGridWebGL>(null)
  const grid = useMemo(() => {
    const result = new LightProbeGridWebGL(...GI_GRID.size, ...GI_GRID.probes)
    result.position.set(...GI_GRID.center)
    result.updateBoundingBox()
    result.intensity = GI_GRID.intensity
    return result
  }, [])

  useEffect(() => {
    if (import.meta.env.DEV && new URLSearchParams(location.search).has('bakegi')) {
      // Beri waktu tekstur sertifikat dan shader selesai dimuat.
      const timer = setTimeout(() => bake(renderer, scene, grid), 4000)
      return () => clearTimeout(timer)
    }
    const controller = new AbortController()
    let loaded: Data3DTexture | undefined
    const load = async () => {
      const response = await fetch(GI_URL, { signal: controller.signal })
      const buffer = await response.arrayBuffer()
      if (!response.ok || buffer.byteLength !== VALUES * 2) {
        console.warn('gi_probes.bin tidak cocok dengan GI_GRID; cahaya pantul dimatikan.')
        return
      }
      loaded = createTexture(new Uint16Array(buffer))
      if (live.current) live.current.texture = loaded
      invalidate()
    }
    load().catch((error: unknown) => {
      if (!controller.signal.aborted) console.warn('Cahaya pantul gagal dimuat', error)
    })
    return () => {
      controller.abort()
      loaded?.dispose()
    }
  }, [grid, invalidate, renderer, scene])

  return <primitive ref={live} object={grid} />
}
