import type { Club, LeagueTier, Player } from '../types/game'

export interface LeagueRegulation {
  maxSquadSize: number
  maxForeignSquad: number
  maxForeignDsp: number
  maxForeignOnPitch: number
  matchdaySquadSize: number
  minU23Squad: number
  requireU21Starter: boolean
  maxSeniorOnPitch: number | null
  minYouthSquad: number
  oneClubPerSeason: boolean
}

export interface ForeignPlayerRules {
  maxRegisteredInSquad: number | null
  maxInMatchdaySquad: number
  matchdaySquadSize: number
}

export function getForeignPlayerRules(leagueId?: string | null): ForeignPlayerRules {
  if (leagueId === 'sa_pro_league' || leagueId === 'sa_first_division') {
    return { maxRegisteredInSquad: 10, maxInMatchdaySquad: 8, matchdaySquadSize: 18 }
  }
  if (leagueId === 'jp_j1_league' || leagueId === 'jp-j1-league') {
    return { maxRegisteredInSquad: null, maxInMatchdaySquad: 5, matchdaySquadSize: 20 }
  }
  if (
    leagueId === 'jp_j2_league' ||
    leagueId === 'jp-j2-league' ||
    leagueId === 'jp_j3_league' ||
    leagueId === 'jp-j3-league'
  ) {
    return { maxRegisteredInSquad: null, maxInMatchdaySquad: 4, matchdaySquadSize: 20 }
  }
  if (leagueId === 'jp_jfl' || leagueId === 'jp-jfl') {
    return { maxRegisteredInSquad: 3, maxInMatchdaySquad: 3, matchdaySquadSize: 20 }
  }
  const reg = getLeagueRegulation(leagueId as LeagueTier | undefined)
  return {
    maxRegisteredInSquad: reg.maxForeignSquad >= 99 ? null : reg.maxForeignSquad,
    maxInMatchdaySquad: reg.maxForeignDsp,
    matchdaySquadSize: reg.matchdaySquadSize,
  }
}

const EU_AND_ASSOCIATED_COUNTRIES = new Set([
  'Spain', 'France', 'Germany', 'Italy', 'Portugal', 'Netherlands', 'Belgium', 'Austria',
  'Bulgaria', 'Croatia', 'Cyprus', 'Czech Republic', 'Czechia', 'Denmark', 'Estonia',
  'Finland', 'Greece', 'Hungary', 'Ireland', 'Latvia', 'Lithuania', 'Luxembourg', 'Malta',
  'Poland', 'Romania', 'Slovakia', 'Slovenia', 'Sweden', 'Norway', 'Iceland', 'Liechtenstein',
  'Switzerland',
])

export function isSpanishNonEuLeague(league?: LeagueTier | string | null): boolean {
  return (
    league === 'es_laliga' ||
    league === 'es-laliga' ||
    league === 'es_laliga2' ||
    league === 'es-laliga2'
  )
}

export interface SpanishLeagueRules {
  maxRegisteredSquad: number
  maxNonEuSquad: number
  maxNonEuOnPitch: number
  minHomegrownSlots: number
  strictSquadNumbers: boolean
}

export function getSpanishLeagueRules(league?: LeagueTier | string | null): SpanishLeagueRules | null {
  if (league === 'es_laliga' || league === 'es-laliga') {
    return {
      maxRegisteredSquad: 25,
      maxNonEuSquad: 3,
      maxNonEuOnPitch: 3,
      minHomegrownSlots: 8,
      strictSquadNumbers: true,
    }
  }
  if (league === 'es_laliga2' || league === 'es-laliga2') {
    return {
      maxRegisteredSquad: 25,
      maxNonEuSquad: 2,
      maxNonEuOnPitch: 2,
      minHomegrownSlots: 0,
      strictSquadNumbers: false,
    }
  }
  return null
}

export function isEuOrExemptPlayer(
  player: Pick<Player, 'nationality' | 'secondNationality' | 'hasEuPassport' | 'monthsInSpain'>
): boolean {
  if (EU_AND_ASSOCIATED_COUNTRIES.has(player.nationality)) return true
  if (player.hasEuPassport) return true
  if (player.secondNationality && EU_AND_ASSOCIATED_COUNTRIES.has(player.secondNationality)) return true
  if (typeof player.monthsInSpain === 'number' && player.monthsInSpain >= 24) return true
  return false
}

export function isNonEuSpain(
  player: Pick<Player, 'nationality' | 'secondNationality' | 'hasEuPassport' | 'monthsInSpain'>
): boolean {
  return !isEuOrExemptPlayer(player)
}

const COUNTRY_TO_ISO3: Record<string, string> = {
  indonesia: 'IDN', idn: 'IDN', id: 'IDN',
  italy: 'ITA', italia: 'ITA', ita: 'ITA', it: 'ITA',
  japan: 'JPN', jepang: 'JPN', jpn: 'JPN', jp: 'JPN',
  brazil: 'BRA', brasil: 'BRA', bra: 'BRA', br: 'BRA',
  spain: 'ESP', spanyol: 'ESP', esp: 'ESP', es: 'ESP',
  england: 'ENG', inggris: 'ENG', eng: 'ENG', 'gb-eng': 'ENG',
  germany: 'DEU', jerman: 'DEU', deu: 'DEU', ger: 'DEU', de: 'DEU',
  france: 'FRA', prancis: 'FRA', fra: 'FRA', fr: 'FRA',
  netherlands: 'NLD', belanda: 'NLD', ned: 'NLD', nld: 'NLD', nl: 'NLD',
  'south korea': 'KOR', 'korea selatan': 'KOR', kor: 'KOR', kr: 'KOR',
  'saudi arabia': 'KSA', 'arab saudi': 'KSA', ksa: 'KSA', sa: 'KSA', sau: 'KSA',
  morocco: 'MAR', maroko: 'MAR', mar: 'MAR', ma: 'MAR',
  argentina: 'ARG', arg: 'ARG', ar: 'ARG',
}

function normalizeCountryToIso3(val?: string | null): string {
  if (!val) return ''
  const key = val.trim().toLowerCase()
  return COUNTRY_TO_ISO3[key] ?? key.toUpperCase()
}

function getLeagueHomeIso3(league?: LeagueTier | null): string {
  if (!league) return 'IDN'
  if (league.startsWith('it_')) return 'ITA'
  if (league.startsWith('jp_')) return 'JPN'
  if (league.startsWith('br_')) return 'BRA'
  if (league.startsWith('es_')) return 'ESP'
  if (league.startsWith('en_')) return 'ENG'
  if (league.startsWith('de_')) return 'DEU'
  if (league.startsWith('fr_')) return 'FRA'
  if (league.startsWith('nl_')) return 'NLD'
  if (league.startsWith('kr_')) return 'KOR'
  if (league.startsWith('sa_')) return 'KSA'
  if (league.startsWith('ma_')) return 'MAR'
  if (league.startsWith('ar_')) return 'ARG'
  return 'IDN'
}

export function isForeignPlayerForClub(
  player: Pick<Player, 'nationality' | 'secondaryNationality' | 'secondNationality' | 'capTiedCountry'>,
  clubOrLeague?: Pick<Club, 'league'> | LeagueTier | null
): boolean {
  const league = typeof clubOrLeague === 'string' ? clubOrLeague : clubOrLeague?.league
  const homeIso3 = getLeagueHomeIso3(league)
  // Priority 1: If already cap-tied to a national team, compare represented nation against club's home country
  if (player.capTiedCountry) {
    const capIso3 = normalizeCountryToIso3(player.capTiedCountry)
    if (capIso3 !== '') {
      return capIso3 !== homeIso3
    }
  }
  const nat1 = normalizeCountryToIso3(player.nationality)
  const nat2 = normalizeCountryToIso3(player.secondaryNationality ?? player.secondNationality)
  if (nat1 === homeIso3 || (nat2 !== '' && nat2 === homeIso3)) {
    return false
  }
  return true
}

const FRENCH_COTONOU_AND_EXEMPT_COUNTRIES = new Set([
  'Senegal', 'Ivory Coast', "Cote d'Ivoire", 'Mali', 'Cameroon', 'Guinea', 'Burkina Faso',
  'Gabon', 'Congo', 'DR Congo', 'Togo', 'Benin', 'Niger', 'Mauritania', 'Madagascar',
  'Cape Verde', 'Central African Republic', 'Comoros', 'Nigeria', 'Ghana', 'Kenya',
  'South Africa', 'Angola', 'Zimbabwe', 'Zambia', 'Mozambique', 'Jamaica',
])

