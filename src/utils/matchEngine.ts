import type { Club, MatchAppearanceRecord, MatchEvent, MatchFixture, MatchStats, Player } from '../types/game'

export interface MatchSimulationOutput {
  homeGoals: number
  awayGoals: number
  wentToExtraTime: boolean
  wentToPenalties: boolean
  homePenalties?: number
  awayPenalties?: number
  winnerClubId: string | null
  events: MatchEvent[]
  stats: MatchStats
  playerRatings: Record<string, number>
  appearances: MatchAppearanceRecord[]
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v))
}

function pickWeighted<T extends { weight: number }>(items: T[]): T {
  const total = items.reduce((sum, i) => sum + Math.max(0.1, i.weight), 0)
  let r = Math.random() * total
  for (const item of items) {
    r -= Math.max(0.1, item.weight)
    if (r <= 0) return item
  }
  return items[items.length - 1]!
}

function getLineupAndBench(players: Player[], enforceU21Overage = false): { starters: Player[]; bench: Player[] } {
  let healthy = players.filter((p) => !p.isAcademy && !p.injury && p.injuredWeeks === 0)
  if (enforceU21Overage) {
    // PL2 Overage rule: max 1 GK >21 thn and max 5 outfield >21 thn per matchday squad
    const u21 = healthy.filter((p) => p.age <= 21)
    const overageGks = healthy
      .filter((p) => p.age > 21 && p.position === 'GK')
      .sort((a, b) => b.overall - a.overall)
      .slice(0, 1)
    const overageOutfield = healthy
      .filter((p) => p.age > 21 && p.position !== 'GK')
      .sort((a, b) => b.overall - a.overall)
      .slice(0, 5)
    healthy = [...u21, ...overageGks, ...overageOutfield]
  }
  const used = new Set<string>()
  const starters: Player[] = []

  // Strictly 1 GK in Starting XI
  const starterGk =
    healthy.find((p) => p.isStarter && p.position === 'GK') ??
    healthy.filter((p) => p.position === 'GK').sort((a, b) => b.overall - a.overall)[0]
  if (starterGk) {
    starters.push(starterGk)
    used.add(starterGk.id)
  }

  // 10 outfield starters (never pick a 2nd GK!)
  const outfieldStarters = healthy
    .filter((p) => p.isStarter && p.position !== 'GK' && !used.has(p.id))
    .slice(0, 10)
  for (const p of outfieldStarters) {
    starters.push(p)
    used.add(p.id)
  }
  if (starters.length < 11) {
    const restOutfield = healthy
      .filter((p) => !used.has(p.id) && p.position !== 'GK')
      .sort((a, b) => b.overall - a.overall)
    for (const p of restOutfield) {
      if (starters.length >= 11) break
      starters.push(p)
      used.add(p.id)
    }
  }

  const bench = healthy.filter((p) => p.isBench && !used.has(p.id)).slice(0, 7)
  for (const p of bench) used.add(p.id)
  if (bench.length < 7) {
    const rest = healthy
      .filter((p) => !used.has(p.id))
      .sort((a, b) => b.overall - a.overall)
    for (const p of rest) {
      if (bench.length >= 7) break
      bench.push(p)
      used.add(p.id)
    }
  }

  return { starters, bench }
}

