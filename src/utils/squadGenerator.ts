import { MAX_SQUAD_SIZE, POSITIONS } from '../data/positions'
import { resolveNamePoolForNationality } from '../data/playerNames'
import {
  calculateWeeklyWageFromMarketValue,
  computeEuropeAnchorValue,
  computeJapanAnchorValue,
  computeKoreaAnchorValue,
  computeMoroccoAnchorValue,
  computeSouthAmericaAnchorValue,
  isEuropeanLeague,
} from './marketValueEngine'
import { REAL_PLAYERS_SEED } from '../data/realPlayers'
import { assignDualNationalityIfEligible, getDualNationalityProbability } from './internationalEngine'
import {
  ensureEnglishHomegrownFlags,
  ensureItalianHomegrownFlags,
  ensureSpanishDualNationalityAndNumbers,
  getLeagueRegulation,
  isEflOrBelowLeague,
  isForeignPlayer,
  isHomegrownEnglandWales,
} from './leagueRegulations'
import type {
  Club,
  LeagueTier,
  Player,
  PlayerPersonalInfo,
  PlayerSeasonBreakdown,
  PositionCode,
  PreferredFoot,
  SquadStatusType,
  TacticalFormation,
} from '../types/game'

const INDONESIAN_FIRST_NAMES = [
  'Bagas', 'Dimas', 'Rafi', 'Fajar', 'Ilham', 'Bayu', 'Aditya', 'Rizky', 'Arif', 'Andi',
  'Daffa', 'Farhan', 'Naufal', 'Hendra', 'Wahyu', 'Bima', 'Taufik', 'Satria', 'Yoga', 'Galih',
  'Eko', 'Agus', 'Surya', 'Kurnia', 'Irvan', 'Reza', 'Zaki', 'Alif', 'Fikri', 'Hadi',
  'Pratama', 'Putra', 'Cahyo', 'Dian', 'Febri', 'Guntur', 'Iqbal', 'Joko', 'Kadek', 'Made',
]

const INDONESIAN_LAST_NAMES = [
  'Saputra', 'Pratama', 'Wijaya', 'Kusuma', 'Hidayat', 'Nugroho', 'Santoso', 'Setiawan', 'Permana', 'Ramadhan',
  'Maulana', 'Firdaus', 'Syahputra', 'Utama', 'Purnama', 'Hakim', 'Kurniawan', 'Gunawan', 'Wibowo', 'Siregar',
  'Nasution', 'Lubis', 'Marpaung', 'Lestari', 'Panggabean', 'Sihombing', 'Simanjuntak', 'Tanjung', 'Yulianto', 'Budiman',
]

let idCounter = 1

function nextId(prefix = 'pl'): string {
  idCounter += 1
  return `${prefix}_${idCounter}_${Math.random().toString(36).slice(2, 6)}`
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(v)))
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!
}

export function buildPositionAttributes(position: PositionCode, targetOverall: number): Record<string, number> {
  const def = POSITIONS[position]
  const attrs: Record<string, number> = {}
  for (const attrName of def.attributes) {
    const variance = randomInt(-5, 6)
    attrs[attrName] = clamp(targetOverall + variance, 22, 96)
  }
  return attrs
}

export function computeOverall(attrs: Record<string, number>): number {
  const values = Object.values(attrs)
  if (values.length === 0) return 60
  const sum = values.reduce((a, b) => a + b, 0)
  return clamp(sum / values.length, 28, 95)
}

export function estimateMarketValueIdr(
  overall: number,
  age: number,
  league: LeagueTier,
  potential = overall,
  opts?: {
    nationality?: string
    secondaryNationality?: string
    secondNationality?: string
    isAcademy?: boolean
    contractType?: 'pro' | 'academy' | 'uncontracted'
  }
): number {
  if (
    league === 'jp_j1_league' ||
    league === 'jp_j2_league' ||
    league === 'jp_j3_league' ||
    league === 'jp_jfl' ||
    league === 'jp_prince_takamado_u18'
  ) {
    return computeJapanAnchorValue(
      {
        overall,
        potential,
        age,
        nationality: opts?.nationality ?? 'Japan',
        secondaryNationality: opts?.secondaryNationality,
        secondNationality: opts?.secondNationality,
        isAcademy: opts?.isAcademy,
        contractType: opts?.contractType,
        wageWeeklyIdr: 0,
      },
      league
    )
  }
  if (
    league === 'kr_k_league_1' ||
    league === 'kr_k_league_2' ||
    league === 'kr_k3_league' ||
    league === 'kr_k4_league'
  ) {
    return computeKoreaAnchorValue(
      {
        overall,
        potential,
        age,
        nationality: opts?.nationality ?? 'South Korea',
        secondaryNationality: opts?.secondaryNationality,
        secondNationality: opts?.secondNationality,
        isAcademy: opts?.isAcademy,
        contractType: opts?.contractType,
        wageWeeklyIdr: 0,
      },
      league
    )
  }
  if (isEuropeanLeague(league)) {
    return computeEuropeAnchorValue(overall, potential, age, league, opts?.isAcademy)
  }
  if (league === 'ma_botola_pro' || league === 'ma_botola_2') {
    return computeMoroccoAnchorValue(overall, age, false, league)
  }
  if (
    league === 'br_serie_a' ||
    league === 'br_serie_b' ||
    league === 'br_serie_c' ||
    league === 'br_cbf_u20' ||
    league === 'ar_liga_profesional' ||
    league === 'ar_primera_nacional' ||
    league === 'ar_proyeccion'
  ) {
    return computeSouthAmericaAnchorValue(overall, potential, age, false, league)
  }
  // Keep the existing formula for Indonesia, Saudi and development leagues.
  const baseFactor =
    league === 'super_league'
      ? 1.15
      : league === 'championship'
        ? 0.72
        : league === 'sa_pro_league'
          ? 1.95
          : league === 'sa_first_division'
            ? 0.95
            : league === 'id_epa_one_u20'
              ? 0.25
              : 0.42
  const ratingCurve = Math.pow(Math.max(1, overall - 42), 2.35) * 1_650_000
  let ageFactor = 1.0
  if (age <= 21) ageFactor = 1.25
  else if (age <= 26) ageFactor = 1.18
  else if (age <= 29) ageFactor = 1.0
  else if (age <= 32) ageFactor = 0.78
  else ageFactor = 0.52
  const raw = ratingCurve * baseFactor * ageFactor
  const minVal =
    league === 'liga_nusantara'
      ? 50_000_000
      : league === 'championship'
        ? 100_000_000
        : 150_000_000
  return Math.max(minVal, Math.round(raw / 50_000_000) * 50_000_000)
}

export function estimateWeeklyWageIdr(overall: number, league: LeagueTier): number {
  const leagueMult =
    league === 'en_premier_league'
      ? 3.2
      : league === 'en_championship'
        ? 1.35
        : league === 'en_league_one'
          ? 0.6
          : league === 'en_league_two'
            ? 0.32
            : league === 'en_national_league'
              ? 0.16
              : league === 'en_national_league_north' || league === 'en_national_league_south'
                ? 0.09
                : league === 'super_league'
              ? 1.0
              : league === 'championship'
                ? 0.45
                : league === 'jp_j1_league'
                  ? 1.35
                  : league === 'jp_j2_league'
                    ? 0.72
                    : league === 'jp_j3_league'
                      ? 0.38
                      : league === 'jp_jfl'
                        ? 0.16
                        : league === 'es_laliga' || league === 'it_serie_a' || league === 'de_bundesliga'
                          ? 2.95
                          : league === 'es_laliga2' || league === 'it_serie_b' || league === 'de_2_bundesliga'
                            ? 1.05
                            : league === 'es_primera_fed_g1' || league === 'es_primera_fed_g2' || league === 'it_serie_c_a' || league === 'it_serie_c_b' || league === 'it_serie_c_c' || league === 'de_3_liga'
                              ? 0.38
                              : league === 'br_serie_a'
                                ? 1.85
                                : league === 'br_serie_b'
                                  ? 0.85
                                  : league === 'br_serie_c'
                                    ? 0.4
                                    : league === 'ar_liga_profesional'
                                      ? 1.35
                                      : league === 'ar_primera_nacional'
                                        ? 0.52
                                        : league === 'ar_proyeccion'
                                          ? 0.18
                                          : league === 'sa_pro_league'
                                      ? 2.15
                                      : league === 'sa_first_division'
                                        ? 0.78
                                        : league === 'ma_botola_pro'
                                          ? 0.68
                                          : league === 'ma_botola_2'
                                            ? 0.38
                                            : 0.22
  const base = Math.pow(Math.max(1, overall - 40), 2.05) * 26_000 * leagueMult
  return Math.max(3_500_000, Math.round(base / 500_000) * 500_000)
}

const INTERNATIONAL_FALLBACK_FIRST_SET = new Set(['Lucas', 'Alex', 'Daniel', 'David', 'Leo', 'Marco', 'Adam', 'Sam', 'Noah', 'Ryan'])
const INTERNATIONAL_FALLBACK_LAST_SET = new Set(['Miller', 'Adams', 'Bennett', 'Parker', 'Carter', 'Novak', 'Kovac', 'Evans', 'Hughes', 'Walker'])

export function isIndonesianGeneratedName(name: string): boolean {
  const parts = name.trim().split(/\s+/)
  if (parts.length !== 2) return false
  return INDONESIAN_FIRST_NAMES.includes(parts[0]!) && INDONESIAN_LAST_NAMES.includes(parts[1]!)
}

export function isGenericFallbackGeneratedName(name: string, nationality: string): boolean {
  if (!name || nationality === 'England' || nationality === 'Inggris' || nationality === 'United Kingdom') {
    return false
  }
  const parts = name.trim().split(/\s+/)
  if (parts.length !== 2) return false
  return INTERNATIONAL_FALLBACK_FIRST_SET.has(parts[0]!) && INTERNATIONAL_FALLBACK_LAST_SET.has(parts[1]!)
}

const usedFullNames = new Set<string>()

export function normalizePlayerFullName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ')
}

export function resetUsedPlayerNames(existingNames?: Iterable<string>): void {
  usedFullNames.clear()
  if (!existingNames) return
  for (const name of existingNames) {
    if (name) usedFullNames.add(normalizePlayerFullName(name))
  }
}

export function registerUsedPlayerName(name: string): void {
  if (name) usedFullNames.add(normalizePlayerFullName(name))
}

export function generatePlayerNameByNationality(nationality: string): string {
  const key = (nationality || '').trim()
  const lower = key.toLowerCase()
  const isIndo = lower === 'indonesia' || lower === 'idn' || lower === 'id'
  const pool = isIndo
    ? { first: INDONESIAN_FIRST_NAMES, last: INDONESIAN_LAST_NAMES }
    : resolveNamePoolForNationality(key)

  for (let attempt = 0; attempt < 20; attempt++) {
    const candidate = `${pick(pool.first)} ${pick(pool.last)}`
    const norm = normalizePlayerFullName(candidate)
    if (!usedFullNames.has(norm)) {
      usedFullNames.add(norm)
      return candidate
    }
  }

  for (let attempt = 0; attempt < 15; attempt++) {
    const f1 = pick(pool.first)
    const l1 = pick(pool.last)
    const l2 = pick(pool.last)
    const candidate =
      l1 !== l2 ? `${f1} ${l1} ${l2}` : `${f1} ${pick(pool.first)} ${l1}`
    const norm = normalizePlayerFullName(candidate)
    if (!usedFullNames.has(norm)) {
      usedFullNames.add(norm)
      return candidate
    }
  }

  const fallback = `${pick(pool.first)} ${pick(pool.last)}`
  usedFullNames.add(normalizePlayerFullName(fallback))
  return fallback
}

const SECONDARY_POS_MAP: Record<PositionCode, PositionCode[]> = {
  GK: [],
  CB: ['DM', 'RB'],
  LB: ['WM', 'LW', 'CB'],
  RB: ['WM', 'RW', 'CB'],
  DM: ['CM', 'CB'],
  CM: ['DM', 'AM'],
  AM: ['CM', 'LW', 'RW'],
  WM: ['LW', 'RW', 'CM'],
  ST: ['LW', 'RW', 'AM'],
  LW: ['WM', 'AM', 'ST'],
  RW: ['WM', 'AM', 'ST'],
}

const PERSONALITIES = [
  'Pemimpin Tangguh',
  'Profesional',
  'Ambisius',
  'Pekerja Keras',
  'Tenang & Terukur',
  'Penuh Semangat',
]

export function createEmptySeasonBreakdown(): PlayerSeasonBreakdown {
  const empty = () => ({
    apps: 0,
    goalsOrConceded: 0,
    assists: 0,
    yellow: 0,
    red: 0,
    mom: 0,
    ratingSum: 0,
    minutes: 0,
    cleanSheets: 0,
  })
  return {
    nonCompetitive: empty(),
    league: empty(),
    cup: empty(),
    continental: empty(),
    international: empty(),
  }
}

