import type {
  Club,
  FrenchCupCompetitionState,
  FrenchCupsState,
  FrenchCupTie,
  FrenchPlayoffBracket,
  FrenchU19Group,
  FrenchU19GroupKey,
  FrenchU19State,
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

function getFrenchTierRank(club?: Club): number {
  if (!club) return 4
  if (club.league === 'fr_ligue_1') return 1
  if (club.league === 'fr_ligue_2') return 2
  if (club.league === 'fr_ligue_3') return 3
  return 4
}

function pickHomeAway(a: Club, b: Club): { home: Club; away: Club } {
  const tA = getFrenchTierRank(a)
  const tB = getFrenchTierRank(b)
  if (tA > tB) return { home: a, away: b }
  if (tB > tA) return { home: b, away: a }
  return Math.random() < 0.5 ? { home: a, away: b } : { home: b, away: a }
}

const COUPE_ROUND_META: Record<string, { label: string; week: number; next: string }> = {
  qual: { label: 'Coupe de France — Babak Kualifikasi', week: 3, next: 'r128' },
  r128: { label: 'Coupe de France — Babak 128 Besar', week: 6, next: 'r64' },
  r64: { label: 'Coupe de France — Babak 64 Besar (32es de finale)', week: 10, next: 'r32' },
  r32: { label: 'Coupe de France — Babak 32 Besar (16es de finale)', week: 15, next: 'r16' },
  r16: { label: 'Coupe de France — Babak 16 Besar (8es de finale)', week: 20, next: 'qf' },
  qf: { label: 'Coupe de France — Perempat Final', week: 26, next: 'sf' },
  sf: { label: 'Coupe de France — Semifinal', week: 32, next: 'final' },
  final: { label: 'Coupe de France — Final', week: 39, next: 'done' },
}

export function initializeFrenchCups(
  allFrenchSeniorClubs: Club[],
  lastWinners?: {
    ligue1ChampionId?: string | null
    ligue1RunnerUpId?: string | null
    coupeDeFranceChampionId?: string | null
  }
): { cups: FrenchCupsState; fixtures: MatchFixture[] } {
  const ligue1 = allFrenchSeniorClubs.filter((c) => c.league === 'fr_ligue_1')
  const sortedL1 = [...ligue1].sort((a, b) => b.reputation - a.reputation)

  const champId = lastWinners?.ligue1ChampionId ?? sortedL1[0]?.id ?? 'fr-psg'
  const runnerUpId = lastWinners?.ligue1RunnerUpId ?? sortedL1[1]?.id ?? 'fr-marseille'
  let coupeId = lastWinners?.coupeDeFranceChampionId ?? sortedL1[1]?.id ?? 'fr-marseille'
  if (coupeId === champId) {
    coupeId = runnerUpId === champId ? (sortedL1[2]?.id ?? 'fr-monaco') : runnerUpId
  }

  const tcFixId = `fr_tc_${champId}_${coupeId}`
  const tcTie: FrenchCupTie = {
    id: tcFixId,
    cupKey: 'fr_trophee_des_champions',
    roundKey: 'final',
    roundLabel: 'Trophée des Champions Final',
    week: 1,
    isMidweek: true,
    isNeutralVenue: true,
    homeClubId: champId,
    awayClubId: coupeId,
    fixtureId: tcFixId,
  }
  const tcFix: MatchFixture = {
    id: tcFixId,
    competition: 'fr_trophee_des_champions',
    roundName: 'Trophée des Champions Final',
    matchday: 1,
    week: 1,
    isMidweek: true,
    homeClubId: champId,
    awayClubId: coupeId,
    played: false,
  }

  // Coupe de France: excludes reserve teams (équipe réserve)
  // Tier 3 (Ligue 3, 18) + Tier 4 (National 1 non-reserve, 37) = 55 clubs start in 'qual'
  // 25 ties (50 play) + 5 byes -> 30 advance to 'r128' + 18 Ligue 2 = 48 clubs -> 24 ties -> 24 + 18 Ligue 1 = 42 clubs in 'r64'
  const qualPool = shuffle(
    allFrenchSeniorClubs.filter(
      (c) => (c.league === 'fr_ligue_3' || c.league === 'fr_national_1') && !c.isReserveTeam
    )
  )
  const qualByes = qualPool.slice(0, 5).map((c) => c.id)
  const qualPlay = qualPool.slice(5)
  const qualTies: FrenchCupTie[] = []
  const qualFixtures: MatchFixture[] = []

  for (let i = 0; i + 1 < qualPlay.length; i += 2) {
    const { home, away } = pickHomeAway(qualPlay[i]!, qualPlay[i + 1]!)
    const fid = `fr_cdf_qual_${i / 2}_${home.id}_${away.id}`
    qualTies.push({
      id: fid,
      cupKey: 'fr_coupe_de_france',
      roundKey: 'qual',
      roundLabel: COUPE_ROUND_META.qual!.label,
      week: COUPE_ROUND_META.qual!.week,
      isMidweek: true,
      homeClubId: home.id,
      awayClubId: away.id,
      fixtureId: fid,
    })
    qualFixtures.push({
      id: fid,
      competition: 'fr_coupe_de_france',
      roundName: COUPE_ROUND_META.qual!.label,
      matchday: 1,
      week: COUPE_ROUND_META.qual!.week,
      isMidweek: true,
      homeClubId: home.id,
      awayClubId: away.id,
      played: false,
    })
  }

  return {
    cups: {
      coupeDeFrance: {
        ties: qualTies,
        championClubId: null,
        runnerUpClubId: null,
        currentRoundKey: 'qual',
        byeClubIds: qualByes,
        remainingIds: [],
      },
      tropheeDesChampions: {
        ties: [tcTie],
        championClubId: null,
        runnerUpClubId: null,
        currentRoundKey: 'final',
      },
    },
    fixtures: [tcFix, ...qualFixtures],
  }
}

export function advanceCoupeDeFranceRound(
  cup: FrenchCupCompetitionState,
  allClubs: Club[],
  fixtures: MatchFixture[]
): MatchFixture[] {
  if (cup.currentRoundKey === 'done') return []
  const currentTies = cup.ties.filter((t) => t.roundKey === cup.currentRoundKey)
  if (currentTies.length === 0) return []

  const fixMap = new Map(fixtures.map((f) => [f.id, f]))
  for (const tie of currentTies) {
    const f = tie.fixtureId ? fixMap.get(tie.fixtureId) : undefined
    if (!f || !f.played) return []
    tie.winnerClubId =
      f.winnerClubId ??
      ((f.homeGoals ?? 0) >= (f.awayGoals ?? 0) ? f.homeClubId : f.awayClubId)
  }

  if (cup.currentRoundKey === 'final') {
    const finalTie = currentTies[0]
    if (finalTie?.winnerClubId) {
      cup.championClubId = finalTie.winnerClubId
      cup.runnerUpClubId =
        finalTie.winnerClubId === finalTie.homeClubId ? finalTie.awayClubId : finalTie.homeClubId
      cup.currentRoundKey = 'done'
    }
    return []
  }

  const nextKey = COUPE_ROUND_META[cup.currentRoundKey]?.next
  if (!nextKey || nextKey === 'done') return []
  const meta = COUPE_ROUND_META[nextKey]!
  const clubMap = new Map(allClubs.map((c) => [c.id, c]))

  const winners = currentTies.map((t) => t.winnerClubId!).filter(Boolean)
  const carryByes = cup.byeClubIds ?? []
  cup.byeClubIds = []

  let entrants: string[] = [...winners, ...carryByes]
  if (nextKey === 'r128') {
    const l2Ids = allClubs
      .filter((c) => c.league === 'fr_ligue_2' && !c.isReserveTeam)
      .map((c) => c.id)
    entrants = [...entrants, ...l2Ids]
  } else if (nextKey === 'r64') {
    const l1Ids = allClubs
      .filter((c) => c.league === 'fr_ligue_1' && !c.isReserveTeam)
      .map((c) => c.id)
    entrants = [...entrants, ...l1Ids]
  }

  const shuffled = shuffle(entrants.map((id) => clubMap.get(id)).filter((c): c is Club => Boolean(c)))
  let playList = shuffled
  if (nextKey === 'r64' && shuffled.length > 32) {
    // 42 clubs -> 10 ties (20 play) + 22 byes (prioritising Ligue 1 clubs) -> 32 clubs in r32
    const l1Clubs = shuffled.filter((c) => c.league === 'fr_ligue_1')
    const others = shuffled.filter((c) => c.league !== 'fr_ligue_1')
    const prioritizedByes = [...l1Clubs, ...others].slice(0, 22)
    const byeIdSet = new Set(prioritizedByes.map((c) => c.id))
    cup.byeClubIds = Array.from(byeIdSet)
    playList = shuffled.filter((c) => !byeIdSet.has(c.id))
  } else if (playList.length % 2 === 1) {
    const byeClub = playList.shift()!
    cup.byeClubIds = [byeClub.id]
  }

  const newFixes: MatchFixture[] = []
  for (let i = 0; i + 1 < playList.length; i += 2) {
    const { home, away } = pickHomeAway(playList[i]!, playList[i + 1]!)
    const fid = `fr_cdf_${nextKey}_${i / 2}_${home.id}_${away.id}`
    const isFinal = nextKey === 'final'
    cup.ties.push({
      id: fid,
      cupKey: 'fr_coupe_de_france',
      roundKey: nextKey,
      roundLabel: meta.label,
      week: meta.week,
      isMidweek: true,
      isNeutralVenue: isFinal,
      homeClubId: home.id,
      awayClubId: away.id,
      fixtureId: fid,
    })
    newFixes.push({
      id: fid,
      competition: 'fr_coupe_de_france',
      roundName: meta.label,
      matchday: 1,
      week: meta.week,
      isMidweek: true,
      homeClubId: home.id,
      awayClubId: away.id,
      played: false,
    })
  }
  cup.currentRoundKey = nextKey
  return newFixes
}

// ==================== LIGUE 2 PLAYOFF & BARRAGES 2 LEG ====================

export function getSortedStandingIds(rows: Record<string, LeagueStandingRow> | undefined): string[] {
  if (!rows) return []
  return Object.values(rows)
    .sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points
      const gdB = b.goalsFor - b.goalsAgainst
      const gdA = a.goalsFor - a.goalsAgainst
      if (gdB !== gdA) return gdB - gdA
      return b.goalsFor - a.goalsFor
    })
    .map((r) => r.clubId)
}

