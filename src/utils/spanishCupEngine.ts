import type {
  Club,
  MatchFixture,
  SpanishCupCompetitionState,
  SpanishCupsState,
  SpanishCupTie,
} from '../types/game'

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j]!, copy[i]!]
  }
  return copy
}

export const ES_TIER_ORDER: Record<string, number> = {
  es_laliga: 1,
  es_laliga2: 2,
  es_primera_fed_g1: 3,
  es_primera_fed_g2: 3,
}

function getEsRankScore(club: Club): number {
  const tier = ES_TIER_ORDER[club.league] ?? 4
  const prevRank = club.clubHistory?.[0]?.rank ?? 12
  return tier * 100 + prevRank * 2 - club.reputation * 0.05
}

export const SUPERCOPA_ROUNDS = [
  { key: 'semi_final', label: 'Semi Final (Tempat Netral)', week: 22 },
  { key: 'final', label: 'Final Supercopa de España (Tempat Netral)', week: 23 },
] as const

export const COPA_DEL_REY_ROUNDS = [
  { key: 'round_1', label: 'Putaran 1 (Kualifikasi)', week: 7, isTwoLegged: false },
  { key: 'round_2', label: 'Putaran 2 (56 Besar)', week: 12, isTwoLegged: false },
  { key: 'round_of_32', label: 'Babak 32 Besar (+4 Supercopa)', week: 17, isTwoLegged: false },
  { key: 'round_of_16', label: 'Babak 16 Besar', week: 24, isTwoLegged: false },
  { key: 'quarter_final', label: 'Perempat Final', week: 28, isTwoLegged: false },
  { key: 'semi_final', label: 'Semi Final (2 Leg)', week: 32, isTwoLegged: true },
  { key: 'final', label: 'Final Copa del Rey (Tempat Netral)', week: 39, isTwoLegged: false },
] as const

function buildSingleLegTies(
  cupKey: 'es_supercopa' | 'es_copa_del_rey',
  roundKey: string,
  roundLabel: string,
  week: number,
  pairs: Array<[string, string]>,
  clubs: Club[],
  options?: { lowerRankHome?: boolean; isNeutralVenue?: boolean; homeReason?: string; matchDate?: string }
): { ties: SpanishCupTie[]; fixtures: MatchFixture[] } {
  const clubMap = new Map(clubs.map((c) => [c.id, c]))
  const ties: SpanishCupTie[] = []
  const fixtures: MatchFixture[] = []
  const cupTitle = cupKey === 'es_supercopa' ? 'Supercopa de España' : 'Copa del Rey'

  pairs.forEach(([aId, bId], idx) => {
    const ca = clubMap.get(aId)
    const cb = clubMap.get(bId)
    let homeId = aId
    let awayId = bId
    let reason = options?.homeReason

    if (options?.lowerRankHome && ca && cb) {
      if (getEsRankScore(cb) > getEsRankScore(ca)) {
        homeId = bId
        awayId = aId
      }
      const hClub = clubMap.get(homeId)
      const aClub = clubMap.get(awayId)
      if (hClub && aClub) {
        reason =
          (ES_TIER_ORDER[hClub.league] ?? 4) !== (ES_TIER_ORDER[aClub.league] ?? 4)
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
      matchDate: options?.matchDate,
      homeClubId: homeId,
      awayClubId: awayId,
      played: false,
    })
  })

  return { ties, fixtures }
}

