import type {
  Club,
  CompetitionType,
  CupGroup,
  CupRoundKey,
  CupTie,
  LeagueStandingRow,
  LeagueTier,
  MatchFixture,
} from '../types/game'

export interface TransferWindowStatus {
  isOpen: boolean
  windowLabel: string
  badgeText: string
  windowKind: 'opening' | 'midseason'
}

/**
 * Centralized per-league Transfer Window schedule:
 * - Super League & Championship: 1 Jul - 30 Sep (seasonStartYear), 1 Jan - 31 Jan (seasonEndYear)
 * - Liga Nusantara: 1 Oct - 30 Nov (seasonStartYear), 15 Dec - 31 Dec (seasonStartYear)
 */
export function getLeagueTransferWindowStatus(
  league: LeagueTier | undefined,
  currentDate: string,
  seasonStartYear: number
): TransferWindowStatus {
  const endYear = seasonStartYear + 1
  const d = currentDate.slice(0, 10)

  if (league?.startsWith('en_') || league?.startsWith('it_') || league?.startsWith('fr_')) {
    const openStart = `${seasonStartYear}-07-01`
    const openEnd = `${seasonStartYear}-09-01`
    const midStart = `${endYear}-01-01`
    const midEnd = `${endYear}-01-31`

    if (d >= openStart && d <= openEnd) {
      const lbl = `1 Jul – 1 Sep ${seasonStartYear}`
      return { isOpen: true, windowLabel: lbl, badgeText: `Transfer Window Dibuka: ${lbl}`, windowKind: 'opening' }
    }
    if (d >= midStart && d <= midEnd) {
      const lbl = `1 Jan – 31 Jan ${endYear}`
      return { isOpen: true, windowLabel: lbl, badgeText: `Transfer Window Dibuka: ${lbl}`, windowKind: 'midseason' }
    }
    if (d < openStart) {
      const lbl = `1 Jul – 1 Sep ${seasonStartYear}`
      return { isOpen: false, windowLabel: lbl, badgeText: `Transfer Window Berikutnya: ${lbl}`, windowKind: 'opening' }
    }
    if (d < midStart) {
      const lbl = `1 Jan – 31 Jan ${endYear}`
      return { isOpen: false, windowLabel: lbl, badgeText: `Transfer Window Berikutnya: ${lbl}`, windowKind: 'midseason' }
    }
    const nextLbl = `1 Jul – 1 Sep ${endYear}`
    return { isOpen: false, windowLabel: nextLbl, badgeText: `Transfer Window Berikutnya: ${nextLbl}`, windowKind: 'opening' }
  }

  if (league === 'liga_nusantara') {
    const openStart = `${seasonStartYear}-10-01`
    const openEnd = `${seasonStartYear}-11-30`
    const midStart = `${seasonStartYear}-12-15`
    const midEnd = `${seasonStartYear}-12-31`

    if (d >= openStart && d <= openEnd) {
      const lbl = `1 Okt – 30 Nov ${seasonStartYear}`
      return { isOpen: true, windowLabel: lbl, badgeText: `Transfer Window Dibuka: ${lbl}`, windowKind: 'opening' }
    }
    if (d >= midStart && d <= midEnd) {
      const lbl = `15 Des – 31 Des ${seasonStartYear}`
      return { isOpen: true, windowLabel: lbl, badgeText: `Transfer Window Dibuka: ${lbl}`, windowKind: 'midseason' }
    }
    if (d < openStart) {
      const lbl = `1 Okt – 30 Nov ${seasonStartYear}`
      return { isOpen: false, windowLabel: lbl, badgeText: `Transfer Window Berikutnya: ${lbl}`, windowKind: 'opening' }
    }
    if (d < midStart) {
      const lbl = `15 Des – 31 Des ${seasonStartYear}`
      return { isOpen: false, windowLabel: lbl, badgeText: `Transfer Window Berikutnya: ${lbl}`, windowKind: 'midseason' }
    }
    const nextLbl = `1 Okt – 30 Nov ${endYear}`
    return { isOpen: false, windowLabel: nextLbl, badgeText: `Transfer Window Berikutnya: ${nextLbl}`, windowKind: 'opening' }
  }

  const openStart = `${seasonStartYear}-07-01`
  const openEnd = `${seasonStartYear}-09-30`
  const midStart = `${endYear}-01-01`
  const midEnd = `${endYear}-01-31`

  if (d >= openStart && d <= openEnd) {
    const lbl = `1 Jul – 30 Sep ${seasonStartYear}`
    return { isOpen: true, windowLabel: lbl, badgeText: `Transfer Window Dibuka: ${lbl}`, windowKind: 'opening' }
  }
  if (d >= midStart && d <= midEnd) {
    const lbl = `1 Jan – 31 Jan ${endYear}`
    return { isOpen: true, windowLabel: lbl, badgeText: `Transfer Window Dibuka: ${lbl}`, windowKind: 'midseason' }
  }
  if (d < openStart) {
    const lbl = `1 Jul – 30 Sep ${seasonStartYear}`
    return { isOpen: false, windowLabel: lbl, badgeText: `Transfer Window Berikutnya: ${lbl}`, windowKind: 'opening' }
  }
  if (d < midStart) {
    const lbl = `1 Jan – 31 Jan ${endYear}`
    return { isOpen: false, windowLabel: lbl, badgeText: `Transfer Window Berikutnya: ${lbl}`, windowKind: 'midseason' }
  }
  const nextLbl = `1 Jul – 30 Sep ${endYear}`
  return { isOpen: false, windowLabel: nextLbl, badgeText: `Transfer Window Berikutnya: ${nextLbl}`, windowKind: 'opening' }
}

export const INTERNATIONAL_BREAK_WEEKS: Record<number, { label: string; shortLabel: string }> = {
  7: { label: 'Jeda Internasional (September / Oktober)', shortLabel: 'Sep/Okt' },
  8: { label: 'Jeda Internasional (September / Oktober)', shortLabel: 'Sep/Okt' },
  15: { label: 'Jeda Internasional (November)', shortLabel: 'November' },
  32: { label: 'Jeda Internasional (Maret)', shortLabel: 'Maret' },
  39: { label: 'Jeda Internasional (Juni)', shortLabel: 'Juni' },
}

export function isInternationalBreakWeek(week: number): boolean {
  return Boolean(INTERNATIONAL_BREAK_WEEKS[week])
}

const MS_PER_DAY = 86_400_000

function isoToEpochDay(iso: string): number {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
  return Math.floor(Date.UTC(y || 2026, (m || 1) - 1, d || 1) / MS_PER_DAY)
}

function epochDayToIso(day: number): string {
  return new Date(day * MS_PER_DAY).toISOString().slice(0, 10)
}

