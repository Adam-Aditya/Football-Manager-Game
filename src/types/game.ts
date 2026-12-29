export type ClubStatus = 'Profesional' | 'Semi-Pro'

export type PositionCode =
  | 'GK'
  | 'CB'
  | 'LB'
  | 'RB'
  | 'DM'
  | 'CM'
  | 'AM'
  | 'WM'
  | 'ST'
  | 'LW'
  | 'RW'

export type LeagueTier =
  | 'super_league'
  | 'championship'
  | 'liga_nusantara'
  | 'en_premier_league'
  | 'en_championship'
  | 'en_league_one'
  | 'en_league_two'
  | 'en_national_league'
  | 'en_national_league_north'
  | 'en_national_league_south'
  | 'en_premier_league_2'
  | 'jp_j1_league'
  | 'jp_j2_league'
  | 'jp_j3_league'
  | 'jp_jfl'
  | 'jp_prince_takamado_u18'
  | 'id_epa_one_u20'
  | 'es_laliga'
  | 'es_laliga2'
  | 'es_primera_fed_g1'
  | 'es_primera_fed_g2'
  | 'br_serie_a'
  | 'br_serie_b'
  | 'br_serie_c'
  | 'br_cbf_u20'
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
  | 'kr_k_league_1'
  | 'kr_k_league_2'
  | 'kr_k3_league'
  | 'kr_k4_league'
  | 'sa_pro_league'
  | 'sa_first_division'
  | 'ma_botola_pro'
  | 'ma_botola_2'
  | 'ar_liga_profesional'
  | 'ar_primera_nacional'
  | 'ar_proyeccion'

export type ChampionshipGroup = 'Barat' | 'Timur'
export type NusantaraGroup = 'Grup A' | 'Grup B' | 'Grup C'
export type TakamadoGroup = 'East' | 'West'
export type FrenchU19GroupKey = 'Grup A' | 'Grup B' | 'Grup C' | 'Grup D'

export type CurrencyCode = 'IDR' | 'EUR'

export type TacticalFormation =
  | '4-3-3'
  | '4-2-3-1'
  | '4-4-2'
  | '3-5-2'
  | '5-3-2'
  | '4-1-4-1'

export type TacticalMentality = 'Defensive' | 'Balanced' | 'Attacking' | 'Gegenpress'
export type TacticalStyle = 'Penguasaan Bola' | 'Serangan Balik' | 'Gegenpress' | 'Direct'
export type TacticalTempo = 'Lambat' | 'Normal' | 'Cepat'
export type DefensiveLine = 'Rendah' | 'Sedang' | 'Tinggi'

export type StaffRole =
  | 'Asisten Pelatih'
  | 'Pelatih Kiper'
  | 'Pelatih Fisik'
  | 'Pelatih Taktik'
  | 'Kepala Pemandu Bakat'
  | 'Fisioterapis'

export interface StaffMember {
  id: string
  name: string
  role: StaffRole
  rating: number // 1-100
  wageMonthlyIdr: number
  contractEndYear: number
  effectText: string
}

export interface SetPieceTakers {
  captainId: string | null
  penaltyId: string | null
  freeKickId: string | null
}

export interface PositionDefinition {
  code: PositionCode
  nameId: string
  category: 'GK' | 'DEF' | 'MID' | 'FWD'
  attributes: [
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
  ]
  roles: string[]
}

export interface MarketValuePoint {
  date: string
  periodLabel?: string
  valueIdr: number
  clubName?: string
  age?: number
}

export interface PlayerTransferRecord {
  id: string
  season: string
  date: string
  fromClubId: string | null
  fromClubName: string
  toClubId: string | null
  toClubName: string
  feeIdr: number
  transferType?: 'permanent' | 'loan' | 'loan_return'
}

export interface PlayerSeasonStats {
  appearances: number
  starts: number
  minutes: number
  goals: number
  assists: number
  cleanSheets: number
  yellowCards: number
  redCards: number
  ratingSum: number
  cupAppearances: number
  cupGoals: number
  cupGiantKillings: number
}

export type PreferredFoot = 'Kanan' | 'Kiri' | 'Keduanya'

export type SquadStatusType =
  | 'Pemain Kunci'
  | 'Pemain Inti'
  | 'Rotasi'
  | 'Pemain Cadangan'
  | 'Talenta Muda'
  | 'Tim U21'
  | 'Pemain Skuad Utama'
  | 'Kontrak Profesional'
  | 'Kontrak Akademi'
  | 'Belum Dikontrak'

export interface PlayerThought {
  positive: boolean
  text: string
}

export interface PlayerPersonalInfo {
  personality: string
  styleDescription: string
  socialGroup: string
  clubHierarchy: string
  favoriteClub: string
  favoritePerson: string
  languages: string[]
  loyaltyStatus: string
  loyaltyHappy: boolean
  thoughts: PlayerThought[]
}

export interface PlayerCareerSeasonRow {
  season: string
  clubId: string | null
  clubName: string
  isLoan?: boolean
  feeIdr: number
  apps: number
  goalsOrConceded: number
  cleanSheets?: number
  assists: number
  yellow: number
  red: number
  avgRating: number
}

export interface PlayerSeasonStint {
  clubId: string
  clubName: string
  isLoan: boolean
  apps: number
  goalsOrConceded: number
  cleanSheets: number
  assists: number
  yellow: number
  red: number
  ratingSum: number
}

export interface SeasonBreakdownRow {
  apps: number
  goalsOrConceded: number
  assists: number
  yellow: number
  red: number
  mom: number
  ratingSum: number
  minutes?: number
  cleanSheets?: number
}

export interface PlayerSeasonBreakdown {
  nonCompetitive: SeasonBreakdownRow
  league: SeasonBreakdownRow
  cup: SeasonBreakdownRow
  continental: SeasonBreakdownRow
  international: SeasonBreakdownRow
}

export type AchievementCategory =
  | 'Tim Nasional'
  | 'Klub'
  | 'Individu'

export interface PlayerAchievement {
  id: string
  title: string
  clubId: string | null
  clubName: string
  season: string
  category: AchievementCategory
  kind: 'trophy' | 'individual' | 'negative'
  winDate?: string
  isInternational?: boolean
  countryCode?: string
}

export type InjuryCause = 'Pertandingan' | 'Latihan' | 'Sakit'
export type InjurySeverity = 'Ringan' | 'Sedang' | 'Berat'

export interface PlayerInjury {
  type: string
  cause: InjuryCause
  severity: InjurySeverity
  startDate: string
  returnDate: string
  daysRemaining: number
  matchRef?: string
}

