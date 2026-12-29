import type { MatchFixture } from '../types/game'
import { mapMatchdayToCalendarWeek } from './scheduleEngine'

export interface KoreanPlayoffTie {
  id: string
  roundLabel: string
  isTwoLegged: boolean
  homeClubId: string
  awayClubId: string
  fixtureId?: string
  leg1FixtureId?: string
  leg2FixtureId?: string
  winnerClubId?: string
  loserClubId?: string
}

export interface KoreanPlayoffState {
  splitCreated: boolean
  finalAClubIds: string[]
  finalBClubIds: string[]
  k2PrelimCreated: boolean
  k2FinalCreated: boolean
  k1K2PlayoffsCreated: boolean
  k3K4PlayoffCreated: boolean
  k2PrelimTie?: KoreanPlayoffTie
  k2FinalTie?: KoreanPlayoffTie
  po1Tie?: KoreanPlayoffTie
  po2Tie?: KoreanPlayoffTie
  k3K4Tie?: KoreanPlayoffTie
  promotedToK1: string[]
  relegatedFromK1: string[]
  promotedToK3FromPo?: string | null
  relegatedFromK3ViaPo?: string | null
}

export function createInitialKoreanPlayoffState(): KoreanPlayoffState {
  return {
    splitCreated: false,
    finalAClubIds: [],
    finalBClubIds: [],
    k2PrelimCreated: false,
    k2FinalCreated: false,
    k1K2PlayoffsCreated: false,
    k3K4PlayoffCreated: false,
    promotedToK1: [],
    relegatedFromK1: [],
  }
}

export function generateK1SplitFixtures(
  finalAIds: string[],
  finalBIds: string[],
  startWeek = 38
): MatchFixture[] {
  const buildGroup = (
    ids: string[],
    comp: 'kr_k_league_1_final_a' | 'kr_k_league_1_final_b',
    label: string
  ): MatchFixture[] => {
    const n = ids.length
    if (n < 2) return []
    const list = [...ids]
    const rounds = n - 1
    const half = n / 2
    const fixtures: MatchFixture[] = []
    for (let r = 0; r < rounds; r++) {
      const week = mapMatchdayToCalendarWeek(startWeek, r)
      const md = 34 + r
      for (let i = 0; i < half; i++) {
        const a = list[i]!
        const b = list[n - 1 - i]!
        const [homeClubId, awayClubId] = r % 2 === 0 ? [a, b] : [b, a]
        fixtures.push({
          id: `${comp}_md${md}_${i}`,
          competition: comp,
          roundName: `${label} Pekan ${md}`,
          matchday: md,
          week,
          isMidweek: false,
          homeClubId,
          awayClubId,
          played: false,
        })
      }
      const last = list.pop()!
      list.splice(1, 0, last)
    }
    return fixtures
  }

  return [
    ...buildGroup(finalAIds, 'kr_k_league_1_final_a', 'K League 1 Final A'),
    ...buildGroup(finalBIds, 'kr_k_league_1_final_b', 'K League 1 Final B'),
  ]
}

export function makeKrSingleTie(
  id: string,
  roundLabel: string,
  homeClubId: string,
  awayClubId: string,
  week: number
): { tie: KoreanPlayoffTie; fixture: MatchFixture } {
  return {
    tie: {
      id,
      roundLabel,
      isTwoLegged: false,
      homeClubId,
      awayClubId,
      fixtureId: id,
    },
    fixture: {
      id,
      competition: 'kr_playoff',
      roundName: roundLabel,
      matchday: 1,
      week,
      isMidweek: true,
      homeClubId,
      awayClubId,
      played: false,
    },
  }
}

export function makeKrTwoLegTie(
  id: string,
  roundLabel: string,
  homeClubId: string,
  awayClubId: string,
  leg1Week: number,
  leg2Week: number
): { tie: KoreanPlayoffTie; fixtures: MatchFixture[] } {
  const l1 = `${id}_leg1`
  const l2 = `${id}_leg2`
  return {
    tie: {
      id,
      roundLabel,
      isTwoLegged: true,
      homeClubId,
      awayClubId,
      leg1FixtureId: l1,
      leg2FixtureId: l2,
    },
    fixtures: [
      {
        id: l1,
        competition: 'kr_playoff',
        roundName: `${roundLabel} (Leg 1)`,
        matchday: 1,
        week: leg1Week,
        isMidweek: true,
        homeClubId,
        awayClubId,
        played: false,
      },
      {
        id: l2,
        competition: 'kr_playoff',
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
