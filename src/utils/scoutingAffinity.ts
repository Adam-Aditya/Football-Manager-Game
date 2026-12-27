import type { Club, Player } from '../types/game'

const TOP5_EUROPE = new Set(['England', 'Spain', 'Germany', 'Italy', 'France'])
const STEPPING_STONE_EU = new Set(['Netherlands', 'Portugal', 'Belgium', 'Austria', 'Switzerland'])
const NORDIC = new Set(['Denmark', 'Sweden', 'Norway', 'Finland', 'Iceland'])
const EASTERN_EU_BALKAN = new Set([
  'Poland',
  'Czech Republic',
  'Croatia',
  'Serbia',
  'Slovenia',
  'Bosnia and Herzegovina',
  'Montenegro',
  'Slovakia',
  'Hungary',
  'Romania',
  'Bulgaria',
  'Ukraine',
])
const LATAM_SPANISH = new Set([
  'Argentina',
  'Uruguay',
  'Colombia',
  'Paraguay',
  'Chile',
  'Ecuador',
  'Peru',
  'Venezuela',
  'Bolivia',
  'Mexico',
])
const NORTH_AFRICA_ME = new Set(['Morocco', 'Egypt', 'Algeria', 'Tunisia', 'Mauritania', 'Libya'])
const SUB_SAHARAN_AFRICA = new Set([
  'Senegal',
  'Ivory Coast',
  'Mali',
  'Cameroon',
  'Nigeria',
  'Ghana',
  'Guinea',
  'Burkina Faso',
  'DR Congo',
  'South Africa',
])
const ASEAN = new Set(['Indonesia', 'Thailand', 'Vietnam', 'Malaysia', 'Philippines', 'Singapore', 'Myanmar'])

function hasNat(p: Pick<Player, 'nationality' | 'secondaryNationality' | 'secondNationality'>, set: Set<string>): boolean {
  if (set.has(p.nationality)) return true
  const s = p.secondaryNationality ?? p.secondNationality
  return Boolean(s && set.has(s))
}

function isNat(p: Pick<Player, 'nationality' | 'secondaryNationality' | 'secondNationality'>, nat: string): boolean {
  if (p.nationality === nat) return true
  const s = p.secondaryNationality ?? p.secondNationality
  return s === nat
}

/**
 * Returns a weighted scouting affinity multiplier (>= 0.45, up to ~3.4)
 * reflecting real-world geographic, linguistic, and economic recruitment patterns.
 * Never returns 0 so ~20-35% of transfers remain open to any market when value/need dictates.
 */