export interface Player {
  id: string
  name: string
  nationality: string
  secondNationality?: string
  hasEuPassport?: boolean
  monthsInSpain?: number
  age: number
  birthDate: string
  position: PositionCode
  secondaryPositions: PositionCode[]
  preferredFoot: PreferredFoot
  squadStatus: SquadStatusType
  role: string
  clubId: string | null // null = Free Agent
  attributes: Record<string, number> // 10 position-specific attributes (1-100)
  baselineAttributes?: Record<string, number>
  overall: number
  potential: number
  marketValueIdr: number
  previousMarketValueIdr: number
  marketValueHistory: MarketValuePoint[]
  wageWeeklyIdr: number
  contractEndYear: number
  releaseClauseIdr: number
  stamina: number // 0-100
  morale: number // 0-100
  injuredWeeks: number
  injury?: PlayerInjury | null
  isTransferListed: boolean
  isLoanListed?: boolean
  contractStatus?: 'permanent' | 'on_loan' | 'loaned_out'
  contractType?: 'pro' | 'academy' | 'uncontracted'
  loanInfo?: LoanInfo | null
  isStarter: boolean
  isBench?: boolean
  isAcademy?: boolean
  isU21Team?: boolean
  isU20Team?: boolean
  isU19Team?: boolean
  isU18Team?: boolean
  isBTeam?: boolean
  isGeneratedNationalPool?: boolean
  isHomegrown?: boolean
  monthsTrainedInEnglandWales?: number
  isTrainedInItaly?: boolean
  isClubTrained?: boolean
  squadNumber: number
  isRealPlayer?: boolean
  nationalCaps: number
  nationalGoals: number
  nationalTeamStatsByLevel?: Partial<Record<InternationalLevelKey, InternationalLevelStats>>
  lastNationalTeamLevel?: InternationalLevelKey
  secondaryNationality?: string | null
  seniorOfficialCapsByCountry?: Record<string, number>
  youthCapsByCountry?: Record<string, number>
  capTiedCountry?: string | null
  isOnInternationalDuty?: boolean
  internationalDutyUntil?: string
  internationalDutyTeam?: string
  registeredClubThisSeason?: { season: string; clubId: string; clubName: string } | null
  lastPermanentTransferWindowId?: string
  lastPermanentTransferDate?: string
  permanentTransferCountInSeason?: { season: string; count: number }
  lastLoanTransferWindowId?: string
  recentRatings: number[]
  stats: PlayerSeasonStats
  personal: PlayerPersonalInfo
  careerHistory: PlayerCareerSeasonRow[]
  currentSeasonStints?: PlayerSeasonStint[]
  transferHistory: PlayerTransferRecord[]
  seasonBreakdown: PlayerSeasonBreakdown
  achievements: PlayerAchievement[]
}

export type InternationalLevelKey = 'U17' | 'U19' | 'U20' | 'U23' | 'Senior'

export interface InternationalLevelStats {
  caps: number
  goals: number
  assists: number
  yellowCards: number
  redCards: number
  mom: number
  ratingSum: number
}

export type VacancyReason =
  | 'Dipecat'
  | 'Mengundurkan Diri'
  | 'Putus Kontrak'
  | 'Kontrak Berakhir'

export type ClubTrophyCategory =
  | 'Dunia'
  | 'Benua / Kontinental'
  | 'Liga Domestik'
  | 'Piala Domestik'
  | 'Tidak Resmi'

export interface ClubTrophy {
  id: string
  competitionName: string
  category: ClubTrophyCategory
  isOfficial: boolean
  count: number
  seasons: string[]
  lastWinDate?: string
}

export interface ClubSeasonHistoryEntry {
  season: string
  competition: string
  group: string | null
  rank: number
  status: 'Juara' | 'Promosi' | 'Play-off Promosi' | 'Bertahan' | 'Degradasi'
  cupResult?: string
}

export interface Club {
  id: string
  name: string
  shortName: string
  logoUrl: string
  managerName: string | null
  vacancyReason?: VacancyReason
  city: string
  stadium: string
  capacity: number
  league: LeagueTier
  clubStatus: ClubStatus
  group?: ChampionshipGroup | NusantaraGroup | TakamadoGroup | FrenchU19GroupKey
  reputation: number // 1-100
  primaryColor: string
  secondaryColor: string
  budgetIdr: number
  wageBudgetWeeklyIdr: number
  wageCapWeeklyIdr?: number
  valuationIdr: number
  fanLoyalty: number // 0-100
  boardConfidence: number // 0-100
  formation: TacticalFormation
  mentality: TacticalMentality
  tacticalStyle?: TacticalStyle
  tacticalTempo?: TacticalTempo
  defensiveLine?: DefensiveLine
  foundedYear?: number
  staffLevel: number // 1-5
  trainingFacilities?: number // 1-5
  youthAcademy?: number // 1-5
  trophies?: ClubTrophy[]
  clubHistory?: ClubSeasonHistoryEntry[]
  hasEuropeanQualification?: boolean
  afcQualification?: boolean
  hasJLeagueLicense?: boolean
  registeredCupForeignPlayerIds?: string[]
  cupForeignLocked?: boolean
  hasU21Team?: boolean
  u21TeamId?: string
  hasU20Team?: boolean
  u20TeamId?: string
  hasU18Team?: boolean
  u18TeamId?: string
  hasU19Team?: boolean
  u19TeamId?: string
  hasBTeam?: boolean
  bTeamId?: string
  hasO21Team?: boolean
  o21TeamId?: string
  isReserveTeam?: boolean
  parentClubId?: string
  nonEuSignedThisSeason?: number
}

export interface LeagueStandingRow {
  clubId: string
  played: number
  won: number
  drawn: number
  lost: number
  goalsFor: number
  goalsAgainst: number
  points: number
  form: ('W' | 'D' | 'L')[]
}

