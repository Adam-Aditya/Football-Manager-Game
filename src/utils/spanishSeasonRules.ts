import type { Club, LeagueStandingRow } from '../types/game'

export function isSpanishBTeamBlockedFromPromotion(
  club: Club,
  targetLeague: 'es_laliga' | 'es_laliga2',
  clubsById: Map<string, Club>,
  relegatedLaLigaIds: Set<string>
): boolean {
  if (!club.isReserveTeam || !club.parentClubId) return false
  const parent = clubsById.get(club.parentClubId)
  if (!parent) return false

  // Determine where parent club will be next season
  const parentWillBeInLaLiga = parent.league === 'es_laliga' && !relegatedLaLigaIds.has(parent.id)
  if (targetLeague === 'es_laliga') {
    // B-team can never play in LaLiga (or same tier as parent)
    return true
  }
  // targetLeague === 'es_laliga2': allowed ONLY if parent will be in LaLiga (2 tiers above Primera Fed)
  return !parentWillBeInLaLiga
}

export function getEligibleLaLiga2PromotionAndPlayoff(
  laLiga2Table: LeagueStandingRow[],
  clubs: Club[],
  relegatedLaLigaIds: Set<string>
): {
  directPromotedIds: string[]
  playoffCandidateIds: string[]
  blockedClubIds: string[]
} {
  const clubsById = new Map(clubs.map((c) => [c.id, c]))
  const eligibleIds: string[] = []
  const blockedClubIds: string[] = []

  for (const row of laLiga2Table) {
    const club = clubsById.get(row.clubId)
    if (!club) continue
    if (isSpanishBTeamBlockedFromPromotion(club, 'es_laliga', clubsById, relegatedLaLigaIds)) {
      blockedClubIds.push(club.id)
    } else {
      eligibleIds.push(club.id)
    }
  }

  return {
    directPromotedIds: eligibleIds.slice(0, 2),
    playoffCandidateIds: eligibleIds.slice(2, 6),
    blockedClubIds,
  }
}

export function getEligiblePrimeraFedPromotionAndPlayoff(
  groupTable: LeagueStandingRow[],
  clubs: Club[],
  relegatedLaLigaIds: Set<string>
): {
  directPromotedId: string | null
  playoffCandidateIds: string[]
  blockedClubIds: string[]
} {
  const clubsById = new Map(clubs.map((c) => [c.id, c]))
  const eligibleIds: string[] = []
  const blockedClubIds: string[] = []

  for (const row of groupTable) {
    const club = clubsById.get(row.clubId)
    if (!club) continue
    if (isSpanishBTeamBlockedFromPromotion(club, 'es_laliga2', clubsById, relegatedLaLigaIds)) {
      blockedClubIds.push(club.id)
    } else {
      eligibleIds.push(club.id)
    }
  }

  return {
    directPromotedId: eligibleIds[0] ?? null,
    playoffCandidateIds: eligibleIds.slice(1, 5),
    blockedClubIds,
  }
}

export interface SpanishSeasonResolution {
  laLigaRelegatedIds: string[]
  laLiga2DirectPromotedIds: string[]
  laLiga2PromotedIds: string[]
  laLiga2RelegatedIds: string[]
  laLiga2ForcedRelegatedBTeamIds: string[]
  laLiga2SparedClubIds: string[]
  primeraFedG1DirectId: string | null
  primeraFedG2DirectId: string | null
  primeraFedPromotedIds: string[]
}