function buildBirthDate(age: number): string {
  const birthYear = 2026 - age
  const m = String(randomInt(1, 12)).padStart(2, '0')
  const d = String(randomInt(1, 28)).padStart(2, '0')
  return `${d}/${m}/${birthYear}`
}

function buildSquadStatus(overall: number, age: number, clubRep: number): SquadStatusType {
  if (age <= 20 && overall < clubRep - 4) return 'Talenta Muda'
  if (overall >= clubRep + 2) return 'Pemain Kunci'
  if (overall >= clubRep - 3) return 'Pemain Inti'
  if (overall >= clubRep - 8) return 'Rotasi'
  return 'Pemain Cadangan'
}

function buildPersonalInfo(
  position: PositionCode,
  role: string,
  nationality: string,
  age: number,
  club: Club | null,
  overall: number
): PlayerPersonalInfo {
  const languages = nationality === 'Indonesia' ? ['Bahasa Indonesia', 'Bahasa Jawa'] : [nationality === 'Brazil' ? 'Portugis' : 'Inggris', 'Bahasa Indonesia (Dasar)']
  const hierarchy =
    age >= 29 && overall >= 72
      ? 'Pemimpin Tim'
      : age >= 26
        ? 'Pemain Senior'
        : age <= 20
          ? 'Pemain Akademi / Muda'
          : 'Anggota Skuad Inti'

  return {
    personality: pick(PERSONALITIES),
    styleDescription: `${POSITIONS[position].nameId} bergaya ${role} yang disiplin`,
    socialGroup: age >= 27 ? 'Grup Pemain Senior' : 'Grup Pemain Muda & Inti',
    clubHierarchy: hierarchy,
    favoriteClub: club ? club.name : 'Indonesia',
    favoritePerson: club?.managerName ?? 'Shin Tae-yong',
    languages,
    loyaltyStatus: 'Bersedia tetap di klub untuk saat ini',
    loyaltyHappy: true,
    thoughts: [
      { positive: true, text: 'Merasa nyaman dengan atmosfer latihan di klub' },
      { positive: true, text: 'Menghargai kepemimpinan kapten dan staf pelatih' },
    ],
  }
}

export function createGeneratedPlayer(
  club: Club | null,
  position: PositionCode,
  options?: {
    age?: number
    overall?: number
    nationality?: string
    squadNumber?: number
    isStarter?: boolean
    seasonStartDate?: string
  }
): Player {
  const league: LeagueTier = club?.league ?? 'championship'
  const isEnglish = league.startsWith('en_')
  const isJapanese = league.startsWith('jp_')
  const isSpanish = league.startsWith('es_')
  const isBrazilian = league.startsWith('br_')
  const isItalian = league.startsWith('it_')
  const isGerman = league.startsWith('de_')
  const isFrench = league.startsWith('fr_')
  const isDutch = league.startsWith('nl_')
  const isKorean = league.startsWith('kr_')
  const isSaudi = league.startsWith('sa_')
  const isMorocco = league.startsWith('ma_')
  const isArgentina = league.startsWith('ar_')
  const rep = club?.reputation ?? 64
  const age = options?.age ?? (club?.isReserveTeam ? randomInt(18, 22) : randomInt(18, 33))
  const nationality = options?.nationality ?? (isJapanese ? 'Japan' : isKorean ? 'South Korea' : isSpanish ? 'Spain' : isBrazilian ? 'Brazil' : isItalian ? 'Italy' : isGerman ? 'Germany' : isFrench ? 'France' : isDutch ? 'Netherlands' : isSaudi ? 'Saudi Arabia' : isMorocco ? 'Morocco' : isArgentina ? 'Argentina' : 'Indonesia')
  let baseOverall = options?.overall
  if (baseOverall === undefined) {
    if (isEnglish) {
      baseOverall = clamp(rep - 7 + randomInt(-4, 6), 46, 82)
    } else if (isFrench) {
      const foreignBoost = nationality !== 'France' ? randomInt(1, 3) : 0
      const youthOffset = age <= 20 ? -randomInt(2, 5) : 0
      if (league === 'fr_ligue_1') {
        if (club?.id === 'fr-psg') {
          baseOverall = clamp(rep - 7 + randomInt(-4, 4) + foreignBoost + youthOffset, 75, 89)
        } else {
          baseOverall = clamp(rep - 7 + randomInt(-4, 4) + foreignBoost + youthOffset, 68, 82)
        }
      } else if (league === 'fr_ligue_2') {
        baseOverall = clamp(rep - 4 + randomInt(-3, 4) + foreignBoost + youthOffset, 60, 74)
      } else if (league === 'fr_ligue_3') {
        baseOverall = clamp(rep - 3 + randomInt(-3, 4) + youthOffset, 53, 66)
      } else {
        baseOverall = clamp(rep - 3 + randomInt(-3, 4) + youthOffset, 46, 59)
      }
    } else if (isDutch) {
      const foreignBoost = nationality !== 'Netherlands' ? randomInt(1, 3) : 0
      const youthOffset = age <= 20 ? -randomInt(2, 5) : 0
      if (league === 'nl_eredivisie') {
        baseOverall = clamp(rep - 6 + randomInt(-4, 4) + foreignBoost + youthOffset, 65, 84)
      } else if (league === 'nl_eerste_divisie') {
        baseOverall = clamp(rep - 4 + randomInt(-3, 4) + foreignBoost + youthOffset, 57, 72)
      } else if (league === 'nl_tweede_divisie') {
        baseOverall = clamp(rep - 3 + randomInt(-3, 4) + youthOffset, 49, 63)
      } else {
        baseOverall = clamp(rep - 14 + randomInt(-3, 4), 48, 66)
      }
    } else if (isKorean) {
      const foreignBoost = nationality !== 'South Korea' ? randomInt(1, 4) : 0
      const youthOffset = age <= 20 ? -randomInt(2, 5) : 0
      if (league === 'kr_k_league_1') {
        baseOverall = clamp(rep - 11 + randomInt(-4, 4) + foreignBoost + youthOffset, 55, 76)
      } else if (league === 'kr_k_league_2') {
        baseOverall = clamp(rep - 8 + randomInt(-3, 4) + foreignBoost + youthOffset, 53, 70)
      } else if (league === 'kr_k3_league') {
        baseOverall = clamp(rep - 4 + randomInt(-3, 3) + youthOffset, 48, 61)
      } else {
        baseOverall = clamp(rep - 4 + randomInt(-3, 3) + youthOffset, 44, 56)
      }
    } else if (isSpanish || isItalian || isGerman) {
      const home = isItalian ? 'Italy' : isGerman ? 'Germany' : 'Spain'
      const foreignBoost = nationality !== home ? randomInt(1, 3) : 0
      const youthOffset = age <= 20 ? -randomInt(2, 5) : 0
      if (league === 'es_laliga' || league === 'it_serie_a' || league === 'de_bundesliga') {
        baseOverall = clamp(rep - 6 + randomInt(-4, 6) + foreignBoost + youthOffset, 68, 88)
      } else if (league === 'es_laliga2' || league === 'it_serie_b' || league === 'de_2_bundesliga') {
        baseOverall = clamp(rep - 4 + randomInt(-3, 5) + foreignBoost + youthOffset, 61, 76)
      } else {
        baseOverall = clamp(rep - 3 + randomInt(-3, 4) + youthOffset, 52, 68)
      }
    } else if (isSaudi) {
      const foreignBoost = nationality !== 'Saudi Arabia' ? randomInt(2, 5) : 0
      const youthOffset = age <= 20 ? -randomInt(2, 4) : 0
      if (league === 'sa_pro_league') {
        baseOverall = clamp(Math.round(64 + (rep - 72) * 0.58) + randomInt(-3, 4) + foreignBoost + youthOffset, 60, 82)
      } else {
        baseOverall = clamp(Math.round(54 + (rep - 63) * 0.5) + randomInt(-3, 4) + foreignBoost + youthOffset, 50, 66)
      }
    } else if (isMorocco) {
      const foreignBoost = nationality !== 'Morocco' ? randomInt(1, 3) : 0
      const youthOffset = age <= 20 ? -randomInt(2, 4) : 0
      if (league === 'ma_botola_pro') {
        baseOverall = clamp(Math.round(58 + (rep - 68) * 0.55) + randomInt(-3, 4) + foreignBoost + youthOffset, 55, 72)
      } else {
        baseOverall = clamp(Math.round(49 + (rep - 60) * 0.48) + randomInt(-3, 4) + foreignBoost + youthOffset, 45, 61)
      }
    } else if (isArgentina) {
      const foreignBoost = nationality !== 'Argentina' ? randomInt(1, 3) : 0
      const youthOffset = age <= 20 ? -randomInt(2, 4) : 0
      if (league === 'ar_liga_profesional') {
        baseOverall = clamp(Math.round(66 + (rep - 72) * 0.6) + randomInt(-3, 4) + foreignBoost + youthOffset, 62, 80)
      } else if (league === 'ar_primera_nacional') {
        baseOverall = clamp(Math.round(57 + (rep - 63) * 0.52) + randomInt(-3, 4) + foreignBoost + youthOffset, 53, 68)
      } else {
        baseOverall = clamp(Math.round(48 + (rep - 54) * 0.45) + randomInt(-3, 4) + youthOffset, 44, 58)
      }
    } else if (isBrazilian) {
      const foreignBoost = nationality !== 'Brazil' ? randomInt(1, 3) : 0
      const youthOffset = age <= 20 ? -randomInt(2, 4) : 0
      if (league === 'br_serie_a') {
        baseOverall = clamp(Math.round(68 + (rep - 72) * 0.65) + randomInt(-3, 5) + foreignBoost + youthOffset, 65, 82)
      } else if (league === 'br_serie_b') {
        baseOverall = clamp(Math.round(60 + (rep - 63) * 0.6) + randomInt(-3, 4) + foreignBoost + youthOffset, 58, 72)
      } else {
        baseOverall = clamp(Math.round(52 + (rep - 54) * 0.55) + randomInt(-3, 4) + youthOffset, 50, 63)
      }
    } else if (isJapanese) {
      const foreignBoost = nationality !== 'Japan' ? randomInt(1, 4) : 0
      const youthOffset = age <= 20 ? -randomInt(2, 5) : 0
      if (league === 'jp_j1_league') {
        baseOverall = clamp(Math.round(62 + (rep - 70) * 0.55) + randomInt(-3, 4) + foreignBoost + youthOffset, 60, 75)
      } else if (league === 'jp_j2_league') {
        baseOverall = clamp(Math.round(55 + (rep - 62) * 0.5) + randomInt(-3, 3) + foreignBoost + youthOffset, 53, 66)
      } else if (league === 'jp_j3_league') {
        baseOverall = clamp(Math.round(48 + (rep - 53) * 0.45) + randomInt(-3, 3) + foreignBoost + youthOffset, 46, 58)
      } else {
        baseOverall = clamp(Math.round(41 + (rep - 45) * 0.45) + randomInt(-3, 3) + youthOffset, 39, 51)
      }
    } else if (league === 'super_league') {
      const foreignBoost = nationality !== 'Indonesia' ? randomInt(2, 5) : 0
      const youthOffset = age <= 20 ? -randomInt(3, 6) : 0
      baseOverall = clamp(Math.round(52 + (rep - 62) * 0.45) + randomInt(-3, 4) + foreignBoost + youthOffset, 48, 67)
    } else if (league === 'championship') {
      const foreignBoost = nationality !== 'Indonesia' ? randomInt(2, 4) : 0
      const youthOffset = age <= 20 ? -randomInt(2, 5) : 0
      baseOverall = clamp(Math.round(45 + (rep - 52) * 0.45) + randomInt(-3, 3) + foreignBoost + youthOffset, 40, 58)
    } else {
      const youthOffset = age <= 20 ? -randomInt(2, 5) : 0
      baseOverall = clamp(Math.round(37 + (rep - 40) * 0.45) + randomInt(-3, 3) + youthOffset, 32, 49)
    }
  }
  const def = POSITIONS[position]
  const role = pick(def.roles)
  const attrs = buildPositionAttributes(position, baseOverall)
  const overall = computeOverall(attrs)
  const potential = isEnglish
    ? clamp(age <= 22 ? overall + randomInt(5, 14) : age <= 26 ? overall + randomInt(1, 5) : overall, overall, 92)
    : isSpanish || isItalian || isFrench
      ? clamp(age <= 22 ? overall + randomInt(5, 14) : age <= 26 ? overall + randomInt(1, 5) : overall, overall, 91)
      : isBrazilian
        ? clamp(age <= 22 ? overall + randomInt(5, 13) : age <= 26 ? overall + randomInt(1, 5) : overall, overall, 88)
        : isJapanese
      ? clamp(age <= 22 ? overall + randomInt(4, 12) : age <= 26 ? overall + randomInt(1, 4) : overall, overall, 82)
      : clamp(age <= 22 ? overall + randomInt(4, 12) : age <= 26 ? overall + randomInt(1, 4) : overall, overall, 74)
  const marketValueIdr = estimateMarketValueIdr(overall, age, league, potential, { nationality })
  const wageWeeklyIdr = calculateWeeklyWageFromMarketValue(marketValueIdr, {
    age,
    clubReputation: club?.reputation,
    isReserveTeam: club?.isReserveTeam,
  })
  const dateStr = options?.seasonStartDate ?? '2026-07-01'
  const preferredFoot: PreferredFoot = position === 'LB' || position === 'LW' ? (Math.random() < 0.75 ? 'Kiri' : 'Kanan') : Math.random() < 0.18 ? 'Kiri' : Math.random() < 0.12 ? 'Keduanya' : 'Kanan'
  const secPos = SECONDARY_POS_MAP[position].slice(0, 1)

  const created: Player = {
    id: nextId('p'),
    name: generatePlayerNameByNationality(nationality),
    nationality,
    age,
    birthDate: buildBirthDate(age),
    position,
    secondaryPositions: secPos,
    preferredFoot,
    squadStatus: buildSquadStatus(overall, age, rep),
    role,
    clubId: club ? club.id : null,
    attributes: attrs,
    overall,
    potential,
    marketValueIdr,
    previousMarketValueIdr: marketValueIdr,
    marketValueHistory: [{ date: dateStr, periodLabel: 'Awal Musim 2026/2027', valueIdr: marketValueIdr, clubName: club?.name ?? 'Free Agent', age }],
    wageWeeklyIdr,
    contractEndYear: randomInt(2027, 2030),
    releaseClauseIdr: Math.round((marketValueIdr * 1.45) / 50_000_000) * 50_000_000,
    stamina: randomInt(88, 100),
    morale: randomInt(72, 90),
    injuredWeeks: 0,
    isTransferListed: false,
    isStarter: options?.isStarter ?? false,
    isBench: false,
    isBTeam: Boolean(club?.isReserveTeam),
    squadNumber: options?.squadNumber ?? randomInt(1, 99),
    isRealPlayer: false,
    nationalCaps: 0,
    nationalGoals: 0,
    recentRatings: [],
    stats: {
      appearances: 0,
      starts: 0,
      minutes: 0,
      goals: 0,
      assists: 0,
      cleanSheets: 0,
      yellowCards: 0,
      redCards: 0,
      ratingSum: 0,
      cupAppearances: 0,
      cupGoals: 0,
      cupGiantKillings: 0,
    },
    personal: buildPersonalInfo(position, role, nationality, age, club, overall),
    careerHistory: [],
    transferHistory: [],
    seasonBreakdown: createEmptySeasonBreakdown(),
    achievements: [],
  }
  const dualProb = getDualNationalityProbability(club, age, false)
  assignDualNationalityIfEligible(created, dualProb)
  return created
}