export function resolveValidMatchDate(
  preferredDate: string,
  homeClubId: string,
  awayClubId: string,
  clubDaysMap: Map<string, number[]>,
  seasonStartYear: number,
  avoidInternationalBreaks = true
): string {
  const seasonStartDay = isoToEpochDay(`${seasonStartYear}-08-01`)
  const eosDay = isoToEpochDay(`${seasonStartYear + 1}-06-30`)
  const origDay = isoToEpochDay(preferredDate)

  const hasConflict = (cid: string, day: number): boolean => {
    const arr = clubDaysMap.get(cid)
    if (!arr) return false
    for (let i = 0; i < arr.length; i++) {
      if (Math.abs(arr[i]! - day) < 3) return true
    }
    return false
  }

  const isBreakDay = (d: number): boolean => {
    const wk = Math.max(1, Math.floor((d - seasonStartDay) / 7) + 1)
    return Boolean(INTERNATIONAL_BREAK_WEEKS[wk])
  }

  const isValidDay = (d: number): boolean => {
    if (d < seasonStartDay || d >= eosDay) return false
    if (avoidInternationalBreaks && isBreakDay(d)) return false
    return !hasConflict(homeClubId, d) && !hasConflict(awayClubId, d)
  }

  if (isValidDay(origDay)) return preferredDate

  for (let delta = 3; delta <= 90; delta++) {
    if (isValidDay(origDay + delta)) return epochDayToIso(origDay + delta)
  }
  for (let delta = 3; delta <= 60; delta++) {
    if (isValidDay(origDay - delta)) return epochDayToIso(origDay - delta)
  }
  // Last resort: search any valid day across the whole season
  for (let d = seasonStartDay; d < eosDay; d++) {
    if (isValidDay(d)) return epochDayToIso(d)
  }
  return preferredDate
}

const CUP_OR_PLAYOFF_EXACT = new Set([
  'ileague_cup',
  'championship_playoff',
  'nusantara_playoff',
  'en_fa_cup',
  'en_carabao_cup',
  'en_community_shield',
  'en_playoff',
  'jp_jleague_cup',
  'jp_emperors_cup',
  'jp_playoff',
  'es_copa_del_rey',
  'es_supercopa',
  'es_playoff',
  'br_copa_do_brasil',
  'br_supercopa',
  'it_coppa_italia',
  'it_supercoppa',
  'it_playoff',
  'de_dfb_pokal',
  'de_dfl_supercup',
  'de_playoff',
  'fr_coupe_de_france',
  'fr_trophee_des_champions',
  'fr_playoff',
  'nl_knvb_beker',
  'nl_johan_cruyff_shield',
  'nl_playoff',
  'kr_korea_cup',
  'kr_super_cup',
  'kr_playoff',
  'sa_kings_cup',
  'sa_super_cup',
  'sa_playoff',
  'ma_coupe_du_trone',
  'ma_coupe_excellence',
  'ma_playoff',
  'ar_copa_argentina',
  'ar_trofeo_campeones',
  'ar_supercopa_argentina',
  'ar_supercopa_internacional',
  'ar_playoff',
  'friendly',
])

function isFixedPriorityCupOrPlayoff(competition: string): boolean {
  return (
    CUP_OR_PLAYOFF_EXACT.has(competition) ||
    competition.includes('cup') ||
    competition.includes('pokal') ||
    competition.includes('copa') ||
    competition.includes('coupe') ||
    competition.includes('beker') ||
    competition.includes('shield') ||
    competition.includes('trofeo') ||
    competition.includes('playoff')
  )
}

/**
 * Ensures no club has 2 matches on the same date, enforces a minimum 3-day gap
 * between consecutive matches for every club (Cup-First priority: Cups/Playoffs
 * are locked before League fixtures), and avoids International Break dates
 * for professional senior league fixtures. Only modifies unplayed fixtures.
 */
export function enforceMin3DayMatchSpacing(
  fixtures: MatchFixture[],
  seasonStartYear: number,
  onlyCompetitions?: Set<string>
): number {
  const seasonStartDay = isoToEpochDay(`${seasonStartYear}-08-01`)
  const eosDay = isoToEpochDay(`${seasonStartYear + 1}-06-30`)

  const getExactDay = (f: MatchFixture): number => {
    if (f.matchDate) return isoToEpochDay(f.matchDate)
    return seasonStartDay + Math.max(0, f.week - 1) * 7 + (f.isMidweek ? -3 : 0)
  }

  const clubDays = new Map<string, number[]>()
  const addClubDay = (cid: string, day: number) => {
    let arr = clubDays.get(cid)
    if (!arr) {
      arr = []
      clubDays.set(cid, arr)
    }
    arr.push(day)
  }
  const hasConflict = (cid: string, day: number): boolean => {
    const arr = clubDays.get(cid)
    if (!arr) return false
    for (let i = 0; i < arr.length; i++) {
      if (Math.abs(arr[i]! - day) < 3) return true
    }
    return false
  }
  const isBreakDay = (d: number): boolean => {
    const wk = Math.max(1, Math.floor((d - seasonStartDay) / 7) + 1)
    return Boolean(INTERNATIONAL_BREAK_WEEKS[wk])
  }

  // 1. Register all played fixtures (and out-of-scope unplayed fixtures) first
  const cupAndPlayoffToProcess: MatchFixture[] = []
  const leagueToProcess: MatchFixture[] = []
  for (const f of fixtures) {
    if (f.played || (onlyCompetitions && !onlyCompetitions.has(f.competition))) {
      const d = getExactDay(f)
      addClubDay(f.homeClubId, d)
      addClubDay(f.awayClubId, d)
    } else if (isFixedPriorityCupOrPlayoff(f.competition)) {
      cupAndPlayoffToProcess.push(f)
    } else {
      leagueToProcess.push(f)
    }
  }

  // 2. Sort Cups/Playoffs first, then League fixtures chronologically
  const byChrono = (a: MatchFixture, b: MatchFixture) =>
    getExactDay(a) - getExactDay(b) || a.week - b.week || a.matchday - b.matchday
  cupAndPlayoffToProcess.sort(byChrono)
  leagueToProcess.sort(byChrono)

  const orderedToProcess = [...cupAndPlayoffToProcess, ...leagueToProcess]

  let shiftedCount = 0
  const semiProComps = new Set([
    'kr_k3_league',
    'kr_k4_league',
    'liga_nusantara',
    'en_national_league',
    'en_national_league_north',
    'en_national_league_south',
    'jp_jfl',
    'fr_national_1',
    'nl_tweede_divisie',
  ])

  for (const f of orderedToProcess) {
    const origDay = getExactDay(f)
    const avoidBreaks =
      !semiProComps.has(f.competition) &&
      !f.competition.includes('cup') &&
      !f.competition.includes('shield') &&
      !f.competition.includes('supercup') &&
      !f.competition.includes('pokal')
    const isValidDay = (d: number): boolean => {
      if (d < seasonStartDay || d >= eosDay) return false
      if (avoidBreaks && isBreakDay(d)) return false
      return !hasConflict(f.homeClubId, d) && !hasConflict(f.awayClubId, d)
    }

    let chosenDay = origDay
    if (!isValidDay(origDay)) {
      const resolvedIso = resolveValidMatchDate(
        epochDayToIso(origDay),
        f.homeClubId,
        f.awayClubId,
        clubDays,
        seasonStartYear,
        avoidBreaks
      )
      const resolvedDay = isoToEpochDay(resolvedIso)
      if (resolvedDay !== origDay && isValidDay(resolvedDay)) {
        chosenDay = resolvedDay
        f.matchDate = resolvedIso
        f.week = Math.max(1, Math.floor((chosenDay - seasonStartDay) / 7) + 1)
        f.isMidweek = (chosenDay - seasonStartDay) % 7 !== 0
        shiftedCount += 1
      }
    }

    addClubDay(f.homeClubId, chosenDay)
    addClubDay(f.awayClubId, chosenDay)
  }

  return shiftedCount
}

