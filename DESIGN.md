# Technical & UI/UX Design Document (`DESIGN.md`) — Garuda FM27

## 1. Arsitektur Teknologi & Dependensi
Aplikasi dibangun sebagai Single Page Application (SPA) murni di sisi klien (*zero-backend*) menggunakan stack berikut (terverifikasi pada `package.json`):

| Kategori | Paket / Teknologi | Versi | Peran |
| :--- | :--- | :--- | :--- |
| **UI Framework** | `vue` (Composition API `<script setup>`) | `^3.5.48` | Komponen reaktif & rendering antarmuka |
| **Bahasa** | `typescript` + `vue-tsc` | `~6.0.3` / `^3.4.3` | Type-safety seluruh domain model & store |
| **State Management** | `pinia` | `^4.1.1` | Store terpusat & persistensi `localStorage` |
| **Styling** | `tailwindcss` + `@tailwindcss/vite` | `^4.3.5` | Utility-first CSS untuk tema Dark Mode FM27 |
| **Bundler** | `vite` + `@vitejs/plugin-vue` | `^8.4.5` / `^6.1.2` | Dev server & production build |
| **Ikon & Bendera** | `lucide-vue-next`, `flag-icons` | `^1.0.0`, `^7.9.0` | Ikon vektor UI & bendera SVG lokal/offline |

---

## 2. Struktur Direktori Proyek
```text
c:\Game Football
├── package.json
├── PRD.md
├── DESIGN.md
├── README.md
└── src/
    ├── main.ts                         # Entry point Vue + Pinia + import flag-icons CSS
    ├── style.css                       # Global Tailwind v4 & Dark Mode base styles
    ├── App.vue                         # Shell layout (Sidebar, Top Bar, View Router, Global Modals)
    ├── types/
    │   └── game.ts                     # Seluruh interface & union type domain (810 baris)
    ├── data/
    │   ├── clubs.ts                    # 62 klub Indonesia (18 SL, 20 Championship, 24 Liga Nusantara)
    │   ├── reserveClubs.ts             # 6 klub cadangan rotasi degradasi Liga Nusantara
    │   ├── englishClubs.ts             # 164 klub aktif Inggris (Tier 1–6) + 6 klub cadangan Tier 7
    │   ├── realPlayers.ts              # REAL_PLAYERS_SEED (pemain nyata awal)
    │   ├── nationalTeams.ts            # Data tim nasional, konfederasi & ranking FIFA
    │   ├── personalAssets.ts           # Katalog aset pribadi (investment, facility, lifestyle)
    │   ├── positions.ts                # 11 PositionCode & pemetaan 10 atribut per posisi
    │   └── regions.ts                  # EUROPE_REGION_ENTRIES & struktur modular region
    ├── stores/
    │   └── gameStore.ts                # Pinia store utama (state, getters, actions, save/load)
    ├── utils/
    │   ├── squadGenerator.ts           # Generator skuad, nama per negara, auto-XI, regen akademi
    │   ├── leagueRegulations.ts        # Regulasi batas skuad, asing, U-23/U-21, & I.League Cup
    │   ├── scheduleEngine.ts           # Generator jadwal dinamis per kompetisi & transfer window
    │   ├── englishCupEngine.ts         # Engine FA Cup, Carabao Cup, & Community Shield
    │   ├── marketValueEngine.ts        # Kalkulator nilai pasar dinamis & riwayat market value
    │   ├── matchEngine.ts              # Simulasi menit 1–90, ET, penalti, xG, rating, MOTM
    │   ├── injuryEngine.ts             # Generator cedera, tingkat keparahan & efek fisioterapis
    │   └── formatters.ts               # Format IDR/EUR, warna atribut, kode bendera, status klub
    └── components/                     # 25 komponen UI & modal interaktif
```

---

## 3. Arsitektur Data & Domain Model (`src/types/game.ts`)

