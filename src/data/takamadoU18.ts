import type { Club } from '../types/game'

export interface TakamadoU18TeamConfig {
  id: string
  parentClubId?: string
  name: string
  shortName: string
  group: 'East' | 'West'
  city: string
  primaryColor: string
  secondaryColor: string
  reputation: number
}

export const TAKAMADO_U18_TEAMS_CONFIG: TakamadoU18TeamConfig[] = [
  // ==================== GRUP EAST (12 TIM) ====================
  { id: 'jp-kashima-antlers-u18', parentClubId: 'jp-kashima-antlers', name: 'Kashima Antlers U18', shortName: 'KSH U18', group: 'East', city: 'Kashima', primaryColor: '#b91c1c', secondaryColor: '#1e293b', reputation: 76 },
  { id: 'jp-kashiwa-reysol-u18', parentClubId: 'jp-kashiwa-reysol', name: 'Kashiwa Reysol U18', shortName: 'KSR U18', group: 'East', city: 'Kashiwa', primaryColor: '#eab308', secondaryColor: '#0f172a', reputation: 74 },
  { id: 'jp-fc-tokyo-u18', parentClubId: 'jp-fc-tokyo', name: 'FC Tokyo U18', shortName: 'FCT U18', group: 'East', city: 'Chofu', primaryColor: '#1d4ed8', secondaryColor: '#dc2626', reputation: 75 },
  { id: 'jp-kawasaki-frontale-u18', parentClubId: 'jp-kawasaki-frontale', name: 'Kawasaki Frontale U18', shortName: 'KWF U18', group: 'East', city: 'Kawasaki', primaryColor: '#0284c7', secondaryColor: '#0f172a', reputation: 76 },
  { id: 'jp-yokohama-f-marinos-u18', parentClubId: 'jp-yokohama-f-marinos', name: 'Yokohama F. Marinos U18', shortName: 'YFM U18', group: 'East', city: 'Yokohama', primaryColor: '#1d4ed8', secondaryColor: '#ef4444', reputation: 75 },
  { id: 'jp-yokohama-fc-u18', parentClubId: 'jp-yokohama-fc', name: 'Yokohama FC U18', shortName: 'YFC U18', group: 'East', city: 'Yokohama', primaryColor: '#0ea5e9', secondaryColor: '#ffffff', reputation: 71 },
  { id: 'jp-urawa-reds-u18', parentClubId: 'jp-urawa-reds', name: 'Urawa Red Diamonds U18', shortName: 'URW U18', group: 'East', city: 'Saitama', primaryColor: '#dc2626', secondaryColor: '#0f172a', reputation: 75 },
  { id: 'jp-tokyo-verdy-u18', parentClubId: 'jp-tokyo-verdy', name: 'Tokyo Verdy U18', shortName: 'VRD U18', group: 'East', city: 'Chofu', primaryColor: '#15803d', secondaryColor: '#facc15', reputation: 74 },
  { id: 'jp-aomori-yamada-u18', name: 'Aomori Yamada High School', shortName: 'AOM HS', group: 'East', city: 'Aomori', primaryColor: '#15803d', secondaryColor: '#ffffff', reputation: 75 },
  { id: 'jp-maebashi-ikuei-u18', name: 'Maebashi Ikuei High School', shortName: 'MAE HS', group: 'East', city: 'Maebashi', primaryColor: '#eab308', secondaryColor: '#0f172a', reputation: 74 },
  { id: 'jp-funabashi-u18', name: 'Funabashi Municipal High School', shortName: 'FNB HS', group: 'East', city: 'Funabashi', primaryColor: '#1d4ed8', secondaryColor: '#ffffff', reputation: 72 },
  { id: 'jp-rku-kashiwa-u18', name: 'Ryutsu Keizai Univ. Kashiwa HS', shortName: 'RKU HS', group: 'East', city: 'Kashiwa', primaryColor: '#dc2626', secondaryColor: '#ffffff', reputation: 73 },

  // ==================== GRUP WEST (12 TIM) ====================
  { id: 'jp-gamba-osaka-u18', parentClubId: 'jp-gamba-osaka', name: 'Gamba Osaka U18', shortName: 'GMB U18', group: 'West', city: 'Suita', primaryColor: '#1e40af', secondaryColor: '#0f172a', reputation: 76 },
  { id: 'jp-sanfrecce-hiroshima-u18', parentClubId: 'jp-sanfrecce-hiroshima', name: 'Sanfrecce Hiroshima U18', shortName: 'SFR U18', group: 'West', city: 'Hiroshima', primaryColor: '#6d28d9', secondaryColor: '#facc15', reputation: 77 },
  { id: 'jp-vissel-kobe-u18', parentClubId: 'jp-vissel-kobe', name: 'Vissel Kobe U18', shortName: 'VSL U18', group: 'West', city: 'Kobe', primaryColor: '#9f1239', secondaryColor: '#ffffff', reputation: 76 },
  { id: 'jp-nagoya-grampus-u18', parentClubId: 'jp-nagoya-grampus', name: 'Nagoya Grampus U18', shortName: 'NGY U18', group: 'West', city: 'Toyota', primaryColor: '#dc2626', secondaryColor: '#f59e0b', reputation: 74 },
  { id: 'jp-avispa-fukuoka-u18', parentClubId: 'jp-avispa-fukuoka', name: 'Avispa Fukuoka U18', shortName: 'AVS U18', group: 'West', city: 'Fukuoka', primaryColor: '#1e3a8a', secondaryColor: '#94a3b8', reputation: 72 },
  { id: 'jp-sagan-tosu-u18', parentClubId: 'jp-sagan-tosu', name: 'Sagan Tosu U18', shortName: 'SGN U18', group: 'West', city: 'Tosu', primaryColor: '#0ea5e9', secondaryColor: '#ec4899', reputation: 74 },
  { id: 'jp-fagiano-okayama-u18', parentClubId: 'jp-fagiano-okayama', name: 'Fagiano Okayama U18', shortName: 'FGO U18', group: 'West', city: 'Okayama', primaryColor: '#be123c', secondaryColor: '#1e293b', reputation: 71 },
  { id: 'jp-shimizu-spulse-u18', parentClubId: 'jp-shimizu-spulse', name: 'Shimizu S-Pulse U18', shortName: 'SHM U18', group: 'West', city: 'Shizuoka', primaryColor: '#f97316', secondaryColor: '#0f172a', reputation: 73 },
  { id: 'jp-shizuoka-gakuen-u18', name: 'Shizuoka Gakuen High School', shortName: 'SHZ HS', group: 'West', city: 'Shizuoka', primaryColor: '#16a34a', secondaryColor: '#facc15', reputation: 74 },
  { id: 'jp-higashi-fukuoka-u18', name: 'Higashi Fukuoka High School', shortName: 'HGF HS', group: 'West', city: 'Fukuoka', primaryColor: '#dc2626', secondaryColor: '#ffffff', reputation: 73 },
  { id: 'jp-ozu-u18', name: 'Ozu High School', shortName: 'OZU HS', group: 'West', city: 'Ozu', primaryColor: '#1d4ed8', secondaryColor: '#facc15', reputation: 73 },
  { id: 'jp-kamimura-gakuen-u18', name: 'Kamimura Gakuen High School', shortName: 'KMR HS', group: 'West', city: 'Ichikikushikino', primaryColor: '#0284c7', secondaryColor: '#ffffff', reputation: 72 },
]