const TARGET_TEMPLATE_POSITIONS: PositionCode[] = [
  'GK', 'GK',
  'CB', 'CB', 'CB', 'CB',
  'LB', 'LB',
  'RB', 'RB',
  'DM', 'DM',
  'CM', 'CM', 'CM',
  'AM', 'WM',
  'LW', 'RW',
  'ST', 'ST', 'ST',
  'CM', 'CB', // 24 slots base
]

export function generateInitialPlayers(clubs: Club[]): Player[] {
  idCounter = 1
  if (usedFullNames.size === 0) {
    resetUsedPlayerNames(REAL_PLAYERS_SEED.map((s) => s.name))
  } else {
    for (const s of REAL_PLAYERS_SEED) {
      registerUsedPlayerName(s.name)
    }
  }
  const clubMap = new Map(clubs.map((c) => [c.id, c]))
  const allPlayers: Player[] = []
  const usedNumbersPerClub = new Map<string, Set<number>>()

  const getNextSquadNumber = (clubId: string): number => {
    let set = usedNumbersPerClub.get(clubId)
    if (!set) {
      set = new Set<number>()
      usedNumbersPerClub.set(clubId, set)
    }
    for (let n = 1; n <= 99; n++) {
      if (!set.has(n)) {
        set.add(n)
        return n
      }
    }
    return 99
  }

  // 1. Hydrate Real Players
  for (const seed of REAL_PLAYERS_SEED) {
    const club = seed.clubId ? clubMap.get(seed.clubId) ?? null : null
    if (seed.clubId && !club) continue
    const clubCount = seed.clubId
      ? allPlayers.filter((p) => p.clubId === seed.clubId).length
      : 0
    if (seed.clubId && clubCount >= MAX_SQUAD_SIZE) continue

    const def = POSITIONS[seed.position]
    const role = seed.role && def.roles.includes(seed.role) ? seed.role : pick(def.roles)
    const attrs = buildPositionAttributes(seed.position, seed.overall)
    const overall = computeOverall(attrs)
    const league = club?.league ?? 'super_league'
    const wageWeeklyIdr = calculateWeeklyWageFromMarketValue(seed.marketValueIdr, {
      age: seed.age,
      clubReputation: club?.reputation,
    })

    allPlayers.push({
      id: nextId('real'),
      name: seed.name,
      nationality: seed.nationality,
      age: seed.age,
      birthDate: buildBirthDate(seed.age),
      position: seed.position,
      secondaryPositions: SECONDARY_POS_MAP[seed.position].slice(0, 1),
      preferredFoot: seed.position === 'LB' || seed.position === 'LW' ? 'Kiri' : 'Kanan',
      squadStatus: buildSquadStatus(overall, seed.age, club?.reputation ?? 74),
      role,
      clubId: seed.clubId,
      attributes: attrs,
      overall,
      potential: clamp(seed.age <= 24 ? overall + 7 : overall + 2, overall, league.startsWith('en_') ? 92 : 74),
      marketValueIdr: seed.marketValueIdr,
      previousMarketValueIdr: seed.marketValueIdr,
      marketValueHistory: [{ date: '2026-07-01', periodLabel: 'Awal Musim 2026/2027', valueIdr: seed.marketValueIdr, clubName: club?.name ?? 'Free Agent', age: seed.age }],
      wageWeeklyIdr,
      contractEndYear: randomInt(2027, 2029),
      releaseClauseIdr: Math.round((seed.marketValueIdr * 1.5) / 50_000_000) * 50_000_000,
      stamina: 96,
      morale: 82,
      injuredWeeks: 0,
      isTransferListed: false,
      isStarter: false,
      isBench: false,
      squadNumber: seed.clubId ? getNextSquadNumber(seed.clubId) : 0,
      isRealPlayer: true,
      nationalCaps: 0,
      nationalGoals: 0,
      recentRatings: [],
      stats: {
        appearances: 0,
        starts: 0,
        minutes: 0,
        goals: 0,
        assists: 0,
        cleanSheets: 0,
        yellowCards: 0,
        redCards: 0,
        ratingSum: 0,
        cupAppearances: 0,
        cupGoals: 0,
        cupGiantKillings: 0,
      },
      personal: buildPersonalInfo(seed.position, role, seed.nationality, seed.age, club, overall),
      careerHistory: [],
      transferHistory: [],
      seasonBreakdown: createEmptySeasonBreakdown(),
      achievements: [],
    })
  }

  // 2. Auto-fill each club (22-25 main players, strictly <= 35) + Academy prospects
  for (const club of clubs) {
    const isEnglish = club.league.startsWith('en_')
    const isJapanese = club.league.startsWith('jp_')
    const isSpanish = club.league.startsWith('es_')
    const isBrazilian = club.league.startsWith('br_')
    const isItalian = club.league.startsWith('it_')
    const isGerman = club.league.startsWith('de_')
    const isFrench = club.league.startsWith('fr_')
    const isDutch = club.league.startsWith('nl_')
    const isKorean = club.league.startsWith('kr_')
    const isSaudi = club.league.startsWith('sa_')
    const isMorocco = club.league.startsWith('ma_')
    const isArgentina = club.league.startsWith('ar_')
    const isEnglishSemiPro = club.league === 'en_national_league' || club.league === 'en_national_league_north' || club.league === 'en_national_league_south'
    const isJpSemiPro = club.league === 'jp_jfl'
    const isEsSemiPro = club.league === 'es_primera_fed_g1' || club.league === 'es_primera_fed_g2'
    const isFrSemiPro = club.league === 'fr_national_1'
    const isNlSemiPro = club.league === 'nl_tweede_divisie'
    const isKrSemiPro = club.league === 'kr_k3_league' || club.league === 'kr_k4_league'
    const isItSerieC = club.league.startsWith('it_serie_c_')
    const isDeLiga3 = club.league === 'de_3_liga'
    const existing = allPlayers.filter((p) => p.clubId === club.id && !p.isAcademy)
    const targetSize = isEnglishSemiPro || isJpSemiPro || isEsSemiPro || isFrSemiPro || isNlSemiPro || isKrSemiPro || isItSerieC || isDeLiga3 || club.isReserveTeam ? 20 : isMorocco ? 26 : isEnglish || isJapanese || isSpanish || isBrazilian || isItalian || isGerman || isFrench || isDutch || isKorean || isSaudi || isArgentina ? 22 : Math.min(MAX_SQUAD_SIZE, randomInt(22, 25))

    // Check which positions we already have
    const existingPositions = existing.map((p) => p.position)
    const neededPositions = [...TARGET_TEMPLATE_POSITIONS]
    for (const pos of existingPositions) {
      const idx = neededPositions.indexOf(pos)
      if (idx !== -1) neededPositions.splice(idx, 1)
    }

    let currentCount = existing.length
    const homeNat = isEnglish ? 'England' : isJapanese ? 'Japan' : isKorean ? 'South Korea' : isSpanish ? 'Spain' : isBrazilian ? 'Brazil' : isItalian ? 'Italy' : isGerman ? 'Germany' : isFrench ? 'France' : isDutch ? 'Netherlands' : isSaudi ? 'Saudi Arabia' : isMorocco ? 'Morocco' : isArgentina ? 'Argentina' : 'Indonesia'
    let foreignAdded = existing.filter((p) => p.nationality !== homeNat).length
    const maxForeign = club.id === 'kr-gimcheon' || (isKorean && club.isReserveTeam)
      ? 0
      : isEnglishSemiPro || isEsSemiPro || isFrSemiPro || isNlSemiPro || isKrSemiPro || isItSerieC || isDeLiga3 || club.isReserveTeam
      ? 2
      : isEnglish
        ? 8
        : isSpanish || isItalian || isGerman
          ? 7
          : isFrench
            ? club.league === 'fr_ligue_1'
              ? 7
              : 5
          : isDutch
            ? club.league === 'nl_eredivisie'
              ? 7
              : 4
          : isKorean
            ? club.league === 'kr_k_league_1'
              ? 5
              : 4
          : isSaudi
            ? club.league === 'sa_pro_league'
              ? 8
              : 6
            : isMorocco
              ? 4
              : isArgentina
                ? club.league === 'ar_liga_profesional'
                  ? 5
                  : 3
              : isBrazilian
                ? club.league === 'br_serie_a'
                  ? 6
                  : club.league === 'br_serie_b'
                    ? 4
                    : 2
                : isJpSemiPro
                  ? 2
                  : isJapanese
                    ? club.league === 'jp_j1_league'
                      ? 5
                      : club.league === 'jp_j2_league'
                        ? 4
                        : 3
                    : club.league === 'super_league'
                      ? 8
                      : club.league === 'championship'
                        ? 3
                        : 0

    let maU23LocalAdded = existing.filter((p) => p.nationality === 'Morocco' && p.age <= 23).length
    while (currentCount < targetSize) {
      const pos = neededPositions.shift() ?? pick(['CB', 'CM', 'ST', 'LB', 'RB', 'LW', 'RW', 'GK'] as PositionCode[])
      const needMaU23 = isMorocco && maU23LocalAdded < 11
      const shouldBeForeign = !needMaU23 && foreignAdded < maxForeign && Math.random() < (isEnglish || isSpanish || isSaudi ? 0.32 : isJapanese || isBrazilian ? 0.22 : 0.25)
      const nat = isEnglish
        ? shouldBeForeign
          ? pick(['Brazil', 'Netherlands', 'Argentina', 'Portugal', 'France', 'Spain', 'Germany', 'Nigeria', 'Japan'])
          : Math.random() < 0.14
            ? pick(['Scotland', 'Wales', 'Ireland'])
            : 'England'
        : isSpanish
          ? shouldBeForeign
            ? pick(['Brazil', 'Argentina', 'France', 'Portugal', 'Uruguay', 'Colombia', 'Germany', 'Netherlands', 'Morocco', 'Japan'])
            : 'Spain'
          : isItalian
            ? shouldBeForeign
              ? pick(['France', 'Spain', 'Portugal', 'Germany', 'Netherlands', 'Brazil', 'Argentina', 'Belgium', 'Croatia', 'Nigeria'])
              : 'Italy'
          : isGerman
            ? shouldBeForeign
              ? pick(['France', 'Austria', 'Switzerland', 'Netherlands', 'England', 'Brazil', 'Japan', 'Poland', 'Croatia', 'Spain'])
              : 'Germany'
          : isSaudi
            ? shouldBeForeign
              ? pick(['Brazil', 'Portugal', 'France', 'Spain', 'Argentina', 'Morocco', 'Senegal', 'Nigeria', 'Serbia', 'Egypt'])
              : 'Saudi Arabia'
          : isMorocco
            ? shouldBeForeign
              ? pick(['Senegal', 'Ivory Coast', 'Mali', 'Nigeria', 'Tunisia', 'Algeria', 'DR Congo', 'Cameroon', 'Mauritania'])
              : 'Morocco'
          : isArgentina
            ? shouldBeForeign
              ? pick(['Uruguay', 'Colombia', 'Paraguay', 'Chile', 'Ecuador', 'Brazil', 'Peru', 'Venezuela', 'Bolivia'])
              : 'Argentina'
          : isBrazilian
            ? shouldBeForeign
              ? pick(['Argentina', 'Uruguay', 'Colombia', 'Paraguay', 'Chile', 'Portugal', 'Spain'])
              : 'Brazil'
            : isFrench
            ? shouldBeForeign
              ? pick(['Senegal', 'Ivory Coast', 'Mali', 'Cameroon', 'Morocco', 'Algeria', 'Tunisia', 'Belgium', 'Portugal', 'Spain', 'Italy', 'Brazil'])
              : 'France'
            : isDutch
            ? shouldBeForeign
              ? pick(['Belgium', 'Germany', 'Denmark', 'Sweden', 'Norway', 'Morocco', 'Suriname', 'Indonesia', 'Brazil', 'Spain'])
              : 'Netherlands'
          : isJapanese
            ? shouldBeForeign
              ? pick(['Brazil', 'South Korea', 'Australia', 'Thailand', 'Spain', 'Netherlands', 'Germany'])
              : 'Japan'
          : isKorean
            ? shouldBeForeign
              ? pick(['Brazil', 'Japan', 'Australia', 'Thailand', 'Indonesia', 'Vietnam', 'Sweden', 'Serbia'])
              : 'South Korea'
            : shouldBeForeign
              ? pick(['Brazil', 'Japan', 'Netherlands', 'South Korea', 'Argentina', 'Portugal', 'Nigeria'])
              : 'Indonesia'
      if (nat !== homeNat) foreignAdded += 1

      const maAge = isMorocco && maU23LocalAdded < 11 ? (maU23LocalAdded < 6 ? randomInt(18, 21) : randomInt(19, 23)) : undefined
      const player = createGeneratedPlayer(club, pos, {
        nationality: nat,
        age: maAge ?? (club.league === 'liga_nusantara' && currentCount % 2 === 0 ? randomInt(17, 23) : club.isReserveTeam ? randomInt(18, 22) : undefined),
        squadNumber: getNextSquadNumber(club.id),
      })
      if (isMorocco && nat === 'Morocco' && player.age <= 23) maU23LocalAdded += 1
      if (isMorocco && nat !== 'Morocco') player.nationalCaps = randomInt(5, 22)
      if (club.isReserveTeam) {
        const hasProContract = currentCount === 0 || currentCount === 2 || currentCount === 4 || (currentCount < 8 && Math.random() < 0.4)
        if (hasProContract) {
          player.contractType = 'pro'
          player.squadStatus = 'Kontrak Profesional'
        } else {
          player.contractType = Math.random() < 0.5 ? 'academy' : 'uncontracted'
          player.squadStatus = player.contractType === 'academy' ? 'Kontrak Akademi' : 'Belum Dikontrak'
          player.wageWeeklyIdr = 0
        }
      }
      allPlayers.push(player)
      currentCount += 1
    }

    // Ensure English & Italian Homegrown flags before picking starters
    const clubPlayersList = allPlayers.filter((p) => p.clubId === club.id && !p.isAcademy)
    ensureEnglishHomegrownFlags([club], clubPlayersList)
    ensureItalianHomegrownFlags([club], clubPlayersList)

    // Assign Best XI starters for each club
    assignBestStarters(clubPlayersList, club.formation, club.league)

    // Generate initial Youth Academy prospects (isAcademy: true)
    const acadTotal = club.isReserveTeam ? 0 : isEnglishSemiPro || isJpSemiPro || isEsSemiPro || isFrSemiPro || isNlSemiPro || isKrSemiPro || isItSerieC || isDeLiga3 ? 1 : isEnglish || isJapanese || isSpanish || isBrazilian || isItalian || isGerman || isFrench || isDutch || isKorean || isArgentina || isSaudi || isMorocco ? 2 : 5
    for (let a = 0; a < acadTotal; a++) {
      const acad = generateAcademyRegen(club, '2026-07-01')
      acad.age = randomInt(15, 18)
      acad.isAcademy = true
      acad.squadStatus = 'Talenta Muda'
      allPlayers.push(acad)
    }
  }

  ensureSpanishDualNationalityAndNumbers(clubs, allPlayers)

  // 3. Add extra generated Free Agents (around 24 extra) for transfer market richness
  const extraPositions: PositionCode[] = ['GK', 'CB', 'LB', 'RB', 'DM', 'CM', 'AM', 'WM', 'LW', 'RW', 'ST']
  for (let i = 0; i < 24; i++) {
    const pos = extraPositions[i % extraPositions.length]!
    const ovr = randomInt(40, 62)
    allPlayers.push(
      createGeneratedPlayer(null, pos, {
        overall: ovr,
        age: randomInt(19, 32),
        nationality: Math.random() < 0.2 ? pick(['Brazil', 'Japan', 'South Korea']) : 'Indonesia',
      })
    )
  }

  return allPlayers
}

