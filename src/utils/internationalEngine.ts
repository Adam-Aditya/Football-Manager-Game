import {
  getActiveTournamentsForCycleYear,
  getCycleYearIndex,
  getTournamentStartWeek,
  INTERNATIONAL_CALENDAR_CONFIG,
} from '../config/internationalCalendar'
import { FIFA_COUNTRIES } from '../data/fifaCountries'
import type {
  InternationalChampionRecord,
  InternationalGroup,
  InternationalGroupRow,
  InternationalLevelKey,
  InternationalLevelStats,
  InternationalMatch,
  InternationalSystemState,
  InternationalTournamentState,
  IntlTournamentAwardPlayerEntry,
  IntlTournamentSeasonAward,
  IntlTournamentTopXIEntry,
  NationalTeam,
  Player,
  PositionCode,
} from '../types/game'
import {
  createEmptySeasonBreakdown,
  generatePlayerNameByNationality,
} from './squadGenerator'
import {
  initializeWcQualificationCycle,
  simulateWcQualificationWeek,
} from './wcQualificationEngine'
import {
  advanceNationsLeagueTournament,
  initializeConcacafNationsLeague,
  initializeUefaNationsLeague,
  seedConcacafNationsLeagueTiers,
  seedUefaNationsLeagueTiers,
  syncNationsLeagueStandings,
} from './nationsLeagueEngine'

