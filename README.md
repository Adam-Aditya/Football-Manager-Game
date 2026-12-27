<<<<<<< HEAD
# Garuda FM27
=======
Football Management Simulation
>>>>>>> 2e4fe28eb9fea11510bf181af3af55bf99da73a6

Garuda FM27 adalah game simulasi manajemen sepak bola berbasis web yang berfokus pada karier pelatih/manajer dan kepemimpinan/presiden klub. Aplikasi berjalan sepenuhnya di browser sebagai SPA (*single-page application*), tanpa server backend atau akun pengguna.

Dibangun dengan Vue 3, TypeScript, Pinia, Vite, Tailwind CSS 4, serta aset ikon/bendera lokal. Semua simulasi kompetisi, pertandingan, ekonomi, transfer, dan penyimpanan progres dijalankan pada klien.

> README ini menjelaskan tampilan dan arsitektur aplikasi yang ada saat ini. Spesifikasi produk yang lebih panjang tetap tersedia di `PRD.md` dan `DESIGN.md`.

---

## Isi

- [Ringkasan fitur](#ringkasan-fitur)
- [Alur karier](#alur-karier)
- [Manajemen klub dan pemain](#manajemen-klub-dan-pemain)
- [Kompetisi dan pertandingan](#kompetisi-dan-pertandingan)
- [Transfer dan pinjaman](#transfer-dan-pinjaman)
- [Penyimpanan dan mata uang](#penyimpanan-dan-mata-uang)
- [Tech stack](#tech-stack)
- [Memulai pengembangan](#memulai-pengembangan)
- [Skrip npm](#skrip-npm)
- [Struktur proyek](#struktur-proyek)
- [Arsitektur aplikasi](#arsitektur-aplikasi)
- [Data dan aset](#data-dan-aset)
- [Alur penggunaan singkat](#alur-penggunaan-singkat)
- [Konfigurasi dan kustomisasi](#konfigurasi-dan-kustomisasi)
- [Build, verifikasi, dan troubleshooting](#build-verifikasi-dan-troubleshooting)
- [Dokumentasi terkait](#dokumentasi-terkait)
- [Kontribusi](#kontribusi)

---

## Ringkasan fitur

### Karier dan kepemimpinan

- Memulai karier sebagai:
  - pelatih klub;
  - pelatih tim nasional;
  - manajer menganggur / free agent; atau
  - presiden klub.
- Memilih klub dari pool yang tersedia pada wizard pembentukan karier.
- Melamar lowongan melalui Job Center saat berstatus menganggur.
- Menerima atau menolak tawaran melalui kotak masuk/inbox.
- Melacak lisensi kepelatihan, reputasi manajer, kontrak, gaji pribadi, dan aset pribadi.
- Menjalankan ekonomi klub/president, kepemilikan saham minoritas mayoritas, suntik dana, serta pengaturan/investasi fasilitas dan staf sesuai modul yang tersedia.

### Tim dan pemain

- Melihat dan mengelola skuad utama.
- Menyusun starting XI dan lineup, termasuk pergantian pemain cedera melalui mekanisme aplikasi.
- Melihat jadwal, informasi klub, staf, sejarah, trofi, akademi, dan modul tim lainnya.
- Membuka profil/detail pemain untuk melihat atribut, statistik, perkembangan, kontrak, riwayat transfer/pencapaian, nilai pasar, dan aksi terkait pemain.
- Melacak cedera, stamina/moral (sesuai implementasi data pemain), status kontrak, akademi, transfer list, dan loan list.

### Kompetisi

- Navigasi kompetisi terstruktur untuk kompetisi internasional dan liga/piala dari berbagai region.
- Melihat klasemen, jadwal, kalender, statistik pemain kompetisi, penghargaan akhir musim, serta hasil pertandingan.
- Menjalankan kalender musiman dan jeda internasional sesuai modul engine aplikasi.
- Mendukung data liga/piala untuk Indonesia dan Inggris, serta modul data kompetisi regional lain yang tersedia pada repository.

### Pertandingan

- Simulasi matchday instan atau live sesuai modal yang dipilih.
- Progres pertandingan berbasis menit dengan event dan statistik.
- Pengelolaan pergantian, perpanjangan waktu, adu penalti, serta status tampil hasil (bergantung jenis kompetisi).
- Mode lanjutan musim dan pemrosesan hasil akhir musim.

### Transfer dan pinjaman

- Melihat pasar transfer/pemain.
- Melakukan negosiasi transfer dan menerima/menanggapi tawaran masuk.
- Melakukan negosiasi pinjaman dengan pembagian gaji, biaya pinjaman, opsi beli, dan parameter lain yang didukung UI.
- Melacak kontrak yang mendekati masa akhir dan status permanen/pinjaman.

### Penyimpanan

- Menyimpan progres ke `localStorage`.
- Memuat save pada startup.
- Reset save dari UI.
- Melakukan migrasi/penyelarasan data lama pada save tertentu sesuai logika store.

---

## Alur karier

### Pilihan awal

Wizard pembentukan karier menyediakan pilihan jalur karier dan pemilihan tim/tim nasional. Setelah save dimuat atau karier baru dibuat, navigasi samping menyesuaikan role serta klub/timnas yang aktif.

Jalur utama yang didukung oleh UI:

1. **Pelatih klub** — memilih klub dan mengelola operasi tim.
2. **Pelatih tim nasional** — memilih tim nasional dan menggunakan modul timnas.
3. **Manajer menganggur** — memulai tanpa klub, membuka Job Center dan menunggu/mengajukan lamaran.
4. **Presiden klub** — memulai jalur kepemimpinan pada klub yang dipilih.

Nama mode internal dapat berbeda dari label UI; lihat `CareerSetupModal.vue`, `types/game.ts`, dan `gameStore.ts`.

### Job Center

Saat menganggur, aplikasi dapat menampilkan lowongan klub/tim nasional yang kosong dan informasi alasan lowongan, lisensi, reputasi, serta status lamaran. Lamaran diproses seiring kemajuan tanggal; hasilnya dapat diterima atau ditolak melalui inbox/tawaran.

### President & aset pribadi

Modul ekonomi presiden menghubungkan:

- keseimbangan aset/economy pribadi;
- gaji pribadi dan pendapatan;
- aset pribadi;
- kepemilikan saham;
- kontrol dana/upgrade klub;
- fasilitas dan staf yang didukung data/state.

Perilaku tepat bergantung pada mode karier, persentase kepemilikan, dan batasan yang ditentukan pada store.

---

## Manajemen klub dan pemain

### Modul Tim

Navigasi **Tim** akan tersedia untuk karier dengan klub aktif. Modul utama yang dirender dari komponen aplikasi meliputi:

- Skuad utama dan detail pemain.
- Taktik serta starting XI.
- Jadwal dan kalender klub.
- Informasi klub/economy/fasilitas.
- Staf dan akademi.
- Sejarah dan trofi klub.
- Panel transfer internal klub.

Beberapa fitur dapat dinonaktifkan atau disembunyikan menurut liga, role, atau status klub.

### Profil pemain

Profil pemain dapat menampilkan:

- identitas, usia, kewarganegaraan, posisi, dan foot;
- atribut spesifik posisi;
- overall/potential dan stamina/moral yang tersedia;
- nilai pasar dan riwayat/pergerakan nilai;
- kontrak dan gaji;
- status permanen/pinjaman;
- statistik musim;
- perkembangan dan scouting;
- riwayat karier/achievements;
- aksi pantauan, scrapbook, daftar jual/pinjaman, dan aksi negosiasi yang relevan.

---

## Kompetisi dan pertandingan

### Cakupan data regional

Repository memiliki modul data untuk beberapa region dan kompetisi, antara lain:

- Indonesia;
- Inggris;
- Jepang;
- Arab Saudi;
- Maroko;
- Spanyol;
- Italia;
- Jerman;
- Brasil;
- Argentina;
- tim nasional.

Ketersediaan pada UI dapat berbeda sesuai modul yang telah diaktifkan pada state/routing saat ini.

### Jenis modul yang tersedia

Area kompetisi dibangun menggunakan engine utilitas terpisah, seperti:

- jadwal liga dan kalender;
- kompetisi domestik Piala;
- regulasi liga;
- kualifikasi Piala Dunia;
- Nations League;
- sistem statistik kompetisi;
- penghargaan akhir musim;
- promosi/degradasi.

Nama engine aktual dapat dilihat pada `src/utils/` dan dipanggil dari store serta komponen terkait.

### Pertandingan

Alur umum pertandingan:

1. Fixture dipilih dari jadwal/Matchday.
2. Aplikasi membuka matchday atau live match modal.
3. State pertandingan diperbarui berbasis simulasi.
4. Event, statistik, rating, dan hasil ditulis ke state.
5. Jadwal/klasemen/periode musim diproses melalui store.

Untuk match engine live, aplikasi dapat menampilkan timeline event, scoreboard, statistik tim/pemain, dan pengganti—bila tersedia pada pertandingan tersebut.

---

## Transfer dan pinjaman

Modul transfer menggunakan beberapa komponen terpisah:

- **Pasar transfer** untuk daftar pemain dan filter.
- **Negosiasi transfer** untuk tawaran permanen.
- **Tawaran masuk** untuk memutuskan tawaran terhadap pemain klub.
- **Negosiasi pinjaman** untuk parameter peminjaman.
- **Kontrak/pembaharuan** untuk reminder dan negosiasi kontrak.

Data negosiasi disimpan dalam state Pinia/store dan dievaluasi oleh logika yang ada pada game store serta komponen modal.

---

## Penyimpanan dan mata uang

### LocalStorage

Game menyimpan save pada origin/browser yang sama menggunakan kunci:

```text
garuda_fm27_save_v1
```

Sebagian besar state persisten diserialisasikan dari Pinia store ke payload JSON. Beberapa save lama dapat menerima migrasi/seed saat dimuat. Menghapus LocalStorage atau memakai profil browser/origin berbeda dapat membuat save tidak tersedia.

### Save dan reset

- Tombol **Simpan** pada UI memanggil save store.
- Tombol **Reset** menghapus save kemudian memulai kembali alur setup sesuai implementasi UI.
- Beberapa aksi aplikasi juga memanggil penyimpanan otomatis.

### Mata uang

UI mendukung tampilan mata uang IDR atau EUR melalui formatter. Nilai yang ditampilkan dapat dikonversi memakai kurs tetap yang dikonfigurasi pada aplikasi dan bukan kurs pasar real-time.

---

## Tech stack

| Area | Teknologi |
| --- | --- |
| Framework UI | Vue 3, Composition API, `<script setup>` |
| Bahasa | TypeScript |
| State management | Pinia |
| Build/dev server | Vite |
| Styling | Tailwind CSS 4 + `@tailwindcss/vite` |
| Ikon | Lucide Vue Next |
| Bendera | `flag-icons` |
| Penyimpanan | Browser `localStorage` |

Versi aktual semua dependensi ada pada `package.json` dan `package-lock.json`.

---

## Memulai pengembangan

### Prasyarat

- Node.js 18+ (Node.js LTS disarankan).
- npm.

### Instalasi

```bash
npm ci
```

Gunakan `npm install` saat perlu mengubah dependency atau memperbarui lockfile.

### Menjalankan development server

```bash
npm run dev
```

Buka URL yang ditampilkan Vite, umumnya `http://localhost:5173`.

---

## Skrip npm

| Skrip | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan Vite development server. |
| `npm run build` | Menjalankan `vue-tsc -b`, lalu membuat bundle produksi Vite. |
| `npm run preview` | Menyajikan hasil build produksi secara lokal untuk pemeriksaan. |

---

## Struktur proyek

```text
C:\Game Football
├── public/
│   ├── favicon.svg
│   ├── icons.svg
│   └── logos/
├── src/
│   ├── components/         # Tampilan, panel, wizard, dan modal
│   ├── config/             # Konfigurasi kalender
│   ├── data/               # Data klub, negara, pemain, aset, dan region
│   ├── stores/
│   │   └── gameStore.ts    # State, getters, actions, save/load utama
│   ├── types/
│   │   └── game.ts         # Model tipe domain aplikasi
│   ├── utils/              # Engine kompetisi, jadwal, transfer, nilai pasar, dll.
│   ├── App.vue             # Shell aplikasi dan routing/navigasi internal
│   ├── main.ts             # Bootstrap Vue dan Pinia
│   └── style.css           # Gaya global
├── DESIGN.md
├── PRD.md
├── README.md
├── package.json
├── package-lock.json
├── tsconfig*.json
└── vite.config.ts
```

---

## Arsitektur aplikasi

### Entry point

- `src/main.ts` membuat aplikasi Vue dan Pinia.
- `src/App.vue` menjadi shell utama: sidebar/topbar, navigasi internal, dan modal global.
- `src/components/` berisi layar serta modal yang dirender dari state store.

### State management

`src/stores/gameStore.ts` adalah pusat state aplikasi. Store memuat:

- state karier/manajer;
- klub dan pemain;
- fixture/hasil kompetisi;
- event dan save;
- actions simulasi serta transaksi;
- save/load/reset LocalStorage;
- getter untuk data turunan yang digunakan komponen.

Karena store ini besar, perubahan fitur sebaiknya dilakukan mengikuti pola yang sudah ada pada actions/getters store dan komponen pemanggil.

### Tipe dan data

- `src/types/game.ts` berisi model TypeScript domain.
- `src/data/` berisi data statis yang diimport aplikasi.
- `src/utils/` berisi engine/utilitas yang sebaiknya tidak mengakses DOM kecuali memang diperlukan.

---

## Data dan aset

### Modul data

Beberapa file data utama:

- `clubs.ts`, `englishClubs.ts`, dan file klub regional;
- `nationalTeams.ts`, `fifaCountries.ts`;
- `realPlayers.ts`, `playerNames.ts`, `positions.ts`;
- `personalAssets.ts`;
- `regions.ts`;
- `reserveClubs.ts`;
- engine-specific youth/data modules.

Nama dan cakupan dapat berkembang seiring kompetisi ditambahkan pada UI/store.

### Logo

- Logo publik disimpan di `public/logos/`.
- Referensi logo beberapa klub dapat dikelola melalui data club dan modul `clubLogos.ts`.
- Pastikan path `logoUrl` atau nama file yang dirujuk tersedia agar fallback UI bekerja dengan benar.

### Lisensi aset

Jangan menambahkan logo/pemain/foto/branding berlisensi tanpa izin distribusi yang sesuai. Pastikan README atau dokumentasi aset diperbarui ketika menambahkan sumber eksternal.

---

## Alur penggunaan singkat

1. Jalankan `npm run dev`.
2. Buka aplikasi melalui URL Vite.
3. Buat karier baru dari wizard atau muat save yang tersedia.
4. Pilih route internal seperti Dashboard, Tim, Kompetisi, Pemain/Transfer, President & Aset, atau Job Center.
5. Jalankan pertandingan atau lanjutkan tanggal musiman.
6. Simpan progres bila diperlukan.
7. Gunakan Reset untuk memulai karier baru.

---

## Konfigurasi dan kustomisasi

- Dependency/plugin UI dibaca dari `package.json` dan `vite.config.ts`.
- Klub dan tim nasional dapat ditambah/diubah pada modul di `src/data/`.
- Tipe domain ditambah/diperbarui pada `src/types/game.ts`.
- Engine kompetisi berada pada `src/utils/`; nama dan format file dapat menjadi acuan untuk pembagian modul baru.
- Navigasi dan kontrol global berada pada `src/App.vue`.
- Gaya global berada pada `src/style.css`; komponen sebagian besar dapat memakai utility Tailwind maupun style lokal.
- Kurs dan formatter mata uang perlu diperiksa pada utility/state tempat angka mata uang diformat.

---

## Build, verifikasi, dan troubleshooting

### Verifikasi perubahan

Untuk perubahan kode atau data:

```bash
npm run build
```

Perintah tersebut menjalankan pemeriksaan tipe Vue/TypeScript lalu build produksi.

Untuk pengujian manual:

1. Jalankan `npm run dev`.
2. Buat save baru.
3. Uji jalur yang berkaitan.
4. Reload halaman untuk memastikan load save.
5. Uji pada viewport/warna tema yang relevan.

Repository saat ini tidak mencantumkan skrip test otomatis pada `package.json`.

### Masalah umum

**Dependency hilang atau versi tidak sinkron**

```bash
npm ci
```

**Port development sudah dipakai**

```bash
npm run dev -- --port 5174
```

**Save lama gagal dimuat**

- Periksa Console browser untuk error parsing/migrasi.
- Hapus atau backup save pada origin yang sama bila perlu; perubahan/ reset LocalStorage dapat menghapus progres.
- Jangan menghapus save pengguna tanpa konfirmasi bila file tersebut adalah data nyata.

**Type-check/build gagal**

- Pastikan Node/npm sesuai prasyarat.
- Jalankan ulang `npm ci`.
- Periksa error `vue-tsc` pada terminal; karena store/tipe aplikasi besar, kesalahan tipe sering berasal dari perubahan model domain atau import komponen.

---

## Dokumentasi terkait

- [PRD.md](./PRD.md) — spesifikasi produk dan ruang lingkup fitur.
- [DESIGN.md](./DESIGN.md) — arsitektur, model data, engine, dan desain UI/UX.

---

## Kontribusi

1. Buat branch terpisah untuk fitur/perbaikan.
2. Ikuti pola komponen, store, tipe, dan utility yang sudah ada.
3. Hindari perubahan data berlisensi atau save format secara diam-diam.
4. Jalankan `npm run build` sebelum commit.
5. Sertakan ringkasan perubahan, area terdampak, dan langkah validasi pada commit/PR.
6. Untuk perubahan save atau tipe domain, pertimbangkan kompatibilitas save lama dan migrasi.
