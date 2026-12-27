import type {
  Club,
  GermanCupCompetitionState,
  GermanCupsState,
  GermanCupTie,
  GermanPlayoffBracket,
  GermanU19Group,
  GermanU19State,
  LeagueStandingRow,
  MatchFixture,
} from '../types/game'
import { generateRoundRobinFixtures } from './scheduleEngine'

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j]!, copy[i]!]
  }
  return copy
}

function getTierRank(club?: Club): number {
  if (!club) return 3
  if (club.league === 'de_bundesliga') return 1
  if (club.league === 'de_2_bundesliga') return 2
  return 3
}

function pickHomeAway(a: Club, b: Club): { home: Club; away: Club } {
  const tA = getTierRank(a)
  const tB = getTierRank(b)
  if (tA > tB) return { home: a, away: b }
  if (tB > tA) return { home: b, away: a }
  return Math.random() < 0.5 ? { home: a, away: b } : { home: b, away: a }
}

export function initializeGermanCups(
  allGermanSeniorClubs: Club[],
  lastWinners?: {
    bundesligaChampionId?: string | null
    bundesligaRunnerUpId?: string | null
    dfbPokalChampionId?: string | null
    bundesligaTop8Ids?: string[]
  }
): { cups: GermanCupsState; fixtures: MatchFixture[] } {
  const clubMap = new Map(allGermanSeniorClubs.map((c) => [c.id, c]))
  const bundesliga = allGermanSeniorClubs.filter((c) => c.league === 'de_bundesliga')
  const sortedBl = [...bundesliga].sort((a, b) => b.reputation - a.reputation)

  const champId = lastWinners?.bundesligaChampionId ?? sortedBl[0]?.id ?? 'de-bayern'
  const runnerUpId = lastWinners?.bundesligaRunnerUpId ?? sortedBl[1]?.id ?? 'de-leverkusen'
  let pokalId = lastWinners?.dfbPokalChampionId ?? sortedBl[1]?.id ?? 'de-leverkusen'
  if (pokalId === champId) {
    pokalId = runnerUpId === champId ? (sortedBl[2]?.id ?? 'de-dortmund') : runnerUpId
  }

  const scFixId = `de_sc_${champId}_${pokalId}`
  const scTie: GermanCupTie = {
    id: scFixId,
    cupKey: 'de_dfl_supercup',
    roundKey: 'final',
    roundLabel: 'DFL-Supercup Final',
    week: 1,
    isMidweek: true,
    homeClubId: champId,
    awayClubId: pokalId,
    fixtureId: scFixId,
  }
  const scFix: MatchFixture = {
    id: scFixId,
    competition: 'de_dfl_supercup',
    roundName: 'DFL-Supercup Final',
    matchday: 1,
    week: 1,
    isMidweek: true,
    homeClubId: champId,
    awayClubId: pokalId,
    played: false,
  }

  // DFB-Pokal Putaran 1: Top 8 Bundesliga get bye; 48 remaining clubs play 24 ties
  const byeSet = new Set(
    (lastWinners?.bundesligaTop8Ids && lastWinners.bundesligaTop8Ids.length >= 8
      ? lastWinners.bundesligaTop8Ids.slice(0, 8)
      : sortedBl.slice(0, 8).map((c) => c.id))
  )
  const germanSenior = allGermanSeniorClubs.filter(
    (c) => c.league === 'de_bundesliga' || c.league === 'de_2_bundesliga' || c.league === 'de_3_liga'
  )
  const r1Clubs = shuffle(germanSenior.filter((c) => !byeSet.has(c.id)))
  const r1Fixtures: MatchFixture[] = []
  const r1Ties: GermanCupTie[] = []

  // Sort or pair so lower-tier clubs host higher-tier clubs where possible
  const tier3And2 = shuffle(r1Clubs.filter((c) => getTierRank(c) >= 2))
  const tier1Rest = shuffle(r1Clubs.filter((c) => getTierRank(c) === 1))
  const orderedPairs: Array<[Club, Club]> = []
  while (tier1Rest.length > 0 && tier3And2.length > 0) {
    orderedPairs.push([tier3And2.pop()!, tier1Rest.pop()!])
  }
  const leftovers = shuffle([...tier3And2, ...tier1Rest])
  for (let i = 0; i + 1 < leftovers.length; i += 2) {
    orderedPairs.push([leftovers[i]!, leftovers[i + 1]!])
  }

  orderedPairs.forEach(([cA, cB], idx) => {
    const { home, away } = pickHomeAway(cA, cB)
    const fid = `de_pokal_r1_${idx}_${home.id}_${away.id}`
    r1Ties.push({
      id: fid,
      cupKey: 'de_dfb_pokal',
      roundKey: 'r1',
      roundLabel: 'DFB-Pokal Putaran 1',
      week: 3,
      isMidweek: true,
      homeClubId: home.id,
      awayClubId: away.id,
      fixtureId: fid,
    })
    r1Fixtures.push({
      id: fid,
      competition: 'de_dfb_pokal',
      roundName: 'DFB-Pokal Putaran 1',
      matchday: 1,
      week: 3,
      isMidweek: true,
      homeClubId: home.id,
      awayClubId: away.id,
      played: false,
    })
  })

  const dfbPokal: GermanCupCompetitionState = {
    ties: r1Ties,
    championClubId: null,
    runnerUpClubId: null,
    currentRoundKey: 'r1',
    byeClubIds: Array.from(byeSet).filter((id) => clubMap.has(id)),
    remainingIds: [],
  }
  const dflSupercup: GermanCupCompetitionState = {
    ties: [scTie],
    championClubId: null,
    runnerUpClubId: null,
    currentRoundKey: 'final',
  }

  return {
    cups: { dfbPokal, dflSupercup },
    fixtures: [scFix, ...r1Fixtures],
  }
}

