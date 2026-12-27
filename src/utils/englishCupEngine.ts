import type {
  Club,
  EnglishCupCompetitionState,
  EnglishCupsState,
  EnglishCupTie,
  LastEnglishWinners,
  MatchFixture,
} from '../types/game'

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j]!, copy[i]!]
  }
  return copy
}

const TIER_ORDER: Record<string, number> = {
  en_premier_league: 1,
  en_championship: 2,
  en_league_one: 3,
  en_league_two: 4,
  en_national_league: 5,
  en_national_league_north: 6,
  en_national_league_south: 6,
}

function getClubTierRankScore(club: Club): number {
  const tier = TIER_ORDER[club.league] ?? 7
  const prevRank = club.clubHistory?.[0]?.rank ?? 15
  return tier * 100 + prevRank * 2 - club.reputation * 0.05
}

function pairClubsIntoTies(
  cupKey: 'en_fa_cup' | 'en_carabao_cup',
  roundKey: string,
  roundLabel: string,
  week: number,
  clubIds: string[],
  clubs: Club[]
): { ties: EnglishCupTie[]; fixtures: MatchFixture[]; byeClubId: string | null } {
  const clubMap = new Map(clubs.map((c) => [c.id, c]))
  const pool = [...clubIds]
  let byeClubId: string | null = null

  if (pool.length % 2 === 1) {
    const sorted = [...pool].sort((a, b) => {
      const ca = clubMap.get(a)
      const cb = clubMap.get(b)
      return (ca ? getClubTierRankScore(ca) : 9999) - (cb ? getClubTierRankScore(cb) : 9999)
    })
    byeClubId = sorted[0] ?? null
    if (byeClubId) {
      const idx = pool.indexOf(byeClubId)
      if (idx !== -1) pool.splice(idx, 1)
    }
  }

  const shuffled = shuffle(pool)
  const ties: EnglishCupTie[] = []
  const fixtures: MatchFixture[] = []

  for (let i = 0; i < shuffled.length; i += 2) {
    const c1 = shuffled[i]!
    const c2 = shuffled[i + 1]!
    const homeId = Math.random() < 0.5 ? c1 : c2
    const awayId = homeId === c1 ? c2 : c1
    const fixId = `${cupKey}_${roundKey}_${homeId}_${awayId}`
    const tieId = `tie_${fixId}`

    fixtures.push({
      id: fixId,
      competition: cupKey,
      roundName: roundLabel,
      matchday: 1,
      week,
      isMidweek: true,
      homeClubId: homeId,
      awayClubId: awayId,
      played: false,
    })

    ties.push({
      id: tieId,
      cupKey,
      roundKey,
      roundLabel,
      week,
      isMidweek: true,
      homeClubId: homeId,
      awayClubId: awayId,
      fixtureId: fixId,
    })
  }

  if (byeClubId) {
    ties.push({
      id: `tie_${cupKey}_${roundKey}_bye_${byeClubId}`,
      cupKey,
      roundKey,
      roundLabel,
      week,
      isMidweek: true,
      homeClubId: byeClubId,
      awayClubId: byeClubId,
      winnerClubId: byeClubId,
      isBye: true,
    })
  }

  return { ties, fixtures, byeClubId }
}

export const FA_CUP_ROUNDS = [
  { key: 'qual_1', label: 'Kualifikasi 1', week: 5 },
  { key: 'qual_2', label: 'Kualifikasi 2', week: 9 },
  { key: 'qual_3', label: 'Kualifikasi 3', week: 12 },
  { key: 'round_1', label: 'Putaran 1', week: 14 },
  { key: 'round_2', label: 'Putaran 2', week: 18 },
  { key: 'round_3', label: 'Putaran 3', week: 23 },
  { key: 'round_4', label: 'Putaran 4', week: 27 },
  { key: 'round_5', label: 'Putaran 5', week: 31 },
  { key: 'quarter_final', label: 'Perempat Final', week: 34 },
  { key: 'semi_final', label: 'Semifinal', week: 37 },
  { key: 'final', label: 'Final FA Cup', week: 41 },
] as const

export const CARABAO_ROUNDS = [
  { key: 'round_1', label: 'Putaran 1', week: 2 },
  { key: 'round_2', label: 'Putaran 2', week: 4 },
  { key: 'round_3', label: 'Putaran 3', week: 6 },
  { key: 'round_4', label: 'Putaran 4', week: 11 },
  { key: 'quarter_final', label: 'Perempat Final', week: 19 },
  { key: 'semi_final', label: 'Semifinal', week: 24 },
  { key: 'final', label: 'Final Carabao Cup', week: 30 },
] as const

export function getEnglishEuroPlIds(clubs: Club[]): Set<string> {
  const pl = clubs.filter((c) => c.league === 'en_premier_league')
  const flagged = pl.filter((c) => c.hasEuropeanQualification)
  if (flagged.length >= 6) {
    return new Set(flagged.map((c) => c.id))
  }
  const sorted = [...pl].sort((a, b) => getClubTierRankScore(a) - getClubTierRankScore(b))
  return new Set(sorted.slice(0, 7).map((c) => c.id))
}

