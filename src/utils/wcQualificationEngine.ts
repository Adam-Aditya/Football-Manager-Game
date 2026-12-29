import type {
  Confederation,
  InternationalGroup,
  InternationalGroupRow,
  InternationalMatch,
  InternationalTournamentState,
  NationalTeam,
  WcConfederationQualifierState,
  WcQualificationCycleState,
  WcQualifierRoundState,
} from '../types/game'

function addWeeksIsoWcq(baseDate: string, weeks: number): string {
  const [y, m, d] = baseDate.split('-').map(Number)
  const dt = new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1))
  dt.setUTCDate(dt.getUTCDate() + weeks * 7)
  return dt.toISOString().slice(0, 10)
}

function makeRow(teamId: string): InternationalGroupRow {
  return { teamId, played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, pts: 0 }
}

export function sortWcStandings(rows: InternationalGroupRow[]): InternationalGroupRow[] {
  return [...rows].sort((a, b) => {
    if (b.pts !== a.pts) return b.pts - a.pts
    const gdA = a.gf - a.ga
    const gdB = b.gf - b.ga
    if (gdB !== gdA) return gdB - gdA
    return b.gf - a.gf
  })
}

function roundRobinPairs(teamIds: string[]): Array<Array<[string, string]>> {
  const teams = [...teamIds]
  if (teams.length % 2 === 1) teams.push('BYE')
  const n = teams.length
  const rounds: Array<Array<[string, string]>> = []
  for (let r = 0; r < n - 1; r++) {
    const pairs: Array<[string, string]> = []
    for (let i = 0; i < n / 2; i++) {
      const a = teams[i]!
      const b = teams[n - 1 - i]!
      if (a !== 'BYE' && b !== 'BYE') {
        pairs.push(r % 2 === 0 ? [a, b] : [b, a])
      }
    }
    rounds.push(pairs)
    const last = teams.pop()!
    teams.splice(1, 0, last)
  }
  return rounds
}

function buildGroupMatches(
  conf: Confederation,
  roundNum: number,
  roundNamePrefix: string,
  groups: InternationalGroup[],
  homeAndAway: boolean,
  slots: Array<{ cycleYear: number; week: number }>,
  cycleStartYear: number
): InternationalMatch[] {
  const matches: InternationalMatch[] = []
  for (let gIdx = 0; gIdx < groups.length; gIdx++) {
    const grp = groups[gIdx]!
    const leg1 = roundRobinPairs(grp.teamIds)
    const allMatchdays = homeAndAway
      ? [...leg1, ...leg1.map((pairs) => pairs.map(([h, a]) => [a, h] as [string, string]))]
      : leg1

    allMatchdays.forEach((pairs, mdIdx) => {
      const slot = slots[mdIdx] ?? slots[slots.length - 1]!
      const year = cycleStartYear + (slot.cycleYear - 1)
      pairs.forEach(([h, a], mIdx) => {
        matches.push({
          id: `wcq_${conf.toLowerCase()}_r${roundNum}_g${gIdx}_md${mdIdx}_${mIdx}`,
          tournamentId: `wcq_${conf.toLowerCase()}`,
          tournamentName: `Kualifikasi PD ${conf} (${roundNamePrefix})`,
          ageGroup: 'Senior',
          stage: 'group',
          isOfficialSeniorMatch: true,
          groupName: grp.name,
          roundName: `${roundNamePrefix} • ${grp.name} • MD ${mdIdx + 1}`,
          week: slot.week,
          date: addWeeksIsoWcq(`${year}-08-01`, Math.max(0, slot.week - 1)),
          homeTeamId: h,
          awayTeamId: a,
          played: false,
          homeGoals: 0,
          awayGoals: 0,
          // Store cycleYear in id/date; matching checks week & cycleYear
        })
      })
    })
  }
  return matches
}

function buildTwoLegMatches(
  conf: Confederation,
  roundNum: number,
  roundLabel: string,
  pairs: Array<[string, string]>,
  cycleYear: number,
  leg1Week: number,
  leg2Week: number,
  cycleStartYear: number
): InternationalMatch[] {
  const year = cycleStartYear + (cycleYear - 1)
  const matches: InternationalMatch[] = []
  pairs.forEach(([a, b], idx) => {
    matches.push({
      id: `wcq_${conf.toLowerCase()}_r${roundNum}_t${idx}_l1`,
      tournamentId: `wcq_${conf.toLowerCase()}`,
      tournamentName: `Kualifikasi PD ${conf} (${roundLabel})`,
      ageGroup: 'Senior',
      stage: 'r16',
      isOfficialSeniorMatch: true,
      roundName: `${roundLabel} • Leg 1`,
      week: leg1Week,
      date: addWeeksIsoWcq(`${year}-08-01`, Math.max(0, leg1Week - 1)),
      homeTeamId: a,
      awayTeamId: b,
      played: false,
      homeGoals: 0,
      awayGoals: 0,
    })
    matches.push({
      id: `wcq_${conf.toLowerCase()}_r${roundNum}_t${idx}_l2`,
      tournamentId: `wcq_${conf.toLowerCase()}`,
      tournamentName: `Kualifikasi PD ${conf} (${roundLabel})`,
      ageGroup: 'Senior',
      stage: 'r16',
      isOfficialSeniorMatch: true,
      roundName: `${roundLabel} • Leg 2`,
      week: leg2Week,
      date: addWeeksIsoWcq(`${year}-08-01`, Math.max(0, leg2Week - 1)),
      homeTeamId: b,
      awayTeamId: a,
      played: false,
      homeGoals: 0,
      awayGoals: 0,
    })
  })
  return matches
}

