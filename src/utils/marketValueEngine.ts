import type { Club, LeagueTier, Player } from '../types/game'
import { isForeignPlayerForClub } from './leagueRegulations'

export function getCompetitionMultiplier(league?: LeagueTier | null): number {
  if (league === 'en_premier_league') return 2.35
  if (league === 'en_championship') return 1.65
  if (league === 'en_league_one') return 1.2
  if (league === 'en_league_two') return 0.88
  if (league === 'en_national_league') return 0.58
  if (league === 'en_national_league_north' || league === 'en_national_league_south') return 0.42
  if (league === 'en_premier_league_2') return 0.72
  if (league === 'jp_j1_league') return 2.15
  if (league === 'jp_j2_league') return 1.42
  if (league === 'jp_j3_league') return 0.95
  if (league === 'jp_jfl') return 0.58
  if (league === 'jp_prince_takamado_u18') return 0.62
  if (league === 'kr_k_league_1') return 2.05
  if (league === 'kr_k_league_2') return 1.35
  if (league === 'kr_k3_league') return 0.88
  if (league === 'kr_k4_league') return 0.52
  if (league === 'id_epa_one_u20') return 0.45
  if (league === 'es_laliga') return 2.2
  if (league === 'es_laliga2') return 1.48
  if (league === 'es_primera_fed_g1' || league === 'es_primera_fed_g2') return 0.85
  if (league === 'br_serie_a') return 3.8
  if (league === 'br_serie_b') return 1.65
  if (league === 'br_serie_c') return 0.95
  if (league === 'br_cbf_u20') return 0.65
  if (league === 'it_serie_a') return 2.25
  if (league === 'it_serie_b') return 1.48
  if (league === 'it_serie_c_a' || league === 'it_serie_c_b' || league === 'it_serie_c_c') return 0.85
  if (league === 'it_primavera_1') return 0.58
  if (league === 'de_bundesliga') return 2.25
  if (league === 'de_2_bundesliga') return 1.48
  if (league === 'de_3_liga') return 0.85
  if (league === 'de_u19_nachwuchsliga') return 0.55
  if (league === 'fr_ligue_1') return 2.1
  if (league === 'fr_ligue_2') return 1.38
  if (league === 'fr_ligue_3') return 0.85
  if (league === 'fr_national_1') return 0.52
  if (league === 'fr_national_u19') return 0.55
  if (league === 'nl_eredivisie') return 1.95
  if (league === 'nl_eerste_divisie') return 1.15
  if (league === 'nl_tweede_divisie') return 0.55
  if (league === 'nl_o21') return 0.55
  if (league === 'sa_pro_league') return 1.88
  if (league === 'sa_first_division') return 1.08
  if (league === 'ma_botola_pro') return 1.25
  if (league === 'ma_botola_2') return 0.72
  if (league === 'ar_liga_profesional') return 3.4
  if (league === 'ar_primera_nacional') return 1.45
  if (league === 'ar_proyeccion') return 0.65
  if (league === 'super_league') return 1.48 // 1.35x - 1.60x
  if (league === 'championship') return 1.02 // 0.95x - 1.10x
  if (league === 'liga_nusantara') return 0.65 // 0.55x - 0.75x
  return 0.75 // Free Agent
}

export function computeMoroccoAnchorValue(
  overall: number,
  age: number,
  isAcademy: boolean | undefined,
  league: 'ma_botola_pro' | 'ma_botola_2'
): number {
  const ageFactor =
    age <= 21 ? 0.78 : age <= 23 ? 0.95 : age <= 28 ? 1.08 : age <= 30 ? 0.88 : 0.55

  if (league === 'ma_botola_pro') {
    if (isAcademy) {
      const t = Math.min(1, Math.max(0, (overall - 38) / 14))
      const raw = 200_000_000 + t * 1_150_000_000
      return Math.min(1_500_000_000, Math.max(200_000_000, Math.round(raw / 50_000_000) * 50_000_000))
    }
    const t = Math.min(1, Math.max(0, (overall - 50) / 22))
    const raw = (500_000_000 + Math.pow(t, 2.85) * 39_000_000_000) * ageFactor
    const clamped = Math.min(44_500_000_000, Math.max(200_000_000, raw))
    const step = clamped >= 1_000_000_000 ? 250_000_000 : 50_000_000
    return Math.round(clamped / step) * step
  }

  if (isAcademy) {
    const t = Math.min(1, Math.max(0, (overall - 35) / 14))
    const raw = 150_000_000 + t * 450_000_000
    return Math.min(750_000_000, Math.max(150_000_000, Math.round(raw / 25_000_000) * 25_000_000))
  }
  const t = Math.min(1, Math.max(0, (overall - 44) / 18))
  const raw = (180_000_000 + Math.pow(t, 2.5) * 4_600_000_000) * ageFactor
  const clamped = Math.min(5_000_000_000, Math.max(150_000_000, raw))
  const step = clamped >= 1_000_000_000 ? 100_000_000 : 25_000_000
  return Math.round(clamped / step) * step
}

