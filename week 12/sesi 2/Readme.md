## 3. Menyiapkan State (Web Storage)

* **Tindakan:**
  Mendefinisikan `const KEY = "pswi.peserta.v1";` dan fungsi `simpan() { localStorage.setItem(KEY, JSON.stringify(peserta)); }` pada `main.js`, lalu memanggil `simpan()` di akhir handler tambah dan hapus peserta.

* **Hasil Nyata:**
  Saat data peserta fiktif `"johannes"` ditambahkan melalui form, data langsung tersimpan pada `localStorage` dengan key `pswi.peserta.v1` dalam format string JSON tanpa melempar error di Console. Tidak menggunakan `localStorage.clear()` untuk menjaga kestabilan storage lain.

* **Bukti:**
  Tangkapan layar tab **Application** > **Local Storage** di DevTools yang menunjukkan key `pswi.peserta.v1` tersimpan pada `bukti/bagian-3-storage.png`.

  ## 4. Membaca dan Memvalidasi (Catatan Pengamatan)

- **Tindakan:**
  1. Menambahkan blok `try/catch` di `main.js` sebelum `render()` awal untuk membaca data dari `localStorage.getItem("pswi.peserta.v1")`.
  2. Melakukan validasi skema data menggunakan `Array.isArray()` serta memastikan setiap item memuat `id` bertipe integer positif (`> 0`) dan `nama` bertipe string non-kosong.
  3. Menguji pemulihan state saat halaman di-reload (`F5`).
  4. Menguji penanganan data rusak di DevTools Console dengan menjalankan:
     `localStorage.setItem("pswi.peserta.v1", "bukan-json");`
     kemudian me-reload halaman.

- **Hasil Nyata:**
  1. **Kondisi Normal (Data Valid):** State array `peserta` berhasil dipulihkan dari `localStorage` setelah halaman di-reload tanpa terjadi error pada Console.
  2. **Kondisi Gagal (Data Rusak):** Saat isi key diset menjadi `"bukan-json"`, fungsi `JSON.parse()` melempar `SyntaxError`. Blok `catch` menangkap kesalahan tersebut secara aman, mengatur fallback `peserta = []`, dan menampilkan pesan `"Data lokal bermasalah. Periksa/reset key latihan."` pada elemen `#pesan`.
  3. Teks pesan peringatan tetap bertahan di layar dan tidak terhapus tanpa sengaja oleh fungsi `render()`.

- **Bukti:**
  - `bukti/uji reload

  ## 5. ID dan Update (Catatan Pengamatan)

- **Tindakan:**
  1. Menyesuaikan penghitung `berikutnya` menggunakan rumus `Math.max(0, ...peserta.map(p => p.id)) + 1` setelah pemulihan data dari `localStorage` agar tidak terjadi bentrok ID.
  2. Memastikan variabel `berikutnya` hanya dideklarasikan satu kali di awal skrip dan tidak dideklarasikan ulang.
  3. Membuat fungsi `ubahNama(id, nama)` yang memvalidasi nama dengan `.trim()`, memperbarui data peserta, serta memanggil `simpan()` dan `render()`.
  4. Memanggil fungsi `ubahNama(1, "  Rina Baru  ")` melalui DevTools Console pada ID peserta yang nyata (`id: 1`).
  5. Melakukan pengujian *reload* (`F5`) untuk memastikan pembaruan data dan konsistensi ID tetap terjaga.

- **Hasil Nyata:**
  1. Variabel `berikutnya` bernilai `3` (berdasarkan `id` terbesar yang ada, yaitu `2`), tanpa memicu *error* deklarasi ganda di Console.
  2. Fungsi `ubahNama(1, "  Rina Baru  ")` mengembalikan `true`. Nama peserta `#1` di tampilan antarmuka (UI) dan `localStorage` (`pswi.peserta.v1`) langsung berubah menjadi `"Rina Baru"` tanpa spasi berlebih.
  3. Setelah halaman di-*reload* (`F5`), nama `"Rina Baru"` tetap tersimpan, `id: 1` tidak berubah, dan penambahan peserta baru mendapatkan ID `3` yang unik dan konsisten.

