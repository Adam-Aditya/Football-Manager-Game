import type {
  Club,
  JapaneseCupCompetitionState,
  JapaneseCupsState,
  JapaneseCupTie,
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

const JP_TIER_ORDER: Record<string, number> = {
  jp_j1_league: 1,
  jp_j2_league: 2,
  jp_j3_league: 3,
  jp_jfl: 4,
}

function getJpRankScore(club: Club): number {
  const tier = JP_TIER_ORDER[club.league] ?? 5
  const prevRank = club.clubHistory?.[0]?.rank ?? 10
  return tier * 100 + prevRank * 2 - club.reputation * 0.05
}

export const JLEAGUE_CUP_ROUNDS = [
  { key: 'first_round_1', label: 'First Round (1)', week: 5, isTwoLegged: false },
  { key: 'first_round_2', label: 'First Round (2)', week: 9, isTwoLegged: false },
  { key: 'first_round_3', label: 'First Round (3)', week: 13, isTwoLegged: false },
  { key: 'playoff', label: 'Play-off Round (2 Leg)', week: 17, isTwoLegged: true },
  { key: 'quarter_final', label: 'Prime Round — Perempat Final (2 Leg)', week: 23, isTwoLegged: true },
  { key: 'semi_final', label: 'Prime Round — Semi Final (2 Leg)', week: 30, isTwoLegged: true },
  { key: 'final', label: 'Final J.League Cup', week: 38, isTwoLegged: false },
] as const

export const EMPERORS_CUP_ROUNDS = [
  { key: 'round_1', label: 'Putaran 1', week: 6 },
  { key: 'round_2', label: 'Putaran 2 (64 Besar)', week: 11 },
  { key: 'round_3', label: 'Putaran 3 (32 Besar)', week: 16 },
  { key: 'round_4', label: 'Putaran 4 (16 Besar)', week: 22 },
  { key: 'quarter_final', label: 'Perempat Final (8 Besar)', week: 28 },
  { key: 'semi_final', label: 'Semi Final (Tempat Netral)', week: 34 },
  { key: 'final', label: 'Final Emperor\'s Cup (Tempat Netral)', week: 40 },
] as const

function buildSingleLegTies(
  cupKey: 'jp_jleague_cup' | 'jp_emperors_cup',
  roundKey: string,
  roundLabel: string,
  week: number,
  pairs: Array<[string, string]>,
  clubs: Club[],
  options?: { lowerRankHome?: boolean; isNeutralVenue?: boolean; homeReason?: string }
): { ties: JapaneseCupTie[]; fixtures: MatchFixture[] } {
  const clubMap = new Map(clubs.map((c) => [c.id, c]))
  const ties: JapaneseCupTie[] = []
  const fixtures: MatchFixture[] = []

  pairs.forEach(([aId, bId], idx) => {
    const ca = clubMap.get(aId)
    const cb = clubMap.get(bId)
    let homeId = aId
    let awayId = bId
    let reason = options?.homeReason

    if (options?.lowerRankHome && ca && cb) {
      // Higher getJpRankScore = lower tier / lower previous rank => becomes Home
      if (getJpRankScore(cb) > getJpRankScore(ca)) {
        homeId = bId
        awayId = aId
      }
      const hClub = clubMap.get(homeId)
      const aClub = clubMap.get(awayId)
      if (hClub && aClub) {
        reason =
          JP_TIER_ORDER[hClub.league] !== JP_TIER_ORDER[aClub.league]
            ? 'Tuan rumah: kasta lebih rendah'
            : 'Tuan rumah: peringkat liga lebih rendah'
      }
    }

    const fixId = `${cupKey}_${roundKey}_${idx + 1}_${homeId}_${awayId}`
    const tieId = `tie_${fixId}`
    ties.push({
      id: tieId,
      cupKey,
      roundKey,
      roundLabel,
      week,
      isMidweek: true,
      isTwoLegged: false,
      isNeutralVenue: options?.isNeutralVenue ?? false,
      homeReason: options?.isNeutralVenue ? 'Stadion Netral' : reason,
      homeClubId: homeId,
      awayClubId: awayId,
      fixtureId: fixId,
    })
    fixtures.push({
      id: fixId,
      competition: cupKey,
      roundName: `${cupKey === 'jp_jleague_cup' ? 'J.League Cup' : "Emperor's Cup"} • ${roundLabel}`,
      matchday: week,
      week,
      isMidweek: true,
      homeClubId: homeId,
      awayClubId: awayId,
      played: false,
    })
  })

  return { ties, fixtures }
}

function buildTwoLegTies(
  cupKey: 'jp_jleague_cup',
  roundKey: string,
  roundLabel: string,
  week: number,
  pairs: Array<[string, string]>,
  clubs: Club[]
): { ties: JapaneseCupTie[]; fixtures: MatchFixture[] } {
  const clubMap = new Map(clubs.map((c) => [c.id, c]))
  const ties: JapaneseCupTie[] = []
  const fixtures: MatchFixture[] = []

  pairs.forEach(([aId, bId], idx) => {
    const ca = clubMap.get(aId)
    const cb = clubMap.get(bId)
    // Higher ranked club hosts Leg 2
    let leg1Home = aId
    let leg1Away = bId
    if (ca && cb && getJpRankScore(ca) < getJpRankScore(cb)) {
      leg1Home = bId
      leg1Away = aId
    }
    const leg1Id = `${cupKey}_${roundKey}_leg1_${idx + 1}_${leg1Home}_${leg1Away}`
    const leg2Id = `${cupKey}_${roundKey}_leg2_${idx + 1}_${leg1Away}_${leg1Home}`
    ties.push({
      id: `tie_${cupKey}_${roundKey}_${idx + 1}_${leg1Home}_${leg1Away}`,
      cupKey,
      roundKey,
      roundLabel,
      week,
      isMidweek: true,
      isTwoLegged: true,
      homeReason: 'Agregat 2 Leg (H/A)',
      homeClubId: leg1Home,
      awayClubId: leg1Away,
      leg1FixtureId: leg1Id,
      leg2FixtureId: leg2Id,
    })
    fixtures.push(
      {
        id: leg1Id,
        competition: cupKey,
        roundName: `J.League Cup • ${roundLabel} (Leg 1)`,
        matchday: week,
        week,
        isMidweek: true,
        homeClubId: leg1Home,
        awayClubId: leg1Away,
        played: false,
      },
      {
        id: leg2Id,
        competition: cupKey,
        roundName: `J.League Cup • ${roundLabel} (Leg 2)`,
        matchday: week + 1,
        week: week + 1,
        isMidweek: true,
        homeClubId: leg1Away,
        awayClubId: leg1Home,
        played: false,
      }
    )
  })

  return { ties, fixtures }
}

export function getJLeagueCupPrimeByeIds(clubs: Club[]): string[] {
  const j1 = clubs.filter((c) => c.league === 'jp_j1_league')
  const afc = j1.filter((c) => Boolean(c.afcQualification))
  if (afc.length >= 4) return afc.slice(0, 4).map((c) => c.id)
  return [...j1]
    .sort((a, b) => getJpRankScore(a) - getJpRankScore(b))
    .slice(0, 4)
    .map((c) => c.id)
}

export function initJapaneseCups(clubs: Club[]): { state: JapaneseCupsState; fixtures: MatchFixture[] } {
  const fixtures: MatchFixture[] = []

  // 1. J.League Cup (60 clubs: J1, J2, J3)
  const jLeagueClubs = clubs.filter(
    (c) => c.league === 'jp_j1_league' || c.league === 'jp_j2_league' || c.league === 'jp_j3_league'
  )
  const primeByeIds = new Set(getJLeagueCupPrimeByeIds(clubs))
  const remaining56 = jLeagueClubs
    .filter((c) => !primeByeIds.has(c.id))
    .sort((a, b) => getJpRankScore(a) - getJpRankScore(b))
  const round1Bye8 = remaining56.slice(0, 8).map((c) => c.id)
  const round1Play48 = shuffle(remaining56.slice(8).map((c) => c.id))
  const jlcPairs: Array<[string, string]> = []
  for (let i = 0; i + 1 < round1Play48.length; i += 2) {
    jlcPairs.push([round1Play48[i]!, round1Play48[i + 1]!])
  }
  const jlcR1 = buildSingleLegTies(
    'jp_jleague_cup',
    'first_round_1',
    'First Round (1)',
    5,
    jlcPairs,
    clubs,
    { lowerRankHome: true }
  )
  const jlcByeTies: JapaneseCupTie[] = round1Bye8.map((cid) => ({
    id: `tie_jp_jleague_cup_first_round_1_bye_${cid}`,
    cupKey: 'jp_jleague_cup',
    roundKey: 'first_round_1',
    roundLabel: 'First Round (1)',
    week: 5,
    isMidweek: true,
    homeClubId: cid,
    awayClubId: cid,
    winnerClubId: cid,
    isBye: true,
  }))
  fixtures.push(...jlcR1.fixtures)

  const jLeagueCup: JapaneseCupCompetitionState = {
    ties: [...jlcR1.ties, ...jlcByeTies],
    championClubId: null,
    runnerUpClubId: null,
    currentRoundKey: 'first_round_1',
  }

  // 2. Emperor's Cup (76 clubs: J1, J2, J3, JFL)
  const j3Sorted = clubs
    .filter((c) => c.league === 'jp_j3_league')
    .sort((a, b) => getJpRankScore(a) - getJpRankScore(b))
  const jflClubs = clubs.filter((c) => c.league === 'jp_jfl')
  const ecBye12 = j3Sorted.slice(0, 12).map((c) => c.id)
  const ecPlay24 = shuffle([...j3Sorted.slice(12).map((c) => c.id), ...jflClubs.map((c) => c.id)])
  const ecPairs: Array<[string, string]> = []
  for (let i = 0; i + 1 < ecPlay24.length; i += 2) {
    ecPairs.push([ecPlay24[i]!, ecPlay24[i + 1]!])
  }
  const ecR1 = buildSingleLegTies(
    'jp_emperors_cup',
    'round_1',
    'Putaran 1',
    6,
    ecPairs,
    clubs,
    { lowerRankHome: true }
  )
  const ecByeTies: JapaneseCupTie[] = ecBye12.map((cid) => ({
    id: `tie_jp_emperors_cup_round_1_bye_${cid}`,
    cupKey: 'jp_emperors_cup',
    roundKey: 'round_1',
    roundLabel: 'Putaran 1',
    week: 6,
    isMidweek: true,
    homeClubId: cid,
    awayClubId: cid,
    winnerClubId: cid,
    isBye: true,
  }))
  fixtures.push(...ecR1.fixtures)

  const emperorsCup: JapaneseCupCompetitionState = {
    ties: [...ecR1.ties, ...ecByeTies],
    championClubId: null,
    runnerUpClubId: null,
    currentRoundKey: 'round_1',
  }

  return {
    state: { jLeagueCup, emperorsCup },
    fixtures,
  }
}

export function buildNextJapaneseCupRound(
  cupKey: 'jp_jleague_cup' | 'jp_emperors_cup',
  state: JapaneseCupCompetitionState,
  clubs: Club[]
): { nextRoundKey: string; newTies: JapaneseCupTie[]; newFixtures: MatchFixture[] } | null {
  const currentTies = state.ties.filter((t) => t.roundKey === state.currentRoundKey)
  if (currentTies.length === 0 || currentTies.some((t) => !t.winnerClubId)) {
    return null
  }
  const winners = currentTies.map((t) => t.winnerClubId!).filter(Boolean)

  if (cupKey === 'jp_jleague_cup') {
    const idx = JLEAGUE_CUP_ROUNDS.findIndex((r) => r.key === state.currentRoundKey)
    if (idx < 0 || idx >= JLEAGUE_CUP_ROUNDS.length - 1) return null
    const nextMeta = JLEAGUE_CUP_ROUNDS[idx + 1]!

    if (nextMeta.key === 'quarter_final') {
      const primeByeIds = getJLeagueCupPrimeByeIds(clubs)
      const qfPool = shuffle([...winners, ...primeByeIds])
      const pairs: Array<[string, string]> = []
      for (let i = 0; i + 1 < qfPool.length; i += 2) {
        pairs.push([qfPool[i]!, qfPool[i + 1]!])
      }
      const built = buildTwoLegTies('jp_jleague_cup', nextMeta.key, nextMeta.label, nextMeta.week, pairs, clubs)
      return { nextRoundKey: nextMeta.key, newTies: built.ties, newFixtures: built.fixtures }
    }

    const pool = shuffle(winners)
    const pairs: Array<[string, string]> = []
    for (let i = 0; i + 1 < pool.length; i += 2) {
      pairs.push([pool[i]!, pool[i + 1]!])
    }

    if (nextMeta.isTwoLegged) {
      const built = buildTwoLegTies('jp_jleague_cup', nextMeta.key, nextMeta.label, nextMeta.week, pairs, clubs)
      return { nextRoundKey: nextMeta.key, newTies: built.ties, newFixtures: built.fixtures }
    }
    const built = buildSingleLegTies('jp_jleague_cup', nextMeta.key, nextMeta.label, nextMeta.week, pairs, clubs, {
      lowerRankHome: nextMeta.key !== 'final',
      isNeutralVenue: nextMeta.key === 'final',
    })
    return { nextRoundKey: nextMeta.key, newTies: built.ties, newFixtures: built.fixtures }
  }

  // Emperor's Cup
  const idx = EMPERORS_CUP_ROUNDS.findIndex((r) => r.key === state.currentRoundKey)
  if (idx < 0 || idx >= EMPERORS_CUP_ROUNDS.length - 1) return null
  const nextMeta = EMPERORS_CUP_ROUNDS[idx + 1]!

  if (nextMeta.key === 'round_2') {
    // 24 winners from Putaran 1 + 40 J1 & J2 clubs = 64 teams (J1 & J2 always Home!)
    const j1j2 = shuffle(
      clubs.filter((c) => c.league === 'jp_j1_league' || c.league === 'jp_j2_league').map((c) => c.id)
    )
    const r1Winners = shuffle(winners)
    const pairs: Array<[string, string]> = []
    // First 24 ties: J1/J2 (Home) vs Putaran 1 qualifier (Away)
    for (let i = 0; i < r1Winners.length && i < j1j2.length; i++) {
      pairs.push([j1j2[i]!, r1Winners[i]!])
    }
    // Remaining 16 J1/J2 clubs play 8 ties against each other
    for (let i = r1Winners.length; i + 1 < j1j2.length; i += 2) {
      pairs.push([j1j2[i]!, j1j2[i + 1]!])
    }
    const built = buildSingleLegTies('jp_emperors_cup', nextMeta.key, nextMeta.label, nextMeta.week, pairs, clubs, {
      lowerRankHome: false,
      homeReason: 'Tuan rumah: klub J1 / J2 League',
    })
    return { nextRoundKey: nextMeta.key, newTies: built.ties, newFixtures: built.fixtures }
  }

  const pool = shuffle(winners)
  const pairs: Array<[string, string]> = []
  for (let i = 0; i + 1 < pool.length; i += 2) {
    pairs.push([pool[i]!, pool[i + 1]!])
  }
  const isNeutral = nextMeta.key === 'semi_final' || nextMeta.key === 'final'
  const built = buildSingleLegTies('jp_emperors_cup', nextMeta.key, nextMeta.label, nextMeta.week, pairs, clubs, {
    lowerRankHome: false,
    isNeutralVenue: isNeutral,
  })
  return { nextRoundKey: nextMeta.key, newTies: built.ties, newFixtures: built.fixtures }
}