function resolveTwoLegWinners(matches: InternationalMatch[], teamMap: Map<string, NationalTeam>): string[] {
  const winners: string[] = []
  for (let i = 0; i + 1 < matches.length; i += 2) {
    const l1 = matches[i]!
    const l2 = matches[i + 1]!
    const tA = l1.homeTeamId
    const tB = l1.awayTeamId
    const aggA = l1.homeGoals + l2.awayGoals
    const aggB = l1.awayGoals + l2.homeGoals
    if (aggA > aggB) {
      winners.push(tA)
    } else if (aggB > aggA) {
      winners.push(tB)
    } else {
      const rankA = teamMap.get(tA)?.fifaRanking ?? 100
      const rankB = teamMap.get(tB)?.fifaRanking ?? 100
      winners.push(rankA <= rankB ? tA : tB)
    }
  }
  return winners
}

function makeGroupsFromTeams(teamIds: string[], groupSizes: number[]): InternationalGroup[] {
  const groups: InternationalGroup[] = []
  // Snake seeding into groups
  const buckets: string[][] = groupSizes.map(() => [])
  let idx = 0
  let dir = 1
  for (const tid of teamIds) {
    buckets[idx]!.push(tid)
    if (buckets.length > 1) {
      if (dir === 1 && idx === buckets.length - 1) dir = -1
      else if (dir === -1 && idx === 0) dir = 1
      else idx += dir
    }
  }
  buckets.forEach((b, gIdx) => {
    groups.push({
      name: `Grup ${String.fromCharCode(65 + gIdx)}`,
      teamIds: b,
      standings: b.map(makeRow),
    })
  })
  return groups
}

function matchCycleYearFromDate(m: InternationalMatch, cycleStartYear: number): number {
  const y = Number(m.date.slice(0, 4)) || cycleStartYear
  return y - cycleStartYear + 1
}