export function resolveSpanishSeasonEnd(params: {
  clubs: Club[]
  laLigaTable: LeagueStandingRow[]
  laLiga2Table: LeagueStandingRow[]
  fedG1Table: LeagueStandingRow[]
  fedG2Table: LeagueStandingRow[]
  laLiga2PlayoffWinnerId?: string | null
  fedG1PlayoffWinnerId?: string | null
  fedG2PlayoffWinnerId?: string | null
}): SpanishSeasonResolution {
  const {
    clubs,
    laLigaTable,
    laLiga2Table,
    fedG1Table,
    fedG2Table,
    laLiga2PlayoffWinnerId,
    fedG1PlayoffWinnerId,
    fedG2PlayoffWinnerId,
  } = params

  const clubsById = new Map(clubs.map((c) => [c.id, c]))

  // 1. LaLiga: bottom 3 relegate to LaLiga2
  const laLigaRelegatedIds = laLigaTable.slice(-3).map((r) => r.clubId)
  const relegatedLaLigaSet = new Set(laLigaRelegatedIds)

  // 2. LaLiga2: forced relegation if parent relegated from LaLiga -> LaLiga2 (or parent already <= LaLiga2)
  const laLiga2ForcedRelegatedBTeamIds: string[] = []
  for (const row of laLiga2Table) {
    const club = clubsById.get(row.clubId)
    if (!club?.isReserveTeam || !club.parentClubId) continue
    const parent = clubsById.get(club.parentClubId)
    if (!parent) continue
    const parentWillBeInLaLiga2OrLower =
      relegatedLaLigaSet.has(parent.id) || parent.league !== 'es_laliga'
    if (parentWillBeInLaLiga2OrLower) {
      laLiga2ForcedRelegatedBTeamIds.push(club.id)
    }
  }

  // 3. LaLiga2 promotion (forfeited spots from B-teams pass down to eligible clubs)
  const { directPromotedIds: laLiga2DirectPromotedIds, playoffCandidateIds: l2PoCandidates } =
    getEligibleLaLiga2PromotionAndPlayoff(laLiga2Table, clubs, relegatedLaLigaSet)

  let effectiveL2PoWinner =
    laLiga2PlayoffWinnerId &&
    !isSpanishBTeamBlockedFromPromotion(
      clubsById.get(laLiga2PlayoffWinnerId)!,
      'es_laliga',
      clubsById,
      relegatedLaLigaSet
    )
      ? laLiga2PlayoffWinnerId
      : l2PoCandidates[0] ?? null

  const laLiga2PromotedIds = [
    ...laLiga2DirectPromotedIds,
    ...(effectiveL2PoWinner && !laLiga2DirectPromotedIds.includes(effectiveL2PoWinner)
      ? [effectiveL2PoWinner]
      : []),
  ]

  // 4. LaLiga2 relegation (4 slots total; forced-relegated B-teams spare best-placed bottom-4 teams)
  const forcedSet = new Set(laLiga2ForcedRelegatedBTeamIds)
  const standardBottom4 = laLiga2Table.slice(-4).map((r) => r.clubId)
  const laLiga2RelegatedIds: string[] = [...laLiga2ForcedRelegatedBTeamIds]

  for (let i = laLiga2Table.length - 1; i >= 0 && laLiga2RelegatedIds.length < 4; i--) {
    const cid = laLiga2Table[i]!.clubId
    if (!forcedSet.has(cid)) {
      laLiga2RelegatedIds.push(cid)
    }
  }
  const finalRelSet = new Set(laLiga2RelegatedIds)
  const laLiga2SparedClubIds = standardBottom4.filter((cid) => !finalRelSet.has(cid))

  // 5. Primera Federación (Grupo I & Grupo II): 4 promoted total (2 direct + 2 playoff winners)
  // A B-team in Primera Fed can ONLY promote if its parent will be in LaLiga next season
  const g1Res = getEligiblePrimeraFedPromotionAndPlayoff(fedG1Table, clubs, relegatedLaLigaSet)
  const g2Res = getEligiblePrimeraFedPromotionAndPlayoff(fedG2Table, clubs, relegatedLaLigaSet)

  const g1PoWinner =
    fedG1PlayoffWinnerId &&
    clubsById.get(fedG1PlayoffWinnerId) &&
    !isSpanishBTeamBlockedFromPromotion(
      clubsById.get(fedG1PlayoffWinnerId)!,
      'es_laliga2',
      clubsById,
      relegatedLaLigaSet
    )
      ? fedG1PlayoffWinnerId
      : g1Res.playoffCandidateIds[0] ?? null

  const g2PoWinner =
    fedG2PlayoffWinnerId &&
    clubsById.get(fedG2PlayoffWinnerId) &&
    !isSpanishBTeamBlockedFromPromotion(
      clubsById.get(fedG2PlayoffWinnerId)!,
      'es_laliga2',
      clubsById,
      relegatedLaLigaSet
    )
      ? fedG2PlayoffWinnerId
      : g2Res.playoffCandidateIds[0] ?? null

  const primeraFedPromotedIds = [
    g1Res.directPromotedId,
    g2Res.directPromotedId,
    g1PoWinner,
    g2PoWinner,
  ].filter((id): id is string => Boolean(id))

  return {
    laLigaRelegatedIds,
    laLiga2DirectPromotedIds,
    laLiga2PromotedIds,
    laLiga2RelegatedIds,
    laLiga2ForcedRelegatedBTeamIds,
    laLiga2SparedClubIds,
    primeraFedG1DirectId: g1Res.directPromotedId,
    primeraFedG2DirectId: g2Res.directPromotedId,
    primeraFedPromotedIds,
  }
}
