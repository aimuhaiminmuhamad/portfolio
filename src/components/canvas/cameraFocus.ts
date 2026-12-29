import { Vector3 } from 'three'
import { CAMERA_WAYPOINTS } from '../../data/waypoints'

/** Titik yang sedang dilihat kamera. Ditulis CameraRig tiap frame, dibaca Effects untuk fokus DoF. */
export const cameraFocus = new Vector3(...CAMERA_WAYPOINTS.hero.target)

/** Benar selama kamera berpindah (scroll atau terbang). Pekerjaan berat dijeda agar gerakannya mulus. */
export const cameraMotion = { moving: false }
