import type { CurrencyCode, LeagueTier, PositionCode } from '../types/game'
import { FIFA_COUNTRIES } from '../data/fifaCountries'

const EUR_RATE = 17_000 // 1 EUR = Rp 17.000

function compactNumber(value: number): string {
  const rounded = Math.round(value * 10) / 10
  return String(rounded).replace('.', ',').replace(/,0$/, '')
}

export function formatCompactCurrency(amountIdr: number, currency: CurrencyCode = 'IDR'): string {
  const sign = amountIdr < 0 ? '-' : ''
  const absolute = Math.abs(amountIdr)
  if (currency === 'EUR') {
    const eur = absolute / EUR_RATE
    if (eur >= 1_000_000) return `${sign}€${compactNumber(eur / 1_000_000)}M`
    if (eur >= 1_000) return `${sign}€${compactNumber(eur / 1_000)}K`
    return `${sign}€${Math.round(eur)}`
  }
  if (absolute >= 1_000_000_000_000) return `${sign}Rp ${compactNumber(absolute / 1_000_000_000_000)} T`
  if (absolute >= 1_000_000_000) return `${sign}Rp ${compactNumber(absolute / 1_000_000_000)} M`
  if (absolute >= 1_000_000) return `${sign}Rp ${compactNumber(absolute / 1_000_000)} Jt`
  if (absolute >= 1_000) return `${sign}Rp ${compactNumber(absolute / 1_000)} Rb`
  return `${sign}Rp ${Math.round(absolute)}`
}

export function formatMoney(amountIdr: number, currency: CurrencyCode = 'IDR', compact = true): string {
  if (compact) return formatCompactCurrency(amountIdr, currency)
  if (currency === 'EUR') return `€${Math.round(amountIdr / EUR_RATE).toLocaleString('en-US')}`
  return `Rp ${Math.round(amountIdr).toLocaleString('id-ID')}`
}

export function getAttrColorClass(val: number): string {
  if (val >= 80) return 'text-emerald-300 bg-emerald-500/20 border-emerald-500/40'
  if (val >= 60) return 'text-sky-200 bg-sky-500/15 border-sky-500/40'
  if (val >= 40) return 'text-amber-300 bg-amber-500/15 border-amber-500/40'
  return 'text-rose-400 bg-rose-500/20 border-rose-500/40'
}