export function initEnglishCups(
  clubs: Club[],
  lastWinners?: LastEnglishWinners
): { state: EnglishCupsState; fixtures: MatchFixture[] } {
  const fixtures: MatchFixture[] = []

  const plClubs = clubs
    .filter((c) => c.league === 'en_premier_league')
    .sort((a, b) => getClubTierRankScore(a) - getClubTierRankScore(b))

  const defaultPlChamp = plClubs[0]?.id ?? 'en-liverpool'
  const defaultPlRunner = plClubs[1]?.id ?? 'en-arsenal'
  const defaultFaChamp = plClubs[2]?.id ?? 'en-crystal-palace'

  const shieldHome =
    lastWinners?.plChampionId && clubs.some((c) => c.id === lastWinners.plChampionId)
      ? lastWinners.plChampionId
      : defaultPlChamp
  let shieldAway =
    lastWinners?.faCupChampionId && clubs.some((c) => c.id === lastWinners.faCupChampionId)
      ? lastWinners.faCupChampionId
      : defaultFaChamp

  if (shieldAway === shieldHome) {
    shieldAway =
      lastWinners?.plRunnerUpId && clubs.some((c) => c.id === lastWinners.plRunnerUpId && c.id !== shieldHome)
        ? lastWinners.plRunnerUpId
        : defaultPlRunner
  }

  const csFixId = `en_community_shield_final_${shieldHome}_${shieldAway}`
  fixtures.push({
    id: csFixId,
    competition: 'en_community_shield',
    roundName: 'FA Community Shield',
    matchday: 0,
    week: 1,
    isMidweek: true,
    homeClubId: shieldHome,
    awayClubId: shieldAway,
    played: false,
  })
  const communityShield: EnglishCupCompetitionState = {
    ties: [
      {
        id: `tie_${csFixId}`,
        cupKey: 'en_community_shield',
        roundKey: 'final',
        roundLabel: 'FA Community Shield',
        week: 1,
        isMidweek: true,
        homeClubId: shieldHome,
        awayClubId: shieldAway,
        fixtureId: csFixId,
      },
    ],
    championClubId: null,
    runnerUpClubId: null,
    currentRoundKey: 'final',
  }

  const carabaoR1Ids = clubs
    .filter((c) => c.league === 'en_championship' || c.league === 'en_league_one' || c.league === 'en_league_two')
    .map((c) => c.id)
  const cbR1 = pairClubsIntoTies('en_carabao_cup', 'round_1', 'Putaran 1', 2, carabaoR1Ids, clubs)
  fixtures.push(...cbR1.fixtures)
  const carabaoCup: EnglishCupCompetitionState = {
    ties: cbR1.ties,
    championClubId: null,
    runnerUpClubId: null,
    currentRoundKey: 'round_1',
  }

  const tier6 = clubs
    .filter((c) => c.league === 'en_national_league_north' || c.league === 'en_national_league_south')
    .sort((a, b) => getClubTierRankScore(a) - getClubTierRankScore(b))
  const qual1Byes = tier6.slice(0, 16).map((c) => c.id)
  const qual1Play = tier6.slice(16).map((c) => c.id)
  const faQ1 = pairClubsIntoTies('en_fa_cup', 'qual_1', 'Kualifikasi 1', 5, qual1Play, clubs)
  for (const bId of qual1Byes) {
    faQ1.ties.push({
      id: `tie_en_fa_cup_qual_1_bye_${bId}`,
      cupKey: 'en_fa_cup',
      roundKey: 'qual_1',
      roundLabel: 'Kualifikasi 1 (Bye)',
      week: 5,
      isMidweek: true,
      homeClubId: bId,
      awayClubId: bId,
      winnerClubId: bId,
      isBye: true,
    })
  }
  fixtures.push(...faQ1.fixtures)
  const faCup: EnglishCupCompetitionState = {
    ties: faQ1.ties,
    championClubId: null,
    runnerUpClubId: null,
    currentRoundKey: 'qual_1',
  }

  return {
    state: { faCup, carabaoCup, communityShield },
    fixtures,
  }
}

export function buildNextEnglishCupRound(
  cupKey: 'en_fa_cup' | 'en_carabao_cup',
  cupState: EnglishCupCompetitionState,
  clubs: Club[]
): MatchFixture[] {
  const rounds = cupKey === 'en_fa_cup' ? FA_CUP_ROUNDS : CARABAO_ROUNDS
  const curIdx = rounds.findIndex((r) => r.key === cupState.currentRoundKey)
  if (curIdx === -1 || curIdx >= rounds.length - 1) return []

  const curRound = rounds[curIdx]!
  const curTies = cupState.ties.filter((t) => t.roundKey === curRound.key)
  if (curTies.length === 0 || !curTies.every((t) => Boolean(t.winnerClubId))) return []

  const nextRound = rounds[curIdx + 1]!
  if (cupState.ties.some((t) => t.roundKey === nextRound.key)) return []

  let entrants = curTies.map((t) => t.winnerClubId!).filter(Boolean)

  if (cupKey === 'en_fa_cup') {
    if (nextRound.key === 'round_1') {
      const r1Extras = clubs
        .filter((c) => c.league === 'en_national_league' || c.league === 'en_league_two' || c.league === 'en_league_one')
        .map((c) => c.id)
      entrants = [...entrants, ...r1Extras]
    } else if (nextRound.key === 'round_3') {
      const r3Extras = clubs
        .filter((c) => c.league === 'en_championship' || c.league === 'en_premier_league')
        .map((c) => c.id)
      entrants = [...entrants, ...r3Extras]
    }
  } else if (cupKey === 'en_carabao_cup') {
    const euroIds = getEnglishEuroPlIds(clubs)
    if (nextRound.key === 'round_2') {
      const nonEuroPl = clubs
        .filter((c) => c.league === 'en_premier_league' && !euroIds.has(c.id))
        .map((c) => c.id)
      entrants = [...entrants, ...nonEuroPl]
    } else if (nextRound.key === 'round_3') {
      entrants = [...entrants, ...Array.from(euroIds)]
    }
  }

  const { ties, fixtures } = pairClubsIntoTies(
    cupKey,
    nextRound.key,
    nextRound.label,
    nextRound.week,
    entrants,
    clubs
  )
  cupState.ties.push(...ties)
  cupState.currentRoundKey = nextRound.key
  return fixtures
}