export function mapMatchdayToCalendarWeek(startWeek: number, matchdayOffset: number): number {
  let w = startWeek
  let count = 0
  while (true) {
    if (!isInternationalBreakWeek(w)) {
      if (count === matchdayOffset) return w
      count += 1
    }
    w += 1
  }
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j]!, copy[i]!]
  }
  return copy
}

export function createInitialStandings(clubIds: string[]): Record<string, LeagueStandingRow> {
  const map: Record<string, LeagueStandingRow> = {}
  for (const id of clubIds) {
    map[id] = {
      clubId: id,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      points: 0,
      form: [],
    }
  }
  return map
}

export function sortStandings(rows: LeagueStandingRow[]): LeagueStandingRow[] {
  return [...rows].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points
    const gdA = a.goalsFor - a.goalsAgainst
    const gdB = b.goalsFor - b.goalsAgainst
    if (gdB !== gdA) return gdB - gdA
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor
    return a.clubId.localeCompare(b.clubId)
  })
}

/**
 * Generates a balanced single, double, or triple round-robin schedule using the circle method.
 */
export function generateRoundRobinFixtures(
  clubIds: string[],
  competition: CompetitionType,
  roundNamePrefix: string,
  startWeek: number,
  doubleRoundRobin: boolean,
  weekStep = 1,
  skipInternationalBreaks = true,
  tripleRoundRobin = false
): MatchFixture[] {
  const teams = shuffle(clubIds)
  if (teams.length % 2 !== 0) {
    teams.push('BYE')
  }
  const n = teams.length
  const half = n / 2
  const rounds = n - 1
  const fixtures: MatchFixture[] = []

  const rotating = teams.slice(1)
  const fixed = teams[0]!

  for (let r = 0; r < rounds; r++) {
    const roundTeams = [fixed, ...rotating]
    const week = skipInternationalBreaks
      ? mapMatchdayToCalendarWeek(startWeek, r * weekStep)
      : startWeek + r * weekStep
    for (let i = 0; i < half; i++) {
      const t1 = roundTeams[i]!
      const t2 = roundTeams[n - 1 - i]!
      if (t1 === 'BYE' || t2 === 'BYE') continue
      const home = r % 2 === 0 ? t1 : t2
      const away = r % 2 === 0 ? t2 : t1
      fixtures.push({
        id: `${competition}_md${r + 1}_${home}_${away}`,
        competition,
        roundName: `${roundNamePrefix} Pekan ${r + 1}`,
        matchday: r + 1,
        week,
        isMidweek: false,
        homeClubId: home,
        awayClubId: away,
        played: false,
      })
    }
    // rotate
    const last = rotating.pop()!
    rotating.unshift(last)
  }

  if (doubleRoundRobin || tripleRoundRobin) {
    const firstLegCount = fixtures.length
    for (let i = 0; i < firstLegCount; i++) {
      const f = fixtures[i]!
      const md = f.matchday + rounds
      const week = skipInternationalBreaks
        ? mapMatchdayToCalendarWeek(startWeek, (md - 1) * weekStep)
        : startWeek + (md - 1) * weekStep
      fixtures.push({
        id: `${competition}_md${md}_${f.awayClubId}_${f.homeClubId}`,
        competition,
        roundName: `${roundNamePrefix} Pekan ${md}`,
        matchday: md,
        week,
        isMidweek: false,
        homeClubId: f.awayClubId,
        awayClubId: f.homeClubId,
        played: false,
      })
    }

    if (tripleRoundRobin) {
      // 3rd meeting: balanced proportional/randomized home-away per team
      const homeCountMap: Record<string, number> = {}
      for (const id of clubIds) homeCountMap[id] = 0
      for (let i = 0; i < firstLegCount; i++) {
        const f = fixtures[i]!
        const md = f.matchday + rounds * 2
        const week = skipInternationalBreaks
          ? mapMatchdayToCalendarWeek(startWeek, (md - 1) * weekStep)
          : startWeek + (md - 1) * weekStep
        const c1 = homeCountMap[f.homeClubId] ?? 0
        const c2 = homeCountMap[f.awayClubId] ?? 0
        const flip = c1 > c2 || (c1 === c2 && Math.random() < 0.5)
        const home = flip ? f.awayClubId : f.homeClubId
        const away = flip ? f.homeClubId : f.awayClubId
        homeCountMap[home] = (homeCountMap[home] ?? 0) + 1
        fixtures.push({
          id: `${competition}_md${md}_${home}_${away}`,
          competition,
          roundName: `${roundNamePrefix} Pekan ${md}`,
          matchday: md,
          week,
          isMidweek: false,
          homeClubId: home,
          awayClubId: away,
          played: false,
        })
      }
    }
  }

  return fixtures
}

export function getCalendarDateForWeek(seasonStartYear: number, week: number): string {
  const d = new Date(`${seasonStartYear}-08-01`)
  d.setDate(d.getDate() + (week - 1) * 7)
  return d.toISOString().slice(0, 10)
}

export function generateSuperLeagueFixtures(clubs: Club[], _seasonStartYear: number): MatchFixture[] {
  const superIds = clubs.filter((c) => c.league === 'super_league').map((c) => c.id)
  // Super League: August (Week 1) - May (34 matchdays, double round-robin)
  return generateRoundRobinFixtures(superIds, 'super_league', 'Super League', 1, true, 1, true)
}

