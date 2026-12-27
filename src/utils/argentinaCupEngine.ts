import type {
  ArgentinaCupCompetitionState,
  ArgentinaCupsState,
  ArgentinaCupTie,
  ArgentinaPlayoffBracket,
  ArgentinaPromediosRecord,
  ArgentinaProyeccionState,
  Club,
  LeagueStandingRow,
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

export const COPA_ARGENTINA_ROUNDS = [
  { key: 'r64', label: 'Copa Argentina — 64 Besar', week: 4 },
  { key: 'r32', label: 'Copa Argentina — 32 Besar', week: 10 },
  { key: 'r16', label: 'Copa Argentina — 16 Besar', week: 17 },
  { key: 'qf', label: 'Copa Argentina — Perempat Final', week: 24 },
  { key: 'sf', label: 'Copa Argentina — Semifinal', week: 31 },
  { key: 'final', label: 'Final Copa Argentina', week: 38 },
] as const

export const APERTURA_PO_ROUNDS = [
  { key: 'r16', label: 'Play-off Apertura — 16 Besar', week: 16 },
  { key: 'qf', label: 'Play-off Apertura — Perempat Final', week: 17 },
  { key: 'sf', label: 'Play-off Apertura — Semifinal', week: 18 },
  { key: 'final', label: 'Final Torneo Apertura', week: 19 },
] as const

export const CLAUSURA_PO_ROUNDS = [
  { key: 'r16', label: 'Play-off Clausura — 16 Besar', week: 35 },
  { key: 'qf', label: 'Play-off Clausura — Perempat Final', week: 36 },
  { key: 'sf', label: 'Play-off Clausura — Semifinal', week: 37 },
  { key: 'final', label: 'Final Torneo Clausura', week: 38 },
] as const

export const PN_REDUCIDO_ROUNDS = [
  { key: 'r1', label: 'Reducido Primera Nacional — Babak 1', week: 36 },
  { key: 'qf', label: 'Reducido Primera Nacional — Perempat Final', week: 37 },
  { key: 'sf', label: 'Reducido Primera Nacional — Semifinal', week: 38 },
  { key: 'final', label: 'Final Reducido Primera Nacional', week: 39 },
] as const

export const PROYECCION_KO_ROUNDS = [
  { key: 'qf', label: 'Copa LPF Proyección — Perempat Final', week: 32 },
  { key: 'sf', label: 'Copa LPF Proyección — Semifinal', week: 35 },
  { key: 'final', label: 'Final Copa LPF Proyección Clausura', week: 38 },
] as const

function buildArgentinaKnockoutTies(
  cupKey: ArgentinaCupTie['cupKey'],
  prefix: string,
  roundKey: string,
  roundLabel: string,
  week: number,
  isNeutral: boolean,
  pairs: Array<[Club, Club]>
): { ties: ArgentinaCupTie[]; fixtures: MatchFixture[] } {
  const ties: ArgentinaCupTie[] = []
  const fixtures: MatchFixture[] = []

  pairs.forEach(([home, away], idx) => {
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
      matchday: week,
      week,
      isMidweek: true,
      homeClubId: home.id,
      awayClubId: away.id,
      played: false,
      homeGoals: 0,
      awayGoals: 0,
      events: [],
    })
  })

  return { ties, fixtures }
}