export function isFrenchNonEuLeague(league?: LeagueTier | string | null): boolean {
  return league === 'fr_ligue_1' || league === 'fr_ligue_2'
}

export interface FrenchLeagueRules {
  maxNonEuSquad: number
  maxNonEuDsp: number
}

export function getFrenchLeagueRules(league?: LeagueTier | string | null): FrenchLeagueRules | null {
  if (league === 'fr_ligue_1') return { maxNonEuSquad: 4, maxNonEuDsp: 4 }
  if (league === 'fr_ligue_2') return { maxNonEuSquad: 2, maxNonEuDsp: 2 }
  return null
}

export function isNonEuFrance(
  player: Pick<Player, 'nationality' | 'secondaryNationality' | 'secondNationality' | 'hasEuPassport'>
): boolean {
  if (player.hasEuPassport) return false
  const nat1 = player.nationality
  const nat2 = player.secondaryNationality ?? player.secondNationality
  if (EU_AND_ASSOCIATED_COUNTRIES.has(nat1) || FRENCH_COTONOU_AND_EXEMPT_COUNTRIES.has(nat1)) return false
  if (nat2 && (EU_AND_ASSOCIATED_COUNTRIES.has(nat2) || FRENCH_COTONOU_AND_EXEMPT_COUNTRIES.has(nat2))) return false
  return true
}

export function isForeignPlayer(
  player: Pick<Player, 'nationality' | 'secondaryNationality' | 'secondNationality' | 'capTiedCountry' | 'hasEuPassport' | 'monthsInSpain'>,
  league?: LeagueTier | null
): boolean {
  if (!league || league.startsWith('en_') || league.startsWith('de_')) return false
  if (isSpanishNonEuLeague(league)) return isNonEuSpain(player)
  if (league.startsWith('es_')) return false
  if (isFrenchNonEuLeague(league)) return isNonEuFrance(player)
  if (league.startsWith('fr_')) return false
  return isForeignPlayerForClub(player, league)
}

export function getLeagueRegulation(league?: LeagueTier | null): LeagueRegulation {
  if (league === 'super_league') {
    return {
      maxSquadSize: 35,
      maxForeignSquad: 11,
      maxForeignDsp: 9,
      maxForeignOnPitch: 7,
      matchdaySquadSize: 18,
      minU23Squad: 3,
      requireU21Starter: false,
      maxSeniorOnPitch: null,
      minYouthSquad: 0,
      oneClubPerSeason: false,
    }
  }
  if (league === 'championship') {
    return {
      maxSquadSize: 35,
      maxForeignSquad: 3,
      maxForeignDsp: 3,
      maxForeignOnPitch: 3,
      matchdaySquadSize: 18,
      minU23Squad: 0,
      requireU21Starter: true,
      maxSeniorOnPitch: null,
      minYouthSquad: 0,
      oneClubPerSeason: false,
    }
  }
  if (league === 'liga_nusantara') {
    return {
      maxSquadSize: 30,
      maxForeignSquad: 0,
      maxForeignDsp: 0,
      maxForeignOnPitch: 0,
      matchdaySquadSize: 18,
      minU23Squad: 0,
      requireU21Starter: false,
      maxSeniorOnPitch: 5,
      minYouthSquad: 8,
      oneClubPerSeason: true,
    }
  }
  if (league?.startsWith('jp_')) {
    const isJfl = league === 'jp_jfl'
    const maxForeignDsp = league === 'jp_j1_league' ? 5 : isJfl ? 3 : 4
    return {
      maxSquadSize: isJfl ? 30 : 35,
      maxForeignSquad: isJfl ? 3 : 99,
      maxForeignDsp,
      maxForeignOnPitch: maxForeignDsp,
      matchdaySquadSize: 20,
      minU23Squad: 0,
      requireU21Starter: false,
      maxSeniorOnPitch: null,
      minYouthSquad: 0,
      oneClubPerSeason: false,
    }
  }
  if (league?.startsWith('kr_')) {
    const isSemiPro = league === 'kr_k3_league' || league === 'kr_k4_league'
    return {
      maxSquadSize: isSemiPro ? 32 : 35,
      maxForeignSquad: isSemiPro ? 3 : 6,
      maxForeignDsp: isSemiPro ? 3 : 4,
      maxForeignOnPitch: isSemiPro ? 3 : 4,
      matchdaySquadSize: 20,
      minU23Squad: 0,
      requireU21Starter: false,
      maxSeniorOnPitch: null,
      minYouthSquad: 0,
      oneClubPerSeason: false,
    }
  }
  if (league?.startsWith('nl_')) {
    const isTweede = league === 'nl_tweede_divisie'
    return {
      maxSquadSize: isTweede ? 30 : 35,
      maxForeignSquad: 99,
      maxForeignDsp: 99,
      maxForeignOnPitch: 99,
      matchdaySquadSize: 20,
      minU23Squad: 0,
      requireU21Starter: false,
      maxSeniorOnPitch: null,
      minYouthSquad: 0,
      oneClubPerSeason: false,
    }
  }
  if (league?.startsWith('fr_')) {
    const isLigue1 = league === 'fr_ligue_1'
    const isLigue2 = league === 'fr_ligue_2'
    const isN1 = league === 'fr_national_1'
    const maxNonEu = isLigue1 ? 4 : isLigue2 ? 2 : 99
    return {
      maxSquadSize: isN1 ? 30 : 35,
      maxForeignSquad: maxNonEu,
      maxForeignDsp: maxNonEu,
      maxForeignOnPitch: maxNonEu,
      matchdaySquadSize: 20,
      minU23Squad: 0,
      requireU21Starter: false,
      maxSeniorOnPitch: null,
      minYouthSquad: 0,
      oneClubPerSeason: false,
    }
  }
  if (league?.startsWith('es_')) {
    const isPrimeraFed = league === 'es_primera_fed_g1' || league === 'es_primera_fed_g2'
    const isLaLiga = league === 'es_laliga'
    const isLaLiga2 = league === 'es_laliga2'
    const maxNonEu = isLaLiga ? 3 : isLaLiga2 ? 2 : 99
    return {
      maxSquadSize: isPrimeraFed ? 28 : 25,
      maxForeignSquad: maxNonEu,
      maxForeignDsp: maxNonEu,
      maxForeignOnPitch: maxNonEu,
      matchdaySquadSize: 18,
      minU23Squad: 0,
      requireU21Starter: false,
      maxSeniorOnPitch: null,
      minYouthSquad: 0,
      oneClubPerSeason: false,
    }
  }
  if (league?.startsWith('br_')) {
    return {
      maxSquadSize: league === 'br_serie_c' ? 30 : 35,
      maxForeignSquad: 99,
      maxForeignDsp: 9,
      maxForeignOnPitch: 9,
      matchdaySquadSize: 18,
      minU23Squad: 0,
      requireU21Starter: false,
      maxSeniorOnPitch: null,
      minYouthSquad: 0,
      oneClubPerSeason: false,
    }
  }
  if (league?.startsWith('sa_')) {
    return {
      maxSquadSize: 35,
      maxForeignSquad: 10,
      maxForeignDsp: 8,
      maxForeignOnPitch: 8,
      matchdaySquadSize: 18,
      minU23Squad: 0,
      requireU21Starter: false,
      maxSeniorOnPitch: null,
      minYouthSquad: 0,
      oneClubPerSeason: false,
    }
  }
  if (league?.startsWith('ma_')) {
    return {
      maxSquadSize: 40,
      maxForeignSquad: 5,
      maxForeignDsp: 5,
      maxForeignOnPitch: 5,
      matchdaySquadSize: 20,
      minU23Squad: 10,
      requireU21Starter: false,
      maxSeniorOnPitch: null,
      minYouthSquad: 5,
      oneClubPerSeason: false,
    }
  }
  if (league?.startsWith('ar_')) {
    return {
      maxSquadSize: 35,
      maxForeignSquad: 6,
      maxForeignDsp: 5,
      maxForeignOnPitch: 5,
      matchdaySquadSize: 20,
      minU23Squad: 0,
      requireU21Starter: false,
      maxSeniorOnPitch: null,
      minYouthSquad: 0,
      oneClubPerSeason: false,
    }
  }
  if (isEnglishHomegrownLeague(league)) {
    return {
      maxSquadSize: 25,
      maxForeignSquad: 99,
      maxForeignDsp: 18,
      maxForeignOnPitch: 11,
      matchdaySquadSize: 18,
      minU23Squad: 0,
      requireU21Starter: false,
      maxSeniorOnPitch: null,
      minYouthSquad: 0,
      oneClubPerSeason: false,
    }
  }
  return {
    maxSquadSize: 35,
    maxForeignSquad: 99,
    maxForeignDsp: 18,
    maxForeignOnPitch: 11,
    matchdaySquadSize: 18,
    minU23Squad: 0,
    requireU21Starter: false,
    maxSeniorOnPitch: null,
    minYouthSquad: 0,
    oneClubPerSeason: false,
  }
}

