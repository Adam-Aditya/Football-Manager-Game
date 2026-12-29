import type { Club, MatchFixture } from '../types/game'

export interface KoreanCupTie {
  id: string
  cupKey: 'kr_korea_cup' | 'kr_super_cup'
  roundKey: string
  roundLabel: string
  week: number
  isMidweek: boolean
  isTwoLegged?: boolean
  isNeutralVenue?: boolean
  homeClubId: string
  awayClubId: string
  fixtureId?: string
  leg1FixtureId?: string
  leg2FixtureId?: string
  winnerClubId?: string
  loserClubId?: string
}

export interface KoreanCupCompetitionState {
  ties: KoreanCupTie[]
  championClubId: string | null
  runnerUpClubId: string | null
  currentRoundKey: string
  k2Ids?: string[]
  k1NonAfcIds?: string[]
  k1AfcIds?: string[]
}

export interface KoreanCupsState {
  koreaCup: KoreanCupCompetitionState
  superCup: KoreanCupCompetitionState
}

const KOREA_CUP_META: Record<string, { label: string; week: number; leg2Week?: number }> = {
  r1: { label: 'Putaran 1 (K3 & K4)', week: 5 },
  r2: { label: 'Putaran 2 (+K League 2)', week: 9 },
  r3: { label: 'Putaran 3 (+K League 1)', week: 14 },
  r16: { label: '16 Besar (+Tim AFC)', week: 19 },
  qf: { label: 'Perempat Final', week: 25 },
  sf: { label: 'Semifinal (2 Leg)', week: 30, leg2Week: 32 },
  final: { label: 'Final Korea Cup (Seoul WC Stadium)', week: 36 },
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j]!, copy[i]!]
  }
  return copy
}

function pickHomeAway(a: Club, b: Club): { home: Club; away: Club } {
  const rank = (l: string) =>
    l === 'kr_k_league_1' ? 1 : l === 'kr_k_league_2' ? 2 : l === 'kr_k3_league' ? 3 : 4
  const ra = rank(a.league)
  const rb = rank(b.league)
  if (ra > rb) return { home: a, away: b }
  if (rb > ra) return { home: b, away: a }
  return Math.random() < 0.5 ? { home: a, away: b } : { home: b, away: a }
}