- **Bukti:**
  - `bukti/bagian-5-ubah-nama.png` — Tangkapan layar eksekusi `ubahNama(1, "  Rina Baru  ")` pada Console beserta perubahan nama di antarmuka dan `localStorage`.
  - `bukti/bagian-5-reload-konsistensi.png` — Tangkapan layar setelah *reload* (`F5`) yang menunjukkan data hasil pembaruan tetap bertahan dan konsistensi ID peserta baru.

  ## 6. Rusak dan Reset Terarah (Catatan Pengamatan)

- **Tindakan:**
  1. Menyetel key `pswi.peserta.v1` menjadi `"bukan-json"` di DevTools Console lalu menekan `F5` (*reload*) untuk melihat pesan peringatan pada `#pesan`.
  2. Menghapus penulisan otomatis data awal (`simpan()`) saat `raw === null` agar aplikasi tidak diam-diam menimpa data sebelum diperiksa, serta menjalankan `localStorage.removeItem("pswi.peserta.v1")` dan me-reload halaman.
  3. Memastikan `simpan()` membungkus `localStorage.setItem()` di dalam blok `try/catch` dan menguji simulasi kegagalan penyimpanan saat menambah data.
  4. Menguji perubahan/reset pada satu tab browser lalu memeriksa tab lain yang terbuka pada origin yang sama sebelum dan sesudah di-reload (mencatat batas *single-tab*).

- **Hasil Nyata:**
  1. Saat data diset `"bukan-json"` lalu di-reload, pesan peringatan `"Data lokal bermasalah. Periksa/reset key latihan."` tampil di `#pesan` dengan fallback `peserta = []`, tanpa menghapus key lain di `localStorage`.
  2. Setelah `localStorage.removeItem("pswi.peserta.v1")` dan *reload*, key latihan hilang dari `localStorage` dan tidak langsung muncul kembali sebelum ada aksi baru.
  3. Saat `localStorage.setItem()` gagal/melempar error, blok `catch` menangkap kesalahan tanpa menghentikan halaman dan menampilkan pesan `"Gagal menyimpan perubahan ke penyimpanan lokal."`.
  4. **Batas single-tab:** Perubahan atau reset yang dilakukan di satu tab tidak otomatis memperbarui tampilan state pada tab lain sebelum tab tersebut di-reload.

- **Bukti:**
  - `bukti/bagian-6-rusak-reload.png` — Tangkapan layar pesan peringatan pada `#pesan` setelah `"bukan-json"` di-reload.
  - `bukti/bagian-6-reset-dan-storage.png` — Tangkapan layar tab Application > Local Storage setelah `localStorage.removeItem("pswi.peserta.v1")` dan *reload* (key lain tetap utuh).
  - `bukti/bagian-6-setitem-gagal-single-tab.png` — Tangkapan layar penanganan error saat `setItem` gagal dan/atau perilaku sinkronisasi antar-tab sebelum dan sesudah *reload*.

  ## 7. Matriks Uji