export function computeSouthAmericaAnchorValue(
  overall: number,
  potential: number,
  age: number,
  isAcademy: boolean | undefined,
  league:
    | 'br_serie_a'
    | 'br_serie_b'
    | 'br_serie_c'
    | 'br_cbf_u20'
    | 'ar_liga_profesional'
    | 'ar_primera_nacional'
    | 'ar_proyeccion'
): number {
  const ageFactor =
    age <= 21 ? 1.22 : age <= 23 ? 1.16 : age <= 27 ? 1.08 : age <= 30 ? 0.9 : 0.58

  if (league === 'br_cbf_u20' || league === 'ar_proyeccion' || isAcademy) {
    const isTier2Acad = league === 'br_serie_b' || league === 'br_serie_c' || league === 'ar_primera_nacional'
    if (isTier2Acad) {
      const t = Math.min(1, Math.max(0, (overall - 36) / 16))
      const raw = 1_000_000_000 + t * 4_000_000_000
      return Math.min(5_000_000_000, Math.max(1_000_000_000, Math.round(raw / 250_000_000) * 250_000_000))
    }
    // Development leagues (CBF Brasileiro U20 & Copa LPF Proyección): Rp 500 Jt - Rp 30 M+ (majority Rp 1,5 M - Rp 10 M)
    const t = Math.min(1, Math.max(0, (overall - 38) / 14))
    const base = 500_000_000 + Math.pow(t, 1.85) * 11_500_000_000
    const potBoost = potential >= 70 ? Math.pow((potential - 68) / 14, 1.4) * 18_000_000_000 : 0
    const raw = (base + potBoost) * (age <= 18 ? 1.1 : 1.0)
    const clamped = Math.min(40_000_000_000, Math.max(500_000_000, raw))
    const step = clamped >= 10_000_000_000 ? 500_000_000 : clamped >= 2_000_000_000 ? 250_000_000 : 100_000_000
    return Math.round(clamped / step) * step
  }

  if (league === 'br_serie_a' || league === 'ar_liga_profesional') {
    const tierScale = league === 'br_serie_a' ? 1.08 : 0.96
    const t = Math.min(1, Math.max(0, (overall - 55) / 28))
    const potBonus = age <= 22 ? 1 + Math.max(0, potential - overall) * 0.025 : 1
    const raw = (6_000_000_000 + Math.pow(t, 2.35) * 185_000_000_000) * tierScale * ageFactor * potBonus
    const clamped = Math.min(450_000_000_000, Math.max(5_000_000_000, raw))
    const step = clamped >= 50_000_000_000 ? 2_500_000_000 : 1_000_000_000
    return Math.round(clamped / step) * step
  }

  if (league === 'br_serie_b' || league === 'ar_primera_nacional') {
    const t = Math.min(1, Math.max(0, (overall - 50) / 20))
    const raw = (1_500_000_000 + Math.pow(t, 2.2) * 32_000_000_000) * ageFactor
    const clamped = Math.min(45_000_000_000, Math.max(1_000_000_000, raw))
    const step = clamped >= 10_000_000_000 ? 1_000_000_000 : 500_000_000
    return Math.round(clamped / step) * step
  }

  // br_serie_c
  const t = Math.min(1, Math.max(0, (overall - 46) / 18))
  const raw = (800_000_000 + Math.pow(t, 2.1) * 14_000_000_000) * ageFactor
  const clamped = Math.min(18_000_000_000, Math.max(500_000_000, raw))
  return Math.round(clamped / 500_000_000) * 500_000_000
}

const JP_HIGH_VALUE_FOREIGN_COUNTRIES = new Set([
  'Brazil', 'Argentina', 'Spain', 'Germany', 'Italy', 'France', 'Portugal', 'Netherlands', 'England',
  'South Korea', 'Korea Republic', 'Belgium', 'Croatia', 'Colombia', 'Uruguay',
])

export type JapanLeagueTier =
  | 'jp_j1_league'
  | 'jp_j2_league'
  | 'jp_j3_league'
  | 'jp_jfl'
  | 'jp_prince_takamado_u18'

export type JapanPlayerMarketInput = Pick<
  Player,
  | 'overall'
  | 'potential'
  | 'age'
  | 'nationality'
  | 'secondaryNationality'
  | 'secondNationality'
  | 'isAcademy'
  | 'contractType'
  | 'wageWeeklyIdr'
>

