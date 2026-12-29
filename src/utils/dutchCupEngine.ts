import type { Club, MatchFixture } from '../types/game'

export interface DutchCupTie {
  id: string
  cupKey: 'nl_knvb_beker' | 'nl_johan_cruyff_shield'
  roundKey: string
  roundLabel: string
  week: number
  isMidweek: boolean
  isNeutralVenue?: boolean
  homeClubId: string
  awayClubId: string
  fixtureId?: string
  winnerClubId?: string
  loserClubId?: string
}

export interface DutchCupCompetitionState {
  ties: DutchCupTie[]
  championClubId: string | null
  runnerUpClubId: string | null
  currentRoundKey: string
  eredivisieIds?: string[]
  playinSurvivors?: string[]
}

export interface DutchCupsState {
  knvbBeker: DutchCupCompetitionState
  johanCruyffShield: DutchCupCompetitionState
}

const KNVB_ROUND_META: Record<string, { label: string; week: number }> = {
  r1: { label: 'Babak 1 (KNVB Beker)', week: 7 },
  playin: { label: 'Play-in Babak 2', week: 10 },
  r32: { label: 'Babak 2 / 32 Besar', week: 14 },
  r16: { label: '16 Besar', week: 19 },
  qf: { label: 'Perempat Final', week: 25 },
  sf: { label: 'Semifinal', week: 31 },
  final: { label: 'Final KNVB Beker (De Kuip)', week: 35 },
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
  const tierRank = (l: string) => (l === 'nl_eredivisie' ? 1 : l === 'nl_eerste_divisie' ? 2 : 3)
  const ra = tierRank(a.league)
  const rb = tierRank(b.league)
  // Lower-tier club gets home advantage in KNVB Beker
  if (ra > rb) return { home: a, away: b }
  if (rb > ra) return { home: b, away: a }
  return Math.random() < 0.5 ? { home: a, away: b } : { home: b, away: a }
}

export function generateDutchCups(
  clubs: Club[],
  prevEreChampId?: string,
  prevKnvbChampId?: string,
  prevEreRunnerUpId?: string
): { cups: DutchCupsState; fixtures: MatchFixture[] } {
  const ereClubs = clubs.filter((c) => c.league === 'nl_eredivisie' && !c.isReserveTeam)
  // Jong teams are excluded from KNVB Beker
  const lowerNonJong = clubs.filter(
    (c) => (c.league === 'nl_eerste_divisie' || c.league === 'nl_tweede_divisie') && !c.isReserveTeam
  )

  const jcsHome = prevEreChampId && clubs.some((c) => c.id === prevEreChampId) ? prevEreChampId : 'nl-psv'
  let jcsAway = prevKnvbChampId && clubs.some((c) => c.id === prevKnvbChampId) ? prevKnvbChampId : 'nl-feyenoord'
  if (jcsAway === jcsHome) {
    jcsAway =
      prevEreRunnerUpId && prevEreRunnerUpId !== jcsHome && clubs.some((c) => c.id === prevEreRunnerUpId)
        ? prevEreRunnerUpId
        : jcsHome === 'nl-psv'
          ? 'nl-feyenoord'
          : 'nl-psv'
  }

  const jcsFixId = `nl_jcs_${jcsHome}_${jcsAway}`
  const jcsTie: DutchCupTie = {
    id: jcsFixId,
    cupKey: 'nl_johan_cruyff_shield',
    roundKey: 'final',
    roundLabel: 'Johan Cruyff Shield',
    week: 1,
    isMidweek: true,
    isNeutralVenue: false,
    homeClubId: jcsHome,
    awayClubId: jcsAway,
    fixtureId: jcsFixId,
  }
  const jcsFix: MatchFixture = {
    id: jcsFixId,
    competition: 'nl_johan_cruyff_shield',
    roundName: 'Johan Cruyff Shield',
    matchday: 1,
    week: 1,
    isMidweek: true,
    homeClubId: jcsHome,
    awayClubId: jcsAway,
    played: false,
  }

  // Round 1: 32 non-Jong clubs (16 Eerste Divisie + 16 Tweede Divisie) -> 16 ties -> 16 winners
  const r1Pool = shuffle(lowerNonJong)
  const r1Ties: DutchCupTie[] = []
  const r1Fixtures: MatchFixture[] = []
  for (let i = 0; i + 1 < r1Pool.length; i += 2) {
    const { home, away } = pickHomeAway(r1Pool[i]!, r1Pool[i + 1]!)
    const fid = `nl_knvb_r1_${i / 2}_${home.id}_${away.id}`
    r1Ties.push({
      id: fid,
      cupKey: 'nl_knvb_beker',
      roundKey: 'r1',
      roundLabel: KNVB_ROUND_META.r1!.label,
      week: KNVB_ROUND_META.r1!.week,
      isMidweek: true,
      homeClubId: home.id,
      awayClubId: away.id,
      fixtureId: fid,
    })
    r1Fixtures.push({
      id: fid,
      competition: 'nl_knvb_beker',
      roundName: KNVB_ROUND_META.r1!.label,
      matchday: 1,
      week: KNVB_ROUND_META.r1!.week,
      isMidweek: true,
      homeClubId: home.id,
      awayClubId: away.id,
      played: false,
    })
  }

  return {
    cups: {
      knvbBeker: {
        ties: r1Ties,
        championClubId: null,
        runnerUpClubId: null,
        currentRoundKey: 'r1',
        eredivisieIds: ereClubs.map((c) => c.id),
        playinSurvivors: [],
      },
      johanCruyffShield: {
        ties: [jcsTie],
        championClubId: null,
        runnerUpClubId: null,
        currentRoundKey: 'final',
      },
    },
    fixtures: [jcsFix, ...r1Fixtures],
  }
}