export interface EnglishHomegrownRules {
  maxRegisteredSquad: number
  maxNonHomegrown: number
  minHomegrownSquad: number
  minHomegrownDsp: number
  u21LoanCountsTowardQuota: boolean
}

export function isEnglishHomegrownLeague(league?: LeagueTier | string | null): boolean {
  return (
    league === 'en_premier_league' ||
    league === 'en_championship' ||
    league === 'en_league_one' ||
    league === 'en_league_two' ||
    league === 'en_national_league' ||
    league === 'en_national_league_north' ||
    league === 'en_national_league_south'
  )
}

export function isEflOrBelowLeague(league?: LeagueTier | string | null): boolean {
  return (
    league === 'en_championship' ||
    league === 'en_league_one' ||
    league === 'en_league_two' ||
    league === 'en_national_league' ||
    league === 'en_national_league_north' ||
    league === 'en_national_league_south'
  )
}

export function getEnglishHomegrownRules(league?: LeagueTier | string | null): EnglishHomegrownRules | null {
  if (!isEnglishHomegrownLeague(league)) return null
  if (league === 'en_premier_league') {
    return {
      maxRegisteredSquad: 25,
      maxNonHomegrown: 17,
      minHomegrownSquad: 8,
      minHomegrownDsp: 0,
      u21LoanCountsTowardQuota: false,
    }
  }
  return {
    maxRegisteredSquad: 25,
    maxNonHomegrown: 17,
    minHomegrownSquad: 8,
    minHomegrownDsp: 7,
    u21LoanCountsTowardQuota: true,
  }
}

export function isHomegrownEnglandWales(
  player: Pick<Player, 'nationality' | 'isHomegrown' | 'monthsTrainedInEnglandWales' | 'isAcademy' | 'isU21Team'>
): boolean {
  if (typeof player.isHomegrown === 'boolean') return player.isHomegrown
  if (typeof player.monthsTrainedInEnglandWales === 'number') {
    return player.monthsTrainedInEnglandWales >= 36
  }
  return player.nationality === 'England' || player.nationality === 'Wales' || Boolean(player.isAcademy || player.isU21Team)
}

export function isU21ExemptFromEnglishQuota(
  player: Pick<Player, 'age' | 'contractStatus'>,
  league?: LeagueTier | string | null
): boolean {
  if (!isEnglishHomegrownLeague(league)) return false
  if (player.age > 21) return false
  if (isEflOrBelowLeague(league) && player.contractStatus === 'on_loan') return false
  return true
}

export function getEnglishSquadRegistrationStats(
  league: LeagueTier | string | null | undefined,
  mainSquad: Player[]
): {
  rules: EnglishHomegrownRules | null
  registeredCount: number
  maxRegistered: number
  effectiveMaxRegistered: number
  nonHomegrownCount: number
  maxNonHomegrown: number
  homegrownRegisteredCount: number
  minHomegrownSquad: number
  exemptU21Count: number
  homegrownDspCount: number
  minHomegrownDsp: number
} {
  const rules = getEnglishHomegrownRules(league)
  if (!rules) {
    return {
      rules: null,
      registeredCount: mainSquad.length,
      maxRegistered: 35,
      effectiveMaxRegistered: 35,
      nonHomegrownCount: 0,
      maxNonHomegrown: 35,
      homegrownRegisteredCount: 0,
      minHomegrownSquad: 0,
      exemptU21Count: 0,
      homegrownDspCount: 0,
      minHomegrownDsp: 0,
    }
  }
  const exemptU21Count = mainSquad.filter((p) => isU21ExemptFromEnglishQuota(p, league)).length
  const registered = mainSquad.filter((p) => !isU21ExemptFromEnglishQuota(p, league))
  const homegrownRegisteredCount = registered.filter((p) => isHomegrownEnglandWales(p)).length
  const nonHomegrownCount = registered.length - homegrownRegisteredCount
  const effectiveMaxRegistered = Math.min(
    rules.maxRegisteredSquad,
    rules.maxNonHomegrown + homegrownRegisteredCount
  )
  const homegrownDspCount = mainSquad.filter(
    (p) => (p.isStarter || p.isBench) && isHomegrownEnglandWales(p)
  ).length

  return {
    rules,
    registeredCount: registered.length,
    maxRegistered: rules.maxRegisteredSquad,
    effectiveMaxRegistered,
    nonHomegrownCount,
    maxNonHomegrown: rules.maxNonHomegrown,
    homegrownRegisteredCount,
    minHomegrownSquad: rules.minHomegrownSquad,
    exemptU21Count,
    homegrownDspCount,
    minHomegrownDsp: rules.minHomegrownDsp,
  }
}

export interface RegulationBadge {
  label: string
  ok: boolean
}

