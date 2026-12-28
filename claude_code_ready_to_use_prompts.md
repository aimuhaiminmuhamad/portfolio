# Kumpulan Prompt Siap Pakai untuk Claude Code

Salin (*copy-paste*) prompt di bawah ini satu per satu secara berurutan di terminal **Claude Code** Anda (pastikan `CLAUDE.md` dan `xr_3d_portfolio_flow.md` sudah ada di root folder proyek).

---

## Prompt 1: Inisialisasi Data, Store, & Struktur Dasar
> Baca `CLAUDE.md` dan `xr_3d_portfolio_flow.md`. Buatkan:
> 1. `src/data/waypoints.ts` berisi seluruh 9 waypoint kamera (`hero`, `kinect`, `leap_motion`, `arduino`, `interactive_table`, `desktop`, `mobile`, `vr`, `certificates`) persis seperti di dokumentasi.
> 2. `src/data/projects.ts` berisi data dummy portofolio untuk setiap perangkat (lengkap dengan field `googleDriveUrl` untuk video demo).
> 3. `src/data/certificates.ts` berisi data dummy daftar sertifikasi (judul, penerbit, tahun, gambar, dan link verifikasi).
> 4. `src/store/useSceneStore.ts` menggunakan Zustand untuk menyimpan `activeNode`, `isTransitioning`, `selectedProject`, dan `selectedCertificate`.

---

## Prompt 2: Membangun 3D Scene (Placeholder) & CameraRig
> Buatkan komponen 3D di `src/components/canvas/`:
> 1. `Experience.tsx`: Setup Canvas React Three Fiber dengan pencahayaan *dark cyberpunk / futuristic workshop* dan efek Post-processing (`Bloom` hanya pada material `emissive`).
> 2. `DeskScene.tsx`: Gunakan placeholder geometri 3D sederhana dulu (nanti saya ganti dengan `dev_desk.glb`) untuk meja kerja beserta ke-8 objek: Kinect, Leap Motion, Arduino, **Interactive Table (lengkap dengan objek *puck* & animasi *radial scanning ring*)**, Desktop, Mobile, VR Headset, dan **Bingkai Sertifikasi** di dinding. Tambahkan efek *hover rim glow* dan *click handler* untuk langsung zoom ke objek tersebut.
> 3. `CameraRig.tsx`: Implementasikan transisi kamera ganda: **Sequential Scroll** (Lenis / scroll progress ke kurva Catmull-Rom) dan **Direct Click-to-Zoom** (GSAP `power3.inOut` selama 1.3s yang mengunci scroll sementara). Tambahkan juga *camera parallax* halus saat di state `hero`.

---

## Prompt 3: Membuat Game-Style HUD & Panel Portofolio
> Buatkan komponen UI di `src/components/hud/` dengan gaya **Game Interface / Glassmorphism gelap futuristik** (Tailwind CSS):
> 1. `GameHud.tsx`: Menampilkan menu *fast-travel* / daftar target (Kinect, Leap Motion, Arduino, Interactive Table, Desktop, Mobile, VR, Certificates). Jika diklik langsung memicu zoom kamera ke objek tersebut. Tambahkan tombol `"← Back to Desk (Hero)"` saat sedang fokus di sebuah node.
> 2. `PortfolioPanel.tsx`: Panel *slide-in* di sisi kanan layar yang muncul setelah transisi zoom 80% selesai. Tampilkan dengan gaya *"Project Unlocked / Mission Card"* untuk perangkat, atau *"Achievements Unlocked"* untuk `certificates`.

---

## Prompt 4: Modal Video Google Drive & Preview Sertifikat
> Buatkan `src/components/hud/ProjectModal.tsx`:
> - Jika `selectedProject` diklik, buka modal detail yang mendukung pemutaran video portofolio dari URL **Google Drive** (konversi otomatis `/view` atau `/view?usp=sharing` menjadi `/preview` di dalam `<iframe>`).
> - Jika `selectedCertificate` diklik, buka modal preview gambar sertifikat resolusi tinggi beserta tombol menuju link verifikasi kredensial.

---

## Prompt 5: Integrasi Model Blender (`.glb`)
*(Jalankan prompt ini nanti setelah file 3D `dev_desk.glb` Anda siap di `public/models/`)*
> Saya sudah menaruh file 3D Blender saya di `public/models/dev_desk.glb`. Tolong konversi atau sesuaikan `DeskScene.tsx` menggunakan `useGLTF` dari `@react-three/drei`, petakan raycast *hover* dan *click* ke nama-nama mesh asli di model saya, dan pasang tekstur gambar dari `public/certificates/` pada mesh bingkai sertifikat.

---

## Prompt 6: Optimasi & Polish Akhir
> Periksa performa rendering 3D: pastikan tidak ada `setState` di dalam `useFrame`, aktifkan *Depth of Field* tipis saat zoom-in, dan pastikan tampilan HUD tetap responsif di layar desktop maupun mobile.