export function createFrenchPlayoffs(
  standings: Record<string, Record<string, LeagueStandingRow>>,
  seasonYear: number
): { bracket: FrenchPlayoffBracket; fixtures: MatchFixture[] } {
  const l1Order = getSortedStandingIds(standings.fr_ligue_1)
  const l2Order = getSortedStandingIds(standings.fr_ligue_2)
  const l3Order = getSortedStandingIds(standings.fr_ligue_3)

  const fixtures: MatchFixture[] = []
  const l2P4 = l2Order[3]
  const l2P5 = l2Order[4]
  const l2P16 = l2Order[15]
  const l3P3 = l3Order[2]

  const bracket: FrenchPlayoffBracket = {
    ligue2PrelimCreated: false,
    ligue2FinalCreated: false,
    barrage12Created: false,
    barrage23Created: false,
  }

  if (l2P4 && l2P5) {
    const fid = `fr_l2_po_prelim_${seasonYear}`
    bracket.ligue2PrelimCreated = true
    bracket.ligue2PrelimId = fid
    fixtures.push({
      id: fid,
      competition: 'fr_ligue_2_playoff',
      roundName: 'Play-off Ligue 2 (P4 vs P5)',
      matchday: 1,
      week: 36,
      isMidweek: true,
      homeClubId: l2P4,
      awayClubId: l2P5,
      played: false,
    })
  }

  if (l2P16 && l3P3 && l1Order.length >= 16) {
    const l1_16 = l1Order[15]
    void l1_16
    const b23Leg1 = `fr_barrage_23_leg1_${seasonYear}`
    const b23Leg2 = `fr_barrage_23_leg2_${seasonYear}`
    bracket.barrage23Created = true
    bracket.barrage23Leg1Id = b23Leg1
    bracket.barrage23Leg2Id = b23Leg2
    fixtures.push(
      {
        id: b23Leg1,
        competition: 'fr_barrage_2_3',
        roundName: 'Barrage Ligue 2 / Ligue 3 — Leg 1',
        matchday: 1,
        week: 37,
        isMidweek: true,
        homeClubId: l3P3,
        awayClubId: l2P16,
        played: false,
      },
      {
        id: b23Leg2,
        competition: 'fr_barrage_2_3',
        roundName: 'Barrage Ligue 2 / Ligue 3 — Leg 2',
        matchday: 2,
        week: 38,
        isMidweek: true,
        homeClubId: l2P16,
        awayClubId: l3P3,
        played: false,
      }
    )
  }

  return { bracket, fixtures }
}