export function getClubRegulationSummary(
  league: LeagueTier | undefined | null,
  mainSquad: Player[]
): {
  reg: LeagueRegulation
  foreignSquad: number
  foreignDsp: number
  foreignStarters: number
  u23LocalSquad: number
  u21LocalStarters: number
  seniorStarters: number
  youthSquad: number
  badges: RegulationBadge[]
} {
  const reg = getLeagueRegulation(league)
  const dspCount = mainSquad.filter((p) => p.isStarter || p.isBench).length
  const foreignSquad = mainSquad.filter((p) => isForeignPlayer(p, league)).length
  const foreignDsp = mainSquad.filter((p) => (p.isStarter || p.isBench) && isForeignPlayer(p, league)).length
  const foreignStarters = mainSquad.filter((p) => p.isStarter && isForeignPlayer(p, league)).length
  const u23LocalSquad = mainSquad.filter((p) => !isForeignPlayer(p, league) && p.age <= 23).length
  const u21LocalStarters = mainSquad.filter((p) => p.isStarter && !isForeignPlayer(p, league) && p.age <= 21).length
  const seniorStarters = mainSquad.filter((p) => p.isStarter && p.age > 23).length
  const youthSquad = mainSquad.filter((p) => p.age <= 23).length

  const badges: RegulationBadge[] = []
  if (league === 'super_league') {
    badges.push(
      { label: `Asing Skuad: ${foreignSquad}/${reg.maxForeignSquad}`, ok: foreignSquad <= reg.maxForeignSquad },
      { label: `Asing DSP: ${foreignDsp}/${reg.maxForeignDsp}`, ok: foreignDsp <= reg.maxForeignDsp },
      { label: `Asing XI: ${foreignStarters}/${reg.maxForeignOnPitch}`, ok: foreignStarters <= reg.maxForeignOnPitch },
      { label: `U-23 Terdaftar: ${u23LocalSquad} (Min ${reg.minU23Squad})`, ok: u23LocalSquad >= reg.minU23Squad }
    )
  } else if (league === 'championship') {
    badges.push(
      { label: `Asing Skuad: ${foreignSquad}/${reg.maxForeignSquad}`, ok: foreignSquad <= reg.maxForeignSquad },
      { label: `Asing DSP: ${foreignDsp}/${reg.maxForeignDsp}`, ok: foreignDsp <= reg.maxForeignDsp },
      { label: `U-21 XI: ${u21LocalStarters > 0 ? 'Terpenuhi' : 'Belum Ada'}`, ok: u21LocalStarters > 0 }
    )
  } else if (league === 'liga_nusantara') {
    badges.push(
      { label: `Skuad: ${mainSquad.length}/${reg.maxSquadSize}`, ok: mainSquad.length <= reg.maxSquadSize },
      { label: `Senior XI: ${seniorStarters}/${reg.maxSeniorOnPitch}`, ok: seniorStarters <= (reg.maxSeniorOnPitch ?? 5) },
      { label: `Muda U-23: ${youthSquad} (Min ${reg.minYouthSquad})`, ok: youthSquad >= reg.minYouthSquad },
      { label: '1 Klub/Musim: Aktif', ok: true }
    )
  } else if (league?.startsWith('jp_')) {
    const rules = getForeignPlayerRules(league)
    badges.push(
      { label: `DSP: ${dspCount}/${rules.matchdaySquadSize}`, ok: dspCount <= rules.matchdaySquadSize },
      { label: `Pemain Asing: ${foreignDsp}/${rules.maxInMatchdaySquad}`, ok: foreignDsp <= rules.maxInMatchdaySquad }
    )
    if (rules.maxRegisteredInSquad !== null) {
      badges.push({
        label: `Asing Skuad: ${foreignSquad}/${rules.maxRegisteredInSquad}`,
        ok: foreignSquad <= rules.maxRegisteredInSquad,
      })
    }
  } else if (league?.startsWith('sa_')) {
    badges.push(
      { label: `Asing Terdaftar: ${foreignSquad}/${reg.maxForeignSquad}`, ok: foreignSquad <= reg.maxForeignSquad },
      { label: `Asing DSP: ${foreignDsp}/${reg.maxForeignDsp}`, ok: foreignDsp <= reg.maxForeignDsp },
      { label: `Skuad: ${mainSquad.length}/${reg.maxSquadSize}`, ok: mainSquad.length <= reg.maxSquadSize }
    )
  } else if (league?.startsWith('ma_')) {
    const u21LocalSquad = mainSquad.filter((p) => !isForeignPlayer(p, league) && p.age <= 21).length
    badges.push(
      { label: `Total Skuad: ${mainSquad.length}/40`, ok: mainSquad.length <= 40 },
      { label: `U-23 Lokal: ${u23LocalSquad}/10`, ok: u23LocalSquad >= 10 }
    )
    if (league === 'ma_botola_pro') {
      badges.push({ label: `U-21 Terdaftar: ${u21LocalSquad}/5`, ok: u21LocalSquad >= 5 })
    }
  } else if (league?.startsWith('ar_')) {
    badges.push(
      { label: `Asing Terdaftar: ${foreignSquad}/${reg.maxForeignSquad}`, ok: foreignSquad <= reg.maxForeignSquad },
      { label: `Asing DSP: ${foreignDsp}/${reg.maxForeignDsp}`, ok: foreignDsp <= reg.maxForeignDsp },
      { label: `Skuad: ${mainSquad.length}/${reg.maxSquadSize}`, ok: mainSquad.length <= reg.maxSquadSize }
    )
  } else if (isEnglishHomegrownLeague(league)) {
    const hgStats = getEnglishSquadRegistrationStats(league, mainSquad)
    badges.push(
      {
        label: `Kuota Skuad Utama: ${hgStats.registeredCount}/${hgStats.maxRegistered}`,
        ok: hgStats.registeredCount <= hgStats.maxRegistered,
      },
      {
        label: `Non-Homegrown: ${hgStats.nonHomegrownCount}/${hgStats.maxNonHomegrown}`,
        ok: hgStats.nonHomegrownCount <= hgStats.maxNonHomegrown,
      },
      {
        label: `Homegrown (Skuad): ${hgStats.homegrownRegisteredCount}/${hgStats.minHomegrownSquad}`,
        ok: hgStats.homegrownRegisteredCount >= hgStats.minHomegrownSquad,
      }
    )
    if (hgStats.minHomegrownDsp > 0) {
      const availableHealthyHg = mainSquad.filter(
        (p) => isHomegrownEnglandWales(p) && !p.injury && (p.injuredWeeks ?? 0) === 0
      ).length
      const requiredDsp = Math.min(hgStats.minHomegrownDsp, availableHealthyHg)
      badges.push({
        label: `Homegrown (DSP): ${hgStats.homegrownDspCount}/${hgStats.minHomegrownDsp}`,
        ok: hgStats.homegrownDspCount >= requiredDsp,
      })
    }
  } else if (isSpanishNonEuLeague(league)) {
    const esStats = getSpanishSquadStats(league, mainSquad)
    badges.push(
      {
        label: `Kuota Skuad Utama: ${esStats.registeredCount}/${esStats.maxRegistered}`,
        ok: esStats.registeredCount <= esStats.maxRegistered,
      },
      {
        label: `Non-EU: ${esStats.nonEuCount}/${esStats.maxNonEu}`,
        ok: esStats.nonEuCount <= esStats.maxNonEu,
      }
    )
    if (esStats.minHomegrownSlots > 0) {
      badges.push({
        label: `Slot Pembinaan / HG: ${esStats.homegrownCount}/${esStats.minHomegrownSlots}`,
        ok: esStats.homegrownCount >= esStats.minHomegrownSlots,
      })
    }
  }

  return {
    reg,
    foreignSquad,
    foreignDsp,
    foreignStarters,
    u23LocalSquad,
    u21LocalStarters,
    seniorStarters,
    youthSquad,
    badges,
  }
}

export const ILEAGUE_CUP_MAX_FOREIGN = 3

export function isEligibleForILeagueCup(club: Club | undefined | null, player: Player): boolean {
  if (!club) return true
  if (player.nationality === 'Indonesia') return true
  const regIds = club.registeredCupForeignPlayerIds ?? []
  return regIds.includes(player.id)
}

export function filterEligibleILeagueCupSquad(club: Club | undefined | null, squad: Player[]): Player[] {
  if (!club) return squad
  return squad.filter((p) => isEligibleForILeagueCup(club, p))
}

export function autoSelectCupForeignIds(club: Club, squad: Player[]): string[] {
  return squad
    .filter((p) => p.clubId === club.id && !p.isAcademy && p.nationality !== 'Indonesia')
    .sort((a, b) => b.overall - a.overall || b.stamina - a.stamina)
    .slice(0, ILEAGUE_CUP_MAX_FOREIGN)
    .map((p) => p.id)
}

export function isDevelopmentLeague(league?: LeagueTier | null): boolean {
  return (
    league === 'en_premier_league_2' ||
    league === 'id_epa_one_u20' ||
    league === 'jp_prince_takamado_u18' ||
    league === 'br_cbf_u20' ||
    league === 'it_primavera_1' ||
    league === 'de_u19_nachwuchsliga' ||
    league === 'fr_national_u19' ||
    league === 'nl_o21' ||
    league === 'ar_proyeccion'
  )
}

export const DEVELOPMENT_AGE_LIMITS: Partial<Record<LeagueTier, number>> = {
  en_premier_league_2: 21,
  id_epa_one_u20: 20,
  jp_prince_takamado_u18: 18,
  br_cbf_u20: 20,
  it_primavera_1: 20,
  de_u19_nachwuchsliga: 19,
  fr_national_u19: 19,
  nl_o21: 21,
  ar_proyeccion: 21,
}

export function getDevelopmentAgeLimit(league?: LeagueTier | null): number | null {
  if (!league) return null
  return DEVELOPMENT_AGE_LIMITS[league] ?? null
}

export interface EmergencySquadShortageStatus {
  isShortage: boolean
  fitSeniorCount: number
  totalSeniorCount: number
  fitGkCount: number
  reason: string | null
}

export const MIN_EMERGENCY_FIT_SQUAD = 16
export const MIN_EMERGENCY_TOTAL_SQUAD = 18