export const TAKAMADO_U18_PARENT_IDS = new Set(
  TAKAMADO_U18_TEAMS_CONFIG.map((t) => t.parentClubId).filter((id): id is string => Boolean(id))
)

export function buildTakamadoU18Club(cfg: TakamadoU18TeamConfig, parent?: Club): Club {
  if (parent) {
    return {
      ...parent,
      id: cfg.id,
      name: cfg.name,
      shortName: cfg.shortName,
      league: 'jp_prince_takamado_u18',
      group: cfg.group,
      clubStatus: 'Semi-Pro',
      budgetIdr: 500_000_000,
      wageBudgetWeeklyIdr: 25_000_000,
      wageCapWeeklyIdr: 25_000_000,
      valuationIdr: 2_000_000_000,
      parentClubId: parent.id,
      hasU18Team: false,
      u18TeamId: undefined,
    }
  }
  return {
    id: cfg.id,
    name: cfg.name,
    shortName: cfg.shortName,
    logoUrl: `/logos/${cfg.id}.png`,
    league: 'jp_prince_takamado_u18',
    group: cfg.group,
    city: cfg.city,
    clubStatus: 'Semi-Pro',
    stadium: `${cfg.city} Youth Ground`,
    capacity: 3000,
    reputation: cfg.reputation,
    primaryColor: cfg.primaryColor,
    secondaryColor: cfg.secondaryColor,
    managerName: `Pelatih ${cfg.shortName}`,
    budgetIdr: 500_000_000,
    wageBudgetWeeklyIdr: 25_000_000,
    wageCapWeeklyIdr: 25_000_000,
    valuationIdr: 2_000_000_000,
    fanLoyalty: 60,
    boardConfidence: 75,
    formation: '4-2-3-1',
    mentality: 'Balanced',
    foundedYear: 2011,
    staffLevel: 2,
    trainingFacilities: 2.5,
    youthAcademy: 3,
    trophies: [],
    clubHistory: [],
  }
}
