/**
 * Area layar yang tidak tertutup HUD, dipakai CameraRig untuk menggeser dan melonggarkan
 * bingkai kamera. Media query dan ukurannya harus sama dengan varian `wide` dan `full`
 * di index.css serta kelas di GameHud dan PortfolioPanel.
 */
interface Framing {
  /** Pergeseran gambar dalam piksel (argumen x/y untuk camera.setViewOffset). */
  offsetX: number
  offsetY: number
  /** Pengali tan(fov / 2); 1 berarti FOV asli dari waypoints.ts. */
  zoomOut: number
}

const MAX_ZOOM_OUT = 2.2

export function getFraming(width: number, height: number, isHero: boolean): Framing {
  // Media query CSS menghitung lebar termasuk scrollbar, jadi breakpoint memakai ukuran window.
  const { innerWidth, innerHeight } = window
  const landscape = innerWidth >= innerHeight
  const isFull = landscape && innerWidth >= 1280 && innerHeight >= 700
  const isWide = landscape && innerWidth >= 640

  let left = 0
  let right = width
  let top = 0
  let bottom = height
  if (isWide) {
    if (!isHero) {
      left = isFull ? 272 : 68
      right = width - (isFull ? 384 : 332)
    }
  } else {
    top = isHero ? 190 : 124
    if (!isHero) bottom = height * 0.58 - 12
  }

  // Lebar dan tinggi objek pada FOV asli, relatif terhadap tinggi layar.
  const [contentWidth, contentHeight] = isHero ? [1.1, 0.7] : [1.05, 0.6]
  const zoomOut = Math.max(
    1,
    (contentWidth * height) / Math.max(1, right - left),
    (contentHeight * height) / Math.max(1, bottom - top),
  )
  return {
    offsetX: (width - left - right) / 2,
    offsetY: (height - top - bottom) / 2,
    zoomOut: Math.min(zoomOut, MAX_ZOOM_OUT),
  }
}