export const FORMATION_POSITION_SLOTS: Record<TacticalFormation, PositionCode[]> = {
  '4-3-3': ['GK', 'LB', 'CB', 'CB', 'RB', 'CM', 'DM', 'CM', 'LW', 'ST', 'RW'],
  '4-2-3-1': ['GK', 'LB', 'CB', 'CB', 'RB', 'DM', 'DM', 'LW', 'AM', 'RW', 'ST'],
  '4-4-2': ['GK', 'LB', 'CB', 'CB', 'RB', 'WM', 'CM', 'CM', 'WM', 'ST', 'ST'],
  '3-5-2': ['GK', 'CB', 'CB', 'CB', 'WM', 'CM', 'AM', 'CM', 'WM', 'ST', 'ST'],
  '5-3-2': ['GK', 'LB', 'CB', 'CB', 'CB', 'RB', 'CM', 'CM', 'CM', 'ST', 'ST'],
  '4-1-4-1': ['GK', 'LB', 'CB', 'CB', 'RB', 'DM', 'WM', 'CM', 'CM', 'WM', 'ST'],
}

function isHealthyPlayer(p: Player): boolean {
  return !p.isAcademy && !p.injury && p.injuredWeeks === 0 && !p.isOnInternationalDuty
}

function readinessScore(p: Player): number {
  return p.overall * (0.7 + 0.3 * (Math.max(20, p.stamina) / 100))
}

export function assignBestStarters(
  clubPlayers: Player[],
  formation: TacticalFormation = '4-2-3-1',
  league?: LeagueTier | null
): void {
  for (const p of clubPlayers) {
    p.isStarter = false
    p.isBench = false
  }

  const reg = getLeagueRegulation(league)
  const healthy = clubPlayers.filter(isHealthyPlayer).sort((a, b) => readinessScore(b) - readinessScore(a))
  const fallbackAll = [...clubPlayers].filter((p) => !p.isAcademy).sort((a, b) => readinessScore(b) - readinessScore(a))
  const chosenIds = new Set<string>()
  let foreignStarters = 0
  let seniorStarters = 0
  let hasU21LocalStarter = false
  const hasHealthyU21Local = healthy.some((p) => !isForeignPlayer(p, league) && p.age <= 21 && p.position !== 'GK')

  const canStart = (p: Player, isLastSlot: boolean): boolean => {
    if (isForeignPlayer(p, league) && foreignStarters >= reg.maxForeignOnPitch) return false
    if (reg.maxSeniorOnPitch !== null && p.age > 23 && seniorStarters >= reg.maxSeniorOnPitch) return false
    if (reg.requireU21Starter && !hasU21LocalStarter && isLastSlot && hasHealthyU21Local) {
      if (isForeignPlayer(p, league) || p.age > 21) return false
    }
    return true
  }

  const markStarter = (p: Player) => {
    p.isStarter = true
    chosenIds.add(p.id)
    if (isForeignPlayer(p, league)) foreignStarters += 1
    if (p.age > 23) seniorStarters += 1
    if (!isForeignPlayer(p, league) && p.age <= 21) hasU21LocalStarter = true
  }

  // 1. Mandatory exactly 1 GK
  const healthyGk = healthy.find((p) => p.position === 'GK' && canStart(p, false)) ?? healthy.find((p) => p.position === 'GK')
  const emergencyGk = healthyGk ?? fallbackAll.find((p) => p.position === 'GK')
  if (emergencyGk) {
    markStarter(emergencyGk)
  }

  // 2. 10 outfield slots matching active formation (never pick a 2nd GK into outfield!)
  const outfieldSlots = (FORMATION_POSITION_SLOTS[formation] ?? FORMATION_POSITION_SLOTS['4-2-3-1']).slice(1)
  const healthyOutfield = healthy.filter((p) => p.position !== 'GK')
  const allOutfield = fallbackAll.filter((p) => p.position !== 'GK')

  for (let i = 0; i < outfieldSlots.length; i++) {
    const slotPos = outfieldSlots[i]!
    const isLastSlot = chosenIds.size >= 10
    const pick =
      healthyOutfield.find((p) => !chosenIds.has(p.id) && canStart(p, isLastSlot) && p.position === slotPos) ??
      healthyOutfield.find((p) => !chosenIds.has(p.id) && canStart(p, isLastSlot) && p.secondaryPositions.includes(slotPos)) ??
      healthyOutfield.find((p) => !chosenIds.has(p.id) && canStart(p, isLastSlot)) ??
      healthyOutfield.find((p) => !chosenIds.has(p.id)) ??
      allOutfield.find((p) => !chosenIds.has(p.id))
    if (pick) {
      markStarter(pick)
    }
  }

  // Emergency only if club has < 11 total outfield+1GK
  for (const p of fallbackAll) {
    if (chosenIds.size >= 11) break
    if (!chosenIds.has(p.id)) {
      markStarter(p)
    }
  }

  // 3. Pick up to (matchdaySquadSize - 11) healthy Bench players (respecting DSP foreign & EFL Homegrown quota)
  const maxBench = Math.max(7, reg.matchdaySquadSize - 11)
  let benchCount = 0
  let foreignDsp = foreignStarters
  const minHgDsp = isEflOrBelowLeague(league) ? 7 : 0
  let hgDsp = clubPlayers.filter((p) => chosenIds.has(p.id) && isHomegrownEnglandWales(p)).length
  const canBench = (p: Player): boolean => {
    if (isForeignPlayer(p, league) && foreignDsp >= reg.maxForeignDsp) return false
    return true
  }
  const benchGk = healthy.find((p) => !chosenIds.has(p.id) && p.position === 'GK' && canBench(p))
  if (benchGk) {
    benchGk.isBench = true
    chosenIds.add(benchGk.id)
    benchCount += 1
    if (isForeignPlayer(benchGk, league)) foreignDsp += 1
    if (isHomegrownEnglandWales(benchGk)) hgDsp += 1
  }
  // Reserve slots for EFL Homegrown minimum (7 in DSP) when needed
  while (benchCount < maxBench) {
    const remainingSlots = maxBench - benchCount
    const hgNeeded = Math.max(0, minHgDsp - hgDsp)
    const mustPickHg = hgNeeded > 0 && remainingSlots <= hgNeeded
    const nextBench = mustPickHg
      ? healthy.find((p) => !chosenIds.has(p.id) && canBench(p) && isHomegrownEnglandWales(p)) ??
        healthy.find((p) => !chosenIds.has(p.id) && canBench(p))
      : healthy.find((p) => !chosenIds.has(p.id) && canBench(p))
    if (!nextBench) break
    nextBench.isBench = true
    chosenIds.add(nextBench.id)
    benchCount += 1
    if (isForeignPlayer(nextBench, league)) foreignDsp += 1
    if (isHomegrownEnglandWales(nextBench)) hgDsp += 1
  }
}

