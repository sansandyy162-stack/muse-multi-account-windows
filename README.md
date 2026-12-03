# Muse Multi-Account — Windows

Satu aplikasi Windows untuk membuka banyak akun Muse (muse.ai)
sekaligus — tiap akun login sendiri-sendiri, dan loginnya tidak
saling menimpa.

Port dari aplikasi Android **Muse Multi-Account v0.22** (repo
`sansandyy162-stack/muse-multi-account`) dengan fitur yang sama
persis. Dibuat karena satu jendela Muse biasa cuma bisa satu akun:
begitu login akun kedua, akun pertama ketendang. Aplikasi ini
menyelesaikan masalah itu di Windows.

## Download

Ambil installer terbaru di halaman Releases:

**[Halaman Releases](https://github.com/sansandyy162-stack/muse-multi-account-windows/releases)**

Versi terbaru saat ini **v1.1.1-windows**:

- **Installer (disarankan):** `Muse Multi-Account-v1.1.1-windows-x64.exe`
- **Portable (tanpa instal):** `Muse Multi-Account-v1.1.1-windows-x64.zip` — ekstrak lalu jalankan `Muse Multi-Account.exe`

Cara pasang (installer):

1. Buka link di atas dari browser.
2. Jalankan file `.exe`.
3. Windows SmartScreen akan muncul karena aplikasi ini **unsigned**
   (tanpa sertifikat code signing berbayar): klik **"Info selengkapnya"**
   lalu **"Jalankan saja"**.
4. Ikuti wizard instalasi seperti aplikasi biasa.

Syarat: Windows 10 / 11 64-bit.

## Yang baru di v1.1.1

- **Tombol "Muat ulang" dihapus dari dashboard** (atas permintaan user).
  Aksi cepat tiap kartu akun kini: **Buka, Bisukan, Cek token** — ketiganya
  mengisi baris aksi secara merata. Tidak ada fitur lain yang berubah.

## Yang baru di v1.1.0

- **Dashboard lebih seamless.** Ringkasan atas jadi 4 tile statistik
  (Akun • Online • Balasan hari ini • Belum dibaca) dengan angka besar,
  kartu akun lebih rapi (jarak, sudut, dan tombol diseragamkan),
  dan header lebih bersih tanpa paragraf panjang.
- **Sisa token % per akun.** Tiap kartu akun menampilkan bar token:
  persen sisa + progress bar (hijau di atas 50%, kuning 20–50%,
  merah di bawah 20%) + kapan kuota reset + saldo token tambahan.
  Klik **"Cek token"** di kartu akun untuk membaca angka terbaru
  dari layar Usage akun itu. Kalau belum pernah terbaca, tampil
  "Token: belum terbaca" — tidak ada angka tebakan.

## Fitur

- **Banyak akun, login terpisah.** Tiap akun punya jendela dan tempat
  simpan sendiri (session partition `persist:acc-01` s.d. `persist:acc-10`),
  jadi cookie akun satu tidak menimpa akun lain.
- **Menu utama mulai kosong.** Tidak ada akun bawaan — semua akun
  ditambah sendiri.
- **Tambah akun sampai 10.** Klik "＋ Tambah akun Muse", ketik
  nama, lalu login seperti biasa di halaman Muse.
- **Nama akun bebas.** Nama ditulis sendiri saat tambah akun, dan
  bisa diubah kapan saja dengan klik-kanan kartu akun di menu utama.
- **Pindah akun tanpa balik ke menu.** Ada tombol nama akun di dalam
  sesi — klik untuk pindah ke akun lain.
- **Tombol pindah akun bisa digeser.** Tahan tombolnya lalu seret ke
  mana saja di layar. Posisi terakhir tersimpan.
- **Hapus akun dari menu utama.** Klik tombol × di kartu akun.
  Sesi login akun itu ikut terhapus, dan tidak bisa dibatalkan.
  Slot yang kosong bisa dipakai akun baru.
- **Enter = baris baru.** Di keyboard, Enter pindah ke baris baru,
  bukan mengirim pesan. Pesan dikirim lewat tombol kirim di layar.
- **Notifikasi saat Muse selesai menjawab.** Kalau Muse di salah
  satu akun selesai menjawab perintahmu, muncul notifikasi dengan
  nama akun itu (misal judulnya "Dhy", isinya cuplikan jawaban).
  Klik notifikasi untuk langsung membuka sesi akun itu.
- **Dashboard akun (v1.1.0).** Menu utama menampilkan 4 tile
  ringkasan (jumlah akun, yang online, balasan hari ini, belum dibaca)
  dan satu kartu per akun: titik warna + nama + badge status (Online /
  Perlu login / AKTIF), statistik (balasan hari ini, belum dibaca,
  terakhir dibuka), bar sisa token, dan aksi cepat (Buka, Bisukan,
  Cek token). Kartu diurutkan: akun aktif dulu, lalu yang ada
  belum dibaca, lalu sisanya. Status login bersifat terakhir diketahui —
  tidak ada pengecekan background. Klik-kanan kartu untuk ubah nama,
  ubah warna (5 warna), atau hapus akun.
- **Badge belum dibaca.** Angka total balasan belum dibaca (akun
  yang tidak dibisukan) tampil sebagai overlay di ikon taskbar.
  Angka berkurang saat akun dibuka, hilang saat sudah 0.
- **Cek update otomatis.** Maksimal 1x sehari ke GitHub Releases.
  Kalau ada versi baru, tampil banner di dashboard + tombol
  Download. Ada juga tombol manual "Periksa update". Kalau
  offline, aplikasi diam saja.
- **Tombol + bisa kirim file.** Lampiran dari chat bisa di-upload
  dari PC.
- **Download file apa saja.** File dari Muse — termasuk lampiran
  chat (link blob: dan data:) — tersimpan ke folder Downloads
  Windows. Ada notifikasi kalau sudah selesai.
- **Update tanpa login ulang.** Data akun dan sesi login tersimpan
  di `%APPDATA%\Muse Multi-Account` yang tidak disentuh installer
  saat update — sesi yang sudah login tetap aman.

## Cara pakai

### Tambah akun

1. Di menu utama, klik **"＋ Tambah akun Muse"**.
2. Ketik nama akunnya (bebas, misal Dhy) lalu klik
   **"Tambah & buka"**.
3. Login ke Muse seperti biasa di halaman yang terbuka.
4. Ulangi untuk akun lain, sampai 10 akun.

### Pindah akun

Klik tombol nama akun (misal "Dhy ▾") di layar, lalu pilih akun
lain. Tidak perlu kembali ke menu utama.

### Ubah nama akun

Di menu utama, klik-kanan kartu akunnya, lalu "Ubah nama".

### Hapus akun

Di menu utama, klik tombol **×** di kartu akun, lalu konfirmasi.
Akun dan sesi loginnya ikut terhapus. Tidak ada tombol undo.

### Cek sisa token

Klik **"Cek token"** di kartu akun. Jendela akun itu dibuka (atau
difokuskan), lalu aplikasi mencoba membuka layar Usage akun tersebut
(Settings → General → Usage) dan membaca meter pemakaiannya:
persen sisa kuota mingguan, kapan reset, dan saldo token tambahan.
Begitu terbaca, angka tersimpan dan tampil di kartu akun, plus
toast "Token Dhy: sisa 26%".

Jujur saja: **pembacaan token itu best-effort.** Muse tidak punya
API publik untuk angka ini — aplikasi membacanya dari tampilan
layar Usage di dalam sesi login akun itu. Kalau Muse mengubah
tampilan Usage, angka bisa tidak terbaca (kartu menampilkan
"Token: belum terbaca") sampai aplikasi disesuaikan lagi. Angka
yang tampil selalu yang terakhir berhasil dibaca, lengkap dengan
jam terakhir dicek. Kalau akun belum login, token tidak bisa dibaca.

### Notifikasi "Muse selesai menjawab"

Tidak perlu diatur apa-apa. Begitu Muse selesai menjawab di akun
mana pun, muncul notifikasi: judulnya nama akun (misal "Dhy"),
isinya cuplikan awal jawabannya. Kalau cuplikan tidak ketemu,
isinya "Muse selesai menjawab".

- Notifikasi cuma muncul kalau sesi akun itu **tidak sedang dibuka**
  — kalau kamu sedang melihat jawabannya langsung, tidak ada notif.
- Klik notifikasi untuk membuka sesi akun itu.
- Tiap akun punya notifikasinya sendiri-sendiri, jadi notif Dhy
  dan Myon tidak saling menimpa.
- Akun yang dibisukan tetap menghitung statistik tapi tidak
  memunculkan notifikasi.

Jujur saja: deteksi "selesai"-nya menebak dari pertumbuhan teks
halaman muse.ai (script yang sama dengan Android v0.17+). Kalau
Muse mengubah tampilan halamannya, deteksi bisa gagal dan notif
tidak muncul. Aplikasi tetap jalan normal.

## Kenapa login-nya tidak ketuker

Di Electron, satu aplikasi bisa punya banyak "partition" — tiap
partition punya cookie, cache, dan localStorage sendiri. Aplikasi
ini memberi tiap akun partition sendiri (`persist:acc-01` s.d.
`persist:acc-10`) plus jendelanya sendiri, jadi data login
masing-masing akun tidak saling sentuh. Itulah kenapa satu akun
bisa tetap login walau akun lain dibuka.

## Batasan

- **Maksimal 10 akun.** Slotnya ditentukan dari awal. Kalau butuh
  lebih, slotnya harus ditambah di code.
- **Windows 10 / 11 64-bit.** Tidak ada versi 32-bit.
- **Installer unsigned.** SmartScreen akan muncul saat pertama
  dipasang (klik "Jalankan saja"). Sertifikat code signing
  berbayar belum ada.
- **Makan RAM.** Tiap akun yang terbuka makan sekitar 80–150 MB
  (Chromium per jendela). Tiga akun jalan bareng sekitar 250–450 MB.
- **Ini pembungkus web muse.ai, bukan aplikasi resmi Muse.** Kalau
  Muse mengubah sistem loginnya, sesi bisa ke-logout dan harus
  login ulang.
- **Download file yang sangat besar bisa lambat.** File yang
  di-download lewat lampiran chat dikirim lewat memori dulu,
  jadi file ratusan MB bisa terasa lambat.
- **Enter kirim pesan itu best-effort.** Kalau muse.ai mengubah
  tombol kirimnya, fitur ini perlu disesuaikan lagi.
- **Notifikasi juga best-effort.** Deteksinya mengawasi pertumbuhan
  teks halaman muse.ai; kalau tampilan halaman berubah, notif bisa
  tidak muncul.
- **Sisa token juga best-effort.** Angkanya dibaca dari layar Usage
  (Settings → General → Usage) di dalam sesi login tiap akun; tidak
  ada API resmi. Kalau Muse mengubah tampilan Usage, pembacaan bisa
  gagal dan kartu menampilkan "Token: belum terbaca".

## Buat yang mau ngoprek

Build otomatis jalan di GitHub Actions setiap push ke `main`
(workflow `Build Muse Multi-Account Windows`, runner
`windows-latest`). Hasilnya installer `.exe` + portable `.zip`
yang diunggah ke GitHub Release `v1.1.1-windows`.

Mau build sendiri (di Windows):

1. Clone repo ini.
2. `npm ci`
3. `npm run dist` — hasilnya di folder `dist/`.

Struktur proyek:

| File | Isinya |
| --- | --- |
| `src/main.js` | Main process: jendela dashboard + jendela akun, IPC, notifikasi, download, badge, cek update |
| `src/store.js` | Port AccountStore.kt + DashboardStore.kt (akun & statistik, JSON di %APPDATA%) |
| `src/updater.js` | Port UpdateChecker.kt (cek GitHub Releases, max 1x/hari) |
| `src/badge.js` | Badge taskbar (overlay icon jumlah belum dibaca) |
| `src/preload-account.js` | Bridge jendela akun + suntik 3 script Android |
| `src/preload-dashboard.js` | Bridge dashboard |
| `src/injected/enter-newline.js` | ENTER_NEWLINE_JS dari MuseActivity.kt (verbatim) |
| `src/injected/notify.js` | NOTIFY_JS dari MuseActivity.kt (verbatim) |
| `src/injected/token.js` | Pembaca sisa token dari layar Usage muse.ai (v1.1.0, best-effort) |
| `src/injected/download-bridge.js` | DOWNLOAD_BRIDGE_JS dari MuseActivity.kt (verbatim) |
| `src/injected/pill.js` | Tombol pill nama akun (drag + menu pindah akun) |
| `renderer/` | Dashboard: index.html + styles.css + renderer.js |