export function advanceFrenchPlayoffs(
  bracket: FrenchPlayoffBracket,
  standings: Record<string, Record<string, LeagueStandingRow>>,
  fixtures: MatchFixture[],
  seasonYear: number
): MatchFixture[] {
  const fixMap = new Map(fixtures.map((f) => [f.id, f]))
  const created: MatchFixture[] = []

  // 1. Advance L2 Prelim -> L2 Playoff Final (P3 vs Prelim Winner)
  if (bracket.ligue2PrelimCreated && !bracket.ligue2FinalCreated && bracket.ligue2PrelimId) {
    const prelimFix = fixMap.get(bracket.ligue2PrelimId)
    if (prelimFix?.played) {
      const winner =
        prelimFix.winnerClubId ??
        ((prelimFix.homeGoals ?? 0) >= (prelimFix.awayGoals ?? 0)
          ? prelimFix.homeClubId
          : prelimFix.awayClubId)
      bracket.ligue2PrelimWinnerId = winner
      const l2Order = getSortedStandingIds(standings.fr_ligue_2)
      const l2P3 = l2Order[2]
      if (l2P3) {
        const fid = `fr_l2_po_final_${seasonYear}`
        bracket.ligue2FinalCreated = true
        bracket.ligue2FinalId = fid
        created.push({
          id: fid,
          competition: 'fr_ligue_2_playoff',
          roundName: 'Final Play-off Ligue 2 (P3 vs Pemenang Prelim)',
          matchday: 2,
          week: 37,
          isMidweek: true,
          homeClubId: l2P3,
          awayClubId: winner,
          played: false,
        })
      }
    }
  }

  // 2. Advance L2 Playoff Final -> Barrage Ligue 1 / Ligue 2 (2 Legs)
  if (bracket.ligue2FinalCreated && !bracket.barrage12Created && bracket.ligue2FinalId) {
    const finalFix = fixMap.get(bracket.ligue2FinalId)
    if (finalFix?.played) {
      const l2Winner =
        finalFix.winnerClubId ??
        ((finalFix.homeGoals ?? 0) >= (finalFix.awayGoals ?? 0)
          ? finalFix.homeClubId
          : finalFix.awayClubId)
      bracket.ligue2WinnerId = l2Winner
      const l1Order = getSortedStandingIds(standings.fr_ligue_1)
      const l1P16 = l1Order[15]
      if (l1P16) {
        const leg1 = `fr_barrage_12_leg1_${seasonYear}`
        const leg2 = `fr_barrage_12_leg2_${seasonYear}`
        bracket.barrage12Created = true
        bracket.barrage12Leg1Id = leg1
        bracket.barrage12Leg2Id = leg2
        created.push(
          {
            id: leg1,
            competition: 'fr_barrage_1_2',
            roundName: 'Barrage Ligue 1 / Ligue 2 — Leg 1',
            matchday: 1,
            week: 38,
            isMidweek: true,
            homeClubId: l2Winner,
            awayClubId: l1P16,
            played: false,
          },
          {
            id: leg2,
            competition: 'fr_barrage_1_2',
            roundName: 'Barrage Ligue 1 / Ligue 2 — Leg 2',
            matchday: 2,
            week: 39,
            isMidweek: true,
            homeClubId: l1P16,
            awayClubId: l2Winner,
            played: false,
          }
        )
      }
    }
  }

  // 3. Resolve Barrage 1/2 aggregate winner (no away goals rule; penalties if tied)
  if (bracket.barrage12Created && !bracket.barrage12WinnerId && bracket.barrage12Leg1Id && bracket.barrage12Leg2Id) {
    const f1 = fixMap.get(bracket.barrage12Leg1Id)
    const f2 = fixMap.get(bracket.barrage12Leg2Id)
    if (f1?.played && f2?.played) {
      const clubA = f1.homeClubId
      const clubB = f1.awayClubId
      const aggA = (f1.homeGoals ?? 0) + (f2.awayGoals ?? 0)
      const aggB = (f1.awayGoals ?? 0) + (f2.homeGoals ?? 0)
      if (aggA !== aggB) {
        bracket.barrage12WinnerId = aggA > aggB ? clubA : clubB
      } else {
        bracket.barrage12WinnerId =
          f2.winnerClubId ?? (Math.random() < 0.5 ? clubA : clubB)
      }
    }
  }

  // 4. Resolve Barrage 2/3 aggregate winner
  if (bracket.barrage23Created && !bracket.barrage23WinnerId && bracket.barrage23Leg1Id && bracket.barrage23Leg2Id) {
    const f1 = fixMap.get(bracket.barrage23Leg1Id)
    const f2 = fixMap.get(bracket.barrage23Leg2Id)
    if (f1?.played && f2?.played) {
      const clubA = f1.homeClubId
      const clubB = f1.awayClubId
      const aggA = (f1.homeGoals ?? 0) + (f2.awayGoals ?? 0)
      const aggB = (f1.awayGoals ?? 0) + (f2.homeGoals ?? 0)
      if (aggA !== aggB) {
        bracket.barrage23WinnerId = aggA > aggB ? clubA : clubB
      } else {
        bracket.barrage23WinnerId =
          f2.winnerClubId ?? (Math.random() < 0.5 ? clubA : clubB)
      }
    }
  }

  return created
}

