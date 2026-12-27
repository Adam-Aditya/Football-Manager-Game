import type {
  BrazilianCupCompetitionState,
  BrazilianCupsState,
  BrazilianCupTie,
  Club,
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

export const BR_TIER_ORDER: Record<string, number> = {
  br_serie_a: 1,
  br_serie_b: 2,
  br_serie_c: 3,
}

function getBrRankScore(club: Club): number {
  const tier = BR_TIER_ORDER[club.league] ?? 4
  const prevRank = club.clubHistory?.[0]?.rank ?? 10
  return tier * 100 + prevRank * 2 - club.reputation * 0.05
}

export const SUPERCOPA_BR_ROUNDS = [
  { key: 'final', label: 'Final Supercopa do Brasil (Tempat Netral)', week: 2 },
] as const

export const COPA_DO_BRASIL_ROUNDS = [
  { key: 'round_1', label: 'Babak Pertama (1 Leg)', week: 5, isTwoLegged: false },
  { key: 'round_of_32', label: 'Babak 32 Besar (2 Leg)', week: 9, isTwoLegged: true },
  { key: 'round_of_16', label: 'Babak 16 Besar (2 Leg)', week: 15, isTwoLegged: true },
  { key: 'quarter_final', label: 'Perempat Final (2 Leg)', week: 21, isTwoLegged: true },
  { key: 'semi_final', label: 'Semifinal (2 Leg)', week: 27, isTwoLegged: true },
  { key: 'final', label: 'Final Copa do Brasil (Tempat Netral)', week: 34, isTwoLegged: false },
] as const

function buildSingleLegTies(
  cupKey: 'br_copa_do_brasil' | 'br_supercopa',
  roundKey: string,
  roundLabel: string,
  week: number,
  pairs: Array<[string, string]>,
  clubs: Club[],
  options?: { lowerRankHome?: boolean; isNeutralVenue?: boolean; homeReason?: string }
): { ties: BrazilianCupTie[]; fixtures: MatchFixture[] } {
  const clubMap = new Map(clubs.map((c) => [c.id, c]))
  const ties: BrazilianCupTie[] = []
  const fixtures: MatchFixture[] = []
  const cupTitle = cupKey === 'br_supercopa' ? 'Supercopa do Brasil' : 'Copa do Brasil'

  pairs.forEach(([aId, bId], idx) => {
    const ca = clubMap.get(aId)
    const cb = clubMap.get(bId)
    let homeId = aId
    let awayId = bId
    let reason = options?.homeReason

    if (options?.lowerRankHome && ca && cb) {
      if (getBrRankScore(cb) > getBrRankScore(ca)) {
        homeId = bId
        awayId = aId
      }
      const hClub = clubMap.get(homeId)
      const aClub = clubMap.get(awayId)
      if (hClub && aClub) {
        reason =
          (BR_TIER_ORDER[hClub.league] ?? 4) !== (BR_TIER_ORDER[aClub.league] ?? 4)
            ? 'Tuan rumah: kasta lebih rendah'
            : 'Tuan rumah: peringkat liga lebih rendah'
      }
    }

    const fixId = `${cupKey}_${roundKey}_${idx + 1}_${homeId}_${awayId}`
    ties.push({
      id: `tie_${fixId}`,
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
      roundName: `${cupTitle} • ${roundLabel}`,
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
  cupKey: 'br_copa_do_brasil',
  roundKey: string,
  roundLabel: string,
  week1: number,
  week2: number,
  pairs: Array<[string, string]>
): { ties: BrazilianCupTie[]; fixtures: MatchFixture[] } {
  const ties: BrazilianCupTie[] = []
  const fixtures: MatchFixture[] = []

  pairs.forEach(([homeId, awayId], idx) => {
    const leg1Id = `${cupKey}_${roundKey}_leg1_${idx + 1}_${homeId}_${awayId}`
    const leg2Id = `${cupKey}_${roundKey}_leg2_${idx + 1}_${awayId}_${homeId}`
    ties.push({
      id: `tie_${cupKey}_${roundKey}_${idx + 1}`,
      cupKey,
      roundKey,
      roundLabel,
      week: week1,
      isMidweek: true,
      isTwoLegged: true,
      homeReason: 'Format 2 Leg (Home & Away)',
      homeClubId: homeId,
      awayClubId: awayId,
      leg1FixtureId: leg1Id,
      leg2FixtureId: leg2Id,
    })
    fixtures.push(
      {
        id: leg1Id,
        competition: cupKey,
        roundName: `Copa do Brasil • ${roundLabel} (Leg 1)`,
        matchday: week1,
        week: week1,
        isMidweek: true,
        homeClubId: homeId,
        awayClubId: awayId,
        played: false,
      },
      {
        id: leg2Id,
        competition: cupKey,
        roundName: `Copa do Brasil • ${roundLabel} (Leg 2)`,
        matchday: week2,
        week: week2,
        isMidweek: true,
        homeClubId: awayId,
        awayClubId: homeId,
        played: false,
      }
    )
  })

  return { ties, fixtures }
}

export function selectSupercopaBrasilParticipants(
  clubs: Club[],
  prevWinners?: {
    serieAChampionId?: string | null
    serieARunnerUpId?: string | null
    copaChampionId?: string | null
  }
): [string, string] | null {
  const serieAClubs = clubs
    .filter((c) => c.league === 'br_serie_a')
    .sort((a, b) => {
      const ra = a.clubHistory?.[0]?.rank ?? 99
      const rb = b.clubHistory?.[0]?.rank ?? 99
      if (ra !== rb) return ra - rb
      return b.reputation - a.reputation
    })

  const validIds = new Set(clubs.filter((c) => c.league.startsWith('br_') && c.league !== 'br_cbf_u20').map((c) => c.id))
  const chosen: string[] = []
  const addUnique = (id?: string | null) => {
    if (id && validIds.has(id) && !chosen.includes(id)) chosen.push(id)
  }

  addUnique(prevWinners?.serieAChampionId)
  addUnique(prevWinners?.copaChampionId)
  addUnique(prevWinners?.serieARunnerUpId)

  for (const c of serieAClubs) {
    if (chosen.length >= 2) break
    addUnique(c.id)
  }

  return chosen.length >= 2 ? [chosen[0]!, chosen[1]!] : null
}

export function initializeBrazilianCups(
  clubs: Club[],
  prevWinners?: {
    serieAChampionId?: string | null
    serieARunnerUpId?: string | null
    copaChampionId?: string | null
  }
): {
  brazilianCups: BrazilianCupsState
  fixtures: MatchFixture[]
} {
  // 1. Supercopa do Brasil (2 teams, 1 leg neutral, Week 2)
  const scPair = selectSupercopaBrasilParticipants(clubs, prevWinners)
  const scBuilt = scPair
    ? buildSingleLegTies('br_supercopa', 'final', 'Final Supercopa do Brasil (Tempat Netral)', 2, [scPair], clubs, {
        isNeutralVenue: true,
      })
    : { ties: [], fixtures: [] }

  const supercopa: BrazilianCupCompetitionState = {
    ties: scBuilt.ties,
    championClubId: null,
    runnerUpClubId: null,
    currentRoundKey: 'final',
  }

  // 2. Copa do Brasil (all 60 senior clubs: Série A, Série B, Série C)
  const seniorClubs = clubs.filter(
    (c) => c.league === 'br_serie_a' || c.league === 'br_serie_b' || c.league === 'br_serie_c'
  )
  // Top 4 Série A get bye to Round of 32; remaining 56 play 28 single-leg ties in Round 1
  const sortedTopFirst = [...seniorClubs].sort((a, b) => getBrRankScore(a) - getBrRankScore(b))
  const byeIds = sortedTopFirst.slice(0, 4).map((c) => c.id)
  const byeSet = new Set(byeIds)
  const r1Pool = shuffle(seniorClubs.filter((c) => !byeSet.has(c.id)))
  const r1Pairs: Array<[string, string]> = []
  for (let i = 0; i + 1 < r1Pool.length; i += 2) {
    r1Pairs.push([r1Pool[i]!.id, r1Pool[i + 1]!.id])
  }

  const r1Built = buildSingleLegTies('br_copa_do_brasil', 'round_1', 'Babak Pertama (1 Leg)', 5, r1Pairs, clubs, {
    lowerRankHome: true,
  })
  const byeTies: BrazilianCupTie[] = byeIds.map((cid) => ({
    id: `tie_br_copa_bye_${cid}`,
    cupKey: 'br_copa_do_brasil',
    roundKey: 'round_1',
    roundLabel: 'Babak Pertama (Bye ke 32 Besar)',
    week: 5,
    isMidweek: true,
    homeClubId: cid,
    awayClubId: cid,
    winnerClubId: cid,
    isBye: true,
    homeReason: 'Bye Top 4 Série A langsung ke 32 Besar',
  }))

  const copaDoBrasil: BrazilianCupCompetitionState = {
    ties: [...r1Built.ties, ...byeTies],
    championClubId: null,
    runnerUpClubId: null,
    currentRoundKey: 'round_1',
  }

  return {
    brazilianCups: { copaDoBrasil, supercopa },
    fixtures: [...scBuilt.fixtures, ...r1Built.fixtures],
  }
}

export function advanceBrazilianCupsIfNeeded(
  brazilianCups: BrazilianCupsState,
  fixtures: MatchFixture[],
  clubs: Club[]
): MatchFixture[] {
  const newFixtures: MatchFixture[] = []
  const fixMap = new Map(fixtures.map((f) => [f.id, f]))

  const resolveTieWinner = (tie: BrazilianCupTie): boolean => {
    if (tie.winnerClubId) return true
    if (tie.isBye) {
      tie.winnerClubId = tie.homeClubId
      return true
    }
    if (!tie.isTwoLegged && tie.fixtureId) {
      const f = fixMap.get(tie.fixtureId)
      if (!f || !f.played) return false
      if (f.homeGoals !== undefined && f.awayGoals !== undefined) {
        if (f.homeGoals > f.awayGoals) {
          tie.winnerClubId = f.homeClubId
          tie.loserClubId = f.awayClubId
        } else if (f.awayGoals > f.homeGoals) {
          tie.winnerClubId = f.awayClubId
          tie.loserClubId = f.homeClubId
        } else if (f.homePenalties !== undefined && f.awayPenalties !== undefined) {
          tie.winnerClubId = f.homePenalties >= f.awayPenalties ? f.homeClubId : f.awayClubId
          tie.loserClubId = tie.winnerClubId === f.homeClubId ? f.awayClubId : f.homeClubId
        } else {
          tie.winnerClubId = f.homeClubId
          tie.loserClubId = f.awayClubId
        }
        return true
      }
      return false
    }
    if (tie.isTwoLegged && tie.leg1FixtureId && tie.leg2FixtureId) {
      const f1 = fixMap.get(tie.leg1FixtureId)
      const f2 = fixMap.get(tie.leg2FixtureId)
      if (!f1?.played || !f2?.played) return false
      const aggA = (f1.homeGoals ?? 0) + (f2.awayGoals ?? 0)
      const aggB = (f1.awayGoals ?? 0) + (f2.homeGoals ?? 0)
      if (aggA > aggB) {
        tie.winnerClubId = tie.homeClubId
        tie.loserClubId = tie.awayClubId
      } else if (aggB > aggA) {
        tie.winnerClubId = tie.awayClubId
        tie.loserClubId = tie.homeClubId
      } else if (f2.homePenalties !== undefined && f2.awayPenalties !== undefined) {
        tie.winnerClubId = f2.awayPenalties >= f2.homePenalties ? tie.homeClubId : tie.awayClubId
        tie.loserClubId = tie.winnerClubId === tie.homeClubId ? tie.awayClubId : tie.homeClubId
      } else {
        tie.winnerClubId = tie.homeClubId
        tie.loserClubId = tie.awayClubId
      }
      return true
    }
    return false
  }

  // 1. Supercopa do Brasil
  const sc = brazilianCups.supercopa
  const scTies = sc.ties.filter((t) => t.roundKey === sc.currentRoundKey)
  if (scTies.length > 0 && scTies.every(resolveTieWinner) && !sc.championClubId) {
    const fin = scTies[0]
    if (fin?.winnerClubId) {
      sc.championClubId = fin.winnerClubId
      sc.runnerUpClubId = fin.loserClubId ?? null
    }
  }

  // 2. Copa do Brasil
  const cdb = brazilianCups.copaDoBrasil
  const curTies = cdb.ties.filter((t) => t.roundKey === cdb.currentRoundKey)
  if (curTies.length > 0 && curTies.every(resolveTieWinner)) {
    const winners = curTies.map((t) => t.winnerClubId!).filter(Boolean)

    if (cdb.currentRoundKey === 'round_1') {
      const pool = shuffle(winners)
      const pairs: Array<[string, string]> = []
      for (let i = 0; i + 1 < pool.length; i += 2) {
        pairs.push([pool[i]!, pool[i + 1]!])
      }
      const built = buildTwoLegTies('br_copa_do_brasil', 'round_of_32', 'Babak 32 Besar (2 Leg)', 9, 11, pairs)
      cdb.ties.push(...built.ties)
      cdb.currentRoundKey = 'round_of_32'
      newFixtures.push(...built.fixtures)
    } else if (cdb.currentRoundKey === 'round_of_32') {
      const pool = shuffle(winners)
      const pairs: Array<[string, string]> = []
      for (let i = 0; i + 1 < pool.length; i += 2) {
        pairs.push([pool[i]!, pool[i + 1]!])
      }
      const built = buildTwoLegTies('br_copa_do_brasil', 'round_of_16', 'Babak 16 Besar (2 Leg)', 15, 17, pairs)
      cdb.ties.push(...built.ties)
      cdb.currentRoundKey = 'round_of_16'
      newFixtures.push(...built.fixtures)
    } else if (cdb.currentRoundKey === 'round_of_16') {
      const pool = shuffle(winners)
      const pairs: Array<[string, string]> = []
      for (let i = 0; i + 1 < pool.length; i += 2) {
        pairs.push([pool[i]!, pool[i + 1]!])
      }
      const built = buildTwoLegTies('br_copa_do_brasil', 'quarter_final', 'Perempat Final (2 Leg)', 21, 23, pairs)
      cdb.ties.push(...built.ties)
      cdb.currentRoundKey = 'quarter_final'
      newFixtures.push(...built.fixtures)
    } else if (cdb.currentRoundKey === 'quarter_final') {
      const pool = shuffle(winners)
      const pairs: Array<[string, string]> = []
      for (let i = 0; i + 1 < pool.length; i += 2) {
        pairs.push([pool[i]!, pool[i + 1]!])
      }
      const built = buildTwoLegTies('br_copa_do_brasil', 'semi_final', 'Semifinal (2 Leg)', 27, 29, pairs)
      cdb.ties.push(...built.ties)
      cdb.currentRoundKey = 'semi_final'
      newFixtures.push(...built.fixtures)
    } else if (cdb.currentRoundKey === 'semi_final' && winners.length === 2) {
      const built = buildSingleLegTies(
        'br_copa_do_brasil',
        'final',
        'Final Copa do Brasil (Tempat Netral)',
        34,
        [[winners[0]!, winners[1]!]],
        clubs,
        { isNeutralVenue: true }
      )
      cdb.ties.push(...built.ties)
      cdb.currentRoundKey = 'final'
      newFixtures.push(...built.fixtures)
    } else if (cdb.currentRoundKey === 'final' && !cdb.championClubId) {
      const fin = curTies[0]
      if (fin?.winnerClubId) {
        cdb.championClubId = fin.winnerClubId
        cdb.runnerUpClubId = fin.loserClubId ?? null
      }
    }
  }

  return newFixtures
}