export function generateChampionshipFixtures(clubs: Club[], seasonStartYear: number): MatchFixture[] {
  const champBaratIds = clubs
    .filter((c) => c.league === 'championship' && c.group === 'Barat')
    .map((c) => c.id)
  const champTimurIds = clubs
    .filter((c) => c.league === 'championship' && c.group === 'Timur')
    .map((c) => c.id)

  // Ensure startWeek >= Sept 14 of seasonStartYear (Week 9 = Sept 26, strictly no August matches)
  let startWeek = 9
  while (getCalendarDateForWeek(seasonStartYear, startWeek) < `${seasonStartYear}-09-14`) {
    startWeek += 1
  }

  // Championship: Mid-September - May (27 matchdays, 3x round-robin + May playoffs)
  return [
    ...generateRoundRobinFixtures(champBaratIds, 'championship_barat', 'Championship Barat', startWeek, true, 1, true, true),
    ...generateRoundRobinFixtures(champTimurIds, 'championship_timur', 'Championship Timur', startWeek, true, 1, true, true),
  ]
}

export function generateLigaNusantaraFixtures(clubs: Club[], seasonStartYear: number): MatchFixture[] {
  const nusAIds = clubs
    .filter((c) => c.league === 'liga_nusantara' && c.group === 'Grup A')
    .map((c) => c.id)
  const nusBIds = clubs
    .filter((c) => c.league === 'liga_nusantara' && c.group === 'Grup B')
    .map((c) => c.id)
  const nusCIds = clubs
    .filter((c) => c.league === 'liga_nusantara' && c.group === 'Grup C')
    .map((c) => c.id)

  // Ensure startWeek >= Nov 14 of seasonStartYear (Week 16 = Nov 14)
  let startWeek = 16
  while (getCalendarDateForWeek(seasonStartYear, startWeek) < `${seasonStartYear}-11-14`) {
    startWeek += 1
  }

  // Liga Nusantara: Mid-November - February (14 matchdays + Feb mini-group playoffs)
  return [
    ...generateRoundRobinFixtures(nusAIds, 'nusantara_a', 'Liga Nusantara A', startWeek, true, 1, false),
    ...generateRoundRobinFixtures(nusBIds, 'nusantara_b', 'Liga Nusantara B', startWeek, true, 1, false),
    ...generateRoundRobinFixtures(nusCIds, 'nusantara_c', 'Liga Nusantara C', startWeek, true, 1, false),
  ]
}

export function generateEnglishLeagueFixtures(clubs: Club[]): MatchFixture[] {
  const plIds = clubs.filter((c) => c.league === 'en_premier_league').map((c) => c.id)
  const chIds = clubs.filter((c) => c.league === 'en_championship').map((c) => c.id)
  const l1Ids = clubs.filter((c) => c.league === 'en_league_one').map((c) => c.id)
  const l2Ids = clubs.filter((c) => c.league === 'en_league_two').map((c) => c.id)
  const nlIds = clubs.filter((c) => c.league === 'en_national_league').map((c) => c.id)
  const nlnIds = clubs.filter((c) => c.league === 'en_national_league_north').map((c) => c.id)
  const nlsIds = clubs.filter((c) => c.league === 'en_national_league_south').map((c) => c.id)

  // Premier League: 20 teams, 38 matchdays (Aug - May)
  const plFixtures = generateRoundRobinFixtures(plIds, 'en_premier_league', 'Premier League', 1, true, 1, true)

  // Helper to fit 46 EFL matchdays cleanly into Weeks 1..38 (Aug - early May) via 8 midweek rounds,
  // leaving Weeks 39..41 in May for 2-leg Play-off Semifinals + Play-off Final.
  const buildEfl46 = (ids: string[], comp: CompetitionType, label: string): MatchFixture[] => {
    const raw = generateRoundRobinFixtures(ids, comp, label, 1, true, 1, false)
    const midweekMds = new Set([4, 8, 12, 16, 22, 28, 34, 40])
    const mdWeekMap = new Map<number, { week: number; isMidweek: boolean }>()
    let curWeek = 1
    for (let md = 1; md <= 46; md++) {
      if (midweekMds.has(md)) {
        mdWeekMap.set(md, { week: Math.max(1, curWeek - 1), isMidweek: true })
      } else {
        while (isInternationalBreakWeek(curWeek)) curWeek += 1
        mdWeekMap.set(md, { week: curWeek, isMidweek: false })
        curWeek += 1
      }
    }
    for (const f of raw) {
      const mapped = mdWeekMap.get(f.matchday)
      if (mapped) {
        f.week = mapped.week
        f.isMidweek = mapped.isMidweek
      }
    }
    return raw
  }

  return [
    ...plFixtures,
    ...buildEfl46(chIds, 'en_championship', 'EFL Championship'),
    ...buildEfl46(l1Ids, 'en_league_one', 'EFL League One'),
    ...buildEfl46(l2Ids, 'en_league_two', 'EFL League Two'),
    ...buildEfl46(nlIds, 'en_national_league', 'National League'),
    ...buildEfl46(nlnIds, 'en_national_league_north', 'National League North'),
    ...buildEfl46(nlsIds, 'en_national_league_south', 'National League South'),
  ]
}

export function generatePremierLeague2Fixtures(u21ClubIds: string[], seasonStartYear = 2026): MatchFixture[] {
  if (u21ClubIds.length < 2) return []
  const raw = generateRoundRobinFixtures(
    u21ClubIds,
    'en_premier_league_2',
    'Premier League 2',
    1,
    true,
    1,
    false
  )

  // 30 teams => 58 matchdays (15 matches/md = 870 matches).
  // Fit into Weeks 1..42 (Aug - late May): 42 weekend slots + 16 midweek slots (3-4 days spacing).
  const midweekAtWeek = new Set([2, 4, 7, 9, 12, 14, 17, 19, 22, 24, 27, 29, 32, 34, 37, 39])
  const mdSlotMap = new Map<number, { week: number; isMidweek: boolean; matchDate: string }>()
  let md = 1
  for (let wk = 1; wk <= 42 && md <= 58; wk++) {
    const weekendDate = getCalendarDateForWeek(seasonStartYear, wk)
    mdSlotMap.set(md, { week: wk, isMidweek: false, matchDate: weekendDate })
    md += 1
    if (midweekAtWeek.has(wk) && md <= 58) {
      const d = new Date(weekendDate)
      d.setDate(d.getDate() + 3) // +3 days midweek slot so no team plays twice on same day
      mdSlotMap.set(md, { week: wk, isMidweek: true, matchDate: d.toISOString().slice(0, 10) })
      md += 1
    }
  }

  for (const f of raw) {
    f.id = `en-pl2-md${f.matchday}-${f.homeClubId}-${f.awayClubId}`
    const slot = mdSlotMap.get(f.matchday)
    if (slot) {
      f.week = slot.week
      f.isMidweek = slot.isMidweek
      f.matchDate = slot.matchDate
    } else {
      f.matchDate = getCalendarDateForWeek(seasonStartYear, f.week)
    }
  }
  return raw
}

