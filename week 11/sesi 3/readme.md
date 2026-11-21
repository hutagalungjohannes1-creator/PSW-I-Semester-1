### bagian 3: Kasus Normal (kegiatan.json Valid)
Tindakan:

Menyimpan file data/kegiatan.json dengan data normal.
Membuka halaman di browser melalui server lokal dan mengklik tombol Muat kegiatan.   

Hasil Nyata:

Tombol menjadi nonaktif (disabled = true) dan menampilkan pesan "Memuat data..." saat data diproses.
Setelah response diterima, daftar 2 kegiatan (HTML & CSS) berhasil ditampilkan.
Pesan berubah menjadi "2 kegiatan dimuat" dan tombol aktif kembali (disabled = false) melalui blok finally.

Bukti:

Tangkapan layar tampilan daftar kegiatan dan status HTTP 200 pada tab Network

### Bagian 4: Empty dan Pesan Sukses

- **Tindakan**:
  - Memuat data normal terlebih dahulu hingga daftar kegiatan tampil.
  - Mengubah isi file JSON menjadi array kosong `[]` dan menyimpan perubahan.
  - Memastikan `daftar.replaceChildren()` dijalankan sebelum proses *render* dan mengklik tombol **Muat kegiatan**.
- **Hasil nyata**:
  - Elemen daftar lama terhapus sehingga tidak ada data lama yang dianggap data terbaru.
  - Pesan menampilkan `"Belum ada kegiatan"` dan array kosong `[]` tidak dianggap sebagai *error* (tidak masuk ke blok `catch`).
- **Bukti**:
  - Tangkapan layar halaman dan DevTools Console saat memuat `[]` (`bukti/empty-state.png`) beserta penjelasan alur perubahan dari data berisi ke kosong.

  ### Bagian 5: Timeout dengan Abort
- **Tindakan**: Menambahkan `AbortController` dan `setTimeout` sebelum blok `try`, menyertakan `{ signal: controller.signal }` pada `fetch("./data/kegiatan.json", ...)`, membedakan penanganan `AbortError` di blok `catch`, serta membersihkan *timer* (`clearTimeout(timer)`) dan mengaktifkan kembali tombol (`tombol.disabled = false`) di blok `finally`. Mengaktifkan *throttling* jaringan (`3G`) di DevTools Network, menguji *timeout* singkat lalu mengembalikannya ke `5000` ms, dan mengklik **Muat kegiatan**.
- **Hasil nyata**: Permintaan yang melewati batas waktu dibatalkan (`(canceled)` pada `kegiatan.json` di Network dan `AbortError` ditangani di `catch`), halaman menampilkan pesan `"Waktu tunggu habis. Coba lagi."`, *timer* dibersihkan, dan tombol kembali aktif sehingga UI pulih.
- **Bukti**: Tangkapan layar halaman dan DevTools Network saat *throttling* `3G` dan *timeout* terjadi (`bukti/timeout-abort.png`), memperlihatkan status `(canceled)` pada `kegiatan.json` serta pesan *"Waktu tunggu habis. Coba lagi."* dengan tombol yang kembali aktif.

### Bagian 6: Matriks Kegagalan
- **Tindakan**: Menyiapkan salinan *fixture* (`normal.json`, `kosong.json`, `rusak.json`, `salah-bentuk.json`) sebelum merusak JSON untuk percobaan. Menguji skenario **404**, **JSON rusak**, **offline**, dan **lambat** (`3G` / *timeout*) pada halaman utama (`127.0.0.1:5500/index.html`), mencatat status **Network** dan pesan halaman, lalu mengembalikan *fixture* normal serta menuliskan batasan CORS dan prototipe statis.
- **Hasil nyata**: Laporan membedakan tiap kategori kegagalan beserta status **Network** dan pesan halaman. Pada pengujian **JSON rusak** (`{judul: salah`), *request* `kegiatan.json` (`fetch` dari `main.js:14`) berstatus `200`, gagal *parse* JSON sehingga masuk ke blok `catch`, dan halaman menampilkan pesan `"Gagal memuat"` dengan tombol yang tetap aktif kembali. Pada pengujian **lambat / timeout** dengan *throttling* `3G`, permintaan dibatalkan (`(canceled)` di Network) dan halaman menampilkan pesan `"Waktu tunggu habis. Coba lagi."`.
- **Batasan CORS & Prototipe Statis**: Proyek berjalan sebagai prototipe statis di server pengembangan lokal (`127.0.0.1:5500`). Permintaan ke sumber lintas *origin* (*cross-origin*) tunduk pada aturan **CORS** server tujuan dan dapat ditolak oleh browser jika *header* izin tidak sesuai.
- **Bukti**:
  - Tangkapan layar halaman dan DevTools saat skenario **JSON rusak** diuji (`bukti/json-rusak.png`), menampilkan pesan `"Gagal memuat"`, status `200` pada `fetch` `kegiatan.json` dari `main.js:14`, dan indikator *error* DevTools.
  - Tangkapan layar halaman dan DevTools saat skenario **lambat / timeout** diuji pada `3G` (`bukti/timeout-abort.png`), menampilkan status `(canceled)` pada `kegiatan.json` dan pesan `"Waktu tunggu habis. Coba lagi."`.
  - Tangkapan layar / catatan status **Network** dan pesan halaman untuk skenario **404**, **offline**, serta pemulihan ke *fixture* normal di folder `bukti/`.

  ### B. Ringkasan Matriks Uji
- *Kasus normal:* Data valid tampil, pesan "2 kegiatan dimuat", tombol aktif (bukti/01-normal.png).
- *Kasus batas:* Array [] memunculkan "Belum ada kegiatan"; throttling mengunci tombol saat loading (bukti/02-kosong.png).
- *Kasus gagal:* 404, offline, JSON rusak, salah bentuk, dan timeout tertangani dengan pesan sesuai (bukti/03-json-rusak.png - bukti/07-timeout.png).

## Batasan
- Masih memakai file JSON lokal (belum ada backend/API).
- Perlu server lokal/aturan CORS saat ambil data.
- Belum menyimpan data ke storage lokal.