function buildTwoLegTies(
  cupKey: 'es_copa_del_rey',
  roundKey: string,
  roundLabel: string,
  week1: number,
  week2: number,
  pairs: Array<[string, string]>
): { ties: SpanishCupTie[]; fixtures: MatchFixture[] } {
  const ties: SpanishCupTie[] = []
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
        roundName: `Copa del Rey • ${roundLabel} (Leg 1)`,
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
        roundName: `Copa del Rey • ${roundLabel} (Leg 2)`,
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

export function selectSupercopaParticipants(
  clubs: Club[],
  prevWinners?: {
    laLigaChampionId?: string | null
    laLigaRunnerUpId?: string | null
    copaChampionId?: string | null
    copaRunnerUpId?: string | null
  }
): string[] {
  const laLigaClubs = clubs
    .filter((c) => c.league === 'es_laliga')
    .sort((a, b) => {
      const ra = a.clubHistory?.[0]?.rank ?? 99
      const rb = b.clubHistory?.[0]?.rank ?? 99
      if (ra !== rb) return ra - rb
      return b.reputation - a.reputation
    })

  const validIds = new Set(clubs.filter((c) => c.league.startsWith('es_') && !c.isReserveTeam).map((c) => c.id))
  const chosen: string[] = []
  const addUnique = (id?: string | null) => {
    if (id && validIds.has(id) && !chosen.includes(id)) chosen.push(id)
  }

  addUnique(prevWinners?.laLigaChampionId)
  addUnique(prevWinners?.laLigaRunnerUpId)
  addUnique(prevWinners?.copaChampionId)
  addUnique(prevWinners?.copaRunnerUpId)

  for (const c of laLigaClubs) {
    if (chosen.length >= 4) break
    addUnique(c.id)
  }

  return chosen.slice(0, 4)
}

export function initializeSpanishCups(
  clubs: Club[],
  seasonStartYear = 2026,
  prevWinners?: {
    laLigaChampionId?: string | null
    laLigaRunnerUpId?: string | null
    copaChampionId?: string | null
    copaRunnerUpId?: string | null
  }
): {
  spanishCups: SpanishCupsState
  fixtures: MatchFixture[]
} {
  const supercopaIds = selectSupercopaParticipants(clubs, prevWinners)
  const scSfPairs: Array<[string, string]> =
    supercopaIds.length === 4
      ? [
          [supercopaIds[0]!, supercopaIds[3]!],
          [supercopaIds[2]!, supercopaIds[1]!],
        ]
      : []

  const scSf = buildSingleLegTies(
    'es_supercopa',
    'semi_final',
    'Semi Final (Tempat Netral)',
    22,
    scSfPairs,
    clubs,
    { isNeutralVenue: true, matchDate: `${seasonStartYear + 1}-01-08` }
  )

  const supercopa: SpanishCupCompetitionState = {
    ties: scSf.ties,
    championClubId: null,
    runnerUpClubId: null,
    currentRoundKey: 'semi_final',
  }

  // Copa del Rey: all Tier 1-3 Spanish clubs EXCEPT reserve/B-teams
  const eligibleClubs = clubs.filter(
    (c) => c.league.startsWith('es_') && !c.isReserveTeam
  )
  const supercopaSet = new Set(supercopaIds)
  const nonSupercopa = eligibleClubs.filter((c) => !supercopaSet.has(c.id))

  // Sort ascending by rank score (highest rank score = lowest tier/reputation)
  const sortedLowestFirst = [...nonSupercopa].sort((a, b) => getEsRankScore(b) - getEsRankScore(a))

  // Need to reduce nonSupercopa (68 clubs) down to 56 clubs in Round 1 so Round 2 has 28 ties -> 28 winners (+ 4 Supercopa = 32)
  // Round 1: 24 lowest clubs play 12 ties -> 12 winners + 44 bye clubs = 56 clubs for Round 2
  const r1Count = Math.max(0, (nonSupercopa.length - 56) * 2)
  const r1Pool = shuffle(sortedLowestFirst.slice(0, r1Count))
  const r1Pairs: Array<[string, string]> = []
  for (let i = 0; i + 1 < r1Pool.length; i += 2) {
    r1Pairs.push([r1Pool[i]!.id, r1Pool[i + 1]!.id])
  }

  const cdrR1 = buildSingleLegTies(
    'es_copa_del_rey',
    'round_1',
    'Putaran 1 (Kualifikasi)',
    7,
    r1Pairs,
    clubs,
    { lowerRankHome: true }
  )

  const copaDelRey: SpanishCupCompetitionState = {
    ties: cdrR1.ties,
    championClubId: null,
    runnerUpClubId: null,
    currentRoundKey: 'round_1',
  }

  return {
    spanishCups: { supercopa, copaDelRey },
    fixtures: [...scSf.fixtures, ...cdrR1.fixtures],
  }
}

export function advanceSpanishCupsIfNeeded(
  spanishCups: SpanishCupsState,
  fixtures: MatchFixture[],
  clubs: Club[],
  seasonStartYear = 2026,
  supercopaIdsOverride?: string[]
): MatchFixture[] {
  const newFixtures: MatchFixture[] = []
  const fixMap = new Map(fixtures.map((f) => [f.id, f]))

  const resolveTieWinner = (tie: SpanishCupTie): boolean => {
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
        // In leg 2, f2.homeClubId is tie.awayClubId, f2.awayClubId is tie.homeClubId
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

  // 1. Advance Supercopa de España
  const sc = spanishCups.supercopa
  const scRoundTies = sc.ties.filter((t) => t.roundKey === sc.currentRoundKey)
  if (scRoundTies.length > 0 && scRoundTies.every(resolveTieWinner)) {
    if (sc.currentRoundKey === 'semi_final') {
      const winners = scRoundTies.map((t) => t.winnerClubId!).filter(Boolean)
      if (winners.length === 2) {
        const built = buildSingleLegTies(
          'es_supercopa',
          'final',
          'Final Supercopa de España (Tempat Netral)',
          23,
          [[winners[0]!, winners[1]!]],
          clubs,
          { isNeutralVenue: true, matchDate: `${seasonStartYear + 1}-01-12` }
        )
        sc.ties.push(...built.ties)
        sc.currentRoundKey = 'final'
        newFixtures.push(...built.fixtures)
      }
    } else if (sc.currentRoundKey === 'final' && !sc.championClubId) {
      const finalTie = scRoundTies[0]
      if (finalTie?.winnerClubId) {
        sc.championClubId = finalTie.winnerClubId
        sc.runnerUpClubId = finalTie.loserClubId ?? null
      }
    }
  }

  // 2. Advance Copa del Rey
  const cdr = spanishCups.copaDelRey
  const cdrRoundTies = cdr.ties.filter((t) => t.roundKey === cdr.currentRoundKey)
  if (cdrRoundTies.length > 0 && cdrRoundTies.every(resolveTieWinner)) {
    const winners = cdrRoundTies.map((t) => t.winnerClubId!).filter(Boolean)
    const supercopaParticipants =
      supercopaIdsOverride && supercopaIdsOverride.length === 4
        ? supercopaIdsOverride
        : Array.from(new Set(sc.ties.filter((t) => t.roundKey === 'semi_final').flatMap((t) => [t.homeClubId, t.awayClubId])))

    if (cdr.currentRoundKey === 'round_1') {
      const eligibleClubs = clubs.filter((c) => c.league.startsWith('es_') && !c.isReserveTeam)
      const scSet = new Set(supercopaParticipants)
      const r1Participants = new Set(cdrRoundTies.flatMap((t) => [t.homeClubId, t.awayClubId]))
      const byeClubs = eligibleClubs
        .filter((c) => !scSet.has(c.id) && !r1Participants.has(c.id))
        .map((c) => c.id)
      const r2Pool = shuffle([...winners, ...byeClubs])
      const pairs: Array<[string, string]> = []
      for (let i = 0; i + 1 < r2Pool.length; i += 2) {
        pairs.push([r2Pool[i]!, r2Pool[i + 1]!])
      }
      const built = buildSingleLegTies('es_copa_del_rey', 'round_2', 'Putaran 2 (56 Besar)', 12, pairs, clubs, {
        lowerRankHome: true,
      })
      cdr.ties.push(...built.ties)
      cdr.currentRoundKey = 'round_2'
      newFixtures.push(...built.fixtures)
    } else if (cdr.currentRoundKey === 'round_2') {
      const r32Pool = shuffle([...winners, ...supercopaParticipants])
      const pairs: Array<[string, string]> = []
      for (let i = 0; i + 1 < r32Pool.length; i += 2) {
        pairs.push([r32Pool[i]!, r32Pool[i + 1]!])
      }
      const built = buildSingleLegTies(
        'es_copa_del_rey',
        'round_of_32',
        'Babak 32 Besar (+4 Supercopa)',
        17,
        pairs,
        clubs,
        { lowerRankHome: true }
      )
      cdr.ties.push(...built.ties)
      cdr.currentRoundKey = 'round_of_32'
      newFixtures.push(...built.fixtures)
    } else if (cdr.currentRoundKey === 'round_of_32') {
      const pool = shuffle(winners)
      const pairs: Array<[string, string]> = []
      for (let i = 0; i + 1 < pool.length; i += 2) {
        pairs.push([pool[i]!, pool[i + 1]!])
      }
      const built = buildSingleLegTies('es_copa_del_rey', 'round_of_16', 'Babak 16 Besar', 24, pairs, clubs, {
        lowerRankHome: true,
      })
      cdr.ties.push(...built.ties)
      cdr.currentRoundKey = 'round_of_16'
      newFixtures.push(...built.fixtures)
    } else if (cdr.currentRoundKey === 'round_of_16') {
      const pool = shuffle(winners)
      const pairs: Array<[string, string]> = []
      for (let i = 0; i + 1 < pool.length; i += 2) {
        pairs.push([pool[i]!, pool[i + 1]!])
      }
      const built = buildSingleLegTies('es_copa_del_rey', 'quarter_final', 'Perempat Final', 28, pairs, clubs, {
        lowerRankHome: true,
      })
      cdr.ties.push(...built.ties)
      cdr.currentRoundKey = 'quarter_final'
      newFixtures.push(...built.fixtures)
    } else if (cdr.currentRoundKey === 'quarter_final') {
      const pool = shuffle(winners)
      const pairs: Array<[string, string]> = []
      for (let i = 0; i + 1 < pool.length; i += 2) {
        pairs.push([pool[i]!, pool[i + 1]!])
      }
      const built = buildTwoLegTies('es_copa_del_rey', 'semi_final', 'Semi Final (2 Leg)', 32, 34, pairs)
      cdr.ties.push(...built.ties)
      cdr.currentRoundKey = 'semi_final'
      newFixtures.push(...built.fixtures)
    } else if (cdr.currentRoundKey === 'semi_final' && winners.length === 2) {
      const built = buildSingleLegTies(
        'es_copa_del_rey',
        'final',
        'Final Copa del Rey (Tempat Netral)',
        39,
        [[winners[0]!, winners[1]!]],
        clubs,
        { isNeutralVenue: true }
      )
      cdr.ties.push(...built.ties)
      cdr.currentRoundKey = 'final'
      newFixtures.push(...built.fixtures)
    } else if (cdr.currentRoundKey === 'final' && !cdr.championClubId) {
      const finalTie = cdrRoundTies[0]
      if (finalTie?.winnerClubId) {
        cdr.championClubId = finalTie.winnerClubId
        cdr.runnerUpClubId = finalTie.loserClubId ?? null
      }
    }
  }

  return newFixtures
}