export function initializeWcQualificationCycle(
  nationalTeams: NationalTeam[],
  cycleStartYear: number
): WcQualificationCycleState {
  const byConf = (conf: Confederation) =>
    [...nationalTeams]
      .filter((t) => t.confederation === conf)
      .sort((a, b) => a.fifaRanking - b.fifaRanking)
      .map((t) => t.id)

  const afcIds = byConf('AFC') // 46
  const uefaIds = byConf('UEFA') // 55
  const conmebolIds = byConf('CONMEBOL') // 10
  const concacafIds = byConf('CONCACAF') // 35
  const cafIds = byConf('CAF') // 54
  const ofcIds = byConf('OFC') // 11

  // AFC Round 1: Rank 27-46 (20 teams -> 10 two-leg ties in Cycle 1 W1)
  const afcR1Pool = afcIds.slice(26, 46)
  const afcR1Pairs: Array<[string, string]> = []
  for (let i = 0; i < 10 && i + 10 < afcR1Pool.length; i++) {
    afcR1Pairs.push([afcR1Pool[i]!, afcR1Pool[19 - i]!])
  }
  const afcR1: WcQualifierRoundState = {
    roundNumber: 1,
    roundLabel: 'Round 1 (20 Tim)',
    format: 'two_leg',
    cycleYears: [1],
    groups: [],
    matches: buildTwoLegMatches('AFC', 1, 'Round 1', afcR1Pairs, 1, 7, 8, cycleStartYear),
    completed: false,
    advancingIds: [],
  }

  // OFC Round 1: Rank 8-11 (4 teams -> SF + Final 1-leg in Cycle 1 W2 & W3)
  const ofcR1Pool = ofcIds.slice(7, 11)
  const ofcR1Matches: InternationalMatch[] = ofcR1Pool.length >= 4
    ? [
        {
          id: `wcq_ofc_r1_sf0`,
          tournamentId: 'wcq_ofc',
          tournamentName: 'Kualifikasi PD OFC (Round 1)',
          ageGroup: 'Senior',
          stage: 'sf',
          isOfficialSeniorMatch: true,
          roundName: 'Round 1 • Semifinal 1',
          week: 15,
          date: `${cycleStartYear}-W15`,
          homeTeamId: ofcR1Pool[0]!,
          awayTeamId: ofcR1Pool[3]!,
          played: false,
          homeGoals: 0,
          awayGoals: 0,
        },
        {
          id: `wcq_ofc_r1_sf1`,
          tournamentId: 'wcq_ofc',
          tournamentName: 'Kualifikasi PD OFC (Round 1)',
          ageGroup: 'Senior',
          stage: 'sf',
          isOfficialSeniorMatch: true,
          roundName: 'Round 1 • Semifinal 2',
          week: 15,
          date: `${cycleStartYear}-W15`,
          homeTeamId: ofcR1Pool[1]!,
          awayTeamId: ofcR1Pool[2]!,
          played: false,
          homeGoals: 0,
          awayGoals: 0,
        },
      ]
    : []
  const ofcR1: WcQualifierRoundState = {
    roundNumber: 1,
    roundLabel: 'Round 1 (4 Tim)',
    format: 'knockout_1leg',
    cycleYears: [1],
    groups: [],
    matches: ofcR1Matches,
    completed: false,
    advancingIds: [],
  }

  // CONCACAF Round 1: Rank 26-35 (10 teams -> 5 two-leg ties in Cycle 1 W3 & W4)
  const concR1Pool = concacafIds.slice(25, 35)
  const concR1Pairs: Array<[string, string]> = []
  for (let i = 0; i < 5 && i + 5 < concR1Pool.length; i++) {
    concR1Pairs.push([concR1Pool[i]!, concR1Pool[9 - i]!])
  }
  const concacafR1: WcQualifierRoundState = {
    roundNumber: 1,
    roundLabel: 'Round 1 (10 Tim)',
    format: 'two_leg',
    cycleYears: [1],
    groups: [],
    matches: buildTwoLegMatches('CONCACAF', 1, 'Round 1', concR1Pairs, 1, 32, 39, cycleStartYear),
    completed: false,
    advancingIds: [],
  }

  // CONMEBOL Round 1: 10 teams, 18 matchdays across Cycle 1, 2, 3
  const conmebolGroups = makeGroupsFromTeams(conmebolIds, [10])
  const conmebolSlots: Array<{ cycleYear: number; week: number }> = [
    { cycleYear: 1, week: 7 }, { cycleYear: 1, week: 8 }, { cycleYear: 1, week: 15 }, { cycleYear: 1, week: 32 }, { cycleYear: 1, week: 39 }, { cycleYear: 1, week: 39 },
    { cycleYear: 2, week: 7 }, { cycleYear: 2, week: 8 }, { cycleYear: 2, week: 15 }, { cycleYear: 2, week: 32 }, { cycleYear: 2, week: 32 }, { cycleYear: 2, week: 39 },
    { cycleYear: 3, week: 7 }, { cycleYear: 3, week: 8 }, { cycleYear: 3, week: 15 }, { cycleYear: 3, week: 15 }, { cycleYear: 3, week: 32 }, { cycleYear: 3, week: 39 },
  ]
  const conmebolR1: WcQualifierRoundState = {
    roundNumber: 1,
    roundLabel: 'Round 1 (Liga 10 Tim)',
    format: 'single_league',
    cycleYears: [1, 2, 3],
    groups: conmebolGroups,
    matches: buildGroupMatches('CONMEBOL', 1, 'Round 1', conmebolGroups, true, conmebolSlots, cycleStartYear),
    completed: false,
    advancingIds: [],
  }

  // CAF Round 1: 54 teams -> 9 groups x 6 teams (10 matchdays in Cycle 2 & 3)
  const cafGroups = makeGroupsFromTeams(cafIds, [6, 6, 6, 6, 6, 6, 6, 6, 6])
  const cafSlots: Array<{ cycleYear: number; week: number }> = [
    { cycleYear: 2, week: 7 }, { cycleYear: 2, week: 8 }, { cycleYear: 2, week: 15 }, { cycleYear: 2, week: 32 }, { cycleYear: 2, week: 39 },
    { cycleYear: 3, week: 7 }, { cycleYear: 3, week: 8 }, { cycleYear: 3, week: 15 }, { cycleYear: 3, week: 32 }, { cycleYear: 3, week: 39 },
  ]
  const cafR1: WcQualifierRoundState = {
    roundNumber: 1,
    roundLabel: 'Round 1 (54 Tim • 9 Grup)',
    format: 'group_home_away',
    cycleYears: [2, 3],
    groups: cafGroups,
    matches: buildGroupMatches('CAF', 1, 'Round 1', cafGroups, true, cafSlots, cycleStartYear),
    completed: false,
    advancingIds: [],
  }

  // UEFA Round 1: 55 teams -> 12 groups (7 x 5 + 5 x 4) across Cycle 3 & 4
  const uefaGroups = makeGroupsFromTeams(uefaIds, [5, 5, 5, 5, 5, 5, 5, 4, 4, 4, 4, 4])
  const uefaSlots: Array<{ cycleYear: number; week: number }> = [
    { cycleYear: 3, week: 7 }, { cycleYear: 3, week: 8 }, { cycleYear: 3, week: 15 }, { cycleYear: 3, week: 32 }, { cycleYear: 3, week: 39 },
    { cycleYear: 4, week: 7 }, { cycleYear: 4, week: 8 }, { cycleYear: 4, week: 15 }, { cycleYear: 4, week: 15 }, { cycleYear: 4, week: 15 },
  ]
  const uefaR1: WcQualifierRoundState = {
    roundNumber: 1,
    roundLabel: 'Round 1 (55 Tim • 12 Grup)',
    format: 'group_home_away',
    cycleYears: [3, 4],
    groups: uefaGroups,
    matches: buildGroupMatches('UEFA', 1, 'Round 1', uefaGroups, true, uefaSlots, cycleStartYear),
    completed: false,
    advancingIds: [],
  }

  return {
    cycleStartYear,
    confederations: {
      AFC: { confederation: 'AFC', totalTeams: afcIds.length, directSlots: 8, playoffSlots: 1, currentRound: 1, rounds: [afcR1], qualifiedTeamIds: [], playoffTeamIds: [], completed: false },
      UEFA: { confederation: 'UEFA', totalTeams: uefaIds.length, directSlots: 16, playoffSlots: 0, currentRound: 1, rounds: [uefaR1], qualifiedTeamIds: [], playoffTeamIds: [], completed: false },
      CONMEBOL: { confederation: 'CONMEBOL', totalTeams: conmebolIds.length, directSlots: 6, playoffSlots: 1, currentRound: 1, rounds: [conmebolR1], qualifiedTeamIds: [], playoffTeamIds: [], completed: false },
      CONCACAF: { confederation: 'CONCACAF', totalTeams: concacafIds.length, directSlots: 6, playoffSlots: 2, currentRound: 1, rounds: [concacafR1], qualifiedTeamIds: [], playoffTeamIds: [], completed: false },
      CAF: { confederation: 'CAF', totalTeams: cafIds.length, directSlots: 9, playoffSlots: 1, currentRound: 1, rounds: [cafR1], qualifiedTeamIds: [], playoffTeamIds: [], completed: false },
      OFC: { confederation: 'OFC', totalTeams: ofcIds.length, directSlots: 1, playoffSlots: 1, currentRound: 1, rounds: [ofcR1], qualifiedTeamIds: [], playoffTeamIds: [], completed: false },
    },
    intercontinental: {
      participantIds: [],
      byeIds: [],
      sfMatches: [],
      finalMatches: [],
      qualifiedTeamIds: [],
      completed: false,
    },
    final48QualifiedIds: [],
  }
}