export type CompetitionType =
  | 'super_league'
  | 'championship_barat'
  | 'championship_timur'
  | 'championship_playoff_promo'
  | 'championship_playoff_releg'
  | 'nusantara_a'
  | 'nusantara_b'
  | 'nusantara_c'
  | 'nusantara_playoff'
  | 'ileague_cup'
  | 'en_premier_league'
  | 'en_premier_league_2'
  | 'en_championship'
  | 'en_league_one'
  | 'en_league_two'
  | 'en_national_league'
  | 'en_national_league_north'
  | 'en_national_league_south'
  | 'en_championship_playoff'
  | 'en_league_one_playoff'
  | 'en_league_two_playoff'
  | 'en_national_league_playoff'
  | 'en_national_league_north_playoff'
  | 'en_national_league_south_playoff'
  | 'en_fa_cup'
  | 'en_carabao_cup'
  | 'en_community_shield'
  | 'jp_j1_league'
  | 'jp_j2_league'
  | 'jp_j3_league'
  | 'jp_jfl'
  | 'jp_j2_playoff'
  | 'jp_j3_playoff'
  | 'jp_jleague_cup'
  | 'jp_emperors_cup'
  | 'jp_u18_east'
  | 'jp_u18_west'
  | 'jp_u18_final'
  | 'id_epa_u20_a'
  | 'id_epa_u20_b'
  | 'id_epa_u20_c'
  | 'id_epa_u20_ko'
  | 'es_laliga'
  | 'es_laliga2'
  | 'es_laliga2_playoff'
  | 'es_primera_fed_g1'
  | 'es_primera_fed_g2'
  | 'es_primera_fed_playoff'
  | 'es_supercopa'
  | 'es_copa_del_rey'
  | 'sa_pro_league'
  | 'sa_first_division'
  | 'sa_first_division_playoff'
  | 'sa_kings_cup'
  | 'sa_super_cup'
  | 'ma_botola_pro'
  | 'ma_botola_2'
  | 'ma_playoff'
  | 'ma_coupe_du_trone'
  | 'ma_coupe_excellence'
  | 'ar_apertura_a'
  | 'ar_apertura_b'
  | 'ar_clausura_a'
  | 'ar_clausura_b'
  | 'ar_liga_po'
  | 'ar_pn_a'
  | 'ar_pn_b'
  | 'ar_pn_final'
  | 'ar_pn_reducido'
  | 'ar_copa_argentina'
  | 'ar_trofeo_campeones'
  | 'ar_supercopa_argentina'
  | 'ar_supercopa_internacional'
  | 'ar_proyeccion_a'
  | 'ar_proyeccion_b'
  | 'ar_proyeccion_ko'
  | 'br_serie_a'
  | 'br_serie_b'
  | 'br_serie_b_playoff'
  | 'br_serie_c_a'
  | 'br_serie_c_b'
  | 'br_serie_c_c'
  | 'br_serie_c_final'
  | 'br_copa_do_brasil'
  | 'br_supercopa'
  | 'br_cbf_u20'
  | 'br_cbf_u20_ko'
  | 'it_serie_a'
  | 'it_serie_b'
  | 'it_serie_b_playoff'
  | 'it_serie_b_playout'
  | 'it_serie_c_a'
  | 'it_serie_c_b'
  | 'it_serie_c_c'
  | 'it_serie_c_playoff'
  | 'it_coppa_italia'
  | 'it_supercoppa'
  | 'it_primavera_1'
  | 'de_bundesliga'
  | 'de_2_bundesliga'
  | 'de_3_liga'
  | 'de_playoff_1_2'
  | 'de_playoff_2_3'
  | 'de_dfb_pokal'
  | 'de_dfl_supercup'
  | 'de_u19_a'
  | 'de_u19_b'
  | 'de_u19_c'
  | 'de_u19_d'
  | 'de_u19_ko'
  | 'fr_ligue_1'
  | 'fr_ligue_2'
  | 'fr_ligue_3'
  | 'fr_national_1_a'
  | 'fr_national_1_b'
  | 'fr_national_1_c'
  | 'fr_ligue_2_playoff'
  | 'fr_barrage_1_2'
  | 'fr_barrage_2_3'
  | 'fr_coupe_de_france'
  | 'fr_trophee_des_champions'
  | 'fr_u19_a'
  | 'fr_u19_b'
  | 'fr_u19_c'
  | 'fr_u19_d'
  | 'fr_u19_ko'
  | 'nl_eredivisie'
  | 'nl_eerste_divisie'
  | 'nl_tweede_divisie'
  | 'nl_na_competitie'
  | 'nl_jong_playoff'
  | 'nl_knvb_beker'
  | 'nl_johan_cruyff_shield'
  | 'nl_o21_fall'
  | 'nl_o21_spring'
  | 'nl_o21_final'
  | 'kr_k_league_1'
  | 'kr_k_league_1_final_a'
  | 'kr_k_league_1_final_b'
  | 'kr_k_league_2'
  | 'kr_k3_league'
  | 'kr_k4_league'
  | 'kr_playoff'
  | 'kr_korea_cup'
  | 'kr_super_cup'
  | 'friendly'

export type EnglishCupKey = 'en_fa_cup' | 'en_carabao_cup' | 'en_community_shield'

export interface EnglishCupTie {
  id: string
  cupKey: EnglishCupKey
  roundKey: string
  roundLabel: string
  week: number
  isMidweek: boolean
  homeClubId: string
  awayClubId: string
  fixtureId?: string
  winnerClubId?: string
  loserClubId?: string
  isBye?: boolean
}

export interface EnglishCupCompetitionState {
  ties: EnglishCupTie[]
  championClubId: string | null
  runnerUpClubId: string | null
  currentRoundKey: string
}

export interface EnglishCupsState {
  faCup: EnglishCupCompetitionState
  carabaoCup: EnglishCupCompetitionState
  communityShield: EnglishCupCompetitionState
}

export interface LastEnglishWinners {
  plChampionId: string
  plRunnerUpId: string
  faCupChampionId: string
}

export type JapaneseLeagueKey = 'jp_j1_league' | 'jp_j2_league' | 'jp_j3_league' | 'jp_jfl'
export type JapaneseCupKey = 'jp_jleague_cup' | 'jp_emperors_cup'

export interface JapaneseCupTie {
  id: string
  cupKey: JapaneseCupKey
  roundKey: string
  roundLabel: string
  week: number
  isMidweek: boolean
  isTwoLegged?: boolean
  isNeutralVenue?: boolean
  homeReason?: string
  homeClubId: string
  awayClubId: string
  fixtureId?: string
  leg1FixtureId?: string
  leg2FixtureId?: string
  winnerClubId?: string
  loserClubId?: string
  isBye?: boolean
}

export interface JapaneseCupCompetitionState {
  ties: JapaneseCupTie[]
  championClubId: string | null
  runnerUpClubId: string | null
  currentRoundKey: string
}

export interface JapaneseCupsState {
  jLeagueCup: JapaneseCupCompetitionState
  emperorsCup: JapaneseCupCompetitionState
}

export interface TakamadoU18State {
  eastClubIds: string[]
  westClubIds: string[]
  finalCreated: boolean
  finalFixtureId?: string
  championClubId: string | null
  runnerUpClubId: string | null
}

export interface EpaU20Tie {
  id: string
  round: 'quarter_final' | 'semi_final' | 'final'
  roundLabel: string
  week: number
  homeClubId: string
  awayClubId: string
  fixtureId?: string
  winnerClubId?: string
  loserClubId?: string
}

