import type { Confederation } from '../types/game'

export type InternationalAgeGroup = 'Senior' | 'U20' | 'U17'
export type InternationalLevel = 'FIFA' | Confederation
export type FifaWindowId = 'W1' | 'W2' | 'W3' | 'W4'

export interface FifaWindowConfig {
  id: FifaWindowId
  label: string
  month: string
  weeks: number[]
  maxMatches: number
}

export interface InternationalTournamentConfig {
  id: string
  name: string
  level: InternationalLevel
  age: InternationalAgeGroup
  cycleYears: number[]
  startMonth?: string
  durationWeeks?: number
  groupWindow?: FifaWindowId[]
  qfWindow?: FifaWindowId
  finalWindow?: FifaWindowId
  finalMonth?: string
  teamCount: number
  format: 'group_knockout' | 'nations_league'
}

export const INTERNATIONAL_CALENDAR_CONFIG = {
  cycleLengthYears: 4,
  baseStartYear: 2026,
  fifaWindows: [
    { id: 'W1', label: 'Jendela FIFA 1 (Sep–Okt)', month: 'Sep-Oct', weeks: [7, 8], maxMatches: 4 },
    { id: 'W2', label: 'Jendela FIFA 2 (Nov)', month: 'Nov', weeks: [15], maxMatches: 2 },
    { id: 'W3', label: 'Jendela FIFA 3 (Mar)', month: 'Mar', weeks: [32], maxMatches: 2 },
    { id: 'W4', label: 'Jendela FIFA 4 (Jun)', month: 'Jun', weeks: [39], maxMatches: 2 },
  ] as FifaWindowConfig[],
  tournaments: [
    {
      id: 'fifa_wc_senior',
      name: 'FIFA World Cup',
      level: 'FIFA',
      age: 'Senior',
      cycleYears: [4],
      startMonth: 'Jun',
      durationWeeks: 5,
      teamCount: 48,
      format: 'group_knockout',
    },
    {
      id: 'fifa_wc_u20',
      name: 'FIFA U-20 World Cup',
      level: 'FIFA',
      age: 'U20',
      cycleYears: [2, 4],
      startMonth: 'Sep',
      durationWeeks: 4,
      teamCount: 24,
      format: 'group_knockout',
    },
    {
      id: 'fifa_wc_u17',
      name: 'FIFA U-17 World Cup',
      level: 'FIFA',
      age: 'U17',
      cycleYears: [1, 2, 3, 4],
      startMonth: 'Nov',
      durationWeeks: 4,
      teamCount: 48,
      format: 'group_knockout',
    },
    {
      id: 'afc_asian_cup',
      name: 'AFC Asian Cup',
      level: 'AFC',
      age: 'Senior',
      cycleYears: [1],
      startMonth: 'Jan',
      durationWeeks: 4,
      teamCount: 24,
      format: 'group_knockout',
    },
    {
      id: 'uefa_euro',
      name: 'UEFA Euro',
      level: 'UEFA',
      age: 'Senior',
      cycleYears: [2],
      startMonth: 'Jun',
      durationWeeks: 4,
      teamCount: 24,
      format: 'group_knockout',
    },
    {
      id: 'uefa_nations_league',
      name: 'UEFA Nations League',
      level: 'UEFA',
      age: 'Senior',
      cycleYears: [1, 3],
      groupWindow: ['W1', 'W2'],
      qfWindow: 'W3',
      finalMonth: 'Jun',
      teamCount: 55,
      format: 'nations_league',
    },
    {
      id: 'conmebol_copa_america',
      name: 'CONMEBOL Copa América',
      level: 'CONMEBOL',
      age: 'Senior',
      cycleYears: [2],
      startMonth: 'Jun',
      durationWeeks: 4,
      teamCount: 16,
      format: 'group_knockout',
    },
    {
      id: 'concacaf_gold_cup',
      name: 'CONCACAF Gold Cup',
      level: 'CONCACAF',
      age: 'Senior',
      cycleYears: [1, 3],
      startMonth: 'Jun',
      durationWeeks: 4,
      teamCount: 16,
      format: 'group_knockout',
    },
    {
      id: 'concacaf_nations_league',
      name: 'CONCACAF Nations League',
      level: 'CONCACAF',
      age: 'Senior',
      cycleYears: [1, 3],
      groupWindow: ['W1', 'W2'],
      finalWindow: 'W3',
      teamCount: 35,
      format: 'nations_league',
    },
    {
      id: 'caf_afcon',
      name: 'CAF Africa Cup of Nations',
      level: 'CAF',
      age: 'Senior',
      cycleYears: [1, 3],
      startMonth: 'Jun',
      durationWeeks: 4,
      teamCount: 24,
      format: 'group_knockout',
    },
    {
      id: 'ofc_nations_cup',
      name: 'OFC Nations Cup',
      level: 'OFC',
      age: 'Senior',
      cycleYears: [2],
      startMonth: 'Jun',
      durationWeeks: 3,
      teamCount: 8,
      format: 'group_knockout',
    },
  ] as InternationalTournamentConfig[],
}

/**
 * Returns 1..4 representing the position in the recurring 4-year cycle
 * (e.g. 2026/27 -> 1, 2027/28 -> 2, 2028/29 -> 3, 2029/30 -> 4, 2030/31 -> 1).
 */
export function getCycleYearIndex(seasonYear: number): number {
  const { cycleLengthYears, baseStartYear } = INTERNATIONAL_CALENDAR_CONFIG
  const diff = seasonYear - baseStartYear
  return (((diff % cycleLengthYears) + cycleLengthYears) % cycleLengthYears) + 1
}

export function getActiveTournamentsForCycleYear(
  cycleYear: number
): InternationalTournamentConfig[] {
  return INTERNATIONAL_CALENDAR_CONFIG.tournaments.filter((t) =>
    t.cycleYears.includes(cycleYear)
  )
}

/** Maps startMonth to the approximate calendar week within a season (Week 1 = Aug 1). */
export function getTournamentStartWeek(startMonth?: string): number {
  switch (startMonth) {
    case 'Sep':
      return 6
    case 'Nov':
      return 14
    case 'Jan':
      return 23
    case 'Mar':
      return 32
    case 'Jun':
    default:
      return 39
  }
}