function getWinner(m: InternationalMatch): string {
  if (m.homeGoals > m.awayGoals) return m.homeTeamId
  if (m.awayGoals > m.homeGoals) return m.awayTeamId
  return m.penaltyWinnerId ?? m.homeTeamId
}

function getLoser(m: InternationalMatch): string {
  const w = getWinner(m)
  return w === m.homeTeamId ? m.awayTeamId : m.homeTeamId
}

function updateGroupRowFromMatch(groups: InternationalGroup[], m: InternationalMatch) {
  if (m.stage !== 'group' || !m.groupName) return
  const grp = groups.find((g) => g.name === m.groupName)
  const h = grp?.standings.find((r) => r.teamId === m.homeTeamId)
  const a = grp?.standings.find((r) => r.teamId === m.awayTeamId)
  if (!h || !a) return
  h.played += 1
  a.played += 1
  h.gf += m.homeGoals
  h.ga += m.awayGoals
  a.gf += m.awayGoals
  a.ga += m.homeGoals
  if (m.homeGoals > m.awayGoals) {
    h.won += 1
    h.pts += 3
    a.lost += 1
  } else if (m.awayGoals > m.homeGoals) {
    a.won += 1
    a.pts += 3
    h.lost += 1
  } else {
    h.drawn += 1
    a.drawn += 1
    h.pts += 1
    a.pts += 1
  }
}