export interface EpaU20State {
  groups: Array<{
    name: 'Grup A' | 'Grup B' | 'Grup C'
    compKey: 'id_epa_u20_a' | 'id_epa_u20_b' | 'id_epa_u20_c'
    clubIds: string[]
  }>
  ties: EpaU20Tie[]
  knockoutCreated: boolean
  championClubId: string | null
  runnerUpClubId: string | null
}

export interface JapanesePlayoffBracket {
  league: 'jp_j2_league' | 'jp_j3_league'
  created: boolean
  sf1Id?: string
  sf2Id?: string
  sf1WinnerId?: string
  sf2WinnerId?: string
  finalId?: string
  winnerClubId?: string
}

export type SpanishLeagueKey =
  | 'es_laliga'
  | 'es_laliga2'
  | 'es_primera_fed_g1'
  | 'es_primera_fed_g2'

export type SpanishCupKey = 'es_supercopa' | 'es_copa_del_rey'

export interface SpanishCupTie {
  id: string
  cupKey: SpanishCupKey
  roundKey: string
  roundLabel: string
  week: number
  isMidweek: boolean
  isTwoLegged?: boolean
  isNeutralVenue?: boolean
  homeReason?: string
  homeClubId: string
  awayClubId: string
  fixtureId?: string
  leg1FixtureId?: string
  leg2FixtureId?: string
  winnerClubId?: string
  loserClubId?: string
  isBye?: boolean
}

export interface SpanishCupCompetitionState {
  ties: SpanishCupTie[]
  championClubId: string | null
  runnerUpClubId: string | null
  currentRoundKey: string
}

export interface SpanishCupsState {
  supercopa: SpanishCupCompetitionState
  copaDelRey: SpanishCupCompetitionState
}

export interface SpanishPlayoffBracket {
  league: 'es_laliga2' | 'es_primera_fed_g1' | 'es_primera_fed_g2'
  created: boolean
  sf1Id?: string
  sf2Id?: string
  sf1WinnerId?: string
  sf2WinnerId?: string
  finalId?: string
  winnerClubId?: string
}

export type BrazilianLeagueKey = 'br_serie_a' | 'br_serie_b' | 'br_serie_c' | 'br_cbf_u20'
export type BrazilianCupKey = 'br_copa_do_brasil' | 'br_supercopa'

export interface BrazilianCupTie {
  id: string
  cupKey: BrazilianCupKey
  roundKey: string
  roundLabel: string
  week: number
  isMidweek: boolean
  isTwoLegged?: boolean
  isNeutralVenue?: boolean
  homeReason?: string
  homeClubId: string
  awayClubId: string
  fixtureId?: string
  leg1FixtureId?: string
  leg2FixtureId?: string
  winnerClubId?: string
  loserClubId?: string
  isBye?: boolean
}

export interface BrazilianCupCompetitionState {
  ties: BrazilianCupTie[]
  championClubId: string | null
  runnerUpClubId: string | null
  currentRoundKey: string
}

export interface BrazilianCupsState {
  copaDoBrasil: BrazilianCupCompetitionState
  supercopa: BrazilianCupCompetitionState
}

export interface BrazilianSerieBPlayoffBracket {
  created: boolean
  sf1Id?: string
  sf2Id?: string
  sf1WinnerId?: string
  sf2WinnerId?: string
}

export interface BrazilianSerieCState {
  stage2Created: boolean
  groupBClubIds: string[]
  groupCClubIds: string[]
  finalCreated: boolean
  finalFixtureId?: string
  championClubId: string | null
}

export interface BrazilianU20Tie {
  id: string
  round: 'quarter_final' | 'semi_final' | 'final'
  roundLabel: string
  week: number
  homeClubId: string
  awayClubId: string
  leg1FixtureId: string
  leg2FixtureId: string
  winnerClubId?: string
  loserClubId?: string
}

export interface BrazilianU20State {
  knockoutCreated: boolean
  ties: BrazilianU20Tie[]
  championClubId: string | null
  runnerUpClubId: string | null
}

export interface ItalianCupTie {
  id: string
  cupKey: 'it_coppa_italia' | 'it_supercoppa'
  roundKey: string
  roundLabel: string
  week: number
  isTwoLegged?: boolean
  homeClubId: string
  awayClubId: string
  fixtureId?: string
  leg1FixtureId?: string
  leg2FixtureId?: string
  winnerClubId?: string
  loserClubId?: string
  isBye?: boolean
}

export interface ItalianCupCompetitionState {
  ties: ItalianCupTie[]
  championClubId: string | null
  runnerUpClubId: string | null
  currentRoundKey: string
}

export interface GermanCupTie {
  id: string
  cupKey: 'de_dfb_pokal' | 'de_dfl_supercup'
  roundKey: string
  roundLabel: string
  week: number
  isMidweek: boolean
  homeClubId: string
  awayClubId: string
  fixtureId?: string
  winnerClubId?: string
  loserClubId?: string
}

export interface GermanCupCompetitionState {
  ties: GermanCupTie[]
  championClubId: string | null
  runnerUpClubId: string | null
  currentRoundKey: string
  byeClubIds?: string[]
  remainingIds?: string[]
}

export interface GermanCupsState {
  dfbPokal: GermanCupCompetitionState
  dflSupercup: GermanCupCompetitionState
}

export interface GermanPlayoffBracket {
  created: boolean
  playoff12Leg1Id?: string
  playoff12Leg2Id?: string
  playoff12WinnerId?: string
  playoff23Leg1Id?: string
  playoff23Leg2Id?: string
  playoff23WinnerId?: string
}

export interface SaudiCupTie {
  id: string
  cupKey: 'sa_kings_cup' | 'sa_super_cup'
  roundKey: string
  roundLabel: string
  week: number
  isMidweek: boolean
  isNeutralVenue?: boolean
  homeClubId: string
  awayClubId: string
  fixtureId?: string
  winnerClubId?: string
  loserClubId?: string
}

export interface SaudiCupCompetitionState {
  ties: SaudiCupTie[]
  championClubId: string | null
  runnerUpClubId: string | null
  currentRoundKey: string
}

export interface SaudiCupsState {
  kingsCup: SaudiCupCompetitionState
  superCup: SaudiCupCompetitionState
}

export interface SaudiPlayoffBracket {
  created: boolean
  sf1FixtureId?: string
  sf1WinnerId?: string | null
  sf2FixtureId?: string
  sf2WinnerId?: string | null
  finalFixtureId?: string
  winnerClubId?: string | null
}

export interface MoroccoCupTie {
  id: string
  cupKey: 'ma_coupe_du_trone' | 'ma_coupe_excellence'
  roundKey: string
  roundLabel: string
  week: number
  isMidweek: boolean
  isNeutralVenue?: boolean
  homeClubId: string
  awayClubId: string
  fixtureId?: string
  winnerClubId?: string
  loserClubId?: string
}