const COUNTRY_FLAG_CODES: Record<string, string> = {
  indonesia: 'id',
  id: 'id',
  idn: 'id',
  england: 'gb-eng',
  inggris: 'gb-eng',
  'gb-eng': 'gb-eng',
  scotland: 'gb-sct',
  skotlandia: 'gb-sct',
  'gb-sct': 'gb-sct',
  wales: 'gb-wls',
  'gb-wls': 'gb-wls',
  'northern ireland': 'gb-nir',
  'irlandia utara': 'gb-nir',
  'gb-nir': 'gb-nir',
  ireland: 'ie',
  irlandia: 'ie',
  'united kingdom': 'gb',
  uk: 'gb',
  brazil: 'br',
  brasil: 'br',
  argentina: 'ar',
  portugal: 'pt',
  spain: 'es',
  spanyol: 'es',
  france: 'fr',
  prancis: 'fr',
  germany: 'de',
  jerman: 'de',
  italy: 'it',
  italia: 'it',
  netherlands: 'nl',
  belanda: 'nl',
  belgium: 'be',
  belgia: 'be',
  japan: 'jp',
  jepang: 'jp',
  'south korea': 'kr',
  'korea selatan': 'kr',
  australia: 'au',
  nigeria: 'ng',
  ghana: 'gh',
  cameroon: 'cm',
  kamerun: 'cm',
  senegal: 'sn',
  'ivory coast': 'ci',
  'pantai gading': 'ci',
  "cote d'ivoire": 'ci',
  egypt: 'eg',
  mesir: 'eg',
  morocco: 'ma',
  maroko: 'ma',
  'united states': 'us',
  usa: 'us',
  'amerika serikat': 'us',
  mexico: 'mx',
  meksiko: 'mx',
  colombia: 'co',
  kolombia: 'co',
  uruguay: 'uy',
  croatia: 'hr',
  kroasia: 'hr',
  denmark: 'dk',
  norway: 'no',
  norwegia: 'no',
  sweden: 'se',
  swedia: 'se',
  switzerland: 'ch',
  swiss: 'ch',
  poland: 'pl',
  polandia: 'pl',
  austria: 'at',
  turkey: 'tr',
  turki: 'tr',
  serbia: 'rs',
  'czech republic': 'cz',
  ceko: 'cz',
  montenegro: 'me',
  slovenia: 'si',
  philippines: 'ph',
  filipina: 'ph',
  thailand: 'th',
  vietnam: 'vn',
  malaysia: 'my',
  singapore: 'sg',
  singapura: 'sg',
  cambodia: 'kh',
  kamboja: 'kh',
  palestine: 'ps',
  palestina: 'ps',
  burundi: 'bi',
  'cape verde': 'cv',
  chad: 'td',
  mali: 'ml',
  chile: 'cl',
  chili: 'cl',
  iran: 'ir',
  'saudi arabia': 'sa',
  'arab saudi': 'sa',
  ksa: 'sa',
  qatar: 'qa',
  uzbekistan: 'uz',
  china: 'cn',
  tiongkok: 'cn',
  algeria: 'dz',
  aljazair: 'dz',
  mauritania: 'mr',
  tunisia: 'tn',
  'dr congo': 'cd',
  'congo dr': 'cd',
  'democratic republic of the congo': 'cd',
  congo: 'cg',
  'south africa': 'za',
  'afrika selatan': 'za',
  'burkina faso': 'bf',
  guinea: 'gn',
  angola: 'ao',
  zambia: 'zm',
  zimbabwe: 'zw',
  gabon: 'ga',
  benin: 'bj',
  togo: 'tg',
  uganda: 'ug',
  kenya: 'ke',
  tanzania: 'tz',
  gambia: 'gm',
  'guinea-bissau': 'gw',
  'equatorial guinea': 'gq',
  libya: 'ly',
  sudan: 'sd',
  comoros: 'km',
  madagascar: 'mg',
  mozambique: 'mz',
  namibia: 'na',
  malawi: 'mw',
  rwanda: 'rw',
  niger: 'ne',
  'sierra leone': 'sl',
  liberia: 'lr',
  ethiopia: 'et',
  botswana: 'bw',
  somalia: 'so',
  czechia: 'cz',
  'republic of ireland': 'ie',
  ecuador: 'ec',
  peru: 'pe',
  venezuela: 've',
  paraguay: 'py',
  bolivia: 'bo',
  canada: 'ca',
  'costa rica': 'cr',
  panama: 'pa',
  jamaica: 'jm',
  honduras: 'hn',
  greece: 'gr',
  yunani: 'gr',
  hungary: 'hu',
  hungaria: 'hu',
  iceland: 'is',
  islandia: 'is',
  romania: 'ro',
  rumania: 'ro',
  russia: 'ru',
  rusia: 'ru',
  ukraine: 'ua',
  ukraina: 'ua',
  slovakia: 'sk',
  albania: 'al',
  georgia: 'ge',
  finland: 'fi',
  finlandia: 'fi',
  'north macedonia': 'mk',
  'bosnia and herzegovina': 'ba',
  iraq: 'iq',
  irak: 'iq',
  jordan: 'jo',
  yordania: 'jo',
  oman: 'om',
  bahrain: 'bh',
  kuwait: 'kw',
  syria: 'sy',
  lebanon: 'lb',
  'united arab emirates': 'ae',
  uae: 'ae',
  'uni emirat arab': 'ae',
  india: 'in',
  'north korea': 'kp',
  'new zealand': 'nz',
  'selandia baru': 'nz',
  'papua new guinea': 'pg',
  perancis: 'fr',
}