// ==================== CHAMPIONNAT NATIONAL U19 ====================

export function initializeFrenchU19Groups(
  u19Teams: Club[]
): { state: FrenchU19State; fixtures: MatchFixture[] } {
  const groupKeys: Array<{ key: FrenchU19GroupKey; comp: 'fr_u19_a' | 'fr_u19_b' | 'fr_u19_c' | 'fr_u19_d' }> = [
    { key: 'Grup A', comp: 'fr_u19_a' },
    { key: 'Grup B', comp: 'fr_u19_b' },
    { key: 'Grup C', comp: 'fr_u19_c' },
    { key: 'Grup D', comp: 'fr_u19_d' },
  ]
  const groups: FrenchU19Group[] = []
  const fixtures: MatchFixture[] = []

  for (const g of groupKeys) {
    const clubIds = u19Teams.filter((t) => t.group === g.key).map((t) => t.id)
    groups.push({ groupKey: g.key, competition: g.comp, clubIds })
    fixtures.push(
      ...generateRoundRobinFixtures(
        clubIds,
        g.comp,
        `Championnat National U19 - ${g.key}`,
        2,
        true
      )
    )
  }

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

export function createFrenchU19KnockoutTies(
  state: FrenchU19State,
  standings: Record<string, Record<string, LeagueStandingRow>>,
  seasonYear: number
): MatchFixture[] {
  if (state.knockoutCreated) return []
  const topA = getSortedStandingIds(standings.fr_u19_a)
  const topB = getSortedStandingIds(standings.fr_u19_b)
  const topC = getSortedStandingIds(standings.fr_u19_c)
  const topD = getSortedStandingIds(standings.fr_u19_d)
  if (topA.length < 2 || topB.length < 2 || topC.length < 2 || topD.length < 2) return []

  const pairs: Array<[string, string]> = [
    [topA[0]!, topB[1]!],
    [topB[0]!, topA[1]!],
    [topC[0]!, topD[1]!],
    [topD[0]!, topC[1]!],
  ]

  state.knockoutCreated = true
  const newFixes: MatchFixture[] = []
  pairs.forEach(([homeId, awayId], idx) => {
    const fid = `fr_u19_qf_${seasonYear}_${idx}`
    state.ties.push({
      id: fid,
      roundKey: 'qf',
      roundLabel: 'Perempat Final National U19',
      week: 35,
      homeClubId: homeId,
      awayClubId: awayId,
      fixtureId: fid,
    })
    newFixes.push({
      id: fid,
      competition: 'fr_u19_ko',
      roundName: 'Perempat Final National U19',
      matchday: 1,
      week: 35,
      isMidweek: true,
      homeClubId: homeId,
      awayClubId: awayId,
      played: false,
    })
  })
  return newFixes
}

export function advanceFrenchU19Knockout(
  state: FrenchU19State,
  fixtures: MatchFixture[],
  seasonYear: number
): MatchFixture[] {
  if (!state.knockoutCreated || state.championClubId) return []
  const fixMap = new Map(fixtures.map((f) => [f.id, f]))

  for (const t of state.ties) {
    if (!t.winnerClubId && t.fixtureId) {
      const f = fixMap.get(t.fixtureId)
      if (f?.played) {
        t.winnerClubId =
          f.winnerClubId ?? ((f.homeGoals ?? 0) >= (f.awayGoals ?? 0) ? f.homeClubId : f.awayClubId)
      }
    }
  }

  const qfTies = state.ties.filter((t) => t.roundKey === 'qf')
  const sfTies = state.ties.filter((t) => t.roundKey === 'sf')
  const finalTies = state.ties.filter((t) => t.roundKey === 'final')

  if (qfTies.length === 4 && qfTies.every((t) => t.winnerClubId) && sfTies.length === 0) {
    const created: MatchFixture[] = []
    for (let i = 0; i < 2; i++) {
      const homeId = qfTies[i * 2]!.winnerClubId!
      const awayId = qfTies[i * 2 + 1]!.winnerClubId!
      const fid = `fr_u19_sf_${seasonYear}_${i}`
      state.ties.push({
        id: fid,
        roundKey: 'sf',
        roundLabel: 'Semifinal National U19',
        week: 37,
        homeClubId: homeId,
        awayClubId: awayId,
        fixtureId: fid,
      })
      created.push({
        id: fid,
        competition: 'fr_u19_ko',
        roundName: 'Semifinal National U19',
        matchday: 2,
        week: 37,
        isMidweek: true,
        homeClubId: homeId,
        awayClubId: awayId,
        played: false,
      })
    }
    return created
  }

  if (sfTies.length === 2 && sfTies.every((t) => t.winnerClubId) && finalTies.length === 0) {
    const homeId = sfTies[0]!.winnerClubId!
    const awayId = sfTies[1]!.winnerClubId!
    const fid = `fr_u19_final_${seasonYear}`
    state.ties.push({
      id: fid,
      roundKey: 'final',
      roundLabel: 'Final Championnat National U19',
      week: 39,
      homeClubId: homeId,
      awayClubId: awayId,
      fixtureId: fid,
    })
    return [
      {
        id: fid,
        competition: 'fr_u19_ko',
        roundName: 'Final Championnat National U19',
        matchday: 3,
        week: 39,
        isMidweek: true,
        homeClubId: homeId,
        awayClubId: awayId,
        played: false,
      },
    ]
  }

  if (finalTies.length === 1 && finalTies[0]!.winnerClubId && !state.championClubId) {
    const w = finalTies[0]!.winnerClubId!
    state.championClubId = w
    state.runnerUpClubId = w === finalTies[0]!.homeClubId ? finalTies[0]!.awayClubId : finalTies[0]!.homeClubId
  }

  return []
}