export interface MoroccoCupCompetitionState {
  ties: MoroccoCupTie[]
  championClubId: string | null
  runnerUpClubId: string | null
  currentRoundKey: string
}

export interface MoroccoCupsState {
  coupeDuTrone: MoroccoCupCompetitionState
  coupeExcellence: MoroccoCupCompetitionState
}

export interface MoroccoPlayoffBracket {
  created: boolean
  po1Leg1Id?: string
  po1Leg2Id?: string
  po1WinnerId?: string | null // Pro #13 vs Pro2 #4
  po2Leg1Id?: string
  po2Leg2Id?: string
  po2WinnerId?: string | null // Pro #14 vs Pro2 #3
}

export interface ArgentinaPromediosRecord {
  points: number
  played: number
}

export interface ArgentinaCupTie {
  id: string
  cupKey:
    | 'ar_copa_argentina'
    | 'ar_trofeo_campeones'
    | 'ar_supercopa_argentina'
    | 'ar_supercopa_internacional'
    | 'ar_liga_po'
    | 'ar_pn_final'
    | 'ar_pn_reducido'
    | 'ar_proyeccion_ko'
  roundKey: string
  roundLabel: string
  week: number
  isMidweek: boolean
  isNeutralVenue?: boolean
  homeClubId: string
  awayClubId: string
  fixtureId?: string
  winnerClubId?: string | null
  loserClubId?: string | null
}

export interface ArgentinaCupCompetitionState {
  ties: ArgentinaCupTie[]
  championClubId: string | null
  runnerUpClubId: string | null
  currentRoundKey: string
}

export interface ArgentinaCupsState {
  copaArgentina: ArgentinaCupCompetitionState
  trofeoCampeones: ArgentinaCupCompetitionState
  supercopaArgentina: ArgentinaCupCompetitionState
  supercopaInternacional: ArgentinaCupCompetitionState
}

export interface ArgentinaPlayoffBracket {
  aperturaPo: ArgentinaCupCompetitionState
  clausuraPo: ArgentinaCupCompetitionState
  pnFinal: ArgentinaCupCompetitionState
  pnReducido: ArgentinaCupCompetitionState
  aperturaChampionId?: string | null
  clausuraChampionId?: string | null
}

export interface ArgentinaProyeccionState {
  knockout: ArgentinaCupCompetitionState
}

export interface GermanU19Group {
  name: 'Grup A' | 'Grup B' | 'Grup C' | 'Grup D'
  clubIds: string[]
}

export interface GermanU19Tie {
  id: string
  round: 'r16' | 'qf' | 'sf' | 'final'
  roundLabel: string
  week: number
  homeClubId: string
  awayClubId: string
  fixtureId?: string
  winnerClubId?: string | null
}

export interface GermanU19State {
  groups: GermanU19Group[]
  knockoutCreated: boolean
  ties: GermanU19Tie[]
  championClubId: string | null
  runnerUpClubId: string | null
}

export interface FrenchCupTie {
  id: string
  cupKey: 'fr_coupe_de_france' | 'fr_trophee_des_champions'
  roundKey: string
  roundLabel: string
  week: number
  isMidweek: boolean
  isNeutralVenue?: boolean
  homeClubId: string
  awayClubId: string
  fixtureId?: string
  winnerClubId?: string
}

export interface FrenchCupCompetitionState {
  ties: FrenchCupTie[]
  championClubId: string | null
  runnerUpClubId: string | null
  currentRoundKey: string
  byeClubIds?: string[]
  remainingIds?: string[]
}

export interface FrenchCupsState {
  coupeDeFrance: FrenchCupCompetitionState
  tropheeDesChampions: FrenchCupCompetitionState
}

export interface FrenchPlayoffBracket {
  ligue2PrelimCreated: boolean
  ligue2FinalCreated: boolean
  barrage12Created: boolean
  barrage23Created: boolean
  ligue2PrelimId?: string
  ligue2PrelimWinnerId?: string
  ligue2FinalId?: string
  ligue2WinnerId?: string
  barrage12Leg1Id?: string
  barrage12Leg2Id?: string
  barrage12WinnerId?: string
  barrage23Leg1Id?: string
  barrage23Leg2Id?: string
  barrage23WinnerId?: string
}

export interface FrenchU19Group {
  groupKey: FrenchU19GroupKey
  competition: 'fr_u19_a' | 'fr_u19_b' | 'fr_u19_c' | 'fr_u19_d'
  clubIds: string[]
}

export interface FrenchU19Tie {
  id: string
  roundKey: 'qf' | 'sf' | 'final'
  roundLabel: string
  week: number
  homeClubId: string
  awayClubId: string
  fixtureId?: string
  winnerClubId?: string | null
}

export interface FrenchU19State {
  groups: FrenchU19Group[]
  knockoutCreated: boolean
  ties: FrenchU19Tie[]
  championClubId: string | null
  runnerUpClubId: string | null
}

export interface ItalianCupsState {
  coppaItalia: ItalianCupCompetitionState
  supercoppa: ItalianCupCompetitionState
}

export interface ItalianSerieBPlayoffBracket {
  prelimCreated: boolean
  sfCreated: boolean
  finalCreated: boolean
  playoutCreated: boolean
  playoutCancelled?: boolean
  prelim1Id?: string
  prelim2Id?: string
  prelim1WinnerId?: string
  prelim2WinnerId?: string
  sf1Leg1Id?: string
  sf1Leg2Id?: string
  sf2Leg1Id?: string
  sf2Leg2Id?: string
  sf1WinnerId?: string
  sf2WinnerId?: string
  finalLeg1Id?: string
  finalLeg2Id?: string
  finalWinnerId?: string
  playoutLeg1Id?: string
  playoutLeg2Id?: string
  playoutLoserId?: string
}

export interface ItalianSerieCPlayoffBracket {
  created: boolean
  sfCreated: boolean
  finalCreated: boolean
  qfIds: string[]
  sfIds: string[]
  finalLeg1Id?: string
  finalLeg2Id?: string
  winnerClubId?: string
}

export interface LastItalianWinners {
  serieAChampionId: string
  serieARunnerUpId: string
  serieATop8Ids: string[]
  coppaChampionId: string
  coppaRunnerUpId: string
  serieCTop4Ids: string[]
}

export type ItalianLeagueKey =
  | 'it_serie_a'
  | 'it_serie_b'
  | 'it_serie_c'
  | 'it_primavera_1'

export type EnglishLeagueKey =
  | 'en_premier_league'
  | 'en_premier_league_2'
  | 'en_championship'
  | 'en_league_one'
  | 'en_league_two'
  | 'en_national_league'
  | 'en_national_league_6'