export function advanceDfbPokalRound(
  pokal: GermanCupCompetitionState,
  allClubs: Club[]
): MatchFixture[] {
  const curKey = pokal.currentRoundKey
  const curTies = pokal.ties.filter((t) => t.roundKey === curKey)
  if (curTies.length === 0 || curTies.some((t) => !t.winnerClubId)) return []

  const clubMap = new Map(allClubs.map((c) => [c.id, c]))
  const winners = curTies.map((t) => t.winnerClubId!).filter(Boolean)

  if (curKey === 'final') {
    const fin = curTies[0]!
    pokal.championClubId = fin.winnerClubId ?? null
    pokal.runnerUpClubId = fin.loserClubId ?? null
    pokal.currentRoundKey = 'completed'
    return []
  }

  const nextMap: Record<string, { nextKey: string; label: string; week: number; seeded: boolean }> = {
    r1: { nextKey: 'r2', label: 'DFB-Pokal Putaran 2', week: 10, seeded: true },
    r2: { nextKey: 'r16', label: 'DFB-Pokal 16 Besar', week: 17, seeded: false },
    r16: { nextKey: 'qf', label: 'DFB-Pokal Perempat Final', week: 24, seeded: false },
    qf: { nextKey: 'sf', label: 'DFB-Pokal Semifinal', week: 31, seeded: false },
    sf: { nextKey: 'final', label: 'Final DFB-Pokal (Berlin)', week: 42, seeded: false },
  }

  const meta = nextMap[curKey]
  if (!meta) return []

  let poolIds = winners
  if (curKey === 'r1' && pokal.byeClubIds?.length) {
    poolIds = [...winners, ...pokal.byeClubIds]
  }

  const poolClubs = poolIds.map((id) => clubMap.get(id)).filter((c): c is Club => Boolean(c))
  const pairs: Array<[Club, Club]> = []

  if (meta.seeded) {
    const proPot = shuffle(poolClubs.filter((c) => getTierRank(c) === 1))
    const lowerPot = shuffle(poolClubs.filter((c) => getTierRank(c) >= 2))
    while (proPot.length > 0 && lowerPot.length > 0) {
      pairs.push([lowerPot.pop()!, proPot.pop()!])
    }
    const rest = shuffle([...proPot, ...lowerPot])
    for (let i = 0; i + 1 < rest.length; i += 2) {
      pairs.push([rest[i]!, rest[i + 1]!])
    }
  } else {
    const mixed = shuffle(poolClubs)
    for (let i = 0; i + 1 < mixed.length; i += 2) {
      pairs.push([mixed[i]!, mixed[i + 1]!])
    }
  }

  const newFixtures: MatchFixture[] = []
  pairs.forEach(([cA, cB], idx) => {
    const { home, away } = meta.nextKey === 'final' ? { home: cA, away: cB } : pickHomeAway(cA, cB)
    const fid = `de_pokal_${meta.nextKey}_${idx}_${home.id}_${away.id}`
    pokal.ties.push({
      id: fid,
      cupKey: 'de_dfb_pokal',
      roundKey: meta.nextKey,
      roundLabel: meta.label,
      week: meta.week,
      isMidweek: meta.nextKey !== 'final',
      homeClubId: home.id,
      awayClubId: away.id,
      fixtureId: fid,
    })
    newFixtures.push({
      id: fid,
      competition: 'de_dfb_pokal',
      roundName: meta.label,
      matchday: 1,
      week: meta.week,
      isMidweek: meta.nextKey !== 'final',
      homeClubId: home.id,
      awayClubId: away.id,
      played: false,
    })
  })

  pokal.currentRoundKey = meta.nextKey
  return newFixtures
}

