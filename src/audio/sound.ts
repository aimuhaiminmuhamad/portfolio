import { useSceneStore } from '../store/useSceneStore';
import { useSoundStore } from '../store/useSoundStore';

/** Volume tiap efek; berkasnya di public/audio/ (sumber dan lisensi di CREDITS.txt). */
const VOLUMES = {
  click: 0.5,
  select: 0.28,
  timeline: 0.5,
  pulse: 0.4,
  send: 0.45,
  success: 0.4,
  error: 0.35,
  'step-1': 1.4,
  'step-2': 1.4,
  'meow-1': 0.5,
  'meow-2': 0.5,
  'meow-3': 0.5,
};
export type SoundName = keyof typeof VOLUMES;

const MUSIC_URL = '/audio/bgm.mp3';
const MUSIC_VOLUME = 0.3;
/** Detik untuk musik meredup dan muncul kembali. */
const MUSIC_FADE = 0.8;
/** Efek yang baru selesai dimuat setelah selama ini sudah tidak relevan. */
const LATE_MS = 500;

let context: AudioContext | null = null;
let effects: GainNode;
let musicGain: GainNode;
let music: HTMLAudioElement;
let pauseTimer: number | undefined;
const buffers = new Map<SoundName, Promise<AudioBuffer | null>>();

async function loadBuffer(audio: AudioContext, name: SoundName) {
  try {
    const response = await fetch(`/audio/${name}.mp3`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await audio.decodeAudioData(await response.arrayBuffer());
  } catch (error) {
    console.warn(`Sound "${name}" failed to load`, error);
    return null;
  }
}

function createContext() {
  const audio = new AudioContext();
  effects = audio.createGain();
  effects.connect(audio.destination);
  // Lewat GainNode, karena iOS mengabaikan HTMLAudioElement.volume.
  musicGain = audio.createGain();
  musicGain.gain.value = 0;
  musicGain.connect(audio.destination);
  music = new Audio(MUSIC_URL);
  music.loop = true;
  audio.createMediaElementSource(music).connect(musicGain);
  for (const name of Object.keys(VOLUMES) as SoundName[]) buffers.set(name, loadBuffer(audio, name));
  return audio;
}

interface PlayOptions {
  volume?: number;
  /** Kecepatan putar; di atas 1 nadanya naik. */
  rate?: number;
  /** -1 kiri sampai 1 kanan. */
  pan?: number;
}

/** Memutar efek suara. Diam jika suara dimatikan atau pengunjung belum berinteraksi. */
export async function playSound(name: SoundName, { volume = 1, rate = 1, pan = 0 }: PlayOptions = {}) {
  const audio = context;
  if (!audio || !useSoundStore.getState().enabled || document.hidden) return;
  const requested = performance.now();
  const buffer = await buffers.get(name);
  if (!buffer || performance.now() - requested > LATE_MS) return;
  const source = audio.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = rate;
  const gain = audio.createGain();
  gain.gain.value = VOLUMES[name] * volume;
  const panner = audio.createStereoPanner();
  panner.pan.value = Math.min(1, Math.max(-1, pan));
  source.connect(gain).connect(panner).connect(effects);
  source.start();
}

/** Musik berhenti saat suara dimatikan, tab tersembunyi, atau modal proyek (video) terbuka. */
function updateMusic() {
  if (!context) return;
  const { enabled } = useSoundStore.getState();
  const audible = enabled && !document.hidden && useSceneStore.getState().selectedProject === null;
  const now = context.currentTime;
  musicGain.gain.cancelScheduledValues(now);
  musicGain.gain.setTargetAtTime(audible ? MUSIC_VOLUME : 0, now, MUSIC_FADE / 3);
  window.clearTimeout(pauseTimer);
  if (audible) {
    // Ditolak jika browser belum mengizinkan suara; dicoba lagi pada interaksi berikutnya.
    music.play().catch(() => {});
  } else {
    pauseTimer = window.setTimeout(() => music.pause(), MUSIC_FADE * 1000);
  }
}

/** Browser hanya mengizinkan suara setelah klik, sentuhan, atau tombol keyboard. */
function unlock() {
  if (!useSoundStore.getState().enabled) return;
  if (context?.state === 'running' && !music.paused) return;
  context ??= createContext();
  if (context.state !== 'running') void context.resume();
  updateMusic();
}

function handleClick(event: MouseEvent) {
  if (!(event.target instanceof Element)) return;
  const control = event.target.closest('button, a, select');
  if (!control) return;
  void playSound(control.matches('[type="submit"]') ? 'send' : 'click');
}

const UNLOCK_EVENTS = ['pointerdown', 'pointerup', 'keydown'] as const;

/** Menghubungkan suara ke interaksi halaman; mengembalikan fungsi pelepas. */
export function connectSound() {
  // Fase capture: suara sudah siap sebelum klik diproses komponen.
  for (const type of UNLOCK_EVENTS) window.addEventListener(type, unlock, true);
  window.addEventListener('click', handleClick, true);
  document.addEventListener('visibilitychange', updateMusic);
  const unsubscribeSound = useSoundStore.subscribe(({ enabled }) => (enabled ? unlock() : updateMusic()));
  const unsubscribeScene = useSceneStore.subscribe((state, previous) => {
    if (state.selectedProject !== previous.selectedProject) updateMusic();
    // Timeline punya suara sendiri di tiap perhentian (CameraRig).
    const { focusedNode } = state;
    if (focusedNode === previous.focusedNode) return;
    if (focusedNode && focusedNode !== 'hero' && focusedNode !== 'timeline') void playSound('select');
  });
  return () => {
    for (const type of UNLOCK_EVENTS) window.removeEventListener(type, unlock, true);
    window.removeEventListener('click', handleClick, true);
    document.removeEventListener('visibilitychange', updateMusic);
    unsubscribeSound();
    unsubscribeScene();
    music?.pause();
  };
}