export function generateJapaneseLeagueFixtures(clubs: Club[]): MatchFixture[] {
  const j1Ids = clubs.filter((c) => c.league === 'jp_j1_league').map((c) => c.id)
  const j2Ids = clubs.filter((c) => c.league === 'jp_j2_league').map((c) => c.id)
  const j3Ids = clubs.filter((c) => c.league === 'jp_j3_league').map((c) => c.id)
  const jflIds = clubs.filter((c) => c.league === 'jp_jfl').map((c) => c.id)

  return [
    ...generateRoundRobinFixtures(j1Ids, 'jp_j1_league', 'J1 League', 1, true, 1, true),
    ...generateRoundRobinFixtures(j2Ids, 'jp_j2_league', 'J2 League', 1, true, 1, true),
    ...generateRoundRobinFixtures(j3Ids, 'jp_j3_league', 'J3 League', 1, true, 1, true),
    ...generateRoundRobinFixtures(jflIds, 'jp_jfl', 'JFL', 3, true, 1, false),
  ]
}

export function generateSpanishLeagueFixtures(clubs: Club[], seasonStartYear = 2026): MatchFixture[] {
  const laLigaIds = clubs.filter((c) => c.league === 'es_laliga').map((c) => c.id)
  const laLiga2Ids = clubs.filter((c) => c.league === 'es_laliga2').map((c) => c.id)
  const fed1Ids = clubs.filter((c) => c.league === 'es_primera_fed_g1').map((c) => c.id)
  const fed2Ids = clubs.filter((c) => c.league === 'es_primera_fed_g2').map((c) => c.id)

  const raw = [
    ...generateRoundRobinFixtures(laLigaIds, 'es_laliga', 'LaLiga', 1, true, 1, true),
    ...generateRoundRobinFixtures(laLiga2Ids, 'es_laliga2', 'LaLiga2', 1, true, 1, true),
    ...generateRoundRobinFixtures(fed1Ids, 'es_primera_fed_g1', 'Primera Federación G1', 2, true, 1, false),
    ...generateRoundRobinFixtures(fed2Ids, 'es_primera_fed_g2', 'Primera Federación G2', 2, true, 1, false),
  ]

  for (const f of raw) {
    if (!f.matchDate) {
      const base = getCalendarDateForWeek(seasonStartYear, f.week)
      if (f.isMidweek) {
        const d = new Date(base)
        d.setDate(d.getDate() + 3)
        f.matchDate = d.toISOString().slice(0, 10)
      } else {
        f.matchDate = base
      }
    }
  }
  return raw
}

export function generateBrazilianLeagueFixtures(clubs: Club[], seasonStartYear = 2026): MatchFixture[] {
  const serieAIds = clubs.filter((c) => c.league === 'br_serie_a').map((c) => c.id)
  const serieBIds = clubs.filter((c) => c.league === 'br_serie_b').map((c) => c.id)
  const serieCIds = clubs.filter((c) => c.league === 'br_serie_c').map((c) => c.id)

  // Série C Grup A is 19 matches (single round-robin)
  const serieCA = generateRoundRobinFixtures(serieCIds, 'br_serie_c_a', 'Série C • Grup A', 2, true, 1, false).filter(
    (f) => f.matchday <= 19
  )

  const raw = [
    ...generateRoundRobinFixtures(serieAIds, 'br_serie_a', 'Série A', 1, true, 1, true),
    ...generateRoundRobinFixtures(serieBIds, 'br_serie_b', 'Série B', 1, true, 1, true),
    ...serieCA,
  ]

  for (const f of raw) {
    if (!f.matchDate) {
      const base = getCalendarDateForWeek(seasonStartYear, f.week)
      if (f.isMidweek) {
        const d = new Date(base)
        d.setDate(d.getDate() + 3)
        f.matchDate = d.toISOString().slice(0, 10)
      } else {
        f.matchDate = base
      }
    }
  }
  return raw
}

export function generateCbfU20Fixtures(u20Ids: string[], seasonStartYear = 2026): MatchFixture[] {
  // 20 teams -> 19 matchdays (single round-robin, Weeks 2..20)
  const raw = generateRoundRobinFixtures(u20Ids, 'br_cbf_u20', 'CBF Brasileiro U20', 2, true, 1, false).filter(
    (f) => f.matchday <= 19
  )
  for (const f of raw) {
    if (!f.matchDate) {
      const base = getCalendarDateForWeek(seasonStartYear, f.week)
      f.matchDate = base
    }
  }
  return raw
}

export function generateEpaU20GroupFixtures(
  groups: Array<{ name: string; compKey: 'id_epa_u20_a' | 'id_epa_u20_b' | 'id_epa_u20_c'; clubIds: string[] }>,
  seasonStartYear = 2026
): MatchFixture[] {
  const allFixtures: MatchFixture[] = []
  // 38 rounds across Weeks 2..36 (35 weekend slots + 3 midweek slots with +3d spacing)
  const midweekAtWeek = new Set([10, 20, 30])
  const roundSlotMap = new Map<number, { week: number; isMidweek: boolean; matchDate: string }>()
  let rd = 1
  for (let wk = 2; wk <= 36 && rd <= 38; wk++) {
    const weekendDate = getCalendarDateForWeek(seasonStartYear, wk)
    roundSlotMap.set(rd, { week: wk, isMidweek: false, matchDate: weekendDate })
    rd += 1
    if (midweekAtWeek.has(wk) && rd <= 38) {
      const d = new Date(weekendDate)
      d.setDate(d.getDate() + 3)
      roundSlotMap.set(rd, { week: wk, isMidweek: true, matchDate: d.toISOString().slice(0, 10) })
      rd += 1
    }
  }

  for (const grp of groups) {
    const ids = shuffle(grp.clubIds)
    if (ids.length !== 7) continue
    const rotating = [...ids.slice(1), 'BYE']
    const fixed = ids[0]!

    // 5 full 7-round Berger cycles = 35 rounds (each team plays 30 matches: 15H + 15A)
    let roundNum = 1
    for (let cycle = 0; cycle < 5; cycle++) {
      const rot = [...rotating]
      for (let r = 0; r < 7; r++) {
        const roundTeams = [fixed, ...rot]
        const slot = roundSlotMap.get(roundNum)!
        for (let i = 0; i < 4; i++) {
          const t1 = roundTeams[i]!
          const t2 = roundTeams[7 - i]!
          if (t1 === 'BYE' || t2 === 'BYE') continue
          const aIdx = ids.indexOf(t1)
          const bIdx = ids.indexOf(t2)
          let home: string
          let away: string
          if (cycle < 4) {
            const flip = cycle % 2 === 1
            home = flip ? t2 : t1
            away = flip ? t1 : t2
          } else {
            // Regular K7 orientation: each team has exact 3 Home + 3 Away in cycle 4
            const diff = (bIdx - aIdx + 7) % 7
            const t1IsHome = diff >= 1 && diff <= 3
            home = t1IsHome ? t1 : t2
            away = t1IsHome ? t2 : t1
          }
          allFixtures.push({
            id: `id-epa-u20-${grp.compKey}-md${roundNum}-${home}-${away}`,
            competition: grp.compKey,
            roundName: `EPA One U20 ${grp.name} • Pekan ${roundNum}`,
            matchday: roundNum,
            week: slot.week,
            matchDate: slot.matchDate,
            isMidweek: slot.isMidweek,
            homeClubId: home,
            awayClubId: away,
            played: false,
          })
        }
        roundNum += 1
        const last = rot.pop()!
        rot.unshift(last)
      }
    }

    // Extra 7-match cycle (each team plays 1H + 1A => exact 32 matches: 16H + 16A)
    const extraPairs: Array<Array<[string, string]>> = [
      [[ids[0]!, ids[1]!], [ids[2]!, ids[3]!], [ids[4]!, ids[5]!]],
      [[ids[1]!, ids[2]!], [ids[3]!, ids[4]!], [ids[5]!, ids[6]!]],
      [[ids[6]!, ids[0]!]],
    ]
    for (const pairs of extraPairs) {
      const slot = roundSlotMap.get(roundNum)!
      for (const [home, away] of pairs) {
        allFixtures.push({
          id: `id-epa-u20-${grp.compKey}-md${roundNum}-${home}-${away}`,
          competition: grp.compKey,
          roundName: `EPA One U20 ${grp.name} • Pekan ${roundNum}`,
          matchday: roundNum,
          week: slot.week,
          matchDate: slot.matchDate,
          isMidweek: slot.isMidweek,
          homeClubId: home,
          awayClubId: away,
          played: false,
        })
      }
      roundNum += 1
    }
  }

  return allFixtures
}