export interface EnglishPlayoffBracket {
  league:
    | 'en_championship'
    | 'en_league_one'
    | 'en_league_two'
    | 'en_national_league'
    | 'en_national_league_north'
    | 'en_national_league_south'
  created: boolean
  sf1Leg1Id?: string
  sf1Leg2Id?: string
  sf2Leg1Id?: string
  sf2Leg2Id?: string
  sf1WinnerId?: string
  sf2WinnerId?: string
  finalId?: string
  winnerClubId?: string
}

export interface MatchEvent {
  minute: number
  extraTime?: boolean
  type: 'goal' | 'assist' | 'yellow' | 'red' | 'injury' | 'save' | 'sub' | 'pen_goal' | 'pen_miss'
  clubId: string
  playerId?: string
  playerName?: string
  text: string
}

export interface MatchStats {
  homePossession: number
  awayPossession: number
  homeShots: number
  awayShots: number
  homeShotsOnTarget: number
  awayShotsOnTarget: number
  homeXg: number
  awayXg: number
  homeCorners: number
  awayCorners: number
  homeFouls?: number
  awayFouls?: number
}

export interface MatchAppearanceRecord {
  playerId: string
  clubId: string
  status: 'Starter' | 'Sub'
  minutesPlayed: number
  subInMinute?: number
  subOutMinute?: number
  goals: number
  assists: number
  yellowCard: boolean
  redCard: boolean
  rating: number
}

export interface MatchFixture {
  id: string
  competition: CompetitionType
  roundName: string
  matchday: number
  week: number
  matchDate?: string
  isMidweek: boolean
  homeClubId: string
  awayClubId: string
  played: boolean
  homeGoals?: number
  awayGoals?: number
  wentToExtraTime?: boolean
  wentToPenalties?: boolean
  homePenalties?: number
  awayPenalties?: number
  winnerClubId?: string | null
  events?: MatchEvent[]
  stats?: MatchStats
  playerRatings?: Record<string, number>
  appearances?: MatchAppearanceRecord[]
}

export type CupRoundKey =
  | 'round_of_12'
  | 'quarter_final'
  | 'semi_final'
  | 'final'

export interface CupGroup {
  name: string // 'Grup A' .. 'Grup L'
  clubIds: string[]
  standings: Record<string, LeagueStandingRow>
  fixtureIds: string[]
  winnerClubId: string | null
}

export interface CupTie {
  id: string
  round: CupRoundKey
  roundLabel: string
  tieIndex: number
  homeClubId: string | null
  awayClubId: string | null
  fixtureId?: string
  homeReason?: string
  isNeutralVenue?: boolean
  homeGoals?: number
  awayGoals?: number
  extraTimePlayed?: boolean
  penaltiesPlayed?: boolean
  penHome?: number
  penAway?: number
  winnerClubId: string | null
  loserClubId: string | null
  isGiantKilling?: boolean
}

export type CareerStartMode =
  | 'manager_club'
  | 'manager_international'
  | 'manager_unemployed'
  | 'president'

export type Confederation = 'AFC' | 'UEFA' | 'CONMEBOL' | 'CAF' | 'CONCACAF' | 'OFC'

export interface NationalTeam {
  id: string
  fifaCode?: string
  isoCode?: string
  isPlayableLeagueCountry?: boolean
  name: string
  nationality: string
  flag: string
  confederation: Confederation
  fifaRanking: number
  previousRanking: number
  points: number
  reputation: number
  target: string
  primaryColor: string
  secondaryColor: string
  calledPlayerIds: string[]
  u20CalledPlayerIds?: string[]
  u17CalledPlayerIds?: string[]
  seniorSquadUpdatedLabel?: string
  u20SquadUpdatedLabel?: string
  u17SquadUpdatedLabel?: string
  seniorSquadLastSyncKey?: string
  u20SquadLastSyncKey?: string
  u17SquadLastSyncKey?: string
  managerName?: string | null
  vacancyReason?: VacancyReason
}

export interface ManagerProfile {
  name: string
  birthDate?: string
  age: number
  nationality: string
  careerMode: CareerStartMode
  clubId: string
  nationalTeamId: string | null
  personalBalanceIdr: number
  monthlySalaryIdr: number
  reputation: number // 1-100
  fanLoyalty: number // 0-100
  clubOwnershipPct: number // 0-100; >= 51 -> Club President & Manager
  isClubPresident: boolean
  coachingLicense: 'C' | 'B' | 'A' | 'Pro'
  hasPersonalAgent: boolean
  hasDataAnalyst: boolean
  ownedAssetIds: string[]
  minorityStakes: Record<string, number> // clubId -> pct (up to 25%)
  careerWins: number
  careerDraws: number
  careerLosses: number
  trophies: string[]
}

export interface PersonalAssetOption {
  id: string
  category: 'investment' | 'facility' | 'lifestyle'
  name: string
  description: string
  costIdr: number
  monthlyIncomeIdr?: number
  reputationBoost?: number
  fanLoyaltyBoost?: number
  requiresPresident?: boolean
}

export interface PendingFacilityRequest {
  id: string
  clubId: string
  type: 'training' | 'academy'
  targetLevel: number
  costIdr: number
  daysUntilReply: number
  status: 'pending' | 'approved' | 'rejected'
}

export interface ChampionshipPlayoffState {
  sf1FixtureId?: string // Barat #1 vs Timur #2
  sf2FixtureId?: string // Timur #1 vs Barat #2
  finalFixtureId?: string
  thirdPlaceFixtureId?: string
  relegationFixtureId?: string // Barat #9 vs Timur #9
  promotedClubIds: string[]
  relegatedClubIds: string[]
}