### 3.1 Hierarki Kompetisi (`LeagueTier` & `CompetitionType`)
- **Indonesia (`LeagueTier`):** `'super_league' | 'championship' | 'liga_nusantara'`
- **Inggris (`LeagueTier`):** `'en_premier_league' | 'en_championship' | 'en_league_one' | 'en_league_two' | 'en_national_league' | 'en_national_league_north' | 'en_national_league_south'`
- **Grup & Nav Key:** `ChampionshipGroup` (`'Barat' | 'Timur'`), `NusantaraGroup` (`'Grup A' | 'Grup B' | 'Grup C'`), serta `EnglishLeagueKey` (`'en_national_league_6'` menggabungkan North & South dalam 1 entry navigasi).
- **Kompetisi Piala (`CompetitionType`):** `'ileague_cup'`, `'championship_playoff'`, `'en_fa_cup'`, `'en_carabao_cup'`, `'en_community_shield'`, dan `'en_playoff'`.

### 3.2 Model Klub (`Club`)
Menyimpan identitas, finansial, taktik, fasilitas, dan histori dalam satu objek:
- **Identitas & Status:** `id`, `name`, `shortName`, `logoUrl`, `league`, `group`, `clubStatus` (`'Profesional' | 'Semi-Pro'`), `reputation`, `primaryColor`, `secondaryColor`.
- **Finansial & Infrastruktur:** `budgetIdr` (Budget Transfer), `wageBudget` (Plafon Gaji Mingguan), `trainingFacilities` (`1–5★`), `youthAcademy` (`1–5★`).
- **Turnamen & Histori:** `registeredCupForeignPlayerIds` (maks. 3 ID pemain asing terkunci untuk I.League Cup), `trophies: ClubTrophy[]`, dan `seasonHistory: ClubSeasonHistoryEntry[]`.

### 3.3 Model Pemain (`Player`)
- **Identitas & Posisi:** `id`, `name`, `nationality`, `age`, `birthDate`, `position: PositionCode`, `secondaryPositions`, `preferredFoot` (`'Kanan' | 'Kiri' | 'Keduanya'`), `squadStatus`, `isAcademy`.
- **Atribut & Performa:** `attributes: Record<string, number>` (10 atribut per posisi, skala `1–100`), `baselineAttributes`, `overall`, `potential`, `stamina`, `morale`, `stats: PlayerSeasonStats`, `seasonBreakdown: PlayerSeasonBreakdown`, `careerHistory: PlayerCareerSeasonRow[]`, `achievements: PlayerAchievement[]`.
- **Kontrak, Bursa & Pinjaman:**
  - `contractEndYear`, `weeklyWageIdr`, `releaseClauseIdr`, `contractStatus` (`'permanent' | 'on_loan' | 'loaned_out'`), `loanInfo: LoanInfo | null`.
  - `isTransferListed: boolean`, `isLoanListed: boolean`.
  - `marketValueIdr`, `previousMarketValueIdr`, `peakMarketValueIdr`, `marketValueHistory: MarketValuePoint[]`.
- **Cedera (`PlayerInjury | null`):** `type`, `cause` (`'Pertandingan' | 'Latihan' | 'Sakit'`), `severity` (`'Ringan' | 'Sedang' | 'Berat'`), `startDate`, `returnDate`, `daysRemaining`, `matchRef`.

### 3.4 Model Pertandingan & Piala
- **`MatchFixture`:** Menyimpan `id`, `competition`, `roundName`, `matchday`, `week`, `isMidweek`, `homeClubId`, `awayClubId`, `played`, `homeGoals`, `awayGoals`, `wentToExtraTime`, `wentToPenalties`, `homePenalties`, `awayPenalties`, `winnerClubId`, `events: MatchEvent[]`, `stats: MatchStats`, `playerRatings`, dan `appearances: MatchAppearanceRecord[]` (`minutesPlayed`, `subInMinute`, `subOutMinute`, `goals`, `assists`, `rating`).
- **`CupGroup` & `CupTie` (I.League Cup):** Menyimpan 12 grup (A–L), alasan tuan rumah (`homeReason`), status tempat netral (`isNeutralVenue`), dan penanda kejutan (`isGiantKilling`).
- **`EnglishCupsState` & `EnglishPlayoffBracket`:** Menyimpan seluruh `EnglishCupTie` untuk `faCup`, `carabaoCup`, dan `communityShield`, serta bracket play-off Inggris.