export function createInitialArgentinaCupsState(
  clubs: Club[],
  prevSeasonData?: {
    trofeoChampId?: string | null
    copaArgentinaChampId?: string | null
    tablaAnualTop1Id?: string | null
    tablaAnualTop2Id?: string | null
  }
): { state: ArgentinaCupsState; fixtures: MatchFixture[] } {
  const lpfClubs = clubs.filter((c) => c.league === 'ar_liga_profesional')
  const pnClubs = [...clubs.filter((c) => c.league === 'ar_primera_nacional')]
    .sort((a, b) => b.reputation - a.reputation)
    .slice(0, 34)

  const copaPool = shuffle([...lpfClubs, ...pnClubs]).slice(0, 64)
  const copaPairs: Array<[Club, Club]> = []
  for (let i = 0; i + 1 < copaPool.length; i += 2) {
    copaPairs.push([copaPool[i]!, copaPool[i + 1]!])
  }
  const copaR64 = buildArgentinaKnockoutTies(
    'ar_copa_argentina',
    'ar_copa',
    'r64',
    COPA_ARGENTINA_ROUNDS[0].label,
    COPA_ARGENTINA_ROUNDS[0].week,
    true,
    copaPairs
  )

  const fixtures: MatchFixture[] = [...copaR64.fixtures]

  const clubMap = new Map(clubs.map((c) => [c.id, c]))
  const sortedLpf = [...lpfClubs].sort((a, b) => b.reputation - a.reputation)

  const trofeoChamp =
    (prevSeasonData?.trofeoChampId ? clubMap.get(prevSeasonData.trofeoChampId) : undefined) ?? sortedLpf[0]
  const copaChamp =
    (prevSeasonData?.copaArgentinaChampId ? clubMap.get(prevSeasonData.copaArgentinaChampId) : undefined) ??
    sortedLpf.find((c) => c.id !== trofeoChamp?.id) ??
    sortedLpf[1]

  const supercopaArgTies: ArgentinaCupTie[] = []
  if (trofeoChamp && copaChamp && trofeoChamp.id !== copaChamp.id) {
    const built = buildArgentinaKnockoutTies(
      'ar_supercopa_argentina',
      'ar_sc_arg',
      'final',
      'Supercopa Argentina',
      2,
      true,
      [[trofeoChamp, copaChamp]]
    )
    supercopaArgTies.push(...built.ties)
    fixtures.push(...built.fixtures)
  }

  const tablaTop1 =
    (prevSeasonData?.tablaAnualTop1Id ? clubMap.get(prevSeasonData.tablaAnualTop1Id) : undefined) ??
    sortedLpf[0]
  const tablaTop2 =
    (prevSeasonData?.tablaAnualTop2Id ? clubMap.get(prevSeasonData.tablaAnualTop2Id) : undefined) ??
    sortedLpf[1]
  const intlOpp =
    trofeoChamp && tablaTop1 && trofeoChamp.id !== tablaTop1.id ? tablaTop1 : tablaTop2

  const supercopaIntlTies: ArgentinaCupTie[] = []
  if (trofeoChamp && intlOpp && trofeoChamp.id !== intlOpp.id) {
    const built = buildArgentinaKnockoutTies(
      'ar_supercopa_internacional',
      'ar_sc_intl',
      'final',
      'Supercopa Internacional',
      3,
      true,
      [[trofeoChamp, intlOpp]]
    )
    supercopaIntlTies.push(...built.ties)
    fixtures.push(...built.fixtures)
  }

  return {
    state: {
      copaArgentina: {
        ties: copaR64.ties,
        championClubId: null,
        runnerUpClubId: null,
        currentRoundKey: 'r64',
      },
      trofeoCampeones: {
        ties: [],
        championClubId: null,
        runnerUpClubId: null,
        currentRoundKey: 'pending',
      },
      supercopaArgentina: {
        ties: supercopaArgTies,
        championClubId: null,
        runnerUpClubId: null,
        currentRoundKey: supercopaArgTies.length > 0 ? 'final' : 'pending',
      },
      supercopaInternacional: {
        ties: supercopaIntlTies,
        championClubId: null,
        runnerUpClubId: null,
        currentRoundKey: supercopaIntlTies.length > 0 ? 'final' : 'pending',
      },
    },
    fixtures,
  }
}

export function createInitialArgentinaPlayoffBracket(): ArgentinaPlayoffBracket {
  const empty = (): ArgentinaCupCompetitionState => ({
    ties: [],
    championClubId: null,
    runnerUpClubId: null,
    currentRoundKey: 'pending',
  })
  return {
    aperturaPo: empty(),
    clausuraPo: empty(),
    pnFinal: empty(),
    pnReducido: empty(),
    aperturaChampionId: null,
    clausuraChampionId: null,
  }
}

export function createInitialArgentinaProyeccionState(): ArgentinaProyeccionState {
  return {
    knockout: {
      ties: [],
      championClubId: null,
      runnerUpClubId: null,
      currentRoundKey: 'pending',
    },
  }
}

