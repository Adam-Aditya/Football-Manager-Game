# Product Requirements Document (PRD) — Garuda FM27

## 1. Ringkasan Produk
**Garuda FM27** adalah aplikasi web simulasi manajemen sepak bola bergaya *Football Manager Mobile / FM27* dengan desain **Dark Mode** berorientasi *landscape*. Game ini menggabungkan manajemen taktik dan skuad di pinggir lapangan dengan progresi karier jangka panjang dari **Pelatih / Manajer** hingga menjadi **Presiden Klub** (`>= 51%` kepemilikan saham), mencakup piramida kompetisi **Indonesia (Asia)** dan **Inggris (Eropa)**, piala domestik, regulasi skuad nyata, bursa transfer & peminjaman dua arah, akademi pemain muda, serta simulasi pertandingan interaktif.

---

## 2. Tujuan & Prinsip Desain Produk
- **Berjalan Mandiri di Browser (Client-Side First):** Seluruh simulasi pertandingan, kalender musim, ekonomi klub, dan penyimpanan progres berjalan di sisi klien menggunakan **Pinia + LocalStorage** (`garuda_fm27_save_v1`) dengan tombol **Simpan** dan **Reset**.
- **Pemisahan Data Modular:** Seluruh data klub, pemain seed, posisi, tim nasional, aset pribadi, dan region dipisahkan di `src/data/` agar mudah diperbarui atau dihubungkan ke API/database eksternal di masa mendatang.
- **Konversi Mata Uang Real-Time:** Mendukung pergantian tampilan mata uang antara **IDR (`Rp`)** dan **EUR (`€`)** dengan kurs tetap `1 EUR = Rp 17.000` di top bar.

---

## 3. Alur Mulai Game Baru & Progresi Karier

### 3.1 Pemilihan Peran Awal (`CareerSetupModal.vue`)
Saat memulai permainan baru, pengguna memilih salah satu dari 2 peran utama:
1. **Pelatih / Manajer** — bercabang menjadi 3 jalur awal (`CareerStartMode`):
   - **Klub (`manager_club`):** Memilih langsung klub aktif dari seluruh region (**Asia → Indonesia** dan **Eropa → Inggris**) dengan filter **Region**, **Negara**, **Liga / Divisi**, dan **Kotak Pencarian** (klub *pool* cadangan tidak ditampilkan sebelum promosi).
   - **Tim Nasional (`manager_international`):** Memulai karier sebagai pelatih tim nasional (`NationalTeamView.vue`).
   - **Menganggur (`manager_unemployed`):** Memulai sebagai *Free Agent Manager* tanpa klub.
2. **Presiden Klub (`president`):** Langsung memulai sebagai pemilik mayoritas (`>= 51%` saham) klub pilihan dengan kendali penuh atas anggaran, suntikan dana pribadi, staf, dan upgrade fasilitas langsung.

### 3.2 Karier Menganggur, Job Center & Kotak Masuk (`JobCenterView.vue`)
- **Penyembunyian Menu Dinamis:** Selama berstatus `manager_unemployed` dan belum terikat klub/timnas, menu **Tim**, **Pemain**, dan **Presiden & Aset** disembunyikan dari sidebar; top bar menampilkan badge **`Tidak Ada Klub (Free Agent Manager)`** beserta **Lisensi Kepelatihan (`AFC C/B/A/Pro`)** dan **Reputasi**.
- **Validasi Lowongan Ketat:** **Job Center** hanya menampilkan klub atau tim nasional yang benar-benar tidak memiliki pelatih (`vacant`), disertai kolom alasan lowongan (`VacancyReason`): `Dipecat`, `Mengundurkan Diri`, `Putus Kontrak`, atau `Kontrak Berakhir`.
- **Alur Lamaran:** Lamaran berstatus `Menunggu Tanggapan`, lalu diproses saat tanggal maju (`LANJUTKAN`) dan dibalas melalui **Kotak Masuk (Inbox)** dengan surat tawaran kontrak (`Terima Kontrak` / `Tolak Tawaran`) atau penolakan berbasis lisensi/reputasi.