export function computeJapanAnchorValue(
  player: JapanPlayerMarketInput,
  league: JapanLeagueTier
): number {
  const { overall, potential, age, isAcademy } = player

  if (league === 'jp_prince_takamado_u18') {
    const ovr = Math.min(62, Math.max(35, overall))
    let raw: number
    if (ovr <= 40) {
      // Pelapis / OVR rendah U18: Rp 300 Jt - Rp 750 Jt
      const t = (ovr - 35) / 5
      raw = 300_000_000 + t * 450_000_000
    } else if (ovr <= 46) {
      // Rata-rata pemain inti U18: Rp 800 Jt - Rp 1,5 M (sekitar ~Rp 1 M)
      const t = (ovr - 41) / 5
      raw = 800_000_000 + t * 700_000_000
    } else {
      // Prospek / Wonderkid U18: Rp 1,55 M - Rp 5,15 M+
      const t = (ovr - 47) / 7
      raw = 1_550_000_000 + Math.pow(t, 1.32) * 3_600_000_000
    }
    const potBonus = potential >= 70 ? 1 + Math.min(0.45, (potential - 68) * 0.035) : 1
    const ageBonus = age <= 16 ? 1.08 : age === 17 ? 1.04 : 1.0
    const nonProMult = player.contractType && player.contractType !== 'pro' && ovr <= 46 ? 0.92 : 1.0
    const adjusted = raw * potBonus * ageBonus * nonProMult
    const clamped = Math.min(12_000_000_000, Math.max(300_000_000, adjusted))
    const step = clamped >= 2_000_000_000 ? 100_000_000 : clamped >= 1_000_000_000 ? 50_000_000 : 25_000_000
    return Math.round(clamped / step) * step
  }

  const isForeign = isForeignPlayerForClub(player, league)
  let foreignMult = 1.0
  if (isForeign) {
    // Weighted bonus for foreign players (1.15x - 1.42x), keeping local NT stars competitive
    const originBoost = JP_HIGH_VALUE_FOREIGN_COUNTRIES.has(player.nationality) ? 0.06 : 0.02
    const ovrBoost =
      league === 'jp_j1_league'
        ? overall >= 71
          ? 0.14
          : overall >= 67
            ? 0.08
            : 0.0
        : overall >= 63
          ? 0.12
          : 0.04
    const vetPenalty = age >= 32 ? -0.05 : 0
    foreignMult = Math.min(1.42, Math.max(1.15, 1.2 + originBoost + ovrBoost + vetPenalty))
  }

  const ageFactor =
    age <= 20 ? 0.94 : age <= 22 ? 1.12 : age <= 27 ? 1.15 : age <= 29 ? 1.0 : age <= 31 ? 0.78 : 0.55
  const potBonus = age <= 23 ? 1 + Math.min(0.24, Math.max(0, potential - overall) * 0.018) : 1

  if (league === 'jp_j1_league') {
    if (isAcademy || overall < 58) {
      const subT = Math.min(1, Math.max(0, (overall - 38) / 20))
      const raw = (300_000_000 + subT * 900_000_000) * potBonus * foreignMult
      const clamped = Math.min(2_200_000_000, Math.max(250_000_000, raw))
      return Math.round(clamped / 50_000_000) * 50_000_000
    }
    const t = Math.min(1.35, Math.max(0, (overall - 58) / 16))
    const base = 1_200_000_000 + Math.pow(t, 2.15) * 44_000_000_000
    const raw = base * ageFactor * potBonus * foreignMult
    const clamped = Math.min(85_000_000_000, Math.max(600_000_000, raw))
    const step = clamped >= 10_000_000_000 ? 500_000_000 : clamped >= 2_000_000_000 ? 250_000_000 : 100_000_000
    return Math.round(clamped / step) * step
  }

  if (league === 'jp_j2_league') {
    if (isAcademy || overall < 50) {
      const subT = Math.min(1, Math.max(0, (overall - 35) / 15))
      const raw = (180_000_000 + subT * 380_000_000) * potBonus * foreignMult
      return Math.max(150_000_000, Math.round(raw / 25_000_000) * 25_000_000)
    }
    const t = Math.min(1.3, Math.max(0, (overall - 50) / 16))
    const base = 500_000_000 + Math.pow(t, 2.05) * 14_500_000_000
    const raw = base * ageFactor * potBonus * foreignMult
    const clamped = Math.min(32_000_000_000, Math.max(350_000_000, raw))
    const step = clamped >= 5_000_000_000 ? 250_000_000 : 100_000_000
    return Math.round(clamped / step) * step
  }

  if (league === 'jp_j3_league') {
    if (isAcademy || overall < 44) {
      const subT = Math.min(1, Math.max(0, (overall - 32) / 12))
      const raw = (100_000_000 + subT * 220_000_000) * potBonus * foreignMult
      return Math.max(100_000_000, Math.round(raw / 25_000_000) * 25_000_000)
    }
    const t = Math.min(1.3, Math.max(0, (overall - 44) / 14))
    const base = 300_000_000 + Math.pow(t, 2.0) * 6_500_000_000
    const raw = base * ageFactor * potBonus * foreignMult
    const clamped = Math.min(15_000_000_000, Math.max(200_000_000, raw))
    const step = clamped >= 2_000_000_000 ? 100_000_000 : 50_000_000
    return Math.round(clamped / step) * step
  }

  // jp_jfl
  const t = Math.min(1.3, Math.max(0, (overall - 38) / 13))
  const base = 120_000_000 + Math.pow(t, 1.9) * 2_200_000_000
  const raw = base * ageFactor * potBonus * foreignMult
  const clamped = Math.min(4_500_000_000, Math.max(100_000_000, raw))
  return Math.round(clamped / 25_000_000) * 25_000_000
}

const KR_ASEAN_COUNTRIES = new Set([
  'Indonesia', 'Thailand', 'Vietnam', 'Malaysia', 'Singapore', 'Philippines',
  'Myanmar', 'Cambodia', 'Laos', 'Brunei', 'Timor-Leste',
])

const KR_AFC_NON_ASEAN_COUNTRIES = new Set([
  'Japan', 'Australia', 'Iran', 'Saudi Arabia', 'Qatar', 'United Arab Emirates', 'UAE',
  'Iraq', 'Uzbekistan', 'China', 'Jordan', 'Oman', 'Bahrain', 'Syria', 'Kuwait',
  'Palestine', 'Kyrgyzstan', 'Tajikistan', 'North Korea', 'India', 'Lebanon', 'Yemen',
])

const KR_PREMIUM_NON_ASIA_COUNTRIES = new Set([
  'Brazil', 'Argentina', 'Spain', 'Germany', 'Italy', 'France', 'Portugal', 'Netherlands',
  'England', 'Sweden', 'Serbia', 'Croatia', 'Colombia', 'Uruguay', 'Belgium', 'Nigeria',
])

export type KoreaLeagueTier =
  | 'kr_k_league_1'
  | 'kr_k_league_2'
  | 'kr_k3_league'
  | 'kr_k4_league'