export function validateAndFixStartingXI(
  clubPlayers: Player[],
  formation: TacticalFormation = '4-2-3-1',
  _league?: LeagueTier | null
): { hasHealthyGk: boolean; fixed: boolean } {
  let fixed = false
  const healthy = clubPlayers.filter(isHealthyPlayer).sort((a, b) => readinessScore(b) - readinessScore(a))
  const hasHealthyGk = healthy.some((p) => p.position === 'GK')

  // Remove any injured players from XI and Bench
  for (const p of clubPlayers) {
    if (!isHealthyPlayer(p) && (p.isStarter || p.isBench)) {
      p.isStarter = false
      p.isBench = false
      fixed = true
    }
  }

  // Enforce exact 1 GK in Starting XI
  const starterGks = clubPlayers.filter((p) => p.isStarter && p.position === 'GK' && isHealthyPlayer(p))
  if (starterGks.length > 1) {
    starterGks.sort((a, b) => readinessScore(b) - readinessScore(a))
    for (let i = 1; i < starterGks.length; i++) {
      starterGks[i]!.isStarter = false
      fixed = true
    }
  } else if (starterGks.length === 0) {
    const bestGk = healthy.find((p) => p.position === 'GK')
    if (bestGk) {
      const currentStarters = clubPlayers.filter((p) => p.isStarter && isHealthyPlayer(p))
      if (currentStarters.length >= 11) {
        const demote = [...currentStarters].sort((a, b) => readinessScore(a) - readinessScore(b))[0]
        if (demote) demote.isStarter = false
      }
      bestGk.isStarter = true
      bestGk.isBench = false
      fixed = true
    }
  }

  // Fill remaining outfield starter slots up to 11 using formation positions (no 2nd GK!)
  const currentStarters = clubPlayers.filter((p) => p.isStarter && isHealthyPlayer(p))
  if (currentStarters.length < 11) {
    const slots = (FORMATION_POSITION_SLOTS[formation] ?? FORMATION_POSITION_SLOTS['4-2-3-1']).slice(1)
    const usedIds = new Set(currentStarters.map((p) => p.id))
    const healthyOutfield = healthy.filter((p) => p.position !== 'GK' && !usedIds.has(p.id))
    const sortedOutfield = [...healthyOutfield].sort((a, b) => {
      if (Boolean(a.isBench) !== Boolean(b.isBench)) return a.isBench ? -1 : 1
      return readinessScore(b) - readinessScore(a)
    })

    let needed = 11 - currentStarters.length
    for (const slotPos of slots) {
      if (needed <= 0) break
      const pick =
        sortedOutfield.find((p) => !usedIds.has(p.id) && p.position === slotPos) ??
        sortedOutfield.find((p) => !usedIds.has(p.id) && p.secondaryPositions.includes(slotPos)) ??
        sortedOutfield.find((p) => !usedIds.has(p.id))
      if (pick) {
        pick.isStarter = true
        pick.isBench = false
        usedIds.add(pick.id)
        needed -= 1
        fixed = true
      }
    }
  }

  // Top up bench up to 7 healthy players
  const benchNow = clubPlayers.filter((p) => p.isBench && isHealthyPlayer(p) && !p.isStarter)
  if (benchNow.length < 7) {
    const usedIds = new Set(clubPlayers.filter((p) => p.isStarter || p.isBench).map((p) => p.id))
    const benchHasGk = benchNow.some((p) => p.position === 'GK')
    if (!benchHasGk) {
      const gkSub = healthy.find((p) => !usedIds.has(p.id) && p.position === 'GK')
      if (gkSub) {
        gkSub.isBench = true
        usedIds.add(gkSub.id)
        benchNow.push(gkSub)
        fixed = true
      }
    }
    for (const p of healthy) {
      if (benchNow.length >= 7) break
      if (!usedIds.has(p.id)) {
        p.isBench = true
        usedIds.add(p.id)
        benchNow.push(p)
        fixed = true
      }
    }
  }

  return { hasHealthyGk, fixed }
}

export interface InjuryReplacementRecord {
  injuredId: string
  injuredName: string
  role: 'Starting XI' | 'Sub'
  replacementName: string | null
}

/**
 * Automatically removes injured/sick players from Starting XI and Bench (Sub)
 * and promotes the best healthy replacements (GK -> GK, Outfield -> Outfield matching position/formation).
 */
export function autoReplaceInjuredPlayers(
  clubPlayers: Player[],
  formation: TacticalFormation = '4-2-3-1',
  league?: LeagueTier | null
): InjuryReplacementRecord[] {
  const isHealthy = isHealthyPlayer
  const score = readinessScore
  const replacements: InjuryReplacementRecord[] = []

  const pickCandidate = (
    pool: Player[],
    targetPos: PositionCode
  ): Player | undefined => {
    if (pool.length === 0) return undefined
    if (targetPos === 'GK') {
      const gks = pool.filter((p) => p.position === 'GK').sort((a, b) => score(b) - score(a))
      return gks[0] ?? [...pool].sort((a, b) => score(b) - score(a))[0]
    }
    const outfieldPool = pool.filter((p) => p.position !== 'GK')
    const searchPool = outfieldPool.length > 0 ? outfieldPool : pool
    const exact = searchPool.filter((p) => p.position === targetPos).sort((a, b) => score(b) - score(a))
    if (exact.length > 0) return exact[0]
    const alt = searchPool
      .filter((p) => p.secondaryPositions.includes(targetPos))
      .sort((a, b) => score(b) - score(a))
    if (alt.length > 0) return alt[0]
    return [...searchPool].sort((a, b) => score(b) - score(a))[0]
  }

  // 1. Replace injured Starting XI players
  const injuredStarters = clubPlayers.filter((p) => !p.isAcademy && p.isStarter && !isHealthy(p))
  for (const inj of injuredStarters) {
    inj.isStarter = false
    inj.isBench = false

    const benchPool = clubPlayers.filter((p) => isHealthy(p) && !p.isStarter && p.isBench)
    const restPool = clubPlayers.filter((p) => isHealthy(p) && !p.isStarter && !p.isBench)

    let chosen = pickCandidate(benchPool, inj.position)
    let fromBench = Boolean(chosen)
    if (!chosen) {
      chosen = pickCandidate(restPool, inj.position)
      fromBench = false
    }

    if (chosen) {
      chosen.isStarter = true
      chosen.isBench = false
      if (fromBench) {
        const nextRest = clubPlayers.filter((p) => isHealthy(p) && !p.isStarter && !p.isBench)
        const subFill = pickCandidate(nextRest, chosen.position)
        if (subFill) subFill.isBench = true
      }
    }

    replacements.push({
      injuredId: inj.id,
      injuredName: inj.name,
      role: 'Starting XI',
      replacementName: chosen?.name ?? null,
    })
  }

  // 2. Replace injured Bench (Sub) players
  const injuredBench = clubPlayers.filter((p) => !p.isAcademy && p.isBench && !isHealthy(p))
  for (const inj of injuredBench) {
    inj.isBench = false
    inj.isStarter = false

    const restPool = clubPlayers.filter((p) => isHealthy(p) && !p.isStarter && !p.isBench)
    const chosen = pickCandidate(restPool, inj.position)
    if (chosen) {
      chosen.isBench = true
    }

    replacements.push({
      injuredId: inj.id,
      injuredName: inj.name,
      role: 'Sub',
      replacementName: chosen?.name ?? null,
    })
  }

  // 3. Final strict validation: 1 GK + 10 outfield + up to 7 bench
  validateAndFixStartingXI(clubPlayers, formation, league)

  return replacements
}

export function validateSquadCap(
  clubPlayersCount: number,
  league?: LeagueTier | null
): {
  allowed: boolean
  count: number
  max: number
  status: 'ok' | 'warning' | 'full'
} {
  const max = getLeagueRegulation(league).maxSquadSize
  const status = clubPlayersCount >= max ? 'full' : clubPlayersCount >= max - 3 ? 'warning' : 'ok'
  return {
    allowed: clubPlayersCount < max,
    count: clubPlayersCount,
    max,
    status,
  }
}

export function generateAcademyRegen(club: Club, seasonStartDate: string): Player {
  const pos = pick(['GK', 'CB', 'LB', 'RB', 'DM', 'CM', 'AM', 'WM', 'LW', 'RW', 'ST'] as PositionCode[])
  const academyStars = club.youthAcademy ?? 2
  const isEnglish = club.league.startsWith('en_')
  const isJapanese = club.league.startsWith('jp_')
  const isSpanish = club.league.startsWith('es_')
  const isItalian = club.league.startsWith('it_')
  const isGerman = club.league.startsWith('de_')
  const isFrench = club.league.startsWith('fr_')
  const isDutch = club.league.startsWith('nl_')
  const isKorean = club.league.startsWith('kr_')
  const isBrazilian = club.league.startsWith('br_')
  const isArgentina = club.league.startsWith('ar_')
  const isSaudi = club.league.startsWith('sa_')
  const isMorocco = club.league.startsWith('ma_')
  const baseOvr = isEnglish
    ? clamp(club.reputation - 20 + academyStars * 2 + randomInt(0, 6), 45, 70)
    : isDutch
      ? clamp(club.reputation - 20 + academyStars * 2 + randomInt(0, 5), 40, 66)
    : isJapanese
      ? clamp(club.reputation - 20 + academyStars * 2 + randomInt(0, 5), 38, 62)
    : isKorean
      ? clamp(club.reputation - 20 + academyStars * 2 + randomInt(0, 5), 38, 62)
      : club.league === 'super_league'
        ? clamp(44 + academyStars * 2 + randomInt(-2, 4), 42, 56)
        : club.league === 'championship'
          ? clamp(38 + academyStars * 2 + randomInt(-2, 3), 36, 48)
          : clamp(32 + Math.round(academyStars * 1.5) + randomInt(-2, 3), 30, 42)
  let dutchSecondNat: string | undefined
  let homeNat: string
  if (isDutch) {
    const roll = Math.random()
    if (roll < 0.8) {
      homeNat = 'Netherlands'
    } else if (roll < 0.88) {
      homeNat = 'Netherlands'
      dutchSecondNat = 'Indonesia'
    } else {
      homeNat = pick(['Suriname', 'Morocco', 'Turkey', 'Belgium', 'Germany'])
    }
  } else {
    homeNat = isEnglish
      ? 'England'
      : isJapanese
        ? 'Japan'
        : isSpanish
          ? 'Spain'
          : isItalian
            ? 'Italy'
            : isGerman
              ? 'Germany'
              : isFrench
                ? 'France'
                : isKorean
                  ? 'South Korea'
                  : isBrazilian
                  ? 'Brazil'
                  : isArgentina
                    ? 'Argentina'
                    : isSaudi
                      ? 'Saudi Arabia'
                      : isMorocco
                        ? 'Morocco'
                        : 'Indonesia'
  }
  const regen = createGeneratedPlayer(club, pos, {
    age: randomInt(16, 18),
    overall: baseOvr,
    nationality: homeNat,
    seasonStartDate,
  })
  if (dutchSecondNat) {
    regen.secondaryNationality = dutchSecondNat
    regen.secondNationality = dutchSecondNat
    regen.hasEuPassport = true
  } else {
    assignDualNationalityIfEligible(regen, getDualNationalityProbability(club, regen.age, true))
  }

  // Youth Academy star rating controls Potential Overall
  if (isEnglish) {
    regen.isHomegrown = true
    regen.monthsTrainedInEnglandWales = Math.max(36, (regen.age - 15) * 12)
    if (academyStars >= 4) {
      regen.potential = clamp(randomInt(78, 92), regen.overall + 6, 94)
    } else if (academyStars >= 2) {
      regen.potential = clamp(randomInt(65, 79), regen.overall + 4, 85)
    } else {
      // Star 1: mostly low potential, ~2.5% surprise wonderkid
      regen.potential =
        Math.random() < 0.025
          ? clamp(randomInt(80, 88), regen.overall + 10, 90)
          : clamp(randomInt(55, 68), regen.overall + 2, 72)
    }
  } else {
    if (academyStars >= 4) {
      regen.potential =
        Math.random() < 0.04
          ? clamp(randomInt(73, 77), regen.overall + 10, 78)
          : clamp(randomInt(63, 72), regen.overall + 6, 74)
    } else if (academyStars >= 2) {
      regen.potential = clamp(randomInt(54, 65), regen.overall + 4, 69)
    } else {
      regen.potential =
        Math.random() < 0.025
          ? clamp(randomInt(66, 74), regen.overall + 8, 76)
          : clamp(randomInt(46, 56), regen.overall + 2, 60)
    }
  }

  return regen
}

const U21_GK_POS: PositionCode[] = ['GK']
const U21_DF_POS: PositionCode[] = ['CB', 'CB', 'LB', 'RB']
const U21_MF_POS: PositionCode[] = ['DM', 'CM', 'CM', 'AM', 'WM']
const U21_FW_POS: PositionCode[] = ['LW', 'RW', 'ST', 'ST']

export function rescaleU21PlayerToDevelopmentTier(player: Player): void {
  if (player.overall > 67) {
    const targetOvr = clamp(62 + (player.overall - 67), 62, 67)
    const diff = player.overall - targetOvr
    for (const k of Object.keys(player.attributes)) {
      player.attributes[k] = clamp((player.attributes[k] ?? 55) - diff, 35, 76)
    }
    player.overall = Math.min(67, computeOverall(player.attributes))
  } else if (player.overall < 45) {
    const diff = 45 - player.overall
    for (const k of Object.keys(player.attributes)) {
      player.attributes[k] = clamp((player.attributes[k] ?? 45) + diff, 35, 70)
    }
    player.overall = Math.max(45, computeOverall(player.attributes))
  }

  let newVal = estimateMarketValueIdr(player.overall, player.age, 'en_premier_league_2', player.potential)
  const isUncontracted = player.contractType !== 'pro' && player.wageWeeklyIdr === 0
  if (isUncontracted) {
    newVal = Math.min(3_000_000_000, newVal)
  }
  newVal = Math.min(25_000_000_000, Math.max(300_000_000, newVal))

  player.previousMarketValueIdr = player.marketValueIdr
  player.marketValueIdr = newVal
  player.releaseClauseIdr = Math.max(500_000_000, Math.round((newVal * 1.45) / 100_000_000) * 100_000_000)
  if (player.marketValueHistory.length > 0) {
    player.marketValueHistory[player.marketValueHistory.length - 1]!.valueIdr = newVal
  }
}