function computeTeamStrength(club: Club, lineup: Player[], isHome: boolean): {
  attack: number
  midfield: number
  defense: number
  overall: number
} {
  if (lineup.length === 0) {
    return { attack: 50, midfield: 50, defense: 50, overall: 50 }
  }

  let attSum = 0
  let attCount = 0
  let midSum = 0
  let midCount = 0
  let defSum = 0
  let defCount = 0

  for (const p of lineup) {
    const staminaFactor = 0.72 + (p.stamina / 100) * 0.28
    const moraleFactor = 0.92 + (p.morale / 100) * 0.12
    const eff = p.overall * staminaFactor * moraleFactor

    if (p.position === 'ST' || p.position === 'LW' || p.position === 'RW' || p.position === 'AM') {
      attSum += eff
      attCount += 1
    } else if (p.position === 'CM' || p.position === 'DM' || p.position === 'WM') {
      midSum += eff
      midCount += 1
    } else {
      defSum += eff
      defCount += 1
    }
  }

  const avg = lineup.reduce((s, p) => s + p.overall * (0.75 + (p.stamina / 100) * 0.25), 0) / lineup.length
  let attack = attCount > 0 ? attSum / attCount : avg
  let midfield = midCount > 0 ? midSum / midCount : avg
  let defense = defCount > 0 ? defSum / defCount : avg

  // Tactical mentality modifiers
  if (club.mentality === 'Attacking') {
    attack += 3.5
    defense -= 2.0
  } else if (club.mentality === 'Gegenpress') {
    attack += 2.5
    midfield += 2.5
    defense -= 1.5
  } else if (club.mentality === 'Defensive') {
    defense += 3.5
    attack -= 2.0
  }

  // Home advantage
  if (isHome) {
    attack += 2.2
    midfield += 1.8
    defense += 1.8
  }

  const overall = attack * 0.35 + midfield * 0.33 + defense * 0.32
  return { attack, midfield, defense, overall }
}

