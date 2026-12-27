import type { Club } from '../types/game'

export interface EpaU20TeamConfig {
  parentClubId: string
  u20Id: string
  name: string
  shortName: string
  group: 'Grup A' | 'Grup B' | 'Grup C'
}

export const EPA_U20_TEAMS_CONFIG: EpaU20TeamConfig[] = [
  // Grup A (7 Tim)
  { parentClubId: 'isenmulang-kalteng', u20Id: 'isenmulang-kalteng-u20', name: 'Isenmulang Kalteng U20', shortName: 'KLT U20', group: 'Grup A' },
  { parentClubId: 'garudayaksa', u20Id: 'garudayaksa-u20', name: 'Garudayaksa U20', shortName: 'GRD U20', group: 'Grup A' },
  { parentClubId: 'persita', u20Id: 'persita-u20', name: 'Persita Tangerang U20', shortName: 'PST U20', group: 'Grup A' },
  { parentClubId: 'java-united', u20Id: 'java-united-u20', name: 'Java United FC U20', shortName: 'JVU U20', group: 'Grup A' },
  { parentClubId: 'persija', u20Id: 'persija-u20', name: 'Persija Jakarta U20', shortName: 'PSJ U20', group: 'Grup A' },
  { parentClubId: 'dewa-united', u20Id: 'dewa-united-u20', name: 'Dewa United Banten U20', shortName: 'DEW U20', group: 'Grup A' },
  { parentClubId: 'bhayangkara', u20Id: 'bhayangkara-u20', name: 'Bhayangkara Presisi Lampung FC U20', shortName: 'BFC U20', group: 'Grup A' },

  // Grup B (7 Tim)
  { parentClubId: 'psis', u20Id: 'psis-u20', name: 'PSIS Semarang U20', shortName: 'SMG U20', group: 'Grup B' },
  { parentClubId: 'persis', u20Id: 'persis-u20', name: 'PERSIS Solo U20', shortName: 'SLO U20', group: 'Grup B' },
  { parentClubId: 'persib', u20Id: 'persib-u20', name: 'PERSIB Bandung U20', shortName: 'PSB U20', group: 'Grup B' },
  { parentClubId: 'psim', u20Id: 'psim-u20', name: 'PSIM Yogyakarta U20', shortName: 'YOG U20', group: 'Grup B' },
  { parentClubId: 'arema', u20Id: 'arema-u20', name: 'Arema FC U20', shortName: 'ARM U20', group: 'Grup B' },
  { parentClubId: 'borneo', u20Id: 'borneo-u20', name: 'Borneo FC Samarinda U20', shortName: 'BOR U20', group: 'Grup B' },
  { parentClubId: 'persijap', u20Id: 'persijap-u20', name: 'Persijap Jepara U20', shortName: 'JPR U20', group: 'Grup B' },

  // Grup C (7 Tim)
  { parentClubId: 'persebaya', u20Id: 'persebaya-u20', name: 'Persebaya Surabaya U20', shortName: 'PRS U20', group: 'Grup C' },
  { parentClubId: 'deltras', u20Id: 'deltras-u20', name: 'Deltras FC U20', shortName: 'DLT U20', group: 'Grup C' },
  { parentClubId: 'bali-united', u20Id: 'bali-united-u20', name: 'Bali United FC U20', shortName: 'BAL U20', group: 'Grup C' },
  { parentClubId: 'persik', u20Id: 'persik-u20', name: 'Persik Kediri U20', shortName: 'KDR U20', group: 'Grup C' },
  { parentClubId: 'madura-united', u20Id: 'madura-united-u20', name: 'Madura United U20', shortName: 'MDR U20', group: 'Grup C' },
  { parentClubId: 'pss-sleman', u20Id: 'pss-sleman-u20', name: 'PSS Sleman U20', shortName: 'PSS U20', group: 'Grup C' },
  { parentClubId: 'psm', u20Id: 'psm-u20', name: 'PSM Makassar U20', shortName: 'PSM U20', group: 'Grup C' },
]

export const EPA_U20_PARENT_IDS = new Set(EPA_U20_TEAMS_CONFIG.map((t) => t.parentClubId))

export function buildEpaU20ClubFromParent(parent: Club, cfg: EpaU20TeamConfig): Club {
  return {
    ...parent,
    id: cfg.u20Id,
    name: cfg.name,
    shortName: cfg.shortName,
    league: 'id_epa_one_u20',
    group: cfg.group,
    clubStatus: 'Semi-Pro',
    parentClubId: parent.id,
    hasU20Team: false,
    u20TeamId: undefined,
  }
}
