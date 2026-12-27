import type {
  Club,
  LeagueStandingRow,
  MatchFixture,
  SaudiCupCompetitionState,
  SaudiCupsState,
  SaudiCupTie,
  SaudiPlayoffBracket,
} from '../types/game'

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j]!, copy[i]!]
  }
  return copy
}

export interface SaudiLastWinners {
  splChampionId?: string | null
  splRunnerUpId?: string | null
  kingsCupChampionId?: string | null
  kingsCupRunnerUpId?: string | null
  splStandingsOrder?: string[]
  firstDivTop14Ids?: string[]
}

export const SAUDI_KINGS_CUP_ROUNDS = [
  { key: 'r32', label: "King's Cup — 32 Besar", week: 5, isNeutral: false },
  { key: 'r16', label: "King's Cup — 16 Besar", week: 12, isNeutral: false },
  { key: 'qf', label: "King's Cup — Perempat Final", week: 20, isNeutral: false },
  { key: 'sf', label: "King's Cup — Semifinal (Netral)", week: 28, isNeutral: true },
  { key: 'final', label: "Final King's Cup (Netral)", week: 36, isNeutral: true },
] as const

export function resolveSaudiSuperCupParticipants(
  allSaudiClubs: Club[],
  lastWinners?: SaudiLastWinners
): string[] {
  const splSorted = [...allSaudiClubs.filter((c) => c.league === 'sa_pro_league')].sort(
    (a, b) => b.reputation - a.reputation
  )
  const validSplSet = new Set(allSaudiClubs.map((c) => c.id))
  const candidates = [
    lastWinners?.splChampionId,
    lastWinners?.splRunnerUpId,
    lastWinners?.kingsCupChampionId,
    lastWinners?.kingsCupRunnerUpId,
  ]

  const participants: string[] = []
  const seen = new Set<string>()
  for (const id of candidates) {
    if (id && validSplSet.has(id) && !seen.has(id)) {
      seen.add(id)
      participants.push(id)
    }
  }

  // Fill remaining slots from previous SPL standings (3rd, 4th, etc.), then reputation fallback
  const fallbackPool = [
    ...(lastWinners?.splStandingsOrder ?? []),
    ...splSorted.map((c) => c.id),
  ]
  for (const id of fallbackPool) {
    if (participants.length >= 4) break
    if (validSplSet.has(id) && !seen.has(id)) {
      seen.add(id)
      participants.push(id)
    }
  }

  return participants.slice(0, 4)
}

