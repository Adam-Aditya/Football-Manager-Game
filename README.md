# Garuda FM27 — Football Management Simulation

**Garuda FM27** adalah game simulasi manajemen sepak bola berbasis web desktop bergaya *Football Manager (FM27)* yang dibangun dengan **Vue 3**, **TypeScript**, **Tailwind CSS**, dan **Pinia**. Game ini menghadirkan progresi karier **Pelatih / Manajer → Presiden Klub**, piramida kompetisi lengkap di **Indonesia (Asia)** dan **Inggris (Eropa)**, bursa transfer & peminjaman dua arah, akademi pemain muda, serta simulasi matchday interaktif yang berjalan langsung di browser tanpa memerlukan backend.

---

## Ringkasan Dunia Game & Fitur Utama

### 1. Karier & Kepemilikan Klub
- **4 Jalur Awal Karier:** Pelatih Klub (`manager_club`), Pelatih Tim Nasional (`manager_international`), Pelatih Menganggur (`manager_unemployed`), atau langsung menjadi Presiden Klub (`president`).
- **Job Center & Lisensi Kepelatihan:** Melamar lowongan klub/timnas yang benar-benar `vacant` (beserta alasan: `Dipecat`, `Mengundurkan Diri`, `Putus Kontrak`, `Kontrak Berakhir`) dengan evaluasi berbasis lisensi (`AFC C/B/A/Pro`) dan balasan resmi di **Kotak Masuk (Inbox)**.
- **Progresi ke Presiden Klub:** Kelola gaji pribadi dan portofolio aset (`personalAssets.ts`), beli saham minoritas hingga 25% di klub lain, atau akuisisi **>= 51% saham** klub sendiri untuk membuka kendali penuh: bebas pemecatan, suntikan dana pribadi, dan upgrade fasilitas/staf secara langsung.

### 2. Kompetisi Lintas Region (226 Klub Aktif + 12 Cadangan)
- **Asia → Indonesia (62 Klub Aktif + 6 Cadangan):**
  - **Super League** (18 klub, `Profesional`, 34 pekan, 3 degradasi).
  - **Championship** (20 klub: Grup Barat & Timur, `Profesional`, 27 pekan reguler + Final Juara 1–2, Perebutan Juara 3 promosi, & Play-off Degradasi).
  - **Liga Nusantara** (24 klub: Grup A, B, C, `Semi-Profesional`, Nov–Feb + play-off rotasi 6 klub cadangan).
  - **I.League Cup** (38 klub: 2 *bye* ke 8 Besar + 12 grup A–L @ 3 klub; sistem gugur 1 leg dengan tuan rumah otomatis untuk kasta/peringkat lebih rendah).
- **Eropa → Inggris (164 Klub Aktif + 6 Cadangan):**
  - **6 Kasta Liga:** Premier League (20), EFL Championship (24), EFL League One (24), EFL League Two (24), National League (24, `Semi-Profesional`), dan **National League North / South** (48 klub dalam 1 menu gabungan dengan sub-tab `North` | `South` + 6 klub cadangan Tier 7).
  - **3 Piala Domestik:** **FA Cup**, **Carabao Cup / EFL Cup**, dan **FA Community Shield**.
- **Internasional:** Ranking Dunia FIFA (`nationalTeams.ts`) dan 4 jendela **Jeda Internasional** (`Sep/Okt`, `Nov`, `Mar`, `Jun`) khusus liga berstatus `Profesional`.

### 3. Manajemen Tim, Taktik, Akademi & Detail Pemain
- **Menu Tim (7 Tab):** `Skuad Utama`, `Taktik` (Starting XI + 7 Bangku Cadangan, wajib 1 GK sehat, `autoReplaceInjuredPlayers`), `Jadwal Pertandingan`, `Info` (Budget & Gaji Dinamis, Sejarah Klub, Upgrade Fasilitas `1–5★`), `Staf` (Head Scout & Fisioterapis), `Trofi Klub` (resmi vs tidak resmi), dan `Akademi` (promosi pemain muda sesuai batas skuad liga).
- **Detail Pemain (`/player/:id`):** 10 atribut spesifik per posisi (skala 1–100 dengan 4 warna badge), grafik **Nilai Pasar Dinamis** dengan multiplier kompetisi, tab **Perkembangan** dari Head Scout, riwayat statistik kiper (`Cleansheet`), riwayat transfer, pencapaian (`Tim Nasional`, `Klub`, `Individu`), dan aksi Scrapbook/Pantauan/Daftar Jual/Daftar Pinjaman.