export type KoreaPlayerMarketInput = Pick<
  Player,
  | 'overall'
  | 'potential'
  | 'age'
  | 'nationality'
  | 'secondaryNationality'
  | 'secondNationality'
  | 'isAcademy'
  | 'contractType'
  | 'wageWeeklyIdr'
>

export function computeKoreaAnchorValue(
  player: KoreaPlayerMarketInput,
  league: KoreaLeagueTier
): number {
  const { overall, potential, age, isAcademy } = player

  const isForeign = isForeignPlayerForClub(player, league)
  let foreignMult = 1.0
  if (isForeign) {
    if (KR_ASEAN_COUNTRIES.has(player.nationality)) {
      // ASEAN: 0.70x - 0.90x (except wonderkid / very high OVR can reach ~0.92x)
      const isWonderkidOrElite = overall >= 72 || (age <= 21 && potential >= 78)
      if (isWonderkidOrElite) {
        foreignMult = 0.92
      } else {
        const ovrNorm = Math.min(1, Math.max(0, (overall - 52) / 16))
        foreignMult = Math.min(0.90, Math.max(0.70, 0.72 + ovrNorm * 0.16 - (age >= 31 ? 0.04 : 0)))
      }
    } else if (KR_AFC_NON_ASEAN_COUNTRIES.has(player.nationality)) {
      // AFC (non-ASEAN): 0.95x - 1.10x (roughly on par with local South Korean players)
      const ovrBoost = overall >= 70 ? 0.08 : overall >= 64 ? 0.04 : 0.0
      const vetPenalty = age >= 32 ? -0.05 : 0
      foreignMult = Math.min(1.10, Math.max(0.95, 0.98 + ovrBoost + vetPenalty))
    } else {
      // Non-Asia (Europe, South America, Africa, etc.): 1.15x - 1.40x
      const originBoost = KR_PREMIUM_NON_ASIA_COUNTRIES.has(player.nationality) ? 0.06 : 0.02
      const ovrBoost =
        league === 'kr_k_league_1'
          ? overall >= 70
            ? 0.14
            : overall >= 65
              ? 0.08
              : 0.0
          : overall >= 62
            ? 0.12
            : 0.04
      const vetPenalty = age >= 32 ? -0.05 : 0
      const tierScale = league === 'kr_k3_league' || league === 'kr_k4_league' ? 0.92 : 1.0
      foreignMult = Math.min(1.40, Math.max(1.15, (1.18 + originBoost + ovrBoost + vetPenalty) * tierScale))
    }
  }

  const ageFactor =
    age <= 20 ? 0.88 : age <= 22 ? 1.05 : age <= 27 ? 1.12 : age <= 29 ? 0.96 : age <= 31 ? 0.72 : 0.48
  const potBonus = age <= 23 ? 1 + Math.min(0.22, Math.max(0, potential - overall) * 0.015) : 1

  if (league === 'kr_k_league_1') {
    if (isAcademy || overall < 55) {
      const subT = Math.min(1, Math.max(0, (overall - 36) / 19))
      const raw = (300_000_000 + subT * 1_100_000_000) * potBonus * foreignMult
      const clamped = Math.min(2_200_000_000, Math.max(250_000_000, raw))
      return Math.round(clamped / 50_000_000) * 50_000_000
    }
    const t = Math.min(1.25, Math.max(0, (overall - 56) / 17))
    const base = 1_100_000_000 + Math.pow(t, 1.85) * 24_000_000_000
    const raw = base * ageFactor * potBonus * foreignMult
    const clamped = Math.min(50_000_000_000, Math.max(600_000_000, raw))
    const step = clamped >= 10_000_000_000 ? 500_000_000 : clamped >= 2_000_000_000 ? 250_000_000 : 100_000_000
    return Math.round(clamped / step) * step
  }

  if (league === 'kr_k_league_2') {
    if (isAcademy || overall < 52) {
      const subT = Math.min(1, Math.max(0, (overall - 34) / 18))
      const raw = (180_000_000 + subT * 750_000_000) * potBonus * foreignMult
      return Math.max(150_000_000, Math.round(raw / 25_000_000) * 25_000_000)
    }
    const t = Math.min(1.2, Math.max(0, (overall - 52) / 15))
    const base = 650_000_000 + Math.pow(t, 1.85) * 10_500_000_000
    const raw = base * ageFactor * potBonus * foreignMult
    const clamped = Math.min(22_000_000_000, Math.max(350_000_000, raw))
    const step = clamped >= 5_000_000_000 ? 250_000_000 : 100_000_000
    return Math.round(clamped / step) * step
  }

  if (league === 'kr_k3_league') {
    if (isAcademy || overall < 47) {
      const subT = Math.min(1, Math.max(0, (overall - 32) / 15))
      const raw = (150_000_000 + subT * 450_000_000) * potBonus * foreignMult
      return Math.max(150_000_000, Math.round(raw / 25_000_000) * 25_000_000)
    }
    const t = Math.min(1.2, Math.max(0, (overall - 47) / 13))
    const base = 300_000_000 + Math.pow(t, 1.85) * 3_500_000_000
    const raw = base * ageFactor * potBonus * foreignMult
    const clamped = Math.min(6_500_000_000, Math.max(250_000_000, raw))
    const step = clamped >= 2_000_000_000 ? 100_000_000 : 25_000_000
    return Math.round(clamped / step) * step
  }

  // kr_k4_league (Semi-Pro / Tim B)
  if (isAcademy || overall < 43) {
    const subT = Math.min(1, Math.max(0, (overall - 30) / 13))
    const raw = (150_000_000 + subT * 350_000_000) * potBonus * foreignMult
    return Math.max(150_000_000, Math.round(raw / 25_000_000) * 25_000_000)
  }
  const t = Math.min(1.2, Math.max(0, (overall - 43) / 13))
  const base = 280_000_000 + Math.pow(t, 1.75) * 1_100_000_000
  const raw = base * ageFactor * potBonus * foreignMult
  const clamped = Math.min(2_500_000_000, Math.max(250_000_000, raw))
  const step = clamped >= 1_000_000_000 ? 50_000_000 : 25_000_000
  return Math.round(clamped / step) * step
}