### 3.3 Ekonomi Pribadi & Progresi Presiden (`PresidentEconomyView.vue`)
- Manajer menerima gaji bulanan pribadi (`monthlySalaryIdr`) yang masuk ke `personalBalanceIdr`.
- **Aset Pribadi (`personalAssets.ts`):** Pembelian aset kategori `investment`, `facility`, dan `lifestyle` untuk menambah pemasukan pasif, reputasi, dan loyalitas suporter.
- **Saham Minoritas & Mayoritas:**
  - Dapat membeli saham minoritas hingga `25%` di klub lain (`minorityStakes`).
  - Dapat membeli saham klub yang sedang dilatih; saat kepemilikan mencapai **`>= 51%`**, status otomatis berubah menjadi **Club President & Manager** (`isClubPresident = true`), bebas dari pemecatan, dapat melakukan **Suntik Dana Pribadi (`injectClubFunds`)**, dan meningkatkan staf/fasilitas secara langsung.

---

## 4. Struktur Kompetisi Dunia (`CompetitionsView.vue`)

Navigasi kompetisi disusun secara hierarkis: **Internasional** | **Asia → Indonesia** | **Eropa → Inggris** (beserta slot region Eropa lainnya seperti Spanyol, Italia, Jerman, Prancis yang berstatus *Segera Hadir*).

### 4.1 Internasional & Jeda Internasional
- **Ranking Dunia Timnas (`nationalTeams.ts`):** Daftar negara beserta konfederasi (`AFC`, `UEFA`, `CONMEBOL`, `CAF`, `CONCACAF`, `OFC`), peringkat FIFA, poin, dan status pelatih.
- **Jeda Internasional (`INTERNATIONAL_BREAK_WEEKS`):** Terdiri dari 4 jendela per musim — **Sep/Okt** (pekan 7–8), **November** (pekan 15), **Maret** (pekan 32), dan **Juni** (pekan 39). Jeda ini **hanya berlaku pada liga berstatus `Profesional`**; liga `Semi-Profesional` tetap berjalan normal.

### 4.2 Asia → Indonesia (62 Klub Aktif + 6 Cadangan)
| Kompetisi | Kasta | Status | Jumlah Klub | Jadwal Resmi | Format & Promosi / Degradasi |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Super League** | Tier 1 | `Profesional` | 18 | Agu – Mei | *Double round-robin* (34 pekan). 3 terbawah otomatis degradasi ke Championship. |
| **Championship** | Tier 2 | `Profesional` | 20 (Barat 10, Timur 10) | Pertengahan Sep – Mei | *Triple round-robin* (27 pekan reguler). **Promosi (3):** Final Juara Barat vs Juara Timur (keduanya otomatis promosi) + Perebutan Juara 3 (Peringkat 2 Barat vs Peringkat 2 Timur untuk tiket ke-3). **Degradasi (3):** Peringkat 10 Barat & Timur otomatis + Play-off Peringkat 9 Barat vs Timur. |
| **Liga Nusantara** | Tier 3 | `Semi-Profesional` | 24 (Grup A, B, C @ 8) + 6 cadangan | Pertengahan Nov – Feb | Fase grup + babak play-off promosi/degradasi dengan rotasi dari `reserveClubs.ts`. |
| **I.League Cup** | Piala | — | 38 (18 SL + 20 Champ) | Sep/Okt – Mei (tengah pekan) | Peringkat 1–2 Super League musim lalu *bye* ke 8 Besar. 36 klub lainnya dibagi acak ke 12 grup (A–L @ 3 klub, *single round-robin*). Juara grup lolos ke **12 Besar → 8 Besar → Semifinal → Final**. Semua fase gugur **1 leg**: tim dengan kasta/peringkat musim lalu lebih rendah otomatis menjadi **Tuan Rumah `(H)`**; Final di tempat netral. Imbang 90' → *Extra Time* → *Adu Penalti*. |

