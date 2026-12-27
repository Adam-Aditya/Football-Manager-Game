import type {
  Club,
  LeagueStandingRow,
  MatchFixture,
  MoroccoCupCompetitionState,
  MoroccoCupsState,
  MoroccoCupTie,
  MoroccoPlayoffBracket,
  Player,
} from '../types/game'

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j]!, copy[i]!]
  }
  return copy
}

export const MOROCCO_TRONE_ROUNDS = [
  { key: 'r32', label: 'Coupe du Trône — 32 Besar', week: 5, isNeutral: false },
  { key: 'r16', label: 'Coupe du Trône — 16 Besar', week: 12, isNeutral: false },
  { key: 'qf', label: 'Coupe du Trône — Perempat Final', week: 20, isNeutral: false },
  { key: 'sf', label: 'Coupe du Trône — Semifinal (Netral)', week: 28, isNeutral: true },
  { key: 'final', label: 'Final Coupe du Trône (Netral)', week: 36, isNeutral: true },
] as const

// Coupe d'Excellence dimainkan saat jeda internasional (FIFA Matchday W1–W4: pekan 7, 8, 15, 32, 39)
export const MOROCCO_EXCELLENCE_ROUNDS = [
  { key: 'r32', label: "Coupe d'Excellence — 32 Besar (Jeda Int.)", week: 7, isNeutral: false },
  { key: 'r16', label: "Coupe d'Excellence — 16 Besar (Jeda Int.)", week: 8, isNeutral: false },
  { key: 'qf', label: "Coupe d'Excellence — Perempat Final (Jeda Int.)", week: 15, isNeutral: false },
  { key: 'sf', label: "Coupe d'Excellence — Semifinal (Jeda Int. / Netral)", week: 32, isNeutral: true },
  { key: 'final', label: "Final Coupe d'Excellence (Jeda Int. / Netral)", week: 39, isNeutral: true },
] as const

function buildKnockoutTies(
  cupKey: 'ma_coupe_du_trone' | 'ma_coupe_excellence',
  roundKey: string,
  roundLabel: string,
  week: number,
  isNeutral: boolean,
  pairs: Array<[Club, Club]>
): { ties: MoroccoCupTie[]; fixtures: MatchFixture[] } {
  const ties: MoroccoCupTie[] = []
  const fixtures: MatchFixture[] = []

  pairs.forEach(([a, b], idx) => {
    let home = a
    let away = b
    if (!isNeutral) {
      const tA = a.league === 'ma_botola_pro' ? 1 : 2
      const tB = b.league === 'ma_botola_pro' ? 1 : 2
      if (tB > tA) {
        home = b
        away = a
      } else if (tA === tB && Math.random() < 0.5) {
        home = b
        away = a
      }
    }
    const prefix = cupKey === 'ma_coupe_du_trone' ? 'ma_trone' : 'ma_exc'
    const fid = `${prefix}_${roundKey}_${idx + 1}_${home.id}_${away.id}`
    ties.push({
      id: `tie_${fid}`,
      cupKey,
      roundKey,
      roundLabel,
      week,
      isMidweek: true,
      isNeutralVenue: isNeutral,
      homeClubId: home.id,
      awayClubId: away.id,
      fixtureId: fid,
    })
    fixtures.push({
      id: fid,
      competition: cupKey,
      roundName: roundLabel,
      matchday: 1,
      week,
      isMidweek: true,
      homeClubId: home.id,
      awayClubId: away.id,
      played: false,
    })
  })

  return { ties, fixtures }
}

function buildPairedClubs(clubs: Club[]): Array<[Club, Club]> {
  const pro = shuffle(clubs.filter((c) => c.league === 'ma_botola_pro'))
  const div2 = shuffle(clubs.filter((c) => c.league === 'ma_botola_2'))
  const pairs: Array<[Club, Club]> = []
  while (pro.length > 0 && div2.length > 0) {
    pairs.push([div2.pop()!, pro.pop()!])
  }
  const rest = shuffle([...pro, ...div2])
  for (let i = 0; i + 1 < rest.length; i += 2) {
    pairs.push([rest[i]!, rest[i + 1]!])
  }
  return pairs
}