function buildKingsCupTies(
  roundKey: string,
  roundLabel: string,
  week: number,
  isNeutral: boolean,
  pairs: Array<[Club, Club]>
): { ties: SaudiCupTie[]; fixtures: MatchFixture[] } {
  const ties: SaudiCupTie[] = []
  const fixtures: MatchFixture[] = []

  pairs.forEach(([a, b], idx) => {
    let home = a
    let away = b
    if (!isNeutral) {
      const tA = a.league === 'sa_pro_league' ? 1 : 2
      const tB = b.league === 'sa_pro_league' ? 1 : 2
      if (tB > tA) {
        home = b
        away = a
      } else if (tA === tB && Math.random() < 0.5) {
        home = b
        away = a
      }
    }
    const fid = `sa_kc_${roundKey}_${idx + 1}_${home.id}_${away.id}`
    ties.push({
      id: `tie_${fid}`,
      cupKey: 'sa_kings_cup',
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
      competition: 'sa_kings_cup',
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

export function initializeSaudiCups(
  allSaudiClubs: Club[],
  lastWinners?: SaudiLastWinners
): { cups: SaudiCupsState; fixtures: MatchFixture[] } {
  const clubMap = new Map(allSaudiClubs.map((c) => [c.id, c]))

  // 1. Saudi Super Cup (4 teams: SF -> Final, neutral venue)
  const scParticipants = resolveSaudiSuperCupParticipants(allSaudiClubs, lastWinners)
  const scTies: SaudiCupTie[] = []
  const scFixtures: MatchFixture[] = []
  if (scParticipants.length === 4) {
    const sfPairs: Array<[string, string]> = [
      [scParticipants[0]!, scParticipants[3]!],
      [scParticipants[1]!, scParticipants[2]!],
    ]
    sfPairs.forEach(([hId, aId], idx) => {
      const fid = `sa_sc_sf_${idx + 1}_${hId}_${aId}`
      scTies.push({
        id: `tie_${fid}`,
        cupKey: 'sa_super_cup',
        roundKey: 'sf',
        roundLabel: 'Saudi Super Cup — Semifinal',
        week: 1,
        isMidweek: true,
        isNeutralVenue: true,
        homeClubId: hId,
        awayClubId: aId,
        fixtureId: fid,
      })
      scFixtures.push({
        id: fid,
        competition: 'sa_super_cup',
        roundName: 'Saudi Super Cup — Semifinal',
        matchday: 1,
        week: 1,
        isMidweek: true,
        homeClubId: hId,
        awayClubId: aId,
        played: false,
      })
    })
  }

  // 2. King's Cup (32 teams: 18 SPL + top 14 First Division)
  const splClubs = allSaudiClubs.filter((c) => c.league === 'sa_pro_league')
  const firstDivClubs = allSaudiClubs.filter((c) => c.league === 'sa_first_division')
  const top14FirstDiv =
    lastWinners?.firstDivTop14Ids && lastWinners.firstDivTop14Ids.length >= 14
      ? lastWinners.firstDivTop14Ids
          .slice(0, 14)
          .map((id) => clubMap.get(id))
          .filter((c): c is Club => Boolean(c))
      : [...firstDivClubs].sort((a, b) => b.reputation - a.reputation).slice(0, 14)

  const poolSpl = shuffle(splClubs)
  const poolDiv1 = shuffle(top14FirstDiv)
  const r32Pairs: Array<[Club, Club]> = []
  while (poolSpl.length > 0 && poolDiv1.length > 0) {
    r32Pairs.push([poolDiv1.pop()!, poolSpl.pop()!])
  }
  const leftovers = shuffle([...poolSpl, ...poolDiv1])
  for (let i = 0; i + 1 < leftovers.length; i += 2) {
    r32Pairs.push([leftovers[i]!, leftovers[i + 1]!])
  }

  const r32Meta = SAUDI_KINGS_CUP_ROUNDS[0]
  const r32 = buildKingsCupTies(r32Meta.key, r32Meta.label, r32Meta.week, r32Meta.isNeutral, r32Pairs)

  return {
    cups: {
      kingsCup: {
        ties: r32.ties,
        championClubId: null,
        runnerUpClubId: null,
        currentRoundKey: 'r32',
      },
      superCup: {
        ties: scTies,
        championClubId: null,
        runnerUpClubId: null,
        currentRoundKey: 'sf',
      },
    },
    fixtures: [...scFixtures, ...r32.fixtures],
  }
}

function syncCompetitionResults(
  comp: SaudiCupCompetitionState,
  fixtureMap: Map<string, MatchFixture>
): boolean {
  let changed = false
  for (const tie of comp.ties) {
    if (tie.winnerClubId || !tie.fixtureId) continue
    const fix = fixtureMap.get(tie.fixtureId)
    if (!fix || !fix.played || !fix.winnerClubId) continue
    tie.winnerClubId = fix.winnerClubId
    tie.loserClubId = fix.winnerClubId === tie.homeClubId ? tie.awayClubId : tie.homeClubId
    changed = true
  }
  return changed
}

export function advanceSaudiCups(
  cups: SaudiCupsState,
  fixtures: MatchFixture[],
  allSaudiClubs: Club[]
): { newFixtures: MatchFixture[]; changed: boolean } {
  const fixtureMap = new Map(fixtures.map((f) => [f.id, f]))
  const clubMap = new Map(allSaudiClubs.map((c) => [c.id, c]))
  const newFixtures: MatchFixture[] = []
  let changed = false

  // Advance Super Cup (sf -> final)
  if (syncCompetitionResults(cups.superCup, fixtureMap)) changed = true
  if (cups.superCup.currentRoundKey === 'sf') {
    const sfTies = cups.superCup.ties.filter((t) => t.roundKey === 'sf')
    if (sfTies.length === 2 && sfTies.every((t) => Boolean(t.winnerClubId))) {
      const w1 = sfTies[0]!.winnerClubId!
      const w2 = sfTies[1]!.winnerClubId!
      const fid = `sa_sc_final_${w1}_${w2}`
      if (!fixtureMap.has(fid)) {
        cups.superCup.ties.push({
          id: `tie_${fid}`,
          cupKey: 'sa_super_cup',
          roundKey: 'final',
          roundLabel: 'Final Saudi Super Cup',
          week: 2,
          isMidweek: true,
          isNeutralVenue: true,
          homeClubId: w1,
          awayClubId: w2,
          fixtureId: fid,
        })
        newFixtures.push({
          id: fid,
          competition: 'sa_super_cup',
          roundName: 'Final Saudi Super Cup',
          matchday: 1,
          week: 2,
          isMidweek: true,
          homeClubId: w1,
          awayClubId: w2,
          played: false,
        })
        cups.superCup.currentRoundKey = 'final'
        changed = true
      }
    }
  } else if (cups.superCup.currentRoundKey === 'final' && !cups.superCup.championClubId) {
    const finalTie = cups.superCup.ties.find((t) => t.roundKey === 'final')
    if (finalTie?.winnerClubId) {
      cups.superCup.championClubId = finalTie.winnerClubId
      cups.superCup.runnerUpClubId = finalTie.loserClubId ?? null
      changed = true
    }
  }

  // Advance King's Cup (r32 -> r16 -> qf -> sf -> final)
  if (syncCompetitionResults(cups.kingsCup, fixtureMap)) changed = true
  const kcRoundIdx = SAUDI_KINGS_CUP_ROUNDS.findIndex((r) => r.key === cups.kingsCup.currentRoundKey)
  if (kcRoundIdx >= 0) {
    const currRound = SAUDI_KINGS_CUP_ROUNDS[kcRoundIdx]!
    const currTies = cups.kingsCup.ties.filter((t) => t.roundKey === currRound.key)
    if (currTies.length > 0 && currTies.every((t) => Boolean(t.winnerClubId))) {
      if (currRound.key === 'final') {
        if (!cups.kingsCup.championClubId) {
          cups.kingsCup.championClubId = currTies[0]!.winnerClubId!
          cups.kingsCup.runnerUpClubId = currTies[0]!.loserClubId ?? null
          changed = true
        }
      } else {
        const nextRound = SAUDI_KINGS_CUP_ROUNDS[kcRoundIdx + 1]!
        const alreadyNext = cups.kingsCup.ties.some((t) => t.roundKey === nextRound.key)
        if (!alreadyNext) {
          const winners = shuffle(
            currTies
              .map((t) => clubMap.get(t.winnerClubId!))
              .filter((c): c is Club => Boolean(c))
          )
          const pairs: Array<[Club, Club]> = []
          for (let i = 0; i + 1 < winners.length; i += 2) {
            pairs.push([winners[i]!, winners[i + 1]!])
          }
          const built = buildKingsCupTies(
            nextRound.key,
            nextRound.label,
            nextRound.week,
            nextRound.isNeutral,
            pairs
          )
          cups.kingsCup.ties.push(...built.ties)
          newFixtures.push(...built.fixtures)
          cups.kingsCup.currentRoundKey = nextRound.key
          changed = true
        }
      }
    }
  }

  return { newFixtures, changed }
}

export function buildSaudiFirstDivisionPlayoff(
  standings: LeagueStandingRow[],
  week = 41
): { bracket: SaudiPlayoffBracket; fixtures: MatchFixture[] } {
  const rank3 = standings[2]?.clubId
  const rank4 = standings[3]?.clubId
  const rank5 = standings[4]?.clubId
  const rank6 = standings[5]?.clubId

  if (!rank3 || !rank4 || !rank5 || !rank6) {
    return { bracket: { created: false }, fixtures: [] }
  }

  const sf1Id = `sa_po_sf1_${rank3}_${rank6}`
  const sf2Id = `sa_po_sf2_${rank4}_${rank5}`

  const fixtures: MatchFixture[] = [
    {
      id: sf1Id,
      competition: 'sa_first_division_playoff',
      roundName: 'Play-off Promosi SPL — Semifinal 1 (Peringkat 3 vs 6)',
      matchday: 1,
      week,
      isMidweek: true,
      homeClubId: rank3,
      awayClubId: rank6,
      played: false,
    },
    {
      id: sf2Id,
      competition: 'sa_first_division_playoff',
      roundName: 'Play-off Promosi SPL — Semifinal 2 (Peringkat 4 vs 5)',
      matchday: 1,
      week,
      isMidweek: true,
      homeClubId: rank4,
      awayClubId: rank5,
      played: false,
    },
  ]

  return {
    bracket: {
      created: true,
      sf1FixtureId: sf1Id,
      sf1WinnerId: null,
      sf2FixtureId: sf2Id,
      sf2WinnerId: null,
      winnerClubId: null,
    },
    fixtures,
  }
}