export function getClubEmergencyShortageStatus(
  club: Pick<Club, 'id' | 'league'> | null | undefined,
  players: Player[],
  clubPlayersOverride?: Player[]
): EmergencySquadShortageStatus {
  if (!club || isDevelopmentLeague(club.league)) {
    return { isShortage: false, fitSeniorCount: 0, totalSeniorCount: 0, fitGkCount: 0, reason: null }
  }
  const source = clubPlayersOverride ?? players
  const seniorPlayers = source.filter(
    (p) =>
      p.clubId === club.id &&
      !p.isAcademy &&
      !p.isU21Team &&
      !p.isU20Team &&
      !p.isU18Team &&
      !p.isBTeam &&
      p.contractStatus !== 'loaned_out'
  )
  const fitSeniorPlayers = seniorPlayers.filter((p) => !p.injury && (p.injuredWeeks ?? 0) <= 0)
  const fitGkCount = fitSeniorPlayers.filter((p) => p.position === 'GK').length

  if (fitGkCount < 1) {
    return {
      isShortage: true,
      fitSeniorCount: fitSeniorPlayers.length,
      totalSeniorCount: seniorPlayers.length,
      fitGkCount,
      reason: 'Tidak ada kiper sehat di Skuad Utama',
    }
  }
  if (fitSeniorPlayers.length < MIN_EMERGENCY_FIT_SQUAD) {
    return {
      isShortage: true,
      fitSeniorCount: fitSeniorPlayers.length,
      totalSeniorCount: seniorPlayers.length,
      fitGkCount,
      reason: `Pemain sehat Skuad Utama hanya ${fitSeniorPlayers.length} (minimal ${MIN_EMERGENCY_FIT_SQUAD})`,
    }
  }
  if (seniorPlayers.length < MIN_EMERGENCY_TOTAL_SQUAD) {
    return {
      isShortage: true,
      fitSeniorCount: fitSeniorPlayers.length,
      totalSeniorCount: seniorPlayers.length,
      fitGkCount,
      reason: `Total pemain Skuad Utama hanya ${seniorPlayers.length} (minimal ${MIN_EMERGENCY_TOTAL_SQUAD})`,
    }
  }
  return {
    isShortage: false,
    fitSeniorCount: fitSeniorPlayers.length,
    totalSeniorCount: seniorPlayers.length,
    fitGkCount,
    reason: null,
  }
}

export function isUncontractedDevelopmentPlayer(
  player?: Pick<Player, 'clubId' | 'contractType' | 'wageWeeklyIdr' | 'isU21Team' | 'isU20Team' | 'isU19Team' | 'isU18Team' | 'isBTeam'> | null,
  club?: Pick<Club, 'league'> | null
): boolean {
  if (!player || !player.clubId) return false
  const inDevLeague =
    isDevelopmentLeague(club?.league) ||
    Boolean(player.isU21Team || player.isU20Team || player.isU19Team || player.isU18Team || player.isBTeam)
  if (!inDevLeague) return false
  if (player.contractType === 'pro') return false
  return (
    player.contractType === 'uncontracted' ||
    player.contractType === 'academy' ||
    player.wageWeeklyIdr === 0
  )
}

export function canSignWithoutClubNegotiation(
  player?: Pick<Player, 'clubId' | 'contractType' | 'wageWeeklyIdr' | 'isU21Team' | 'isU20Team' | 'isU19Team' | 'isU18Team' | 'isBTeam'> | null,
  club?: Pick<Club, 'league'> | null
): boolean {
  if (!player) return false
  if (player.clubId === null) return true
  return isUncontractedDevelopmentPlayer(player, club)
}

export function canTransferPlayerInWindow(
  player: Pick<Player, 'lastPermanentTransferWindowId' | 'lastLoanTransferWindowId'> | null | undefined,
  transferType: 'permanent' | 'loan',
  currentWindowId: string
): { ok: boolean; message?: string } {
  if (!player || !currentWindowId) return { ok: true }
  if (transferType === 'permanent' && player.lastPermanentTransferWindowId === currentWindowId) {
    return {
      ok: false,
      message:
        'Pemain baru saja bergabung secara permanen pada jendela transfer ini dan tidak bisa dibeli kembali hingga jendela berikutnya.',
    }
  }
  return { ok: true }
}

export function canYouthPlayerPlaySameDay(
  player: Pick<Player, 'age'>,
  seniorMinutesPlayedToday = 0
): boolean {
  if (player.age > 23) return false
  return seniorMinutesPlayedToday === 0
}

export function canRecruitForeignPlayerForClub(
  club: Pick<Club, 'id' | 'league'> | null | undefined,
  clubPlayers: Player[],
  incomingPlayer: (Pick<Player, 'id' | 'nationality' | 'clubId' | 'isAcademy' | 'isU18Team' | 'isU20Team' | 'isU21Team' | 'isBTeam'> & { nationalCaps?: number }) | null | undefined
): { ok: boolean; message?: string } {
  if (!club || !incomingPlayer) return { ok: true }
  if (
    incomingPlayer.clubId === club.id &&
    !incomingPlayer.isAcademy &&
    !incomingPlayer.isU18Team &&
    !incomingPlayer.isU20Team &&
    !incomingPlayer.isU21Team &&
    !incomingPlayer.isBTeam
  ) {
    return { ok: true }
  }
  if (club.league.startsWith('ma_') && isForeignPlayer(incomingPlayer, club.league) && (incomingPlayer.nationalCaps ?? 0) < 3) {
    return {
      ok: false,
      message: 'Rekrutan asing liga Maroko wajib memiliki minimal 3 caps tim nasional senior.',
    }
  }
  const rules = getForeignPlayerRules(club.league)
  if (rules.maxRegisteredInSquad === null) return { ok: true }
  if (!isForeignPlayer(incomingPlayer, club.league)) return { ok: true }

  const currentForeignCount = clubPlayers.filter(
    (p) => p.clubId === club.id && !p.isAcademy && !p.isU21Team && !p.isU20Team && !p.isU18Team && !p.isBTeam && isForeignPlayer(p, club.league)
  ).length
  if (currentForeignCount >= rules.maxRegisteredInSquad) {
    if (club.league === 'jp_jfl') {
      return {
        ok: false,
        message: `Kuota pemain asing JFL sudah penuh (${currentForeignCount}/${rules.maxRegisteredInSquad}). Lepas atau jual pemain asing terlebih dahulu.`,
      }
    }
    return {
      ok: false,
      message: `Kuota pemain asing skuad sudah penuh (${currentForeignCount}/${rules.maxRegisteredInSquad}).`,
    }
  }
  return { ok: true }
}

export function validateJapaneseMatchdaySquad(
  club: Pick<Club, 'league'> | null | undefined,
  mainSquad: Player[]
): { ok: boolean; dspCount: number; maxDsp: number; foreignDsp: number; maxForeignDsp: number; message?: string } {
  const rules = getForeignPlayerRules(club?.league)
  const dspPlayers = mainSquad.filter((p) => p.isStarter || p.isBench)
  const dspCount = dspPlayers.length
  const foreignDsp = dspPlayers.filter((p) => isForeignPlayer(p, club?.league)).length
  if ((!club?.league?.startsWith('jp_') && !club?.league?.startsWith('sa_')) || club.league === 'jp_prince_takamado_u18') {
    return { ok: true, dspCount, maxDsp: rules.matchdaySquadSize, foreignDsp, maxForeignDsp: rules.maxInMatchdaySquad }
  }
  if (dspCount > rules.matchdaySquadSize) {
    return {
      ok: false,
      dspCount,
      maxDsp: rules.matchdaySquadSize,
      foreignDsp,
      maxForeignDsp: rules.maxInMatchdaySquad,
      message: `Total DSP melebihi batas maksimal ${rules.matchdaySquadSize} pemain (${dspCount}/${rules.matchdaySquadSize}).`,
    }
  }
  if (foreignDsp > rules.maxInMatchdaySquad) {
    return {
      ok: false,
      dspCount,
      maxDsp: rules.matchdaySquadSize,
      foreignDsp,
      maxForeignDsp: rules.maxInMatchdaySquad,
      message: `Pemain asing di DSP (${foreignDsp}/${rules.maxInMatchdaySquad}) melebihi batas liga! Keluarkan ${foreignDsp - rules.maxInMatchdaySquad} pemain asing dari Starting XI / Cadangan.`,
    }
  }
  return { ok: true, dspCount, maxDsp: rules.matchdaySquadSize, foreignDsp, maxForeignDsp: rules.maxInMatchdaySquad }
}