export function buildArgentinaZonePlayoffR16(
  cupKey: 'ar_liga_po',
  prefix: string,
  roundLabel: string,
  week: number,
  zonaARows: LeagueStandingRow[],
  zonaBRows: LeagueStandingRow[],
  clubMap: Map<string, Club>
): { ties: ArgentinaCupTie[]; fixtures: MatchFixture[] } {
  const pairs: Array<[Club, Club]> = []
  for (let i = 0; i < 8; i++) {
    const aRow = zonaARows[i]
    const bRow = zonaBRows[7 - i]
    if (!aRow || !bRow) continue
    const aClub = clubMap.get(aRow.clubId)
    const bClub = clubMap.get(bRow.clubId)
    if (aClub && bClub) pairs.push([aClub, bClub])
  }
  return buildArgentinaKnockoutTies(cupKey, prefix, 'r16', roundLabel, week, false, pairs)
}

export function buildArgentinaKnockoutPairsFromIds(
  cupKey: ArgentinaCupTie['cupKey'],
  prefix: string,
  roundKey: string,
  roundLabel: string,
  week: number,
  isNeutral: boolean,
  winnerIds: string[],
  clubMap: Map<string, Club>
): { ties: ArgentinaCupTie[]; fixtures: MatchFixture[] } {
  const pairs: Array<[Club, Club]> = []
  for (let i = 0; i + 1 < winnerIds.length; i += 2) {
    const h = clubMap.get(winnerIds[i]!)
    const a = clubMap.get(winnerIds[i + 1]!)
    if (h && a) pairs.push([h, a])
  }
  return buildArgentinaKnockoutTies(cupKey, prefix, roundKey, roundLabel, week, isNeutral, pairs)
}

export function computeTablaAnualStandings(
  aperturaA: LeagueStandingRow[],
  aperturaB: LeagueStandingRow[],
  clausuraA: LeagueStandingRow[],
  clausuraB: LeagueStandingRow[]
): LeagueStandingRow[] {
  const map = new Map<string, LeagueStandingRow>()
  const addRows = (rows: LeagueStandingRow[]) => {
    for (const r of rows) {
      const existing = map.get(r.clubId)
      if (!existing) {
        map.set(r.clubId, { ...r })
      } else {
        existing.played += r.played
        existing.won += r.won
        existing.drawn += r.drawn
        existing.lost += r.lost
        existing.goalsFor += r.goalsFor
        existing.goalsAgainst += r.goalsAgainst
        existing.points += r.points
      }
    }
  }
  addRows(aperturaA)
  addRows(aperturaB)
  addRows(clausuraA)
  addRows(clausuraB)

  return [...map.values()].sort(
    (a, b) =>
      b.points - a.points ||
      (b.goalsFor - b.goalsAgainst) - (a.goalsFor - a.goalsAgainst) ||
      b.goalsFor - a.goalsFor
  )
}

export function computePromediosTable(
  lpfClubIds: string[],
  priorPromedios: Record<string, ArgentinaPromediosRecord>,
  tablaAnual: LeagueStandingRow[]
): Array<{ clubId: string; totalPoints: number; totalPlayed: number; average: number }> {
  const anualMap = new Map(tablaAnual.map((r) => [r.clubId, r]))
  return lpfClubIds
    .map((clubId) => {
      const prior = priorPromedios[clubId] ?? { points: 0, played: 0 }
      const curr = anualMap.get(clubId)
      const totalPoints = prior.points + (curr?.points ?? 0)
      const totalPlayed = prior.played + (curr?.played ?? 0)
      const average = totalPlayed > 0 ? totalPoints / totalPlayed : 0
      return { clubId, totalPoints, totalPlayed, average }
    })
    .sort((a, b) => b.average - a.average || b.totalPoints - a.totalPoints)
}

export function resolveArgentinaRelegation(
  tablaAnual: LeagueStandingRow[],
  priorPromedios: Record<string, ArgentinaPromediosRecord>,
  lpfClubIds: string[]
): { relegatedByAnual: string | null; relegatedByPromedios: string | null; relegatedIds: string[] } {
  const relegatedByAnual = tablaAnual.length > 0 ? tablaAnual[tablaAnual.length - 1]!.clubId : null
  const promediosAsc = [...computePromediosTable(lpfClubIds, priorPromedios, tablaAnual)].reverse()
  const relegatedByPromedios =
    promediosAsc.find((row) => row.clubId !== relegatedByAnual)?.clubId ?? null

  const relegatedIds = [relegatedByAnual, relegatedByPromedios].filter((id): id is string => Boolean(id))
  return { relegatedByAnual, relegatedByPromedios, relegatedIds }
}
