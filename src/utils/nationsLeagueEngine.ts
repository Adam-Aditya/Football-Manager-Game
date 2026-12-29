import type {
  InternationalChampionRecord,
  InternationalGroupRow,
  InternationalMatch,
  InternationalSystemState,
  InternationalTournamentState,
  NationalTeam,
  NationsLeagueDivisionGroup,
} from '../types/game'

function addWeeksIsoSimple(baseDate: string, weeks: number): string {
  const [y, m, d] = baseDate.split('-').map(Number)
  const dt = new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1))
  dt.setUTCDate(dt.getUTCDate() + weeks * 7)
  return dt.toISOString().slice(0, 10)
}

function makeRow(teamId: string): InternationalGroupRow {
  return { teamId, played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, pts: 0 }
}

function sortRows(rows: InternationalGroupRow[]): InternationalGroupRow[] {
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

function splitIntoGroups(
  teamIds: string[],
  tier: 'A' | 'B' | 'C' | 'D',
  sizes: number[]
): NationsLeagueDivisionGroup[] {
  const buckets: string[][] = sizes.map(() => [])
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
  return buckets.map((b, gIdx) => ({
    name: `League ${tier} • Grup ${tier}${gIdx + 1}`,
    tier,
    teamIds: b,
    standings: b.map(makeRow),
  }))
}

function buildDivisionGroupMatches(
  tournamentId: string,
  tournamentName: string,
  groups: NationsLeagueDivisionGroup[],
  homeAndAway: boolean,
  weeks: number[],
  seasonYear: number
): InternationalMatch[] {
  const matches: InternationalMatch[] = []
  groups.forEach((grp, gIdx) => {
    const leg1 = roundRobinPairs(grp.teamIds)
    const allMds = homeAndAway
      ? [...leg1, ...leg1.map((ps) => ps.map(([h, a]) => [a, h] as [string, string]))]
      : leg1
    allMds.forEach((pairs, mdIdx) => {
      const w = weeks[mdIdx] ?? weeks[weeks.length - 1]!
      pairs.forEach(([h, a], mIdx) => {
        matches.push({
          id: `nl_${tournamentId}_${seasonYear}_${grp.tier}_g${gIdx}_md${mdIdx}_${mIdx}`,
          tournamentId,
          tournamentName,
          ageGroup: 'Senior',
          stage: 'group',
          isOfficialSeniorMatch: true,
          groupName: grp.name,
          roundName: `${grp.name} • MD ${mdIdx + 1}`,
          week: w,
          date: addWeeksIsoSimple(`${seasonYear}-08-01`, Math.max(0, w - 1)),
          homeTeamId: h,
          awayTeamId: a,
          played: false,
          homeGoals: 0,
          awayGoals: 0,
        })
      })
    })
  })
  return matches
}

export function seedUefaNationsLeagueTiers(
  nationalTeams: NationalTeam[],
  existing?: Record<string, 'A' | 'B' | 'C' | 'D'>
): Record<string, 'A' | 'B' | 'C' | 'D'> {
  const tiers: Record<string, 'A' | 'B' | 'C' | 'D'> = { ...(existing ?? {}) }
  const uefa = [...nationalTeams]
    .filter((t) => t.confederation === 'UEFA')
    .sort((a, b) => a.fifaRanking - b.fifaRanking)

  uefa.forEach((nt, idx) => {
    if (!tiers[nt.id]) {
      tiers[nt.id] = idx < 16 ? 'A' : idx < 32 ? 'B' : idx < 48 ? 'C' : 'D'
    }
  })
  return tiers
}

export function seedConcacafNationsLeagueTiers(
  nationalTeams: NationalTeam[],
  existing?: Record<string, 'A' | 'B' | 'C'>
): Record<string, 'A' | 'B' | 'C'> {
  const tiers: Record<string, 'A' | 'B' | 'C'> = { ...(existing ?? {}) }
  const conc = [...nationalTeams]
    .filter((t) => t.confederation === 'CONCACAF')
    .sort((a, b) => a.fifaRanking - b.fifaRanking)

  conc.forEach((nt, idx) => {
    if (!tiers[nt.id]) {
      tiers[nt.id] = idx < 12 ? 'A' : idx < 24 ? 'B' : 'C'
    }
  })
  return tiers
}

export function initializeUefaNationsLeague(
  nationalTeams: NationalTeam[],
  seasonYear: number,
  seasonLabel: string,
  cycleYear: number,
  tiers: Record<string, 'A' | 'B' | 'C' | 'D'>
): InternationalTournamentState {
  const uefa = [...nationalTeams]
    .filter((t) => t.confederation === 'UEFA')
    .sort((a, b) => a.fifaRanking - b.fifaRanking)

  const byTier = (tier: 'A' | 'B' | 'C' | 'D') =>
    uefa.filter((t) => tiers[t.id] === tier).map((t) => t.id)

  const groups: NationsLeagueDivisionGroup[] = [
    ...splitIntoGroups(byTier('A'), 'A', [4, 4, 4, 4]),
    ...splitIntoGroups(byTier('B'), 'B', [4, 4, 4, 4]),
    ...splitIntoGroups(byTier('C'), 'C', [4, 4, 4, 4]),
    ...splitIntoGroups(byTier('D'), 'D', [4, 3]),
  ]

  const matches = buildDivisionGroupMatches(
    'uefa_nations_league',
    'UEFA Nations League',
    groups,
    true,
    [7, 7, 8, 8, 15, 15],
    seasonYear
  )

  return {
    id: 'uefa_nations_league',
    name: 'UEFA Nations League',
    level: 'UEFA',
    ageGroup: 'Senior',
    format: 'nations_league',
    season: seasonLabel,
    cycleYear,
    startWeek: 7,
    endWeek: 39,
    participantIds: uefa.map((t) => t.id),
    groups: groups.map((g) => ({ name: g.name, teamIds: g.teamIds, standings: g.standings })),
    matches,
    knockoutRound: 'none',
    championTeamId: null,
    runnerUpTeamId: null,
    nationsLeague: {
      tiers: ['A', 'B', 'C', 'D'],
      groups,
      playoffMatches: [],
      finalsMatches: [],
      promotionsApplied: false,
    },
  }
}

export function initializeConcacafNationsLeague(
  nationalTeams: NationalTeam[],
  seasonYear: number,
  seasonLabel: string,
  cycleYear: number,
  tiers: Record<string, 'A' | 'B' | 'C'>
): InternationalTournamentState {
  const conc = [...nationalTeams]
    .filter((t) => t.confederation === 'CONCACAF')
    .sort((a, b) => a.fifaRanking - b.fifaRanking)

  const leagueA = conc.filter((t) => tiers[t.id] === 'A').map((t) => t.id)
  const byeToQfIds = leagueA.slice(0, 4)
  const leagueAGroupPool = leagueA.slice(4)
  const leagueB = conc.filter((t) => tiers[t.id] === 'B').map((t) => t.id)
  const leagueC = conc.filter((t) => tiers[t.id] === 'C').map((t) => t.id)

  const groups: NationsLeagueDivisionGroup[] = [
    ...splitIntoGroups(leagueAGroupPool, 'A', [4, 4]),
    ...splitIntoGroups(leagueB, 'B', [4, 4, 4]),
    ...splitIntoGroups(leagueC, 'C', [4, 4, 3]),
  ]

  const matches = buildDivisionGroupMatches(
    'concacaf_nations_league',
    'CONCACAF Nations League',
    groups,
    false,
    [7, 8, 15],
    seasonYear
  )

  return {
    id: 'concacaf_nations_league',
    name: 'CONCACAF Nations League',
    level: 'CONCACAF',
    ageGroup: 'Senior',
    format: 'nations_league',
    season: seasonLabel,
    cycleYear,
    startWeek: 7,
    endWeek: 32,
    participantIds: conc.map((t) => t.id),
    groups: groups.map((g) => ({ name: g.name, teamIds: g.teamIds, standings: g.standings })),
    matches,
    knockoutRound: 'none',
    championTeamId: null,
    runnerUpTeamId: null,
    nationsLeague: {
      tiers: ['A', 'B', 'C'],
      groups,
      byeToQfIds,
      playoffMatches: [],
      finalsMatches: [],
      promotionsApplied: false,
    },
  }
}

export function syncNationsLeagueStandings(t: InternationalTournamentState, m: InternationalMatch) {
  if (!t.nationsLeague || m.stage !== 'group' || !m.groupName) return
  const grp = t.nationsLeague.groups.find((g) => g.name === m.groupName)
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

function getWinner(m: InternationalMatch): string {
  if (m.homeGoals > m.awayGoals) return m.homeTeamId
  if (m.awayGoals > m.homeGoals) return m.awayTeamId
  return m.penaltyWinnerId ?? m.homeTeamId
}

export function advanceNationsLeagueTournament(
  t: InternationalTournamentState,
  intlState: InternationalSystemState,
  teamMap: Map<string, NationalTeam>,
  seasonYear: number
): boolean {
  const nl = t.nationsLeague
  if (!nl || String(t.knockoutRound) === 'completed') return false

  if (t.knockoutRound === 'none') {
    const groupMatches = t.matches.filter((m) => m.stage === 'group')
    if (groupMatches.some((m) => !m.played)) return false

    if (t.id === 'uefa_nations_league') {
      const tiers = seedUefaNationsLeagueTiers(Array.from(teamMap.values()), intlState.uefaNationsLeagueTiers)
      intlState.uefaNationsLeagueTiers = tiers

      const aGroups = nl.groups.filter((g) => g.tier === 'A').map((g) => sortRows(g.standings))
      const bGroups = nl.groups.filter((g) => g.tier === 'B').map((g) => sortRows(g.standings))
      const cGroups = nl.groups.filter((g) => g.tier === 'C').map((g) => sortRows(g.standings))
      const dGroups = nl.groups.filter((g) => g.tier === 'D').map((g) => sortRows(g.standings))

      // Direct promotions & relegations
      for (const s of aGroups) if (s[3]) tiers[s[3].teamId] = 'B'
      for (const s of bGroups) {
        if (s[0]) tiers[s[0].teamId] = 'A'
        if (s[3]) tiers[s[3].teamId] = 'C'
      }
      for (const s of cGroups) if (s[0]) tiers[s[0].teamId] = 'B'
      for (const s of dGroups) if (s[0]) tiers[s[0].teamId] = 'C'

      const cFourthSorted = sortRows(cGroups.map((s) => s[3]).filter((r): r is InternationalGroupRow => Boolean(r)))
      // 2 worst C 4th-place relegate directly to D; 2 best C 4th-place enter C/D play-off
      for (const r of cFourthSorted.slice(2)) tiers[r.teamId] = 'D'

      // League A Quarter-finals (8 teams -> 4 ties in W3 week 32)
      const aWinners = aGroups.map((s) => s[0]!.teamId)
      const aRunners = aGroups.map((s) => s[1]!.teamId)
      t.knockoutRound = 'qf'
      for (let i = 0; i < 4; i++) {
        const qfMatch: InternationalMatch = {
          id: `nl_uefa_${seasonYear}_qf_${i}`,
          tournamentId: t.id,
          tournamentName: t.name,
          ageGroup: 'Senior',
          stage: 'qf',
          isOfficialSeniorMatch: true,
          roundName: `League A Perempat Final ${i + 1}`,
          week: 32,
          date: `${seasonYear + 1}-W32`,
          homeTeamId: aWinners[i]!,
          awayTeamId: aRunners[3 - i]!,
          played: false,
          homeGoals: 0,
          awayGoals: 0,
        }
        t.matches.push(qfMatch)
      }

      // Promotion/Relegation Play-offs A/B, B/C, C/D (in W3 week 32)
      const addPlayoff = (id: string, label: string, homeId: string, awayId: string) => {
        const pm: InternationalMatch = {
          id,
          tournamentId: t.id,
          tournamentName: t.name,
          ageGroup: 'Senior',
          stage: 'r16',
          isOfficialSeniorMatch: true,
          roundName: label,
          week: 32,
          date: `${seasonYear + 1}-W32`,
          homeTeamId: homeId,
          awayTeamId: awayId,
          played: false,
          homeGoals: 0,
          awayGoals: 0,
        }
        nl.playoffMatches.push(pm)
        t.matches.push(pm)
      }
      for (let i = 0; i < 4; i++) {
        if (aGroups[i]?.[2] && bGroups[3 - i]?.[1]) {
          addPlayoff(`nl_uefa_${seasonYear}_po_ab_${i}`, `Play-off A/B ${i + 1}`, aGroups[i]![2]!.teamId, bGroups[3 - i]![1]!.teamId)
        }
        if (bGroups[i]?.[2] && cGroups[3 - i]?.[1]) {
          addPlayoff(`nl_uefa_${seasonYear}_po_bc_${i}`, `Play-off B/C ${i + 1}`, bGroups[i]![2]!.teamId, cGroups[3 - i]![1]!.teamId)
        }
      }
      for (let i = 0; i < 2; i++) {
        if (cFourthSorted[i] && dGroups[1 - i]?.[1]) {
          addPlayoff(`nl_uefa_${seasonYear}_po_cd_${i}`, `Play-off C/D ${i + 1}`, cFourthSorted[i]!.teamId, dGroups[1 - i]![1]!.teamId)
        }
      }
      return false
    }

    if (t.id === 'concacaf_nations_league') {
      const tiers = seedConcacafNationsLeagueTiers(Array.from(teamMap.values()), intlState.concacafNationsLeagueTiers)
      intlState.concacafNationsLeagueTiers = tiers

      const aGroups = nl.groups.filter((g) => g.tier === 'A').map((g) => sortRows(g.standings))
      const bGroups = nl.groups.filter((g) => g.tier === 'B').map((g) => sortRows(g.standings))
      const cGroups = nl.groups.filter((g) => g.tier === 'C').map((g) => sortRows(g.standings))

      for (const s of aGroups) if (s[3]) tiers[s[3].teamId] = 'B'
      const bWinners = sortRows(bGroups.map((s) => s[0]).filter((r): r is InternationalGroupRow => Boolean(r)))
      for (const r of bWinners.slice(0, 2)) tiers[r.teamId] = 'A'
      for (const s of bGroups) if (s[3]) tiers[s[3].teamId] = 'C'
      for (const s of cGroups) if (s[0]) tiers[s[0].teamId] = 'B'

      const byes = nl.byeToQfIds ?? []
      const aQualifiers = aGroups.flatMap((s) => [s[0]!.teamId, s[1]!.teamId])
      t.knockoutRound = 'qf'
      for (let i = 0; i < 4; i++) {
        if (byes[i] && aQualifiers[i]) {
          t.matches.push({
            id: `nl_conc_${seasonYear}_qf_${i}`,
            tournamentId: t.id,
            tournamentName: t.name,
            ageGroup: 'Senior',
            stage: 'qf',
            isOfficialSeniorMatch: true,
            roundName: `League A Perempat Final ${i + 1}`,
            week: 32,
            date: `${seasonYear + 1}-W32`,
            homeTeamId: byes[i]!,
            awayTeamId: aQualifiers[i]!,
            played: false,
            homeGoals: 0,
            awayGoals: 0,
          })
        }
      }
      return false
    }
  }

  if (t.knockoutRound === 'qf') {
    const qfs = t.matches.filter((m) => m.stage === 'qf')
    if (qfs.some((m) => !m.played) || nl.playoffMatches.some((m) => !m.played)) return false

    // Apply UEFA play-off outcomes
    if (t.id === 'uefa_nations_league' && !nl.promotionsApplied) {
      const tiers = intlState.uefaNationsLeagueTiers!
      for (const pm of nl.playoffMatches) {
        const w = getWinner(pm)
        const l = w === pm.homeTeamId ? pm.awayTeamId : pm.homeTeamId
        if (pm.roundName.includes('A/B')) {
          tiers[w] = 'A'
          tiers[l] = 'B'
        } else if (pm.roundName.includes('B/C')) {
          tiers[w] = 'B'
          tiers[l] = 'C'
        } else if (pm.roundName.includes('C/D')) {
          tiers[w] = 'C'
          tiers[l] = 'D'
        }
      }
      nl.promotionsApplied = true
    }

    const qfWinners = qfs.map(getWinner)
    const finalsWeek = t.id === 'uefa_nations_league' ? 39 : 32
    t.knockoutRound = 'sf'
    for (let i = 0; i < 2; i++) {
      const sfMatch: InternationalMatch = {
        id: `nl_${t.id}_${seasonYear}_sf_${i}`,
        tournamentId: t.id,
        tournamentName: t.name,
        ageGroup: 'Senior',
        stage: 'sf',
        isOfficialSeniorMatch: true,
        roundName: `Finals • Semifinal ${i + 1}`,
        week: finalsWeek,
        date: addWeeksIsoSimple(`${seasonYear}-08-01`, Math.max(0, finalsWeek - 1)),
        homeTeamId: qfWinners[i * 2]!,
        awayTeamId: qfWinners[i * 2 + 1]!,
        played: false,
        homeGoals: 0,
        awayGoals: 0,
      }
      nl.finalsMatches.push(sfMatch)
      t.matches.push(sfMatch)
    }
    return false
  }

  if (t.knockoutRound === 'sf') {
    const sfs = t.matches.filter((m) => m.stage === 'sf')
    if (sfs.some((m) => !m.played)) return false
    const finWeek = t.id === 'uefa_nations_league' ? 39 : 32
    const finMatch: InternationalMatch = {
      id: `nl_${t.id}_${seasonYear}_final`,
      tournamentId: t.id,
      tournamentName: t.name,
      ageGroup: 'Senior',
      stage: 'final',
      isOfficialSeniorMatch: true,
      roundName: 'Finals • Final',
      week: finWeek,
      date: addWeeksIsoSimple(`${seasonYear}-08-01`, Math.max(0, finWeek - 1)),
      homeTeamId: getWinner(sfs[0]!),
      awayTeamId: getWinner(sfs[1]!),
      played: false,
      homeGoals: 0,
      awayGoals: 0,
    }
    nl.finalsMatches.push(finMatch)
    t.matches.push(finMatch)
    t.knockoutRound = 'final'
    return false
  }

  if (t.knockoutRound === 'final') {
    const fin = t.matches.find((m) => m.stage === 'final')
    if (!fin || !fin.played) return false
    const champId = getWinner(fin)
    const runnerId = champId === fin.homeTeamId ? fin.awayTeamId : fin.homeTeamId
    t.championTeamId = champId
    t.runnerUpTeamId = runnerId
    t.knockoutRound = 'completed'

    const champ = teamMap.get(champId)
    const runner = teamMap.get(runnerId)
    if (champ) {
      const rec: InternationalChampionRecord = {
        season: t.season,
        cycleYear: t.cycleYear,
        tournamentId: t.id,
        tournamentName: t.name,
        level: t.level,
        ageGroup: t.ageGroup,
        championTeamId: champId,
        championName: champ.name,
        championFlag: champ.flag,
        runnerUpTeamId: runnerId,
        runnerUpName: runner?.name ?? null,
      }
      intlState.championsHistory.unshift(rec)
    }
    return true
  }

  return false
}
