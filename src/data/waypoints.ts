import { CAREER_STOPS } from './timeline';

export type Vec3 = [x: number, y: number, z: number];

export type NodeId =
  | 'hero'
  | 'kinect'
  | 'leap_motion'
  | 'arduino'
  | 'interactive_table'
  | 'desktop'
  | 'mobile'
  | 'vr'
  | 'hololens'
  | 'holo_cube'
  | 'interactive_wall'
  | 'certificates'
  | 'timeline'
  | 'contact';

/** Node yang memiliki daftar proyek (semua kecuali hero, certificates, timeline, dan contact). */
export type DeviceId = Exclude<NodeId, 'hero' | 'certificates' | 'timeline' | 'contact'>;

export interface CameraWaypoint {
  position: Vec3;
  /** Titik lookAt kamera. */
  target: Vec3;
  fov: number;
  /** Posisi pada scroll progress: 0.0 - 1.1 untuk meja, di atas 1.1 untuk timeline dan kontak. */
  scrollOffset: number;
  /** Durasi tween GSAP dalam detik. */
  duration: number;
}

/** Timeline di dinding kiri: tiap tonggak bergeser sejauh ini dari tonggak sebelumnya. */
const TIMELINE_SPACING_X = -1.5;
const TIMELINE_SCROLL_STEP = 0.08;

const TIMELINE_START: CameraWaypoint = {
  position: [-4.55, 1.8, 1.4],
  target: [-4.8, 1.7, -1.0],
  fov: 38,
  scrollOffset: 1.2,
  duration: 1.5,
};

/** Satu perhentian kamera untuk setiap CAREER_STOPS di timeline.ts. */
export const TIMELINE_STOPS: CameraWaypoint[] = CAREER_STOPS.map((_, index) => {
  const { position, target, scrollOffset } = TIMELINE_START;
  const shift = index * TIMELINE_SPACING_X;
  return {
    ...TIMELINE_START,
    position: [position[0] + shift, position[1], position[2]],
    target: [target[0] + shift, target[1], target[2]],
    scrollOffset: scrollOffset + index * TIMELINE_SCROLL_STEP,
  };
});

/** Lebar amplop neon di dinding; rel timeline berakhir di sisi kanannya. */
export const CONTACT_ENVELOPE_WIDTH = 0.9;
const CONTACT_SHIFT_X = -1.9;
const LAST_STOP = TIMELINE_STOPS[TIMELINE_STOPS.length - 1];

/** Perhentian terakhir: formulir kontak, satu langkah setelah ujung timeline. */
const CONTACT: CameraWaypoint = {
  ...LAST_STOP,
  position: [LAST_STOP.position[0] + CONTACT_SHIFT_X, LAST_STOP.position[1], LAST_STOP.position[2]],
  target: [LAST_STOP.target[0] + CONTACT_SHIFT_X, LAST_STOP.target[1], LAST_STOP.target[2]],
  scrollOffset: LAST_STOP.scrollOffset + 0.12,
};

/** Progress di ujung bawah halaman. */
export const MAX_SCROLL_OFFSET = CONTACT.scrollOffset;

export const CAMERA_WAYPOINTS: Record<NodeId, CameraWaypoint> = {
  hero: {
    position: [5.0, 3.2, 7.6],
    target: [1.2, 1.0, -0.2],
    fov: 45,
    scrollOffset: 0.0,
    duration: 1.5,
  },
  kinect: {
    position: [0.3, 1.9, 1.2],
    target: [0.0, 1.65, -0.8],
    fov: 38,
    scrollOffset: 0.1,
    duration: 1.3,
  },
  leap_motion: {
    position: [-0.8, 1.25, 0.9],
    target: [-0.5, 0.78, 0.2],
    fov: 35,
    scrollOffset: 0.2,
    duration: 1.2,
  },
  arduino: {
    position: [-1.4, 1.3, 0.7],
    target: [-1.1, 0.8, 0.0],
    fov: 35,
    scrollOffset: 0.3,
    duration: 1.2,
  },
  interactive_table: {
    position: [1.75, 2.2, 2.9],
    target: [1.75, 0.82, 1.7],
    fov: 40,
    scrollOffset: 0.4,
    duration: 1.3,
  },
  desktop: {
    // Dari balik bahu avatar, agar kepalanya tidak menutupi monitor.
    position: [0.75, 1.65, 1.55],
    target: [0.0, 1.25, -0.6],
    fov: 42,
    scrollOffset: 0.5,
    duration: 1.3,
  },
  mobile: {
    position: [1.3, 1.2, 1.1],
    target: [0.95, 0.95, -0.1],
    fov: 35,
    scrollOffset: 0.6,
    duration: 1.2,
  },
  vr: {
    position: [2.1, 1.35, 1.3],
    target: [1.45, 0.93, 0.0],
    fov: 26,
    scrollOffset: 0.7,
    duration: 1.4,
  },
  hololens: {
    position: [2.55, 1.3, 1.15],
    target: [2.05, 0.93, 0.0],
    fov: 24,
    scrollOffset: 0.8,
    duration: 1.2,
  },
  holo_cube: {
    position: [3.5, 1.38, 1.6],
    target: [2.95, 1.0, -0.15],
    fov: 30,
    scrollOffset: 0.9,
    duration: 1.3,
  },
  interactive_wall: {
    position: [4.3, 1.65, 2.35],
    target: [4.7, 1.55, -1.1],
    fov: 42,
    scrollOffset: 1.0,
    duration: 1.4,
  },
  certificates: {
    position: [-1.6, 2.1, 1.6],
    target: [-1.6, 1.85, -1.1],
    fov: 36,
    scrollOffset: 1.1,
    duration: 1.4,
  },
  timeline: TIMELINE_START,
  contact: CONTACT,
};