export function initializeGermanU19(u19Teams: Club[]): {
  state: GermanU19State
  fixtures: MatchFixture[]
} {
  // Seed top 4 reputation clubs across 4 groups (Vorrunde seeding) and distribute remaining 20 nationally
  const sorted = [...u19Teams].sort((a, b) => b.reputation - a.reputation)
  const top4 = sorted.slice(0, 4)
  const rest = shuffle(sorted.slice(4))

  const groupNames: Array<'Grup A' | 'Grup B' | 'Grup C' | 'Grup D'> = ['Grup A', 'Grup B', 'Grup C', 'Grup D']
  const groups: GermanU19Group[] = groupNames.map((name, i) => ({
    name,
    clubIds: top4[i] ? [top4[i]!.id] : [],
  }))

  rest.forEach((team, idx) => {
    groups[idx % 4]!.clubIds.push(team.id)
  })

  const fixtures: MatchFixture[] = []
  const compKeys = ['de_u19_a', 'de_u19_b', 'de_u19_c', 'de_u19_d'] as const
  groups.forEach((g, idx) => {
    const gFixtures = generateRoundRobinFixtures(
      g.clubIds,
      compKeys[idx]!,
      `U19 Nachwuchsliga • ${g.name}`,
      2,
      true
    )
    // Spread 10 matchdays across weeks 2..19 (every ~2 weeks)
    gFixtures.forEach((f) => {
      f.week = 2 + (f.matchday - 1) * 2
      f.isMidweek = false
    })
    fixtures.push(...gFixtures)
  })

  return {
    state: {
      groups,
      knockoutCreated: false,
      ties: [],
      championClubId: null,
      runnerUpClubId: null,
    },
    fixtures,
  }
}

