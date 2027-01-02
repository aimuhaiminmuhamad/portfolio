# CLAUDE.md — XR & Interactive Developer 3D Portfolio (Game-Style)

File ini adalah instruksi konteks utama untuk **Claude Code** saat mengembangkan proyek ini secara lokal.

---

## 1. Tech Stack & Recommended GitHub Repositories

Berikut adalah daftar repositori GitHub utama (dan package npm) yang direkomendasikan untuk di-install atau dijadikan referensi arsitektur:

| Kategori | Nama & Repo GitHub | Fungsi Utama |
| :--- | :--- | :--- |
| **Core 3D Engine** | [mrdoob/three.js](https://github.com/mrdoob/three.js) | Engine WebGL 3D utama |
| **React 3D Renderer** | [pmndrs/react-three-fiber](https://github.com/pmndrs/react-three-fiber) | Integrasi Three.js deklaratif di React/Next.js |
| **3D Helpers** | [pmndrs/drei](https://github.com/pmndrs/drei) | Helper kamera, `Environment`, `Html`, `Float`, `useGLTF` |
| **Post-Processing** | [pmndrs/react-postprocessing](https://github.com/pmndrs/react-postprocessing) | Efek *Bloom*, *Depth of Field* (DoF), & *Vignette* ala game |
| **State Management** | [pmndrs/zustand](https://github.com/pmndrs/zustand) | Mengatur state kamera aktif (`hero`, `kinect`, dll.) & modal |
| **Animation / Tween** | [greensock/GSAP](https://github.com/greensock/GSAP) | Transisi kamera langsung (*Direct Click-to-Zoom*) yang mulus |
| **Smooth Scroll** | [darkroomengineering/lenis](https://github.com/darkroomengineering/lenis) | Scroll halus untuk mode *Sequential Scroll* |
| **GLTF to JSX CLI** | [pmndrs/gltfjsx](https://github.com/pmndrs/gltfjsx) | Mengubah file 3D Blender (`.glb`) menjadi komponen React siap pakai |

### Referensi Boilerplate / Starter Repo GitHub:
* **Vite + React + R3F Starter:** `npm create vite@latest my-xr-portfolio -- --template react-ts` lalu install paket di atas.
* **Contoh Shader / Portal / Sci-Fi:** [pmndrs/examples](https://github.com/pmndrs/react-three-fiber/tree/master/example)

---

## 2. Setup & Perintah

Proyek sudah di-setup di root folder ini (Vite + React + TypeScript). Jangan jalankan `npm create vite` lagi.

```bash
npm install       # Install semua dependensi
npm run dev       # Dev server
npm run build     # Type-check + build produksi
npm run lint      # Oxlint

# Membuat ulang model 3D setelah mengubah scripts/build_dev_desk.py (aman, tidak menyentuh Blender yang terbuka)
"C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --factory-startup --python scripts/build_dev_desk.py
```

* **Three.js ditahan di `0.187.x`** (juga `@types/three`): `postprocessing` 6.39 mensyaratkan `three < 0.188`. Jangan upgrade ke `latest` atau memakai `--force` sebelum `postprocessing` mendukungnya.
* **Tailwind CSS v4** aktif lewat plugin `@tailwindcss/vite` di `vite.config.ts` dan `@import 'tailwindcss'` di `src/index.css`. Tidak memakai `tailwind.config.js`, `postcss`, atau `autoprefixer`.

---

## 3. Recommended Folder Structure

```text
WebsitePorto/
├── public/
│   ├── __forms.html              # Pendaftaran formulir kontak untuk Netlify Forms (field = ContactForm.tsx)
│   ├── audio/                    # Musik & efek suara CC0 (sumber di CREDITS.txt)
│   ├── certificates/             # Gambar sertifikat (3 pertama tampil di bingkai 3D)
│   ├── thumbnails/               # Thumbnail proyek websiteUrl
│   ├── draco/                    # Dekoder Draco lokal untuk useGLTF
│   └── models/
│       └── dev_desk.glb          # File 3D meja dari Blender (compressed Draco)
├── netlify/edge-functions/
│   └── country.ts                # Negara pengunjung -> <html data-country> untuk bahasa awal
├── scripts/
│   └── build_dev_desk.py         # Generator dev_desk.glb
├── src/
│   ├── audio/
│   │   └── sound.ts              # playSound, musik latar, dan pemicu suara (klik, objek terpilih)
│   ├── data/
│   │   ├── waypoints.ts          # Koordinat kamera & FOV (hero, kinect, vr, dll)
│   │   ├── projects.ts           # Data portofolio untuk tiap perangkat
│   │   ├── certificates.ts       # Data sertifikasi & penghargaan
│   │   ├── lighting.ts           # Matahari, jendela, dan volume cahaya pantul (GI)
│   │   ├── timeline.ts           # CAREER: pekerjaan (jalur atas) + pencapaian di periodenya (jalur bawah)
│   │   └── nodes.ts              # Label & urutan menu fast-travel
│   ├── i18n/                     # Bahasa en/id/zh/ar: daftar bahasa, teks UI, format tanggal
│   ├── store/
│   │   ├── useLanguageStore.ts   # Bahasa aktif (localStorage) + atribut lang/dir
│   │   ├── useSoundStore.ts      # Suara menyala/mati (localStorage)
│   │   └── useSceneStore.ts      # Zustand store: activeNode, focusedNode, isTransitioning, travelTo, selectedProject, selectedCertificate
│   ├── components/
│   │   ├── canvas/
│   │   │   ├── Experience.tsx    # Canvas utama, Lighting, Post-processing
│   │   │   ├── Effects.tsx       # Post-processing & Depth of Field saat zoom
│   │   │   ├── SunShafts.tsx     # Berkas cahaya matahari (post-processing)
│   │   │   ├── AirParticles.tsx  # Debu & uap kopi
│   │   │   ├── GlobalIllumination.tsx # Memuat gi_probes.bin; hitung ulang lewat /?bakegi
│   │   │   ├── surfaceMaterials.ts # Tekstur PBR prosedural untuk material model
│   │   │   ├── CareerTimeline.tsx # Rel waktu setelah Certificates (scrollOffset > 1.1)
│   │   │   ├── ContactBeacon.tsx # Amplop neon di ujung timeline (node contact)
│   │   │   ├── Avatar.tsx        # Avatar mengetik (sendi terpisah dari GLB)
│   │   │   ├── AnimatedScreens.tsx # Isi monitor (CanvasTexture)
│   │   │   ├── FoldPhone.tsx     # Ponsel lipat: terbuka saat node mobile dipilih
│   │   │   ├── phoneScreens.ts   # Gambar layar luar & dalam ponsel lipat
│   │   │   ├── screenCanvas.ts   # Hook tekstur kanvas & helper gambar untuk semua layar
│   │   │   ├── CameraRig.tsx     # Logika GSAP Click-to-Zoom + Scroll Spline
│   │   │   ├── DeskScene.tsx     # Memuat dev_desk.glb + cincin pemindai & gambar sertifikat
│   │   │   ├── FloorCat.tsx      # Kucing di lantai: klik lantai -> efek pulse & kucing berjalan ke sana
│   │   │   ├── catGait.ts        # Langkah kucing: telapak terkunci di lantai (IK), jalan/trot/gallop, lengkung punggung
│   │   │   ├── catEars.ts        # Simulasi kain (Verlet) untuk telinga kucing
│   │   │   ├── HoloCube.tsx      # Gedung hologram berputar di dalam kubus
│   │   │   ├── LidarWall.tsx     # Shader layar interactive wall (berkas LiDAR, gelombang, titik sentuh)
│   │   │   ├── ObjectLabel.tsx   # Nama perangkat di atas objek (DOM, bukan Html drei)
│   │   │   └── InteractiveObject.tsx # Hover rim glow, label, & click-to-zoom
│   │   └── hud/
│   │       ├── GameHud.tsx       # Menu navigasi ala Game (Select Target / Node)
│   │       ├── SoundToggle.tsx   # Tombol suara
│   │       ├── ScrollIntro.tsx   # Ajakan scroll di awal: scene & menu diburamkan + ikon mouse
│   │       ├── ContactForm.tsx   # Formulir kontak (Netlify Forms)
│   │       ├── TimelineDetail.tsx # Isi panel timeline: navigasi tahun & detail
│   │       ├── ProjectThumbnail.tsx # Gambar kustom > thumbnail Drive/YouTube > ikon perangkat
│   │       ├── PortfolioPanel.tsx# Card "Project Unlocked / Quest Log" saat zoom
│   │       └── ProjectModal.tsx  # Detail case study / video demo
│   ├── utils/
│   │   ├── video.ts              # Link Drive/YouTube -> URL iframe & thumbnail
│   │   ├── floorPath.ts          # Jalur kucing mengitari perabot (samakan dengan skrip Blender)
│   │   └── safeArea.ts           # Area bebas HUD untuk bingkai kamera (samakan dengan varian wide/full di index.css)
│   ├── App.tsx
│   └── main.tsx
├── CLAUDE.md                     # File panduan ini
├── PROGRESS.md                   # Status proyek & daftar yang belum selesai
└── xr_3d_portfolio_flow.md       # Spesifikasi flow & transisi
```

---

## 4. Coding Rules & Architecture Guidelines for Claude Code

Saat menulis atau memodifikasi kode, patuhi aturan berikut:

1. **Dual Navigation Sync:**
   * Harus mendukung **Sequential Scroll** (mapping scroll progress `0.0` - `1.0` ke jalur kamera) dan **Direct Click-to-Zoom** (klik menu HUD atau mesh 3D langsung menjalankan GSAP tween).
   * Saat user mengklik target (misal `"kinect"`), kunci scroll sementara (`isTransitioning = true`), jalankan animasi GSAP `power3.inOut` selama `1.2s - 1.5s`, lalu munculkan panel portofolio.
2. **Game-Style Visual & UI Aesthetic:**
   * Gunakan tema gelap futuristik (*dark cyberpunk / sci-fi workshop*).
   * Tambahkan efek *rim glow* / *highlight* tipis saat mouse *hover* di atas objek 3D meja (Kinect, Leap Motion, Arduino, Desktop, Mobile, VR).
   * HUD menggunakan gaya **Game Interface**: status level/node, tombol *fast-travel* perangkat, dan *Project Unlocked / Mission Card* ketika kamera sudah fokus di perangkat.
3. **Performance First:**
   * Gunakan `useRef` dan mutasi langsung di dalam `useFrame` (jangan memanggil `setState` React di dalam `useFrame`).
   * Pastikan model `.glb` dioptimasi dengan kompresi Draco.
   * Batasi efek *Bloom* hanya pada material `emissive` dengan `toneMapped={false}` agar teks dan UI tetap tajam.
4. **Data-Driven Waypoints:**
   * Semua koordinat kamera, target `lookAt`, FOV, dan durasi transisi wajib dibaca dari `src/data/waypoints.ts` agar mudah di-tweak.

---

## 5. Progress

* Saat user mengetik "progress" (atau meminta melanjutkan), baca `PROGRESS.md`, cocokkan dengan `git log` dan `git status`, lalu ringkas status dan langkah berikutnya.
* Perbarui `PROGRESS.md` setiap kali sebuah pekerjaan selesai.