export function generateU21TeamPlayers(u21Team: Club, seasonStartDate = '2026-07-18'): Player[] {
  const totalCount = randomInt(18, 22)
  // Base composition: 2 GK + 6 DF + 6 MF + 4 FW = 18
  let gkCount = 2
  let dfCount = 6
  let mfCount = 6
  let fwCount = 4
  let extra = totalCount - 18
  while (extra > 0) {
    const roll = Math.random()
    if (roll < 0.2 && gkCount < 3) {
      gkCount += 1
    } else if (roll < 0.48 && dfCount < 7) {
      dfCount += 1
    } else if (roll < 0.76 && mfCount < 7) {
      mfCount += 1
    } else if (fwCount < 5) {
      fwCount += 1
    } else if (dfCount < 7) {
      dfCount += 1
    } else if (mfCount < 7) {
      mfCount += 1
    } else if (gkCount < 3) {
      gkCount += 1
    }
    extra -= 1
  }

  const posList: PositionCode[] = []
  for (let i = 0; i < gkCount; i++) posList.push(pick(U21_GK_POS))
  for (let i = 0; i < dfCount; i++) posList.push(i < 2 ? 'CB' : i === 2 ? 'LB' : i === 3 ? 'RB' : pick(U21_DF_POS))
  for (let i = 0; i < mfCount; i++) posList.push(i === 0 ? 'DM' : i < 3 ? 'CM' : i === 3 ? 'AM' : pick(U21_MF_POS))
  for (let i = 0; i < fwCount; i++) posList.push(i === 0 ? 'LW' : i === 1 ? 'RW' : i === 2 ? 'ST' : pick(U21_FW_POS))

  // Distribute OVR tiers realistically:
  // PL parent clubs slightly stronger (~+1.5 OVR avg) than Championship U21 clubs, both averaging ~52-60 OVR
  const isPlParent = (u21Team.reputation ?? 70) >= 71
  const wonderkidSlots = isPlParent && Math.random() < 0.65 ? 2 : 1
  const prospectSlots = isPlParent ? 3 : 2
  const regularSlots = Math.round(totalCount * 0.44)
  const tierTargets: ('wonderkid' | 'prospect' | 'regular' | 'academy')[] = []
  for (let i = 0; i < totalCount; i++) {
    if (i < wonderkidSlots) tierTargets.push('wonderkid')
    else if (i < wonderkidSlots + prospectSlots) tierTargets.push('prospect')
    else if (i < wonderkidSlots + prospectSlots + regularSlots) tierTargets.push('regular')
    else tierTargets.push('academy')
  }
  // Shuffle tier assignment across positions while keeping GK/FW variety
  for (let i = tierTargets.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[tierTargets[i], tierTargets[j]] = [tierTargets[j]!, tierTargets[i]!]
  }

  const squad: Player[] = []
  const usedNums = new Set<number>()
  let foreignCount = 0
  const maxForeign = 5

  posList.forEach((pos, idx) => {
    // Majority 18-20, range 16-21
    const ageRoll = Math.random()
    const age = ageRoll < 0.72 ? randomInt(18, 20) : ageRoll < 0.86 ? randomInt(16, 17) : 21

    // Majority England, small academy mix
    let nationality = 'England'
    if (foreignCount < maxForeign && Math.random() < 0.28) {
      nationality =
        Math.random() < 0.45
          ? pick(['Scotland', 'Wales', 'Ireland', 'Northern Ireland'])
          : pick(['France', 'Spain', 'Portugal', 'Brazil', 'Netherlands', 'Germany', 'Nigeria'])
      foreignCount += 1
    }

    const tier = tierTargets[idx] ?? 'academy'
    const plBump = isPlParent ? 1 : 0
    const targetOvr =
      tier === 'wonderkid'
        ? clamp(randomInt(65, 67), 65, 67)
        : tier === 'prospect'
          ? clamp(randomInt(62, 64), 62, 64)
          : tier === 'regular'
            ? clamp(randomInt(56, 60) + plBump, 56, 61)
            : clamp(randomInt(46, 54) + plBump, 45, 55)

    let num = pos === 'GK' ? (idx === 0 ? 1 : 13) : idx + 2
    while (usedNums.has(num)) num += 1
    usedNums.add(num)

    const player = createGeneratedPlayer(u21Team, pos, {
      age,
      overall: targetOvr,
      nationality,
      squadNumber: num,
      seasonStartDate,
    })

    // Enforce hard OVR cap <= 67 and floor >= 45
    if (player.overall > 67) {
      const over = player.overall - 67
      for (const k of Object.keys(player.attributes)) {
        player.attributes[k] = clamp((player.attributes[k] ?? 55) - over, 35, 76)
      }
      player.overall = Math.min(67, computeOverall(player.attributes))
    } else if (player.overall < 45) {
      const under = 45 - player.overall
      for (const k of Object.keys(player.attributes)) {
        player.attributes[k] = clamp((player.attributes[k] ?? 45) + under, 35, 70)
      }
      player.overall = Math.max(45, computeOverall(player.attributes))
    }

    player.potential =
      tier === 'wonderkid'
        ? clamp(randomInt(78, 85), player.overall + 10, 86)
        : tier === 'prospect'
          ? clamp(randomInt(70, 79), player.overall + 6, 82)
          : clamp(player.overall + randomInt(6, 13), player.overall + 4, 75)

    // Majority uncontracted / academy contract (wage 0, Rp 300 Jt - Rp 3 M); wonderkids & some prospects pro contract
    const hasProContract = tier === 'wonderkid' || (tier === 'prospect' && Math.random() < 0.6)
    if (hasProContract) {
      player.contractType = 'pro'
      player.squadStatus = 'Kontrak Profesional'
      player.wageWeeklyIdr = Math.max(12_000_000, Math.round((player.overall - 45) * 1_800_000))
    } else {
      player.contractType = Math.random() < 0.55 ? 'academy' : 'uncontracted'
      player.squadStatus = player.contractType === 'academy' ? 'Kontrak Akademi' : 'Belum Dikontrak'
      player.wageWeeklyIdr = 0
    }

    let val = estimateMarketValueIdr(player.overall, player.age, 'en_premier_league_2', player.potential)
    if (!hasProContract) {
      val = Math.min(3_000_000_000, val)
    }
    player.marketValueIdr = Math.min(25_000_000_000, Math.max(300_000_000, val))
    player.previousMarketValueIdr = player.marketValueIdr
    player.marketValueHistory = [
      {
        date: seasonStartDate,
        periodLabel: 'Awal Musim 2026/2027',
        valueIdr: player.marketValueIdr,
        clubName: u21Team.name,
        age: player.age,
      },
    ]
    player.releaseClauseIdr = Math.max(500_000_000, Math.round((player.marketValueIdr * 1.45) / 100_000_000) * 100_000_000)
    player.isU21Team = true
    player.isAcademy = false
    player.clubId = u21Team.id

    squad.push(player)
  })

  assignBestStarters(squad, u21Team.formation ?? '4-2-3-1', 'en_premier_league_2')
  return squad
}

export function generateAllU21Players(u21Teams: Club[], seasonStartDate = '2026-07-18'): Player[] {
  const all: Player[] = []
  for (const team of u21Teams) {
    all.push(...generateU21TeamPlayers(team, seasonStartDate))
  }
  return all
}

export function estimateEpaU20MarketValueIdr(overall: number, potential = overall): number {
  const ovr = clamp(overall, 32, 49)
  const potBoost = clamp(Math.max(0, potential - ovr) * 0.01, 0, 0.2)
  if (ovr <= 39) {
    // Akademi / Cadangan U20: 32-39 => Rp 15 Jt - Rp 50 Jt
    const t = (ovr - 32) / 7
    const raw = (15_000_000 + t * 32_000_000) * (1 + potBoost * 0.3)
    return Math.min(50_000_000, Math.max(15_000_000, Math.round(raw / 5_000_000) * 5_000_000))
  }
  if (ovr <= 44) {
    // Pemain Inti U20 (Reguler): 40-44 => Rp 50 Jt - Rp 120 Jt
    const t = (ovr - 40) / 4
    const raw = (52_000_000 + t * 60_000_000) * (1 + potBoost * 0.35)
    return Math.min(120_000_000, Math.max(50_000_000, Math.round(raw / 5_000_000) * 5_000_000))
  }
  if (ovr <= 47) {
    // Talenta Menjanjikan / Prospek: 45-47 => Rp 120 Jt - Rp 220 Jt
    const t = (ovr - 45) / 2
    const raw = (125_000_000 + t * 85_000_000) * (1 + potBoost * 0.4)
    return Math.min(220_000_000, Math.max(120_000_000, Math.round(raw / 10_000_000) * 10_000_000))
  }
  // Wonderkid (maks 1-2 per klub): 48-49 => Rp 220 Jt - Rp 350 Jt
  const t = ovr - 48
  const raw = (230_000_000 + t * 105_000_000) * (1 + potBoost * 0.45)
  return Math.min(350_000_000, Math.max(220_000_000, Math.round(raw / 10_000_000) * 10_000_000))
}

export function rescaleU20PlayerToDevelopmentTier(player: Player): void {
  if (player.overall >= 50) {
    const targetOvr = clamp(45 + Math.min(4, player.overall - 49), 45, 49)
    const diff = player.overall - targetOvr
    for (const k of Object.keys(player.attributes)) {
      player.attributes[k] = clamp((player.attributes[k] ?? 40) - diff, 22, 58)
    }
    player.overall = Math.min(49, computeOverall(player.attributes))
  } else if (player.overall < 32) {
    const diff = 32 - player.overall
    for (const k of Object.keys(player.attributes)) {
      player.attributes[k] = clamp((player.attributes[k] ?? 32) + diff, 22, 55)
    }
    player.overall = Math.max(32, computeOverall(player.attributes))
  }

  let newVal = estimateEpaU20MarketValueIdr(player.overall, player.potential)
  const isUncontracted = player.contractType !== 'pro' && player.wageWeeklyIdr === 0
  if (isUncontracted) {
    newVal = Math.min(100_000_000, newVal)
  }
  newVal = Math.min(350_000_000, Math.max(15_000_000, newVal))

  player.previousMarketValueIdr = player.marketValueIdr
  player.marketValueIdr = newVal
  player.releaseClauseIdr = Math.max(25_000_000, Math.round((newVal * 1.45) / 5_000_000) * 5_000_000)
  if (player.marketValueHistory.length > 0) {
    player.marketValueHistory[player.marketValueHistory.length - 1]!.valueIdr = newVal
  }
}