export function getClubScoutingAffinity(
  buyer: Pick<Club, 'league' | 'reputation'>,
  player: Pick<Player, 'nationality' | 'secondaryNationality' | 'secondNationality' | 'age' | 'overall' | 'potential'>,
  sellerClub?: Pick<Club, 'league'> | null
): number {
  const lg = buyer.league
  const sellerLg = sellerClub?.league ?? ''
  let w = 1.0

  // 1. Premier League / England
  if (lg.startsWith('en_')) {
    if (isNat(player, 'England') || sellerLg.startsWith('en_')) w *= 1.9
    else if (isNat(player, 'Germany') || isNat(player, 'France') || TOP5_EUROPE.has(player.nationality)) w *= 2.4
    else if (hasNat(player, STEPPING_STONE_EU)) w *= 2.2
    else if (isNat(player, 'Brazil') || isNat(player, 'Argentina')) w *= 2.0
    else if (isNat(player, 'Japan') || isNat(player, 'South Korea') || hasNat(player, SUB_SAHARAN_AFRICA)) w *= 1.75
    return w
  }

  // 2. LaLiga / Spain
  if (lg.startsWith('es_')) {
    if (isNat(player, 'Spain') || sellerLg.startsWith('es_')) w *= 2.0
    else if (hasNat(player, LATAM_SPANISH) || isNat(player, 'Brazil')) w *= 2.6
    else if (isNat(player, 'Portugal') || isNat(player, 'France')) w *= 2.1
    else if (isNat(player, 'Morocco') || hasNat(player, SUB_SAHARAN_AFRICA)) w *= 1.85
    return w
  }

  // 3. Bundesliga / Germany
  if (lg.startsWith('de_')) {
    if (isNat(player, 'Germany') || sellerLg.startsWith('de_')) w *= 2.0
    else if (isNat(player, 'France')) w *= 2.5
    else if (isNat(player, 'Austria') || isNat(player, 'Switzerland') || isNat(player, 'Netherlands') || hasNat(player, NORDIC)) w *= 2.35
    else if (hasNat(player, EASTERN_EU_BALKAN)) w *= 2.1
    else if (isNat(player, 'Japan') || isNat(player, 'South Korea')) w *= 2.05
    if (player.age <= 23 && player.potential - player.overall >= 6) w *= 1.35
    return w
  }

  // 4. Serie A / Italy
  if (lg.startsWith('it_')) {
    if (isNat(player, 'Italy') || sellerLg.startsWith('it_')) w *= 2.0
    else if (isNat(player, 'Argentina') || isNat(player, 'Brazil') || isNat(player, 'Uruguay')) w *= 2.5
    else if (hasNat(player, EASTERN_EU_BALKAN)) w *= 2.25
    else if (isNat(player, 'France') || isNat(player, 'Netherlands') || isNat(player, 'Belgium')) w *= 2.0
    return w
  }

  // 5. J.League / Japan
  if (lg.startsWith('jp_')) {
    if (isNat(player, 'Japan') || sellerLg.startsWith('jp_')) w *= 2.1
    else if (isNat(player, 'Brazil')) w *= 3.0
    else if (isNat(player, 'South Korea')) w *= 2.4
    else if (isNat(player, 'Australia') || hasNat(player, ASEAN)) w *= 2.0
    else if ((isNat(player, 'Germany') || isNat(player, 'Spain') || isNat(player, 'Croatia')) && player.age >= 28) w *= 1.9
    return w
  }

  // 6. Saudi Pro League / Saudi Arabia
  if (lg.startsWith('sa_')) {
    if (isNat(player, 'Saudi Arabia') || sellerLg.startsWith('sa_')) w *= 1.9
    else if (buyer.reputation >= 76 && (TOP5_EUROPE.has(player.nationality) || isNat(player, 'Portugal'))) w *= 2.8
    else if (isNat(player, 'Brazil') || isNat(player, 'Argentina')) w *= 2.35
    else if (hasNat(player, NORTH_AFRICA_ME)) w *= 2.3
    else if (hasNat(player, SUB_SAHARAN_AFRICA)) w *= 2.0
    return w
  }

  // 7. Botola Pro Inwi / Morocco
  if (lg.startsWith('ma_')) {
    if (isNat(player, 'Morocco')) {
      w *= sellerLg && !sellerLg.startsWith('ma_') ? 2.6 : 2.1 // diaspora / local
    } else if (hasNat(player, SUB_SAHARAN_AFRICA)) w *= 2.7
    else if (hasNat(player, NORTH_AFRICA_ME)) w *= 2.2
    else if (isNat(player, 'France') || isNat(player, 'Netherlands') || isNat(player, 'Belgium') || isNat(player, 'Spain')) w *= 1.75
    return w
  }

  // 8. Super League / Indonesia
  if (lg === 'super_league' || lg === 'championship' || lg === 'liga_nusantara') {
    if (isNat(player, 'Indonesia')) w *= 2.2
    else if (isNat(player, 'Brazil')) w *= 2.9
    else if (isNat(player, 'Argentina') || isNat(player, 'Colombia') || isNat(player, 'Chile')) w *= 2.2
    else if (isNat(player, 'Serbia') || isNat(player, 'Croatia') || isNat(player, 'Montenegro')) w *= 2.15
    else if (isNat(player, 'Netherlands') || isNat(player, 'Portugal') || isNat(player, 'Spain')) w *= 2.0
    else if (isNat(player, 'Japan') || isNat(player, 'South Korea') || hasNat(player, ASEAN)) w *= 1.95
    return w
  }

  // 9. Brasileirão / Brazil
  if (lg.startsWith('br_')) {
    if (isNat(player, 'Brazil')) {
      w *= sellerLg && !sellerLg.startsWith('br_') ? 2.6 : 2.2 // repatriation + domestic
    } else if (hasNat(player, LATAM_SPANISH)) w *= 2.5
    else if (isNat(player, 'Portugal')) w *= 1.75
    else if (TOP5_EUROPE.has(player.nationality)) w *= 0.6
    return w
  }

  // 10. Liga Profesional / Argentina
  if (lg.startsWith('ar_')) {
    if (isNat(player, 'Argentina')) {
      w *= sellerLg && !sellerLg.startsWith('ar_') ? 2.7 : 2.3 // repatriation + Primera Nacional / domestic
    } else if (isNat(player, 'Uruguay') || isNat(player, 'Paraguay') || isNat(player, 'Colombia') || isNat(player, 'Chile') || isNat(player, 'Ecuador') || isNat(player, 'Peru')) {
      w *= 2.6
    } else if (isNat(player, 'Brazil')) w *= 1.65
    else if (TOP5_EUROPE.has(player.nationality)) w *= 0.45 // rarely buys expensive European seniors
    return w
  }

  return w
}