export function generateKoreanCups(
  clubs: Club[],
  prevK1ChampId?: string,
  prevKoreaCupChampId?: string,
  prevK1RunnerUpId?: string
): { cups: KoreanCupsState; fixtures: MatchFixture[] } {
  const k1Clubs = clubs.filter((c) => c.league === 'kr_k_league_1' && !c.isReserveTeam)
  const k2Clubs = clubs.filter((c) => c.league === 'kr_k_league_2' && !c.isReserveTeam)
  const lowerNonReserve = clubs.filter(
    (c) => (c.league === 'kr_k3_league' || c.league === 'kr_k4_league') && !c.isReserveTeam
  )

  const k1Afc = k1Clubs
    .filter((c) => c.id !== 'kr-gimcheon' && c.hasEuropeanQualification)
    .slice(0, 6)
  const k1AfcSet = new Set(k1Afc.map((c) => c.id))
  // Pad to 6 if fewer than 6 flagged
  for (const c of k1Clubs) {
    if (k1AfcSet.size >= 6) break
    if (c.id !== 'kr-gimcheon' && !k1AfcSet.has(c.id)) k1AfcSet.add(c.id)
  }
  const k1NonAfcIds = k1Clubs.filter((c) => !k1AfcSet.has(c.id)).map((c) => c.id)

  const scHome = prevK1ChampId && clubs.some((c) => c.id === prevK1ChampId) ? prevK1ChampId : 'kr-ulsan'
  let scAway = prevKoreaCupChampId && clubs.some((c) => c.id === prevKoreaCupChampId) ? prevKoreaCupChampId : 'kr-pohang'
  if (scAway === scHome) {
    scAway =
      prevK1RunnerUpId && prevK1RunnerUpId !== scHome && clubs.some((c) => c.id === prevK1RunnerUpId)
        ? prevK1RunnerUpId
        : scHome === 'kr-ulsan'
          ? 'kr-pohang'
          : 'kr-ulsan'
  }

  const scFixId = `kr_sc_${scHome}_${scAway}`
  const scTie: KoreanCupTie = {
    id: scFixId,
    cupKey: 'kr_super_cup',
    roundKey: 'final',
    roundLabel: 'Korean Super Cup',
    week: 1,
    isMidweek: true,
    isNeutralVenue: true,
    homeClubId: scHome,
    awayClubId: scAway,
    fixtureId: scFixId,
  }
  const scFix: MatchFixture = {
    id: scFixId,
    competition: 'kr_super_cup',
    roundName: 'Korean Super Cup',
    matchday: 1,
    week: 1,
    isMidweek: true,
    homeClubId: scHome,
    awayClubId: scAway,
    played: false,
  }

  const r1Pool = shuffle(lowerNonReserve)
  const r1Ties: KoreanCupTie[] = []
  const r1Fixtures: MatchFixture[] = []
  for (let i = 0; i + 1 < r1Pool.length; i += 2) {
    const { home, away } = pickHomeAway(r1Pool[i]!, r1Pool[i + 1]!)
    const fid = `kr_cup_r1_${i / 2}_${home.id}_${away.id}`
    r1Ties.push({
      id: fid,
      cupKey: 'kr_korea_cup',
      roundKey: 'r1',
      roundLabel: KOREA_CUP_META.r1!.label,
      week: KOREA_CUP_META.r1!.week,
      isMidweek: true,
      homeClubId: home.id,
      awayClubId: away.id,
      fixtureId: fid,
    })
    r1Fixtures.push({
      id: fid,
      competition: 'kr_korea_cup',
      roundName: KOREA_CUP_META.r1!.label,
      matchday: 1,
      week: KOREA_CUP_META.r1!.week,
      isMidweek: true,
      homeClubId: home.id,
      awayClubId: away.id,
      played: false,
    })
  }

  return {
    cups: {
      koreaCup: {
        ties: r1Ties,
        championClubId: null,
        runnerUpClubId: null,
        currentRoundKey: 'r1',
        k2Ids: k2Clubs.map((c) => c.id),
        k1NonAfcIds,
        k1AfcIds: [...k1AfcSet],
      },
      superCup: {
        ties: [scTie],
        championClubId: null,
        runnerUpClubId: null,
        currentRoundKey: 'final',
      },
    },
    fixtures: [scFix, ...r1Fixtures],
  }
}