export function generateU20TeamPlayers(u20Team: Club, seasonStartDate = '2026-07-18'): Player[] {
  const totalCount = randomInt(18, 22)
  let gkCount = 2
  let dfCount = 6
  let mfCount = 6
  let fwCount = 4
  let extra = totalCount - 18
  while (extra > 0) {
    const roll = Math.random()
    if (roll < 0.2 && gkCount < 3) gkCount += 1
    else if (roll < 0.48 && dfCount < 7) dfCount += 1
    else if (roll < 0.76 && mfCount < 7) mfCount += 1
    else if (fwCount < 5) fwCount += 1
    else if (dfCount < 7) dfCount += 1
    else if (mfCount < 7) mfCount += 1
    else gkCount += 1
    extra -= 1
  }

  const posList: PositionCode[] = []
  for (let i = 0; i < gkCount; i++) posList.push(pick(U21_GK_POS))
  for (let i = 0; i < dfCount; i++) posList.push(i < 2 ? 'CB' : i === 2 ? 'LB' : i === 3 ? 'RB' : pick(U21_DF_POS))
  for (let i = 0; i < mfCount; i++) posList.push(i === 0 ? 'DM' : i < 3 ? 'CM' : i === 3 ? 'AM' : pick(U21_MF_POS))
  for (let i = 0; i < fwCount; i++) posList.push(i === 0 ? 'LW' : i === 1 ? 'RW' : i === 2 ? 'ST' : pick(U21_FW_POS))

  // Distribute OVR tiers realistically: avg ~37-44, max 1-2 wonderkids (48-49), zero 50+
  const wonderkidSlots = Math.random() < 0.65 ? 2 : 1
  const prospectSlots = 3
  const regularSlots = Math.round(totalCount * 0.42)
  const tierTargets: ('wonderkid' | 'prospect' | 'regular' | 'academy')[] = []
  for (let i = 0; i < totalCount; i++) {
    if (i < wonderkidSlots) tierTargets.push('wonderkid')
    else if (i < wonderkidSlots + prospectSlots) tierTargets.push('prospect')
    else if (i < wonderkidSlots + prospectSlots + regularSlots) tierTargets.push('regular')
    else tierTargets.push('academy')
  }
  for (let i = tierTargets.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[tierTargets[i], tierTargets[j]] = [tierTargets[j]!, tierTargets[i]!]
  }

  const squad: Player[] = []
  const usedNums = new Set<number>()

  posList.forEach((pos, idx) => {
    const age = randomInt(16, 20)
    const nationality = Math.random() < 0.96 ? 'Indonesia' : pick(['Netherlands', 'Brazil', 'Japan'])
    const tier = tierTargets[idx] ?? 'academy'
    const targetOvr =
      tier === 'wonderkid'
        ? randomInt(48, 49)
        : tier === 'prospect'
          ? randomInt(45, 47)
          : tier === 'regular'
            ? randomInt(40, 44)
            : randomInt(32, 39)

    let num = pos === 'GK' ? (idx === 0 ? 1 : 20) : idx + 2
    while (usedNums.has(num)) num += 1
    usedNums.add(num)

    const player = createGeneratedPlayer(u20Team, pos, {
      age,
      overall: targetOvr,
      nationality,
      squadNumber: num,
      seasonStartDate,
    })

    // Enforce hard OVR cap <= 49 and floor >= 32
    if (player.overall > 49) {
      const over = player.overall - 49
      for (const k of Object.keys(player.attributes)) {
        player.attributes[k] = clamp((player.attributes[k] ?? 42) - over, 22, 58)
      }
      player.overall = Math.min(49, computeOverall(player.attributes))
    } else if (player.overall < 32) {
      const under = 32 - player.overall
      for (const k of Object.keys(player.attributes)) {
        player.attributes[k] = clamp((player.attributes[k] ?? 32) + under, 22, 55)
      }
      player.overall = Math.max(32, computeOverall(player.attributes))
    }

    player.potential =
      tier === 'wonderkid'
        ? clamp(randomInt(64, 72), player.overall + 12, 72)
        : tier === 'prospect'
          ? clamp(randomInt(57, 66), player.overall + 8, 68)
          : clamp(player.overall + randomInt(6, 13), player.overall + 4, 62)

    const hasProContract = tier === 'wonderkid' || (tier === 'prospect' && Math.random() < 0.6)
    if (hasProContract) {
      player.contractType = 'pro'
      player.squadStatus = 'Kontrak Profesional'
      player.wageWeeklyIdr = Math.max(2_500_000, Math.round((player.overall - 30) * 280_000))
    } else {
      player.contractType = Math.random() < 0.55 ? 'academy' : 'uncontracted'
      player.squadStatus = player.contractType === 'academy' ? 'Kontrak Akademi' : 'Belum Dikontrak'
      player.wageWeeklyIdr = 0
    }

    let val = estimateEpaU20MarketValueIdr(player.overall, player.potential)
    if (!hasProContract) {
      val = Math.min(100_000_000, val)
    }
    player.marketValueIdr = Math.min(350_000_000, Math.max(15_000_000, val))
    player.previousMarketValueIdr = player.marketValueIdr
    player.marketValueHistory = [
      {
        date: seasonStartDate,
        periodLabel: 'Awal Musim 2026/2027',
        valueIdr: player.marketValueIdr,
        clubName: u20Team.name,
        age: player.age,
      },
    ]
    player.releaseClauseIdr = Math.max(25_000_000, Math.round((player.marketValueIdr * 1.45) / 5_000_000) * 5_000_000)
    player.isU20Team = true
    player.isAcademy = false
    player.clubId = u20Team.id

    squad.push(player)
  })

  assignBestStarters(squad, u20Team.formation ?? '4-2-3-1', 'id_epa_one_u20')
  return squad
}

export function generateAllU20Players(u20Teams: Club[], seasonStartDate = '2026-07-18'): Player[] {
  const all: Player[] = []
  for (const team of u20Teams) {
    all.push(...generateU20TeamPlayers(team, seasonStartDate))
  }
  return all
}

export function generateU18TeamPlayers(u18Team: Club, seasonStartDate = '2026-07-18'): Player[] {
  const totalCount = randomInt(18, 22)
  let gkCount = 2
  let dfCount = 6
  let mfCount = 6
  let fwCount = 4
  let extra = totalCount - 18
  while (extra > 0) {
    const roll = Math.random()
    if (roll < 0.2 && gkCount < 3) gkCount += 1
    else if (roll < 0.48 && dfCount < 7) dfCount += 1
    else if (roll < 0.76 && mfCount < 7) mfCount += 1
    else if (fwCount < 5) fwCount += 1
    else if (dfCount < 7) dfCount += 1
    else if (mfCount < 7) mfCount += 1
    else gkCount += 1
    extra -= 1
  }

  const posList: PositionCode[] = []
  for (let i = 0; i < gkCount; i++) posList.push(pick(U21_GK_POS))
  for (let i = 0; i < dfCount; i++) posList.push(i < 2 ? 'CB' : i === 2 ? 'LB' : i === 3 ? 'RB' : pick(U21_DF_POS))
  for (let i = 0; i < mfCount; i++) posList.push(i === 0 ? 'DM' : i < 3 ? 'CM' : i === 3 ? 'AM' : pick(U21_MF_POS))
  for (let i = 0; i < fwCount; i++) posList.push(i === 0 ? 'LW' : i === 1 ? 'RW' : i === 2 ? 'ST' : pick(U21_FW_POS))

  const wonderkidSlots = Math.random() < 0.65 ? 2 : 1
  const prospectSlots = 3
  const regularSlots = Math.round(totalCount * 0.44)
  const tierTargets: ('wonderkid' | 'prospect' | 'regular' | 'academy')[] = []
  for (let i = 0; i < totalCount; i++) {
    if (i < wonderkidSlots) tierTargets.push('wonderkid')
    else if (i < wonderkidSlots + prospectSlots) tierTargets.push('prospect')
    else if (i < wonderkidSlots + prospectSlots + regularSlots) tierTargets.push('regular')
    else tierTargets.push('academy')
  }
  for (let i = tierTargets.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[tierTargets[i], tierTargets[j]] = [tierTargets[j]!, tierTargets[i]!]
  }

  const squad: Player[] = []
  const usedNums = new Set<number>()

  posList.forEach((pos, idx) => {
    const age = randomInt(15, 18)
    const nationality = Math.random() < 0.96 ? 'Japan' : pick(['South Korea', 'Brazil', 'Australia'])
    const tier = tierTargets[idx] ?? 'academy'
    const targetOvr =
      tier === 'wonderkid'
        ? randomInt(50, 54)
        : tier === 'prospect'
          ? randomInt(46, 49)
          : tier === 'regular'
            ? randomInt(41, 45)
            : randomInt(35, 40)

    let num = pos === 'GK' ? (idx === 0 ? 1 : 21) : idx + 2
    while (usedNums.has(num)) num += 1
    usedNums.add(num)

    const player = createGeneratedPlayer(u18Team, pos, {
      age,
      overall: targetOvr,
      nationality,
      squadNumber: num,
      seasonStartDate,
    })

    if (player.overall > 54) {
      const over = player.overall - 54
      for (const k of Object.keys(player.attributes)) {
        player.attributes[k] = clamp((player.attributes[k] ?? 45) - over, 25, 64)
      }
      player.overall = Math.min(54, computeOverall(player.attributes))
    } else if (player.overall < 35) {
      const under = 35 - player.overall
      for (const k of Object.keys(player.attributes)) {
        player.attributes[k] = clamp((player.attributes[k] ?? 35) + under, 25, 58)
      }
      player.overall = Math.max(35, computeOverall(player.attributes))
    }

    player.potential =
      tier === 'wonderkid'
        ? clamp(randomInt(68, 78), player.overall + 12, 78)
        : tier === 'prospect'
          ? clamp(randomInt(62, 72), player.overall + 10, 74)
          : clamp(player.overall + randomInt(8, 16), player.overall + 5, 68)

    const hasProContract = tier === 'wonderkid' || (tier === 'prospect' && Math.random() < 0.5)
    if (hasProContract) {
      player.contractType = 'pro'
      player.squadStatus = 'Kontrak Profesional'
    } else {
      player.contractType = Math.random() < 0.55 ? 'academy' : 'uncontracted'
      player.squadStatus = player.contractType === 'academy' ? 'Kontrak Akademi' : 'Belum Dikontrak'
      player.wageWeeklyIdr = 0
    }

    const val = computeJapanAnchorValue(player, 'jp_prince_takamado_u18')
    player.marketValueIdr = clamp(val, 300_000_000, 12_000_000_000)
    if (hasProContract) {
      player.wageWeeklyIdr = calculateWeeklyWageFromMarketValue(player.marketValueIdr, {
        age: player.age,
        clubReputation: u18Team.reputation,
        isReserveTeam: true,
      })
    }
    player.previousMarketValueIdr = player.marketValueIdr
    player.marketValueHistory = [
      {
        date: seasonStartDate,
        periodLabel: 'Awal Musim 2026/2027',
        valueIdr: player.marketValueIdr,
        clubName: u18Team.name,
        age: player.age,
      },
    ]
    player.releaseClauseIdr = Math.max(400_000_000, Math.round((player.marketValueIdr * 1.45) / 25_000_000) * 25_000_000)
    player.isU18Team = true
    player.isAcademy = false
    player.clubId = u18Team.id

    squad.push(player)
  })

  assignBestStarters(squad, u18Team.formation ?? '4-2-3-1', 'jp_prince_takamado_u18')
  return squad
}

export function generateAllU18Players(u18Teams: Club[], seasonStartDate = '2026-07-18'): Player[] {
  const all: Player[] = []
  for (const team of u18Teams) {
    all.push(...generateU18TeamPlayers(team, seasonStartDate))
  }
  return all
}

export function generateCbfU20TeamPlayers(u20Team: Club, seasonStartDate = '2026-07-18'): Player[] {
  const squad: Player[] = []
  const usedNums = new Set<number>()
  const total = randomInt(18, 22)
  const positions: PositionCode[] = (
    [
      'GK', 'GK',
      'CB', 'CB', 'CB', 'LB', 'RB', 'CB',
      'DM', 'CM', 'CM', 'AM', 'CM', 'WM',
      'LW', 'RW', 'ST', 'ST',
      'LB', 'CM', 'ST', 'GK',
    ] as PositionCode[]
  ).slice(0, total)

  positions.forEach((pos, idx) => {
    const age = randomInt(16, 20)
    const nationality =
      u20Team.league === 'ar_proyeccion'
        ? Math.random() < 0.94
          ? 'Argentina'
          : pick(['Uruguay', 'Colombia', 'Paraguay', 'Chile'])
        : Math.random() < 0.94
          ? 'Brazil'
          : pick(['Argentina', 'Uruguay', 'Colombia', 'Paraguay'])
    const targetOvr = idx < 2 ? randomInt(47, 52) : idx < 7 ? randomInt(44, 48) : randomInt(38, 44)
    let num = pos === 'GK' ? (idx === 0 ? 1 : 22) : idx + 2
    while (usedNums.has(num)) num += 1
    usedNums.add(num)

    const player = createGeneratedPlayer(u20Team, pos, {
      age,
      overall: targetOvr,
      nationality,
      squadNumber: num,
      seasonStartDate,
    })

    if (player.overall > 52) {
      const over = player.overall - 52
      for (const k of Object.keys(player.attributes)) {
        player.attributes[k] = clamp((player.attributes[k] ?? 45) - over, 25, 62)
      }
      player.overall = Math.min(52, computeOverall(player.attributes))
    } else if (player.overall < 38) {
      const under = 38 - player.overall
      for (const k of Object.keys(player.attributes)) {
        player.attributes[k] = clamp((player.attributes[k] ?? 38) + under, 25, 58)
      }
      player.overall = Math.max(38, computeOverall(player.attributes))
    }

    player.potential = clamp(player.overall + randomInt(12, 26), player.overall + 8, 82)
    // Majority (~85%) uncontracted / academy so they can be recruited directly without transfer fee
    const hasProContract = idx === 0 || (idx === 2 && Math.random() < 0.6)
    if (hasProContract) {
      player.contractType = 'pro'
      player.squadStatus = 'Kontrak Profesional'
      player.wageWeeklyIdr = Math.max(3_500_000, Math.round((player.overall - 34) * 350_000))
    } else {
      player.contractType = Math.random() < 0.5 ? 'academy' : 'uncontracted'
      player.squadStatus = player.contractType === 'academy' ? 'Kontrak Akademi' : 'Belum Dikontrak'
      player.wageWeeklyIdr = 0
    }

    player.marketValueIdr = computeSouthAmericaAnchorValue(
      player.overall,
      player.potential,
      player.age,
      false,
      u20Team.league === 'ar_proyeccion' ? 'ar_proyeccion' : 'br_cbf_u20'
    )
    if (hasProContract) {
      player.wageWeeklyIdr = calculateWeeklyWageFromMarketValue(player.marketValueIdr, {
        age: player.age,
        isReserveTeam: true,
      })
    }
    player.previousMarketValueIdr = player.marketValueIdr
    player.marketValueHistory = [
      {
        date: seasonStartDate,
        periodLabel: 'Awal Musim 2026/2027',
        valueIdr: player.marketValueIdr,
        clubName: u20Team.name,
        age: player.age,
      },
    ]
    player.releaseClauseIdr = Math.max(40_000_000, Math.round((player.marketValueIdr * 1.45) / 5_000_000) * 5_000_000)
    player.isU20Team = true
    player.isAcademy = false
    player.clubId = u20Team.id
    squad.push(player)
  })

  assignBestStarters(squad, u20Team.formation ?? '4-2-3-1', 'br_cbf_u20')
  return squad
}

