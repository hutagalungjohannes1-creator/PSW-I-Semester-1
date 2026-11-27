## Catatan Pengamatan Debugger & Uji Regresi 

### 1. Pengamatan Aksi dan Hasil Nyata

* **Tindakan:**
  Memasang *breakpoint* di Browser DevTools (tab **Sources**) pada baris 224 file `main.js`:
  `peserta = peserta.filter((p) => p.id !== id);`
  Kemudian menekan tombol **Hapus** pada item peserta `"johannes"` (ID `1`) untuk menguji regresi *state* hapus.

* **Hasil Nyata (Actual Result):**
  1. Eksekusi skrip berhenti secara otomatis (*Paused in debugger*) tepat di baris 224 sebelum *state* array `peserta` difilter.
  2. Nilai variabel pada panel **Scope**:
     - `id`: `1`
     - `target`: `{ id: 1, nama: "johannes" }`
     - Array `peserta` (sebelum *filter*): `[{ id: 1, nama: "johannes" }, { id: 2, nama: "ogi" }]`
  3. Setelah menekan **Step over (F10)**, isi array `peserta` berubah menjadi `[{ id: 2, nama: "ogi" }]`.
  4. Setelah menekan **Resume script execution**, item `"johannes"` hilang dari tampilan `<ul>` dan data pada `localStorage` (`pswi.peserta.v1`) berhasil diperbarui tanpa melempar *error* di Console.

* **Bukti (Evidence):**
  - Tangkapan layar status *Paused in debugger* di tab **Sources** beserta panel **Scope

## 2 . Keamanan dan Aksesibilitas

### Catatan Pengamatan dan Hasil Uji

* **Tindakan 1 (Sanitasi Input & Keamanan):**
  - Menginput string `<b>Rina</b>` pada form input nama peserta lalu mengirimkan data.
  - **Hasil Nyata:** Data ditampilkan secara eksplisit sebagai string literal `<b>Rina</b>` pada elemen `<li>` menggunakan `.textContent`. Karakter markup tidak dirender menjadi elemen HTML tebal dan tidak mengeksekusi skrip berbahaya.
  - **Bukti:** `bukti/uji-sanitasi-input.png`

* **Tindakan 2 (Aksesibilitas Keyboard & Fokus):**
  - Menavigasi seluruh elemen form dan daftar menggunakan tombol `Tab`, `Shift + Tab`, serta memicu submit/klik tombol menggunakan `Enter` dan `Space`.
  - **Hasil Nyata:** Cincin fokus (`outline`) berpindah secara berurutan dan terlihat jelas pada input serta seluruh tombol (`Tambah`, `Edit`, `Hapus`, `Reset`). Seluruh aksi CRUD dapat diselesaikan tanpa menggunakan mouse.
  - **Bukti:** `bukti/uji-keyboard-fokus.png`

* **Tindakan 3 (Pemeriksaan Elemen UI & Kontras):**
  - Memeriksa kelengkapan atribut `<label for="nama">`, atribut `alt` pada tag `<img>`, elemen `role="status"`, serta keterbacaan rasio kontras warna teks terhadap latar belakang.
  - **Hasil Nyata:** Seluruh elemen interaktif memiliki label semantik yang sesuai, elemen gambar menyertakan deskripsi teks alternatif, dan tidak ada password atau data kredensial yang disimpan pada Web Storage.
  - **Bukti:** `bukti/uji-elemen-aksesibilitas.png`


  ## 3. Baseline Kualitas

### Kondisi Pengukuran (Run Info)
- **Browser:** Google Chrome
- **Mode:** Navigation
- **Viewport:** `[isi ukuran/mode viewport yang dipakai, mis. Responsive / Desktop / Mobile]`
- **Throttling:** `[isi pengaturan throttling saat pengujian]`
- **Waktu:** 27 November 2026

- **Tindakan:**
  1. Menjalankan audit Lighthouse awal (`before`) pada `http://127.0.0.1:5500/index.html` dan menyimpan hasil baseline.
  2. Melakukan satu perbaikan pada ruang atau aset gambar di proyek (`[sebutkan perubahan spesifik pada gambar/ruang gambar, mis. pengaturan dimensi/ruang wadah gambar]`).
  3. Menjalankan ulang Lighthouse (`after`) dengan kondisi (`browser`, `mode`, `viewport`, `throttling`) yang sama.

- **Hasil Nyata:**
  - **Before:** Performance `100`, Accessibility `100`, SEO `100` (catatan: saat tangkapan layar awal diambil, skrip sempat berada dalam kondisi *paused* di *debugger*, lalu diukur ulang pada kondisi berjalan normal).
  - **After:** `[isi skor dan metrik after setelah perubahan ruang/aset gambar dijalankan ulang]`.
  - **Catatan metrik:** Nilai **TBT** (*Total Blocking Time*) dicatat terpisah dan tidak disamakan dengan **INP** (*Interaction to Next Paint*) lapangan.

- **Bukti:**
  - `bukti/lighthouse` — Hasil pengukuran baseline

  ## 4. Kesiapan Deployment

- **Checklist Hosting & Uji Lokal:**
  1. **HTTPS & Path/Case Sensitivity:** Seluruh pemanggilan aset (`main.js`, `style.css`) menggunakan jalur relatif (*relative path*) dengan penulisan huruf yang presisi untuk menghindari *404 Error* pada server hosting berbasis Linux.
  2. **Data Pribadi & Kredensial:** Repositori bebas dari dokumen pribadi, kunci rahasia, maupun kata sandi.
  3. **Storage Origin:** *State* data `localStorage` bersifat spesifik per *origin*. Data latihan lokal di `http://127.0.0.1:5500` tidak akan terbawa otomatis saat situs dipublikasikan ke domain/hosting baru.
  4. **Kesiapan Server Lokal:** Aplikasi telah diuji dan berfungsi penuh pada server lokal (Live Server) sebelum peninjauan proyek.

- **AI Use Statement:**
  *Pengembangan proyek, penyusunan langkah *debugging*, uji aksesibilitas, dan dokumentasi ini dibantu oleh alat AI (Gemini) untuk asistensi pemecahan *error*, penyusunan format Laporan `README.md`, serta panduan analisis DevTools.*


  