| No | Skenario / Kasus Uji | Langkah / Input Uji | Hasil yang Diharapkan | Hasil Nyata | Status | Bukti |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Tambah & *reload* data valid | Isi form nama lalu klik **Tambah**, kemudian tekan `F5` | Data tersimpan di `pswi.peserta.v1` dan tetap tampil setelah *reload* | Data baru muncul kembali setelah *reload* tanpa error Console | Lulus | `bukti/bagian-7-matriks-uji.png` |
| 2 | Hapus peserta & *reload* | Klik tombol **Hapus** pada salah satu item, lalu tekan `F5` | Item terhapus dari UI dan `localStorage`, tetap terhapus setelah *reload* | Item terhapus permanen setelah *reload* | Lulus | `bukti/bagian-7-matriks-uji.png` |
| 3 | Pemulihan data rusak (`"bukan-json"`) | Di Console jalankan `localStorage.setItem("pswi.peserta.v1", "bukan-json")` lalu `F5` | Muncul pesan error pada `#pesan`, fallback `peserta = []`, pesan tidak terhapus `render()` | Pesan error tampil dan bertahan setelah *reload* | Lulus | `bukti/bagian-6-rusak-reload.png` |
| 4 | Update nama via `ubahNama()` & *reload* | Di Console panggil `ubahNama(1, "  Rina Baru  ")`, uji spasi kosong, lalu `F5` | Nama ter-trim & terupdate dengan ID konsisten; input kosong ditolak (`false`) | Nama berubah jadi `"Rina Baru"`, ID tetap, dan bertahan setelah *reload* | Lulus | `bukti/bagian-5-reload-konsistensi.png` |
| 5 | `setItem` gagal (`try/catch`) | Simulasikan error pada `localStorage.setItem` lalu submit form tambah peserta | Error tertangkap `try/catch`, muncul pesan gagal simpan, halaman tidak *crash* | Pesan gagal simpan muncul tanpa *uncaught error* | Lulus | `bukti/bagian-6-setitem-gagal-single-tab.png` |
| 6 | Reset terarah & batas *single-tab* | Jalankan `localStorage.removeItem("pswi.peserta.v1")` & `F5`; cek tab lain | Hanya key latihan terhapus; tab lain baru sinkron setelah di-*reload* | Key latihan terhapus tanpa menghapus key lain; tab lain update saat *reload* | Lulus | `bukti/bagian-6-reset-dan-storage.png` |

### Catatan Pengamatan Bagian 7

- **Tindakan:** Menjalankan seluruh kasus uji utama (CRUD + *reload*, validasi data rusak, `ubahNama()` dan konsistensi ID, gagal `setItem`, serta reset terarah dan batas *single-tab*) di browser DevTools dan mencatat hasilnya ke dalam matriks uji.
- **Hasil Nyata:** Seluruh skenario bekerja sesuai alur tanpa *uncaught error* di Console, fallback dan pesan status tampil tepat pada waktunya, serta data di `localStorage` tetap terkendali.
- **Bukti:** `bukti/bagian-7-matriks-uji.png` beserta tangkapan layar pendukung pada pengujian sebelumnya.

## 8. Troubleshooting dan AI Use Statement

### Catatan Troubleshooting & Diagnosis Aman
- **Tindakan:**
  Menangani kendala selama pengerjaan praktikum dengan mempersempit kasus, membaca pesan error di DevTools Console/Application, memperbaiki satu penyebab pada satu waktu, lalu melakukan *retest* dan *reload* tanpa menghapus seluruh pekerjaan atau menjalankan reset luas.
- **Hasil Nyata:**
  Kendala pada alur validasi/state, ID/`ubahNama()`, serta penanganan data rusak/reset key dapat diisolasi dan diselesaikan secara bertahap tanpa merusak fitur lain.
- **Bukti:**
  - `bukti/bagian-8-troubleshooting.png` — Tangkapan layar proses pemeriksaan di DevTools dan hasil *retest* setelah perbaikan.

### AI Use Statement
- **Alat yang digunakan:** Asisten AI (Gemini) untuk penjelasan konsep, review kode JavaScript, simulasi skenario uji dengan data fiktif, dan perapian draf dokumentasi `README.md`.
- **Tujuan & Bagian Bantuan:** Membantu memahami alur validasi `localStorage`, penghitungan ID/`ubahNama()`, penanganan data rusak dan reset terarah, penyusunan matriks uji, serta struktur catatan praktikum.
- **Keamanan data:** Seluruh pengujian menggunakan data fiktif/latihan (`Rina`, `Budi`, `"bukan-json"`) tanpa memasukkan *password*, *API key* rahasia, maupun data mahasiswa nyata.
- **Verifikasi & Kesiapan Walkthrough:** Seluruh saran kode dan skenario telah diuji langsung di browser (`Console`, `Application > Local Storage`, *reload*) serta dicatat pada matriks uji, dan alur kodenya dipahami untuk dijelaskan saat *walkthrough*.