### 4.3 Eropa → Inggris (164 Klub Aktif + 6 Cadangan)
| Kompetisi | Kasta | Status | Jumlah Klub | Format & Keterhubungan |
| :--- | :--- | :--- | :--- | :--- |
| **Premier League** | Tier 1 | `Profesional` | 20 | *Double round-robin* (38 pekan); 3 terbawah degradasi ke EFL Championship. |
| **EFL Championship** | Tier 2 | `Profesional` | 24 | 46 pekan; promosi langsung + play-off (`EnglishPlayoffBracket`); 3 terbawah degradasi. |
| **EFL League One** | Tier 3 | `Profesional` | 24 | 46 pekan; promosi langsung + play-off; 4 terbawah degradasi. |
| **EFL League Two** | Tier 4 | `Profesional` | 24 | 46 pekan; promosi langsung + play-off; 2 terbawah degradasi ke National League. |
| **National League** | Tier 5 | `Semi-Profesional` | 24 | 46 pekan (mencakup Boreham Wood & Southend United); promosi ke League Two, degradasi ke North/South. |
| **National League North / South** | Tier 6 | `Semi-Profesional` | 48 (North 24, South 24) + 6 cadangan Tier 7 | Digabung dalam **1 menu kompetisi** dengan sub-tab grup **`North`** \| **`South`**, statistik pemain & awarding gabungan, serta play-off promosi & rotasi degradasi Tier 7. |
| **FA Cup** (`en_fa_cup`) | Piala | — | Seluruh 164 klub | 11 babak (`qual_1` s/d `final`): Tier 6 mulai di Kualifikasi, Tier 3–5 masuk di Putaran 1, Tier 1–2 masuk di Putaran 3. |
| **Carabao Cup** (`en_carabao_cup`) | Piala | — | Klub EFL & PL | 7 babak (`round_1` s/d `final`) di sela pekan liga. |
| **FA Community Shield** (`en_community_shield`) | Piala | — | 2 klub | Laga pembuka musim antara Juara Premier League vs Juara FA Cup (atau Runner-up PL). |

---

## 5. Regulasi Skuad & Batas Pemain (`leagueRegulations.ts`)

| Kompetisi | Maks. Skuad (`maxSquadSize`) | Kuota Pemain Asing (Non-WNI) | Aturan Usia & Tambahan |
| :--- | :--- | :--- | :--- |
| **Super League** | **35** | Skuad: **11**, DSP: **9**, Lapangan: **7** | Minimal **3 pemain lokal U-23** terdaftar di skuad. Pemain naturalisasi berstatus WNI dihitung lokal. |
| **Championship (ID)** | **35** | Skuad: **3**, DSP: **3**, Lapangan: **3** | Wajib **minimal 1 starter lokal U-21** (`requireU21Starter`). |
| **Liga Nusantara** | **30** | **0** (100% lokal WNI) | Maks. **5 pemain senior (>23 thn)** di Starting XI, min. **8 pemain U-23** di skuad, aturan *1 klub per musim*. |
| **I.League Cup** | Mengikuti liga klub | Maks. **3 pemain asing terdaftar & dikunci** (`registeredCupForeignPlayerIds`) | Pemain asing di luar 3 nama terdaftar tidak dapat masuk DSP (XI maupun Bangku Cadangan) pada laga I.League Cup. |
| **Liga Inggris (Tier 1–6)** | **35** | Tanpa batasan kuota asing khusus | Counter badge di sidebar **Tim** (`X/max`) dihitung real-time: pemain permanen + pinjaman masuk (`on_loan`), tidak termasuk `loaned_out` dan pemain Akademi. |

---

## 6. Manajemen Tim, Fasilitas & Detail Pemain

### 6.1 Halaman Tim (`TeamView.vue` — 7 Tab)
Mengadopsi gaya **Dark Mode FM Mobile** dengan indikator 7 titik di header dan panah navigasi:
1. **Skuad Utama:** Tabel skuad lengkap dengan kolom **`Status Skuad` | `Umur` | `Overall`**, badge **`CEDERA`/`SAKIT`**, penanda **`Jual`/`Pinjam`**, filter lini, sorting (termasuk berdasarkan Umur), serta mode tampilan Atribut/Kontrak/Statistik.
2. **Taktik:** Visual formasi aktif, pemilihan **Starting XI (11 pemain)** dan **Bangku Cadangan (7 pemain)**. Wajib menempatkan tepat **1 Kiper (`GK`) sehat** di slot kiper dan **10 pemain outfield** menyesuaikan posisi formasi. Dilengkapi tombol `Otomatis Pilih XI Terbaik` serta perlindungan `autoReplaceInjuredPlayers`.
3. **Jadwal Pertandingan:** Filter (`Semua`, `Liga`, `Piala`, `Mendatang`, `Hasil`), tombol **Mainkan Match** (live) dan **Simulasi Otomatis (1 Laga / Hasil Instan)**.
4. **Info:** Identitas klub, ringkasan Budget Transfer & Sisa Gaji Mingguan, Target Musim, **Sejarah (`ClubHistoryPanel.vue` — `seasonHistory`)**, dan **Fasilitas Latihan & Akademi (`1–5★`)**:
   - **POV Pelatih (`< 51%` saham):** Tombol **`Request Upgrade`** mengirim pengajuan ke Presiden via Inbox dengan estimasi biaya & masa tunggu.
   - **POV Presiden (`>= 51%` saham):** Tombol berubah menjadi **`Upgrade`** yang langsung mengeksekusi peningkatan dari Budget Transfer.
   - Mencapai bintang 5 menampilkan badge **`Maksimal (5★)`**.
   - Rating awal klub Indonesia disesuaikan realistis (`1.0–3.5★`) dibanding klub Inggris (`hingga 5★`).