export function simulateMatch(
  _fixture: MatchFixture,
  homeClub: Club,
  awayClub: Club,
  allPlayers: Player[],
  options?: {
    allowExtraTimeAndPenalties?: boolean
    directPenaltiesOnDraw?: boolean
    aggregateHomeAdvantageBeforeMatch?: number // e.g., leg1 away goals diff if 2-legged
    managerLicenseBonusClubId?: string
    managerLicenseBonus?: number
  }
): MatchSimulationOutput {
  const homePool = allPlayers.filter((p) => p.clubId === homeClub.id && !p.isAcademy)
  const awayPool = allPlayers.filter((p) => p.clubId === awayClub.id && !p.isAcademy)

  const enforceU21Overage = _fixture.competition === 'en_premier_league_2'
  const homeSquad = getLineupAndBench(homePool, enforceU21Overage)
  const awaySquad = getLineupAndBench(awayPool, enforceU21Overage)
  const homeLineup = homeSquad.starters
  const awayLineup = awaySquad.starters

  const homeStr = computeTeamStrength(homeClub, homeLineup, true)
  const awayStr = computeTeamStrength(awayClub, awayLineup, false)

  if (options?.managerLicenseBonusClubId === homeClub.id) {
    homeStr.overall += options.managerLicenseBonus ?? 0
    homeStr.attack += (options.managerLicenseBonus ?? 0) * 0.6
  } else if (options?.managerLicenseBonusClubId === awayClub.id) {
    awayStr.overall += options.managerLicenseBonus ?? 0
    awayStr.attack += (options.managerLicenseBonus ?? 0) * 0.6
  }

  // Possession calculation
  const midDiff = homeStr.midfield - awayStr.midfield
  const homePossession = clamp(Math.round(50 + midDiff * 0.8 + (Math.random() * 6 - 3)), 32, 68)
  const awayPossession = 100 - homePossession

  // Expected goals (xG)
  const homeDiff = (homeStr.attack - awayStr.defense) / 14
  const awayDiff = (awayStr.attack - homeStr.defense) / 14
  const homeXg = clamp(1.25 + homeDiff * 0.45 + Math.random() * 0.65, 0.25, 3.8)
  const awayXg = clamp(1.05 + awayDiff * 0.45 + Math.random() * 0.6, 0.2, 3.5)

  const homeShots = Math.max(3, Math.round(homeXg * 6.5 + Math.random() * 5))
  const awayShots = Math.max(2, Math.round(awayXg * 6.5 + Math.random() * 5))
  const homeShotsOnTarget = clamp(Math.round(homeShots * (0.35 + Math.random() * 0.2)), 1, homeShots)
  const awayShotsOnTarget = clamp(Math.round(awayShots * (0.32 + Math.random() * 0.2)), 1, awayShots)

  const events: MatchEvent[] = []
  let homeGoals = 0
  let awayGoals = 0

  const pickScorer = (lineup: Player[]): Player | undefined => {
    if (lineup.length === 0) return undefined
    return pickWeighted(
      lineup.map((p) => ({
        ...p,
        weight:
          p.position === 'ST'
            ? 45
            : p.position === 'LW' || p.position === 'RW'
              ? 24
              : p.position === 'AM'
                ? 20
                : p.position === 'WM' || p.position === 'CM'
                  ? 10
                  : p.position === 'GK'
                    ? 0.2
                    : 3,
      }))
    )
  }

  const pickAssister = (lineup: Player[], scorerId?: string): Player | undefined => {
    const others = lineup.filter((p) => p.id !== scorerId && p.position !== 'GK')
    if (others.length === 0) return undefined
    return pickWeighted(
      others.map((p) => ({
        ...p,
        weight:
          p.position === 'AM' || p.position === 'LW' || p.position === 'RW'
            ? 30
            : p.position === 'CM' || p.position === 'WM'
              ? 24
              : p.position === 'LB' || p.position === 'RB'
                ? 14
                : 6,
      }))
    )
  }

  const ratingMods: Record<string, number> = {}
  const addRating = (id: string | undefined, delta: number) => {
    if (!id) return
    ratingMods[id] = (ratingMods[id] ?? 0) + delta
  }

  // Generate goals from xG using Poisson-like sampling
  const sampleGoals = (xg: number): number => {
    let g = 0
    const trials = 6
    const p = clamp(xg / trials, 0.03, 0.65)
    for (let i = 0; i < trials; i++) {
      if (Math.random() < p) g += 1
    }
    return g
  }

  const targetHomeGoals = sampleGoals(homeXg)
  const targetAwayGoals = sampleGoals(awayXg)

  for (let i = 0; i < targetHomeGoals; i++) {
    const minute = Math.floor(Math.random() * 90) + 1
    const scorer = pickScorer(homeLineup)
    const assister = Math.random() < 0.72 ? pickAssister(homeLineup, scorer?.id) : undefined
    homeGoals += 1
    addRating(scorer?.id, 1.1)
    addRating(assister?.id, 0.6)
    events.push({
      minute,
      type: 'goal',
      clubId: homeClub.id,
      playerId: scorer?.id,
      playerName: scorer?.name,
      text: assister
        ? `GOL! ${scorer?.name ?? homeClub.shortName} mencetak gol bagi ${homeClub.name} lewat umpan matang ${assister.name}!`
        : `GOL! ${scorer?.name ?? homeClub.shortName} membobol gawang ${awayClub.shortName}!`,
    })
    if (assister) {
      events.push({
        minute,
        type: 'assist',
        clubId: homeClub.id,
        playerId: assister.id,
        playerName: assister.name,
        text: `Assist oleh ${assister.name}`,
      })
    }
  }

  for (let i = 0; i < targetAwayGoals; i++) {
    const minute = Math.floor(Math.random() * 90) + 1
    const scorer = pickScorer(awayLineup)
    const assister = Math.random() < 0.72 ? pickAssister(awayLineup, scorer?.id) : undefined
    awayGoals += 1
    addRating(scorer?.id, 1.1)
    addRating(assister?.id, 0.6)
    events.push({
      minute,
      type: 'goal',
      clubId: awayClub.id,
      playerId: scorer?.id,
      playerName: scorer?.name,
      text: assister
        ? `GOL! ${scorer?.name ?? awayClub.shortName} membawa ${awayClub.name} mencetak gol dari assist ${assister.name}!`
        : `GOL! ${scorer?.name ?? awayClub.shortName} mencetak gol untuk ${awayClub.name}!`,
    })
    if (assister) {
      events.push({
        minute,
        type: 'assist',
        clubId: awayClub.id,
        playerId: assister.id,
        playerName: assister.name,
        text: `Assist oleh ${assister.name}`,
      })
    }
  }

  // Yellow cards (1-4 total)
  const totalYellows = Math.floor(Math.random() * 4) + 1
  for (let i = 0; i < totalYellows; i++) {
    const isHomeCard = Math.random() < 0.5
    const pool = isHomeCard ? homeLineup : awayLineup
    const club = isHomeCard ? homeClub : awayClub
    const p = pool[Math.floor(Math.random() * pool.length)]
    if (p) {
      addRating(p.id, -0.25)
      events.push({
        minute: Math.floor(Math.random() * 88) + 2,
        type: 'yellow',
        clubId: club.id,
        playerId: p.id,
        playerName: p.name,
        text: `Kartu kuning untuk ${p.name} (${club.shortName}) karena pelanggaran taktis.`,
      })
    }
  }

  // Small chance of injury (especially if stamina < 72)
  for (const [lineup, club] of [
    [homeLineup, homeClub],
    [awayLineup, awayClub],
  ] as const) {
    for (const p of lineup) {
      const risk = p.stamina < 68 ? 0.035 : 0.008
      if (Math.random() < risk) {
        events.push({
          minute: Math.floor(Math.random() * 85) + 5,
          type: 'injury',
          clubId: club.id,
          playerId: p.id,
          playerName: p.name,
          text: `${p.name} (${club.shortName}) mengalami cedera ringan dan harus ditarik keluar.`,
        })
        break
      }
    }
  }

  // Extra time & penalties if knockout tie is level
  let wentToExtraTime = false
  let wentToPenalties = false
  let homePenalties: number | undefined
  let awayPenalties: number | undefined

  const aggregateDiff = (options?.aggregateHomeAdvantageBeforeMatch ?? 0) + (homeGoals - awayGoals)

  if (options?.allowExtraTimeAndPenalties && aggregateDiff === 0) {
    if (options.directPenaltiesOnDraw) {
      wentToPenalties = true
      let hp = 0
      let ap = 0
      for (let round = 0; round < 5; round++) {
        if (Math.random() < 0.78) hp += 1
        if (Math.random() < 0.78) ap += 1
      }
      while (hp === ap) {
        const hHit = Math.random() < 0.75
        const aHit = Math.random() < 0.75
        if (hHit) hp += 1
        if (aHit) ap += 1
      }
      homePenalties = hp
      awayPenalties = ap
      events.push({
        minute: 90,
        extraTime: false,
        type: 'pen_goal',
        clubId: hp > ap ? homeClub.id : awayClub.id,
        text: `Skor 90' imbang! Adu Penalti berakhir ${hp} - ${ap}! ${hp > ap ? homeClub.name : awayClub.name} lolos!`,
      })
    } else {
      wentToExtraTime = true
    events.push({
      minute: 90,
      extraTime: true,
      type: 'sub',
      clubId: homeClub.id,
      text: 'Skor/Agregat imbang! Pertandingan dilanjutkan ke Perpanjangan Waktu (2x15 menit).',
    })

    // Extra time goals
    if (Math.random() < 0.35) {
      const isHomeEt = Math.random() < homeStr.overall / (homeStr.overall + awayStr.overall)
      const club = isHomeEt ? homeClub : awayClub
      const lineup = isHomeEt ? homeLineup : awayLineup
      const scorer = pickScorer(lineup)
      if (isHomeEt) homeGoals += 1
      else awayGoals += 1
      addRating(scorer?.id, 1.0)
      events.push({
        minute: Math.floor(Math.random() * 28) + 92,
        extraTime: true,
        type: 'goal',
        clubId: club.id,
        playerId: scorer?.id,
        playerName: scorer?.name,
        text: `GOL EXTRA TIME! ${scorer?.name ?? club.shortName} mencetak gol krusial untuk ${club.name}!`,
      })
    }

    const afterEtDiff = (options?.aggregateHomeAdvantageBeforeMatch ?? 0) + (homeGoals - awayGoals)
    if (afterEtDiff === 0) {
      wentToPenalties = true
      let hp = 0
      let ap = 0
      for (let round = 0; round < 5; round++) {
        if (Math.random() < 0.78) hp += 1
        if (Math.random() < 0.78) ap += 1
      }
      while (hp === ap) {
        const hHit = Math.random() < 0.75
        const aHit = Math.random() < 0.75
        if (hHit) hp += 1
        if (aHit) ap += 1
      }
      homePenalties = hp
      awayPenalties = ap
      events.push({
        minute: 120,
        extraTime: true,
        type: 'pen_goal',
        clubId: hp > ap ? homeClub.id : awayClub.id,
        text: `Adu Penalti berakhir ${hp} - ${ap}! ${hp > ap ? homeClub.name : awayClub.name} keluar sebagai pemenang!`,
      })
    }
    }
  }

  events.sort((a, b) => a.minute - b.minute)

  // Determine winner
  let winnerClubId: string | null = null
  const finalAgg = (options?.aggregateHomeAdvantageBeforeMatch ?? 0) + (homeGoals - awayGoals)
  if (options?.allowExtraTimeAndPenalties) {
    if (finalAgg > 0) winnerClubId = homeClub.id
    else if (finalAgg < 0) winnerClubId = awayClub.id
    else if (wentToPenalties && homePenalties !== undefined && awayPenalties !== undefined) {
      winnerClubId = homePenalties > awayPenalties ? homeClub.id : awayClub.id
    }
  } else {
    if (homeGoals > awayGoals) winnerClubId = homeClub.id
    else if (awayGoals > homeGoals) winnerClubId = awayClub.id
  }

  // Compute player ratings (1.0 - 10.0) & Auto-Substitutions (up to 5, +1 in ET)
  const playerRatings: Record<string, number> = {}
  const appearances: MatchAppearanceRecord[] = []
  const totalMatchMinutes = wentToExtraTime ? 120 : 90
  const maxSubsAllowed = wentToExtraTime ? 6 : 5

  const assignTeamRatingsAndSubs = (
    starters: Player[],
    bench: Player[],
    clubId: string,
    conceded: number,
    won: boolean,
    lost: boolean
  ) => {
    const playerGoals: Record<string, number> = {}
    const playerAssists: Record<string, number> = {}
    const playerYellows = new Set<string>()
    const playerInjured = new Set<string>()

    for (const ev of events) {
      if (!ev.playerId) continue
      if (ev.type === 'goal') playerGoals[ev.playerId] = (playerGoals[ev.playerId] ?? 0) + 1
      if (ev.type === 'assist') playerAssists[ev.playerId] = (playerAssists[ev.playerId] ?? 0) + 1
      if (ev.type === 'yellow') playerYellows.add(ev.playerId)
      if (ev.type === 'injury') playerInjured.add(ev.playerId)
    }

    const calcRating = (p: Player, minsFactor: number): number => {
      let base = 6.4 + (p.overall - 65) * 0.015 + (Math.random() * 0.9 - 0.35)
      if (won) base += 0.35
      if (lost) base -= 0.25
      if (conceded === 0 && (p.position === 'GK' || p.position === 'CB' || p.position === 'LB' || p.position === 'RB')) {
        base += 0.5
      }
      if (conceded >= 3 && (p.position === 'GK' || p.position === 'CB')) {
        base -= 0.45
      }
      base += (ratingMods[p.id] ?? 0) * minsFactor
      return Number(clamp(base, 4.5, 9.9).toFixed(1))
    }

    // Decide 3-5 automatic tactical substitutions (plus +1 if ET)
    const desiredSubs = Math.min(
      maxSubsAllowed,
      bench.filter((b) => b.position !== 'GK').length,
      wentToExtraTime ? 5 : Math.floor(Math.random() * 3) + 3 // 3..5 subs
    )

    // Prioritize subbing out injured, yellow-carded, or lowest-stamina outfield starters
    const outCandidates = [...starters]
      .filter((p) => p.position !== 'GK')
      .sort((a, b) => {
        const scoreA = (playerInjured.has(a.id) ? -100 : 0) + (playerYellows.has(a.id) ? -25 : 0) + a.stamina
        const scoreB = (playerInjured.has(b.id) ? -100 : 0) + (playerYellows.has(b.id) ? -25 : 0) + b.stamina
        return scoreA - scoreB
      })

    const benchPool = bench.filter((b) => b.position !== 'GK')
    const subbedOutMap = new Map<string, number>()

    for (let s = 0; s < desiredSubs; s++) {
      const outP = outCandidates[s]
      const inP = benchPool[s]
      if (!outP || !inP) break
      const subMin = wentToExtraTime && s === desiredSubs - 1
        ? Math.floor(Math.random() * 15) + 95
        : Math.floor(Math.random() * 28) + 57 // 57'..84'

      subbedOutMap.set(outP.id, subMin)

      const inMins = totalMatchMinutes - subMin
      const inRating = calcRating(inP, 0.7)
      playerRatings[inP.id] = inRating
      appearances.push({
        playerId: inP.id,
        clubId,
        status: 'Sub',
        minutesPlayed: inMins,
        subInMinute: subMin,
        goals: playerGoals[inP.id] ?? 0,
        assists: playerAssists[inP.id] ?? 0,
        yellowCard: playerYellows.has(inP.id),
        redCard: false,
        rating: inRating,
      })

      events.push({
        minute: subMin,
        extraTime: subMin > 90,
        type: 'sub',
        clubId,
        text: `Pergantian pemain: ${inP.name} masuk menggantikan ${outP.name} (${subMin}').`,
      })
    }

    for (const p of starters) {
      const subOutMin = subbedOutMap.get(p.id)
      const mins = subOutMin ?? totalMatchMinutes
      const r = calcRating(p, mins / totalMatchMinutes)
      playerRatings[p.id] = r
      appearances.push({
        playerId: p.id,
        clubId,
        status: 'Starter',
        minutesPlayed: mins,
        subOutMinute: subOutMin,
        goals: playerGoals[p.id] ?? 0,
        assists: playerAssists[p.id] ?? 0,
        yellowCard: playerYellows.has(p.id),
        redCard: false,
        rating: r,
      })
    }
  }

  assignTeamRatingsAndSubs(homeLineup, homeSquad.bench, homeClub.id, awayGoals, homeGoals > awayGoals, homeGoals < awayGoals)
  assignTeamRatingsAndSubs(awayLineup, awaySquad.bench, awayClub.id, homeGoals, awayGoals > homeGoals, awayGoals < homeGoals)
  events.sort((a, b) => a.minute - b.minute)

  return {
    homeGoals,
    awayGoals,
    wentToExtraTime,
    wentToPenalties,
    homePenalties,
    awayPenalties,
    winnerClubId,
    events,
    stats: {
      homePossession,
      awayPossession,
      homeShots,
      awayShots,
      homeShotsOnTarget,
      awayShotsOnTarget,
      homeXg: Number(homeXg.toFixed(2)),
      awayXg: Number(awayXg.toFixed(2)),
      homeCorners: Math.max(1, Math.round(homeShots * 0.45)),
      awayCorners: Math.max(1, Math.round(awayShots * 0.45)),
      homeFouls: Math.floor(Math.random() * 8) + 7,
      awayFouls: Math.floor(Math.random() * 8) + 7,
    },
    playerRatings,
    appearances,
  }
}