function advanceConfederationState(
  confState: WcConfederationQualifierState,
  nationalTeams: NationalTeam[],
  teamMap: Map<string, NationalTeam>,
  cycleStartYear: number,
  tournaments: InternationalTournamentState[]
): void {
  if (confState.completed) return
  const curRound = confState.rounds.find((r) => r.roundNumber === confState.currentRound)
  if (!curRound || curRound.matches.some((m) => !m.played)) return

  // Handle internal 2-stage 1-leg knockout rounds (OFC R1, OFC R3, CAF R2, UEFA R2)
  if (curRound.format === 'knockout_1leg' && !curRound.matches.some((m) => m.stage === 'final')) {
    const sfs = curRound.matches.filter((m) => m.stage === 'sf')
    const yr = curRound.cycleYears[0] ?? 1
    const year = cycleStartYear + (yr - 1)
    for (let i = 0; i + 1 < sfs.length; i += 2) {
      const w1 = getWinner(sfs[i]!)
      const w2 = getWinner(sfs[i + 1]!)
      curRound.matches.push({
        id: `wcq_${confState.confederation.toLowerCase()}_r${curRound.roundNumber}_fin_${i}`,
        tournamentId: `wcq_${confState.confederation.toLowerCase()}`,
        tournamentName: `Kualifikasi PD ${confState.confederation} (${curRound.roundLabel})`,
        ageGroup: 'Senior',
        stage: 'final',
        isOfficialSeniorMatch: true,
        roundName: `${curRound.roundLabel} • Final${sfs.length > 2 ? ` Path ${i / 2 + 1}` : ''}`,
        week: sfs[i]!.week,
        date: addWeeksIsoWcq(`${year}-08-01`, Math.max(0, sfs[i]!.week - 1)),
        homeTeamId: w1,
        awayTeamId: w2,
        played: false,
        homeGoals: 0,
        awayGoals: 0,
      })
    }
    return
  }

  curRound.completed = true
  const confRanked = [...nationalTeams]
    .filter((t) => t.confederation === confState.confederation)
    .sort((a, b) => a.fifaRanking - b.fifaRanking)
    .map((t) => t.id)

  if (confState.confederation === 'AFC') {
    if (curRound.roundNumber === 1) {
      const winners = resolveTwoLegWinners(curRound.matches, teamMap)
      curRound.advancingIds = winners
      const r2Pool = [...confRanked.slice(0, 26), ...winners]
      const r2Groups = makeGroupsFromTeams(r2Pool, Array(9).fill(4))
      const r2Slots = [
        { cycleYear: 2, week: 7 }, { cycleYear: 2, week: 8 }, { cycleYear: 2, week: 15 },
        { cycleYear: 2, week: 32 }, { cycleYear: 2, week: 39 }, { cycleYear: 2, week: 39 },
      ]
      confState.rounds.push({
        roundNumber: 2,
        roundLabel: 'Round 2 (36 Tim • 9 Grup)',
        format: 'group_home_away',
        cycleYears: [2],
        groups: r2Groups,
        matches: buildGroupMatches('AFC', 2, 'Round 2', r2Groups, true, r2Slots, cycleStartYear),
        completed: false,
        advancingIds: [],
      })
      confState.currentRound = 2
    } else if (curRound.roundNumber === 2) {
      const adv: string[] = []
      for (const g of curRound.groups) {
        const s = sortWcStandings(g.standings)
        if (s[0]) adv.push(s[0].teamId)
        if (s[1]) adv.push(s[1].teamId)
      }
      curRound.advancingIds = adv
      const r3Groups = makeGroupsFromTeams(adv, [6, 6, 6])
      const r3Slots = [
        { cycleYear: 3, week: 7 }, { cycleYear: 3, week: 7 }, { cycleYear: 3, week: 8 }, { cycleYear: 3, week: 8 },
        { cycleYear: 3, week: 15 }, { cycleYear: 3, week: 15 }, { cycleYear: 3, week: 32 }, { cycleYear: 3, week: 32 },
        { cycleYear: 3, week: 39 }, { cycleYear: 3, week: 39 },
      ]
      confState.rounds.push({
        roundNumber: 3,
        roundLabel: 'Round 3 (18 Tim • 3 Grup)',
        format: 'group_home_away',
        cycleYears: [3],
        groups: r3Groups,
        matches: buildGroupMatches('AFC', 3, 'Round 3', r3Groups, true, r3Slots, cycleStartYear),
        completed: false,
        advancingIds: [],
      })
      confState.currentRound = 3
    } else if (curRound.roundNumber === 3) {
      const r4Pool: string[] = []
      for (const g of curRound.groups) {
        const s = sortWcStandings(g.standings)
        if (s[0]) confState.qualifiedTeamIds.push(s[0].teamId)
        if (s[1]) confState.qualifiedTeamIds.push(s[1].teamId)
        if (s[2]) r4Pool.push(s[2].teamId)
        if (s[3]) r4Pool.push(s[3].teamId)
      }
      curRound.advancingIds = r4Pool
      const r4Groups = makeGroupsFromTeams(r4Pool, [3, 3])
      const r4Slots = [{ cycleYear: 4, week: 7 }, { cycleYear: 4, week: 7 }, { cycleYear: 4, week: 8 }]
      confState.rounds.push({
        roundNumber: 4,
        roundLabel: 'Round 4 (6 Tim • 2 Grup)',
        format: 'group_single',
        cycleYears: [4],
        groups: r4Groups,
        matches: buildGroupMatches('AFC', 4, 'Round 4', r4Groups, false, r4Slots, cycleStartYear),
        completed: false,
        advancingIds: [],
      })
      confState.currentRound = 4
    } else if (curRound.roundNumber === 4) {
      const r5Pair: string[] = []
      for (const g of curRound.groups) {
        const s = sortWcStandings(g.standings)
        if (s[0]) confState.qualifiedTeamIds.push(s[0].teamId)
        if (s[1]) r5Pair.push(s[1].teamId)
      }
      curRound.advancingIds = r5Pair
      confState.rounds.push({
        roundNumber: 5,
        roundLabel: 'Round 5 (Play-off Asia)',
        format: 'two_leg',
        cycleYears: [4],
        groups: [],
        matches: r5Pair.length >= 2 ? buildTwoLegMatches('AFC', 5, 'Round 5', [[r5Pair[0]!, r5Pair[1]!]], 4, 15, 15, cycleStartYear) : [],
        completed: false,
        advancingIds: [],
      })
      confState.currentRound = 5
    } else if (curRound.roundNumber === 5) {
      const w = resolveTwoLegWinners(curRound.matches, teamMap)
      if (w[0]) confState.playoffTeamIds.push(w[0])
      confState.completed = true
    }
    return
  }

  if (confState.confederation === 'UEFA') {
    if (curRound.roundNumber === 1) {
      const runnersUp: string[] = []
      for (const g of curRound.groups) {
        const s = sortWcStandings(g.standings)
        if (s[0]) confState.qualifiedTeamIds.push(s[0].teamId)
        if (s[1]) runnersUp.push(s[1].teamId)
      }
      // 4 best UEFA Nations League / highest FIFA ranked teams not yet qualified or runner-up
      const used = new Set([...confState.qualifiedTeamIds, ...runnersUp])
      const nlBonus: string[] = []
      const unl = tournaments.find((t) => t.id === 'uefa_nations_league')
      if (unl) {
        for (const tid of unl.participantIds) {
          if (!used.has(tid) && nlBonus.length < 4) {
            nlBonus.push(tid)
            used.add(tid)
          }
        }
      }
      for (const tid of confRanked) {
        if (!used.has(tid) && nlBonus.length < 4) {
          nlBonus.push(tid)
          used.add(tid)
        }
      }
      const r2Pool = [...runnersUp, ...nlBonus].slice(0, 16)
      curRound.advancingIds = r2Pool
      const sfMatches: InternationalMatch[] = []
      for (let p = 0; p < 4; p++) {
        const pTeams = r2Pool.slice(p * 4, p * 4 + 4)
        if (pTeams.length >= 4) {
          sfMatches.push(
            {
              id: `wcq_uefa_r2_p${p}_sf0`,
              tournamentId: 'wcq_uefa',
              tournamentName: 'Kualifikasi PD UEFA (Round 2 Play-off)',
              ageGroup: 'Senior',
              stage: 'sf',
              isOfficialSeniorMatch: true,
              roundName: `Round 2 • Path ${String.fromCharCode(65 + p)} SF 1`,
              week: 32,
              date: `${cycleStartYear + 3}-W32`,
              homeTeamId: pTeams[0]!,
              awayTeamId: pTeams[3]!,
              played: false,
              homeGoals: 0,
              awayGoals: 0,
            },
            {
              id: `wcq_uefa_r2_p${p}_sf1`,
              tournamentId: 'wcq_uefa',
              tournamentName: 'Kualifikasi PD UEFA (Round 2 Play-off)',
              ageGroup: 'Senior',
              stage: 'sf',
              isOfficialSeniorMatch: true,
              roundName: `Round 2 • Path ${String.fromCharCode(65 + p)} SF 2`,
              week: 32,
              date: `${cycleStartYear + 3}-W32`,
              homeTeamId: pTeams[1]!,
              awayTeamId: pTeams[2]!,
              played: false,
              homeGoals: 0,
              awayGoals: 0,
            }
          )
        }
      }
      confState.rounds.push({
        roundNumber: 2,
        roundLabel: 'Round 2 (Play-off 16 Tim • 4 Path)',
        format: 'knockout_1leg',
        cycleYears: [4],
        groups: [],
        matches: sfMatches,
        completed: false,
        advancingIds: [],
      })
      confState.currentRound = 2
    } else if (curRound.roundNumber === 2) {
      const fins = curRound.matches.filter((m) => m.stage === 'final')
      for (const f of fins) confState.qualifiedTeamIds.push(getWinner(f))
      confState.completed = true
    }
    return
  }

  if (confState.confederation === 'CONMEBOL') {
    const s = sortWcStandings(curRound.groups[0]!.standings)
    confState.qualifiedTeamIds = s.slice(0, 6).map((r) => r.teamId)
    if (s[6]) confState.playoffTeamIds = [s[6].teamId]
    confState.completed = true
    return
  }

  if (confState.confederation === 'CONCACAF') {
    if (curRound.roundNumber === 1) {
      const winners = resolveTwoLegWinners(curRound.matches, teamMap)
      curRound.advancingIds = winners
      const r2Pool = [...confRanked.slice(0, 25), ...winners]
      const r2Groups = makeGroupsFromTeams(r2Pool, Array(6).fill(5))
      const r2Slots = [
        { cycleYear: 2, week: 7 }, { cycleYear: 2, week: 8 }, { cycleYear: 2, week: 15 }, { cycleYear: 2, week: 32 },
      ]
      confState.rounds.push({
        roundNumber: 2,
        roundLabel: 'Round 2 (30 Tim • 6 Grup)',
        format: 'group_single',
        cycleYears: [2],
        groups: r2Groups,
        matches: buildGroupMatches('CONCACAF', 2, 'Round 2', r2Groups, false, r2Slots, cycleStartYear),
        completed: false,
        advancingIds: [],
      })
      confState.currentRound = 2
    } else if (curRound.roundNumber === 2) {
      const adv: string[] = []
      for (const g of curRound.groups) {
        const s = sortWcStandings(g.standings)
        if (s[0]) adv.push(s[0].teamId)
        if (s[1]) adv.push(s[1].teamId)
      }
      curRound.advancingIds = adv
      const r3Groups = makeGroupsFromTeams(adv, [4, 4, 4])
      const r3Slots = [
        { cycleYear: 3, week: 7 }, { cycleYear: 3, week: 8 }, { cycleYear: 3, week: 15 },
        { cycleYear: 3, week: 32 }, { cycleYear: 3, week: 39 }, { cycleYear: 3, week: 39 },
      ]
      confState.rounds.push({
        roundNumber: 3,
        roundLabel: 'Round 3 (12 Tim • 3 Grup)',
        format: 'group_home_away',
        cycleYears: [3],
        groups: r3Groups,
        matches: buildGroupMatches('CONCACAF', 3, 'Round 3', r3Groups, true, r3Slots, cycleStartYear),
        completed: false,
        advancingIds: [],
      })
      confState.currentRound = 3
    } else if (curRound.roundNumber === 3) {
      const thirds: InternationalGroupRow[] = []
      for (const g of curRound.groups) {
        const s = sortWcStandings(g.standings)
        if (s[0]) confState.qualifiedTeamIds.push(s[0].teamId)
        if (s[1]) confState.qualifiedTeamIds.push(s[1].teamId)
        if (s[2]) thirds.push(s[2])
      }
      confState.playoffTeamIds = sortWcStandings(thirds).slice(0, 2).map((r) => r.teamId)
      confState.completed = true
    }
    return
  }

  if (confState.confederation === 'CAF') {
    if (curRound.roundNumber === 1) {
      const runners: InternationalGroupRow[] = []
      for (const g of curRound.groups) {
        const s = sortWcStandings(g.standings)
        if (s[0]) confState.qualifiedTeamIds.push(s[0].teamId)
        if (s[1]) runners.push(s[1])
      }
      const top4Runners = sortWcStandings(runners).slice(0, 4).map((r) => r.teamId)
      curRound.advancingIds = top4Runners
      confState.rounds.push({
        roundNumber: 2,
        roundLabel: 'Round 2 (Play-off Afrika • 4 Tim)',
        format: 'knockout_1leg',
        cycleYears: [4],
        groups: [],
        matches: top4Runners.length >= 4
          ? [
              {
                id: 'wcq_caf_r2_sf0',
                tournamentId: 'wcq_caf',
                tournamentName: 'Kualifikasi PD CAF (Round 2 Play-off)',
                ageGroup: 'Senior',
                stage: 'sf',
                isOfficialSeniorMatch: true,
                roundName: 'Round 2 • Semifinal 1',
                week: 7,
                date: `${cycleStartYear + 3}-W07`,
                homeTeamId: top4Runners[0]!,
                awayTeamId: top4Runners[3]!,
                played: false,
                homeGoals: 0,
                awayGoals: 0,
              },
              {
                id: 'wcq_caf_r2_sf1',
                tournamentId: 'wcq_caf',
                tournamentName: 'Kualifikasi PD CAF (Round 2 Play-off)',
                ageGroup: 'Senior',
                stage: 'sf',
                isOfficialSeniorMatch: true,
                roundName: 'Round 2 • Semifinal 2',
                week: 7,
                date: `${cycleStartYear + 3}-W07`,
                homeTeamId: top4Runners[1]!,
                awayTeamId: top4Runners[2]!,
                played: false,
                homeGoals: 0,
                awayGoals: 0,
              },
            ]
          : [],
        completed: false,
        advancingIds: [],
      })
      confState.currentRound = 2
    } else if (curRound.roundNumber === 2) {
      const fin = curRound.matches.find((m) => m.stage === 'final')
      if (fin) confState.playoffTeamIds = [getWinner(fin)]
      confState.completed = true
    }
    return
  }

  if (confState.confederation === 'OFC') {
    if (curRound.roundNumber === 1) {
      const fin = curRound.matches.find((m) => m.stage === 'final')
      const winner = fin ? getWinner(fin) : confRanked[7]!
      curRound.advancingIds = [winner]
      const r2Pool = [...confRanked.slice(0, 7), winner]
      const r2Groups = makeGroupsFromTeams(r2Pool, [4, 4])
      const r2Slots = [{ cycleYear: 2, week: 7 }, { cycleYear: 2, week: 8 }, { cycleYear: 2, week: 15 }]
      confState.rounds.push({
        roundNumber: 2,
        roundLabel: 'Round 2 (8 Tim • 2 Grup)',
        format: 'group_single',
        cycleYears: [2],
        groups: r2Groups,
        matches: buildGroupMatches('OFC', 2, 'Round 2', r2Groups, false, r2Slots, cycleStartYear),
        completed: false,
        advancingIds: [],
      })
      confState.currentRound = 2
    } else if (curRound.roundNumber === 2) {
      const adv: string[] = []
      for (const g of curRound.groups) {
        const s = sortWcStandings(g.standings)
        if (s[0]) adv.push(s[0].teamId)
        if (s[1]) adv.push(s[1].teamId)
      }
      curRound.advancingIds = adv
      confState.rounds.push({
        roundNumber: 3,
        roundLabel: 'Round 3 (Final Stage • 4 Tim)',
        format: 'knockout_1leg',
        cycleYears: [3],
        groups: [],
        matches: adv.length >= 4
          ? [
              {
                id: 'wcq_ofc_r3_sf0',
                tournamentId: 'wcq_ofc',
                tournamentName: 'Kualifikasi PD OFC (Round 3 Final Stage)',
                ageGroup: 'Senior',
                stage: 'sf',
                isOfficialSeniorMatch: true,
                roundName: 'Round 3 • Semifinal 1',
                week: 32,
                date: `${cycleStartYear + 2}-W32`,
                homeTeamId: adv[0]!,
                awayTeamId: adv[3]!,
                played: false,
                homeGoals: 0,
                awayGoals: 0,
              },
              {
                id: 'wcq_ofc_r3_sf1',
                tournamentId: 'wcq_ofc',
                tournamentName: 'Kualifikasi PD OFC (Round 3 Final Stage)',
                ageGroup: 'Senior',
                stage: 'sf',
                isOfficialSeniorMatch: true,
                roundName: 'Round 3 • Semifinal 2',
                week: 32,
                date: `${cycleStartYear + 2}-W32`,
                homeTeamId: adv[1]!,
                awayTeamId: adv[2]!,
                played: false,
                homeGoals: 0,
                awayGoals: 0,
              },
            ]
          : [],
        completed: false,
        advancingIds: [],
      })
      confState.currentRound = 3
    } else if (curRound.roundNumber === 3) {
      const fin = curRound.matches.find((m) => m.stage === 'final')
      if (fin) {
        confState.qualifiedTeamIds = [getWinner(fin)]
        confState.playoffTeamIds = [getLoser(fin)]
      }
      confState.completed = true
    }
  }
}