export type EuropeLeagueTier =
  | 'en_premier_league'
  | 'en_championship'
  | 'en_league_one'
  | 'en_league_two'
  | 'en_national_league'
  | 'en_national_league_north'
  | 'en_national_league_south'
  | 'en_premier_league_2'
  | 'es_laliga'
  | 'es_laliga2'
  | 'es_primera_fed_g1'
  | 'es_primera_fed_g2'
  | 'it_serie_a'
  | 'it_serie_b'
  | 'it_serie_c_a'
  | 'it_serie_c_b'
  | 'it_serie_c_c'
  | 'it_primavera_1'
  | 'de_bundesliga'
  | 'de_2_bundesliga'
  | 'de_3_liga'
  | 'de_u19_nachwuchsliga'
  | 'fr_ligue_1'
  | 'fr_ligue_2'
  | 'fr_ligue_3'
  | 'fr_national_1'
  | 'fr_national_u19'
  | 'nl_eredivisie'
  | 'nl_eerste_divisie'
  | 'nl_tweede_divisie'
  | 'nl_o21'

export function isEuropeanLeague(league?: LeagueTier | null): league is EuropeLeagueTier {
  if (!league) return false
  return (
    league.startsWith('en_') ||
    league.startsWith('es_') ||
    league.startsWith('it_') ||
    league.startsWith('de_') ||
    league.startsWith('fr_') ||
    league.startsWith('nl_')
  )
}

function getEuropeLeagueScale(league: EuropeLeagueTier): number {
  if (league === 'en_premier_league') return 1.1
  if (league === 'es_laliga') return 1.03
  if (league === 'it_serie_a' || league === 'de_bundesliga') return 1.0
  if (league === 'fr_ligue_1') return 0.96
  if (league === 'nl_eredivisie') return 0.88
  if (league === 'en_championship') return 0.82
  if (league === 'es_laliga2' || league === 'it_serie_b' || league === 'de_2_bundesliga') return 0.75
  if (league === 'fr_ligue_2') return 0.7
  if (league === 'nl_eerste_divisie') return 0.6
  if (league === 'en_league_one') return 0.62
  if (
    league === 'es_primera_fed_g1' ||
    league === 'es_primera_fed_g2' ||
    league === 'it_serie_c_a' ||
    league === 'it_serie_c_b' ||
    league === 'it_serie_c_c' ||
    league === 'de_3_liga'
  ) {
    return 0.55
  }
  if (league === 'fr_ligue_3') return 0.52
  if (league === 'nl_tweede_divisie' || league === 'nl_o21') return 0.44
  if (league === 'en_league_two') return 0.48
  if (league === 'en_national_league') return 0.38
  if (league === 'fr_national_1') return 0.36
  if (league === 'en_national_league_north' || league === 'en_national_league_south') return 0.3
  return 0.65
}