export function generateAllCbfU20Players(u20Teams: Club[], seasonStartDate = '2026-07-18'): Player[] {
  const all: Player[] = []
  for (const team of u20Teams) {
    all.push(...generateCbfU20TeamPlayers(team, seasonStartDate))
  }
  return all
}

export function generatePrimavera1TeamPlayers(u20Team: Club, seasonStartDate = '2026-07-18'): Player[] {
  const squad: Player[] = []
  const usedNums = new Set<number>()
  const total = randomInt(18, 22)
  const positions: PositionCode[] = (
    [
      'GK', 'GK',
      'CB', 'CB', 'CB', 'LB', 'RB', 'CB',
      'DM', 'CM', 'CM', 'AM', 'CM', 'WM',
      'LW', 'RW', 'ST', 'ST',
      'LB', 'CM', 'ST', 'GK',
    ] as PositionCode[]
  ).slice(0, total)

  positions.forEach((pos, idx) => {
    const age = randomInt(16, 20)
    const nationality = Math.random() < 0.88 ? 'Italy' : pick(['France', 'Spain', 'Brazil', 'Argentina', 'Croatia', 'Belgium'])
    const targetOvr = idx < 2 ? randomInt(50, 56) : idx < 7 ? randomInt(47, 52) : randomInt(42, 48)
    let num = pos === 'GK' ? (idx === 0 ? 1 : 22) : idx + 2
    while (usedNums.has(num)) num += 1
    usedNums.add(num)

    const player = createGeneratedPlayer(u20Team, pos, {
      age,
      overall: targetOvr,
      nationality,
      squadNumber: num,
      seasonStartDate,
    })

    if (player.overall > 57) {
      const over = player.overall - 57
      for (const k of Object.keys(player.attributes)) {
        player.attributes[k] = clamp((player.attributes[k] ?? 50) - over, 30, 68)
      }
      player.overall = Math.min(57, computeOverall(player.attributes))
    } else if (player.overall < 42) {
      const under = 42 - player.overall
      for (const k of Object.keys(player.attributes)) {
        player.attributes[k] = clamp((player.attributes[k] ?? 42) + under, 30, 64)
      }
      player.overall = Math.max(42, computeOverall(player.attributes))
    }

    player.potential = clamp(player.overall + randomInt(14, 28), player.overall + 8, 86)
    const hasProContract = idx === 0 || (idx === 2 && Math.random() < 0.55)
    if (hasProContract) {
      player.contractType = 'pro'
      player.squadStatus = 'Kontrak Profesional'
    } else {
      player.contractType = Math.random() < 0.5 ? 'academy' : 'uncontracted'
      player.squadStatus = player.contractType === 'academy' ? 'Kontrak Akademi' : 'Belum Dikontrak'
      player.wageWeeklyIdr = 0
    }

    const val = computeEuropeAnchorValue(player.overall, player.potential, player.age, 'it_primavera_1')
    player.marketValueIdr = clamp(val, 350_000_000, 14_000_000_000)
    if (hasProContract) {
      player.wageWeeklyIdr = calculateWeeklyWageFromMarketValue(player.marketValueIdr, {
        age: player.age,
        clubReputation: u20Team.reputation,
        isReserveTeam: true,
      })
    }
    player.previousMarketValueIdr = player.marketValueIdr
    player.marketValueHistory = [
      {
        date: seasonStartDate,
        periodLabel: 'Awal Musim 2026/2027',
        valueIdr: player.marketValueIdr,
        clubName: u20Team.name,
        age: player.age,
      },
    ]
    player.releaseClauseIdr = Math.max(120_000_000, Math.round((player.marketValueIdr * 1.45) / 10_000_000) * 10_000_000)
    player.isU20Team = true
    player.isAcademy = false
    player.isTrainedInItaly = nationality === 'Italy'
    player.isClubTrained = true
    player.clubId = u20Team.id
    squad.push(player)
  })

  assignBestStarters(squad, u20Team.formation ?? '3-5-2', 'it_primavera_1')
  return squad
}

export function generateAllPrimavera1Players(u20Teams: Club[], seasonStartDate = '2026-07-18'): Player[] {
  const all: Player[] = []
  for (const team of u20Teams) {
    all.push(...generatePrimavera1TeamPlayers(team, seasonStartDate))
  }
  return all
}

export function generateGermanU19TeamPlayers(u19Team: Club, seasonStartDate = '2026-07-18'): Player[] {
  const squad: Player[] = []
  const usedNums = new Set<number>()
  const total = randomInt(18, 22)
  const positions: PositionCode[] = (
    [
      'GK', 'GK',
      'CB', 'CB', 'CB', 'LB', 'RB', 'CB',
      'DM', 'CM', 'CM', 'AM', 'CM', 'WM',
      'LW', 'RW', 'ST', 'ST',
      'LB', 'CM', 'ST', 'GK',
    ] as PositionCode[]
  ).slice(0, total)

  positions.forEach((pos, idx) => {
    const age = randomInt(16, 19)
    const nationality = Math.random() < 0.86 ? 'Germany' : pick(['Austria', 'Switzerland', 'Netherlands', 'France', 'Turkey', 'Croatia'])
    const targetOvr = idx < 2 ? randomInt(50, 56) : idx < 7 ? randomInt(47, 52) : randomInt(42, 48)
    let num = pos === 'GK' ? (idx === 0 ? 1 : 22) : idx + 2
    while (usedNums.has(num)) num += 1
    usedNums.add(num)

    const player = createGeneratedPlayer(u19Team, pos, {
      age,
      overall: targetOvr,
      nationality,
      squadNumber: num,
      seasonStartDate,
    })

    if (player.overall > 57) {
      const over = player.overall - 57
      for (const k of Object.keys(player.attributes)) {
        player.attributes[k] = clamp((player.attributes[k] ?? 50) - over, 30, 68)
      }
      player.overall = Math.min(57, computeOverall(player.attributes))
    } else if (player.overall < 42) {
      const under = 42 - player.overall
      for (const k of Object.keys(player.attributes)) {
        player.attributes[k] = clamp((player.attributes[k] ?? 42) + under, 30, 64)
      }
      player.overall = Math.max(42, computeOverall(player.attributes))
    }

    player.potential = clamp(player.overall + randomInt(14, 28), player.overall + 8, 86)
    const hasProContract = idx === 0 || (idx === 2 && Math.random() < 0.5)
    if (hasProContract) {
      player.contractType = 'pro'
      player.squadStatus = 'Kontrak Profesional'
    } else {
      player.contractType = Math.random() < 0.5 ? 'academy' : 'uncontracted'
      player.squadStatus = player.contractType === 'academy' ? 'Kontrak Akademi' : 'Belum Dikontrak'
      player.wageWeeklyIdr = 0
    }

    const val = computeEuropeAnchorValue(player.overall, player.potential, player.age, 'de_u19_nachwuchsliga')
    player.marketValueIdr = clamp(val, 350_000_000, 14_000_000_000)
    if (hasProContract) {
      player.wageWeeklyIdr = calculateWeeklyWageFromMarketValue(player.marketValueIdr, {
        age: player.age,
        clubReputation: u19Team.reputation,
        isReserveTeam: true,
      })
    }
    player.previousMarketValueIdr = player.marketValueIdr
    player.marketValueHistory = [
      {
        date: seasonStartDate,
        periodLabel: 'Awal Musim 2026/2027',
        valueIdr: player.marketValueIdr,
        clubName: u19Team.name,
        age: player.age,
      },
    ]
    player.releaseClauseIdr = Math.max(120_000_000, Math.round((player.marketValueIdr * 1.45) / 10_000_000) * 10_000_000)
    player.isU18Team = true
    player.isAcademy = false
    player.isHomegrown = true
    player.isClubTrained = true
    player.clubId = u19Team.id
    squad.push(player)
  })

  assignBestStarters(squad, u19Team.formation ?? '4-2-3-1', 'de_u19_nachwuchsliga')
  return squad
}

export function generateAllGermanU19Players(u19Teams: Club[], seasonStartDate = '2026-07-18'): Player[] {
  const all: Player[] = []
  for (const team of u19Teams) {
    all.push(...generateGermanU19TeamPlayers(team, seasonStartDate))
  }
  return all
}

export function generateFrenchU19TeamPlayers(u19Team: Club, seasonStartDate = '2026-07-18'): Player[] {
  const squad: Player[] = []
  const usedNums = new Set<number>()
  const total = randomInt(18, 22)
  const positions: PositionCode[] = (
    [
      'GK', 'GK',
      'CB', 'CB', 'CB', 'LB', 'RB', 'CB',
      'DM', 'CM', 'CM', 'AM', 'CM', 'WM',
      'LW', 'RW', 'ST', 'ST',
      'LB', 'CM', 'ST', 'GK',
    ] as PositionCode[]
  ).slice(0, total)

  positions.forEach((pos, idx) => {
    const age = randomInt(16, 19)
    const nationality = Math.random() < 0.84 ? 'France' : pick(['Senegal', 'Ivory Coast', 'Mali', 'Morocco', 'Algeria', 'Belgium', 'Portugal', 'Spain'])
    const targetOvr = idx < 2 ? randomInt(50, 56) : idx < 7 ? randomInt(47, 52) : randomInt(42, 48)
    let num = pos === 'GK' ? (idx === 0 ? 1 : 22) : idx + 2
    while (usedNums.has(num)) num += 1
    usedNums.add(num)

    const player = createGeneratedPlayer(u19Team, pos, {
      age,
      overall: targetOvr,
      nationality,
      squadNumber: num,
      seasonStartDate,
    })

    if (player.overall > 57) {
      const over = player.overall - 57
      for (const k of Object.keys(player.attributes)) {
        player.attributes[k] = clamp((player.attributes[k] ?? 50) - over, 30, 68)
      }
      player.overall = Math.min(57, computeOverall(player.attributes))
    } else if (player.overall < 42) {
      const under = 42 - player.overall
      for (const k of Object.keys(player.attributes)) {
        player.attributes[k] = clamp((player.attributes[k] ?? 42) + under, 30, 64)
      }
      player.overall = Math.max(42, computeOverall(player.attributes))
    }

    player.potential = clamp(player.overall + randomInt(14, 28), player.overall + 8, 87)
    const hasProContract = idx === 0 || (idx === 2 && Math.random() < 0.5)
    if (hasProContract) {
      player.contractType = 'pro'
      player.squadStatus = 'Kontrak Profesional'
    } else {
      player.contractType = Math.random() < 0.5 ? 'academy' : 'uncontracted'
      player.squadStatus = player.contractType === 'academy' ? 'Kontrak Akademi' : 'Belum Dikontrak'
      player.wageWeeklyIdr = 0
    }

    const val = computeEuropeAnchorValue(player.overall, player.potential, player.age, 'fr_national_u19')
    player.marketValueIdr = clamp(val, 350_000_000, 14_000_000_000)
    if (hasProContract) {
      player.wageWeeklyIdr = calculateWeeklyWageFromMarketValue(player.marketValueIdr, {
        age: player.age,
        clubReputation: u19Team.reputation,
        isReserveTeam: true,
      })
    }
    player.previousMarketValueIdr = player.marketValueIdr
    player.marketValueHistory = [
      {
        date: seasonStartDate,
        periodLabel: 'Awal Musim 2026/2027',
        valueIdr: player.marketValueIdr,
        clubName: u19Team.name,
        age: player.age,
      },
    ]
    player.releaseClauseIdr = Math.max(120_000_000, Math.round((player.marketValueIdr * 1.45) / 10_000_000) * 10_000_000)
    player.isU18Team = true
    player.isAcademy = false
    player.isHomegrown = true
    player.isClubTrained = true
    player.clubId = u19Team.id
    squad.push(player)
  })

  assignBestStarters(squad, u19Team.formation ?? '4-3-3', 'fr_national_u19')
  return squad
}

export function generateAllFrenchU19Players(u19Teams: Club[], seasonStartDate = '2026-07-18'): Player[] {
  const all: Player[] = []
  for (const team of u19Teams) {
    all.push(...generateFrenchU19TeamPlayers(team, seasonStartDate))
  }
  return all
}