export function simulateWcQualificationWeek(
  wcq: WcQualificationCycleState | undefined,
  nationalTeams: NationalTeam[],
  teamMap: Map<string, NationalTeam>,
  cycleYear: number,
  week: number,
  tournaments: InternationalTournamentState[],
  simulateMatchFn: (m: InternationalMatch, h: NationalTeam, a: NationalTeam, isKo: boolean) => void
): { simulatedCount: number; busyTeamIds: Set<string> } {
  const busyTeamIds = new Set<string>()
  if (!wcq) return { simulatedCount: 0, busyTeamIds }

  let simulatedCount = 0
  const confList = Object.values(wcq.confederations)

  for (const confState of confList) {
    for (let pass = 0; pass < 2; pass++) {
      if (confState.completed) break
      const curRound = confState.rounds.find((r) => r.roundNumber === confState.currentRound)
      if (!curRound) break
      for (const m of curRound.matches) {
        const mCy = matchCycleYearFromDate(m, wcq.cycleStartYear)
        if (!m.played && (mCy < cycleYear || (mCy === cycleYear && m.week <= week))) {
          const home = teamMap.get(m.homeTeamId)
          const away = teamMap.get(m.awayTeamId)
          if (!home || !away) continue
          simulateMatchFn(m, home, away, m.stage !== 'group')
          updateGroupRowFromMatch(curRound.groups, m)
          busyTeamIds.add(home.id)
          busyTeamIds.add(away.id)
          simulatedCount += 1
        }
      }
      advanceConfederationState(confState, nationalTeams, teamMap, wcq.cycleStartYear, tournaments)
    }
  }

  // Initialize Intercontinental Play-off (6 teams -> 2) once all playoff slots are ready in Cycle 4
  const ic = wcq.intercontinental
  if (!ic.completed) {
    if (ic.participantIds.length === 0) {
      const allPlayoffTeams = [
        ...wcq.confederations.AFC.playoffTeamIds,
        ...wcq.confederations.CAF.playoffTeamIds,
        ...wcq.confederations.CONCACAF.playoffTeamIds,
        ...wcq.confederations.CONMEBOL.playoffTeamIds,
        ...wcq.confederations.OFC.playoffTeamIds,
      ]
      if (allPlayoffTeams.length === 6) {
        const seeded = [...allPlayoffTeams].sort(
          (a, b) => (teamMap.get(a)?.fifaRanking ?? 200) - (teamMap.get(b)?.fifaRanking ?? 200)
        )
        ic.participantIds = seeded
        ic.byeIds = seeded.slice(0, 2)
        const sfTeams = seeded.slice(2, 6)
        ic.sfMatches = [
          {
            id: `wcq_ic_sf0`,
            tournamentId: 'wcq_intercontinental',
            tournamentName: 'Play-off Antar-Konfederasi FIFA',
            ageGroup: 'Senior',
            stage: 'sf',
            isOfficialSeniorMatch: true,
            roundName: 'Semifinal 1',
            week: 32,
            date: `${wcq.cycleStartYear + 3}-W32`,
            homeTeamId: sfTeams[0]!,
            awayTeamId: sfTeams[3]!,
            played: false,
            homeGoals: 0,
            awayGoals: 0,
          },
          {
            id: `wcq_ic_sf1`,
            tournamentId: 'wcq_intercontinental',
            tournamentName: 'Play-off Antar-Konfederasi FIFA',
            ageGroup: 'Senior',
            stage: 'sf',
            isOfficialSeniorMatch: true,
            roundName: 'Semifinal 2',
            week: 32,
            date: `${wcq.cycleStartYear + 3}-W32`,
            homeTeamId: sfTeams[1]!,
            awayTeamId: sfTeams[2]!,
            played: false,
            homeGoals: 0,
            awayGoals: 0,
          },
        ]
      }
    }

    if (ic.sfMatches.length > 0 && cycleYear >= 4) {
      for (const m of ic.sfMatches) {
        if (!m.played && m.week <= week) {
          const h = teamMap.get(m.homeTeamId)
          const a = teamMap.get(m.awayTeamId)
          if (h && a) {
            simulateMatchFn(m, h, a, true)
            busyTeamIds.add(h.id)
            busyTeamIds.add(a.id)
            simulatedCount += 1
          }
        }
      }
      if (ic.finalMatches.length === 0 && ic.sfMatches.every((m) => m.played)) {
        const w0 = getWinner(ic.sfMatches[0]!)
        const w1 = getWinner(ic.sfMatches[1]!)
        ic.finalMatches = [
          {
            id: `wcq_ic_fin0`,
            tournamentId: 'wcq_intercontinental',
            tournamentName: 'Play-off Antar-Konfederasi FIFA',
            ageGroup: 'Senior',
            stage: 'final',
            isOfficialSeniorMatch: true,
            roundName: 'Final 1',
            week: 32,
            date: `${wcq.cycleStartYear + 3}-W32`,
            homeTeamId: ic.byeIds[0]!,
            awayTeamId: w0,
            played: false,
            homeGoals: 0,
            awayGoals: 0,
          },
          {
            id: `wcq_ic_fin1`,
            tournamentId: 'wcq_intercontinental',
            tournamentName: 'Play-off Antar-Konfederasi FIFA',
            ageGroup: 'Senior',
            stage: 'final',
            isOfficialSeniorMatch: true,
            roundName: 'Final 2',
            week: 32,
            date: `${wcq.cycleStartYear + 3}-W32`,
            homeTeamId: ic.byeIds[1]!,
            awayTeamId: w1,
            played: false,
            homeGoals: 0,
            awayGoals: 0,
          },
        ]
      }
      for (const m of ic.finalMatches) {
        if (!m.played && m.week <= week) {
          const h = teamMap.get(m.homeTeamId)
          const a = teamMap.get(m.awayTeamId)
          if (h && a) {
            simulateMatchFn(m, h, a, true)
            busyTeamIds.add(h.id)
            busyTeamIds.add(a.id)
            simulatedCount += 1
          }
        }
      }
      if (ic.finalMatches.length === 2 && ic.finalMatches.every((m) => m.played)) {
        ic.qualifiedTeamIds = [getWinner(ic.finalMatches[0]!), getWinner(ic.finalMatches[1]!)]
        ic.completed = true
        const combined = new Set<string>([
          ...wcq.confederations.AFC.qualifiedTeamIds,
          ...wcq.confederations.UEFA.qualifiedTeamIds,
          ...wcq.confederations.CONMEBOL.qualifiedTeamIds,
          ...wcq.confederations.CONCACAF.qualifiedTeamIds,
          ...wcq.confederations.CAF.qualifiedTeamIds,
          ...wcq.confederations.OFC.qualifiedTeamIds,
          ...ic.qualifiedTeamIds,
        ])
        wcq.final48QualifiedIds = Array.from(combined)
      }
    }
  }

  return { simulatedCount, busyTeamIds }
}