export function advanceGermanU19Knockout(
  state: GermanU19State,
  standingsByGroup: Record<'de_u19_a' | 'de_u19_b' | 'de_u19_c' | 'de_u19_d', LeagueStandingRow[]>
): MatchFixture[] {
  if (!state.knockoutCreated) {
    // Top 4 from each group (16 teams) qualify for Endrunde R16
    const seeds1 = state.groups.map((_, idx) => {
      const key = (['de_u19_a', 'de_u19_b', 'de_u19_c', 'de_u19_d'] as const)[idx]!
      return standingsByGroup[key].slice(0, 4).map((r) => r.clubId)
    })
    if (seeds1.some((arr) => arr.length < 4)) return []

    // Cross-group R16 pairings: A1 vs B4, C1 vs D4, B1 vs A4, D1 vs C4, A2 vs B3, C2 vs D3, B2 vs A3, D2 vs C3
    const pairs: Array<[string, string]> = [
      [seeds1[0]![0]!, seeds1[1]![3]!],
      [seeds1[2]![0]!, seeds1[3]![3]!],
      [seeds1[1]![0]!, seeds1[0]![3]!],
      [seeds1[3]![0]!, seeds1[2]![3]!],
      [seeds1[0]![1]!, seeds1[1]![2]!],
      [seeds1[2]![1]!, seeds1[3]![2]!],
      [seeds1[1]![1]!, seeds1[0]![2]!],
      [seeds1[3]![1]!, seeds1[2]![2]!],
    ]

    const newFixtures: MatchFixture[] = []
    pairs.forEach(([h, a], idx) => {
      const fid = `de_u19_r16_${idx}_${h}_${a}`
      state.ties.push({
        id: fid,
        round: 'r16',
        roundLabel: 'Endrunde 16 Besar U19',
        week: 24,
        homeClubId: h,
        awayClubId: a,
        fixtureId: fid,
        winnerClubId: null,
      })
      newFixtures.push({
        id: fid,
        competition: 'de_u19_ko',
        roundName: 'Endrunde 16 Besar U19',
        matchday: 1,
        week: 24,
        isMidweek: false,
        homeClubId: h,
        awayClubId: a,
        played: false,
      })
    })
    state.knockoutCreated = true
    return newFixtures
  }

  const rounds: Array<{
    cur: 'r16' | 'qf' | 'sf' | 'final'
    next?: 'qf' | 'sf' | 'final'
    label?: string
    week?: number
  }> = [
    { cur: 'r16', next: 'qf', label: 'Endrunde Perempat Final U19', week: 28 },
    { cur: 'qf', next: 'sf', label: 'Endrunde Semifinal U19', week: 32 },
    { cur: 'sf', next: 'final', label: 'Final U19 DFB-Nachwuchsliga', week: 36 },
    { cur: 'final' },
  ]

  for (const r of rounds) {
    const curTies = state.ties.filter((t) => t.round === r.cur)
    if (curTies.length === 0) return []
    if (curTies.some((t) => !t.winnerClubId)) return []

    if (r.cur === 'final') {
      const fin = curTies[0]!
      state.championClubId = fin.winnerClubId ?? null
      state.runnerUpClubId = fin.winnerClubId === fin.homeClubId ? fin.awayClubId : fin.homeClubId
      return []
    }

    const nextExists = state.ties.some((t) => t.round === r.next)
    if (nextExists) continue

    const winners = curTies.map((t) => t.winnerClubId!).filter(Boolean)
    const newFixtures: MatchFixture[] = []
    for (let i = 0; i + 1 < winners.length; i += 2) {
      const h = winners[i]!
      const a = winners[i + 1]!
      const fid = `de_u19_${r.next}_${i}_${h}_${a}`
      state.ties.push({
        id: fid,
        round: r.next!,
        roundLabel: r.label!,
        week: r.week!,
        homeClubId: h,
        awayClubId: a,
        fixtureId: fid,
        winnerClubId: null,
      })
      newFixtures.push({
        id: fid,
        competition: 'de_u19_ko',
        roundName: r.label!,
        matchday: 1,
        week: r.week!,
        isMidweek: false,
        homeClubId: h,
        awayClubId: a,
        played: false,
      })
    }
    return newFixtures
  }
  return []
}

export function createGermanPlayoffFixtures(
  bracket: GermanPlayoffBracket,
  bl16Id: string,
  bl2_3Id: string,
  bl2_16Id: string,
  liga3_3Id: string
): MatchFixture[] {
  if (bracket.created) return []
  bracket.created = true

  const leg12_1 = `de_po_12_l1_${bl16Id}_${bl2_3Id}`
  const leg12_2 = `de_po_12_l2_${bl2_3Id}_${bl16Id}`
  const leg23_1 = `de_po_23_l1_${bl2_16Id}_${liga3_3Id}`
  const leg23_2 = `de_po_23_l2_${liga3_3Id}_${bl2_16Id}`

  bracket.playoff12Leg1Id = leg12_1
  bracket.playoff12Leg2Id = leg12_2
  bracket.playoff23Leg1Id = leg23_1
  bracket.playoff23Leg2Id = leg23_2

  return [
    {
      id: leg12_1,
      competition: 'de_playoff_1_2',
      roundName: 'Relegation Bundesliga/2.BL (Leg 1)',
      matchday: 1,
      week: 39,
      isMidweek: true,
      homeClubId: bl16Id,
      awayClubId: bl2_3Id,
      played: false,
    },
    {
      id: leg12_2,
      competition: 'de_playoff_1_2',
      roundName: 'Relegation Bundesliga/2.BL (Leg 2)',
      matchday: 2,
      week: 40,
      isMidweek: true,
      homeClubId: bl2_3Id,
      awayClubId: bl16Id,
      played: false,
    },
    {
      id: leg23_1,
      competition: 'de_playoff_2_3',
      roundName: 'Relegation 2.BL/3.Liga (Leg 1)',
      matchday: 1,
      week: 39,
      isMidweek: true,
      homeClubId: bl2_16Id,
      awayClubId: liga3_3Id,
      played: false,
    },
    {
      id: leg23_2,
      competition: 'de_playoff_2_3',
      roundName: 'Relegation 2.BL/3.Liga (Leg 2)',
      matchday: 2,
      week: 40,
      isMidweek: true,
      homeClubId: liga3_3Id,
      awayClubId: bl2_16Id,
      played: false,
    },
  ]
}