export function initializeMoroccoCups(allClubs: Club[]): {
  cups: MoroccoCupsState
  fixtures: MatchFixture[]
} {
  const maClubs = allClubs.filter((c) => c.league === 'ma_botola_pro' || c.league === 'ma_botola_2')
  const troneMeta = MOROCCO_TRONE_ROUNDS[0]
  const excMeta = MOROCCO_EXCELLENCE_ROUNDS[0]

  const troneR32 = buildKnockoutTies(
    'ma_coupe_du_trone',
    troneMeta.key,
    troneMeta.label,
    troneMeta.week,
    troneMeta.isNeutral,
    buildPairedClubs(maClubs)
  )
  const excR32 = buildKnockoutTies(
    'ma_coupe_excellence',
    excMeta.key,
    excMeta.label,
    excMeta.week,
    excMeta.isNeutral,
    buildPairedClubs(maClubs)
  )

  return {
    cups: {
      coupeDuTrone: {
        ties: troneR32.ties,
        championClubId: null,
        runnerUpClubId: null,
        currentRoundKey: 'r32',
      },
      coupeExcellence: {
        ties: excR32.ties,
        championClubId: null,
        runnerUpClubId: null,
        currentRoundKey: 'r32',
      },
    },
    fixtures: [...troneR32.fixtures, ...excR32.fixtures],
  }
}

function advanceSingleCup(
  cupKey: 'ma_coupe_du_trone' | 'ma_coupe_excellence',
  comp: MoroccoCupCompetitionState,
  rounds: ReadonlyArray<{ key: string; label: string; week: number; isNeutral: boolean }>,
  fixtureMap: Map<string, MatchFixture>,
  clubMap: Map<string, Club>
): MatchFixture[] {
  for (const tie of comp.ties) {
    if (tie.winnerClubId || !tie.fixtureId) continue
    const fix = fixtureMap.get(tie.fixtureId)
    if (!fix || !fix.played || !fix.winnerClubId) continue
    tie.winnerClubId = fix.winnerClubId
    tie.loserClubId = fix.winnerClubId === tie.homeClubId ? tie.awayClubId : tie.homeClubId
  }

  const rIdx = rounds.findIndex((r) => r.key === comp.currentRoundKey)
  if (rIdx < 0) return []
  const currRound = rounds[rIdx]!
  const currTies = comp.ties.filter((t) => t.roundKey === currRound.key)
  if (currTies.length === 0 || !currTies.every((t) => Boolean(t.winnerClubId))) return []

  if (currRound.key === 'final') {
    if (!comp.championClubId) {
      comp.championClubId = currTies[0]!.winnerClubId!
      comp.runnerUpClubId = currTies[0]!.loserClubId ?? null
    }
    return []
  }

  const nextRound = rounds[rIdx + 1]!
  if (comp.ties.some((t) => t.roundKey === nextRound.key)) return []

  const winners = shuffle(
    currTies
      .map((t) => clubMap.get(t.winnerClubId!))
      .filter((c): c is Club => Boolean(c))
  )
  const pairs: Array<[Club, Club]> = []
  for (let i = 0; i + 1 < winners.length; i += 2) {
    pairs.push([winners[i]!, winners[i + 1]!])
  }
  const built = buildKnockoutTies(cupKey, nextRound.key, nextRound.label, nextRound.week, nextRound.isNeutral, pairs)
  comp.ties.push(...built.ties)
  comp.currentRoundKey = nextRound.key
  return built.fixtures
}

export function advanceMoroccoCups(
  cups: MoroccoCupsState,
  fixtures: MatchFixture[],
  allClubs: Club[]
): MatchFixture[] {
  const fixtureMap = new Map(fixtures.map((f) => [f.id, f]))
  const clubMap = new Map(allClubs.map((c) => [c.id, c]))
  return [
    ...advanceSingleCup('ma_coupe_du_trone', cups.coupeDuTrone, MOROCCO_TRONE_ROUNDS, fixtureMap, clubMap),
    ...advanceSingleCup('ma_coupe_excellence', cups.coupeExcellence, MOROCCO_EXCELLENCE_ROUNDS, fixtureMap, clubMap),
  ]
}

