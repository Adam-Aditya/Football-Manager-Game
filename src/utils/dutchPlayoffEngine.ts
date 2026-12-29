import type { Club, MatchFixture } from '../types/game'

export interface DutchPlayoffTie {
  id: string
  competition: 'nl_na_competitie' | 'nl_jong_playoff'
  roundLabel: string
  homeClubId: string
  awayClubId: string
  leg1FixtureId: string
  leg2FixtureId: string
  winnerClubId?: string
  loserClubId?: string
}

export interface DutchPlayoffState {
  naCompetitieCreated: boolean
  naCompetitieFinalCreated: boolean
  jongPlayoffCreated: boolean
  semis: DutchPlayoffTie[]
  finalTie?: DutchPlayoffTie
  jongTie?: DutchPlayoffTie
  promotedToEredivisieId?: string | null
  relegatedFromEredivisieId?: string | null
  o21PromotedToTweedeId?: string | null
  jongRelegatedFromTweedeId?: string | null
}

export interface DutchO21State {
  fallChampionClubId: string | null
  springChampionClubId: string | null
  finalCreated: boolean
  finalFixtureId?: string
  championClubId: string | null
  runnerUpClubId: string | null
}

function makeRoundRobin(
  clubIds: string[],
  competition: 'nl_o21_fall' | 'nl_o21_spring',
  labelPrefix: string,
  startWeek: number
): MatchFixture[] {
  const n = clubIds.length
  if (n < 2) return []
  const list = [...clubIds]
  const rounds = n - 1
  const half = n / 2
  const fixtures: MatchFixture[] = []

  // First half
  const firstHalfRounds: Array<Array<[string, string]>> = []
  for (let r = 0; r < rounds; r++) {
    const pairs: Array<[string, string]> = []
    for (let i = 0; i < half; i++) {
      const h = list[i]!
      const a = list[n - 1 - i]!
      pairs.push(r % 2 === 0 ? [h, a] : [a, h])
    }
    firstHalfRounds.push(pairs)
    const last = list.pop()!
    list.splice(1, 0, last)
  }

  for (let r = 0; r < firstHalfRounds.length; r++) {
    const week = startWeek + r
    firstHalfRounds[r]!.forEach(([homeClubId, awayClubId], idx) => {
      fixtures.push({
        id: `${competition}_w${week}_${idx}`,
        competition,
        roundName: `${labelPrefix} Pekan ${r + 1}`,
        matchday: r + 1,
        week,
        isMidweek: false,
        homeClubId,
        awayClubId,
        played: false,
      })
    })
  }

  // Second half (reversed)
  for (let r = 0; r < firstHalfRounds.length; r++) {
    const md = rounds + r + 1
    const week = startWeek + rounds + r
    firstHalfRounds[r]!.forEach(([homeClubId, awayClubId], idx) => {
      fixtures.push({
        id: `${competition}_w${week}_${idx}`,
        competition,
        roundName: `${labelPrefix} Pekan ${md}`,
        matchday: md,
        week,
        isMidweek: false,
        homeClubId: awayClubId,
        awayClubId: homeClubId,
        played: false,
      })
    })
  }

  return fixtures
}

export function generateDutchO21Season(o21Clubs: Club[]): {
  state: DutchO21State
  fixtures: MatchFixture[]
} {
  const ids = o21Clubs.map((c) => c.id)
  const fall = makeRoundRobin(ids, 'nl_o21_fall', 'O21 Najaarscompetitie', 2)
  const spring = makeRoundRobin(ids, 'nl_o21_spring', 'O21 Voorjaarscompetitie', 19)
  return {
    state: {
      fallChampionClubId: null,
      springChampionClubId: null,
      finalCreated: false,
      championClubId: null,
      runnerUpClubId: null,
    },
    fixtures: [...fall, ...spring],
  }
}

export function createInitialDutchPlayoffState(): DutchPlayoffState {
  return {
    naCompetitieCreated: false,
    naCompetitieFinalCreated: false,
    jongPlayoffCreated: false,
    semis: [],
  }
}

export function makeTwoLegTie(
  idPrefix: string,
  competition: 'nl_na_competitie' | 'nl_jong_playoff',
  roundLabel: string,
  homeClubId: string,
  awayClubId: string,
  leg1Week: number,
  leg2Week: number
): { tie: DutchPlayoffTie; fixtures: MatchFixture[] } {
  const leg1Id = `${idPrefix}_leg1`
  const leg2Id = `${idPrefix}_leg2`
  return {
    tie: {
      id: idPrefix,
      competition,
      roundLabel,
      homeClubId,
      awayClubId,
      leg1FixtureId: leg1Id,
      leg2FixtureId: leg2Id,
    },
    fixtures: [
      {
        id: leg1Id,
        competition,
        roundName: `${roundLabel} (Leg 1)`,
        matchday: 1,
        week: leg1Week,
        isMidweek: true,
        homeClubId,
        awayClubId,
        played: false,
      },
      {
        id: leg2Id,
        competition,
        roundName: `${roundLabel} (Leg 2)`,
        matchday: 2,
        week: leg2Week,
        isMidweek: false,
        homeClubId: awayClubId,
        awayClubId: homeClubId,
        played: false,
      },
    ],
  }
}