export function canRegisterEnglishPlayer(
  club: Pick<Club, 'id' | 'league'> | null | undefined,
  allPlayers: Player[],
  incomingPlayer: Pick<Player, 'id' | 'age' | 'nationality' | 'clubId' | 'contractStatus' | 'isHomegrown' | 'monthsTrainedInEnglandWales' | 'isAcademy' | 'isU21Team' | 'isU20Team' | 'isU18Team' | 'isBTeam'> | null | undefined,
  isLoan = false
): { ok: boolean; message?: string } {
  if (!club || !incomingPlayer) return { ok: true }
  if (!isEnglishHomegrownLeague(club.league)) return { ok: true }

  const alreadyInSenior =
    incomingPlayer.clubId === club.id &&
    !incomingPlayer.isAcademy &&
    !incomingPlayer.isU21Team &&
    !incomingPlayer.isU20Team &&
    !incomingPlayer.isU18Team &&
    !incomingPlayer.isBTeam
  if (alreadyInSenior) return { ok: true }

  const effectiveContractStatus = isLoan ? 'on_loan' : 'permanent'
  if (
    isU21ExemptFromEnglishQuota(
      { age: incomingPlayer.age, contractStatus: effectiveContractStatus },
      club.league
    )
  ) {
    return { ok: true }
  }

  const mainSquad = allPlayers.filter(
    (p) => p.clubId === club.id && !p.isAcademy && !p.isU21Team && !p.isU20Team && !p.isU18Team && !p.isBTeam
  )
  const stats = getEnglishSquadRegistrationStats(club.league, mainSquad)

  if (stats.registeredCount >= stats.maxRegistered) {
    return {
      ok: false,
      message: `Kuota skuad utama maksimal ${stats.maxRegistered} pemain sudah penuh (${stats.registeredCount}/${stats.maxRegistered}).`,
    }
  }

  if (!isHomegrownEnglandWales(incomingPlayer)) {
    if (stats.nonHomegrownCount >= stats.maxNonHomegrown) {
      return {
        ok: false,
        message: `Slot pemain non-homegrown sudah penuh (${stats.nonHomegrownCount}/${stats.maxNonHomegrown}). Lepas/pinjamkan pemain non-homegrown atau rekrut pemain homegrown.`,
      }
    }
  }

  return { ok: true }
}

export function validateEnglishMatchdaySquad(
  club: Pick<Club, 'league'> | null | undefined,
  mainSquad: Player[]
): { ok: boolean; homegrownDsp: number; minHomegrownDsp: number; message?: string } {
  if (!isEflOrBelowLeague(club?.league)) {
    return { ok: true, homegrownDsp: 0, minHomegrownDsp: 0 }
  }
  const rules = getEnglishHomegrownRules(club?.league)!
  const dspPlayers = mainSquad.filter((p) => p.isStarter || p.isBench)
  const homegrownDsp = dspPlayers.filter((p) => isHomegrownEnglandWales(p)).length
  const availableHealthyHg = mainSquad.filter(
    (p) => isHomegrownEnglandWales(p) && !p.injury && (p.injuredWeeks ?? 0) === 0
  ).length
  const requiredHg = Math.min(rules.minHomegrownDsp, availableHealthyHg)
  if (homegrownDsp < requiredHg) {
    return {
      ok: false,
      homegrownDsp,
      minHomegrownDsp: rules.minHomegrownDsp,
      message: `Minimal ${rules.minHomegrownDsp} pemain Homegrown wajib masuk Daftar Susunan Pemain (DSP) pada liga EFL/di bawahnya (saat ini ${homegrownDsp}/${rules.minHomegrownDsp}).`,
    }
  }
  return { ok: true, homegrownDsp, minHomegrownDsp: rules.minHomegrownDsp }
}

function stableIdHash(id: string): number {
  let h = 0
  for (let i = 0; i < id.length; i++) {
    h = (h * 31 + id.charCodeAt(i)) | 0
  }
  return Math.abs(h)
}

export function ensureEnglishHomegrownFlags(clubs: Club[], players: Player[]): void {
  const clubLeagueMap = new Map<string, LeagueTier>()
  for (const c of clubs) {
    clubLeagueMap.set(c.id, c.league)
  }

  for (const p of players) {
    if (typeof p.isHomegrown === 'boolean') continue
    const league = p.clubId ? clubLeagueMap.get(p.clubId) : undefined
    const isUkHome = p.nationality === 'England' || p.nationality === 'Wales'
    if (isUkHome || p.isAcademy || p.isU21Team) {
      p.isHomegrown = true
      p.monthsTrainedInEnglandWales = Math.max(36, Math.min(120, Math.max(3, p.age - 15) * 12))
    } else if (league && (isEnglishHomegrownLeague(league) || league === 'en_premier_league_2')) {
      const h = stableIdHash(p.id)
      const trained = h % 10 < 3
      p.isHomegrown = trained
      p.monthsTrainedInEnglandWales = trained ? 36 + (h % 24) : h % 24
    } else {
      p.isHomegrown = false
      p.monthsTrainedInEnglandWales = 0
    }
  }

  // Ensure every English club (excluding PL2) starts compliant with <= 17 non-HG and >= 8 HG
  for (const c of clubs) {
    if (!isEnglishHomegrownLeague(c.league)) continue
    const mainSquad = players.filter(
      (p) => p.clubId === c.id && !p.isAcademy && !p.isU21Team && !p.isU20Team && !p.isU18Team && !p.isBTeam
    )
    const registered = mainSquad.filter((p) => !isU21ExemptFromEnglishQuota(p, c.league))
    const nonHgRegistered = registered
      .filter((p) => !isHomegrownEnglandWales(p))
      .sort((a, b) => a.age - b.age || a.overall - b.overall)

    let excessNonHg = nonHgRegistered.length - 17
    for (let i = 0; i < nonHgRegistered.length && excessNonHg > 0; i++) {
      const p = nonHgRegistered[i]!
      p.isHomegrown = true
      p.monthsTrainedInEnglandWales = Math.max(36, p.monthsTrainedInEnglandWales ?? 36)
      excessNonHg -= 1
    }

    const minHg = Math.min(8, mainSquad.length)
    let hgCount = mainSquad.filter((p) => isHomegrownEnglandWales(p)).length
    if (hgCount < minHg) {
      const candidates = mainSquad
        .filter((p) => !isHomegrownEnglandWales(p))
        .sort((a, b) => a.age - b.age || a.overall - b.overall)
      for (const p of candidates) {
        if (hgCount >= minHg) break
        p.isHomegrown = true
        p.monthsTrainedInEnglandWales = Math.max(36, p.monthsTrainedInEnglandWales ?? 36)
        hgCount += 1
      }
    }
  }
}

export function getSpanishSquadStats(
  league: LeagueTier | string | null | undefined,
  mainSquad: Player[]
): {
  rules: SpanishLeagueRules | null
  registeredCount: number
  maxRegistered: number
  nonEuCount: number
  maxNonEu: number
  homegrownCount: number
  minHomegrownSlots: number
} {
  const rules = getSpanishLeagueRules(league)
  if (!rules) {
    return {
      rules: null,
      registeredCount: mainSquad.length,
      maxRegistered: 25,
      nonEuCount: 0,
      maxNonEu: 99,
      homegrownCount: 0,
      minHomegrownSlots: 0,
    }
  }
  const nonEuCount = mainSquad.filter((p) => isNonEuSpain(p)).length
  const homegrownCount = mainSquad.filter((p) => p.nationality === 'Spain' || isEuOrExemptPlayer(p)).length
  return {
    rules,
    registeredCount: mainSquad.length,
    maxRegistered: rules.maxRegisteredSquad,
    nonEuCount,
    maxNonEu: rules.maxNonEuSquad,
    homegrownCount: Math.min(rules.minHomegrownSlots, homegrownCount),
    minHomegrownSlots: rules.minHomegrownSlots,
  }
}