export function advanceKoreaCupRound(
  cup: KoreanCupCompetitionState,
  allClubs: Club[],
  fixtures: MatchFixture[]
): MatchFixture[] {
  if (cup.currentRoundKey === 'done') return []
  const currentTies = cup.ties.filter((t) => t.roundKey === cup.currentRoundKey)
  if (currentTies.length === 0) return []

  const fixMap = new Map(fixtures.map((f) => [f.id, f]))
  for (const tie of currentTies) {
    if (!tie.winnerClubId) {
      if (tie.isTwoLegged && tie.leg1FixtureId && tie.leg2FixtureId) {
        const l1 = fixMap.get(tie.leg1FixtureId)
        const l2 = fixMap.get(tie.leg2FixtureId)
        if (!l1?.played || !l2?.played) return []
        const aggHome = (l1.homeGoals ?? 0) + (l2.awayGoals ?? 0)
        const aggAway = (l1.awayGoals ?? 0) + (l2.homeGoals ?? 0)
        const winner =
          aggHome > aggAway
            ? tie.homeClubId
            : aggAway > aggHome
              ? tie.awayClubId
              : (l2.winnerClubId ?? tie.homeClubId)
        tie.winnerClubId = winner
        tie.loserClubId = winner === tie.homeClubId ? tie.awayClubId : tie.homeClubId
      } else if (tie.fixtureId) {
        const fx = fixMap.get(tie.fixtureId)
        if (!fx?.played) return []
        tie.winnerClubId = fx.winnerClubId ?? fx.homeClubId
        tie.loserClubId = tie.winnerClubId === tie.homeClubId ? tie.awayClubId : tie.homeClubId
      }
    }
    if (!tie.winnerClubId) return []
  }

  if (cup.currentRoundKey === 'final') {
    const fin = currentTies[0]
    if (fin?.winnerClubId) {
      cup.championClubId = fin.winnerClubId
      cup.runnerUpClubId = fin.loserClubId ?? null
      cup.currentRoundKey = 'done'
    }
    return []
  }

  const clubMap = new Map(allClubs.map((c) => [c.id, c]))
  const winners = currentTies.map((t) => t.winnerClubId!).filter(Boolean)
  let nextRoundKey = ''
  let nextPoolIds: string[] = []

  if (cup.currentRoundKey === 'r1') {
    nextRoundKey = 'r2'
    nextPoolIds = [...winners, ...(cup.k2Ids ?? [])]
  } else if (cup.currentRoundKey === 'r2') {
    nextRoundKey = 'r3'
    nextPoolIds = [...winners, ...(cup.k1NonAfcIds ?? [])]
  } else if (cup.currentRoundKey === 'r3') {
    nextRoundKey = 'r16'
    nextPoolIds = [...winners, ...(cup.k1AfcIds ?? [])]
  } else if (cup.currentRoundKey === 'r16') {
    nextRoundKey = 'qf'
    nextPoolIds = winners
  } else if (cup.currentRoundKey === 'qf') {
    nextRoundKey = 'sf'
    nextPoolIds = winners
  } else if (cup.currentRoundKey === 'sf') {
    nextRoundKey = 'final'
    nextPoolIds = winners
  }

  if (!nextRoundKey || nextPoolIds.length < 2) return []

  const meta = KOREA_CUP_META[nextRoundKey]!
  const shuffled = shuffle(nextPoolIds)
  const newFixtures: MatchFixture[] = []

  for (let i = 0; i + 1 < shuffled.length; i += 2) {
    const a = clubMap.get(shuffled[i]!)
    const b = clubMap.get(shuffled[i + 1]!)
    if (!a || !b) continue
    const { home, away } = nextRoundKey === 'final' ? { home: a, away: b } : pickHomeAway(a, b)

    if (nextRoundKey === 'sf' && meta.leg2Week) {
      const l1Id = `kr_cup_sf_${i / 2}_leg1_${home.id}_${away.id}`
      const l2Id = `kr_cup_sf_${i / 2}_leg2_${away.id}_${home.id}`
      cup.ties.push({
        id: `kr_cup_sf_${i / 2}`,
        cupKey: 'kr_korea_cup',
        roundKey: 'sf',
        roundLabel: meta.label,
        week: meta.week,
        isMidweek: true,
        isTwoLegged: true,
        homeClubId: home.id,
        awayClubId: away.id,
        leg1FixtureId: l1Id,
        leg2FixtureId: l2Id,
      })
      newFixtures.push(
        {
          id: l1Id,
          competition: 'kr_korea_cup',
          roundName: 'Semifinal Korea Cup (Leg 1)',
          matchday: 1,
          week: meta.week,
          isMidweek: true,
          homeClubId: home.id,
          awayClubId: away.id,
          played: false,
        },
        {
          id: l2Id,
          competition: 'kr_korea_cup',
          roundName: 'Semifinal Korea Cup (Leg 2)',
          matchday: 2,
          week: meta.leg2Week,
          isMidweek: true,
          homeClubId: away.id,
          awayClubId: home.id,
          played: false,
        }
      )
    } else {
      const fid = `kr_cup_${nextRoundKey}_${i / 2}_${home.id}_${away.id}`
      cup.ties.push({
        id: fid,
        cupKey: 'kr_korea_cup',
        roundKey: nextRoundKey,
        roundLabel: meta.label,
        week: meta.week,
        isMidweek: nextRoundKey !== 'final',
        isNeutralVenue: nextRoundKey === 'final',
        homeClubId: home.id,
        awayClubId: away.id,
        fixtureId: fid,
      })
      newFixtures.push({
        id: fid,
        competition: 'kr_korea_cup',
        roundName: meta.label,
        matchday: 1,
        week: meta.week,
        isMidweek: nextRoundKey !== 'final',
        homeClubId: home.id,
        awayClubId: away.id,
        played: false,
      })
    }
  }

  cup.currentRoundKey = nextRoundKey
  return newFixtures
}
