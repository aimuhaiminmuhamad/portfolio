# 3D Interactive Website Flow: XR & Interactive Developer Portfolio

Dokumen ini menjelaskan arsitektur alur halaman, transisi kamera 3D, dan logika interaksi untuk website portofolio bertema **Realistic & Futuristic 3D Developer Workspace** (menggunakan stack seperti Three.js / React Three Fiber + GSAP / Lenis Smooth Scroll).

---

## 1. Visual & Environment Concept
* **Style:** Realistic & Futuristic (PBR textures, soft neon accent lighting, glassmorphism UI/HUD).
* **Base Scene:** Meja kerja seorang XR & Interactive Developer dengan pencahayaan *moody* (biru/cyan dan ungu lembut) yang memuat **7 perangkat/instalasi interaktif utama + 1 bingkai sertifikasi**.
* **Post-Processing:** Bloom tipis pada layar/LED, Ambient Occlusion (AO), dan *Depth of Field* (DoF) dinamis yang aktif saat kamera melakukan *zoom-in* ke perangkat tertentu.

---

## 2. Architecture & Navigation States

Ada **2 Mode Navigasi** yang bekerja secara sinkron:
1. **Sequential Scroll Mode (Default):** User melakukan *scroll* ke bawah untuk berpindah kamera secara berurutan dari satu perangkat ke perangkat berikutnya.
2. **Direct Click-to-Zoom Mode (Quick Jump):** User mengklik langsung nama perangkat pada **HUD Navigation Menu** di halaman utama (atau mengklik objek 3D-nya di meja) untuk langsung melompat ke perangkat tersebut dan menampilkan portofolionya.

### Urutan Waypoint Kamera:
| Step | State / Node | Fokus Objek 3D | UI / Konten Portofolio yang Muncul |
| :--- | :--- | :--- | :--- |
| **0** | `hero` | Keseluruhan meja & developer | Judul, Bio singkat, & HUD Menu (Daftar Perangkat + Sertifikasi) |
| **1** | `kinect` | Sensor Kinect di atas monitor | Interactive Motion Wall, Body-Tracking Dance, Touchless Exhibition |
| **2** | `leap_motion` | Controller Leap Motion di meja | Gestural 3D UI, Zero-Touch Surgical Sim, Audio-Reactive Visuals |
| **3** | `arduino` | Board Arduino & Breadboard | Kinetic Sculpture, Sensor Environment Room, IoT Light Installation |
| **4** | `interactive_table` | Meja Interaktif (*Tangible UI* & *Object Recognition*) | Multi-Touch Object Table, Fiducial/TUIO Tangible Maps, Museum Tabletop |
| **5** | `desktop` | Layar Monitor Utama | WebXR Showcase, 3D Interactive Web, Desktop App Engines |
| **6** | `mobile` | Smartphone di *stand* meja | AR Product Visualizer, Mobile AR Filters, Companion Apps |
| **7** | `vr` | VR Headset (Meta Quest / XR) | Virtual Reality Museum Tour, Immersive Architecture, VR Games |
| **8** | `certificates` | Bingkai Sertifikasi (di dinding/meja) | Achievement Board: Unity Certified, Meta XR, ARCore, IoT & Penghargaan |

---

## 3. Detail Logika Transisi Kamera (Camera Transition)

Agar pergerakan kamera terasa sinematik dan tidak memusingkan (*motion sickness*), transisi dibagi menjadi tiga bagian:

### A. Transisi Berbasis Scroll (`Scroll -> Zoom`)
* **Mekanisme:** Menggunakan *scroll progress* (`0.0` hingga `1.0`) yang dipetakan ke sepanjang jalur kurva (**Catmull-Rom Spline**) untuk posisi kamera (`camera.position`) dan titik fokus (`controls.target`).
* **Smoothing:** Diberikan *damping* / *lerp* (linear interpolation) atau Lenis Smooth Scroll agar berhentinya kamera terasa halus.
* **Trigger UI:** Saat `progress` berada di dalam rentang `±4%` dari koordinat waypoint perangkat tertentu, panel portofolio (glassmorphism card) akan melakukan animasi `fade-in` + `slide-up`.

