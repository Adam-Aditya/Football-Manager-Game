export interface RegionCompetitionEntry {
  id: string
  icon: string
  name: string
  subRegion: string
  category: string
  participants: string
  status: 'Berjalan' | 'Segera Hadir'
  hasData: boolean
  suggestedMarketMultiplier?: number
}

export const EUROPE_REGION_ENTRIES: RegionCompetitionEntry[] = [
  {
    id: 'england',
    icon: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    name: 'Inggris',
    subRegion: 'Eropa Barat (UEFA)',
    category: '6 Kasta Liga (PL s/d National League N/S)',
    participants: '164 Klub (7 Divisi)',
    status: 'Berjalan',
    hasData: true,
    suggestedMarketMultiplier: 2.35,
  },
  {
    id: 'spain',
    icon: '🇪🇸',
    name: 'Spanyol',
    subRegion: 'Eropa Selatan (UEFA)',
    category: '3 Kasta Liga (LaLiga s/d Primera Federación) + 2 Piala',
    participants: '82 Klub (4 Divisi)',
    status: 'Berjalan',
    hasData: true,
    suggestedMarketMultiplier: 2.2,
  },
  {
    id: 'italy',
    icon: '🇮🇹',
    name: 'Italia',
    subRegion: 'Eropa Selatan (UEFA)',
    category: '3 Kasta Liga (Serie A s/d Serie C) + Primavera 1 + 2 Piala',
    participants: '100 Klub (5 Divisi + 20 U20)',
    status: 'Berjalan',
    hasData: true,
    suggestedMarketMultiplier: 2.25,
  },
  {
    id: 'germany',
    icon: '🇩🇪',
    name: 'Jerman',
    subRegion: 'Eropa Tengah (UEFA)',
    category: '3 Kasta Liga (Bundesliga s/d 3. Liga) + U19 Nachwuchsliga + 2 Piala',
    participants: '56 Klub Senior + 24 Tim U19',
    status: 'Berjalan',
    hasData: true,
    suggestedMarketMultiplier: 2.25,
  },
  {
    id: 'france',
    icon: '🇫🇷',
    name: 'Prancis',
    subRegion: 'Eropa Barat (UEFA)',
    category: '4 Kasta Liga (Ligue 1 s/d National 1) + U19 + 2 Piala',
    participants: '103 Klub Senior + 56 Tim U19',
    status: 'Berjalan',
    hasData: true,
    suggestedMarketMultiplier: 2.1,
  },
  {
    id: 'netherlands',
    icon: '🇳🇱',
    name: 'Belanda',
    subRegion: 'Eropa Barat (UEFA)',
    category: '3 Kasta Liga (Eredivisie s/d Tweede Divisie) + O21 + 2 Piala',
    participants: '56 Klub Senior/Jong + 8 Tim O21',
    status: 'Berjalan',
    hasData: true,
    suggestedMarketMultiplier: 1.95,
  },
  {
    id: 'ucl',
    icon: '⭐',
    name: 'Liga Champions Eropa',
    subRegion: 'Kontinental (UEFA)',
    category: 'Piala Antarklub Eropa',
    participants: '36 Klub (Slot Siap)',
    status: 'Segera Hadir',
    hasData: false,
    suggestedMarketMultiplier: 2.4,
  },
]

export const SOUTH_AMERICA_REGION_ENTRIES: RegionCompetitionEntry[] = [
  {
    id: 'brazil',
    icon: '🇧🇷',
    name: 'Brasil',
    subRegion: 'Amerika Selatan (CONMEBOL)',
    category: '3 Kasta Liga + 2 Piala + CBF U20',
    participants: '60 Klub Senior + 20 Tim U20',
    status: 'Berjalan',
    hasData: true,
    suggestedMarketMultiplier: 1.88,
  },
  {
    id: 'argentina',
    icon: '🇦🇷',
    name: 'Argentina',
    subRegion: 'Amerika Selatan (CONMEBOL)',
    category: '2 Kasta Liga + 4 Piala + Copa LPF Proyección',
    participants: '66 Klub Senior + 30 Tim Development',
    status: 'Berjalan',
    hasData: true,
    suggestedMarketMultiplier: 1.75,
  },
]