export function computeEuropeAnchorValue(
  overall: number,
  potential: number,
  age: number,
  league: EuropeLeagueTier,
  isAcademy?: boolean
): number {
  if (league === 'en_premier_league_2') {
    const ovr = Math.min(67, Math.max(45, overall))
    const potBoost = Math.min(0.25, Math.max(0, (potential - ovr) * 0.012))
    let val: number
    if (ovr <= 55) {
      const t = (ovr - 45) / 10
      val = Math.min(1_500_000_000, Math.max(300_000_000, (300_000_000 + t * 1_100_000_000) * (1 + potBoost * 0.35)))
    } else if (ovr <= 61) {
      const t = (ovr - 56) / 5
      val = Math.min(5_000_000_000, Math.max(1_500_000_000, (1_600_000_000 + t * 3_100_000_000) * (1 + potBoost * 0.4)))
    } else if (ovr <= 64) {
      const t = (ovr - 62) / 2
      val = Math.min(12_000_000_000, Math.max(5_000_000_000, (5_200_000_000 + t * 6_000_000_000) * (1 + potBoost * 0.45)))
    } else {
      const t = (ovr - 65) / 2
      val = Math.min(25_000_000_000, Math.max(12_000_000_000, (12_500_000_000 + t * 11_000_000_000) * (1 + potBoost * 0.5)))
    }
    return Math.round(val / 100_000_000) * 100_000_000
  }

  if (league === 'it_primavera_1' || league === 'de_u19_nachwuchsliga' || league === 'fr_national_u19') {
    const ovr = Math.min(62, Math.max(38, overall))
    const t = (ovr - 38) / 20
    const base = 400_000_000 + Math.pow(t, 1.45) * 4_600_000_000
    const potBoost = potential >= 75 ? 1 + Math.min(0.85, (potential - 74) * 0.065) : 1
    const raw = base * potBoost * (age <= 17 ? 1.08 : 1.0)
    const clamped = Math.min(14_000_000_000, Math.max(350_000_000, raw))
    const step = clamped >= 2_000_000_000 ? 100_000_000 : 50_000_000
    return Math.round(clamped / step) * step
  }

  const leagueMult = getEuropeLeagueScale(league)
  const ageFactor =
    age <= 21 ? 1.22 : age <= 23 ? 1.16 : age <= 27 ? 1.08 : age <= 29 ? 0.95 : age <= 31 ? 0.72 : 0.48
  const potBonus =
    age <= 23
      ? 1 + Math.min(0.24, Math.max(0, potential - overall) * (leagueMult >= 1.0 ? 0.016 : 0.012))
      : 1

  let base: number
  if (isAcademy || overall < 68) {
    const ovr = Math.min(67, Math.max(40, overall))
    const t = (ovr - 40) / 27
    base = 1_200_000_000 + Math.pow(t, 1.85) * 9_500_000_000
  } else if (overall <= 71) {
    const t = (overall - 68) / 3
    base = 11_000_000_000 + t * 18_000_000_000
  } else if (overall <= 75) {
    const t = (overall - 72) / 3
    base = 32_000_000_000 + t * 46_000_000_000
  } else if (overall <= 79) {
    const t = (overall - 76) / 3
    base = 85_000_000_000 + t * 120_000_000_000
  } else if (overall <= 82) {
    const t = (overall - 80) / 2
    base = 220_000_000_000 + t * 210_000_000_000
  } else if (overall <= 85) {
    const t = (overall - 83) / 2
    base = 460_000_000_000 + t * 340_000_000_000
  } else {
    const t = Math.min(1.4, (overall - 86) / 6)
    base = 920_000_000_000 + Math.pow(t, 1.15) * 950_000_000_000
  }

  let raw = base * leagueMult * ageFactor * potBonus

  // Hard safety caps per OVR bracket (prevent OVR < 83 from ever reaching Rp 1 T)
  if (overall < 68) {
    const devMax = potential >= 82 && age <= 20 ? 22_000_000_000 : 18_000_000_000
    raw = Math.min(devMax, Math.max(400_000_000, raw))
  } else if (overall <= 71) {
    raw = Math.min(45_000_000_000, Math.max(8_000_000_000, raw))
  } else if (overall <= 75) {
    raw = Math.min(120_000_000_000, Math.max(25_000_000_000, raw))
  } else if (overall <= 79) {
    raw = Math.min(300_000_000_000, Math.max(60_000_000_000, raw))
  } else if (overall <= 82) {
    const isExtremeWonderkid = overall >= 81 && age <= 19 && potential >= 92
    const maxCap = isExtremeWonderkid ? 850_000_000_000 : 650_000_000_000
    raw = Math.min(maxCap, Math.max(160_000_000_000, raw))
  } else if (overall <= 85) {
    const isExtraordinary = (age <= 23 && potential >= 90) || (overall === 85 && age <= 26 && leagueMult >= 1.0)
    const maxCap = isExtraordinary ? 1_050_000_000_000 : 950_000_000_000
    raw = Math.min(maxCap, Math.max(320_000_000_000, raw))
  } else {
    raw = Math.min(2_300_000_000_000, Math.max(650_000_000_000, raw))
  }

  const step =
    raw >= 1_000_000_000_000
      ? 25_000_000_000
      : raw >= 100_000_000_000
        ? 5_000_000_000
        : raw >= 10_000_000_000
          ? 1_000_000_000
          : 250_000_000
  return Math.max(400_000_000, Math.round(raw / step) * step)
}

export function calculateWeeklyWageFromMarketValue(
  marketValueIdr: number,
  opts?: {
    age?: number
    clubReputation?: number
    isReserveTeam?: boolean
    isFreeAgentLateWindow?: boolean
    withJitter?: boolean
  }
): number {
  const base = Math.max(0, marketValueIdr) / 2000
  const age = opts?.age ?? 25
  const rep = opts?.clubReputation ?? 68
  const ageMult = age <= 21 ? 0.92 : age <= 23 ? 0.98 : age <= 28 ? 1.05 : age <= 31 ? 0.98 : 0.90
  const repMult = rep >= 80 ? 1.06 : rep <= 60 ? 0.94 : 1.0
  const lateMult = opts?.isFreeAgentLateWindow ? 0.78 : 1.0
  const jitter = opts?.withJitter === false ? 1.0 : 0.92 + Math.random() * 0.16
  const raw = base * ageMult * repMult * lateMult * jitter
  const minFloor = opts?.isReserveTeam ? 500_000 : 1_500_000
  const step = raw >= 50_000_000 ? 1_000_000 : raw >= 10_000_000 ? 500_000 : 250_000
  return Math.max(minFloor, Math.round(raw / step) * step)
}