const FIFA_FLAG_CODES: Record<string, string> = Object.fromEntries(
  FIFA_COUNTRIES.flatMap((c) => [
    [c.name.trim().toLowerCase(), c.isoCode.trim().toLowerCase()],
    [c.fifaCode.trim().toLowerCase(), c.isoCode.trim().toLowerCase()],
  ])
)

export function getCountryFlagCode(countryNameOrCode?: string | null): string | null {
  if (!countryNameOrCode) return null
  const key = countryNameOrCode.trim().toLowerCase()
  if (COUNTRY_FLAG_CODES[key]) return COUNTRY_FLAG_CODES[key]
  if (FIFA_FLAG_CODES[key]) return FIFA_FLAG_CODES[key]
  if (/^[a-z]{2}(-[a-z]{2,3})?$/.test(key)) return key
  return null
}

export function getCountryFlag(nationality: string): string {
  const map: Record<string, string> = {
    Indonesia: '🇮🇩',
    Brazil: '🇧🇷',
    Japan: '🇯🇵',
    Netherlands: '🇳🇱',
    'South Korea': '🇰🇷',
    Philippines: '🇵🇭',
    Spain: '🇪🇸',
    'Czech Republic': '🇨🇿',
    Poland: '🇵🇱',
    Thailand: '🇹🇭',
    Cambodia: '🇰🇭',
    Montenegro: '🇲🇪',
    Mexico: '🇲🇽',
    Palestine: '🇵🇸',
    Portugal: '🇵🇹',
    Burundi: '🇧🇮',
    Argentina: '🇦🇷',
    'Cape Verde': '🇨🇻',
    Slovenia: '🇸🇮',
    Chad: '🇹🇩',
  }
  return map[nationality] ?? '🏳️'
}

export function getPositionBadgeClass(pos: PositionCode): string {
  if (pos === 'GK') return 'bg-amber-500/20 text-amber-300 border-amber-500/40'
  if (pos === 'CB' || pos === 'LB' || pos === 'RB') return 'bg-sky-500/20 text-sky-300 border-sky-500/40'
  if (pos === 'DM' || pos === 'CM' || pos === 'AM' || pos === 'WM') {
    return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
  }
  return 'bg-rose-500/20 text-rose-300 border-rose-500/40'
}