export function generateTakamadoU18Fixtures(
  eastIds: string[],
  westIds: string[],
  seasonStartYear = 2026
): MatchFixture[] {
  const buildGroup = (ids: string[], comp: 'jp_u18_east' | 'jp_u18_west', label: string, prefix: string) => {
    const raw = generateRoundRobinFixtures(ids, comp, label, 3, true, 1, false)
    for (const f of raw) {
      f.id = `${prefix}-md${f.matchday}-${f.homeClubId}-${f.awayClubId}`
      f.matchDate = getCalendarDateForWeek(seasonStartYear, f.week)
    }
    return raw
  }
  return [
    ...buildGroup(eastIds, 'jp_u18_east', 'Prince Takamado U18 East', 'jp-u18-east'),
    ...buildGroup(westIds, 'jp_u18_west', 'Prince Takamado U18 West', 'jp-u18-west'),
  ]
}

export function generateInitialLeagueFixtures(clubs: Club[], seasonStartYear = 2026): MatchFixture[] {
  return [
    ...generateSuperLeagueFixtures(clubs, seasonStartYear),
    ...generateChampionshipFixtures(clubs, seasonStartYear),
    ...generateLigaNusantaraFixtures(clubs, seasonStartYear),
    ...generateEnglishLeagueFixtures(clubs),
    ...generateJapaneseLeagueFixtures(clubs),
    ...generateSpanishLeagueFixtures(clubs, seasonStartYear),
    ...generateBrazilianLeagueFixtures(clubs, seasonStartYear),
  ]
}

export interface CupBracketState {
  byeQuarterFinalClubIds: string[] // Top 2 Super League previous season
  rankScores?: Record<string, number> // Lower score = higher rank; higher score = lower tier/rank (Home)
  groups: CupGroup[] // Grup A .. Grup L
  ties: CupTie[]
  championClubId: string | null
  runnerUpClubId: string | null
}

export const CUP_ROUND_LABELS: Record<CupRoundKey, string> = {
  round_of_12: 'Babak 12 Besar (12 → 6)',
  quarter_final: 'Babak 8 Besar / Perempat Final (8 → 4)',
  semi_final: 'Semifinal (4 → 2)',
  final: 'Final I.League Cup',
}

export const CUP_ROUND_WEEKS: Record<CupRoundKey, number> = {
  round_of_12: 16,
  quarter_final: 24,
  semi_final: 31,
  final: 40,
}

const GROUP_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L']
const GROUP_STAGE_WEEKS = [9, 11, 13] // Sept/Oct midweek matchdays (zero August matches, skips break weeks 7-8)

export function initializeILeagueCup(
  clubs: Club[],
  prevSuperTop2Ids?: string[]
): { cupState: CupBracketState; cupFixtures: MatchFixture[] } {
  const superClubs = clubs
    .filter((c) => c.league === 'super_league')
    .sort((a, b) => b.reputation - a.reputation)
  const champClubs = clubs.filter((c) => c.league === 'championship')

  // 2 Bye clubs: Previous season Rank 1 & 2 Super League (or top 2 by reputation in Season 1)
  let byeIds = (prevSuperTop2Ids ?? []).filter((id) => superClubs.some((c) => c.id === id)).slice(0, 2)
  if (byeIds.length < 2) {
    byeIds = superClubs.slice(0, 2).map((c) => c.id)
  }

  // Rank map for Home advantage rule (lower tier / lower rank = Home)
  const rankScore = new Map<string, number>()
  const rankScoresObj: Record<string, number> = {}
  superClubs.forEach((c, idx) => {
    const sc = idx + 1
    rankScore.set(c.id, sc)
    rankScoresObj[c.id] = sc
  })
  champClubs
    .sort((a, b) => b.reputation - a.reputation)
    .forEach((c, idx) => {
      const sc = 100 + idx + 1
      rankScore.set(c.id, sc)
      rankScoresObj[c.id] = sc
    })

  const groupPool = shuffle([
    ...superClubs.filter((c) => !byeIds.includes(c.id)),
    ...champClubs,
  ])

  const groups: CupGroup[] = []
  const fixtures: MatchFixture[] = []

  for (let g = 0; g < 12; g++) {
    const letter = GROUP_LETTERS[g]!
    const groupName = `Grup ${letter}`
    const members = groupPool.slice(g * 3, g * 3 + 3)
    const memberIds = members.map((c) => c.id)
    const groupFixtures: string[] = []

    // 3 single round-robin pairings: (0,1), (1,2), (0,2)
    const pairs: [number, number][] = [
      [0, 1],
      [1, 2],
      [0, 2],
    ]

    pairs.forEach(([iA, iB], matchIdx) => {
      const cA = members[iA]
      const cB = members[iB]
      if (!cA || !cB) return
      // Lower tier or lower rank is Home
      const scoreA = rankScore.get(cA.id) ?? 50
      const scoreB = rankScore.get(cB.id) ?? 50
      const home = scoreA >= scoreB ? cA : cB
      const away = home.id === cA.id ? cB : cA
      const wk = GROUP_STAGE_WEEKS[matchIdx]!
      const fixId = `cup_grp_${letter}_m${matchIdx + 1}_${home.id}_${away.id}`
      groupFixtures.push(fixId)

      fixtures.push({
        id: fixId,
        competition: 'ileague_cup',
        roundName: `I.League Cup — ${groupName} (Match ${matchIdx + 1})`,
        matchday: matchIdx + 1,
        week: wk,
        isMidweek: true,
        homeClubId: home.id,
        awayClubId: away.id,
        played: false,
      })
    })

    groups.push({
      name: groupName,
      clubIds: memberIds,
      standings: createInitialStandings(memberIds),
      fixtureIds: groupFixtures,
      winnerClubId: null,
    })
  }

  return {
    cupState: {
      byeQuarterFinalClubIds: byeIds,
      rankScores: rankScoresObj,
      groups,
      ties: [],
      championClubId: null,
      runnerUpClubId: null,
    },
    cupFixtures: fixtures,
  }
}