export function buildMoroccoPlayoffs(
  proStandings: LeagueStandingRow[],
  div2Standings: LeagueStandingRow[],
  week = 37
): { bracket: MoroccoPlayoffBracket; fixtures: MatchFixture[] } {
  const pro13 = proStandings[12]?.clubId
  const pro14 = proStandings[13]?.clubId
  const div2_3 = div2Standings[2]?.clubId
  const div2_4 = div2Standings[3]?.clubId

  if (!pro13 || !pro14 || !div2_3 || !div2_4) {
    return { bracket: { created: false }, fixtures: [] }
  }

  const po1L1 = `ma_po1_l1_${div2_4}_${pro13}`
  const po1L2 = `ma_po1_l2_${pro13}_${div2_4}`
  const po2L1 = `ma_po2_l1_${div2_3}_${pro14}`
  const po2L2 = `ma_po2_l2_${pro14}_${div2_3}`

  const fixtures: MatchFixture[] = [
    {
      id: po1L1,
      competition: 'ma_playoff',
      roundName: 'Play-off Botola Pro (13 vs 4) — Leg 1',
      matchday: 1,
      week,
      isMidweek: true,
      homeClubId: div2_4,
      awayClubId: pro13,
      played: false,
    },
    {
      id: po1L2,
      competition: 'ma_playoff',
      roundName: 'Play-off Botola Pro (13 vs 4) — Leg 2',
      matchday: 2,
      week: week + 1,
      isMidweek: true,
      homeClubId: pro13,
      awayClubId: div2_4,
      played: false,
    },
    {
      id: po2L1,
      competition: 'ma_playoff',
      roundName: 'Play-off Botola Pro (14 vs 3) — Leg 1',
      matchday: 1,
      week,
      isMidweek: true,
      homeClubId: div2_3,
      awayClubId: pro14,
      played: false,
    },
    {
      id: po2L2,
      competition: 'ma_playoff',
      roundName: 'Play-off Botola Pro (14 vs 3) — Leg 2',
      matchday: 2,
      week: week + 1,
      isMidweek: true,
      homeClubId: pro14,
      awayClubId: div2_3,
      played: false,
    },
  ]

  return {
    bracket: {
      created: true,
      po1Leg1Id: po1L1,
      po1Leg2Id: po1L2,
      po1WinnerId: null,
      po2Leg1Id: po2L1,
      po2Leg2Id: po2L2,
      po2WinnerId: null,
    },
    fixtures,
  }
}

export function isLocalMoroccanU23(p: Pick<Player, 'nationality' | 'age'>): boolean {
  const n = (p.nationality || '').trim().toLowerCase()
  const isLocal = n === 'morocco' || n === 'maroko' || n === 'mar' || n === 'ma'
  return isLocal && p.age <= 23
}

/**
 * Auto-pick Starting XI + 9 Bench (20 DSP) for Coupe d'Excellence:
 * - Min 6 local Moroccan U-23 in Starting XI (1 GK + 10 outfield)
 * - Min 10 local Moroccan U-23 in 20-player DSP
 */
export function assignCoupeExcellenceLineup(squad: Player[]): void {
  const fit = squad.filter((p) => !p.isAcademy && (!p.injury || p.injury.daysRemaining <= 0) && !p.isOnInternationalDuty)
  const sorted = [...fit].sort((a, b) => b.overall - a.overall)
  for (const p of squad) {
    p.isStarter = false
    p.isBench = false
  }
  const u23Pool = sorted.filter((p) => isLocalMoroccanU23(p))
  const gks = sorted.filter((p) => p.position === 'GK')
  const pickedIds = new Set<string>()
  const starters: Player[] = []

  // 1 GK
  const bestGk = gks[0] ?? sorted[0]
  if (bestGk) {
    bestGk.isStarter = true
    pickedIds.add(bestGk.id)
    starters.push(bestGk)
  }

  // Ensure at least 6 local U-23 in Starting XI
  let u23Starters = starters.filter((p) => isLocalMoroccanU23(p)).length
  for (const p of u23Pool) {
    if (starters.length >= 11 || u23Starters >= 6) break
    if (pickedIds.has(p.id) || p.position === 'GK') continue
    p.isStarter = true
    pickedIds.add(p.id)
    starters.push(p)
    u23Starters += 1
  }
  for (const p of sorted) {
    if (starters.length >= 11) break
    if (pickedIds.has(p.id) || p.position === 'GK') continue
    p.isStarter = true
    pickedIds.add(p.id)
    starters.push(p)
  }

  // Fill Bench up to 9 (total DSP 20), ensuring total U-23 in DSP >= 10
  let totalU23Dsp = starters.filter((p) => isLocalMoroccanU23(p)).length
  const bench: Player[] = []
  for (const p of u23Pool) {
    if (bench.length >= 9 || totalU23Dsp >= 10) break
    if (pickedIds.has(p.id)) continue
    p.isBench = true
    pickedIds.add(p.id)
    bench.push(p)
    totalU23Dsp += 1
  }
  for (const p of sorted) {
    if (bench.length >= 9) break
    if (pickedIds.has(p.id)) continue
    p.isBench = true
    pickedIds.add(p.id)
    bench.push(p)
  }
}
