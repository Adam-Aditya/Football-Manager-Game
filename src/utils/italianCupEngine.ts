import type {
  Club,
  ItalianCupsState,
  ItalianCupTie,
  LastItalianWinners,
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

export function getDefaultItalianWinners(clubs: Club[]): LastItalianWinners {
  const serieA = clubs
    .filter((c) => c.league === 'it_serie_a')
    .sort((a, b) => b.reputation - a.reputation)
  const serieC = clubs
    .filter((c) => c.league.startsWith('it_serie_c_'))
    .sort((a, b) => b.reputation - a.reputation)

  return {
    serieAChampionId: serieA[0]?.id ?? 'it-inter',
    serieARunnerUpId: serieA[1]?.id ?? 'it-napoli',
    serieATop8Ids: serieA.slice(0, 8).map((c) => c.id),
    coppaChampionId: 'it-bologna',
    coppaRunnerUpId: 'it-milan',
    serieCTop4Ids: serieC.slice(0, 4).map((c) => c.id),
  }
}

export function initializeItalianCups(
  clubs: Club[],
  prevWinners?: LastItalianWinners
): { state: ItalianCupsState; fixtures: MatchFixture[] } {
  const winners = prevWinners ?? getDefaultItalianWinners(clubs)
  const serieAClubs = clubs.filter((c) => c.league === 'it_serie_a')
  const serieBClubs = clubs.filter((c) => c.league === 'it_serie_b')
  const serieCClubs = clubs.filter((c) => c.league.startsWith('it_serie_c_'))

  const serieCTop4 = winners.serieCTop4Ids.length >= 4
    ? winners.serieCTop4Ids.slice(0, 4)
    : serieCClubs.sort((a, b) => b.reputation - a.reputation).slice(0, 4).map((c) => c.id)

  // 44 total: 8 top Serie A bye to R16; 36 remaining -> 8 in Preliminary (4 Serie C + 4 lowest Serie B)
  const sortedSerieB = [...serieBClubs].sort((a, b) => a.reputation - b.reputation)
  const prelimSerieB = sortedSerieB.slice(0, 4).map((c) => c.id)
  const prelimPool = shuffle([...serieCTop4, ...prelimSerieB])

  const fixtures: MatchFixture[] = []
  const coppaTies: ItalianCupTie[] = []

  for (let i = 0; i < prelimPool.length; i += 2) {
    const homeId = prelimPool[i]!
    const awayId = prelimPool[i + 1]!
    const tieId = `it_coppa_prelim_${i / 2 + 1}`
    const fixId = `fix_${tieId}`
    fixtures.push({
      id: fixId,
      competition: 'it_coppa_italia',
      roundName: 'Coppa Italia • Babak Awal',
      matchday: 1,
      week: 2,
      isMidweek: true,
      homeClubId: homeId,
      awayClubId: awayId,
      played: false,
    })
    coppaTies.push({
      id: tieId,
      cupKey: 'it_coppa_italia',
      roundKey: 'preliminary',
      roundLabel: 'Babak Awal',
      week: 2,
      homeClubId: homeId,
      awayClubId: awayId,
      fixtureId: fixId,
    })
  }

  // Supercoppa Italiana: 4 teams (Serie A 1-2 + Coppa Winner & Runner-up, filled by highest Serie A if duplicated)
  const superFour: string[] = []
  const addUnique = (id: string) => {
    if (id && !superFour.includes(id) && clubs.some((c) => c.id === id)) superFour.push(id)
  }
  addUnique(winners.serieAChampionId)
  addUnique(winners.serieARunnerUpId)
  addUnique(winners.coppaChampionId)
  addUnique(winners.coppaRunnerUpId)
  for (const c of [...serieAClubs].sort((a, b) => b.reputation - a.reputation)) {
    if (superFour.length >= 4) break
    addUnique(c.id)
  }

  const superTies: ItalianCupTie[] = []
  if (superFour.length >= 4) {
    const sfPairs = [
      [superFour[0]!, superFour[3]!],
      [superFour[1]!, superFour[2]!],
    ]
    sfPairs.forEach(([h, a], idx) => {
      const tieId = `it_supercoppa_sf_${idx + 1}`
      const fixId = `fix_${tieId}`
      fixtures.push({
        id: fixId,
        competition: 'it_supercoppa',
        roundName: 'Supercoppa Italiana • Semifinal (Netral)',
        matchday: 1,
        week: 22,
        isMidweek: true,
        homeClubId: h!,
        awayClubId: a!,
        played: false,
      })
      superTies.push({
        id: tieId,
        cupKey: 'it_supercoppa',
        roundKey: 'semi_final',
        roundLabel: 'Semifinal (Netral)',
        week: 22,
        homeClubId: h!,
        awayClubId: a!,
        fixtureId: fixId,
      })
    })
  }

  return {
    state: {
      coppaItalia: {
        ties: coppaTies,
        championClubId: null,
        runnerUpClubId: null,
        currentRoundKey: 'preliminary',
      },
      supercoppa: {
        ties: superTies,
        championClubId: null,
        runnerUpClubId: null,
        currentRoundKey: 'semi_final',
      },
    },
    fixtures,
  }
}

export function advanceItalianCupsIfNeeded(
  state: ItalianCupsState,
  clubs: Club[],
  lastWinners?: LastItalianWinners
): { newFixtures: MatchFixture[]; newlyCrowned: Array<{ cup: 'coppa' | 'supercoppa'; championId: string; runnerUpId: string }> } {
  const newFixtures: MatchFixture[] = []
  const newlyCrowned: Array<{ cup: 'coppa' | 'supercoppa'; championId: string; runnerUpId: string }> = []
  const winners = lastWinners ?? getDefaultItalianWinners(clubs)

  // 1. Coppa Italia progression
  const coppa = state.coppaItalia
  const curRound = coppa.currentRoundKey
  const curTies = coppa.ties.filter((t) => t.roundKey === curRound)
  if (curTies.length > 0 && curTies.every((t) => Boolean(t.winnerClubId))) {
    const tieWinners = curTies.map((t) => t.winnerClubId!).filter(Boolean)

    if (curRound === 'final') {
      const fin = curTies[0]!
      if (!coppa.championClubId && fin.winnerClubId) {
        coppa.championClubId = fin.winnerClubId
        coppa.runnerUpClubId = fin.loserClubId ?? null
        newlyCrowned.push({
          cup: 'coppa',
          championId: fin.winnerClubId,
          runnerUpId: fin.loserClubId ?? '',
        })
      }
    } else if (curRound === 'preliminary') {
      const top8Set = new Set(winners.serieATop8Ids.slice(0, 8))
      const lowerSerieA = clubs.filter((c) => c.league === 'it_serie_a' && !top8Set.has(c.id)).map((c) => c.id)
      const remSerieB = clubs
        .filter((c) => c.league === 'it_serie_b')
        .sort((a, b) => a.reputation - b.reputation)
        .slice(4)
        .map((c) => c.id)
      const pool = shuffle([...tieWinners, ...remSerieB, ...lowerSerieA])
      for (let i = 0; i + 1 < pool.length; i += 2) {
        const tieId = `it_coppa_r1_${i / 2 + 1}`
        const fixId = `fix_${tieId}`
        newFixtures.push({
          id: fixId,
          competition: 'it_coppa_italia',
          roundName: 'Coppa Italia • Putaran 1',
          matchday: 2,
          week: 5,
          isMidweek: true,
          homeClubId: pool[i]!,
          awayClubId: pool[i + 1]!,
          played: false,
        })
        coppa.ties.push({
          id: tieId,
          cupKey: 'it_coppa_italia',
          roundKey: 'round_1',
          roundLabel: 'Putaran 1',
          week: 5,
          homeClubId: pool[i]!,
          awayClubId: pool[i + 1]!,
          fixtureId: fixId,
        })
      }
      coppa.currentRoundKey = 'round_1'
    } else if (curRound === 'round_1') {
      const pool = shuffle(tieWinners)
      for (let i = 0; i + 1 < pool.length; i += 2) {
        const tieId = `it_coppa_r2_${i / 2 + 1}`
        const fixId = `fix_${tieId}`
        newFixtures.push({
          id: fixId,
          competition: 'it_coppa_italia',
          roundName: 'Coppa Italia • Putaran 2',
          matchday: 3,
          week: 10,
          isMidweek: true,
          homeClubId: pool[i]!,
          awayClubId: pool[i + 1]!,
          played: false,
        })
        coppa.ties.push({
          id: tieId,
          cupKey: 'it_coppa_italia',
          roundKey: 'round_2',
          roundLabel: 'Putaran 2',
          week: 10,
          homeClubId: pool[i]!,
          awayClubId: pool[i + 1]!,
          fixtureId: fixId,
        })
      }
      coppa.currentRoundKey = 'round_2'
    } else if (curRound === 'round_2') {
      const seeds = winners.serieATop8Ids.slice(0, 8)
      const challengers = shuffle(tieWinners)
      for (let i = 0; i < Math.min(seeds.length, challengers.length); i++) {
        const tieId = `it_coppa_r16_${i + 1}`
        const fixId = `fix_${tieId}`
        newFixtures.push({
          id: fixId,
          competition: 'it_coppa_italia',
          roundName: 'Coppa Italia • 16 Besar',
          matchday: 4,
          week: 18,
          isMidweek: true,
          homeClubId: seeds[i]!,
          awayClubId: challengers[i]!,
          played: false,
        })
        coppa.ties.push({
          id: tieId,
          cupKey: 'it_coppa_italia',
          roundKey: 'round_of_16',
          roundLabel: '16 Besar',
          week: 18,
          homeClubId: seeds[i]!,
          awayClubId: challengers[i]!,
          fixtureId: fixId,
        })
      }
      coppa.currentRoundKey = 'round_of_16'
    } else if (curRound === 'round_of_16') {
      const pool = shuffle(tieWinners)
      for (let i = 0; i + 1 < pool.length; i += 2) {
        const tieId = `it_coppa_qf_${i / 2 + 1}`
        const fixId = `fix_${tieId}`
        newFixtures.push({
          id: fixId,
          competition: 'it_coppa_italia',
          roundName: 'Coppa Italia • Perempat Final',
          matchday: 5,
          week: 24,
          isMidweek: true,
          homeClubId: pool[i]!,
          awayClubId: pool[i + 1]!,
          played: false,
        })
        coppa.ties.push({
          id: tieId,
          cupKey: 'it_coppa_italia',
          roundKey: 'quarter_final',
          roundLabel: 'Perempat Final',
          week: 24,
          homeClubId: pool[i]!,
          awayClubId: pool[i + 1]!,
          fixtureId: fixId,
        })
      }
      coppa.currentRoundKey = 'quarter_final'
    } else if (curRound === 'quarter_final') {
      const pool = shuffle(tieWinners)
      for (let i = 0; i + 1 < pool.length; i += 2) {
        const h = pool[i]!
        const a = pool[i + 1]!
        const tieId = `it_coppa_sf_${i / 2 + 1}`
        const leg1Id = `fix_${tieId}_l1`
        const leg2Id = `fix_${tieId}_l2`
        newFixtures.push(
          {
            id: leg1Id,
            competition: 'it_coppa_italia',
            roundName: 'Coppa Italia • Semifinal Leg 1',
            matchday: 6,
            week: 29,
            isMidweek: true,
            homeClubId: h,
            awayClubId: a,
            played: false,
          },
          {
            id: leg2Id,
            competition: 'it_coppa_italia',
            roundName: 'Coppa Italia • Semifinal Leg 2',
            matchday: 7,
            week: 33,
            isMidweek: true,
            homeClubId: a,
            awayClubId: h,
            played: false,
          }
        )
        coppa.ties.push({
          id: tieId,
          cupKey: 'it_coppa_italia',
          roundKey: 'semi_final',
          roundLabel: 'Semifinal (2 Leg)',
          week: 29,
          isTwoLegged: true,
          homeClubId: h,
          awayClubId: a,
          leg1FixtureId: leg1Id,
          leg2FixtureId: leg2Id,
        })
      }
      coppa.currentRoundKey = 'semi_final'
    } else if (curRound === 'semi_final' && tieWinners.length >= 2) {
      const tieId = 'it_coppa_final'
      const fixId = `fix_${tieId}`
      newFixtures.push({
        id: fixId,
        competition: 'it_coppa_italia',
        roundName: 'Coppa Italia • Final (Netral)',
        matchday: 8,
        week: 38,
        isMidweek: true,
        homeClubId: tieWinners[0]!,
        awayClubId: tieWinners[1]!,
        played: false,
      })
      coppa.ties.push({
        id: tieId,
        cupKey: 'it_coppa_italia',
        roundKey: 'final',
        roundLabel: 'Final (Netral)',
        week: 38,
        homeClubId: tieWinners[0]!,
        awayClubId: tieWinners[1]!,
        fixtureId: fixId,
      })
      coppa.currentRoundKey = 'final'
    }
  }

  // 2. Supercoppa Italiana progression (Final Four)
  const sc = state.supercoppa
  const scCurTies = sc.ties.filter((t) => t.roundKey === sc.currentRoundKey)
  if (scCurTies.length > 0 && scCurTies.every((t) => Boolean(t.winnerClubId))) {
    if (sc.currentRoundKey === 'semi_final') {
      const sfWinners = scCurTies.map((t) => t.winnerClubId!).filter(Boolean)
      if (sfWinners.length >= 2) {
        const tieId = 'it_supercoppa_final'
        const fixId = `fix_${tieId}`
        newFixtures.push({
          id: fixId,
          competition: 'it_supercoppa',
          roundName: 'Supercoppa Italiana • Final (Netral)',
          matchday: 2,
          week: 23,
          isMidweek: true,
          homeClubId: sfWinners[0]!,
          awayClubId: sfWinners[1]!,
          played: false,
        })
        sc.ties.push({
          id: tieId,
          cupKey: 'it_supercoppa',
          roundKey: 'final',
          roundLabel: 'Final (Netral)',
          week: 23,
          homeClubId: sfWinners[0]!,
          awayClubId: sfWinners[1]!,
          fixtureId: fixId,
        })
        sc.currentRoundKey = 'final'
      }
    } else if (sc.currentRoundKey === 'final') {
      const fin = scCurTies[0]!
      if (!sc.championClubId && fin.winnerClubId) {
        sc.championClubId = fin.winnerClubId
        sc.runnerUpClubId = fin.loserClubId ?? null
        newlyCrowned.push({
          cup: 'supercoppa',
          championId: fin.winnerClubId,
          runnerUpId: fin.loserClubId ?? '',
        })
      }
    }
  }

  return { newFixtures, newlyCrowned }
}