export function getLeagueLabel(league: LeagueTier): string {
  switch (league) {
    case 'super_league':
      return 'Super League (Liga 1)'
    case 'championship':
      return 'Championship (Liga 2)'
    case 'liga_nusantara':
      return 'Liga Nusantara (Liga 3)'
    case 'en_premier_league':
      return 'Premier League'
    case 'en_championship':
      return 'EFL Championship'
    case 'en_league_one':
      return 'EFL League One'
    case 'en_league_two':
      return 'EFL League Two'
    case 'en_national_league':
      return 'National League'
    case 'en_national_league_north':
      return 'National League North'
    case 'en_national_league_south':
      return 'National League South'
    case 'en_premier_league_2':
      return 'Premier League 2'
    case 'jp_j1_league':
      return 'J1 League'
    case 'jp_j2_league':
      return 'J2 League'
    case 'jp_j3_league':
      return 'J3 League'
    case 'jp_jfl':
      return 'Japan Football League (JFL)'
    case 'jp_prince_takamado_u18':
      return 'Prince Takamado U18 Premier League'
    case 'id_epa_one_u20':
      return 'EPA One U20'
    case 'es_laliga':
      return 'LaLiga'
    case 'es_laliga2':
      return 'LaLiga2'
    case 'es_primera_fed_g1':
      return 'Primera Federación - Grupo I'
    case 'es_primera_fed_g2':
      return 'Primera Federación - Grupo II'
    case 'br_serie_a':
      return 'Série A (Brasileirão)'
    case 'br_serie_b':
      return 'Série B'
    case 'br_serie_c':
      return 'Série C'
    case 'br_cbf_u20':
      return 'CBF Brasileiro U20'
    case 'it_serie_a':
      return 'Serie A'
    case 'it_serie_b':
      return 'Serie B'
    case 'it_serie_c_a':
      return 'Serie C - Girone A'
    case 'it_serie_c_b':
      return 'Serie C - Girone B'
    case 'it_serie_c_c':
      return 'Serie C - Girone C'
    case 'it_primavera_1':
      return 'Primavera 1'
    case 'de_bundesliga':
      return 'Bundesliga'
    case 'de_2_bundesliga':
      return '2. Bundesliga'
    case 'de_3_liga':
      return '3. Liga'
    case 'de_u19_nachwuchsliga':
      return 'U19 DFB-Nachwuchsliga'
    case 'fr_ligue_1':
      return 'Ligue 1'
    case 'fr_ligue_2':
      return 'Ligue 2'
    case 'fr_ligue_3':
      return 'Ligue 3'
    case 'fr_national_1':
      return 'Championnat National 1'
    case 'fr_national_u19':
      return 'Championnat National U19'
    case 'nl_eredivisie':
      return 'Eredivisie'
    case 'nl_eerste_divisie':
      return 'Eerste Divisie'
    case 'nl_tweede_divisie':
      return 'Tweede Divisie'
    case 'nl_o21':
      return 'O21 Divisie 1'
    case 'kr_k_league_1':
      return 'K League 1'
    case 'kr_k_league_2':
      return 'K League 2'
    case 'kr_k3_league':
      return 'K3 League'
    case 'kr_k4_league':
      return 'K4 League'
    case 'sa_pro_league':
      return 'Saudi Pro League'
    case 'sa_first_division':
      return 'Saudi First Division League'
    case 'ma_botola_pro':
      return 'Botola Pro Inwi'
    case 'ma_botola_2':
      return 'Botola Pro 2'
    case 'ar_liga_profesional':
      return 'Liga Profesional de Fútbol'
    case 'ar_primera_nacional':
      return 'Primera Nacional'
    case 'ar_proyeccion':
      return 'Copa LPF Proyección Clausura'
  }
}

export function formatClubStatus(status?: string | null): 'Profesional' | 'Semi-Profesional' | 'Amatir' {
  if (status === 'Profesional') return 'Profesional'
  if (status === 'Amatir') return 'Amatir'
  return 'Semi-Profesional'
}

export function formatCompetitionStatusLabel(
  status?: string | null
): 'Profesional' | 'Semi-Profesional' | 'Development' | 'Amatir' {
  const norm = (status ?? '').trim().toLowerCase()
  if (norm === 'pro' || norm === 'profesional' || norm === 'professional') return 'Profesional'
  if (norm === 'development') return 'Development'
  if (norm === 'amatir' || norm === 'amateur') return 'Amatir'
  return 'Semi-Profesional'
}

export function getClubStatusBadgeLabel(club?: {
  clubStatus?: string | null
  league?: LeagueTier | null
  parentClubId?: string
  isReserveTeam?: boolean
  isDevelopmentTeam?: boolean
} | null): 'Profesional' | 'Semi-Profesional' | 'Amatir' | 'Development' {
  if (
    club &&
    (club.isReserveTeam ||
      club.isDevelopmentTeam ||
      Boolean(club.parentClubId) ||
      club.league === 'en_premier_league_2' ||
      club.league === 'id_epa_one_u20' ||
      club.league === 'jp_prince_takamado_u18' ||
      club.league === 'br_cbf_u20' ||
      club.league === 'it_primavera_1' ||
      club.league === 'de_u19_nachwuchsliga' ||
      club.league === 'fr_national_u19' ||
      club.league === 'nl_o21' ||
      club.league === 'ar_proyeccion')
  ) {
    return 'Development'
  }
  return formatClubStatus(club?.clubStatus)
}

export function getRatingColorClass(rating: number): string {
  if (rating >= 7.8) return 'text-emerald-400 font-bold'
  if (rating >= 7.0) return 'text-sky-400 font-semibold'
  if (rating >= 6.3) return 'text-slate-200'
  return 'text-rose-400'
}
