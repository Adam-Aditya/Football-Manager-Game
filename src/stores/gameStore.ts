import { defineStore } from 'pinia'
import { toRaw } from 'vue'
import { CLUBS_DATA } from '../data/clubs'
import { getClubLogoUrl } from '../data/clubLogos'
import {
  ENGLISH_CLUBS_DATA,
  ENGLISH_NORTH_RESERVE_CLUBS_DATA,
  ENGLISH_SOUTH_RESERVE_CLUBS_DATA,
} from '../data/englishClubs'
import { JAPANESE_CLUBS_DATA } from '../data/japaneseClubs'
import { SPANISH_CLUBS } from '../data/spanishClubs'
import {
  BRAZILIAN_CLUBS,
  buildCbfU20Club,
  CBF_U20_PARENT_IDS,
  CBF_U20_TEAMS_CONFIG,
} from '../data/brazilianClubs'
import {
  buildPrimavera1Club,
  ITALIAN_CLUBS,
  PRIMAVERA_1_PARENT_IDS,
  PRIMAVERA_1_TEAMS_CONFIG,
} from '../data/italianClubs'
import {
  buildGermanU19Club,
  GERMAN_CLUBS,
  GERMAN_U19_PARENT_IDS,
} from '../data/germanClubs'
import {
  buildFrenchU19Club,
  FRENCH_CLUBS,
  FRENCH_N1_RESERVE_POOL,
  FRENCH_U19_PARENT_IDS,
  FRENCH_U19_TEAMS_CONFIG,
} from '../data/frenchClubs'
import { DUTCH_CLUBS, DUTCH_O21_CLUBS } from '../data/dutchClubs'
import { getKoreanClubFacilities, KOREAN_CLUBS } from '../data/koreanClubs'
import { generateDutchCups, advanceKnvbBekerRound } from '../utils/dutchCupEngine'
import {
  createInitialDutchPlayoffState,
  generateDutchO21Season,
  makeTwoLegTie,
} from '../utils/dutchPlayoffEngine'
import { generateKoreanCups, advanceKoreaCupRound } from '../utils/koreanCupEngine'
import {
  createInitialKoreanPlayoffState,
  generateK1SplitFixtures,
  makeKrSingleTie,
  makeKrTwoLegTie,
} from '../utils/koreanPlayoffEngine'
import { SAUDI_CLUBS_DATA } from '../data/saudiClubs'
import { MOROCCAN_CLUBS_DATA } from '../data/moroccanClubs'
import {
  ARGENTINA_CLUBS,
  ARGENTINA_PROYECCION_PARENT_IDS,
  ARGENTINA_PROYECCION_TEAMS_CONFIG,
  ARGENTINA_ZONE_MAP,
  buildArgentinaProyeccionClub,
  createInitialArgentinaPromedios,
} from '../data/argentinaClubs'
import { buildTakamadoU18Club, TAKAMADO_U18_PARENT_IDS, TAKAMADO_U18_TEAMS_CONFIG } from '../data/takamadoU18'
import { buildEpaU20ClubFromParent, EPA_U20_PARENT_IDS, EPA_U20_TEAMS_CONFIG } from '../data/epaU20'
import { NATIONAL_TEAMS_DATA } from '../data/nationalTeams'
import { PERSONAL_ASSETS } from '../data/personalAssets'
import { RESERVE_CLUBS_DATA } from '../data/reserveClubs'
import { MAX_SQUAD_SIZE } from '../data/positions'
import type {
  AwardCategoryKey,
  AwardPlayerEntry,
  BrazilianCupCompetitionState,
  BrazilianCupsState,
  BrazilianSerieBPlayoffBracket,
  BrazilianSerieCState,
  BrazilianU20State,
  CareerStartMode,
  ChampionshipPlayoffState,
  Club,
  ClubTrophy,
  ClubTrophyCategory,
  CompetitionSeasonAward,
  CompetitionType,
  CurrencyCode,
  CupRoundKey,
  EnglishCupCompetitionState,
  EnglishCupsState,
  EnglishPlayoffBracket,
  EpaU20State,
  GermanCupsState,
  GermanPlayoffBracket,
  GermanU19State,
  FrenchCupsState,
  FrenchPlayoffBracket,
  FrenchU19State,
  SaudiCupsState,
  SaudiPlayoffBracket,
  MoroccoCupsState,
  MoroccoPlayoffBracket,
  ArgentinaCupsState,
  ArgentinaPlayoffBracket,
  ArgentinaPromediosRecord,
  ArgentinaProyeccionState,
  EpaU20Tie,
  FriendlyMatchInvitePayload,
  GlobalTransferLog,
  InboxMessage,
  InjuryCause,
  InjurySeverity,
  InterestedClubRecord,
  InternationalSystemState,
  PlayerCareerSeasonRow,
  PlayerTransferRecord,
  TransferOfferHistoryEntry,
  ItalianCupsState,
  ItalianSerieBPlayoffBracket,
  ItalianSerieCPlayoffBracket,
  JapaneseCupCompetitionState,
  JapaneseCupsState,
  JapanesePlayoffBracket,
  LastEnglishWinners,
  LastItalianWinners,
  LeagueStandingRow,
  LoanDuration,
  ManagerProfile,
  MatchFixture,
  NationalTeam,
  PendingFacilityRequest,
  PendingJobApplication,
  PendingScoutReport,
  Player,
  PlayerScoutReport,
  ScoutFocusType,
  ScoutRecommendation,
  SeasonSummary,
  SetPieceTakers,
  SpanishCupCompetitionState,
  SpanishCupsState,
  SpanishPlayoffBracket,
  StaffMember,
  StaffRole,
  TakamadoU18State,
  TacticalFormation,
  TacticalMentality,
  TacticalStyle,
  TacticalTempo,
  TopXIEntry,
  DefensiveLine,
  VacancyReason,
} from '../types/game'
import { formatMoney, getLeagueLabel } from '../utils/formatters'
import { initEnglishCups, buildNextEnglishCupRound } from '../utils/englishCupEngine'
import { initJapaneseCups, buildNextJapaneseCupRound } from '../utils/japaneseCupEngine'
import {
  advanceSpanishCupsIfNeeded,
  initializeSpanishCups,
} from '../utils/spanishCupEngine'
import {
  getEligibleLaLiga2PromotionAndPlayoff,
  getEligiblePrimeraFedPromotionAndPlayoff,
  resolveSpanishSeasonEnd,
} from '../utils/spanishSeasonRules'
import {
  advanceBrazilianCupsIfNeeded,
  initializeBrazilianCups,
} from '../utils/brazilianCupEngine'
import {
  advanceItalianCupsIfNeeded,
  initializeItalianCups,
} from '../utils/italianCupEngine'
import {
  advanceDfbPokalRound,
  advanceGermanU19Knockout,
  createGermanPlayoffFixtures,
  initializeGermanCups,
  initializeGermanU19,
} from '../utils/germanCupEngine'
import {
  advanceCoupeDeFranceRound,
  advanceFrenchPlayoffs,
  advanceFrenchU19Knockout,
  createFrenchPlayoffs,
  createFrenchU19KnockoutTies,
  initializeFrenchCups,
  initializeFrenchU19Groups,
} from '../utils/frenchCupEngine'
import {
  advanceSaudiCups,
  buildSaudiFirstDivisionPlayoff,
  initializeSaudiCups,
  type SaudiLastWinners,
} from '../utils/saudiCupEngine'
import {
  advanceMoroccoCups,
  assignCoupeExcellenceLineup,
  buildMoroccoPlayoffs,
  initializeMoroccoCups,
} from '../utils/moroccoCupEngine'
import {
  APERTURA_PO_ROUNDS,
  buildArgentinaKnockoutPairsFromIds,
  buildArgentinaZonePlayoffR16,
  CLAUSURA_PO_ROUNDS,
  computeTablaAnualStandings,
  COPA_ARGENTINA_ROUNDS,
  createInitialArgentinaCupsState,
  createInitialArgentinaPlayoffBracket,
  createInitialArgentinaProyeccionState,
  PN_REDUCIDO_ROUNDS,
  PROYECCION_KO_ROUNDS,
  resolveArgentinaRelegation,
} from '../utils/argentinaCupEngine'
import {
  autoSelectCupForeignIds,
  canRecruitForeignPlayerForClub,
  canRegisterEnglishPlayer,
  canRegisterItalianPlayer,
  canRegisterSpanishPlayer,
  canSignWithoutClubNegotiation,
  canTransferPlayerInWindow,
  ensureEnglishHomegrownFlags,
  ensureGermanHomegrownFlags,
  ensureItalianHomegrownFlags,
  ensureSpanishDualNationalityAndNumbers,
  getClubEmergencyShortageStatus,
  getDevelopmentAgeLimit,
  getLeagueRegulation,
  ILEAGUE_CUP_MAX_FOREIGN,
  isDevelopmentLeague,
  isEflOrBelowLeague,
  isEligibleForILeagueCup,
  isForeignPlayer,
  isItalyLeague,
  isNonEuItaly,
  isU21ExemptFromEnglishQuota,
  isUncontractedDevelopmentPlayer,
  validateEnglishMatchdaySquad,
  validateJapaneseMatchdaySquad,
  validateLaLigaSquadNumber,
} from '../utils/leagueRegulations'
import {
  calculateWeeklyWageFromMarketValue,
  computeEuropeAnchorValue,
  computeJapanAnchorValue,
  computeKoreaAnchorValue,
  type KoreaLeagueTier,
  isEuropeanLeague,
  recalculateSinglePlayerMarketValue,
  updateDynamicMarketValues,
} from '../utils/marketValueEngine'
import { getClubScoutingAffinity } from '../utils/scoutingAffinity'
import { createPlayerInjury, getPhysioReductionFactor } from '../utils/injuryEngine'
import { simulateMatch } from '../utils/matchEngine'
import {
  createInitialStandings,
  createNextCupRoundTies,
  enforceMin3DayMatchSpacing,
  generateBrazilianLeagueFixtures,
  generateCbfU20Fixtures,
  generateEpaU20GroupFixtures,
  generateInitialLeagueFixtures,
  generateItalianLeagueFixtures,
  generateGermanLeagueFixtures,
  generateFrenchLeagueFixtures,
  generateDutchLeagueFixtures,
  generateKoreanLeagueFixtures,
  generateSaudiLeagueFixtures,
  generateMoroccoLeagueFixtures,
  generateArgentinaLeagueFixtures,
  generateJapaneseLeagueFixtures,
  generatePremierLeague2Fixtures,
  generatePrimavera1Fixtures,
  generateRoundRobinFixtures,
  generateSpanishLeagueFixtures,
  generateTakamadoU18Fixtures,
  getLeagueTransferWindowStatus,
  initializeILeagueCup,
  INTERNATIONAL_BREAK_WEEKS,
  isInternationalBreakWeek,
  sortStandings,
  type CupBracketState,
  type TransferWindowStatus,
} from '../utils/scheduleEngine'
import {
  assignDualNationalityIfEligible,
  ensureNationalTeamSquad,
  getUserClubCalledUpPlayers,
  initializeInternationalSeason,
  isSameNationality,
  recordNationalTeamStats,
  simulateInternationalWeek,
  syncInternationalDutyStatus,
  computeAndStoreIntlTournamentAwards,
  awardIntlTournamentChampionTrophies,
  dedupeIntlTeamTrophies,
  enforceIntlMin3DayMatchSpacing,
} from '../utils/internationalEngine'
import { initializeWcQualificationCycle } from '../utils/wcQualificationEngine'
import {
  assignBestStarters,
  autoReplaceInjuredPlayers,
  createEmptySeasonBreakdown,
  generateAcademyRegen,
  generateAllU18Players,
  generateAllU20Players,
  generateAllU21Players,
  generateAllCbfU20Players,
  generateAllGermanU19Players,
  generateAllFrenchU19Players,
  generateAllPrimavera1Players,
  generateCbfU20TeamPlayers,
  generateInitialPlayers,
  generateU18TeamPlayers,
  generateU20TeamPlayers,
  generateU21TeamPlayers,
  rescaleU20PlayerToDevelopmentTier,
  rescaleU21PlayerToDevelopmentTier,
  estimateMarketValueIdr,
  generatePlayerNameByNationality,
  normalizePlayerFullName,
  resetUsedPlayerNames,
  isGenericFallbackGeneratedName,
  isIndonesianGeneratedName,
  validateAndFixStartingXI,
  validateSquadCap,
} from '../utils/squadGenerator'

const STORAGE_KEY = 'garuda_fm27_save_v1'

interface GameState {
  initialized: boolean
  seasonYear: number // e.g. 2026 -> 2026/2027
  currentWeek: number // 1..38
  currentDate: string // YYYY-MM-DD
  currency: CurrencyCode
  clubs: Club[]
  reserveClubs: Club[]
  englishNorthReserveClubs: Club[]
  englishSouthReserveClubs: Club[]
  nationalTeams: NationalTeam[]
  players: Player[]
  fixtures: MatchFixture[]
  standings: Record<CompetitionType, Record<string, LeagueStandingRow>>
  cup: CupBracketState
  englishCups: EnglishCupsState
  lastEnglishWinners?: LastEnglishWinners
  japaneseCups: JapaneseCupsState
  japanesePlayoffsCreated: boolean
  japanesePlayoffs: Record<'jp_j2_league' | 'jp_j3_league', JapanesePlayoffBracket>
  spanishCups: SpanishCupsState
  lastSpanishWinners?: {
    laLigaChampionId?: string | null
    laLigaRunnerUpId?: string | null
    copaChampionId?: string | null
    copaRunnerUpId?: string | null
  }
  spanishPlayoffs: Record<'es_laliga2' | 'es_primera_fed_g1' | 'es_primera_fed_g2', SpanishPlayoffBracket>
  brazilianCups: BrazilianCupsState
  lastBrazilianWinners?: {
    serieAChampionId?: string | null
    serieARunnerUpId?: string | null
    copaChampionId?: string | null
  }
  brazilianSerieBPlayoff: BrazilianSerieBPlayoffBracket
  brazilianSerieC: BrazilianSerieCState
  brazilianU20: BrazilianU20State
  italianCups: ItalianCupsState
  lastItalianWinners?: LastItalianWinners
  italianSerieBPlayoff: ItalianSerieBPlayoffBracket
  italianSerieCPlayoff: ItalianSerieCPlayoffBracket
  germanCups: GermanCupsState
  lastGermanWinners?: {
    bundesligaChampionId?: string | null
    bundesligaRunnerUpId?: string | null
    dfbPokalChampionId?: string | null
    bundesligaTop8Ids?: string[]
  }
  germanPlayoffs: GermanPlayoffBracket
  germanU19: GermanU19State
  frenchCups: FrenchCupsState
  frenchPlayoffs: FrenchPlayoffBracket
  frenchU19: FrenchU19State
  frenchN1ReserveClubs: Club[]
  lastFrenchWinners?: {
    ligue1ChampionId?: string | null
    ligue1RunnerUpId?: string | null
    coupeDeFranceChampionId?: string | null
  }
  dutchCups: import('../utils/dutchCupEngine').DutchCupsState
  dutchPlayoffs: import('../utils/dutchPlayoffEngine').DutchPlayoffState
  dutchO21: import('../utils/dutchPlayoffEngine').DutchO21State
  lastDutchWinners?: {
    eredivisieChampionId?: string | null
    eredivisieRunnerUpId?: string | null
    knvbBekerChampionId?: string | null
  }
  koreanCups: import('../utils/koreanCupEngine').KoreanCupsState
  koreanPlayoffs: import('../utils/koreanPlayoffEngine').KoreanPlayoffState
  lastKoreanWinners?: {
    k1ChampionId?: string | null
    k1RunnerUpId?: string | null
    koreaCupChampionId?: string | null
  }
  saudiCups: SaudiCupsState
  lastSaudiWinners?: SaudiLastWinners
  saudiPlayoffs: SaudiPlayoffBracket
  moroccoCups: MoroccoCupsState
  moroccoPlayoffs: MoroccoPlayoffBracket
  marMarketValueCalibrated?: boolean
  conmebolMarketValueCalibrated?: boolean
  conmebolDevMarketValueCalibrated?: boolean
  wageScaleV2Calibrated?: boolean
  jleagueMarketValueV2Calibrated?: boolean
  kleagueMarketValueV2Calibrated?: boolean
  kleagueMarketValueV3Calibrated?: boolean
  kleagueOvrRebalancedV1?: boolean
  kleagueFacilitiesV1Rebalanced?: boolean
  europeanMarketValueV2Calibrated?: boolean
  logosSyncedV2?: boolean
  uniquePlayerNamesV1Migrated?: boolean
  nedAcademyNationalityV1Fixed?: boolean
  dedupePlayerAchievementsV1?: boolean
  dedupeClubTrophiesV1?: boolean
  backfillAwardArchivesV1?: boolean
  fixMatchSpacingMin3DaysV1?: boolean
  fixAllLeaguesMatchSpacingMin3DaysV1?: boolean
  fixAllLeaguesMatchSpacingMin3DaysV2?: boolean
  resolveLeagueCupOverlapV3?: boolean
  backfillIntlTournamentAwardsV1?: boolean
  fixIntlMatchSpacingMin3DaysV1?: boolean
  fixIntlAwardEligibilityV2?: boolean
  fixKLeagueLogosV1?: boolean
  refreshJobCenterAllCountriesV1?: boolean
  backfillIntlTeamTrophiesV1?: boolean
  backfillAllIntlTeamTrophiesV2?: boolean
  recordedTrophyKeys: string[]
  argentinaCups: ArgentinaCupsState
  argentinaPlayoffs: ArgentinaPlayoffBracket
  argentinaProyeccion: ArgentinaProyeccionState
  argentinaPromedios: Record<string, ArgentinaPromediosRecord>
  argentinaZoneMap: Record<string, 'A' | 'B'>
  lastArgentinaWinners?: {
    trofeoChampId?: string | null
    copaArgentinaChampId?: string | null
    tablaAnualTop1Id?: string | null
    tablaAnualTop2Id?: string | null
  }
  internationalSystem?: InternationalSystemState
  takamadoU18: TakamadoU18State
  epaU20: EpaU20State
  manager: ManagerProfile
  inbox: InboxMessage[]
  lastMatchResults: MatchFixture[]
  lastWeekSimulatedFixtures: MatchFixture[]
  seasonHistory: SeasonSummary[]
  championshipPlayoffsCreated: boolean
  championshipPlayoff: ChampionshipPlayoffState
  nusantaraPlayoffsCreated: boolean
  englishPlayoffs: Record<
    | 'en_championship'
    | 'en_league_one'
    | 'en_league_two'
    | 'en_national_league'
    | 'en_national_league_north'
    | 'en_national_league_south',
    EnglishPlayoffBracket
  >
  seasonFinished: boolean
  showEndOfSeasonModal: boolean
  pendingAdvanceDayAfterMatchModal: boolean
  processedSeasonEndYear: number | null
  isPreSeason: boolean
  preSeasonDaysLeft: number
  scrapbookPlayerIds: string[]
  clubStaff: StaffMember[]
  staffMarket: StaffMember[]
  setPieces: SetPieceTakers
  pendingApplications: PendingJobApplication[]
  revealedJobBudgetClubIds: string[]
  facilityRequests: PendingFacilityRequest[]
  facilityCooldownWeeks: { training: number; academy: number }
  seasonAwards: CompetitionSeasonAward[]
  sentContractReminders: string[]
  processedDevAgeWindows: string[]
  globalTransfers: GlobalTransferLog[]
  scoutRecommendations: ScoutRecommendation[]
  pendingScoutReport: PendingScoutReport | null
  playerScoutReports: Record<string, PlayerScoutReport>
  pendingPlayerNegotiations: Array<{
    id: string
    playerId: string
    playerName: string
    transferFeeIdr: number
    scheduledDate: string
    inboxCreated: boolean
    inboxMessageSent: boolean
    status: 'pending' | 'player_negotiation_ready' | 'completed' | 'cancelled'
  }>
  devTeamVacancies: Record<string, { managerName: string | null; vacancyReason?: VacancyReason }>
  globalJobCenterVacanciesSeeded?: boolean
  interestedClubsByPlayerId: Record<string, InterestedClubRecord[]>
  transferOfferHistoryByPlayerId: Record<string, TransferOfferHistoryEntry[]>
}

const INITIAL_VACANT_CLUBS: Record<string, VacancyReason> = {
  // Indonesia
  'pss-sleman': 'Dipecat',
  persita: 'Kontrak Berakhir',
  'psms-medan': 'Putus Kontrak',
  'bekasi-city': 'Mengundurkan Diri',
  deltras: 'Dipecat',
  'rans-nusantara': 'Kontrak Berakhir',
  'persiba-bantul': 'Putus Kontrak',
  persikota: 'Dipecat',
  perseden: 'Mengundurkan Diri',
  // Inggris
  'en-burnley': 'Dipecat',
  'en-sunderland': 'Kontrak Berakhir',
  'en-portsmouth': 'Mengundurkan Diri',
  // Jepang (J1 - JFL)
  'jp-albirex-niigata': 'Dipecat',
  'jp-consadole-sapporo': 'Kontrak Berakhir',
  'jp-matsumoto-yamaga': 'Mengundurkan Diri',
  'jp-honda-fc': 'Putus Kontrak',
  // Spanyol (LaLiga - Primera Federacion, termasuk tim B)
  'es-valencia': 'Dipecat',
  'es-real-zaragoza': 'Kontrak Berakhir',
  'es-tenerife': 'Putus Kontrak',
  'es-real-murcia': 'Mengundurkan Diri',
  'es-barca-atletic': 'Kontrak Berakhir',
  // Brasil (Serie A - C)
  'br-santos': 'Dipecat',
  'br-coritiba': 'Kontrak Berakhir',
  'br-guarani': 'Putus Kontrak',
  // Italia (Serie A - B)
  'it-lazio': 'Kontrak Berakhir',
  'it-sassuolo': 'Dipecat',
  'it-pisa': 'Mengundurkan Diri',
  // Jerman (Bundesliga - 2. Bundesliga)
  'de-stuttgart': 'Kontrak Berakhir',
  'de-koln': 'Dipecat',
  'de-hsv': 'Putus Kontrak',
  // Prancis (Ligue 1 - Ligue 2 & Reserve)
  'fr-marseille': 'Dipecat',
  'fr-reims': 'Kontrak Berakhir',
  'fr-saint-etienne': 'Putus Kontrak',
  'fr-psg-b': 'Kontrak Berakhir',
  // Belanda (Eredivisie - Eerste Divisie & Jong)
  'nl-utrecht': 'Kontrak Berakhir',
  'nl-excelsior': 'Dipecat',
  'nl-volendam': 'Mengundurkan Diri',
  'nl-jong-psv': 'Mengundurkan Diri',
  // Korea Selatan (K1 - K4 & Tim B)
  'kr-suwon-fc': 'Dipecat',
  'kr-incheon': 'Kontrak Berakhir',
  'kr-siheung': 'Putus Kontrak',
  'kr-namyangju': 'Mengundurkan Diri',
  'kr-jeonbuk-b': 'Kontrak Berakhir',
  // Arab Saudi (Pro League - First Division)
  'sa-al-shabab': 'Kontrak Berakhir',
  'sa-al-raed': 'Dipecat',
  'sa-al-wehda': 'Putus Kontrak',
  // Maroko (Botola Pro - Botola 2)
  'ma-fus-rabat': 'Kontrak Berakhir',
  'ma-moghreb-tetouan': 'Dipecat',
  'ma-mc-oujda': 'Mengundurkan Diri',
  // Argentina (Liga Profesional - Primera Nacional)
  'ar-huracan': 'Kontrak Berakhir',
  'ar-godoy-cruz': 'Dipecat',
  'ar-colon': 'Putus Kontrak',
}

const INITIAL_VACANT_DEV_TEAMS: Record<string, VacancyReason> = {
  // Indonesia (EPA One U20)
  'persija-u20': 'Kontrak Berakhir',
  'persib-u20': 'Mengundurkan Diri',
  // Inggris (Premier League 2)
  'en-arsenal-u21': 'Kontrak Berakhir',
  'en-aston-villa-u21': 'Mengundurkan Diri',
  // Jepang (Prince Takamado U18)
  'jp-aomori-yamada-u18': 'Kontrak Berakhir',
  'jp-shizuoka-gakuen-u18': 'Mengundurkan Diri',
  // Brasil (CBF U20)
  'br-flamengo-u20': 'Mengundurkan Diri',
  'br-palmeiras-u20': 'Kontrak Berakhir',
  // Italia (Primavera 1)
  'it-inter-u20': 'Kontrak Berakhir',
  'it-juventus-u20': 'Mengundurkan Diri',
  // Jerman (U19 DFB-Nachwuchsliga)
  'de-bayern-u19': 'Kontrak Berakhir',
  'de-dortmund-u19': 'Mengundurkan Diri',
  // Prancis (Championnat National U19)
  'fr-psg-u19': 'Kontrak Berakhir',
  'fr-lille-u19': 'Mengundurkan Diri',
  // Belanda (O21 Divisie 1)
  'nl-feyenoord-o21': 'Kontrak Berakhir',
  'nl-twente-o21': 'Mengundurkan Diri',
  // Argentina (Copa LPF Proyección)
  'ar-boca-juniors-proyeccion': 'Kontrak Berakhir',
  'ar-racing-club-proyeccion': 'Mengundurkan Diri',
}

function addWeeksToDate(startDateStr: string, weeks: number): string {
  const d = new Date(startDateStr)
  d.setDate(d.getDate() + weeks * 7)
  return d.toISOString().slice(0, 10)
}

function addDaysToDate(dateStr: string, days: number): string {
  const d = new Date(dateStr)
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T
}

function normalizeTrophyTitle(title: string): string {
  return title
    .trim()
    .toLowerCase()
    .replace(/^juara\s+/i, '')
    .replace(/\s+/g, ' ')
}

function buildTrophyDedupKey(
  title: string,
  clubIdOrName: string | null | undefined,
  season: string
): string {
  const normTitle = normalizeTrophyTitle(title)
  const normClub = (clubIdOrName ?? '').trim().toLowerCase().replace(/\s+/g, ' ')
  return `${normTitle}:${normClub}:${season.trim()}`
}

export const useGameStore = defineStore('game', {
  state: (): GameState => ({
    initialized: false,
    seasonYear: 2026,
    currentWeek: 1,
    currentDate: '2026-08-01',
    currency: 'IDR',
    clubs: [],
    reserveClubs: [],
    englishNorthReserveClubs: [],
    englishSouthReserveClubs: [],
    nationalTeams: [],
    players: [],
    fixtures: [],
    standings: {
      super_league: {},
      championship_barat: {},
      championship_timur: {},
      championship_playoff_promo: {},
      championship_playoff_releg: {},
      nusantara_a: {},
      nusantara_b: {},
      nusantara_c: {},
      nusantara_playoff: {},
      ileague_cup: {},
      en_premier_league: {},
      'en_premier_league_2': {},
      en_championship: {},
      en_league_one: {},
      en_league_two: {},
      en_national_league: {},
      en_national_league_north: {},
      en_national_league_south: {},
      en_championship_playoff: {},
      en_league_one_playoff: {},
      en_league_two_playoff: {},
      en_national_league_playoff: {},
      en_national_league_north_playoff: {},
      en_national_league_south_playoff: {},
      en_fa_cup: {},
      en_carabao_cup: {},
      en_community_shield: {},
      jp_j1_league: {},
      jp_j2_league: {},
      jp_j3_league: {},
      jp_jfl: {},
      jp_j2_playoff: {},
      jp_j3_playoff: {},
      jp_jleague_cup: {},
      jp_emperors_cup: {},
      jp_u18_east: {},
      jp_u18_west: {},
      jp_u18_final: {},
      id_epa_u20_a: {},
      id_epa_u20_b: {},
      id_epa_u20_c: {},
      id_epa_u20_ko: {},
      es_laliga: {},
      es_laliga2: {},
      es_laliga2_playoff: {},
      es_primera_fed_g1: {},
      es_primera_fed_g2: {},
      es_primera_fed_playoff: {},
      es_supercopa: {},
      es_copa_del_rey: {},
      br_serie_a: {},
      br_serie_b: {},
      br_serie_b_playoff: {},
      br_serie_c_a: {},
      br_serie_c_b: {},
      br_serie_c_c: {},
      br_serie_c_final: {},
      br_copa_do_brasil: {},
      br_supercopa: {},
      br_cbf_u20: {},
      br_cbf_u20_ko: {},
      it_serie_a: {},
      it_serie_b: {},
      it_serie_b_playoff: {},
      it_serie_b_playout: {},
      it_serie_c_a: {},
      it_serie_c_b: {},
      it_serie_c_c: {},
      it_serie_c_playoff: {},
      it_coppa_italia: {},
      it_supercoppa: {},
      it_primavera_1: {},
      de_bundesliga: {},
      de_2_bundesliga: {},
      de_3_liga: {},
      de_playoff_1_2: {},
      de_playoff_2_3: {},
      de_dfb_pokal: {},
      de_dfl_supercup: {},
      de_u19_a: {},
      de_u19_b: {},
      de_u19_c: {},
      de_u19_d: {},
      de_u19_ko: {},
      fr_ligue_1: {},
      fr_ligue_2: {},
      fr_ligue_3: {},
      fr_national_1_a: {},
      fr_national_1_b: {},
      fr_national_1_c: {},
      fr_ligue_2_playoff: {},
      fr_barrage_1_2: {},
      fr_barrage_2_3: {},
      fr_coupe_de_france: {},
      fr_trophee_des_champions: {},
      fr_u19_a: {},
      fr_u19_b: {},
      fr_u19_c: {},
      fr_u19_d: {},
      fr_u19_ko: {},
      nl_eredivisie: {},
      nl_eerste_divisie: {},
      nl_tweede_divisie: {},
      nl_na_competitie: {},
      nl_jong_playoff: {},
      nl_knvb_beker: {},
      nl_johan_cruyff_shield: {},
      nl_o21_fall: {},
      nl_o21_spring: {},
      nl_o21_final: {},
      kr_k_league_1: {},
      kr_k_league_1_final_a: {},
      kr_k_league_1_final_b: {},
      kr_k_league_2: {},
      kr_k3_league: {},
      kr_k4_league: {},
      kr_playoff: {},
      kr_korea_cup: {},
      kr_super_cup: {},
      sa_pro_league: {},
      sa_first_division: {},
      sa_first_division_playoff: {},
      sa_kings_cup: {},
      sa_super_cup: {},
      ma_botola_pro: {},
      ma_botola_2: {},
      ma_playoff: {},
      ma_coupe_du_trone: {},
      ma_coupe_excellence: {},
      ar_apertura_a: {},
      ar_apertura_b: {},
      ar_clausura_a: {},
      ar_clausura_b: {},
      ar_liga_po: {},
      ar_pn_a: {},
      ar_pn_b: {},
      ar_pn_final: {},
      ar_pn_reducido: {},
      ar_copa_argentina: {},
      ar_trofeo_campeones: {},
      ar_supercopa_argentina: {},
      ar_supercopa_internacional: {},
      ar_proyeccion_a: {},
      ar_proyeccion_b: {},
      ar_proyeccion_ko: {},
      friendly: {},
    },
    cup: {
      byeQuarterFinalClubIds: [],
      groups: [],
      ties: [],
      championClubId: null,
      runnerUpClubId: null,
    },
    englishCups: {
      faCup: { ties: [], championClubId: null, runnerUpClubId: null, currentRoundKey: 'qual_1' },
      carabaoCup: { ties: [], championClubId: null, runnerUpClubId: null, currentRoundKey: 'round_1' },
      communityShield: { ties: [], championClubId: null, runnerUpClubId: null, currentRoundKey: 'final' },
    },
    lastEnglishWinners: undefined,
    japaneseCups: {
      jLeagueCup: { ties: [], championClubId: null, runnerUpClubId: null, currentRoundKey: 'first_round_1' },
      emperorsCup: { ties: [], championClubId: null, runnerUpClubId: null, currentRoundKey: 'round_1' },
    },
    japanesePlayoffsCreated: false,
    japanesePlayoffs: {
      jp_j2_league: { league: 'jp_j2_league', created: false },
      jp_j3_league: { league: 'jp_j3_league', created: false },
    },
    spanishCups: {
      supercopa: { ties: [], championClubId: null, runnerUpClubId: null, currentRoundKey: 'semi_final' },
      copaDelRey: { ties: [], championClubId: null, runnerUpClubId: null, currentRoundKey: 'round_1' },
    },
    lastSpanishWinners: undefined,
    spanishPlayoffs: {
      es_laliga2: { league: 'es_laliga2', created: false },
      es_primera_fed_g1: { league: 'es_primera_fed_g1', created: false },
      es_primera_fed_g2: { league: 'es_primera_fed_g2', created: false },
    },
    brazilianCups: {
      copaDoBrasil: { ties: [], championClubId: null, runnerUpClubId: null, currentRoundKey: 'round_1' },
      supercopa: { ties: [], championClubId: null, runnerUpClubId: null, currentRoundKey: 'final' },
    },
    lastBrazilianWinners: undefined,
    brazilianSerieBPlayoff: { created: false },
    brazilianSerieC: { stage2Created: false, groupBClubIds: [], groupCClubIds: [], finalCreated: false, championClubId: null },
    brazilianU20: { knockoutCreated: false, ties: [], championClubId: null, runnerUpClubId: null },
    italianCups: {
      coppaItalia: { ties: [], championClubId: null, runnerUpClubId: null, currentRoundKey: 'preliminary' },
      supercoppa: { ties: [], championClubId: null, runnerUpClubId: null, currentRoundKey: 'semi_final' },
    },
    lastItalianWinners: undefined,
    italianSerieBPlayoff: { prelimCreated: false, sfCreated: false, finalCreated: false, playoutCreated: false },
    italianSerieCPlayoff: { created: false, sfCreated: false, finalCreated: false, qfIds: [], sfIds: [] },
    germanCups: {
      dfbPokal: { ties: [], championClubId: null, runnerUpClubId: null, currentRoundKey: 'r1' },
      dflSupercup: { ties: [], championClubId: null, runnerUpClubId: null, currentRoundKey: 'final' },
    },
    lastGermanWinners: undefined,
    germanPlayoffs: { created: false },
    germanU19: { groups: [], knockoutCreated: false, ties: [], championClubId: null, runnerUpClubId: null },
    frenchCups: {
      coupeDeFrance: { ties: [], championClubId: null, runnerUpClubId: null, currentRoundKey: 'qual' },
      tropheeDesChampions: { ties: [], championClubId: null, runnerUpClubId: null, currentRoundKey: 'final' },
    },
    frenchPlayoffs: {
      ligue2PrelimCreated: false,
      ligue2FinalCreated: false,
      barrage12Created: false,
      barrage23Created: false,
    },
    frenchU19: { groups: [], knockoutCreated: false, ties: [], championClubId: null, runnerUpClubId: null },
    frenchN1ReserveClubs: [],
    dutchCups: {
      knvbBeker: { ties: [], championClubId: null, runnerUpClubId: null, currentRoundKey: 'r1' },
      johanCruyffShield: { ties: [], championClubId: null, runnerUpClubId: null, currentRoundKey: 'final' },
    },
    dutchPlayoffs: {
      naCompetitieCreated: false,
      naCompetitieFinalCreated: false,
      jongPlayoffCreated: false,
      semis: [],
    },
    dutchO21: {
      fallChampionClubId: null,
      springChampionClubId: null,
      finalCreated: false,
      championClubId: null,
      runnerUpClubId: null,
    },
    koreanCups: {
      koreaCup: { ties: [], championClubId: null, runnerUpClubId: null, currentRoundKey: 'r1' },
      superCup: { ties: [], championClubId: null, runnerUpClubId: null, currentRoundKey: 'final' },
    },
    koreanPlayoffs: {
      splitCreated: false,
      finalAClubIds: [],
      finalBClubIds: [],
      k2PrelimCreated: false,
      k2FinalCreated: false,
      k1K2PlayoffsCreated: false,
      k3K4PlayoffCreated: false,
      promotedToK1: [],
      relegatedFromK1: [],
    },
    saudiCups: {
      kingsCup: { ties: [], championClubId: null, runnerUpClubId: null, currentRoundKey: 'r32' },
      superCup: { ties: [], championClubId: null, runnerUpClubId: null, currentRoundKey: 'sf' },
    },
    lastSaudiWinners: undefined,
    saudiPlayoffs: { created: false },
    moroccoCups: {
      coupeDuTrone: { ties: [], championClubId: null, runnerUpClubId: null, currentRoundKey: 'r32' },
      coupeExcellence: { ties: [], championClubId: null, runnerUpClubId: null, currentRoundKey: 'r32' },
    },
    moroccoPlayoffs: { created: false },
    marMarketValueCalibrated: true,
    conmebolMarketValueCalibrated: true,
    conmebolDevMarketValueCalibrated: true,
    wageScaleV2Calibrated: true,
    jleagueMarketValueV2Calibrated: true,
    kleagueMarketValueV2Calibrated: true,
    kleagueMarketValueV3Calibrated: true,
    kleagueOvrRebalancedV1: true,
    kleagueFacilitiesV1Rebalanced: true,
    europeanMarketValueV2Calibrated: true,
    logosSyncedV2: true,
    dedupePlayerAchievementsV1: true,
    dedupeClubTrophiesV1: true,
    backfillAwardArchivesV1: true,
    fixMatchSpacingMin3DaysV1: true,
    fixAllLeaguesMatchSpacingMin3DaysV1: true,
    fixAllLeaguesMatchSpacingMin3DaysV2: true,
    resolveLeagueCupOverlapV3: true,
    backfillIntlTournamentAwardsV1: true,
    fixIntlMatchSpacingMin3DaysV1: true,
    fixIntlAwardEligibilityV2: true,
    fixKLeagueLogosV1: true,
    refreshJobCenterAllCountriesV1: true,
    backfillIntlTeamTrophiesV1: true,
    backfillAllIntlTeamTrophiesV2: true,
    recordedTrophyKeys: [],
    argentinaCups: {
      copaArgentina: { ties: [], championClubId: null, runnerUpClubId: null, currentRoundKey: 'r64' },
      trofeoCampeones: { ties: [], championClubId: null, runnerUpClubId: null, currentRoundKey: 'pending' },
      supercopaArgentina: { ties: [], championClubId: null, runnerUpClubId: null, currentRoundKey: 'pending' },
      supercopaInternacional: { ties: [], championClubId: null, runnerUpClubId: null, currentRoundKey: 'pending' },
    },
    argentinaPlayoffs: createInitialArgentinaPlayoffBracket(),
    argentinaProyeccion: createInitialArgentinaProyeccionState(),
    argentinaPromedios: {},
    argentinaZoneMap: { ...ARGENTINA_ZONE_MAP },
    lastArgentinaWinners: undefined,
    takamadoU18: {
      eastClubIds: [],
      westClubIds: [],
      finalCreated: false,
      championClubId: null,
      runnerUpClubId: null,
    },
    epaU20: {
      groups: [],
      ties: [],
      knockoutCreated: false,
      championClubId: null,
      runnerUpClubId: null,
    },
    manager: {
      name: 'Pelatih Garuda',
      birthDate: '1990-05-15',
      age: 36,
      nationality: 'Indonesia',
      careerMode: 'manager_club',
      clubId: 'persib',
      nationalTeamId: null,
      personalBalanceIdr: 250_000_000,
      monthlySalaryIdr: 85_000_000,
      reputation: 55,
      fanLoyalty: 70,
      clubOwnershipPct: 0,
      isClubPresident: false,
      coachingLicense: 'C',
      hasPersonalAgent: false,
      hasDataAnalyst: false,
      ownedAssetIds: [],
      minorityStakes: {},
      careerWins: 0,
      careerDraws: 0,
      careerLosses: 0,
      trophies: [],
    },
    inbox: [],
    lastMatchResults: [],
    lastWeekSimulatedFixtures: [],
    seasonHistory: [],
    championshipPlayoffsCreated: false,
    championshipPlayoff: { promotedClubIds: [], relegatedClubIds: [] },
    nusantaraPlayoffsCreated: false,
    englishPlayoffs: {
      en_championship: { league: 'en_championship', created: false },
      en_league_one: { league: 'en_league_one', created: false },
      en_league_two: { league: 'en_league_two', created: false },
      en_national_league: { league: 'en_national_league', created: false },
      en_national_league_north: { league: 'en_national_league_north', created: false },
      en_national_league_south: { league: 'en_national_league_south', created: false },
    },
    seasonFinished: false,
    showEndOfSeasonModal: false,
    pendingAdvanceDayAfterMatchModal: false,
    processedSeasonEndYear: null,
    isPreSeason: true,
    preSeasonDaysLeft: 31,
    scrapbookPlayerIds: [],
    clubStaff: [],
    staffMarket: [],
    setPieces: { captainId: null, penaltyId: null, freeKickId: null },
    pendingApplications: [],
    revealedJobBudgetClubIds: [],
    facilityRequests: [],
    facilityCooldownWeeks: { training: 0, academy: 0 },
    seasonAwards: [],
    sentContractReminders: [],
    processedDevAgeWindows: [],
    globalTransfers: [],
    scoutRecommendations: [],
    pendingScoutReport: null,
    playerScoutReports: {},
    pendingPlayerNegotiations: [],
    devTeamVacancies: {},
    globalJobCenterVacanciesSeeded: false,
    internationalSystem: undefined,
    interestedClubsByPlayerId: {},
    transferOfferHistoryByPlayerId: {},
  }),

  getters: {
    currentTransferWindowId(state): string {
      const m = Number(state.currentDate.slice(5, 7)) || 7
      return m >= 7 && m <= 10 ? `${state.seasonYear}-summer` : `${state.seasonYear + 1}-winter`
    },
    endOfSeasonDate(state): string {
      return `${state.seasonYear + 1}-06-30`
    },
    isAtEndOfSeasonDate(state): boolean {
      return state.currentDate >= `${state.seasonYear + 1}-06-30`
    },
    todayClubMatch(state): MatchFixture | undefined {
      if (state.manager.careerMode === 'manager_international' || !state.manager.clubId) return undefined
      const nf = this.userNextFixture
      if (!nf || nf.played) return undefined
      const d = nf.matchDate
        ? nf.matchDate
        : (() => {
            const wkDate = addWeeksToDate(`${state.seasonYear}-08-01`, Math.max(0, nf.week - 1))
            return nf.isMidweek ? addDaysToDate(wkDate, -3) : wkDate
          })()
      return d === state.currentDate ? nf : undefined
    },
    todayNationalMatch(state) {
      if (state.manager.careerMode !== 'manager_international' || !state.manager.nationalTeamId || !state.internationalSystem) {
        return undefined
      }
      const ntId = state.manager.nationalTeamId
      const wkDate = addWeeksToDate(`${state.seasonYear}-08-01`, Math.max(0, state.currentWeek - 1))
      const isMatchDate = (date: string, week: number) =>
        date === state.currentDate || (week === state.currentWeek && state.currentDate === wkDate)

      for (const t of state.internationalSystem.tournaments) {
        if (t.ageGroup !== 'Senior') continue
        for (const m of t.matches) {
          if (!m.played && (m.homeTeamId === ntId || m.awayTeamId === ntId) && isMatchDate(m.date, m.week)) {
            return m
          }
        }
      }
      for (const m of state.internationalSystem.friendlyMatches) {
        if (!m.played && (m.homeTeamId === ntId || m.awayTeamId === ntId) && isMatchDate(m.date, m.week)) {
          return m
        }
      }
      if (state.internationalSystem.wcQualification) {
        for (const c of Object.values(state.internationalSystem.wcQualification.confederations)) {
          for (const r of c.rounds) {
            for (const m of r.matches) {
              if (!m.played && (m.homeTeamId === ntId || m.awayTeamId === ntId) && isMatchDate(m.date, m.week)) {
                return m
              }
            }
          }
        }
      }
      return undefined
    },
    isTodayMatchday(): boolean {
      return Boolean(this.todayClubMatch || this.todayNationalMatch)
    },
    userTransferWindowStatus(state): TransferWindowStatus {
      const club = this.clubMap[state.manager.clubId]
      return getLeagueTransferWindowStatus(club?.league, state.currentDate, state.seasonYear)
    },
    isTransferWindowOpen(state): boolean {
      const club = this.clubMap[state.manager.clubId]
      return getLeagueTransferWindowStatus(club?.league, state.currentDate, state.seasonYear).isOpen
    },
    userClub(state): Club | undefined {
      if (!state.manager.clubId) return undefined
      return this.clubMap[state.manager.clubId]
    },
    userNationalTeam(state): NationalTeam | undefined {
      if (!state.manager.nationalTeamId) return undefined
      return state.nationalTeams.find((n) => n.id === state.manager.nationalTeamId)
    },
    currentInternationalBreak(state): { label: string; shortLabel: string } | null {
      const club = this.clubMap[state.manager.clubId]
      if (club?.clubStatus === 'Semi-Pro') return null
      return INTERNATIONAL_BREAK_WEEKS[state.currentWeek] ?? null
    },
    userSquad(state): Player[] {
      const club = this.userClub
      const isDevLeague =
        club?.league === 'en_premier_league_2' ||
        club?.league === 'id_epa_one_u20' ||
        club?.league === 'jp_prince_takamado_u18' ||
        club?.league === 'br_cbf_u20'
      return state.players
        .filter(
          (p) =>
            p.clubId === state.manager.clubId &&
            !p.isAcademy &&
            (isDevLeague || (!p.isU21Team && !p.isU20Team && !p.isU18Team))
        )
        .sort((a, b) => {
          if (a.isStarter !== b.isStarter) return a.isStarter ? -1 : 1
          if (Boolean(a.isBench) !== Boolean(b.isBench)) return a.isBench ? -1 : 1
          return b.overall - a.overall
        })
    },
    userAcademyPlayers(state): Player[] {
      return state.players
        .filter((p) => p.clubId === state.manager.clubId && Boolean(p.isAcademy))
        .sort((a, b) => b.potential - a.potential || b.overall - a.overall)
    },
    u21ParentClubIds(): string[] {
      const premierLeagueIds = this.clubs
        .filter((c) => c.league === 'en_premier_league')
        .map((c) => c.id)
      const championshipIds = this.clubs
        .filter((c) => c.league === 'en_championship')
        .slice(0, 10)
        .map((c) => c.id)
      return [...premierLeagueIds, ...championshipIds]
    },
    u21Teams(): Club[] {
      return this.u21ParentClubIds.map((parentId) => {
        const parent = this.clubs.find((c) => c.id === parentId)!
        const id = `${parent.id}-u21`
        const vac = this.devTeamVacancies?.[id]
        return {
          ...deepClone(parent),
          id,
          name: `${parent.name} U21`,
          shortName: `${parent.shortName} U21`,
          league: 'en_premier_league_2' as const,
          parentClubId: parent.id,
          ...(vac ? { managerName: vac.managerName, vacancyReason: vac.vacancyReason } : {}),
        }
      })
    },
    u21TeamByParentClubId(): (clubId: string) => Club | undefined {
      return (clubId: string) =>
        this.u21Teams.find((team) => team.parentClubId === clubId)
    },
    hasU21TeamForClub(): (clubId: string) => boolean {
      return (clubId: string) => {
        const club = this.clubs.find((item) => item.id === clubId)
        return Boolean(club?.u21TeamId) || Boolean(this.u21Teams.find((team) => team.parentClubId === clubId))
      }
    },
    userU21Players(): Player[] {
      const clubId = this.manager.clubId
      if (!clubId) return []
      const u21Id = `${clubId}-u21`
      return this.players
        .filter((p) => p.clubId === u21Id || (p.clubId === clubId && Boolean(p.isU21Team)))
        .sort((a, b) => b.overall - a.overall)
    },
    u20Teams(): Club[] {
      const list: Club[] = []
      for (const cfg of EPA_U20_TEAMS_CONFIG) {
        const parent = this.clubs.find((c) => c.id === cfg.parentClubId)
        if (parent) {
          const team = buildEpaU20ClubFromParent(parent, cfg)
          const vac = this.devTeamVacancies?.[team.id]
          if (vac) {
            team.managerName = vac.managerName
            team.vacancyReason = vac.vacancyReason
          }
          list.push(team)
        }
      }
      return list
    },
    hasU20TeamForClub(): (clubId: string) => boolean {
      return (clubId: string) => {
        const club = this.clubs.find((item) => item.id === clubId)
        return (
          Boolean(club?.hasU20Team) ||
          EPA_U20_PARENT_IDS.has(clubId) ||
          CBF_U20_PARENT_IDS.has(clubId) ||
          PRIMAVERA_1_PARENT_IDS.has(clubId)
        )
      }
    },
    primavera1Teams(): Club[] {
      return PRIMAVERA_1_TEAMS_CONFIG.map((cfg) => {
        const parent = this.clubs.find((c) => c.id === cfg.parentClubId)
        const team = buildPrimavera1Club(cfg, parent)
        const vac = this.devTeamVacancies?.[team.id]
        if (vac) {
          team.managerName = vac.managerName
          team.vacancyReason = vac.vacancyReason
        }
        return team
      })
    },
    germanU19Teams(): Club[] {
      const list: Club[] = []
      for (const pid of GERMAN_U19_PARENT_IDS) {
        const parent = this.clubs.find((c) => c.id === pid)
        if (!parent) continue
        const team = buildGermanU19Club(parent)
        const vac = this.devTeamVacancies?.[team.id]
        if (vac) {
          team.managerName = vac.managerName
          team.vacancyReason = vac.vacancyReason
        }
        list.push(team)
      }
      return list
    },
    frenchU19Teams(): Club[] {
      return FRENCH_U19_TEAMS_CONFIG.map((cfg) => {
        const parent = cfg.parentClubId ? this.clubs.find((c) => c.id === cfg.parentClubId) : undefined
        const team = buildFrenchU19Club(cfg, parent)
        const vac = this.devTeamVacancies?.[team.id]
        if (vac) {
          team.managerName = vac.managerName
          team.vacancyReason = vac.vacancyReason
        }
        return team
      })
    },
    dutchO21Teams(): Club[] {
      return DUTCH_O21_CLUBS.map((c) => {
        const team = deepClone(c)
        team.logoUrl = getClubLogoUrl(team.id, team.parentClubId)
        const vac = this.devTeamVacancies?.[team.id]
        if (vac) {
          team.managerName = vac.managerName
          team.vacancyReason = vac.vacancyReason
        }
        return team
      })
    },
    hasU19TeamForClub(): (clubId: string) => boolean {
      return (clubId: string) =>
        (GERMAN_U19_PARENT_IDS as readonly string[]).includes(clubId) ||
        FRENCH_U19_PARENT_IDS.has(clubId)
    },
    userU19Players(): Player[] {
      const clubId = this.manager.clubId
      if (!clubId) return []
      const u19Id = `${clubId}-u19`
      return this.players
        .filter((p) => p.clubId === u19Id || (p.clubId === clubId && Boolean(p.isU19Team)))
        .sort((a, b) => b.overall - a.overall)
    },
    cbfU20Teams(): Club[] {
      return CBF_U20_TEAMS_CONFIG.map((cfg) => {
        const parent = this.clubs.find((c) => c.id === cfg.parentClubId)
        const team = buildCbfU20Club(cfg, parent)
        const vac = this.devTeamVacancies?.[team.id]
        if (vac) {
          team.managerName = vac.managerName
          team.vacancyReason = vac.vacancyReason
        }
        return team
      })
    },
    userU20Players(): Player[] {
      const clubId = this.manager.clubId
      if (!clubId) return []
      const u20Id = `${clubId}-u20`
      const proyId = `${clubId}-proyeccion`
      return this.players
        .filter((p) => p.clubId === u20Id || p.clubId === proyId || (p.clubId === clubId && Boolean(p.isU20Team)))
        .sort((a, b) => b.overall - a.overall)
    },
    argentinaProyeccionTeams(): Club[] {
      return ARGENTINA_PROYECCION_TEAMS_CONFIG.map((cfg) => {
        const parent = this.clubs.find((c) => c.id === cfg.parentClubId)
        const team = buildArgentinaProyeccionClub(cfg, parent)
        const vac = this.devTeamVacancies?.[team.id]
        if (vac) {
          team.managerName = vac.managerName
          team.vacancyReason = vac.vacancyReason
        }
        return team
      })
    },
    u18Teams(): Club[] {
      return TAKAMADO_U18_TEAMS_CONFIG.map((cfg) => {
        const parent = cfg.parentClubId ? this.clubs.find((c) => c.id === cfg.parentClubId) : undefined
        const team = buildTakamadoU18Club(cfg, parent)
        const vac = this.devTeamVacancies?.[team.id]
        if (vac) {
          team.managerName = vac.managerName
          team.vacancyReason = vac.vacancyReason
        }
        return team
      })
    },
    hasU18TeamForClub(): (clubId: string) => boolean {
      return (clubId: string) => {
        const club = this.clubs.find((item) => item.id === clubId)
        return Boolean(club?.hasU18Team) || TAKAMADO_U18_PARENT_IDS.has(clubId)
      }
    },
    userU18Players(): Player[] {
      const clubId = this.manager.clubId
      if (!clubId) return []
      const u18Id = `${clubId}-u18`
      return this.players
        .filter((p) => p.clubId === u18Id || (p.clubId === clubId && Boolean(p.isU18Team)))
        .sort((a, b) => b.overall - a.overall)
    },
    hasBTeamForClub(): (clubId: string) => boolean {
      return (clubId: string) => {
        const club = this.clubs.find((item) => item.id === clubId)
        return Boolean(club?.hasBTeam && club?.bTeamId)
      }
    },
    userBTeamPlayers(): Player[] {
      const club = this.userClub
      if (!club?.hasBTeam || !club.bTeamId) return []
      return this.players
        .filter((p) => p.clubId === club.bTeamId || (p.clubId === club.id && Boolean(p.isBTeam)))
        .sort((a, b) => b.overall - a.overall)
    },
    userLoanedOutPlayers(state): Player[] {
      return state.players
        .filter((p) => p.contractStatus === 'on_loan' && p.loanInfo?.originClubId === state.manager.clubId)
        .sort((a, b) => b.overall - a.overall)
    },
    userSquadCap(): { allowed: boolean; count: number; max: number; status: 'ok' | 'warning' | 'full' } {
      const league = this.userClub?.league
      const count = this.players.filter(
        (p) =>
          p.clubId === this.manager.clubId &&
          !p.isAcademy &&
          !p.isU21Team &&
          !p.isU20Team &&
          !p.isU18Team &&
          !p.isBTeam &&
          !isU21ExemptFromEnglishQuota(p, league)
      ).length
      return validateSquadCap(count, league)
    },
    userActiveWageBillWeeklyIdr(state): number {
      const cid = state.manager.clubId
      if (!cid) return 0
      let total = 0
      for (const p of state.players) {
        if (p.isAcademy) continue
        if (p.clubId === cid) {
          if (p.contractStatus === 'on_loan' && p.loanInfo) {
            total += Math.round(p.wageWeeklyIdr * (p.loanInfo.wageSplitPct / 100))
          } else {
            total += p.wageWeeklyIdr
          }
        } else if (p.contractStatus === 'on_loan' && p.loanInfo?.originClubId === cid) {
          total += Math.round(p.wageWeeklyIdr * ((100 - p.loanInfo.wageSplitPct) / 100))
        }
      }
      return total
    },
    userTotalWageCapWeeklyIdr(): number {
      const club = this.userClub
      if (!club) return 0
      return club.wageCapWeeklyIdr ?? club.wageBudgetWeeklyIdr
    },
    userRemainingWageWeeklyIdr(): number {
      return this.userTotalWageCapWeeklyIdr - this.userActiveWageBillWeeklyIdr
    },
    seasonLabel(state): string {
      return `${state.seasonYear}/${state.seasonYear + 1}`
    },
    clubMap(state): Record<string, Club> {
      const map: Record<string, Club> = {}
      for (const c of state.clubs) map[c.id] = c
      for (const c of this.u21Teams) map[c.id] = c
      for (const c of this.u20Teams) map[c.id] = c
      for (const c of this.cbfU20Teams) map[c.id] = c
      for (const c of this.argentinaProyeccionTeams) map[c.id] = c
      for (const c of this.primavera1Teams) map[c.id] = c
      for (const c of this.germanU19Teams) map[c.id] = c
      for (const c of this.frenchU19Teams) map[c.id] = c
      for (const c of this.dutchO21Teams) map[c.id] = c
      for (const c of this.u18Teams) map[c.id] = c
      return map
    },
    allManageableClubs(state): Club[] {
      return [...state.clubs, ...this.u21Teams, ...this.u20Teams, ...this.cbfU20Teams, ...this.argentinaProyeccionTeams, ...this.primavera1Teams, ...this.germanU19Teams, ...this.frenchU19Teams, ...this.dutchO21Teams, ...this.u18Teams]
    },
    userNextFixture(state): MatchFixture | undefined {
      return state.fixtures
        .filter(
          (f) =>
            !f.played &&
            (f.homeClubId === state.manager.clubId || f.awayClubId === state.manager.clubId)
        )
        .sort((a, b) => a.week - b.week || (a.isMidweek ? 0 : 1) - (b.isMidweek ? 0 : 1))[0]
    },
    unreadInboxCount(state): number {
      return state.inbox.filter((m) => !m.read).length
    },
    totalPassiveIncomeMonthly(state): number {
      let total = 0
      for (const assetId of state.manager.ownedAssetIds) {
        const asset = PERSONAL_ASSETS.find((a) => a.id === assetId)
        if (asset?.monthlyIncomeIdr) total += asset.monthlyIncomeIdr
      }
      // Minority stakes dividend (~0.4% of club budget per 1% stake monthly)
      for (const [cid, pct] of Object.entries(state.manager.minorityStakes)) {
        const c = state.clubs.find((cl) => cl.id === cid)
        if (c) total += Math.round((c.valuationIdr * 0.0008 * pct))
      }
      return total
    },
  },

  actions: {
    startNewCareer(options: {
      careerMode: CareerStartMode
      managerName: string
      birthDate: string
      nationality: string
      coachingLicense: 'C' | 'B' | 'A' | 'Pro'
      clubId: string | null
      nationalTeamId: string | null
      twoLeggedCup: boolean
    }) {
      const clubs = deepClone(CLUBS_DATA)
      const reserveClubs = deepClone(RESERVE_CLUBS_DATA)
      const englishClubs = deepClone(ENGLISH_CLUBS_DATA)
      const englishNorthReserveClubs = deepClone(ENGLISH_NORTH_RESERVE_CLUBS_DATA)
      const englishSouthReserveClubs = deepClone(ENGLISH_SOUTH_RESERVE_CLUBS_DATA)
      const japaneseClubs = deepClone(JAPANESE_CLUBS_DATA)
      const spanishClubs = deepClone(SPANISH_CLUBS)
      const brazilianClubs = deepClone(BRAZILIAN_CLUBS)
      const italianClubs = deepClone(ITALIAN_CLUBS)
      const germanClubs = deepClone(GERMAN_CLUBS)
      const frenchClubs = deepClone(FRENCH_CLUBS)
      const frenchN1ReserveClubs = deepClone(FRENCH_N1_RESERVE_POOL)
      const dutchClubs = deepClone(DUTCH_CLUBS)
      const dutchO21Clubs = deepClone(DUTCH_O21_CLUBS)
      const koreanClubs = deepClone(KOREAN_CLUBS)
      const saudiClubs = deepClone(SAUDI_CLUBS_DATA)
      const moroccanClubs = deepClone(MOROCCAN_CLUBS_DATA)
      const argentinaClubs = deepClone(ARGENTINA_CLUBS)
      for (const c of [
        ...clubs,
        ...reserveClubs,
        ...englishClubs,
        ...englishNorthReserveClubs,
        ...englishSouthReserveClubs,
        ...japaneseClubs,
        ...spanishClubs,
        ...brazilianClubs,
        ...italianClubs,
        ...germanClubs,
        ...frenchClubs,
        ...frenchN1ReserveClubs,
        ...dutchClubs,
        ...dutchO21Clubs,
        ...koreanClubs,
        ...saudiClubs,
        ...moroccanClubs,
        ...argentinaClubs,
      ]) {
        c.logoUrl = getClubLogoUrl(c.id, c.parentClubId)
      }
      const nationalTeams = deepClone(NATIONAL_TEAMS_DATA)
      resetUsedPlayerNames()
      const players = generateInitialPlayers([
        ...clubs,
        ...reserveClubs,
        ...englishClubs,
        ...englishNorthReserveClubs,
        ...englishSouthReserveClubs,
        ...japaneseClubs,
        ...spanishClubs,
        ...brazilianClubs,
        ...italianClubs,
        ...germanClubs,
        ...frenchClubs,
        ...frenchN1ReserveClubs,
        ...dutchClubs,
        ...dutchO21Clubs,
        ...koreanClubs,
        ...saudiClubs,
        ...moroccanClubs,
        ...argentinaClubs,
      ])

      // Auto-populate initial 23-man callups & coach status for each National Team
      const vacantNatReasons: Record<string, VacancyReason> = {
        nat_idn: 'Kontrak Berakhir',
        nat_mas: 'Dipecat',
        nat_tha: 'Putus Kontrak',
      }
      for (const nt of nationalTeams) {
        nt.calledPlayerIds = players
          .filter((p) => p.nationality === nt.nationality)
          .sort((a, b) => b.overall - a.overall)
          .slice(0, 23)
          .map((p) => p.id)

        if (vacantNatReasons[nt.id] && nt.id !== options.nationalTeamId) {
          nt.managerName = null
          nt.vacancyReason = vacantNatReasons[nt.id]
        } else {
          nt.managerName = nt.id === options.nationalTeamId ? options.managerName.trim() || 'Pelatih Garuda' : `Pelatih ${nt.name}`
          nt.vacancyReason = undefined
        }
      }

      // Mark initial vacant clubs across all countries & leagues (headCoach === null)
      const activeClubs = [...clubs, ...englishClubs, ...japaneseClubs, ...spanishClubs, ...brazilianClubs, ...italianClubs, ...germanClubs, ...frenchClubs, ...dutchClubs, ...koreanClubs, ...saudiClubs, ...moroccanClubs, ...argentinaClubs]
      for (const c of activeClubs) {
        if (INITIAL_VACANT_CLUBS[c.id] && c.id !== options.clubId) {
          c.managerName = null
          c.vacancyReason = INITIAL_VACANT_CLUBS[c.id]
        }
      }
      const nextDevVacancies: Record<string, { managerName: string | null; vacancyReason?: VacancyReason }> = {}
      for (const [devId, reason] of Object.entries(INITIAL_VACANT_DEV_TEAMS)) {
        if (devId !== options.clubId) {
          nextDevVacancies[devId] = { managerName: null, vacancyReason: reason }
        }
      }
      this.devTeamVacancies = nextDevVacancies
      this.globalJobCenterVacanciesSeeded = true

      const chosenClub = options.clubId ? activeClubs.find((c) => c.id === options.clubId) : undefined
      const chosenNat = options.nationalTeamId
        ? nationalTeams.find((n) => n.id === options.nationalTeamId)
        : undefined

      const licenseRepBonus =
        options.coachingLicense === 'Pro'
          ? 22
          : options.coachingLicense === 'A'
            ? 14
            : options.coachingLicense === 'B'
              ? 7
              : 0

      const baseRep = chosenClub
        ? chosenClub.league === 'super_league'
          ? 62
          : chosenClub.league === 'championship'
            ? 52
            : chosenClub.league === 'sa_pro_league'
              ? 68
              : chosenClub.league === 'sa_first_division'
                ? 56
                : chosenClub.league === 'ma_botola_pro'
                  ? 62
                  : chosenClub.league === 'ma_botola_2'
                    ? 50
                    : chosenClub.league === 'ar_liga_profesional'
                      ? 66
                      : chosenClub.league === 'ar_primera_nacional'
                        ? 54
                        : chosenClub.league === 'fr_ligue_1'
                          ? 68
                          : chosenClub.league === 'fr_ligue_2'
                            ? 58
                            : chosenClub.league === 'fr_ligue_3'
                              ? 50
                              : chosenClub.league === 'nl_eredivisie'
                                ? 66
                                : chosenClub.league === 'nl_eerste_divisie'
                                  ? 56
                                  : chosenClub.league === 'nl_tweede_divisie'
                                    ? 46
                                    : chosenClub.league === 'kr_k_league_1'
                                      ? 64
                                      : chosenClub.league === 'kr_k_league_2'
                                        ? 54
                                        : chosenClub.league === 'kr_k3_league' || chosenClub.league === 'kr_k4_league'
                                          ? 44
                                          : 44
        : chosenNat
          ? 68
          : 40

      const baseSalary = chosenClub
        ? chosenClub.league === 'en_premier_league'
          ? 650_000_000
          : chosenClub.league === 'en_championship'
            ? 260_000_000
            : chosenClub.league === 'en_league_one'
              ? 130_000_000
              : chosenClub.league === 'en_league_two'
                ? 75_000_000
                : chosenClub.league.startsWith('en_national')
                  ? 40_000_000
                  : chosenClub.league === 'sa_pro_league'
                    ? 220_000_000
                    : chosenClub.league === 'sa_first_division'
                      ? 85_000_000
                      : chosenClub.league === 'ma_botola_pro'
                        ? 95_000_000
                        : chosenClub.league === 'ma_botola_2'
                          ? 42_000_000
                          : chosenClub.league === 'ar_liga_profesional'
                            ? 145_000_000
                            : chosenClub.league === 'ar_primera_nacional'
                              ? 52_000_000
                              : chosenClub.league === 'fr_ligue_1'
                                ? 420_000_000
                                : chosenClub.league === 'fr_ligue_2'
                                  ? 160_000_000
                                  : chosenClub.league === 'fr_ligue_3'
                                    ? 75_000_000
                                    : chosenClub.league === 'fr_national_1'
                                      ? 38_000_000
                                      : chosenClub.league === 'nl_eredivisie'
                                        ? 320_000_000
                                        : chosenClub.league === 'nl_eerste_divisie'
                                          ? 120_000_000
                                          : chosenClub.league === 'nl_tweede_divisie'
                                            ? 42_000_000
                                            : chosenClub.league === 'kr_k_league_1'
                                              ? 180_000_000
                                              : chosenClub.league === 'kr_k_league_2'
                                                ? 85_000_000
                                                : chosenClub.league === 'kr_k3_league' || chosenClub.league === 'kr_k4_league'
                                                  ? 36_000_000
                                                  : chosenClub.league === 'super_league'
                        ? 120_000_000
                        : chosenClub.league === 'championship'
                          ? 65_000_000
                          : 32_000_000
        : chosenNat
          ? 95_000_000
          : 0

      const birthYear = Number(options.birthDate.slice(0, 4)) || 1990
      const calcAge = Math.max(24, Math.min(72, 2026 - birthYear))

      const isPresident = options.careerMode === 'president'
      const ownedAssets: string[] = []
      if (options.coachingLicense === 'B') ownedAssets.push('license_b')
      if (options.coachingLicense === 'A') ownedAssets.push('license_b', 'license_a')
      if (options.coachingLicense === 'Pro') ownedAssets.push('license_b', 'license_a', 'license_pro')

      this.initialized = true
      this.seasonYear = 2026
      this.currentWeek = 1
      this.isPreSeason = true
      this.preSeasonDaysLeft = 14
      this.currentDate = '2026-07-18'
      this.clubs = [...clubs, ...englishClubs, ...japaneseClubs, ...spanishClubs, ...brazilianClubs, ...italianClubs, ...germanClubs, ...frenchClubs, ...dutchClubs, ...koreanClubs, ...saudiClubs, ...moroccanClubs, ...argentinaClubs]
      const premierLeagueParentIds = this.clubs
        .filter((c) => c.league === 'en_premier_league')
        .map((c) => c.id)
      const championshipParentIds = this.clubs
        .filter((c) => c.league === 'en_championship')
        .slice(0, 10)
        .map((c) => c.id)
      for (const club of this.clubs) {
        if ([...premierLeagueParentIds, ...championshipParentIds].includes(club.id)) {
          club.hasU21Team = true
          club.u21TeamId = `${club.id}-u21`
        }
        if (EPA_U20_PARENT_IDS.has(club.id) || PRIMAVERA_1_PARENT_IDS.has(club.id)) {
          club.hasU20Team = true
          club.u20TeamId = `${club.id}-u20`
        }
        if (ARGENTINA_PROYECCION_PARENT_IDS.has(club.id)) {
          club.hasU20Team = true
          club.u20TeamId = `${club.id}-proyeccion`
        }
        if (TAKAMADO_U18_PARENT_IDS.has(club.id)) {
          club.hasU18Team = true
          club.u18TeamId = `${club.id}-u18`
        }
        if (FRENCH_U19_PARENT_IDS.has(club.id)) {
          club.hasU19Team = true
          club.u19TeamId = `${club.id}-u19`
        }
      }
      this.reserveClubs = reserveClubs
      this.englishNorthReserveClubs = englishNorthReserveClubs
      this.englishSouthReserveClubs = englishSouthReserveClubs
      this.frenchN1ReserveClubs = frenchN1ReserveClubs
      this.nationalTeams = nationalTeams
      const u21Players = generateAllU21Players(this.u21Teams, this.currentDate)
      const u20Players = generateAllU20Players(this.u20Teams, this.currentDate)
      const cbfU20Players = generateAllCbfU20Players(this.cbfU20Teams, this.currentDate)
      const arProyeccionPlayers = generateAllCbfU20Players(this.argentinaProyeccionTeams, this.currentDate)
      const primavera1Players = generateAllPrimavera1Players(this.primavera1Teams, this.currentDate)
      const germanU19Players = generateAllGermanU19Players(this.germanU19Teams, this.currentDate)
      const frenchU19Players = generateAllFrenchU19Players(this.frenchU19Teams, this.currentDate)
      const u18Players = generateAllU18Players(this.u18Teams, this.currentDate)
      this.players = [...players, ...u21Players, ...u20Players, ...cbfU20Players, ...arProyeccionPlayers, ...primavera1Players, ...germanU19Players, ...frenchU19Players, ...u18Players]
      this.argentinaZoneMap = { ...ARGENTINA_ZONE_MAP }
      this.argentinaPromedios = createInitialArgentinaPromedios(this.clubs)
      this.lastArgentinaWinners = undefined
      ensureGermanHomegrownFlags(this.clubs, this.players)
      this.championshipPlayoffsCreated = false
      this.championshipPlayoff = { promotedClubIds: [], relegatedClubIds: [] }
      this.nusantaraPlayoffsCreated = false
      this.processedDevAgeWindows = []
      this.englishPlayoffs = {
        en_championship: { league: 'en_championship', created: false },
        en_league_one: { league: 'en_league_one', created: false },
        en_league_two: { league: 'en_league_two', created: false },
        en_national_league: { league: 'en_national_league', created: false },
        en_national_league_north: { league: 'en_national_league_north', created: false },
        en_national_league_south: { league: 'en_national_league_south', created: false },
      }
      this.japanesePlayoffsCreated = false
      this.japanesePlayoffs = {
        jp_j2_league: { league: 'jp_j2_league', created: false },
        jp_j3_league: { league: 'jp_j3_league', created: false },
      }
      this.spanishPlayoffs = {
        es_laliga2: { league: 'es_laliga2', created: false },
        es_primera_fed_g1: { league: 'es_primera_fed_g1', created: false },
        es_primera_fed_g2: { league: 'es_primera_fed_g2', created: false },
      }
      this.brazilianSerieBPlayoff = { created: false }
      this.brazilianSerieC = { stage2Created: false, groupBClubIds: [], groupCClubIds: [], finalCreated: false, championClubId: null }
      this.brazilianU20 = { knockoutCreated: false, ties: [], championClubId: null, runnerUpClubId: null }
      this.seasonFinished = false
      this.showEndOfSeasonModal = false
      this.processedSeasonEndYear = null
      this.seasonHistory = []
      this.lastMatchResults = []
      this.scrapbookPlayerIds = []
      this.pendingApplications = []
      this.pendingPlayerNegotiations = []
      this.revealedJobBudgetClubIds = []
      this.facilityRequests = []
      this.facilityCooldownWeeks = { training: 0, academy: 0 }
      this.interestedClubsByPlayerId = {}
      this.transferOfferHistoryByPlayerId = {}
      this.initClubStaff(chosenClub?.reputation ?? 60)
      this.setPieces = { captainId: null, penaltyId: null, freeKickId: null }
      this.syncClubWageCaps()
      this.syncJapaneseClubBudgets()
      this.syncKoreanClubBudgets()
      this.syncEuropeanClubBudgets()

      this.manager = {
        name: options.managerName.trim() || 'Pelatih Garuda',
        birthDate: options.birthDate || '1990-05-15',
        age: calcAge,
        nationality: options.nationality || 'Indonesia',
        careerMode: options.careerMode,
        clubId: chosenClub?.id ?? '',
        nationalTeamId: chosenNat?.id ?? null,
        personalBalanceIdr: isPresident ? 2_500_000_000 : 300_000_000,
        monthlySalaryIdr: baseSalary,
        reputation: Math.min(95, baseRep + licenseRepBonus),
        fanLoyalty: chosenClub?.fanLoyalty ?? 70,
        clubOwnershipPct: isPresident ? 55 : 0,
        isClubPresident: isPresident,
        coachingLicense: options.coachingLicense,
        hasPersonalAgent: false,
        hasDataAnalyst: false,
        ownedAssetIds: ownedAssets,
        minorityStakes: {},
        careerWins: 0,
        careerDraws: 0,
        careerLosses: 0,
        trophies: [],
      }

      if (chosenClub) {
        chosenClub.managerName = this.manager.name
        chosenClub.vacancyReason = undefined
      }

      this.setupSeasonCompetitions()

      const welcomeTitle =
        options.careerMode === 'president'
          ? `Selamat Datang, Club President ${chosenClub?.name ?? ''}!`
          : options.careerMode === 'manager_international'
            ? `Resmi Menukangi ${chosenNat?.name ?? 'Tim Nasional'}!`
            : options.careerMode === 'manager_unemployed'
              ? 'Memulai Karier Sebagai Pelatih Bebas (Unemployed)'
              : `Selamat Datang di ${chosenClub?.name ?? ''}!`

      const welcomeBody =
        options.careerMode === 'president'
          ? `Anda resmi mengakuisisi 55% saham ${chosenClub?.name ?? ''} dan menjabat sebagai Club President & Manager.`
          : options.careerMode === 'manager_international'
            ? `Federasi menunjuk Anda sebagai pelatih ${chosenNat?.name ?? ''}. Target: ${chosenNat?.target ?? ''}.`
            : options.careerMode === 'manager_unemployed'
              ? 'Anda memulai karier dari nol. Buka menu Job Center untuk melamar ke klub yang membutuhkan pelatih baru.'
              : `Dewan direksi resmi menunjuk Anda sebagai manajer ${chosenClub?.name ?? ''} untuk musim 2026/2027.`

      this.inbox = [
        {
          id: 'welcome_1',
          date: this.currentDate,
          title: welcomeTitle,
          body: welcomeBody,
          category: 'board',
          read: false,
        },
      ]

      this.saveGame()
    },

    setupSeasonCompetitions(prevSuperTop2Ids?: string[]) {
      const leagueFixtures = generateInitialLeagueFixtures(this.clubs, this.seasonYear)
      const premierLeague2Fixtures = generatePremierLeague2Fixtures(
        this.u21Teams.map((club) => club.id),
        this.seasonYear
      )
      const { cupState, cupFixtures } = initializeILeagueCup(this.clubs, prevSuperTop2Ids)
      const { state: enCupsState, fixtures: enCupFixtures } = initEnglishCups(this.clubs, this.lastEnglishWinners)
      const { state: jpCupsState, fixtures: jpCupFixtures } = initJapaneseCups(this.clubs)
      const { spanishCups: esCupsState, fixtures: esCupFixtures } = initializeSpanishCups(
        this.clubs,
        this.seasonYear,
        this.lastSpanishWinners
      )
      const { brazilianCups: brCupsState, fixtures: brCupFixtures } = initializeBrazilianCups(
        this.clubs,
        this.lastBrazilianWinners
      )
      const { state: itCupsState, fixtures: itCupFixtures } = initializeItalianCups(
        this.clubs,
        this.lastItalianWinners
      )
      const itLeagueFixtures = generateItalianLeagueFixtures(this.clubs, this.seasonYear)
      const primaveraIds = PRIMAVERA_1_TEAMS_CONFIG.map((t) => t.id)
      const primaveraFixtures = generatePrimavera1Fixtures(primaveraIds, this.seasonYear)
      const { cups: deCupsState, fixtures: deCupFixtures } = initializeGermanCups(
        this.clubs,
        this.lastGermanWinners
      )
      const deLeagueFixtures = generateGermanLeagueFixtures(this.clubs, this.seasonYear)
      const { state: deU19State, fixtures: deU19Fixtures } = initializeGermanU19(this.germanU19Teams)
      const { cups: frCupsState, fixtures: frCupFixtures } = initializeFrenchCups(
        this.clubs,
        this.lastFrenchWinners
      )
      const frLeagueFixtures = generateFrenchLeagueFixtures(this.clubs, this.seasonYear)
      const { state: frU19State, fixtures: frU19Fixtures } = initializeFrenchU19Groups(this.frenchU19Teams)
      const { cups: nlCupsState, fixtures: nlCupFixtures } = generateDutchCups(
        this.clubs,
        this.lastDutchWinners?.eredivisieChampionId ?? undefined,
        this.lastDutchWinners?.knvbBekerChampionId ?? undefined,
        this.lastDutchWinners?.eredivisieRunnerUpId ?? undefined
      )
      const nlLeagueFixtures = generateDutchLeagueFixtures(this.clubs, this.seasonYear)
      const { state: nlO21State, fixtures: nlO21Fixtures } = generateDutchO21Season(this.dutchO21Teams)
      const { cups: krCupsState, fixtures: krCupFixtures } = generateKoreanCups(
        this.clubs,
        this.lastKoreanWinners?.k1ChampionId ?? undefined,
        this.lastKoreanWinners?.koreaCupChampionId ?? undefined,
        this.lastKoreanWinners?.k1RunnerUpId ?? undefined
      )
      const krLeagueFixtures = generateKoreanLeagueFixtures(this.clubs, this.seasonYear)
      const { cups: saCupsState, fixtures: saCupFixtures } = initializeSaudiCups(
        this.clubs,
        this.lastSaudiWinners
      )
      const saLeagueFixtures = generateSaudiLeagueFixtures(this.clubs, this.seasonYear)
      const { cups: maCupsState, fixtures: maCupFixtures } = initializeMoroccoCups(this.clubs)
      const maLeagueFixtures = generateMoroccoLeagueFixtures(this.clubs, this.seasonYear)
      const arZoneMap = this.argentinaZoneMap && Object.keys(this.argentinaZoneMap).length > 0 ? this.argentinaZoneMap : ARGENTINA_ZONE_MAP
      const arProyIds = this.argentinaProyeccionTeams.map((t) => t.id)
      const { state: arCupsState, fixtures: arCupFixtures } = createInitialArgentinaCupsState(this.clubs, this.lastArgentinaWinners)
      const arLeagueFixtures = generateArgentinaLeagueFixtures(this.clubs, arZoneMap, arProyIds, this.seasonYear)
      const cbfU20Ids = CBF_U20_TEAMS_CONFIG.map((t) => t.id)
      const cbfU20Fixtures = generateCbfU20Fixtures(cbfU20Ids, this.seasonYear)
      const epaGroups: EpaU20State['groups'] = [
        {
          name: 'Grup A',
          compKey: 'id_epa_u20_a',
          clubIds: EPA_U20_TEAMS_CONFIG.filter((t) => t.group === 'Grup A').map((t) => t.u20Id),
        },
        {
          name: 'Grup B',
          compKey: 'id_epa_u20_b',
          clubIds: EPA_U20_TEAMS_CONFIG.filter((t) => t.group === 'Grup B').map((t) => t.u20Id),
        },
        {
          name: 'Grup C',
          compKey: 'id_epa_u20_c',
          clubIds: EPA_U20_TEAMS_CONFIG.filter((t) => t.group === 'Grup C').map((t) => t.u20Id),
        },
      ]
      const epaU20Fixtures = generateEpaU20GroupFixtures(epaGroups, this.seasonYear)
      const u18EastIds = TAKAMADO_U18_TEAMS_CONFIG.filter((t) => t.group === 'East').map((t) => t.id)
      const u18WestIds = TAKAMADO_U18_TEAMS_CONFIG.filter((t) => t.group === 'West').map((t) => t.id)
      const u18Fixtures = generateTakamadoU18Fixtures(u18EastIds, u18WestIds, this.seasonYear)

      this.fixtures = [
        ...leagueFixtures,
        ...premierLeague2Fixtures,
        ...cupFixtures,
        ...enCupFixtures,
        ...jpCupFixtures,
        ...esCupFixtures,
        ...brCupFixtures,
        ...itLeagueFixtures,
        ...itCupFixtures,
        ...primaveraFixtures,
        ...deLeagueFixtures,
        ...deCupFixtures,
        ...deU19Fixtures,
        ...frLeagueFixtures,
        ...frCupFixtures,
        ...frU19Fixtures,
        ...nlLeagueFixtures,
        ...nlCupFixtures,
        ...nlO21Fixtures,
        ...krLeagueFixtures,
        ...krCupFixtures,
        ...saLeagueFixtures,
        ...saCupFixtures,
        ...maLeagueFixtures,
        ...maCupFixtures,
        ...arLeagueFixtures,
        ...arCupFixtures,
        ...epaU20Fixtures,
        ...cbfU20Fixtures,
        ...u18Fixtures,
      ]
      enforceMin3DayMatchSpacing(this.fixtures, this.seasonYear)
      this.fixtures.sort((a, b) =>
        this.getFixtureExactDate(a).localeCompare(this.getFixtureExactDate(b))
      )
      this.cup = cupState
      this.englishCups = enCupsState
      this.japaneseCups = jpCupsState
      this.spanishCups = esCupsState
      this.brazilianCups = brCupsState
      this.italianCups = itCupsState
      this.germanCups = deCupsState
      this.germanU19 = deU19State
      this.germanPlayoffs = { created: false }
      this.frenchCups = frCupsState
      this.frenchU19 = frU19State
      this.frenchPlayoffs = {
        ligue2PrelimCreated: false,
        ligue2FinalCreated: false,
        barrage12Created: false,
        barrage23Created: false,
      }
      this.dutchCups = nlCupsState
      this.dutchO21 = nlO21State
      this.dutchPlayoffs = createInitialDutchPlayoffState()
      this.koreanCups = krCupsState
      this.koreanPlayoffs = createInitialKoreanPlayoffState()
      this.saudiCups = saCupsState
      this.saudiPlayoffs = { created: false }
      this.moroccoCups = maCupsState
      this.moroccoPlayoffs = { created: false }
      this.marMarketValueCalibrated = true
      this.conmebolMarketValueCalibrated = true
      this.conmebolDevMarketValueCalibrated = true
      this.wageScaleV2Calibrated = true
      this.jleagueMarketValueV2Calibrated = true
      this.kleagueMarketValueV2Calibrated = true
      this.kleagueMarketValueV3Calibrated = true
      this.kleagueOvrRebalancedV1 = true
      this.kleagueFacilitiesV1Rebalanced = true
      this.europeanMarketValueV2Calibrated = true
      this.logosSyncedV2 = true
      this.uniquePlayerNamesV1Migrated = true
      this.nedAcademyNationalityV1Fixed = true
      this.dedupePlayerAchievementsV1 = true
      this.dedupeClubTrophiesV1 = true
      this.backfillAwardArchivesV1 = true
      this.fixMatchSpacingMin3DaysV1 = true
      this.fixAllLeaguesMatchSpacingMin3DaysV1 = true
      this.fixAllLeaguesMatchSpacingMin3DaysV2 = true
      this.resolveLeagueCupOverlapV3 = true
      this.backfillIntlTournamentAwardsV1 = true
      this.fixIntlMatchSpacingMin3DaysV1 = true
      this.fixIntlAwardEligibilityV2 = true
      this.fixKLeagueLogosV1 = true
      this.refreshJobCenterAllCountriesV1 = true
      this.backfillIntlTeamTrophiesV1 = true
      this.backfillAllIntlTeamTrophiesV2 = true
      this.recordedTrophyKeys = []
      this.argentinaCups = arCupsState
      this.argentinaPlayoffs = createInitialArgentinaPlayoffBracket()
      this.argentinaProyeccion = createInitialArgentinaProyeccionState()
      this.takamadoU18 = {
        eastClubIds: u18EastIds,
        westClubIds: u18WestIds,
        finalCreated: false,
        championClubId: null,
        runnerUpClubId: null,
      }
      this.epaU20 = {
        groups: epaGroups,
        ties: [],
        knockoutCreated: false,
        championClubId: null,
        runnerUpClubId: null,
      }

      // Auto-select 3 foreign players for I.League Cup (AI clubs lock immediately; user club can customize until first cup match)
      for (const c of this.clubs) {
        if (c.league === 'super_league' || c.league === 'championship') {
          c.registeredCupForeignPlayerIds = autoSelectCupForeignIds(c, this.players)
          c.cupForeignLocked = c.id !== this.manager.clubId
        } else {
          c.registeredCupForeignPlayerIds = []
          c.cupForeignLocked = false
        }
      }
      this.championshipPlayoffsCreated = false
      this.championshipPlayoff = { promotedClubIds: [], relegatedClubIds: [] }
      this.nusantaraPlayoffsCreated = false
      this.processedDevAgeWindows = []
      this.internationalSystem = initializeInternationalSeason(
        this.nationalTeams,
        this.seasonYear,
        this.seasonLabel,
        this.internationalSystem?.championsHistory ?? [],
        this.internationalSystem?.wcQualification,
        this.internationalSystem?.uefaNationsLeagueTiers,
        this.internationalSystem?.concacafNationsLeagueTiers
      )
      this.englishPlayoffs = {
        en_championship: { league: 'en_championship', created: false },
        en_league_one: { league: 'en_league_one', created: false },
        en_league_two: { league: 'en_league_two', created: false },
        en_national_league: { league: 'en_national_league', created: false },
        en_national_league_north: { league: 'en_national_league_north', created: false },
        en_national_league_south: { league: 'en_national_league_south', created: false },
      }
      this.japanesePlayoffsCreated = false
      this.japanesePlayoffs = {
        jp_j2_league: { league: 'jp_j2_league', created: false },
        jp_j3_league: { league: 'jp_j3_league', created: false },
      }
      this.spanishPlayoffs = {
        es_laliga2: { league: 'es_laliga2', created: false },
        es_primera_fed_g1: { league: 'es_primera_fed_g1', created: false },
        es_primera_fed_g2: { league: 'es_primera_fed_g2', created: false },
      }
      this.brazilianSerieBPlayoff = { created: false }
      this.brazilianSerieC = { stage2Created: false, groupBClubIds: [], groupCClubIds: [], finalCreated: false, championClubId: null }
      this.brazilianU20 = { knockoutCreated: false, ties: [], championClubId: null, runnerUpClubId: null }
      this.italianSerieBPlayoff = { prelimCreated: false, sfCreated: false, finalCreated: false, playoutCreated: false }
      this.italianSerieCPlayoff = { created: false, sfCreated: false, finalCreated: false, qfIds: [], sfIds: [] }
      this.seasonFinished = false
      this.showEndOfSeasonModal = false

      const superIds = this.clubs.filter((c) => c.league === 'super_league').map((c) => c.id)
      const baratIds = this.clubs
        .filter((c) => c.league === 'championship' && c.group === 'Barat')
        .map((c) => c.id)
      const timurIds = this.clubs
        .filter((c) => c.league === 'championship' && c.group === 'Timur')
        .map((c) => c.id)
      const nusAIds = this.clubs
        .filter((c) => c.league === 'liga_nusantara' && c.group === 'Grup A')
        .map((c) => c.id)
      const nusBIds = this.clubs
        .filter((c) => c.league === 'liga_nusantara' && c.group === 'Grup B')
        .map((c) => c.id)
      const nusCIds = this.clubs
        .filter((c) => c.league === 'liga_nusantara' && c.group === 'Grup C')
        .map((c) => c.id)

      this.standings = {
        super_league: createInitialStandings(superIds),
        championship_barat: createInitialStandings(baratIds),
        championship_timur: createInitialStandings(timurIds),
        championship_playoff_promo: {},
        championship_playoff_releg: {},
        nusantara_a: createInitialStandings(nusAIds),
        nusantara_b: createInitialStandings(nusBIds),
        nusantara_c: createInitialStandings(nusCIds),
        nusantara_playoff: {},
        ileague_cup: {},
        en_premier_league: createInitialStandings(this.clubs.filter((c) => c.league === 'en_premier_league').map((c) => c.id)),
        en_premier_league_2: createInitialStandings(this.u21Teams.map((club) => club.id)),
        en_championship: createInitialStandings(this.clubs.filter((c) => c.league === 'en_championship').map((c) => c.id)),
        en_league_one: createInitialStandings(this.clubs.filter((c) => c.league === 'en_league_one').map((c) => c.id)),
        en_league_two: createInitialStandings(this.clubs.filter((c) => c.league === 'en_league_two').map((c) => c.id)),
        en_national_league: createInitialStandings(this.clubs.filter((c) => c.league === 'en_national_league').map((c) => c.id)),
        en_national_league_north: createInitialStandings(this.clubs.filter((c) => c.league === 'en_national_league_north').map((c) => c.id)),
        en_national_league_south: createInitialStandings(this.clubs.filter((c) => c.league === 'en_national_league_south').map((c) => c.id)),
        en_championship_playoff: {},
        en_league_one_playoff: {},
        en_league_two_playoff: {},
        en_national_league_playoff: {},
        en_national_league_north_playoff: {},
        en_national_league_south_playoff: {},
        en_fa_cup: {},
        en_carabao_cup: {},
        en_community_shield: {},
        jp_j1_league: createInitialStandings(this.clubs.filter((c) => c.league === 'jp_j1_league').map((c) => c.id)),
        jp_j2_league: createInitialStandings(this.clubs.filter((c) => c.league === 'jp_j2_league').map((c) => c.id)),
        jp_j3_league: createInitialStandings(this.clubs.filter((c) => c.league === 'jp_j3_league').map((c) => c.id)),
        jp_jfl: createInitialStandings(this.clubs.filter((c) => c.league === 'jp_jfl').map((c) => c.id)),
        jp_j2_playoff: {},
        jp_j3_playoff: {},
        jp_jleague_cup: {},
        jp_emperors_cup: {},
        jp_u18_east: createInitialStandings(u18EastIds),
        jp_u18_west: createInitialStandings(u18WestIds),
        jp_u18_final: {},
        id_epa_u20_a: createInitialStandings(epaGroups[0]!.clubIds),
        id_epa_u20_b: createInitialStandings(epaGroups[1]!.clubIds),
        id_epa_u20_c: createInitialStandings(epaGroups[2]!.clubIds),
        id_epa_u20_ko: {},
        es_laliga: createInitialStandings(this.clubs.filter((c) => c.league === 'es_laliga').map((c) => c.id)),
        es_laliga2: createInitialStandings(this.clubs.filter((c) => c.league === 'es_laliga2').map((c) => c.id)),
        es_laliga2_playoff: {},
        es_primera_fed_g1: createInitialStandings(this.clubs.filter((c) => c.league === 'es_primera_fed_g1').map((c) => c.id)),
        es_primera_fed_g2: createInitialStandings(this.clubs.filter((c) => c.league === 'es_primera_fed_g2').map((c) => c.id)),
        es_primera_fed_playoff: {},
        es_supercopa: {},
        es_copa_del_rey: {},
        br_serie_a: createInitialStandings(this.clubs.filter((c) => c.league === 'br_serie_a').map((c) => c.id)),
        br_serie_b: createInitialStandings(this.clubs.filter((c) => c.league === 'br_serie_b').map((c) => c.id)),
        br_serie_b_playoff: {},
        br_serie_c_a: createInitialStandings(this.clubs.filter((c) => c.league === 'br_serie_c').map((c) => c.id)),
        br_serie_c_b: {},
        br_serie_c_c: {},
        br_serie_c_final: {},
        br_copa_do_brasil: {},
        br_supercopa: {},
        it_serie_a: createInitialStandings(this.clubs.filter((c) => c.league === 'it_serie_a').map((c) => c.id)),
        it_serie_b: createInitialStandings(this.clubs.filter((c) => c.league === 'it_serie_b').map((c) => c.id)),
        it_serie_b_playoff: {},
        it_serie_b_playout: {},
        it_serie_c_a: createInitialStandings(this.clubs.filter((c) => c.league === 'it_serie_c_a').map((c) => c.id)),
        it_serie_c_b: createInitialStandings(this.clubs.filter((c) => c.league === 'it_serie_c_b').map((c) => c.id)),
        it_serie_c_c: createInitialStandings(this.clubs.filter((c) => c.league === 'it_serie_c_c').map((c) => c.id)),
        it_serie_c_playoff: {},
        it_coppa_italia: {},
        it_supercoppa: {},
        it_primavera_1: createInitialStandings(primaveraIds),
        de_bundesliga: createInitialStandings(this.clubs.filter((c) => c.league === 'de_bundesliga').map((c) => c.id)),
        de_2_bundesliga: createInitialStandings(this.clubs.filter((c) => c.league === 'de_2_bundesliga').map((c) => c.id)),
        de_3_liga: createInitialStandings(this.clubs.filter((c) => c.league === 'de_3_liga').map((c) => c.id)),
        de_playoff_1_2: {},
        de_playoff_2_3: {},
        de_dfb_pokal: {},
        de_dfl_supercup: {},
        de_u19_a: createInitialStandings(deU19State.groups[0]?.clubIds ?? []),
        de_u19_b: createInitialStandings(deU19State.groups[1]?.clubIds ?? []),
        de_u19_c: createInitialStandings(deU19State.groups[2]?.clubIds ?? []),
        de_u19_d: createInitialStandings(deU19State.groups[3]?.clubIds ?? []),
        de_u19_ko: {},
        fr_ligue_1: createInitialStandings(this.clubs.filter((c) => c.league === 'fr_ligue_1').map((c) => c.id)),
        fr_ligue_2: createInitialStandings(this.clubs.filter((c) => c.league === 'fr_ligue_2').map((c) => c.id)),
        fr_ligue_3: createInitialStandings(this.clubs.filter((c) => c.league === 'fr_ligue_3').map((c) => c.id)),
        fr_national_1_a: createInitialStandings(this.clubs.filter((c) => c.league === 'fr_national_1' && c.group === 'Grup A').map((c) => c.id)),
        fr_national_1_b: createInitialStandings(this.clubs.filter((c) => c.league === 'fr_national_1' && c.group === 'Grup B').map((c) => c.id)),
        fr_national_1_c: createInitialStandings(this.clubs.filter((c) => c.league === 'fr_national_1' && c.group === 'Grup C').map((c) => c.id)),
        fr_ligue_2_playoff: {},
        fr_barrage_1_2: {},
        fr_barrage_2_3: {},
        fr_coupe_de_france: {},
        fr_trophee_des_champions: {},
        fr_u19_a: createInitialStandings(frU19State.groups[0]?.clubIds ?? []),
        fr_u19_b: createInitialStandings(frU19State.groups[1]?.clubIds ?? []),
        fr_u19_c: createInitialStandings(frU19State.groups[2]?.clubIds ?? []),
        fr_u19_d: createInitialStandings(frU19State.groups[3]?.clubIds ?? []),
        fr_u19_ko: {},
        nl_eredivisie: createInitialStandings(this.clubs.filter((c) => c.league === 'nl_eredivisie').map((c) => c.id)),
        nl_eerste_divisie: createInitialStandings(this.clubs.filter((c) => c.league === 'nl_eerste_divisie').map((c) => c.id)),
        nl_tweede_divisie: createInitialStandings(this.clubs.filter((c) => c.league === 'nl_tweede_divisie').map((c) => c.id)),
        nl_na_competitie: {},
        nl_jong_playoff: {},
        nl_knvb_beker: {},
        nl_johan_cruyff_shield: {},
        nl_o21_fall: createInitialStandings(this.dutchO21Teams.map((c) => c.id)),
        nl_o21_spring: createInitialStandings(this.dutchO21Teams.map((c) => c.id)),
        nl_o21_final: {},
        kr_k_league_1: createInitialStandings(this.clubs.filter((c) => c.league === 'kr_k_league_1').map((c) => c.id)),
        kr_k_league_1_final_a: {},
        kr_k_league_1_final_b: {},
        kr_k_league_2: createInitialStandings(this.clubs.filter((c) => c.league === 'kr_k_league_2').map((c) => c.id)),
        kr_k3_league: createInitialStandings(this.clubs.filter((c) => c.league === 'kr_k3_league').map((c) => c.id)),
        kr_k4_league: createInitialStandings(this.clubs.filter((c) => c.league === 'kr_k4_league').map((c) => c.id)),
        kr_playoff: {},
        kr_korea_cup: {},
        kr_super_cup: {},
        sa_pro_league: createInitialStandings(this.clubs.filter((c) => c.league === 'sa_pro_league').map((c) => c.id)),
        sa_first_division: createInitialStandings(this.clubs.filter((c) => c.league === 'sa_first_division').map((c) => c.id)),
        sa_first_division_playoff: {},
        sa_kings_cup: {},
        sa_super_cup: {},
        ma_botola_pro: createInitialStandings(this.clubs.filter((c) => c.league === 'ma_botola_pro').map((c) => c.id)),
        ma_botola_2: createInitialStandings(this.clubs.filter((c) => c.league === 'ma_botola_2').map((c) => c.id)),
        ma_playoff: {},
        ma_coupe_du_trone: {},
        ma_coupe_excellence: {},
        ar_apertura_a: createInitialStandings(this.clubs.filter((c) => c.league === 'ar_liga_profesional' && arZoneMap[c.id] === 'A').map((c) => c.id)),
        ar_apertura_b: createInitialStandings(this.clubs.filter((c) => c.league === 'ar_liga_profesional' && arZoneMap[c.id] === 'B').map((c) => c.id)),
        ar_clausura_a: createInitialStandings(this.clubs.filter((c) => c.league === 'ar_liga_profesional' && arZoneMap[c.id] === 'A').map((c) => c.id)),
        ar_clausura_b: createInitialStandings(this.clubs.filter((c) => c.league === 'ar_liga_profesional' && arZoneMap[c.id] === 'B').map((c) => c.id)),
        ar_liga_po: {},
        ar_pn_a: createInitialStandings(this.clubs.filter((c) => c.league === 'ar_primera_nacional' && arZoneMap[c.id] === 'A').map((c) => c.id)),
        ar_pn_b: createInitialStandings(this.clubs.filter((c) => c.league === 'ar_primera_nacional' && arZoneMap[c.id] === 'B').map((c) => c.id)),
        ar_pn_final: {},
        ar_pn_reducido: {},
        ar_copa_argentina: {},
        ar_trofeo_campeones: {},
        ar_supercopa_argentina: {},
        ar_supercopa_internacional: {},
        ar_proyeccion_a: createInitialStandings(arProyIds.filter((id) => arZoneMap[id.replace(/-proyeccion$/, '')] === 'A')),
        ar_proyeccion_b: createInitialStandings(arProyIds.filter((id) => arZoneMap[id.replace(/-proyeccion$/, '')] === 'B')),
        ar_proyeccion_ko: {},
        br_cbf_u20: createInitialStandings(cbfU20Ids),
        br_cbf_u20_ko: {},
        friendly: {},
      }
    },

    saveGame(): boolean {
      try {
        const payload = JSON.stringify({
          schemaVersion: 2,
          initialized: this.initialized,
          seasonYear: this.seasonYear,
          currentWeek: this.currentWeek,
          currentDate: this.currentDate,
          currency: this.currency,
          clubs: toRaw(this.clubs),
          reserveClubs: toRaw(this.reserveClubs),
          englishNorthReserveClubs: toRaw(this.englishNorthReserveClubs),
          englishSouthReserveClubs: toRaw(this.englishSouthReserveClubs),
          nationalTeams: toRaw(this.nationalTeams),
          players: toRaw(this.players),
          fixtures: toRaw(this.fixtures),
          standings: toRaw(this.standings),
          cup: this.cup,
          englishCups: this.englishCups,
          lastEnglishWinners: this.lastEnglishWinners,
          japaneseCups: this.japaneseCups,
          japanesePlayoffs: this.japanesePlayoffs,
          spanishCups: this.spanishCups,
          lastSpanishWinners: this.lastSpanishWinners,
          spanishPlayoffs: this.spanishPlayoffs,
          brazilianCups: this.brazilianCups,
          lastBrazilianWinners: this.lastBrazilianWinners,
          brazilianSerieBPlayoff: this.brazilianSerieBPlayoff,
          brazilianSerieC: this.brazilianSerieC,
          brazilianU20: this.brazilianU20,
          italianCups: this.italianCups,
          lastItalianWinners: this.lastItalianWinners,
          italianSerieBPlayoff: this.italianSerieBPlayoff,
          italianSerieCPlayoff: this.italianSerieCPlayoff,
          germanCups: this.germanCups,
          lastGermanWinners: this.lastGermanWinners,
          germanPlayoffs: this.germanPlayoffs,
          germanU19: this.germanU19,
          frenchCups: this.frenchCups,
          lastFrenchWinners: this.lastFrenchWinners,
          frenchPlayoffs: this.frenchPlayoffs,
          frenchU19: this.frenchU19,
          frenchN1ReserveClubs: this.frenchN1ReserveClubs,
          dutchCups: this.dutchCups,
          dutchPlayoffs: this.dutchPlayoffs,
          dutchO21: this.dutchO21,
          lastDutchWinners: this.lastDutchWinners,
          koreanCups: this.koreanCups,
          koreanPlayoffs: this.koreanPlayoffs,
          lastKoreanWinners: this.lastKoreanWinners,
          saudiCups: this.saudiCups,
          lastSaudiWinners: this.lastSaudiWinners,
          saudiPlayoffs: this.saudiPlayoffs,
          moroccoCups: this.moroccoCups,
          moroccoPlayoffs: this.moroccoPlayoffs,
          marMarketValueCalibrated: this.marMarketValueCalibrated,
          conmebolMarketValueCalibrated: this.conmebolMarketValueCalibrated,
          conmebolDevMarketValueCalibrated: this.conmebolDevMarketValueCalibrated,
          wageScaleV2Calibrated: this.wageScaleV2Calibrated,
          jleagueMarketValueV2Calibrated: this.jleagueMarketValueV2Calibrated,
          kleagueMarketValueV2Calibrated: this.kleagueMarketValueV2Calibrated,
          kleagueMarketValueV3Calibrated: this.kleagueMarketValueV3Calibrated,
          kleagueOvrRebalancedV1: this.kleagueOvrRebalancedV1,
          kleagueFacilitiesV1Rebalanced: this.kleagueFacilitiesV1Rebalanced,
          europeanMarketValueV2Calibrated: this.europeanMarketValueV2Calibrated,
          logosSyncedV2: this.logosSyncedV2,
          uniquePlayerNamesV1Migrated: this.uniquePlayerNamesV1Migrated,
          nedAcademyNationalityV1Fixed: this.nedAcademyNationalityV1Fixed,
          dedupePlayerAchievementsV1: this.dedupePlayerAchievementsV1,
          dedupeClubTrophiesV1: this.dedupeClubTrophiesV1,
          backfillAwardArchivesV1: this.backfillAwardArchivesV1,
          fixMatchSpacingMin3DaysV1: this.fixMatchSpacingMin3DaysV1,
          fixAllLeaguesMatchSpacingMin3DaysV1: this.fixAllLeaguesMatchSpacingMin3DaysV1,
          fixAllLeaguesMatchSpacingMin3DaysV2: this.fixAllLeaguesMatchSpacingMin3DaysV2,
          resolveLeagueCupOverlapV3: this.resolveLeagueCupOverlapV3,
          backfillIntlTournamentAwardsV1: this.backfillIntlTournamentAwardsV1,
          fixIntlMatchSpacingMin3DaysV1: this.fixIntlMatchSpacingMin3DaysV1,
          fixIntlAwardEligibilityV2: this.fixIntlAwardEligibilityV2,
          fixKLeagueLogosV1: this.fixKLeagueLogosV1,
          refreshJobCenterAllCountriesV1: this.refreshJobCenterAllCountriesV1,
          backfillIntlTeamTrophiesV1: this.backfillIntlTeamTrophiesV1,
          backfillAllIntlTeamTrophiesV2: this.backfillAllIntlTeamTrophiesV2,
          recordedTrophyKeys: this.recordedTrophyKeys,
          argentinaCups: this.argentinaCups,
          argentinaPlayoffs: this.argentinaPlayoffs,
          argentinaProyeccion: this.argentinaProyeccion,
          argentinaPromedios: this.argentinaPromedios,
          argentinaZoneMap: this.argentinaZoneMap,
          lastArgentinaWinners: this.lastArgentinaWinners,
          internationalSystem: toRaw(this.internationalSystem),
          manager: this.manager,
          inbox: this.inbox,
          lastMatchResults: this.lastMatchResults,
          seasonHistory: this.seasonHistory,
          seasonAwards: this.seasonAwards,
          sentContractReminders: this.sentContractReminders,
          processedDevAgeWindows: this.processedDevAgeWindows,
          globalTransfers: this.globalTransfers,
          scoutRecommendations: this.scoutRecommendations,
          pendingScoutReport: this.pendingScoutReport,
          playerScoutReports: this.playerScoutReports,
          championshipPlayoffsCreated: this.championshipPlayoffsCreated,
          nusantaraPlayoffsCreated: this.nusantaraPlayoffsCreated,
          englishPlayoffs: this.englishPlayoffs,
          seasonFinished: this.seasonFinished,
          processedSeasonEndYear: this.processedSeasonEndYear,
          isPreSeason: this.isPreSeason,
          preSeasonDaysLeft: this.preSeasonDaysLeft,
          scrapbookPlayerIds: this.scrapbookPlayerIds,
          clubStaff: this.clubStaff,
          staffMarket: this.staffMarket,
          setPieces: this.setPieces,
          pendingApplications: this.pendingApplications,
          pendingPlayerNegotiations: this.pendingPlayerNegotiations,
          revealedJobBudgetClubIds: this.revealedJobBudgetClubIds,
          facilityRequests: this.facilityRequests,
          facilityCooldownWeeks: this.facilityCooldownWeeks,
          interestedClubsByPlayerId: this.interestedClubsByPlayerId,
          transferOfferHistoryByPlayerId: this.transferOfferHistoryByPlayerId,
        })
        localStorage.setItem(STORAGE_KEY, payload)
        if (!Array.isArray(this.clubStaff) || this.clubStaff.length === 0) {
          this.initClubStaff(this.userClub?.reputation ?? 60)
        }
        return true
      } catch {
        return false
      }
    },

    loadGame(): boolean {
      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (!raw) return false
        const data = JSON.parse(raw) as Partial<GameState> & { schemaVersion?: number }
        if (data.schemaVersion !== 2 || !data.initialized || !data.clubs || !data.players || !Array.isArray(data.cup?.groups)) {
          localStorage.removeItem(STORAGE_KEY)
          return false
        }
        Object.assign(this.$state, data)
        if (!Array.isArray(this.processedDevAgeWindows)) {
          this.processedDevAgeWindows = []
        }
        if (!this.interestedClubsByPlayerId || typeof this.interestedClubsByPlayerId !== 'object') {
          this.interestedClubsByPlayerId = {}
        }
        if (!this.transferOfferHistoryByPlayerId || typeof this.transferOfferHistoryByPlayerId !== 'object') {
          this.transferOfferHistoryByPlayerId = {}
        }
        if (this.currentDate >= `${this.seasonYear + 1}-06-30`) {
          this.seasonFinished = true
          this.showEndOfSeasonModal = true
        }
        if (Array.isArray(this.inbox)) {
          const seenNegotiations = new Set<string>()
          const seenLegacy = new Set<string>()
          this.inbox = this.inbox.filter((message) => {
            if (!message.title.startsWith('Negosiasi Kontrak Pribadi:')) return true
            const negotiationId = message.playerNegotiation?.negotiationId
            if (negotiationId) {
              if (seenNegotiations.has(negotiationId)) return false
              seenNegotiations.add(negotiationId)
              return true
            }
            const legacyKey = `${message.title}|${message.date}|${message.body}`
            if (seenLegacy.has(legacyKey)) return false
            seenLegacy.add(legacyKey)
            return true
          })
        }
        const existingClubIds = new Set(this.clubs.map((club) => club.id))
        const missingEnglishClubs = ENGLISH_CLUBS_DATA.filter((club) => !existingClubIds.has(club.id)).map((club) =>
          deepClone(club)
        )
        if (missingEnglishClubs.length > 0) {
          const initialEnglishVacancies: Record<string, VacancyReason> = {
            'en-burnley': 'Dipecat',
            'en-sunderland': 'Kontrak Berakhir',
            'en-portsmouth': 'Mengundurkan Diri',
          }
          for (const club of missingEnglishClubs) {
            if (initialEnglishVacancies[club.id] && club.id !== this.manager.clubId) {
              club.managerName = null
              club.vacancyReason = initialEnglishVacancies[club.id]
            }
          }
          this.clubs = [...this.clubs, ...missingEnglishClubs]
        }
        const u21ParentIds = [
          ...this.clubs.filter((club) => club.league === 'en_premier_league').map((club) => club.id),
          ...this.clubs.filter((club) => club.league === 'en_championship').slice(0, 10).map((club) => club.id),
        ]
        for (const club of this.clubs) {
          if (u21ParentIds.includes(club.id)) {
            club.hasU21Team = true
            club.u21TeamId = `${club.id}-u21`
          } else if (club.league !== 'en_premier_league_2') {
            club.hasU21Team = false
            club.u21TeamId = undefined
          }
        }
        const englishProfessionalLeagues = new Set([
          'en_premier_league',
          'en_championship',
          'en_league_one',
          'en_league_two',
        ])
        for (const p of this.players) {
          if (p.isU21Team && p.clubId && !p.clubId.endsWith('-u21')) {
            const parent = this.clubs.find((item) => item.id === p.clubId)
            if (parent?.u21TeamId) {
              p.clubId = parent.u21TeamId
            }
          }
          const club = p.clubId ? this.clubMap[p.clubId] : null
          if (club && englishProfessionalLeagues.has(club.league)) {
            const recalculated = estimateMarketValueIdr(p.overall, p.age, club.league, p.potential)
            p.previousMarketValueIdr = p.marketValueIdr
            p.marketValueIdr = recalculated
            p.releaseClauseIdr = Math.max(100_000_000, Math.round((recalculated * 1.45) / 25_000_000) * 25_000_000)
          } else if (
            club?.league === 'en_premier_league_2' &&
            p.squadStatus !== 'Tim U21' &&
            (p.overall > 67 ||
              p.marketValueIdr > 25_000_000_000 ||
              (p.contractType !== 'pro' && p.wageWeeklyIdr === 0 && p.marketValueIdr > 3_000_000_000))
          ) {
            rescaleU21PlayerToDevelopmentTier(p)
          } else if (
            club?.league === 'id_epa_one_u20' &&
            p.squadStatus !== 'Talenta Muda' &&
            (p.overall >= 50 ||
              p.marketValueIdr > 350_000_000 ||
              (p.contractType !== 'pro' && p.wageWeeklyIdr === 0 && p.marketValueIdr > 100_000_000))
          ) {
            rescaleU20PlayerToDevelopmentTier(p)
          }
        }
        // Idempotent migration: ensure Spanish B reserve teams have mixed pro/academy/uncontracted contracts
        for (const resClub of this.clubs.filter((c) => c.isReserveTeam)) {
          const bPlayers = this.players.filter((p) => p.clubId === resClub.id)
          const hasMixed = bPlayers.some((p) => p.contractType === 'academy' || p.contractType === 'uncontracted' || p.wageWeeklyIdr === 0)
          if (bPlayers.length > 0 && !hasMixed) {
            const sorted = [...bPlayers].sort((a, b) => b.overall - a.overall)
            const proCutoff = Math.max(3, Math.floor(sorted.length * 0.25))
            sorted.forEach((bp, idx) => {
              bp.isBTeam = true
              if (idx < proCutoff) {
                bp.contractType = 'pro'
                bp.squadStatus = 'Kontrak Profesional'
              } else {
                bp.contractType = idx % 2 === 0 ? 'academy' : 'uncontracted'
                bp.squadStatus = bp.contractType === 'academy' ? 'Kontrak Akademi' : 'Belum Dikontrak'
                bp.wageWeeklyIdr = 0
              }
            })
          }
        }
        // Idempotent migration: hydrate missing U21 squads for all 30 Premier League 2 teams
        const u21PlayersToAdd: Player[] = []
        for (const u21Team of this.u21Teams) {
          const hasAnyU21 = this.players.some((p) => p.clubId === u21Team.id)
          if (!hasAnyU21) {
            u21PlayersToAdd.push(...generateU21TeamPlayers(u21Team, this.currentDate || `${this.seasonYear}-07-18`))
          }
        }
        if (u21PlayersToAdd.length > 0) {
          this.players.push(...u21PlayersToAdd)
        }
        if (!this.standings['en_premier_league_2'] || Object.keys(this.standings['en_premier_league_2']).length === 0) {
          this.standings['en_premier_league_2'] = createInitialStandings(this.u21Teams.map((club) => club.id))
        }
        const existingPl2 = this.fixtures.filter((fixture) => fixture.competition === 'en_premier_league_2')
        const needsPl2Schedule =
          existingPl2.length === 0 ||
          (existingPl2.every((f) => !f.played) && existingPl2.some((f) => f.week > 43 || !f.id.startsWith('en-pl2-')))
        if (needsPl2Schedule) {
          this.fixtures = this.fixtures.filter((fixture) => fixture.competition !== 'en_premier_league_2')
          this.fixtures.push(
            ...generatePremierLeague2Fixtures(
              this.u21Teams.map((club) => club.id),
              this.seasonYear
            )
          )
        }
        // Idempotent migration: hydrate EPA One U20 clubs, squads, standings, & fixtures
        for (const club of this.clubs) {
          if (EPA_U20_PARENT_IDS.has(club.id)) {
            club.hasU20Team = true
            club.u20TeamId = `${club.id}-u20`
          }
        }
        const u20PlayersToAdd: Player[] = []
        for (const u20Team of this.u20Teams) {
          if (!this.players.some((p) => p.clubId === u20Team.id)) {
            u20PlayersToAdd.push(...generateU20TeamPlayers(u20Team, this.currentDate || `${this.seasonYear}-07-18`))
          }
        }
        if (u20PlayersToAdd.length > 0) {
          this.players.push(...u20PlayersToAdd)
        }
        if (!this.epaU20 || !Array.isArray(this.epaU20.groups) || this.epaU20.groups.length !== 3) {
          const epaGroups: EpaU20State['groups'] = [
            { name: 'Grup A', compKey: 'id_epa_u20_a', clubIds: EPA_U20_TEAMS_CONFIG.filter((t) => t.group === 'Grup A').map((t) => t.u20Id) },
            { name: 'Grup B', compKey: 'id_epa_u20_b', clubIds: EPA_U20_TEAMS_CONFIG.filter((t) => t.group === 'Grup B').map((t) => t.u20Id) },
            { name: 'Grup C', compKey: 'id_epa_u20_c', clubIds: EPA_U20_TEAMS_CONFIG.filter((t) => t.group === 'Grup C').map((t) => t.u20Id) },
          ]
          this.epaU20 = { groups: epaGroups, ties: [], knockoutCreated: false, championClubId: null, runnerUpClubId: null }
          this.standings['id_epa_u20_a'] = createInitialStandings(epaGroups[0]!.clubIds)
          this.standings['id_epa_u20_b'] = createInitialStandings(epaGroups[1]!.clubIds)
          this.standings['id_epa_u20_c'] = createInitialStandings(epaGroups[2]!.clubIds)
          this.standings['id_epa_u20_ko'] = {}
          if (!this.fixtures.some((f) => f.competition.startsWith('id_epa_u20_'))) {
            this.fixtures.push(...generateEpaU20GroupFixtures(epaGroups, this.seasonYear))
          }
        }
        // Idempotent migration: hydrate Prince Takamado U18 clubs, squads, standings & fixtures
        for (const club of this.clubs) {
          if (TAKAMADO_U18_PARENT_IDS.has(club.id)) {
            club.hasU18Team = true
            club.u18TeamId = `${club.id}-u18`
          }
        }
        const u18PlayersToAdd: Player[] = []
        for (const u18Team of this.u18Teams) {
          if (!this.players.some((p) => p.clubId === u18Team.id)) {
            u18PlayersToAdd.push(...generateU18TeamPlayers(u18Team, this.currentDate || `${this.seasonYear}-07-18`))
          }
        }
        if (u18PlayersToAdd.length > 0) {
          this.players.push(...u18PlayersToAdd)
        }
        if (!this.takamadoU18 || !Array.isArray(this.takamadoU18.eastClubIds) || this.takamadoU18.eastClubIds.length !== 12) {
          const u18EastIds = TAKAMADO_U18_TEAMS_CONFIG.filter((t) => t.group === 'East').map((t) => t.id)
          const u18WestIds = TAKAMADO_U18_TEAMS_CONFIG.filter((t) => t.group === 'West').map((t) => t.id)
          this.takamadoU18 = { eastClubIds: u18EastIds, westClubIds: u18WestIds, finalCreated: false, championClubId: null, runnerUpClubId: null }
          this.standings['jp_u18_east'] = createInitialStandings(u18EastIds)
          this.standings['jp_u18_west'] = createInitialStandings(u18WestIds)
          this.standings['jp_u18_final'] = {}
          if (!this.fixtures.some((f) => f.competition === 'jp_u18_east' || f.competition === 'jp_u18_west')) {
            this.fixtures.push(...generateTakamadoU18Fixtures(u18EastIds, u18WestIds, this.seasonYear))
          }
        }
        const missingJapaneseClubs = JAPANESE_CLUBS_DATA.filter((club) => !existingClubIds.has(club.id)).map((club) =>
          deepClone(club)
        )
        if (missingJapaneseClubs.length > 0) {
          this.clubs = [...this.clubs, ...missingJapaneseClubs]
          const jpPlayers = generateInitialPlayers(missingJapaneseClubs)
          this.players.push(...jpPlayers)
          this.standings['jp_j1_league'] = createInitialStandings(
            this.clubs.filter((c) => c.league === 'jp_j1_league').map((c) => c.id)
          )
          this.standings['jp_j2_league'] = createInitialStandings(
            this.clubs.filter((c) => c.league === 'jp_j2_league').map((c) => c.id)
          )
          this.standings['jp_j3_league'] = createInitialStandings(
            this.clubs.filter((c) => c.league === 'jp_j3_league').map((c) => c.id)
          )
          this.standings['jp_jfl'] = createInitialStandings(
            this.clubs.filter((c) => c.league === 'jp_jfl').map((c) => c.id)
          )
          if (!this.fixtures.some((f) => f.competition.startsWith('jp_'))) {
            this.fixtures.push(...generateJapaneseLeagueFixtures(this.clubs))
          }
          if (!this.japaneseCups || this.japaneseCups.jLeagueCup.ties.length === 0) {
            const { state: jpCupsState, fixtures: jpCupFixtures } = initJapaneseCups(this.clubs)
            this.japaneseCups = jpCupsState
            this.fixtures.push(...jpCupFixtures)
          }
          if (!this.japanesePlayoffs) {
            this.japanesePlayoffs = {
              jp_j2_league: { league: 'jp_j2_league', created: false },
              jp_j3_league: { league: 'jp_j3_league', created: false },
            }
          }
        }
        const missingSpanishClubs = SPANISH_CLUBS.filter((club) => !existingClubIds.has(club.id)).map((club) =>
          deepClone(club)
        )
        if (missingSpanishClubs.length > 0) {
          this.clubs = [...this.clubs, ...missingSpanishClubs]
          const esPlayers = generateInitialPlayers(missingSpanishClubs)
          this.players.push(...esPlayers)
          this.standings['es_laliga'] = createInitialStandings(
            this.clubs.filter((c) => c.league === 'es_laliga').map((c) => c.id)
          )
          this.standings['es_laliga2'] = createInitialStandings(
            this.clubs.filter((c) => c.league === 'es_laliga2').map((c) => c.id)
          )
          this.standings['es_primera_fed_g1'] = createInitialStandings(
            this.clubs.filter((c) => c.league === 'es_primera_fed_g1').map((c) => c.id)
          )
          this.standings['es_primera_fed_g2'] = createInitialStandings(
            this.clubs.filter((c) => c.league === 'es_primera_fed_g2').map((c) => c.id)
          )
          this.standings['es_laliga2_playoff'] = this.standings['es_laliga2_playoff'] ?? {}
          this.standings['es_primera_fed_playoff'] = this.standings['es_primera_fed_playoff'] ?? {}
          this.standings['es_supercopa'] = this.standings['es_supercopa'] ?? {}
          this.standings['es_copa_del_rey'] = this.standings['es_copa_del_rey'] ?? {}
          if (!this.fixtures.some((f) => f.competition.startsWith('es_'))) {
            this.fixtures.push(...generateSpanishLeagueFixtures(this.clubs, this.seasonYear))
          }
          if (!this.spanishCups || this.spanishCups.copaDelRey.ties.length === 0) {
            const { spanishCups: esCupsState, fixtures: esCupFixtures } = initializeSpanishCups(
              this.clubs,
              this.seasonYear,
              this.lastSpanishWinners
            )
            this.spanishCups = esCupsState
            this.fixtures.push(...esCupFixtures)
          }
          if (!this.spanishPlayoffs) {
            this.spanishPlayoffs = {
              es_laliga2: { league: 'es_laliga2', created: false },
              es_primera_fed_g1: { league: 'es_primera_fed_g1', created: false },
              es_primera_fed_g2: { league: 'es_primera_fed_g2', created: false },
            }
          }
        }
        const esTemplateMap = new Map(SPANISH_CLUBS.map((c) => [c.id, c]))
        for (const c of this.clubs) {
          const tpl = esTemplateMap.get(c.id)
          if (tpl) {
            if (tpl.isReserveTeam) c.isReserveTeam = true
            if (tpl.parentClubId) c.parentClubId = tpl.parentClubId
            if (tpl.hasBTeam) c.hasBTeam = true
            if (tpl.bTeamId) c.bTeamId = tpl.bTeamId
          }
        }
        for (const lg of ['es_laliga', 'es_laliga2', 'es_primera_fed_g1', 'es_primera_fed_g2'] as const) {
          if (!this.standings[lg] || Object.keys(this.standings[lg]).length === 0) {
            this.standings[lg] = createInitialStandings(this.clubs.filter((c) => c.league === lg).map((c) => c.id))
          }
        }
        // Idempotent migration: hydrate Brazilian senior clubs, CBF U20 teams, squads, standings & fixtures
        const missingBrClubs = BRAZILIAN_CLUBS.filter((club) => !existingClubIds.has(club.id)).map((club) =>
          deepClone(club)
        )
        if (missingBrClubs.length > 0) {
          this.clubs = [...this.clubs, ...missingBrClubs]
          this.players.push(...generateInitialPlayers(missingBrClubs))
        }
        for (const club of this.clubs) {
          if (CBF_U20_PARENT_IDS.has(club.id)) {
            club.hasU20Team = true
            club.u20TeamId = `${club.id}-u20`
          }
        }
        const cbfU20PlayersToAdd: Player[] = []
        for (const u20Team of this.cbfU20Teams) {
          if (!this.players.some((p) => p.clubId === u20Team.id)) {
            cbfU20PlayersToAdd.push(...generateCbfU20TeamPlayers(u20Team, this.currentDate || `${this.seasonYear}-07-18`))
          }
        }
        if (cbfU20PlayersToAdd.length > 0) {
          this.players.push(...cbfU20PlayersToAdd)
        }
        for (const [lg, comp] of [
          ['br_serie_a', 'br_serie_a'],
          ['br_serie_b', 'br_serie_b'],
          ['br_serie_c', 'br_serie_c_a'],
        ] as const) {
          if (!this.standings[comp] || Object.keys(this.standings[comp]).length === 0) {
            this.standings[comp] = createInitialStandings(this.clubs.filter((c) => c.league === lg).map((c) => c.id))
          }
        }
        for (const comp of [
          'br_serie_b_playoff',
          'br_serie_c_b',
          'br_serie_c_c',
          'br_serie_c_final',
          'br_copa_do_brasil',
          'br_supercopa',
          'br_cbf_u20_ko',
        ] as const) {
          if (!this.standings[comp]) this.standings[comp] = {}
        }
        if (!this.standings['br_cbf_u20'] || Object.keys(this.standings['br_cbf_u20']).length === 0) {
          this.standings['br_cbf_u20'] = createInitialStandings(CBF_U20_TEAMS_CONFIG.map((t) => t.id))
        }
        if (!this.fixtures.some((f) => f.competition === 'br_serie_a' || f.competition === 'br_serie_b' || f.competition === 'br_serie_c_a')) {
          this.fixtures.push(...generateBrazilianLeagueFixtures(this.clubs, this.seasonYear))
        }
        if (!this.fixtures.some((f) => f.competition === 'br_cbf_u20')) {
          this.fixtures.push(...generateCbfU20Fixtures(CBF_U20_TEAMS_CONFIG.map((t) => t.id), this.seasonYear))
        }
        // Idempotent migration: seed global Job Center vacancies across all countries & dev leagues on older saves
        if (!this.devTeamVacancies) this.devTeamVacancies = {}
        if (!this.globalJobCenterVacanciesSeeded) {
          for (const club of this.clubs) {
            const reason = INITIAL_VACANT_CLUBS[club.id]
            if (reason && club.id !== this.manager.clubId && club.managerName !== null) {
              club.managerName = null
              club.vacancyReason = reason
            }
          }
          for (const [devId, reason] of Object.entries(INITIAL_VACANT_DEV_TEAMS)) {
            if (devId !== this.manager.clubId && !this.devTeamVacancies[devId]) {
              this.devTeamVacancies[devId] = { managerName: null, vacancyReason: reason }
            }
          }
          this.globalJobCenterVacanciesSeeded = true
        }
        if (!this.brazilianCups || this.brazilianCups.copaDoBrasil.ties.length === 0) {
          const { brazilianCups: brCupsState, fixtures: brCupFixtures } = initializeBrazilianCups(
            this.clubs,
            this.lastBrazilianWinners
          )
          this.brazilianCups = brCupsState
          this.fixtures.push(...brCupFixtures)
        }
        if (!this.brazilianSerieBPlayoff) this.brazilianSerieBPlayoff = { created: false }
        if (!this.brazilianSerieC) {
          this.brazilianSerieC = { stage2Created: false, groupBClubIds: [], groupCClubIds: [], finalCreated: false, championClubId: null }
        }
        if (!this.brazilianU20) {
          this.brazilianU20 = { knockoutCreated: false, ties: [], championClubId: null, runnerUpClubId: null }
        }
        // Idempotent migration: hydrate Italian clubs, Primavera 1, and Coppa/Supercoppa Italiana
        const existingItIds = new Set(this.clubs.map((c) => c.id))
        const missingItClubs = ITALIAN_CLUBS.filter((c) => !existingItIds.has(c.id)).map((c) => {
          const clone = deepClone(c)
          clone.logoUrl = getClubLogoUrl(clone.id, clone.parentClubId)
          return clone
        })
        if (missingItClubs.length > 0) {
          this.clubs.push(...missingItClubs)
          const itPlayers = generateInitialPlayers(missingItClubs)
          this.players.push(...itPlayers)
          this.fixtures.push(...generateItalianLeagueFixtures(missingItClubs, this.seasonYear))
        }
        for (const c of this.clubs) {
          if (PRIMAVERA_1_PARENT_IDS.has(c.id)) {
            c.hasU20Team = true
            c.u20TeamId = `${c.id}-u20`
          }
        }
        if (!this.players.some((p) => p.clubId === 'it-inter-u20')) {
          this.players.push(...generateAllPrimavera1Players(this.primavera1Teams, this.currentDate))
        }
        if (!this.fixtures.some((f) => f.competition === 'it_primavera_1')) {
          this.fixtures.push(...generatePrimavera1Fixtures(PRIMAVERA_1_TEAMS_CONFIG.map((t) => t.id), this.seasonYear))
        }
        if (!this.italianCups || this.italianCups.coppaItalia.ties.length === 0) {
          const { state: itCupsState, fixtures: itCupFixtures } = initializeItalianCups(this.clubs, this.lastItalianWinners)
          this.italianCups = itCupsState
          this.fixtures.push(...itCupFixtures)
        }
        if (!this.italianSerieBPlayoff) {
          this.italianSerieBPlayoff = { prelimCreated: false, sfCreated: false, finalCreated: false, playoutCreated: false }
        }
        if (!this.italianSerieCPlayoff) {
          this.italianSerieCPlayoff = { created: false, sfCreated: false, finalCreated: false, qfIds: [], sfIds: [] }
        }
        for (const itKey of ['it_serie_a', 'it_serie_b', 'it_serie_c_a', 'it_serie_c_b', 'it_serie_c_c', 'it_primavera_1'] as const) {
          if (!this.standings[itKey]) {
            const ids = itKey === 'it_primavera_1'
              ? this.primavera1Teams.map((c) => c.id)
              : this.clubs.filter((c) => c.league === itKey).map((c) => c.id)
            this.standings[itKey] = createInitialStandings(ids)
          }
        }
        for (const itExtra of ['it_serie_b_playoff', 'it_serie_b_playout', 'it_serie_c_playoff', 'it_coppa_italia', 'it_supercoppa'] as const) {
          if (!this.standings[itExtra]) this.standings[itExtra] = {}
        }
        ensureItalianHomegrownFlags(this.clubs, this.players)

        // Idempotent migration: hydrate German clubs, U19 Nachwuchsliga, DFB-Pokal & DFL-Supercup
        const existingDeIds = new Set(this.clubs.map((c) => c.id))
        const missingDeClubs = GERMAN_CLUBS.filter((c) => !existingDeIds.has(c.id)).map((c) => {
          const clone = deepClone(c)
          clone.logoUrl = getClubLogoUrl(clone.id, clone.parentClubId)
          return clone
        })
        if (missingDeClubs.length > 0) {
          this.clubs.push(...missingDeClubs)
          const dePlayers = generateInitialPlayers(missingDeClubs)
          this.players.push(...dePlayers)
          this.fixtures.push(...generateGermanLeagueFixtures(missingDeClubs, this.seasonYear))
        }
        if (!this.players.some((p) => p.clubId === 'de-bayern-u19')) {
          this.players.push(...generateAllGermanU19Players(this.germanU19Teams, this.currentDate))
        }
        if (!this.germanU19 || !Array.isArray(this.germanU19.groups) || this.germanU19.groups.length === 0 || !this.fixtures.some((f) => f.competition === 'de_u19_a')) {
          const { state: deU19State, fixtures: deU19Fixtures } = initializeGermanU19(this.germanU19Teams)
          this.germanU19 = deU19State
          if (!this.fixtures.some((f) => f.competition === 'de_u19_a')) {
            this.fixtures.push(...deU19Fixtures)
          }
        }
        if (!this.germanCups || this.germanCups.dfbPokal.ties.length === 0) {
          const { cups: deCupsState, fixtures: deCupFixtures } = initializeGermanCups(this.clubs, this.lastGermanWinners)
          this.germanCups = deCupsState
          this.fixtures.push(...deCupFixtures)
        }
        if (!this.germanPlayoffs) {
          this.germanPlayoffs = { created: false }
        }
        for (const deKey of ['de_bundesliga', 'de_2_bundesliga', 'de_3_liga'] as const) {
          if (!this.standings[deKey]) {
            this.standings[deKey] = createInitialStandings(this.clubs.filter((c) => c.league === deKey).map((c) => c.id))
          }
        }
        const deU19GroupKeys = ['de_u19_a', 'de_u19_b', 'de_u19_c', 'de_u19_d'] as const
        deU19GroupKeys.forEach((gKey, idx) => {
          if (!this.standings[gKey]) {
            this.standings[gKey] = createInitialStandings(this.germanU19?.groups[idx]?.clubIds ?? [])
          }
        })
        for (const deExtra of ['de_playoff_1_2', 'de_playoff_2_3', 'de_dfb_pokal', 'de_dfl_supercup', 'de_u19_ko'] as const) {
          if (!this.standings[deExtra]) this.standings[deExtra] = {}
        }
        ensureGermanHomegrownFlags(this.clubs, this.players)

        // Idempotent migration: hydrate Saudi Arabia clubs, King's Cup & Saudi Super Cup
        const existingSaIds = new Set(this.clubs.map((c) => c.id))
        const missingSaClubs = SAUDI_CLUBS_DATA.filter((c) => !existingSaIds.has(c.id)).map((c) => {
          const clone = deepClone(c)
          clone.logoUrl = getClubLogoUrl(clone.id, clone.parentClubId)
          return clone
        })
        if (missingSaClubs.length > 0) {
          this.clubs.push(...missingSaClubs)
          const saPlayers = generateInitialPlayers(missingSaClubs)
          this.players.push(...saPlayers)
          this.fixtures.push(...generateSaudiLeagueFixtures(missingSaClubs, this.seasonYear))
        }
        if (!this.saudiCups || this.saudiCups.kingsCup.ties.length === 0) {
          const { cups: saCupsState, fixtures: saCupFixtures } = initializeSaudiCups(this.clubs, this.lastSaudiWinners)
          this.saudiCups = saCupsState
          this.fixtures.push(...saCupFixtures)
        }
        if (!this.saudiPlayoffs) {
          this.saudiPlayoffs = { created: false }
        }
        for (const saKey of ['sa_pro_league', 'sa_first_division'] as const) {
          if (!this.standings[saKey]) {
            this.standings[saKey] = createInitialStandings(this.clubs.filter((c) => c.league === saKey).map((c) => c.id))
          }
        }
        for (const saExtra of ['sa_first_division_playoff', 'sa_kings_cup', 'sa_super_cup'] as const) {
          if (!this.standings[saExtra]) this.standings[saExtra] = {}
        }

        // Idempotent migration: hydrate Morocco clubs, Coupe du Trône & Coupe d'Excellence
        const existingMaIds = new Set(this.clubs.map((c) => c.id))
        const missingMaClubs = MOROCCAN_CLUBS_DATA.filter((c) => !existingMaIds.has(c.id)).map((c) => {
          const clone = deepClone(c)
          clone.logoUrl = getClubLogoUrl(clone.id, clone.parentClubId)
          return clone
        })
        if (missingMaClubs.length > 0) {
          this.clubs.push(...missingMaClubs)
          const maPlayers = generateInitialPlayers(missingMaClubs)
          this.players.push(...maPlayers)
          this.fixtures.push(...generateMoroccoLeagueFixtures(missingMaClubs, this.seasonYear))
        }
        if (!this.moroccoCups || this.moroccoCups.coupeDuTrone.ties.length === 0) {
          const { cups: maCupsState, fixtures: maCupFixtures } = initializeMoroccoCups(this.clubs)
          this.moroccoCups = maCupsState
          this.fixtures.push(...maCupFixtures)
        }
        if (!this.moroccoPlayoffs) {
          this.moroccoPlayoffs = { created: false }
        }
        for (const maKey of ['ma_botola_pro', 'ma_botola_2'] as const) {
          if (!this.standings[maKey]) {
            this.standings[maKey] = createInitialStandings(this.clubs.filter((c) => c.league === maKey).map((c) => c.id))
          }
        }
        for (const maExtra of ['ma_playoff', 'ma_coupe_du_trone', 'ma_coupe_excellence'] as const) {
          if (!this.standings[maExtra]) this.standings[maExtra] = {}
        }
        if (!this.marMarketValueCalibrated) {
          const maClubMap = new Map(
            this.clubs.filter((c) => c.league === 'ma_botola_pro' || c.league === 'ma_botola_2').map((c) => [c.id, c])
          )
          for (const p of this.players) {
            const pClub = p.clubId ? maClubMap.get(p.clubId) : undefined
            if (!pClub) continue
            recalculateSinglePlayerMarketValue(p, pClub, this.currentDate, `Kalibrasi Nilai Pasar ${this.seasonLabel}`)
            p.previousMarketValueIdr = p.marketValueIdr
            p.releaseClauseIdr = Math.max(250_000_000, Math.round((p.marketValueIdr * 1.45) / 50_000_000) * 50_000_000)
          }
          this.marMarketValueCalibrated = true
        }
        if (!this.conmebolMarketValueCalibrated) {
          const conmebolClubMap = new Map(
            this.clubs
              .filter((c) => c.league.startsWith('br_') || c.league.startsWith('ar_'))
              .map((c) => [c.id, c])
          )
          for (const p of this.players) {
            const pClub = p.clubId ? conmebolClubMap.get(p.clubId) : undefined
            if (!pClub) continue
            recalculateSinglePlayerMarketValue(p, pClub, this.currentDate, `Kalibrasi Nilai Pasar CONMEBOL ${this.seasonLabel}`)
            p.previousMarketValueIdr = p.marketValueIdr
            p.releaseClauseIdr = Math.max(1_000_000_000, Math.round((p.marketValueIdr * 1.45) / 250_000_000) * 250_000_000)
          }
          this.conmebolMarketValueCalibrated = true
        }
        if (!this.conmebolDevMarketValueCalibrated) {
          const conmebolDevMap = new Map(
            [...this.cbfU20Teams, ...this.argentinaProyeccionTeams].map((c) => [c.id, c])
          )
          for (const p of this.players) {
            const devClub = p.clubId ? conmebolDevMap.get(p.clubId) : undefined
            if (!devClub) continue
            recalculateSinglePlayerMarketValue(
              p,
              devClub,
              this.currentDate,
              `Kalibrasi Nilai Pasar Development CONMEBOL ${this.seasonLabel}`
            )
            p.previousMarketValueIdr = p.marketValueIdr
            p.releaseClauseIdr = Math.max(
              750_000_000,
              Math.round((p.marketValueIdr * 1.45) / 100_000_000) * 100_000_000
            )
            if (p.contractType === 'pro' && p.wageWeeklyIdr > 0) {
              p.wageWeeklyIdr = Math.max(
                4_500_000,
                Math.min(35_000_000, Math.round((p.marketValueIdr * 0.0022) / 500_000) * 500_000)
              )
            }
          }
          this.conmebolDevMarketValueCalibrated = true
        }
        if (!this.wageScaleV2Calibrated) {
          const allClubMap = new Map(this.allManageableClubs.map((c) => [c.id, c]))
          for (const p of this.players) {
            if (p.isAcademy || p.contractType === 'academy' || p.contractType === 'uncontracted') continue
            const pClub = p.clubId ? allClubMap.get(p.clubId) : undefined
            p.wageWeeklyIdr = calculateWeeklyWageFromMarketValue(p.marketValueIdr, {
              age: p.age,
              clubReputation: pClub?.reputation,
              isReserveTeam: pClub?.isReserveTeam,
            })
          }
          this.syncClubWageCaps()
          this.wageScaleV2Calibrated = true
        }
        if (!this.jleagueMarketValueV2Calibrated) {
          const jpClubMap = new Map(
            this.allManageableClubs
              .filter((c) => c.league.startsWith('jp_'))
              .map((c) => [c.id, c])
          )
          for (const p of this.players) {
            const pClub = p.clubId ? jpClubMap.get(p.clubId) : undefined
            if (!pClub) continue
            const jpLeague = pClub.league as
              | 'jp_j1_league'
              | 'jp_j2_league'
              | 'jp_j3_league'
              | 'jp_jfl'
              | 'jp_prince_takamado_u18'
            const newVal = computeJapanAnchorValue(p, jpLeague)
            if (newVal !== p.marketValueIdr) {
              p.previousMarketValueIdr = p.marketValueIdr
              p.marketValueIdr = newVal
              p.marketValueHistory.push({
                date: this.currentDate,
                periodLabel: `Kalibrasi Nilai Pasar J.League ${this.seasonLabel}`,
                valueIdr: newVal,
                clubName: pClub.name,
                age: p.age,
              })
              if (p.marketValueHistory.length > 16) {
                p.marketValueHistory.shift()
              }
              p.releaseClauseIdr = Math.max(
                jpLeague === 'jp_prince_takamado_u18' ? 400_000_000 : 100_000_000,
                Math.round((newVal * 1.45) / 25_000_000) * 25_000_000
              )
            }
            if (!p.isAcademy && p.contractType !== 'academy' && p.contractType !== 'uncontracted') {
              p.wageWeeklyIdr = calculateWeeklyWageFromMarketValue(p.marketValueIdr, {
                age: p.age,
                clubReputation: pClub.reputation,
                isReserveTeam: pClub.isReserveTeam || jpLeague === 'jp_prince_takamado_u18' || jpLeague === 'jp_jfl',
              })
            }
          }
          this.syncJapaneseClubBudgets()
          this.jleagueMarketValueV2Calibrated = true
          this.saveGame()
        }
        if (!this.europeanMarketValueV2Calibrated) {
          const euClubMap = new Map(
            this.allManageableClubs
              .filter((c) => isEuropeanLeague(c.league))
              .map((c) => [c.id, c])
          )
          for (const p of this.players) {
            const pClub = p.clubId ? euClubMap.get(p.clubId) : undefined
            if (!pClub || !isEuropeanLeague(pClub.league)) continue
            const newVal = computeEuropeAnchorValue(
              p.overall,
              p.potential,
              p.age,
              pClub.league,
              p.isAcademy
            )
            if (newVal !== p.marketValueIdr) {
              p.previousMarketValueIdr = p.marketValueIdr
              p.marketValueIdr = newVal
              p.marketValueHistory.push({
                date: this.currentDate,
                periodLabel: `Kalibrasi Nilai Pasar Eropa ${this.seasonLabel}`,
                valueIdr: newVal,
                clubName: pClub.name,
                age: p.age,
              })
              if (p.marketValueHistory.length > 16) {
                p.marketValueHistory.shift()
              }
              p.releaseClauseIdr = Math.max(
                100_000_000,
                Math.round((newVal * 1.45) / 25_000_000) * 25_000_000
              )
            }
            if (!p.isAcademy && p.contractType !== 'academy' && p.contractType !== 'uncontracted') {
              p.wageWeeklyIdr = calculateWeeklyWageFromMarketValue(p.marketValueIdr, {
                age: p.age,
                clubReputation: pClub.reputation,
                isReserveTeam:
                  pClub.isReserveTeam ||
                  pClub.league === 'en_premier_league_2' ||
                  pClub.league === 'it_primavera_1' ||
                  pClub.league === 'de_u19_nachwuchsliga',
              })
            }
          }
          this.syncEuropeanClubBudgets()
          this.europeanMarketValueV2Calibrated = true
          this.saveGame()
        }
        // Idempotent migration: hydrate French clubs, cups, playoffs & National U19
        const existingFrIds = new Set(this.clubs.map((c) => c.id))
        const missingFrClubs = FRENCH_CLUBS.filter((c) => !existingFrIds.has(c.id)).map((c) => {
          const clone = deepClone(c)
          clone.logoUrl = getClubLogoUrl(clone.id, clone.parentClubId)
          return clone
        })
        if (!Array.isArray(this.frenchN1ReserveClubs) || this.frenchN1ReserveClubs.length === 0) {
          this.frenchN1ReserveClubs = FRENCH_N1_RESERVE_POOL.map((c) => {
            const clone = deepClone(c)
            clone.logoUrl = getClubLogoUrl(clone.id, clone.parentClubId)
            return clone
          })
        }
        if (missingFrClubs.length > 0) {
          this.clubs.push(...missingFrClubs)
          const frPlayers = generateInitialPlayers([...missingFrClubs, ...this.frenchN1ReserveClubs])
          this.players.push(...frPlayers)
          this.syncEuropeanClubBudgets()
        }
        for (const c of this.clubs) {
          if (FRENCH_U19_PARENT_IDS.has(c.id)) {
            c.hasU19Team = true
            c.u19TeamId = `${c.id}-u19`
          }
        }
        const frU19PlayersToAdd: Player[] = []
        for (const u19Team of this.frenchU19Teams) {
          if (!this.players.some((p) => p.clubId === u19Team.id)) {
            frU19PlayersToAdd.push(...generateAllFrenchU19Players([u19Team], this.currentDate || `${this.seasonYear}-07-18`))
          }
        }
        if (frU19PlayersToAdd.length > 0) {
          this.players.push(...frU19PlayersToAdd)
        }
        if (!this.frenchU19 || !Array.isArray(this.frenchU19.groups) || this.frenchU19.groups.length === 0 || !this.fixtures.some((f) => f.competition === 'fr_u19_a')) {
          const { state: frU19State, fixtures: frU19Fixtures } = initializeFrenchU19Groups(this.frenchU19Teams)
          this.frenchU19 = frU19State
          this.fixtures.push(...frU19Fixtures)
        }
        if (!this.frenchCups || this.frenchCups.coupeDeFrance.ties.length === 0) {
          const { cups: frCupsState, fixtures: frCupFixtures } = initializeFrenchCups(this.clubs, this.lastFrenchWinners)
          this.frenchCups = frCupsState
          this.fixtures.push(...frCupFixtures)
        }
        if (!this.frenchPlayoffs) {
          this.frenchPlayoffs = {
            ligue2PrelimCreated: false,
            ligue2FinalCreated: false,
            barrage12Created: false,
            barrage23Created: false,
          }
        }
        if (!this.fixtures.some((f) => f.competition === 'fr_ligue_1')) {
          this.fixtures.push(...generateFrenchLeagueFixtures(this.clubs, this.seasonYear))
        }
        for (const frKey of ['fr_ligue_1', 'fr_ligue_2', 'fr_ligue_3'] as const) {
          if (!this.standings[frKey] || Object.keys(this.standings[frKey]).length === 0) {
            this.standings[frKey] = createInitialStandings(this.clubs.filter((c) => c.league === frKey).map((c) => c.id))
          }
        }
        for (const [comp, grp] of [['fr_national_1_a', 'Grup A'], ['fr_national_1_b', 'Grup B'], ['fr_national_1_c', 'Grup C']] as const) {
          if (!this.standings[comp] || Object.keys(this.standings[comp]).length === 0) {
            this.standings[comp] = createInitialStandings(this.clubs.filter((c) => c.league === 'fr_national_1' && c.group === grp).map((c) => c.id))
          }
        }
        for (const [idx, gKey] of (['fr_u19_a', 'fr_u19_b', 'fr_u19_c', 'fr_u19_d'] as const).entries()) {
          if (!this.standings[gKey] || Object.keys(this.standings[gKey]).length === 0) {
            this.standings[gKey] = createInitialStandings(this.frenchU19?.groups[idx]?.clubIds ?? [])
          }
        }
        for (const frExtra of ['fr_ligue_2_playoff', 'fr_barrage_1_2', 'fr_barrage_2_3', 'fr_coupe_de_france', 'fr_trophee_des_champions', 'fr_u19_ko'] as const) {
          if (!this.standings[frExtra]) this.standings[frExtra] = {}
        }
        // Idempotent migration: hydrate Netherlands clubs, cups, playoffs & O21 Divisie 1
        const existingNlIds = new Set(this.clubs.map((c) => c.id))
        const missingNlClubs = DUTCH_CLUBS.filter((c) => !existingNlIds.has(c.id)).map((c) => {
          const clone = deepClone(c)
          clone.logoUrl = getClubLogoUrl(clone.id, clone.parentClubId)
          return clone
        })
        if (missingNlClubs.length > 0) {
          this.clubs.push(...missingNlClubs)
          this.players.push(...generateInitialPlayers(missingNlClubs))
          this.syncEuropeanClubBudgets()
        }
        const nlO21ToAdd = this.dutchO21Teams.filter((t) => !this.players.some((p) => p.clubId === t.id))
        if (nlO21ToAdd.length > 0) {
          this.players.push(...generateInitialPlayers(nlO21ToAdd))
        }
        if (!this.dutchCups || !this.dutchCups.knvbBeker || this.dutchCups.knvbBeker.ties.length === 0) {
          const { cups: nlCupsState, fixtures: nlCupFixtures } = generateDutchCups(
            this.clubs,
            this.lastDutchWinners?.eredivisieChampionId ?? undefined,
            this.lastDutchWinners?.knvbBekerChampionId ?? undefined,
            this.lastDutchWinners?.eredivisieRunnerUpId ?? undefined
          )
          this.dutchCups = nlCupsState
          this.fixtures.push(...nlCupFixtures)
        }
        if (!this.dutchPlayoffs) {
          this.dutchPlayoffs = createInitialDutchPlayoffState()
        }
        if (!this.dutchO21 || !this.fixtures.some((f) => f.competition === 'nl_o21_fall')) {
          const { state: nlO21State, fixtures: nlO21Fixtures } = generateDutchO21Season(this.dutchO21Teams)
          this.dutchO21 = nlO21State
          this.fixtures.push(...nlO21Fixtures)
        }
        if (!this.fixtures.some((f) => f.competition === 'nl_eredivisie')) {
          this.fixtures.push(...generateDutchLeagueFixtures(this.clubs, this.seasonYear))
        }
        for (const nlKey of ['nl_eredivisie', 'nl_eerste_divisie', 'nl_tweede_divisie'] as const) {
          if (!this.standings[nlKey] || Object.keys(this.standings[nlKey]).length === 0) {
            this.standings[nlKey] = createInitialStandings(this.clubs.filter((c) => c.league === nlKey).map((c) => c.id))
          }
        }
        for (const nlO21Key of ['nl_o21_fall', 'nl_o21_spring'] as const) {
          if (!this.standings[nlO21Key] || Object.keys(this.standings[nlO21Key]).length === 0) {
            this.standings[nlO21Key] = createInitialStandings(this.dutchO21Teams.map((c) => c.id))
          }
        }
        for (const nlExtra of ['nl_na_competitie', 'nl_jong_playoff', 'nl_knvb_beker', 'nl_johan_cruyff_shield', 'nl_o21_final'] as const) {
          if (!this.standings[nlExtra]) this.standings[nlExtra] = {}
        }
        // Idempotent migration: hydrate South Korea clubs, cups & playoffs
        const existingKrIds = new Set(this.clubs.map((c) => c.id))
        const missingKrClubs = KOREAN_CLUBS.filter((c) => !existingKrIds.has(c.id)).map((c) => {
          const clone = deepClone(c)
          clone.logoUrl = getClubLogoUrl(clone.id, clone.parentClubId)
          return clone
        })
        if (missingKrClubs.length > 0) {
          this.clubs.push(...missingKrClubs)
          this.players.push(...generateInitialPlayers(missingKrClubs))
        }
        if (!this.koreanCups || !this.koreanCups.koreaCup || this.koreanCups.koreaCup.ties.length === 0) {
          const { cups: krCupsState, fixtures: krCupFixtures } = generateKoreanCups(
            this.clubs,
            this.lastKoreanWinners?.k1ChampionId ?? undefined,
            this.lastKoreanWinners?.koreaCupChampionId ?? undefined,
            this.lastKoreanWinners?.k1RunnerUpId ?? undefined
          )
          this.koreanCups = krCupsState
          this.fixtures.push(...krCupFixtures)
        }
        if (!this.koreanPlayoffs) {
          this.koreanPlayoffs = createInitialKoreanPlayoffState()
        }
        if (!this.fixtures.some((f) => f.competition === 'kr_k_league_1')) {
          this.fixtures.push(...generateKoreanLeagueFixtures(this.clubs, this.seasonYear))
        }
        for (const krKey of ['kr_k_league_1', 'kr_k_league_2', 'kr_k3_league', 'kr_k4_league'] as const) {
          if (!this.standings[krKey] || Object.keys(this.standings[krKey]).length === 0) {
            this.standings[krKey] = createInitialStandings(this.clubs.filter((c) => c.league === krKey).map((c) => c.id))
          }
        }
        for (const krExtra of ['kr_k_league_1_final_a', 'kr_k_league_1_final_b', 'kr_playoff', 'kr_korea_cup', 'kr_super_cup'] as const) {
          if (!this.standings[krExtra]) this.standings[krExtra] = {}
        }
        if (!this.kleagueMarketValueV3Calibrated) {
          const krClubMap = new Map(
            this.allManageableClubs
              .filter((c) => c.league.startsWith('kr_'))
              .map((c) => [c.id, c])
          )
          for (const p of this.players) {
            const pClub = p.clubId ? krClubMap.get(p.clubId) : undefined
            if (!pClub) continue
            const krLeague = pClub.league as KoreaLeagueTier
            const newVal = computeKoreaAnchorValue(p, krLeague)
            if (newVal !== p.marketValueIdr) {
              p.previousMarketValueIdr = p.marketValueIdr
              p.marketValueIdr = newVal
              p.marketValueHistory.push({
                date: this.currentDate,
                periodLabel: `Kalibrasi Nilai Pasar K League ${this.seasonLabel}`,
                valueIdr: newVal,
                clubName: pClub.name,
                age: p.age,
              })
              if (p.marketValueHistory.length > 16) {
                p.marketValueHistory.shift()
              }
              p.releaseClauseIdr = Math.max(
                100_000_000,
                Math.round((newVal * 1.45) / 25_000_000) * 25_000_000
              )
            }
            if (!p.isAcademy && p.contractType !== 'academy' && p.contractType !== 'uncontracted') {
              p.wageWeeklyIdr = calculateWeeklyWageFromMarketValue(p.marketValueIdr, {
                age: p.age,
                clubReputation: pClub.reputation,
                isReserveTeam: pClub.isReserveTeam,
              })
            }
          }
          this.syncKoreanClubBudgets()
          this.kleagueMarketValueV2Calibrated = true
          this.kleagueMarketValueV3Calibrated = true
          this.saveGame()
        }
        if (!this.kleagueOvrRebalancedV1) {
          const krClubMap = new Map(
            this.allManageableClubs
              .filter((c) => c.league.startsWith('kr_'))
              .map((c) => [c.id, c])
          )
          let changed = false
          for (const p of this.players) {
            const pClub = p.clubId ? krClubMap.get(p.clubId) : undefined
            if (!pClub || p.isAcademy) continue
            const krLeague = pClub.league as KoreaLeagueTier
            const drop =
              krLeague === 'kr_k_league_1'
                ? 5
                : krLeague === 'kr_k_league_2'
                  ? 4
                  : 3
            const [minOvr, maxOvr] =
              krLeague === 'kr_k_league_1'
                ? [55, 76]
                : krLeague === 'kr_k_league_2'
                  ? [53, 70]
                  : krLeague === 'kr_k3_league'
                    ? [48, 61]
                    : [44, 56]
            const targetOvr = Math.min(maxOvr, Math.max(minOvr, p.overall - drop))
            const delta = targetOvr - p.overall
            if (delta !== 0) {
              for (const k of Object.keys(p.attributes)) {
                p.attributes[k] = Math.min(95, Math.max(25, (p.attributes[k] ?? 50) + delta))
              }
              if (p.baselineAttributes) {
                for (const k of Object.keys(p.baselineAttributes)) {
                  p.baselineAttributes[k] = Math.min(95, Math.max(25, (p.baselineAttributes[k] ?? 50) + delta))
                }
              }
              p.overall = targetOvr
              p.potential = Math.max(p.potential, p.overall)
              const newVal = computeKoreaAnchorValue(p, krLeague)
              if (newVal !== p.marketValueIdr) {
                p.previousMarketValueIdr = p.marketValueIdr
                p.marketValueIdr = newVal
                p.marketValueHistory.push({
                  date: this.currentDate,
                  periodLabel: `Penyeimbangan OVR K League ${this.seasonLabel}`,
                  valueIdr: newVal,
                  clubName: pClub.name,
                  age: p.age,
                })
                if (p.marketValueHistory.length > 16) {
                  p.marketValueHistory.shift()
                }
                p.releaseClauseIdr = Math.max(
                  100_000_000,
                  Math.round((newVal * 1.45) / 25_000_000) * 25_000_000
                )
              }
              if (p.contractType !== 'academy' && p.contractType !== 'uncontracted') {
                p.wageWeeklyIdr = calculateWeeklyWageFromMarketValue(p.marketValueIdr, {
                  age: p.age,
                  clubReputation: pClub.reputation,
                  isReserveTeam: pClub.isReserveTeam,
                })
              }
              changed = true
            }
          }
          if (changed) {
            this.syncKoreanClubBudgets()
          }
          this.kleagueOvrRebalancedV1 = true
          this.saveGame()
        }
        if (!this.kleagueFacilitiesV1Rebalanced) {
          for (const c of this.clubs) {
            if (!c.league.startsWith('kr_')) continue
            const { trainingFacilities, youthAcademy } = getKoreanClubFacilities(
              c.league,
              c.reputation,
              Boolean(c.isReserveTeam)
            )
            c.trainingFacilities = trainingFacilities
            c.youthAcademy = youthAcademy
          }
          this.kleagueFacilitiesV1Rebalanced = true
          this.saveGame()
        }
        // Idempotent migration: hydrate Argentina clubs, cups, playoffs, promedios & Proyección
        const existingArIds = new Set(this.clubs.map((c) => c.id))
        const missingArClubs = ARGENTINA_CLUBS.filter((c) => !existingArIds.has(c.id)).map((c) => {
          const clone = deepClone(c)
          clone.logoUrl = getClubLogoUrl(clone.id, clone.parentClubId)
          return clone
        })
        if (missingArClubs.length > 0) {
          this.clubs.push(...missingArClubs)
          const arPlayers = generateInitialPlayers(missingArClubs)
          this.players.push(...arPlayers)
        }
        for (const c of this.clubs) {
          if (ARGENTINA_PROYECCION_PARENT_IDS.has(c.id)) {
            c.hasU20Team = true
            c.u20TeamId = `${c.id}-proyeccion`
          }
        }
        const arProyPlayersToAdd: Player[] = []
        for (const proyTeam of this.argentinaProyeccionTeams) {
          if (!this.players.some((p) => p.clubId === proyTeam.id)) {
            arProyPlayersToAdd.push(...generateCbfU20TeamPlayers(proyTeam, this.currentDate || `${this.seasonYear}-07-18`))
          }
        }
        if (arProyPlayersToAdd.length > 0) {
          this.players.push(...arProyPlayersToAdd)
        }
        if (!this.argentinaZoneMap || Object.keys(this.argentinaZoneMap).length === 0) {
          this.argentinaZoneMap = { ...ARGENTINA_ZONE_MAP }
        }
        if (!this.argentinaPromedios || Object.keys(this.argentinaPromedios).length === 0) {
          this.argentinaPromedios = createInitialArgentinaPromedios(this.clubs)
        }
        if (!this.argentinaCups || this.argentinaCups.copaArgentina.ties.length === 0) {
          const { state: arCupsState, fixtures: arCupFixtures } = createInitialArgentinaCupsState(this.clubs, this.lastArgentinaWinners)
          this.argentinaCups = arCupsState
          this.fixtures.push(...arCupFixtures)
        }
        if (!this.argentinaPlayoffs) {
          this.argentinaPlayoffs = createInitialArgentinaPlayoffBracket()
        }
        if (!this.argentinaProyeccion) {
          this.argentinaProyeccion = createInitialArgentinaProyeccionState()
        }
        if (!this.fixtures.some((f) => f.competition === 'ar_apertura_a' || f.competition === 'ar_pn_a')) {
          this.fixtures.push(
            ...generateArgentinaLeagueFixtures(
              this.clubs,
              this.argentinaZoneMap,
              this.argentinaProyeccionTeams.map((t) => t.id),
              this.seasonYear
            )
          )
        }
        for (const [comp, zone, league] of [
          ['ar_apertura_a', 'A', 'ar_liga_profesional'],
          ['ar_apertura_b', 'B', 'ar_liga_profesional'],
          ['ar_clausura_a', 'A', 'ar_liga_profesional'],
          ['ar_clausura_b', 'B', 'ar_liga_profesional'],
          ['ar_pn_a', 'A', 'ar_primera_nacional'],
          ['ar_pn_b', 'B', 'ar_primera_nacional'],
        ] as const) {
          if (!this.standings[comp] || Object.keys(this.standings[comp]).length === 0) {
            this.standings[comp] = createInitialStandings(
              this.clubs.filter((c) => c.league === league && (this.argentinaZoneMap[c.id] ?? 'A') === zone).map((c) => c.id)
            )
          }
        }
        // Idempotent migration: repair careerHistory rows where a full-season loan was archived under the parent club
        const migClubMap = new Map(this.allManageableClubs.map((c) => [c.id, c]))
        for (const p of this.players) {
          if (!Array.isArray(p.careerHistory) || p.careerHistory.length === 0) continue
          if (!Array.isArray(p.transferHistory) || p.transferHistory.length === 0) continue
          for (const row of p.careerHistory) {
            if (!row.clubId || !row.season) continue
            const sameSeasonRows = p.careerHistory.filter((r) => r.season === row.season)
            if (sameSeasonRows.length !== 1) continue
            const loanStart = p.transferHistory.find(
              (tr) =>
                tr.season === row.season &&
                tr.transferType === 'loan' &&
                tr.fromClubId === row.clubId &&
                Boolean(tr.toClubId)
            )
            if (!loanStart || !loanStart.toClubId) continue
            const loanReturn = p.transferHistory.find(
              (tr) =>
                tr.season === row.season &&
                tr.transferType === 'loan_return' &&
                tr.fromClubId === loanStart.toClubId &&
                tr.toClubId === row.clubId
            )
            if (!loanReturn) continue
            const retMonth = Number((loanReturn.date ?? '').slice(5, 7)) || 0
            if (retMonth !== 5 && retMonth !== 6 && retMonth !== 7) continue
            const loanClub = migClubMap.get(loanStart.toClubId)
            row.clubId = loanStart.toClubId
            row.clubName = loanClub?.name ?? loanStart.toClubName.replace(/\s*\(Pinjaman\)$/i, '')
            row.isLoan = true
          }

          // Reconstruct missing past-season careerHistory rows from transferHistory (e.g. players released to Free Agent with 0 apps)
          const existingSeasons = new Set(p.careerHistory.map((r) => r.season))
          const transfersBySeason = new Map<string, PlayerTransferRecord[]>()
          for (const tr of p.transferHistory) {
            if (!tr.season || tr.season === this.seasonLabel || existingSeasons.has(tr.season)) continue
            let list = transfersBySeason.get(tr.season)
            if (!list) {
              list = []
              transfersBySeason.set(tr.season, list)
            }
            list.push(tr)
          }
          if (transfersBySeason.size > 0) {
            for (const [season, trList] of transfersBySeason.entries()) {
              // transferHistory is newest-first; iterate chronological (oldest-first)
              const chrono = [...trList].reverse()
              const seenStints = new Set<string>()
              const reconstructed: PlayerCareerSeasonRow[] = []
              const pushReconstructed = (cid: string | null, cname: string, isLoan: boolean) => {
                if (!cid) return
                const key = `${cid}__${isLoan ? '1' : '0'}`
                if (seenStints.has(key)) return
                seenStints.add(key)
                const cObj = migClubMap.get(cid)
                const cleanName = cObj?.name ?? cname.replace(/\s*\((Pinjaman|Kembali(?: dari Pinjaman)?)\)$/i, '')
                reconstructed.push({
                  season,
                  clubId: cid,
                  clubName: cleanName,
                  isLoan,
                  feeIdr: 0,
                  apps: 0,
                  goalsOrConceded: 0,
                  cleanSheets: p.position === 'GK' ? 0 : undefined,
                  assists: 0,
                  yellow: 0,
                  red: 0,
                  avgRating: 0,
                })
              }
              for (const tr of chrono) {
                if (tr.transferType === 'loan') {
                  pushReconstructed(tr.fromClubId, tr.fromClubName, false)
                  pushReconstructed(tr.toClubId, tr.toClubName, true)
                } else if (tr.transferType === 'loan_return') {
                  pushReconstructed(tr.fromClubId, tr.fromClubName, true)
                  pushReconstructed(tr.toClubId, tr.toClubName, false)
                } else {
                  pushReconstructed(tr.fromClubId, tr.fromClubName, false)
                  pushReconstructed(tr.toClubId, tr.toClubName, false)
                }
              }
              if (reconstructed.length > 0) {
                p.careerHistory.push(...reconstructed)
              }
            }
            p.careerHistory.sort((a, b) => a.season.localeCompare(b.season))
          }
        }
        if (!this.standings['ar_proyeccion_a'] || Object.keys(this.standings['ar_proyeccion_a']).length === 0) {
          this.standings['ar_proyeccion_a'] = createInitialStandings(
            this.argentinaProyeccionTeams.filter((t) => (this.argentinaZoneMap[t.parentClubId ?? ''] ?? 'A') === 'A').map((t) => t.id)
          )
        }
        if (!this.standings['ar_proyeccion_b'] || Object.keys(this.standings['ar_proyeccion_b']).length === 0) {
          this.standings['ar_proyeccion_b'] = createInitialStandings(
            this.argentinaProyeccionTeams.filter((t) => (this.argentinaZoneMap[t.parentClubId ?? ''] ?? 'A') === 'B').map((t) => t.id)
          )
        }
        for (const arExtra of [
          'ar_liga_po',
          'ar_pn_final',
          'ar_pn_reducido',
          'ar_copa_argentina',
          'ar_trofeo_campeones',
          'ar_supercopa_argentina',
          'ar_supercopa_internacional',
          'ar_proyeccion_ko',
        ] as const) {
          if (!this.standings[arExtra]) this.standings[arExtra] = {}
        }
        // Idempotent migration: deduplicate identical primary & secondary nationalities
        for (const p of this.players) {
          if (p.secondNationality && isSameNationality(p.secondNationality, p.nationality)) {
            p.secondNationality = undefined
          }
          if (p.secondaryNationality && isSameNationality(p.secondaryNationality, p.nationality)) {
            p.secondaryNationality = null
          }
          if (!p.clubId) {
            p.isTransferListed = false
            p.isLoanListed = false
          }
        }

        if (!Array.isArray(this.scrapbookPlayerIds)) {
          this.scrapbookPlayerIds = []
      this.pendingApplications = []
      this.revealedJobBudgetClubIds = []
      this.facilityRequests = []
      this.facilityCooldownWeeks = { training: 0, academy: 0 }
      this.interestedClubsByPlayerId = {}
      this.transferOfferHistoryByPlayerId = {}
        }
        if (typeof this.isPreSeason !== 'boolean') {
          this.isPreSeason = false
          this.preSeasonDaysLeft = 0
        }
        if (this.currentDate >= `${this.seasonYear}-08-01` || this.currentWeek > 1) {
          this.isPreSeason = false
          this.preSeasonDaysLeft = 0
        }
        if (!Array.isArray(this.nationalTeams)) {
          this.nationalTeams = deepClone(NATIONAL_TEAMS_DATA)
        } else {
          const existingNatMap = new Map(this.nationalTeams.map((n) => [n.id, n]))
          for (const nt of NATIONAL_TEAMS_DATA) {
            const cur = existingNatMap.get(nt.id)
            if (!cur) {
              this.nationalTeams.push(deepClone(nt))
            } else {
              if (!cur.fifaCode && nt.fifaCode) cur.fifaCode = nt.fifaCode
              if (!cur.isoCode && nt.isoCode) cur.isoCode = nt.isoCode
              if (nt.isPlayableLeagueCountry) cur.isPlayableLeagueCountry = true
            }
          }
          const rankedNat = [...this.nationalTeams].sort((a, b) => b.points - a.points)
          rankedNat.forEach((n, idx) => {
            n.fifaRanking = idx + 1
          })
        }
        if (!this.internationalSystem || !Array.isArray(this.internationalSystem.tournaments)) {
          this.internationalSystem = initializeInternationalSeason(
            this.nationalTeams,
            this.seasonYear,
            this.seasonLabel,
            this.internationalSystem?.championsHistory ?? [],
            this.internationalSystem?.wcQualification,
            this.internationalSystem?.uefaNationsLeagueTiers,
            this.internationalSystem?.concacafNationsLeagueTiers
          )
        } else if (!this.internationalSystem.wcQualification) {
          const cycleStartYear = this.seasonYear - (this.internationalSystem.cycleYear - 1)
          this.internationalSystem.wcQualification = initializeWcQualificationCycle(
            this.nationalTeams,
            cycleStartYear
          )
        }
        if (!this.manager.careerMode) {
          this.manager.careerMode = this.manager.isClubPresident ? 'president' : 'manager_club'
        }
        if (!Array.isArray(this.clubStaff) || this.clubStaff.length === 0) {
          this.initClubStaff(this.userClub?.reputation ?? 60)
        }
        if (!this.setPieces) {
          this.setPieces = { captainId: null, penaltyId: null, freeKickId: null }
        }
        if (!Array.isArray(this.pendingApplications)) {
          this.pendingApplications = []
        }
        if (!Array.isArray(this.pendingPlayerNegotiations)) {
          this.pendingPlayerNegotiations = []
        }
        if (!Array.isArray(this.reserveClubs) || this.reserveClubs.length === 0) {
          this.reserveClubs = deepClone(RESERVE_CLUBS_DATA)
        }
        if (!Array.isArray(this.englishNorthReserveClubs) || this.englishNorthReserveClubs.length === 0) {
          this.englishNorthReserveClubs = deepClone(ENGLISH_NORTH_RESERVE_CLUBS_DATA)
        }
        if (!Array.isArray(this.englishSouthReserveClubs) || this.englishSouthReserveClubs.length === 0) {
          this.englishSouthReserveClubs = deepClone(ENGLISH_SOUTH_RESERVE_CLUBS_DATA)
        }
        if (!this.englishPlayoffs) {
          this.englishPlayoffs = {
            en_championship: { league: 'en_championship', created: false },
            en_league_one: { league: 'en_league_one', created: false },
            en_league_two: { league: 'en_league_two', created: false },
            en_national_league: { league: 'en_national_league', created: false },
            en_national_league_north: { league: 'en_national_league_north', created: false },
            en_national_league_south: { league: 'en_national_league_south', created: false },
          }
        } else {
          if (!this.englishPlayoffs.en_national_league) {
            this.englishPlayoffs.en_national_league = { league: 'en_national_league', created: false }
          }
          if (!this.englishPlayoffs.en_national_league_north) {
            this.englishPlayoffs.en_national_league_north = { league: 'en_national_league_north', created: false }
          }
          if (!this.englishPlayoffs.en_national_league_south) {
            this.englishPlayoffs.en_national_league_south = { league: 'en_national_league_south', created: false }
          }
        }
        if (!this.championshipPlayoff) {
          this.championshipPlayoff = { promotedClubIds: [], relegatedClubIds: [] }
        }
        for (const p of this.players) {
          if (
            !p.isRealPlayer &&
            p.nationality !== 'Indonesia' &&
            (isIndonesianGeneratedName(p.name) || isGenericFallbackGeneratedName(p.name, p.nationality))
          ) {
            p.name = generatePlayerNameByNationality(p.nationality)
          }
          if (p.age <= 21 && !p.secondaryNationality && !p.secondNationality && !p.capTiedCountry) {
            assignDualNationalityIfEligible(p, 0.1)
          }
        }
        if (!this.englishCups) {
          const { state: enCupsState, fixtures: enCupFixtures } = initEnglishCups(this.clubs, this.lastEnglishWinners)
          this.englishCups = enCupsState
          const existingIds = new Set(this.fixtures.map((f) => f.id))
          for (const ef of enCupFixtures) {
            if (!existingIds.has(ef.id)) this.fixtures.push(ef)
          }
        }
        if (!this.standings.en_fa_cup) this.standings.en_fa_cup = {}
        if (!this.standings.en_carabao_cup) this.standings.en_carabao_cup = {}
        if (!this.standings.en_community_shield) this.standings.en_community_shield = {}
        if (!Array.isArray(this.revealedJobBudgetClubIds)) {
          this.revealedJobBudgetClubIds = []
        }
        if (!Array.isArray(this.seasonAwards)) {
          this.seasonAwards = []
        }
        if (!Array.isArray(this.sentContractReminders)) {
          this.sentContractReminders = []
        }
        if (!Array.isArray(this.globalTransfers)) {
          this.globalTransfers = []
        }
        if (!Array.isArray(this.scoutRecommendations)) {
          this.scoutRecommendations = []
        }
        if (this.pendingScoutReport === undefined) {
          this.pendingScoutReport = null
        }
        if (!this.playerScoutReports || typeof this.playerScoutReports !== 'object') {
          this.playerScoutReports = {}
        }
        // Validate & auto-correct currentDate if out of sync with seasonYear
        const curDateYear = Number(String(this.currentDate ?? '').slice(0, 4))
        if (!curDateYear || curDateYear < this.seasonYear) {
          this.currentDate = this.isPreSeason
            ? addDaysToDate(`${this.seasonYear}-07-18`, Math.max(0, 14 - (this.preSeasonDaysLeft ?? 14)))
            : addWeeksToDate(`${this.seasonYear}-08-01`, Math.max(0, (this.currentWeek ?? 1) - 1))
        }
        for (const c of this.clubs) {
          c.logoUrl = getClubLogoUrl(c.id, c.parentClubId)
          if (!Array.isArray(c.trophies)) c.trophies = []
          if (!Array.isArray(c.clubHistory)) c.clubHistory = []
          if (typeof c.trainingFacilities !== 'number') c.trainingFacilities = Math.min(5, Math.max(1, c.staffLevel || 2))
          if (typeof c.youthAcademy !== 'number') c.youthAcademy = Math.min(5, Math.max(1, c.staffLevel || 2))
          if (typeof c.wageCapWeeklyIdr !== 'number') {
            const activeBill = this.players
              .filter((p) => p.clubId === c.id && !p.isAcademy)
              .reduce((s, p) => s + p.wageWeeklyIdr, 0)
            c.wageCapWeeklyIdr =
              activeBill > c.wageBudgetWeeklyIdr * 0.85
                ? activeBill + Math.round(c.wageBudgetWeeklyIdr * 0.25)
                : c.wageBudgetWeeklyIdr
          }
        }
        if (!Array.isArray(this.recordedTrophyKeys)) {
          this.recordedTrophyKeys = []
        }
        if (this.recordedTrophyKeys.length === 0) {
          const hydratedKeys = new Set<string>()
          for (const c of this.clubs) {
            for (const t of c.trophies ?? []) {
              const slug = t.competitionName.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')
              for (const s of t.seasons ?? []) {
                hydratedKeys.add(`${slug}:${s}:${c.id}`)
              }
            }
          }
          this.recordedTrophyKeys = [...hydratedKeys]
        }
        if (!this.dedupeClubTrophiesV1 || !this.dedupePlayerAchievementsV1) {
          let cleanedSomething = false
          if (!this.dedupeClubTrophiesV1) {
            for (const c of this.clubs) {
              if (!Array.isArray(c.trophies) || c.trophies.length === 0) continue
              const byNormTitle = new Map<string, ClubTrophy>()
              const dedupedTrophies: ClubTrophy[] = []
              for (const t of c.trophies) {
                const normTitle = normalizeTrophyTitle(t.competitionName)
                const existing = byNormTitle.get(normTitle)
                const uniqueSeasons: string[] = []
                for (const s of t.seasons ?? []) {
                  if (!uniqueSeasons.includes(s)) uniqueSeasons.push(s)
                }
                if (existing) {
                  for (const s of uniqueSeasons) {
                    if (!existing.seasons.includes(s)) existing.seasons.push(s)
                  }
                  existing.count = existing.seasons.length
                  cleanedSomething = true
                } else {
                  if (uniqueSeasons.length !== (t.seasons?.length ?? 0) || t.count !== uniqueSeasons.length) {
                    cleanedSomething = true
                  }
                  const normalizedEntry: ClubTrophy = {
                    ...t,
                    seasons: uniqueSeasons,
                    count: uniqueSeasons.length || t.count,
                  }
                  byNormTitle.set(normTitle, normalizedEntry)
                  dedupedTrophies.push(normalizedEntry)
                }
              }
              c.trophies = dedupedTrophies
            }
            this.dedupeClubTrophiesV1 = true
          }
          if (!this.dedupePlayerAchievementsV1) {
            for (const p of this.players) {
              if (!Array.isArray(p.achievements) || p.achievements.length === 0) continue
              const seenTrophyKeys = new Set<string>()
              const deduped: typeof p.achievements = []
              for (const a of p.achievements) {
                const isClubTrophy = a.category === 'Klub' || a.kind === 'trophy'
                if (!isClubTrophy) {
                  deduped.push(a)
                  continue
                }
                const idKey = buildTrophyDedupKey(a.title, a.clubId || a.clubName, a.season)
                const nameKey = a.clubName ? buildTrophyDedupKey(a.title, a.clubName, a.season) : idKey
                if (seenTrophyKeys.has(idKey) || seenTrophyKeys.has(nameKey)) {
                  cleanedSomething = true
                  continue
                }
                seenTrophyKeys.add(idKey)
                seenTrophyKeys.add(nameKey)
                deduped.push(a)
              }
              if (deduped.length !== p.achievements.length) {
                p.achievements = deduped
              }
            }
            this.dedupePlayerAchievementsV1 = true
          }
          if (cleanedSomething) {
            this.saveGame()
          }
        }
        if (!this.backfillAwardArchivesV1) {
          const seasonsToCheck = Array.from(
            new Set([
              ...this.seasonHistory.map((s) => s.season),
              ...this.seasonAwards.map((a) => a.season),
            ])
          ).filter(Boolean)
          if (seasonsToCheck.length > 0) {
            const addedCount = this.backfillMissingEightCountryAwards(seasonsToCheck)
            if (addedCount > 0) {
              this.saveGame()
            }
          }
          this.backfillAwardArchivesV1 = true
          this.saveGame()
        }
        if (
          !this.fixMatchSpacingMin3DaysV1 ||
          !this.fixAllLeaguesMatchSpacingMin3DaysV1 ||
          !this.fixAllLeaguesMatchSpacingMin3DaysV2 ||
          !this.resolveLeagueCupOverlapV3
        ) {
          this.rescheduleConflictingLeagueMatches()
          this.fixMatchSpacingMin3DaysV1 = true
          this.fixAllLeaguesMatchSpacingMin3DaysV1 = true
          this.fixAllLeaguesMatchSpacingMin3DaysV2 = true
          this.resolveLeagueCupOverlapV3 = true
          this.saveGame()
        }
        if (!this.backfillIntlTournamentAwardsV1) {
          if (this.internationalSystem) {
            const clubLookup = new Map(this.clubs.map((c) => [c.id, { id: c.id, name: c.name }]))
            // Clean any erroneous U-23/Young Player awards on U-20 / U-17 tournaments
            for (const p of this.players) {
              if (!Array.isArray(p.achievements) || p.achievements.length === 0) continue
              p.achievements = p.achievements.filter(
                (a) =>
                  !(
                    (a.id.includes('u20_world_cup') || a.id.includes('u17_world_cup') || /U-20|U-17/i.test(a.title)) &&
                    /U-23|Muda Terbaik/i.test(a.title)
                  )
              )
            }
            for (const t of this.internationalSystem.tournaments) {
              if (t.knockoutRound === 'completed' && t.championTeamId) {
                const hist = this.internationalSystem.championsHistory.find((h) => h.tournamentId === t.id)
                const label = hist?.season ?? `${this.seasonLabel} (Siklus ${this.internationalSystem.cycleYear})`
                computeAndStoreIntlTournamentAwards(
                  t,
                  this.internationalSystem,
                  this.nationalTeams,
                  this.players,
                  clubLookup,
                  label
                )
              }
            }
          }
          this.backfillIntlTournamentAwardsV1 = true
          this.saveGame()
        }
        if (!this.fixIntlMatchSpacingMin3DaysV1) {
          enforceIntlMin3DayMatchSpacing(this.internationalSystem, this.seasonYear)
          this.fixIntlMatchSpacingMin3DaysV1 = true
          this.saveGame()
        }
        if (!this.fixIntlAwardEligibilityV2) {
          if (this.internationalSystem) {
            const clubLookup = new Map(this.clubs.map((c) => [c.id, { id: c.id, name: c.name }]))
            const completed = this.internationalSystem.tournaments.filter(
              (t) => t.knockoutRound === 'completed' && Boolean(t.championTeamId)
            )
            const completedPrefixes = completed.map((t) => `${t.id.toLowerCase()}:`)
            if (completedPrefixes.length > 0) {
              for (const p of this.players) {
                if (!Array.isArray(p.achievements) || p.achievements.length === 0) continue
                p.achievements = p.achievements.filter(
                  (a) => !completedPrefixes.some((pref) => a.id.startsWith(pref))
                )
              }
            }
            for (const t of completed) {
              const hist = this.internationalSystem.championsHistory.find((h) => h.tournamentId === t.id)
              const label = hist?.season ?? `${this.seasonLabel} (Siklus ${this.internationalSystem.cycleYear})`
              computeAndStoreIntlTournamentAwards(
                t,
                this.internationalSystem,
                this.nationalTeams,
                this.players,
                clubLookup,
                label,
                true
              )
            }
          }
          this.fixIntlAwardEligibilityV2 = true
          this.saveGame()
        }
        if (!this.backfillIntlTeamTrophiesV1 || !this.backfillAllIntlTeamTrophiesV2) {
          if (this.internationalSystem) {
            for (const t of this.internationalSystem.tournaments) {
              if (t.knockoutRound === 'completed' && t.championTeamId) {
                const hist = this.internationalSystem.championsHistory.find(
                  (h) => h.tournamentId === t.id
                )
                const label =
                  hist?.season ??
                  `${this.seasonLabel} (Siklus ${this.internationalSystem.cycleYear})`
                awardIntlTournamentChampionTrophies(
                  t,
                  this.nationalTeams,
                  this.players,
                  label,
                  this.internationalSystem.tournamentAwards
                )
              }
            }
          }
          dedupeIntlTeamTrophies(this.players)
          this.backfillIntlTeamTrophiesV1 = true
          this.backfillAllIntlTeamTrophiesV2 = true
          this.saveGame()
        }
        if (this.syncCompletedCupAndSuperCupTrophies()) {
          this.saveGame()
        }
        resetUsedPlayerNames(this.players.map((p) => p.name))
        if (!this.uniquePlayerNamesV1Migrated) {
          const byName = new Map<string, Player[]>()
          for (const p of this.players) {
            const norm = normalizePlayerFullName(p.name)
            const list = byName.get(norm)
            if (list) list.push(p)
            else byName.set(norm, [p])
          }
          const clubRepMap = new Map(this.clubs.map((c) => [c.id, c.reputation]))
          for (const [, list] of byName) {
            if (list.length <= 1) continue
            list.sort((a, b) => {
              if (b.overall !== a.overall) return b.overall - a.overall
              return (clubRepMap.get(b.clubId ?? '') ?? 0) - (clubRepMap.get(a.clubId ?? '') ?? 0)
            })
            for (let i = 1; i < list.length; i++) {
              const dup = list[i]!
              dup.name = generatePlayerNameByNationality(dup.nationality)
            }
          }
          this.uniquePlayerNamesV1Migrated = true
          this.saveGame()
        }
        if (!this.nedAcademyNationalityV1Fixed) {
          const nlClubIds = new Set(this.clubs.filter((c) => c.league.startsWith('nl_')).map((c) => c.id))
          const diasporaKeptByClub = new Set<string>()
          let nedFixed = false
          for (const p of this.players) {
            if (!p.isAcademy || !p.clubId || !nlClubIds.has(p.clubId)) continue
            if (p.nationality === 'Indonesia') {
              p.nationality = 'Netherlands'
              p.hasEuPassport = true
              if (!diasporaKeptByClub.has(p.clubId) && Math.random() < 0.25) {
                diasporaKeptByClub.add(p.clubId)
                p.secondaryNationality = 'Indonesia'
                p.secondNationality = 'Indonesia'
              } else {
                p.name = generatePlayerNameByNationality('Netherlands')
              }
              nedFixed = true
            }
          }
          this.nedAcademyNationalityV1Fixed = true
          if (nedFixed) this.saveGame()
        }
        if (!this.logosSyncedV2) {
          for (const pool of [
            this.reserveClubs,
            this.englishNorthReserveClubs,
            this.englishSouthReserveClubs,
            this.frenchN1ReserveClubs,
          ]) {
            for (const rc of pool) {
              rc.logoUrl = getClubLogoUrl(rc.id, rc.parentClubId)
            }
          }
          this.logosSyncedV2 = true
          this.saveGame()
        }
        if (!this.fixKLeagueLogosV1) {
          for (const c of this.clubs) {
            if (c.league.startsWith('kr_') || c.id.startsWith('kr-')) {
              c.logoUrl = getClubLogoUrl(c.id, c.parentClubId)
            }
          }
          for (const rc of this.reserveClubs) {
            if (rc.league.startsWith('kr_') || rc.id.startsWith('kr-')) {
              rc.logoUrl = getClubLogoUrl(rc.id, rc.parentClubId)
            }
          }
          this.fixKLeagueLogosV1 = true
          this.saveGame()
        }
        if (!this.refreshJobCenterAllCountriesV1) {
          if (!this.devTeamVacancies) this.devTeamVacancies = {}
          for (const club of this.clubs) {
            const reason = INITIAL_VACANT_CLUBS[club.id]
            if (reason && club.id !== this.manager.clubId && club.managerName !== null) {
              club.managerName = null
              club.vacancyReason = reason
            }
          }
          for (const [devId, reason] of Object.entries(INITIAL_VACANT_DEV_TEAMS)) {
            if (devId !== this.manager.clubId && !this.devTeamVacancies[devId]) {
              this.devTeamVacancies[devId] = { managerName: null, vacancyReason: reason }
            }
          }
          this.refreshJobCenterAllCountriesV1 = true
          this.saveGame()
        }
        for (const p of this.players) {
          if (!Array.isArray(p.transferHistory)) p.transferHistory = []
          if (p.injuredWeeks > 0 && !p.injury) {
            const created = createPlayerInjury('Pertandingan', this.currentDate, 65)
            created.injury.daysRemaining = Math.max(1, p.injuredWeeks * 7)
            p.injury = created.injury
          } else if (p.injury === undefined) {
            p.injury = null
          }
        }
        if (!Array.isArray(this.facilityRequests)) {
          this.facilityRequests = []
        }
        if (!this.facilityCooldownWeeks) {
          this.facilityCooldownWeeks = { training: 0, academy: 0 }
        }
        // Migrate/seed Homegrown flags & Spanish EU passports/numbers idempotently for old LocalStorage saves
        ensureEnglishHomegrownFlags(this.clubs, this.players)
        ensureSpanishDualNationalityAndNumbers(this.clubs, this.players)
        // Auto-adjust Japanese & EFL clubs' DSP on old saves to comply with tier DSP limits
        for (const c of this.clubs) {
          if (c.league.startsWith('jp_') && c.league !== 'jp_prince_takamado_u18') {
            const clubSquad = this.players.filter((p) => p.clubId === c.id && !p.isAcademy)
            if (clubSquad.length > 0 && !validateJapaneseMatchdaySquad(c, clubSquad).ok) {
              assignBestStarters(clubSquad, c.formation || '4-2-3-1', c.league)
            }
          } else if (isEflOrBelowLeague(c.league)) {
            const clubSquad = this.players.filter((p) => p.clubId === c.id && !p.isAcademy)
            if (clubSquad.length > 0 && !validateEnglishMatchdaySquad(c, clubSquad).ok) {
              assignBestStarters(clubSquad, c.formation || '4-2-3-1', c.league)
            }
          }
        }
        return true
      } catch {
        localStorage.removeItem(STORAGE_KEY)
        return false
      }
    },

    hasSavedGame(): boolean {
      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (!raw) return false
        const data = JSON.parse(raw) as { schemaVersion?: number }
        return data.schemaVersion === 2
      } catch {
        return false
      }
    },

    resetSavedGame() {
      localStorage.removeItem(STORAGE_KEY)
      this.initialized = false
    },

    toggleCurrency() {
      this.currency = this.currency === 'IDR' ? 'EUR' : 'IDR'
    },

    getSortedStandings(comp: CompetitionType): LeagueStandingRow[] {
      const table = this.standings[comp]
      if (!table) return []
      return sortStandings(Object.values(table))
    },

    // ==========================================
    // PRE-SEASON DAILY & MATCHDAY SIMULATION
    // ==========================================
    getClubPhysioRating(clubId: string | null): number {
      if (clubId && clubId === this.manager.clubId) {
        return this.clubStaff.find((s) => s.role === 'Fisioterapis')?.rating ?? 60
      }
      const c = clubId ? this.clubs.find((cl) => cl.id === clubId) : undefined
      return c ? Math.min(88, 45 + (c.staffLevel ?? 2) * 8) : 60
    },

    autoReplaceInjuredPlayers(clubId?: string) {
      const cid = clubId ?? this.manager.clubId
      if (!cid) return []
      const club = this.clubs.find((c) => c.id === cid)
      const squad = this.players.filter((p) => p.clubId === cid && !p.isAcademy)
      return autoReplaceInjuredPlayers(squad, club?.formation ?? '4-2-3-1', club?.league)
    },

    validateUserStartingXI() {
      const cid = this.manager.clubId
      if (!cid) return { hasHealthyGk: true, fixed: false }
      const squad = this.players.filter((p) => p.clubId === cid && !p.isAcademy)
      return validateAndFixStartingXI(squad, this.userClub?.formation ?? '4-2-3-1', this.userClub?.league)
    },

    inflictPlayerInjury(
      p: Player,
      cause: InjuryCause,
      matchRef?: string,
      forcedSeverity?: InjurySeverity
    ) {
      const physioRating = this.getClubPhysioRating(p.clubId)
      const { injury, weeks } = createPlayerInjury(
        cause,
        this.currentDate,
        physioRating,
        matchRef,
        forcedSeverity
      )
      p.injury = injury
      p.injuredWeeks = weeks

      const reps = p.clubId ? this.autoReplaceInjuredPlayers(p.clubId) : []
      const myRep = reps.find((r) => r.injuredId === p.id)

      if (p.clubId && p.clubId === this.manager.clubId) {
        const prefix = cause === 'Sakit' ? 'Laporan Medis (Sakit)' : 'Laporan Cedera Pemain'
        const refPart = matchRef ? ` (${matchRef})` : ''
        const replacePart = myRep?.replacementName
          ? ` Otomatis digantikan oleh ${myRep.replacementName} di ${myRep.role}.`
          : myRep
            ? ` Dikeluarkan dari ${myRep.role} (tidak ada pengganti sehat tersisa).`
            : ''
        this.pushInbox(
          `${prefix}: ${p.name}`,
          `${p.name} mengalami ${injury.type} [${injury.severity}] akibat ${cause}${refPart} (~${injury.daysRemaining} hari, pulih sekitar ${injury.returnDate}, Fisioterapis ${physioRating}).${replacePart}`,
          'injury'
        )
      }
    },

    tickPlayerInjuries(days: number) {
      for (const p of this.players) {
        if (p.injury) {
          p.injury.daysRemaining = Math.max(0, p.injury.daysRemaining - days)
          if (p.injury.daysRemaining <= 0) {
            const recoveredType = p.injury.type
            p.injury = null
            p.injuredWeeks = 0
            if (p.clubId && p.clubId === this.manager.clubId) {
              this.pushInbox(
                `Pemain Pulih: ${p.name}`,
                `Fisioterapis / Dokter Tim mengonfirmasi ${p.name} telah pulih dari ${recoveredType} dan siap kembali bertanding.`,
                'injury'
              )
            }
          } else {
            p.injuredWeeks = Math.max(1, Math.ceil(p.injury.daysRemaining / 7))
          }
        } else if (p.injuredWeeks > 0) {
          p.injuredWeeks = Math.max(0, p.injuredWeeks - Math.ceil(days / 7))
        }
      }
    },

    maybeTriggerTrainingOrIllness(days: number) {
      const clubId = this.manager.clubId
      if (!clubId) return
      const physioRating = this.getClubPhysioRating(clubId)
      const { riskMultiplier } = getPhysioReductionFactor(physioRating)
      const dailyChance = 0.028 * riskMultiplier * (days >= 7 ? 2.2 : 1)
      if (Math.random() >= dailyChance) return
      const healthyPool = this.players.filter(
        (p) => p.clubId === clubId && !p.isAcademy && !p.injury && p.injuredWeeks === 0
      )
      if (healthyPool.length === 0) return
      const target = healthyPool[Math.floor(Math.random() * healthyPool.length)]!
      const cause: InjuryCause = Math.random() < 0.4 ? 'Sakit' : 'Latihan'
      this.inflictPlayerInjury(target, cause, cause === 'Latihan' ? 'Sesi Latihan Rutin' : undefined)
    },

    advanceDay(options?: { skipSave?: boolean }) {
      if (this.seasonFinished || this.currentDate >= this.endOfSeasonDate) {
        this.seasonFinished = true
        this.showEndOfSeasonModal = true
        return
      }
      if (!this.isPreSeason) {
        const nextDate = addDaysToDate(this.currentDate, 1)
        const hitEos = nextDate >= this.endOfSeasonDate
        this.currentDate = hitEos ? this.endOfSeasonDate : nextDate
        for (const p of toRaw(this.players)) {
          p.stamina = Math.min(100, p.stamina + 3)
        }
        this.tickPlayerInjuries(1)
        this.maybeTriggerTrainingOrIllness(1)
        if (this.isTransferWindowOpen && Number(this.currentDate.slice(8, 10)) % 2 === 0) {
          this.processAITransferWindowActivity()
          this.maybeGenerateIncomingOffer()
        }
        this.processPendingJobApplications(1)
        this.processPendingFacilityRequests(1)
        this.processPendingScoutReport(1)
        this.processPlayerScoutWatches(1)
        this.processPendingPlayerNegotiations(false)
        this.simulateFriendlyFixturesOnDate(this.currentDate, false)

        const weekDate = addWeeksToDate(`${this.seasonYear}-08-01`, Math.max(0, this.currentWeek - 1))
        if (hitEos || this.currentDate > weekDate) {
          this.advanceWeek(undefined, { skipSave: true, skipDateAdvance: true })
        }
        if (!options?.skipSave) {
          this.saveGame()
        }
        return
      }

      this.preSeasonDaysLeft = Math.max(0, this.preSeasonDaysLeft - 1)
      const nextDate = addDaysToDate(this.currentDate, 1)
      const hitEos = nextDate >= this.endOfSeasonDate
      this.currentDate = hitEos ? this.endOfSeasonDate : nextDate
      this.processDevelopmentAgeTransitions()
      this.processAIDevelopmentEmergencyPromotions()
      for (const p of toRaw(this.players)) {
        p.stamina = Math.min(100, p.stamina + 4)
      }
      this.tickPlayerInjuries(1)
      this.maybeTriggerTrainingOrIllness(1)
      this.checkContractReminders()
      this.simulateFriendlyFixturesOnDate(this.currentDate, false)
      if (this.preSeasonDaysLeft % 3 === 0) {
        this.processAITransferWindowActivity()
        this.maybeGenerateIncomingOffer()
      }
      this.maybeGeneratePreSeasonFriendlyInvite()
      this.processPendingJobApplications(1)
      this.processPendingFacilityRequests(1)
      this.processPendingScoutReport(1)
      this.processPlayerScoutWatches(1)
      this.processPendingPlayerNegotiations(true)
      if (this.preSeasonDaysLeft === 0) {
        this.isPreSeason = false
        updateDynamicMarketValues(
          this.players,
          this.clubs,
          this.currentDate,
          false,
          `Awal Musim ${this.seasonLabel}`,
          this.seasonYear
        )
        this.pushInbox(
          `Matchday 1 Musim ${this.seasonLabel} Dimulai!`,
          'Bursa transfer pra-musim telah memasuki hari pembukaan liga. Nilai pasar pemain disesuaikan dengan kasta liga dan skuad Anda siap menghadapi Pekan 1!',
          'season'
        )
      }
      if (hitEos) {
        this.seasonFinished = true
        this.showEndOfSeasonModal = true
        this.pushInbox(
          `Akhir Musim ${this.seasonLabel} (30 Juni ${this.seasonYear + 1})`,
          'Kalender telah mencapai 30 Juni. Buka popup Akhir Musim untuk memproses pemberian trofi, promosi/degradasi, dan memulai musim baru.',
          'season'
        )
      }
      if (!options?.skipSave) {
        this.saveGame()
      }
    },

    skipPreSeason() {
      while (this.isPreSeason && this.preSeasonDaysLeft > 0 && !this.seasonFinished && this.currentDate < this.endOfSeasonDate) {
        this.advanceDay({ skipSave: true })
      }
      this.saveGame()
    },

    processInternationalBreakTick() {
      const brk = INTERNATIONAL_BREAK_WEEKS[this.currentWeek]
      if (!brk) return

      const calledUpUserPlayers: string[] = []
      this.tickPlayerInjuries(7)
      for (const p of this.players) {
        if (p.injuredWeeks > 0 || p.injury) {
          p.stamina = Math.min(100, p.stamina + 25)
          continue
        }

        // Players with OVR >= 73 have high chance of National Team call-up
        const callUpChance = p.overall >= 76 ? 0.85 : p.overall >= 73 ? 0.45 : p.overall >= 70 ? 0.15 : 0
        if (Math.random() < callUpChance) {
          p.stamina = Math.max(55, p.stamina - 12)
          p.morale = Math.min(100, p.morale + 5)
          p.nationalCaps += 1
          p.seasonBreakdown.international.apps += 1
          p.seasonBreakdown.international.ratingSum += 7.0
          let scoredGoal = 0
          if (p.position !== 'GK' && Math.random() < 0.2) {
            p.nationalGoals += 1
            p.seasonBreakdown.international.goalsOrConceded += 1
            scoredGoal = 1
          }
          recordNationalTeamStats(p, 'Senior', {
            caps: 1,
            goals: scoredGoal,
            rating: 7.0,
          })
          if (!p.personal.thoughts.some((t) => t.text.includes('timnas'))) {
            p.personal.thoughts.unshift({ positive: true, text: 'Senang dipanggil membela timnas' })
            if (p.personal.thoughts.length > 4) p.personal.thoughts.pop()
          }
          if (p.clubId === this.manager.clubId) {
            calledUpUserPlayers.push(`${p.name} (${p.nationality})`)
          }
        } else {
          // Non-called players recover fitness
          p.stamina = Math.min(100, p.stamina + 25)
        }
      }

      if (calledUpUserPlayers.length > 0) {
        this.manager.reputation = Math.min(99, this.manager.reputation + 0.5)
        this.pushInbox(
          `Panggilan Timnas — ${brk.label}`,
          `Pemain Anda dipanggil membela tim nasional: ${calledUpUserPlayers.join(', ')}. Pemain lain memulihkan kebugaran di pusat latihan.`,
          'match'
        )
      } else {
        this.pushInbox(
          `${brk.label}`,
          'Tidak ada jadwal liga maupun I.League Cup pekan ini. Skuad fokus memulihkan stamina dan kebugaran penuh.',
          'match'
        )
      }

      // Update FIFA World Rankings on International Break
      for (const nt of this.nationalTeams) {
        nt.previousRanking = nt.fifaRanking
        const delta = Number(((Math.random() - 0.42) * 14).toFixed(2))
        nt.points = Math.max(850, Number((nt.points + delta).toFixed(2)))
      }
      const ranked = [...this.nationalTeams].sort((a, b) => b.points - a.points)
      ranked.forEach((nt, idx) => {
        // Keep relative world ranking gaps for top vs mid tiers while reflecting point changes
        if (idx === 0) nt.fifaRanking = 1
        else {
          const prev = ranked[idx - 1]!
          const step = nt.points < prev.points - 35 ? Math.max(1, Math.round((prev.points - nt.points) / 14)) : 1
          nt.fifaRanking = prev.fifaRanking + step
        }
      })
    },

    skipInternationalBreak() {
      while (
        !this.seasonFinished &&
        this.currentDate < this.endOfSeasonDate &&
        this.userClub?.clubStatus !== 'Semi-Pro' &&
        isInternationalBreakWeek(this.currentWeek)
      ) {
        this.advanceWeek(undefined, { skipSave: true })
      }
      this.saveGame()
    },

    simulateUserSingleMatch(options?: { skipDateAdvance?: boolean; skipSave?: boolean }): MatchFixture[] {
      const nextFix = this.userNextFixture
      if (!nextFix || nextFix.week !== this.currentWeek) {
        return this.advanceWeek(undefined, { skipDateAdvance: options?.skipDateAdvance, skipSave: options?.skipSave })
      }
      // If it's a midweek cup match and user also has a weekend league match this same week,
      // simulate only the midweek matches (including this I.League Cup match) without advancing the week!
      const hasRemainingWeekend = this.fixtures.some(
        (f) =>
          !f.played &&
          f.week === this.currentWeek &&
          !f.isMidweek &&
          (f.homeClubId === this.manager.clubId || f.awayClubId === this.manager.clubId)
      )
      if (nextFix.isMidweek && hasRemainingWeekend) {
        this.autoReplaceInjuredPlayers()
        const midweekFixtures = this.fixtures.filter(
          (f) => f.week === this.currentWeek && f.isMidweek && !f.played
        )
        const userMidweekResults: MatchFixture[] = []
        const licenseBonus =
          this.manager.coachingLicense === 'Pro'
            ? 3.2
            : this.manager.coachingLicense === 'A'
              ? 2.0
              : this.manager.coachingLicense === 'B'
                ? 1.0
                : 0

        const midClubMap = this.clubMap
        const midPlayersByClub = new Map<string, Player[]>()
        const midPlayerById = new Map<string, Player>()
        for (const p of this.players) {
          midPlayerById.set(p.id, p)
          if (p.clubId && !p.isAcademy) {
            let list = midPlayersByClub.get(p.clubId)
            if (!list) {
              list = []
              midPlayersByClub.set(p.clubId, list)
            }
            list.push(p)
          }
        }

        for (const fix of midweekFixtures) {
          if (fix.played) continue
          const home = midClubMap[fix.homeClubId]
          const away = midClubMap[fix.awayClubId]
          if (!home || !away) continue

          let allowExtraTime = false
          if (fix.competition === 'ileague_cup') {
            allowExtraTime = this.cup.ties.some((t) => t.fixtureId === fix.id)
            if (home.id === this.manager.clubId) home.cupForeignLocked = true
            if (away.id === this.manager.clubId) away.cupForeignLocked = true
          } else if (
            fix.competition === 'en_fa_cup' ||
            fix.competition === 'en_carabao_cup' ||
            fix.competition === 'en_community_shield' ||
            fix.competition === 'jp_emperors_cup' ||
            fix.competition === 'jp_u18_final' ||
            fix.competition === 'id_epa_u20_ko'
          ) {
            allowExtraTime = true
          } else if (fix.competition === 'jp_jleague_cup') {
            const tie = this.japaneseCups?.jLeagueCup.ties.find(
              (t) => t.fixtureId === fix.id || t.leg1FixtureId === fix.id || t.leg2FixtureId === fix.id
            )
            allowExtraTime = Boolean(tie && !tie.isTwoLegged)
          } else if (fix.competition === 'es_supercopa') {
            allowExtraTime = true
          } else if (fix.competition === 'es_copa_del_rey') {
            const tie = this.spanishCups?.copaDelRey.ties.find(
              (t) => t.fixtureId === fix.id || t.leg1FixtureId === fix.id || t.leg2FixtureId === fix.id
            )
            allowExtraTime = Boolean(tie && !tie.isTwoLegged)
          } else if (
            fix.competition === 'es_laliga2_playoff' ||
            fix.competition === 'es_primera_fed_playoff' ||
            fix.competition === 'br_supercopa' ||
            fix.competition === 'br_serie_b_playoff' ||
            fix.competition === 'br_serie_c_final'
          ) {
            allowExtraTime = true
          } else if (fix.competition === 'br_copa_do_brasil') {
            const tie = this.brazilianCups?.copaDoBrasil.ties.find(
              (t) => t.fixtureId === fix.id || t.leg1FixtureId === fix.id || t.leg2FixtureId === fix.id
            )
            allowExtraTime = Boolean(tie && !tie.isTwoLegged)
          } else if (fix.competition === 'it_supercoppa') {
            allowExtraTime = true
          } else if (fix.competition === 'it_coppa_italia') {
            const tie = this.italianCups?.coppaItalia.ties.find(
              (t) => t.fixtureId === fix.id || t.leg1FixtureId === fix.id || t.leg2FixtureId === fix.id
            )
            allowExtraTime = Boolean(tie && !tie.isTwoLegged)
          } else if (
            fix.competition === 'de_dfb_pokal' ||
            fix.competition === 'de_dfl_supercup' ||
            fix.competition === 'de_u19_ko' ||
            fix.competition === 'fr_coupe_de_france' ||
            fix.competition === 'fr_trophee_des_champions' ||
            fix.competition === 'fr_ligue_2_playoff' ||
            fix.competition === 'fr_u19_ko' ||
            fix.competition === 'nl_knvb_beker' ||
            fix.competition === 'nl_johan_cruyff_shield' ||
            fix.competition === 'nl_o21_final' ||
            ((fix.competition === 'nl_na_competitie' || fix.competition === 'nl_jong_playoff') && fix.roundName.includes('Leg 2')) ||
            fix.competition === 'kr_super_cup' ||
            (fix.competition === 'kr_korea_cup' && (!fix.roundName.includes('Semifinal') || fix.roundName.includes('Leg 2'))) ||
            (fix.competition === 'kr_playoff' && (!fix.roundName.includes('Leg 1'))) ||
            fix.competition === 'sa_kings_cup' ||
            fix.competition === 'sa_super_cup' ||
            fix.competition === 'sa_first_division_playoff' ||
            fix.competition === 'ma_coupe_du_trone' ||
            fix.competition === 'ma_coupe_excellence'
          ) {
            allowExtraTime = true
          }

          if (fix.competition === 'ma_coupe_excellence') {
            assignCoupeExcellenceLineup(midPlayersByClub.get(home.id) ?? [])
            assignCoupeExcellenceLineup(midPlayersByClub.get(away.id) ?? [])
          }

          const rawMatchPlayers = [
            ...(midPlayersByClub.get(home.id) ?? []),
            ...(midPlayersByClub.get(away.id) ?? []),
          ]
          const matchPlayers =
            fix.competition === 'ileague_cup'
              ? rawMatchPlayers.filter((p) => {
                  if (p.clubId === home.id) return isEligibleForILeagueCup(home, p)
                  if (p.clubId === away.id) return isEligibleForILeagueCup(away, p)
                  return true
                })
              : rawMatchPlayers

          const res = simulateMatch(fix, home, away, matchPlayers, {
            allowExtraTimeAndPenalties: allowExtraTime,
            directPenaltiesOnDraw: fix.competition === 'fr_coupe_de_france' && !fix.roundName.includes('Final'),
            managerLicenseBonusClubId: this.manager.clubId,
            managerLicenseBonus: licenseBonus,
          })

          fix.played = true
          fix.homeGoals = res.homeGoals
          fix.awayGoals = res.awayGoals
          fix.wentToExtraTime = res.wentToExtraTime
          fix.wentToPenalties = res.wentToPenalties
          fix.homePenalties = res.homePenalties
          fix.awayPenalties = res.awayPenalties
          fix.winnerClubId = res.winnerClubId
          fix.events = res.events
          fix.stats = res.stats
          fix.playerRatings = res.playerRatings
          fix.appearances = res.appearances

          this.applyMatchEffects(fix, home, away, midPlayerById, midClubMap)
          if (fix.homeClubId === this.manager.clubId || fix.awayClubId === this.manager.clubId) {
            userMidweekResults.push(fix)
          }
        }

        this.lastMatchResults = userMidweekResults
        const beforeMidFixLen = this.fixtures.length
        this.checkAndAdvanceCupRounds()
        this.checkAndAdvanceEnglishCups()
        this.checkAndAdvanceJapaneseCups()
        this.checkAndAdvanceTakamadoU18()
        this.checkAndAdvanceEpaU20()
        this.checkAndCreatePlayoffs()
        if (this.fixtures.length !== beforeMidFixLen) {
          this.rescheduleConflictingLeagueMatches()
        }
        if (!options?.skipSave) {
          this.saveGame()
        }
        return userMidweekResults
      }

      return this.advanceWeek(undefined, { skipDateAdvance: options?.skipDateAdvance, skipSave: options?.skipSave })
    },

    advanceWeek(
      preSimulatedUserFixture?: MatchFixture,
      options?: { skipSave?: boolean; skipDateAdvance?: boolean; fixturesByWeek?: Map<number, MatchFixture[]> }
    ): MatchFixture[] {
      if (this.seasonFinished || this.currentDate >= this.endOfSeasonDate) {
        this.seasonFinished = true
        this.showEndOfSeasonModal = true
        return []
      }

      if (this.userClub?.clubStatus !== 'Semi-Pro' && isInternationalBreakWeek(this.currentWeek)) {
        this.processInternationalBreakTick()
      }

      // Ensure no injured players remain in Starting XI or Bench before matchday
      this.processDevelopmentAgeTransitions()
      this.processAIDevelopmentEmergencyPromotions()
      this.autoReplaceInjuredPlayers()

      const weekFixtures = options?.fixturesByWeek
        ? (options.fixturesByWeek.get(this.currentWeek) ?? []).filter((f) => !f.played)
        : this.fixtures.filter((f) => f.week === this.currentWeek && !f.played)
      const userMatchesThisWeek: MatchFixture[] = []

      const clubMapSnapshot = this.clubMap
      const playersByClub = new Map<string, Player[]>()
      const playerById = new Map<string, Player>()
      for (const p of toRaw(this.players)) {
        playerById.set(p.id, p)
        if (p.clubId && !p.isAcademy) {
          let list = playersByClub.get(p.clubId)
          if (!list) {
            list = []
            playersByClub.set(p.clubId, list)
          }
          list.push(p)
        }
      }

      // Run midweek fixtures first, then weekend fixtures
      const ordered = [...weekFixtures].sort((a, b) => (a.isMidweek ? 0 : 1) - (b.isMidweek ? 0 : 1))

      for (const fix of ordered) {
        if (fix.played) continue
        const home = clubMapSnapshot[fix.homeClubId]
        const away = clubMapSnapshot[fix.awayClubId]
        if (!home || !away) continue

        if (preSimulatedUserFixture && fix.id === preSimulatedUserFixture.id) {
          fix.played = true
          fix.homeGoals = preSimulatedUserFixture.homeGoals
          fix.awayGoals = preSimulatedUserFixture.awayGoals
          fix.wentToExtraTime = preSimulatedUserFixture.wentToExtraTime
          fix.wentToPenalties = preSimulatedUserFixture.wentToPenalties
          fix.homePenalties = preSimulatedUserFixture.homePenalties
          fix.awayPenalties = preSimulatedUserFixture.awayPenalties
          fix.winnerClubId = preSimulatedUserFixture.winnerClubId
          fix.events = preSimulatedUserFixture.events
          fix.stats = preSimulatedUserFixture.stats
          fix.playerRatings = preSimulatedUserFixture.playerRatings
          fix.appearances = preSimulatedUserFixture.appearances

          this.applyMatchEffects(fix, home, away, playerById, clubMapSnapshot)
          userMatchesThisWeek.push(fix)
          continue
        }

        // Determine if this is a knockout I.League Cup tie or Championship Playoff (1-leg ET+Penalties)
        let allowExtraTime = false
        if (fix.competition === 'ileague_cup') {
          const isKnockoutTie = this.cup.ties.some((t) => t.fixtureId === fix.id)
          if (isKnockoutTie) {
            allowExtraTime = true
          }
          if (home.id === this.manager.clubId) home.cupForeignLocked = true
          if (away.id === this.manager.clubId) away.cupForeignLocked = true
        } else if (
          fix.competition === 'en_fa_cup' ||
          fix.competition === 'en_carabao_cup' ||
          fix.competition === 'en_community_shield' ||
          fix.competition === 'jp_emperors_cup' ||
          fix.competition === 'jp_j2_playoff' ||
          fix.competition === 'jp_j3_playoff' ||
          fix.competition === 'jp_u18_final' ||
          fix.competition === 'id_epa_u20_ko' ||
          fix.competition === 'championship_playoff_promo' ||
          fix.competition === 'championship_playoff_releg' ||
          (fix.competition.startsWith('en_') && fix.competition.endsWith('_playoff') && fix.roundName.includes('Final'))
        ) {
          allowExtraTime = true
        } else if (fix.competition === 'jp_jleague_cup') {
          const tie = this.japaneseCups?.jLeagueCup.ties.find(
            (t) => t.fixtureId === fix.id || t.leg1FixtureId === fix.id || t.leg2FixtureId === fix.id
          )
          allowExtraTime = Boolean(tie && !tie.isTwoLegged)
        } else if (fix.competition === 'es_supercopa') {
          allowExtraTime = true
        } else if (fix.competition === 'es_copa_del_rey') {
          const tie = this.spanishCups?.copaDelRey.ties.find(
            (t) => t.fixtureId === fix.id || t.leg1FixtureId === fix.id || t.leg2FixtureId === fix.id
          )
          allowExtraTime = Boolean(tie && !tie.isTwoLegged)
        } else if (
          fix.competition === 'es_laliga2_playoff' ||
          fix.competition === 'es_primera_fed_playoff' ||
          fix.competition === 'br_supercopa' ||
          fix.competition === 'br_serie_b_playoff' ||
          fix.competition === 'br_serie_c_final'
        ) {
          allowExtraTime = true
        } else if (fix.competition === 'br_copa_do_brasil') {
          const tie = this.brazilianCups?.copaDoBrasil.ties.find(
            (t) => t.fixtureId === fix.id || t.leg1FixtureId === fix.id || t.leg2FixtureId === fix.id
          )
          allowExtraTime = Boolean(tie && !tie.isTwoLegged)
        } else if (fix.competition === 'it_supercoppa') {
          allowExtraTime = true
        } else if (fix.competition === 'it_coppa_italia') {
          const tie = this.italianCups?.coppaItalia.ties.find(
            (t) => t.fixtureId === fix.id || t.leg1FixtureId === fix.id || t.leg2FixtureId === fix.id
          )
          allowExtraTime = Boolean(tie && !tie.isTwoLegged)
        } else if (
          fix.competition === 'de_dfb_pokal' ||
          fix.competition === 'de_dfl_supercup' ||
          fix.competition === 'de_u19_ko' ||
          fix.competition === 'fr_coupe_de_france' ||
          fix.competition === 'fr_trophee_des_champions' ||
          fix.competition === 'fr_ligue_2_playoff' ||
          fix.competition === 'fr_u19_ko' ||
          fix.competition === 'nl_knvb_beker' ||
          fix.competition === 'nl_johan_cruyff_shield' ||
          fix.competition === 'nl_o21_final' ||
          ((fix.competition === 'nl_na_competitie' || fix.competition === 'nl_jong_playoff') && fix.roundName.includes('Leg 2')) ||
          fix.competition === 'kr_super_cup' ||
          (fix.competition === 'kr_korea_cup' && (!fix.roundName.includes('Semifinal') || fix.roundName.includes('Leg 2'))) ||
          (fix.competition === 'kr_playoff' && (!fix.roundName.includes('Leg 1'))) ||
          fix.competition === 'sa_kings_cup' ||
          fix.competition === 'sa_super_cup' ||
          fix.competition === 'sa_first_division_playoff' ||
          fix.competition === 'ma_coupe_du_trone' ||
          fix.competition === 'ma_coupe_excellence'
        ) {
          allowExtraTime = true
        }

        const licenseBonus =
          this.manager.coachingLicense === 'Pro'
            ? 3.2
            : this.manager.coachingLicense === 'A'
              ? 2.0
              : this.manager.coachingLicense === 'B'
                ? 1.0
                : 0

        const rawMatchPlayers = [
          ...(playersByClub.get(home.id) ?? []),
          ...(playersByClub.get(away.id) ?? []),
        ]
        const matchPlayers =
          fix.competition === 'ileague_cup'
            ? rawMatchPlayers.filter((p) => {
                if (p.clubId === home.id) return isEligibleForILeagueCup(home, p)
                if (p.clubId === away.id) return isEligibleForILeagueCup(away, p)
                return true
              })
            : rawMatchPlayers

        const res = simulateMatch(fix, home, away, matchPlayers, {
          allowExtraTimeAndPenalties: allowExtraTime,
          directPenaltiesOnDraw: fix.competition === 'fr_coupe_de_france' && !fix.roundName.includes('Final'),
          managerLicenseBonusClubId: this.manager.clubId,
          managerLicenseBonus: licenseBonus,
        })

        fix.played = true
        fix.homeGoals = res.homeGoals
        fix.awayGoals = res.awayGoals
        fix.wentToExtraTime = res.wentToExtraTime
        fix.wentToPenalties = res.wentToPenalties
        fix.homePenalties = res.homePenalties
        fix.awayPenalties = res.awayPenalties
        fix.winnerClubId = res.winnerClubId
        fix.events = res.events
        fix.stats = res.stats
        fix.playerRatings = res.playerRatings
        fix.appearances = res.appearances

        this.applyMatchEffects(fix, home, away, playerById, clubMapSnapshot)

        if (fix.homeClubId === this.manager.clubId || fix.awayClubId === this.manager.clubId) {
          userMatchesThisWeek.push(fix)
        }
      }

      this.lastMatchResults = userMatchesThisWeek
      const userLeague = this.userClub?.league
      this.lastWeekSimulatedFixtures = ordered.filter(
        (f) =>
          f.played &&
          (f.homeClubId === this.manager.clubId ||
            f.awayClubId === this.manager.clubId ||
            (userLeague && this.clubMap[f.homeClubId]?.league === userLeague) ||
            f.competition === 'friendly')
      )

      // Check Piala Indonesia, English & Japanese Domestic Cups round transitions
      const beforeWkFixLen = this.fixtures.length
      this.checkAndAdvanceCupRounds()
      this.checkAndAdvanceEnglishCups()
      this.checkAndAdvanceJapaneseCups()
      this.checkAndAdvanceTakamadoU18()
      this.checkAndAdvanceEpaU20()

      // Check Championship & Liga Nusantara playoff generation
      this.checkAndCreatePlayoffs()
      if (this.fixtures.length !== beforeWkFixLen) {
        this.rescheduleConflictingLeagueMatches()
      }

      // Dynamic AI coach firings/resignations/hirings every 4 weeks
      if (this.currentWeek % 4 === 0) {
        this.processAICoachChanges()
      }

      // Recover player stamina & heal injuries by 7 days (Pelatih Fisik + Fisioterapis)
      const fitnessCoach = this.clubStaff.find((s) => s.role === 'Pelatih Fisik')
      const extraRecovery = fitnessCoach && fitnessCoach.rating >= 72 ? 4 : 0
      for (const p of this.players) {
        const bonus = p.clubId === this.manager.clubId ? extraRecovery : 0
        p.stamina = Math.min(100, p.stamina + 14 + bonus)
      }
      this.tickPlayerInjuries(7)
      this.maybeTriggerTrainingOrIllness(7)
      this.checkContractReminders()

      // Expire overdue incoming transfer offers
      for (const msg of this.inbox) {
        if (msg.incomingOffer && msg.incomingOffer.status === 'pending' && msg.incomingOffer.deadlineWeek < this.currentWeek) {
          msg.incomingOffer.status = 'withdrawn'
        }
      }

      if (this.isTransferWindowOpen) {
        this.processAITransferWindowActivity()
        this.maybeGenerateIncomingOffer()
      }

      // Advance week & date (using dynamic seasonYear)
      const prevMonth = new Date(this.currentDate).getMonth()
      this.currentWeek += 1
      const nextWeekDate = addWeeksToDate(`${this.seasonYear}-08-01`, this.currentWeek - 1)
      const eosDate = `${this.seasonYear + 1}-06-30`
      const hitEndOfSeason = (options?.skipDateAdvance ? this.currentDate >= eosDate : nextWeekDate >= eosDate)
      if (!options?.skipDateAdvance) {
        this.currentDate = hitEndOfSeason ? eosDate : nextWeekDate
      } else if (hitEndOfSeason) {
        this.currentDate = eosDate
      }
      this.processDevelopmentAgeTransitions()
      const newMonth = new Date(this.currentDate).getMonth()
      this.processPendingJobApplications(7)
      this.processPendingFacilityRequests(7)
      this.processPendingScoutReport(7)
      this.processPlayerScoutWatches(7)
      this.processPendingPlayerNegotiations(true)
      this.processExpiredLoans(false)

      // Periodic in-season training development for young players (influenced by Training Facilities)
      if (this.currentWeek % 4 === 0) {
        for (const p of this.players) {
          if (!p.baselineAttributes) p.baselineAttributes = { ...p.attributes }
          if (p.age <= 23 && p.overall < p.potential && !p.injury) {
            const pClub = p.clubId ? clubMapSnapshot[p.clubId] : undefined
            const stars = pClub?.trainingFacilities ?? 2
            const chance = stars >= 4 ? 0.42 : stars >= 2 ? 0.25 : 0.14
            if (Math.random() < chance) {
              const keys = Object.keys(p.attributes)
              const k = keys[Math.floor(Math.random() * keys.length)]
              if (k && (p.attributes[k] ?? 60) < 95) {
                p.attributes[k] = (p.attributes[k] ?? 60) + 1
                const vals = Object.values(p.attributes)
                p.overall = Math.min(p.potential, Math.round(vals.reduce((a, b) => a + b, 0) / vals.length))
              }
            }
          }
        }
      }
      if (this.facilityCooldownWeeks.training > 0) this.facilityCooldownWeeks.training -= 1
      if (this.facilityCooldownWeeks.academy > 0) this.facilityCooldownWeeks.academy -= 1

      // Monthly salary & passive income (NO market value update here)
      if (newMonth !== prevMonth) {
        this.processMonthlyTick()
      }

      // Mid-Season Transfer Window Market Value update (Week 18)
      if (this.currentWeek === 18) {
        const { biggestGainer, updatedCount } = updateDynamicMarketValues(
          this.players,
          this.clubs,
          this.currentDate,
          false,
          `Bursa Transfer Paruh Musim ${this.seasonLabel}`,
          this.seasonYear
        )
        this.pushInbox(
          'Bursa Transfer Paruh Musim & Update Nilai Pasar',
          `Jendela transfer paruh musim dibuka! ${updatedCount} pemain mengalami pembaruan nilai pasar ala Transfermarkt.${biggestGainer ? ` Kenaikan tertinggi: ${biggestGainer.name}.` : ''}`,
          'finance'
        )
      }

      // Simulate international fixtures/tournaments scheduled for this week
      const intlRes = simulateInternationalWeek(
        this.internationalSystem,
        this.nationalTeams,
        this.players,
        this.currentWeek,
        this.seasonYear,
        this.manager.nationalTeamId
      )
      for (const ct of intlRes.completedTournaments) {
        if (this.internationalSystem) {
          const clubLookup = new Map(this.clubs.map((c) => [c.id, { id: c.id, name: c.name }]))
          computeAndStoreIntlTournamentAwards(
            ct,
            this.internationalSystem,
            this.nationalTeams,
            this.players,
            clubLookup,
            `${this.seasonLabel} (Siklus ${this.internationalSystem.cycleYear})`
          )
        }
        const champ = this.nationalTeams.find((n) => n.id === ct.championTeamId)
        if (champ) {
          this.pushInbox(
            `Juara ${ct.name} (${ct.season})`,
            `${champ.flag} ${champ.name} berhasil menjuarai ${ct.name} (${ct.ageGroup})!`,
            'season'
          )
        }
      }
      if (this.userNationalTeam && intlRes.capTiedEvents.length > 0) {
        const nt = this.userNationalTeam
        for (const evt of intlRes.capTiedEvents) {
          if (evt.lockedCountry === nt.nationality || evt.lockedCountry === nt.name) {
            this.pushInbox(
              `Status Cap-Tied: ${evt.playerName}`,
              `${evt.playerName} resmi terkunci (2+ laga resmi senior) membela Timnas ${nt.name}.`,
              'match'
            )
          } else if (evt.switchedNation && (evt.previousNationality === nt.nationality || evt.previousNationality === nt.name)) {
            this.pushInbox(
              `Pemain Terkunci Negara Lain: ${evt.playerName}`,
              `${evt.playerName} mencapai 2 laga resmi senior bersama ${evt.lockedCountry} dan kini resmi Cap-Tied.`,
              'match'
            )
          }
        }
      }
      if (
        this.internationalSystem &&
        isInternationalBreakWeek(this.currentWeek) &&
        this.manager.careerMode === 'manager_club' &&
        this.manager.clubId &&
        !this.internationalSystem.notifiedBreakWeeks.includes(this.currentWeek)
      ) {
        this.internationalSystem.notifiedBreakWeeks.push(this.currentWeek)
        const called = getUserClubCalledUpPlayers(this.manager.clubId, this.nationalTeams, this.players)
        if (called.length > 0) {
          const preview = called
            .slice(0, 5)
            .map((c) => `${c.player.name} (${c.nationalTeam.flag} ${c.nationalTeam.name})`)
            .join(', ')
          const extra = called.length > 5 ? ` dan ${called.length - 5} lainnya` : ''
          this.pushInbox(
            `Pemanggilan Timnas — ${INTERNATIONAL_BREAK_WEEKS[this.currentWeek]?.label ?? 'Jeda FIFA'}`,
            `${called.length} pemain klub Anda dipanggil ke skuad nasional: ${preview}${extra}.`,
            'match'
          )
        }
      }

      if (hitEndOfSeason && this.internationalSystem) {
        for (let extraW = this.currentWeek; extraW <= 52; extraW++) {
          const extraRes = simulateInternationalWeek(
            this.internationalSystem,
            this.nationalTeams,
            this.players,
            extraW,
            this.seasonYear,
            this.manager.nationalTeamId
          )
          for (const ct of extraRes.completedTournaments) {
            if (this.internationalSystem) {
              const clubLookup = new Map(this.clubs.map((c) => [c.id, { id: c.id, name: c.name }]))
              computeAndStoreIntlTournamentAwards(
                ct,
                this.internationalSystem,
                this.nationalTeams,
                this.players,
                clubLookup,
                `${this.seasonLabel} (Siklus ${this.internationalSystem.cycleYear})`
              )
            }
            const champ = this.nationalTeams.find((n) => n.id === ct.championTeamId)
            if (champ) {
              this.pushInbox(
                `Juara ${ct.name} (${ct.season})`,
                `${champ.flag} ${champ.name} berhasil menjuarai ${ct.name} (${ct.ageGroup})!`,
                'season'
              )
            }
          }
        }
      }

      // Check if calendar reached 06-30 (hard stop End of Season)
      syncInternationalDutyStatus(
        this.internationalSystem,
        this.nationalTeams,
        this.players,
        this.currentWeek,
        this.currentDate
      )
      if (this.manager.clubId) {
        const userSq = this.players.filter((p) => p.clubId === this.manager.clubId && !p.isAcademy)
        if (userSq.some((p) => p.isOnInternationalDuty && (p.isStarter || p.isBench))) {
          validateAndFixStartingXI(userSq, this.userClub?.formation ?? '4-2-3-1', this.userClub?.league)
        }
      }
      if (hitEndOfSeason || this.currentDate >= eosDate) {
        this.currentDate = eosDate
        this.seasonFinished = true
        this.showEndOfSeasonModal = true
        this.pushInbox(
          `Akhir Musim ${this.seasonLabel} (30 Juni ${this.seasonYear + 1})`,
          'Kalender telah mencapai 30 Juni. Buka popup Akhir Musim untuk memproses pemberian trofi, promosi/degradasi, dan memulai musim baru.',
          'season'
        )
      }

      if (!options?.skipSave) {
        this.saveGame()
      }
      return userMatchesThisWeek
    },

    simulateOneWeek() {
      if (this.seasonFinished || this.currentDate >= this.endOfSeasonDate) {
        this.seasonFinished = true
        this.showEndOfSeasonModal = true
        return
      }
      this.pendingAdvanceDayAfterMatchModal = false
      this.lastWeekSimulatedFixtures = []
      const prevLastMatch = this.lastMatchResults
      this.lastMatchResults = []
      let hitMatchday = false

      for (let d = 0; d < 7; d++) {
        if (this.seasonFinished || this.currentDate >= this.endOfSeasonDate) {
          this.seasonFinished = true
          this.showEndOfSeasonModal = true
          break
        }
        this.advanceDay({ skipSave: true })
        if (this.seasonFinished || this.currentDate >= this.endOfSeasonDate) {
          this.seasonFinished = true
          this.showEndOfSeasonModal = true
          break
        }
        if (this.isTodayMatchday) {
          hitMatchday = true
          if (this.manager.careerMode === 'manager_international') {
            this.advanceWeek(undefined, { skipSave: true, skipDateAdvance: true })
          } else if (this.todayClubMatch?.competition === 'friendly') {
            this.simulateFriendlyFixturesOnDate(this.currentDate, true)
          } else {
            this.simulateUserSingleMatch({ skipDateAdvance: true, skipSave: true })
          }
          this.pendingAdvanceDayAfterMatchModal = true
          break
        }
      }
      if (!hitMatchday && this.lastMatchResults.length === 0 && this.lastWeekSimulatedFixtures.length === 0) {
        this.lastMatchResults = prevLastMatch
      }
      this.saveGame()
    },

    simulateMultipleWeeks(count: number) {
      if (this.seasonFinished || this.currentDate >= this.endOfSeasonDate) {
        this.seasonFinished = true
        this.showEndOfSeasonModal = true
        return
      }
      this.pendingAdvanceDayAfterMatchModal = false
      this.lastMatchResults = []
      this.lastWeekSimulatedFixtures = []
      let lastUserMatchResult: MatchFixture | null = null

      const buildWeekIndex = () => {
        const map = new Map<number, MatchFixture[]>()
        for (const f of toRaw(this.fixtures)) {
          if (f.played) continue
          let list = map.get(f.week)
          if (!list) {
            list = []
            map.set(f.week, list)
          }
          list.push(f)
        }
        return map
      }
      let fixturesByWeek = buildWeekIndex()
      let lastFixturesLen = this.fixtures.length

      if (this.isPreSeason) {
        let remainingDays = count * 7
        while (remainingDays > 0) {
          if (this.seasonFinished || this.currentDate >= this.endOfSeasonDate) {
            this.seasonFinished = true
            this.showEndOfSeasonModal = true
            break
          }
          if (this.isPreSeason && this.currentDate < `${this.seasonYear}-08-01`) {
            this.advanceDay({ skipSave: true })
            remainingDays -= 1
            if (this.lastMatchResults.length > 0) {
              lastUserMatchResult = this.lastMatchResults[this.lastMatchResults.length - 1]!
            }
          } else if (remainingDays >= 7) {
            this.isPreSeason = false
            this.preSeasonDaysLeft = 0
            if (this.fixtures.length !== lastFixturesLen) {
              fixturesByWeek = buildWeekIndex()
              lastFixturesLen = this.fixtures.length
            }
            const weekUserRes = this.advanceWeek(undefined, { skipSave: true, fixturesByWeek })
            if (weekUserRes.length > 0) {
              lastUserMatchResult = weekUserRes[weekUserRes.length - 1]!
            }
            const frRes = this.simulateFriendlyFixturesOnDate(this.currentDate, true)
            if (frRes.length > 0) {
              lastUserMatchResult = frRes[frRes.length - 1]!
            }
            remainingDays -= 7
          } else {
            this.isPreSeason = false
            this.preSeasonDaysLeft = 0
            this.advanceDay({ skipSave: true })
            remainingDays -= 1
          }
        }
      } else {
        for (let i = 0; i < count; i++) {
          if (this.seasonFinished || this.currentDate >= this.endOfSeasonDate) {
            this.seasonFinished = true
            this.showEndOfSeasonModal = true
            break
          }
          if (this.fixtures.length !== lastFixturesLen) {
            fixturesByWeek = buildWeekIndex()
            lastFixturesLen = this.fixtures.length
          }
          const weekUserRes = this.advanceWeek(undefined, { skipSave: true, fixturesByWeek })
          if (weekUserRes.length > 0) {
            lastUserMatchResult = weekUserRes[weekUserRes.length - 1]!
          }
          const frRes = this.simulateFriendlyFixturesOnDate(this.currentDate, true)
          if (frRes.length > 0) {
            lastUserMatchResult = frRes[frRes.length - 1]!
          }
        }
      }
      if (lastUserMatchResult) {
        this.lastMatchResults = [lastUserMatchResult]
      } else {
        this.lastMatchResults = []
        this.lastWeekSimulatedFixtures = []
      }
      this.fixtures = [...toRaw(this.fixtures)]
      this.saveGame()
    },

    advanceNationalWeek() {
      if (this.seasonFinished || this.currentDate >= this.endOfSeasonDate) {
        this.seasonFinished = true
        this.showEndOfSeasonModal = true
        return
      }
      if (this.isPreSeason) {
        this.preSeasonDaysLeft = Math.max(0, this.preSeasonDaysLeft - 7)
        if (this.preSeasonDaysLeft === 0) {
          this.isPreSeason = false
          this.currentDate = `${this.seasonYear}-08-01`
          this.advanceWeek(undefined, { skipSave: true })
        } else {
          const nextD = addDaysToDate(this.currentDate, 7)
          this.currentDate = nextD >= this.endOfSeasonDate ? this.endOfSeasonDate : nextD
        }
        this.saveGame()
        return
      }
      this.advanceWeek(undefined, { skipSave: true })
      this.saveGame()
    },

    applyMatchEffects(
      fix: MatchFixture,
      home: Club,
      away: Club,
      playerById?: Map<string, Player>,
      clubMapOverride?: Record<string, Club>
    ) {
      const clubLookup = clubMapOverride ?? this.clubMap
      const hg = fix.homeGoals ?? 0
      const ag = fix.awayGoals ?? 0

      // Update league standings or Cup group/knockout
      const isEnglishCup =
        fix.competition === 'en_fa_cup' ||
        fix.competition === 'en_carabao_cup' ||
        fix.competition === 'en_community_shield'
      const isJapaneseCup =
        fix.competition === 'jp_jleague_cup' ||
        fix.competition === 'jp_emperors_cup'
      const isSpanishCup =
        fix.competition === 'es_supercopa' ||
        fix.competition === 'es_copa_del_rey'
      const isBrazilianCup =
        fix.competition === 'br_copa_do_brasil' ||
        fix.competition === 'br_supercopa'
      const isItalianCup =
        fix.competition === 'it_coppa_italia' ||
        fix.competition === 'it_supercoppa'
      const isGermanCup =
        fix.competition === 'de_dfb_pokal' ||
        fix.competition === 'de_dfl_supercup' ||
        fix.competition === 'de_u19_ko'
      const isFrenchCup =
        fix.competition === 'fr_coupe_de_france' ||
        fix.competition === 'fr_trophee_des_champions' ||
        fix.competition === 'fr_u19_ko'
      const isDutchCup =
        fix.competition === 'nl_knvb_beker' ||
        fix.competition === 'nl_johan_cruyff_shield' ||
        fix.competition === 'nl_o21_final' ||
        fix.competition === 'nl_na_competitie' ||
        fix.competition === 'nl_jong_playoff'
      const isKoreanCup =
        fix.competition === 'kr_korea_cup' ||
        fix.competition === 'kr_super_cup' ||
        fix.competition === 'kr_playoff'
      const isSaudiCup =
        fix.competition === 'sa_kings_cup' ||
        fix.competition === 'sa_super_cup'
      const isMoroccoCup =
        fix.competition === 'ma_coupe_du_trone' ||
        fix.competition === 'ma_coupe_excellence'

      if (fix.competition === 'id_epa_u20_ko') {
        const tie = this.epaU20?.ties.find((t) => t.fixtureId === fix.id)
        if (tie) {
          tie.winnerClubId = fix.winnerClubId ?? home.id
          tie.loserClubId = tie.winnerClubId === home.id ? away.id : home.id
        }
      } else if (fix.competition === 'br_cbf_u20_ko' && this.brazilianU20) {
        const tie = this.brazilianU20.ties.find((t) => t.leg2FixtureId === fix.id)
        if (tie) {
          const leg1 = this.fixtures.find((f) => f.id === tie.leg1FixtureId)
          if (leg1?.played) {
            const t1Goals = (leg1.homeGoals ?? 0) + ag
            const t2Goals = (leg1.awayGoals ?? 0) + hg
            let winner = t1Goals > t2Goals ? tie.homeClubId : t2Goals > t1Goals ? tie.awayClubId : ''
            if (!winner) {
              winner = ag >= (leg1.awayGoals ?? 0) ? tie.homeClubId : tie.awayClubId
            }
            tie.winnerClubId = winner
            tie.loserClubId = winner === tie.homeClubId ? tie.awayClubId : tie.homeClubId
          }
        }
      } else if (
        fix.competition !== 'ileague_cup' &&
        !isEnglishCup &&
        !isJapaneseCup &&
        !isSpanishCup &&
        !isBrazilianCup &&
        !isItalianCup &&
        !isGermanCup &&
        !isFrenchCup &&
        !isDutchCup &&
        !isKoreanCup &&
        !isSaudiCup &&
        !isMoroccoCup
      ) {
        const table = this.standings[fix.competition]
        const hRow = table[home.id]
        const aRow = table[away.id]
        if (hRow && aRow) {
          hRow.played += 1
          aRow.played += 1
          hRow.goalsFor += hg
          hRow.goalsAgainst += ag
          aRow.goalsFor += ag
          aRow.goalsAgainst += hg

          if (hg > ag) {
            hRow.won += 1
            hRow.points += 3
            hRow.form.push('W')
            aRow.lost += 1
            aRow.form.push('L')
          } else if (hg < ag) {
            aRow.won += 1
            aRow.points += 3
            aRow.form.push('W')
            hRow.lost += 1
            hRow.form.push('L')
          } else {
            hRow.drawn += 1
            aRow.drawn += 1
            hRow.points += 1
            aRow.points += 1
            hRow.form.push('D')
            aRow.form.push('D')
          }
          if (hRow.form.length > 5) hRow.form.shift()
          if (aRow.form.length > 5) aRow.form.shift()
        }
        // Mirror K League 1 Final A / Final B results into cumulative kr_k_league_1 standings
        if (fix.competition === 'kr_k_league_1_final_a' || fix.competition === 'kr_k_league_1_final_b') {
          const cumTable = this.standings['kr_k_league_1']
          const ch = cumTable?.[home.id]
          const ca = cumTable?.[away.id]
          if (ch && ca) {
            ch.played += 1; ca.played += 1
            ch.goalsFor += hg; ch.goalsAgainst += ag
            ca.goalsFor += ag; ca.goalsAgainst += hg
            if (hg > ag) {
              ch.won += 1; ch.points += 3; ch.form.push('W'); ca.lost += 1; ca.form.push('L')
            } else if (hg < ag) {
              ca.won += 1; ca.points += 3; ca.form.push('W'); ch.lost += 1; ch.form.push('L')
            } else {
              ch.drawn += 1; ca.drawn += 1; ch.points += 1; ca.points += 1; ch.form.push('D'); ca.form.push('D')
            }
            if (ch.form.length > 5) ch.form.shift()
            if (ca.form.length > 5) ca.form.shift()
          }
        }
      } else {
        // Check if I.League Cup Group Stage
        const group = this.cup.groups.find((g) => g.fixtureIds.includes(fix.id))
        if (group) {
          const hRow = group.standings[home.id]
          const aRow = group.standings[away.id]
          if (hRow && aRow) {
            hRow.played += 1
            aRow.played += 1
            hRow.goalsFor += hg
            hRow.goalsAgainst += ag
            aRow.goalsFor += ag
            aRow.goalsAgainst += hg
            if (hg > ag) {
              hRow.won += 1
              hRow.points += 3
              hRow.form.push('W')
              aRow.lost += 1
              aRow.form.push('L')
            } else if (hg < ag) {
              aRow.won += 1
              aRow.points += 3
              aRow.form.push('W')
              hRow.lost += 1
              hRow.form.push('L')
            } else {
              hRow.drawn += 1
              aRow.drawn += 1
              hRow.points += 1
              aRow.points += 1
              hRow.form.push('D')
              aRow.form.push('D')
            }
          }
          const allGroupDone = group.fixtureIds.every(
            (fid) => this.fixtures.find((f) => f.id === fid)?.played
          )
          if (allGroupDone) {
            const sorted = sortStandings(Object.values(group.standings))
            group.winnerClubId = sorted[0]?.clubId ?? null
          }
        } else if (isEnglishCup) {
          const cupBucket =
            fix.competition === 'en_fa_cup'
              ? this.englishCups.faCup
              : fix.competition === 'en_carabao_cup'
                ? this.englishCups.carabaoCup
                : this.englishCups.communityShield
          const tie = cupBucket.ties.find((t) => t.fixtureId === fix.id)
          if (tie) {
            tie.winnerClubId = fix.winnerClubId ?? home.id
            tie.loserClubId = tie.winnerClubId === home.id ? away.id : home.id
          }
        } else if (isJapaneseCup) {
          const cupBucket =
            fix.competition === 'jp_jleague_cup'
              ? this.japaneseCups.jLeagueCup
              : this.japaneseCups.emperorsCup
          const singleTie = cupBucket.ties.find((t) => t.fixtureId === fix.id)
          if (singleTie) {
            singleTie.winnerClubId = fix.winnerClubId ?? home.id
            singleTie.loserClubId = singleTie.winnerClubId === home.id ? away.id : home.id
          } else {
            const twoLegTie = cupBucket.ties.find((t) => t.leg2FixtureId === fix.id)
            if (twoLegTie) {
              const leg1 = this.fixtures.find((f) => f.id === twoLegTie.leg1FixtureId)
              if (leg1?.played) {
                const t1Goals = (leg1.homeGoals ?? 0) + ag
                const t2Goals = (leg1.awayGoals ?? 0) + hg
                let winner = t1Goals > t2Goals ? twoLegTie.homeClubId : t2Goals > t1Goals ? twoLegTie.awayClubId : ''
                if (!winner) {
                  // Tie-breaker: away goals then higher home/rep
                  const t1Away = ag
                  const t2Away = leg1.awayGoals ?? 0
                  winner = t1Away >= t2Away ? twoLegTie.homeClubId : twoLegTie.awayClubId
                }
                twoLegTie.winnerClubId = winner
                twoLegTie.loserClubId = winner === twoLegTie.homeClubId ? twoLegTie.awayClubId : twoLegTie.homeClubId
              }
            }
          }
        } else if (isSpanishCup && this.spanishCups) {
          const cupBucket =
            fix.competition === 'es_supercopa'
              ? this.spanishCups.supercopa
              : this.spanishCups.copaDelRey
          const singleTie = cupBucket.ties.find((t) => t.fixtureId === fix.id)
          if (singleTie) {
            singleTie.winnerClubId = fix.winnerClubId ?? home.id
            singleTie.loserClubId = singleTie.winnerClubId === home.id ? away.id : home.id
          } else {
            const twoLegTie = cupBucket.ties.find((t) => t.leg2FixtureId === fix.id)
            if (twoLegTie) {
              const leg1 = this.fixtures.find((f) => f.id === twoLegTie.leg1FixtureId)
              if (leg1?.played) {
                const t1Goals = (leg1.homeGoals ?? 0) + ag
                const t2Goals = (leg1.awayGoals ?? 0) + hg
                let winner = t1Goals > t2Goals ? twoLegTie.homeClubId : t2Goals > t1Goals ? twoLegTie.awayClubId : ''
                if (!winner) {
                  const t1Away = ag
                  const t2Away = leg1.awayGoals ?? 0
                  winner = t1Away >= t2Away ? twoLegTie.homeClubId : twoLegTie.awayClubId
                }
                twoLegTie.winnerClubId = winner
                twoLegTie.loserClubId = winner === twoLegTie.homeClubId ? twoLegTie.awayClubId : twoLegTie.homeClubId
              }
            }
          }
        } else if (isBrazilianCup && this.brazilianCups) {
          const cupBucket =
            fix.competition === 'br_supercopa'
              ? this.brazilianCups.supercopa
              : this.brazilianCups.copaDoBrasil
          const singleTie = cupBucket.ties.find((t) => t.fixtureId === fix.id)
          if (singleTie) {
            singleTie.winnerClubId = fix.winnerClubId ?? home.id
            singleTie.loserClubId = singleTie.winnerClubId === home.id ? away.id : home.id
          } else {
            const twoLegTie = cupBucket.ties.find((t) => t.leg2FixtureId === fix.id)
            if (twoLegTie) {
              const leg1 = this.fixtures.find((f) => f.id === twoLegTie.leg1FixtureId)
              if (leg1?.played) {
                const t1Goals = (leg1.homeGoals ?? 0) + ag
                const t2Goals = (leg1.awayGoals ?? 0) + hg
                let winner = t1Goals > t2Goals ? twoLegTie.homeClubId : t2Goals > t1Goals ? twoLegTie.awayClubId : ''
                if (!winner) {
                  winner = ag >= (leg1.awayGoals ?? 0) ? twoLegTie.homeClubId : twoLegTie.awayClubId
                }
                twoLegTie.winnerClubId = winner
                twoLegTie.loserClubId = winner === twoLegTie.homeClubId ? twoLegTie.awayClubId : twoLegTie.homeClubId
              }
            }
          }
        } else if (isItalianCup && this.italianCups) {
          const cupBucket =
            fix.competition === 'it_supercoppa'
              ? this.italianCups.supercoppa
              : this.italianCups.coppaItalia
          const singleTie = cupBucket.ties.find((t) => t.fixtureId === fix.id)
          if (singleTie) {
            singleTie.winnerClubId = fix.winnerClubId ?? home.id
            singleTie.loserClubId = singleTie.winnerClubId === home.id ? away.id : home.id
          } else {
            const twoLegTie = cupBucket.ties.find((t) => t.leg2FixtureId === fix.id)
            if (twoLegTie) {
              const leg1 = this.fixtures.find((f) => f.id === twoLegTie.leg1FixtureId)
              if (leg1?.played) {
                const t1Goals = (leg1.homeGoals ?? 0) + ag
                const t2Goals = (leg1.awayGoals ?? 0) + hg
                let winner = t1Goals > t2Goals ? twoLegTie.homeClubId : t2Goals > t1Goals ? twoLegTie.awayClubId : ''
                if (!winner) {
                  winner = ag >= (leg1.awayGoals ?? 0) ? twoLegTie.homeClubId : twoLegTie.awayClubId
                }
                twoLegTie.winnerClubId = winner
                twoLegTie.loserClubId = winner === twoLegTie.homeClubId ? twoLegTie.awayClubId : twoLegTie.homeClubId
              }
            }
          }
        } else if (isGermanCup && this.germanCups) {
          if (fix.competition === 'de_u19_ko' && this.germanU19) {
            const tie = this.germanU19.ties.find((t) => t.fixtureId === fix.id)
            if (tie) {
              tie.winnerClubId = fix.winnerClubId ?? home.id
            }
          } else {
            const cupBucket =
              fix.competition === 'de_dfl_supercup'
                ? this.germanCups.dflSupercup
                : this.germanCups.dfbPokal
            const singleTie = cupBucket.ties.find((t) => t.fixtureId === fix.id)
            if (singleTie) {
              singleTie.winnerClubId = fix.winnerClubId ?? home.id
              singleTie.loserClubId = singleTie.winnerClubId === home.id ? away.id : home.id
            }
          }
        } else if (isFrenchCup && this.frenchCups) {
          if (fix.competition === 'fr_u19_ko' && this.frenchU19) {
            const tie = this.frenchU19.ties.find((t) => t.fixtureId === fix.id)
            if (tie) {
              tie.winnerClubId = fix.winnerClubId ?? home.id
            }
          } else {
            const cupBucket =
              fix.competition === 'fr_trophee_des_champions'
                ? this.frenchCups.tropheeDesChampions
                : this.frenchCups.coupeDeFrance
            const singleTie = cupBucket.ties.find((t) => t.fixtureId === fix.id)
            if (singleTie) {
              singleTie.winnerClubId = fix.winnerClubId ?? home.id
            }
          }
        } else if (isDutchCup && this.dutchCups) {
          if (fix.competition === 'nl_o21_final' && this.dutchO21) {
            const winId = fix.winnerClubId ?? home.id
            this.dutchO21.championClubId = winId
            this.dutchO21.runnerUpClubId = winId === home.id ? away.id : home.id
          } else if (fix.competition === 'nl_na_competitie' || fix.competition === 'nl_jong_playoff') {
            const allTies = [
              ...(this.dutchPlayoffs?.semis ?? []),
              ...(this.dutchPlayoffs?.finalTie ? [this.dutchPlayoffs.finalTie] : []),
              ...(this.dutchPlayoffs?.jongTie ? [this.dutchPlayoffs.jongTie] : []),
            ]
            const tie = allTies.find((t) => t.leg2FixtureId === fix.id)
            if (tie) {
              const leg1 = this.fixtures.find((f) => f.id === tie.leg1FixtureId)
              if (leg1?.played) {
                const aggHome = (leg1.homeGoals ?? 0) + ag
                const aggAway = (leg1.awayGoals ?? 0) + hg
                let winnerId =
                  aggHome > aggAway
                    ? tie.homeClubId
                    : aggAway > aggHome
                      ? tie.awayClubId
                      : (fix.winnerClubId ?? '')
                if (!winnerId) winnerId = home.id
                tie.winnerClubId = winnerId
                tie.loserClubId = winnerId === tie.homeClubId ? tie.awayClubId : tie.homeClubId
              }
            }
          } else {
            const cupBucket =
              fix.competition === 'nl_johan_cruyff_shield'
                ? this.dutchCups.johanCruyffShield
                : this.dutchCups.knvbBeker
            const singleTie = cupBucket.ties.find((t) => t.fixtureId === fix.id)
            if (singleTie) {
              singleTie.winnerClubId = fix.winnerClubId ?? home.id
              singleTie.loserClubId = singleTie.winnerClubId === home.id ? away.id : home.id
            }
          }
        } else if (isKoreanCup && this.koreanCups) {
          if (fix.competition === 'kr_playoff' && this.koreanPlayoffs) {
            const poList = [
              this.koreanPlayoffs.k2PrelimTie,
              this.koreanPlayoffs.k2FinalTie,
              this.koreanPlayoffs.po1Tie,
              this.koreanPlayoffs.po2Tie,
              this.koreanPlayoffs.k3K4Tie,
            ].filter(Boolean)
            for (const tie of poList) {
              if (!tie) continue
              if (!tie.isTwoLegged && tie.fixtureId === fix.id) {
                tie.winnerClubId = fix.winnerClubId ?? home.id
                tie.loserClubId = tie.winnerClubId === home.id ? away.id : home.id
              } else if (tie.isTwoLegged && tie.leg2FixtureId === fix.id && tie.leg1FixtureId) {
                const l1 = this.fixtures.find((f) => f.id === tie.leg1FixtureId)
                if (l1?.played) {
                  const aggH = (l1.homeGoals ?? 0) + ag
                  const aggA = (l1.awayGoals ?? 0) + hg
                  const w =
                    aggH > aggA
                      ? tie.homeClubId
                      : aggA > aggH
                        ? tie.awayClubId
                        : (fix.winnerClubId ?? tie.homeClubId)
                  tie.winnerClubId = w
                  tie.loserClubId = w === tie.homeClubId ? tie.awayClubId : tie.homeClubId
                }
              }
            }
          } else {
            const cupBucket =
              fix.competition === 'kr_super_cup'
                ? this.koreanCups.superCup
                : this.koreanCups.koreaCup
            const singleTie = cupBucket.ties.find((t) => t.fixtureId === fix.id)
            if (singleTie) {
              singleTie.winnerClubId = fix.winnerClubId ?? home.id
              singleTie.loserClubId = singleTie.winnerClubId === home.id ? away.id : home.id
            } else {
              const twoLegTie = cupBucket.ties.find((t) => t.leg2FixtureId === fix.id && t.leg1FixtureId)
              if (twoLegTie && twoLegTie.leg1FixtureId) {
                const l1 = this.fixtures.find((f) => f.id === twoLegTie.leg1FixtureId)
                if (l1?.played) {
                  const aggH = (l1.homeGoals ?? 0) + ag
                  const aggA = (l1.awayGoals ?? 0) + hg
                  const w =
                    aggH > aggA
                      ? twoLegTie.homeClubId
                      : aggA > aggH
                        ? twoLegTie.awayClubId
                        : (fix.winnerClubId ?? twoLegTie.homeClubId)
                  twoLegTie.winnerClubId = w
                  twoLegTie.loserClubId = w === twoLegTie.homeClubId ? twoLegTie.awayClubId : twoLegTie.homeClubId
                }
              }
            }
          }
        } else if (isSaudiCup && this.saudiCups) {
          const cupBucket =
            fix.competition === 'sa_super_cup'
              ? this.saudiCups.superCup
              : this.saudiCups.kingsCup
          const singleTie = cupBucket.ties.find((t) => t.fixtureId === fix.id)
          if (singleTie) {
            singleTie.winnerClubId = fix.winnerClubId ?? home.id
            singleTie.loserClubId = singleTie.winnerClubId === home.id ? away.id : home.id
          }
        } else if (isMoroccoCup && this.moroccoCups) {
          const cupBucket =
            fix.competition === 'ma_coupe_excellence'
              ? this.moroccoCups.coupeExcellence
              : this.moroccoCups.coupeDuTrone
          const singleTie = cupBucket.ties.find((t) => t.fixtureId === fix.id)
          if (singleTie) {
            singleTie.winnerClubId = fix.winnerClubId ?? home.id
            singleTie.loserClubId = singleTie.winnerClubId === home.id ? away.id : home.id
          }
        } else {
          // I.League Cup Knockout tie (1-leg)
          const tie = this.cup.ties.find((t) => t.fixtureId === fix.id)
          if (tie) {
            tie.homeGoals = hg
            tie.awayGoals = ag
            tie.extraTimePlayed = fix.wentToExtraTime
            tie.penaltiesPlayed = fix.wentToPenalties
            tie.penHome = fix.homePenalties
            tie.penAway = fix.awayPenalties
            tie.winnerClubId = fix.winnerClubId ?? home.id
            tie.loserClubId = tie.winnerClubId === home.id ? away.id : home.id

            const winnerClub = clubLookup[tie.winnerClubId]
            const loserClub = clubLookup[tie.loserClubId]
            if (winnerClub?.league === 'championship' && loserClub?.league === 'super_league') {
              tie.isGiantKilling = true
              for (const pid of Object.keys(fix.playerRatings ?? {})) {
                const p = playerById ? playerById.get(pid) : this.players.find((pl) => pl.id === pid)
                if (p && p.clubId === winnerClub.id) {
                  p.stats.cupGiantKillings += 1
                }
              }
              if (winnerClub.id === this.manager.clubId) {
                this.manager.reputation = Math.min(99, this.manager.reputation + 2)
                this.manager.fanLoyalty = Math.min(100, this.manager.fanLoyalty + 4)
              }
            }
          }
        }
      }

      // Update player stats, stamina, injuries, ratings & seasonBreakdown
      const ratings = fix.playerRatings ?? {}
      const appMap = new Map((fix.appearances ?? []).map((a) => [a.playerId, a]))
      const isCup =
        fix.competition === 'ileague_cup' ||
        fix.competition === 'en_fa_cup' ||
        fix.competition === 'en_carabao_cup' ||
        fix.competition === 'en_community_shield' ||
        fix.competition === 'jp_jleague_cup' ||
        fix.competition === 'jp_emperors_cup' ||
        fix.competition === 'de_dfb_pokal' ||
        fix.competition === 'de_dfl_supercup' ||
        fix.competition === 'fr_coupe_de_france' ||
        fix.competition === 'fr_trophee_des_champions' ||
        fix.competition === 'nl_knvb_beker' ||
        fix.competition === 'nl_johan_cruyff_shield' ||
        fix.competition === 'kr_korea_cup' ||
        fix.competition === 'kr_super_cup' ||
        fix.competition === 'sa_kings_cup' ||
        fix.competition === 'sa_super_cup' ||
        fix.competition === 'ma_coupe_du_trone' ||
        fix.competition === 'ma_coupe_excellence'
      let topRatingId = ''
      let topRatingVal = 0
      for (const [pid, val] of Object.entries(ratings)) {
        if (val > topRatingVal) {
          topRatingVal = val
          topRatingId = pid
        }
      }

      for (const pid of Object.keys(ratings)) {
        const rating = ratings[pid]
        if (rating === undefined) continue
        const p = playerById ? playerById.get(pid) : this.players.find((pl) => pl.id === pid)
        if (!p) continue
        const app = appMap.get(p.id)
        const mins = app ? app.minutesPlayed : fix.wentToExtraTime ? 120 : 90
        p.stats.appearances += 1
        if (!app || app.status === 'Starter') {
          p.stats.starts += 1
        }
        p.stats.minutes += mins
        p.stats.ratingSum += rating
        p.recentRatings.push(Math.round(rating))
        if (p.recentRatings.length > 5) p.recentRatings.shift()
        const baseDrain = fix.wentToExtraTime ? 28 : 19
        const fullMins = fix.wentToExtraTime ? 120 : 90
        const actualDrain = Math.max(4, Math.round((baseDrain * mins) / fullMins))
        p.stamina = Math.max(25, p.stamina - actualDrain)

        if (p.clubId) {
          const pClub = clubLookup[p.clubId]
          if (pClub) {
            p.registeredClubThisSeason = { season: this.seasonLabel, clubId: pClub.id, clubName: pClub.name }
            if (pClub.league === 'super_league' && !isForeignPlayer(p, 'super_league') && p.age <= 23 && mins >= 30) {
              p.morale = Math.min(99, p.morale + 1)
            }
          }
        }
        const bd = isCup ? p.seasonBreakdown.cup : p.seasonBreakdown.league
        bd.apps += 1
        bd.minutes = (bd.minutes ?? 0) + mins
        bd.ratingSum += rating
        if (p.id === topRatingId) bd.mom += 1

        if (isCup) {
          p.stats.cupAppearances += 1
        }

        const opponentGoals = p.clubId === home.id ? ag : hg
        if (p.position === 'GK') {
          bd.goalsOrConceded += opponentGoals
        }
        if (opponentGoals === 0 && (p.position === 'GK' || p.position === 'CB')) {
          p.stats.cleanSheets += 1
        }
        if (opponentGoals === 0 && p.position === 'GK') {
          bd.cleanSheets = (bd.cleanSheets ?? 0) + 1
        }

        if (p.clubId) {
          const stintClub = clubLookup[p.clubId]
          if (stintClub) {
            if (!Array.isArray(p.currentSeasonStints)) p.currentSeasonStints = []
            const isLoanStint = p.contractStatus === 'on_loan'
            let stint = p.currentSeasonStints[p.currentSeasonStints.length - 1]
            if (!stint || stint.clubId !== stintClub.id || stint.isLoan !== isLoanStint) {
              stint = {
                clubId: stintClub.id,
                clubName: stintClub.name,
                isLoan: isLoanStint,
                apps: 0,
                goalsOrConceded: 0,
                cleanSheets: 0,
                assists: 0,
                yellow: 0,
                red: 0,
                ratingSum: 0,
              }
              p.currentSeasonStints.push(stint)
            }
            stint.apps += 1
            stint.ratingSum += rating
            if (p.position === 'GK') {
              stint.goalsOrConceded += opponentGoals
              if (opponentGoals === 0) stint.cleanSheets += 1
            }
          }
        }
      }

      for (const ev of fix.events ?? []) {
        if (!ev.playerId) continue
        const p = playerById ? playerById.get(ev.playerId) : this.players.find((pl) => pl.id === ev.playerId)
        if (!p) continue
        const bd = isCup ? p.seasonBreakdown.cup : p.seasonBreakdown.league
        const activeStint =
          p.clubId && Array.isArray(p.currentSeasonStints)
            ? p.currentSeasonStints[p.currentSeasonStints.length - 1]
            : undefined
        const stintMatchesClub = Boolean(activeStint && activeStint.clubId === p.clubId)
        if (ev.type === 'goal') {
          p.stats.goals += 1
          if (p.position !== 'GK') {
            bd.goalsOrConceded += 1
            if (stintMatchesClub && activeStint) activeStint.goalsOrConceded += 1
          }
          if (isCup) p.stats.cupGoals += 1
        } else if (ev.type === 'assist') {
          p.stats.assists += 1
          bd.assists += 1
          if (stintMatchesClub && activeStint) activeStint.assists += 1
        } else if (ev.type === 'yellow') {
          p.stats.yellowCards += 1
          bd.yellow += 1
          if (stintMatchesClub && activeStint) activeStint.yellow += 1
        } else if (ev.type === 'red') {
          p.stats.redCards += 1
          bd.red += 1
          if (stintMatchesClub && activeStint) activeStint.red += 1
        } else if (ev.type === 'injury') {
          const oppName = p.clubId === home.id ? away.name : home.name
          const physioRating = this.getClubPhysioRating(p.clubId)
          const { riskMultiplier } = getPhysioReductionFactor(physioRating)
          if (Math.random() <= riskMultiplier || p.clubId !== this.manager.clubId) {
            this.inflictPlayerInjury(p, 'Pertandingan', `vs ${oppName}, menit ${ev.minute}'`)
          } else {
            p.stamina = Math.max(25, p.stamina - 6)
          }
        }
      }

      // Track manager career W/D/L
      if (home.id === this.manager.clubId || away.id === this.manager.clubId) {
        const userWon =
          (home.id === this.manager.clubId && hg > ag) ||
          (away.id === this.manager.clubId && ag > hg)
        const userLost =
          (home.id === this.manager.clubId && hg < ag) ||
          (away.id === this.manager.clubId && ag < hg)

        if (userWon) {
          this.manager.careerWins += 1
          this.manager.reputation = Math.min(99, this.manager.reputation + 0.3)
          this.manager.fanLoyalty = Math.min(100, this.manager.fanLoyalty + 0.6)
        } else if (userLost) {
          this.manager.careerLosses += 1
          this.manager.fanLoyalty = Math.max(10, this.manager.fanLoyalty - 0.8)
        } else {
          this.manager.careerDraws += 1
        }

        // Matchday gate receipts for user home game
        if (home.id === this.manager.clubId) {
          const attendanceRatio = 0.45 + (home.fanLoyalty / 100) * 0.45
          const ticketPrice = home.league === 'super_league' ? 65_000 : home.league === 'championship' ? 35_000 : 18_000
          const revenue = Math.round(home.capacity * attendanceRatio * ticketPrice * 0.35)
          home.budgetIdr += revenue
        }
      }
    },

    checkAndAdvanceCupRounds() {
      // 1. Check if all 12 groups (Grup A - L) are done -> create Round of 12
      const allGroupsDone =
        this.cup.groups.length === 12 &&
        this.cup.groups.every((g) => g.winnerClubId !== null)
      const r12Exists = this.cup.ties.some((t) => t.round === 'round_of_12')

      if (allGroupsDone && !r12Exists) {
        const groupWinners = this.cup.groups.map((g) => g.winnerClubId!).filter(Boolean)
        const { ties, fixtures } = createNextCupRoundTies(
          'round_of_12',
          groupWinners,
          this.cup.rankScores ?? {},
          this.clubs
        )
        this.cup.ties.push(...ties)
        this.fixtures.push(...fixtures)
        this.pushInbox(
          'Fase Grup I.League Cup Selesai!',
          '12 juara grup (Grup A–L) resmi melaju ke Babak 12 Besar (1 leg gugur).',
          'cup'
        )
        return
      }

      // 2. Advance Knockout Rounds: round_of_12 -> quarter_final (+2 bye) -> semi_final -> final
      const roundOrder: CupRoundKey[] = ['round_of_12', 'quarter_final', 'semi_final', 'final']

      for (let idx = 0; idx < roundOrder.length; idx++) {
        const r = roundOrder[idx]!
        const tiesInRound = this.cup.ties.filter((t) => t.round === r)
        if (tiesInRound.length === 0) continue

        const allDone = tiesInRound.every((t) => t.winnerClubId !== null)
        if (!allDone) break

        if (r === 'final') {
          if (!this.cup.championClubId) {
            const finalTie = tiesInRound[0]!
            this.cup.championClubId = finalTie.winnerClubId
            this.cup.runnerUpClubId = finalTie.loserClubId

            const champ = this.clubs.find((c) => c.id === finalTie.winnerClubId)
            const runner = this.clubs.find((c) => c.id === finalTie.loserClubId)
            if (champ) {
              champ.budgetIdr += 4_500_000_000
              champ.reputation = Math.min(99, champ.reputation + 3)
              champ.fanLoyalty = Math.min(100, champ.fanLoyalty + 8)
              this.awardClubTrophy(champ, 'I.League Cup', 'Piala Domestik', true, this.seasonLabel)
            }
            if (runner) {
              runner.budgetIdr += 1_500_000_000
            }
            if (champ?.id === this.manager.clubId) {
              this.manager.reputation = Math.min(99, this.manager.reputation + 8)
              this.manager.fanLoyalty = Math.min(100, this.manager.fanLoyalty + 10)
              this.manager.trophies.push(`I.League Cup ${this.seasonLabel}`)
            }
            this.pushInbox(
              `Juara I.League Cup ${this.seasonLabel}: ${champ?.name ?? ''}!`,
              `${champ?.name ?? ''} menjuarai I.League Cup setelah mengalahkan ${runner?.name ?? ''} di partai final dan meraih hadiah Rp 4,5 Miliar.`,
              'cup'
            )
          }
          continue
        }

        const nextRound = roundOrder[idx + 1]!
        const nextRoundExists = this.cup.ties.some((t) => t.round === nextRound)
        if (!nextRoundExists) {
          let qualified = tiesInRound.map((t) => t.winnerClubId!).filter(Boolean)
          if (r === 'round_of_12') {
            qualified = [...qualified, ...this.cup.byeQuarterFinalClubIds]
          }
          const { ties, fixtures } = createNextCupRoundTies(
            nextRound,
            qualified,
            this.cup.rankScores ?? {},
            this.clubs
          )
          this.cup.ties.push(...ties)
          this.fixtures.push(...fixtures)
        }
      }
    },

    checkAndAdvanceEnglishCups() {
      // 1. FA Community Shield
      const cs = this.englishCups.communityShield
      const csTie = cs.ties[0]
      if (csTie?.winnerClubId && !cs.championClubId) {
        cs.championClubId = csTie.winnerClubId
        cs.runnerUpClubId = csTie.loserClubId ?? null
        const champ = this.clubs.find((c) => c.id === cs.championClubId)
        const runner = this.clubs.find((c) => c.id === cs.runnerUpClubId)
        if (champ) {
          champ.budgetIdr += 2_000_000_000
          champ.reputation = Math.min(99, champ.reputation + 1)
          champ.fanLoyalty = Math.min(100, champ.fanLoyalty + 3)
          this.awardClubTrophy(champ, 'FA Community Shield', 'Piala Domestik', true, this.seasonLabel)
        }
        if (champ?.id === this.manager.clubId) {
          this.manager.reputation = Math.min(99, this.manager.reputation + 3)
          this.manager.trophies.push(`FA Community Shield ${this.seasonLabel}`)
        }
        this.pushInbox(
          `Juara FA Community Shield ${this.seasonLabel}: ${champ?.name ?? ''}!`,
          `${champ?.name ?? ''} menjuarai FA Community Shield setelah menundukkan ${runner?.name ?? ''} di laga pembuka musim Inggris.`,
          'cup'
        )
      }

      // 2. FA Cup & Carabao Cup
      const cupConfigs: Array<{
        key: 'en_fa_cup' | 'en_carabao_cup'
        name: string
        prizeIdr: number
        state: EnglishCupCompetitionState
      }> = [
        { key: 'en_fa_cup', name: 'FA Cup', prizeIdr: 15_000_000_000, state: this.englishCups.faCup },
        { key: 'en_carabao_cup', name: 'Carabao Cup', prizeIdr: 7_000_000_000, state: this.englishCups.carabaoCup },
      ]

      for (const cfg of cupConfigs) {
        const curTies = cfg.state.ties.filter((t) => t.roundKey === cfg.state.currentRoundKey)
        if (curTies.length === 0 || !curTies.every((t) => Boolean(t.winnerClubId))) continue

        if (cfg.state.currentRoundKey === 'final') {
          if (!cfg.state.championClubId) {
            const finalTie = curTies[0]!
            cfg.state.championClubId = finalTie.winnerClubId ?? null
            cfg.state.runnerUpClubId = finalTie.loserClubId ?? null
            const champ = this.clubs.find((c) => c.id === cfg.state.championClubId)
            const runner = this.clubs.find((c) => c.id === cfg.state.runnerUpClubId)
            if (champ) {
              champ.budgetIdr += cfg.prizeIdr
              champ.reputation = Math.min(99, champ.reputation + 3)
              champ.fanLoyalty = Math.min(100, champ.fanLoyalty + 8)
              this.awardClubTrophy(champ, cfg.name, 'Piala Domestik', true, this.seasonLabel)
            }
            if (runner) runner.budgetIdr += Math.round(cfg.prizeIdr * 0.4)
            if (champ?.id === this.manager.clubId) {
              this.manager.reputation = Math.min(99, this.manager.reputation + 7)
              this.manager.fanLoyalty = Math.min(100, this.manager.fanLoyalty + 10)
              this.manager.trophies.push(`${cfg.name} ${this.seasonLabel}`)
            }
            this.pushInbox(
              `Juara ${cfg.name} ${this.seasonLabel}: ${champ?.name ?? ''}!`,
              `${champ?.name ?? ''} resmi mengangkat trofi ${cfg.name} usai mengalahkan ${runner?.name ?? ''} di partai final!`,
              'cup'
            )
          }
        } else {
          const newFixtures = buildNextEnglishCupRound(cfg.key, cfg.state, this.clubs)
          if (newFixtures.length > 0) {
            this.fixtures.push(...newFixtures)
          }
        }
      }
    },

    checkAndAdvanceJapaneseCups() {
      const cupConfigs: Array<{
        key: 'jp_jleague_cup' | 'jp_emperors_cup'
        name: string
        prizeIdr: number
        state: JapaneseCupCompetitionState
      }> = [
        { key: 'jp_jleague_cup', name: 'J.League Cup', prizeIdr: 8_500_000_000, state: this.japaneseCups.jLeagueCup },
        { key: 'jp_emperors_cup', name: "Emperor's Cup", prizeIdr: 12_000_000_000, state: this.japaneseCups.emperorsCup },
      ]

      for (const cfg of cupConfigs) {
        const curTies = cfg.state.ties.filter((t) => t.roundKey === cfg.state.currentRoundKey)
        if (curTies.length === 0 || !curTies.every((t) => Boolean(t.winnerClubId))) continue

        if (cfg.state.currentRoundKey === 'final') {
          if (!cfg.state.championClubId) {
            const finalTie = curTies[0]!
            cfg.state.championClubId = finalTie.winnerClubId ?? null
            cfg.state.runnerUpClubId = finalTie.loserClubId ?? null
            const champ = this.clubs.find((c) => c.id === cfg.state.championClubId)
            const runner = this.clubs.find((c) => c.id === cfg.state.runnerUpClubId)
            if (champ) {
              champ.budgetIdr += cfg.prizeIdr
              champ.reputation = Math.min(99, champ.reputation + 3)
              champ.fanLoyalty = Math.min(100, champ.fanLoyalty + 8)
              this.awardClubTrophy(champ, cfg.name, 'Piala Domestik', true, this.seasonLabel)
            }
            if (runner) runner.budgetIdr += Math.round(cfg.prizeIdr * 0.4)
            if (champ?.id === this.manager.clubId) {
              this.manager.reputation = Math.min(99, this.manager.reputation + 6)
              this.manager.fanLoyalty = Math.min(100, this.manager.fanLoyalty + 9)
              this.manager.trophies.push(`${cfg.name} ${this.seasonLabel}`)
            }
            this.pushInbox(
              `Juara ${cfg.name} ${this.seasonLabel}: ${champ?.name ?? ''}!`,
              `${champ?.name ?? ''} menjuarai ${cfg.name} setelah menaklukkan ${runner?.name ?? ''} di partai final!`,
              'cup'
            )
          }
        } else {
          const next = buildNextJapaneseCupRound(cfg.key, cfg.state, this.clubs)
          if (next) {
            cfg.state.currentRoundKey = next.nextRoundKey
            cfg.state.ties.push(...next.newTies)
            this.fixtures.push(...next.newFixtures)
          }
        }
      }
    },

    checkAndAdvanceEpaU20() {
      if (!this.epaU20 || this.epaU20.groups.length !== 3) return
      const groupKeys = ['id_epa_u20_a', 'id_epa_u20_b', 'id_epa_u20_c'] as const
      if (!this.epaU20.knockoutCreated) {
        const allGroupsDone = groupKeys.every((k) =>
          this.fixtures.filter((f) => f.competition === k).every((f) => f.played)
        )
        if (!allGroupsDone) return
        this.epaU20.knockoutCreated = true

        const top2: string[] = []
        const thirds: LeagueStandingRow[] = []
        for (const k of groupKeys) {
          const sorted = this.getSortedStandings(k)
          if (sorted[0]) top2.push(sorted[0].clubId)
          if (sorted[1]) top2.push(sorted[1].clubId)
          if (sorted[2]) thirds.push(sorted[2])
        }
        const bestThirds = sortStandings(thirds).slice(0, 2).map((r) => r.clubId)
        const qfTeams = [...top2, ...bestThirds].slice(0, 8)
        const wk = Math.max(this.currentWeek + 1, 37)
        for (let i = 0; i + 1 < qfTeams.length; i += 2) {
          const h = qfTeams[i]!
          const a = qfTeams[i + 1]!
          const fixId = `id_epa_u20_qf_${i / 2 + 1}_${h}_${a}`
          this.epaU20.ties.push({
            id: `tie_${fixId}`,
            round: 'quarter_final',
            roundLabel: 'Perempat Final EPA One U20 (Netral)',
            week: wk,
            homeClubId: h,
            awayClubId: a,
            fixtureId: fixId,
          })
          this.fixtures.push({
            id: fixId,
            competition: 'id_epa_u20_ko',
            roundName: 'EPA One U20 • Perempat Final (Netral)',
            matchday: wk,
            week: wk,
            isMidweek: false,
            homeClubId: h,
            awayClubId: a,
            played: false,
          })
        }
        return
      }

      const roundOrder: Array<{ key: EpaU20Tie['round']; label: string }> = [
        { key: 'quarter_final', label: 'Perempat Final' },
        { key: 'semi_final', label: 'Semi Final EPA One U20 (Netral)' },
        { key: 'final', label: 'Final EPA One U20 (Netral)' },
      ]
      for (let i = 0; i < roundOrder.length; i++) {
        const cur = roundOrder[i]!
        const ties = this.epaU20.ties.filter((t) => t.round === cur.key)
        if (ties.length === 0 || !ties.every((t) => Boolean(t.winnerClubId))) break
        if (cur.key === 'final') {
          if (!this.epaU20.championClubId) {
            const fin = ties[0]!
            this.epaU20.championClubId = fin.winnerClubId ?? null
            this.epaU20.runnerUpClubId = fin.loserClubId ?? null
            const u20Champ = this.clubMap[fin.winnerClubId ?? '']
            const parentChamp = u20Champ?.parentClubId
              ? this.clubs.find((c) => c.id === u20Champ.parentClubId)
              : undefined
            if (parentChamp) {
              this.awardClubTrophy(parentChamp, 'EPA One U20', 'Liga Domestik', true, this.seasonLabel)
            }
          }
          continue
        }
        const next = roundOrder[i + 1]!
        if (!this.epaU20.ties.some((t) => t.round === next.key)) {
          const winners = ties.map((t) => t.winnerClubId!).filter(Boolean)
          const wk = Math.max(this.currentWeek + 1, cur.key === 'quarter_final' ? 39 : 41)
          for (let j = 0; j + 1 < winners.length; j += 2) {
            const h = winners[j]!
            const a = winners[j + 1]!
            const fixId = `id_epa_u20_${next.key}_${j / 2 + 1}_${h}_${a}`
            this.epaU20.ties.push({
              id: `tie_${fixId}`,
              round: next.key,
              roundLabel: next.label,
              week: wk,
              homeClubId: h,
              awayClubId: a,
              fixtureId: fixId,
            })
            this.fixtures.push({
              id: fixId,
              competition: 'id_epa_u20_ko',
              roundName: `EPA One U20 • ${next.label}`,
              matchday: wk,
              week: wk,
              isMidweek: false,
              homeClubId: h,
              awayClubId: a,
              played: false,
            })
          }
        }
      }
    },

    checkAndAdvanceTakamadoU18() {
      if (!this.takamadoU18 || this.takamadoU18.eastClubIds.length === 0) return
      if (!this.takamadoU18.finalCreated) {
        const eastDone = this.fixtures.filter((f) => f.competition === 'jp_u18_east').every((f) => f.played)
        const westDone = this.fixtures.filter((f) => f.competition === 'jp_u18_west').every((f) => f.played)
        if (!eastDone || !westDone) return

        const eastTop = this.getSortedStandings('jp_u18_east')[0]?.clubId
        const westTop = this.getSortedStandings('jp_u18_west')[0]?.clubId
        if (!eastTop || !westTop) return

        this.takamadoU18.finalCreated = true
        const wk = Math.max(this.currentWeek + 1, 26)
        const fixId = `jp_u18_final_${eastTop}_${westTop}`
        this.takamadoU18.finalFixtureId = fixId
        this.fixtures.push({
          id: fixId,
          competition: 'jp_u18_final',
          roundName: 'Final Nasional Prince Takamado U18 (Netral)',
          matchday: wk,
          week: wk,
          isMidweek: false,
          homeClubId: eastTop,
          awayClubId: westTop,
          played: false,
        })
      } else if (this.takamadoU18.finalFixtureId && !this.takamadoU18.championClubId) {
        const fin = this.fixtures.find((f) => f.id === this.takamadoU18.finalFixtureId)
        if (fin?.played) {
          this.takamadoU18.championClubId = fin.winnerClubId ?? fin.homeClubId
          this.takamadoU18.runnerUpClubId =
            this.takamadoU18.championClubId === fin.homeClubId ? fin.awayClubId : fin.homeClubId
          const u18Champ = this.clubMap[this.takamadoU18.championClubId]
          const parentChamp = u18Champ?.parentClubId
            ? this.clubs.find((c) => c.id === u18Champ.parentClubId)
            : undefined
          if (parentChamp) {
            this.awardClubTrophy(parentChamp, 'Prince Takamado U18 Premier League', 'Liga Domestik', true, this.seasonLabel)
          }
        }
      }
    },

    checkAndCreatePlayoffs() {
      // Championship Regular Season (27 matchdays, Mid-Sep to April) -> May Final, 3rd Place & Relegation Playoff
      if (!this.championshipPlayoffsCreated) {
        const baratDone = this.fixtures
          .filter((f) => f.competition === 'championship_barat')
          .every((f) => f.played)
        const timurDone = this.fixtures
          .filter((f) => f.competition === 'championship_timur')
          .every((f) => f.played)

        if (baratDone && timurDone) {
          this.championshipPlayoffsCreated = true
          const barat = this.getSortedStandings('championship_barat')
          const timur = this.getSortedStandings('championship_timur')

          const b1 = barat[0]!.clubId
          const b2 = barat[1]!.clubId
          const t1 = timur[0]!.clubId
          const t2 = timur[1]!.clubId
          const b9 = barat[8]!.clubId
          const t9 = timur[8]!.clubId

          // Schedule in May (Week 40+, skipping Intl break Week 39)
          const wk = Math.max(this.currentWeek + 1, 40)
          const finalId = `champ_po_final_${b1}_${t1}`
          const thirdId = `champ_po_3rd_${b2}_${t2}`
          const relegId = `champ_po_rel_${b9}_${t9}`

          this.championshipPlayoff = {
            finalFixtureId: finalId,
            thirdPlaceFixtureId: thirdId,
            relegationFixtureId: relegId,
            promotedClubIds: [b1, t1],
            relegatedClubIds: [barat[9]!.clubId, timur[9]!.clubId],
          }

          this.fixtures.push(
            {
              id: finalId,
              competition: 'championship_playoff_promo',
              roundName: 'Final Championship (Juara Barat vs Juara Timur)',
              matchday: 1,
              week: wk,
              isMidweek: false,
              homeClubId: b1,
              awayClubId: t1,
              played: false,
            },
            {
              id: thirdId,
              competition: 'championship_playoff_promo',
              roundName: 'Play-off Promosi / Juara 3 Championship (Peringkat 2 Barat vs Timur)',
              matchday: 1,
              week: wk,
              isMidweek: false,
              homeClubId: b2,
              awayClubId: t2,
              played: false,
            },
            {
              id: relegId,
              competition: 'championship_playoff_releg',
              roundName: 'Play-off Degradasi Championship (Peringkat 9)',
              matchday: 1,
              week: wk,
              isMidweek: false,
              homeClubId: b9,
              awayClubId: t9,
              played: false,
            }
          )

          this.pushInbox(
            'Final & Play-off Championship Dimulai!',
            'Juara Grup Barat & Timur otomatis promosi dan bertemu di Final Championship. Peringkat 2 Barat vs Timur memperebutkan tiket promosi ke-3, sementara Peringkat 9 bertanding menghindari degradasi.',
            'season'
          )
        }
      }

      // Liga Nusantara Group Stage (Mid-Nov to Mid-Feb) -> 3 Group Winners into 3-team Mini Group (Late Feb)
      if (!this.nusantaraPlayoffsCreated) {
        const aDone = this.fixtures.filter((f) => f.competition === 'nusantara_a').every((f) => f.played)
        const bDone = this.fixtures.filter((f) => f.competition === 'nusantara_b').every((f) => f.played)
        const cDone = this.fixtures.filter((f) => f.competition === 'nusantara_c').every((f) => f.played)

        if (aDone && bDone && cDone) {
          this.nusantaraPlayoffsCreated = true
          const a = this.getSortedStandings('nusantara_a')
          const b = this.getSortedStandings('nusantara_b')
          const c = this.getSortedStandings('nusantara_c')

          const promoIds = [a[0]!.clubId, b[0]!.clubId, c[0]!.clubId]

          this.standings.nusantara_playoff = createInitialStandings(promoIds)
          const startWk = Math.max(this.currentWeek + 1, 30)
          const promoFixtures = generateRoundRobinFixtures(
            promoIds,
            'nusantara_playoff',
            'Play-off Promosi Liga Nusantara (Grup Mini)',
            startWk,
            false,
            1,
            false
          )
          this.fixtures.push(...promoFixtures)

          this.pushInbox(
            'Babak Play-off Promosi Liga Nusantara (3 Juara Grup)!',
            'Ketiga juara grup Liga Nusantara bertanding di Grup Mini (single round-robin) untuk menentukan Juara 1, 2, dan 3 sebelum promosi ke Championship.',
            'season'
          )
        }
      }

      // English EFL & National League Play-offs
      const enConfigs: Array<{
        league:
          | 'en_championship'
          | 'en_league_one'
          | 'en_league_two'
          | 'en_national_league'
          | 'en_national_league_north'
          | 'en_national_league_south'
        poComp: CompetitionType
        label: string
        ranks: [number, number, number, number]
      }> = [
        { league: 'en_championship', poComp: 'en_championship_playoff', label: 'EFL Championship', ranks: [2, 3, 4, 5] },
        { league: 'en_league_one', poComp: 'en_league_one_playoff', label: 'EFL League One', ranks: [2, 3, 4, 5] },
        { league: 'en_league_two', poComp: 'en_league_two_playoff', label: 'EFL League Two', ranks: [3, 4, 5, 6] },
        { league: 'en_national_league', poComp: 'en_national_league_playoff', label: 'National League', ranks: [1, 2, 3, 4] },
        { league: 'en_national_league_north', poComp: 'en_national_league_north_playoff', label: 'National League North', ranks: [1, 2, 3, 4] },
        { league: 'en_national_league_south', poComp: 'en_national_league_south_playoff', label: 'National League South', ranks: [1, 2, 3, 4] },
      ]

      for (const cfg of enConfigs) {
        const bracket = this.englishPlayoffs[cfg.league]
        const leagueFixes = this.fixtures.filter((f) => f.competition === cfg.league)
        if (leagueFixes.length === 0) continue

        if (!bracket.created && leagueFixes.every((f) => f.played)) {
          bracket.created = true
          const table = this.getSortedStandings(cfg.league)
          const [rA, rB, rC, rD] = cfg.ranks
          const tA = table[rA]?.clubId
          const tB = table[rB]?.clubId
          const tC = table[rC]?.clubId
          const tD = table[rD]?.clubId
          if (tA && tB && tC && tD) {
            const wk1 = Math.max(this.currentWeek + 1, 39)
            const wk2 = wk1 + 1
            bracket.sf1Leg1Id = `${cfg.league}_po_sf1_l1_${tD}_${tA}`
            bracket.sf1Leg2Id = `${cfg.league}_po_sf1_l2_${tA}_${tD}`
            bracket.sf2Leg1Id = `${cfg.league}_po_sf2_l1_${tC}_${tB}`
            bracket.sf2Leg2Id = `${cfg.league}_po_sf2_l2_${tB}_${tC}`

            this.fixtures.push(
              { id: bracket.sf1Leg1Id, competition: cfg.poComp, roundName: `Play-off ${cfg.label} SF1 (Leg 1)`, matchday: 1, week: wk1, isMidweek: false, homeClubId: tD, awayClubId: tA, played: false },
              { id: bracket.sf1Leg2Id, competition: cfg.poComp, roundName: `Play-off ${cfg.label} SF1 (Leg 2)`, matchday: 2, week: wk2, isMidweek: false, homeClubId: tA, awayClubId: tD, played: false },
              { id: bracket.sf2Leg1Id, competition: cfg.poComp, roundName: `Play-off ${cfg.label} SF2 (Leg 1)`, matchday: 1, week: wk1, isMidweek: false, homeClubId: tC, awayClubId: tB, played: false },
              { id: bracket.sf2Leg2Id, competition: cfg.poComp, roundName: `Play-off ${cfg.label} SF2 (Leg 2)`, matchday: 2, week: wk2, isMidweek: false, homeClubId: tB, awayClubId: tC, played: false }
            )
          }
        } else if (bracket.created && !bracket.finalId) {
          const sf1L1 = this.fixtures.find((f) => f.id === bracket.sf1Leg1Id)
          const sf1L2 = this.fixtures.find((f) => f.id === bracket.sf1Leg2Id)
          const sf2L1 = this.fixtures.find((f) => f.id === bracket.sf2Leg1Id)
          const sf2L2 = this.fixtures.find((f) => f.id === bracket.sf2Leg2Id)
          if (sf1L1?.played && sf1L2?.played && sf2L1?.played && sf2L2?.played) {
            const pickAggWinner = (l1: MatchFixture, l2: MatchFixture) => {
              const highSeed = l2.homeClubId
              const lowSeed = l2.awayClubId
              const highGoals = (l1.awayGoals ?? 0) + (l2.homeGoals ?? 0)
              const lowGoals = (l1.homeGoals ?? 0) + (l2.awayGoals ?? 0)
              return highGoals >= lowGoals ? highSeed : lowSeed
            }
            bracket.sf1WinnerId = pickAggWinner(sf1L1, sf1L2)
            bracket.sf2WinnerId = pickAggWinner(sf2L1, sf2L2)
            const wkFinal = Math.max(this.currentWeek + 1, sf1L2.week + 1)
            bracket.finalId = `${cfg.league}_po_final_${bracket.sf1WinnerId}_${bracket.sf2WinnerId}`
            this.fixtures.push({
              id: bracket.finalId,
              competition: cfg.poComp,
              roundName: `Final Play-off Promosi ${cfg.label}`,
              matchday: 3,
              week: wkFinal,
              isMidweek: false,
              homeClubId: bracket.sf1WinnerId,
              awayClubId: bracket.sf2WinnerId,
              played: false,
            })
          }
        } else if (bracket.finalId && !bracket.winnerClubId) {
          const fin = this.fixtures.find((f) => f.id === bracket.finalId)
          if (fin?.played) {
            bracket.winnerClubId = fin.winnerClubId ?? fin.homeClubId
          }
        }
      }

      // Japanese J2 & J3 Promotion Play-offs (Rank 3 vs 6, Rank 4 vs 5 -> Final)
      const jpConfigs: Array<{ league: 'jp_j2_league' | 'jp_j3_league'; poComp: 'jp_j2_playoff' | 'jp_j3_playoff'; label: string }> = [
        { league: 'jp_j2_league', poComp: 'jp_j2_playoff', label: 'J2 League' },
        { league: 'jp_j3_league', poComp: 'jp_j3_playoff', label: 'J3 League' },
      ]
      for (const cfg of jpConfigs) {
        const bracket = this.japanesePlayoffs?.[cfg.league]
        if (!bracket) continue
        if (!bracket.created) {
          const done = this.fixtures.filter((f) => f.competition === cfg.league).every((f) => f.played)
          if (done) {
            bracket.created = true
            const table = this.getSortedStandings(cfg.league)
            const t3 = table[2]?.clubId
            const t4 = table[3]?.clubId
            const t5 = table[4]?.clubId
            const t6 = table[5]?.clubId
            if (t3 && t4 && t5 && t6) {
              const wk = Math.max(this.currentWeek + 1, 41)
              bracket.sf1Id = `${cfg.league}_po_sf1_${t3}_${t6}`
              bracket.sf2Id = `${cfg.league}_po_sf2_${t4}_${t5}`
              this.fixtures.push(
                { id: bracket.sf1Id, competition: cfg.poComp, roundName: `Play-off ${cfg.label} SF1 (3 vs 6)`, matchday: 1, week: wk, isMidweek: false, homeClubId: t3, awayClubId: t6, played: false },
                { id: bracket.sf2Id, competition: cfg.poComp, roundName: `Play-off ${cfg.label} SF2 (4 vs 5)`, matchday: 1, week: wk, isMidweek: false, homeClubId: t4, awayClubId: t5, played: false }
              )
            }
          }
        } else if (bracket.created && !bracket.finalId) {
          const sf1 = this.fixtures.find((f) => f.id === bracket.sf1Id)
          const sf2 = this.fixtures.find((f) => f.id === bracket.sf2Id)
          if (sf1?.played && sf2?.played) {
            bracket.sf1WinnerId = sf1.winnerClubId ?? sf1.homeClubId
            bracket.sf2WinnerId = sf2.winnerClubId ?? sf2.homeClubId
            const wkFinal = Math.max(this.currentWeek + 1, sf1.week + 1)
            bracket.finalId = `${cfg.league}_po_final_${bracket.sf1WinnerId}_${bracket.sf2WinnerId}`
            this.fixtures.push({
              id: bracket.finalId,
              competition: cfg.poComp,
              roundName: `Final Play-off Promosi ${cfg.label}`,
              matchday: 2,
              week: wkFinal,
              isMidweek: false,
              homeClubId: bracket.sf1WinnerId,
              awayClubId: bracket.sf2WinnerId,
              played: false,
            })
          }
        } else if (bracket.finalId && !bracket.winnerClubId) {
          const fin = this.fixtures.find((f) => f.id === bracket.finalId)
          if (fin?.played) {
            bracket.winnerClubId = fin.winnerClubId ?? fin.homeClubId
          }
        }
      }

      // Spanish Cups (Supercopa de España & Copa del Rey)
      if (this.spanishCups) {
        const esCupFix = advanceSpanishCupsIfNeeded(this.spanishCups, this.fixtures, this.clubs, this.seasonYear)
        if (esCupFix.length > 0) {
          this.fixtures.push(...esCupFix)
        }
        const esCupAwards: Array<{
          key: 'es_supercopa' | 'es_copa_del_rey'
          name: string
          category: ClubTrophyCategory
          prizeIdr: number
          state: SpanishCupCompetitionState
        }> = [
          {
            key: 'es_supercopa',
            name: 'Supercopa de España',
            category: 'Piala Domestik',
            prizeIdr: 25_000_000_000,
            state: this.spanishCups.supercopa,
          },
          {
            key: 'es_copa_del_rey',
            name: 'Copa del Rey',
            category: 'Piala Domestik',
            prizeIdr: 45_000_000_000,
            state: this.spanishCups.copaDelRey,
          },
        ]
        for (const cfg of esCupAwards) {
          if (cfg.state.championClubId) {
            const champ = this.clubs.find((c) => c.id === cfg.state.championClubId)
            if (champ && !champ.trophies?.some((t) => t.competitionName === cfg.name && t.seasons.includes(this.seasonLabel))) {
              const runner = this.clubs.find((c) => c.id === cfg.state.runnerUpClubId)
              champ.budgetIdr += cfg.prizeIdr
              champ.reputation = Math.min(99, champ.reputation + 2)
              champ.fanLoyalty = Math.min(100, champ.fanLoyalty + 7)
              this.awardClubTrophy(champ, cfg.name, cfg.category, true, this.seasonLabel)
              if (runner) runner.budgetIdr += Math.round(cfg.prizeIdr * 0.4)
              if (champ.id === this.manager.clubId) {
                this.manager.reputation = Math.min(99, this.manager.reputation + 5)
                this.manager.fanLoyalty = Math.min(100, this.manager.fanLoyalty + 8)
                this.manager.trophies.push(`${cfg.name} ${this.seasonLabel}`)
              }
              this.pushInbox(
                `Juara ${cfg.name} ${this.seasonLabel}: ${champ.name}!`,
                `${champ.name} menjuarai ${cfg.name} setelah menaklukkan ${runner?.name ?? ''} di partai final!`,
                'cup'
              )
            }
          }
        }
      }

      // Spanish Promotion Play-offs (LaLiga2 & Primera Federación, respecting B-team promotion bans)
      if (this.spanishPlayoffs) {
        const laLigaTableNow = this.getSortedStandings('es_laliga')
        const laLigaRelNow = new Set(laLigaTableNow.slice(-3).map((r) => r.clubId))
        const esConfigs: Array<{
          league: 'es_laliga2' | 'es_primera_fed_g1' | 'es_primera_fed_g2'
          poComp: 'es_laliga2_playoff' | 'es_primera_fed_playoff'
          label: string
        }> = [
          { league: 'es_laliga2', poComp: 'es_laliga2_playoff', label: 'LaLiga2' },
          { league: 'es_primera_fed_g1', poComp: 'es_primera_fed_playoff', label: 'Primera Federación G1' },
          { league: 'es_primera_fed_g2', poComp: 'es_primera_fed_playoff', label: 'Primera Federación G2' },
        ]
        for (const cfg of esConfigs) {
          const bracket = this.spanishPlayoffs[cfg.league]
          if (!bracket) continue
          if (!bracket.created) {
            const done = this.fixtures.filter((f) => f.competition === cfg.league).every((f) => f.played)
            if (done) {
              bracket.created = true
              const table = this.getSortedStandings(cfg.league)
              const poIds =
                cfg.league === 'es_laliga2'
                  ? getEligibleLaLiga2PromotionAndPlayoff(table, this.clubs, laLigaRelNow).playoffCandidateIds
                  : getEligiblePrimeraFedPromotionAndPlayoff(table, this.clubs, laLigaRelNow).playoffCandidateIds
              const [c1, c2, c3, c4] = poIds
              if (c1 && c2 && c3 && c4) {
                const wk = Math.max(this.currentWeek + 1, 41)
                bracket.sf1Id = `${cfg.league}_po_sf1_${c1}_${c4}`
                bracket.sf2Id = `${cfg.league}_po_sf2_${c2}_${c3}`
                this.fixtures.push(
                  { id: bracket.sf1Id, competition: cfg.poComp, roundName: `Play-off ${cfg.label} SF1`, matchday: 1, week: wk, isMidweek: false, homeClubId: c1, awayClubId: c4, played: false },
                  { id: bracket.sf2Id, competition: cfg.poComp, roundName: `Play-off ${cfg.label} SF2`, matchday: 1, week: wk, isMidweek: false, homeClubId: c2, awayClubId: c3, played: false }
                )
              }
            }
          } else if (bracket.created && !bracket.finalId) {
            const sf1 = this.fixtures.find((f) => f.id === bracket.sf1Id)
            const sf2 = this.fixtures.find((f) => f.id === bracket.sf2Id)
            if (sf1?.played && sf2?.played) {
              bracket.sf1WinnerId = sf1.winnerClubId ?? sf1.homeClubId
              bracket.sf2WinnerId = sf2.winnerClubId ?? sf2.homeClubId
              const wkFinal = Math.max(this.currentWeek + 1, sf1.week + 1)
              bracket.finalId = `${cfg.league}_po_final_${bracket.sf1WinnerId}_${bracket.sf2WinnerId}`
              this.fixtures.push({
                id: bracket.finalId,
                competition: cfg.poComp,
                roundName: `Final Play-off Promosi ${cfg.label}`,
                matchday: 2,
                week: wkFinal,
                isMidweek: false,
                homeClubId: bracket.sf1WinnerId,
                awayClubId: bracket.sf2WinnerId,
                played: false,
              })
            }
          } else if (bracket.finalId && !bracket.winnerClubId) {
            const fin = this.fixtures.find((f) => f.id === bracket.finalId)
            if (fin?.played) {
              bracket.winnerClubId = fin.winnerClubId ?? fin.homeClubId
            }
          }
        }
      }

      // Italian Cups (Coppa Italia & Supercoppa Italiana)
      if (this.italianCups) {
        const itRes = advanceItalianCupsIfNeeded(this.italianCups, this.clubs, this.lastItalianWinners)
        if (itRes.newFixtures.length > 0) this.fixtures.push(...itRes.newFixtures)
        for (const crowned of itRes.newlyCrowned) {
          const name = crowned.cup === 'supercoppa' ? 'Supercoppa Italiana' : 'Coppa Italia'
          const prizeIdr = crowned.cup === 'supercoppa' ? 22_000_000_000 : 45_000_000_000
          const champ = this.clubs.find((c) => c.id === crowned.championId)
          if (champ && !champ.trophies?.some((t) => t.competitionName === name && t.seasons.includes(this.seasonLabel))) {
            const runner = this.clubs.find((c) => c.id === crowned.runnerUpId)
            champ.budgetIdr += prizeIdr
            champ.reputation = Math.min(99, champ.reputation + 2)
            champ.fanLoyalty = Math.min(100, champ.fanLoyalty + 7)
            this.awardClubTrophy(champ, name, 'Piala Domestik', true, this.seasonLabel)
            if (runner) runner.budgetIdr += Math.round(prizeIdr * 0.4)
            if (champ.id === this.manager.clubId) {
              this.manager.reputation = Math.min(99, this.manager.reputation + 5)
              this.manager.fanLoyalty = Math.min(100, this.manager.fanLoyalty + 8)
              this.manager.trophies.push(`${name} ${this.seasonLabel}`)
            }
            this.pushInbox(
              `Juara ${name} ${this.seasonLabel}: ${champ.name}!`,
              `${champ.name} menjuarai ${name} setelah menaklukkan ${runner?.name ?? ''} di partai final!`,
              'cup'
            )
          }
        }
      }

      // Italian Serie B Play-off Promosi (Ranks 3–8) & Play-out Degradasi (Ranks 16 vs 17)
      if (this.italianSerieBPlayoff) {
        const bDone = this.fixtures.filter((f) => f.competition === 'it_serie_b').every((f) => f.played)
        if (bDone) {
          const table = this.getSortedStandings('it_serie_b')
          const getHigherSeedWinner = (f1Id: string, f2Id?: string): string | undefined => {
            const f1 = this.fixtures.find((f) => f.id === f1Id)
            if (!f1?.played) return undefined
            if (!f2Id) {
              const hg = f1.homeGoals ?? 0
              const ag = f1.awayGoals ?? 0
              return hg >= ag ? f1.homeClubId : f1.awayClubId
            }
            const f2 = this.fixtures.find((f) => f.id === f2Id)
            if (!f2?.played) return undefined
            const agg1 = (f1.homeGoals ?? 0) + (f2.awayGoals ?? 0)
            const agg2 = (f1.awayGoals ?? 0) + (f2.homeGoals ?? 0)
            return agg2 >= agg1 ? f2.homeClubId : f2.awayClubId
          }

          if (!this.italianSerieBPlayoff.prelimCreated) {
            this.italianSerieBPlayoff.prelimCreated = true
            const c5 = table[4]?.clubId
            const c6 = table[5]?.clubId
            const c7 = table[6]?.clubId
            const c8 = table[7]?.clubId
            if (c5 && c6 && c7 && c8) {
              this.italianSerieBPlayoff.prelim1Id = 'it_sb_po_p1'
              this.italianSerieBPlayoff.prelim2Id = 'it_sb_po_p2'
              this.fixtures.push(
                { id: 'it_sb_po_p1', competition: 'it_serie_b_playoff', roundName: 'Play-off Serie B • Awal (5 vs 8)', matchday: 1, week: this.currentWeek, isMidweek: false, homeClubId: c5, awayClubId: c8, played: false },
                { id: 'it_sb_po_p2', competition: 'it_serie_b_playoff', roundName: 'Play-off Serie B • Awal (6 vs 7)', matchday: 1, week: this.currentWeek, isMidweek: false, homeClubId: c6, awayClubId: c7, played: false }
              )
            }
          } else if (!this.italianSerieBPlayoff.sfCreated && this.italianSerieBPlayoff.prelim1Id && this.italianSerieBPlayoff.prelim2Id) {
            const w1 = getHigherSeedWinner(this.italianSerieBPlayoff.prelim1Id)
            const w2 = getHigherSeedWinner(this.italianSerieBPlayoff.prelim2Id)
            const c3 = table[2]?.clubId
            const c4 = table[3]?.clubId
            if (w1 && w2 && c3 && c4) {
              this.italianSerieBPlayoff.prelim1WinnerId = w1
              this.italianSerieBPlayoff.prelim2WinnerId = w2
              this.italianSerieBPlayoff.sfCreated = true
              this.italianSerieBPlayoff.sf1Leg1Id = 'it_sb_po_sf1_l1'
              this.italianSerieBPlayoff.sf1Leg2Id = 'it_sb_po_sf1_l2'
              this.italianSerieBPlayoff.sf2Leg1Id = 'it_sb_po_sf2_l1'
              this.italianSerieBPlayoff.sf2Leg2Id = 'it_sb_po_sf2_l2'
              this.fixtures.push(
                { id: 'it_sb_po_sf1_l1', competition: 'it_serie_b_playoff', roundName: 'Play-off Serie B • SF1 Leg 1', matchday: 2, week: this.currentWeek, isMidweek: true, homeClubId: w1, awayClubId: c3, played: false },
                { id: 'it_sb_po_sf1_l2', competition: 'it_serie_b_playoff', roundName: 'Play-off Serie B • SF1 Leg 2', matchday: 3, week: this.currentWeek + 1, isMidweek: false, homeClubId: c3, awayClubId: w1, played: false },
                { id: 'it_sb_po_sf2_l1', competition: 'it_serie_b_playoff', roundName: 'Play-off Serie B • SF2 Leg 1', matchday: 2, week: this.currentWeek, isMidweek: true, homeClubId: w2, awayClubId: c4, played: false },
                { id: 'it_sb_po_sf2_l2', competition: 'it_serie_b_playoff', roundName: 'Play-off Serie B • SF2 Leg 2', matchday: 3, week: this.currentWeek + 1, isMidweek: false, homeClubId: c4, awayClubId: w2, played: false }
              )
            }
          } else if (!this.italianSerieBPlayoff.finalCreated && this.italianSerieBPlayoff.sf1Leg1Id && this.italianSerieBPlayoff.sf1Leg2Id && this.italianSerieBPlayoff.sf2Leg1Id && this.italianSerieBPlayoff.sf2Leg2Id) {
            const sfw1 = getHigherSeedWinner(this.italianSerieBPlayoff.sf1Leg1Id, this.italianSerieBPlayoff.sf1Leg2Id)
            const sfw2 = getHigherSeedWinner(this.italianSerieBPlayoff.sf2Leg1Id, this.italianSerieBPlayoff.sf2Leg2Id)
            if (sfw1 && sfw2) {
              this.italianSerieBPlayoff.sf1WinnerId = sfw1
              this.italianSerieBPlayoff.sf2WinnerId = sfw2
              this.italianSerieBPlayoff.finalCreated = true
              const idx1 = table.findIndex((r) => r.clubId === sfw1)
              const idx2 = table.findIndex((r) => r.clubId === sfw2)
              const highSeed = idx1 <= idx2 ? sfw1 : sfw2
              const lowSeed = idx1 <= idx2 ? sfw2 : sfw1
              this.italianSerieBPlayoff.finalLeg1Id = 'it_sb_po_fin_l1'
              this.italianSerieBPlayoff.finalLeg2Id = 'it_sb_po_fin_l2'
              this.fixtures.push(
                { id: 'it_sb_po_fin_l1', competition: 'it_serie_b_playoff', roundName: 'Play-off Serie B • Final Leg 1', matchday: 4, week: this.currentWeek, isMidweek: true, homeClubId: lowSeed, awayClubId: highSeed, played: false },
                { id: 'it_sb_po_fin_l2', competition: 'it_serie_b_playoff', roundName: 'Play-off Serie B • Final Leg 2', matchday: 5, week: this.currentWeek + 1, isMidweek: false, homeClubId: highSeed, awayClubId: lowSeed, played: false }
              )
            }
          } else if (this.italianSerieBPlayoff.finalCreated && !this.italianSerieBPlayoff.finalWinnerId && this.italianSerieBPlayoff.finalLeg1Id && this.italianSerieBPlayoff.finalLeg2Id) {
            const fw = getHigherSeedWinner(this.italianSerieBPlayoff.finalLeg1Id, this.italianSerieBPlayoff.finalLeg2Id)
            if (fw) this.italianSerieBPlayoff.finalWinnerId = fw
          }

          if (!this.italianSerieBPlayoff.playoutCreated) {
            this.italianSerieBPlayoff.playoutCreated = true
            const r16 = table[15]
            const r17 = table[16]
            if (r16 && r17) {
              if (r16.points - r17.points > 4) {
                this.italianSerieBPlayoff.playoutCancelled = true
                this.italianSerieBPlayoff.playoutLoserId = r17.clubId
              } else {
                this.italianSerieBPlayoff.playoutLeg1Id = 'it_sb_pl_l1'
                this.italianSerieBPlayoff.playoutLeg2Id = 'it_sb_pl_l2'
                this.fixtures.push(
                  { id: 'it_sb_pl_l1', competition: 'it_serie_b_playout', roundName: 'Play-out Serie B • Leg 1', matchday: 1, week: this.currentWeek, isMidweek: true, homeClubId: r17.clubId, awayClubId: r16.clubId, played: false },
                  { id: 'it_sb_pl_l2', competition: 'it_serie_b_playout', roundName: 'Play-out Serie B • Leg 2', matchday: 2, week: this.currentWeek + 1, isMidweek: false, homeClubId: r16.clubId, awayClubId: r17.clubId, played: false }
                )
              }
            }
          } else if (!this.italianSerieBPlayoff.playoutCancelled && !this.italianSerieBPlayoff.playoutLoserId && this.italianSerieBPlayoff.playoutLeg1Id && this.italianSerieBPlayoff.playoutLeg2Id) {
            const survivor = getHigherSeedWinner(this.italianSerieBPlayoff.playoutLeg1Id, this.italianSerieBPlayoff.playoutLeg2Id)
            const l1 = this.fixtures.find((f) => f.id === this.italianSerieBPlayoff.playoutLeg1Id)
            if (survivor && l1) {
              this.italianSerieBPlayoff.playoutLoserId = survivor === l1.homeClubId ? l1.awayClubId : l1.homeClubId
            }
          }
        }
      }

      // Italian Serie C Play-off Promosi (Top non-champions across Girone A, B, C -> 1 promotion ticket)
      if (this.italianSerieCPlayoff) {
        const cDone =
          this.fixtures.filter((f) => f.competition === 'it_serie_c_a' || f.competition === 'it_serie_c_b' || f.competition === 'it_serie_c_c').every((f) => f.played)
        if (cDone) {
          const tA = this.getSortedStandings('it_serie_c_a')
          const tB = this.getSortedStandings('it_serie_c_b')
          const tC = this.getSortedStandings('it_serie_c_c')
          if (!this.italianSerieCPlayoff.created) {
            this.italianSerieCPlayoff.created = true
            const pool = [tA[1]?.clubId, tB[1]?.clubId, tC[1]?.clubId, tA[2]?.clubId, tB[2]?.clubId, tC[2]?.clubId, tA[3]?.clubId, tB[3]?.clubId].filter((id): id is string => Boolean(id))
            if (pool.length === 8) {
              const qfIds: string[] = []
              for (let i = 0; i < 4; i++) {
                const fid = `it_sc_po_qf_${i + 1}`
                qfIds.push(fid)
                this.fixtures.push({
                  id: fid,
                  competition: 'it_serie_c_playoff',
                  roundName: `Play-off Serie C • Perempat Final ${i + 1}`,
                  matchday: 1,
                  week: this.currentWeek,
                  isMidweek: false,
                  homeClubId: pool[i]!,
                  awayClubId: pool[7 - i]!,
                  played: false,
                })
              }
              this.italianSerieCPlayoff.qfIds = qfIds
            }
          } else if (!this.italianSerieCPlayoff.sfCreated && this.italianSerieCPlayoff.qfIds.length === 4) {
            const qfs = this.italianSerieCPlayoff.qfIds.map((id) => this.fixtures.find((f) => f.id === id))
            if (qfs.every((f) => f?.played)) {
              const qfW = qfs.map((f) => ((f!.homeGoals ?? 0) >= (f!.awayGoals ?? 0) ? f!.homeClubId : f!.awayClubId))
              this.italianSerieCPlayoff.sfCreated = true
              this.italianSerieCPlayoff.sfIds = ['it_sc_po_sf_1', 'it_sc_po_sf_2']
              this.fixtures.push(
                { id: 'it_sc_po_sf_1', competition: 'it_serie_c_playoff', roundName: 'Play-off Serie C • Semifinal 1', matchday: 2, week: this.currentWeek, isMidweek: true, homeClubId: qfW[0]!, awayClubId: qfW[3]!, played: false },
                { id: 'it_sc_po_sf_2', competition: 'it_serie_c_playoff', roundName: 'Play-off Serie C • Semifinal 2', matchday: 2, week: this.currentWeek, isMidweek: true, homeClubId: qfW[1]!, awayClubId: qfW[2]!, played: false }
              )
            }
          } else if (!this.italianSerieCPlayoff.finalCreated && this.italianSerieCPlayoff.sfIds.length === 2) {
            const sfs = this.italianSerieCPlayoff.sfIds.map((id) => this.fixtures.find((f) => f.id === id))
            if (sfs.every((f) => f?.played)) {
              const sfW = sfs.map((f) => ((f!.homeGoals ?? 0) >= (f!.awayGoals ?? 0) ? f!.homeClubId : f!.awayClubId))
              this.italianSerieCPlayoff.finalCreated = true
              this.italianSerieCPlayoff.finalLeg1Id = 'it_sc_po_fin_l1'
              this.italianSerieCPlayoff.finalLeg2Id = 'it_sc_po_fin_l2'
              this.fixtures.push(
                { id: 'it_sc_po_fin_l1', competition: 'it_serie_c_playoff', roundName: 'Play-off Serie C • Final Leg 1', matchday: 3, week: this.currentWeek, isMidweek: true, homeClubId: sfW[1]!, awayClubId: sfW[0]!, played: false },
                { id: 'it_sc_po_fin_l2', competition: 'it_serie_c_playoff', roundName: 'Play-off Serie C • Final Leg 2', matchday: 4, week: this.currentWeek + 1, isMidweek: false, homeClubId: sfW[0]!, awayClubId: sfW[1]!, played: false }
              )
            }
          } else if (this.italianSerieCPlayoff.finalCreated && !this.italianSerieCPlayoff.winnerClubId && this.italianSerieCPlayoff.finalLeg1Id && this.italianSerieCPlayoff.finalLeg2Id) {
            const f1 = this.fixtures.find((f) => f.id === this.italianSerieCPlayoff.finalLeg1Id)
            const f2 = this.fixtures.find((f) => f.id === this.italianSerieCPlayoff.finalLeg2Id)
            if (f1?.played && f2?.played) {
              const agg1 = (f1.homeGoals ?? 0) + (f2.awayGoals ?? 0)
              const agg2 = (f1.awayGoals ?? 0) + (f2.homeGoals ?? 0)
              this.italianSerieCPlayoff.winnerClubId = agg2 >= agg1 ? f2.homeClubId : f2.awayClubId
            }
          }
        }
      }

      // German Cups (DFB-Pokal & DFL-Supercup)
      if (this.germanCups) {
        const scTie = this.germanCups.dflSupercup.ties[0]
        if (scTie?.winnerClubId && !this.germanCups.dflSupercup.championClubId) {
          this.germanCups.dflSupercup.championClubId = scTie.winnerClubId
          this.germanCups.dflSupercup.runnerUpClubId = scTie.loserClubId ?? null
          this.germanCups.dflSupercup.currentRoundKey = 'completed'
          const champ = this.clubs.find((c) => c.id === scTie.winnerClubId)
          if (champ && !champ.trophies?.some((t) => t.competitionName === 'DFL-Supercup' && t.seasons.includes(this.seasonLabel))) {
            const runner = this.clubs.find((c) => c.id === scTie.loserClubId)
            champ.budgetIdr += 20_000_000_000
            champ.reputation = Math.min(99, champ.reputation + 1)
            this.awardClubTrophy(champ, 'DFL-Supercup', 'Piala Domestik', true, this.seasonLabel)
            if (runner) runner.budgetIdr += 10_000_000_000
            this.pushInbox(
              `Juara DFL-Supercup ${this.seasonLabel}: ${champ.name}!`,
              `${champ.name} menjuarai DFL-Supercup setelah menaklukkan ${runner?.name ?? ''} di laga pembuka musim Jerman!`,
              'cup'
            )
          }
        }
        const pokalNewFixtures = advanceDfbPokalRound(this.germanCups.dfbPokal, this.clubs)
        if (pokalNewFixtures.length > 0) this.fixtures.push(...pokalNewFixtures)
        if (this.germanCups.dfbPokal.championClubId) {
          const champ = this.clubs.find((c) => c.id === this.germanCups.dfbPokal.championClubId)
          if (champ && !champ.trophies?.some((t) => t.competitionName === 'DFB-Pokal' && t.seasons.includes(this.seasonLabel))) {
            const runner = this.clubs.find((c) => c.id === this.germanCups.dfbPokal.runnerUpClubId)
            champ.budgetIdr += 65_000_000_000
            champ.reputation = Math.min(99, champ.reputation + 2)
            champ.fanLoyalty = Math.min(100, champ.fanLoyalty + 7)
            this.awardClubTrophy(champ, 'DFB-Pokal', 'Piala Domestik', true, this.seasonLabel)
            if (runner) runner.budgetIdr += 25_000_000_000
            if (champ.id === this.manager.clubId) {
              this.manager.reputation = Math.min(99, this.manager.reputation + 5)
              this.manager.fanLoyalty = Math.min(100, this.manager.fanLoyalty + 8)
              this.manager.trophies.push(`DFB-Pokal ${this.seasonLabel}`)
            }
            this.pushInbox(
              `Juara DFB-Pokal ${this.seasonLabel}: ${champ.name}!`,
              `${champ.name} menjuarai DFB-Pokal setelah menaklukkan ${runner?.name ?? ''} di partai final!`,
              'cup'
            )
          }
        }
      }

      // German U19 DFB-Nachwuchsliga Endrunde Knockout
      if (this.germanU19) {
        const u19GroupDone = ['de_u19_a', 'de_u19_b', 'de_u19_c', 'de_u19_d'].every((k) =>
          this.fixtures.filter((f) => f.competition === k).every((f) => f.played)
        )
        if (u19GroupDone) {
          const u19NewFix = advanceGermanU19Knockout(this.germanU19, {
            de_u19_a: this.getSortedStandings('de_u19_a'),
            de_u19_b: this.getSortedStandings('de_u19_b'),
            de_u19_c: this.getSortedStandings('de_u19_c'),
            de_u19_d: this.getSortedStandings('de_u19_d'),
          })
          if (u19NewFix.length > 0) this.fixtures.push(...u19NewFix)
        }
      }

      // German Promotion/Relegation Play-offs (BL #16 vs 2.BL #3, 2.BL #16 vs 3.Liga #3)
      if (this.germanPlayoffs) {
        const deDone = ['de_bundesliga', 'de_2_bundesliga', 'de_3_liga'].every((k) =>
          this.fixtures.filter((f) => f.competition === k).every((f) => f.played)
        )
        if (deDone) {
          if (!this.germanPlayoffs.created) {
            const t1 = this.getSortedStandings('de_bundesliga')
            const t2 = this.getSortedStandings('de_2_bundesliga')
            const t3 = this.getSortedStandings('de_3_liga')
            const bl16 = t1[15]?.clubId
            const bl2_3 = t2[2]?.clubId
            const bl2_16 = t2[15]?.clubId
            const l3_3 = t3[2]?.clubId
            if (bl16 && bl2_3 && bl2_16 && l3_3) {
              const poFix = createGermanPlayoffFixtures(this.germanPlayoffs, bl16, bl2_3, bl2_16, l3_3)
              this.fixtures.push(...poFix)
            }
          } else {
            const resolveTwoLeg = (l1Id?: string, l2Id?: string): string | undefined => {
              if (!l1Id || !l2Id) return undefined
              const f1 = this.fixtures.find((f) => f.id === l1Id)
              const f2 = this.fixtures.find((f) => f.id === l2Id)
              if (!f1?.played || !f2?.played) return undefined
              const agg1 = (f1.homeGoals ?? 0) + (f2.awayGoals ?? 0)
              const agg2 = (f1.awayGoals ?? 0) + (f2.homeGoals ?? 0)
              return agg2 >= agg1 ? f2.homeClubId : f2.awayClubId
            }
            if (!this.germanPlayoffs.playoff12WinnerId) {
              this.germanPlayoffs.playoff12WinnerId = resolveTwoLeg(
                this.germanPlayoffs.playoff12Leg1Id,
                this.germanPlayoffs.playoff12Leg2Id
              )
            }
            if (!this.germanPlayoffs.playoff23WinnerId) {
              this.germanPlayoffs.playoff23WinnerId = resolveTwoLeg(
                this.germanPlayoffs.playoff23Leg1Id,
                this.germanPlayoffs.playoff23Leg2Id
              )
            }
          }
        }
      }

      // French Cups (Coupe de France & Trophée des Champions)
      if (this.frenchCups) {
        const tcTie = this.frenchCups.tropheeDesChampions.ties[0]
        if (tcTie?.winnerClubId && !this.frenchCups.tropheeDesChampions.championClubId) {
          this.frenchCups.tropheeDesChampions.championClubId = tcTie.winnerClubId
          this.frenchCups.tropheeDesChampions.runnerUpClubId =
            tcTie.winnerClubId === tcTie.homeClubId ? tcTie.awayClubId : tcTie.homeClubId
          this.frenchCups.tropheeDesChampions.currentRoundKey = 'done'
          const champ = this.clubs.find((c) => c.id === tcTie.winnerClubId)
          if (champ && !champ.trophies?.some((t) => t.competitionName === 'Trophée des Champions' && t.seasons.includes(this.seasonLabel))) {
            const runner = this.clubs.find((c) => c.id === this.frenchCups.tropheeDesChampions.runnerUpClubId)
            champ.budgetIdr += 18_000_000_000
            champ.reputation = Math.min(99, champ.reputation + 1)
            const tcFix = tcTie.fixtureId ? this.fixtures.find((f) => f.id === tcTie.fixtureId) : undefined
            this.awardTrophyImmediately({
              competitionId: 'fr_trophee_des_champions',
              competitionName: 'Trophée des Champions',
              winnerClubId: champ.id,
              category: 'Piala Domestik',
              winDate: tcFix ? this.getFixtureExactDate(tcFix) : undefined,
            })
            if (runner) runner.budgetIdr += 9_000_000_000
            this.pushInbox(
              `Juara Trophée des Champions ${this.seasonLabel}: ${champ.name}!`,
              `${champ.name} menjuarai Trophée des Champions setelah mengalahkan ${runner?.name ?? ''} di laga pembuka musim Prancis!`,
              'cup'
            )
          }
        }
        const cdfNewFix = advanceCoupeDeFranceRound(this.frenchCups.coupeDeFrance, this.clubs, this.fixtures)
        if (cdfNewFix.length > 0) this.fixtures.push(...cdfNewFix)
        if (this.frenchCups.coupeDeFrance.championClubId) {
          const champ = this.clubs.find((c) => c.id === this.frenchCups.coupeDeFrance.championClubId)
          if (champ && !champ.trophies?.some((t) => t.competitionName === 'Coupe de France' && t.seasons.includes(this.seasonLabel))) {
            const runner = this.clubs.find((c) => c.id === this.frenchCups.coupeDeFrance.runnerUpClubId)
            champ.budgetIdr += 55_000_000_000
            champ.reputation = Math.min(99, champ.reputation + 2)
            champ.fanLoyalty = Math.min(100, champ.fanLoyalty + 7)
            this.awardTrophyImmediately({
              competitionId: 'fr_coupe_de_france',
              competitionName: 'Coupe de France',
              winnerClubId: champ.id,
              category: 'Piala Domestik',
            })
            if (runner) runner.budgetIdr += 22_000_000_000
            if (champ.id === this.manager.clubId) {
              this.manager.reputation = Math.min(99, this.manager.reputation + 5)
              this.manager.fanLoyalty = Math.min(100, this.manager.fanLoyalty + 8)
              this.manager.trophies.push(`Coupe de France ${this.seasonLabel}`)
            }
            this.pushInbox(
              `Juara Coupe de France ${this.seasonLabel}: ${champ.name}!`,
              `${champ.name} menjuarai Coupe de France setelah menaklukkan ${runner?.name ?? ''} di Stade de France!`,
              'cup'
            )
          }
        }
      }

      // French Championnat National U19 Play-off (8 Besar)
      if (this.frenchU19) {
        if (!this.frenchU19.knockoutCreated) {
          const u19GroupDone = ['fr_u19_a', 'fr_u19_b', 'fr_u19_c', 'fr_u19_d'].every((k) =>
            this.fixtures.filter((f) => f.competition === k).every((f) => f.played)
          )
          if (u19GroupDone) {
            const u19KoFix = createFrenchU19KnockoutTies(this.frenchU19, this.standings, this.seasonYear)
            if (u19KoFix.length > 0) this.fixtures.push(...u19KoFix)
          }
        } else {
          const u19AdvFix = advanceFrenchU19Knockout(this.frenchU19, this.fixtures, this.seasonYear)
          if (u19AdvFix.length > 0) this.fixtures.push(...u19AdvFix)
        }
      }

      // French Promotion/Relegation Play-offs & Barrages 2 Leg
      if (this.frenchPlayoffs) {
        const frDone = ['fr_ligue_1', 'fr_ligue_2', 'fr_ligue_3'].every((k) =>
          this.fixtures.filter((f) => f.competition === k).every((f) => f.played)
        )
        if (frDone) {
          if (!this.frenchPlayoffs.ligue2PrelimCreated && !this.frenchPlayoffs.barrage23Created) {
            const { bracket, fixtures: poFix } = createFrenchPlayoffs(this.standings, this.seasonYear)
            this.frenchPlayoffs = bracket
            if (poFix.length > 0) this.fixtures.push(...poFix)
          } else {
            const advFix = advanceFrenchPlayoffs(this.frenchPlayoffs, this.standings, this.fixtures, this.seasonYear)
            if (advFix.length > 0) this.fixtures.push(...advFix)
          }
        }
      }

      // Dutch Cups (Johan Cruyff Shield & KNVB Beker), O21 Divisie 1, & Na-competitie / Jong Play-offs
      if (this.dutchCups) {
        const jcsTie = this.dutchCups.johanCruyffShield.ties[0]
        if (jcsTie?.winnerClubId && !this.dutchCups.johanCruyffShield.championClubId) {
          this.dutchCups.johanCruyffShield.championClubId = jcsTie.winnerClubId
          this.dutchCups.johanCruyffShield.runnerUpClubId =
            jcsTie.winnerClubId === jcsTie.homeClubId ? jcsTie.awayClubId : jcsTie.homeClubId
          this.dutchCups.johanCruyffShield.currentRoundKey = 'done'
          const champ = this.clubs.find((c) => c.id === jcsTie.winnerClubId)
          if (champ) {
            const runner = this.clubs.find((c) => c.id === this.dutchCups.johanCruyffShield.runnerUpClubId)
            const jcsFix = jcsTie.fixtureId ? this.fixtures.find((f) => f.id === jcsTie.fixtureId) : undefined
            const awarded = this.awardTrophyImmediately({
              competitionId: 'nl_johan_cruyff_shield',
              competitionName: 'Johan Cruyff Shield',
              winnerClubId: champ.id,
              category: 'Piala Domestik',
              winDate: jcsFix ? this.getFixtureExactDate(jcsFix) : undefined,
            })
            if (awarded) {
              champ.budgetIdr += 15_000_000_000
              champ.reputation = Math.min(99, champ.reputation + 1)
              if (runner) runner.budgetIdr += 7_500_000_000
              this.pushInbox(
                `Juara Johan Cruyff Shield ${this.seasonLabel}: ${champ.name}!`,
                `${champ.name} menjuarai Johan Cruyff Shield setelah mengalahkan ${runner?.name ?? ''} di laga pembuka musim Belanda!`,
                'cup'
              )
            }
          }
        }
        const knvbNewFix = advanceKnvbBekerRound(this.dutchCups.knvbBeker, this.clubs, this.fixtures)
        if (knvbNewFix.length > 0) this.fixtures.push(...knvbNewFix)
        if (this.dutchCups.knvbBeker.championClubId) {
          const champ = this.clubs.find((c) => c.id === this.dutchCups.knvbBeker.championClubId)
          if (champ) {
            const runner = this.clubs.find((c) => c.id === this.dutchCups.knvbBeker.runnerUpClubId)
            const awarded = this.awardTrophyImmediately({
              competitionId: 'nl_knvb_beker',
              competitionName: 'KNVB Beker',
              winnerClubId: champ.id,
              category: 'Piala Domestik',
            })
            if (awarded) {
              champ.budgetIdr += 45_000_000_000
              champ.reputation = Math.min(99, champ.reputation + 2)
              champ.fanLoyalty = Math.min(100, champ.fanLoyalty + 6)
              if (runner) runner.budgetIdr += 18_000_000_000
              if (champ.id === this.manager.clubId) {
                this.manager.reputation = Math.min(99, this.manager.reputation + 5)
              }
              this.pushInbox(
                `Juara KNVB Beker ${this.seasonLabel}: ${champ.name}!`,
                `${champ.name} menjuarai KNVB Beker di De Kuip setelah mengalahkan ${runner?.name ?? ''}!`,
                'cup'
              )
            }
          }
        }
      }

      if (this.dutchO21) {
        if (!this.dutchO21.fallChampionClubId) {
          const fallFix = this.fixtures.filter((f) => f.competition === 'nl_o21_fall')
          if (fallFix.length > 0 && fallFix.every((f) => f.played)) {
            this.dutchO21.fallChampionClubId = this.getSortedStandings('nl_o21_fall')[0]?.clubId ?? null
          }
        }
        if (!this.dutchO21.springChampionClubId) {
          const springFix = this.fixtures.filter((f) => f.competition === 'nl_o21_spring')
          if (springFix.length > 0 && springFix.every((f) => f.played)) {
            this.dutchO21.springChampionClubId = this.getSortedStandings('nl_o21_spring')[0]?.clubId ?? null
          }
        }
        if (this.dutchO21.fallChampionClubId && this.dutchO21.springChampionClubId && !this.dutchO21.championClubId) {
          if (this.dutchO21.fallChampionClubId === this.dutchO21.springChampionClubId) {
            this.dutchO21.championClubId = this.dutchO21.fallChampionClubId
            this.dutchO21.runnerUpClubId =
              this.getSortedStandings('nl_o21_spring').find((r) => r.clubId !== this.dutchO21.championClubId)?.clubId ?? null
          } else if (!this.dutchO21.finalCreated) {
            this.dutchO21.finalCreated = true
            const fid = `nl_o21_final_${this.dutchO21.fallChampionClubId}_${this.dutchO21.springChampionClubId}`
            this.dutchO21.finalFixtureId = fid
            this.fixtures.push({
              id: fid,
              competition: 'nl_o21_final',
              roundName: 'Final Nasional O21 Divisie 1',
              matchday: 1,
              week: 35,
              isMidweek: true,
              homeClubId: this.dutchO21.fallChampionClubId,
              awayClubId: this.dutchO21.springChampionClubId,
              played: false,
            })
          }
        }
        if (this.dutchO21.championClubId) {
          this.awardTrophyImmediately({
            competitionId: 'nl_o21',
            competitionName: 'O21 Divisie 1',
            winnerClubId: this.dutchO21.championClubId,
            category: 'Liga Domestik',
          })
        }
      }

      if (this.dutchPlayoffs) {
        const nlDone = ['nl_eredivisie', 'nl_eerste_divisie', 'nl_tweede_divisie'].every((k) => {
          const list = this.fixtures.filter((f) => f.competition === k)
          return list.length > 0 && list.every((f) => f.played)
        })
        if (nlDone) {
          if (!this.dutchPlayoffs.naCompetitieCreated) {
            this.dutchPlayoffs.naCompetitieCreated = true
            const ereTable = this.getSortedStandings('nl_eredivisie')
            const eersteTable = this.getSortedStandings('nl_eerste_divisie')
            const ere16 = ereTable[15]?.clubId
            const nlClubMap = new Map(this.clubs.map((c) => [c.id, c]))
            const nonJong = eersteTable.filter((r) => !nlClubMap.get(r.clubId)?.isReserveTeam)
            // Top 2 non-Jong promote automatically; next 3 non-Jong + Eredivisie #16 enter Na-competitie semis
            const candidates = nonJong.slice(2, 5).map((r) => r.clubId)
            if (ere16 && candidates.length >= 3) {
              const s1 = makeTwoLegTie('nl_na_sf1', 'nl_na_competitie', 'Na-competitie Semifinal 1', ere16, candidates[2]!, 39, 40)
              const s2 = makeTwoLegTie('nl_na_sf2', 'nl_na_competitie', 'Na-competitie Semifinal 2', candidates[0]!, candidates[1]!, 39, 40)
              this.dutchPlayoffs.semis = [s1.tie, s2.tie]
              this.fixtures.push(...s1.fixtures, ...s2.fixtures)
            }
          } else if (!this.dutchPlayoffs.naCompetitieFinalCreated && this.dutchPlayoffs.semis.length === 2) {
            const [sf1, sf2] = this.dutchPlayoffs.semis
            if (sf1?.winnerClubId && sf2?.winnerClubId) {
              this.dutchPlayoffs.naCompetitieFinalCreated = true
              const fin = makeTwoLegTie('nl_na_final', 'nl_na_competitie', 'Final Na-competitie', sf1.winnerClubId, sf2.winnerClubId, 41, 42)
              this.dutchPlayoffs.finalTie = fin.tie
              this.fixtures.push(...fin.fixtures)
            }
          } else if (this.dutchPlayoffs.finalTie?.winnerClubId && !this.dutchPlayoffs.promotedToEredivisieId) {
            const ere16 = this.getSortedStandings('nl_eredivisie')[15]?.clubId
            const winnerId = this.dutchPlayoffs.finalTie.winnerClubId
            if (ere16 && winnerId !== ere16) {
              this.dutchPlayoffs.promotedToEredivisieId = winnerId
              this.dutchPlayoffs.relegatedFromEredivisieId = ere16
            }
          }

          if (!this.dutchPlayoffs.jongPlayoffCreated && this.dutchO21?.championClubId) {
            const tweedeTable = this.getSortedStandings('nl_tweede_divisie')
            const nlClubMap = new Map(this.clubs.map((c) => [c.id, c]))
            const jongInTweede = tweedeTable.filter((r) => nlClubMap.get(r.clubId)?.isReserveTeam)
            const lowestJong = jongInTweede[jongInTweede.length - 1]?.clubId
            if (lowestJong) {
              this.dutchPlayoffs.jongPlayoffCreated = true
              const jp = makeTwoLegTie('nl_jong_po', 'nl_jong_playoff', 'Play-off Promosi Jong / O21', lowestJong, this.dutchO21.championClubId, 40, 41)
              this.dutchPlayoffs.jongTie = jp.tie
              this.fixtures.push(...jp.fixtures)
            }
          } else if (this.dutchPlayoffs.jongTie?.winnerClubId && !this.dutchPlayoffs.o21PromotedToTweedeId) {
            const winnerId = this.dutchPlayoffs.jongTie.winnerClubId
            if (winnerId === this.dutchO21?.championClubId) {
              this.dutchPlayoffs.o21PromotedToTweedeId = winnerId
              this.dutchPlayoffs.jongRelegatedFromTweedeId = this.dutchPlayoffs.jongTie.loserClubId ?? null
            }
          }
        }
      }

      // South Korea Cups (Korean Super Cup & Korea Cup), K League 1 Split, & K1-K2 / K3-K4 Play-offs
      if (this.koreanCups) {
        const scTie = this.koreanCups.superCup.ties[0]
        if (scTie?.winnerClubId && !this.koreanCups.superCup.championClubId) {
          this.koreanCups.superCup.championClubId = scTie.winnerClubId
          this.koreanCups.superCup.runnerUpClubId =
            scTie.winnerClubId === scTie.homeClubId ? scTie.awayClubId : scTie.homeClubId
          this.koreanCups.superCup.currentRoundKey = 'done'
          const champ = this.clubs.find((c) => c.id === scTie.winnerClubId)
          if (champ) {
            const runner = this.clubs.find((c) => c.id === this.koreanCups.superCup.runnerUpClubId)
            const scFix = scTie.fixtureId ? this.fixtures.find((f) => f.id === scTie.fixtureId) : undefined
            const awarded = this.awardTrophyImmediately({
              competitionId: 'kr_super_cup',
              competitionName: 'Korean Super Cup',
              winnerClubId: champ.id,
              category: 'Piala Domestik',
              winDate: scFix ? this.getFixtureExactDate(scFix) : undefined,
            })
            if (awarded) {
              champ.budgetIdr += 12_000_000_000
              champ.reputation = Math.min(99, champ.reputation + 1)
              if (runner) runner.budgetIdr += 6_000_000_000
              this.pushInbox(
                `Juara Korean Super Cup ${this.seasonLabel}: ${champ.name}!`,
                `${champ.name} menjuarai Korean Super Cup setelah mengalahkan ${runner?.name ?? ''} di laga pembuka musim Korea Selatan!`,
                'cup'
              )
            }
          }
        }
        const krCupNewFix = advanceKoreaCupRound(this.koreanCups.koreaCup, this.clubs, this.fixtures)
        if (krCupNewFix.length > 0) this.fixtures.push(...krCupNewFix)
        if (this.koreanCups.koreaCup.championClubId) {
          const champ = this.clubs.find((c) => c.id === this.koreanCups.koreaCup.championClubId)
          if (champ) {
            const runner = this.clubs.find((c) => c.id === this.koreanCups.koreaCup.runnerUpClubId)
            const awarded = this.awardTrophyImmediately({
              competitionId: 'kr_korea_cup',
              competitionName: 'Korea Cup',
              winnerClubId: champ.id,
              category: 'Piala Domestik',
            })
            if (awarded) {
              champ.budgetIdr += 35_000_000_000
              champ.reputation = Math.min(99, champ.reputation + 2)
              champ.fanLoyalty = Math.min(100, champ.fanLoyalty + 6)
              if (runner) runner.budgetIdr += 15_000_000_000
              if (champ.id === this.manager.clubId) {
                this.manager.reputation = Math.min(99, this.manager.reputation + 5)
              }
              this.pushInbox(
                `Juara Korea Cup ${this.seasonLabel}: ${champ.name}!`,
                `${champ.name} menjuarai Korea Cup setelah mengalahkan ${runner?.name ?? ''}!`,
                'cup'
              )
            }
          }
        }
      }

      if (this.koreanPlayoffs) {
        if (!this.koreanPlayoffs.splitCreated) {
          const k1RegFix = this.fixtures.filter((f) => f.competition === 'kr_k_league_1')
          if (k1RegFix.length > 0 && k1RegFix.every((f) => f.played)) {
            const sortedK1 = this.getSortedStandings('kr_k_league_1')
            const finalAIds = sortedK1.slice(0, 6).map((r) => r.clubId)
            const finalBIds = sortedK1.slice(6, 12).map((r) => r.clubId)
            if (finalAIds.length === 6 && finalBIds.length === 6) {
              this.koreanPlayoffs.splitCreated = true
              this.koreanPlayoffs.finalAClubIds = finalAIds
              this.koreanPlayoffs.finalBClubIds = finalBIds
              const copyRows = (ids: string[]) => {
                const res: Record<string, LeagueStandingRow> = {}
                for (const id of ids) {
                  const row = this.standings['kr_k_league_1']?.[id]
                  if (row) res[id] = { ...row, form: [...row.form] }
                }
                return res
              }
              this.standings['kr_k_league_1_final_a'] = copyRows(finalAIds)
              this.standings['kr_k_league_1_final_b'] = copyRows(finalBIds)
              const maxRegWeek = k1RegFix.reduce((mx, f) => Math.max(mx, f.week), 0)
              const splitStartWeek = Math.max(this.currentWeek + 1, maxRegWeek + 1)
              this.fixtures.push(...generateK1SplitFixtures(finalAIds, finalBIds, splitStartWeek))
            }
          }
        }

        const k1SplitFixtures = this.fixtures.filter(
          (f) => f.competition === 'kr_k_league_1_final_a' || f.competition === 'kr_k_league_1_final_b'
        )
        const k1SplitDone =
          this.koreanPlayoffs.splitCreated &&
          k1SplitFixtures.length > 0 &&
          k1SplitFixtures.every((f) => f.played)
        const k2Done = (() => {
          const list = this.fixtures.filter((f) => f.competition === 'kr_k_league_2')
          return list.length > 0 && list.every((f) => f.played)
        })()

        if (k1SplitDone) {
          const k1ChampId = this.getSortedStandings('kr_k_league_1_final_a')[0]?.clubId
          if (k1ChampId) {
            this.awardTrophyImmediately({
              competitionId: 'kr_k_league_1',
              competitionName: 'K League 1',
              season: this.seasonLabel,
              winnerClubId: k1ChampId,
              category: 'Liga Domestik',
            })
          }
        }

        if (k1SplitDone && k2Done) {
          const k1Table = this.getSortedStandings('kr_k_league_1')
          const k2Table = this.getSortedStandings('kr_k_league_2')
          const maxSplitWeek = k1SplitFixtures.reduce((mx, f) => Math.max(mx, f.week), 38)
          const poBaseWeek = Math.max(this.currentWeek + 1, maxSplitWeek + 1)
          if (!this.koreanPlayoffs.k2PrelimCreated && k2Table.length >= 5) {
            this.koreanPlayoffs.k2PrelimCreated = true
            const { tie, fixture } = makeKrSingleTie('kr_k2_prelim', 'Play-off K League 2 (P4 vs P5)', k2Table[3]!.clubId, k2Table[4]!.clubId, poBaseWeek)
            this.koreanPlayoffs.k2PrelimTie = tie
            this.fixtures.push(fixture)
          } else if (this.koreanPlayoffs.k2PrelimTie?.winnerClubId && !this.koreanPlayoffs.k2FinalCreated && k2Table.length >= 3) {
            this.koreanPlayoffs.k2FinalCreated = true
            const { tie, fixture } = makeKrSingleTie('kr_k2_final', 'Final Play-off K League 2 (P3 vs Pemenang)', k2Table[2]!.clubId, this.koreanPlayoffs.k2PrelimTie.winnerClubId, Math.max(this.currentWeek + 1, poBaseWeek + 1))
            this.koreanPlayoffs.k2FinalTie = tie
            this.fixtures.push(fixture)
          } else if (this.koreanPlayoffs.k2FinalTie?.winnerClubId && !this.koreanPlayoffs.k1K2PlayoffsCreated && k1Table.length >= 11) {
            this.koreanPlayoffs.k1K2PlayoffsCreated = true
            const leg1Week = Math.max(this.currentWeek + 1, poBaseWeek + 2)
            const leg2Week = leg1Week + 1
            const po1 = makeKrTwoLegTie('kr_po1', 'Play-off K1/K2 (K1 P11 vs K2 P2)', k1Table[10]!.clubId, k2Table[1]!.clubId, leg1Week, leg2Week)
            const po2 = makeKrTwoLegTie('kr_po2', 'Play-off K1/K2 (K1 P10 vs Pemenang PO K2)', k1Table[9]!.clubId, this.koreanPlayoffs.k2FinalTie.winnerClubId, leg1Week, leg2Week)
            this.koreanPlayoffs.po1Tie = po1.tie
            this.koreanPlayoffs.po2Tie = po2.tie
            this.fixtures.push(...po1.fixtures, ...po2.fixtures)
          }
          for (const poTie of [this.koreanPlayoffs.po1Tie, this.koreanPlayoffs.po2Tie]) {
            if (poTie?.winnerClubId && poTie.winnerClubId !== poTie.homeClubId) {
              if (!this.koreanPlayoffs.promotedToK1.includes(poTie.winnerClubId)) {
                this.koreanPlayoffs.promotedToK1.push(poTie.winnerClubId)
                this.koreanPlayoffs.relegatedFromK1.push(poTie.homeClubId)
              }
            }
          }
        }
      }

      // Saudi Cups (King's Cup & Saudi Super Cup) & First Division Play-off (3-6)
      if (this.saudiCups) {
        const saCupFix = advanceSaudiCups(this.saudiCups, this.fixtures, this.clubs)
        if (saCupFix.newFixtures.length > 0) this.fixtures.push(...saCupFix.newFixtures)

        if (this.saudiCups.superCup.championClubId) {
          const champ = this.clubs.find((c) => c.id === this.saudiCups.superCup.championClubId)
          if (champ && !champ.trophies?.some((t) => t.competitionName === 'Saudi Super Cup' && t.seasons.includes(this.seasonLabel))) {
            const runner = this.clubs.find((c) => c.id === this.saudiCups.superCup.runnerUpClubId)
            champ.budgetIdr += 18_000_000_000
            champ.reputation = Math.min(99, champ.reputation + 1)
            this.awardClubTrophy(champ, 'Saudi Super Cup', 'Piala Domestik', true, this.seasonLabel)
            if (runner) runner.budgetIdr += 9_000_000_000
            this.pushInbox(
              `Juara Saudi Super Cup ${this.seasonLabel}: ${champ.name}!`,
              `${champ.name} menjuarai Saudi Super Cup setelah mengalahkan ${runner?.name ?? ''} di partai final!`,
              'cup'
            )
          }
        }

        if (this.saudiCups.kingsCup.championClubId) {
          const champ = this.clubs.find((c) => c.id === this.saudiCups.kingsCup.championClubId)
          if (champ && !champ.trophies?.some((t) => t.competitionName === "King's Cup" && t.seasons.includes(this.seasonLabel))) {
            const runner = this.clubs.find((c) => c.id === this.saudiCups.kingsCup.runnerUpClubId)
            champ.budgetIdr += 55_000_000_000
            champ.reputation = Math.min(99, champ.reputation + 2)
            champ.fanLoyalty = Math.min(100, champ.fanLoyalty + 7)
            this.awardClubTrophy(champ, "King's Cup", 'Piala Domestik', true, this.seasonLabel)
            if (runner) runner.budgetIdr += 22_000_000_000
            if (champ.id === this.manager.clubId) {
              this.manager.reputation = Math.min(99, this.manager.reputation + 5)
              this.manager.fanLoyalty = Math.min(100, this.manager.fanLoyalty + 8)
              this.manager.trophies.push(`King's Cup ${this.seasonLabel}`)
            }
            this.pushInbox(
              `Juara King's Cup ${this.seasonLabel}: ${champ.name}!`,
              `${champ.name} menjuarai King's Cup Arab Saudi setelah mengalahkan ${runner?.name ?? ''} di partai final!`,
              'cup'
            )
          }
        }
      }

      if (this.saudiPlayoffs) {
        const div1Done = this.fixtures.filter((f) => f.competition === 'sa_first_division').every((f) => f.played)
        if (div1Done) {
          if (!this.saudiPlayoffs.created) {
            const tDiv1 = this.getSortedStandings('sa_first_division')
            const { bracket, fixtures: poFix } = buildSaudiFirstDivisionPlayoff(tDiv1, Math.max(41, this.currentWeek))
            this.saudiPlayoffs = bracket
            if (poFix.length > 0) this.fixtures.push(...poFix)
          } else {
            const sf1 = this.saudiPlayoffs.sf1FixtureId
              ? this.fixtures.find((f) => f.id === this.saudiPlayoffs.sf1FixtureId)
              : undefined
            const sf2 = this.saudiPlayoffs.sf2FixtureId
              ? this.fixtures.find((f) => f.id === this.saudiPlayoffs.sf2FixtureId)
              : undefined
            if (sf1?.played && sf1.winnerClubId && !this.saudiPlayoffs.sf1WinnerId) {
              this.saudiPlayoffs.sf1WinnerId = sf1.winnerClubId
            }
            if (sf2?.played && sf2.winnerClubId && !this.saudiPlayoffs.sf2WinnerId) {
              this.saudiPlayoffs.sf2WinnerId = sf2.winnerClubId
            }
            if (
              this.saudiPlayoffs.sf1WinnerId &&
              this.saudiPlayoffs.sf2WinnerId &&
              !this.saudiPlayoffs.finalFixtureId
            ) {
              const w1 = this.saudiPlayoffs.sf1WinnerId
              const w2 = this.saudiPlayoffs.sf2WinnerId
              const fId = `sa_po_final_${w1}_${w2}`
              this.saudiPlayoffs.finalFixtureId = fId
              this.fixtures.push({
                id: fId,
                competition: 'sa_first_division_playoff',
                roundName: 'Play-off Promosi SPL — Final (Netral)',
                matchday: 2,
                week: Math.max(42, this.currentWeek),
                isMidweek: true,
                homeClubId: w1,
                awayClubId: w2,
                played: false,
              })
            }
            if (this.saudiPlayoffs.finalFixtureId && !this.saudiPlayoffs.winnerClubId) {
              const fFix = this.fixtures.find((f) => f.id === this.saudiPlayoffs.finalFixtureId)
              if (fFix?.played && fFix.winnerClubId) {
                this.saudiPlayoffs.winnerClubId = fFix.winnerClubId
              }
            }
          }
        }
      }

      // Morocco Cups (Coupe du Trône & Coupe d'Excellence) & 2-Leg Play-offs (13-14 vs 3-4)
      if (this.moroccoCups) {
        const maCupFix = advanceMoroccoCups(this.moroccoCups, this.fixtures, this.clubs)
        if (maCupFix.length > 0) this.fixtures.push(...maCupFix)

        if (this.moroccoCups.coupeDuTrone.championClubId) {
          const champ = this.clubs.find((c) => c.id === this.moroccoCups.coupeDuTrone.championClubId)
          if (champ && !champ.trophies?.some((t) => t.competitionName === 'Coupe du Trône' && t.seasons.includes(this.seasonLabel))) {
            const runner = this.clubs.find((c) => c.id === this.moroccoCups.coupeDuTrone.runnerUpClubId)
            champ.budgetIdr += 18_000_000_000
            champ.reputation = Math.min(99, champ.reputation + 2)
            champ.fanLoyalty = Math.min(100, champ.fanLoyalty + 7)
            this.awardClubTrophy(champ, 'Coupe du Trône', 'Piala Domestik', true, this.seasonLabel)
            if (runner) runner.budgetIdr += 8_000_000_000
            if (champ.id === this.manager.clubId) {
              this.manager.reputation = Math.min(99, this.manager.reputation + 5)
              this.manager.fanLoyalty = Math.min(100, this.manager.fanLoyalty + 8)
              this.manager.trophies.push(`Coupe du Trône ${this.seasonLabel}`)
            }
            this.pushInbox(
              `Juara Coupe du Trône ${this.seasonLabel}: ${champ.name}!`,
              `${champ.name} menjuarai Coupe du Trône Maroko setelah mengalahkan ${runner?.name ?? ''} di partai final!`,
              'cup'
            )
          }
        }

        if (this.moroccoCups.coupeExcellence.championClubId) {
          const champ = this.clubs.find((c) => c.id === this.moroccoCups.coupeExcellence.championClubId)
          if (champ && !champ.trophies?.some((t) => t.competitionName === "Coupe d'Excellence" && t.seasons.includes(this.seasonLabel))) {
            const runner = this.clubs.find((c) => c.id === this.moroccoCups.coupeExcellence.runnerUpClubId)
            champ.budgetIdr += 10_000_000_000
            champ.reputation = Math.min(99, champ.reputation + 1)
            this.awardClubTrophy(champ, "Coupe d'Excellence", 'Piala Domestik', true, this.seasonLabel)
            if (runner) runner.budgetIdr += 4_500_000_000
            this.pushInbox(
              `Juara Coupe d'Excellence ${this.seasonLabel}: ${champ.name}!`,
              `${champ.name} menjuarai Coupe d'Excellence U-23 Maroko setelah mengalahkan ${runner?.name ?? ''} di final!`,
              'cup'
            )
          }
        }
      }

      if (this.moroccoPlayoffs) {
        const maDone = ['ma_botola_pro', 'ma_botola_2'].every((k) =>
          this.fixtures.filter((f) => f.competition === k).every((f) => f.played)
        )
        if (maDone) {
          if (!this.moroccoPlayoffs.created) {
            const tPro = this.getSortedStandings('ma_botola_pro')
            const tDiv2 = this.getSortedStandings('ma_botola_2')
            const { bracket, fixtures: poFix } = buildMoroccoPlayoffs(tPro, tDiv2, Math.max(37, this.currentWeek))
            this.moroccoPlayoffs = bracket
            if (poFix.length > 0) this.fixtures.push(...poFix)
          } else {
            const resolveMaTwoLeg = (l1Id?: string, l2Id?: string): string | undefined => {
              if (!l1Id || !l2Id) return undefined
              const f1 = this.fixtures.find((f) => f.id === l1Id)
              const f2 = this.fixtures.find((f) => f.id === l2Id)
              if (!f1?.played || !f2?.played) return undefined
              const aggPro = (f1.awayGoals ?? 0) + (f2.homeGoals ?? 0)
              const aggDiv2 = (f1.homeGoals ?? 0) + (f2.awayGoals ?? 0)
              return aggDiv2 > aggPro ? f2.awayClubId : f2.homeClubId
            }
            if (!this.moroccoPlayoffs.po1WinnerId) {
              this.moroccoPlayoffs.po1WinnerId = resolveMaTwoLeg(
                this.moroccoPlayoffs.po1Leg1Id,
                this.moroccoPlayoffs.po1Leg2Id
              ) ?? null
            }
            if (!this.moroccoPlayoffs.po2WinnerId) {
              this.moroccoPlayoffs.po2WinnerId = resolveMaTwoLeg(
                this.moroccoPlayoffs.po2Leg1Id,
                this.moroccoPlayoffs.po2Leg2Id
              ) ?? null
            }
          }
        }
      }

      // Argentina Cups, Apertura/Clausura Playoffs, Primera Nacional Final/Reducido & Proyección
      if (this.argentinaCups && this.argentinaPlayoffs && this.argentinaProyeccion) {
        const arClubMap = new Map(this.allManageableClubs.map((c) => [c.id, c]))
        const arFixMap = new Map(this.fixtures.map((f) => [f.id, f]))

        const syncAndAdvanceArKnockout = (
          state: { ties: Array<{ fixtureId?: string; roundKey: string; winnerClubId?: string | null; loserClubId?: string | null }>; championClubId: string | null; runnerUpClubId: string | null; currentRoundKey: string },
          rounds: ReadonlyArray<{ key: string; label: string; week: number }>,
          cupKey: 'ar_copa_argentina' | 'ar_trofeo_campeones' | 'ar_supercopa_argentina' | 'ar_supercopa_internacional' | 'ar_liga_po' | 'ar_pn_final' | 'ar_pn_reducido' | 'ar_proyeccion_ko',
          prefix: string,
          isNeutral: boolean
        ) => {
          for (const tie of state.ties) {
            if (tie.winnerClubId) continue
            const fx = tie.fixtureId ? arFixMap.get(tie.fixtureId) : undefined
            if (fx?.played && fx.winnerClubId) {
              tie.winnerClubId = fx.winnerClubId
              tie.loserClubId = fx.winnerClubId === fx.homeClubId ? fx.awayClubId : fx.homeClubId
            }
          }
          const curTies = state.ties.filter((t) => t.roundKey === state.currentRoundKey)
          if (curTies.length > 0 && curTies.every((t) => Boolean(t.winnerClubId))) {
            const curIdx = rounds.findIndex((r) => r.key === state.currentRoundKey)
            if (curIdx >= 0 && curIdx < rounds.length - 1) {
              const nextRound = rounds[curIdx + 1]!
              const winners = curTies.map((t) => t.winnerClubId!).filter(Boolean)
              const built = buildArgentinaKnockoutPairsFromIds(
                cupKey,
                prefix,
                nextRound.key,
                nextRound.label,
                nextRound.week,
                isNeutral,
                winners,
                arClubMap
              )
              state.ties.push(...built.ties)
              state.currentRoundKey = nextRound.key
              this.fixtures.push(...built.fixtures)
              for (const nf of built.fixtures) arFixMap.set(nf.id, nf)
            } else if (!state.championClubId && curTies[0]?.winnerClubId) {
              state.championClubId = curTies[0].winnerClubId
              state.runnerUpClubId = curTies[0].loserClubId ?? null
            }
          }
        }

        // 1. Copa Argentina
        syncAndAdvanceArKnockout(this.argentinaCups.copaArgentina, COPA_ARGENTINA_ROUNDS, 'ar_copa_argentina', 'ar_copa', true)
        // 2. Supercopa Argentina & Supercopa Internacional
        syncAndAdvanceArKnockout(this.argentinaCups.supercopaArgentina, [{ key: 'final', label: 'Supercopa Argentina', week: 2 }], 'ar_supercopa_argentina', 'ar_sc_arg', true)
        syncAndAdvanceArKnockout(this.argentinaCups.supercopaInternacional, [{ key: 'final', label: 'Supercopa Internacional', week: 3 }], 'ar_supercopa_internacional', 'ar_sc_intl', true)

        // 3. Torneo Apertura Playoffs (Zona A & B finished)
        const apDone = ['ar_apertura_a', 'ar_apertura_b'].every((k) => {
          const fs = this.fixtures.filter((f) => f.competition === k)
          return fs.length > 0 && fs.every((f) => f.played)
        })
        if (apDone) {
          if (this.argentinaPlayoffs.aperturaPo.ties.length === 0) {
            const built = buildArgentinaZonePlayoffR16(
              'ar_liga_po',
              'ar_ap_po',
              APERTURA_PO_ROUNDS[0].label,
              Math.max(16, this.currentWeek),
              this.getSortedStandings('ar_apertura_a'),
              this.getSortedStandings('ar_apertura_b'),
              arClubMap
            )
            this.argentinaPlayoffs.aperturaPo.ties = built.ties
            this.argentinaPlayoffs.aperturaPo.currentRoundKey = 'r16'
            this.fixtures.push(...built.fixtures)
          } else {
            syncAndAdvanceArKnockout(this.argentinaPlayoffs.aperturaPo, APERTURA_PO_ROUNDS, 'ar_liga_po', 'ar_ap_po', false)
            if (this.argentinaPlayoffs.aperturaPo.championClubId && !this.argentinaPlayoffs.aperturaChampionId) {
              this.argentinaPlayoffs.aperturaChampionId = this.argentinaPlayoffs.aperturaPo.championClubId
            }
          }
        }

        // 4. Torneo Clausura Playoffs (Zona A & B finished)
        const clDone = ['ar_clausura_a', 'ar_clausura_b'].every((k) => {
          const fs = this.fixtures.filter((f) => f.competition === k)
          return fs.length > 0 && fs.every((f) => f.played)
        })
        if (clDone) {
          if (this.argentinaPlayoffs.clausuraPo.ties.length === 0) {
            const built = buildArgentinaZonePlayoffR16(
              'ar_liga_po',
              'ar_cl_po',
              CLAUSURA_PO_ROUNDS[0].label,
              Math.max(35, this.currentWeek),
              this.getSortedStandings('ar_clausura_a'),
              this.getSortedStandings('ar_clausura_b'),
              arClubMap
            )
            this.argentinaPlayoffs.clausuraPo.ties = built.ties
            this.argentinaPlayoffs.clausuraPo.currentRoundKey = 'r16'
            this.fixtures.push(...built.fixtures)
          } else {
            syncAndAdvanceArKnockout(this.argentinaPlayoffs.clausuraPo, CLAUSURA_PO_ROUNDS, 'ar_liga_po', 'ar_cl_po', false)
            if (this.argentinaPlayoffs.clausuraPo.championClubId && !this.argentinaPlayoffs.clausuraChampionId) {
              this.argentinaPlayoffs.clausuraChampionId = this.argentinaPlayoffs.clausuraPo.championClubId
            }
          }
        }

        // 5. Trofeo de Campeones (Apertura vs Clausura champ, fallback Tabla Anual)
        if (
          this.argentinaPlayoffs.aperturaChampionId &&
          this.argentinaPlayoffs.clausuraChampionId &&
          this.argentinaCups.trofeoCampeones.ties.length === 0
        ) {
          const c1 = this.argentinaPlayoffs.aperturaChampionId
          let c2 = this.argentinaPlayoffs.clausuraChampionId
          if (c1 === c2) {
            const anual = computeTablaAnualStandings(
              this.getSortedStandings('ar_apertura_a'),
              this.getSortedStandings('ar_apertura_b'),
              this.getSortedStandings('ar_clausura_a'),
              this.getSortedStandings('ar_clausura_b')
            )
            c2 = anual.find((r) => r.clubId !== c1)?.clubId ?? c2
          }
          if (c1 !== c2) {
            const built = buildArgentinaKnockoutPairsFromIds(
              'ar_trofeo_campeones',
              'ar_trofeo',
              'final',
              'Trofeo de Campeones',
              Math.max(39, this.currentWeek),
              true,
              [c1, c2],
              arClubMap
            )
            this.argentinaCups.trofeoCampeones.ties = built.ties
            this.argentinaCups.trofeoCampeones.currentRoundKey = 'final'
            this.fixtures.push(...built.fixtures)
          }
        } else if (this.argentinaCups.trofeoCampeones.ties.length > 0) {
          syncAndAdvanceArKnockout(this.argentinaCups.trofeoCampeones, [{ key: 'final', label: 'Trofeo de Campeones', week: 39 }], 'ar_trofeo_campeones', 'ar_trofeo', true)
        }

        // 6. Primera Nacional Final & Reducido
        const pnDone = ['ar_pn_a', 'ar_pn_b'].every((k) => {
          const fs = this.fixtures.filter((f) => f.competition === k)
          return fs.length > 0 && fs.every((f) => f.played)
        })
        if (pnDone) {
          const tA = this.getSortedStandings('ar_pn_a')
          const tB = this.getSortedStandings('ar_pn_b')
          if (this.argentinaPlayoffs.pnFinal.ties.length === 0 && tA[0] && tB[0]) {
            const builtFinal = buildArgentinaKnockoutPairsFromIds(
              'ar_pn_final',
              'ar_pn_fin',
              'final',
              'Final Promosi Primera Nacional',
              Math.max(36, this.currentWeek),
              true,
              [tA[0].clubId, tB[0].clubId],
              arClubMap
            )
            this.argentinaPlayoffs.pnFinal.ties = builtFinal.ties
            this.argentinaPlayoffs.pnFinal.currentRoundKey = 'final'
            this.fixtures.push(...builtFinal.fixtures)

            const r1Ids: string[] = []
            for (let i = 1; i <= 7; i++) {
              if (tA[i] && tB[8 - i]) {
                r1Ids.push(tA[i]!.clubId, tB[8 - i]!.clubId)
              }
            }
            const builtRed = buildArgentinaKnockoutPairsFromIds(
              'ar_pn_reducido',
              'ar_pn_red',
              'r1',
              PN_REDUCIDO_ROUNDS[0].label,
              Math.max(36, this.currentWeek),
              false,
              r1Ids,
              arClubMap
            )
            this.argentinaPlayoffs.pnReducido.ties = builtRed.ties
            this.argentinaPlayoffs.pnReducido.currentRoundKey = 'r1'
            this.fixtures.push(...builtRed.fixtures)
          } else {
            syncAndAdvanceArKnockout(this.argentinaPlayoffs.pnFinal, [{ key: 'final', label: 'Final Promosi Primera Nacional', week: 36 }], 'ar_pn_final', 'ar_pn_fin', true)
            // Custom Reducido progression: after r1 (7 winners), insert pnFinal loser to make 8 QF teams
            const red = this.argentinaPlayoffs.pnReducido
            for (const tie of red.ties) {
              if (tie.winnerClubId) continue
              const fx = tie.fixtureId ? arFixMap.get(tie.fixtureId) : undefined
              if (fx?.played && fx.winnerClubId) {
                tie.winnerClubId = fx.winnerClubId
                tie.loserClubId = fx.winnerClubId === fx.homeClubId ? fx.awayClubId : fx.homeClubId
              }
            }
            if (red.currentRoundKey === 'r1') {
              const r1Ties = red.ties.filter((t) => t.roundKey === 'r1')
              if (r1Ties.length > 0 && r1Ties.every((t) => Boolean(t.winnerClubId)) && this.argentinaPlayoffs.pnFinal.runnerUpClubId) {
                const qfIds = [...r1Ties.map((t) => t.winnerClubId!), this.argentinaPlayoffs.pnFinal.runnerUpClubId]
                const builtQf = buildArgentinaKnockoutPairsFromIds('ar_pn_reducido', 'ar_pn_red', 'qf', PN_REDUCIDO_ROUNDS[1].label, Math.max(37, this.currentWeek), false, qfIds, arClubMap)
                red.ties.push(...builtQf.ties)
                red.currentRoundKey = 'qf'
                this.fixtures.push(...builtQf.fixtures)
              }
            } else {
              syncAndAdvanceArKnockout(red, PN_REDUCIDO_ROUNDS, 'ar_pn_reducido', 'ar_pn_red', false)
            }
          }
        }

        // 7. Copa LPF Proyección Clausura Knockout
        const proyDone = ['ar_proyeccion_a', 'ar_proyeccion_b'].every((k) => {
          const fs = this.fixtures.filter((f) => f.competition === k)
          return fs.length > 0 && fs.every((f) => f.played)
        })
        if (proyDone) {
          if (this.argentinaProyeccion.knockout.ties.length === 0) {
            const pA = this.getSortedStandings('ar_proyeccion_a')
            const pB = this.getSortedStandings('ar_proyeccion_b')
            const qfIds: string[] = []
            for (let i = 0; i < 4; i++) {
              if (pA[i] && pB[3 - i]) qfIds.push(pA[i]!.clubId, pB[3 - i]!.clubId)
            }
            const builtProy = buildArgentinaKnockoutPairsFromIds('ar_proyeccion_ko', 'ar_proy', 'qf', PROYECCION_KO_ROUNDS[0].label, Math.max(32, this.currentWeek), false, qfIds, arClubMap)
            this.argentinaProyeccion.knockout.ties = builtProy.ties
            this.argentinaProyeccion.knockout.currentRoundKey = 'qf'
            this.fixtures.push(...builtProy.fixtures)
          } else {
            syncAndAdvanceArKnockout(this.argentinaProyeccion.knockout, PROYECCION_KO_ROUNDS, 'ar_proyeccion_ko', 'ar_proy', false)
          }
        }

        // Award Argentina Cup Trophies idempotently
        const arCupAwards: Array<[string | null | undefined, string, string | null | undefined, number]> = [
          [this.argentinaCups.copaArgentina.championClubId, 'Copa Argentina', this.argentinaCups.copaArgentina.runnerUpClubId, 24_000_000_000],
          [this.argentinaCups.trofeoCampeones.championClubId, 'Trofeo de Campeones', this.argentinaCups.trofeoCampeones.runnerUpClubId, 15_000_000_000],
          [this.argentinaCups.supercopaArgentina.championClubId, 'Supercopa Argentina', this.argentinaCups.supercopaArgentina.runnerUpClubId, 12_000_000_000],
          [this.argentinaCups.supercopaInternacional.championClubId, 'Supercopa Internacional', this.argentinaCups.supercopaInternacional.runnerUpClubId, 12_000_000_000],
        ]
        for (const [champId, title, runnerId, prize] of arCupAwards) {
          if (!champId) continue
          const champ = this.clubs.find((c) => c.id === champId)
          if (champ && !champ.trophies?.some((t) => t.competitionName === title && t.seasons.includes(this.seasonLabel))) {
            const runner = runnerId ? this.clubs.find((c) => c.id === runnerId) : undefined
            champ.budgetIdr += prize
            champ.reputation = Math.min(99, champ.reputation + 2)
            champ.fanLoyalty = Math.min(100, champ.fanLoyalty + 6)
            this.awardClubTrophy(champ, title, 'Piala Domestik', true, this.seasonLabel)
            if (champ.id === this.manager.clubId) {
              this.manager.reputation = Math.min(99, this.manager.reputation + 4)
              this.manager.trophies.push(`${title} ${this.seasonLabel}`)
            }
            this.pushInbox(
              `Juara ${title} ${this.seasonLabel}: ${champ.name}!`,
              `${champ.name} menjuarai ${title}${runner ? ` setelah mengalahkan ${runner.name}` : ''}!`,
              'cup'
            )
          }
        }
      }

      // Brazilian Cups (Copa do Brasil & Supercopa do Brasil)
      if (this.brazilianCups) {
        const brCupFix = advanceBrazilianCupsIfNeeded(this.brazilianCups, this.fixtures, this.clubs)
        if (brCupFix.length > 0) this.fixtures.push(...brCupFix)

        const brCupAwards: Array<{
          key: 'br_copa_do_brasil' | 'br_supercopa'
          name: string
          prizeIdr: number
          state: BrazilianCupCompetitionState
        }> = [
          { key: 'br_supercopa', name: 'Supercopa do Brasil', prizeIdr: 18_000_000_000, state: this.brazilianCups.supercopa },
          { key: 'br_copa_do_brasil', name: 'Copa do Brasil', prizeIdr: 38_000_000_000, state: this.brazilianCups.copaDoBrasil },
        ]
        for (const cfg of brCupAwards) {
          if (cfg.state.championClubId) {
            const champ = this.clubs.find((c) => c.id === cfg.state.championClubId)
            if (champ && !champ.trophies?.some((t) => t.competitionName === cfg.name && t.seasons.includes(this.seasonLabel))) {
              const runner = this.clubs.find((c) => c.id === cfg.state.runnerUpClubId)
              champ.budgetIdr += cfg.prizeIdr
              champ.reputation = Math.min(99, champ.reputation + 2)
              champ.fanLoyalty = Math.min(100, champ.fanLoyalty + 7)
              this.awardClubTrophy(champ, cfg.name, 'Piala Domestik', true, this.seasonLabel)
              if (runner) runner.budgetIdr += Math.round(cfg.prizeIdr * 0.4)
              if (champ.id === this.manager.clubId) {
                this.manager.reputation = Math.min(99, this.manager.reputation + 5)
                this.manager.fanLoyalty = Math.min(100, this.manager.fanLoyalty + 8)
                this.manager.trophies.push(`${cfg.name} ${this.seasonLabel}`)
              }
              this.pushInbox(
                `Juara ${cfg.name} ${this.seasonLabel}: ${champ.name}!`,
                `${champ.name} menjuarai ${cfg.name} setelah menaklukkan ${runner?.name ?? ''} di partai final!`,
                'cup'
              )
            }
          }
        }
      }

      // Brazilian Série B Promotion Play-offs (Ranks 3 vs 6 & 4 vs 5 -> both winners promote)
      if (this.brazilianSerieBPlayoff) {
        if (!this.brazilianSerieBPlayoff.created) {
          const done = this.fixtures.filter((f) => f.competition === 'br_serie_b').every((f) => f.played)
          if (done) {
            this.brazilianSerieBPlayoff.created = true
            const table = this.getSortedStandings('br_serie_b')
            const c3 = table[2]?.clubId
            const c4 = table[3]?.clubId
            const c5 = table[4]?.clubId
            const c6 = table[5]?.clubId
            if (c3 && c4 && c5 && c6) {
              const wk = Math.max(this.currentWeek + 1, 39)
              this.brazilianSerieBPlayoff.sf1Id = `br_sb_po_1_${c3}_${c6}`
              this.brazilianSerieBPlayoff.sf2Id = `br_sb_po_2_${c4}_${c5}`
              this.fixtures.push(
                { id: this.brazilianSerieBPlayoff.sf1Id, competition: 'br_serie_b_playoff', roundName: 'Play-off Série B (3 vs 6)', matchday: 1, week: wk, isMidweek: false, homeClubId: c3, awayClubId: c6, played: false },
                { id: this.brazilianSerieBPlayoff.sf2Id, competition: 'br_serie_b_playoff', roundName: 'Play-off Série B (4 vs 5)', matchday: 1, week: wk, isMidweek: false, homeClubId: c4, awayClubId: c5, played: false }
              )
            }
          }
        } else {
          const sf1 = this.fixtures.find((f) => f.id === this.brazilianSerieBPlayoff.sf1Id)
          const sf2 = this.fixtures.find((f) => f.id === this.brazilianSerieBPlayoff.sf2Id)
          if (sf1?.played && !this.brazilianSerieBPlayoff.sf1WinnerId) {
            this.brazilianSerieBPlayoff.sf1WinnerId = sf1.winnerClubId ?? sf1.homeClubId
          }
          if (sf2?.played && !this.brazilianSerieBPlayoff.sf2WinnerId) {
            this.brazilianSerieBPlayoff.sf2WinnerId = sf2.winnerClubId ?? sf2.homeClubId
          }
        }
      }

      // Brazilian Série C Stage 2 (Grup B [1,4,5,8] & Grup C [2,3,6,7], 6 matches) -> Final
      if (this.brazilianSerieC) {
        if (!this.brazilianSerieC.stage2Created) {
          const gADone = this.fixtures.filter((f) => f.competition === 'br_serie_c_a').every((f) => f.played)
          if (gADone) {
            this.brazilianSerieC.stage2Created = true
            const tableA = this.getSortedStandings('br_serie_c_a')
            const bIds = [tableA[0]?.clubId, tableA[3]?.clubId, tableA[4]?.clubId, tableA[7]?.clubId].filter((id): id is string => Boolean(id))
            const cIds = [tableA[1]?.clubId, tableA[2]?.clubId, tableA[5]?.clubId, tableA[6]?.clubId].filter((id): id is string => Boolean(id))
            this.brazilianSerieC.groupBClubIds = bIds
            this.brazilianSerieC.groupCClubIds = cIds
            this.standings['br_serie_c_b'] = createInitialStandings(bIds)
            this.standings['br_serie_c_c'] = createInitialStandings(cIds)
            const wkStart = Math.max(this.currentWeek + 1, 22)
            this.fixtures.push(
              ...generateRoundRobinFixtures(bIds, 'br_serie_c_b', 'Série C • Grup B', wkStart, true, 1, false),
              ...generateRoundRobinFixtures(cIds, 'br_serie_c_c', 'Série C • Grup C', wkStart, true, 1, false)
            )
          }
        } else if (!this.brazilianSerieC.finalCreated) {
          const bDone = this.fixtures.filter((f) => f.competition === 'br_serie_c_b').every((f) => f.played)
          const cDone = this.fixtures.filter((f) => f.competition === 'br_serie_c_c').every((f) => f.played)
          if (bDone && cDone) {
            this.brazilianSerieC.finalCreated = true
            const winB = this.getSortedStandings('br_serie_c_b')[0]?.clubId
            const winC = this.getSortedStandings('br_serie_c_c')[0]?.clubId
            if (winB && winC) {
              const wk = Math.max(this.currentWeek + 1, 30)
              this.brazilianSerieC.finalFixtureId = `br_serie_c_final_${winB}_${winC}`
              this.fixtures.push({
                id: this.brazilianSerieC.finalFixtureId,
                competition: 'br_serie_c_final',
                roundName: 'Final Série C',
                matchday: 1,
                week: wk,
                isMidweek: false,
                homeClubId: winB,
                awayClubId: winC,
                played: false,
              })
            }
          }
        } else if (this.brazilianSerieC.finalFixtureId && !this.brazilianSerieC.championClubId) {
          const fin = this.fixtures.find((f) => f.id === this.brazilianSerieC.finalFixtureId)
          if (fin?.played) {
            this.brazilianSerieC.championClubId = fin.winnerClubId ?? fin.homeClubId
          }
        }
      }

      // CBF Brasileiro U20 Knockout (2-leg QF [1v8, 2v7, 3v6, 4v5] -> 2-leg SF -> 2-leg Final)
      if (this.brazilianU20) {
        const buildU20TwoLeg = (
          round: 'quarter_final' | 'semi_final' | 'final',
          label: string,
          wk1: number,
          wk2: number,
          pairs: Array<[string, string]>
        ) => {
          pairs.forEach(([hId, aId], idx) => {
            const leg1Id = `br_u20_${round}_leg1_${idx + 1}_${hId}_${aId}`
            const leg2Id = `br_u20_${round}_leg2_${idx + 1}_${aId}_${hId}`
            this.brazilianU20.ties.push({
              id: `tie_${round}_${idx + 1}`,
              round,
              roundLabel: label,
              week: wk1,
              homeClubId: hId,
              awayClubId: aId,
              leg1FixtureId: leg1Id,
              leg2FixtureId: leg2Id,
            })
            this.fixtures.push(
              { id: leg1Id, competition: 'br_cbf_u20_ko', roundName: `CBF U20 • ${label} (Leg 1)`, matchday: wk1, week: wk1, isMidweek: true, homeClubId: hId, awayClubId: aId, played: false },
              { id: leg2Id, competition: 'br_cbf_u20_ko', roundName: `CBF U20 • ${label} (Leg 2)`, matchday: wk2, week: wk2, isMidweek: true, homeClubId: aId, awayClubId: hId, played: false }
            )
          })
        }

        if (!this.brazilianU20.knockoutCreated) {
          const done = this.fixtures.filter((f) => f.competition === 'br_cbf_u20').every((f) => f.played)
          if (done) {
            this.brazilianU20.knockoutCreated = true
            const tbl = this.getSortedStandings('br_cbf_u20')
            if (tbl.length >= 8) {
              const wk1 = Math.max(this.currentWeek + 1, 22)
              buildU20TwoLeg('quarter_final', 'Perempat Final', wk1, wk1 + 1, [
                [tbl[0]!.clubId, tbl[7]!.clubId],
                [tbl[1]!.clubId, tbl[6]!.clubId],
                [tbl[2]!.clubId, tbl[5]!.clubId],
                [tbl[3]!.clubId, tbl[4]!.clubId],
              ])
            }
          }
        } else {
          const qfTies = this.brazilianU20.ties.filter((t) => t.round === 'quarter_final')
          const sfTies = this.brazilianU20.ties.filter((t) => t.round === 'semi_final')
          const finTies = this.brazilianU20.ties.filter((t) => t.round === 'final')
          if (qfTies.length === 4 && qfTies.every((t) => Boolean(t.winnerClubId)) && sfTies.length === 0) {
            const wk1 = Math.max(this.currentWeek + 1, 25)
            buildU20TwoLeg('semi_final', 'Semifinal', wk1, wk1 + 1, [
              [qfTies[0]!.winnerClubId!, qfTies[3]!.winnerClubId!],
              [qfTies[1]!.winnerClubId!, qfTies[2]!.winnerClubId!],
            ])
          } else if (sfTies.length === 2 && sfTies.every((t) => Boolean(t.winnerClubId)) && finTies.length === 0) {
            const wk1 = Math.max(this.currentWeek + 1, 28)
            buildU20TwoLeg('final', 'Final CBF U20', wk1, wk1 + 1, [
              [sfTies[0]!.winnerClubId!, sfTies[1]!.winnerClubId!],
            ])
          } else if (finTies.length === 1 && finTies[0]?.winnerClubId && !this.brazilianU20.championClubId) {
            this.brazilianU20.championClubId = finTies[0].winnerClubId
            this.brazilianU20.runnerUpClubId = finTies[0].loserClubId ?? null
          }
        }
      }

      this.checkRealTimeCompletedLeaguesAndYouthTrophies()
    },

    syncCompletedCupAndSuperCupTrophies(): boolean {
      let changed = false
      const superCupCompMap: Record<string, { id: string; name: string }> = {
        fr_trophee_des_champions: { id: 'fr_trophee_des_champions', name: 'Trophée des Champions' },
        nl_johan_cruyff_shield: { id: 'nl_johan_cruyff_shield', name: 'Johan Cruyff Shield' },
        kr_super_cup: { id: 'kr_super_cup', name: 'Korean Super Cup' },
        en_community_shield: { id: 'en_community_shield', name: 'FA Community Shield' },
        de_dfl_supercup: { id: 'de_dfl_supercup', name: 'DFL-Supercup' },
        it_supercoppa: { id: 'it_supercoppa', name: 'Supercoppa Italiana' },
        es_supercopa: { id: 'es_supercopa', name: 'Supercopa de España' },
        br_supercopa: { id: 'br_supercopa', name: 'Supercopa do Brasil' },
        sa_super_cup: { id: 'sa_super_cup', name: 'Saudi Super Cup' },
        ar_trofeo_campeones: { id: 'ar_trofeo_campeones', name: 'Trofeo de Campeones' },
        ar_supercopa_argentina: { id: 'ar_supercopa_argentina', name: 'Supercopa Argentina' },
        ar_supercopa_internacional: { id: 'ar_supercopa_internacional', name: 'Supercopa Internacional' },
      }

      for (const fix of this.fixtures) {
        if (!fix.played) continue
        const meta = superCupCompMap[fix.competition]
        if (!meta) continue
        const winnerId = fix.winnerClubId ?? fix.homeClubId
        if (!winnerId) continue

        if (fix.competition === 'fr_trophee_des_champions' && this.frenchCups?.tropheeDesChampions) {
          const tdc = this.frenchCups.tropheeDesChampions
          const tie = tdc.ties[0]
          if (tie && !tie.winnerClubId) {
            tie.winnerClubId = winnerId
            changed = true
          }
          if (!tdc.championClubId) {
            tdc.championClubId = winnerId
            tdc.runnerUpClubId = winnerId === fix.homeClubId ? fix.awayClubId : fix.homeClubId
            tdc.currentRoundKey = 'done'
            changed = true
          }
        }

        if (
          this.awardTrophyImmediately({
            competitionId: meta.id,
            competitionName: meta.name,
            winnerClubId: winnerId,
            category: 'Piala Domestik',
            winDate: this.getFixtureExactDate(fix),
          })
        ) {
          changed = true
        }
      }

      const cupChamps: Array<[string | null | undefined, string, string]> = [
        [this.frenchCups?.tropheeDesChampions.championClubId, 'fr_trophee_des_champions', 'Trophée des Champions'],
        [this.frenchCups?.coupeDeFrance.championClubId, 'fr_coupe_de_france', 'Coupe de France'],
        [this.dutchCups?.johanCruyffShield.championClubId, 'nl_johan_cruyff_shield', 'Johan Cruyff Shield'],
        [this.dutchCups?.knvbBeker.championClubId, 'nl_knvb_beker', 'KNVB Beker'],
        [this.koreanCups?.superCup.championClubId, 'kr_super_cup', 'Korean Super Cup'],
        [this.koreanCups?.koreaCup.championClubId, 'kr_korea_cup', 'Korea Cup'],
        [this.englishCups?.communityShield?.championClubId, 'en_community_shield', 'FA Community Shield'],
        [this.englishCups?.faCup?.championClubId, 'en_fa_cup', 'FA Cup'],
        [this.englishCups?.carabaoCup?.championClubId, 'en_carabao_cup', 'Carabao Cup'],
        [this.germanCups?.dflSupercup?.championClubId, 'de_dfl_supercup', 'DFL-Supercup'],
        [this.germanCups?.dfbPokal?.championClubId, 'de_dfb_pokal', 'DFB-Pokal'],
        [this.italianCups?.supercoppa?.championClubId, 'it_supercoppa', 'Supercoppa Italiana'],
        [this.italianCups?.coppaItalia?.championClubId, 'it_coppa_italia', 'Coppa Italia'],
        [this.spanishCups?.supercopa?.championClubId, 'es_supercopa', 'Supercopa de España'],
        [this.spanishCups?.copaDelRey?.championClubId, 'es_copa_del_rey', 'Copa del Rey'],
        [this.brazilianCups?.supercopa?.championClubId, 'br_supercopa', 'Supercopa do Brasil'],
        [this.brazilianCups?.copaDoBrasil?.championClubId, 'br_copa_do_brasil', 'Copa do Brasil'],
        [this.saudiCups?.superCup?.championClubId, 'sa_super_cup', 'Saudi Super Cup'],
        [this.saudiCups?.kingsCup?.championClubId, 'sa_kings_cup', "King's Cup"],
        [this.moroccoCups?.coupeDuTrone?.championClubId, 'ma_coupe_du_trone', 'Coupe du Trône'],
        [this.moroccoCups?.coupeExcellence?.championClubId, 'ma_coupe_excellence', "Coupe d'Excellence"],
        [this.japaneseCups?.emperorsCup?.championClubId, 'jp_emperors_cup', "Emperor's Cup"],
        [this.japaneseCups?.jLeagueCup?.championClubId, 'jp_jleague_cup', 'J.League Cup'],
        [this.argentinaCups?.copaArgentina?.championClubId, 'ar_copa_argentina', 'Copa Argentina'],
        [this.argentinaCups?.trofeoCampeones?.championClubId, 'ar_trofeo_campeones', 'Trofeo de Campeones'],
        [this.argentinaCups?.supercopaArgentina?.championClubId, 'ar_supercopa_argentina', 'Supercopa Argentina'],
        [this.argentinaCups?.supercopaInternacional?.championClubId, 'ar_supercopa_internacional', 'Supercopa Internacional'],
        [this.cup?.championClubId, 'ileague_cup', 'I.League Cup'],
      ]
      for (const [winnerId, compId, compName] of cupChamps) {
        if (!winnerId) continue
        if (
          this.awardTrophyImmediately({
            competitionId: compId,
            competitionName: compName,
            winnerClubId: winnerId,
            category: 'Piala Domestik',
          })
        ) {
          changed = true
        }
      }

      this.checkRealTimeCompletedLeaguesAndYouthTrophies()
      return changed
    },

    checkRealTimeCompletedLeaguesAndYouthTrophies() {
      // Youth knockouts & multi-stage championships
      if (this.germanU19?.championClubId) {
        this.awardTrophyImmediately({
          competitionId: 'de_u19',
          competitionName: 'U19 DFB-Nachwuchsliga',
          winnerClubId: this.germanU19.championClubId,
          category: 'Liga Domestik',
        })
      }
      if (this.frenchU19?.championClubId) {
        this.awardTrophyImmediately({
          competitionId: 'fr_u19',
          competitionName: 'Championnat National U19',
          winnerClubId: this.frenchU19.championClubId,
          category: 'Liga Domestik',
        })
      }
      if (this.brazilianU20?.championClubId) {
        this.awardTrophyImmediately({
          competitionId: 'br_cbf_u20',
          competitionName: 'CBF Brasileiro U20',
          winnerClubId: this.brazilianU20.championClubId,
          category: 'Liga Domestik',
        })
      }
      if (this.argentinaProyeccion?.knockout?.championClubId) {
        this.awardTrophyImmediately({
          competitionId: 'ar_proyeccion',
          competitionName: 'Copa LPF Proyección',
          winnerClubId: this.argentinaProyeccion.knockout.championClubId,
          category: 'Liga Domestik',
        })
      }
      if (this.brazilianSerieC?.championClubId) {
        this.awardTrophyImmediately({
          competitionId: 'br_serie_c',
          competitionName: 'Série C Brasil',
          winnerClubId: this.brazilianSerieC.championClubId,
          category: 'Liga Domestik',
        })
      }
      if (this.argentinaPlayoffs?.aperturaChampionId) {
        this.awardTrophyImmediately({
          competitionId: 'ar_apertura',
          competitionName: 'Torneo Apertura (Argentina)',
          winnerClubId: this.argentinaPlayoffs.aperturaChampionId,
          category: 'Liga Domestik',
        })
      }
      if (this.argentinaPlayoffs?.clausuraChampionId) {
        this.awardTrophyImmediately({
          competitionId: 'ar_clausura',
          competitionName: 'Torneo Clausura (Argentina)',
          winnerClubId: this.argentinaPlayoffs.clausuraChampionId,
          category: 'Liga Domestik',
        })
      }
      if (this.argentinaPlayoffs?.pnFinal?.championClubId) {
        this.awardTrophyImmediately({
          competitionId: 'ar_primera_nacional',
          competitionName: 'Primera Nacional',
          winnerClubId: this.argentinaPlayoffs.pnFinal.championClubId,
          category: 'Liga Domestik',
        })
      }

      // Single O(F) pass over fixtures to detect any finished single-table domestic/youth league
      const hasAnyByComp = new Set<string>()
      const hasUnplayedByComp = new Set<string>()
      for (const f of this.fixtures) {
        hasAnyByComp.add(f.competition)
        if (!f.played) hasUnplayedByComp.add(f.competition)
      }

      const singleTableLeagues: Array<[Parameters<typeof this.getSortedStandings>[0], string]> = [
        ['super_league', 'Super League Indonesia'],
        ['en_premier_league', 'Premier League'],
        ['en_championship', 'EFL Championship'],
        ['en_league_one', 'League One'],
        ['en_league_two', 'League Two'],
        ['en_national_league', 'National League'],
        ['en_national_league_north', 'National League North'],
        ['en_national_league_south', 'National League South'],
        ['en_premier_league_2', 'Premier League 2'],
        ['jp_j1_league', 'J1 League'],
        ['jp_j2_league', 'J2 League'],
        ['jp_j3_league', 'J3 League'],
        ['jp_jfl', 'Japan Football League'],
        ['es_laliga', 'LaLiga'],
        ['es_laliga2', 'LaLiga2'],
        ['es_primera_fed_g1', 'Primera Federación Grupo I'],
        ['es_primera_fed_g2', 'Primera Federación Grupo II'],
        ['br_serie_a', 'Série A Brasil'],
        ['br_serie_b', 'Série B Brasil'],
        ['it_serie_a', 'Serie A Italia'],
        ['it_serie_b', 'Serie B Italia'],
        ['it_serie_c_a', 'Serie C - Girone A'],
        ['it_serie_c_b', 'Serie C - Girone B'],
        ['it_serie_c_c', 'Serie C - Girone C'],
        ['it_primavera_1', 'Primavera 1'],
        ['de_bundesliga', 'Bundesliga'],
        ['de_2_bundesliga', '2. Bundesliga'],
        ['de_3_liga', '3. Liga'],
        ['fr_ligue_1', 'Ligue 1'],
        ['fr_ligue_2', 'Ligue 2'],
        ['fr_ligue_3', 'Ligue 3'],
        ['fr_national_1_a', 'Championnat National 1 - Grup A'],
        ['fr_national_1_b', 'Championnat National 1 - Grup B'],
        ['fr_national_1_c', 'Championnat National 1 - Grup C'],
        ['nl_eredivisie', 'Eredivisie'],
        ['nl_eerste_divisie', 'Eerste Divisie'],
        ['nl_tweede_divisie', 'Tweede Divisie'],
        ['kr_k_league_2', 'K League 2'],
        ['kr_k3_league', 'K3 League'],
        ['kr_k4_league', 'K4 League'],
        ['sa_pro_league', 'Saudi Pro League'],
        ['sa_first_division', 'Saudi First Division League'],
        ['ma_botola_pro', 'Botola Pro Inwi'],
        ['ma_botola_2', 'Botola Pro 2'],
      ]

      for (const [compId, title] of singleTableLeagues) {
        if (!hasAnyByComp.has(compId) || hasUnplayedByComp.has(compId)) continue
        const champId = this.getSortedStandings(compId)[0]?.clubId
        if (!champId) continue
        this.awardTrophyImmediately({
          competitionId: compId,
          competitionName: title,
          winnerClubId: champId,
          category: 'Liga Domestik',
        })
      }
    },

    processMonthlyTick() {
      // Pay manager monthly salary & passive income
      const passive = this.totalPassiveIncomeMonthly
      const totalIncome = this.manager.monthlySalaryIdr + passive
      this.manager.personalBalanceIdr += totalIncome

      // Deduct weekly club wages (x4) for user club
      const club = this.userClub
      if (club) {
        const monthlyWages = this.userSquad.reduce((s, p) => s + p.wageWeeklyIdr, 0) * 4
        club.budgetIdr -= Math.round(monthlyWages * 0.25) // net operational cost after sponsors
      }
    },

    backfillMissingEightCountryAwards(seasons: string[]): number {
      const targetComps: Array<{ key: AwardCategoryKey; label: string }> = [
        { key: 'it_serie_a', label: 'Serie A' },
        { key: 'it_serie_b', label: 'Serie B' },
        { key: 'it_serie_c_a', label: 'Serie C - Girone A' },
        { key: 'it_serie_c_b', label: 'Serie C - Girone B' },
        { key: 'it_serie_c_c', label: 'Serie C - Girone C' },
        { key: 'it_primavera_1', label: 'Primavera 1' },
        { key: 'de_bundesliga', label: 'Bundesliga' },
        { key: 'de_2_bundesliga', label: '2. Bundesliga' },
        { key: 'de_3_liga', label: '3. Liga' },
        { key: 'de_u19_nachwuchsliga', label: 'U19 DFB-Nachwuchsliga' },
        { key: 'fr_ligue_1', label: 'Ligue 1' },
        { key: 'fr_ligue_2', label: 'Ligue 2' },
        { key: 'fr_ligue_3', label: 'Ligue 3' },
        { key: 'fr_national_1', label: 'Championnat National 1' },
        { key: 'fr_national_u19', label: 'Championnat National U19' },
        { key: 'nl_eredivisie', label: 'Eredivisie' },
        { key: 'nl_eerste_divisie', label: 'Eerste Divisie' },
        { key: 'nl_tweede_divisie', label: 'Tweede Divisie' },
        { key: 'nl_o21', label: 'O21 Divisie 1' },
        { key: 'kr_k_league_1', label: 'K League 1' },
        { key: 'kr_k_league_2', label: 'K League 2' },
        { key: 'kr_k3_league', label: 'K3 League' },
        { key: 'kr_k4_league', label: 'K4 League' },
        { key: 'sa_pro_league', label: 'Saudi Pro League' },
        { key: 'sa_first_division', label: 'Saudi First Division League' },
        { key: 'ma_botola_pro', label: 'Botola Pro Inwi' },
        { key: 'ma_botola_2', label: 'Botola Pro 2' },
        { key: 'ar_liga_profesional', label: 'Liga Profesional de Fútbol' },
        { key: 'ar_primera_nacional', label: 'Primera Nacional' },
        { key: 'ar_proyeccion', label: 'Copa LPF Proyección Clausura' },
      ]

      const clubMap = new Map<string, Club>(toRaw(this.clubs).map((c) => [c.id, c]))
      const existingArchiveKeys = new Set(
        this.seasonAwards.map((a) => `${a.competition}:${a.season}`)
      )
      let added = 0

      for (const seasonLabel of seasons) {
        for (const comp of targetComps) {
          if (existingArchiveKeys.has(`${comp.key}:${seasonLabel}`)) continue

          const candidates: Array<{
            p: Player
            c: Club
            apps: number
            minutes: number
            goals: number
            assists: number
            cleanSheets: number
            avgRating: number
            bestScore: number
            ageInSeason: number
          }> = []

          for (const p of toRaw(this.players)) {
            const row = p.careerHistory?.find(
              (r) => r.season === seasonLabel && r.apps > 0 && r.clubId
            )
            if (!row || !row.clubId) continue
            const c = clubMap.get(row.clubId)
            if (!c || c.league !== comp.key) continue
            const goals = p.position !== 'GK' ? row.goalsOrConceded : 0
            const assists = row.assists ?? 0
            const cleanSheets = row.cleanSheets ?? 0
            const avgRating = row.avgRating ?? 0
            const bestScore = avgRating * 10 + goals * 0.45 + assists * 0.35
            candidates.push({
              p,
              c,
              apps: row.apps,
              minutes: row.apps * 80,
              goals,
              assists,
              cleanSheets,
              avgRating,
              bestScore,
              ageInSeason: Math.max(15, p.age - 1),
            })
          }

          if (candidates.length === 0) continue

          const toEntry = (
            item: (typeof candidates)[number] | undefined,
            value: number
          ): AwardPlayerEntry | null =>
            item
              ? {
                  playerId: item.p.id,
                  playerName: item.p.name,
                  clubId: item.c.id,
                  clubName: item.c.name,
                  position: item.p.position,
                  age: item.ageInSeason,
                  value,
                  avgRating: item.avgRating,
                  apps: item.apps,
                  goals: item.goals,
                  assists: item.assists,
                  cleanSheets: item.cleanSheets,
                }
              : null

          const topScorerItem = [...candidates]
            .filter((x) => x.goals > 0)
            .sort((a, b) => b.goals - a.goals || a.apps - b.apps)[0]
          const topAssistItem = [...candidates]
            .filter((x) => x.assists > 0)
            .sort((a, b) => b.assists - a.assists || a.apps - b.apps)[0]
          const eligible = candidates.filter((x) => x.apps >= 5)
          const pool = eligible.length > 0 ? eligible : candidates
          const bestPlayerItem = [...pool].sort((a, b) => b.bestScore - a.bestScore)[0]
          const bestGkItem = [...pool]
            .filter((x) => x.p.position === 'GK')
            .sort((a, b) => b.cleanSheets * 1.6 + b.avgRating * 3 - (a.cleanSheets * 1.6 + a.avgRating * 3))[0]
          const bestU23Item = [...pool]
            .filter((x) => x.ageInSeason <= 23)
            .sort((a, b) => b.bestScore - a.bestScore)[0]

          const pickedIds = new Set<string>()
          const pickBest = (
            slotLabel: string,
            preferredPositions: string[],
            fallbackPositions: string[]
          ): TopXIEntry | null => {
            const sorted = [...pool].sort((a, b) => b.bestScore - a.bestScore)
            const match =
              sorted.find((x) => !pickedIds.has(x.p.id) && preferredPositions.includes(x.p.position)) ??
              sorted.find((x) => !pickedIds.has(x.p.id) && fallbackPositions.includes(x.p.position)) ??
              sorted.find((x) => !pickedIds.has(x.p.id))
            if (!match) return null
            pickedIds.add(match.p.id)
            return {
              slotLabel,
              playerId: match.p.id,
              playerName: match.p.name,
              clubId: match.c.id,
              clubName: match.c.name,
              position: match.p.position,
              avgRating: match.avgRating,
              goals: match.goals,
              assists: match.assists,
            }
          }

          const xiSlots: Array<{ slot: string; pref: string[]; fall: string[] }> = [
            { slot: 'GK', pref: ['GK'], fall: ['GK'] },
            { slot: 'LB', pref: ['LB'], fall: ['CB', 'RB', 'WM'] },
            { slot: 'CB', pref: ['CB'], fall: ['LB', 'RB', 'DM'] },
            { slot: 'CB', pref: ['CB'], fall: ['LB', 'RB', 'DM'] },
            { slot: 'RB', pref: ['RB'], fall: ['CB', 'LB', 'WM'] },
            { slot: 'CM', pref: ['DM', 'CM'], fall: ['AM', 'WM'] },
            { slot: 'CM', pref: ['CM', 'AM'], fall: ['DM', 'WM'] },
            { slot: 'CM', pref: ['CM', 'AM', 'DM'], fall: ['WM', 'LW', 'RW'] },
            { slot: 'LW', pref: ['LW', 'WM'], fall: ['AM', 'ST', 'RW'] },
            { slot: 'ST', pref: ['ST'], fall: ['LW', 'RW', 'AM'] },
            { slot: 'RW', pref: ['RW', 'WM'], fall: ['AM', 'ST', 'LW'] },
          ]
          const topXI = xiSlots
            .map((s) => pickBest(s.slot, s.pref, s.fall))
            .filter((x): x is TopXIEntry => x !== null)

          const addBackfillAchievement = (p: Player, awardType: string, title: string, clubName: string) => {
            const awardKey = `${comp.key}:${seasonLabel}:${awardType}:${p.id}`
            if (!p.achievements.some((a) => a.id === awardKey)) {
              p.achievements.unshift({
                id: awardKey,
                title,
                clubId: p.clubId,
                clubName,
                season: seasonLabel,
                category: 'Individu',
                kind: 'individual',
              })
            }
          }

          if (topScorerItem) addBackfillAchievement(topScorerItem.p, 'top_scorer', `Top Skor ${comp.label}`, topScorerItem.c.name)
          if (topAssistItem) addBackfillAchievement(topAssistItem.p, 'top_assist', `Top Asis ${comp.label}`, topAssistItem.c.name)
          if (bestPlayerItem) addBackfillAchievement(bestPlayerItem.p, 'best_player', `Pemain Terbaik ${comp.label}`, bestPlayerItem.c.name)
          if (bestGkItem) addBackfillAchievement(bestGkItem.p, 'best_gk', `Kiper Terbaik ${comp.label}`, bestGkItem.c.name)
          if (bestU23Item) addBackfillAchievement(bestU23Item.p, 'best_u23', `Pemain U-23 Terbaik ${comp.label}`, bestU23Item.c.name)
          for (const xi of topXI) {
            const p = this.players.find((pl) => pl.id === xi.playerId)
            if (p) addBackfillAchievement(p, 'top_xi', `Top XI ${comp.label}`, xi.clubName)
          }

          this.seasonAwards.unshift({
            season: seasonLabel,
            competition: comp.key,
            competitionLabel: comp.label,
            topScorer: toEntry(topScorerItem, topScorerItem?.goals ?? 0),
            topAssist: toEntry(topAssistItem, topAssistItem?.assists ?? 0),
            bestPlayer: toEntry(bestPlayerItem, bestPlayerItem?.avgRating ?? 0),
            bestGoalkeeper: toEntry(bestGkItem, bestGkItem?.cleanSheets ?? 0),
            bestU23: toEntry(bestU23Item, bestU23Item?.avgRating ?? 0),
            topXI,
          })
          existingArchiveKeys.add(`${comp.key}:${seasonLabel}`)
          added += 1
        }
      }

      return added
    },

    computeCompetitionAwards(
      seasonLabel: string,
      championIds: Record<AwardCategoryKey, string>
    ): CompetitionSeasonAward[] {
      const comps: Array<{ key: AwardCategoryKey; label: string }> = [
        { key: 'super_league', label: 'Super League (Liga 1)' },
        { key: 'championship', label: 'Championship (Liga 2)' },
        { key: 'liga_nusantara', label: 'Liga Nusantara (Liga 3)' },
        { key: 'ileague_cup', label: 'I.League Cup' },
        { key: 'en_premier_league', label: 'Premier League' },
        { key: 'en_championship', label: 'EFL Championship' },
        { key: 'en_league_one', label: 'EFL League One' },
        { key: 'en_league_two', label: 'EFL League Two' },
        { key: 'en_national_league', label: 'National League' },
        { key: 'en_national_league_6', label: 'National League North / South' },
        { key: 'en_fa_cup', label: 'FA Cup' },
        { key: 'en_carabao_cup', label: 'Carabao Cup' },
        { key: 'jp_j1_league', label: 'J1 League' },
        { key: 'jp_j2_league', label: 'J2 League' },
        { key: 'jp_j3_league', label: 'J3 League' },
        { key: 'jp_jfl', label: 'Japan Football League (JFL)' },
        { key: 'jp_jleague_cup', label: 'J.League Cup' },
        { key: 'jp_emperors_cup', label: "Emperor's Cup" },
        { key: 'jp_prince_takamado_u18', label: 'Prince Takamado U18 Premier League' },
        { key: 'id_epa_one_u20', label: 'EPA One U20' },
        { key: 'es_laliga', label: 'LaLiga' },
        { key: 'es_laliga2', label: 'LaLiga2' },
        { key: 'es_primera_fed_g1', label: 'Primera Federación - Grupo I' },
        { key: 'es_primera_fed_g2', label: 'Primera Federación - Grupo II' },
        { key: 'es_primera_federacion', label: 'Primera Federación' },
        { key: 'es_supercopa', label: 'Supercopa de España' },
        { key: 'es_copa_del_rey', label: 'Copa del Rey' },
        { key: 'br_serie_a', label: 'Série A (Brasileirão)' },
        { key: 'br_serie_b', label: 'Série B' },
        { key: 'br_serie_c', label: 'Série C' },
        { key: 'br_copa_do_brasil', label: 'Copa do Brasil' },
        { key: 'br_supercopa', label: 'Supercopa do Brasil' },
        { key: 'br_cbf_u20', label: 'CBF Brasileiro U20' },
        { key: 'it_serie_a', label: 'Serie A' },
        { key: 'it_serie_b', label: 'Serie B' },
        { key: 'it_serie_c_a', label: 'Serie C - Girone A' },
        { key: 'it_serie_c_b', label: 'Serie C - Girone B' },
        { key: 'it_serie_c_c', label: 'Serie C - Girone C' },
        { key: 'it_coppa_italia', label: 'Coppa Italia' },
        { key: 'it_supercoppa', label: 'Supercoppa Italiana' },
        { key: 'it_primavera_1', label: 'Primavera 1' },
        { key: 'de_bundesliga', label: 'Bundesliga' },
        { key: 'de_2_bundesliga', label: '2. Bundesliga' },
        { key: 'de_3_liga', label: '3. Liga' },
        { key: 'de_dfb_pokal', label: 'DFB-Pokal' },
        { key: 'de_dfl_supercup', label: 'DFL-Supercup' },
        { key: 'de_u19_nachwuchsliga', label: 'U19 DFB-Nachwuchsliga' },
        { key: 'fr_ligue_1', label: 'Ligue 1' },
        { key: 'fr_ligue_2', label: 'Ligue 2' },
        { key: 'fr_ligue_3', label: 'Ligue 3' },
        { key: 'fr_national_1', label: 'Championnat National 1' },
        { key: 'fr_coupe_de_france', label: 'Coupe de France' },
        { key: 'fr_trophee_des_champions', label: 'Trophée des Champions' },
        { key: 'fr_national_u19', label: 'Championnat National U19' },
        { key: 'nl_eredivisie', label: 'Eredivisie' },
        { key: 'nl_eerste_divisie', label: 'Eerste Divisie' },
        { key: 'nl_tweede_divisie', label: 'Tweede Divisie' },
        { key: 'nl_knvb_beker', label: 'KNVB Beker' },
        { key: 'nl_johan_cruyff_shield', label: 'Johan Cruyff Shield' },
        { key: 'nl_o21', label: 'O21 Divisie 1' },
        { key: 'kr_k_league_1', label: 'K League 1' },
        { key: 'kr_k_league_2', label: 'K League 2' },
        { key: 'kr_k3_league', label: 'K3 League' },
        { key: 'kr_k4_league', label: 'K4 League' },
        { key: 'kr_korea_cup', label: 'Korea Cup' },
        { key: 'kr_super_cup', label: 'Korean Super Cup' },
        { key: 'sa_pro_league', label: 'Saudi Pro League' },
        { key: 'sa_first_division', label: 'Saudi First Division League' },
        { key: 'sa_kings_cup', label: "King's Cup" },
        { key: 'sa_super_cup', label: 'Saudi Super Cup' },
        { key: 'ma_botola_pro', label: 'Botola Pro Inwi' },
        { key: 'ma_botola_2', label: 'Botola Pro 2' },
        { key: 'ma_coupe_du_trone', label: 'Coupe du Trône' },
        { key: 'ma_coupe_excellence', label: "Coupe d'Excellence" },
        { key: 'ar_liga_profesional', label: 'Liga Profesional de Fútbol' },
        { key: 'ar_primera_nacional', label: 'Primera Nacional' },
        { key: 'ar_copa_argentina', label: 'Copa Argentina' },
        { key: 'ar_trofeo_campeones', label: 'Trofeo de Campeones' },
        { key: 'ar_supercopa_argentina', label: 'Supercopa Argentina' },
        { key: 'ar_supercopa_internacional', label: 'Supercopa Internacional' },
        { key: 'ar_proyeccion', label: 'Copa LPF Proyección Clausura' },
      ]

      const awardBonusMap = new Map<string, number>()
      const addAchievement = (
        p: Player,
        compId: string,
        awardType: string,
        title: string,
        clubName: string,
        bonusPct: number
      ) => {
        const awardKey = `${compId}:${seasonLabel}:${awardType}:${p.id}`
        const legacyAchId = `award_${seasonLabel}_${title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`
        if (!p.achievements.some((a) => a.id === awardKey || a.id === legacyAchId)) {
          p.achievements.unshift({
            id: awardKey,
            title,
            clubId: p.clubId,
            clubName,
            season: seasonLabel,
            category: 'Individu',
            kind: 'individual',
          })
        }
        const prev = awardBonusMap.get(p.id) ?? 0
        awardBonusMap.set(p.id, Math.min(0.14, Math.max(prev, bonusPct) + (prev > 0 ? 0.02 : 0)))
      }

      const results: CompetitionSeasonAward[] = []
      const awardClubMap = new Map<string, Club>(toRaw(this.clubs).map((c) => [c.id, c]))
      const playersByClubId = new Map<string, Player[]>()
      for (const p of toRaw(this.players)) {
        if (!p.clubId) continue
        let arr = playersByClubId.get(p.clubId)
        if (!arr) {
          arr = []
          playersByClubId.set(p.clubId, arr)
        }
        arr.push(p)
      }

      for (const comp of comps) {
        const isCup =
          comp.key === 'ileague_cup' ||
          comp.key === 'en_fa_cup' ||
          comp.key === 'en_carabao_cup' ||
          comp.key === 'jp_jleague_cup' ||
          comp.key === 'jp_emperors_cup' ||
          comp.key === 'it_coppa_italia' ||
          comp.key === 'it_supercoppa' ||
          comp.key === 'de_dfb_pokal' ||
          comp.key === 'de_dfl_supercup' ||
          comp.key === 'fr_coupe_de_france' ||
          comp.key === 'fr_trophee_des_champions' ||
          comp.key === 'nl_knvb_beker' ||
          comp.key === 'nl_johan_cruyff_shield' ||
          comp.key === 'kr_korea_cup' ||
          comp.key === 'kr_super_cup' ||
          comp.key === 'sa_kings_cup' ||
          comp.key === 'sa_super_cup' ||
          comp.key === 'ma_coupe_du_trone' ||
          comp.key === 'ma_coupe_excellence' ||
          comp.key === 'ar_copa_argentina' ||
          comp.key === 'ar_trofeo_campeones' ||
          comp.key === 'ar_supercopa_argentina' ||
          comp.key === 'ar_supercopa_internacional'
        const minApps = isCup ? 2 : 5

        const candidates: Array<{
          p: Player
          c: Club
          apps: number
          minutes: number
          goals: number
          assists: number
          cleanSheets: number
          avgRating: number
          bestScore: number
        }> = []

        for (const c of awardClubMap.values()) {
          const matchesComp =
            comp.key === 'ileague_cup'
              ? c.league === 'super_league' || c.league === 'championship'
              : comp.key === 'en_fa_cup'
                ? c.league.startsWith('en_')
                : comp.key === 'en_carabao_cup'
                  ? c.league === 'en_premier_league' ||
                    c.league === 'en_championship' ||
                    c.league === 'en_league_one' ||
                    c.league === 'en_league_two'
                  : comp.key === 'en_national_league_6'
                    ? c.league === 'en_national_league_north' || c.league === 'en_national_league_south'
                    : comp.key === 'jp_jleague_cup'
                      ? c.league === 'jp_j1_league' || c.league === 'jp_j2_league' || c.league === 'jp_j3_league'
                      : comp.key === 'jp_emperors_cup'
                        ? c.league.startsWith('jp_')
                        : comp.key === 'it_coppa_italia' || comp.key === 'it_supercoppa'
                          ? c.league.startsWith('it_') && c.league !== 'it_primavera_1'
                          : comp.key === 'de_dfb_pokal' || comp.key === 'de_dfl_supercup'
                            ? c.league.startsWith('de_') && c.league !== 'de_u19_nachwuchsliga'
                            : comp.key === 'fr_coupe_de_france' || comp.key === 'fr_trophee_des_champions'
                              ? c.league.startsWith('fr_') && c.league !== 'fr_national_u19'
                              : comp.key === 'nl_knvb_beker' || comp.key === 'nl_johan_cruyff_shield'
                                ? c.league.startsWith('nl_') && c.league !== 'nl_o21'
                                : comp.key === 'kr_korea_cup' || comp.key === 'kr_super_cup'
                                  ? c.league.startsWith('kr_')
                                  : comp.key === 'sa_kings_cup' || comp.key === 'sa_super_cup'
                                    ? c.league.startsWith('sa_')
                                    : comp.key === 'ma_coupe_du_trone' || comp.key === 'ma_coupe_excellence'
                                      ? c.league.startsWith('ma_')
                                      : comp.key === 'ar_copa_argentina' ||
                                          comp.key === 'ar_trofeo_campeones' ||
                                          comp.key === 'ar_supercopa_argentina' ||
                                          comp.key === 'ar_supercopa_internacional'
                                        ? c.league.startsWith('ar_') && c.league !== 'ar_proyeccion'
                                        : comp.key === c.league
          if (!matchesComp) continue
          const clubPlayers = playersByClubId.get(c.id)
          if (!clubPlayers) continue
          const isChamp = c.id === championIds[comp.key]
          for (const p of clubPlayers) {
            const bd = isCup ? p.seasonBreakdown.cup : p.seasonBreakdown.league
            if (!bd || bd.apps <= 0) continue
            const goals = p.position !== 'GK' ? bd.goalsOrConceded : isCup ? p.stats.cupGoals : Math.max(0, p.stats.goals - p.stats.cupGoals)
            const avgRating = bd.apps > 0 ? Number((bd.ratingSum / bd.apps).toFixed(2)) : 0
            const cleanSheets = bd.cleanSheets ?? (p.position === 'GK' && !isCup ? p.stats.cleanSheets : 0)
            const minutes = bd.minutes ?? p.stats.minutes
            const bestScore = avgRating * 10 + goals * 0.45 + bd.assists * 0.35 + bd.mom * 0.6 + (isChamp ? 2.5 : 0)
            candidates.push({
              p,
              c,
              apps: bd.apps,
              minutes,
              goals,
              assists: bd.assists,
              cleanSheets,
              avgRating,
              bestScore,
            })
          }
        }

        const toEntry = (
          item: (typeof candidates)[number] | undefined,
          value: number
        ): AwardPlayerEntry | null =>
          item
            ? {
                playerId: item.p.id,
                playerName: item.p.name,
                clubId: item.c.id,
                clubName: item.c.name,
                position: item.p.position,
                age: item.p.age,
                value,
                avgRating: item.avgRating,
                apps: item.apps,
                goals: item.goals,
                assists: item.assists,
                cleanSheets: item.cleanSheets,
              }
            : null

        const topScorerItem = [...candidates]
          .filter((x) => x.goals > 0)
          .sort((a, b) => b.goals - a.goals || a.minutes - b.minutes || a.apps - b.apps)[0]
        const topAssistItem = [...candidates]
          .filter((x) => x.assists > 0)
          .sort((a, b) => b.assists - a.assists || a.apps - b.apps)[0]
        const eligible = candidates.filter((x) => x.apps >= minApps)
        const pool = eligible.length > 0 ? eligible : candidates
        const bestPlayerItem = [...pool].sort((a, b) => b.bestScore - a.bestScore)[0]
        const bestGkItem = [...pool]
          .filter((x) => x.p.position === 'GK')
          .sort((a, b) => b.cleanSheets * 1.6 + b.avgRating * 3 - (a.cleanSheets * 1.6 + a.avgRating * 3))[0]
        const bestU23Item = [...pool]
          .filter((x) => x.p.age <= 23)
          .sort((a, b) => b.bestScore - a.bestScore)[0]

        // Top XI (4-3-3)
        const pickedIds = new Set<string>()
        const pickBest = (
          slotLabel: string,
          preferredPositions: string[],
          fallbackPositions: string[]
        ): TopXIEntry | null => {
          const sorted = [...pool].sort((a, b) => b.bestScore - a.bestScore)
          const match =
            sorted.find((x) => !pickedIds.has(x.p.id) && preferredPositions.includes(x.p.position)) ??
            sorted.find((x) => !pickedIds.has(x.p.id) && fallbackPositions.includes(x.p.position)) ??
            sorted.find((x) => !pickedIds.has(x.p.id))
          if (!match) return null
          pickedIds.add(match.p.id)
          return {
            slotLabel,
            playerId: match.p.id,
            playerName: match.p.name,
            clubId: match.c.id,
            clubName: match.c.name,
            position: match.p.position,
            avgRating: match.avgRating,
            goals: match.goals,
            assists: match.assists,
          }
        }

        const xiSlots: Array<{ slot: string; pref: string[]; fall: string[] }> = [
          { slot: 'GK', pref: ['GK'], fall: ['GK'] },
          { slot: 'LB', pref: ['LB'], fall: ['CB', 'RB', 'WM'] },
          { slot: 'CB', pref: ['CB'], fall: ['LB', 'RB', 'DM'] },
          { slot: 'CB', pref: ['CB'], fall: ['LB', 'RB', 'DM'] },
          { slot: 'RB', pref: ['RB'], fall: ['CB', 'LB', 'WM'] },
          { slot: 'CM', pref: ['DM', 'CM'], fall: ['AM', 'WM'] },
          { slot: 'CM', pref: ['CM', 'AM'], fall: ['DM', 'WM'] },
          { slot: 'CM', pref: ['CM', 'AM', 'DM'], fall: ['WM', 'LW', 'RW'] },
          { slot: 'LW', pref: ['LW', 'WM'], fall: ['AM', 'ST', 'RW'] },
          { slot: 'ST', pref: ['ST'], fall: ['LW', 'RW', 'AM'] },
          { slot: 'RW', pref: ['RW', 'WM'], fall: ['AM', 'ST', 'LW'] },
        ]
        const topXI = xiSlots
          .map((s) => pickBest(s.slot, s.pref, s.fall))
          .filter((x): x is TopXIEntry => x !== null)

        // Grant Individual Achievements & Market Value Bonus
        if (topScorerItem) addAchievement(topScorerItem.p, comp.key, 'top_scorer', `Top Skor ${comp.label}`, topScorerItem.c.name, 0.08)
        if (topAssistItem) addAchievement(topAssistItem.p, comp.key, 'top_assist', `Top Asis ${comp.label}`, topAssistItem.c.name, 0.07)
        if (bestPlayerItem) addAchievement(bestPlayerItem.p, comp.key, 'best_player', `Pemain Terbaik ${comp.label}`, bestPlayerItem.c.name, 0.1)
        if (bestGkItem) addAchievement(bestGkItem.p, comp.key, 'best_gk', `Kiper Terbaik ${comp.label}`, bestGkItem.c.name, 0.08)
        if (bestU23Item) addAchievement(bestU23Item.p, comp.key, 'best_u23', `Pemain U-23 Terbaik ${comp.label}`, bestU23Item.c.name, 0.08)
        for (const xi of topXI) {
          const p = this.players.find((pl) => pl.id === xi.playerId)
          if (p) addAchievement(p, comp.key, 'top_xi', `Top XI ${comp.label}`, xi.clubName, 0.04)
        }

        results.push({
          season: seasonLabel,
          competition: comp.key,
          competitionLabel: comp.label,
          topScorer: toEntry(topScorerItem, topScorerItem?.goals ?? 0),
          topAssist: toEntry(topAssistItem, topAssistItem?.assists ?? 0),
          bestPlayer: toEntry(bestPlayerItem, bestPlayerItem?.avgRating ?? 0),
          bestGoalkeeper: toEntry(bestGkItem, bestGkItem?.cleanSheets ?? 0),
          bestU23: toEntry(bestU23Item, bestU23Item?.avgRating ?? 0),
          topXI,
        })
      }

      // Apply market value bonus to Awarding winners
      for (const [pid, pct] of awardBonusMap.entries()) {
        const p = this.players.find((pl) => pl.id === pid)
        if (!p) continue
        const oldVal = p.marketValueIdr
        const newVal = Math.round((oldVal * (1 + pct)) / 1_000_000) * 1_000_000
        if (newVal > oldVal) {
          p.previousMarketValueIdr = oldVal
          p.marketValueIdr = newVal
          const cName = this.clubs.find((c) => c.id === p.clubId)?.name ?? 'Free Agent'
          p.marketValueHistory.push({
            date: this.currentDate,
            periodLabel: `Awarding ${seasonLabel}`,
            valueIdr: newVal,
            clubName: cName,
            age: p.age,
          })
        }
      }

      return results
    },

    processEndOfSeason(): SeasonSummary {
      if (this.processedSeasonEndYear === this.seasonYear) {
        const existing = this.seasonHistory.find((s) => s.season === this.seasonLabel)
        if (existing) {
          this.showEndOfSeasonModal = false
          return existing
        }
      }
      this.processedSeasonEndYear = this.seasonYear

      const superTable = this.getSortedStandings('super_league')
      const superChampId = superTable[0]?.clubId ?? ''
      const relegatedToChamp = superTable.slice(-3).map((r) => r.clubId)

      // Championship Promotion: Juara Barat & Timur (Finalists) + Winner of Rank 2 Playoff (3rd place)
      const finalFix = this.fixtures.find((f) => f.id === this.championshipPlayoff.finalFixtureId)
      const thirdFix = this.fixtures.find((f) => f.id === this.championshipPlayoff.thirdPlaceFixtureId)
      const relegFix = this.fixtures.find((f) => f.id === this.championshipPlayoff.relegationFixtureId)

      const barat = this.getSortedStandings('championship_barat')
      const timur = this.getSortedStandings('championship_timur')

      const b1 = finalFix?.homeClubId ?? barat[0]?.clubId
      const t1 = finalFix?.awayClubId ?? timur[0]?.clubId
      const thirdW = thirdFix?.winnerClubId ?? thirdFix?.homeClubId
      const promotedToSuper = [b1, t1, thirdW].filter((id): id is string => Boolean(id))

      // Championship Relegation: Barat #10, Timur #10, and loser of Rank 9 Playoff
      const relegPlayoffLoser = relegFix
        ? relegFix.winnerClubId === relegFix.homeClubId
          ? relegFix.awayClubId
          : relegFix.homeClubId
        : undefined
      const relegatedToNus = [
        barat[9]?.clubId,
        timur[9]?.clubId,
        relegPlayoffLoser,
      ].filter((id): id is string => Boolean(id))

      // Liga Nusantara Promotion: all 3 Group Winners in Mini-Group
      const nusPromoTable = this.getSortedStandings('nusantara_playoff')
      const promotedToChamp = nusPromoTable.slice(0, 3).map((r) => r.clubId)

      // Liga Nusantara Relegation: Bottom 2 of each group (6 clubs out <-> 6 reserve clubs in)
      const nusA = this.getSortedStandings('nusantara_a')
      const nusB = this.getSortedStandings('nusantara_b')
      const nusC = this.getSortedStandings('nusantara_c')
      const relegatedFromNus = [
        ...nusA.slice(-2).map((r) => r.clubId),
        ...nusB.slice(-2).map((r) => r.clubId),
        ...nusC.slice(-2).map((r) => r.clubId),
      ]

      // Prize money & trophies
      const superChampClub = this.clubs.find((c) => c.id === superChampId)
      if (superChampClub) {
        superChampClub.budgetIdr += 8_000_000_000
        this.awardTrophyImmediately({
          competitionId: 'super_league',
          competitionName: 'Super League Indonesia',
          season: this.seasonLabel,
          winnerClubId: superChampClub.id,
          category: 'Liga Domestik',
        })
        if (superChampClub.id === this.manager.clubId) {
          this.manager.trophies.push(`Super League ${this.seasonLabel}`)
          this.manager.reputation = Math.min(99, this.manager.reputation + 10)
        }
      }

      // Compute Season Leaders
      const withApps = this.players.filter((p) => p.stats.appearances > 0)
      const topScorerP = [...withApps].sort((a, b) => b.stats.goals - a.stats.goals)[0]
      const topAssistP = [...withApps].sort((a, b) => b.stats.assists - a.stats.assists)[0]
      const bestPlayerP = [...withApps]
        .filter((p) => p.stats.appearances >= 8)
        .sort(
          (a, b) =>
            b.stats.ratingSum / b.stats.appearances - a.stats.ratingSum / a.stats.appearances
        )[0]

      const competitionAwards = this.computeCompetitionAwards(this.seasonLabel, {
        super_league: superChampId,
        championship: promotedToSuper[0] ?? '',
        liga_nusantara: promotedToChamp[0] ?? '',
        ileague_cup: this.cup.championClubId ?? '',
        en_premier_league: this.getSortedStandings('en_premier_league')[0]?.clubId ?? '',
        en_premier_league_2: '',
        en_championship: this.getSortedStandings('en_championship')[0]?.clubId ?? '',
        en_league_one: this.getSortedStandings('en_league_one')[0]?.clubId ?? '',
        en_league_two: this.getSortedStandings('en_league_two')[0]?.clubId ?? '',
        en_national_league: this.getSortedStandings('en_national_league')[0]?.clubId ?? '',
        en_national_league_6: this.getSortedStandings('en_national_league_north')[0]?.clubId ?? '',
        en_fa_cup: this.englishCups.faCup.championClubId ?? '',
        en_carabao_cup: this.englishCups.carabaoCup.championClubId ?? '',
        en_community_shield: this.englishCups.communityShield.championClubId ?? '',
        jp_j1_league: this.getSortedStandings('jp_j1_league')[0]?.clubId ?? '',
        jp_j2_league: this.getSortedStandings('jp_j2_league')[0]?.clubId ?? '',
        jp_j3_league: this.getSortedStandings('jp_j3_league')[0]?.clubId ?? '',
        jp_jfl: this.getSortedStandings('jp_jfl')[0]?.clubId ?? '',
        jp_jleague_cup: this.japaneseCups.jLeagueCup.championClubId ?? '',
        jp_emperors_cup: this.japaneseCups.emperorsCup.championClubId ?? '',
        jp_prince_takamado_u18: this.takamadoU18?.championClubId ?? '',
        id_epa_one_u20: this.epaU20?.championClubId ?? '',
        es_laliga: this.getSortedStandings('es_laliga')[0]?.clubId ?? '',
        es_laliga2: this.getSortedStandings('es_laliga2')[0]?.clubId ?? '',
        es_primera_fed_g1: this.getSortedStandings('es_primera_fed_g1')[0]?.clubId ?? '',
        es_primera_fed_g2: this.getSortedStandings('es_primera_fed_g2')[0]?.clubId ?? '',
        es_primera_federacion: this.getSortedStandings('es_primera_fed_g1')[0]?.clubId ?? '',
        es_supercopa: this.spanishCups?.supercopa.championClubId ?? '',
        es_copa_del_rey: this.spanishCups?.copaDelRey.championClubId ?? '',
        br_serie_a: this.getSortedStandings('br_serie_a')[0]?.clubId ?? '',
        br_serie_b: this.getSortedStandings('br_serie_b')[0]?.clubId ?? '',
        br_serie_c: this.brazilianSerieC?.championClubId ?? this.getSortedStandings('br_serie_c_a')[0]?.clubId ?? '',
        br_copa_do_brasil: this.brazilianCups?.copaDoBrasil.championClubId ?? '',
        br_supercopa: this.brazilianCups?.supercopa.championClubId ?? '',
        br_cbf_u20: this.brazilianU20?.championClubId ?? this.getSortedStandings('br_cbf_u20')[0]?.clubId ?? '',
        it_serie_a: this.getSortedStandings('it_serie_a')[0]?.clubId ?? '',
        it_serie_b: this.getSortedStandings('it_serie_b')[0]?.clubId ?? '',
        it_serie_c: this.getSortedStandings('it_serie_c_a')[0]?.clubId ?? '',
        it_serie_c_a: this.getSortedStandings('it_serie_c_a')[0]?.clubId ?? '',
        it_serie_c_b: this.getSortedStandings('it_serie_c_b')[0]?.clubId ?? '',
        it_serie_c_c: this.getSortedStandings('it_serie_c_c')[0]?.clubId ?? '',
        it_coppa_italia: this.italianCups?.coppaItalia.championClubId ?? '',
        it_supercoppa: this.italianCups?.supercoppa.championClubId ?? '',
        it_primavera_1: this.getSortedStandings('it_primavera_1')[0]?.clubId ?? '',
        de_bundesliga: this.getSortedStandings('de_bundesliga')[0]?.clubId ?? '',
        de_2_bundesliga: this.getSortedStandings('de_2_bundesliga')[0]?.clubId ?? '',
        de_3_liga: this.getSortedStandings('de_3_liga')[0]?.clubId ?? '',
        de_dfb_pokal: this.germanCups?.dfbPokal.championClubId ?? '',
        de_dfl_supercup: this.germanCups?.dflSupercup.championClubId ?? '',
        de_u19_nachwuchsliga: this.germanU19?.championClubId ?? '',
        fr_ligue_1: this.getSortedStandings('fr_ligue_1')[0]?.clubId ?? '',
        fr_ligue_2: this.getSortedStandings('fr_ligue_2')[0]?.clubId ?? '',
        fr_ligue_3: this.getSortedStandings('fr_ligue_3')[0]?.clubId ?? '',
        fr_national_1: this.getSortedStandings('fr_national_1_a')[0]?.clubId ?? '',
        fr_coupe_de_france: this.frenchCups?.coupeDeFrance.championClubId ?? '',
        fr_trophee_des_champions: this.frenchCups?.tropheeDesChampions.championClubId ?? '',
        fr_national_u19: this.frenchU19?.championClubId ?? '',
        nl_eredivisie: this.getSortedStandings('nl_eredivisie')[0]?.clubId ?? '',
        nl_eerste_divisie: this.getSortedStandings('nl_eerste_divisie')[0]?.clubId ?? '',
        nl_tweede_divisie: this.getSortedStandings('nl_tweede_divisie')[0]?.clubId ?? '',
        nl_knvb_beker: this.dutchCups?.knvbBeker.championClubId ?? '',
        nl_johan_cruyff_shield: this.dutchCups?.johanCruyffShield.championClubId ?? '',
        nl_o21: this.dutchO21?.championClubId ?? '',
        kr_k_league_1: this.getSortedStandings('kr_k_league_1')[0]?.clubId ?? '',
        kr_k_league_2: this.getSortedStandings('kr_k_league_2')[0]?.clubId ?? '',
        kr_k3_league: this.getSortedStandings('kr_k3_league')[0]?.clubId ?? '',
        kr_k4_league: this.getSortedStandings('kr_k4_league')[0]?.clubId ?? '',
        kr_korea_cup: this.koreanCups?.koreaCup.championClubId ?? '',
        kr_super_cup: this.koreanCups?.superCup.championClubId ?? '',
        sa_pro_league: this.getSortedStandings('sa_pro_league')[0]?.clubId ?? '',
        sa_first_division: this.getSortedStandings('sa_first_division')[0]?.clubId ?? '',
        sa_first_division_playoff: this.saudiPlayoffs?.winnerClubId ?? '',
        sa_kings_cup: this.saudiCups?.kingsCup.championClubId ?? '',
        sa_super_cup: this.saudiCups?.superCup.championClubId ?? '',
        ma_botola_pro: this.getSortedStandings('ma_botola_pro')[0]?.clubId ?? '',
        ma_botola_2: this.getSortedStandings('ma_botola_2')[0]?.clubId ?? '',
        ma_playoff: this.moroccoPlayoffs?.po1WinnerId ?? '',
        ma_coupe_du_trone: this.moroccoCups?.coupeDuTrone.championClubId ?? '',
        ma_coupe_excellence: this.moroccoCups?.coupeExcellence.championClubId ?? '',
        ar_liga_profesional: this.argentinaPlayoffs?.clausuraChampionId ?? this.argentinaPlayoffs?.aperturaChampionId ?? '',
        ar_primera_nacional: this.argentinaPlayoffs?.pnFinal.championClubId ?? '',
        ar_pn_final: this.argentinaPlayoffs?.pnFinal.championClubId ?? '',
        ar_pn_reducido: this.argentinaPlayoffs?.pnReducido.championClubId ?? '',
        ar_copa_argentina: this.argentinaCups?.copaArgentina.championClubId ?? '',
        ar_trofeo_campeones: this.argentinaCups?.trofeoCampeones.championClubId ?? '',
        ar_supercopa_argentina: this.argentinaCups?.supercopaArgentina.championClubId ?? '',
        ar_supercopa_internacional: this.argentinaCups?.supercopaInternacional.championClubId ?? '',
        ar_proyeccion: this.argentinaProyeccion?.knockout.championClubId ?? '',
      })
      this.seasonAwards.unshift(...competitionAwards)

      // Award league & development trophies to champions (idempotent via awardTrophyImmediately)
      const leagueTrophyEntries: Array<[string, string | undefined | null, string, ClubTrophyCategory]> = [
        ['id_championship', promotedToSuper[0] ? (finalFix?.winnerClubId ?? promotedToSuper[0]) : undefined, 'Championship Indonesia', 'Liga Domestik'],
        ['id_liga_nusantara', promotedToChamp[0], 'Liga Nusantara', 'Liga Domestik'],
        ['en_premier_league', this.getSortedStandings('en_premier_league')[0]?.clubId, 'Premier League', 'Liga Domestik'],
        ['en_championship', this.getSortedStandings('en_championship')[0]?.clubId, 'EFL Championship', 'Liga Domestik'],
        ['en_league_one', this.getSortedStandings('en_league_one')[0]?.clubId, 'League One', 'Liga Domestik'],
        ['en_league_two', this.getSortedStandings('en_league_two')[0]?.clubId, 'League Two', 'Liga Domestik'],
        ['en_national_league', this.getSortedStandings('en_national_league')[0]?.clubId, 'National League', 'Liga Domestik'],
        ['en_national_league_north', this.getSortedStandings('en_national_league_north')[0]?.clubId, 'National League North', 'Liga Domestik'],
        ['en_national_league_south', this.getSortedStandings('en_national_league_south')[0]?.clubId, 'National League South', 'Liga Domestik'],
        ['en_premier_league_2', this.getSortedStandings('en_premier_league_2')[0]?.clubId, 'Premier League 2', 'Liga Domestik'],
        ['jp_j1_league', this.getSortedStandings('jp_j1_league')[0]?.clubId, 'J1 League', 'Liga Domestik'],
        ['jp_j2_league', this.getSortedStandings('jp_j2_league')[0]?.clubId, 'J2 League', 'Liga Domestik'],
        ['jp_j3_league', this.getSortedStandings('jp_j3_league')[0]?.clubId, 'J3 League', 'Liga Domestik'],
        ['jp_jfl', this.getSortedStandings('jp_jfl')[0]?.clubId, 'Japan Football League', 'Liga Domestik'],
        ['es_laliga', this.getSortedStandings('es_laliga')[0]?.clubId, 'LaLiga', 'Liga Domestik'],
        ['es_laliga2', this.getSortedStandings('es_laliga2')[0]?.clubId, 'LaLiga2', 'Liga Domestik'],
        ['es_primera_fed_g1', this.getSortedStandings('es_primera_fed_g1')[0]?.clubId, 'Primera Federación Grupo I', 'Liga Domestik'],
        ['es_primera_fed_g2', this.getSortedStandings('es_primera_fed_g2')[0]?.clubId, 'Primera Federación Grupo II', 'Liga Domestik'],
        ['br_serie_a', this.getSortedStandings('br_serie_a')[0]?.clubId, 'Série A Brasil', 'Liga Domestik'],
        ['br_serie_b', this.getSortedStandings('br_serie_b')[0]?.clubId, 'Série B Brasil', 'Liga Domestik'],
        ['br_serie_c', this.brazilianSerieC?.championClubId ?? this.getSortedStandings('br_serie_c_a')[0]?.clubId, 'Série C Brasil', 'Liga Domestik'],
        ['br_cbf_u20', this.brazilianU20?.championClubId ?? this.getSortedStandings('br_cbf_u20')[0]?.clubId, 'CBF Brasileiro U20', 'Liga Domestik'],
        ['it_serie_a', this.getSortedStandings('it_serie_a')[0]?.clubId, 'Serie A Italia', 'Liga Domestik'],
        ['it_serie_b', this.getSortedStandings('it_serie_b')[0]?.clubId, 'Serie B Italia', 'Liga Domestik'],
        ['it_serie_c_a', this.getSortedStandings('it_serie_c_a')[0]?.clubId, 'Serie C - Girone A', 'Liga Domestik'],
        ['it_serie_c_b', this.getSortedStandings('it_serie_c_b')[0]?.clubId, 'Serie C - Girone B', 'Liga Domestik'],
        ['it_serie_c_c', this.getSortedStandings('it_serie_c_c')[0]?.clubId, 'Serie C - Girone C', 'Liga Domestik'],
        ['it_primavera_1', this.getSortedStandings('it_primavera_1')[0]?.clubId, 'Primavera 1', 'Liga Domestik'],
        ['de_bundesliga', this.getSortedStandings('de_bundesliga')[0]?.clubId, 'Bundesliga', 'Liga Domestik'],
        ['de_2_bundesliga', this.getSortedStandings('de_2_bundesliga')[0]?.clubId, '2. Bundesliga', 'Liga Domestik'],
        ['de_3_liga', this.getSortedStandings('de_3_liga')[0]?.clubId, '3. Liga', 'Liga Domestik'],
        ['de_u19', this.germanU19?.championClubId, 'U19 DFB-Nachwuchsliga', 'Liga Domestik'],
        ['fr_ligue_1', this.getSortedStandings('fr_ligue_1')[0]?.clubId, 'Ligue 1', 'Liga Domestik'],
        ['fr_ligue_2', this.getSortedStandings('fr_ligue_2')[0]?.clubId, 'Ligue 2', 'Liga Domestik'],
        ['fr_ligue_3', this.getSortedStandings('fr_ligue_3')[0]?.clubId, 'Ligue 3', 'Liga Domestik'],
        ['fr_national_1_a', this.getSortedStandings('fr_national_1_a')[0]?.clubId, 'Championnat National 1 - Grup A', 'Liga Domestik'],
        ['fr_national_1_b', this.getSortedStandings('fr_national_1_b')[0]?.clubId, 'Championnat National 1 - Grup B', 'Liga Domestik'],
        ['fr_national_1_c', this.getSortedStandings('fr_national_1_c')[0]?.clubId, 'Championnat National 1 - Grup C', 'Liga Domestik'],
        ['fr_u19', this.frenchU19?.championClubId, 'Championnat National U19', 'Liga Domestik'],
        ['nl_eredivisie', this.getSortedStandings('nl_eredivisie')[0]?.clubId, 'Eredivisie', 'Liga Domestik'],
        ['nl_eerste_divisie', this.getSortedStandings('nl_eerste_divisie')[0]?.clubId, 'Eerste Divisie', 'Liga Domestik'],
        ['nl_tweede_divisie', this.getSortedStandings('nl_tweede_divisie')[0]?.clubId, 'Tweede Divisie', 'Liga Domestik'],
        ['nl_o21', this.dutchO21?.championClubId, 'O21 Divisie 1', 'Liga Domestik'],
        ['kr_k_league_1', this.getSortedStandings('kr_k_league_1')[0]?.clubId, 'K League 1', 'Liga Domestik'],
        ['kr_k_league_2', this.getSortedStandings('kr_k_league_2')[0]?.clubId, 'K League 2', 'Liga Domestik'],
        ['kr_k3_league', this.getSortedStandings('kr_k3_league')[0]?.clubId, 'K3 League', 'Liga Domestik'],
        ['kr_k4_league', this.getSortedStandings('kr_k4_league')[0]?.clubId, 'K4 League', 'Liga Domestik'],
        ['sa_pro_league', this.getSortedStandings('sa_pro_league')[0]?.clubId, 'Saudi Pro League', 'Liga Domestik'],
        ['sa_first_division', this.getSortedStandings('sa_first_division')[0]?.clubId, 'Saudi First Division League', 'Liga Domestik'],
        ['ma_botola_pro', this.getSortedStandings('ma_botola_pro')[0]?.clubId, 'Botola Pro Inwi', 'Liga Domestik'],
        ['ma_botola_2', this.getSortedStandings('ma_botola_2')[0]?.clubId, 'Botola Pro 2', 'Liga Domestik'],
        ['ar_apertura', this.argentinaPlayoffs?.aperturaChampionId, 'Torneo Apertura (Argentina)', 'Liga Domestik'],
        ['ar_clausura', this.argentinaPlayoffs?.clausuraChampionId, 'Torneo Clausura (Argentina)', 'Liga Domestik'],
        ['ar_primera_nacional', this.argentinaPlayoffs?.pnFinal.championClubId, 'Primera Nacional', 'Liga Domestik'],
      ]
      for (const [compId, cid, title, cat] of leagueTrophyEntries) {
        if (!cid) continue
        this.awardTrophyImmediately({
          competitionId: compId,
          competitionName: title,
          season: this.seasonLabel,
          winnerClubId: cid,
          category: cat,
        })
      }

      const summary: SeasonSummary = {
        season: this.seasonLabel,
        superLeagueChampionId: superChampId,
        iLeagueCupChampionId: this.cup.championClubId ?? '',
        iLeagueCupRunnerUpId: this.cup.runnerUpClubId ?? '',
        promotedToSuper,
        relegatedToChampionship: relegatedToChamp,
        promotedToChampionship: promotedToChamp,
        relegatedToNusantara: relegatedToNus,
        topScorer: topScorerP
          ? {
              playerId: topScorerP.id,
              name: topScorerP.name,
              clubId: topScorerP.clubId ?? '',
              goals: topScorerP.stats.goals,
            }
          : null,
        topAssist: topAssistP
          ? {
              playerId: topAssistP.id,
              name: topAssistP.name,
              clubId: topAssistP.clubId ?? '',
              assists: topAssistP.stats.assists,
            }
          : null,
        bestPlayer: bestPlayerP
          ? {
              playerId: bestPlayerP.id,
              name: bestPlayerP.name,
              clubId: bestPlayerP.clubId ?? '',
              avgRating: Number((bestPlayerP.stats.ratingSum / bestPlayerP.stats.appearances).toFixed(2)),
            }
          : null,
        competitionAwards,
      }
      this.seasonHistory.push(summary)

      // Record clubHistory for ALL clubs BEFORE promotion/relegation moves them
      const champFinalWinnerId = finalFix?.winnerClubId
      const getCupResultForClub = (cid: string): string => {
        if (this.cup.championClubId === cid) return 'Juara'
        if (this.cup.runnerUpClubId === cid) return 'Runner-up'
        const roundNames: Array<[CupRoundKey, string]> = [
          ['semi_final', 'Semifinal'],
          ['quarter_final', '8 Besar'],
          ['round_of_12', '12 Besar'],
        ]
        for (const [rk, lbl] of roundNames) {
          if (this.cup.ties.some((t) => t.round === rk && (t.homeClubId === cid || t.awayClubId === cid))) {
            return lbl
          }
        }
        if (this.cup.groups.some((g) => g.clubIds.includes(cid))) return 'Babak Grup'
        return 'Tidak Ikut'
      }

      const enPlTable = this.getSortedStandings('en_premier_league')
      this.lastEnglishWinners = {
        plChampionId: enPlTable[0]?.clubId ?? '',
        plRunnerUpId: enPlTable[1]?.clubId ?? '',
        faCupChampionId: this.englishCups.faCup.championClubId ?? '',
      }
      enPlTable.forEach((row, idx) => {
        const c = this.clubs.find((cl) => cl.id === row.clubId)
        if (c) c.hasEuropeanQualification = idx < 7
      })
      const enChTable = this.getSortedStandings('en_championship')
      const enL1Table = this.getSortedStandings('en_league_one')
      const enL2Table = this.getSortedStandings('en_league_two')
      const enNlTable = this.getSortedStandings('en_national_league')
      const enNlnTable = this.getSortedStandings('en_national_league_north')
      const enNlsTable = this.getSortedStandings('en_national_league_south')

      const enPlRel = enPlTable.slice(-3).map((r) => r.clubId)
      const enChPro = [enChTable[0]?.clubId, enChTable[1]?.clubId, this.englishPlayoffs.en_championship.winnerClubId].filter((id): id is string => Boolean(id))
      const enChRel = enChTable.slice(-3).map((r) => r.clubId)
      const enL1Pro = [enL1Table[0]?.clubId, enL1Table[1]?.clubId, this.englishPlayoffs.en_league_one.winnerClubId].filter((id): id is string => Boolean(id))
      const enL1Rel = enL1Table.slice(-4).map((r) => r.clubId)
      const enL2Pro = [enL2Table[0]?.clubId, enL2Table[1]?.clubId, enL2Table[2]?.clubId, this.englishPlayoffs.en_league_two.winnerClubId].filter((id): id is string => Boolean(id))
      const enL2Rel = enL2Table.slice(-2).map((r) => r.clubId)
      const enNlPro = [enNlTable[0]?.clubId, this.englishPlayoffs.en_national_league.winnerClubId].filter((id): id is string => Boolean(id))
      const enNlRel = enNlTable.slice(-4).map((r) => r.clubId)
      const enNlnPro = [enNlnTable[0]?.clubId, this.englishPlayoffs.en_national_league_north.winnerClubId].filter((id): id is string => Boolean(id))
      const enNlnRel = enNlnTable.slice(-3).map((r) => r.clubId)
      const enNlsPro = [enNlsTable[0]?.clubId, this.englishPlayoffs.en_national_league_south.winnerClubId].filter((id): id is string => Boolean(id))
      const enNlsRel = enNlsTable.slice(-3).map((r) => r.clubId)

      // Japanese Pyramid Tables & Promotion/Relegation (including JFL License Validation)
      const jpJ1Table = this.getSortedStandings('jp_j1_league')
      const jpJ2Table = this.getSortedStandings('jp_j2_league')
      const jpJ3Table = this.getSortedStandings('jp_j3_league')
      const jpJflTable = this.getSortedStandings('jp_jfl')

      jpJ1Table.forEach((row, idx) => {
        const c = this.clubs.find((cl) => cl.id === row.clubId)
        if (c) c.afcQualification = idx < 4
      })
      const jpJ1Rel = jpJ1Table.slice(-3).map((r) => r.clubId)
      const jpJ2Pro = [jpJ2Table[0]?.clubId, jpJ2Table[1]?.clubId, this.japanesePlayoffs?.jp_j2_league?.winnerClubId].filter((id): id is string => Boolean(id))
      const jpJ2Rel = jpJ2Table.slice(-3).map((r) => r.clubId)
      const jpJ3Pro = [jpJ3Table[0]?.clubId, jpJ3Table[1]?.clubId, this.japanesePlayoffs?.jp_j3_league?.winnerClubId].filter((id): id is string => Boolean(id))
      const jpJflPro = jpJflTable
        .slice(0, 6)
        .map((r) => this.clubs.find((c) => c.id === r.clubId))
        .filter((c): c is Club => Boolean(c && c.hasJLeagueLicense))
        .slice(0, 2)
        .map((c) => c.id)
      const jpJ3Rel = jpJflPro.length > 0 ? jpJ3Table.slice(-jpJflPro.length).map((r) => r.clubId) : []

      // Spanish Pyramid Tables & Satellite/B-Team Rules
      const esLaLigaTable = this.getSortedStandings('es_laliga')
      const esLaLiga2Table = this.getSortedStandings('es_laliga2')
      const esFed1Table = this.getSortedStandings('es_primera_fed_g1')
      const esFed2Table = this.getSortedStandings('es_primera_fed_g2')
      this.lastSpanishWinners = {
        laLigaChampionId: esLaLigaTable[0]?.clubId ?? null,
        laLigaRunnerUpId: esLaLigaTable[1]?.clubId ?? null,
        copaChampionId: this.spanishCups?.copaDelRey.championClubId ?? null,
        copaRunnerUpId: this.spanishCups?.copaDelRey.runnerUpClubId ?? null,
      }
      const esRes = resolveSpanishSeasonEnd({
        clubs: this.clubs,
        laLigaTable: esLaLigaTable,
        laLiga2Table: esLaLiga2Table,
        fedG1Table: esFed1Table,
        fedG2Table: esFed2Table,
        laLiga2PlayoffWinnerId: this.spanishPlayoffs?.es_laliga2?.winnerClubId,
        fedG1PlayoffWinnerId: this.spanishPlayoffs?.es_primera_fed_g1?.winnerClubId,
        fedG2PlayoffWinnerId: this.spanishPlayoffs?.es_primera_fed_g2?.winnerClubId,
      })

      // Brazilian Pyramid Tables & Promotion/Relegation
      const brSerieATable = this.getSortedStandings('br_serie_a')
      const brSerieBTable = this.getSortedStandings('br_serie_b')
      const brSerieCATable = this.getSortedStandings('br_serie_c_a')
      const brSerieCBTable = this.getSortedStandings('br_serie_c_b')
      const brSerieCCTable = this.getSortedStandings('br_serie_c_c')
      this.lastBrazilianWinners = {
        serieAChampionId: brSerieATable[0]?.clubId ?? null,
        serieARunnerUpId: brSerieATable[1]?.clubId ?? null,
        copaChampionId: this.brazilianCups?.copaDoBrasil.championClubId ?? null,
      }
      const brARel = brSerieATable.slice(-4).map((r) => r.clubId)
      const brBPro = [
        brSerieBTable[0]?.clubId,
        brSerieBTable[1]?.clubId,
        this.brazilianSerieBPlayoff?.sf1WinnerId ?? brSerieBTable[2]?.clubId,
        this.brazilianSerieBPlayoff?.sf2WinnerId ?? brSerieBTable[3]?.clubId,
      ].filter((id): id is string => Boolean(id))
      const brBRel = brSerieBTable.slice(-4).map((r) => r.clubId)
      const brCPro = [
        brSerieCBTable[0]?.clubId ?? brSerieCATable[0]?.clubId,
        brSerieCBTable[1]?.clubId ?? brSerieCATable[1]?.clubId,
        brSerieCCTable[0]?.clubId ?? brSerieCATable[2]?.clubId,
        brSerieCCTable[1]?.clubId ?? brSerieCATable[3]?.clubId,
      ].filter((id): id is string => Boolean(id))

      // Italian Pyramid Tables & Promotion/Relegation
      const itSerieATable = this.getSortedStandings('it_serie_a')
      const itSerieBTable = this.getSortedStandings('it_serie_b')
      const itSerieCATable = this.getSortedStandings('it_serie_c_a')
      const itSerieCBTable = this.getSortedStandings('it_serie_c_b')
      const itSerieCCTable = this.getSortedStandings('it_serie_c_c')
      const itARel = itSerieATable.slice(-3).map((r) => r.clubId)
      const itBPro = [
        itSerieBTable[0]?.clubId,
        itSerieBTable[1]?.clubId,
        this.italianSerieBPlayoff?.finalWinnerId ?? itSerieBTable[2]?.clubId,
      ].filter((id): id is string => Boolean(id))
      const itBRel = [
        ...itSerieBTable.slice(-3).map((r) => r.clubId),
        ...(this.italianSerieBPlayoff?.playoutLoserId ? [this.italianSerieBPlayoff.playoutLoserId] : []),
      ]
      const itCPro = [
        itSerieCATable[0]?.clubId,
        itSerieCBTable[0]?.clubId,
        itSerieCCTable[0]?.clubId,
        this.italianSerieCPlayoff?.winnerClubId ?? itSerieCATable[1]?.clubId,
      ].filter((id): id is string => Boolean(id))
      this.lastItalianWinners = {
        serieAChampionId: itSerieATable[0]?.clubId ?? 'it-inter',
        serieARunnerUpId: itSerieATable[1]?.clubId ?? 'it-napoli',
        serieATop8Ids: itSerieATable.slice(0, 8).map((r) => r.clubId),
        coppaChampionId: this.italianCups?.coppaItalia.championClubId ?? 'it-bologna',
        coppaRunnerUpId: this.italianCups?.coppaItalia.runnerUpClubId ?? 'it-milan',
        serieCTop4Ids: [
          itSerieCATable[1]?.clubId,
          itSerieCBTable[1]?.clubId,
          itSerieCCTable[1]?.clubId,
          itSerieCATable[2]?.clubId,
        ].filter((id): id is string => Boolean(id)),
      }

      // German Pyramid Tables & Promotion/Relegation
      const deBundesligaTable = this.getSortedStandings('de_bundesliga')
      const de2BundesligaTable = this.getSortedStandings('de_2_bundesliga')
      const de3LigaTable = this.getSortedStandings('de_3_liga')
      const de1Rel = deBundesligaTable.slice(-2).map((r) => r.clubId)
      const de2Pro = [de2BundesligaTable[0]?.clubId, de2BundesligaTable[1]?.clubId].filter((id): id is string => Boolean(id))
      const deBl16 = deBundesligaTable[15]?.clubId
      const deBl2_3 = de2BundesligaTable[2]?.clubId
      if (this.germanPlayoffs?.playoff12WinnerId && deBl16 && deBl2_3) {
        if (this.germanPlayoffs.playoff12WinnerId === deBl2_3) {
          de1Rel.push(deBl16)
          de2Pro.push(deBl2_3)
        }
      }
      const de2Rel = de2BundesligaTable.slice(-2).map((r) => r.clubId)
      const de3Pro = [de3LigaTable[0]?.clubId, de3LigaTable[1]?.clubId].filter((id): id is string => Boolean(id))
      const deBl2_16 = de2BundesligaTable[15]?.clubId
      const deL3_3 = de3LigaTable[2]?.clubId
      if (this.germanPlayoffs?.playoff23WinnerId && deBl2_16 && deL3_3) {
        if (this.germanPlayoffs.playoff23WinnerId === deL3_3) {
          de2Rel.push(deBl2_16)
          de3Pro.push(deL3_3)
        }
      }
      this.lastGermanWinners = {
        bundesligaChampionId: deBundesligaTable[0]?.clubId ?? 'de-bayern',
        bundesligaRunnerUpId: deBundesligaTable[1]?.clubId ?? 'de-leverkusen',
        dfbPokalChampionId: this.germanCups?.dfbPokal.championClubId ?? 'de-stuttgart',
        bundesligaTop8Ids: deBundesligaTable.slice(0, 8).map((r) => r.clubId),
      }

      // French Pyramid Tables & Promotion/Relegation (including Barrage 2 Leg & Reserve No-Promotion)
      const frL1Table = this.getSortedStandings('fr_ligue_1')
      const frL2Table = this.getSortedStandings('fr_ligue_2')
      const frL3Table = this.getSortedStandings('fr_ligue_3')
      const frN1ATable = this.getSortedStandings('fr_national_1_a')
      const frN1BTable = this.getSortedStandings('fr_national_1_b')
      const frN1CTable = this.getSortedStandings('fr_national_1_c')
      const fr1Rel = frL1Table.slice(-2).map((r) => r.clubId)
      const fr2Pro = [frL2Table[0]?.clubId, frL2Table[1]?.clubId].filter((id): id is string => Boolean(id))
      const frL1_16 = frL1Table[15]?.clubId
      const frL2_PoWinner = this.frenchPlayoffs?.barrage12WinnerId
      if (frL2_PoWinner && frL1_16 && frL2_PoWinner !== frL1_16) {
        fr1Rel.push(frL1_16)
        fr2Pro.push(frL2_PoWinner)
      }
      const fr2Rel = frL2Table.slice(-2).map((r) => r.clubId)
      const fr3Pro = [frL3Table[0]?.clubId, frL3Table[1]?.clubId].filter((id): id is string => Boolean(id))
      const frL2_16 = frL2Table[15]?.clubId
      const frL3_3 = frL3Table[2]?.clubId
      if (this.frenchPlayoffs?.barrage23WinnerId && frL2_16 && frL3_3 && this.frenchPlayoffs.barrage23WinnerId === frL3_3) {
        fr2Rel.push(frL2_16)
        fr3Pro.push(frL3_3)
      }
      const fr3Rel = frL3Table.slice(-3).map((r) => r.clubId)
      // Reserve teams (équipe réserve) in Championnat National 1 CANNOT promote to Ligue 3
      const frClubMap = new Map(this.clubs.map((c) => [c.id, c]))
      const pickTopNonReserve = (table: typeof frN1ATable): string | undefined =>
        table.find((r) => !frClubMap.get(r.clubId)?.isReserveTeam)?.clubId
      const frN1Pro = [
        pickTopNonReserve(frN1ATable),
        pickTopNonReserve(frN1BTable),
        pickTopNonReserve(frN1CTable),
      ].filter((id): id is string => Boolean(id))
      const frN1Rel = [
        ...frN1ATable.filter((r) => !frClubMap.get(r.clubId)?.isReserveTeam).slice(-2).map((r) => r.clubId),
        ...frN1BTable.filter((r) => !frClubMap.get(r.clubId)?.isReserveTeam).slice(-2).map((r) => r.clubId),
        ...frN1CTable.filter((r) => !frClubMap.get(r.clubId)?.isReserveTeam).slice(-2).map((r) => r.clubId),
      ]
      this.lastFrenchWinners = {
        ligue1ChampionId: frL1Table[0]?.clubId ?? 'fr-psg',
        ligue1RunnerUpId: frL1Table[1]?.clubId ?? 'fr-marseille',
        coupeDeFranceChampionId: this.frenchCups?.coupeDeFrance.championClubId ?? 'fr-psg',
      }

      // Dutch Pyramid Tables & Promotion/Relegation (Jong cannot promote to Eredivisie)
      const nlEreTable = this.getSortedStandings('nl_eredivisie')
      const nlEersteTable = this.getSortedStandings('nl_eerste_divisie')
      const nlTweedeTable = this.getSortedStandings('nl_tweede_divisie')
      const nlClubMap = new Map(this.clubs.map((c) => [c.id, c]))
      const nlEreRel = nlEreTable.slice(-2).map((r) => r.clubId)
      const nlEerstePro = nlEersteTable
        .filter((r) => !nlClubMap.get(r.clubId)?.isReserveTeam)
        .slice(0, 2)
        .map((r) => r.clubId)
      if (this.dutchPlayoffs?.promotedToEredivisieId && this.dutchPlayoffs?.relegatedFromEredivisieId) {
        nlEreRel.push(this.dutchPlayoffs.relegatedFromEredivisieId)
        nlEerstePro.push(this.dutchPlayoffs.promotedToEredivisieId)
      }
      const nlEersteRel = nlEersteTable
        .filter((r) => !nlClubMap.get(r.clubId)?.isReserveTeam)
        .slice(-2)
        .map((r) => r.clubId)
      const nlTweedePro = nlTweedeTable
        .filter((r) => !nlClubMap.get(r.clubId)?.isReserveTeam)
        .slice(0, 2)
        .map((r) => r.clubId)
      this.lastDutchWinners = {
        eredivisieChampionId: nlEreTable[0]?.clubId ?? 'nl-psv',
        eredivisieRunnerUpId: nlEreTable[1]?.clubId ?? 'nl-feyenoord',
        knvbBekerChampionId: this.dutchCups?.knvbBeker.championClubId ?? 'nl-psv',
      }

      // South Korea Pyramid Tables & Promotion/Relegation (Gimcheon Sangmu excluded from AFC slots)
      const krK1Table = this.getSortedStandings('kr_k_league_1')
      const krK2Table = this.getSortedStandings('kr_k_league_2')
      const krK3Table = this.getSortedStandings('kr_k3_league')
      const krK4Table = this.getSortedStandings('kr_k4_league')
      const krClubMap = new Map(this.clubs.map((c) => [c.id, c]))
      const krK1Rel = [
        ...(krK1Table[11]?.clubId ? [krK1Table[11].clubId] : []),
        ...(this.koreanPlayoffs?.relegatedFromK1 ?? []),
      ]
      const krK2Pro = [
        ...(krK2Table[0]?.clubId ? [krK2Table[0].clubId] : []),
        ...(this.koreanPlayoffs?.promotedToK1 ?? []),
      ]
      const krK3Rel = krK3Table[13]?.clubId ? [krK3Table[13].clubId] : []
      const krK4Pro = krK4Table
        .filter((r) => !krClubMap.get(r.clubId)?.isReserveTeam)
        .slice(0, 1)
        .map((r) => r.clubId)
      const krAfcSlots = krK1Table
        .map((r) => r.clubId)
        .filter((id) => id !== 'kr-gimcheon')
        .slice(0, 4)
      for (const c of this.clubs) {
        if (c.league === 'kr_k_league_1') {
          c.hasEuropeanQualification = krAfcSlots.includes(c.id)
        }
      }
      this.lastKoreanWinners = {
        k1ChampionId: krK1Table[0]?.clubId ?? 'kr-ulsan',
        k1RunnerUpId: krK1Table[1]?.clubId ?? 'kr-gangwon',
        koreaCupChampionId: this.koreanCups?.koreaCup.championClubId ?? 'kr-pohang',
      }

      // Saudi Arabia Pyramid Tables & Promotion/Relegation
      const saProTable = this.getSortedStandings('sa_pro_league')
      const saDiv1Table = this.getSortedStandings('sa_first_division')
      const saSplRel = saProTable.slice(-3).map((r) => r.clubId)
      const saDiv1Pro = [saDiv1Table[0]?.clubId, saDiv1Table[1]?.clubId].filter((id): id is string => Boolean(id))
      const saPlayoffWinner = this.saudiPlayoffs?.winnerClubId ?? saDiv1Table[2]?.clubId
      if (saPlayoffWinner && !saDiv1Pro.includes(saPlayoffWinner)) {
        saDiv1Pro.push(saPlayoffWinner)
      }
      this.lastSaudiWinners = {
        splChampionId: saProTable[0]?.clubId ?? 'sa-al-hilal',
        splRunnerUpId: saProTable[1]?.clubId ?? 'sa-al-nassr',
        kingsCupChampionId: this.saudiCups?.kingsCup.championClubId ?? saProTable[0]?.clubId ?? 'sa-al-hilal',
        kingsCupRunnerUpId: this.saudiCups?.kingsCup.runnerUpClubId ?? saProTable[1]?.clubId ?? 'sa-al-nassr',
        splStandingsOrder: saProTable.map((r) => r.clubId),
        firstDivTop14Ids: saDiv1Table.slice(0, 14).map((r) => r.clubId),
      }

      // Morocco Pyramid Tables & Promotion/Relegation (15-16 rel, 1-2 pro, 13-14 vs 3-4 2-leg playoff)
      const maProTable = this.getSortedStandings('ma_botola_pro')
      const maDiv2Table = this.getSortedStandings('ma_botola_2')
      const maProRel = maProTable.slice(-2).map((r) => r.clubId)
      const maDiv2Pro = [maDiv2Table[0]?.clubId, maDiv2Table[1]?.clubId].filter((id): id is string => Boolean(id))
      const maPro13 = maProTable[12]?.clubId
      const maDiv2_4 = maDiv2Table[3]?.clubId
      if (this.moroccoPlayoffs?.po1WinnerId && maPro13 && maDiv2_4 && this.moroccoPlayoffs.po1WinnerId === maDiv2_4) {
        maProRel.push(maPro13)
        maDiv2Pro.push(maDiv2_4)
      }
      const maPro14 = maProTable[13]?.clubId
      const maDiv2_3 = maDiv2Table[2]?.clubId
      if (this.moroccoPlayoffs?.po2WinnerId && maPro14 && maDiv2_3 && this.moroccoPlayoffs.po2WinnerId === maDiv2_3) {
        maProRel.push(maPro14)
        maDiv2Pro.push(maDiv2_3)
      }

      // Argentina Promotion & Relegation (Tabla Anual + Promedios; Primera Nacional Final + Reducido)
      const arTablaAnual = computeTablaAnualStandings(
        this.getSortedStandings('ar_apertura_a'),
        this.getSortedStandings('ar_apertura_b'),
        this.getSortedStandings('ar_clausura_a'),
        this.getSortedStandings('ar_clausura_b')
      )
      const arLpfIds = this.clubs.filter((c) => c.league === 'ar_liga_profesional').map((c) => c.id)
      const { relegatedIds: arLpfRel } = resolveArgentinaRelegation(arTablaAnual, this.argentinaPromedios ?? {}, arLpfIds)
      const arPnA = this.getSortedStandings('ar_pn_a')
      const arPnB = this.getSortedStandings('ar_pn_b')
      const arPnPro1 = this.argentinaPlayoffs?.pnFinal.championClubId ?? arPnA[0]?.clubId
      const arPnPro2 =
        this.argentinaPlayoffs?.pnReducido.championClubId ??
        (arPnB[0]?.clubId !== arPnPro1 ? arPnB[0]?.clubId : arPnA[1]?.clubId)
      const arPnPro = [arPnPro1, arPnPro2].filter((id): id is string => Boolean(id))

      this.lastArgentinaWinners = {
        trofeoChampId: this.argentinaCups?.trofeoCampeones.championClubId ?? this.argentinaPlayoffs?.clausuraChampionId ?? arTablaAnual[0]?.clubId,
        copaArgentinaChampId: this.argentinaCups?.copaArgentina.championClubId,
        tablaAnualTop1Id: arTablaAnual[0]?.clubId,
        tablaAnualTop2Id: arTablaAnual[1]?.clubId,
      }

      for (const c of this.clubs) {
        if (!Array.isArray(c.clubHistory)) c.clubHistory = []
        let table = superTable
        if (c.league === 'championship') {
          table = c.group === 'Timur' ? timur : barat
        } else if (c.league === 'liga_nusantara') {
          table = c.group === 'Grup B' ? nusB : c.group === 'Grup C' ? nusC : nusA
        } else if (c.league === 'en_premier_league') {
          table = enPlTable
        } else if (c.league === 'en_championship') {
          table = enChTable
        } else if (c.league === 'en_league_one') {
          table = enL1Table
        } else if (c.league === 'en_league_two') {
          table = enL2Table
        } else if (c.league === 'en_national_league') {
          table = enNlTable
        } else if (c.league === 'en_national_league_north') {
          table = enNlnTable
        } else if (c.league === 'en_national_league_south') {
          table = enNlsTable
        } else if (c.league === 'jp_j1_league') {
          table = jpJ1Table
        } else if (c.league === 'jp_j2_league') {
          table = jpJ2Table
        } else if (c.league === 'jp_j3_league') {
          table = jpJ3Table
        } else if (c.league === 'jp_jfl') {
          table = jpJflTable
        } else if (c.league === 'es_laliga') {
          table = esLaLigaTable
        } else if (c.league === 'es_laliga2') {
          table = esLaLiga2Table
        } else if (c.league === 'es_primera_fed_g1') {
          table = esFed1Table
        } else if (c.league === 'es_primera_fed_g2') {
          table = esFed2Table
        } else if (c.league === 'br_serie_a') {
          table = brSerieATable
        } else if (c.league === 'br_serie_b') {
          table = brSerieBTable
        } else if (c.league === 'br_serie_c') {
          table = brSerieCATable
        } else if (c.league === 'it_serie_a') {
          table = itSerieATable
        } else if (c.league === 'it_serie_b') {
          table = itSerieBTable
        } else if (c.league === 'it_serie_c_a') {
          table = itSerieCATable
        } else if (c.league === 'it_serie_c_b') {
          table = itSerieCBTable
        } else if (c.league === 'it_serie_c_c') {
          table = itSerieCCTable
        } else if (c.league === 'de_bundesliga') {
          table = deBundesligaTable
        } else if (c.league === 'de_2_bundesliga') {
          table = de2BundesligaTable
        } else if (c.league === 'de_3_liga') {
          table = de3LigaTable
        } else if (c.league === 'sa_pro_league') {
          table = saProTable
        } else if (c.league === 'sa_first_division') {
          table = saDiv1Table
        } else if (c.league === 'ma_botola_pro') {
          table = maProTable
        } else if (c.league === 'ma_botola_2') {
          table = maDiv2Table
        }
        const rankIdx = table.findIndex((r) => r.clubId === c.id)
        const rank = rankIdx >= 0 ? rankIdx + 1 : table.length

        let status: 'Juara' | 'Promosi' | 'Play-off Promosi' | 'Bertahan' | 'Degradasi' = 'Bertahan'
        if (c.league === 'super_league') {
          if (rank === 1) status = 'Juara'
          else if (relegatedToChamp.includes(c.id)) status = 'Degradasi'
        } else if (c.league === 'championship') {
          if (champFinalWinnerId === c.id) status = 'Juara'
          else if (promotedToSuper.includes(c.id)) status = 'Promosi'
          else if (relegatedToNus.includes(c.id)) status = 'Degradasi'
          else if (rank === 2) status = 'Play-off Promosi'
        } else if (c.league === 'liga_nusantara') {
          if (promotedToChamp[0] === c.id) status = 'Juara'
          else if (promotedToChamp.includes(c.id)) status = 'Promosi'
          else if (relegatedFromNus.includes(c.id)) status = 'Degradasi'
        } else if (c.league === 'en_premier_league') {
          if (rank === 1) status = 'Juara'
          else if (enPlRel.includes(c.id)) status = 'Degradasi'
        } else if (c.league === 'en_championship') {
          if (rank === 1) status = 'Juara'
          else if (enChPro.includes(c.id)) status = 'Promosi'
          else if (enChRel.includes(c.id)) status = 'Degradasi'
          else if (rank >= 3 && rank <= 6) status = 'Play-off Promosi'
        } else if (c.league === 'en_league_one') {
          if (rank === 1) status = 'Juara'
          else if (enL1Pro.includes(c.id)) status = 'Promosi'
          else if (enL1Rel.includes(c.id)) status = 'Degradasi'
          else if (rank >= 3 && rank <= 6) status = 'Play-off Promosi'
        } else if (c.league === 'en_league_two') {
          if (rank === 1) status = 'Juara'
          else if (enL2Pro.includes(c.id)) status = 'Promosi'
          else if (enL2Rel.includes(c.id)) status = 'Degradasi'
          else if (rank >= 4 && rank <= 7) status = 'Play-off Promosi'
        } else if (c.league === 'en_national_league') {
          if (rank === 1) status = 'Juara'
          else if (enNlPro.includes(c.id)) status = 'Promosi'
          else if (enNlRel.includes(c.id)) status = 'Degradasi'
          else if (rank >= 2 && rank <= 5) status = 'Play-off Promosi'
        } else if (c.league === 'en_national_league_north') {
          if (rank === 1) status = 'Juara'
          else if (enNlnPro.includes(c.id)) status = 'Promosi'
          else if (enNlnRel.includes(c.id)) status = 'Degradasi'
          else if (rank >= 2 && rank <= 5) status = 'Play-off Promosi'
        } else if (c.league === 'en_national_league_south') {
          if (rank === 1) status = 'Juara'
          else if (enNlsPro.includes(c.id)) status = 'Promosi'
          else if (enNlsRel.includes(c.id)) status = 'Degradasi'
          else if (rank >= 2 && rank <= 5) status = 'Play-off Promosi'
        } else if (c.league === 'jp_j1_league') {
          if (rank === 1) status = 'Juara'
          else if (jpJ1Rel.includes(c.id)) status = 'Degradasi'
        } else if (c.league === 'jp_j2_league') {
          if (rank === 1) status = 'Juara'
          else if (jpJ2Pro.includes(c.id)) status = 'Promosi'
          else if (jpJ2Rel.includes(c.id)) status = 'Degradasi'
          else if (rank >= 3 && rank <= 6) status = 'Play-off Promosi'
        } else if (c.league === 'jp_j3_league') {
          if (rank === 1) status = 'Juara'
          else if (jpJ3Pro.includes(c.id)) status = 'Promosi'
          else if (jpJ3Rel.includes(c.id)) status = 'Degradasi'
          else if (rank >= 3 && rank <= 6) status = 'Play-off Promosi'
        } else if (c.league === 'jp_jfl') {
          if (rank === 1) status = 'Juara'
          if (jpJflPro.includes(c.id)) status = 'Promosi'
        } else if (c.league === 'es_laliga') {
          if (rank === 1) status = 'Juara'
          else if (esRes.laLigaRelegatedIds.includes(c.id)) status = 'Degradasi'
        } else if (c.league === 'es_laliga2') {
          if (rank === 1) status = 'Juara'
          if (esRes.laLiga2PromotedIds.includes(c.id)) status = 'Promosi'
          else if (esRes.laLiga2RelegatedIds.includes(c.id)) status = 'Degradasi'
        } else if (c.league === 'es_primera_fed_g1' || c.league === 'es_primera_fed_g2') {
          if (rank === 1) status = 'Juara'
          if (esRes.primeraFedPromotedIds.includes(c.id)) status = 'Promosi'
        } else if (c.league === 'br_serie_a') {
          if (rank === 1) status = 'Juara'
          else if (brARel.includes(c.id)) status = 'Degradasi'
        } else if (c.league === 'br_serie_b') {
          if (rank === 1) status = 'Juara'
          if (brBPro.includes(c.id)) status = 'Promosi'
          else if (brBRel.includes(c.id)) status = 'Degradasi'
        } else if (c.league === 'br_serie_c') {
          if (this.brazilianSerieC?.championClubId === c.id) status = 'Juara'
          if (brCPro.includes(c.id)) status = 'Promosi'
        }

        c.clubHistory.unshift({
          season: this.seasonLabel,
          competition:
            c.league === 'en_national_league_north' || c.league === 'en_national_league_south'
              ? 'National League North/South'
              : getLeagueLabel(c.league),
          group:
            c.league === 'en_national_league_north'
              ? 'North'
              : c.league === 'en_national_league_south'
                ? 'South'
                : c.group
                  ? c.group === 'Barat' || c.group === 'Timur'
                    ? `Grup ${c.group}`
                    : c.group
                  : null,
          rank,
          status,
          cupResult: c.league.startsWith('en_') ? '-' : getCupResultForClub(c.id),
        })
      }

      // Apply English 6-tier Promotion & Relegation + Tier 7 Reserve Rotation
      for (const cid of enPlRel) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'en_championship'; c.reputation = Math.max(66, c.reputation - 3) }
      }
      for (const cid of enChPro) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'en_premier_league'; c.reputation = Math.min(82, c.reputation + 4); c.budgetIdr += 150_000_000_000 }
      }
      for (const cid of enChRel) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'en_league_one'; c.reputation = Math.max(58, c.reputation - 3) }
      }
      for (const cid of enL1Pro) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'en_championship'; c.reputation = Math.min(72, c.reputation + 3); c.budgetIdr += 25_000_000_000 }
      }
      for (const cid of enL1Rel) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'en_league_two'; c.reputation = Math.max(50, c.reputation - 3) }
      }
      for (const cid of enL2Pro) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'en_league_one'; c.reputation = Math.min(64, c.reputation + 3); c.budgetIdr += 8_000_000_000 }
      }
      for (const cid of enL2Rel) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) {
          c.league = 'en_national_league'
          c.clubStatus = 'Semi-Pro'
          c.reputation = Math.max(44, c.reputation - 3)
        }
      }
      for (const cid of enNlPro) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) {
          c.league = 'en_league_two'
          c.clubStatus = 'Profesional'
          c.reputation = Math.min(58, c.reputation + 3)
          c.budgetIdr += 3_000_000_000
        }
      }
      enNlRel.forEach((cid, idx) => {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) {
          c.league = idx % 2 === 0 ? 'en_national_league_north' : 'en_national_league_south'
          c.clubStatus = 'Semi-Pro'
          c.reputation = Math.max(40, c.reputation - 2)
        }
      })
      for (const cid of enNlnPro) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) {
          c.league = 'en_national_league'
          c.clubStatus = 'Semi-Pro'
          c.reputation = Math.min(50, c.reputation + 2)
          c.budgetIdr += 1_000_000_000
        }
      }
      for (const cid of enNlsPro) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) {
          c.league = 'en_national_league'
          c.clubStatus = 'Semi-Pro'
          c.reputation = Math.min(50, c.reputation + 2)
          c.budgetIdr += 1_000_000_000
        }
      }
      if (enNlnRel.length > 0 && this.englishNorthReserveClubs.length > 0) {
        const incomingN = this.englishNorthReserveClubs.splice(0, enNlnRel.length)
        const outgoingN: Club[] = []
        this.clubs = this.clubs.filter((c) => {
          if (enNlnRel.includes(c.id)) {
            outgoingN.push(c)
            return false
          }
          return true
        })
        for (const inc of incomingN) {
          inc.league = 'en_national_league_north'
          inc.clubStatus = 'Semi-Pro'
          this.clubs.push(inc)
        }
        this.englishNorthReserveClubs.push(...outgoingN)
      }
      if (enNlsRel.length > 0 && this.englishSouthReserveClubs.length > 0) {
        const incomingS = this.englishSouthReserveClubs.splice(0, enNlsRel.length)
        const outgoingS: Club[] = []
        this.clubs = this.clubs.filter((c) => {
          if (enNlsRel.includes(c.id)) {
            outgoingS.push(c)
            return false
          }
          return true
        })
        for (const inc of incomingS) {
          inc.league = 'en_national_league_south'
          inc.clubStatus = 'Semi-Pro'
          this.clubs.push(inc)
        }
        this.englishSouthReserveClubs.push(...outgoingS)
      }

      // Apply Japanese Promotion & Relegation (with JFL License Verification)
      for (const cid of jpJ1Rel) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) {
          c.league = 'jp_j2_league'
          c.reputation = Math.max(60, c.reputation - 3)
        }
      }
      for (const cid of jpJ2Pro) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) {
          c.league = 'jp_j1_league'
          c.reputation = Math.min(82, c.reputation + 4)
          c.budgetIdr += 15_000_000_000
        }
      }
      for (const cid of jpJ2Rel) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) {
          c.league = 'jp_j3_league'
          c.reputation = Math.max(50, c.reputation - 3)
        }
      }
      for (const cid of jpJ3Pro) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) {
          c.league = 'jp_j2_league'
          c.reputation = Math.min(72, c.reputation + 3)
          c.budgetIdr += 5_000_000_000
        }
      }
      for (const cid of jpJ3Rel) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) {
          c.league = 'jp_jfl'
          c.clubStatus = 'Semi-Pro'
          c.reputation = Math.max(43, c.reputation - 3)
        }
      }
      for (const cid of jpJflPro) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) {
          c.league = 'jp_j3_league'
          c.clubStatus = 'Profesional'
          c.reputation = Math.min(58, c.reputation + 4)
          c.budgetIdr += 2_000_000_000
        }
      }

      // Apply Spanish Promotion & Relegation (including Satellite/B-team forced relegation)
      for (const cid of esRes.laLigaRelegatedIds) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) {
          c.league = 'es_laliga2'
          c.clubStatus = 'Profesional'
          c.reputation = Math.max(66, c.reputation - 3)
        }
      }
      for (const cid of esRes.laLiga2PromotedIds) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) {
          c.league = 'es_laliga'
          c.clubStatus = 'Profesional'
          c.reputation = Math.min(84, c.reputation + 4)
          c.budgetIdr += 120_000_000_000
        }
      }
      esRes.laLiga2RelegatedIds.forEach((cid, idx) => {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) {
          c.league = idx % 2 === 0 ? 'es_primera_fed_g1' : 'es_primera_fed_g2'
          c.clubStatus = 'Semi-Pro'
          c.reputation = Math.max(54, c.reputation - 3)
        }
      })
      for (const cid of esRes.primeraFedPromotedIds) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) {
          c.league = 'es_laliga2'
          c.clubStatus = 'Profesional'
          c.reputation = Math.min(70, c.reputation + 3)
          c.budgetIdr += 15_000_000_000
        }
      }

      // Apply Brazilian Promotion & Relegation
      for (const cid of brARel) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'br_serie_b'; c.reputation = Math.max(64, c.reputation - 3) }
      }
      for (const cid of brBPro) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'br_serie_a'; c.reputation = Math.min(78, c.reputation + 4); c.budgetIdr += 45_000_000_000 }
      }
      for (const cid of brBRel) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'br_serie_c'; c.reputation = Math.max(54, c.reputation - 3) }
      }
      for (const cid of brCPro) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'br_serie_b'; c.reputation = Math.min(68, c.reputation + 3); c.budgetIdr += 10_000_000_000 }
      }

      // Apply Italian Promotion & Relegation + Reset seasonal Non-EU slots
      for (const c of this.clubs) {
        if (isItalyLeague(c.league)) c.nonEuSignedThisSeason = 0
      }
      for (const cid of itARel) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'it_serie_b'; c.reputation = Math.max(66, c.reputation - 3) }
      }
      for (const cid of itBPro) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'it_serie_a'; c.reputation = Math.min(84, c.reputation + 4); c.budgetIdr += 120_000_000_000 }
      }
      itBRel.forEach((cid, idx) => {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) {
          c.league = idx % 3 === 0 ? 'it_serie_c_a' : idx % 3 === 1 ? 'it_serie_c_b' : 'it_serie_c_c'
          c.reputation = Math.max(54, c.reputation - 3)
        }
      })
      for (const cid of itCPro) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'it_serie_b'; c.reputation = Math.min(70, c.reputation + 3); c.budgetIdr += 15_000_000_000 }
      }

      // Apply German Promotion & Relegation
      for (const cid of de1Rel) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'de_2_bundesliga'; c.reputation = Math.max(66, c.reputation - 3) }
      }
      for (const cid of de2Pro) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'de_bundesliga'; c.reputation = Math.min(84, c.reputation + 4); c.budgetIdr += 120_000_000_000 }
      }
      for (const cid of de2Rel) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'de_3_liga'; c.reputation = Math.max(54, c.reputation - 3) }
      }
      for (const cid of de3Pro) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'de_2_bundesliga'; c.reputation = Math.min(70, c.reputation + 3); c.budgetIdr += 15_000_000_000 }
      }

      // Apply French Promotion & Relegation
      for (const cid of fr1Rel) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'fr_ligue_2'; c.reputation = Math.max(66, c.reputation - 3) }
      }
      for (const cid of fr2Pro) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'fr_ligue_1'; c.reputation = Math.min(84, c.reputation + 4); c.budgetIdr += 90_000_000_000 }
      }
      for (const cid of fr2Rel) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'fr_ligue_3'; c.reputation = Math.max(58, c.reputation - 3) }
      }
      for (const cid of fr3Pro) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'fr_ligue_2'; c.reputation = Math.min(72, c.reputation + 3); c.budgetIdr += 14_000_000_000 }
      }
      fr3Rel.forEach((cid, idx) => {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) {
          c.league = 'fr_national_1'
          c.group = idx === 0 ? 'Grup A' : idx === 1 ? 'Grup B' : 'Grup C'
          c.clubStatus = 'Semi-Pro'
          c.reputation = Math.max(50, c.reputation - 3)
        }
      })
      for (const cid of frN1Pro) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) {
          c.league = 'fr_ligue_3'
          c.group = undefined
          c.clubStatus = 'Profesional'
          c.reputation = Math.min(64, c.reputation + 3)
          c.budgetIdr += 4_500_000_000
        }
      }

      // Apply Dutch Promotion & Relegation
      for (const cid of nlEreRel) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'nl_eerste_divisie'; c.reputation = Math.max(64, c.reputation - 3) }
      }
      for (const cid of nlEerstePro) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'nl_eredivisie'; c.reputation = Math.min(82, c.reputation + 4); c.budgetIdr += 60_000_000_000 }
      }
      for (const cid of nlEersteRel) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'nl_tweede_divisie'; c.clubStatus = 'Semi-Pro'; c.reputation = Math.max(54, c.reputation - 3) }
      }
      for (const cid of nlTweedePro) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'nl_eerste_divisie'; c.clubStatus = 'Profesional'; c.reputation = Math.min(70, c.reputation + 3); c.budgetIdr += 10_000_000_000 }
      }

      // Apply South Korea Promotion & Relegation
      for (const cid of krK1Rel) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'kr_k_league_2'; c.reputation = Math.max(62, c.reputation - 3) }
      }
      for (const cid of krK2Pro) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'kr_k_league_1'; c.reputation = Math.min(80, c.reputation + 4); c.budgetIdr += 25_000_000_000 }
      }
      for (const cid of krK3Rel) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'kr_k4_league'; c.reputation = Math.max(50, c.reputation - 2) }
      }
      for (const cid of krK4Pro) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'kr_k3_league'; c.reputation = Math.min(64, c.reputation + 2); c.budgetIdr += 2_000_000_000 }
      }
      if (frN1Rel.length > 0 && this.frenchN1ReserveClubs.length > 0) {
        const incomingFr = this.frenchN1ReserveClubs.splice(0, frN1Rel.length)
        const outgoingFr: Club[] = []
        this.clubs = this.clubs.filter((c) => {
          if (frN1Rel.includes(c.id)) {
            outgoingFr.push(c)
            return false
          }
          return true
        })
        incomingFr.forEach((inc, idx) => {
          inc.league = 'fr_national_1'
          inc.group = outgoingFr[idx]?.group ?? (idx % 3 === 0 ? 'Grup A' : idx % 3 === 1 ? 'Grup B' : 'Grup C')
          inc.clubStatus = 'Semi-Pro'
          this.clubs.push(inc)
        })
        this.frenchN1ReserveClubs.push(...outgoingFr)
      }

      // Apply Saudi Arabia Promotion & Relegation
      for (const cid of saSplRel) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'sa_first_division'; c.reputation = Math.max(62, c.reputation - 3) }
      }
      for (const cid of saDiv1Pro) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'sa_pro_league'; c.reputation = Math.min(80, c.reputation + 4); c.budgetIdr += 65_000_000_000 }
      }

      // Apply Morocco Promotion & Relegation
      for (const cid of maProRel) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'ma_botola_2'; c.reputation = Math.max(56, c.reputation - 3) }
      }
      for (const cid of maDiv2Pro) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) { c.league = 'ma_botola_pro'; c.reputation = Math.min(76, c.reputation + 4); c.budgetIdr += 14_000_000_000 }
      }

      // Apply Argentina Promotion, Relegation, Promedios & Zone Rebalance
      const arAnualMap = new Map(arTablaAnual.map((r) => [r.clubId, r]))
      if (!this.argentinaPromedios) this.argentinaPromedios = {}
      for (const cid of arLpfIds) {
        const row = arAnualMap.get(cid)
        const prev = this.argentinaPromedios[cid] ?? { points: 0, played: 0 }
        this.argentinaPromedios[cid] = {
          points: prev.points + (row?.points ?? 0),
          played: prev.played + (row?.played ?? 0),
        }
      }
      for (const cid of arLpfRel) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) {
          c.league = 'ar_primera_nacional'
          c.reputation = Math.max(58, c.reputation - 3)
          delete this.argentinaPromedios[cid]
        }
      }
      for (const cid of arPnPro) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) {
          c.league = 'ar_liga_profesional'
          c.reputation = Math.min(78, c.reputation + 4)
          c.budgetIdr += 22_000_000_000
          this.argentinaPromedios[cid] = { points: 0, played: 0 }
        }
      }
      // Rebalance Zona A / Zona B (15 each for LPF, 18 each for PN)
      const nextArZones: Record<string, 'A' | 'B'> = {}
      this.clubs.filter((c) => c.league === 'ar_liga_profesional').forEach((c, idx) => {
        nextArZones[c.id] = idx % 2 === 0 ? 'A' : 'B'
      })
      this.clubs.filter((c) => c.league === 'ar_primera_nacional').forEach((c, idx) => {
        nextArZones[c.id] = idx % 2 === 0 ? 'A' : 'B'
      })
      this.argentinaZoneMap = nextArZones

      // Apply Promotion & Relegation
      for (const cid of promotedToSuper) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) {
          c.league = 'super_league'
          c.group = undefined
          c.budgetIdr += 4_500_000_000
          c.reputation = Math.min(95, c.reputation + 5)
        }
      }
      for (const cid of relegatedToChamp) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) {
          c.league = 'championship'
          c.group = Math.random() < 0.5 ? 'Barat' : 'Timur'
          c.reputation = Math.max(50, c.reputation - 4)
        }
      }
      // Balance Championship groups to 10 & 10
      const champClubs = this.clubs.filter((c) => c.league === 'championship')
      champClubs.forEach((c, idx) => {
        c.group = idx < 10 ? 'Barat' : 'Timur'
      })

      for (const cid of promotedToChamp) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) {
          c.league = 'championship'
          c.clubStatus = 'Profesional'
          c.budgetIdr += 2_200_000_000
          c.valuationIdr = Math.round(c.valuationIdr * 1.35)
          c.reputation = Math.min(85, c.reputation + 4)
        }
      }
      for (const cid of relegatedToNus) {
        const c = this.clubs.find((cl) => cl.id === cid)
        if (c) {
          c.league = 'liga_nusantara'
          c.clubStatus = 'Semi-Pro'
          c.reputation = Math.max(42, c.reputation - 3)
        }
      }

      // Swap 6 relegated Liga Nusantara clubs with 6 Reserve Clubs
      const incomingReserves = this.reserveClubs.splice(0, 6)
      const outgoingClubs: Club[] = []
      for (const outId of relegatedFromNus) {
        const idx = this.clubs.findIndex((c) => c.id === outId)
        if (idx !== -1) {
          const outClub = this.clubs.splice(idx, 1)[0]!
          outClub.group = undefined
          outgoingClubs.push(outClub)
          if (outClub.id === this.manager.clubId) {
            this.manager.clubId = ''
            this.manager.careerMode = 'manager_unemployed'
            this.manager.monthlySalaryIdr = 0
            this.pushInbox(
              `Degradasi dari Liga Nusantara`,
              `${outClub.name} terdegradasi keluar dari Liga Nusantara ke pool tim cadangan. Anda kini berstatus Free Agent Manager.`,
              'board'
            )
          }
        }
      }
      for (const inc of incomingReserves) {
        inc.league = 'liga_nusantara'
        inc.clubStatus = 'Semi-Pro'
        this.clubs.push(inc)
      }
      this.reserveClubs.push(...outgoingClubs)

      // Re-balance groups cleanly: 10 Barat, 10 Timur; 8 Grup A, 8 Grup B, 8 Grup C
      this.clubs
        .filter((c) => c.league === 'championship')
        .forEach((c, idx) => {
          c.group = idx < 10 ? 'Barat' : 'Timur'
        })
      this.clubs
        .filter((c) => c.league === 'liga_nusantara')
        .forEach((c, idx) => {
          c.group = idx < 8 ? 'Grup A' : idx < 16 ? 'Grup B' : 'Grup C'
        })

      // End-of-season Dynamic Market Value update (after promotion/relegation)
      updateDynamicMarketValues(
        this.players,
        this.clubs,
        this.currentDate,
        true,
        `Akhir Musim ${this.seasonLabel}`,
        this.seasonYear
      )

      // Age +1, veteran attribute decline / retirement, and reset season stats
      this.manager.age += 1
      const nextDate = `${this.seasonYear + 1}-08-01`
      const survivingPlayers: Player[] = []
      const eosClubMap = new Map<string, Club>(toRaw(this.clubs).map((c) => [c.id, c]))
      const eosSeniorCountByClub = new Map<string, number>()
      const eosGkCountByClub = new Map<string, number>()
      for (const pl of toRaw(this.players)) {
        if (!pl.clubId || pl.isAcademy) continue
        eosSeniorCountByClub.set(pl.clubId, (eosSeniorCountByClub.get(pl.clubId) ?? 0) + 1)
        if (pl.position === 'GK') {
          eosGkCountByClub.set(pl.clubId, (eosGkCountByClub.get(pl.clubId) ?? 0) + 1)
        }
      }
      const relegatedSet = new Set<string>([...relegatedToChamp, ...relegatedToNus])

      for (const p of toRaw(this.players)) {
        const pClub = p.clubId ? eosClubMap.get(p.clubId) : undefined
        // Archive career history & achievements before resetting
        const allStints = (p.currentSeasonStints ?? []).filter((s) => Boolean(s.clubId))
        // Deduplicate identical 0-app stints while preserving distinct clubs / loan stints
        const dedupedStints: typeof allStints = []
        const seenZeroStints = new Set<string>()
        for (const st of allStints) {
          if (st.apps > 0) {
            dedupedStints.push(st)
          } else {
            const key = `${st.clubId}__${st.isLoan ? '1' : '0'}`
            if (!seenZeroStints.has(key) && !dedupedStints.some((d) => d.clubId === st.clubId && d.isLoan === st.isLoan)) {
              seenZeroStints.add(key)
              dedupedStints.push(st)
            }
          }
        }

        if (dedupedStints.length > 0) {
          for (const st of dedupedStints) {
            const stClub = eosClubMap.get(st.clubId)
            p.careerHistory.push({
              season: this.seasonLabel,
              clubId: st.clubId,
              clubName: stClub?.name ?? st.clubName,
              isLoan: st.isLoan,
              feeIdr: 0,
              apps: st.apps,
              goalsOrConceded: st.goalsOrConceded,
              cleanSheets: p.position === 'GK' ? st.cleanSheets : undefined,
              assists: st.assists,
              yellow: st.yellow,
              red: st.red,
              avgRating: st.apps > 0 ? Number((st.ratingSum / st.apps).toFixed(2)) : 0,
            })
          }
        } else if (p.clubId && !p.isAcademy) {
          // Archive active club even if 0 appearances, or reconstruct from transferHistory if released mid-season
          let archiveClubId: string = p.clubId
          let archiveClubName: string = pClub?.name ?? ''
          let archiveIsLoan = p.contractStatus === 'on_loan'
          const eosLoanRet = (p.transferHistory ?? []).find(
            (tr) =>
              tr.season === this.seasonLabel &&
              tr.transferType === 'loan_return' &&
              tr.toClubId === p.clubId &&
              Boolean(tr.fromClubId)
          )
          if (eosLoanRet && eosLoanRet.fromClubId) {
            const retMonth = Number((eosLoanRet.date ?? '').slice(5, 7)) || 0
            if (retMonth === 5 || retMonth === 6 || retMonth === 7) {
              archiveClubId = eosLoanRet.fromClubId
              archiveClubName = eosClubMap.get(archiveClubId)?.name ?? eosLoanRet.fromClubName.replace(/\s*\(Kembali dari Pinjaman\)$/i, '')
              archiveIsLoan = true
            }
          }
          p.careerHistory.push({
            season: this.seasonLabel,
            clubId: archiveClubId,
            clubName: archiveClubName,
            isLoan: archiveIsLoan,
            feeIdr: 0,
            apps: p.stats.appearances,
            goalsOrConceded: p.position === 'GK' ? p.seasonBreakdown.league.goalsOrConceded + p.seasonBreakdown.cup.goalsOrConceded : p.stats.goals,
            cleanSheets: p.position === 'GK' ? p.stats.cleanSheets : undefined,
            assists: p.stats.assists,
            yellow: p.stats.yellowCards,
            red: p.stats.redCards,
            avgRating: p.stats.appearances > 0 ? Number((p.stats.ratingSum / p.stats.appearances).toFixed(2)) : 0,
          })
        } else if (!p.clubId && !p.isAcademy) {
          // Player was released to Free Agent mid-season: archive clubs from this season's transferHistory
          const seasonTransfers = (p.transferHistory ?? []).filter((tr) => tr.season === this.seasonLabel).reverse()
          const seenRelStints = new Set<string>()
          for (const tr of seasonTransfers) {
            const candidates: Array<{ cid: string | null; cname: string; isLoan: boolean }> =
              tr.transferType === 'loan'
                ? [
                    { cid: tr.fromClubId, cname: tr.fromClubName, isLoan: false },
                    { cid: tr.toClubId, cname: tr.toClubName, isLoan: true },
                  ]
                : tr.transferType === 'loan_return'
                  ? [
                      { cid: tr.fromClubId, cname: tr.fromClubName, isLoan: true },
                      { cid: tr.toClubId, cname: tr.toClubName, isLoan: false },
                    ]
                  : [
                      { cid: tr.fromClubId, cname: tr.fromClubName, isLoan: false },
                      { cid: tr.toClubId, cname: tr.toClubName, isLoan: false },
                    ]
            for (const cand of candidates) {
              if (!cand.cid) continue
              const key = `${cand.cid}__${cand.isLoan ? '1' : '0'}`
              if (seenRelStints.has(key)) continue
              seenRelStints.add(key)
              const cObj = eosClubMap.get(cand.cid)
              p.careerHistory.push({
                season: this.seasonLabel,
                clubId: cand.cid,
                clubName: cObj?.name ?? cand.cname.replace(/\s*\((Pinjaman|Kembali(?: dari Pinjaman)?)\)$/i, ''),
                isLoan: cand.isLoan,
                feeIdr: 0,
                apps: 0,
                goalsOrConceded: 0,
                cleanSheets: p.position === 'GK' ? 0 : undefined,
                assists: 0,
                yellow: 0,
                red: 0,
                avgRating: 0,
              })
            }
          }
        }

        if (p.clubId && p.stats.appearances > 0) {
          if (relegatedSet.has(p.clubId)) {
            p.achievements.push({
              id: `ach_rel_${Date.now()}_${p.id}`,
              title: 'Degradasi Liga',
              clubId: p.clubId,
              clubName: pClub?.name ?? '',
              season: this.seasonLabel,
              category: 'Klub',
              kind: 'negative',
            })
          }
        }
        if (topScorerP?.id === p.id) {
          p.achievements.push({
            id: `ach_ts_${Date.now()}`,
            title: `Top Skor Musim (${p.stats.goals} Gol)`,
            clubId: p.clubId,
            clubName: pClub?.name ?? '',
            season: this.seasonLabel,
            category: 'Individu',
            kind: 'individual',
          })
        }

        p.age += 1
        // Retirements for 37+
        if (p.age >= 38 && Math.random() < 0.55) {
          continue
        }
        // Young growth (affected by Club Training Facilities 1-5) or veteran decline
        const trainStars = pClub?.trainingFacilities ?? 2
        if (!p.baselineAttributes) p.baselineAttributes = { ...p.attributes }
        if (p.age <= 25 && p.overall < p.potential) {
          const maxBoost = trainStars >= 4 ? 4 : trainStars >= 2 ? 3 : 2
          const growthChance = trainStars >= 4 ? 0.92 : trainStars >= 2 ? 0.78 : 0.6
          if (Math.random() < growthChance) {
            const boost = Math.floor(Math.random() * maxBoost) + 1
            p.overall = Math.min(94, p.overall + boost)
            for (const k of Object.keys(p.attributes)) {
              p.attributes[k] = Math.min(96, (p.attributes[k] ?? 60) + boost)
            }
          }
        } else if (p.age >= 33) {
          const drop = Math.floor(Math.random() * 2) + 1
          p.overall = Math.max(45, p.overall - drop)
          for (const k of Object.keys(p.attributes)) {
            p.attributes[k] = Math.max(35, (p.attributes[k] ?? 60) - drop)
          }
        }

        p.stamina = 100
        p.injuredWeeks = 0
        p.injury = null
        // Release expired contracts to Free Agent (keep AI clubs safely >= 18 senior players & >= 2 GKs)
        if (p.clubId && !p.isAcademy && p.contractEndYear <= this.seasonYear + 1) {
          const curClubCount = eosSeniorCountByClub.get(p.clubId) ?? 0
          const curGkCount = eosGkCountByClub.get(p.clubId) ?? 0
          const protectAiMinSquad =
            p.clubId !== this.manager.clubId &&
            (curClubCount <= 18 || (p.position === 'GK' && curGkCount <= 2))
          if (protectAiMinSquad) {
            p.contractEndYear = this.seasonYear + 2
          } else {
            if (!Array.isArray(p.transferHistory)) p.transferHistory = []
            p.transferHistory.unshift({
              id: `trf_exp_${this.seasonYear}_${p.id}`,
              season: this.seasonLabel,
              date: nextDate,
              fromClubId: p.clubId,
              fromClubName: pClub?.name ?? 'Klub Asal',
              toClubId: null,
              toClubName: 'Free Agent',
              feeIdr: 0,
            })
            if (p.clubId === this.manager.clubId) {
              this.pushInbox(
                `Kontrak Habis: ${p.name}`,
                `Kontrak ${p.name} (${p.position}) telah berakhir di penghujung musim ${this.seasonLabel} dan resmi dilepas sebagai Free Agent.`,
                'transfer'
              )
            }
            eosSeniorCountByClub.set(p.clubId, Math.max(0, curClubCount - 1))
            if (p.position === 'GK') {
              eosGkCountByClub.set(p.clubId, Math.max(0, curGkCount - 1))
            }
            p.clubId = null
            p.isStarter = false
            p.isBench = false
            p.isTransferListed = false
            p.isLoanListed = false
          }
        }
        p.recentRatings = []
        p.currentSeasonStints = []
        p.seasonBreakdown = createEmptySeasonBreakdown()
        p.stats = {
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
        }
        survivingPlayers.push(p)
      }

      // Build O(1) club -> players/academy indexes before academy regen & starter assignment
      const acadCountByClub = new Map<string, number>()
      const seniorPlayersByClub = new Map<string, Player[]>()
      for (const sp of survivingPlayers) {
        if (!sp.clubId) continue
        if (sp.isAcademy) {
          acadCountByClub.set(sp.clubId, (acadCountByClub.get(sp.clubId) ?? 0) + 1)
        } else {
          let sq = seniorPlayersByClub.get(sp.clubId)
          if (!sq) {
            sq = []
            seniorPlayersByClub.set(sp.clubId, sq)
          }
          sq.push(sp)
        }
      }

      // Generate Academy Regens into Youth Academy (isAcademy: true)
      for (const club of toRaw(this.clubs)) {
        const acadCount = acadCountByClub.get(club.id) ?? 0
        const toAdd = Math.max(0, Math.min(3, 10 - acadCount))
        for (let i = 0; i < toAdd; i++) {
          const regen = generateAcademyRegen(club, nextDate)
          regen.age = Math.floor(Math.random() * 3) + 15
          regen.isAcademy = true
          regen.squadStatus = 'Talenta Muda'
          survivingPlayers.push(regen)
        }
        assignBestStarters(seniorPlayersByClub.get(club.id) ?? [], club.formation)
      }

      this.processExpiredLoans(true)
      for (const p of survivingPlayers) {
        p.registeredClubThisSeason = null
        p.isOnInternationalDuty = false
        delete p.internationalDutyTeam
        delete p.internationalDutyUntil
      }
      this.players = survivingPlayers
      this.processDevelopmentAgeTransitions()

      // AI Development Squad End-of-Season Evaluation (promote / loanList / transferList)
      const devSquadIdsByParent = new Map<string, string>()
      for (const c of toRaw(this.clubs)) {
        if (c.id === this.manager.clubId) continue
        const meta = this.getClubDevelopmentSquadMeta(c)
        if (meta) devSquadIdsByParent.set(meta.teamId, c.id)
      }
      for (const p of this.players) {
        if (!p.clubId) continue
        const parentId = devSquadIdsByParent.get(p.clubId)
        if (!parentId) continue
        const parentClub = eosClubMap.get(parentId)
        if (!parentClub) continue
        const parentCount = eosSeniorCountByClub.get(parentId) ?? 0
        const avgParentOvr = Math.max(54, parentClub.reputation - 5)
        if (p.overall >= avgParentOvr - 4 && parentCount < 32) {
          p.clubId = parentId
          p.isU21Team = false
          p.isU20Team = false
          p.isU19Team = false
          p.isU18Team = false
          p.isBTeam = false
          p.contractType = 'pro'
          p.squadStatus = 'Rotasi'
          p.isTransferListed = false
          p.isLoanListed = false
          eosSeniorCountByClub.set(parentId, parentCount + 1)
        } else if (p.age <= 22 && p.potential - p.overall >= 8) {
          p.isLoanListed = true
        } else if (p.age >= 21 && p.potential - p.overall <= 6 && p.marketValueIdr >= 500_000_000) {
          p.isTransferListed = true
        }
      }
      this.seasonYear += 1
      this.currentWeek = 1
      this.isPreSeason = true
      this.preSeasonDaysLeft = 31
      this.currentDate = `${this.seasonYear}-07-01`
      this.lastMatchResults = []
      this.showEndOfSeasonModal = false

      const prevTop2 = [superTable[0]?.clubId, superTable[1]?.clubId].filter(Boolean) as string[]
      this.setupSeasonCompetitions(prevTop2)
      this.pushInbox(
        `Pra-Musim ${this.seasonLabel} Dimulai!`,
        `Selamat memasuki musim baru ${this.seasonLabel}. Pemain akademi muda telah dipromosikan (tetap mematuhi batas maksimal skuad liga).`,
        'season'
      )
      this.saveGame()
      return summary
    },

    // ==========================================
    // SQUAD & TACTICS ACTIONS
    // ==========================================
    toggleStarter(playerId: string): { ok: boolean; message?: string } {
      const p = this.players.find((pl) => pl.id === playerId && pl.clubId === this.manager.clubId)
      if (!p) return { ok: false, message: 'Pemain tidak ditemukan.' }
      if (!p.isStarter) {
        if (p.isOnInternationalDuty) {
          return {
            ok: false,
            message: `${p.name} sedang Tugas Internasional (${p.internationalDutyTeam ?? 'Timnas'}) dan tidak dapat masuk Starting XI.`,
          }
        }
        if (p.injury || p.injuredWeeks > 0) {
          return { ok: false, message: `${p.name} sedang cedera/sakit dan tidak dapat masuk Starting XI.` }
        }
        const currentStarters = this.players.filter(
          (pl) => pl.clubId === this.manager.clubId && pl.isStarter
        )
        if (p.position === 'GK' && currentStarters.some((s) => s.position === 'GK')) {
          return { ok: false, message: 'Starting XI hanya boleh memiliki tepat 1 Kiper (GK)! Lepas kiper saat ini terlebih dahulu.' }
        }
        if (p.position !== 'GK' && currentStarters.filter((s) => s.position !== 'GK').length >= 10) {
          return { ok: false, message: '10 slot outfield Starting XI sudah penuh (1 slot wajib untuk Kiper GK).' }
        }
        if (currentStarters.length >= 11) {
          return { ok: false, message: 'Starting XI sudah penuh (11 pemain). Lepas 1 starter terlebih dahulu.' }
        }
        const league = this.userClub?.league
        const reg = getLeagueRegulation(league)
        if (isForeignPlayer(p, league)) {
          const foreignStarters = currentStarters.filter((s) => isForeignPlayer(s, league)).length
          if (foreignStarters >= reg.maxForeignOnPitch) {
            return {
              ok: false,
              message: `Maksimal ${reg.maxForeignOnPitch} pemain asing di lapangan untuk ${getLeagueLabel(league!)}.`,
            }
          }
          const foreignBench = this.players.filter(
            (pl) => pl.clubId === this.manager.clubId && pl.isBench && pl.id !== p.id && isForeignPlayer(pl, league)
          ).length
          if (foreignStarters + foreignBench >= reg.maxForeignDsp) {
            return {
              ok: false,
              message: `Kuota maksimal ${reg.maxForeignDsp} pemain asing di DSP terpenuhi.`,
            }
          }
        }
        if (reg.maxSeniorOnPitch !== null && p.age > 23) {
          const seniorStarters = currentStarters.filter((s) => s.age > 23).length
          if (seniorStarters >= reg.maxSeniorOnPitch) {
            return {
              ok: false,
              message: `Maksimal ${reg.maxSeniorOnPitch} pemain senior (>23 thn) di lapangan untuk Liga Nusantara.`,
            }
          }
        }
        p.isBench = false
      }
      p.isStarter = !p.isStarter
      this.saveGame()
      return { ok: true }
    },

    toggleBench(playerId: string): { ok: boolean; message?: string } {
      const p = this.players.find((pl) => pl.id === playerId && pl.clubId === this.manager.clubId)
      if (!p) return { ok: false, message: 'Pemain tidak ditemukan.' }
      if (!p.isBench) {
        if (p.isOnInternationalDuty) {
          return {
            ok: false,
            message: `${p.name} sedang Tugas Internasional (${p.internationalDutyTeam ?? 'Timnas'}) dan tidak dapat masuk Bangku Cadangan.`,
          }
        }
        const league = this.userClub?.league
        const reg = getLeagueRegulation(league)
        const maxBench = Math.max(7, reg.matchdaySquadSize - 11)
        const currentBench = this.players.filter(
          (pl) => pl.clubId === this.manager.clubId && pl.isBench
        ).length
        if (currentBench >= maxBench) {
          return { ok: false, message: `Bangku cadangan sudah penuh (${maxBench} pemain).` }
        }
        if (isForeignPlayer(p, league)) {
          const foreignDsp = this.players.filter(
            (pl) =>
              pl.clubId === this.manager.clubId &&
              pl.id !== p.id &&
              (pl.isStarter || pl.isBench) &&
              isForeignPlayer(pl, league)
          ).length
          if (foreignDsp >= reg.maxForeignDsp) {
            return {
              ok: false,
              message: `Kuota maksimal ${reg.maxForeignDsp} pemain asing di DSP (${getLeagueLabel(league!)}) sudah terpenuhi.`,
            }
          }
        }
        p.isStarter = false
      }
      p.isBench = !p.isBench
      this.saveGame()
      return { ok: true }
    },

    autoPickBestXI(formation?: TacticalFormation) {
      const form = formation ?? this.userClub?.formation ?? '4-2-3-1'
      const league = this.userClub?.league
      const squad = this.players.filter((p) => p.clubId === this.manager.clubId && !p.isAcademy)
      assignBestStarters(squad, form, league)
      autoReplaceInjuredPlayers(squad, form, league)
      this.saveGame()
    },

    toggleCupForeignPlayer(playerId: string): { ok: boolean; message: string } {
      const club = this.userClub
      if (!club) return { ok: false, message: 'Klub tidak ditemukan.' }
      if (club.league !== 'super_league' && club.league !== 'championship') {
        return { ok: false, message: 'Klub Anda tidak berpartisipasi di I.League Cup.' }
      }
      const p = this.players.find((pl) => pl.id === playerId && pl.clubId === club.id && !pl.isAcademy)
      if (!p) return { ok: false, message: 'Pemain tidak ditemukan.' }
      if (p.nationality === 'Indonesia') {
        return { ok: false, message: `${p.name} berstatus WNI (lokal) dan otomatis memenuhi syarat tanpa kuota asing.` }
      }

      const activeSquadIds = new Set(
        this.players.filter((pl) => pl.clubId === club.id && !pl.isAcademy).map((pl) => pl.id)
      )
      const current = (club.registeredCupForeignPlayerIds ?? []).filter((id) => activeSquadIds.has(id))
      const isRegistered = current.includes(playerId)

      if (club.cupForeignLocked) {
        if (!this.isTransferWindowOpen) {
          return {
            ok: false,
            message: 'Pendaftaran pemain asing I.League Cup terkunci di luar Transfer Window resmi!',
          }
        }
        if (isRegistered) {
          return {
            ok: false,
            message: 'Pemain asing yang sudah terdaftar tidak dapat dicabut kecuali dijual/dilepas.',
          }
        }
        if (current.length >= ILEAGUE_CUP_MAX_FOREIGN) {
          return {
            ok: false,
            message: `Kuota maksimal ${ILEAGUE_CUP_MAX_FOREIGN} pemain asing I.League Cup sudah terisi penuh.`,
          }
        }
        club.registeredCupForeignPlayerIds = [...current, playerId]
        this.saveGame()
        return { ok: true, message: `${p.name} didaftarkan ke slot kosong I.League Cup (${club.registeredCupForeignPlayerIds.length}/3).` }
      }

      if (isRegistered) {
        club.registeredCupForeignPlayerIds = current.filter((id) => id !== playerId)
        this.saveGame()
        return { ok: true, message: `${p.name} dihapus dari daftar sementara I.League Cup.` }
      }
      if (current.length >= ILEAGUE_CUP_MAX_FOREIGN) {
        return { ok: false, message: `Maksimal ${ILEAGUE_CUP_MAX_FOREIGN} pemain asing dapat didaftarkan di I.League Cup.` }
      }
      club.registeredCupForeignPlayerIds = [...current, playerId]
      this.saveGame()
      return { ok: true, message: `${p.name} dipilih untuk I.League Cup (${club.registeredCupForeignPlayerIds.length}/3).` }
    },

    lockCupForeignRegistration(): { ok: boolean; message: string } {
      const club = this.userClub
      if (!club) return { ok: false, message: 'Klub tidak ditemukan.' }
      const activeIds = new Set(
        this.players.filter((pl) => pl.clubId === club.id && !pl.isAcademy).map((pl) => pl.id)
      )
      club.registeredCupForeignPlayerIds = (club.registeredCupForeignPlayerIds ?? []).filter((id) => activeIds.has(id)).slice(0, ILEAGUE_CUP_MAX_FOREIGN)
      club.cupForeignLocked = true
      this.saveGame()
      return {
        ok: true,
        message: `Daftar ${club.registeredCupForeignPlayerIds.length} pemain asing I.League Cup resmi dikunci!`,
      }
    },

    setPlayerRole(playerId: string, role: string) {
      const p = this.players.find((pl) => pl.id === playerId && pl.clubId === this.manager.clubId)
      if (p) {
        p.role = role
        this.saveGame()
      }
    },

    setClubTactics(
      formation: TacticalFormation,
      mentality: TacticalMentality,
      extra?: {
        tacticalStyle?: TacticalStyle
        tacticalTempo?: TacticalTempo
        defensiveLine?: DefensiveLine
      }
    ) {
      const club = this.userClub
      if (club) {
        club.formation = formation
        club.mentality = mentality
        if (extra?.tacticalStyle) club.tacticalStyle = extra.tacticalStyle
        if (extra?.tacticalTempo) club.tacticalTempo = extra.tacticalTempo
        if (extra?.defensiveLine) club.defensiveLine = extra.defensiveLine
        this.saveGame()
      }
    },

    setSetPieceTakers(takers: SetPieceTakers) {
      this.setPieces = { ...takers }
      this.saveGame()
    },

    schedulePlayerNegotiation(playerId: string, transferFeeIdr: number): void {
      const p = this.players.find((player) => player.id === playerId)
      if (!p) return
      const d = new Date(this.currentDate)
      d.setDate(d.getDate() + 2)
      const scheduledDate = d.toISOString().slice(0, 10)
      const existing = this.pendingPlayerNegotiations.find((item) => item.playerId === playerId && item.scheduledDate === scheduledDate)
      if (existing) return
      this.pendingPlayerNegotiations.push({
        id: `pneg_${playerId}_${scheduledDate}`,
        playerId,
        playerName: p.name,
        transferFeeIdr,
        scheduledDate,
        inboxCreated: false,
        inboxMessageSent: false,
        status: 'pending',
      })
      this.saveGame()
    },

    processPendingPlayerNegotiations(skipSave = false): void {
      if (this.pendingPlayerNegotiations.length === 0) return
      const existingNegIds = new Set<string>()
      const activePlayerIds = new Set<string>()
      for (const message of this.inbox) {
        if (message.playerNegotiation?.negotiationId) {
          existingNegIds.add(message.playerNegotiation.negotiationId)
        }
        if (message.playerNegotiation?.playerId && message.playerNegotiation.status !== 'completed') {
          activePlayerIds.add(message.playerNegotiation.playerId)
        }
      }
      let changed = false
      for (const negotiation of this.pendingPlayerNegotiations) {
        if (
          negotiation.inboxCreated ||
          negotiation.inboxMessageSent ||
          negotiation.status === 'completed' ||
          negotiation.status === 'cancelled' ||
          negotiation.scheduledDate > this.currentDate
        ) continue
        const alreadyExists =
          existingNegIds.has(negotiation.id) || activePlayerIds.has(negotiation.playerId)
        if (!alreadyExists) {
          this.inbox.unshift({
            id: `msg_pneg_${negotiation.id}`,
            date: this.currentDate,
            title: `Negosiasi Kontrak Pribadi: ${negotiation.playerName}`,
            body: `Kesepakatan biaya dengan klub induk untuk ${negotiation.playerName} telah tercapai. Segera rampungkan negosiasi kontrak pribadi dengan pemain.`,
            category: 'transfer',
            read: false,
            playerNegotiation: {
              negotiationId: negotiation.id,
              playerId: negotiation.playerId,
              transferFeeIdr: negotiation.transferFeeIdr,
              status: 'ready',
            },
          })
          existingNegIds.add(negotiation.id)
          activePlayerIds.add(negotiation.playerId)
        }
        negotiation.inboxCreated = true
        negotiation.inboxMessageSent = true
        negotiation.status = 'player_negotiation_ready'
        changed = true
      }
      if (changed && !skipSave) {
        this.saveGame()
      }
    },

    completePlayerNegotiation(playerId: string): void {
      for (const negotiation of this.pendingPlayerNegotiations) {
        if (negotiation.playerId !== playerId) continue
        negotiation.status = 'completed'
        negotiation.inboxCreated = true
        negotiation.inboxMessageSent = true
      }
      for (const message of this.inbox) {
        if (message.playerNegotiation?.playerId === playerId) {
          message.playerNegotiation.status = 'completed'
          message.playerNegotiation.processed = true
          message.read = true
        }
      }
      this.saveGame()
    },

    demotePlayerToU18(playerId: string): { ok: boolean; message: string } {
      const club = this.userClub
      const p = club ? this.players.find((pl) => pl.id === playerId && pl.clubId === club.id) : undefined
      if (!club || !p) return { ok: false, message: 'Pemain tidak ditemukan.' }
      if (!this.hasU18TeamForClub(club.id)) return { ok: false, message: 'Klub tidak memiliki tim U18.' }
      if (p.contractStatus === 'on_loan' || p.contractStatus === 'loaned_out') {
        return { ok: false, message: 'Pemain pinjaman tidak dapat dipindahkan ke tim U18.' }
      }
      p.clubId = club.u18TeamId ?? `${club.id}-u18`
      p.isU18Team = true
      p.isStarter = false
      p.isBench = false
      p.squadStatus = 'Talenta Muda'
      this.saveGame()
      return { ok: true, message: `${p.name} diturunkan ke Skuad U18.` }
    },

    processDevelopmentAgeTransitions() {
      if (!Array.isArray(this.processedDevAgeWindows)) {
        this.processedDevAgeWindows = []
      }
      const devLeagues = [
        'en_premier_league_2',
        'id_epa_one_u20',
        'jp_prince_takamado_u18',
        'br_cbf_u20',
        'it_primavera_1',
      ] as const

      for (const devLeague of devLeagues) {
        const ageLimit = getDevelopmentAgeLimit(devLeague)
        if (!ageLimit) continue
        const tw = getLeagueTransferWindowStatus(devLeague, this.currentDate, this.seasonYear)
        if (!tw.isOpen) continue

        const windowKey = `${devLeague}|${tw.windowKind}|${tw.windowLabel}`
        if (this.processedDevAgeWindows.includes(windowKey)) continue
        this.processedDevAgeWindows.push(windowKey)

        for (const p of this.players) {
          if (p.age <= ageLimit) continue
          const devClub = p.clubId ? this.clubMap[p.clubId] : undefined
          if (!devClub) continue

          const matchesDevLeague =
            devClub.league === devLeague ||
            (!isDevelopmentLeague(devClub.league) &&
              ((devLeague === 'en_premier_league_2' && Boolean(p.isU21Team)) ||
                (devLeague === 'jp_prince_takamado_u18' && Boolean(p.isU18Team)) ||
                ((devLeague === 'id_epa_one_u20' || devLeague === 'br_cbf_u20' || devLeague === 'it_primavera_1') && Boolean(p.isU20Team))))

          if (!matchesDevLeague) continue

          const parentClub = isDevelopmentLeague(devClub.league)
            ? devClub.parentClubId
              ? this.clubMap[devClub.parentClubId]
              : undefined
            : devClub

          const isUncontracted = isUncontractedDevelopmentPlayer(p, devClub)
          const isUserClub = Boolean(
            this.manager.clubId &&
              (parentClub?.id === this.manager.clubId || devClub.id === this.manager.clubId)
          )

          if (isUncontracted || !parentClub) {
            const fromId = devClub.id
            const fromName = devClub.name
            p.clubId = null
            p.isU21Team = false
            p.isU20Team = false
            p.isU18Team = false
            p.isStarter = false
            p.isBench = false
            p.wageWeeklyIdr = 0
            p.contractType = undefined
            p.isTransferListed = false
            p.isLoanListed = false
            if (!Array.isArray(p.transferHistory)) p.transferHistory = []
            p.transferHistory.unshift({
              id: `trf_dev_fa_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              season: this.seasonLabel,
              date: this.currentDate,
              fromClubId: fromId,
              fromClubName: fromName,
              toClubId: null,
              toClubName: 'Free Agent',
              feeIdr: 0,
            })
            this.recordGlobalTransfer(
              p,
              fromId,
              fromName,
              null,
              'Free Agent',
              0,
              'released',
              `Melebihi batas usia U${ageLimit} tanpa kontrak pro`
            )
            if (isUserClub) {
              this.pushInbox(
                `Pemain Development Dilepas: ${p.name}`,
                `${p.name} (${p.position}, ${p.age} thn) melewati batas usia ${fromName} (maks. ${ageLimit} thn) tanpa kontrak profesional dan otomatis berstatus Free Agent (Rp 0).`,
                'transfer'
              )
            }
          } else {
            const fromId = devClub.id
            const fromName = devClub.name
            p.clubId = parentClub.id
            p.isU21Team = false
            p.isU20Team = false
            p.isU18Team = false
            p.contractType = 'pro'
            p.squadStatus = 'Pemain Skuad Utama'
            p.isStarter = false
            p.isBench = false
            if (!Array.isArray(p.transferHistory)) p.transferHistory = []
            p.transferHistory.unshift({
              id: `trf_dev_promo_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              season: this.seasonLabel,
              date: this.currentDate,
              fromClubId: fromId,
              fromClubName: fromName,
              toClubId: parentClub.id,
              toClubName: parentClub.name,
              feeIdr: 0,
            })
            this.recordGlobalTransfer(
              p,
              fromId,
              fromName,
              parentClub.id,
              parentClub.name,
              0,
              'academy',
              `Promosi otomatis batas usia ${ageLimit} thn`
            )
            if (isUserClub) {
              this.pushInbox(
                `Promosi Otomatis Skuad Utama: ${p.name}`,
                `${p.name} (${p.position}, ${p.age} thn) melewati batas usia ${fromName} (maks. ${ageLimit} thn) dengan kontrak profesional dan otomatis dipromosikan ke Skuad Utama ${parentClub.name}.`,
                'transfer'
              )
            }
          }
        }
      }
    },

    processAIDevelopmentEmergencyPromotions() {
      const clubMapSnapshot = this.clubMap
      const playersByClubId = new Map<string, Player[]>()
      for (const p of this.players) {
        if (!p.clubId) continue
        let list = playersByClubId.get(p.clubId)
        if (!list) {
          list = []
          playersByClubId.set(p.clubId, list)
        }
        list.push(p)
      }

      for (const club of this.clubs) {
        if (club.id === this.manager.clubId || isDevelopmentLeague(club.league)) continue
        const devIds = [club.u21TeamId, club.u20TeamId, club.u18TeamId].filter(
          (id): id is string => Boolean(id)
        )
        if (devIds.length === 0) continue

        const clubSeniorPool = playersByClubId.get(club.id) ?? []
        let status = getClubEmergencyShortageStatus(club, this.players, clubSeniorPool)
        let promotedAny = false

        while (status.isShortage) {
          const devPool: Player[] = []
          for (const did of devIds) {
            const list = playersByClubId.get(did)
            if (list) devPool.push(...list)
          }
          for (const p of clubSeniorPool) {
            if (p.isU21Team || p.isU20Team || p.isU18Team) devPool.push(p)
          }
          const candidates = devPool
            .filter((p) => !p.injury && (p.injuredWeeks ?? 0) <= 0)
            .sort((a, b) => {
              if (status.fitGkCount < 1) {
                const aGk = a.position === 'GK' ? 1 : 0
                const bGk = b.position === 'GK' ? 1 : 0
                if (aGk !== bGk) return bGk - aGk
              }
              return b.overall - a.overall
            })

          const pick = candidates[0]
          if (!pick) break

          const fromId = pick.clubId
          const fromName = (fromId ? clubMapSnapshot[fromId]?.name : undefined) ?? `${club.name} Development`
          if (fromId && fromId !== club.id) {
            const oldList = playersByClubId.get(fromId)
            if (oldList) {
              const idx = oldList.indexOf(pick)
              if (idx !== -1) oldList.splice(idx, 1)
            }
            clubSeniorPool.push(pick)
          }
          pick.clubId = club.id
          pick.isU21Team = false
          pick.isU20Team = false
          pick.isU18Team = false
          pick.contractType = 'pro'
          if (pick.wageWeeklyIdr <= 0) {
            pick.wageWeeklyIdr = Math.max(3_500_000, Math.round((pick.overall - 34) * 350_000))
          }
          pick.squadStatus = 'Pemain Skuad Utama'
          pick.isStarter = false
          pick.isBench = false
          if (!Array.isArray(pick.transferHistory)) pick.transferHistory = []
          pick.transferHistory.unshift({
            id: `trf_dev_emerg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            season: this.seasonLabel,
            date: this.currentDate,
            fromClubId: fromId,
            fromClubName: fromName,
            toClubId: club.id,
            toClubName: club.name,
            feeIdr: 0,
          })
          this.recordGlobalTransfer(
            pick,
            fromId,
            fromName,
            club.id,
            club.name,
            0,
            'academy',
            'Promosi darurat skuad utama'
          )
          promotedAny = true
          status = getClubEmergencyShortageStatus(club, this.players, clubSeniorPool)
        }

        if (promotedAny) {
          this.autoReplaceInjuredPlayers(club.id)
        }
      }
    },

    promoteU18Player(playerId: string): { ok: boolean; message: string } {
      const club = this.userClub
      const u18Id = club ? (club.u18TeamId ?? `${club.id}-u18`) : ''
      const p = club
        ? this.players.find((pl) => pl.id === playerId && (pl.clubId === u18Id || (pl.clubId === club.id && pl.isU18Team)))
        : undefined
      if (!club || !p) return { ok: false, message: 'Pemain U18 tidak ditemukan.' }
      const emergency = getClubEmergencyShortageStatus(club, this.players)
      const cap = this.userSquadCap
      if (!emergency.isShortage && !cap.allowed) {
        return { ok: false, message: `Skuad utama sudah mencapai batas maksimal ${cap.max} pemain.` }
      }
      if (!emergency.isShortage) {
        const foreignCheck = canRecruitForeignPlayerForClub(club, this.players, p)
        if (!foreignCheck.ok) return { ok: false, message: foreignCheck.message ?? 'Kuota pemain asing skuad sudah penuh.' }
      }
      p.clubId = club.id
      p.isU18Team = false
      p.contractType = 'pro'
      if (p.wageWeeklyIdr <= 0) {
        p.wageWeeklyIdr = Math.max(3_500_000, Math.round((p.overall - 34) * 350_000))
      }
      p.squadStatus = 'Pemain Skuad Utama'
      p.isStarter = false
      p.isBench = false
      this.saveGame()
      return {
        ok: true,
        message: emergency.isShortage
          ? `${p.name} dipromosikan secara darurat ke Skuad Utama.`
          : `${p.name} dipromosikan ke Skuad Utama.`,
      }
    },

    demotePlayerToU20(playerId: string): { ok: boolean; message: string } {
      const club = this.userClub
      const p = club ? this.players.find((pl) => pl.id === playerId && pl.clubId === club.id) : undefined
      if (!club || !p) return { ok: false, message: 'Pemain tidak ditemukan.' }
      if (!this.hasU20TeamForClub(club.id)) return { ok: false, message: 'Klub tidak memiliki tim U20.' }
      if (p.contractStatus === 'on_loan' || p.contractStatus === 'loaned_out') {
        return { ok: false, message: 'Pemain pinjaman tidak dapat dipindahkan ke tim U20.' }
      }
      p.clubId = club.u20TeamId ?? `${club.id}-u20`
      p.isU20Team = true
      p.isStarter = false
      p.isBench = false
      p.squadStatus = 'Talenta Muda'
      this.saveGame()
      return { ok: true, message: `${p.name} diturunkan ke Skuad U20.` }
    },

    promoteU20Player(playerId: string): { ok: boolean; message: string } {
      const club = this.userClub
      const u20Id = club ? (club.u20TeamId ?? `${club.id}-u20`) : ''
      const p = club
        ? this.players.find((pl) => pl.id === playerId && (pl.clubId === u20Id || (pl.clubId === club.id && pl.isU20Team)))
        : undefined
      if (!club || !p) return { ok: false, message: 'Pemain U20 tidak ditemukan.' }
      const emergency = getClubEmergencyShortageStatus(club, this.players)
      const cap = this.userSquadCap
      if (!emergency.isShortage && !cap.allowed) {
        return { ok: false, message: `Skuad utama sudah mencapai batas maksimal ${cap.max} pemain.` }
      }
      p.clubId = club.id
      p.isU20Team = false
      p.contractType = 'pro'
      if (p.wageWeeklyIdr <= 0) {
        p.wageWeeklyIdr = Math.max(3_500_000, Math.round((p.overall - 32) * 350_000))
      }
      p.squadStatus = 'Pemain Skuad Utama'
      p.isStarter = false
      p.isBench = false
      this.saveGame()
      return {
        ok: true,
        message: emergency.isShortage
          ? `${p.name} dipromosikan secara darurat ke Skuad Utama.`
          : `${p.name} dipromosikan ke Skuad Utama.`,
      }
    },

    demotePlayerToU19(playerId: string): { ok: boolean; message: string } {
      const club = this.userClub
      const p = club ? this.players.find((pl) => pl.id === playerId && pl.clubId === club.id) : undefined
      if (!club || !p) return { ok: false, message: 'Pemain tidak ditemukan.' }
      if (!this.hasU19TeamForClub(club.id)) return { ok: false, message: 'Klub tidak memiliki tim U19.' }
      if (p.contractStatus === 'on_loan' || p.contractStatus === 'loaned_out') {
        return { ok: false, message: 'Pemain pinjaman tidak dapat dipindahkan ke tim U19.' }
      }
      p.clubId = `${club.id}-u19`
      p.isU19Team = true
      p.isStarter = false
      p.isBench = false
      p.squadStatus = 'Talenta Muda'
      this.saveGame()
      return { ok: true, message: `${p.name} diturunkan ke Skuad U19.` }
    },

    promoteU19Player(playerId: string): { ok: boolean; message: string } {
      const club = this.userClub
      const u19Id = club ? `${club.id}-u19` : ''
      const p = club
        ? this.players.find((pl) => pl.id === playerId && (pl.clubId === u19Id || (pl.clubId === club.id && pl.isU19Team)))
        : undefined
      if (!club || !p) return { ok: false, message: 'Pemain U19 tidak ditemukan.' }
      const emergency = getClubEmergencyShortageStatus(club, this.players)
      const cap = this.userSquadCap
      if (!emergency.isShortage && !cap.allowed) {
        return { ok: false, message: `Skuad utama sudah mencapai batas maksimal ${cap.max} pemain.` }
      }
      p.clubId = club.id
      p.isU19Team = false
      p.contractType = 'pro'
      if (p.wageWeeklyIdr <= 0) {
        p.wageWeeklyIdr = Math.max(3_500_000, Math.round((p.overall - 32) * 350_000))
      }
      p.squadStatus = 'Pemain Skuad Utama'
      p.isStarter = false
      p.isBench = false
      this.saveGame()
      return {
        ok: true,
        message: emergency.isShortage
          ? `${p.name} dipromosikan secara darurat ke Skuad Utama.`
          : `${p.name} dipromosikan ke Skuad Utama.`,
      }
    },

    demotePlayerToBTeam(playerId: string): { ok: boolean; message: string } {
      const club = this.userClub
      const p = club ? this.players.find((pl) => pl.id === playerId && pl.clubId === club.id) : undefined
      if (!club || !p) return { ok: false, message: 'Pemain tidak ditemukan.' }
      if (!club.hasBTeam || !club.bTeamId) return { ok: false, message: 'Klub tidak memiliki Skuad B.' }
      if (p.contractStatus === 'on_loan' || p.contractStatus === 'loaned_out') {
        return { ok: false, message: 'Pemain pinjaman tidak dapat dipindahkan ke Skuad B.' }
      }
      p.clubId = club.bTeamId
      p.isBTeam = true
      p.isStarter = false
      p.isBench = false
      p.squadStatus = 'Talenta Muda'
      ensureSpanishDualNationalityAndNumbers([club], this.players.filter((pl) => pl.clubId === club.id || pl.clubId === club.bTeamId))
      this.saveGame()
      return { ok: true, message: `${p.name} diturunkan ke Skuad B.` }
    },

    promoteBTeamPlayer(playerId: string): { ok: boolean; message: string } {
      const club = this.userClub
      if (!club?.hasBTeam || !club.bTeamId) return { ok: false, message: 'Klub tidak memiliki Skuad B.' }
      const p = this.players.find(
        (pl) => pl.id === playerId && (pl.clubId === club.bTeamId || (pl.clubId === club.id && pl.isBTeam))
      )
      if (!p) return { ok: false, message: 'Pemain Skuad B tidak ditemukan.' }
      const esCheck = canRegisterSpanishPlayer(club, this.players, p)
      if (!esCheck.ok) return { ok: false, message: esCheck.message ?? 'Kuota pendaftaran skuad Spanyol penuh.' }
      const cap = this.userSquadCap
      if (!cap.allowed) return { ok: false, message: `Skuad utama sudah mencapai batas maksimal ${cap.max} pemain.` }
      p.clubId = club.id
      p.isBTeam = false
      p.squadStatus = 'Pemain Skuad Utama'
      p.isStarter = false
      p.isBench = false
      ensureSpanishDualNationalityAndNumbers([club], this.players.filter((pl) => pl.clubId === club.id || pl.clubId === club.bTeamId))
      this.saveGame()
      return { ok: true, message: `${p.name} dipromosikan ke Skuad Utama.` }
    },

    updatePlayerSquadNumber(playerId: string, newNumber: number): { ok: boolean; message?: string } {
      const club = this.userClub
      if (!club) return { ok: false, message: 'Klub tidak ditemukan.' }
      const p = this.players.find(
        (pl) => pl.id === playerId && (pl.clubId === club.id || (club.bTeamId && pl.clubId === club.bTeamId))
      )
      if (!p) return { ok: false, message: 'Pemain tidak ditemukan.' }
      const clubPlayers = this.players.filter(
        (pl) => pl.clubId === club.id || (club.bTeamId && pl.clubId === club.bTeamId)
      )
      const check = validateLaLigaSquadNumber(club, p, newNumber, clubPlayers)
      if (!check.ok) return check
      p.squadNumber = newNumber
      this.saveGame()
      return { ok: true, message: `Nomor punggung ${p.name} diubah menjadi #${newNumber}.` }
    },

    demotePlayerToU21(playerId: string): { ok: boolean; message: string } {
      const club = this.userClub
      const p = club ? this.players.find((pl) => pl.id === playerId && pl.clubId === club.id) : undefined
      if (!club || !p) return { ok: false, message: 'Pemain tidak ditemukan.' }
      if (!this.hasU21TeamForClub(club.id)) return { ok: false, message: 'Klub tidak memiliki tim U21.' }
      if (p.contractStatus === 'on_loan' || p.contractStatus === 'loaned_out') {
        return { ok: false, message: 'Pemain pinjaman tidak dapat dipindahkan ke tim U21.' }
      }
      p.clubId = club.u21TeamId ?? `${club.id}-u21`
      p.isU21Team = true
      p.isStarter = false
      p.isBench = false
      p.squadStatus = 'Tim U21'
      this.saveGame()
      return { ok: true, message: `${p.name} diturunkan ke Skuad U21.` }
    },

    promoteU21Player(playerId: string): { ok: boolean; message: string } {
      const club = this.userClub
      const u21Id = club ? (club.u21TeamId ?? `${club.id}-u21`) : ''
      const p = club
        ? this.players.find((pl) => pl.id === playerId && (pl.clubId === u21Id || (pl.clubId === club.id && pl.isU21Team)))
        : undefined
      if (!club || !p) return { ok: false, message: 'Pemain U21 tidak ditemukan.' }
      const emergency = getClubEmergencyShortageStatus(club, this.players)
      if (!emergency.isShortage) {
        const enCheck = canRegisterEnglishPlayer(club, this.players, p, false)
        if (!enCheck.ok) return { ok: false, message: enCheck.message ?? 'Kuota skuad Inggris tidak mencukupi.' }
        const isU21Exempt = isU21ExemptFromEnglishQuota({ age: p.age, contractStatus: 'permanent' }, club.league)
        const cap = this.userSquadCap
        if (!isU21Exempt && !cap.allowed) return { ok: false, message: `Skuad utama sudah mencapai batas maksimal ${cap.max} pemain.` }
      }
      p.clubId = club.id
      p.isU21Team = false
      p.contractType = 'pro'
      if (p.wageWeeklyIdr <= 0) {
        p.wageWeeklyIdr = Math.max(15_000_000, Math.round((p.overall - 45) * 2_500_000))
      }
      p.squadStatus = 'Pemain Skuad Utama'
      p.isStarter = false
      p.isBench = false
      this.saveGame()
      return {
        ok: true,
        message: emergency.isShortage
          ? `${p.name} dipromosikan secara darurat ke Skuad Utama.`
          : `${p.name} dipromosikan ke Skuad Utama.`,
      }
    },

    getClubDevelopmentSquadMeta(club?: Club | null): {
      kind: 'u21' | 'u20' | 'u19' | 'u18' | 'b'
      label: 'Skuad U21' | 'Skuad U20' | 'Skuad U19' | 'Skuad U18' | 'Skuad B'
      teamId: string
      maxAge: number | null
    } | null {
      if (!club) return null
      if (this.hasU21TeamForClub(club.id)) {
        return { kind: 'u21', label: 'Skuad U21', teamId: club.u21TeamId ?? `${club.id}-u21`, maxAge: 21 }
      }
      if (this.hasU20TeamForClub(club.id)) {
        const teamId = club.u20TeamId ?? `${club.id}-u20`
        const devClub = this.clubMap[teamId]
        const maxAge = devClub ? (getDevelopmentAgeLimit(devClub.league) ?? 20) : 20
        return { kind: 'u20', label: 'Skuad U20', teamId, maxAge }
      }
      if (this.hasU19TeamForClub(club.id)) {
        return { kind: 'u19', label: 'Skuad U19', teamId: `${club.id}-u19`, maxAge: 19 }
      }
      if (this.hasU18TeamForClub(club.id)) {
        return { kind: 'u18', label: 'Skuad U18', teamId: club.u18TeamId ?? `${club.id}-u18`, maxAge: 18 }
      }
      if (this.hasBTeamForClub(club.id)) {
        return { kind: 'b', label: 'Skuad B', teamId: club.bTeamId ?? `${club.id}-b`, maxAge: null }
      }
      return null
    },

    moveAcademyPlayerToDevelopmentSquad(playerId: string): { ok: boolean; message: string } {
      const club = this.userClub
      if (!club) return { ok: false, message: 'Klub tidak ditemukan.' }
      const p = this.players.find(
        (pl) => pl.id === playerId && pl.clubId === club.id && Boolean(pl.isAcademy)
      )
      if (!p) return { ok: false, message: 'Pemain akademi tidak ditemukan.' }

      const devMeta = this.getClubDevelopmentSquadMeta(club)
      if (!devMeta) {
        return { ok: false, message: 'Klub ini tidak memiliki skuad development atau Tim B.' }
      }
      if (devMeta.maxAge !== null && p.age > devMeta.maxAge) {
        return {
          ok: false,
          message: `Usia ${p.name} (${p.age} thn) melebihi batas maksimal ${devMeta.label} (${devMeta.maxAge} thn).`,
        }
      }

      const targetSquad = this.players.filter((pl) => pl.clubId === devMeta.teamId && !pl.isAcademy)
      if (targetSquad.length >= 30) {
        return {
          ok: false,
          message: `Kuota ${devMeta.label} sudah penuh (${targetSquad.length}/30 pemain).`,
        }
      }

      const usedNums = new Set(targetSquad.map((pl) => pl.squadNumber))
      let num = 1
      while (usedNums.has(num) && num < 99) num += 1

      const devClub = this.clubMap[devMeta.teamId]
      p.clubId = devMeta.teamId
      p.isAcademy = false
      p.isStarter = false
      p.isBench = false
      p.squadNumber = num
      p.isU21Team = devMeta.kind === 'u21'
      p.isU20Team = devMeta.kind === 'u20'
      p.isU19Team = devMeta.kind === 'u19'
      p.isU18Team = devMeta.kind === 'u18'
      p.isBTeam = devMeta.kind === 'b'
      p.contractType = 'academy'
      p.squadStatus = 'Kontrak Akademi'
      if (!Array.isArray(p.transferHistory)) p.transferHistory = []
      p.transferHistory.unshift({
        id: `trf_dev_${Date.now()}_${p.id}`,
        season: this.seasonLabel,
        date: this.currentDate,
        fromClubId: null,
        fromClubName: 'Akademi Klub',
        toClubId: devMeta.teamId,
        toClubName: devClub?.name ?? devMeta.label,
        feeIdr: 0,
      })

      this.saveGame()
      return {
        ok: true,
        message: `${p.name} dipindahkan ke ${devMeta.label}.`,
      }
    },

    promoteAcademyPlayerById(playerId: string): { ok: boolean; message: string } {
      const club = this.userClub
      if (!club) return { ok: false, message: 'Klub tidak ditemukan.' }
      const p = this.players.find(
        (pl) => pl.id === playerId && pl.clubId === club.id && Boolean(pl.isAcademy)
      )
      if (!p) return { ok: false, message: 'Pemain akademi tidak ditemukan.' }
      const enCheck = canRegisterEnglishPlayer(club, this.players, p, false)
      if (!enCheck.ok) return { ok: false, message: enCheck.message ?? 'Kuota skuad Inggris tidak mencukupi.' }
      const isU21Exempt = isU21ExemptFromEnglishQuota({ age: p.age, contractStatus: 'permanent' }, club.league)
      const cap = this.userSquadCap
      if (!isU21Exempt && !cap.allowed) {
        return {
          ok: false,
          message: `Skuad utama sudah mencapai batas maksimal ${cap.max} pemain.`,
        }
      }
      const foreignCheck = canRecruitForeignPlayerForClub(club, this.players, p)
      if (!foreignCheck.ok) {
        return { ok: false, message: foreignCheck.message ?? 'Kuota pemain asing skuad sudah penuh.' }
      }
      const esCheck = canRegisterSpanishPlayer(club, this.players, p)
      if (!esCheck.ok) {
        return { ok: false, message: esCheck.message ?? 'Kuota pendaftaran skuad Spanyol penuh.' }
      }

      const usedNums = new Set(
        this.players.filter((pl) => pl.clubId === club.id && !pl.isAcademy).map((pl) => pl.squadNumber)
      )
      let num = 1
      while (usedNums.has(num) && num < 99) num += 1

      p.isAcademy = false
      p.squadStatus = 'Talenta Muda'
      p.contractType = 'pro'
      p.wageWeeklyIdr = calculateWeeklyWageFromMarketValue(p.marketValueIdr, {
        age: p.age,
        clubReputation: club.reputation,
      })
      p.isStarter = false
      p.isBench = false
      p.squadNumber = num
      ensureSpanishDualNationalityAndNumbers([club], this.players.filter((pl) => pl.clubId === club.id || (club.bTeamId && pl.clubId === club.bTeamId)))
      p.transferHistory.unshift({
        id: `trf_acad_${Date.now()}`,
        season: this.seasonLabel,
        date: this.currentDate,
        fromClubId: null,
        fromClubName: 'Akademi Klub',
        toClubId: club.id,
        toClubName: club.name,
        feeIdr: 0,
      })
      this.recordGlobalTransfer(p, null, 'Akademi Klub', club.id, club.name, 0, 'academy')
      this.saveGame()
      return {
        ok: true,
        message: `${p.name} (${p.position}, OVR ${p.overall}) resmi dipromosikan ke Skuad Utama!`,
      }
    },

    promoteAcademyPlayer(): { ok: boolean; message: string } {
      const club = this.userClub
      if (!club) return { ok: false, message: 'Klub tidak ditemukan.' }
      const cap = this.userSquadCap
      if (!cap.allowed) {
        return {
          ok: false,
          message: `Skuad penuh (${cap.count}/${cap.max})! Lepas atau jual pemain terlebih dahulu sebelum promosi akademi.`,
        }
      }
      const regen = generateAcademyRegen(club, this.currentDate)
      regen.squadStatus = 'Talenta Muda'
      this.players.push(regen)
      this.saveGame()
      return { ok: true, message: `Talenta muda ${regen.name} (${regen.position}, OVR ${regen.overall}) resmi dipromosikan ke tim utama!` }
    },

    initClubStaff(rep: number) {
      const roles: { role: StaffRole; effect: string }[] = [
        { role: 'Asisten Pelatih', effect: 'Membantu persiapan taktik & laporan pertandingan' },
        { role: 'Pelatih Kiper', effect: 'Meningkatkan refleks & konsistensi penjaga gawang' },
        { role: 'Pelatih Fisik', effect: 'Mempercepat pemulihan stamina antar pekan (+4%)' },
        { role: 'Pelatih Taktik', effect: 'Meningkatkan pemahaman formasi & bola mati' },
        { role: 'Kepala Pemandu Bakat', effect: 'Menyajikan laporan scouting lebih akurat' },
        { role: 'Fisioterapis', effect: 'Mengurangi risiko cedera pemain saat matchday' },
      ]
      const names = ['Bima Sakti', 'Yeyen Tumena', 'Sudirman', 'Nova Arianto', 'Kurniawan DY', 'Dr. Syarif Alwi']
      const marketNames = ['Indra Sjafri', 'Fakhri Husaini', 'Eduard Tjong', 'Jacksen F. Tiago', 'M. Alhadad', 'Hendra Pratama']

      this.clubStaff = roles.map((r, i) => {
        const rating = Math.min(92, Math.max(52, rep - 6 + (i % 3) * 4))
        return {
          id: `st_${i + 1}`,
          name: names[i] ?? `Staf ${i + 1}`,
          role: r.role,
          rating,
          wageMonthlyIdr: rating * 350_000,
          contractEndYear: 2028,
          effectText: r.effect,
        }
      })

      this.staffMarket = roles.map((r, i) => {
        const rating = Math.min(94, Math.max(65, rep + 4 + (i % 2) * 5))
        return {
          id: `stm_${i + 1}`,
          name: marketNames[i] ?? `Kandidat ${i + 1}`,
          role: r.role,
          rating,
          wageMonthlyIdr: rating * 450_000,
          contractEndYear: 2029,
          effectText: r.effect,
        }
      })
    },

    hireStaff(staffId: string): { ok: boolean; message: string } {
      const idx = this.staffMarket.findIndex((s) => s.id === staffId)
      if (idx === -1) return { ok: false, message: 'Staf tidak ditemukan di bursa.' }
      const candidate = this.staffMarket[idx]!
      const existingIdx = this.clubStaff.findIndex((s) => s.role === candidate.role)
      if (existingIdx !== -1) {
        if (!this.manager.isClubPresident && this.manager.careerMode !== 'manager_club') {
          return { ok: false, message: 'Anda tidak memiliki wewenang mengganti staf.' }
        }
        this.clubStaff.splice(existingIdx, 1, candidate)
      } else {
        this.clubStaff.push(candidate)
      }
      this.staffMarket.splice(idx, 1)
      this.saveGame()
      return { ok: true, message: `${candidate.name} resmi dikontrak sebagai ${candidate.role}!` }
    },

    extendStaffContract(staffId: string): { ok: boolean; message: string } {
      const st = this.clubStaff.find((s) => s.id === staffId)
      if (!st) return { ok: false, message: 'Staf tidak ditemukan.' }
      st.contractEndYear += 2
      this.saveGame()
      return { ok: true, message: `Kontrak ${st.name} diperpanjang hingga ${st.contractEndYear}.` }
    },

    fireStaff(staffId: string): { ok: boolean; message: string } {
      if (!this.manager.isClubPresident) {
        return { ok: false, message: 'Hanya Club President (>= 51% saham) yang dapat memecat staf secara sepihak.' }
      }
      const idx = this.clubStaff.findIndex((s) => s.id === staffId)
      if (idx === -1) return { ok: false, message: 'Staf tidak ditemukan.' }
      const removed = this.clubStaff.splice(idx, 1)[0]!
      this.saveGame()
      return { ok: true, message: `${removed.name} (${removed.role}) telah diberhentikan.` }
    },

    toggleTransferList(playerId: string) {
      const p = this.players.find((pl) => pl.id === playerId && pl.clubId === this.manager.clubId)
      if (p) {
        p.isTransferListed = !p.isTransferListed
        this.saveGame()
      }
    },

    releasePlayer(playerId: string): { ok: boolean; message: string } {
      const club = this.userClub
      const p = this.players.find((pl) => pl.id === playerId && pl.clubId === this.manager.clubId)
      if (!club || !p) return { ok: false, message: 'Pemain tidak ditemukan.' }

      const squadCount = this.players.filter((pl) => pl.clubId === club.id).length
      if (squadCount <= 16) {
        return { ok: false, message: 'Minimal harus memiliki 16 pemain di skuad utama.' }
      }

      const severance = Math.round(p.wageWeeklyIdr * 4)
      club.budgetIdr -= severance
      if (!Array.isArray(p.transferHistory)) p.transferHistory = []
      p.transferHistory.unshift({
        id: `trf_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        season: this.seasonLabel,
        date: this.currentDate,
        fromClubId: club.id,
        fromClubName: club.name,
        toClubId: null,
        toClubName: 'Free Agent',
        feeIdr: 0,
      })
      p.clubId = null
      p.isStarter = false
      p.isBench = false
      p.isTransferListed = false
      p.isLoanListed = false
      this.saveGame()
      return { ok: true, message: `${p.name} dilepas sebagai Free Agent.` }
    },

    // ==========================================
    // TRANSFER & NEGOTIATION (CAP 35 VALIDATION)
    // ==========================================
    completeTransferSigning(params: {
      playerId: string
      transferFeeIdr: number
      agreedWageWeeklyIdr: number
      contractYears: number
    }): { ok: boolean; message: string } {
      const club = this.userClub
      const player = this.players.find((p) => p.id === params.playerId)
      if (!club || !player) return { ok: false, message: 'Data klub atau pemain tidak valid.' }

      const sourceClub = player.clubId ? this.clubMap[player.clubId] : null
      const freeDirectSign = canSignWithoutClubNegotiation(player, sourceClub)
      const effectiveFee = freeDirectSign ? 0 : params.transferFeeIdr

      if (!freeDirectSign && !this.isTransferWindowOpen) {
        return {
          ok: false,
          message: `Bursa Transfer sedang ditutup (${this.userTransferWindowStatus.badgeText}). Hanya pemain Free Agent atau pemain Development belum dikontrak yang bisa direkrut saat ini.`,
        }
      }

      if (player.contractStatus === 'on_loan' && player.loanInfo) {
        return {
          ok: false,
          message: `Status: Pemain Pinjaman (${player.loanInfo.originClubName}) — tidak dapat dijual atau dipinjamkan ulang selama masa pinjaman.`,
        }
      }
      const winCheck = canTransferPlayerInWindow(player, 'permanent', this.currentTransferWindowId)
      if (!winCheck.ok) {
        return {
          ok: false,
          message: winCheck.message ?? 'Pemain baru saja pindah permanen di jendela transfer ini.',
        }
      }
      const enCheck = canRegisterEnglishPlayer(club, this.players, player, false)
      if (!enCheck.ok) {
        return {
          ok: false,
          message: enCheck.message ?? 'Kuota pendaftaran skuad Inggris penuh.',
        }
      }
      const esCheck = canRegisterSpanishPlayer(club, this.players, player)
      if (!esCheck.ok) {
        return {
          ok: false,
          message: esCheck.message ?? 'Kuota pendaftaran skuad Spanyol penuh.',
        }
      }
      const itCheck = canRegisterItalianPlayer(club, this.players, player, true)
      if (!itCheck.ok) {
        return {
          ok: false,
          message: itCheck.message ?? 'Kuota pendaftaran skuad Italia penuh.',
        }
      }
      const isU21Exempt = isU21ExemptFromEnglishQuota({ age: player.age, contractStatus: 'permanent' }, club.league)
      // League-aware Squad Cap (25 registered for PL/EFL, 30 for Liga Nusantara, 35 otherwise)
      const cap = this.userSquadCap
      if (!isU21Exempt && !cap.allowed) {
        return {
          ok: false,
          message: `Skuad penuh (${cap.count}/${cap.max})! Jual atau lepas pemain terlebih dahulu sebelum merekrut.`,
        }
      }

      // League-aware Foreign Quota & Liga Nusantara 1-Club-Per-Season Rule
      const reg = getLeagueRegulation(club.league)
      if (isForeignPlayer(player, club.league)) {
        const currentForeign = this.players.filter(
          (pl) => pl.clubId === club.id && !pl.isAcademy && isForeignPlayer(pl, club.league)
        ).length
        if (currentForeign >= reg.maxForeignSquad) {
          return {
            ok: false,
            message: `Kuota pemain asing (${currentForeign}/${reg.maxForeignSquad}) untuk ${getLeagueLabel(club.league)} sudah penuh.`,
          }
        }
      }
      if (
        reg.oneClubPerSeason &&
        player.registeredClubThisSeason?.season === this.seasonLabel &&
        player.registeredClubThisSeason.clubId !== club.id
      ) {
        return {
          ok: false,
          message: `Diblokir (Aturan 1 Klub/Musim Liga Nusantara): ${player.name} sudah terdaftar di ${player.registeredClubThisSeason.clubName} musim ini (pelanggaran berisiko sanksi larangan bermain 1 musim).`,
        }
      }

      if (club.budgetIdr < effectiveFee) {
        return { ok: false, message: 'Budget transfer klub tidak mencukupi.' }
      }
      if (this.userRemainingWageWeeklyIdr < params.agreedWageWeeklyIdr) {
        return {
          ok: false,
          message: `Sisa budget gaji mingguan (${formatMoney(this.userRemainingWageWeeklyIdr, this.currency)}/mgg) tidak mencukupi untuk gaji ${formatMoney(params.agreedWageWeeklyIdr, this.currency)}/mgg.`,
        }
      }

      const fromClubName = player.clubId ? (this.clubMap[player.clubId]?.name ?? 'Klub Asal') : 'Free Agent'
      const fromClubId = player.clubId

      // Pay selling club only if transfer fee > 0
      if (player.clubId && effectiveFee > 0) {
        const sellingClub = this.clubs.find((c) => c.id === player.clubId)
        if (sellingClub) sellingClub.budgetIdr += effectiveFee
      }

      if (!Array.isArray(player.transferHistory)) player.transferHistory = []
      player.transferHistory.unshift({
        id: `trf_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        season: this.seasonLabel,
        date: this.currentDate,
        fromClubId,
        fromClubName,
        toClubId: club.id,
        toClubName: club.name,
        feeIdr: effectiveFee,
      })
      this.recordGlobalTransfer(
        player,
        fromClubId,
        fromClubName,
        club.id,
        club.name,
        effectiveFee,
        effectiveFee > 0 ? 'transfer' : 'free'
      )
      recalculateSinglePlayerMarketValue(player, club, this.currentDate, `Transfer ke ${club.shortName}`)

      club.budgetIdr -= effectiveFee
      player.clubId = club.id
      player.lastPermanentTransferWindowId = this.currentTransferWindowId
      player.lastPermanentTransferDate = this.currentDate
      player.permanentTransferCountInSeason = {
        season: this.seasonLabel,
        count:
          (player.permanentTransferCountInSeason?.season === this.seasonLabel
            ? player.permanentTransferCountInSeason.count
            : 0) + 1,
      }
      if (isItalyLeague(club.league) && isNonEuItaly(player)) {
        club.nonEuSignedThisSeason = (club.nonEuSignedThisSeason ?? 0) + 1
      }
      player.isU21Team = false
      player.isU20Team = false
      player.isU18Team = false
      player.isAcademy = false
      player.contractType = 'pro'
      player.squadStatus = 'Pemain Skuad Utama'
      player.wageWeeklyIdr = params.agreedWageWeeklyIdr
      player.contractEndYear = params.contractYears < 1 ? this.seasonYear + 1 : this.seasonYear + Math.round(params.contractYears)
      player.isTransferListed = false
      player.isLoanListed = false
      player.isStarter = false
      player.registeredClubThisSeason = { season: this.seasonLabel, clubId: club.id, clubName: club.name }
      player.morale = 88

      this.pushInbox(
        `Transfer Resmi: ${player.name}`,
        `${player.name} (${player.position}) resmi bergabung dengan ${club.name} hingga ${player.contractEndYear}.`,
        'transfer'
      )
      this.saveGame()
      return { ok: true, message: `${player.name} resmi bergabung dengan ${club.name}!` }
    },

    signOwnDevelopmentPlayerPro(playerId: string): { ok: boolean; message: string } {
      const club = this.userClub
      if (!club) return { ok: false, message: 'Klub tidak ditemukan.' }
      const p = this.players.find((pl) => pl.id === playerId)
      const pClub = p?.clubId ? this.clubMap[p.clubId] : null
      if (!p || !isUncontractedDevelopmentPlayer(p, pClub)) {
        return { ok: false, message: 'Pemain tidak memenuhi syarat kontrak profesional.' }
      }
      const wage = calculateWeeklyWageFromMarketValue(p.marketValueIdr, {
        age: p.age,
        clubReputation: club.reputation,
        isReserveTeam: Boolean(pClub?.isReserveTeam),
      })
      if (this.userRemainingWageWeeklyIdr < wage) {
        return { ok: false, message: 'Sisa budget gaji mingguan tidak mencukupi.' }
      }
      p.contractType = 'pro'
      p.squadStatus = 'Kontrak Profesional'
      p.wageWeeklyIdr = wage
      p.contractEndYear = this.seasonYear + 3
      this.saveGame()
      return { ok: true, message: `${p.name} resmi menandatangani Kontrak Profesional (${formatMoney(wage, this.currency)}/mgg).` }
    },

    computeLoanEndDate(duration: LoanDuration): string {
      const m = new Date(this.currentDate).getMonth() + 1 // 1..12
      if (duration === 'half_season' && m >= 7) {
        return `${this.seasonYear + 1}-01-15`
      }
      return `${this.seasonYear + 1}-06-15`
    },

    toggleTransferListed(playerId: string): { ok: boolean; message: string } {
      const p = this.players.find((pl) => pl.id === playerId && pl.clubId === this.manager.clubId)
      if (!p) return { ok: false, message: 'Pemain tidak ditemukan.' }
      if (p.contractStatus === 'on_loan') {
        return { ok: false, message: 'Status: Pemain Pinjaman — tidak dapat masuk Daftar Jual.' }
      }
      p.isTransferListed = !p.isTransferListed
      this.saveGame()
      return {
        ok: true,
        message: p.isTransferListed
          ? `${p.name} masuk Daftar Jual (Transfer Listed).`
          : `${p.name} dihapus dari Daftar Jual.`,
      }
    },

    toggleLoanListed(playerId: string): { ok: boolean; message: string } {
      const p = this.players.find((pl) => pl.id === playerId && pl.clubId === this.manager.clubId)
      if (!p) return { ok: false, message: 'Pemain tidak ditemukan.' }
      if (p.contractStatus === 'on_loan') {
        return { ok: false, message: 'Status: Pemain Pinjaman — tidak dapat ditawarkan pinjaman ke klub lain.' }
      }
      p.isLoanListed = !p.isLoanListed
      this.saveGame()
      return {
        ok: true,
        message: p.isLoanListed
          ? `${p.name} masuk Daftar Pinjaman (Loan Listed).`
          : `${p.name} dihapus dari Daftar Pinjaman.`,
      }
    },

    completeUserLoan(params: {
      playerId: string
      duration: LoanDuration
      wageSplitPct: number
      loanFeeIdr: number
      optionToBuyIdr?: number
    }): { ok: boolean; message: string } {
      const club = this.userClub
      if (!club) return { ok: false, message: 'Klub tidak ditemukan.' }
      const player = this.players.find((p) => p.id === params.playerId)
      if (!player || !player.clubId) {
        return { ok: false, message: 'Hanya pemain yang terikat kontrak dengan klub lain yang dapat dipinjam.' }
      }
      if (player.clubId === club.id) {
        return { ok: false, message: 'Pemain sudah berada di skuad Anda.' }
      }
      if (player.contractStatus === 'on_loan') {
        return { ok: false, message: 'Status: Pemain Pinjaman — tidak dapat dipinjam ulang.' }
      }
      if (!this.isTransferWindowOpen) {
        return {
          ok: false,
          message: `Bursa Transfer sedang ditutup (${this.userTransferWindowStatus.badgeText}). Peminjaman antar klub hanya dapat diproses saat Bursa Transfer buka.`,
        }
      }

      const enCheck = canRegisterEnglishPlayer(club, this.players, player, true)
      if (!enCheck.ok) {
        return {
          ok: false,
          message: enCheck.message ?? 'Kuota pendaftaran skuad Inggris penuh.',
        }
      }
      const esCheck = canRegisterSpanishPlayer(club, this.players, player)
      if (!esCheck.ok) {
        return {
          ok: false,
          message: esCheck.message ?? 'Kuota pendaftaran skuad Spanyol penuh.',
        }
      }
      const itCheck = canRegisterItalianPlayer(club, this.players, player, true)
      if (!itCheck.ok) {
        return {
          ok: false,
          message: itCheck.message ?? 'Kuota pendaftaran skuad Italia penuh.',
        }
      }
      const isU21Exempt = isU21ExemptFromEnglishQuota({ age: player.age, contractStatus: 'on_loan' }, club.league)
      const cap = this.userSquadCap
      if (!isU21Exempt && !cap.allowed) {
        return {
          ok: false,
          message: `Skuad penuh (${cap.count}/${cap.max})! Jual atau lepas pemain terlebih dahulu sebelum meminjam.`,
        }
      }

      const reg = getLeagueRegulation(club.league)
      if (isForeignPlayer(player, club.league)) {
        const currentForeign = this.players.filter(
          (pl) => pl.clubId === club.id && !pl.isAcademy && isForeignPlayer(pl, club.league)
        ).length
        if (currentForeign >= reg.maxForeignSquad) {
          return {
            ok: false,
            message: `Kuota pemain asing (${currentForeign}/${reg.maxForeignSquad}) untuk ${getLeagueLabel(club.league)} sudah penuh.`,
          }
        }
      }
      if (
        reg.oneClubPerSeason &&
        player.registeredClubThisSeason?.season === this.seasonLabel &&
        player.registeredClubThisSeason.clubId !== club.id
      ) {
        return {
          ok: false,
          message: `Diblokir (Aturan 1 Klub/Musim Liga Nusantara): ${player.name} sudah terdaftar di ${player.registeredClubThisSeason.clubName} musim ini.`,
        }
      }
      if (club.budgetIdr < params.loanFeeIdr) {
        return { ok: false, message: 'Budget transfer klub tidak mencukupi biaya pinjaman.' }
      }
      const loanWageCost = Math.round(player.wageWeeklyIdr * (params.wageSplitPct / 100))
      if (this.userRemainingWageWeeklyIdr < loanWageCost) {
        return {
          ok: false,
          message: `Sisa budget gaji mingguan (${formatMoney(this.userRemainingWageWeeklyIdr, this.currency)}/mgg) tidak mencukupi untuk tanggungan gaji pinjaman (${formatMoney(loanWageCost, this.currency)}/mgg).`,
        }
      }

      const originClub = this.clubs.find((c) => c.id === player.clubId)
      if (!originClub) return { ok: false, message: 'Klub pemilik asli tidak ditemukan.' }

      originClub.budgetIdr += params.loanFeeIdr
      club.budgetIdr -= params.loanFeeIdr

      const endDate = this.computeLoanEndDate(params.duration)
      const note = params.duration === 'half_season' ? 'Pinjaman (Separuh Musim)' : 'Pinjaman (1 Musim)'

      player.contractStatus = 'on_loan'
      player.loanInfo = {
        originClubId: originClub.id,
        originClubName: originClub.name,
        destinationClubId: club.id,
        destinationClubName: club.name,
        startDate: this.currentDate,
        endDate,
        duration: params.duration,
        wageSplitPct: params.wageSplitPct,
        loanFeeIdr: params.loanFeeIdr,
        optionToBuyIdr: params.optionToBuyIdr,
      }
      player.clubId = club.id
      player.lastLoanTransferWindowId = this.currentTransferWindowId
      if (isItalyLeague(club.league) && isNonEuItaly(player)) {
        club.nonEuSignedThisSeason = (club.nonEuSignedThisSeason ?? 0) + 1
      }
      player.isStarter = false
      player.isBench = false
      player.isTransferListed = false
      player.isLoanListed = false
      player.morale = 86

      if (!Array.isArray(player.transferHistory)) player.transferHistory = []
      player.transferHistory.unshift({
        id: `loan_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        season: this.seasonLabel,
        date: this.currentDate,
        fromClubId: originClub.id,
        fromClubName: `${originClub.name} (${note})`,
        toClubId: club.id,
        toClubName: club.name,
        feeIdr: params.loanFeeIdr,
        transferType: 'loan',
      })
      this.recordGlobalTransfer(player, originClub.id, originClub.name, club.id, club.name, params.loanFeeIdr, 'loan_in', note)

      this.pushInbox(
        `Pinjaman Resmi: ${player.name}`,
        `${player.name} (${player.position}) resmi bergabung dengan ${club.name} berstatus pinjaman dari ${originClub.name} hingga ${endDate} (Gaji ditanggung ${params.wageSplitPct}%).`,
        'transfer'
      )
      this.saveGame()
      return { ok: true, message: `${player.name} resmi dipinjam hingga ${endDate}!` }
    },

    processExpiredLoans(forceEndSeason = false) {
      const loanClubMap = new Map<string, Club>(toRaw(this.clubs).map((c) => [c.id, c]))
      for (const p of toRaw(this.players)) {
        if (p.contractStatus !== 'on_loan' || !p.loanInfo) continue
        if (!forceEndSeason && this.currentDate < p.loanInfo.endDate) continue

        const info = p.loanInfo
        const originClub = loanClubMap.get(info.originClubId)
        const destClub = loanClubMap.get(info.destinationClubId)

        p.clubId = info.originClubId
        p.contractStatus = 'permanent'
        p.loanInfo = null
        p.isStarter = false
        p.isBench = false

        if (!Array.isArray(p.transferHistory)) p.transferHistory = []
        p.transferHistory.unshift({
          id: `loan_ret_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          season: this.seasonLabel,
          date: this.currentDate,
          fromClubId: info.destinationClubId,
          fromClubName: `${destClub?.name ?? info.destinationClubName} (Kembali dari Pinjaman)`,
          toClubId: info.originClubId,
          toClubName: originClub?.name ?? info.originClubName,
          feeIdr: 0,
          transferType: 'loan_return',
        })
        this.recordGlobalTransfer(
          p,
          info.destinationClubId,
          destClub?.name ?? info.destinationClubName,
          info.originClubId,
          originClub?.name ?? info.originClubName,
          0,
          'loan_return',
          'Kembali dari Pinjaman'
        )

        if (info.originClubId === this.manager.clubId || info.destinationClubId === this.manager.clubId) {
          this.pushInbox(
            `Masa Pinjaman Berakhir: ${p.name}`,
            `${p.name} telah menyelesaikan masa peminjaman di ${info.destinationClubName} (${p.stats.appearances} main, ${p.stats.goals} gol, ${p.stats.assists} asis) dan kembali ke ${originClub?.name ?? info.originClubName}.`,
            'transfer'
          )
        }
      }
    },

    recordGlobalTransfer(
      p: Player,
      fromClubId: string | null,
      fromClubName: string,
      toClubId: string | null,
      toClubName: string,
      feeIdr: number,
      kind: GlobalTransferLog['kind'],
      note?: string
    ) {
      if (!Array.isArray(this.globalTransfers)) this.globalTransfers = []
      this.globalTransfers.unshift({
        id: `gtrf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        season: this.seasonLabel,
        date: this.currentDate,
        playerId: p.id,
        playerName: p.name,
        position: p.position,
        age: p.age,
        fromClubId,
        fromClubName,
        toClubId,
        toClubName,
        feeIdr,
        kind,
        note,
      })
      if (this.globalTransfers.length > 250) {
        this.globalTransfers.length = 250
      }
      // Record club stints for current season even if 0 appearances occur
      if (!Array.isArray(p.currentSeasonStints)) p.currentSeasonStints = []
      const cleanName = (name: string) =>
        name.replace(/\s*\((Pinjaman|Kembali(?: dari Pinjaman)?)\)$/i, '').trim()
      const ensureStint = (cid: string | null, cname: string, isLoan: boolean) => {
        if (!cid) return
        const last = p.currentSeasonStints![p.currentSeasonStints!.length - 1]
        if (last && last.clubId === cid && last.isLoan === isLoan) return
        p.currentSeasonStints!.push({
          clubId: cid,
          clubName: cleanName(cname),
          isLoan,
          apps: 0,
          goalsOrConceded: 0,
          cleanSheets: 0,
          assists: 0,
          yellow: 0,
          red: 0,
          ratingSum: 0,
        })
      }
      const wasLoanMove = kind === 'loan_return'
      const isNowLoanMove = kind === 'loan_in' || kind === 'loan_out'
      ensureStint(fromClubId, fromClubName, wasLoanMove)
      ensureStint(toClubId, toClubName, isNowLoanMove)

      if (this.scrapbookPlayerIds.includes(p.id) && toClubId !== this.manager.clubId) {
        this.pushInbox(
          `Info Scrapbook: ${p.name}`,
          `${p.name} (Daftar Scrapbook Anda) baru saja berpindah dari ${fromClubName} ke ${toClubName}.`,
          'transfer'
        )
      }
    },

    generateScoutRecommendations(focus: ScoutFocusType = 'all') {
      const club = this.userClub
      if (!club) return
      const headScout = this.clubStaff.find((s) => s.role === 'Kepala Pemandu Bakat')
      const scoutRating = headScout?.rating ?? 58
      const count = scoutRating >= 85 ? 14 : scoutRating >= 70 ? 10 : 7

      const userSquad = this.players.filter((p) => p.clubId === club.id && !p.isAcademy)
      const posCounts: Record<string, number> = {}
      const posAges: Record<string, number[]> = {}
      for (const up of userSquad) {
        posCounts[up.position] = (posCounts[up.position] ?? 0) + 1
        if (!posAges[up.position]) posAges[up.position] = []
        posAges[up.position]!.push(up.age)
      }
      const thinPositions = new Set(
        ['GK', 'CB', 'LB', 'RB', 'DM', 'CM', 'AM', 'LW', 'RW', 'ST'].filter(
          (pos) => (posCounts[pos] ?? 0) < (pos === 'CB' || pos === 'CM' ? 3 : 2)
        )
      )
      const agingPositions = new Set(
        Object.entries(posAges)
          .filter(([, ages]) => ages.reduce((a, b) => a + b, 0) / ages.length >= 29)
          .map(([pos]) => pos)
      )

      const maxBudget = Math.max(club.budgetIdr * 1.05, 500_000_000)
      const candidates = this.players
        .filter((p) => !p.isAcademy && p.clubId !== club.id)
        .filter((p) => {
          if (focus === 'young') return p.age <= 22
          if (focus === 'free_agent') return p.clubId === null
          if (focus === 'ready_now') return p.overall >= club.reputation - 4 && p.age >= 22
          return true
        })
        .filter((p) => p.clubId === null || p.marketValueIdr <= maxBudget)
        .map((p) => {
          const isThin = thinPositions.has(p.position)
          const isAgingNeed = agingPositions.has(p.position)
          const potBonus = Math.max(0, p.potential - p.overall) * 1.3
          const fitRaw =
            62 +
            (p.overall - (club.reputation - 10)) * 1.4 +
            (isThin ? 10 : 0) +
            (isAgingNeed ? 6 : 0) +
            (p.clubId === null ? 6 : 0) +
            potBonus * 0.4 +
            (scoutRating - 60) * 0.15
          const fitScore = Math.max(60, Math.min(98, Math.round(fitRaw)))

          let reason = `Cocok untuk kedalaman skuad di posisi ${p.position}`
          if (p.clubId === null) {
            reason = `Opsi Free Agent hemat anggaran untuk posisi ${p.position}`
          } else if (isThin) {
            reason = `Pelapis ideal untuk posisi ${p.position} yang stoknya tipis`
          } else if (p.age <= 21 && p.potential >= club.reputation + 4) {
            reason = `Talenta muda (${p.age} thn) berpotensi tinggi (${p.potential})`
          } else if (isAgingNeed) {
            reason = `Kandidat peremajaan lini ${p.position} dengan harga terjangkau`
          } else if (p.isTransferListed) {
            reason = `Sedang Transfer Listed, peluang nego lebih mudah`
          }

          return {
            playerId: p.id,
            fitScore,
            reason,
            estimatedFeeIdr: p.clubId === null ? 0 : p.isTransferListed ? Math.round(p.marketValueIdr * 0.9) : p.marketValueIdr,
          }
        })
        .sort((a, b) => b.fitScore - a.fitScore)
        .slice(0, count)

      this.scoutRecommendations = candidates
    },

    requestScoutReport(focus: ScoutFocusType): { ok: boolean; message: string } {
      if (this.pendingScoutReport) {
        return {
          ok: false,
          message: `Pemandu bakat masih memproses laporan (${this.pendingScoutReport.daysRemaining} hari lagi).`,
        }
      }
      this.pendingScoutReport = { focus, daysRemaining: 3 }
      this.saveGame()
      return {
        ok: true,
        message: 'Kepala Pemandu Bakat ditugaskan! Laporan baru selesai dalam ~3 hari in-game saat menekan Lanjutkan.',
      }
    },

    processPendingScoutReport(days: number) {
      if (!this.pendingScoutReport) return
      this.pendingScoutReport.daysRemaining = Math.max(0, this.pendingScoutReport.daysRemaining - days)
      if (this.pendingScoutReport.daysRemaining === 0) {
        const focus = this.pendingScoutReport.focus
        this.pendingScoutReport = null
        this.generateScoutRecommendations(focus)
        const scout = this.clubStaff.find((s) => s.role === 'Kepala Pemandu Bakat')
        this.pushInbox(
          'Laporan Pemandu Bakat Selesai',
          `${scout?.name ?? 'Kepala Pemandu Bakat'} (Rating ${scout?.rating ?? 60}) telah merilis ${this.scoutRecommendations.length} rekomendasi pemain baru di menu Pemain → Pemain Rekomendasi.`,
          'transfer'
        )
      }
    },

    startPlayerScoutWatch(playerId: string): { ok: boolean; message: string } {
      const p = this.players.find((pl) => pl.id === playerId)
      if (!p) return { ok: false, message: 'Pemain tidak ditemukan.' }
      const scout = this.clubStaff.find((s) => s.role === 'Kepala Pemandu Bakat')
      const scoutRating = scout?.rating ?? 58
      const days = scoutRating >= 80 ? 3 : scoutRating >= 65 ? 4 : 5

      this.playerScoutReports[playerId] = {
        playerId,
        status: 'pending',
        daysRemaining: days,
        requestedDate: this.currentDate,
        scoutName: scout?.name ?? 'Kepala Pemandu Bakat',
        scoutRating,
      }
      this.saveGame()
      return {
        ok: true,
        message: `${scout?.name ?? 'Kepala Pemandu Bakat'} mulai memantau ${p.name} (~${days} hari in-game).`,
      }
    },

    cancelPlayerScoutWatch(playerId: string) {
      if (this.playerScoutReports[playerId]) {
        delete this.playerScoutReports[playerId]
        this.saveGame()
      }
    },

    processPlayerScoutWatches(days: number) {
      for (const [pid, rep] of Object.entries(this.playerScoutReports)) {
        if (rep.status !== 'pending') continue
        rep.daysRemaining = Math.max(0, rep.daysRemaining - days)
        if (rep.daysRemaining === 0) {
          const p = this.players.find((pl) => pl.id === pid)
          if (!p) {
            delete this.playerScoutReports[pid]
            continue
          }
          const userClub = this.userClub
          const scoutRating = rep.scoutRating
          const spread = scoutRating >= 85 ? 2 : scoutRating >= 70 ? 4 : 6
          const estMin = Math.max(p.overall, p.potential - spread)
          const estMax = Math.min(99, p.potential + Math.floor(spread / 2))
          const sortedAttrs = Object.entries(p.attributes).sort((a, b) => b[1] - a[1])
          const pros = sortedAttrs.slice(0, 3).map(([k, v]) => `${k} sangat menonjol (${v})`)
          const cons = sortedAttrs.slice(-2).map(([k, v]) => `${k} masih perlu ditingkatkan (${v})`)

          const clubRep = userClub?.reputation ?? 65
          const fitRaw = 64 + (p.overall - (clubRep - 10)) * 1.4 + (p.age <= 23 ? 5 : 0) + (p.clubId === null ? 5 : 0)
          const fitScore = Math.max(55, Math.min(98, Math.round(fitRaw)))

          let trendLabel = 'Stabil di level kompetitif'
          if (p.age <= 22 && p.potential > p.overall + 3) trendLabel = 'Berkembang Pesat (Prospek Tinggi)'
          else if (p.age <= 26 && p.potential > p.overall) trendLabel = 'Mendekati Puncak Performa'
          else if (p.age >= 31) trendLabel = 'Mulai Menurun (Pengalaman Senior)'

          const recommendation =
            p.clubId === null
              ? `Pemain berstatus Free Agent dengan kecocokan ${fitScore}%. Layak direkrut untuk memperkuat opsi ${p.position} (${p.role}).`
              : fitScore >= 80
                ? `Sangat direkomendasikan untuk formasi ${userClub?.formation ?? '4-2-3-1'} sebagai ${p.role} (${p.position}).`
                : `Opsi rotasi yang cukup baik di posisi ${p.position}; pantau terus performanya sebelum mengajukan tawaran.`

          rep.status = 'ready'
          rep.completedDate = this.currentDate
          rep.fitScore = fitScore
          rep.estimatedPotentialMin = estMin
          rep.estimatedPotentialMax = estMax
          rep.trendLabel = trendLabel
          rep.pros = pros
          rep.cons = cons
          rep.recommendation = recommendation

          this.pushInbox(
            `Laporan Pantauan Selesai: ${p.name}`,
            `${rep.scoutName} telah menyelesaikan pemantauan ${p.name} (${p.position}). Potensi: ${estMin}–${estMax}, Kecocokan Sistem: ${fitScore}%. Buka Detail Pemain untuk melihat laporan lengkap.`,
            'transfer'
          )
        }
      }
    },

    checkContractReminders() {
      const club = this.userClub
      if (!club) return
      const expiring = this.players.filter(
        (p) => p.clubId === club.id && !p.isAcademy && p.contractEndYear <= this.seasonYear + 1
      )
      if (expiring.length === 0) return

      const toReminderList = (list: Player[]) =>
        list.map((p) => ({
          playerId: p.id,
          name: p.name,
          position: p.position,
          age: p.age,
          overall: p.overall,
          wageWeeklyIdr: p.wageWeeklyIdr,
          contractEndYear: p.contractEndYear,
        }))

      const month = new Date(this.currentDate).getMonth() + 1 // 1..12
      const year = new Date(this.currentDate).getFullYear()

      // 6 months before end of season (around Dec/Jan of seasonStartYear or >= Jan of seasonEndYear)
      const isSixMonthsWindow =
        (year === this.seasonYear && month >= 12) || year >= this.seasonYear + 1
      const key6m = `${this.seasonYear}_6_months`
      if (isSixMonthsWindow && !this.sentContractReminders.includes(key6m)) {
        this.sentContractReminders.push(key6m)
        this.inbox.unshift({
          id: `msg_cr6_${Date.now()}`,
          date: this.currentDate,
          title: `Peringatan Kontrak (6 Bulan): ${expiring.length} Pemain`,
          body: `${expiring.length} pemain memiliki kontrak yang berakhir pada ${this.seasonYear + 1}-06-30. Segera negosiasikan perpanjangan sebelum direkrut gratis oleh klub lain.`,
          category: 'transfer',
          read: false,
          contractReminder: {
            kind: '6_months',
            players: toReminderList(expiring),
          },
        })
      }

      // 1 month before end of season (May of seasonEndYear or week >= 36)
      const isOneMonthWindow =
        (year >= this.seasonYear + 1 && month >= 5) || this.currentWeek >= 36
      const key1m = `${this.seasonYear}_1_month`
      if (isOneMonthWindow && !this.sentContractReminders.includes(key1m)) {
        this.sentContractReminders.push(key1m)
        this.inbox.unshift({
          id: `msg_cr1_${Date.now()}`,
          date: this.currentDate,
          title: `REMINDER AKHIR MUSIM: ${expiring.length} Kontrak Segera Habis!`,
          body: `Kurang dari 1 bulan menuju penutupan musim ${this.seasonLabel}. Klik pesan ini untuk menegosiasikan perpanjangan kontrak sebelum mereka otomatis menjadi Free Agent.`,
          category: 'transfer',
          read: false,
          contractReminder: {
            kind: '1_month',
            players: toReminderList(expiring),
          },
        })
      }
    },

    syncClubWageCaps() {
      const billByClub = new Map<string, number>()
      for (const p of this.players) {
        if (!p.clubId || p.isAcademy) continue
        billByClub.set(p.clubId, (billByClub.get(p.clubId) ?? 0) + p.wageWeeklyIdr)
      }
      for (const c of this.clubs) {
        const activeBill = billByClub.get(c.id) ?? 0
        const mult = c.reputation >= 78 ? 1.30 : c.reputation >= 66 ? 1.18 : 1.10
        const calibrated = Math.round((activeBill * mult) / 1_000_000) * 1_000_000
        const targetBudget = Math.max(c.wageBudgetWeeklyIdr, calibrated)
        c.wageBudgetWeeklyIdr = targetBudget
        c.wageCapWeeklyIdr = targetBudget
        if (activeBill > 0 && c.budgetIdr < activeBill * 10) {
          c.budgetIdr = Math.round((activeBill * 10) / 100_000_000) * 100_000_000
        }
      }
    },

    syncJapaneseClubBudgets() {
      const billByClub = new Map<string, number>()
      for (const p of this.players) {
        if (!p.clubId || p.isAcademy) continue
        billByClub.set(p.clubId, (billByClub.get(p.clubId) ?? 0) + p.wageWeeklyIdr)
      }
      for (const c of this.clubs) {
        if (!c.league.startsWith('jp_')) continue
        const activeBill = billByClub.get(c.id) ?? 0
        const mult =
          c.league === 'jp_j1_league'
            ? c.reputation >= 76
              ? 1.28
              : c.reputation >= 72
                ? 1.18
                : 1.10
            : 1.10
        const minFloor = c.league === 'jp_j1_league' ? 40_000_000 : c.league === 'jp_j2_league' ? 20_000_000 : 10_000_000
        const calibrated = Math.max(minFloor, Math.round((activeBill * mult) / 1_000_000) * 1_000_000)
        c.wageBudgetWeeklyIdr = calibrated
        c.wageCapWeeklyIdr = calibrated
        if (activeBill > 0 && c.budgetIdr < activeBill * 10) {
          c.budgetIdr = Math.round((activeBill * 10) / 100_000_000) * 100_000_000
        }
      }
    },

    syncKoreanClubBudgets() {
      const billByClub = new Map<string, number>()
      for (const p of this.players) {
        if (!p.clubId || p.isAcademy) continue
        billByClub.set(p.clubId, (billByClub.get(p.clubId) ?? 0) + p.wageWeeklyIdr)
      }
      for (const c of this.clubs) {
        if (!c.league.startsWith('kr_')) continue
        const activeBill = billByClub.get(c.id) ?? 0
        const mult =
          c.league === 'kr_k_league_1'
            ? c.reputation >= 78
              ? 1.28
              : c.reputation >= 75
                ? 1.18
                : 1.10
            : c.league === 'kr_k_league_2'
              ? 1.15
              : 1.10
        const minFloor = c.league === 'kr_k_league_1' ? 40_000_000 : c.league === 'kr_k_league_2' ? 20_000_000 : 10_000_000
        const calibrated = Math.max(minFloor, Math.round((activeBill * mult) / 1_000_000) * 1_000_000)
        c.wageBudgetWeeklyIdr = calibrated
        c.wageCapWeeklyIdr = calibrated
        if (activeBill > 0 && c.budgetIdr < activeBill * 10) {
          c.budgetIdr = Math.round((activeBill * 10) / 100_000_000) * 100_000_000
        }
      }
    },

    syncEuropeanClubBudgets() {
      const billByClub = new Map<string, number>()
      for (const p of this.players) {
        if (!p.clubId || p.isAcademy) continue
        billByClub.set(p.clubId, (billByClub.get(p.clubId) ?? 0) + p.wageWeeklyIdr)
      }
      for (const c of this.clubs) {
        if (!isEuropeanLeague(c.league)) continue
        const activeBill = billByClub.get(c.id) ?? 0
        const mult = c.reputation >= 80 ? 1.28 : c.reputation >= 70 ? 1.18 : 1.10
        const minFloor = c.reputation >= 78 ? 100_000_000 : c.reputation >= 66 ? 35_000_000 : 12_000_000
        const calibrated = Math.max(minFloor, Math.round((activeBill * mult) / 1_000_000) * 1_000_000)
        c.wageBudgetWeeklyIdr = calibrated
        c.wageCapWeeklyIdr = calibrated
        if (activeBill > 0 && c.budgetIdr < activeBill * 10) {
          c.budgetIdr = Math.round((activeBill * 10) / 100_000_000) * 100_000_000
        }
      }
    },

    renewPlayerContract(
      playerId: string,
      params: { contractYears: number; newWageWeeklyIdr: number }
    ): { ok: boolean; message: string } {
      const p = this.players.find((pl) => pl.id === playerId && pl.clubId === this.manager.clubId)
      if (!p) return { ok: false, message: 'Pemain tidak ditemukan di skuad.' }
      const wageDelta = params.newWageWeeklyIdr - p.wageWeeklyIdr
      if (wageDelta > 0 && this.userRemainingWageWeeklyIdr < wageDelta) {
        return {
          ok: false,
          message: `Sisa budget gaji mingguan (${formatMoney(this.userRemainingWageWeeklyIdr, this.currency)}/mgg) tidak mencukupi untuk kenaikan gaji sebesar ${formatMoney(wageDelta, this.currency)}/mgg.`,
        }
      }
      const newEndYear = this.seasonYear + 1 + params.contractYears
      p.contractEndYear = Math.max(p.contractEndYear + 1, newEndYear)
      p.wageWeeklyIdr = params.newWageWeeklyIdr
      p.morale = Math.min(100, p.morale + 6)
      this.pushInbox(
        `Kontrak Diperpanjang: ${p.name}`,
        `${p.name} resmi memperpanjang kontrak hingga ${p.contractEndYear}-06-30 dengan gaji baru.`,
        'transfer'
      )
      this.saveGame()
      return { ok: true, message: `Kontrak ${p.name} diperpanjang hingga ${p.contractEndYear}!` }
    },

    recordPlayerTransferInterest(playerId: string, record: InterestedClubRecord) {
      if (!this.interestedClubsByPlayerId) this.interestedClubsByPlayerId = {}
      const list = this.interestedClubsByPlayerId[playerId] ?? (this.interestedClubsByPlayerId[playerId] = [])
      const idx = list.findIndex((r) => r.clubId === record.clubId && r.windowId === record.windowId)
      if (idx >= 0) {
        list[idx] = record
      } else {
        list.unshift(record)
        if (list.length > 24) list.pop()
      }
    },

    recordPlayerTransferOffer(playerId: string, entry: TransferOfferHistoryEntry) {
      if (!this.transferOfferHistoryByPlayerId) this.transferOfferHistoryByPlayerId = {}
      const list = this.transferOfferHistoryByPlayerId[playerId] ?? (this.transferOfferHistoryByPlayerId[playerId] = [])
      list.unshift(entry)
      if (list.length > 40) list.pop()
    },

    processAITransferWindowActivity() {
      const aiClubs = this.clubs.filter((c) => c.id !== this.manager.clubId)
      if (aiClubs.length === 0) return
      const clubById = this.clubMap
      const windowId = this.currentTransferWindowId
      const squadCountByClub = new Map<string, number>()
      const foreignCountByClub = new Map<string, number>()
      const posCountByClub = new Map<string, Record<string, number>>()
      const academyByClub = new Map<string, Player[]>()
      const nonAcademyPlayers: Player[] = []
      const playersByClub = new Map<string, Player[]>()
      const perfScoreById = new Map<string, { score: number; reason: string }>()

      for (const p of this.players) {
        if (p.isAcademy) {
          if (p.clubId) {
            let list = academyByClub.get(p.clubId)
            if (!list) {
              list = []
              academyByClub.set(p.clubId, list)
            }
            list.push(p)
          }
          continue
        }
        nonAcademyPlayers.push(p)
        if (p.clubId) {
          let cList = playersByClub.get(p.clubId)
          if (!cList) {
            cList = []
            playersByClub.set(p.clubId, cList)
          }
          cList.push(p)
          squadCountByClub.set(p.clubId, (squadCountByClub.get(p.clubId) ?? 0) + 1)
          let pMap = posCountByClub.get(p.clubId)
          if (!pMap) {
            pMap = {}
            posCountByClub.set(p.clubId, pMap)
          }
          pMap[p.position] = (pMap[p.position] ?? 0) + 1
          const c = clubById[p.clubId]
          if (c && isForeignPlayer(p, c.league)) {
            foreignCountByClub.set(p.clubId, (foreignCountByClub.get(p.clubId) ?? 0) + 1)
          }
        }

        // Compute AI scouting priority score from previous season & current form/potential
        const lastSeason = p.careerHistory?.length ? p.careerHistory[p.careerHistory.length - 1] : undefined
        let score = 1
        let reason = 'Kebutuhan posisi'
        if (lastSeason && lastSeason.apps >= 10) {
          if (lastSeason.avgRating >= 7.25) {
            score += 4
            reason = `Tampil impresif musim lalu (Avg ${lastSeason.avgRating.toFixed(2)})`
          } else if (lastSeason.avgRating >= 6.95) {
            score += 2
            reason = 'Performa konsisten musim lalu'
          }
          if (p.position !== 'GK' && lastSeason.goalsOrConceded >= 10) {
            score += 3
            reason = `Tajam musim lalu (${lastSeason.goalsOrConceded} gol)`
          } else if (lastSeason.assists >= 6) {
            score += 2
            reason = `Kreatif musim lalu (${lastSeason.assists} asis)`
          } else if (p.position === 'GK' && (lastSeason.cleanSheets ?? 0) >= 8) {
            score += 3
            reason = `Solid di bawah mistar (${lastSeason.cleanSheets} nirbobol)`
          }
        } else if (p.stats.appearances >= 6 && p.stats.ratingSum / p.stats.appearances >= 7.15) {
          score += 2.5
          reason = 'Performa menonjol musim ini'
        }
        if (p.age <= 23 && p.potential - p.overall >= 5) {
          score += 2
          if (reason === 'Kebutuhan posisi') reason = 'Prospek muda potensial'
        }
        if (p.isTransferListed || p.isLoanListed) {
          score += 1.5
        }
        perfScoreById.set(p.id, { score, reason })
      }

      const summaries: string[] = []
      const windowOpenByLeague = new Map<string, boolean>()
      const getLeagueOpen = (lg: Club['league']): boolean => {
        let open = windowOpenByLeague.get(lg)
        if (open === undefined) {
          open = getLeagueTransferWindowStatus(lg, this.currentDate, this.seasonYear).isOpen
          windowOpenByLeague.set(lg, open)
        }
        return open
      }

      // 0. Periodic AI Listing: Transfer List & Loan List across open-window clubs (2-4 per club)
      const openAiClubs = aiClubs.filter((c) => getLeagueOpen(c.league))
      const listingSampleCount = Math.min(openAiClubs.length, 60)
      for (let i = 0; i < listingSampleCount; i++) {
        const lc = openAiClubs[Math.floor(Math.random() * openAiClubs.length)]!
        const cPlayers = playersByClub.get(lc.id)
        if (!cPlayers || cPlayers.length <= 18) continue
        const avgOvr = cPlayers.reduce((s, pl) => s + pl.overall, 0) / cPlayers.length
        const posMap = posCountByClub.get(lc.id) ?? {}
        let loanListedCount = 0
        let transferListedCount = 0
        for (const pl of cPlayers) {
          if (pl.isStarter && (pl.isTransferListed || pl.isLoanListed)) {
            pl.isTransferListed = false
            pl.isLoanListed = false
            continue
          }
          if (pl.isLoanListed) loanListedCount += 1
          if (pl.isTransferListed) transferListedCount += 1
        }
        const targetLoanMax = cPlayers.length >= 23 ? 4 : 2
        const targetTransferMax = cPlayers.length >= 23 ? 4 : 2
        for (const pl of cPlayers) {
          if (pl.contractStatus === 'on_loan' || pl.isStarter || pl.isTransferListed || pl.isLoanListed) continue
          if (pl.position === 'GK' && (posMap['GK'] ?? 0) <= 2) continue
          if (loanListedCount >= targetLoanMax && transferListedCount >= targetTransferMax) break

          const isLoanCandidate =
            pl.age <= 23 &&
            (pl.lastPermanentTransferWindowId === windowId || pl.potential >= avgOvr || Math.random() < 0.65)
          const isTransferCandidate =
            pl.age >= 29 ||
            pl.overall <= avgOvr - 3 ||
            pl.contractEndYear <= this.seasonYear + 1 ||
            (posMap[pl.position] ?? 0) > (pl.position === 'GK' ? 2 : 4)

          if (isLoanCandidate && loanListedCount < targetLoanMax && Math.random() < 0.65) {
            pl.isLoanListed = true
            loanListedCount += 1
          } else if (isTransferCandidate && transferListedCount < targetTransferMax && Math.random() < 0.58) {
            pl.isTransferListed = true
            transferListedCount += 1
          }
        }
      }

      // Pre-build compact hot target pool & indexed loan/free-agent pools once (O(N))
      const currentDayMs = Date.parse(this.currentDate) || 0
      const minRecentSeason = this.seasonYear - 2
      const transferredPlayerIdsThisWindow = new Set<string>()
      const isPlayerInPermCooldown = (p: Player): boolean => {
        if (!p.clubId) return false
        let lastPermDate = p.lastPermanentTransferDate ?? ''
        if (!lastPermDate && p.transferHistory && p.transferHistory.length > 0) {
          for (const tr of p.transferHistory) {
            if (tr.transferType === 'loan' || tr.transferType === 'loan_return') continue
            if (!tr.toClubId || tr.fromClubId === tr.toClubId) continue
            if (tr.date) {
              lastPermDate = tr.date
              break
            }
          }
        }
        const daysSince =
          lastPermDate && currentDayMs > 0
            ? Math.floor((currentDayMs - (Date.parse(lastPermDate) || 0)) / 86_400_000)
            : 9999
        return daysSince >= 0 && daysSince < 300
      }
      const markPermanentTransferComplete = (p: Player) => {
        p.lastPermanentTransferWindowId = windowId
        p.lastPermanentTransferDate = this.currentDate
        const prevCount =
          p.permanentTransferCountInSeason?.season === this.seasonLabel
            ? p.permanentTransferCountInSeason.count
            : 0
        p.permanentTransferCountInSeason = { season: this.seasonLabel, count: prevCount + 1 }
        transferredPlayerIdsThisWindow.add(p.id)
      }
      const hotPool: Array<{
        p: Player
        score: number
        reason: string
        isCrossLeagueEligible: boolean
        inCooldown: boolean
      }> = []
      const loanListedByPos = new Map<string, Player[]>()
      const loanPoolByPos = new Map<string, Player[]>()
      const allLoanListed: Player[] = []
      const allLoanPool: Player[] = []
      const freeAgentsSorted: Player[] = []
      const freeAgentsByPos = new Map<string, Player[]>()
      for (const p of nonAcademyPlayers) {
        if (p.lastPermanentTransferWindowId === windowId) {
          transferredPlayerIdsThisWindow.add(p.id)
        }
        if (p.clubId === this.manager.clubId) continue
        if (p.clubId === null) {
          freeAgentsSorted.push(p)
        }
        if (
          p.clubId &&
          p.contractStatus !== 'on_loan' &&
          !p.isU21Team &&
          !p.isU20Team &&
          !p.isU19Team &&
          !p.isU18Team &&
          !p.isBTeam &&
          (p.isLoanListed || (!p.isStarter && p.age <= 23) || (p.lastPermanentTransferWindowId === windowId && !p.isStarter))
        ) {
          allLoanPool.push(p)
          let lp = loanPoolByPos.get(p.position)
          if (!lp) {
            lp = []
            loanPoolByPos.set(p.position, lp)
          }
          lp.push(p)
          if (p.isLoanListed) {
            allLoanListed.push(p)
            let llp = loanListedByPos.get(p.position)
            if (!llp) {
              llp = []
              loanListedByPos.set(p.position, llp)
            }
            llp.push(p)
          }
        }
        const perf = perfScoreById.get(p.id) ?? { score: 1, reason: 'Kebutuhan posisi' }
        const expiring = Boolean(p.clubId && p.contractEndYear <= this.seasonYear + 1)
        const reserveOrListed = Boolean(p.isTransferListed || p.isLoanListed || (!p.isStarter && p.clubId))
        const boost = (expiring ? 1.5 : 0) + (reserveOrListed ? 1.2 : 0)

        // Compute recent permanent moves (last 2 seasons) & cross-window cooldown (< 300 days) once per player
        let recentPermMoves = 0
        let lastPermDate = p.lastPermanentTransferDate ?? ''
        if (p.transferHistory && p.transferHistory.length > 0) {
          for (const tr of p.transferHistory) {
            if (tr.transferType === 'loan' || tr.transferType === 'loan_return') continue
            if (!tr.toClubId || tr.fromClubId === tr.toClubId) continue
            const trYear = Number((tr.season ?? '').split('/')[0]) || 0
            if (trYear >= minRecentSeason) recentPermMoves += 1
            if (!lastPermDate && tr.date) lastPermDate = tr.date
          }
        }
        const daysSinceLastPerm =
          lastPermDate && currentDayMs > 0
            ? Math.floor((currentDayMs - (Date.parse(lastPermDate) || 0)) / 86_400_000)
            : 9999
        const inCooldown = Boolean(p.clubId && daysSinceLastPerm >= 0 && daysSinceLastPerm < 300)
        const nomadMult = recentPermMoves >= 2 ? 0.12 : recentPermMoves === 1 ? 0.72 : 1.25

        const totalScore = (perf.score + boost) * nomadMult
        if (totalScore >= 1.6 || p.clubId === null || Math.random() < 0.12) {
          hotPool.push({
            p,
            score: totalScore,
            reason: expiring && perf.reason === 'Kebutuhan posisi' ? 'Sisa kontrak menipis' : perf.reason,
            isCrossLeagueEligible: p.overall >= 68 || p.age <= 22,
            inCooldown,
          })
        }
      }
      freeAgentsSorted.sort((a, b) => b.overall - a.overall)
      for (const fa of freeAgentsSorted) {
        let fList = freeAgentsByPos.get(fa.position)
        if (!fList) {
          fList = []
          freeAgentsByPos.set(fa.position, fList)
        }
        fList.push(fa)
      }
      // Shuffle hotPool once per cycle to prevent early-array player monopoly
      for (let i = hotPool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[hotPool[i], hotPool[j]] = [hotPool[j]!, hotPool[i]!]
      }
      const searchPool = hotPool.length >= 40 ? hotPool : nonAcademyPlayers.slice(0, 200).map((p) => ({
        p,
        score: (perfScoreById.get(p.id) ?? { score: 1 }).score,
        reason: (perfScoreById.get(p.id) ?? { reason: 'Kebutuhan posisi' }).reason,
        isCrossLeagueEligible: true,
        inCooldown: false,
      }))

      // Helper to execute an AI-to-AI loan deal
      const tryExecuteAiLoan = (buyer: Club): boolean => {
        if (allLoanPool.length === 0) return false
        const buyerReg = getLeagueRegulation(buyer.league)
        const buyerSquadCount = squadCountByClub.get(buyer.id) ?? 0
        if (buyerSquadCount >= buyerReg.maxSquadSize) return false
        const buyerForeignCount = foreignCountByClub.get(buyer.id) ?? 0
        const allowForeign = buyerForeignCount < buyerReg.maxForeignSquad
        const buyerPosMap = posCountByClub.get(buyer.id) ?? {}
        const minOvr = buyer.reputation - 18
        const maxOvr = buyer.reputation + 10

        // Find weakest/needed position for this club
        const neededPositions = (['GK', 'CB', 'LB', 'RB', 'DM', 'CM', 'AM', 'LW', 'RW', 'ST'] as const).filter(
          (pos) => (buyerPosMap[pos] ?? 0) < (pos === 'GK' ? 2 : 3)
        )
        const preferredPos = neededPositions.length > 0 ? neededPositions[Math.floor(Math.random() * neededPositions.length)]! : null

        const candidatePool =
          preferredPos && (loanListedByPos.get(preferredPos)?.length ?? 0) > 0
            ? loanListedByPos.get(preferredPos)!
            : allLoanListed.length > 0 && Math.random() < 0.7
              ? allLoanListed
              : preferredPos && (loanPoolByPos.get(preferredPos)?.length ?? 0) > 0
                ? loanPoolByPos.get(preferredPos)!
                : allLoanPool

        let loanTarget: Player | null = null
        for (let attempt = 0; attempt < 25; attempt++) {
          const cand = candidatePool[Math.floor(Math.random() * candidatePool.length)]!
          if (
            cand.clubId &&
            cand.clubId !== buyer.id &&
            cand.clubId !== this.manager.clubId &&
            cand.contractStatus !== 'on_loan' &&
            cand.overall >= minOvr &&
            cand.overall <= maxOvr &&
            (allowForeign || !isForeignPlayer(cand, buyer.league)) &&
            canTransferPlayerInWindow(cand, 'loan', windowId).ok &&
            (!buyerReg.oneClubPerSeason ||
              !cand.registeredClubThisSeason ||
              cand.registeredClubThisSeason.season !== this.seasonLabel ||
              cand.registeredClubThisSeason.clubId === buyer.id)
          ) {
            const sCount = squadCountByClub.get(cand.clubId) ?? 0
            if (sCount > 18) {
              loanTarget = cand
              break
            }
          }
        }
        if (!loanTarget || !loanTarget.clubId) return false
        const seller = clubById[loanTarget.clubId]
        if (!seller) return false

        const loanFee = loanTarget.isLoanListed
          ? 0
          : Math.min(buyer.budgetIdr * 0.12, Math.round((loanTarget.marketValueIdr * 0.05) / 10_000_000) * 10_000_000)
        const dur: LoanDuration = Math.random() < 0.45 ? 'half_season' : 'full_season'
        const endDate = this.computeLoanEndDate(dur)
        const note = dur === 'half_season' ? 'Pinjaman (Separuh Musim)' : 'Pinjaman (1 Musim)'
        const wageSplit = buyer.reputation < seller.reputation - 5 ? 50 : Math.random() < 0.6 ? 100 : 50

        buyer.budgetIdr = Math.max(0, buyer.budgetIdr - loanFee)
        seller.budgetIdr += loanFee
        squadCountByClub.set(seller.id, Math.max(0, (squadCountByClub.get(seller.id) ?? 0) - 1))
        squadCountByClub.set(buyer.id, buyerSquadCount + 1)
        if (isForeignPlayer(loanTarget, seller.league)) {
          foreignCountByClub.set(seller.id, Math.max(0, (foreignCountByClub.get(seller.id) ?? 0) - 1))
        }
        if (isForeignPlayer(loanTarget, buyer.league)) {
          foreignCountByClub.set(buyer.id, buyerForeignCount + 1)
        }

        loanTarget.contractStatus = 'on_loan'
        loanTarget.loanInfo = {
          originClubId: seller.id,
          originClubName: seller.name,
          destinationClubId: buyer.id,
          destinationClubName: buyer.name,
          startDate: this.currentDate,
          endDate,
          duration: dur,
          wageSplitPct: wageSplit,
          loanFeeIdr: loanFee,
        }
        loanTarget.lastLoanTransferWindowId = windowId
        if (!Array.isArray(loanTarget.transferHistory)) loanTarget.transferHistory = []
        loanTarget.transferHistory.unshift({
          id: `loan_ai_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          season: this.seasonLabel,
          date: this.currentDate,
          fromClubId: seller.id,
          fromClubName: `${seller.name} (${note})`,
          toClubId: buyer.id,
          toClubName: buyer.name,
          feeIdr: loanFee,
          transferType: 'loan',
        })
        this.recordGlobalTransfer(loanTarget, seller.id, seller.name, buyer.id, buyer.name, loanFee, 'loan_in', note)
        this.recordPlayerTransferInterest(loanTarget.id, {
          clubId: buyer.id,
          clubName: buyer.name,
          league: buyer.league,
          windowId,
          status: 'Minat Serius',
          reason: 'Peminjaman untuk jam terbang',
          lastUpdated: this.currentDate,
        })
        this.recordPlayerTransferOffer(loanTarget.id, {
          id: `off_loan_ai_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          playerId: loanTarget.id,
          windowId,
          date: this.currentDate,
          clubId: buyer.id,
          clubName: buyer.name,
          offerType: 'Pinjaman',
          feeIdr: loanFee,
          status: 'Diterima',
        })
        loanTarget.clubId = buyer.id
        loanTarget.isStarter = false
        loanTarget.isBench = false
        loanTarget.isTransferListed = false
        loanTarget.isLoanListed = false
        loanTarget.registeredClubThisSeason = { season: this.seasonLabel, clubId: buyer.id, clubName: buyer.name }
        summaries.push(`${loanTarget.name} ⇄ ${buyer.shortName} (Pinjam)`)
        return true
      }

      // 1A-FreeAgent: Priority Fast-Track for Free Agents (sorted by highest OVR, ignoring transferBudget >= marketValue)
      if (freeAgentsSorted.length > 0 && openAiClubs.length > 0) {
        const monthPart = Number(this.currentDate.slice(5, 7)) || 7
        const dayPart = Number(this.currentDate.slice(8, 10)) || 1
        const isLateWindow =
          (monthPart === 8 && dayPart >= 20) ||
          (monthPart === 9 && dayPart >= 18) ||
          (monthPart === 1 && dayPart >= 20)
        const eliteClubPool = openAiClubs.filter((c) => c.reputation >= (isLateWindow ? 68 : 73))
        const topFreePool = freeAgentsSorted.slice(0, isLateWindow ? 80 : 45)
        const faSignTarget = isLateWindow ? 18 : 10
        let faSigned = 0

        for (const fa of topFreePool) {
          if (faSigned >= faSignTarget) break
          if (fa.clubId !== null) continue
          if (transferredPlayerIdsThisWindow.has(fa.id)) continue
          if (!canTransferPlayerInWindow(fa, 'permanent', windowId).ok) continue

          // Star Free Agents (OVR >= 85) prioritize high-reputation Tier 1 clubs first
          const minClubRep =
            fa.overall >= 88 ? (isLateWindow ? 70 : 75) : fa.overall >= 80 ? (isLateWindow ? 64 : 69) : Math.max(40, fa.overall - 14)
          const candidateBuyers = fa.overall >= 82 && eliteClubPool.length > 0 ? eliteClubPool : openAiClubs
          let chosenBuyer: Club | null = null
          for (let attempt = 0; attempt < 22; attempt++) {
            const c = candidateBuyers[Math.floor(Math.random() * candidateBuyers.length)]!
            if (c.reputation < minClubRep) continue
            const cReg = getLeagueRegulation(c.league)
            const cCount = squadCountByClub.get(c.id) ?? 0
            if (cCount >= cReg.maxSquadSize) continue
            const cForeign = foreignCountByClub.get(c.id) ?? 0
            if (isForeignPlayer(fa, c.league) && cForeign >= cReg.maxForeignSquad) continue
            if (
              cReg.oneClubPerSeason &&
              fa.registeredClubThisSeason &&
              fa.registeredClubThisSeason.season === this.seasonLabel &&
              fa.registeredClubThisSeason.clubId !== c.id
            ) {
              continue
            }
            const wageDemand = calculateWeeklyWageFromMarketValue(fa.marketValueIdr, {
              age: fa.age,
              clubReputation: c.reputation,
              isFreeAgentLateWindow: isLateWindow,
              withJitter: false,
            })
            const cWageCap = c.wageCapWeeklyIdr ?? c.wageBudgetWeeklyIdr
            if (cWageCap > 0 && wageDemand > cWageCap * 0.45 && !isLateWindow) continue
            chosenBuyer = c
            break
          }
          if (!chosenBuyer) continue

          const bCount = squadCountByClub.get(chosenBuyer.id) ?? 0
          const bForeign = foreignCountByClub.get(chosenBuyer.id) ?? 0
          squadCountByClub.set(chosenBuyer.id, bCount + 1)
          if (isForeignPlayer(fa, chosenBuyer.league)) {
            foreignCountByClub.set(chosenBuyer.id, bForeign + 1)
          }
          fa.wageWeeklyIdr = calculateWeeklyWageFromMarketValue(fa.marketValueIdr, {
            age: fa.age,
            clubReputation: chosenBuyer.reputation,
            isFreeAgentLateWindow: isLateWindow,
          })
          if (!Array.isArray(fa.transferHistory)) fa.transferHistory = []
          fa.transferHistory.unshift({
            id: `trf_fa_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
            season: this.seasonLabel,
            date: this.currentDate,
            fromClubId: null,
            fromClubName: 'Free Agent',
            toClubId: chosenBuyer.id,
            toClubName: chosenBuyer.name,
            feeIdr: 0,
            transferType: 'permanent',
          })
          this.recordGlobalTransfer(fa, null, 'Free Agent', chosenBuyer.id, chosenBuyer.name, 0, 'free')
          this.recordPlayerTransferInterest(fa.id, {
            clubId: chosenBuyer.id,
            clubName: chosenBuyer.name,
            league: chosenBuyer.league,
            windowId,
            status: 'Minat Serius',
            reason: fa.overall >= 85 ? 'Pemain bintang berstatus Free Agent' : 'Rekrutan Free Agent gratis',
            lastUpdated: this.currentDate,
          })
          this.recordPlayerTransferOffer(fa.id, {
            id: `off_fa_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            playerId: fa.id,
            windowId,
            date: this.currentDate,
            clubId: chosenBuyer.id,
            clubName: chosenBuyer.name,
            offerType: 'Transfer',
            feeIdr: 0,
            status: 'Diterima',
          })
          fa.clubId = chosenBuyer.id
          fa.contractStatus = 'permanent'
          markPermanentTransferComplete(fa)
          fa.isU21Team = false
          fa.isU20Team = false
          fa.isU19Team = false
          fa.isU18Team = false
          fa.contractType = 'pro'
          fa.isStarter = false
          fa.isBench = false
          fa.isTransferListed = false
          fa.isLoanListed = false
          fa.registeredClubThisSeason = { season: this.seasonLabel, clubId: chosenBuyer.id, clubName: chosenBuyer.name }
          fa.contractEndYear = this.seasonYear + 2
          summaries.push(`${fa.name} → ${chosenBuyer.shortName} (Free)`)
          faSigned += 1
        }
      }

      // 1A-Emergency: Priority replenishment for under-strength AI clubs (< 20 players)
      const monthPartEmerg = Number(this.currentDate.slice(5, 7)) || 7
      const dayPartEmerg = Number(this.currentDate.slice(8, 10)) || 1
      const isLateEmergWindow =
        (monthPartEmerg === 8 && dayPartEmerg >= 20) ||
        (monthPartEmerg === 9 && dayPartEmerg >= 18) ||
        (monthPartEmerg === 1 && dayPartEmerg >= 20)
      const under20Clubs = openAiClubs
        .filter((c) => (squadCountByClub.get(c.id) ?? 0) < 20)
        .sort((a, b) => (squadCountByClub.get(a.id) ?? 0) - (squadCountByClub.get(b.id) ?? 0))
        .slice(0, isLateEmergWindow ? 65 : 35)

      if (under20Clubs.length > 0) {
        const uncontractedDevPool = nonAcademyPlayers.filter(
          (p) =>
            p.clubId !== null &&
            p.clubId !== this.manager.clubId &&
            (p.isU21Team || p.isU20Team || p.isU19Team || p.isU18Team || p.isBTeam) &&
            p.contractType !== 'pro'
        )
        let faSearchCursor = 0
        for (const emergClub of under20Clubs) {
          let curCount = squadCountByClub.get(emergClub.id) ?? 0
          const cReg = getLeagueRegulation(emergClub.league)
          const cPosMap = posCountByClub.get(emergClub.id) ?? {}
          const maxSignNow = curCount < 16 ? (isLateEmergWindow ? 4 : 3) : isLateEmergWindow ? 2 : 1
          let addedNow = 0

          // Step 1: Free Agents (budget-friendly, Rp 0 fee)
          const minEmergOvr = Math.max(38, emergClub.reputation - 22)
          const maxEmergOvr = Math.min(99, emergClub.reputation + 8)
          const needGk = (cPosMap['GK'] ?? 0) < 2
          const faTargetList = needGk ? (freeAgentsByPos.get('GK') ?? freeAgentsSorted) : freeAgentsSorted
          for (let fi = 0; fi < faTargetList.length && addedNow < maxSignNow && curCount < 20; fi++) {
            const idx = needGk ? fi : (faSearchCursor + fi) % faTargetList.length
            const fa = faTargetList[idx]!
            if (fa.clubId !== null) continue
            if (fa.overall < minEmergOvr || fa.overall > maxEmergOvr) continue
            if (!canTransferPlayerInWindow(fa, 'permanent', windowId).ok) continue
            const cForeign = foreignCountByClub.get(emergClub.id) ?? 0
            if (isForeignPlayer(fa, emergClub.league) && cForeign >= cReg.maxForeignSquad) continue
            if (
              cReg.oneClubPerSeason &&
              fa.registeredClubThisSeason &&
              fa.registeredClubThisSeason.season === this.seasonLabel &&
              fa.registeredClubThisSeason.clubId !== emergClub.id
            ) {
              continue
            }
            const emergWageCap = emergClub.wageCapWeeklyIdr ?? emergClub.wageBudgetWeeklyIdr
            if (
              emergWageCap > 0 &&
              fa.wageWeeklyIdr > emergWageCap * (isLateEmergWindow ? 0.65 : 0.45)
            ) {
              continue
            }

            if (!Array.isArray(fa.transferHistory)) fa.transferHistory = []
            fa.transferHistory.unshift({
              id: `trf_emg_fa_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
              season: this.seasonLabel,
              date: this.currentDate,
              fromClubId: null,
              fromClubName: 'Free Agent',
              toClubId: emergClub.id,
              toClubName: emergClub.name,
              feeIdr: 0,
              transferType: 'permanent',
            })
            this.recordGlobalTransfer(fa, null, 'Free Agent', emergClub.id, emergClub.name, 0, 'free')
            fa.clubId = emergClub.id
            fa.contractStatus = 'permanent'
            markPermanentTransferComplete(fa)
            fa.isU21Team = false
            fa.isU20Team = false
            fa.isU19Team = false
            fa.isU18Team = false
            fa.contractType = 'pro'
            fa.isStarter = false
            fa.isBench = false
            fa.isTransferListed = false
            fa.isLoanListed = false
            fa.registeredClubThisSeason = { season: this.seasonLabel, clubId: emergClub.id, clubName: emergClub.name }
            fa.contractEndYear = this.seasonYear + 2
            curCount += 1
            addedNow += 1
            squadCountByClub.set(emergClub.id, curCount)
            cPosMap[fa.position] = (cPosMap[fa.position] ?? 0) + 1
            if (isForeignPlayer(fa, emergClub.league)) {
              foreignCountByClub.set(emergClub.id, cForeign + 1)
            }
            summaries.push(`${fa.name} → ${emergClub.shortName} (Darurat/Free)`)
          }
          faSearchCursor = (faSearchCursor + 17) % Math.max(1, freeAgentsSorted.length)

          // Step 2: Internal Academy promotion or uncontracted Development prospect
          while (addedNow < maxSignNow && curCount < 20) {
            const ownAcad = academyByClub.get(emergClub.id)?.shift()
            if (ownAcad) {
              ownAcad.isAcademy = false
              ownAcad.contractType = 'pro'
              ownAcad.contractEndYear = this.seasonYear + 3
              ownAcad.squadStatus = 'Talenta Muda'
              if (!Array.isArray(ownAcad.transferHistory)) ownAcad.transferHistory = []
              ownAcad.transferHistory.unshift({
                id: `trf_emg_acad_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
                season: this.seasonLabel,
                date: this.currentDate,
                fromClubId: emergClub.id,
                fromClubName: `${emergClub.name} Akademi`,
                toClubId: emergClub.id,
                toClubName: emergClub.name,
                feeIdr: 0,
              })
              this.recordGlobalTransfer(ownAcad, null, `${emergClub.name} Akademi`, emergClub.id, emergClub.name, 0, 'academy')
              curCount += 1
              addedNow += 1
              squadCountByClub.set(emergClub.id, curCount)
              continue
            }
            const devCand = uncontractedDevPool.find(
              (dp) =>
                dp.clubId !== null &&
                dp.clubId !== emergClub.id &&
                dp.contractType !== 'pro' &&
                !transferredPlayerIdsThisWindow.has(dp.id) &&
                canTransferPlayerInWindow(dp, 'permanent', windowId).ok &&
                (!isForeignPlayer(dp, emergClub.league) || (foreignCountByClub.get(emergClub.id) ?? 0) < cReg.maxForeignSquad)
            )
            if (!devCand) break
            if (transferredPlayerIdsThisWindow.has(devCand.id) || !canTransferPlayerInWindow(devCand, 'permanent', windowId).ok) break
            const prevDevClubName = devCand.clubId ? (clubById[devCand.clubId]?.name ?? 'Akademi') : 'Akademi'
            if (!Array.isArray(devCand.transferHistory)) devCand.transferHistory = []
            devCand.transferHistory.unshift({
              id: `trf_emg_dev_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
              season: this.seasonLabel,
              date: this.currentDate,
              fromClubId: devCand.clubId,
              fromClubName: prevDevClubName,
              toClubId: emergClub.id,
              toClubName: emergClub.name,
              feeIdr: 0,
              transferType: 'permanent',
            })
            this.recordGlobalTransfer(devCand, devCand.clubId, prevDevClubName, emergClub.id, emergClub.name, 0, 'free')
            devCand.clubId = emergClub.id
            devCand.contractStatus = 'permanent'
            devCand.contractType = 'pro'
            markPermanentTransferComplete(devCand)
            devCand.isU21Team = false
            devCand.isU20Team = false
            devCand.isU19Team = false
            devCand.isU18Team = false
            devCand.isBTeam = false
            devCand.isTransferListed = false
            devCand.isLoanListed = false
            devCand.contractEndYear = this.seasonYear + 2
            curCount += 1
            addedNow += 1
            squadCountByClub.set(emergClub.id, curCount)
          }

          // Step 3: Affordable Loan if still below 20
          if (curCount < 20 && addedNow < maxSignNow) {
            tryExecuteAiLoan(emergClub)
          }
        }
      }

      // 1A. Dedicated AI Loan Pass (25%-40% of total deals across open leagues)
      const loanBorrowers: Club[] = []
      const allPrefixes = ['en_', 'de_', 'es_', 'it_', 'br_', 'jp_', 'sa_', 'ma_', 'ar_']
      for (const prefix of allPrefixes) {
        const group = openAiClubs.filter((c) => c.league.startsWith(prefix))
        const picks = prefix === 'en_' || prefix === 'de_' ? 2 : 1
        for (let k = 0; k < picks && group.length > 0; k++) {
          loanBorrowers.push(group[Math.floor(Math.random() * group.length)]!)
        }
      }
      for (let k = 0; k < 4 && openAiClubs.length > 0; k++) {
        loanBorrowers.push(openAiClubs[Math.floor(Math.random() * openAiClubs.length)]!)
      }
      for (const borrower of loanBorrowers) {
        tryExecuteAiLoan(borrower)
      }

      // 1B. AI Club-to-Club / Free Agent permanent signings across all open leagues
      const priorityClubs: Club[] = []
      const bigPrefixes = ['en_', 'de_', 'es_', 'it_', 'br_', 'jp_', 'sa_', 'ma_', 'ar_']
      for (const prefix of bigPrefixes) {
        const group = openAiClubs.filter((c) => c.league.startsWith(prefix))
        const picks = prefix === 'en_' || prefix === 'de_' ? 4 : 2
        for (let k = 0; k < picks && group.length > 0; k++) {
          priorityClubs.push(group[Math.floor(Math.random() * group.length)]!)
        }
      }
      const extraCount = Math.floor(Math.random() * 6) + 8
      for (let k = 0; k < extraCount; k++) {
        priorityClubs.push(aiClubs[Math.floor(Math.random() * aiClubs.length)]!)
      }

      for (const buyer of priorityClubs) {
        const buyerWindowOpen = getLeagueOpen(buyer.league)
        const buyerReg = getLeagueRegulation(buyer.league)
        const buyerSquadCount = squadCountByClub.get(buyer.id) ?? 0
        if (buyerSquadCount >= buyerReg.maxSquadSize) continue
        const buyerForeignCount = foreignCountByClub.get(buyer.id) ?? 0
        const allowForeign = buyerForeignCount < buyerReg.maxForeignSquad
        const buyerPosMap = posCountByClub.get(buyer.id) ?? {}
        const maxPrice = buyer.budgetIdr * 0.65
        const minOvr = buyer.reputation - 15
        const maxOvr = buyer.reputation + 10
        const weightedCandidates: Array<{ p: Player; weight: number; reason: string }> = []
        let totalWeight = 0
        const poolLen = searchPool.length
        const startOffset = poolLen > 0 ? Math.floor(Math.random() * poolLen) : 0
        for (let si = 0; si < poolLen; si++) {
          const item = searchPool[(startOffset + si) % poolLen]!
          const p = item.p
          const sellerRep = p.clubId ? (clubById[p.clubId]?.reputation ?? 60) : 50
          const cooldownBypass =
            !item.inCooldown ||
            p.clubId === null ||
            Boolean(p.isTransferListed || p.isLoanListed) ||
            buyerSquadCount < 16 ||
            (buyer.reputation >= sellerRep + 10 && Math.random() < 0.04)
          if (!cooldownBypass) continue
          if (
            p.clubId !== buyer.id &&
            p.clubId !== this.manager.clubId &&
            (p.clubId === null || buyerWindowOpen) &&
            (p.clubId === null || p.marketValueIdr <= maxPrice) &&
            p.overall >= minOvr &&
            (p.clubId === null || p.overall <= maxOvr) &&
            (allowForeign || !isForeignPlayer(p, buyer.league)) &&
            !transferredPlayerIdsThisWindow.has(p.id) &&
            canTransferPlayerInWindow(p, 'permanent', windowId).ok &&
            (!buyerReg.oneClubPerSeason ||
              !p.registeredClubThisSeason ||
              p.registeredClubThisSeason.season !== this.seasonLabel ||
              p.registeredClubThisSeason.clubId === buyer.id)
          ) {
            const posNeedBoost = (buyerPosMap[p.position] ?? 0) < (p.position === 'GK' ? 3 : 6) ? 1.6 : 1
            const affinityBoost = getClubScoutingAffinity(buyer, p, p.clubId ? clubById[p.clubId] : undefined)
            const w = item.score * posNeedBoost * affinityBoost
            weightedCandidates.push({ p, weight: w, reason: item.reason })
            totalWeight += w
            if (weightedCandidates.length >= 45) break
          }
        }
        if (weightedCandidates.length === 0) continue

        // Weighted pick favoring standout previous-season performers
        let roll = Math.random() * totalWeight
        let picked = weightedCandidates[0]!
        for (const wc of weightedCandidates) {
          roll -= wc.weight
          if (roll <= 0) {
            picked = wc
            break
          }
        }
        const target = picked.p
        if (transferredPlayerIdsThisWindow.has(target.id) || !canTransferPlayerInWindow(target, 'permanent', windowId).ok) continue
        const seller = target.clubId ? clubById[target.clubId] : undefined
        const freeDev = canSignWithoutClubNegotiation(target, seller)
        const offerFee = freeDev ? 0 : (target.clubId ? Math.round(target.marketValueIdr * (0.85 + Math.random() * 0.3)) : 0)

        // Record scouting interest on hot targets before resolving bid
        this.recordPlayerTransferInterest(target.id, {
          clubId: buyer.id,
          clubName: buyer.name,
          league: buyer.league,
          windowId,
          status: offerFee > 0 ? 'Sedang Menawar' : 'Minat Serius',
          reason: picked.reason,
          lastUpdated: this.currentDate,
        })

        // Chance that a club only scouts/bids and gets rejected (creates realistic market competition)
        const sellerCount = seller ? (squadCountByClub.get(seller.id) ?? 0) : 99
        const isRejectedBid =
          !freeDev &&
          target.clubId !== null &&
          (buyer.budgetIdr < offerFee || sellerCount <= 18 || (offerFee < target.marketValueIdr * 0.96 && Math.random() < 0.45))

        if (isRejectedBid) {
          this.recordPlayerTransferInterest(target.id, {
            clubId: buyer.id,
            clubName: buyer.name,
            league: buyer.league,
            windowId,
            status: 'Tawaran Ditolak',
            reason: picked.reason,
            lastUpdated: this.currentDate,
          })
          this.recordPlayerTransferOffer(target.id, {
            id: `off_ai_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            playerId: target.id,
            windowId,
            date: this.currentDate,
            clubId: buyer.id,
            clubName: buyer.name,
            offerType: 'Transfer',
            feeIdr: offerFee,
            status: 'Ditolak',
          })
          continue
        }

        if (buyer.budgetIdr < offerFee) continue
        if (seller && !freeDev) {
          if (sellerCount <= 18) continue
          if (target.position === 'GK' && (posCountByClub.get(seller.id)?.['GK'] ?? 0) <= 2) continue
          seller.budgetIdr += offerFee
        }

        this.recordPlayerTransferOffer(target.id, {
          id: `off_ai_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          playerId: target.id,
          windowId,
          date: this.currentDate,
          clubId: buyer.id,
          clubName: buyer.name,
          offerType: 'Transfer',
          feeIdr: offerFee,
          status: 'Diterima',
        })
        this.recordPlayerTransferInterest(target.id, {
          clubId: buyer.id,
          clubName: buyer.name,
          league: buyer.league,
          windowId,
          status: 'Minat Serius',
          reason: picked.reason,
          lastUpdated: this.currentDate,
        })

        // Also seed 1-2 competing scouting clubs on standout targets when window is open
        if (buyerWindowOpen && weightedCandidates.length > 3 && picked.weight >= 3) {
          const rivalBuyer = aiClubs[Math.floor(Math.random() * aiClubs.length)]
          if (rivalBuyer && rivalBuyer.id !== buyer.id && rivalBuyer.id !== target.clubId && rivalBuyer.budgetIdr >= target.marketValueIdr * 0.8) {
            this.recordPlayerTransferInterest(target.id, {
              clubId: rivalBuyer.id,
              clubName: rivalBuyer.name,
              league: rivalBuyer.league,
              windowId,
              status: 'Memantau',
              reason: picked.reason,
              lastUpdated: this.currentDate,
            })
          }
        }

        const fee = offerFee

        if (target.clubId) {
          squadCountByClub.set(target.clubId, Math.max(0, (squadCountByClub.get(target.clubId) ?? 0) - 1))
          if (seller && isForeignPlayer(target, seller.league)) {
            foreignCountByClub.set(target.clubId, Math.max(0, (foreignCountByClub.get(target.clubId) ?? 0) - 1))
          }
        }
        squadCountByClub.set(buyer.id, buyerSquadCount + 1)
        if (isForeignPlayer(target, buyer.league)) {
          foreignCountByClub.set(buyer.id, buyerForeignCount + 1)
        }

        buyer.budgetIdr -= fee
        if (!Array.isArray(target.transferHistory)) target.transferHistory = []
        target.transferHistory.unshift({
          id: `trf_ai_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          season: this.seasonLabel,
          date: this.currentDate,
          fromClubId: target.clubId,
          fromClubName: seller?.name ?? 'Free Agent',
          toClubId: buyer.id,
          toClubName: buyer.name,
          feeIdr: fee,
        })
        this.recordGlobalTransfer(
          target,
          target.clubId,
          seller?.name ?? 'Free Agent',
          buyer.id,
          buyer.name,
          fee,
          fee > 0 ? 'transfer' : 'free'
        )
        target.clubId = buyer.id
        markPermanentTransferComplete(target)
        target.wageWeeklyIdr = calculateWeeklyWageFromMarketValue(target.marketValueIdr, {
          age: target.age,
          clubReputation: buyer.reputation,
        })
        target.isU21Team = false
        target.isU20Team = false
        target.isU18Team = false
        target.contractType = 'pro'
        target.isStarter = false
        target.isBench = false
        target.isTransferListed = false
        target.isLoanListed = false
        target.registeredClubThisSeason = { season: this.seasonLabel, clubId: buyer.id, clubName: buyer.name }
        target.contractEndYear = this.seasonYear + 2
        summaries.push(`${target.name} → ${buyer.shortName}`)
      }

      if (Math.random() < 0.35) {
        const surplusPool = nonAcademyPlayers.filter(
          (p) =>
            p.clubId &&
            p.clubId !== this.manager.clubId &&
            p.contractStatus !== 'on_loan' &&
            !p.isStarter &&
            !p.isTransferListed &&
            !p.isLoanListed &&
            (squadCountByClub.get(p.clubId) ?? 0) > 18
        )
        const sp = surplusPool[Math.floor(Math.random() * surplusPool.length)]
        if (sp) {
          const asLoan = sp.age <= 23 && Math.random() < 0.55
          if (asLoan) sp.isLoanListed = true
          else sp.isTransferListed = true
          if (this.scrapbookPlayerIds.includes(sp.id) || this.playerScoutReports[sp.id]) {
            const cName = (sp.clubId ? clubById[sp.clubId]?.name : undefined) ?? 'Klub'
            this.pushInbox(
              `Update Pantauan: ${sp.name}`,
              `${sp.name} (${sp.position}) baru saja dimasukkan ke ${asLoan ? 'Daftar Pinjaman' : 'Daftar Jual'} oleh ${cName}.`,
              'transfer'
            )
          }
        }
      }

      // 1C. Global Youth Scouting for Big Clubs (regular leagues, dev leagues & youth NT -> placed into dev squad)
      const bigYouthBuyers = openAiClubs
        .filter((c) => c.reputation >= 74 && Boolean(this.getClubDevelopmentSquadMeta(c)))
        .sort(() => Math.random() - 0.5)
        .slice(0, 7)
      if (bigYouthBuyers.length > 0) {
        const globalYouthPool = nonAcademyPlayers
          .filter(
            (p) =>
              p.clubId !== this.manager.clubId &&
              p.age <= 21 &&
              p.potential >= 68 &&
              !transferredPlayerIdsThisWindow.has(p.id) &&
              canTransferPlayerInWindow(p, 'permanent', windowId).ok &&
              (!isPlayerInPermCooldown(p) || Boolean(p.isTransferListed))
          )
          .map((p) => {
            const intlYouthBoost =
              p.nationalCaps > 0 || (p.seasonBreakdown?.international?.apps ?? 0) > 0 ? 12 : 0
            return {
              p,
              yScore: (p.potential - 60) * 1.6 + (22 - p.age) * 1.5 + intlYouthBoost + Math.random() * 8,
            }
          })
          .sort((a, b) => b.yScore - a.yScore)
          .slice(0, 75)

        for (const buyer of bigYouthBuyers) {
          const devMeta = this.getClubDevelopmentSquadMeta(buyer)
          if (!devMeta) continue
          const devSquadCount = squadCountByClub.get(devMeta.teamId) ?? 0
          if (devSquadCount >= 28) continue
          const buyerReg = getLeagueRegulation(buyer.league)
          const buyerForeign = foreignCountByClub.get(buyer.id) ?? 0
          const maxYouthFee = buyer.budgetIdr * 0.35

          const pickItem = globalYouthPool.find(({ p }) => {
            if (p.clubId === buyer.id || p.clubId === devMeta.teamId) return false
            if (transferredPlayerIdsThisWindow.has(p.id)) return false
            if (!canTransferPlayerInWindow(p, 'permanent', windowId).ok) return false
            if (p.marketValueIdr > maxYouthFee) return false
            if (devMeta.maxAge !== null && p.age > devMeta.maxAge) return false
            if (isForeignPlayer(p, buyer.league) && buyerForeign >= buyerReg.maxForeignSquad) return false
            const aff = getClubScoutingAffinity(buyer, p, p.clubId ? clubById[p.clubId] : undefined)
            return aff >= 1.0 || p.potential >= 78
          })
          if (!pickItem) continue

          const yp = pickItem.p
          // Double-check before executing transaction
          if (transferredPlayerIdsThisWindow.has(yp.id) || !canTransferPlayerInWindow(yp, 'permanent', windowId).ok) {
            continue
          }
          const seller = yp.clubId ? clubById[yp.clubId] : undefined
          const fee = yp.clubId
            ? Math.max(
                250_000_000,
                Math.round((yp.marketValueIdr * (0.88 + Math.random() * 0.28)) / 50_000_000) * 50_000_000
              )
            : 0
          if (buyer.budgetIdr < fee) continue
          buyer.budgetIdr -= fee
          if (seller) seller.budgetIdr += fee

          const avgSeniorOvr = Math.max(60, buyer.reputation - 5)
          const goToDev = yp.overall < avgSeniorOvr - 4
          const destClubId = goToDev ? devMeta.teamId : buyer.id
          const destClubName = goToDev ? (clubById[destClubId]?.name ?? `${buyer.name} (${devMeta.label})`) : buyer.name
          const prevName = seller?.name ?? 'Free Agent'

          if (!Array.isArray(yp.transferHistory)) yp.transferHistory = []
          yp.transferHistory.unshift({
            id: `trf_youth_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
            season: this.seasonLabel,
            date: this.currentDate,
            fromClubId: yp.clubId,
            fromClubName: prevName,
            toClubId: destClubId,
            toClubName: destClubName,
            feeIdr: fee,
            transferType: 'permanent',
          })
          this.recordGlobalTransfer(yp, yp.clubId, prevName, destClubId, destClubName, fee, fee > 0 ? 'transfer' : 'free')
          yp.clubId = destClubId
          yp.contractStatus = 'permanent'
          yp.contractType = 'pro'
          yp.contractEndYear = this.seasonYear + 4
          yp.wageWeeklyIdr = calculateWeeklyWageFromMarketValue(yp.marketValueIdr, {
            age: yp.age,
            clubReputation: buyer.reputation,
          })
          markPermanentTransferComplete(yp)
          yp.isStarter = false
          yp.isBench = false
          yp.isTransferListed = false
          yp.isLoanListed = false
          yp.isU21Team = goToDev && devMeta.kind === 'u21'
          yp.isU20Team = goToDev && devMeta.kind === 'u20'
          yp.isU19Team = goToDev && devMeta.kind === 'u19'
          yp.isU18Team = goToDev && devMeta.kind === 'u18'
          yp.isBTeam = goToDev && devMeta.kind === 'b'
          yp.squadStatus = 'Talenta Muda'
          squadCountByClub.set(destClubId, (squadCountByClub.get(destClubId) ?? 0) + 1)
          summaries.push(`${yp.name} → ${buyer.shortName}${goToDev ? ` (${devMeta.label})` : ''}`)
        }
      }

      // 2. AI Academy promotion if space available
      const promoClub = aiClubs[Math.floor(Math.random() * aiClubs.length)]!
      const promoSquadCount = squadCountByClub.get(promoClub.id) ?? 0
      if (promoSquadCount < MAX_SQUAD_SIZE - 2) {
        const acadList = academyByClub.get(promoClub.id)
        const acad = acadList?.[0]
        if (acad) {
          acad.isAcademy = false
          acad.squadStatus = 'Talenta Muda'
          squadCountByClub.set(promoClub.id, promoSquadCount + 1)
          if (!Array.isArray(acad.transferHistory)) acad.transferHistory = []
          acad.transferHistory.unshift({
            id: `trf_acad_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
            season: this.seasonLabel,
            date: this.currentDate,
            fromClubId: promoClub.id,
            fromClubName: `${promoClub.name} Akademi`,
            toClubId: promoClub.id,
            toClubName: promoClub.name,
            feeIdr: 0,
          })
          this.recordGlobalTransfer(
            acad,
            null,
            `${promoClub.name} Akademi`,
            promoClub.id,
            promoClub.name,
            0,
            'academy'
          )
        }
      }

      // 3. AI Release aging/excess players to Free Agent
      const releaseClub = aiClubs.find((c) => (squadCountByClub.get(c.id) ?? 0) > 28)
      if (releaseClub) {
        const candidate = nonAcademyPlayers
          .filter((p) => p.clubId === releaseClub.id && !p.isStarter && p.age >= 29)
          .sort((a, b) => a.overall - b.overall)[0]
        if (candidate) {
          if (!Array.isArray(candidate.transferHistory)) candidate.transferHistory = []
          candidate.transferHistory.unshift({
            id: `trf_rel_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
            season: this.seasonLabel,
            date: this.currentDate,
            fromClubId: releaseClub.id,
            fromClubName: releaseClub.name,
            toClubId: null,
            toClubName: 'Free Agent',
            feeIdr: 0,
          })
          this.recordGlobalTransfer(
            candidate,
            releaseClub.id,
            releaseClub.name,
            null,
            'Free Agent',
            0,
            'released'
          )
          candidate.clubId = null
          candidate.isStarter = false
          candidate.isBench = false
          candidate.isTransferListed = false
          candidate.isLoanListed = false
        }
      }

      if (summaries.length > 0 && Math.random() < 0.45) {
        this.pushInbox(
          'Ticker Bursa Transfer Liga',
          `Aktivitas transfer klub AI: ${summaries.join(', ')}.`,
          'transfer'
        )
      }
    },

    maybeGenerateIncomingOffer() {
      const club = this.userClub
      if (!club || !this.isTransferWindowOpen) return
      const pendingCount = this.inbox.filter((m) => m.incomingOffer?.status === 'pending').length
      if (pendingCount >= 3 || Math.random() > 0.55) return

      const userPlayers = this.players.filter(
        (p) =>
          p.clubId === club.id &&
          !p.isAcademy &&
          p.contractStatus !== 'on_loan' &&
          !this.inbox.some((m) => m.incomingOffer?.status === 'pending' && m.incomingOffer.playerId === p.id)
      )
      if (userPlayers.length <= 17) return

      // Prefer loan-listed, transfer-listed, or high-performing players
      const loanListedPool = userPlayers.filter((p) => p.isLoanListed)
      const wantLoan = loanListedPool.length > 0 && Math.random() < 0.7
      const eligibleForPermanent = userPlayers.filter((p) =>
        canTransferPlayerInWindow(p, 'permanent', this.currentTransferWindowId).ok
      )
      const permPool = eligibleForPermanent.filter(
        (p) => p.isTransferListed || p.overall >= club.reputation || (p.stats.appearances >= 3 && p.stats.ratingSum / p.stats.appearances >= 6.9)
      )
      const pool = wantLoan
        ? loanListedPool
        : permPool.length > 0
          ? permPool
          : eligibleForPermanent
      if (pool.length === 0) return
      const target = pool[Math.floor(Math.random() * pool.length)]!

      const clubById = this.clubMap
      const squadCountByClub = new Map<string, number>()
      const foreignCountByClub = new Map<string, number>()
      for (const pl of this.players) {
        if (!pl.clubId || pl.isAcademy) continue
        squadCountByClub.set(pl.clubId, (squadCountByClub.get(pl.clubId) ?? 0) + 1)
        const c = clubById[pl.clubId]
        if (c && isForeignPlayer(pl, c.league)) {
          foreignCountByClub.set(pl.clubId, (foreignCountByClub.get(pl.clubId) ?? 0) + 1)
        }
      }

      const buyers = this.clubs.filter((c) => {
        if (c.id === club.id) return false
        const reg = getLeagueRegulation(c.league)
        if ((squadCountByClub.get(c.id) ?? 0) >= reg.maxSquadSize) return false
        if (isForeignPlayer(target, c.league)) {
          if ((foreignCountByClub.get(c.id) ?? 0) >= reg.maxForeignSquad) return false
        }
        if (
          reg.oneClubPerSeason &&
          target.registeredClubThisSeason?.season === this.seasonLabel &&
          target.registeredClubThisSeason.clubId !== c.id
        ) {
          return false
        }
        return wantLoan ? true : c.budgetIdr >= target.marketValueIdr * 0.9
      })
      if (buyers.length === 0) return

      const buyer = buyers[Math.floor(Math.random() * buyers.length)]!
      const offerFeeIdr = wantLoan
        ? Math.round((target.marketValueIdr * 0.08) / 10_000_000) * 10_000_000
        : Math.round((target.marketValueIdr * (0.9 + Math.random() * 0.22)) / 25_000_000) * 25_000_000
      const loanDuration: LoanDuration = Math.random() < 0.5 ? 'half_season' : 'full_season'
      const wageSplitPct = Math.random() < 0.65 ? 100 : 50
      const loanEndDate = this.computeLoanEndDate(loanDuration)
      const offerId = `in_off_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`
      this.recordPlayerTransferInterest(target.id, {
        clubId: buyer.id,
        clubName: buyer.name,
        league: buyer.league,
        windowId: this.currentTransferWindowId,
        status: 'Sedang Menawar',
        reason: wantLoan ? 'Minat peminjaman' : 'Performa menarik minat klub',
        lastUpdated: this.currentDate,
      })
      this.recordPlayerTransferOffer(target.id, {
        id: offerId,
        playerId: target.id,
        windowId: this.currentTransferWindowId,
        date: this.currentDate,
        clubId: buyer.id,
        clubName: buyer.name,
        offerType: wantLoan ? 'Pinjaman' : 'Transfer',
        feeIdr: offerFeeIdr,
        status: 'Menunggu',
      })

      this.inbox.unshift({
        id: `msg_${offerId}`,
        date: this.currentDate,
        title: wantLoan ? `Tawaran Pinjaman Masuk: ${target.name}` : `Tawaran Transfer Masuk: ${target.name}`,
        body: wantLoan
          ? `${buyer.name} mengajukan tawaran peminjaman untuk ${target.name} (${target.position}, ${target.age} thn) selama ${loanDuration === 'half_season' ? 'Separuh Musim' : '1 Musim Penuh'} dengan tanggungan gaji ${wageSplitPct}%.`
          : `${buyer.name} mengajukan tawaran resmi untuk membeli ${target.name} (${target.position}, ${target.age} thn) meskipun kontraknya masih aktif.`,
        category: 'transfer',
        read: false,
        incomingOffer: {
          id: offerId,
          buyerClubId: buyer.id,
          buyerClubName: buyer.name,
          playerId: target.id,
          playerName: target.name,
          position: target.position,
          age: target.age,
          marketValueIdr: target.marketValueIdr,
          offerFeeIdr,
          deadlineWeek: this.currentWeek + 2,
          status: 'pending',
          isLoan: wantLoan,
          loanDuration: wantLoan ? loanDuration : undefined,
          wageSplitPct: wantLoan ? wageSplitPct : undefined,
          loanEndDate: wantLoan ? loanEndDate : undefined,
        },
      })
    },

    acceptIncomingOffer(msgId: string): { ok: boolean; message: string } {
      const msg = this.inbox.find((m) => m.id === msgId)
      const offer = msg?.incomingOffer
      if (!offer || offer.status !== 'pending') return { ok: false, message: 'Tawaran tidak valid.' }

      const club = this.userClub
      const buyer = this.clubs.find((c) => c.id === offer.buyerClubId)
      const player = this.players.find((p) => p.id === offer.playerId && p.clubId === club?.id)
      if (!club || !buyer || !player) return { ok: false, message: 'Data transfer tidak ditemukan.' }

      const squadCount = this.players.filter((p) => p.clubId === club.id && !p.isAcademy).length
      if (squadCount <= 16) return { ok: false, message: 'Minimal skuad 16 pemain tidak dapat dilanggar.' }

      club.budgetIdr += offer.offerFeeIdr
      buyer.budgetIdr = Math.max(0, buyer.budgetIdr - offer.offerFeeIdr)
      if (!Array.isArray(player.transferHistory)) player.transferHistory = []

      if (offer.isLoan) {
        const dur = offer.loanDuration ?? 'full_season'
        const endDate = offer.loanEndDate ?? this.computeLoanEndDate(dur)
        const note = dur === 'half_season' ? 'Pinjaman (Separuh Musim)' : 'Pinjaman (1 Musim)'
        player.contractStatus = 'on_loan'
        player.loanInfo = {
          originClubId: club.id,
          originClubName: club.name,
          destinationClubId: buyer.id,
          destinationClubName: buyer.name,
          startDate: this.currentDate,
          endDate,
          duration: dur,
          wageSplitPct: offer.wageSplitPct ?? 100,
          loanFeeIdr: offer.offerFeeIdr,
        }
        player.transferHistory.unshift({
          id: `loan_out_${Date.now()}`,
          season: this.seasonLabel,
          date: this.currentDate,
          fromClubId: club.id,
          fromClubName: club.name,
          toClubId: buyer.id,
          toClubName: `${buyer.name} (${note})`,
          feeIdr: offer.offerFeeIdr,
          transferType: 'loan',
        })
        this.recordGlobalTransfer(player, club.id, club.name, buyer.id, buyer.name, offer.offerFeeIdr, 'loan_out', note)
        player.clubId = buyer.id
        player.lastLoanTransferWindowId = this.currentTransferWindowId
        player.isStarter = false
        player.isBench = false
        player.isTransferListed = false
        player.isLoanListed = false
        offer.status = 'accepted'
        if (msg) msg.read = true
        this.saveGame()
        return { ok: true, message: `${player.name} resmi dipinjamkan ke ${buyer.name} hingga ${endDate}!` }
      }

      if (!offer.isLoan) {
        const winCheck = canTransferPlayerInWindow(player, 'permanent', this.currentTransferWindowId)
        if (!winCheck.ok) {
          return { ok: false, message: winCheck.message ?? 'Pemain baru saja pindah permanen di jendela transfer ini.' }
        }
      }

      player.transferHistory.unshift({
        id: `trf_in_${Date.now()}`,
        season: this.seasonLabel,
        date: this.currentDate,
        fromClubId: club.id,
        fromClubName: club.name,
        toClubId: buyer.id,
        toClubName: buyer.name,
        feeIdr: offer.offerFeeIdr,
      })
      this.recordGlobalTransfer(player, club.id, club.name, buyer.id, buyer.name, offer.offerFeeIdr, 'transfer')
      recalculateSinglePlayerMarketValue(player, buyer, this.currentDate, `Transfer ke ${buyer.shortName}`)
      player.clubId = buyer.id
      player.lastPermanentTransferWindowId = this.currentTransferWindowId
      player.isStarter = false
      player.isBench = false
      player.isTransferListed = false
      offer.status = 'accepted'
      if (msg) msg.read = true
      this.saveGame()
      return { ok: true, message: `${player.name} resmi dijual ke ${buyer.name}!` }
    },

    rejectIncomingOffer(msgId: string) {
      const msg = this.inbox.find((m) => m.id === msgId)
      const offer = msg?.incomingOffer
      if (!offer || offer.status !== 'pending') return
      offer.status = 'rejected'
      if (msg) msg.read = true
      const buyer = this.clubs.find((c) => c.id === offer.buyerClubId)
      const player = this.players.find((p) => p.id === offer.playerId)
      if (buyer && player && this.userClub && buyer.reputation > this.userClub.reputation + 8) {
        player.morale = Math.max(40, player.morale - 5)
      }
      this.saveGame()
    },

    counterIncomingOffer(
      msgId: string,
      counterFeeIdr: number
    ): { outcome: 'accepted' | 'countered' | 'withdrawn'; message: string; newOfferFeeIdr?: number } {
      const msg = this.inbox.find((m) => m.id === msgId)
      const offer = msg?.incomingOffer
      if (!offer || offer.status !== 'pending') {
        return { outcome: 'withdrawn', message: 'Tawaran sudah tidak aktif.' }
      }
      const buyer = this.clubs.find((c) => c.id === offer.buyerClubId)
      const maxWilling = Math.min(
        buyer?.budgetIdr ?? offer.marketValueIdr * 1.2,
        Math.round(offer.marketValueIdr * 1.28)
      )

      if (counterFeeIdr <= maxWilling && Math.random() < 0.72) {
        offer.offerFeeIdr = counterFeeIdr
        this.acceptIncomingOffer(msgId)
        return { outcome: 'accepted', message: `${offer.buyerClubName} menyetujui permintaan harga Anda!` }
      }

      if (counterFeeIdr > maxWilling * 1.35) {
        offer.status = 'withdrawn'
        this.saveGame()
        return { outcome: 'withdrawn', message: `${offer.buyerClubName} menilai harga terlalu tinggi dan menarik tawarannya.` }
      }

      const bumped = Math.min(maxWilling, Math.round(((offer.offerFeeIdr + counterFeeIdr) / 2) / 25_000_000) * 25_000_000)
      offer.offerFeeIdr = Math.max(offer.offerFeeIdr, bumped)
      this.saveGame()
      return {
        outcome: 'countered',
        newOfferFeeIdr: offer.offerFeeIdr,
        message: `${offer.buyerClubName} menaikkan tawaran menjadi nilai baru di bawah ini.`,
      }
    },

    sellPlayerToMarket(playerId: string): { ok: boolean; message: string } {
      const club = this.userClub
      const player = this.players.find((p) => p.id === playerId && p.clubId === this.manager.clubId)
      if (!club || !player) return { ok: false, message: 'Pemain tidak ditemukan.' }
      if (!this.isTransferWindowOpen) {
        return {
          ok: false,
          message: `Bursa Transfer sedang ditutup (${this.userTransferWindowStatus.badgeText}).`,
        }
      }
      const winCheck = canTransferPlayerInWindow(player, 'permanent', this.currentTransferWindowId)
      if (!winCheck.ok) {
        return {
          ok: false,
          message: winCheck.message ?? 'Pemain baru saja pindah permanen di jendela transfer ini.',
        }
      }

      const squadCount = this.players.filter((pl) => pl.clubId === club.id).length
      if (squadCount <= 16) {
        return { ok: false, message: 'Tidak bisa menjual pemain: minimal skuad 16 pemain.' }
      }

      // Find an AI club with < 35 players & enough budget
      const buyer = this.clubs
        .filter((c) => c.id !== club.id && c.budgetIdr >= player.marketValueIdr * 0.85)
        .find((c) => this.players.filter((pl) => pl.clubId === c.id).length < MAX_SQUAD_SIZE)

      if (!buyer) {
        return { ok: false, message: 'Belum ada klub peminat dengan slot skuad & budget yang sesuai.' }
      }

      const salePrice = Math.round(player.marketValueIdr * 0.95)
      club.budgetIdr += salePrice
      buyer.budgetIdr -= salePrice
      if (!Array.isArray(player.transferHistory)) player.transferHistory = []
      player.transferHistory.unshift({
        id: `trf_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        season: this.seasonLabel,
        date: this.currentDate,
        fromClubId: club.id,
        fromClubName: club.name,
        toClubId: buyer.id,
        toClubName: buyer.name,
        feeIdr: salePrice,
      })
      this.recordGlobalTransfer(player, club.id, club.name, buyer.id, buyer.name, salePrice, 'transfer')
      recalculateSinglePlayerMarketValue(player, buyer, this.currentDate, `Transfer ke ${buyer.shortName}`)
      player.clubId = buyer.id
      player.lastPermanentTransferWindowId = this.currentTransferWindowId
      player.isStarter = false
      player.isTransferListed = false

      this.pushInbox(
        `Penjualan Pemain: ${player.name}`,
        `${player.name} resmi dijual ke ${buyer.name}. Dana masuk ke kas klub.`,
        'transfer'
      )
      this.saveGame()
      return { ok: true, message: `${player.name} terjual ke ${buyer.name}!` }
    },

    // ==========================================
    // MANAGER -> CLUB PRESIDENT & PERSONAL ECONOMY
    // ==========================================
    buyClubShares(pctToBuy: number): { ok: boolean; message: string } {
      const club = this.userClub
      if (!club) return { ok: false, message: 'Klub tidak ditemukan.' }

      const maxBuyable = 100 - this.manager.clubOwnershipPct
      const actualPct = Math.min(pctToBuy, maxBuyable)
      if (actualPct <= 0) return { ok: false, message: 'Kepemilikan saham sudah 100%.' }

      const cost = Math.round((club.valuationIdr / 100) * actualPct)
      if (this.manager.personalBalanceIdr < cost) {
        return { ok: false, message: 'Saldo pribadi tidak mencukupi untuk membeli saham ini.' }
      }

      this.manager.personalBalanceIdr -= cost
      this.manager.clubOwnershipPct += actualPct

      if (this.manager.clubOwnershipPct >= 51 && !this.manager.isClubPresident) {
        this.manager.isClubPresident = true
        this.manager.reputation = Math.min(99, this.manager.reputation + 10)
        this.pushInbox(
          `RESMI: Anda Kini Club President & Manager ${club.name}!`,
          `Dengan kepemilikan saham ${this.manager.clubOwnershipPct}%, Anda kini memegang kendali penuh sebagai Presiden Klub sekaligus Manajer. Anda bebas menyuntikkan dana pribadi, mengatur budget transfer, dan kebal dari pemecatan.`,
          'board'
        )
      }

      this.saveGame()
      return {
        ok: true,
        message: `Berhasil membeli ${actualPct}% saham ${club.name} (Total: ${this.manager.clubOwnershipPct}%).`,
      }
    },

    buyMinorityStake(targetClubId: string, pct: number): { ok: boolean; message: string } {
      const target = this.clubs.find((c) => c.id === targetClubId)
      if (!target || target.id === this.manager.clubId) {
        return { ok: false, message: 'Pilih klub lain untuk saham minoritas.' }
      }
      const current = this.manager.minorityStakes[targetClubId] ?? 0
      if (current + pct > 25) {
        return { ok: false, message: 'Batas saham minoritas klub lain maksimal 25%.' }
      }
      const cost = Math.round((target.valuationIdr / 100) * pct)
      if (this.manager.personalBalanceIdr < cost) {
        return { ok: false, message: 'Saldo pribadi tidak mencukupi.' }
      }
      this.manager.personalBalanceIdr -= cost
      this.manager.minorityStakes[targetClubId] = current + pct
      this.saveGame()
      return { ok: true, message: `Membeli ${pct}% saham minoritas ${target.name}.` }
    },

    buyPersonalAsset(assetId: string): { ok: boolean; message: string } {
      const asset = PERSONAL_ASSETS.find((a) => a.id === assetId)
      if (!asset) return { ok: false, message: 'Aset tidak ditemukan.' }
      if (this.manager.ownedAssetIds.includes(assetId)) {
        return { ok: false, message: 'Anda sudah memiliki aset/lisensi ini.' }
      }
      if (this.manager.personalBalanceIdr < asset.costIdr) {
        return { ok: false, message: 'Saldo pribadi Anda tidak mencukupi.' }
      }

      this.manager.personalBalanceIdr -= asset.costIdr
      this.manager.ownedAssetIds.push(assetId)

      if (asset.reputationBoost) {
        this.manager.reputation = Math.min(99, this.manager.reputation + asset.reputationBoost)
      }
      if (asset.fanLoyaltyBoost) {
        this.manager.fanLoyalty = Math.min(100, this.manager.fanLoyalty + asset.fanLoyaltyBoost)
      }
      if (assetId === 'license_b') this.manager.coachingLicense = 'B'
      if (assetId === 'license_a') this.manager.coachingLicense = 'A'
      if (assetId === 'license_pro') this.manager.coachingLicense = 'Pro'
      if (assetId === 'personal_agent') {
        this.manager.hasPersonalAgent = true
        this.manager.monthlySalaryIdr = Math.round(this.manager.monthlySalaryIdr * 1.25)
      }
      if (assetId === 'data_analyst') {
        this.manager.hasDataAnalyst = true
      }

      this.saveGame()
      return { ok: true, message: `Berhasil membeli: ${asset.name}!` }
    },

    injectClubFunds(amountIdr: number): { ok: boolean; message: string } {
      const club = this.userClub
      if (!club || !this.manager.isClubPresident) {
        return { ok: false, message: 'Hanya Club President (>= 51% saham) yang bisa menyuntikkan dana.' }
      }
      if (amountIdr <= 0 || this.manager.personalBalanceIdr < amountIdr) {
        return { ok: false, message: 'Saldo pribadi tidak mencukupi.' }
      }
      this.manager.personalBalanceIdr -= amountIdr
      club.budgetIdr += amountIdr
      this.manager.fanLoyalty = Math.min(100, this.manager.fanLoyalty + 2)
      this.saveGame()
      return { ok: true, message: 'Suntikan dana pribadi berhasil masuk ke kas transfer klub!' }
    },

    upgradeClubStaff(): { ok: boolean; message: string } {
      const club = this.userClub
      if (!club || !this.manager.isClubPresident) {
        return { ok: false, message: 'Hanya Club President yang dapat meningkatkan level staf.' }
      }
      if (club.staffLevel >= 5) {
        return { ok: false, message: 'Level staf klub sudah maksimal (Level 5).' }
      }
      const cost = club.staffLevel * 1_500_000_000
      if (club.budgetIdr < cost) {
        return { ok: false, message: 'Budget klub tidak cukup untuk upgrade staf.' }
      }
      club.budgetIdr -= cost
      club.staffLevel += 1
      this.saveGame()
      return { ok: true, message: `Staf kepelatihan ditingkatkan ke Level ${club.staffLevel}!` }
    },

    getFacilityUpgradeCost(type: 'training' | 'academy', currentLevel: number): number {
      const trainingCosts: Record<number, number> = {
        1: 20_000_000_000,
        2: 40_000_000_000,
        3: 75_000_000_000,
        4: 130_000_000_000,
      }
      const academyCosts: Record<number, number> = {
        1: 17_000_000_000,
        2: 34_000_000_000,
        3: 65_000_000_000,
        4: 115_000_000_000,
      }
      return type === 'training' ? (trainingCosts[currentLevel] ?? 130_000_000_000) : (academyCosts[currentLevel] ?? 115_000_000_000)
    },

    upgradeClubFacility(type: 'training' | 'academy'): { ok: boolean; message: string } {
      const club = this.userClub
      if (!club) return { ok: false, message: 'Klub tidak ditemukan.' }

      const current = type === 'training' ? (club.trainingFacilities ?? 2) : (club.youthAcademy ?? 2)
      if (current >= 5) {
        return { ok: false, message: 'Rating fasilitas sudah maksimal (5 Bintang).' }
      }

      const cost = this.getFacilityUpgradeCost(type, current)
      const label = type === 'training' ? 'Fasilitas Latihan' : 'Fasilitas Akademi'

      if (club.budgetIdr < cost) {
        const shortfall = cost - club.budgetIdr
        return {
          ok: false,
          message: `Budget transfer tidak mencukupi (kurang Rp ${(shortfall / 1_000_000_000).toFixed(1)} M).`,
        }
      }

      // Club President (>= 51% shares) -> Direct Instant Upgrade
      if (this.manager.isClubPresident) {
        club.budgetIdr -= cost
        if (type === 'training') club.trainingFacilities = current + 1
        else club.youthAcademy = current + 1
        this.saveGame()
        return {
          ok: true,
          message: `${label} ditingkatkan langsung menjadi ${current + 1}★!`,
        }
      }

      // Manager -> Submit Request to Club President (3-7 days in-game)
      if (this.facilityCooldownWeeks[type] > 0) {
        return {
          ok: false,
          message: `Pengajuan ${label} sedang dalam masa tunggu (${this.facilityCooldownWeeks[type]} pekan lagi).`,
        }
      }

      const alreadyPending = this.facilityRequests.find(
        (r) => r.clubId === club.id && r.type === type && r.status === 'pending'
      )
      if (alreadyPending) {
        return { ok: false, message: `Pengajuan ${label} masih menunggu keputusan Presiden Klub.` }
      }

      this.facilityRequests.push({
        id: `fac_${Date.now()}_${type}`,
        clubId: club.id,
        type,
        targetLevel: current + 1,
        costIdr: cost,
        daysUntilReply: 4,
        status: 'pending',
      })
      this.saveGame()
      return {
        ok: true,
        message: `Permintaan upgrade ${label} (${current}★ → ${current + 1}★) dikirim! Menunggu keputusan Presiden Klub di Kotak Masuk (~4 hari).`,
      }
    },

    processPendingFacilityRequests(daysPassed: number) {
      for (const req of this.facilityRequests) {
        if (req.status !== 'pending') continue
        req.daysUntilReply -= daysPassed
        if (req.daysUntilReply > 0) continue

        const club = this.clubs.find((c) => c.id === req.clubId)
        if (!club) {
          req.status = 'rejected'
          continue
        }

        const label = req.type === 'training' ? 'Fasilitas Latihan' : 'Fasilitas Akademi'
        const hasBudget = club.budgetIdr >= req.costIdr
        const remainingRatio = hasBudget ? (club.budgetIdr - req.costIdr) / Math.max(1, club.budgetIdr) : 0

        let approvalScore = 0.45
        if (remainingRatio >= 0.35) approvalScore += 0.25
        else if (remainingRatio < 0.12) approvalScore -= 0.2

        if (club.boardConfidence >= 72) approvalScore += 0.15
        else if (club.boardConfidence < 58) approvalScore -= 0.2

        if (this.manager.reputation >= 65) approvalScore += 0.1
        if (req.type === 'academy') approvalScore += 0.1 // priority for long-term academy growth

        if (hasBudget && Math.random() < approvalScore) {
          req.status = 'approved'
          club.budgetIdr -= req.costIdr
          if (req.type === 'training') club.trainingFacilities = Math.min(5, req.targetLevel)
          else club.youthAcademy = Math.min(5, req.targetLevel)

          this.pushInbox(
            `Disetujui: Upgrade ${label} (${req.targetLevel}★)`,
            `Presiden Klub & Dewan Direksi menyetujui proposal peningkatan ${label} menjadi ${req.targetLevel}★ dengan biaya Rp ${(req.costIdr / 1_000_000_000).toFixed(0)} M dari Budget Transfer. Fasilitas baru resmi beroperasi!`,
            'board'
          )
        } else {
          req.status = 'rejected'
          this.facilityCooldownWeeks[req.type] = 6
          const reason = !hasBudget
            ? 'Budget transfer klub saat ini tidak mencukupi untuk membiayai proyek ini.'
            : remainingRatio < 0.15
              ? 'Dana transfer saat ini diprioritaskan untuk belanja pemain.'
              : club.boardConfidence < 65
                ? 'Kepercayaan manajemen terhadap manajer dan performa tim perlu ditingkatkan terlebih dahulu.'
                : 'Dewan direksi memutuskan menunda ekspansi infrastruktur hingga evaluasi berikutnya.'

          this.pushInbox(
            `Ditolak: Upgrade ${label} (${req.targetLevel}★)`,
            `Presiden Klub menolak pengajuan peningkatan ${label}. Alasan: ${reason} Anda dapat mengajukan kembali setelah 6 pekan.`,
            'board'
          )
        }
      }
    },

    toggleScrapbook(playerId: string): boolean {
      const idx = this.scrapbookPlayerIds.indexOf(playerId)
      if (idx === -1) {
        this.scrapbookPlayerIds.push(playerId)
        this.saveGame()
        if (!Array.isArray(this.nationalTeams)) {
          this.nationalTeams = deepClone(NATIONAL_TEAMS_DATA)
        }
        if (!this.manager.careerMode) {
          this.manager.careerMode = this.manager.isClubPresident ? 'president' : 'manager_club'
        }
        if (!Array.isArray(this.clubStaff) || this.clubStaff.length === 0) {
          this.initClubStaff(this.userClub?.reputation ?? 60)
        }
        if (!this.setPieces) {
          this.setPieces = { captainId: null, penaltyId: null, freeKickId: null }
        }
        if (!Array.isArray(this.pendingApplications)) {
          this.pendingApplications = []
        }
        if (!Array.isArray(this.reserveClubs) || this.reserveClubs.length === 0) {
          this.reserveClubs = deepClone(RESERVE_CLUBS_DATA)
        }
        if (!Array.isArray(this.englishNorthReserveClubs) || this.englishNorthReserveClubs.length === 0) {
          this.englishNorthReserveClubs = deepClone(ENGLISH_NORTH_RESERVE_CLUBS_DATA)
        }
        if (!Array.isArray(this.englishSouthReserveClubs) || this.englishSouthReserveClubs.length === 0) {
          this.englishSouthReserveClubs = deepClone(ENGLISH_SOUTH_RESERVE_CLUBS_DATA)
        }
        if (!this.englishPlayoffs) {
          this.englishPlayoffs = {
            en_championship: { league: 'en_championship', created: false },
            en_league_one: { league: 'en_league_one', created: false },
            en_league_two: { league: 'en_league_two', created: false },
            en_national_league: { league: 'en_national_league', created: false },
            en_national_league_north: { league: 'en_national_league_north', created: false },
            en_national_league_south: { league: 'en_national_league_south', created: false },
          }
        } else {
          if (!this.englishPlayoffs.en_national_league) {
            this.englishPlayoffs.en_national_league = { league: 'en_national_league', created: false }
          }
          if (!this.englishPlayoffs.en_national_league_north) {
            this.englishPlayoffs.en_national_league_north = { league: 'en_national_league_north', created: false }
          }
          if (!this.englishPlayoffs.en_national_league_south) {
            this.englishPlayoffs.en_national_league_south = { league: 'en_national_league_south', created: false }
          }
        }
        if (!this.championshipPlayoff) {
          this.championshipPlayoff = { promotedClubIds: [], relegatedClubIds: [] }
        }
        for (const p of this.players) {
          if (
            !p.isRealPlayer &&
            p.nationality !== 'Indonesia' &&
            (isIndonesianGeneratedName(p.name) || isGenericFallbackGeneratedName(p.name, p.nationality))
          ) {
            p.name = generatePlayerNameByNationality(p.nationality)
          }
          if (p.age <= 21 && !p.secondaryNationality && !p.secondNationality && !p.capTiedCountry) {
            assignDualNationalityIfEligible(p, 0.1)
          }
        }
        if (!this.englishCups) {
          const { state: enCupsState, fixtures: enCupFixtures } = initEnglishCups(this.clubs, this.lastEnglishWinners)
          this.englishCups = enCupsState
          const existingIds = new Set(this.fixtures.map((f) => f.id))
          for (const ef of enCupFixtures) {
            if (!existingIds.has(ef.id)) this.fixtures.push(ef)
          }
        }
        if (!this.standings.en_fa_cup) this.standings.en_fa_cup = {}
        if (!this.standings.en_carabao_cup) this.standings.en_carabao_cup = {}
        if (!this.standings.en_community_shield) this.standings.en_community_shield = {}
        if (!Array.isArray(this.revealedJobBudgetClubIds)) {
          this.revealedJobBudgetClubIds = []
        }
        for (const c of this.clubs) {
          if (!Array.isArray(c.trophies)) c.trophies = []
          if (!Array.isArray(c.clubHistory)) c.clubHistory = []
          if (typeof c.trainingFacilities !== 'number') c.trainingFacilities = Math.min(5, Math.max(1, c.staffLevel || 2))
          if (typeof c.youthAcademy !== 'number') c.youthAcademy = Math.min(5, Math.max(1, c.staffLevel || 2))
          if (typeof c.wageCapWeeklyIdr !== 'number') {
            const activeBill = this.players
              .filter((p) => p.clubId === c.id && !p.isAcademy)
              .reduce((s, p) => s + p.wageWeeklyIdr, 0)
            c.wageCapWeeklyIdr =
              activeBill > c.wageBudgetWeeklyIdr * 0.85
                ? activeBill + Math.round(c.wageBudgetWeeklyIdr * 0.25)
                : c.wageBudgetWeeklyIdr
          }
        }
        for (const p of this.players) {
          if (!Array.isArray(p.transferHistory)) p.transferHistory = []
        }
        if (!Array.isArray(this.facilityRequests)) {
          this.facilityRequests = []
        }
        if (!this.facilityCooldownWeeks) {
          this.facilityCooldownWeeks = { training: 0, academy: 0 }
        }
        return true
      } else {
        this.scrapbookPlayerIds.splice(idx, 1)
        this.saveGame()
        return false
      }
    },

    talkToPlayer(playerId: string, topic: 'praise' | 'warn' | 'contract'): string {
      const p = this.players.find((pl) => pl.id === playerId && pl.clubId === this.manager.clubId)
      if (!p) return 'Pemain tidak ditemukan di klub Anda.'

      if (topic === 'praise') {
        p.morale = Math.min(100, p.morale + 7)
        p.personal.loyaltyHappy = true
        p.personal.loyaltyStatus = 'Sangat senang mendapat apresiasi dari manajer'
        p.personal.thoughts.unshift({ positive: true, text: 'Menghargai pujian manajer atas performanya' })
        if (p.personal.thoughts.length > 4) p.personal.thoughts.pop()
        this.saveGame()
        return `${p.name} tampak senang dan motivasinya meningkat!`
      }

      if (topic === 'warn') {
        p.morale = Math.max(25, p.morale - 4)
        p.personal.thoughts.unshift({ positive: false, text: 'Merasa tertekan oleh peringatan performa dari manajer' })
        if (p.personal.thoughts.length > 4) p.personal.thoughts.pop()
        this.saveGame()
        return `${p.name} berjanji akan bekerja lebih keras di latihan.`
      }

      // contract discussion
      p.morale = Math.min(100, p.morale + 3)
      this.saveGame()
      return `${p.name} terbuka untuk membahas perpanjangan kontrak di bursa transfer.`
    },

    getClubLicenseRequirement(club: Club): { minLicense: 'C' | 'B' | 'A' | 'Pro'; minRep: number } {
      if (club.league === 'en_premier_league') {
        return club.reputation >= 80 ? { minLicense: 'Pro', minRep: 68 } : { minLicense: 'A', minRep: 58 }
      }
      if (club.league === 'en_championship') {
        return { minLicense: 'A', minRep: 46 }
      }
      if (club.league === 'en_league_one' || club.league === 'en_league_two') {
        return { minLicense: 'B', minRep: 35 }
      }
      if (club.league.startsWith('en_national')) {
        return { minLicense: 'C', minRep: 25 }
      }
      if (club.league === 'es_laliga') {
        return club.reputation >= 80 ? { minLicense: 'Pro', minRep: 68 } : { minLicense: 'A', minRep: 58 }
      }
      if (club.league === 'es_laliga2') {
        return { minLicense: 'A', minRep: 46 }
      }
      if (club.league === 'es_primera_fed_g1' || club.league === 'es_primera_fed_g2') {
        return { minLicense: 'B', minRep: 35 }
      }
      if (club.league === 'de_bundesliga') {
        return club.reputation >= 80 ? { minLicense: 'Pro', minRep: 68 } : { minLicense: 'A', minRep: 58 }
      }
      if (club.league === 'de_2_bundesliga') {
        return { minLicense: 'A', minRep: 46 }
      }
      if (club.league === 'de_3_liga') {
        return { minLicense: 'B', minRep: 35 }
      }
      if (club.league === 'fr_ligue_1') {
        return club.reputation >= 80 ? { minLicense: 'Pro', minRep: 68 } : { minLicense: 'A', minRep: 58 }
      }
      if (club.league === 'fr_ligue_2') {
        return { minLicense: 'A', minRep: 46 }
      }
      if (club.league === 'fr_ligue_3') {
        return { minLicense: 'B', minRep: 35 }
      }
      if (club.league === 'fr_national_1') {
        return { minLicense: 'C', minRep: 25 }
      }
      if (club.league === 'nl_eredivisie') {
        return club.reputation >= 80 ? { minLicense: 'Pro', minRep: 66 } : { minLicense: 'A', minRep: 56 }
      }
      if (club.league === 'nl_eerste_divisie') {
        return { minLicense: 'B', minRep: 42 }
      }
      if (club.league === 'nl_tweede_divisie') {
        return { minLicense: 'C', minRep: 25 }
      }
      if (club.league === 'kr_k_league_1') {
        return club.reputation >= 78 ? { minLicense: 'Pro', minRep: 62 } : { minLicense: 'A', minRep: 52 }
      }
      if (club.league === 'kr_k_league_2') {
        return { minLicense: 'B', minRep: 40 }
      }
      if (club.league === 'kr_k3_league' || club.league === 'kr_k4_league') {
        return { minLicense: 'C', minRep: 25 }
      }
      if (club.league === 'jp_j1_league') {
        return club.reputation >= 78 ? { minLicense: 'Pro', minRep: 64 } : { minLicense: 'A', minRep: 54 }
      }
      if (club.league === 'jp_j2_league') {
        return { minLicense: 'B', minRep: 42 }
      }
      if (club.league === 'jp_j3_league' || club.league === 'jp_jfl') {
        return { minLicense: 'C', minRep: 30 }
      }
      if (club.league === 'sa_pro_league') {
        return club.reputation >= 78 ? { minLicense: 'Pro', minRep: 64 } : { minLicense: 'A', minRep: 54 }
      }
      if (club.league === 'sa_first_division') {
        return { minLicense: 'B', minRep: 40 }
      }
      if (club.league === 'ma_botola_pro') {
        return club.reputation >= 74 ? { minLicense: 'A', minRep: 50 } : { minLicense: 'B', minRep: 40 }
      }
      if (club.league === 'ma_botola_2') {
        return { minLicense: 'C', minRep: 30 }
      }
      if (club.league === 'ar_liga_profesional') {
        return club.reputation >= 80 ? { minLicense: 'Pro', minRep: 66 } : { minLicense: 'A', minRep: 54 }
      }
      if (club.league === 'ar_primera_nacional') {
        return { minLicense: 'B', minRep: 40 }
      }
      if (club.league === 'br_serie_a') {
        return club.reputation >= 80 ? { minLicense: 'Pro', minRep: 68 } : { minLicense: 'A', minRep: 58 }
      }
      if (club.league === 'br_serie_b') {
        return { minLicense: 'B', minRep: 42 }
      }
      if (club.league === 'br_serie_c') {
        return { minLicense: 'C', minRep: 30 }
      }
      if (club.league === 'super_league') {
        return {
          minLicense: club.reputation >= 80 ? 'Pro' : 'A',
          minRep: club.reputation >= 80 ? 68 : 58,
        }
      }
      if (club.league === 'championship') {
        return {
          minLicense: club.reputation >= 68 ? 'A' : 'B',
          minRep: 46,
        }
      }
      if (
        club.league === 'jp_prince_takamado_u18' ||
        club.league === 'br_cbf_u20' ||
        club.league === 'en_premier_league_2' ||
        club.league === 'id_epa_one_u20' ||
        club.league === 'de_u19_nachwuchsliga'
      ) {
        return { minLicense: 'C', minRep: 25 }
      }
      return { minLicense: 'C', minRep: 35 }
    },

    getNationalLicenseRequirement(nt: NationalTeam): { minLicense: 'A' | 'Pro'; minRep: number } {
      return {
        minLicense: nt.reputation >= 85 ? 'Pro' : 'A',
        minRep: nt.reputation >= 85 ? 74 : 62,
      }
    },

    askClubBudget(clubId: string): { ok: boolean; message: string } {
      const club = this.clubMap[clubId]
      if (!club) return { ok: false, message: 'Klub tidak ditemukan.' }
      if (!this.revealedJobBudgetClubIds.includes(clubId)) {
        this.revealedJobBudgetClubIds.push(clubId)
        this.saveGame()
      }
      return {
        ok: true,
        message: `Manajemen ${club.name} mengungkapkan estimasi Budget Transfer dan Gaji Mingguan untuk musim ini.`,
      }
    },

    submitJobApplication(clubId: string, desiredMonthlySalaryIdr: number): { ok: boolean; message: string } {
      const club = this.clubMap[clubId]
      if (!club) return { ok: false, message: 'Klub tidak ditemukan.' }

      const already = this.pendingApplications.find(
        (a) => a.targetType === 'club' && a.clubId === clubId && a.status === 'pending'
      )
      if (already) {
        return { ok: false, message: `Lamaran Anda ke ${club.name} masih menunggu tanggapan manajemen.` }
      }

      this.pendingApplications.push({
        id: `job_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        targetType: 'club',
        clubId: club.id,
        clubName: club.name,
        desiredMonthlySalaryIdr,
        appliedDate: this.currentDate,
        daysUntilReply: 2,
        status: 'pending',
      })
      this.saveGame()
      return {
        ok: true,
        message: `Lamaran dikirim ke ${club.name}! Status: Menunggu Tanggapan (balasan masuk ke Kotak Masuk dalam ~2 hari in-game).`,
      }
    },

    processAICoachChanges() {
      const reasons: VacancyReason[] = ['Dipecat', 'Mengundurkan Diri', 'Putus Kontrak', 'Kontrak Berakhir']
      const aiCoachNames = ['Rakhmat Darmawan', 'Joko Susilo', 'M. Ridwan', 'Iwan Setiawan', 'Suharno', 'Subangkit']

      // 1 AI club fills vacancy if many vacant
      const vacantClubs = this.clubs.filter((c) => c.managerName === null && c.id !== this.manager.clubId)
      if (vacantClubs.length >= 10) {
        const toFill = vacantClubs[Math.floor(Math.random() * vacantClubs.length)]
        if (toFill) {
          toFill.managerName = aiCoachNames[Math.floor(Math.random() * aiCoachNames.length)] ?? 'Pelatih Baru'
          toFill.vacancyReason = undefined
        }
      }

      // 1 AI club loses its coach
      const activeAiClubs = this.clubs.filter((c) => c.managerName !== null && c.id !== this.manager.clubId)
      if (activeAiClubs.length > 0 && vacantClubs.length < 12) {
        const target = activeAiClubs[Math.floor(Math.random() * activeAiClubs.length)]!
        target.managerName = null
        target.vacancyReason = reasons[Math.floor(Math.random() * reasons.length)]!
      }
    },

    submitNationalJobApplication(nationalTeamId: string, desiredMonthlySalaryIdr: number): { ok: boolean; message: string } {
      const nt = this.nationalTeams.find((n) => n.id === nationalTeamId)
      if (!nt) return { ok: false, message: 'Tim Nasional tidak ditemukan.' }

      const already = this.pendingApplications.find(
        (a) => a.targetType === 'national' && a.nationalTeamId === nationalTeamId && a.status === 'pending'
      )
      if (already) {
        return { ok: false, message: `Lamaran Anda ke ${nt.name} masih menunggu tanggapan federasi.` }
      }

      this.pendingApplications.push({
        id: `job_nt_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        targetType: 'national',
        clubId: '',
        nationalTeamId: nt.id,
        clubName: nt.name,
        desiredMonthlySalaryIdr,
        appliedDate: this.currentDate,
        daysUntilReply: 2,
        status: 'pending',
      })
      this.saveGame()
      return {
        ok: true,
        message: `Lamaran dikirim ke Federasi ${nt.name}! Status: Menunggu Tanggapan (~2 hari in-game).`,
      }
    },

    processPendingJobApplications(daysPassed: number) {
      const licenseOrder: Record<'C' | 'B' | 'A' | 'Pro', number> = { C: 1, B: 2, A: 3, Pro: 4 }
      for (const app of this.pendingApplications) {
        if (app.status !== 'pending') continue
        app.daysUntilReply -= daysPassed
        if (app.daysUntilReply > 0) continue

        if (app.targetType === 'national') {
          const nt = this.nationalTeams.find((n) => n.id === app.nationalTeamId)
          if (!nt) {
            app.status = 'rejected'
            continue
          }
          const req = this.getNationalLicenseRequirement(nt)
          const hasLicense = licenseOrder[this.manager.coachingLicense] >= licenseOrder[req.minLicense]
          const hasRep = this.manager.reputation >= req.minRep
          const salaryOk = app.desiredMonthlySalaryIdr <= 250_000_000

          if (hasLicense && hasRep && salaryOk) {
            app.status = 'accepted'
            this.inbox.unshift({
              id: `offer_nt_${Date.now()}_${nt.id}`,
              date: this.currentDate,
              title: `Tawaran Kontrak Resmi: ${nt.name}`,
              body: `Federasi Sepak Bola ${nt.name} resmi menawarkan posisi Pelatih Kepala (Gaji: Rp ${Math.round(app.desiredMonthlySalaryIdr / 1_000_000)} Jt/bln, Durasi: 2 Tahun). Target: ${nt.target}.`,
              category: 'board',
              read: false,
              jobOffer: {
                targetType: 'national',
                clubId: '',
                nationalTeamId: nt.id,
                clubName: nt.name,
                monthlySalaryIdr: app.desiredMonthlySalaryIdr,
                contractYears: 2,
                targetText: nt.target,
                status: 'pending',
              },
            })
          } else {
            app.status = 'rejected'
            const reason = !hasLicense
              ? `Lisensi kepelatihan Anda (AFC ${this.manager.coachingLicense}) belum memenuhi standar federasi (minimal AFC ${req.minLicense}).`
              : !hasRep
                ? `Reputasi Anda (${Math.round(this.manager.reputation)}) masih di bawah standar federasi (minimal ${req.minRep}).`
                : `Permintaan gaji melebihi anggaran federasi.`

            this.pushInbox(
              `Balasan Lamaran: ${nt.name} (Ditolak)`,
              `Terima kasih atas lamaran Anda untuk melatih ${nt.name}. Mohon maaf, lamaran belum dapat kami terima. Alasan: ${reason}`,
              'board'
            )
          }
          continue
        }

        const club = this.clubMap[app.clubId]
        if (!club) {
          app.status = 'rejected'
          continue
        }

        const req = this.getClubLicenseRequirement(club)
        const hasLicense = licenseOrder[this.manager.coachingLicense] >= licenseOrder[req.minLicense]
        const hasRep = this.manager.reputation >= req.minRep
        const maxOffer = Math.max(
          45_000_000,
          club.league === 'super_league'
            ? 150_000_000
            : club.league === 'championship'
              ? 85_000_000
              : Math.round(club.wageBudgetWeeklyIdr * 0.25)
        )
        const salaryOk = app.desiredMonthlySalaryIdr <= maxOffer

        if (hasLicense && hasRep && salaryOk) {
          app.status = 'accepted'
          const targetText = `Kompetitif di ${getLeagueLabel(club.league)}`

          this.inbox.unshift({
            id: `offer_${Date.now()}_${club.id}`,
            date: this.currentDate,
            title: `Tawaran Kontrak Resmi: ${club.name}`,
            body: `Manajemen ${club.name} terkesan dengan profil Anda dan resmi menawarkan kontrak sebagai Manajer Utama (Gaji: Rp ${Math.round(app.desiredMonthlySalaryIdr / 1_000_000)} Jt/bln, Durasi: 2 Tahun). Target: ${targetText}.`,
            category: 'board',
            read: false,
            jobOffer: {
              targetType: 'club',
              clubId: club.id,
              clubName: club.name,
              monthlySalaryIdr: app.desiredMonthlySalaryIdr,
              contractYears: 2,
              targetText,
              status: 'pending',
            },
          })
        } else {
          app.status = 'rejected'
          const reason = !hasLicense
            ? `Lisensi kepelatihan Anda (AFC ${this.manager.coachingLicense}) belum memenuhi standar minimal klub (AFC ${req.minLicense}).`
            : !hasRep
              ? `Reputasi Anda (${Math.round(this.manager.reputation)}) dinilai masih terlalu rendah untuk menangani klub ini (minimal ${req.minRep}).`
              : `Permintaan gaji Anda melebihi anggaran staf manajemen ${club.name}.`

          this.pushInbox(
            `Balasan Lamaran: ${club.name} (Ditolak)`,
            `Terima kasih atas ketertarikan Anda melatih ${club.name}. Dengan hormat kami sampaikan bahwa lamaran Anda belum dapat kami terima. Alasan utama: ${reason}`,
            'board'
          )
        }
      }
    },

    acceptJobOffer(inboxMsgId: string): { ok: boolean; message: string } {
      const msg = this.inbox.find((m) => m.id === inboxMsgId)
      if (!msg || !msg.jobOffer || msg.jobOffer.status !== 'pending') {
        return { ok: false, message: 'Tawaran kontrak sudah tidak berlaku.' }
      }
      const offer = msg.jobOffer

      if (offer.targetType === 'national' && offer.nationalTeamId) {
        const nt = this.nationalTeams.find((n) => n.id === offer.nationalTeamId)
        if (!nt) return { ok: false, message: 'Tim Nasional tidak ditemukan.' }
        offer.status = 'accepted'
        msg.read = true
        this.manager.clubId = ''
        this.manager.nationalTeamId = nt.id
        this.manager.careerMode = 'manager_international'
        this.manager.monthlySalaryIdr = offer.monthlySalaryIdr
        nt.managerName = this.manager.name
        nt.vacancyReason = undefined
        this.saveGame()
        return { ok: true, message: `Resmi menukangi ${nt.name}!` }
      }

      const club = this.clubMap[offer.clubId]
      if (!club) return { ok: false, message: 'Klub tidak ditemukan.' }

      offer.status = 'accepted'
      msg.read = true
      this.manager.clubId = club.id
      this.manager.nationalTeamId = null
      this.manager.careerMode = 'manager_club'
      this.manager.monthlySalaryIdr = offer.monthlySalaryIdr
      this.manager.fanLoyalty = club.fanLoyalty
      if (this.clubs.some((c) => c.id === club.id)) {
        club.managerName = this.manager.name
        club.vacancyReason = undefined
      } else {
        this.devTeamVacancies[club.id] = { managerName: this.manager.name, vacancyReason: undefined }
      }
      this.initClubStaff(club.reputation)
      this.saveGame()
      return { ok: true, message: `Resmi menandatangani kontrak bersama ${club.name}!` }
    },

    declineJobOffer(inboxMsgId: string) {
      const msg = this.inbox.find((m) => m.id === inboxMsgId)
      if (msg?.jobOffer && msg.jobOffer.status === 'pending') {
        msg.jobOffer.status = 'declined'
        msg.read = true
        this.saveGame()
      }
    },

    resignFromClub(): { ok: boolean; message: string } {
      if (!this.manager.clubId) return { ok: false, message: 'Anda sedang tidak melatih klub.' }
      if (this.manager.isClubPresident) {
        return { ok: false, message: 'Anda adalah Club President (pemilik mayoritas saham).' }
      }
      const oldClub = this.userClub
      const oldName = oldClub?.name ?? 'klub'
      if (oldClub) {
        if (this.clubs.some((c) => c.id === oldClub.id)) {
          oldClub.managerName = null
          oldClub.vacancyReason = 'Mengundurkan Diri'
        } else {
          this.devTeamVacancies[oldClub.id] = { managerName: null, vacancyReason: 'Mengundurkan Diri' }
        }
      }
      this.manager.clubId = ''
      this.manager.careerMode = 'manager_unemployed'
      this.manager.monthlySalaryIdr = 0
      this.pushInbox(
        `Mengundurkan Diri dari ${oldName}`,
        `Anda resmi melepas jabatan Manajer ${oldName} dan kini berstatus Free Agent Manager.`,
        'board'
      )
      this.saveGame()
      return { ok: true, message: `Anda mengundurkan diri dari ${oldName}.` }
    },

    ensureNationalTeamSquadAction(
      nationalTeamId: string,
      ageGroup: 'Senior' | 'U20' | 'U17' = 'Senior'
    ) {
      const nt = this.nationalTeams.find((n) => n.id === nationalTeamId)
      if (!nt) return
      const res = ensureNationalTeamSquad(nt, this.players, undefined, ageGroup, 23)
      if (nt.calledPlayerIds.length === 0) {
        nt.calledPlayerIds = res.squad.map((p) => p.id)
      }
      if (res.generatedCount > 0) {
        this.saveGame()
      }
    },

    toggleNationalCallUp(playerId: string): { ok: boolean; message: string } {
      const nt = this.userNationalTeam
      if (!nt) return { ok: false, message: 'Anda tidak sedang melatih Tim Nasional.' }
      const idx = nt.calledPlayerIds.indexOf(playerId)
      if (idx !== -1) {
        nt.calledPlayerIds.splice(idx, 1)
        this.saveGame()
        return { ok: true, message: 'Pemain dicoret dari skuad Timnas.' }
      }
      if (nt.calledPlayerIds.length >= 23) {
        return { ok: false, message: 'Skuad Timnas sudah penuh (maksimal 23 pemain).' }
      }
      nt.calledPlayerIds.push(playerId)
      this.saveGame()
      return { ok: true, message: 'Pemain dipanggil ke skuad Timnas!' }
    },

    playInternationalMatch(opponentId: string): { ok: boolean; summary: string } {
      const nt = this.userNationalTeam
      const opp = this.nationalTeams.find((n) => n.id === opponentId)
      if (!nt || !opp) return { ok: false, summary: 'Data tim nasional tidak ditemukan.' }

      const myPlayers = this.players.filter((p) => nt.calledPlayerIds.includes(p.id))
      const myAvg = myPlayers.length > 0 ? myPlayers.reduce((s, p) => s + p.overall, 0) / myPlayers.length : 68
      const oppAvg = opp.reputation - 12

      const myGoals = Math.max(0, Math.round(1.3 + (myAvg - oppAvg) * 0.06 + (Math.random() * 1.8 - 0.7)))
      const oppGoals = Math.max(0, Math.round(1.1 + (oppAvg - myAvg) * 0.06 + (Math.random() * 1.8 - 0.7)))

      for (const p of myPlayers) {
        const matchRating = myGoals > oppGoals ? 7.3 : myGoals === oppGoals ? 6.8 : 6.2
        p.nationalCaps += 1
        p.seasonBreakdown.international.apps += 1
        p.seasonBreakdown.international.ratingSum += matchRating
        recordNationalTeamStats(p, 'Senior', {
          caps: 1,
          rating: matchRating,
        })
      }

      if (myGoals > oppGoals) {
        this.manager.careerWins += 1
        this.manager.reputation = Math.min(99, this.manager.reputation + 1.5)
        nt.fifaRanking = Math.max(1, nt.fifaRanking - 2)
      } else if (myGoals < oppGoals) {
        this.manager.careerLosses += 1
      } else {
        this.manager.careerDraws += 1
      }

      const summary = `${nt.flag} ${nt.name} ${myGoals} - ${oppGoals} ${opp.name} ${opp.flag}`
      this.pushInbox(`Hasil Laga Internasional`, summary, 'match')
      this.saveGame()
      return { ok: true, summary }
    },

    rescheduleConflictingLeagueMatches(): number {
      const shifted = enforceMin3DayMatchSpacing(this.fixtures, this.seasonYear)
      if (shifted > 0) {
        this.fixtures.sort((a, b) =>
          this.getFixtureExactDate(a).localeCompare(this.getFixtureExactDate(b))
        )
      }
      return shifted
    },

    getFixtureExactDate(fix: MatchFixture): string {
      if (fix.matchDate) return fix.matchDate
      const wkDate = addWeeksToDate(`${this.seasonYear}-08-01`, Math.max(0, fix.week - 1))
      return fix.isMidweek ? addDaysToDate(wkDate, -3) : wkDate
    },

    buildClubMatchDatesMap(): Map<string, Set<string>> {
      const map = new Map<string, Set<string>>()
      for (const f of toRaw(this.fixtures)) {
        const d = this.getFixtureExactDate(f)
        let hSet = map.get(f.homeClubId)
        if (!hSet) {
          hSet = new Set<string>()
          map.set(f.homeClubId, hSet)
        }
        hSet.add(d)
        let aSet = map.get(f.awayClubId)
        if (!aSet) {
          aSet = new Set<string>()
          map.set(f.awayClubId, aSet)
        }
        aSet.add(d)
      }
      return map
    },

    isDateValidForFriendly(
      clubId: string,
      dateStr: string,
      matchDatesMap?: Map<string, Set<string>>
    ): { ok: boolean; reason?: string } {
      if (dateStr <= this.currentDate) {
        return { ok: false, reason: 'Tanggal sudah berlalu.' }
      }
      if (dateStr >= this.endOfSeasonDate) {
        return { ok: false, reason: 'Melewati batas akhir musim (30 Juni).' }
      }
      const dates = matchDatesMap ? matchDatesMap.get(clubId) : this.buildClubMatchDatesMap().get(clubId)
      if (dates) {
        const prev1 = addDaysToDate(dateStr, -1)
        const next1 = addDaysToDate(dateStr, 1)
        if (dates.has(dateStr) || dates.has(prev1) || dates.has(next1)) {
          return { ok: false, reason: 'Jarak antar pertandingan minimal 2 hari.' }
        }
      }
      return { ok: true }
    },

    computeWeekNumberForDate(dateStr: string): number {
      const start = new Date(`${this.seasonYear}-08-01T00:00:00Z`).getTime()
      const target = new Date(`${dateStr}T00:00:00Z`).getTime()
      const diffDays = Math.round((target - start) / 86_400_000)
      return Math.max(1, Math.floor(diffDays / 7) + 1)
    },

    simulateFriendlyFixturesOnDate(dateStr: string, includeUserClub = true): MatchFixture[] {
      const due = this.fixtures.filter(
        (f) =>
          f.competition === 'friendly' &&
          !f.played &&
          this.getFixtureExactDate(f) <= dateStr &&
          (includeUserClub || (f.homeClubId !== this.manager.clubId && f.awayClubId !== this.manager.clubId))
      )
      if (due.length === 0) return []
      const clubMapSnap = this.clubMap
      const playersByClub = new Map<string, Player[]>()
      for (const p of toRaw(this.players)) {
        if (p.clubId && !p.isAcademy) {
          let list = playersByClub.get(p.clubId)
          if (!list) {
            list = []
            playersByClub.set(p.clubId, list)
          }
          list.push(p)
        }
      }
      const results: MatchFixture[] = []
      for (const fix of due) {
        const home = clubMapSnap[fix.homeClubId]
        const away = clubMapSnap[fix.awayClubId]
        if (!home || !away) continue
        const matchPlayers = [...(playersByClub.get(home.id) ?? []), ...(playersByClub.get(away.id) ?? [])]
        const res = simulateMatch(fix, home, away, matchPlayers, {
          allowExtraTimeAndPenalties: false,
        })
        fix.played = true
        fix.homeGoals = res.homeGoals
        fix.awayGoals = res.awayGoals
        fix.events = res.events
        fix.stats = res.stats
        fix.playerRatings = res.playerRatings
        fix.appearances = res.appearances
        if (fix.homeClubId === this.manager.clubId || fix.awayClubId === this.manager.clubId) {
          results.push(fix)
          this.pushInbox(
            `Hasil Friendly Match: ${home.shortName} ${res.homeGoals} - ${res.awayGoals} ${away.shortName}`,
            `Pertandingan uji coba pada ${this.getFixtureExactDate(fix)} berakhir dengan skor ${res.homeGoals} - ${res.awayGoals}. Kebugaran dan kekompakan tim meningkat.`,
            'match'
          )
        }
      }
      if (results.length > 0) {
        this.lastMatchResults = results
      }
      return results
    },

    requestFriendlyMatch(payload: {
      opponentClubId: string
      matchDate: string
      isUserHome: boolean
    }): { ok: boolean; accepted: boolean; message: string } {
      const userClub = this.userClub
      const oppClub = this.clubMap[payload.opponentClubId]
      if (!userClub || !oppClub || userClub.id === oppClub.id) {
        return { ok: false, accepted: false, message: 'Klub lawan tidak valid.' }
      }
      const matchDatesMap = this.buildClubMatchDatesMap()
      const userValid = this.isDateValidForFriendly(userClub.id, payload.matchDate, matchDatesMap)
      if (!userValid.ok) {
        return { ok: false, accepted: false, message: userValid.reason ?? 'Tanggal tidak tersedia untuk klub Anda.' }
      }
      const oppValid = this.isDateValidForFriendly(oppClub.id, payload.matchDate, matchDatesMap)
      if (!oppValid.ok) {
        this.pushInbox(
          `Permintaan Friendly Match Ditolak: ${oppClub.name}`,
          `${oppClub.name} menolak undangan uji coba untuk ${payload.matchDate}. Alasan: Jarak laga terlalu dekat dengan jadwal klub mereka.`,
          'match'
        )
        this.saveGame()
        return { ok: true, accepted: false, message: `${oppClub.name} menolak karena jadwal bentrok (< 2 hari). Balasan dikirim ke Kotak Masuk.` }
      }

      // Evaluate AI acceptance probability realistically
      const repDiff = Math.abs(oppClub.reputation - userClub.reputation)
      let acceptChance = this.isPreSeason ? 0.88 : 0.62
      if (!this.isPreSeason && repDiff > 22) acceptChance -= 0.25
      const accepted = Math.random() < acceptChance

      if (!accepted) {
        const reasons = [
          'Jadwal tim sedang padat',
          'Klub memilih fokus pada kompetisi utama',
          'Program latihan tim tidak sesuai di tanggal tersebut',
        ]
        const reason = reasons[Math.floor(Math.random() * reasons.length)]!
        this.pushInbox(
          `Permintaan Friendly Match Ditolak: ${oppClub.name}`,
          `${oppClub.name} belum dapat menerima permintaan friendly match pada ${payload.matchDate}. Alasan: ${reason}.`,
          'match'
        )
        this.saveGame()
        return { ok: true, accepted: false, message: `Permintaan dikirim! ${oppClub.name} menolak (${reason}). Cek Kotak Masuk.` }
      }

      const homeClubId = payload.isUserHome ? userClub.id : oppClub.id
      const awayClubId = payload.isUserHome ? oppClub.id : userClub.id
      const fix: MatchFixture = {
        id: `fr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        competition: 'friendly',
        roundName: 'Friendly Match',
        matchday: 0,
        week: this.computeWeekNumberForDate(payload.matchDate),
        matchDate: payload.matchDate,
        isMidweek: true,
        homeClubId,
        awayClubId,
        played: false,
      }
      this.fixtures.push(fix)
      this.pushInbox(
        `Friendly Match Disepakati vs ${oppClub.name}`,
        `${oppClub.name} menerima undangan uji coba pada ${payload.matchDate} (${payload.isUserHome ? 'Kandang' : 'Tandang'}). Laga telah masuk ke Kalender & Jadwal Berikutnya.`,
        'match'
      )
      this.saveGame()
      return { ok: true, accepted: true, message: `Friendly match vs ${oppClub.name} pada ${payload.matchDate} disepakati!` }
    },

    maybeGeneratePreSeasonFriendlyInvite() {
      if (!this.isPreSeason || !this.userClub || this.manager.careerMode !== 'manager_club') return
      const pendingCount = this.inbox.filter((m) => m.friendlyInvite?.status === 'pending').length
      if (pendingCount >= 3 || Math.random() > 0.45) return

      const matchDatesMap = this.buildClubMatchDatesMap()
      const candidateOffsets = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
      const validDates = candidateOffsets
        .map((d) => addDaysToDate(this.currentDate, d))
        .filter((d) => d < `${this.seasonYear}-08-01` && this.isDateValidForFriendly(this.userClub!.id, d, matchDatesMap).ok)
      if (validDates.length === 0) return

      const targetDate = validDates[Math.floor(Math.random() * validDates.length)]!
      const aiClubs = toRaw(this.clubs).filter(
        (c) =>
          c.id !== this.userClub!.id &&
          !c.isReserveTeam &&
          this.isDateValidForFriendly(c.id, targetDate, matchDatesMap).ok
      )
      if (aiClubs.length === 0) return
      const opp = aiClubs[Math.floor(Math.random() * aiClubs.length)]!
      const isUserHome = Math.random() < 0.5
      const inviteId = `fr_inv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
      const payload: FriendlyMatchInvitePayload = {
        inviteId,
        opponentClubId: opp.id,
        opponentClubName: opp.name,
        opponentLeague: opp.league,
        matchDate: targetDate,
        isUserHome,
        status: 'pending',
      }
      this.inbox.unshift({
        id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        date: this.currentDate,
        title: `Undangan Friendly Match: ${opp.name}`,
        body: `${opp.name} mengundang klub Anda bertanding pada ${targetDate} (${isUserHome ? 'Kandang' : 'Tandang'}).`,
        category: 'match',
        read: false,
        friendlyInvite: payload,
      })
      if (this.inbox.length > 40) this.inbox.pop()
    },

    acceptFriendlyInvite(msgId: string): { ok: boolean; message: string } {
      const msg = this.inbox.find((m) => m.id === msgId)
      const inv = msg?.friendlyInvite
      if (!msg || !inv || inv.status !== 'pending' || !this.userClub) {
        return { ok: false, message: 'Undangan tidak valid atau sudah diproses.' }
      }
      const matchDatesMap = this.buildClubMatchDatesMap()
      const userCheck = this.isDateValidForFriendly(this.userClub.id, inv.matchDate, matchDatesMap)
      if (!userCheck.ok) {
        inv.status = 'rejected'
        inv.reason = userCheck.reason
        msg.read = true
        this.saveGame()
        return { ok: false, message: userCheck.reason ?? 'Tanggal sudah terisi atau berjarak < 2 hari.' }
      }
      const oppCheck = this.isDateValidForFriendly(inv.opponentClubId, inv.matchDate, matchDatesMap)
      if (!oppCheck.ok) {
        inv.status = 'rejected'
        inv.reason = oppCheck.reason
        msg.read = true
        this.saveGame()
        return { ok: false, message: 'Jadwal klub pengundang sudah terisi.' }
      }
      this.fixtures.push({
        id: `fr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        competition: 'friendly',
        roundName: 'Friendly Match',
        matchday: 0,
        week: this.computeWeekNumberForDate(inv.matchDate),
        matchDate: inv.matchDate,
        isMidweek: true,
        homeClubId: inv.isUserHome ? this.userClub.id : inv.opponentClubId,
        awayClubId: inv.isUserHome ? inv.opponentClubId : this.userClub.id,
        played: false,
      })
      inv.status = 'accepted'
      msg.read = true
      this.saveGame()
      return { ok: true, message: `Friendly match vs ${inv.opponentClubName} pada ${inv.matchDate} disetujui!` }
    },

    rejectFriendlyInvite(msgId: string) {
      const msg = this.inbox.find((m) => m.id === msgId)
      if (msg?.friendlyInvite && msg.friendlyInvite.status === 'pending') {
        msg.friendlyInvite.status = 'rejected'
        msg.read = true
        this.saveGame()
      }
    },

    grantSquadTrophyAchievements(
      rawClub: Club,
      competitionName: string,
      season: string,
      winDate?: string
    ) {
      const isYouthComp =
        Boolean(rawClub.parentClubId) ||
        /(u18|u19|u20|primavera|premier league 2|proyecci)/i.test(competitionName)
      const achTitle = competitionName.startsWith('Juara ')
        ? competitionName
        : `Juara ${competitionName}`
      const slug = competitionName.toLowerCase().replace(/[^a-z0-9]/g, '')
      const effectiveDate = winDate ?? this.currentDate
      const targetIdKey = buildTrophyDedupKey(achTitle, rawClub.id, season)
      const targetNameKey = buildTrophyDedupKey(achTitle, rawClub.name, season)

      for (const p of this.players) {
        if (p.clubId !== rawClub.id) continue
        if (!isYouthComp && p.isAcademy) continue
        const alreadyHas = p.achievements.some((a) => {
          const idKey = buildTrophyDedupKey(a.title, a.clubId || a.clubName, a.season)
          const nameKey = a.clubName ? buildTrophyDedupKey(a.title, a.clubName, a.season) : idKey
          return idKey === targetIdKey || idKey === targetNameKey || nameKey === targetNameKey
        })
        if (alreadyHas) {
          continue
        }
        p.achievements.push({
          id: `ach_${slug}_${season}_${p.id}`,
          title: achTitle,
          clubId: rawClub.id,
          clubName: rawClub.name,
          season,
          category: 'Klub',
          kind: 'trophy',
          winDate: effectiveDate,
        })
      }
    },

    awardTrophyImmediately(params: {
      competitionId: string
      competitionName: string
      season?: string
      winnerClubId: string
      category: ClubTrophyCategory
      winDate?: string
      isOfficial?: boolean
    }): boolean {
      const effectiveSeason = params.season ?? this.seasonLabel
      const effectiveDate = params.winDate ?? this.currentDate
      const trophyKey = `${params.competitionId}:${effectiveSeason}:${params.winnerClubId}`
      if (!Array.isArray(this.recordedTrophyKeys)) {
        this.recordedTrophyKeys = []
      }
      if (this.recordedTrophyKeys.includes(trophyKey)) return false

      const rawClub =
        this.clubMap[params.winnerClubId] ??
        this.clubs.find((c) => c.id === params.winnerClubId)
      if (!rawClub) return false

      const targetClub = rawClub.parentClubId
        ? (this.clubMap[rawClub.parentClubId] ?? rawClub)
        : rawClub

      const unifiedKey = buildTrophyDedupKey(params.competitionName, targetClub.id, effectiveSeason)
      if (this.recordedTrophyKeys.includes(unifiedKey)) return false

      const alreadyInClubTrophies = (targetClub.trophies ?? []).some(
        (t) =>
          normalizeTrophyTitle(t.competitionName) === normalizeTrophyTitle(params.competitionName) &&
          t.seasons.includes(effectiveSeason)
      )
      if (alreadyInClubTrophies) {
        this.recordedTrophyKeys.push(trophyKey, unifiedKey)
        return false
      }

      this.recordedTrophyKeys.push(trophyKey, unifiedKey)
      this.awardClubTrophy(
        targetClub,
        params.competitionName,
        params.category,
        params.isOfficial ?? true,
        effectiveSeason,
        effectiveDate
      )
      if (targetClub.id !== rawClub.id) {
        this.grantSquadTrophyAchievements(
          rawClub,
          params.competitionName,
          effectiveSeason,
          effectiveDate
        )
      }
      return true
    },

    awardClubTrophy(
      club: Club,
      competitionName: string,
      category: ClubTrophyCategory,
      isOfficial: boolean,
      season: string,
      winDate?: string
    ) {
      const effectiveDate = winDate ?? this.currentDate
      if (!Array.isArray(this.recordedTrophyKeys)) {
        this.recordedTrophyKeys = []
      }
      const slug = competitionName.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')
      const fallbackKey = `${slug}:${season}:${club.id}`
      const unifiedKey = buildTrophyDedupKey(competitionName, club.id, season)
      if (!this.recordedTrophyKeys.includes(fallbackKey)) {
        this.recordedTrophyKeys.push(fallbackKey)
      }
      if (!this.recordedTrophyKeys.includes(unifiedKey)) {
        this.recordedTrophyKeys.push(unifiedKey)
      }

      if (!Array.isArray(club.trophies)) club.trophies = []
      const normComp = normalizeTrophyTitle(competitionName)
      const existing = club.trophies.find((t) => normalizeTrophyTitle(t.competitionName) === normComp)
      if (existing) {
        if (!existing.seasons.includes(season)) {
          existing.count += 1
          existing.seasons.push(season)
          existing.lastWinDate = effectiveDate
        }
      } else {
        const entry: ClubTrophy = {
          id: `tr_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          competitionName,
          category,
          isOfficial,
          count: 1,
          seasons: [season],
          lastWinDate: effectiveDate,
        }
        club.trophies.push(entry)
      }
      this.grantSquadTrophyAchievements(club, competitionName, season, effectiveDate)
    },

    markInboxRead(id: string) {
      const msg = this.inbox.find((m) => m.id === id)
      if (msg) {
        msg.read = true
        if (msg.playerNegotiation) msg.playerNegotiation.processed = true
        this.saveGame()
      }
    },

    pushInbox(title: string, body: string, category: InboxMessage['category']) {
      this.inbox.unshift({
        id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        date: this.currentDate,
        title,
        body,
        category,
        read: false,
      })
      if (this.inbox.length > 40) this.inbox.pop()
    },
  },
})