function computeLeagueAnchorValue(p: Player, league?: LeagueTier | null): number {
  if (
    league === 'jp_j1_league' ||
    league === 'jp_j2_league' ||
    league === 'jp_j3_league' ||
    league === 'jp_jfl' ||
    league === 'jp_prince_takamado_u18'
  ) {
    return computeJapanAnchorValue(p, league)
  }
  if (
    league === 'kr_k_league_1' ||
    league === 'kr_k_league_2' ||
    league === 'kr_k3_league' ||
    league === 'kr_k4_league'
  ) {
    return computeKoreaAnchorValue(p, league)
  }
  if (league === 'id_epa_one_u20') {
    const ovr = Math.min(49, Math.max(32, p.overall))
    if (ovr <= 39) return 15_000_000 + ((ovr - 32) / 7) * 32_000_000
    if (ovr <= 44) return 52_000_000 + ((ovr - 40) / 4) * 60_000_000
    if (ovr <= 47) return 125_000_000 + ((ovr - 45) / 2) * 85_000_000
    return 230_000_000 + (ovr - 48) * 105_000_000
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
    return computeSouthAmericaAnchorValue(p.overall, p.potential, p.age, p.isAcademy, league)
  }
  if (isEuropeanLeague(league)) {
    return computeEuropeAnchorValue(p.overall, p.potential, p.age, league, p.isAcademy)
  }
  const baseFactor =
    league === 'super_league'
      ? 1.15
      : league === 'championship'
        ? 0.72
        : league === 'liga_nusantara'
          ? 0.42
          : 0.42
  const ratingCurve = Math.pow(Math.max(1, p.overall - 42), 2.35) * 1_650_000
  const ageMult =
    p.age <= 21 ? 1.25 : p.age <= 26 ? 1.18 : p.age <= 29 ? 1.0 : p.age <= 32 ? 0.78 : 0.52
  const potBonus = p.age <= 23 ? 1 + Math.max(0, p.potential - p.overall) * 0.015 : 1
  const minVal =
    league === 'liga_nusantara'
      ? 50_000_000
      : league === 'championship'
        ? 100_000_000
        : 150_000_000
  return Math.max(minVal, ratingCurve * baseFactor * ageMult * potBonus)
}

function roundMarketValue(raw: number): number {
  const step =
    raw >= 1_000_000_000_000
      ? 25_000_000_000
      : raw >= 100_000_000_000
        ? 5_000_000_000
        : raw >= 1_000_000_000
          ? 1_000_000_000
          : 1_000_000
  return Math.max(1_000_000, Math.round(raw / step) * step)
}

function computePerformanceMultiplier(
  p: Player,
  isSeasonEnd: boolean,
  seasonYear?: number,
  skipLowAppsPenalty = false
): number {
  let multiplier = 1.0
  const apps = p.stats.appearances
  const avgRating = apps > 0 ? p.stats.ratingSum / apps : 6.5
  const regularMinApps = isSeasonEnd ? 10 : 3

  // Performance & playing time (primary driver regardless of club table position)
  if (apps >= regularMinApps) {
    if (avgRating >= 7.4) multiplier += 0.12
    else if (avgRating >= 7.0) multiplier += 0.075
    else if (avgRating >= 6.75) multiplier += 0.035
    else if (avgRating < 6.35) multiplier -= 0.07
  } else if (apps >= 3) {
    if (avgRating >= 7.2) multiplier += 0.05
    else if (avgRating < 6.25) multiplier -= 0.06
  } else if (!skipLowAppsPenalty && p.clubId && !p.isAcademy && !p.injury && p.injuredWeeks === 0) {
    multiplier -= isSeasonEnd ? 0.055 : 0.02
  }

  // Goals, assists & GK clean sheets
  if (p.stats.goals >= 12) multiplier += 0.08
  else if (p.stats.goals >= 6) multiplier += 0.045
  else if (p.stats.goals >= 3) multiplier += 0.02
  if (p.stats.assists >= 8) multiplier += 0.06
  else if (p.stats.assists >= 4) multiplier += 0.03
  if (p.position === 'GK' && p.stats.cleanSheets >= 8) multiplier += 0.06
  else if (p.position === 'GK' && p.stats.cleanSheets >= 4) multiplier += 0.03

  // Cup giant-killing & International call-ups
  if (p.stats.cupGiantKillings > 0) {
    multiplier += 0.04 * Math.min(3, p.stats.cupGiantKillings)
  }
  if (p.stats.cupGoals >= 3) {
    multiplier += 0.025
  }
  if (p.seasonBreakdown?.international?.apps > 0) {
    multiplier += 0.035
  }

  // Attribute growth or decline since baseline
  if (p.baselineAttributes) {
    let netGrowth = 0
    for (const [k, val] of Object.entries(p.attributes)) {
      netGrowth += val - (p.baselineAttributes[k] ?? val)
    }
    if (netGrowth > 0) {
      multiplier += Math.min(0.1, netGrowth * 0.015)
    } else if (netGrowth < 0) {
      multiplier -= Math.min(0.08, Math.abs(netGrowth) * 0.012)
    }
  }

  // Age & potential curve (performing veterans decline more gently)
  const performingWell = apps >= 15 && avgRating >= 7.0
  if (p.age <= 22 && (p.potential >= p.overall + 3 || (apps >= 5 && avgRating >= 6.8))) {
    multiplier += 0.06
  } else if (p.age >= 32) {
    const baseDrop = isSeasonEnd ? 0.07 : 0.02
    multiplier -= performingWell ? baseDrop * 0.5 : baseDrop
  } else if (p.age >= 30) {
    const baseDrop = isSeasonEnd ? 0.035 : 0.01
    multiplier -= performingWell ? baseDrop * 0.5 : baseDrop
  }

  // Remaining contract factor
  if (p.clubId && seasonYear && p.contractEndYear <= seasonYear + 1) {
    multiplier -= 0.03
  }

  // Injury penalty
  if (p.injury) {
    if (p.injury.severity === 'Berat') multiplier -= 0.06
    else if (p.injury.severity === 'Sedang') multiplier -= 0.03
  } else if (p.injuredWeeks > 0) {
    multiplier -= 0.02
  }

  return multiplier
}