5. **Staf:** Manajemen pelatih, **Head Scout** (memengaruhi akurasi laporan perkembangan), dan **Fisioterapis / Dokter Tim** (mempercepat pemulihan cedera).
6. **Trofi Klub (`ClubTrophiesPanel.vue`):** Ringkasan trofi resmi (`Dunia`, `Benua`, `Liga Domestik`, `Piala Domestik`, `Total Resmi`) + tabel filterable (`Semua`, `Resmi`, `Tidak Resmi`, `Domestik`, `Benua & Dunia`).
7. **Akademi:** Daftar talenta muda (15–19 thn) hasil `generateAcademyRegen` yang dipengaruhi bintang `youthAcademy`, lengkap dengan tombol **`Promosikan`** (otomatis terkunci jika skuad utama mencapai `maxSquadSize`).

### 6.2 Halaman Profil Klub Lain (`/club/:id` — `ClubProfileView.vue`)
Menyediakan mode scouting 4 tab (`Skuad Utama`, `Jadwal Pertandingan`, `Info`, `Trofi Klub`). Data finansial internal (**Budget Transfer** dan **Gaji Mingguan**) disembunyikan dari tampilan scouting, dan tombol aksi pemain diganti menjadi **`Lihat Detail`** serta **`Ajukan Tawaran` / `Ajukan Pinjaman`**.

### 6.3 Halaman Detail Pemain (`/player/:id` — `PlayerDetailView.vue`)
- **Skema 10 Atribut Spesifik per Posisi** (skala 1–100) untuk 11 posisi (`GK`, `CB`, `LB`, `RB`, `DM`, `CM`, `AM`, `LW`, `RW`, `SS`, `ST`) dengan pewarnaan otomatis (`80–100` Hijau, `60–79` Biru, `40–59` Kuning/Oranye, `1–39` Merah).
- **Tab Navigasi:**
  - **Pemain Skuad Sendiri (7 Tab):** `Profil Pemain` | `Pribadi Pemain` | **`Perkembangan`** *(laporan Head Scout)* | `Nilai Pasar` *(grafik riwayat `marketValueHistory` & rekor `peakMarketValue`)* | `Riwayat Pemain` *(termasuk kolom `Cleansheet` untuk kiper)* | `Riwayat Transfer` | `Pencapaian Pemain` *(kategori `Tim Nasional`, `Klub`, `Individu`)*.
  - **Pemain Luar Skuad (6 Tab):** Tanpa tab `Perkembangan`.
- **Aksi Footer:** `Masuk ke Scrapbook`, `Pantau Perkembangan` (untuk pemain luar), `Tambahkan ke Daftar Jual` / `Daftar Pinjaman` (untuk pemain sendiri non-`on_loan`), `Negosiasi Kontrak`, serta `Ajukan Tawaran` / `Ajukan Pinjaman`.

---

## 7. Bursa Transfer, Peminjaman & Ekonomi Dinamis

### 7.1 Pusat Pemain (`TransferMarketView.vue` — 5 Tab)
1. **`Bursa Transfer`:** Log kronologis seluruh transaksi (`GlobalTransferLog`) lintas liga lengkap dengan filter kompetisi, tipe transaksi (`Pembelian`, `Penjualan`, `Free Transfer`, `Peminjaman`, `Dilepas`), dan pencarian.
2. **`Cari Pemain`:** Pencarian database seluruh pemain dunia dengan filter posisi, usia, OVR, status kontrak, dan negara.
3. **`Pemain Rekomendasi`:** Rekomendasi hasil kerja pemandu bakat.
4. **`Daftar Scrapbook`:** Pemain yang ditandai manual lewat tombol `Masuk ke Scrapbook`.
5. **`Daftar Pantauan`:** Pemain luar skuad yang sedang atau selesai dipantau perkembangannya oleh Head Scout.

