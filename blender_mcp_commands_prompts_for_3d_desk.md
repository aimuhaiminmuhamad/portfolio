# Panduan & Contoh Perintah Blender MCP (`ahujasid/blender-mcp`)

Setelah Anda menginstal addon dari `ahujasid/blender-mcp` di Blender dan menghubungkannya ke Claude Code, ikuti langkah berikut untuk membuat aset 3D **`dev_desk.glb`** secara otomatis.

---

## 1. Langkah Persiapan di Blender
1. Buka **Blender** (disarankan versi 3.6 atau 4.x).
2. Tekan **`N`** di viewport untuk membuka panel samping → pilih tab **BlenderMCP**.
3. Pastikan status server menunjukkan **Connected / Running** (klik tombol *Start MCP Server* jika belum aktif).
4. Buka terminal proyek Anda, lalu jalankan **Claude Code**:
   ```bash
   claude
   ```

---

## 2. Contoh Prompt untuk Claude Code (Build Meja 3D)

Jalankan prompt di bawah ini satu per satu agar hasilnya rapi dan mudah dikontrol:

### Step A: Buat Ruangan & Meja Utama
> *"Gunakan Blender MCP untuk membersihkan scene default, lalu buat meja developer futuristik berbentuk L (warna dark matte charcoal dengan sedikit aksen strip LED cyan di bagian bawah). Tambahkan dinding belakang gelap bergaya sci-fi workshop dan pencahayaan moody (blue/cyan rim light + soft purple fill light)."*

### Step B: Tambahkan Perangkat Interaktif (Sesuai Waypoint)
> *"Di atas dan sekitar meja, buat model 3D low-poly yang rapi dan beri nama mesh yang jelas (tanpa spasi) untuk masing-masing perangkat berikut:*
> *1. `mesh_monitor` — dual monitor melengkung dengan layar emissive tipis.*
> *2. `mesh_kinect` — sensor bar hitam di atas monitor utama.*
> *3. `mesh_leap_motion` — sensor persegi kecil berwarna perak/hitam di depan keyboard.*
> *4. `mesh_arduino` — papan mikrokontroler biru kecil dengan beberapa pin dan LED merah/hijau emissive di sisi kiri meja.*
> *5. `mesh_mobile` — smartphone di atas stand kecil di sebelah kanan monitor.*
> *6. `mesh_vr` — VR headset futuristik (gaya Meta Quest) di atas stand di sudut kanan meja.*
> *7. `mesh_interactive_table` — meja sentuh interaktif kecil di samping/depan dengan 3 objek puck silinder kecil dan cincin emissive cyan di atas permukaannya.*
> *8. `mesh_certificates` — 3 bingkai foto tipis menempel di dinding belakang sebelah kiri dengan material kaca tipis."*

### Step C: Export Langsung ke Proyek Website
> *"Periksa skala dan pastikan semua origin mesh sudah rapi. Export seluruh scene ke dalam file GLB dengan kompresi Draco ke lokasi: `./public/models/dev_desk.glb`."*

---

## 3. Tips Tambahan agar Integrasi ke Three.js Mulus
* **Penamaan Mesh:** Karena kita memberi nama eksplisit (`mesh_kinect`, `mesh_interactive_table`, `mesh_certificates`, dll.), saat nanti Anda menjalankan **Prompt 5** di `CLAUDE_PROMPTS.md`, Claude Code bisa langsung memasang *click & hover handler* ke nama-nama tersebut tanpa menebak.
* **Cek Ukuran File:** Setelah export, usahakan ukuran `dev_desk.glb` di bawah **10–15 MB** agar waktu muat di browser tetap cepat.