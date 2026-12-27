import type { PersonalAssetOption } from '../types/game'

export const PERSONAL_ASSETS: PersonalAssetOption[] = [
  // Fasilitas & Jaringan Pribadi
  {
    id: 'license_b',
    category: 'facility',
    name: 'Lisensi Kepelatihan AFC B',
    description: 'Meningkatkan reputasi manajer (+4) dan efektivitas taktik tim.',
    costIdr: 85_000_000,
    reputationBoost: 4,
  },
  {
    id: 'license_a',
    category: 'facility',
    name: 'Lisensi Kepelatihan AFC A',
    description: 'Membuka pemahaman taktik tingkat lanjut (+6 Reputasi).',
    costIdr: 180_000_000,
    reputationBoost: 6,
  },
  {
    id: 'license_pro',
    category: 'facility',
    name: 'Lisensi Kepelatihan AFC Pro',
    description: 'Sertifikasi tertinggi Asia. Bonus performa matchday & +10 Reputasi.',
    costIdr: 420_000_000,
    reputationBoost: 10,
  },
  {
    id: 'personal_agent',
    category: 'facility',
    name: 'Agen Pribadi Elit',
    description: 'Negosiasi gaji manajer +25% lebih tinggi saat perpanjangan kontrak.',
    costIdr: 150_000_000,
    reputationBoost: 3,
  },
  {
    id: 'data_analyst',
    category: 'facility',
    name: 'Analis Data Pribadi',
    description: 'Membuka statistik potensi & atribut tersembunyi di menu Transfer & Scouting.',
    costIdr: 220_000_000,
    reputationBoost: 2,
  },

  // Investasi & Aset Finansial
  {
    id: 'apartment_jkt',
    category: 'investment',
    name: 'Apartemen Sudirman Residence',
    description: 'Properti sewa di pusat kota dengan passive income rutin tiap bulan.',
    costIdr: 1_800_000_000,
    monthlyIncomeIdr: 32_000_000,
  },
  {
    id: 'local_cafe',
    category: 'investment',
    name: 'Kafe & Merch Store Suporter',
    description: 'Bisnis lokal bertema sepak bola yang menghasilkan profit bulanan.',
    costIdr: 650_000_000,
    monthlyIncomeIdr: 14_000_000,
    fanLoyaltyBoost: 2,
  },
  {
    id: 'sport_complex',
    category: 'investment',
    name: 'Kompleks Mini Soccer & Futsal',
    description: 'Investasi olahraga dengan arus kas bulanan stabil dan daya tarik komunitas.',
    costIdr: 4_200_000_000,
    monthlyIncomeIdr: 78_000_000,
    reputationBoost: 2,
  },

  // Gaya Hidup & Reputasi
  {
    id: 'luxury_suv',
    category: 'lifestyle',
    name: 'SUV Mewah Operasional',
    description: 'Meningkatkan citra profesional di mata pemain dan media (+2 Reputasi).',
    costIdr: 950_000_000,
    reputationBoost: 2,
  },
  {
    id: 'academy_donation',
    category: 'lifestyle',
    name: 'Donasi Akademi & SSB Lokal',
    description: 'Mendukung pembinaan usia muda di kota klub (+5 Fan Loyalty, +3 Reputasi).',
    costIdr: 350_000_000,
    reputationBoost: 3,
    fanLoyaltyBoost: 5,
  },
  {
    id: 'villa_bali',
    category: 'lifestyle',
    name: 'Villa Pribadi Pesisir',
    description: 'Aset prestisius sekaligus disewakan saat tidak digunakan.',
    costIdr: 6_500_000_000,
    monthlyIncomeIdr: 110_000_000,
    reputationBoost: 4,
  },
]