export function createNextCupRoundTies(
  round: CupRoundKey,
  qualifiedClubIds: string[],
  rankScores: Record<string, number> = {},
  clubs: Club[] = []
): { ties: CupTie[]; fixtures: MatchFixture[] } {
  const pool = shuffle(qualifiedClubIds)
  const ties: CupTie[] = []
  const fixtures: MatchFixture[] = []
  const week = CUP_ROUND_WEEKS[round]
  const label = CUP_ROUND_LABELS[round]
  const clubMap = new Map(clubs.map((c) => [c.id, c]))
  const isFinal = round === 'final'

  const numTies = Math.floor(pool.length / 2)
  for (let i = 0; i < numTies; i++) {
    const idA = pool[i * 2]!
    const idB = pool[i * 2 + 1]!
    let homeId = idA
    let awayId = idB
    let homeReason = 'Tempat Netral (Final)'

    if (!isFinal) {
      const cA = clubMap.get(idA)
      const cB = clubMap.get(idB)
      const scoreA = rankScores[idA] ?? (cA?.league === 'championship' ? 110 : 10)
      const scoreB = rankScores[idB] ?? (cB?.league === 'championship' ? 110 : 10)

      if (scoreB > scoreA) {
        homeId = idB
        awayId = idA
      } else {
        homeId = idA
        awayId = idB
      }

      const hClub = clubMap.get(homeId)
      const aClub = clubMap.get(awayId)
      if (hClub && aClub && hClub.league !== aClub.league) {
        homeReason = 'Tuan rumah: kasta liga lebih rendah'
      } else {
        homeReason = 'Tuan rumah: ranking liga lebih rendah'
      }
    }

    const tieId = `cup_${round}_${i + 1}`
    const fixId = `${tieId}_leg1`

    fixtures.push({
      id: fixId,
      competition: 'ileague_cup',
      roundName: `I.League Cup — ${label}`,
      matchday: week,
      week,
      isMidweek: true,
      homeClubId: homeId,
      awayClubId: awayId,
      played: false,
    })

    ties.push({
      id: tieId,
      round,
      roundLabel: label,
      tieIndex: i,
      homeClubId: homeId,
      awayClubId: awayId,
      fixtureId: fixId,
      homeReason,
      isNeutralVenue: isFinal,
      winnerClubId: null,
      loserClubId: null,
    })
  }

  return { ties, fixtures }
}

export function generateItalianLeagueFixtures(clubs: Club[], _seasonStartYear = 2026): MatchFixture[] {
  const serieAIds = clubs.filter((c) => c.league === 'it_serie_a').map((c) => c.id)
  const serieBIds = clubs.filter((c) => c.league === 'it_serie_b').map((c) => c.id)
  const serieCAIds = clubs.filter((c) => c.league === 'it_serie_c_a').map((c) => c.id)
  const serieCBIds = clubs.filter((c) => c.league === 'it_serie_c_b').map((c) => c.id)
  const serieCCIds = clubs.filter((c) => c.league === 'it_serie_c_c').map((c) => c.id)

  return [
    ...generateRoundRobinFixtures(serieAIds, 'it_serie_a', 'Serie A', 3, true),
    ...generateRoundRobinFixtures(serieBIds, 'it_serie_b', 'Serie B', 3, true),
    ...generateRoundRobinFixtures(serieCAIds, 'it_serie_c_a', 'Serie C - Girone A', 3, true),
    ...generateRoundRobinFixtures(serieCBIds, 'it_serie_c_b', 'Serie C - Girone B', 3, true),
    ...generateRoundRobinFixtures(serieCCIds, 'it_serie_c_c', 'Serie C - Girone C', 3, true),
  ]
}

export function generatePrimavera1Fixtures(primaveraIds: string[], _seasonStartYear = 2026): MatchFixture[] {
  return generateRoundRobinFixtures(primaveraIds, 'it_primavera_1', 'Primavera 1', 3, true)
}

export function generateGermanLeagueFixtures(clubs: Club[], _seasonStartYear = 2026): MatchFixture[] {
  const blIds = clubs.filter((c) => c.league === 'de_bundesliga').map((c) => c.id)
  const bl2Ids = clubs.filter((c) => c.league === 'de_2_bundesliga').map((c) => c.id)
  const liga3Ids = clubs.filter((c) => c.league === 'de_3_liga').map((c) => c.id)

  return [
    ...generateRoundRobinFixtures(blIds, 'de_bundesliga', 'Bundesliga', 2, true),
    ...generateRoundRobinFixtures(bl2Ids, 'de_2_bundesliga', '2. Bundesliga', 2, true),
    ...generateRoundRobinFixtures(liga3Ids, 'de_3_liga', '3. Liga', 2, true),
  ]
}

export function generateFrenchLeagueFixtures(clubs: Club[], _seasonStartYear = 2026): MatchFixture[] {
  const l1Ids = clubs.filter((c) => c.league === 'fr_ligue_1').map((c) => c.id)
  const l2Ids = clubs.filter((c) => c.league === 'fr_ligue_2').map((c) => c.id)
  const l3Ids = clubs.filter((c) => c.league === 'fr_ligue_3').map((c) => c.id)
  const n1AIds = clubs.filter((c) => c.league === 'fr_national_1' && c.group === 'Grup A').map((c) => c.id)
  const n1BIds = clubs.filter((c) => c.league === 'fr_national_1' && c.group === 'Grup B').map((c) => c.id)
  const n1CIds = clubs.filter((c) => c.league === 'fr_national_1' && c.group === 'Grup C').map((c) => c.id)

  return [
    ...generateRoundRobinFixtures(l1Ids, 'fr_ligue_1', 'Ligue 1', 2, true),
    ...generateRoundRobinFixtures(l2Ids, 'fr_ligue_2', 'Ligue 2', 2, true),
    ...generateRoundRobinFixtures(l3Ids, 'fr_ligue_3', 'Ligue 3', 2, true),
    ...generateRoundRobinFixtures(n1AIds, 'fr_national_1_a', 'National 1 - Grup A', 3, true),
    ...generateRoundRobinFixtures(n1BIds, 'fr_national_1_b', 'National 1 - Grup B', 3, true),
    ...generateRoundRobinFixtures(n1CIds, 'fr_national_1_c', 'National 1 - Grup C', 3, true),
  ]
}