---

## 4. Arsitektur State Management (`src/stores/gameStore.ts`)
- **Single Source of Truth:** Seluruh daftar klub, pemain, fixture, klasemen, piala, pesan Inbox (`InboxMessage[]`), log transfer global (`GlobalTransferLog[]`), tawaran masuk (`IncomingTransferOffer[]`), pengajuan fasilitas (`PendingFacilityRequest[]`), dan arsip penghargaan (`SeasonAwardArchive[]`) dikelola oleh `useGameStore`.
- **Persistensi:** Menggunakan kunci `localStorage` `'garuda_fm27_save_v1'`. Fungsi `saveGame()` melakukan serialisasi state penuh, dan `loadGame()` memulihkan state saat `App.vue` di-mount.
- **Siklus Harian (`LANJUTKAN`):**
  1. Memajukan `currentDate` (+1 hari) dan menghitung `currentWeek` secara dinamis dari `seasonStartYear`.
  2. Mengurangi `daysRemaining` cedera pemain & memulihkan pemain saat `daysRemaining === 0`.
  3. Mengevaluasi `PendingFacilityRequest` dan lamaran Job Center yang jatuh tempo.
  4. Memeriksa pengingat kontrak (`<= 180 hari` dan `1 bulan` sebelum akhir musim) agar tidak duplikat.
  5. Menjalankan aktivitas bursa AI dan tawaran masuk saat `getLeagueTransferWindowStatus().isOpen === true`.
  6. Mensimulasikan laga AI pada pekan aktif, memperbarui klasemen, dan memajukan babak piala (`createNextCupRoundTies`, `buildNextEnglishCupRound`).
  7. Menangani transisi akhir musim (`endSeason` → evaluasi awarding, `seasonHistory`, promosi/degradasi, regen akademi, pembaruan `marketValue`, dan pergeseran `seasonStartYear` + 1).

---

## 5. Spesifikasi Engine (`src/utils/`)

| Engine | Mekanisme Teknis Utama |
| :--- | :--- |
| **`squadGenerator.ts`** | `generatePlayerNameByNationality(nationality)` memetakan bank nama autentik lintas negara (Indonesia hanya untuk WNI). `generateInitialPlayers()` menskalakan OVR Indonesia (`Super League 56–62`, `Championship 47–53`, `Liga Nusantara 38–44`) agar proporsional terhadap Inggris. `validateAndFixStartingXI()` & `assignBestStarters()` menjamin tepat 1 `GK` sehat + 10 outfield sesuai formasi, sementara `autoReplaceInjuredPlayers()` otomatis mengganti pemain cedera dari Bangku Cadangan/Skuad. |
| **`leagueRegulations.ts`** | `getLeagueRegulation(league)` menyediakan batas dinamis `maxSquadSize` (`30` Liga Nusantara, `35` lainnya) dan kuota asing. `getClubRegulationSummary()` menghasilkan badge validasi live untuk Taktik. `isEligibleForILeagueCup()` & `autoSelectCupForeignIds()` mengunci maksimal 3 pemain asing di I.League Cup. |
| **`scheduleEngine.ts`** | Memisahkan generator per liga (`generateSuperLeagueFixtures`, `generateChampionshipFixtures`, `generateLigaNusantaraFixtures`, `generateEnglishLeagueFixtures`) menggunakan `mapMatchdayToCalendarWeek()` untuk melompati `INTERNATIONAL_BREAK_WEEKS` (`7, 8, 15, 32, 39`) khusus liga profesional. `getLeagueTransferWindowStatus()` menentukan status buka/tutup bursa per kasta. |
| **`englishCupEngine.ts`** | `initEnglishCups()` membangun bagan awal **FA Cup** (`FA_CUP_ROUNDS`), **Carabao Cup** (`CARABAO_ROUNDS`), dan **Community Shield** menggunakan `LastEnglishWinners` & posisi musim lalu; `buildNextEnglishCupRound()` membuat undian babak berikutnya secara bertahap. |
| **`marketValueEngine.ts`** | `recalculateSinglePlayerMarketValue()` dan `updateDynamicMarketValues()` menghitung `anchor = ovrFactor * compMult * ageMult * potBonus` dikalikan pengali performa (`computePerformanceMultiplier`), lalu memperbarui `marketValueIdr`, `marketValueHistory`, dan `releaseClauseIdr` (`1.45x`). |
| **`matchEngine.ts`** | `simulateMatch()` memproses event menit demi menit, dampak stamina & pergantian pemain (`max 5 + 1 ET`), kalkulasi xG/shots/possession, rating per pemain, penentuan MOTM, serta perpanjangan waktu & adu penalti bila dibutuhkan. |
| **`injuryEngine.ts`** | `createPlayerInjury()` menentukan jenis, penyebab, durasi dasar, serta pengurangan hari absen berdasarkan `getPhysioReductionFactor(physioRating)`. |
| **`formatters.ts`** | `formatMoney()` (`IDR`/`EUR`), `getAttrColorClass()` (4 tier warna), `getRatingColorClass()`, `formatClubStatus()` (`'Profesional' | 'Semi-Profesional' | 'Amatir'`), dan `getCountryFlagCode()` (termasuk `gb-eng`, `gb-sct`, `gb-wls`, `gb-nir`). |