function addWeeksIso(baseDate: string, weeks: number): string {
  const d = new Date(`${baseDate}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + weeks * 7)
  return d.toISOString().slice(0, 10)
}

function shuffleArr<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j]!, copy[i]!]
  }
  return copy
}

function makeGroupRow(teamId: string): InternationalGroupRow {
  return { teamId, played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, pts: 0 }
}

function sortGroupStandings(rows: InternationalGroupRow[]): InternationalGroupRow[] {
  return [...rows].sort((a, b) => {
    if (b.pts !== a.pts) return b.pts - a.pts
    const gdA = a.gf - a.ga
    const gdB = b.gf - b.ga
    if (gdB !== gdA) return gdB - gdA
    return b.gf - a.gf
  })
}

function pickParticipants(
  nationalTeams: NationalTeam[],
  level: InternationalTournamentState['level'],
  desiredCount: number
): string[] {
  const sorted = [...nationalTeams].sort((a, b) => a.fifaRanking - b.fifaRanking)
  if (level !== 'FIFA') {
    return sorted
      .filter((t) => t.confederation === level)
      .slice(0, desiredCount)
      .map((t) => t.id)
  }

  // Ensure balanced confederation representation for FIFA tournaments
  const selected = new Set<string>()
  const quotas: Array<{ conf: NationalTeam['confederation']; min: number }> = [
    { conf: 'UEFA', min: Math.min(10, Math.floor(desiredCount * 0.35)) },
    { conf: 'CONMEBOL', min: Math.min(6, Math.floor(desiredCount * 0.18)) },
    { conf: 'AFC', min: Math.min(6, Math.floor(desiredCount * 0.18)) },
    { conf: 'CAF', min: Math.min(5, Math.floor(desiredCount * 0.15)) },
    { conf: 'CONCACAF', min: Math.min(4, Math.floor(desiredCount * 0.12)) },
    { conf: 'OFC', min: 1 },
  ]
  for (const q of quotas) {
    const confTeams = sorted.filter((t) => t.confederation === q.conf)
    for (const t of confTeams.slice(0, q.min)) {
      if (selected.size < desiredCount) selected.add(t.id)
    }
  }
  for (const t of sorted) {
    if (selected.size >= desiredCount) break
    selected.add(t.id)
  }
  return Array.from(selected)
}

function createRoundRobinSchedule(teamIds: string[]): Array<Array<[string, string]>> {
  const teams = [...teamIds]
  if (teams.length % 2 === 1) teams.push('BYE')
  const n = teams.length
  const rounds: Array<Array<[string, string]>> = []
  for (let r = 0; r < n - 1; r++) {
    const pairs: Array<[string, string]> = []
    for (let i = 0; i < n / 2; i++) {
      const a = teams[i]!
      const b = teams[n - 1 - i]!
      if (a !== 'BYE' && b !== 'BYE') {
        pairs.push(r % 2 === 0 ? [a, b] : [b, a])
      }
    }
    rounds.push(pairs)
    const last = teams.pop()!
    teams.splice(1, 0, last)
  }
  return rounds
}

export function initializeInternationalSeason(
  nationalTeams: NationalTeam[],
  seasonYear: number,
  seasonLabel: string,
  existingHistory: InternationalChampionRecord[] = [],
  existingWcQualification?: InternationalSystemState['wcQualification'],
  existingUefaTiers?: Record<string, 'A' | 'B' | 'C' | 'D'>,
  existingConcacafTiers?: Record<string, 'A' | 'B' | 'C'>
): InternationalSystemState {
  const cycleYear = getCycleYearIndex(seasonYear)
  const wcQualification =
    cycleYear === 1 || !existingWcQualification
      ? initializeWcQualificationCycle(nationalTeams, seasonYear)
      : existingWcQualification
  const uefaNationsLeagueTiers = seedUefaNationsLeagueTiers(nationalTeams, existingUefaTiers)
  const concacafNationsLeagueTiers = seedConcacafNationsLeagueTiers(nationalTeams, existingConcacafTiers)
  const activeConfigs = getActiveTournamentsForCycleYear(cycleYear)
  const seasonBaseDate = `${seasonYear}-08-01`
  const tournaments: InternationalTournamentState[] = []

  for (const cfg of activeConfigs) {
    if (cfg.id === 'uefa_nations_league') {
      tournaments.push(
        initializeUefaNationsLeague(nationalTeams, seasonYear, seasonLabel, cycleYear, uefaNationsLeagueTiers)
      )
      continue
    }
    if (cfg.id === 'concacaf_nations_league') {
      tournaments.push(
        initializeConcacafNationsLeague(nationalTeams, seasonYear, seasonLabel, cycleYear, concacafNationsLeagueTiers)
      )
      continue
    }

    let participants: string[]
    if (cfg.id === 'fifa_wc_senior' && wcQualification.final48QualifiedIds.length === 48) {
      participants = shuffleArr(wcQualification.final48QualifiedIds)
    } else if (cfg.id === 'conmebol_copa_america') {
      // 10 CONMEBOL + 6 top CONCACAF invited teams = 16 teams
      const conmebol = pickParticipants(nationalTeams, 'CONMEBOL', 10)
      const concacafGuests = pickParticipants(nationalTeams, 'CONCACAF', 6)
      participants = shuffleArr([...conmebol, ...concacafGuests])
    } else {
      participants = shuffleArr(pickParticipants(nationalTeams, cfg.level, cfg.teamCount))
    }
    if (participants.length < 4) continue

    const groupSize = participants.length === 6 ? 3 : 4
    const groupCount = Math.max(1, Math.floor(participants.length / groupSize))
    const groups: InternationalGroup[] = []
    const matches: InternationalMatch[] = []

    const startWeek =
      cfg.format === 'nations_league'
        ? 7
        : getTournamentStartWeek(cfg.startMonth)
    const endWeek =
      cfg.format === 'nations_league'
        ? cfg.finalMonth === 'Jun'
          ? 39
          : 32
        : startWeek + Math.max(2, (cfg.durationWeeks ?? 4) - 1)

    for (let g = 0; g < groupCount; g++) {
      const gName = `Grup ${String.fromCharCode(65 + g)}`
      const gTeams = participants.slice(g * groupSize, (g + 1) * groupSize)
      if (gTeams.length < 2) continue
      groups.push({
        name: gName,
        teamIds: gTeams,
        standings: gTeams.map(makeGroupRow),
      })

      const rr = createRoundRobinSchedule(gTeams)
      const groupWeeks =
        cfg.format === 'nations_league'
          ? [7, 8, 15]
          : [startWeek, startWeek, startWeek + 1]

      rr.forEach((pairs, idx) => {
        const w = groupWeeks[idx] ?? startWeek + 1
        pairs.forEach(([home, away], mIdx) => {
          matches.push({
            id: `intl_${cfg.id}_${seasonYear}_g${g}_r${idx}_${mIdx}`,
            tournamentId: cfg.id,
            tournamentName: cfg.name,
            ageGroup: cfg.age,
            stage: 'group',
            isOfficialSeniorMatch: cfg.age === 'Senior',
            groupName: gName,
            roundName: `${gName} • Matchday ${idx + 1}`,
            week: w,
            date: addWeeksIso(seasonBaseDate, w - 1),
            homeTeamId: home,
            awayTeamId: away,
            played: false,
            homeGoals: 0,
            awayGoals: 0,
          })
        })
      })
    }

    tournaments.push({
      id: cfg.id,
      name: cfg.name,
      level: cfg.level,
      ageGroup: cfg.age,
      format: cfg.format,
      season: seasonLabel,
      cycleYear,
      startWeek,
      endWeek,
      participantIds: participants,
      groups,
      matches,
      knockoutRound: 'none',
      championTeamId: null,
      runnerUpTeamId: null,
    })
  }

  // Generate FIFA window friendlies for teams not busy in a tournament match that week
  const friendlyMatches: InternationalMatch[] = []
  const busyByWeek = new Map<number, Set<string>>()
  for (const t of tournaments) {
    for (const m of t.matches) {
      if (!busyByWeek.has(m.week)) busyByWeek.set(m.week, new Set())
      busyByWeek.get(m.week)!.add(m.homeTeamId)
      busyByWeek.get(m.week)!.add(m.awayTeamId)
    }
  }
  for (const c of Object.values(wcQualification.confederations)) {
    for (const r of c.rounds) {
      for (const m of r.matches) {
        const mYear = Number(m.date.slice(0, 4)) || seasonYear
        if (mYear === seasonYear) {
          if (!busyByWeek.has(m.week)) busyByWeek.set(m.week, new Set())
          busyByWeek.get(m.week)!.add(m.homeTeamId)
          busyByWeek.get(m.week)!.add(m.awayTeamId)
        }
      }
    }
  }

  for (const win of INTERNATIONAL_CALENDAR_CONFIG.fifaWindows) {
    for (const w of win.weeks) {
      const busy = busyByWeek.get(w) ?? new Set<string>()
      const freeTeams = [...nationalTeams]
        .filter((nt) => !busy.has(nt.id))
        .sort((a, b) => a.fifaRanking - b.fifaRanking)
      for (let i = 0; i + 1 < freeTeams.length; i += 2) {
        const home = freeTeams[i]!
        const away = freeTeams[i + 1]!
        friendlyMatches.push({
          id: `intl_friendly_${seasonYear}_w${w}_${i}`,
          tournamentId: `fifa_window_${win.id.toLowerCase()}`,
          tournamentName: `${win.label} (Uji Coba FIFA)`,
          ageGroup: 'Senior',
          stage: 'friendly',
          roundName: win.label,
          week: w,
          date: addWeeksIso(seasonBaseDate, w - 1),
          homeTeamId: home.id,
          awayTeamId: away.id,
          played: false,
          homeGoals: 0,
          awayGoals: 0,
        })
      }
    }
  }

  const intlState: InternationalSystemState = {
    cycleYear,
    tournaments,
    friendlyMatches,
    championsHistory: existingHistory,
    notifiedBreakWeeks: [],
    wcQualification,
    uefaNationsLeagueTiers,
    concacafNationsLeagueTiers,
  }
  enforceIntlMin3DayMatchSpacing(intlState, seasonYear)
  return intlState
}

const DIASPORA_SECONDARY_MAP: Record<string, string[]> = {
  Indonesia: ['Netherlands', 'Belanda'],
  Netherlands: ['Indonesia', 'Suriname', 'Morocco'],
  Belanda: ['Indonesia', 'Suriname', 'Morocco'],
  Japan: ['Brazil', 'United States'],
  Jepang: ['Brazil', 'United States'],
  Brazil: ['Portugal', 'Italy', 'Spain', 'Japan'],
  Brasil: ['Portugal', 'Italy', 'Spain', 'Japan'],
  England: ['Republic of Ireland', 'Scotland', 'Wales', 'Jamaica', 'Nigeria', 'Ghana'],
  Inggris: ['Republic of Ireland', 'Scotland', 'Wales', 'Jamaica', 'Nigeria', 'Ghana'],
  France: ['Algeria', 'Morocco', 'Senegal', 'Ivory Coast', 'Cameroon', 'Mali', 'DR Congo'],
  Prancis: ['Algeria', 'Morocco', 'Senegal', 'Ivory Coast', 'Cameroon', 'Mali', 'DR Congo'],
  Spain: ['Argentina', 'Colombia', 'Morocco', 'Uruguay'],
  Spanyol: ['Argentina', 'Colombia', 'Morocco', 'Uruguay'],
  Italy: ['Argentina', 'Brazil', 'Uruguay', 'Switzerland'],
  Italia: ['Argentina', 'Brazil', 'Uruguay', 'Switzerland'],
  Germany: ['Turkey', 'Poland', 'Austria', 'Croatia'],
  Jerman: ['Turkey', 'Poland', 'Austria', 'Croatia'],
  Portugal: ['Brazil', 'Cape Verde', 'Angola'],
  Argentina: ['Italy', 'Spain'],
  Morocco: ['France', 'Spain', 'Belgium', 'Netherlands'],
  Maroko: ['France', 'Spain', 'Belgium', 'Netherlands'],
  Algeria: ['France', 'Spain'],
  Aljazair: ['France', 'Spain'],
  'United States': ['Mexico', 'Canada', 'England'],
  'Amerika Serikat': ['Mexico', 'Canada', 'England'],
  Mexico: ['United States', 'Spain'],
  Meksiko: ['United States', 'Spain'],
  Australia: ['England', 'New Zealand', 'Croatia', 'Greece'],
  'Saudi Arabia': ['Egypt', 'Jordan', 'Morocco', 'Iraq', 'Syria', 'Yemen'],
  'Arab Saudi': ['Egypt', 'Jordan', 'Morocco', 'Iraq', 'Syria', 'Yemen'],
  Belgium: ['Morocco', 'DR Congo', 'France', 'Netherlands', 'Italy'],
  Switzerland: ['Italy', 'Germany', 'France', 'Albania', 'Croatia', 'Kosovo'],
  Austria: ['Germany', 'Croatia', 'Turkey', 'Serbia', 'Bosnia and Herzegovina'],
  Sweden: ['Iraq', 'Syria', 'Bosnia and Herzegovina', 'Somalia', 'Denmark'],
  Norway: ['Morocco', 'Somalia', 'Pakistan', 'Nigeria'],
  Canada: ['Jamaica', 'England', 'Portugal', 'France', 'Haiti'],
}

const HIGH_DIASPORA_LEAGUE_PREFIXES = ['en_', 'de_', 'es_', 'it_', 'ma_']

export function getDualNationalityProbability(
  club?: { league: string; isReserveTeam?: boolean } | null,
  age = 18,
  isAcademy = false
): number {
  const lg = club?.league ?? ''
  const isHighDiaspora = HIGH_DIASPORA_LEAGUE_PREFIXES.some((p) => lg.startsWith(p))
  const isYouthDevLeague =
    lg === 'en_premier_league_2' ||
    lg === 'jp_prince_takamado_u18' ||
    lg === 'de_u19_nachwuchsliga' ||
    lg === 'it_primavera_1' ||
    lg === 'br_cbf_u20' ||
    lg === 'id_epa_one_u20' ||
    lg === 'ar_proyeccion' ||
    Boolean(club?.isReserveTeam)

  if (isAcademy || lg === 'jp_prince_takamado_u18' || lg === 'de_u19_nachwuchsliga' || lg === 'it_primavera_1' || lg === 'br_cbf_u20' || lg === 'id_epa_one_u20' || lg === 'ar_proyeccion') {
    return isHighDiaspora ? 0.36 : 0.26
  }
  if (isYouthDevLeague) {
    return isHighDiaspora ? 0.28 : 0.20
  }
  if (age <= 22) {
    return isHighDiaspora ? 0.24 : 0.16
  }
  return isHighDiaspora ? 0.18 : 0.12
}

export function isSameNationality(a?: string | null, b?: string | null): boolean {
  if (!a || !b) return false
  const na = a.trim().toLowerCase()
  const nb = b.trim().toLowerCase()
  if (na === nb) return true
  const aliases: Record<string, string> = {
    spain: 'es', spanyol: 'es', esp: 'es', es: 'es',
    indonesia: 'id', idn: 'id', id: 'id',
    england: 'gb-eng', inggris: 'gb-eng', 'gb-eng': 'gb-eng',
    france: 'fr', prancis: 'fr', fra: 'fr', fr: 'fr',
    germany: 'de', jerman: 'de', ger: 'de', de: 'de',
    italy: 'it', italia: 'it', ita: 'it', it: 'it',
    brazil: 'br', brasil: 'br', bra: 'br', br: 'br',
    morocco: 'ma', maroko: 'ma', mar: 'ma', ma: 'ma',
    'saudi arabia': 'sa', 'arab saudi': 'sa', ksa: 'sa', sa: 'sa',
    japan: 'jp', jepang: 'jp', jpn: 'jp', jp: 'jp',
    netherlands: 'nl', belanda: 'nl', ned: 'nl', nl: 'nl',
  }
  return (aliases[na] ?? na) === (aliases[nb] ?? nb)
}

export function getPlayerSecondaryNationality(player: Pick<Player, 'nationality' | 'secondaryNationality' | 'secondNationality'>): string | null {
  const sec = player.secondaryNationality ?? player.secondNationality ?? null
  if (!sec || isSameNationality(sec, (player as Pick<Player, 'nationality'>).nationality)) return null
  return sec
}

export function assignDualNationalityIfEligible(player: Player, probability = 0.24): boolean {
  if (player.capTiedCountry || player.secondaryNationality || player.secondNationality) return false
  if (Math.random() >= probability) return false
  const candidates = DIASPORA_SECONDARY_MAP[player.nationality]
  // 85% diaspora/regional pairing, 15% global FIFA country variety
  if (candidates && candidates.length > 0 && Math.random() < 0.85) {
    const chosen = candidates[Math.floor(Math.random() * candidates.length)]!
    if (isSameNationality(chosen, player.nationality)) return false
    player.secondaryNationality = chosen
    return true
  }
  const fifaPool = FIFA_COUNTRIES
  if (fifaPool.length > 0) {
    const pickCountry = fifaPool[Math.floor(Math.random() * fifaPool.length)]!.name
    if (!isSameNationality(pickCountry, player.nationality)) {
      player.secondaryNationality = pickCountry
      return true
    }
  }
  return false
}

export function isPlayerEligibleForNation(
  player: Pick<Player, 'nationality' | 'secondaryNationality' | 'secondNationality' | 'capTiedCountry'>,
  nt: Pick<NationalTeam, 'nationality' | 'name'>
): boolean {
  const matchesPrimary = player.nationality === nt.nationality || player.nationality === nt.name
  if (player.capTiedCountry) {
    return player.capTiedCountry === nt.nationality || player.capTiedCountry === nt.name || matchesPrimary
  }
  if (matchesPrimary) return true
  const sec = getPlayerSecondaryNationality(player)
  return Boolean(sec && (sec === nt.nationality || sec === nt.name))
}

export interface CapTiedEvent {
  playerId: string
  playerName: string
  lockedCountry: string
  previousNationality: string
  switchedNation: boolean
}

const INTERNATIONAL_LEVEL_ORDER: InternationalLevelKey[] = ['U17', 'U19', 'U20', 'U23', 'Senior']

export function recordNationalTeamStats(
  player: Player,
  level: InternationalLevelKey,
  delta: {
    caps?: number
    goals?: number
    assists?: number
    yellowCards?: number
    redCards?: number
    mom?: number
    rating?: number
  }
): void {
  if (!player.nationalTeamStatsByLevel) {
    player.nationalTeamStatsByLevel = {}
  }
  const existing = player.nationalTeamStatsByLevel[level] ?? {
    caps: 0,
    goals: 0,
    assists: 0,
    yellowCards: 0,
    redCards: 0,
    mom: 0,
    ratingSum: 0,
  }
  existing.caps += delta.caps ?? 0
  existing.goals += delta.goals ?? 0
  existing.assists += delta.assists ?? 0
  existing.yellowCards += delta.yellowCards ?? 0
  existing.redCards += delta.redCards ?? 0
  existing.mom += delta.mom ?? 0
  existing.ratingSum += delta.rating ?? 0
  player.nationalTeamStatsByLevel[level] = existing

  if (existing.caps > 0) {
    const prevIdx = player.lastNationalTeamLevel
      ? INTERNATIONAL_LEVEL_ORDER.indexOf(player.lastNationalTeamLevel)
      : -1
    const nextIdx = INTERNATIONAL_LEVEL_ORDER.indexOf(level)
    if (nextIdx >= prevIdx) {
      player.lastNationalTeamLevel = level
    }
  }
}

export function getNationalTeamBreakdownRows(
  player: Player
): Array<{ level: InternationalLevelKey; stats: InternationalLevelStats }> {
  const byLevel = player.nationalTeamStatsByLevel ?? {}
  const rows: Array<{ level: InternationalLevelKey; stats: InternationalLevelStats }> = []
  let trackedCaps = 0
  let trackedGoals = 0

  for (const level of INTERNATIONAL_LEVEL_ORDER) {
    const entry = byLevel[level]
    if (entry && entry.caps > 0) {
      trackedCaps += entry.caps
      trackedGoals += entry.goals
      rows.push({ level, stats: { ...entry } })
    }
  }

  // Fallback for old saves or seeded players that only have legacy nationalCaps/nationalGoals
  const legacyUntrackedCaps = Math.max(0, (player.nationalCaps ?? 0) - trackedCaps)
  const legacyUntrackedGoals = Math.max(0, (player.nationalGoals ?? 0) - trackedGoals)
  if (legacyUntrackedCaps > 0) {
    const seniorRow = rows.find((r) => r.level === 'Senior')
    if (seniorRow) {
      seniorRow.stats.caps += legacyUntrackedCaps
      seniorRow.stats.goals += legacyUntrackedGoals
    } else {
      rows.push({
        level: 'Senior',
        stats: {
          caps: legacyUntrackedCaps,
          goals: legacyUntrackedGoals,
          assists: 0,
          yellowCards: 0,
          redCards: 0,
          mom: 0,
          ratingSum: 0,
        },
      })
    }
  }

  return rows
}

export function getDisplayNationalTeamLevel(player: Player): {
  level: InternationalLevelKey | null
  labelSuffix: string
  caps: number
  goals: number
} {
  const rows = getNationalTeamBreakdownRows(player)
  const senior = rows.find((r) => r.level === 'Senior')
  if (senior && senior.stats.caps > 0) {
    return {
      level: 'Senior',
      labelSuffix: '',
      caps: senior.stats.caps,
      goals: senior.stats.goals,
    }
  }

  for (let i = rows.length - 1; i >= 0; i--) {
    const row = rows[i]
    if (row && row.stats.caps > 0) {
      return {
        level: row.level,
        labelSuffix: row.level,
        caps: row.stats.caps,
        goals: row.stats.goals,
      }
    }
  }

  return {
    level: null,
    labelSuffix: '',
    caps: 0,
    goals: 0,
  }
}

export function recordInternationalAppearance(
  player: Player,
  nt: Pick<NationalTeam, 'nationality' | 'name'>,
  stage: InternationalMatch['stage'],
  ageGroup: 'Senior' | 'U20' | 'U17'
): CapTiedEvent | null {
  if (ageGroup === 'U20' || ageGroup === 'U17') {
    if (!player.youthCapsByCountry) player.youthCapsByCountry = {}
    player.youthCapsByCountry[nt.nationality] = (player.youthCapsByCountry[nt.nationality] ?? 0) + 1
    return null
  }

  // Only official Senior matches count toward cap-tied status
  if (stage === 'friendly') return null
  if (!player.seniorOfficialCapsByCountry) player.seniorOfficialCapsByCountry = {}
  const nextCaps = (player.seniorOfficialCapsByCountry[nt.nationality] ?? 0) + 1
  player.seniorOfficialCapsByCountry[nt.nationality] = nextCaps

  if (nextCaps >= 2 && !player.capTiedCountry) {
    const prevNat = player.nationality
    const switchedNation = !isSameNationality(prevNat, nt.nationality) && !isSameNationality(prevNat, nt.name)
    player.capTiedCountry = nt.nationality
    if (switchedNation) {
      player.nationality = nt.nationality
      if (isSameNationality(player.secondNationality, player.nationality)) {
        player.secondNationality = undefined
      }
      if (!player.secondaryNationality || isSameNationality(player.secondaryNationality, player.nationality)) {
        player.secondaryNationality = !isSameNationality(prevNat, player.nationality) ? prevNat : null
      }
    }
    return {
      playerId: player.id,
      playerName: player.name,
      lockedCountry: nt.nationality,
      previousNationality: prevNat,
      switchedNation,
    }
  }
  return null
}

export function getPlayersByNationalityMap(players: Player[]): Map<string, Player[]> {
  const map = new Map<string, Player[]>()
  for (const p of players) {
    if (!map.has(p.nationality)) map.set(p.nationality, [])
    map.get(p.nationality)!.push(p)
    const sec = getPlayerSecondaryNationality(p)
    if (sec && !p.capTiedCountry && sec !== p.nationality) {
      if (!map.has(sec)) map.set(sec, [])
      map.get(sec)!.push(p)
    }
  }
  return map
}

const TARGET_SQUAD_POSITIONS: PositionCode[] = [
  'GK', 'GK', 'GK',
  'CB', 'CB', 'CB', 'CB', 'LB', 'LB', 'RB',
  'DM', 'DM', 'CM', 'CM', 'CM', 'AM', 'WM', 'WM',
  'ST', 'ST', 'ST', 'LW', 'RW',
]

function buildGeneratedNationalPlayer(
  nt: NationalTeam,
  position: PositionCode,
  ageGroup: 'Senior' | 'U20' | 'U17',
  index: number
): Player {
  const age =
    ageGroup === 'U17'
      ? 15 + (index % 3)
      : ageGroup === 'U20'
        ? 16 + (index % 5)
        : 19 + ((index * 3) % 15)

  const ageOffset = ageGroup === 'U17' ? -11 : ageGroup === 'U20' ? -6 : 0
  const baseOvr = Math.max(40, Math.min(91, Math.round(nt.reputation - 10 + ageOffset + (Math.random() * 8 - 4))))
  const pot = Math.min(95, baseOvr + (ageGroup === 'Senior' ? 3 : 10))
  const attrs: Record<string, number> = {
    passing: baseOvr,
    dribbling: baseOvr,
    shooting: position === 'GK' ? 25 : baseOvr,
    defending: position === 'ST' ? 35 : baseOvr,
    physical: baseOvr,
    pace: baseOvr,
    stamina: Math.min(95, baseOvr + 3),
    vision: baseOvr,
    composure: baseOvr,
    positioning: baseOvr,
  }
  const id = `natp_${nt.id}_${ageGroup.toLowerCase()}_${index}_${Math.random().toString(36).slice(2, 6)}`
  const created: Player = {
    id,
    name: generatePlayerNameByNationality(nt.fifaCode || nt.isoCode || nt.nationality),
    age,
    birthDate: `${2026 - age}-01-15`,
    nationality: nt.nationality,
    position,
    secondaryPositions: [],
    preferredFoot: index % 4 === 0 ? 'Kiri' : 'Kanan',
    squadStatus: 'Rotasi',
    role: position === 'GK' ? 'Kiper' : 'Pemain Tim Nasional',
    clubId: null,
    attributes: attrs,
    overall: baseOvr,
    potential: pot,
    marketValueIdr: 0,
    previousMarketValueIdr: 0,
    marketValueHistory: [],
    wageWeeklyIdr: 0,
    contractEndYear: 2027,
    releaseClauseIdr: 0,
    stamina: 95,
    morale: 80,
    injuredWeeks: 0,
    injury: null,
    isTransferListed: false,
    contractStatus: 'permanent',
    contractType: 'uncontracted',
    isStarter: false,
    isGeneratedNationalPool: true,
    squadNumber: (index % 23) + 1,
    nationalCaps: ageGroup === 'Senior' ? index % 15 : 0,
    nationalGoals: 0,
    recentRatings: [],
    personal: {
      personality: 'Profesional',
      styleDescription: 'Pemain Tim Nasional',
      socialGroup: 'Skuad Inti',
      clubHierarchy: 'Pemain Tim',
      favoriteClub: '-',
      favoritePerson: '-',
      languages: [nt.nationality],
      loyaltyStatus: 'Setia',
      loyaltyHappy: true,
      thoughts: [],
    },
    careerHistory: [],
    transferHistory: [],
    achievements: [],
    stats: {
      appearances: 0,
      starts: 0,
      minutes: 0,
      goals: 0,
      assists: 0,
      yellowCards: 0,
      redCards: 0,
      cleanSheets: 0,
      ratingSum: 0,
      cupAppearances: 0,
      cupGoals: 0,
      cupGiantKillings: 0,
    },
    seasonBreakdown: createEmptySeasonBreakdown(),
  }
  assignDualNationalityIfEligible(created, 0.12)
  return created
}

/**
 * Lazy / on-demand national team squad generator.
 * Checks existing real/pool players for the country & age group; if fewer than `minSize` (default 23)
 * or fewer than 2 GKs, generates only the missing slots cleanly and idempotently.
 */
export function ensureNationalTeamSquad(
  nt: NationalTeam,
  players: Player[],
  playersByNat?: Map<string, Player[]>,
  ageGroup: 'Senior' | 'U20' | 'U17' = 'Senior',
  minSize = 23
): { squad: Player[]; generatedCount: number } {
  const maxAge = ageGroup === 'U17' ? 17 : ageGroup === 'U20' ? 20 : 99
  const pool = playersByNat
    ? [
        ...(playersByNat.get(nt.nationality) ?? []),
        ...(nt.name !== nt.nationality ? playersByNat.get(nt.name) ?? [] : []),
      ]
    : players.filter((p) => p.nationality === nt.nationality || p.nationality === nt.name)

  const eligible = pool
    .filter((p) => p.age <= maxAge && !p.injury && isPlayerEligibleForNation(p, nt))
    .sort((a, b) => b.overall - a.overall)

  let gkCount = eligible.filter((p) => p.position === 'GK').length
  let generatedCount = 0

  if (eligible.length < minSize || gkCount < 2) {
    const needed = Math.max(0, minSize - eligible.length)
    const missingGks = Math.max(0, 2 - gkCount)
    const totalToGenerate = Math.max(needed, missingGks)

    for (let i = 0; i < totalToGenerate; i++) {
      const pos: PositionCode =
        i < missingGks
          ? 'GK'
          : TARGET_SQUAD_POSITIONS[(eligible.length + i) % TARGET_SQUAD_POSITIONS.length]!
      const created = buildGeneratedNationalPlayer(nt, pos, ageGroup, eligible.length + i)
      players.push(created)
      if (playersByNat) {
        if (!playersByNat.has(created.nationality)) playersByNat.set(created.nationality, [])
        playersByNat.get(created.nationality)!.push(created)
      }
      eligible.push(created)
      if (pos === 'GK') gkCount += 1
      generatedCount += 1
    }
    eligible.sort((a, b) => b.overall - a.overall)
  }

  return { squad: eligible.slice(0, minSize), generatedCount }
}

export function autoSelectNationalSquad(
  nt: NationalTeam,
  playersByNat: Map<string, Player[]>,
  ageGroup: 'Senior' | 'U20' | 'U17' = 'Senior',
  allPlayers?: Player[]
): Player[] {
  if (allPlayers) {
    return ensureNationalTeamSquad(nt, allPlayers, playersByNat, ageGroup, 23).squad
  }
  const pool = playersByNat.get(nt.nationality) ?? []
  const maxAge = ageGroup === 'U17' ? 17 : ageGroup === 'U20' ? 20 : 99
  const eligible = pool
    .filter((p) => p.age <= maxAge && !p.injury && isPlayerEligibleForNation(p, nt))
    .sort((a, b) => b.overall - a.overall)
  if (eligible.length >= 11 || ageGroup === 'Senior') {
    return eligible.slice(0, 23)
  }
  return pool
    .filter((p) => !p.injury)
    .sort((a, b) => a.age - b.age || b.overall - a.overall)
    .slice(0, 23)
}

function simulateSingleIntlMatch(
  match: InternationalMatch,
  home: NationalTeam,
  away: NationalTeam,
  playersByNat: Map<string, Player[]>,
  allPlayers: Player[],
  isKnockout: boolean,
  capTiedEvents?: CapTiedEvent[]
): void {
  const homeSquad = autoSelectNationalSquad(home, playersByNat, match.ageGroup, allPlayers)
  const awaySquad = autoSelectNationalSquad(away, playersByNat, match.ageGroup, allPlayers)

  const homeAvg =
    homeSquad.length >= 11
      ? homeSquad.slice(0, 11).reduce((s, p) => s + p.overall, 0) / 11
      : home.reputation - 10
  const awayAvg =
    awaySquad.length >= 11
      ? awaySquad.slice(0, 11).reduce((s, p) => s + p.overall, 0) / 11
      : away.reputation - 10

  const diff = (homeAvg - awayAvg) * 0.045 + (home.reputation - away.reputation) * 0.015
  let homeGoals = Math.max(0, Math.round(1.25 + diff + (Math.random() * 2.1 - 0.9)))
  let awayGoals = Math.max(0, Math.round(1.15 - diff + (Math.random() * 2.1 - 0.9)))
  homeGoals = Math.min(6, homeGoals)
  awayGoals = Math.min(6, awayGoals)

  let penaltyWinnerId: string | undefined
  if (isKnockout && homeGoals === awayGoals) {
    const homeProb = 0.5 + Math.max(-0.15, Math.min(0.15, diff * 0.25))
    penaltyWinnerId = Math.random() < homeProb ? home.id : away.id
  }

  match.played = true
  match.homeGoals = homeGoals
  match.awayGoals = awayGoals
  match.penaltyWinnerId = penaltyWinnerId

  const goalscorers: NonNullable<InternationalMatch['goalscorers']> = []
  const goalsByPlayer = new Map<string, number>()
  const assistsByPlayer = new Map<string, number>()
  const assignGoals = (squad: Player[], teamId: string, goals: number) => {
    const attackers = squad.filter((p) => p.position !== 'GK')
    const pool = attackers.length > 0 ? attackers : squad
    for (let i = 0; i < goals; i++) {
      const scorer = pool[Math.floor(Math.random() * Math.min(pool.length, 8))]
      if (scorer) {
        scorer.nationalGoals += 1
        scorer.seasonBreakdown.international.goalsOrConceded += 1
        goalsByPlayer.set(scorer.id, (goalsByPlayer.get(scorer.id) ?? 0) + 1)
        if (pool.length > 1 && Math.random() < 0.72) {
          const assisters = pool.filter((p) => p.id !== scorer.id)
          const assister = assisters[Math.floor(Math.random() * Math.min(assisters.length, 8))]
          if (assister) {
            assistsByPlayer.set(assister.id, (assistsByPlayer.get(assister.id) ?? 0) + 1)
          }
        }
        goalscorers.push({
          playerId: scorer.id,
          playerName: scorer.name,
          teamId,
          minute: 5 + Math.floor(Math.random() * 85),
        })
      }
    }
  }
  assignGoals(homeSquad, home.id, homeGoals)
  assignGoals(awaySquad, away.id, awayGoals)
  goalscorers.sort((a, b) => a.minute - b.minute)
  match.goalscorers = goalscorers

  // Update player caps, rating & cap-tied status
  const momCandidate = homeGoals >= awayGoals ? homeSquad[0] : awaySquad[0]
  const updateCaps = (squad: Player[], ntTeam: NationalTeam, won: boolean, drew: boolean) => {
    for (const p of squad.slice(0, 15)) {
      const matchRating = won ? 7.2 : drew ? 6.7 : 6.2
      const yellow = Math.random() < 0.08 ? 1 : 0
      const red = Math.random() < 0.005 ? 1 : 0
      const mom = momCandidate?.id === p.id ? 1 : 0
      p.nationalCaps += 1
      p.seasonBreakdown.international.apps += 1
      p.seasonBreakdown.international.ratingSum += matchRating
      recordNationalTeamStats(p, match.ageGroup, {
        caps: 1,
        goals: goalsByPlayer.get(p.id) ?? 0,
        assists: assistsByPlayer.get(p.id) ?? 0,
        yellowCards: yellow,
        redCards: red,
        mom,
        rating: matchRating,
      })
      const evt = recordInternationalAppearance(p, ntTeam, match.stage, match.ageGroup)
      if (evt && capTiedEvents) capTiedEvents.push(evt)
    }
  }
  updateCaps(homeSquad, home, homeGoals > awayGoals, homeGoals === awayGoals)
  updateCaps(awaySquad, away, awayGoals > homeGoals, homeGoals === awayGoals)

  // Update FIFA points ONLY for Senior international matches
  if (match.ageGroup === 'Senior') {
    const weight = match.stage === 'friendly' ? 4 : 10
    if (homeGoals > awayGoals) {
      home.points = Math.round((home.points + weight) * 100) / 100
      away.points = Math.max(600, Math.round((away.points - weight * 0.7) * 100) / 100)
    } else if (awayGoals > homeGoals) {
      away.points = Math.round((away.points + weight) * 100) / 100
      home.points = Math.max(600, Math.round((home.points - weight * 0.7) * 100) / 100)
    }
  }
}

function advanceTournamentKnockout(
  t: InternationalTournamentState,
  teamMap: Map<string, NationalTeam>,
  seasonYear: number,
  championsHistory: InternationalChampionRecord[]
): void {
  const seasonBaseDate = `${seasonYear}-08-01`

  const buildKnockoutRound = (
    round: 'r32' | 'r16' | 'qf' | 'sf' | 'final',
    pairs: Array<[string, string]>,
    week: number,
    roundLabel: string
  ) => {
    t.knockoutRound = round
    pairs.forEach(([h, a], idx) => {
      t.matches.push({
        id: `intl_${t.id}_${seasonYear}_${round}_${idx}`,
        tournamentId: t.id,
        tournamentName: t.name,
        ageGroup: t.ageGroup,
        stage: round,
        roundName: roundLabel,
        week,
        date: addWeeksIso(seasonBaseDate, week - 1),
        homeTeamId: h,
        awayTeamId: a,
        played: false,
        homeGoals: 0,
        awayGoals: 0,
      })
    })
  }

  const getWinner = (m: InternationalMatch): string => {
    if (m.homeGoals > m.awayGoals) return m.homeTeamId
    if (m.awayGoals > m.homeGoals) return m.awayTeamId
    return m.penaltyWinnerId ?? m.homeTeamId
  }

  if (t.knockoutRound === 'none') {
    const groupMatches = t.matches.filter((m) => m.stage === 'group')
    if (groupMatches.length === 0 || groupMatches.some((m) => !m.played)) return

    // Collect top qualifiers from each group
    const sortedGroups = t.groups.map((g) => sortGroupStandings(g.standings))
    const qualifiers: string[] = []
    if (sortedGroups.length === 1) {
      qualifiers.push(...sortedGroups[0]!.slice(0, 4).map((r) => r.teamId))
    } else if (sortedGroups.length === 3) {
      // 3 groups -> top 2 + 2 best 3rd-place = 8 teams
      const thirds: InternationalGroupRow[] = []
      for (const sg of sortedGroups) {
        if (sg[0]) qualifiers.push(sg[0].teamId)
        if (sg[1]) qualifiers.push(sg[1].teamId)
        if (sg[2]) thirds.push(sg[2])
      }
      for (const r of sortGroupStandings(thirds).slice(0, 2)) {
        qualifiers.push(r.teamId)
      }
    } else if (sortedGroups.length === 12) {
      // 48 teams -> top 2 (24) + 8 best 3rd-place = 32 teams
      const thirds: InternationalGroupRow[] = []
      for (const sg of sortedGroups) {
        if (sg[0]) qualifiers.push(sg[0].teamId)
        if (sg[1]) qualifiers.push(sg[1].teamId)
        if (sg[2]) thirds.push(sg[2])
      }
      for (const r of sortGroupStandings(thirds).slice(0, 8)) {
        qualifiers.push(r.teamId)
      }
    } else if (sortedGroups.length === 6) {
      // 24 teams -> top 2 (12) + 4 best 3rd = 16 teams
      const thirds: InternationalGroupRow[] = []
      for (const sg of sortedGroups) {
        if (sg[0]) qualifiers.push(sg[0].teamId)
        if (sg[1]) qualifiers.push(sg[1].teamId)
        if (sg[2]) thirds.push(sg[2])
      }
      for (const r of sortGroupStandings(thirds).slice(0, 4)) {
        qualifiers.push(r.teamId)
      }
    } else {
      for (const sg of sortedGroups) {
        if (sg[0]) qualifiers.push(sg[0].teamId)
        if (sg[1]) qualifiers.push(sg[1].teamId)
      }
    }

    const pairs: Array<[string, string]> = []
    for (let i = 0; i + 1 < qualifiers.length; i += 2) {
      pairs.push([qualifiers[i]!, qualifiers[qualifiers.length - 1 - i] ?? qualifiers[i + 1]!])
    }
    const uniquePairs: Array<[string, string]> = []
    const used = new Set<string>()
    for (let i = 0; i < qualifiers.length / 2; i++) {
      const a = qualifiers[i]!
      const b = qualifiers[qualifiers.length - 1 - i]!
      if (!used.has(a) && !used.has(b) && a !== b) {
        used.add(a)
        used.add(b)
        uniquePairs.push([a, b])
      }
    }

    const qfWeek = t.format === 'nations_league' ? 32 : Math.min(t.endWeek, t.startWeek + 2)
    if (uniquePairs.length >= 16) {
      buildKnockoutRound('r32', uniquePairs.slice(0, 16), qfWeek, 'Babak 32 Besar')
    } else if (uniquePairs.length >= 8) {
      buildKnockoutRound('r16', uniquePairs.slice(0, 8), qfWeek, 'Babak 16 Besar')
    } else if (uniquePairs.length >= 4) {
      buildKnockoutRound('qf', uniquePairs.slice(0, 4), qfWeek, 'Perempat Final')
    } else if (uniquePairs.length >= 2) {
      buildKnockoutRound('sf', uniquePairs.slice(0, 2), qfWeek, 'Semifinal')
    }
    return
  }

  if (t.knockoutRound === 'r32') {
    const r32 = t.matches.filter((m) => m.stage === 'r32')
    if (r32.some((m) => !m.played)) return
    const winners = r32.map(getWinner)
    const pairs: Array<[string, string]> = []
    for (let i = 0; i + 1 < winners.length; i += 2) pairs.push([winners[i]!, winners[i + 1]!])
    buildKnockoutRound('r16', pairs, Math.min(t.endWeek, t.startWeek + 2), 'Babak 16 Besar')
    return
  }

  if (t.knockoutRound === 'r16') {
    const r16 = t.matches.filter((m) => m.stage === 'r16')
    if (r16.some((m) => !m.played)) return
    const winners = r16.map(getWinner)
    const pairs: Array<[string, string]> = []
    for (let i = 0; i + 1 < winners.length; i += 2) pairs.push([winners[i]!, winners[i + 1]!])
    buildKnockoutRound('qf', pairs, Math.min(t.endWeek, t.startWeek + 2), 'Perempat Final')
    return
  }

  if (t.knockoutRound === 'qf') {
    const qf = t.matches.filter((m) => m.stage === 'qf')
    if (qf.some((m) => !m.played)) return
    const winners = qf.map(getWinner)
    const pairs: Array<[string, string]> = []
    for (let i = 0; i + 1 < winners.length; i += 2) pairs.push([winners[i]!, winners[i + 1]!])
    const sfWeek = t.format === 'nations_league' ? (t.endWeek === 39 ? 39 : 32) : Math.min(t.endWeek, t.startWeek + 3)
    buildKnockoutRound('sf', pairs, sfWeek, 'Semifinal')
    return
  }

  if (t.knockoutRound === 'sf') {
    const sf = t.matches.filter((m) => m.stage === 'sf')
    if (sf.some((m) => !m.played)) return
    const winners = sf.map(getWinner)
    if (winners.length >= 2) {
      buildKnockoutRound('final', [[winners[0]!, winners[1]!]], t.endWeek, 'Final')
    }
    return
  }

  if (t.knockoutRound === 'final') {
    const fin = t.matches.find((m) => m.stage === 'final')
    if (!fin || !fin.played) return
    const champId = getWinner(fin)
    const runnerId = champId === fin.homeTeamId ? fin.awayTeamId : fin.homeTeamId
    t.knockoutRound = 'completed'
    t.championTeamId = champId
    t.runnerUpTeamId = runnerId

    const champ = teamMap.get(champId)
    const runner = teamMap.get(runnerId)
    if (champ) {
      championsHistory.unshift({
        season: t.season,
        cycleYear: t.cycleYear,
        tournamentId: t.id,
        tournamentName: t.name,
        level: t.level,
        ageGroup: t.ageGroup,
        championTeamId: champId,
        championName: champ.name,
        championFlag: champ.flag,
        runnerUpTeamId: runnerId,
        runnerUpName: runner?.name ?? null,
      })
    }
  }
}

export function simulateInternationalWeek(
  intlState: InternationalSystemState | undefined,
  nationalTeams: NationalTeam[],
  players: Player[],
  week: number,
  seasonYear: number,
  userNationalTeamId?: string | null
): {
  simulatedCount: number
  completedTournaments: InternationalTournamentState[]
  capTiedEvents: CapTiedEvent[]
} {
  if (!intlState) return { simulatedCount: 0, completedTournaments: [], capTiedEvents: [] }

  // Fast exit check: any unplayed matches due this week or earlier?
  let hasWork = false
  for (const m of intlState.friendlyMatches) {
    if (!m.played && m.week <= week) {
      hasWork = true
      break
    }
  }
  if (!hasWork) {
    for (const t of intlState.tournaments) {
      if (t.knockoutRound === 'completed') continue
      if (t.matches.some((m) => !m.played && m.week <= week)) {
        hasWork = true
        break
      }
    }
  }
  if (!hasWork && intlState.wcQualification) {
    const cy = intlState.cycleYear
    for (const c of Object.values(intlState.wcQualification.confederations)) {
      if (c.completed) continue
      const curR = c.rounds.find((r) => r.roundNumber === c.currentRound)
      if (curR && curR.matches.some((m) => !m.played && m.week <= week)) {
        hasWork = true
        break
      }
    }
    if (!hasWork && cy >= 4 && !intlState.wcQualification.intercontinental.completed) {
      hasWork = true
    }
  }
  if (!hasWork) return { simulatedCount: 0, completedTournaments: [], capTiedEvents: [] }

  const teamMap = new Map<string, NationalTeam>()
  for (const nt of nationalTeams) teamMap.set(nt.id, nt)
  const playersByNat = getPlayersByNationalityMap(players)
  const capTiedEvents: CapTiedEvent[] = []

  // Refresh AI call-ups only for teams playing this week (lazy/on-demand generation)
  const activeTeamIdsThisWeek = new Set<string>()
  for (const t of intlState.tournaments) {
    if (t.knockoutRound === 'completed') continue
    for (const m of t.matches) {
      if (!m.played && m.week <= week) {
        activeTeamIdsThisWeek.add(m.homeTeamId)
        activeTeamIdsThisWeek.add(m.awayTeamId)
      }
    }
  }
  for (const m of intlState.friendlyMatches) {
    if (!m.played && m.week <= week) {
      activeTeamIdsThisWeek.add(m.homeTeamId)
      activeTeamIdsThisWeek.add(m.awayTeamId)
    }
  }
  for (const tid of activeTeamIdsThisWeek) {
    const nt = teamMap.get(tid)
    if (!nt) continue
    if (nt.id !== userNationalTeamId || nt.calledPlayerIds.length === 0) {
      nt.calledPlayerIds = ensureNationalTeamSquad(nt, players, playersByNat, 'Senior', 23).squad.map((p) => p.id)
    }
  }

  let simulatedCount = 0
  const completedTournaments: InternationalTournamentState[] = []

  // Simulate World Cup Qualification & Intercontinental Play-off matches
  const wcRes = simulateWcQualificationWeek(
    intlState.wcQualification,
    nationalTeams,
    teamMap,
    intlState.cycleYear,
    week,
    intlState.tournaments,
    (m, h, a, isKo) => {
      ensureNationalTeamSquad(h, players, playersByNat, 'Senior', 23)
      ensureNationalTeamSquad(a, players, playersByNat, 'Senior', 23)
      simulateSingleIntlMatch(m, h, a, playersByNat, players, isKo, capTiedEvents)
    }
  )
  simulatedCount += wcRes.simulatedCount

  // If Cycle Year 4 and World Cup 48 teams just finished qualifying, sync participants if fifa_wc_senior hasn't started
  if (
    intlState.cycleYear === 4 &&
    intlState.wcQualification?.final48QualifiedIds.length === 48
  ) {
    const wcSenior = intlState.tournaments.find((t) => t.id === 'fifa_wc_senior')
    if (wcSenior && wcSenior.matches.every((m) => !m.played)) {
      const qual48 = shuffleArr(intlState.wcQualification.final48QualifiedIds)
      if (wcSenior.participantIds.join(',') !== qual48.slice().sort().join(',')) {
        wcSenior.participantIds = qual48
        wcSenior.groups = []
        wcSenior.matches = []
        for (let g = 0; g < 12; g++) {
          const gName = `Grup ${String.fromCharCode(65 + g)}`
          const gTeams = qual48.slice(g * 4, (g + 1) * 4)
          wcSenior.groups.push({ name: gName, teamIds: gTeams, standings: gTeams.map(makeGroupRow) })
          const rr = createRoundRobinSchedule(gTeams)
          rr.forEach((pairs, idx) => {
            const w = idx < 2 ? wcSenior.startWeek : wcSenior.startWeek + 1
            pairs.forEach(([home, away], mIdx) => {
              wcSenior.matches.push({
                id: `intl_fifa_wc_senior_q_g${g}_r${idx}_${mIdx}`,
                tournamentId: 'fifa_wc_senior',
                tournamentName: 'FIFA World Cup',
                ageGroup: 'Senior',
                stage: 'group',
                isOfficialSeniorMatch: true,
                groupName: gName,
                roundName: `${gName} • Matchday ${idx + 1}`,
                week: w,
                date: addWeeksIso(`${intlState.wcQualification!.cycleStartYear + 3}-08-01`, w - 1),
                homeTeamId: home,
                awayTeamId: away,
                played: false,
                homeGoals: 0,
                awayGoals: 0,
              })
            })
          })
        }
      }
    }
  }

  // Simulate tournament matches
  for (const t of intlState.tournaments) {
    if (t.knockoutRound === 'completed') continue
    let touched = false
    for (const m of t.matches) {
      if (!m.played && m.week <= week) {
        const home = teamMap.get(m.homeTeamId)
        const away = teamMap.get(m.awayTeamId)
        if (!home || !away) continue
        simulateSingleIntlMatch(m, home, away, playersByNat, players, m.stage !== 'group', capTiedEvents)
        simulatedCount += 1
        touched = true

        if (m.stage === 'group' && m.groupName) {
          if (t.nationsLeague) {
            syncNationsLeagueStandings(t, m)
          }
          const grp = t.groups.find((g) => g.name === m.groupName)
          const hRow = grp?.standings.find((r) => r.teamId === m.homeTeamId)
          const aRow = grp?.standings.find((r) => r.teamId === m.awayTeamId)
          if (hRow && aRow) {
            hRow.played += 1
            aRow.played += 1
            hRow.gf += m.homeGoals
            hRow.ga += m.awayGoals
            aRow.gf += m.awayGoals
            aRow.ga += m.homeGoals
            if (m.homeGoals > m.awayGoals) {
              hRow.won += 1
              hRow.pts += 3
              aRow.lost += 1
            } else if (m.awayGoals > m.homeGoals) {
              aRow.won += 1
              aRow.pts += 3
              hRow.lost += 1
            } else {
              hRow.drawn += 1
              aRow.drawn += 1
              hRow.pts += 1
              aRow.pts += 1
            }
          }
        }
      }
    }

    if (touched || String(t.knockoutRound) !== 'completed') {
      const prevState = String(t.knockoutRound)
      if (t.nationsLeague) {
        const done = advanceNationsLeagueTournament(t, intlState, teamMap, seasonYear)
        if (!done) {
          for (const m of t.matches) {
            if (!m.played && m.week <= week) {
              const home = teamMap.get(m.homeTeamId)
              const away = teamMap.get(m.awayTeamId)
              if (home && away) {
                simulateSingleIntlMatch(m, home, away, playersByNat, players, m.stage !== 'group', capTiedEvents)
                simulatedCount += 1
              }
            }
          }
          advanceNationsLeagueTournament(t, intlState, teamMap, seasonYear)
        }
        if (String(t.knockoutRound) === 'completed' && prevState !== 'completed') {
          completedTournaments.push(t)
        }
        continue
      }
      // Run up to 2 transitions in case same-week progression occurs
      advanceTournamentKnockout(t, teamMap, seasonYear, intlState.championsHistory)
      const afterFirst = String(t.knockoutRound)
      if (afterFirst !== prevState && afterFirst !== 'completed') {
        for (const m of t.matches) {
          if (!m.played && m.week <= week) {
            const home = teamMap.get(m.homeTeamId)
            const away = teamMap.get(m.awayTeamId)
            if (home && away) {
              simulateSingleIntlMatch(m, home, away, playersByNat, players, true, capTiedEvents)
              simulatedCount += 1
            }
          }
        }
        advanceTournamentKnockout(t, teamMap, seasonYear, intlState.championsHistory)
      }
      if (String(t.knockoutRound) === 'completed' && prevState !== 'completed') {
        completedTournaments.push(t)
      }
    }
  }

  // Simulate FIFA window friendlies due this week
  for (const m of intlState.friendlyMatches) {
    if (!m.played && m.week <= week) {
      const home = teamMap.get(m.homeTeamId)
      const away = teamMap.get(m.awayTeamId)
      if (home && away) {
        simulateSingleIntlMatch(m, home, away, playersByNat, players, false, capTiedEvents)
        simulatedCount += 1
      }
    }
  }

  // Recalculate FIFA rankings
  const ranked = [...nationalTeams].sort((a, b) => b.points - a.points)
  ranked.forEach((nt, idx) => {
    nt.previousRanking = nt.fifaRanking
    nt.fifaRanking = idx + 1
  })

  if (simulatedCount > 0) {
    enforceIntlMin3DayMatchSpacing(intlState, seasonYear)
  }

  return { simulatedCount, completedTournaments, capTiedEvents }
}

const INTL_MS_PER_DAY = 86_400_000

function intlIsoToDay(iso: string): number {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
  return Math.floor(Date.UTC(y || 2026, (m || 1) - 1, d || 1) / INTL_MS_PER_DAY)
}

function intlDayToIso(day: number): string {
  return new Date(day * INTL_MS_PER_DAY).toISOString().slice(0, 10)
}

/**
 * Ensures every national team squad (keyed by "${teamId}:${ageGroup}") has at most
 * 1 match per date with a minimum 3-day gap between consecutive matches, converts any
 * legacy "YYYY-Wxx" dates to real YYYY-MM-DD dates, and allows different squads
 * (e.g., Senior vs U17/U20) to play on the same date.
 */
export function enforceIntlMin3DayMatchSpacing(
  intlState: InternationalSystemState | undefined,
  seasonStartYear: number
): number {
  if (!intlState) return 0
  const seasonStartDay = intlIsoToDay(`${seasonStartYear}-08-01`)
  const eosDay = intlIsoToDay(`${seasonStartYear + 1}-06-30`)
  let updatedCount = 0

  const normalizeDate = (m: InternationalMatch, fallbackBaseStartDay: number): number => {
    if (!m.date || /^\d{4}-W\d{2}$/.test(m.date)) {
      const day = fallbackBaseStartDay + Math.max(0, m.week - 1) * 7
      m.date = intlDayToIso(day)
      updatedCount += 1
      return day
    }
    return intlIsoToDay(m.date)
  }

  const squadDays = new Map<string, number[]>()
  const addSquadDay = (tid: string, ageGroup: string, day: number) => {
    const key = `${tid}:${ageGroup}`
    let arr = squadDays.get(key)
    if (!arr) {
      arr = []
      squadDays.set(key, arr)
    }
    arr.push(day)
  }
  const hasConflict = (tid: string, ageGroup: string, day: number): boolean => {
    const arr = squadDays.get(`${tid}:${ageGroup}`)
    if (!arr) return false
    for (let i = 0; i < arr.length; i++) {
      if (Math.abs(arr[i]! - day) < 3) return true
    }
    return false
  }

  const toProcess: Array<{ m: InternationalMatch; baseDay: number; origDay: number; maxDay: number; minDay: number }> = []

  const collectMatch = (m: InternationalMatch, baseDay: number, minDay: number, maxDay: number) => {
    const origDay = normalizeDate(m, baseDay)
    if (m.played) {
      addSquadDay(m.homeTeamId, m.ageGroup, origDay)
      addSquadDay(m.awayTeamId, m.ageGroup, origDay)
    } else {
      toProcess.push({ m, baseDay, origDay, minDay, maxDay })
    }
  }

  for (const t of intlState.tournaments) {
    const tMin = seasonStartDay + Math.max(0, t.startWeek - 1) * 7 - 3
    const tMax = Math.min(eosDay - 1, seasonStartDay + Math.max(0, t.endWeek - 1) * 7 + 4)
    for (const m of t.matches) {
      collectMatch(m, seasonStartDay, Math.max(seasonStartDay, tMin), tMax)
    }
  }
  for (const m of intlState.friendlyMatches) {
    collectMatch(m, seasonStartDay, seasonStartDay, eosDay - 1)
  }
  if (intlState.wcQualification) {
    const wcBaseYear = intlState.wcQualification.cycleStartYear
    for (const conf of Object.values(intlState.wcQualification.confederations)) {
      for (const r of conf.rounds) {
        for (const m of r.matches) {
          const mYear = /^\d{4}/.test(m.date) ? Number(m.date.slice(0, 4)) : wcBaseYear + (intlState.cycleYear - 1)
          const base = intlIsoToDay(`${mYear}-08-01`)
          collectMatch(m, base, base, intlIsoToDay(`${mYear + 1}-06-30`) - 1)
        }
      }
    }
  }

  toProcess.sort((a, b) => a.origDay - b.origDay || a.m.week - b.m.week)

  for (const item of toProcess) {
    const { m, baseDay, origDay, minDay, maxDay } = item
    const isValid = (d: number) =>
      d >= minDay &&
      d <= maxDay &&
      !hasConflict(m.homeTeamId, m.ageGroup, d) &&
      !hasConflict(m.awayTeamId, m.ageGroup, d)

    let chosen = origDay
    if (!isValid(origDay)) {
      let found = -1
      const deltas = [-3, 3, -4, 4, 5, -5, 6, -6, 7, -7, 8, 9, 10, 11, 12, 13, 14, 17, 21, -8, -10, -14, -21]
      for (const delta of deltas) {
        if (isValid(origDay + delta)) {
          found = origDay + delta
          break
        }
      }
      if (found === -1) {
        for (let d = minDay; d <= maxDay; d++) {
          if (isValid(d)) {
            found = d
            break
          }
        }
      }
      if (found !== -1) {
        chosen = found
        m.date = intlDayToIso(chosen)
        m.week = Math.max(1, Math.floor((chosen - baseDay) / 7) + 1)
        updatedCount += 1
      }
    }

    addSquadDay(m.homeTeamId, m.ageGroup, chosen)
    addSquadDay(m.awayTeamId, m.ageGroup, chosen)
  }

  return updatedCount
}

export function isPlayerUnavailableForClubMatch(
  player: Pick<Player, 'isOnInternationalDuty' | 'internationalDutyUntil'>,
  matchDate?: string
): boolean {
  if (!player.isOnInternationalDuty) return false
  if (matchDate && player.internationalDutyUntil) {
    return matchDate <= player.internationalDutyUntil
  }
  return true
}

function normalizeIntlTrophyText(val: string): string {
  return val.trim().toLowerCase().replace(/^juara\s+/i, '').replace(/\s+/g, ' ')
}

export function buildIntlTrophyDedupKey(
  title: string,
  countryCode: string,
  season: string
): string {
  return `${normalizeIntlTrophyText(title)}:${countryCode.trim().toLowerCase()}:${season.trim().toLowerCase()}`
}

export function awardIntlTournamentChampionTrophies(
  t: InternationalTournamentState,
  nationalTeams: NationalTeam[],
  players: Player[],
  seasonLabel: string,
  tournamentAwards?: IntlTournamentSeasonAward[]
): number {
  if (t.knockoutRound !== 'completed' || !t.championTeamId) return 0
  const champTeam = nationalTeams.find((n) => n.id === t.championTeamId)
  if (!champTeam) return 0

  const title = t.name.startsWith('Juara ') ? t.name : `Juara ${t.name}`
  const countryCode = champTeam.isoCode || champTeam.nationality || champTeam.id
  const normTid = t.id.trim().toLowerCase()
  const targetKey = buildIntlTrophyDedupKey(title, countryCode, seasonLabel)
  const altNameKey = buildIntlTrophyDedupKey(title, champTeam.name, seasonLabel)
  const altNatKey = buildIntlTrophyDedupKey(title, champTeam.nationality, seasonLabel)

  const playersById = new Map(players.map((p) => [p.id, p]))
  const savedIds =
    t.ageGroup === 'U17'
      ? champTeam.u17CalledPlayerIds
      : t.ageGroup === 'U20'
        ? champTeam.u20CalledPlayerIds
        : champTeam.calledPlayerIds

  const savedPlayers = (savedIds ?? [])
    .map((id) => playersById.get(id))
    .filter((p): p is Player => Boolean(p))

  const goalsByPlayer = new Map<string, number>()
  for (const m of t.matches) {
    if (!m.played) continue
    for (const gs of m.goalscorers ?? []) {
      goalsByPlayer.set(gs.playerId, (goalsByPlayer.get(gs.playerId) ?? 0) + 1)
    }
  }

  const activePlayed = players.filter(
    (p) =>
      ((p.nationalTeamStatsByLevel?.[t.ageGroup]?.caps ?? 0) > 0 ||
        (goalsByPlayer.get(p.id) ?? 0) > 0) &&
      isPlayerEligibleForNation(p, champTeam)
  )

  const awardPlayers: Player[] = []
  if (tournamentAwards && tournamentAwards.length > 0) {
    const rec = tournamentAwards.find(
      (a) => a.tournamentId === t.id && a.season === seasonLabel
    )
    if (rec) {
      const awardEntries = [
        rec.topScorer,
        rec.topAssist,
        rec.bestPlayer,
        rec.bestGoalkeeper,
        rec.bestU23,
      ]
      for (const e of awardEntries) {
        if (e && e.teamId === champTeam.id) {
          const p = playersById.get(e.playerId)
          if (p) awardPlayers.push(p)
        }
      }
      for (const xi of rec.topXI ?? []) {
        if (xi.teamId === champTeam.id) {
          const p = playersById.get(xi.playerId)
          if (p) awardPlayers.push(p)
        }
      }
    }
  }

  const championSquad = [...savedPlayers, ...activePlayed, ...awardPlayers]
  const seen = new Set<string>()
  let added = 0

  for (const p of championSquad) {
    if (seen.has(p.id)) continue
    seen.add(p.id)
    if (!Array.isArray(p.achievements)) p.achievements = []

    const idKey = `${normTid}:${seasonLabel}:champion:${p.id}`
    const alreadyHas = p.achievements.some((a) => {
      if (a.id === idKey) return true
      if (a.category !== 'Tim Nasional' && !a.isInternational) return false
      const k1 = buildIntlTrophyDedupKey(a.title, a.countryCode || a.clubName || '', a.season)
      const k2 = a.clubName ? buildIntlTrophyDedupKey(a.title, a.clubName, a.season) : k1
      return k1 === targetKey || k1 === altNameKey || k1 === altNatKey || k2 === targetKey || k2 === altNameKey || k2 === altNatKey
    })
    if (alreadyHas) continue

    p.achievements.unshift({
      id: idKey,
      title,
      clubId: champTeam.id,
      clubName: champTeam.name,
      season: seasonLabel,
      category: 'Tim Nasional',
      kind: 'trophy',
      isInternational: true,
      countryCode,
    })
    added += 1
  }

  return added
}

export function dedupeIntlTeamTrophies(players: Player[]): number {
  let removed = 0
  for (const p of players) {
    if (!Array.isArray(p.achievements) || p.achievements.length <= 1) continue
    const seenKeys = new Set<string>()
    const next: Player['achievements'] = []
    for (const a of p.achievements) {
      if (a.category === 'Tim Nasional' && a.kind === 'trophy') {
        const key = buildIntlTrophyDedupKey(
          a.title,
          a.countryCode || a.clubName || '',
          a.season
        )
        if (seenKeys.has(key)) {
          removed += 1
          continue
        }
        seenKeys.add(key)
      }
      next.push(a)
    }
    if (next.length !== p.achievements.length) {
      p.achievements = next
    }
  }
  return removed
}

export function computeAndStoreIntlTournamentAwards(
  t: InternationalTournamentState,
  intlState: InternationalSystemState,
  nationalTeams: NationalTeam[],
  players: Player[],
  clubMap: Map<string, { id: string; name: string }>,
  seasonLabel: string,
  forceRecompute = false
): IntlTournamentSeasonAward | null {
  if (t.knockoutRound !== 'completed' || !t.championTeamId) return null
  if (!Array.isArray(intlState.tournamentAwards)) {
    intlState.tournamentAwards = []
  }
  const existingIdx = intlState.tournamentAwards.findIndex(
    (a) => a.tournamentId === t.id && a.season === seasonLabel
  )
  if (existingIdx !== -1 && !forceRecompute) return intlState.tournamentAwards[existingIdx]!
  if (existingIdx !== -1 && forceRecompute) {
    intlState.tournamentAwards.splice(existingIdx, 1)
  }

  const teamMap = new Map(nationalTeams.map((n) => [n.id, n]))
  const champTeam = teamMap.get(t.championTeamId)

  const goalsByPlayer = new Map<string, number>()
  const teamStats = new Map<string, { played: number; wins: number; cleanSheets: number; gf: number }>()
  for (const tid of t.participantIds) {
    teamStats.set(tid, { played: 0, wins: 0, cleanSheets: 0, gf: 0 })
  }
  for (const m of t.matches) {
    if (!m.played) continue
    const hs = teamStats.get(m.homeTeamId) ?? { played: 0, wins: 0, cleanSheets: 0, gf: 0 }
    const as = teamStats.get(m.awayTeamId) ?? { played: 0, wins: 0, cleanSheets: 0, gf: 0 }
    hs.played += 1
    as.played += 1
    hs.gf += m.homeGoals
    as.gf += m.awayGoals
    if (m.homeGoals > m.awayGoals) hs.wins += 1
    else if (m.awayGoals > m.homeGoals) as.wins += 1
    if (m.awayGoals === 0) hs.cleanSheets += 1
    if (m.homeGoals === 0) as.cleanSheets += 1
    teamStats.set(m.homeTeamId, hs)
    teamStats.set(m.awayTeamId, as)

    for (const gs of m.goalscorers ?? []) {
      goalsByPlayer.set(gs.playerId, (goalsByPlayer.get(gs.playerId) ?? 0) + 1)
    }
  }

  const playersById = new Map(players.map((p) => [p.id, p]))
  const playersByNat = new Map<string, Player[]>()
  for (const p of players) {
    for (const nat of [p.nationality, p.secondaryNationality, p.secondNationality, p.capTiedCountry]) {
      if (!nat) continue
      let arr = playersByNat.get(nat)
      if (!arr) {
        arr = []
        playersByNat.set(nat, arr)
      }
      arr.push(p)
    }
  }

  const candidates: Array<{
    p: Player
    nt: NationalTeam
    apps: number
    goals: number
    assists: number
    cleanSheets: number
    avgRating: number
    bestScore: number
  }> = []
  const seenPids = new Set<string>()

  for (const tid of t.participantIds) {
    const nt = teamMap.get(tid)
    if (!nt) continue
    const ts = teamStats.get(tid) ?? { played: 1, wins: 0, cleanSheets: 0, gf: 0 }

    const savedIds =
      t.ageGroup === 'U17'
        ? nt.u17CalledPlayerIds
        : t.ageGroup === 'U20'
          ? nt.u20CalledPlayerIds
          : nt.calledPlayerIds
    const pool = Array.from(
      new Set([...(playersByNat.get(nt.nationality) ?? []), ...(playersByNat.get(nt.name) ?? [])])
    )
    const savedPlayers = (savedIds ?? [])
      .map((id) => playersById.get(id))
      .filter((p): p is Player => Boolean(p))
    const activePlayed = pool.filter(
      (p) =>
        ((p.nationalTeamStatsByLevel?.[t.ageGroup]?.caps ?? 0) > 0 || (goalsByPlayer.get(p.id) ?? 0) > 0) &&
        isPlayerEligibleForNation(p, nt)
    )
    const squad = Array.from(new Set([...activePlayed, ...savedPlayers]))

    for (let i = 0; i < squad.length; i++) {
      const p = squad[i]!
      if (seenPids.has(p.id)) continue
      const lvlStats = p.nationalTeamStatsByLevel?.[t.ageGroup]
      const playerCaps = lvlStats?.caps ?? 0
      const goals = goalsByPlayer.get(p.id) ?? 0
      // Strict eligibility: player MUST have actually appeared (>= 1 cap or >= 1 goal) in this tournament/level
      if (playerCaps <= 0 && goals <= 0) continue

      seenPids.add(p.id)
      const apps = Math.max(1, Math.min(ts.played || 1, playerCaps || 1))
      const rawAssists = lvlStats?.assists ?? 0
      const assists =
        rawAssists > 0
          ? rawAssists
          : p.position !== 'GK' && ['CM', 'AM', 'LW', 'RW', 'WM'].includes(p.position) && ts.gf > 0
            ? Math.min(ts.gf, Math.max(0, Math.round(ts.gf * 0.15 - (i % 3))))
            : 0
      const cleanSheets = p.position === 'GK' ? ts.cleanSheets : 0
      const avgRating =
        lvlStats && lvlStats.caps > 0 && lvlStats.ratingSum > 0
          ? Math.min(9.2, Math.max(6.0, Number((lvlStats.ratingSum / lvlStats.caps).toFixed(2))))
          : Math.min(
              8.8,
              Math.max(
                6.2,
                Number((6.45 + (p.overall - 58) * 0.02 + ts.wins * 0.12 + goals * 0.14).toFixed(2))
              )
            )
      const bestScore =
        avgRating * 10 + goals * 0.55 + assists * 0.35 + (tid === t.championTeamId ? 2.5 : 0)
      candidates.push({
        p,
        nt,
        apps,
        goals,
        assists,
        cleanSheets,
        avgRating,
        bestScore,
      })
    }
  }

  const toEntry = (
    item: (typeof candidates)[number] | undefined,
    value: number
  ): IntlTournamentAwardPlayerEntry | null =>
    item
      ? {
          playerId: item.p.id,
          playerName: item.p.name,
          teamId: item.nt.id,
          teamName: item.nt.name,
          teamIsoCode: item.nt.isoCode || item.nt.nationality,
          clubId: item.p.clubId,
          clubName: item.p.clubId ? (clubMap.get(item.p.clubId)?.name ?? 'Free Agent') : 'Free Agent',
          position: item.p.position,
          age: item.p.age,
          value,
          avgRating: item.avgRating,
          apps: item.apps,
          goals: item.goals,
          assists: item.assists,
          cleanSheets: item.cleanSheets,
        }
      : null

  const regularPool = candidates.filter((x) => x.apps >= 2)
  const awardPool = regularPool.length >= 11 ? regularPool : candidates

  const topScorerItem = [...candidates]
    .filter((x) => x.goals >= 1)
    .sort((a, b) => b.goals - a.goals || b.avgRating - a.avgRating)[0]
  const topAssistItem = [...candidates]
    .filter((x) => x.assists >= 1)
    .sort((a, b) => b.assists - a.assists || b.avgRating - a.avgRating)[0]
  const bestPlayerItem = [...awardPool].sort((a, b) => b.bestScore - a.bestScore)[0]
  const bestGkItem = [...awardPool]
    .filter((x) => x.p.position === 'GK')
    .sort((a, b) => b.cleanSheets * 1.6 + b.avgRating * 3 - (a.cleanSheets * 1.6 + a.avgRating * 3))[0]
  const bestU23Item =
    t.ageGroup === 'Senior'
      ? [...awardPool].filter((x) => x.p.age <= 23).sort((a, b) => b.bestScore - a.bestScore)[0]
      : undefined

  const pickedIds = new Set<string>()
  const pickBest = (
    slotLabel: string,
    pref: string[],
    fall: string[]
  ): IntlTournamentTopXIEntry | null => {
    const sorted = [...awardPool].sort((a, b) => b.bestScore - a.bestScore)
    const match =
      sorted.find((x) => !pickedIds.has(x.p.id) && pref.includes(x.p.position)) ??
      sorted.find((x) => !pickedIds.has(x.p.id) && fall.includes(x.p.position)) ??
      sorted.find((x) => !pickedIds.has(x.p.id))
    if (!match) return null
    pickedIds.add(match.p.id)
    return {
      slotLabel,
      playerId: match.p.id,
      playerName: match.p.name,
      teamId: match.nt.id,
      teamName: match.nt.name,
      teamIsoCode: match.nt.isoCode || match.nt.nationality,
      clubId: match.p.clubId,
      clubName: match.p.clubId ? (clubMap.get(match.p.clubId)?.name ?? 'Free Agent') : 'Free Agent',
      position: match.p.position,
      avgRating: match.avgRating,
      goals: match.goals,
      assists: match.assists,
    }
  }

  const xiSlots: Array<{ slot: string; pref: string[]; fall: string[] }> = [
    { slot: 'GK', pref: ['GK'], fall: ['GK'] },
    { slot: 'LB', pref: ['LB'], fall: ['CB', 'RB', 'WM'] },
    { slot: 'CB', pref: ['CB'], fall: ['LB', 'RB', 'DM'] },
    { slot: 'CB', pref: ['CB'], fall: ['LB', 'RB', 'DM'] },
    { slot: 'RB', pref: ['RB'], fall: ['CB', 'LB', 'WM'] },
    { slot: 'CM', pref: ['DM', 'CM'], fall: ['AM', 'WM'] },
    { slot: 'CM', pref: ['CM', 'AM'], fall: ['DM', 'WM'] },
    { slot: 'CM', pref: ['CM', 'AM', 'DM'], fall: ['WM', 'LW', 'RW'] },
    { slot: 'LW', pref: ['LW', 'WM'], fall: ['AM', 'ST', 'RW'] },
    { slot: 'ST', pref: ['ST'], fall: ['LW', 'RW', 'AM'] },
    { slot: 'RW', pref: ['RW', 'WM'], fall: ['AM', 'ST', 'LW'] },
  ]
  const topXI = xiSlots
    .map((s) => pickBest(s.slot, s.pref, s.fall))
    .filter((x): x is IntlTournamentTopXIEntry => x !== null)

  const addIntlAchievement = (
    item: { p: Player; nt: NationalTeam } | undefined,
    awardType: string,
    title: string
  ) => {
    if (!item) return
    const normTid = t.id.trim().toLowerCase()
    const awardKey = `${normTid}:${seasonLabel}:${awardType}:${item.p.id}`
    if (!item.p.achievements.some((a) => a.id === awardKey)) {
      item.p.achievements.unshift({
        id: awardKey,
        title,
        clubId: item.nt.id,
        clubName: item.nt.name,
        season: seasonLabel,
        category: 'Individu',
        kind: 'individual',
        isInternational: true,
        countryCode: item.nt.isoCode || item.nt.nationality,
      })
    }
  }

  addIntlAchievement(topScorerItem, 'top_scorer', `Top Skor ${t.name}`)
  addIntlAchievement(topAssistItem, 'top_assist', `Top Asis ${t.name}`)
  addIntlAchievement(bestPlayerItem, 'best_player', `Pemain Terbaik ${t.name}`)
  addIntlAchievement(bestGkItem, 'best_gk', `Kiper Terbaik ${t.name}`)
  if (t.ageGroup === 'Senior' && bestU23Item) {
    addIntlAchievement(bestU23Item, 'best_u23', `Pemain U-23 Terbaik ${t.name}`)
  }
  for (const xi of topXI) {
    const p = playersById.get(xi.playerId)
    const nt = teamMap.get(xi.teamId)
    if (p && nt) addIntlAchievement({ p, nt }, 'top_xi', `Top XI ${t.name}`)
  }

  const record: IntlTournamentSeasonAward = {
    tournamentId: t.id,
    tournamentName: t.name,
    season: seasonLabel,
    cycleYear: intlState.cycleYear,
    ageGroup: t.ageGroup,
    championTeamId: t.championTeamId,
    championName: champTeam?.name ?? t.championTeamId,
    topScorer: toEntry(topScorerItem, topScorerItem?.goals ?? 0),
    topAssist: toEntry(topAssistItem, topAssistItem?.assists ?? 0),
    bestPlayer: toEntry(bestPlayerItem, bestPlayerItem?.avgRating ?? 0),
    bestGoalkeeper: toEntry(bestGkItem, bestGkItem?.cleanSheets ?? 0),
    ...(t.ageGroup === 'Senior'
      ? { bestU23: toEntry(bestU23Item, bestU23Item?.avgRating ?? 0) }
      : {}),
    topXI,
  }
  intlState.tournamentAwards.unshift(record)
  awardIntlTournamentChampionTrophies(t, nationalTeams, players, seasonLabel, intlState.tournamentAwards)
  return record
}

export function selectEligibleNationalSquad(
  nt: NationalTeam,
  players: Player[],
  level: 'Senior' | 'U20' | 'U17',
  limit = 23
): Player[] {
  const maxAge = level === 'U17' ? 17 : level === 'U20' ? 20 : 99
  const eligible = players.filter(
    (p) =>
      p.age <= maxAge &&
      !p.injury &&
      p.injuredWeeks === 0 &&
      isPlayerEligibleForNation(p, nt)
  )
  eligible.sort((a, b) => b.overall - a.overall || b.potential - a.potential)
  const gks = eligible.filter((p) => p.position === 'GK').slice(0, 3)
  const outfield = eligible.filter((p) => p.position !== 'GK').slice(0, Math.max(0, limit - gks.length))
  return [...gks, ...outfield]
}

export function syncInternationalDutyStatus(
  intlState: InternationalSystemState | undefined,
  nationalTeams: NationalTeam[],
  players: Player[],
  week: number,
  currentDate: string
): void {
  const activeTeamIds = new Set<string>()
  if (intlState) {
    for (const t of intlState.tournaments) {
      if (String(t.knockoutRound) === 'completed') continue
      if (
        t.format !== 'nations_league' &&
        t.knockoutRound === 'none' &&
        week >= t.startWeek &&
        week <= t.endWeek &&
        t.ageGroup === 'Senior'
      ) {
        for (const tid of t.participantIds) activeTeamIds.add(tid)
      }
      for (const m of t.matches) {
        if (!m.played && m.week === week && m.ageGroup === 'Senior') {
          activeTeamIds.add(m.homeTeamId)
          activeTeamIds.add(m.awayTeamId)
        }
      }
    }
    for (const m of intlState.friendlyMatches) {
      if (!m.played && m.week === week) {
        activeTeamIds.add(m.homeTeamId)
        activeTeamIds.add(m.awayTeamId)
      }
    }
    if (intlState.wcQualification) {
      for (const c of Object.values(intlState.wcQualification.confederations)) {
        if (c.completed) continue
        const curR = c.rounds.find((r) => r.roundNumber === c.currentRound)
        if (!curR) continue
        for (const m of curR.matches) {
          const mCy = (Number(m.date.slice(0, 4)) || intlState.wcQualification.cycleStartYear) - intlState.wcQualification.cycleStartYear + 1
          if (!m.played && mCy === intlState.cycleYear && m.week === week) {
            activeTeamIds.add(m.homeTeamId)
            activeTeamIds.add(m.awayTeamId)
          }
        }
      }
    }
  }

  const dutyByPlayerId = new Map<string, { teamName: string; untilDate: string }>()
  if (activeTeamIds.size > 0) {
    const untilDate = addWeeksIso(currentDate, 1)
    for (const nt of nationalTeams) {
      if (!activeTeamIds.has(nt.id)) continue
      for (const pid of nt.calledPlayerIds) {
        dutyByPlayerId.set(pid, { teamName: nt.name, untilDate })
      }
    }
  }

  // H-14 (2 weeks before agenda) automatic squad refresh for Senior, U20, and U17
  if (intlState) {
    const upcomingAgendaByTeam = new Map<
      string,
      Partial<Record<'Senior' | 'U20' | 'U17', { key: string; label: string }>>
    >()
    const setAgenda = (tid: string, lvl: 'Senior' | 'U20' | 'U17', key: string, label: string) => {
      let entry = upcomingAgendaByTeam.get(tid)
      if (!entry) {
        entry = {}
        upcomingAgendaByTeam.set(tid, entry)
      }
      if (!entry[lvl]) entry[lvl] = { key, label }
    }

    for (const t of intlState.tournaments) {
      if (String(t.knockoutRound) === 'completed') continue
      const lvl: 'Senior' | 'U20' | 'U17' =
        t.ageGroup === 'U17' ? 'U17' : t.ageGroup === 'U20' ? 'U20' : 'Senior'
      if (t.startWeek - week >= 0 && t.startWeek - week <= 2) {
        for (const tid of t.participantIds) {
          setAgenda(tid, lvl, `${t.id}_${t.startWeek}`, t.name)
        }
      }
      for (const m of t.matches) {
        if (!m.played && m.week - week >= 0 && m.week - week <= 2) {
          setAgenda(m.homeTeamId, lvl, `${t.id}_w${m.week}`, t.name)
          setAgenda(m.awayTeamId, lvl, `${t.id}_w${m.week}`, t.name)
        }
      }
    }
    for (const m of intlState.friendlyMatches) {
      if (!m.played && m.week - week >= 0 && m.week - week <= 2) {
        setAgenda(m.homeTeamId, 'Senior', `friendly_w${m.week}`, 'Friendly Match')
        setAgenda(m.awayTeamId, 'Senior', `friendly_w${m.week}`, 'Friendly Match')
      }
    }
    for (const brkWk of [7, 15, 32, 39]) {
      if (brkWk - week >= 0 && brkWk - week <= 2) {
        const brkLabel =
          brkWk === 7
            ? 'FIFA Matchday Sep/Okt'
            : brkWk === 15
              ? 'FIFA Matchday November'
              : brkWk === 32
                ? 'FIFA Matchday Maret'
                : 'FIFA Matchday Juni'
        for (const nt of nationalTeams) {
          setAgenda(nt.id, 'Senior', `fifa_w${brkWk}`, brkLabel)
        }
      }
    }

    if (upcomingAgendaByTeam.size > 0) {
      // Index eligible players once by nationality/secondaryNationality for O(P) scan
      const playersByNat = new Map<string, Player[]>()
      const pushNat = (nat: string | null | undefined, p: Player) => {
        if (!nat) return
        let arr = playersByNat.get(nat)
        if (!arr) {
          arr = []
          playersByNat.set(nat, arr)
        }
        arr.push(p)
      }
      for (const p of players) {
        pushNat(p.nationality, p)
        pushNat(p.secondaryNationality, p)
        pushNat(p.secondNationality, p)
        pushNat(p.capTiedCountry, p)
      }

      for (const nt of nationalTeams) {
        const ag = upcomingAgendaByTeam.get(nt.id)
        if (!ag) continue
        const pool = Array.from(
          new Set([
            ...(playersByNat.get(nt.nationality) ?? []),
            ...(playersByNat.get(nt.name) ?? []),
          ])
        )
        if (ag.Senior && nt.seniorSquadLastSyncKey !== ag.Senior.key) {
          const picked = selectEligibleNationalSquad(nt, pool, 'Senior', 23)
          if (picked.length > 0) nt.calledPlayerIds = picked.map((p) => p.id)
          nt.seniorSquadLastSyncKey = ag.Senior.key
          nt.seniorSquadUpdatedLabel = `Pembaruan terakhir: 2 minggu sebelum ${ag.Senior.label} (${currentDate})`
        }
        if (ag.U20 && nt.u20SquadLastSyncKey !== ag.U20.key) {
          const picked = selectEligibleNationalSquad(nt, pool, 'U20', 21)
          nt.u20CalledPlayerIds = picked.map((p) => p.id)
          nt.u20SquadLastSyncKey = ag.U20.key
          nt.u20SquadUpdatedLabel = `Pembaruan terakhir: 2 minggu sebelum ${ag.U20.label} (${currentDate})`
        }
        if (ag.U17 && nt.u17SquadLastSyncKey !== ag.U17.key) {
          const picked = selectEligibleNationalSquad(nt, pool, 'U17', 21)
          nt.u17CalledPlayerIds = picked.map((p) => p.id)
          nt.u17SquadLastSyncKey = ag.U17.key
          nt.u17SquadUpdatedLabel = `Pembaruan terakhir: 2 minggu sebelum ${ag.U17.label} (${currentDate})`
        }
      }
    }
  }

  for (const p of players) {
    const duty = dutyByPlayerId.get(p.id)
    if (duty) {
      p.isOnInternationalDuty = true
      p.internationalDutyTeam = duty.teamName
      p.internationalDutyUntil = duty.untilDate
    } else if (p.isOnInternationalDuty) {
      p.isOnInternationalDuty = false
      delete p.internationalDutyTeam
      delete p.internationalDutyUntil
    }
  }
}

export function getUserClubCalledUpPlayers(
  clubId: string,
  nationalTeams: NationalTeam[],
  players: Player[]
): Array<{ player: Player; nationalTeam: NationalTeam }> {
  if (!clubId) return []
  const calledSet = new Map<string, NationalTeam>()
  for (const nt of nationalTeams) {
    for (const pid of nt.calledPlayerIds) {
      calledSet.set(pid, nt)
    }
  }
  const result: Array<{ player: Player; nationalTeam: NationalTeam }> = []
  for (const p of players) {
    if (p.clubId === clubId && !p.injury) {
      const nt = calledSet.get(p.id)
      if (nt) result.push({ player: p, nationalTeam: nt })
    }
  }
  return result
}