### B. Transisi Klik Langsung (`Direct Click -> Zoom`)
Ketika user mengklik menu **"Interactive Table"**, **"Kinect"**, atau **"Certificates"** dari halaman utama (`hero`), sistem **tidak** memutar seluruh animasi scroll dari awal secara cepat, melainkan melakukan *override* sementara:
1. **Disable Scroll Listener:** Mengunci event scroll selama durasi transisi (sekitar `1.2s - 1.5s`).
2. **GSAP Tweening:** Menganimasikan `camera.position` dan `camera.lookAt / controls.target` secara langsung dari koordinat saat ini menuju koordinat waypoint target.
3. **Easing Function:** Menggunakan kurva `power3.inOut` atau `expo.inOut` (mulai pelan, cepat di tengah, mendarat sangat lembut).
4. **Hologram / Focus Effect:**
   * Saat kamera mulai mendekat, *Depth of Field* (bokeh) memfokuskan lensa ke objek target.
   * Garis *raycast / holographic ring* tipis muncul di sekitar perangkat (pada **Interactive Table**, cincin pemindai *scanning ring* di sekitar objek fisik/*puck* di atas meja ikut menyala; pada **Bingkai Sertifikasi**, efek kilau kaca tipis aktif).
   * Setelah transisi 80% selesai, panel portofolio / daftar sertifikat muncul di sisi kanan layar.
5. **Sinkronisasi Scroll & Tombol Back:** Mengupdate posisi scroll halaman secara diam-diam (*silent scroll jump*) ke section target, serta menyediakan tombol **"← Back to Desk (Hero)"**.

---

## 4. State Transition Matrix (Contoh Alur)

```text
[ HERO VIEW (3D Desk) ]
   │
   ├── (User Scroll) ──► Lerp Spline Path ──► Kinect ──► Leap Motion ──► Arduino ──► Interactive Table ──► Desktop ──► Mobile ──► VR ──► Certificates
   │
   └── (Click "Interactive Table" / "Kinect" / "Certificates" in HUD / 3D Mesh)
         │
         ▼
       GSAP Direct Tween (1.4s, power3.inOut)
         │
         ▼
       [ FOCUS STATE ] ──► DoF Focus + Glow Shader + Panel In
         │
         ├── (Click Card) ──► Open Modal (Video Demo / Preview Sertifikat PDF/Image)
         └── (Click "Back" / ESC) ──► GSAP Tween back to [ HERO VIEW ]
```

---

## 5. Contoh Struktur Data & Konfigurasi Transisi (JSON/JS)

Struktur ini dapat langsung digunakan pada React Three Fiber atau Three.js murni untuk mengatur titik kamera setiap perangkat dan bingkai sertifikasi:

```javascript
export const CAMERA_WAYPOINTS = {
  hero: {
    position: [4.5, 2.8, 5.2],
    target: [0, 1.0, 0],
    fov: 45,
    scrollOffset: 0.0,
    duration: 1.5,
  },
  kinect: {
    position: [0.3, 1.9, 1.2],
    target: [0.0, 1.65, -0.8],
    fov: 38,
    scrollOffset: 0.125,
    duration: 1.3,
  },
  leap_motion: {
    position: [-0.8, 1.25, 0.9],
    target: [-0.5, 0.78, 0.2],
    fov: 35,
    scrollOffset: 0.25,
    duration: 1.2,
  },
  arduino: {
    position: [-1.4, 1.3, 0.7],
    target: [-1.1, 0.8, 0.0],
    fov: 35,
    scrollOffset: 0.375,
    duration: 1.2,
  },
  interactive_table: {
    position: [0.0, 2.2, 2.5],
    target: [0.0, 0.82, 1.3],
    fov: 40,
    scrollOffset: 0.50,
    duration: 1.3,
  },
  desktop: {
    position: [0.2, 1.45, 1.8],
    target: [0.0, 1.25, -0.6],
    fov: 42,
    scrollOffset: 0.625,
    duration: 1.3,
  },
  mobile: {
    position: [1.3, 1.2, 1.1],
    target: [0.95, 0.95, -0.1],
    fov: 35,
    scrollOffset: 0.75,
    duration: 1.2,
  },
  vr: {
    position: [2.1, 1.35, 1.3],
    target: [1.45, 0.95, 0.0],
    fov: 38,
    scrollOffset: 0.875,
    duration: 1.4,
  },
  certificates: {
    position: [-1.6, 2.1, 1.6],
    target: [-1.6, 1.85, -1.1],
    fov: 36,
    scrollOffset: 1.0,
    duration: 1.4,
  }
};
```

---

## 6. Rekomendasi Micro-Interactions & Polish
* **Hover 3D Object:** Saat kursor diarahkan ke objek 3D di halaman utama (termasuk **Interactive Table** dan **Bingkai Sertifikasi**), tampilkan *floating label* `"Interactive Table (Object Recognition)"` / `"VR Projects"` / `"Certificates & Awards"` dan berikan *rim glow* cyan tipis.
* **Camera Parallax:** Pada state `hero`, kamera sedikit bergerak mengikuti posisi kursor mouse (`mouse.x`, `mouse.y`) untuk memberikan kesan kedalaman 3D yang hidup.
* **Idle Motion:** Animasi LED berkedip pelan pada Arduino, *radial scanning rings* dan garis penghubung node di atas permukaan **Interactive Table** yang mengelilingi objek fisik/*puck* (simulasi deteksi objek real-time), layar monitor menampilkan *looping video* shader/kodingan, *holographic hand* yang melayang tipis di atas Leap Motion, dan efek pantulan cahaya halus (*glass sheen*) pada bingkai sertifikasi.