---

## 6. Arsitektur Komponen UI & Sistem Visual (`src/components/`)

### 6.1 Shell & Navigasi (`App.vue`)
- **Sidebar Kiri (`w-56 lg:w-60`, `#0e1420`):** Header klub/timnas/status *Unemployed*, daftar navigasi reaktif (`navItems` menyembunyikan menu `Tim`, `Pemain`, `Presiden & Aset` saat tanpa klub), badge counter skuad dinamis `count/max`, serta kontrol `Simpan` & `Reset`.
- **Top Bar (`h-14`):** Tanggal in-game, musim & pekan, **Budget Transfer**, **Sisa Gaji Mingguan**, **Saldo Pribadi** (atau Lisensi & Reputasi saat *Unemployed*), dan tombol toggle mata uang (`IDR`/`EUR`).

### 6.2 Peta Komponen
- **Beranda & Karier:** `DashboardView.vue` (Widget Klasemen Sementara dengan tombol `Lihat Klasemen`, Top Skor Sementara terfilter liga aktif, Jadwal Berikutnya + status Transfer Window, dan Kotak Masuk Manajer), `CareerSetupModal.vue`, `JobCenterView.vue`, `PresidentEconomyView.vue`, `NationalTeamView.vue`.
- **Tim & Klub:** `TeamView.vue` (7 tab), `SquadView.vue`, `ClubProfileView.vue` (4 tab scouting), `ClubHistoryPanel.vue`, `ClubTrophiesPanel.vue`, `PlayerDetailView.vue` (7/6 tab).
- **Kompetisi & Statistik:** `CompetitionsView.vue` (Internasional / Asia / Eropa), `ILeagueCupView.vue`, `CompetitionPlayerStatsView.vue` (6 sub-tab statistik), `SeasonAwardsView.vue`.
- **Transfer & Matchday:** `TransferMarketView.vue` (5 tab), `TransferNegotiationModal.vue`, `LoanNegotiationModal.vue`, `IncomingOfferModal.vue`, `ContractRenewalModal.vue`, `LiveMatchModal.vue`, `MatchDayModal.vue`.
- **Visual Reusable:** `ClubBadge.vue` (render `logoUrl` + fallback inisial/warna klub) dan `CountryFlag.vue` (render SVG `fi fi-{code}` dari `flag-icons`).

### 6.3 Palet Warna Dark Mode FM27
- **Kanvas Utama:** `#0b0f17` (background utama), `#0e1420` (sidebar & topbar), `#111927` (kartu & panel), border `border-slate-800`.
- **Aksen Semantik:** `emerald` (aksi utama, atribut 80–100, status profesional/lolos), `sky` (atribut 60–79, informasi & pinjaman), `amber` (peringatan, presiden/saham, atribut 40–59), `rose` (cedera, degradasi, atribut 1–39, kartu merah).