export type AwardCategoryKey =
  | 'super_league'
  | 'championship'
  | 'liga_nusantara'
  | 'ileague_cup'
  | 'en_premier_league'
  | 'en_premier_league_2'
  | 'en_championship'
  | 'en_league_one'
  | 'en_league_two'
  | 'en_national_league'
  | 'en_national_league_6'
  | 'en_fa_cup'
  | 'en_carabao_cup'
  | 'en_community_shield'
  | 'jp_j1_league'
  | 'jp_j2_league'
  | 'jp_j3_league'
  | 'jp_jfl'
  | 'jp_jleague_cup'
  | 'jp_emperors_cup'
  | 'jp_prince_takamado_u18'
  | 'id_epa_one_u20'
  | 'es_laliga'
  | 'es_laliga2'
  | 'es_primera_fed_g1'
  | 'es_primera_fed_g2'
  | 'es_primera_federacion'
  | 'es_supercopa'
  | 'es_copa_del_rey'
  | 'sa_pro_league'
  | 'sa_first_division'
  | 'sa_first_division_playoff'
  | 'sa_kings_cup'
  | 'sa_super_cup'
  | 'ma_botola_pro'
  | 'ma_botola_2'
  | 'ma_playoff'
  | 'ma_coupe_du_trone'
  | 'ma_coupe_excellence'
  | 'ar_liga_profesional'
  | 'ar_primera_nacional'
  | 'ar_pn_final'
  | 'ar_pn_reducido'
  | 'ar_copa_argentina'
  | 'ar_trofeo_campeones'
  | 'ar_supercopa_argentina'
  | 'ar_supercopa_internacional'
  | 'ar_proyeccion'
  | 'br_serie_a'
  | 'br_serie_b'
  | 'br_serie_c'
  | 'br_copa_do_brasil'
  | 'br_supercopa'
  | 'br_cbf_u20'
  | 'it_serie_a'
  | 'it_serie_b'
  | 'it_serie_c'
  | 'it_serie_c_a'
  | 'it_serie_c_b'
  | 'it_serie_c_c'
  | 'it_coppa_italia'
  | 'it_supercoppa'
  | 'it_primavera_1'
  | 'de_bundesliga'
  | 'de_2_bundesliga'
  | 'de_3_liga'
  | 'de_dfb_pokal'
  | 'de_dfl_supercup'
  | 'de_u19_nachwuchsliga'
  | 'fr_ligue_1'
  | 'fr_ligue_2'
  | 'fr_ligue_3'
  | 'fr_national_1'
  | 'fr_coupe_de_france'
  | 'fr_trophee_des_champions'
  | 'fr_national_u19'
  | 'nl_eredivisie'
  | 'nl_eerste_divisie'
  | 'nl_tweede_divisie'
  | 'nl_knvb_beker'
  | 'nl_johan_cruyff_shield'
  | 'nl_o21'
  | 'kr_k_league_1'
  | 'kr_k_league_2'
  | 'kr_k3_league'
  | 'kr_k4_league'
  | 'kr_korea_cup'
  | 'kr_super_cup'

export interface AwardPlayerEntry {
  playerId: string
  playerName: string
  clubId: string
  clubName: string
  position: PositionCode
  age: number
  value: number
  avgRating: number
  apps: number
  goals: number
  assists: number
  cleanSheets?: number
}

export interface TopXIEntry {
  slotLabel: string
  playerId: string
  playerName: string
  clubId: string
  clubName: string
  position: PositionCode
  avgRating: number
  goals: number
  assists: number
}

export interface CompetitionSeasonAward {
  season: string
  competition: AwardCategoryKey
  competitionLabel: string
  topScorer: AwardPlayerEntry | null
  topAssist: AwardPlayerEntry | null
  bestPlayer: AwardPlayerEntry | null
  bestGoalkeeper: AwardPlayerEntry | null
  bestU23: AwardPlayerEntry | null
  topXI: TopXIEntry[]
}

export interface SeasonSummary {
  season: string
  superLeagueChampionId: string
  iLeagueCupChampionId: string
  iLeagueCupRunnerUpId: string
  promotedToSuper: string[]
  relegatedToChampionship: string[]
  promotedToChampionship: string[]
  relegatedToNusantara: string[]
  topScorer: { playerId: string; name: string; clubId: string; goals: number } | null
  topAssist: { playerId: string; name: string; clubId: string; assists: number } | null
  bestPlayer: { playerId: string; name: string; clubId: string; avgRating: number } | null
  competitionAwards?: CompetitionSeasonAward[]
}

export interface PendingJobApplication {
  id: string
  targetType: 'club' | 'national'
  clubId: string
  nationalTeamId?: string
  clubName: string
  desiredMonthlySalaryIdr: number
  appliedDate: string
  daysUntilReply: number
  status: 'pending' | 'accepted' | 'rejected'
}

export interface InboxJobOffer {
  targetType: 'club' | 'national'
  clubId: string
  nationalTeamId?: string
  clubName: string
  monthlySalaryIdr: number
  contractYears: number
  targetText: string
  status: 'pending' | 'accepted' | 'declined'
}

export interface ContractReminderPlayer {
  playerId: string
  name: string
  position: PositionCode
  age: number
  overall: number
  wageWeeklyIdr: number
  contractEndYear: number
}

export interface ContractReminderPayload {
  kind: '6_months' | '1_month'
  players: ContractReminderPlayer[]
}

export type LoanDuration = 'half_season' | 'full_season'

export interface LoanInfo {
  originClubId: string
  originClubName: string
  destinationClubId: string
  destinationClubName: string
  startDate: string
  endDate: string
  duration: LoanDuration
  wageSplitPct: number
  loanFeeIdr: number
  optionToBuyIdr?: number
}

export interface IncomingTransferOffer {
  id: string
  buyerClubId: string
  buyerClubName: string
  playerId: string
  playerName: string
  position: PositionCode
  age: number
  marketValueIdr: number
  offerFeeIdr: number
  deadlineWeek: number
  status: 'pending' | 'accepted' | 'rejected' | 'withdrawn'
  isLoan?: boolean
  loanDuration?: LoanDuration
  wageSplitPct?: number
  loanEndDate?: string
}

export interface GlobalTransferLog {
  id: string
  season: string
  date: string
  playerId: string
  playerName: string
  position: PositionCode
  age: number
  fromClubId: string | null
  fromClubName: string
  toClubId: string | null
  toClubName: string
  feeIdr: number
  kind: 'transfer' | 'free' | 'academy' | 'released' | 'loan_in' | 'loan_out' | 'loan_return'
  note?: string
}

export type ScoutFocusType = 'all' | 'young' | 'free_agent' | 'ready_now'

export interface ScoutRecommendation {
  playerId: string
  fitScore: number
  reason: string
  estimatedFeeIdr: number
}

export interface PendingScoutReport {
  focus: ScoutFocusType
  daysRemaining: number
}

export interface PlayerScoutReport {
  playerId: string
  status: 'pending' | 'ready'
  daysRemaining: number
  requestedDate: string
  completedDate?: string
  scoutName: string
  scoutRating: number
  fitScore?: number
  estimatedPotentialMin?: number
  estimatedPotentialMax?: number
  trendLabel?: string
  pros?: string[]
  cons?: string[]
  recommendation?: string
}

export interface FriendlyMatchInvitePayload {
  inviteId: string
  opponentClubId: string
  opponentClubName: string
  opponentLeague: LeagueTier
  matchDate: string
  isUserHome: boolean
  status: 'pending' | 'accepted' | 'rejected'
  reason?: string
}