export function generateDutchLeagueFixtures(clubs: Club[], _seasonStartYear = 2026): MatchFixture[] {
  const ereIds = clubs.filter((c) => c.league === 'nl_eredivisie').map((c) => c.id)
  const eersteIds = clubs.filter((c) => c.league === 'nl_eerste_divisie').map((c) => c.id)
  const tweedeIds = clubs.filter((c) => c.league === 'nl_tweede_divisie').map((c) => c.id)

  return [
    ...generateRoundRobinFixtures(ereIds, 'nl_eredivisie', 'Eredivisie', 2, true),
    ...generateRoundRobinFixtures(eersteIds, 'nl_eerste_divisie', 'Eerste Divisie', 2, true),
    ...generateRoundRobinFixtures(tweedeIds, 'nl_tweede_divisie', 'Tweede Divisie', 2, true),
  ]
}

export function generateKoreanLeagueFixtures(clubs: Club[], seasonStartYear = 2026): MatchFixture[] {
  const k1Ids = clubs.filter((c) => c.league === 'kr_k_league_1').map((c) => c.id)
  const k2Ids = clubs.filter((c) => c.league === 'kr_k_league_2').map((c) => c.id)
  const k3Ids = clubs.filter((c) => c.league === 'kr_k3_league').map((c) => c.id)
  const k4Ids = clubs.filter((c) => c.league === 'kr_k4_league').map((c) => c.id)

  // K League 1: 33 regular rounds (triple round-robin, balanced home/away) before split Final A & B (5 rounds = 38 total)
  const k1Triple = generateRoundRobinFixtures(k1Ids, 'kr_k_league_1', 'K League 1', 1, true, 1, true, true)

  const fixtures = [
    ...k1Triple,
    ...generateRoundRobinFixtures(k2Ids, 'kr_k_league_2', 'K League 2', 2, true),
    ...generateRoundRobinFixtures(k3Ids, 'kr_k3_league', 'K3 League', 2, true),
    ...generateRoundRobinFixtures(k4Ids, 'kr_k4_league', 'K4 League', 2, true),
  ]
  enforceMin3DayMatchSpacing(fixtures, seasonStartYear)
  return fixtures
}

export function generateSaudiLeagueFixtures(clubs: Club[], _seasonStartYear = 2026): MatchFixture[] {
  const splIds = clubs.filter((c) => c.league === 'sa_pro_league').map((c) => c.id)
  const div1Ids = clubs.filter((c) => c.league === 'sa_first_division').map((c) => c.id)

  return [
    ...generateRoundRobinFixtures(splIds, 'sa_pro_league', 'Saudi Pro League', 2, true),
    ...generateRoundRobinFixtures(div1Ids, 'sa_first_division', 'Saudi First Division League', 2, true),
  ]
}

export function generateMoroccoLeagueFixtures(clubs: Club[], _seasonStartYear = 2026): MatchFixture[] {
  const proIds = clubs.filter((c) => c.league === 'ma_botola_pro').map((c) => c.id)
  const div2Ids = clubs.filter((c) => c.league === 'ma_botola_2').map((c) => c.id)

  return [
    ...generateRoundRobinFixtures(proIds, 'ma_botola_pro', 'Botola Pro Inwi', 2, true),
    ...generateRoundRobinFixtures(div2Ids, 'ma_botola_2', 'Botola Pro 2', 2, true),
  ]
}

export function generateArgentinaLeagueFixtures(
  clubs: Club[],
  zoneMap: Record<string, 'A' | 'B'>,
  proyeccionIds: string[],
  _seasonStartYear = 2026
): MatchFixture[] {
  const lpfA = clubs.filter((c) => c.league === 'ar_liga_profesional' && zoneMap[c.id] === 'A').map((c) => c.id)
  const lpfB = clubs.filter((c) => c.league === 'ar_liga_profesional' && zoneMap[c.id] === 'B').map((c) => c.id)
  const pnA = clubs.filter((c) => c.league === 'ar_primera_nacional' && zoneMap[c.id] === 'A').map((c) => c.id)
  const pnB = clubs.filter((c) => c.league === 'ar_primera_nacional' && zoneMap[c.id] === 'B').map((c) => c.id)

  const aperturaA = generateRoundRobinFixtures(lpfA, 'ar_apertura_a', 'Torneo Apertura - Zona A', 1, true)
  const aperturaB = generateRoundRobinFixtures(lpfB, 'ar_apertura_b', 'Torneo Apertura - Zona B', 1, true)
  // Clausura mirrors Apertura with reversed home/away starting week 20
  const clausuraA = aperturaA.map((f, idx) => ({
    ...f,
    id: `ar_clausura_a_w${f.week + 19}_${idx}`,
    competition: 'ar_clausura_a' as const,
    roundName: 'Torneo Clausura - Zona A',
    week: f.week + 19,
    homeClubId: f.awayClubId,
    awayClubId: f.homeClubId,
    played: false,
    homeScore: null,
    awayScore: null,
    events: [],
  }))
  const clausuraB = aperturaB.map((f, idx) => ({
    ...f,
    id: `ar_clausura_b_w${f.week + 19}_${idx}`,
    competition: 'ar_clausura_b' as const,
    roundName: 'Torneo Clausura - Zona B',
    week: f.week + 19,
    homeClubId: f.awayClubId,
    awayClubId: f.homeClubId,
    played: false,
    homeScore: null,
    awayScore: null,
    events: [],
  }))

  const proyA = proyeccionIds.filter((id) => zoneMap[id.replace(/-proyeccion$/, '')] === 'A')
  const proyB = proyeccionIds.filter((id) => zoneMap[id.replace(/-proyeccion$/, '')] === 'B')

  return [
    ...aperturaA,
    ...aperturaB,
    ...clausuraA,
    ...clausuraB,
    ...generateRoundRobinFixtures(pnA, 'ar_pn_a', 'Primera Nacional - Zona A', 2, true),
    ...generateRoundRobinFixtures(pnB, 'ar_pn_b', 'Primera Nacional - Zona B', 2, true),
    ...generateRoundRobinFixtures(proyA, 'ar_proyeccion_a', 'Copa LPF Proyección - Zona A', 2, true).map((f) => ({
      ...f,
      week: Math.min(30, f.week + 1),
    })),
    ...generateRoundRobinFixtures(proyB, 'ar_proyeccion_b', 'Copa LPF Proyección - Zona B', 2, true).map((f) => ({
      ...f,
      week: Math.min(30, f.week + 1),
    })),
  ]
}