### 4. Regulasi, Bursa Transfer & Matchday
- **Regulasi Liga Indonesia 2026/2027:** Batas skuad dinamis (`35` SL/Championship, `30` Liga Nusantara), kuota pemain asing (`11/9/7` di Super League, `3` di Championship, `0` di Liga Nusantara), serta penguncian maksimal **3 pemain asing** di **I.League Cup**.
- **Transfer & Peminjaman Dua Arah:** Jendela transfer terpisah per kasta, pinjaman `half_season` / `full_season` dengan negosiasi `wageSplit`, `loanFee`, dan `optionToBuy`, pengingat kontrak 6 bulan & 1 bulan sebelum habis, serta tawaran masuk dari klub AI.
- **Matchday Live & Hasil Instan:** Simulasi menit 1–90 (+ *Extra Time* & *Adu Penalti*), maksimal 5 pergantian (+1 ET), statistik xG/Shots/Possession, penanda bintang **MOTM**, serta tombol **Simulasi Otomatis (1 Laga)**.

---

## Tech Stack
- **Core:** Vue `^3.5.48`, TypeScript `~6.0.3`, Vite `^8.4.5`
- **State & Storage:** Pinia `^4.1.1` + LocalStorage (`garuda_fm27_save_v1`)
- **UI & Assets:** Tailwind CSS `^4.3.5`, `lucide-vue-next` `^1.0.0`, `flag-icons` `^7.9.0`

---

## Struktur Direktori
```text
c:\Game Football
├── PRD.md                  # Product Requirements Document lengkap
├── DESIGN.md               # Dokumentasi Arsitektur Teknis, Data & UI/UX
├── README.md               # Panduan proyek & instalasi
├── package.json            # Dependensi & skrip npm
└── src/
    ├── App.vue             # Shell aplikasi, sidebar, topbar & routing view
    ├── components/         # 25 komponen UI & modal (Dashboard, Tim, Kompetisi, Matchday, dll.)
    ├── data/               # Database statis (clubs, englishClubs, realPlayers, nationalTeams, dll.)
    ├── stores/             # Pinia store utama (gameStore.ts)
    ├── types/              # Definisi tipe TypeScript (game.ts)
    └── utils/              # Engine simulasi (match, schedule, cups, marketValue, squad, injury)
```

---

## Instalasi & Menjalankan Proyek

### Prasyarat
- **Node.js** (disarankan v18+ / v20+) dan **npm**.

### Perintah
```bash
# 1. Pasang seluruh dependensi
npm install

# 2. Jalankan server pengembangan (Vite)
npm run dev

# 3. Cek tipe TypeScript & build produksi
npm run build

# 4. Preview hasil build produksi secara lokal
npm run preview
```

---

## Penyimpanan & Kustomisasi
- **Save / Load:** Progres permainan disimpan otomatis maupun manual ke `localStorage` dengan kunci `garuda_fm27_save_v1`. Gunakan tombol **Simpan** atau **Reset** di bagian bawah sidebar kiri.
- **Mata Uang:** Klik tombol `IDR` / `EUR` di pojok kanan atas untuk mengganti tampilan mata uang (`1 EUR = Rp 17.000`).
- **Logo Klub & Bendera:** Logo klub dapat diatur melalui `logoUrl` di `src/data/clubs.ts` / `src/data/englishClubs.ts` atau file lokal di `public/logos/<slug-klub>.png`. Bendera negara dirender offline melalui `CountryFlag.vue` dan paket `flag-icons`.

---

## Dokumentasi Terkait
- [PRD.md](file:///c:/Game%20Football/PRD.md) — Spesifikasi lengkap seluruh fitur, aturan kompetisi, regulasi, dan alur gameplay.
- [DESIGN.md](file:///c:/Game%20Football/DESIGN.md) — Detail arsitektur kode, model data, mesin simulasi, dan desain antarmuka.