export interface InboxMessage {
  id: string
  date: string
  title: string
  body: string
  category: 'match' | 'transfer' | 'board' | 'cup' | 'finance' | 'season' | 'injury'
  read: boolean
  jobOffer?: InboxJobOffer
  contractReminder?: ContractReminderPayload
  incomingOffer?: IncomingTransferOffer
  friendlyInvite?: FriendlyMatchInvitePayload
  playerNegotiation?: {
    negotiationId?: string
    playerId: string
    transferFeeIdr: number
    processed?: boolean
    status?: 'ready' | 'completed' | 'cancelled'
  }
}

export type InternationalMatchStage = 'group' | 'r32' | 'r16' | 'qf' | 'sf' | 'final' | 'friendly'

export interface InternationalMatch {
  id: string
  tournamentId: string
  tournamentName: string
  ageGroup: 'Senior' | 'U20' | 'U17'
  stage: InternationalMatchStage
  isOfficialSeniorMatch?: boolean
  groupName?: string
  roundName: string
  week: number
  date: string
  homeTeamId: string
  awayTeamId: string
  played: boolean
  homeGoals: number
  awayGoals: number
  penaltyWinnerId?: string
  goalscorers?: { playerId: string; playerName: string; teamId: string; minute: number }[]
}

export interface InternationalGroupRow {
  teamId: string
  played: number
  won: number
  drawn: number
  lost: number
  gf: number
  ga: number
  pts: number
}

export interface InternationalGroup {
  name: string
  teamIds: string[]
  standings: InternationalGroupRow[]
}

export interface NationsLeagueDivisionGroup {
  name: string
  tier: 'A' | 'B' | 'C' | 'D'
  teamIds: string[]
  standings: InternationalGroupRow[]
}

export interface NationsLeagueData {
  tiers: Array<'A' | 'B' | 'C' | 'D'>
  groups: NationsLeagueDivisionGroup[]
  byeToQfIds?: string[]
  playoffMatches: InternationalMatch[]
  finalsMatches: InternationalMatch[]
  promotionsApplied?: boolean
}

export interface InternationalTournamentState {
  id: string
  name: string
  level: 'FIFA' | Confederation
  ageGroup: 'Senior' | 'U20' | 'U17'
  format: 'group_knockout' | 'nations_league'
  season: string
  cycleYear: number
  startWeek: number
  endWeek: number
  participantIds: string[]
  groups: InternationalGroup[]
  matches: InternationalMatch[]
  knockoutRound: 'none' | 'r32' | 'r16' | 'qf' | 'sf' | 'final' | 'completed'
  championTeamId?: string | null
  runnerUpTeamId?: string | null
  nationsLeague?: NationsLeagueData
}

export interface InternationalChampionRecord {
  season: string
  cycleYear: number
  tournamentId: string
  tournamentName: string
  level: 'FIFA' | Confederation
  ageGroup: 'Senior' | 'U20' | 'U17'
  championTeamId: string
  championName: string
  championFlag: string
  runnerUpTeamId?: string | null
  runnerUpName?: string | null
}

export interface WcQualifierRoundState {
  roundNumber: number
  roundLabel: string
  format: 'two_leg' | 'group_home_away' | 'group_single' | 'knockout_1leg' | 'single_league'
  cycleYears: number[]
  groups: InternationalGroup[]
  matches: InternationalMatch[]
  completed: boolean
  advancingIds: string[]
}

export interface WcConfederationQualifierState {
  confederation: Confederation
  totalTeams: number
  directSlots: number
  playoffSlots: number
  currentRound: number
  rounds: WcQualifierRoundState[]
  qualifiedTeamIds: string[]
  playoffTeamIds: string[]
  completed: boolean
}

export interface WcIntercontinentalPlayoffState {
  participantIds: string[]
  byeIds: string[]
  sfMatches: InternationalMatch[]
  finalMatches: InternationalMatch[]
  qualifiedTeamIds: string[]
  completed: boolean
}

export interface WcQualificationCycleState {
  cycleStartYear: number
  confederations: Record<Confederation, WcConfederationQualifierState>
  intercontinental: WcIntercontinentalPlayoffState
  final48QualifiedIds: string[]
}

export interface IntlTournamentAwardPlayerEntry {
  playerId: string
  playerName: string
  teamId: string
  teamName: string
  teamIsoCode?: string
  clubId: string | null
  clubName: string
  position: PositionCode
  age: number
  value: number
  avgRating: number
  apps: number
  goals: number
  assists: number
  cleanSheets: number
}

export interface IntlTournamentTopXIEntry {
  slotLabel: string
  playerId: string
  playerName: string
  teamId: string
  teamName: string
  teamIsoCode?: string
  clubId: string | null
  clubName: string
  position: PositionCode
  avgRating: number
  goals: number
  assists: number
}

export interface IntlTournamentSeasonAward {
  tournamentId: string
  tournamentName: string
  season: string
  cycleYear: number
  ageGroup: 'Senior' | 'U20' | 'U17'
  championTeamId: string
  championName: string
  topScorer: IntlTournamentAwardPlayerEntry | null
  topAssist: IntlTournamentAwardPlayerEntry | null
  bestPlayer: IntlTournamentAwardPlayerEntry | null
  bestGoalkeeper: IntlTournamentAwardPlayerEntry | null
  bestU23?: IntlTournamentAwardPlayerEntry | null
  topXI: IntlTournamentTopXIEntry[]
}

export interface InternationalSystemState {
  cycleYear: number
  tournaments: InternationalTournamentState[]
  friendlyMatches: InternationalMatch[]
  championsHistory: InternationalChampionRecord[]
  tournamentAwards?: IntlTournamentSeasonAward[]
  notifiedBreakWeeks: number[]
  wcQualification?: WcQualificationCycleState
  uefaNationsLeagueTiers?: Record<string, 'A' | 'B' | 'C' | 'D'>
  concacafNationsLeagueTiers?: Record<string, 'A' | 'B' | 'C'>
}

export type TransferInterestStatus = 'Minat Serius' | 'Memantau' | 'Sedang Menawar' | 'Tawaran Ditolak'

export interface InterestedClubRecord {
  clubId: string
  clubName: string
  league: LeagueTier
  windowId: string
  status: TransferInterestStatus
  reason: string
  lastUpdated: string
}

export type TransferOfferStatus = 'Menunggu' | 'Diterima' | 'Ditolak' | 'Negosiasi Ulang' | 'Ditarik'

export interface TransferOfferHistoryEntry {
  id: string
  playerId: string
  windowId: string
  date: string
  clubId: string
  clubName: string
  offerType: 'Transfer' | 'Pinjaman' | 'Tukar Pemain'
  feeIdr: number
  sellOnPct?: number
  buyBackFeeIdr?: number
  status: TransferOfferStatus
  isUserClub?: boolean
}