export function canRegisterSpanishPlayer(
  club: Pick<Club, 'id' | 'league'> | null | undefined,
  allPlayers: Player[],
  incomingPlayer: Pick<Player, 'id' | 'nationality' | 'secondNationality' | 'hasEuPassport' | 'monthsInSpain' | 'clubId' | 'isAcademy' | 'isBTeam' | 'isU21Team' | 'isU20Team' | 'isU18Team'> | null | undefined
): { ok: boolean; message?: string } {
  if (!club || !incomingPlayer) return { ok: true }
  const rules = getSpanishLeagueRules(club.league)
  if (!rules) return { ok: true }
  const alreadyInSenior =
    incomingPlayer.clubId === club.id &&
    !incomingPlayer.isAcademy &&
    !incomingPlayer.isBTeam &&
    !incomingPlayer.isU21Team &&
    !incomingPlayer.isU20Team &&
    !incomingPlayer.isU18Team
  if (alreadyInSenior) return { ok: true }

  const mainSquad = allPlayers.filter(
    (p) => p.clubId === club.id && !p.isAcademy && !p.isBTeam && !p.isU21Team && !p.isU20Team && !p.isU18Team
  )
  if (mainSquad.length >= rules.maxRegisteredSquad) {
    return {
      ok: false,
      message: `Kuota skuad utama ${club.league === 'es_laliga' ? 'LaLiga' : 'LaLiga2'} sudah penuh (${mainSquad.length}/${rules.maxRegisteredSquad}).`,
    }
  }
  if (isNonEuSpain(incomingPlayer)) {
    const nonEuCount = mainSquad.filter((p) => isNonEuSpain(p)).length
    if (nonEuCount >= rules.maxNonEuSquad) {
      const leagueLabel = club.league === 'es_laliga' ? 'LaLiga' : 'LaLiga2'
      return {
        ok: false,
        message: `Kuota pemain non-EU ${leagueLabel} sudah penuh (${nonEuCount}/${rules.maxNonEuSquad}). Daftarkan lewat kewarganegaraan ganda/Tim B atau lepas salah satu pemain non-EU terlebih dahulu.`,
      }
    }
  }
  return { ok: true }
}

const LALIGA_GK_NUMBERS = [1, 13, 25]
const LALIGA_OUTFIELD_NUMBERS = [
  2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
  14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24,
]

export function validateLaLigaSquadNumber(
  club: Pick<Club, 'id' | 'league'> | null | undefined,
  player: Pick<Player, 'id' | 'position' | 'isAcademy' | 'isBTeam'>,
  newNumber: number,
  clubPlayers: Player[]
): { ok: boolean; message?: string } {
  if (!Number.isInteger(newNumber) || newNumber < 1 || newNumber > 99) {
    return { ok: false, message: 'Nomor punggung harus antara 1 sampai 99.' }
  }
  const taken = clubPlayers.find((p) => p.id !== player.id && p.squadNumber === newNumber)
  if (taken) {
    return { ok: false, message: `Nomor #${newNumber} sudah dipakai oleh ${taken.name}.` }
  }
  if (club?.league !== 'es_laliga') return { ok: true }

  if (player.isAcademy || player.isBTeam) {
    if (newNumber < 26) {
      return { ok: false, message: 'Pemain Akademi / Tim B di LaLiga wajib memakai nomor punggung 26 ke atas.' }
    }
    return { ok: true }
  }

  if (player.position === 'GK') {
    if (!LALIGA_GK_NUMBERS.includes(newNumber)) {
      return { ok: false, message: 'Kiper skuad utama LaLiga wajib memakai nomor 1, 13, atau 25.' }
    }
    return { ok: true }
  }

  if (LALIGA_GK_NUMBERS.includes(newNumber)) {
    return { ok: false, message: `Nomor ${newNumber} khusus untuk Kiper (1, 13, 25) di LaLiga.` }
  }
  if (newNumber > 25) {
    return { ok: false, message: 'Pemain skuad utama LaLiga wajib memakai nomor punggung 1–25.' }
  }
  return { ok: true }
}

export function ensureSpanishDualNationalityAndNumbers(clubs: Club[], players: Player[]): void {
  const clubMap = new Map<string, Club>()
  for (const c of clubs) clubMap.set(c.id, c)

  for (const p of players) {
    const club = p.clubId ? clubMap.get(p.clubId) : undefined
    if (!club || !club.league.startsWith('es_')) continue
    if (typeof p.hasEuPassport === 'boolean') continue
    if (EU_AND_ASSOCIATED_COUNTRIES.has(p.nationality)) {
      p.hasEuPassport = false
    } else {
      const h = stableIdHash(p.id)
      const granted = h % 10 < 4 || (typeof p.monthsInSpain === 'number' && p.monthsInSpain >= 24)
      p.hasEuPassport = granted
      if (granted) {
        if (!p.secondNationality && p.nationality.trim().toLowerCase() !== 'spain' && p.nationality.trim().toLowerCase() !== 'spanyol') {
          p.secondNationality = 'Spain'
        }
        p.monthsInSpain = Math.max(24, p.monthsInSpain ?? 36)
      }
    }
  }

  for (const c of clubs) {
    const rules = getSpanishLeagueRules(c.league)
    if (rules) {
      const mainSquad = players.filter(
        (p) => p.clubId === c.id && !p.isAcademy && !p.isBTeam && !p.isU21Team && !p.isU20Team && !p.isU18Team
      )
      const nonEu = mainSquad
        .filter((p) => isNonEuSpain(p))
        .sort((a, b) => b.age - a.age || b.overall - a.overall)
      let excess = nonEu.length - rules.maxNonEuSquad
      for (let i = 0; i < nonEu.length && excess > 0; i++) {
        const p = nonEu[i]!
        p.hasEuPassport = true
        if (!p.secondNationality && p.nationality.trim().toLowerCase() !== 'spain' && p.nationality.trim().toLowerCase() !== 'spanyol') {
          p.secondNationality = 'Spain'
        }
        p.monthsInSpain = Math.max(24, p.monthsInSpain ?? 36)
        excess -= 1
      }
    }

    if (c.league === 'es_laliga') {
      const clubPlayers = players.filter((p) => p.clubId === c.id || (c.bTeamId && p.clubId === c.bTeamId))
      const senior = clubPlayers.filter((p) => p.clubId === c.id && !p.isAcademy && !p.isBTeam)
      const youthOrB = clubPlayers.filter((p) => p.isAcademy || p.isBTeam || (c.bTeamId && p.clubId === c.bTeamId))

      const used = new Set<number>()
      const needReassign: Player[] = []

      for (const p of senior) {
        const validForPos =
          p.position === 'GK'
            ? LALIGA_GK_NUMBERS.includes(p.squadNumber)
            : LALIGA_OUTFIELD_NUMBERS.includes(p.squadNumber)
        if (validForPos && !used.has(p.squadNumber)) {
          used.add(p.squadNumber)
        } else {
          needReassign.push(p)
        }
      }

      for (const p of needReassign) {
        if (p.position === 'GK') {
          const freeGk = LALIGA_GK_NUMBERS.find((n) => !used.has(n))
          if (freeGk !== undefined) {
            p.squadNumber = freeGk
            used.add(freeGk)
            continue
          }
        }
        const freeOut = LALIGA_OUTFIELD_NUMBERS.find((n) => !used.has(n))
        if (freeOut !== undefined) {
          p.squadNumber = freeOut
          used.add(freeOut)
        } else {
          let fallback = 26
          while (used.has(fallback) && fallback < 99) fallback += 1
          p.squadNumber = fallback
          used.add(fallback)
        }
      }

      for (const p of youthOrB) {
        if (p.squadNumber >= 26 && !used.has(p.squadNumber)) {
          used.add(p.squadNumber)
        } else {
          let n = 26
          while (used.has(n) && n < 99) n += 1
          p.squadNumber = n
          used.add(n)
        }
      }
    }
  }
}

export interface ItalySquadRules {
  maxSquadSize: number
  u22Exempt: boolean
  minTrainedInItaly: number
  minClubTrained: number
  maxNonEuPerSeason: number
}

export function isItalyLeague(league?: LeagueTier | string | null): boolean {
  return typeof league === 'string' && league.startsWith('it_') && league !== 'it_primavera_1'
}

export function getItalySquadRules(league?: LeagueTier | string | null): ItalySquadRules | null {
  if (!isItalyLeague(league)) return null
  if (league === 'it_serie_a' || league === 'it_serie_b') {
    return {
      maxSquadSize: 25,
      u22Exempt: true,
      minTrainedInItaly: 8,
      minClubTrained: 4,
      maxNonEuPerSeason: 2,
    }
  }
  return {
    maxSquadSize: 25,
    u22Exempt: true,
    minTrainedInItaly: 6,
    minClubTrained: 2,
    maxNonEuPerSeason: 2,
  }
}