### 7.2 Jadwal Bursa Transfer per Kasta (`getLeagueTransferWindowStatus`)
- **Super League & Championship (ID):** Awal musim `1 Jul – 30 Sep`, Paruh musim `1 – 31 Jan`.
- **Liga Nusantara:** Awal musim `1 Okt – 30 Nov`, Paruh musim `15 – 31 Des`.
- **Liga Inggris (Tier 1–6):** Awal musim `1 Jul – 1 Sep`, Paruh musim `1 – 31 Jan`.
- Di luar jendela transfer, transaksi beli/jual antar klub dikunci (namun perekrutan *Free Agent* dan promosi Akademi tetap dapat dilakukan).

### 7.3 Sistem Peminjaman Dua Arah (`LoanNegotiationModal.vue`)
- Mendukung pinjaman masuk (`on_loan`) dan pinjaman keluar (`loaned_out`) dengan durasi **`half_season`** (separuh musim) atau **`full_season`** (1 musim penuh).
- Negosiasi meliputi **`wageSplit`** (pembagian beban gaji), **`loanFee`** (biaya pinjaman), dan **`optionToBuy`** (opsi tebus permanen).
- Pemain berstatus `on_loan` otomatis dikunci dari opsi `Daftar Jual` / `Daftar Pinjaman`.

### 7.4 Budget Gaji Real-Time, Kontrak & Nilai Pasar Dinamis
- **Sisa Gaji Mingguan:** Dihitung real-time dari `wageBudget - totalActiveWages` (memperhitungkan porsi `wageSplit` pada `on_loan` dan `loaned_out`).
- **Pengingat Kontrak Habis:** Saat menekan `LANJUTKAN`, sistem otomatis mengirim peringatan ke Inbox pada **6 bulan (`<= 180 hari`)** dan **1 bulan sebelum kontrak berakhir**, lengkap dengan tombol negosiasi langsung (`ContractRenewalModal.vue`).
- **Tawaran Masuk AI (`IncomingOfferModal.vue`):** Klub AI aktif mengajukan tawaran beli atau pinjam untuk pemain skuad pengguna selama bursa transfer terbuka.
- **Nilai Pasar Dinamis (`marketValueEngine.ts`):** Diperbarui otomatis pada pembukaan/penutupan bursa transfer, akhir musim, promosi/degradasi, dan perpindahan klub untuk **seluruh pemain termasuk skuad aktif dan akademi**. Memperhitungkan performa, gol/asis/clean sheet, usia, potensi, sisa kontrak, cedera, serta pengali kompetisi (`getCompetitionMultiplier`: Premier League `2.35x`, EFL Championship `1.65x`, Super League `1.48x`, Championship ID `1.02x`, Liga Nusantara `0.65x`, dst.).

---

## 8. Simulasi Pertandingan, Cedera, Statistik & Awarding

- **Simulasi Live (`LiveMatchModal.vue`) & Hasil Instan (`Simulasi Otomatis 1 Laga`):**
  - Simulasi menit 1–90 (+ *Extra Time* & *Adu Penalti* untuk laga gugur).
  - Maksimal **5 pergantian pemain** (+1 di *Extra Time*) dengan pencatatan akurat `minutesPlayed`, `subInMinute`, `subOutMinute`, kartu kuning/merah, rating, statistik laga (`Possession`, `Shots`, `Shots on Target`, `xG`, `Corners`, `Fouls`), dan bintang **MOTM**.
- **Sistem Cedera (`injuryEngine.ts`):**
  - Cedera/sakit (`Pertandingan`, `Latihan`, `Sakit`) dengan tingkat `Ringan`, `Sedang`, `Berat`.
  - `daysRemaining` berkurang setiap hari in-game, dipercepat oleh rating Fisioterapis. Pemain cedera otomatis dikeluarkan dari XI/Sub melalui `autoReplaceInjuredPlayers`.
- **Statistik Pemain & Awarding (`CompetitionPlayerStatsView.vue` & `SeasonAwardsView.vue`):**
  - 6 tabel statistik per kompetisi (gabungan grup): **Top Skor**, **Top Asis**, **Rata-rata Rating Match**, **Kartu Kuning**, **Kartu Merah**, dan **Clean Sheet**.
  - Penghargaan akhir musim mencakup Pemain Terbaik, Top Skor, Pelatih Terbaik, Kiper Terbaik, Pemain Muda Terbaik, dan **Team of the Season (Top XI)**.