export function advanceKnvbBekerRound(
  cup: DutchCupCompetitionState,
  allClubs: Club[],
  fixtures: MatchFixture[]
): MatchFixture[] {
  if (cup.currentRoundKey === 'done') return []
  const currentTies = cup.ties.filter((t) => t.roundKey === cup.currentRoundKey)
  if (currentTies.length === 0) return []

  const fixMap = new Map(fixtures.map((f) => [f.id, f]))
  for (const tie of currentTies) {
    if (!tie.winnerClubId && tie.fixtureId) {
      const fix = fixMap.get(tie.fixtureId)
      if (!fix?.played) return []
      tie.winnerClubId = fix.winnerClubId ?? fix.homeClubId
      tie.loserClubId = tie.winnerClubId === tie.homeClubId ? tie.awayClubId : tie.homeClubId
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
    // 16 winners -> 4 lowest reputation play 2 play-in ties so 14 survive + 18 Eredivisie = 32 in r32
    if (winners.length === 16) {
      const sortedByRep = [...winners].sort(
        (a, b) => (clubMap.get(a)?.reputation ?? 60) - (clubMap.get(b)?.reputation ?? 60)
      )
      const playinFour = sortedByRep.slice(0, 4)
      cup.playinSurvivors = sortedByRep.slice(4)
      nextRoundKey = 'playin'
      nextPoolIds = playinFour
    } else {
      nextRoundKey = 'r32'
      nextPoolIds = [...winners, ...(cup.eredivisieIds ?? [])]
    }
  } else if (cup.currentRoundKey === 'playin') {
    nextRoundKey = 'r32'
    nextPoolIds = [...(cup.playinSurvivors ?? []), ...winners, ...(cup.eredivisieIds ?? [])]
  } else if (cup.currentRoundKey === 'r32') {
    nextRoundKey = 'r16'
    nextPoolIds = winners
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

  const meta = KNVB_ROUND_META[nextRoundKey]!
  const shuffled = shuffle(nextPoolIds)
  const newFixtures: MatchFixture[] = []

  for (let i = 0; i + 1 < shuffled.length; i += 2) {
    const a = clubMap.get(shuffled[i]!)
    const b = clubMap.get(shuffled[i + 1]!)
    if (!a || !b) continue
    const { home, away } = nextRoundKey === 'final' ? { home: a, away: b } : pickHomeAway(a, b)
    const fid = `nl_knvb_${nextRoundKey}_${i / 2}_${home.id}_${away.id}`
    cup.ties.push({
      id: fid,
      cupKey: 'nl_knvb_beker',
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
      competition: 'nl_knvb_beker',
      roundName: meta.label,
      matchday: 1,
      week: meta.week,
      isMidweek: nextRoundKey !== 'final',
      homeClubId: home.id,
      awayClubId: away.id,
      played: false,
    })
  }

  cup.currentRoundKey = nextRoundKey
  return newFixtures
}