export function isNonEuItaly(
  player: Pick<Player, 'nationality' | 'secondNationality' | 'hasEuPassport'>
): boolean {
  if (player.hasEuPassport) return false
  if (EU_AND_ASSOCIATED_COUNTRIES.has(player.nationality)) return false
  if (player.secondNationality && EU_AND_ASSOCIATED_COUNTRIES.has(player.secondNationality)) return false
  return true
}

export function isU22ExemptItaly(player: Pick<Player, 'age'>): boolean {
  return player.age <= 22
}

export function ensureItalianHomegrownFlags(clubs: Club[], players: Player[]): void {
  const clubMap = new Map<string, Club>()
  for (const c of clubs) {
    if (isItalyLeague(c.league)) clubMap.set(c.id, c)
  }

  for (const club of clubMap.values()) {
    const squad = players.filter(
      (p) => p.clubId === club.id && !p.isAcademy && !p.isU20Team && p.contractStatus !== 'loaned_out'
    )
    let trainedInItalyCount = 0
    let clubTrainedCount = 0

    for (const p of squad) {
      if (typeof p.isTrainedInItaly !== 'boolean') {
        p.isTrainedInItaly = p.nationality === 'Italy'
      }
      if (typeof p.isClubTrained !== 'boolean') {
        p.isClubTrained = false
      }
      if (p.isTrainedInItaly) trainedInItalyCount += 1
      if (p.isClubTrained) clubTrainedCount += 1
    }

    // Ensure at least 4 club-trained & 8 trained-in-Italy on initial/migrated squads
    for (const p of squad) {
      if (clubTrainedCount >= 4) break
      if (p.nationality === 'Italy' && !p.isClubTrained) {
        p.isClubTrained = true
        p.isTrainedInItaly = true
        clubTrainedCount += 1
        if (trainedInItalyCount < 8) trainedInItalyCount += 1
      }
    }
    for (const p of squad) {
      if (trainedInItalyCount >= 8) break
      if (!p.isTrainedInItaly) {
        p.isTrainedInItaly = true
        trainedInItalyCount += 1
      }
    }
  }
}

export function getItalianSquadSummary(
  club: Pick<Club, 'id' | 'league' | 'nonEuSignedThisSeason'> | null | undefined,
  players: Player[]
) {
  const rules = getItalySquadRules(club?.league)
  if (!club || !rules) return null
  const squad = players.filter(
    (p) => p.clubId === club.id && !p.isAcademy && !p.isU20Team && p.contractStatus !== 'loaned_out'
  )
  const over22Count = squad.filter((p) => !isU22ExemptItaly(p)).length
  const trainedInItalyCount = squad.filter((p) => Boolean(p.isTrainedInItaly)).length
  const clubTrainedCount = squad.filter((p) => Boolean(p.isClubTrained)).length
  const nonEuSignedThisSeason = club.nonEuSignedThisSeason ?? 0

  return {
    seniorCount: over22Count,
    maxSenior: rules.maxSquadSize,
    totalCount: squad.length,
    trainedInItalyCount,
    minTrainedInItaly: rules.minTrainedInItaly,
    clubTrainedCount,
    minClubTrained: rules.minClubTrained,
    nonEuSignedThisSeason,
    maxNonEuPerSeason: rules.maxNonEuPerSeason,
  }
}

export function canRegisterItalianPlayer(
  club: Pick<Club, 'id' | 'league' | 'nonEuSignedThisSeason'> | null | undefined,
  allPlayers: Player[],
  incoming: Pick<Player, 'id' | 'age' | 'nationality' | 'secondNationality' | 'hasEuPassport' | 'clubId'>,
  isExternalTransfer = true
): { ok: boolean; message?: string } {
  const rules = getItalySquadRules(club?.league)
  if (!club || !rules) return { ok: true }
  const summary = getItalianSquadSummary(club, allPlayers)
  if (!summary) return { ok: true }

  if (!isU22ExemptItaly(incoming) && summary.seniorCount >= rules.maxSquadSize) {
    return {
      ok: false,
      message: `Skuad Utama penuh (${summary.seniorCount}/${rules.maxSquadSize} pemain >22 tahun). Pemain U-22 bebas kuota.`,
    }
  }
  if (isExternalTransfer && incoming.clubId !== club.id && isNonEuItaly(incoming)) {
    if (summary.nonEuSignedThisSeason >= rules.maxNonEuPerSeason) {
      return {
        ok: false,
        message: `Slot perekrutan Non-UE musim ini sudah penuh (${summary.nonEuSignedThisSeason}/${rules.maxNonEuPerSeason}).`,
      }
    }
  }
  return { ok: true }
}

export interface GermanSquadRules {
  minGermanPlayers: number
  minHomegrownTotal: number
  minClubTrained: number
  minAssociationTrained: number
  unlimitedForeign: boolean
}

export function isGermanLeague(league?: LeagueTier | string | null): boolean {
  return typeof league === 'string' && league.startsWith('de_') && league !== 'de_u19_nachwuchsliga'
}

export function getGermanSquadRules(league?: LeagueTier | string | null): GermanSquadRules | null {
  if (!isGermanLeague(league)) return null
  if (league === 'de_bundesliga' || league === 'de_2_bundesliga') {
    return {
      minGermanPlayers: 12,
      minHomegrownTotal: 8,
      minClubTrained: 4,
      minAssociationTrained: 4,
      unlimitedForeign: true,
    }
  }
  return {
    minGermanPlayers: 12,
    minHomegrownTotal: 6,
    minClubTrained: 2,
    minAssociationTrained: 4,
    unlimitedForeign: true,
  }
}

export function ensureGermanHomegrownFlags(clubs: Club[], players: Player[]): void {
  const deClubIds = new Set<string>()
  for (const c of clubs) {
    if (isGermanLeague(c.league)) deClubIds.add(c.id)
  }
  if (deClubIds.size === 0) return

  const byClub = new Map<string, Player[]>()
  for (const p of players) {
    if (!p.clubId || !deClubIds.has(p.clubId) || p.isAcademy || p.contractStatus === 'loaned_out') continue
    let list = byClub.get(p.clubId)
    if (!list) {
      list = []
      byClub.set(p.clubId, list)
    }
    list.push(p)
  }

  for (const squad of byClub.values()) {
    let clubTrainedCount = 0
    let assocTrainedCount = 0
    for (const p of squad) {
      if (typeof p.isClubTrained === 'boolean' && p.isClubTrained) clubTrainedCount += 1
      if (typeof p.isHomegrown === 'boolean' && p.isHomegrown) assocTrainedCount += 1
    }
    for (const p of squad) {
      if (clubTrainedCount >= 4) break
      if (p.nationality === 'Germany' && !p.isClubTrained) {
        p.isClubTrained = true
        p.isHomegrown = true
        clubTrainedCount += 1
        assocTrainedCount += 1
      }
    }
    for (const p of squad) {
      if (assocTrainedCount >= 8) break
      if ((p.nationality === 'Germany' || p.age <= 21) && !p.isHomegrown) {
        p.isHomegrown = true
        assocTrainedCount += 1
      }
    }
  }
}

export function getGermanSquadSummary(
  club: Pick<Club, 'id' | 'league'> | null | undefined,
  players: Player[]
) {
  const rules = getGermanSquadRules(club?.league)
  if (!club || !rules) return null
  const squad = players.filter(
    (p) => p.clubId === club.id && !p.isAcademy && p.contractStatus !== 'loaned_out'
  )
  const germanCount = squad.filter((p) => p.nationality === 'Germany').length
  const clubTrainedCount = squad.filter((p) => Boolean(p.isClubTrained)).length
  const associationTrainedCount = squad.filter((p) => Boolean(p.isHomegrown) && !p.isClubTrained).length
  const homegrownTotal = squad.filter((p) => Boolean(p.isHomegrown) || Boolean(p.isClubTrained)).length
  return {
    ...rules,
    totalSquad: squad.length,
    germanCount,
    clubTrainedCount,
    associationTrainedCount,
    homegrownTotal,
    isCompliant:
      germanCount >= rules.minGermanPlayers &&
      clubTrainedCount >= rules.minClubTrained &&
      homegrownTotal >= rules.minHomegrownTotal,
  }
}
