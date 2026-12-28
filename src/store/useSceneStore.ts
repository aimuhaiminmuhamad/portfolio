import { create } from 'zustand';
import type { Certificate } from '../data/certificates';
import type { Project } from '../data/projects';
import type { NodeId } from '../data/waypoints';

interface SceneState {
  activeNode: NodeId;
  /** Node yang sedang dalam fokus kamera (panel tampil); null saat kamera di antara waypoint. */
  focusedNode: NodeId | null;
  /** Indeks CAREER_STOPS yang sedang dilewati kamera. */
  activeMilestone: number;
  /** True selama tween kamera berjalan; scroll dikunci. */
  isTransitioning: boolean;
  selectedProject: Project | null;
  selectedCertificate: Certificate | null;

  /** Pindah node sekaligus menutup modal yang terbuka. */
  setActiveNode: (node: NodeId) => void;
  setFocusedNode: (node: NodeId | null) => void;
  setActiveMilestone: (index: number) => void;
  setIsTransitioning: (isTransitioning: boolean) => void;
  /** Direct Click-to-Zoom: CameraRig menjalankan tween ke node ini. Diabaikan saat tween berjalan. */
  travelTo: (node: NodeId, milestone?: number) => void;
  /** Hanya satu modal yang bisa terbuka: memilih proyek menutup sertifikat, dan sebaliknya. */
  setSelectedProject: (project: Project | null) => void;
  setSelectedCertificate: (certificate: Certificate | null) => void;
}

export const useSceneStore = create<SceneState>()((set) => ({
  activeNode: 'hero',
  focusedNode: 'hero',
  activeMilestone: 0,
  isTransitioning: false,
  selectedProject: null,
  selectedCertificate: null,

  setActiveNode: (activeNode) =>
    set({ activeNode, selectedProject: null, selectedCertificate: null }),
  setFocusedNode: (focusedNode) => set({ focusedNode }),
  setActiveMilestone: (activeMilestone) => set({ activeMilestone }),
  setIsTransitioning: (isTransitioning) => set({ isTransitioning }),
  travelTo: (activeNode, activeMilestone = 0) =>
    set((state) =>
      state.isTransitioning
        ? state
        : {
            activeNode,
            // Panel timeline tetap terbuka saat berpindah antar-tonggak.
            focusedNode:
              activeNode === 'timeline' && state.focusedNode === 'timeline' ? 'timeline' : null,
            activeMilestone,
            isTransitioning: true,
            selectedProject: null,
            selectedCertificate: null,
          },
    ),
  setSelectedProject: (selectedProject) =>
    set({ selectedProject, selectedCertificate: null }),
  setSelectedCertificate: (selectedCertificate) =>
    set({ selectedCertificate, selectedProject: null }),
}));