export function recalculateSinglePlayerMarketValue(
  p: Player,
  club: Club | null | undefined,
  currentDate: string,
  periodLabel: string
): boolean {
  const prev = p.marketValueIdr
  const anchor = computeLeagueAnchorValue(p, club?.league ?? null)
  const blended = prev * 0.65 + anchor * 0.35
  let newVal = roundMarketValue(blended)
  if (club?.league === 'jp_prince_takamado_u18' && p.squadStatus !== 'Talenta Muda') {
    newVal = Math.min(12_000_000_000, Math.max(300_000_000, Math.round(blended / 25_000_000) * 25_000_000))
  } else if (club?.league === 'id_epa_one_u20' && p.squadStatus !== 'Talenta Muda') {
    newVal = Math.min(350_000_000, Math.max(15_000_000, Math.round(blended / 5_000_000) * 5_000_000))
  } else if (club?.league === 'en_premier_league_2' && p.squadStatus !== 'Tim U21') {
    newVal = Math.min(25_000_000_000, Math.max(300_000_000, newVal))
  } else if (isEuropeanLeague(club?.league) && p.overall < 83) {
    newVal = Math.min(850_000_000_000, newVal)
  }
  if (newVal === prev) return false

  p.previousMarketValueIdr = prev
  p.marketValueIdr = newVal
  p.marketValueHistory.push({
    date: currentDate,
    periodLabel,
    valueIdr: newVal,
    clubName: club?.name ?? 'Free Agent',
    age: p.age,
  })
  if (p.marketValueHistory.length > 16) {
    p.marketValueHistory.shift()
  }
  p.releaseClauseIdr = Math.max(100_000_000, Math.round((newVal * 1.45) / 25_000_000) * 25_000_000)
  return true
}

/**
 * Updates Dynamic Market Value (Transfermarkt style) during Transfer Windows
 * (opening, mid-season, and end-of-season / promotion-relegation) for ALL clubs including the user's squad & academy.
 */
export function updateDynamicMarketValues(
  players: Player[],
  clubs: Club[],
  currentDate: string,
  isSeasonEnd = false,
  periodLabel?: string,
  seasonYear?: number
): { updatedCount: number; biggestGainer: Player | null; biggestDropper: Player | null } {
  const clubMap = new Map(clubs.map((c) => [c.id, c]))
  let updatedCount = 0
  let biggestGainer: Player | null = null
  let biggestGainPct = 0
  let biggestDropper: Player | null = null
  let biggestDropPct = 0

  const skipLowAppsPenalty = Boolean(periodLabel?.startsWith('Awal Musim'))
  const minRatio = isSeasonEnd ? 0.78 : 0.85
  const maxRatio = isSeasonEnd ? 1.28 : 1.2

  for (const p of players) {
    const prev = p.marketValueIdr
    const club = p.clubId ? clubMap.get(p.clubId) : null
    const perfMult = computePerformanceMultiplier(p, isSeasonEnd, seasonYear, skipLowAppsPenalty)
    const anchor = computeLeagueAnchorValue(p, club?.league ?? null)

    // Blend current market value with Competition-weighted anchor & clamp per-period swing
    const blended = prev * 0.78 + anchor * 0.22
    const unclamped = blended * perfMult
    const rawNew = prev > 0 ? Math.min(prev * maxRatio, Math.max(prev * minRatio, unclamped)) : unclamped
    let newVal = roundMarketValue(rawNew)

    // Avoid stagnant 0% when performance/age/league clearly shifted
    if (newVal === prev && Math.abs(perfMult - 1) >= 0.02) {
      const step = prev >= 150_000_000 ? 5_000_000 : 1_000_000
      newVal = Math.max(50_000_000, prev + (perfMult > 1 ? step : -step))
    }

    if (club?.league === 'jp_prince_takamado_u18' && p.squadStatus !== 'Talenta Muda') {
      newVal = Math.min(12_000_000_000, Math.max(300_000_000, Math.round(rawNew / 25_000_000) * 25_000_000))
    } else if (club?.league === 'id_epa_one_u20' && p.squadStatus !== 'Talenta Muda') {
      newVal = Math.min(350_000_000, Math.max(15_000_000, Math.round(rawNew / 5_000_000) * 5_000_000))
    } else if (club?.league === 'en_premier_league_2' && p.squadStatus !== 'Tim U21') {
      newVal = Math.min(25_000_000_000, Math.max(300_000_000, newVal))
    } else if (isEuropeanLeague(club?.league) && p.overall < 83) {
      newVal = Math.min(850_000_000_000, newVal)
    }

    if (newVal !== prev) {
      p.previousMarketValueIdr = prev
      p.marketValueIdr = newVal
      p.marketValueHistory.push({
        date: currentDate,
        periodLabel: periodLabel ?? (isSeasonEnd ? 'Akhir Musim' : 'Bursa Transfer'),
        valueIdr: newVal,
        clubName: club?.name ?? 'Free Agent',
        age: p.age,
      })
      if (p.marketValueHistory.length > 16) {
        p.marketValueHistory.shift()
      }
      p.releaseClauseIdr = Math.max(100_000_000, Math.round((newVal * 1.45) / 25_000_000) * 25_000_000)
      updatedCount += 1

      const pct = (newVal - prev) / prev
      if (pct > biggestGainPct) {
        biggestGainPct = pct
        biggestGainer = p
      }
      if (pct < biggestDropPct) {
        biggestDropPct = pct
        biggestDropper = p
      }
    }
  }

  return { updatedCount, biggestGainer, biggestDropper }
}
