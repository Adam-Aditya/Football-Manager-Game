<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useGameStore } from '../stores/gameStore'
import type { AwardCategoryKey, BrazilianCupKey, BrazilianLeagueKey, CompetitionType, Confederation, EnglishCupKey, EnglishLeagueKey, ItalianLeagueKey, JapaneseCupKey, JapaneseLeagueKey, NationalTeam, SpanishCupKey, SpanishLeagueKey } from '../types/game'
import { EUROPE_REGION_ENTRIES, SOUTH_AMERICA_REGION_ENTRIES, type RegionCompetitionEntry } from '../data/regions'
import { getCycleYearIndex, INTERNATIONAL_CALENDAR_CONFIG } from '../config/internationalCalendar'
import { JLEAGUE_CUP_ROUNDS, EMPERORS_CUP_ROUNDS } from '../utils/japaneseCupEngine'
import { SUPERCOPA_ROUNDS, COPA_DEL_REY_ROUNDS } from '../utils/spanishCupEngine'
import { SUPERCOPA_BR_ROUNDS, COPA_DO_BRASIL_ROUNDS } from '../utils/brazilianCupEngine'
import { computePromediosTable, computeTablaAnualStandings } from '../utils/argentinaCupEngine'
import { getCalendarDateForWeek } from '../utils/scheduleEngine'
import { isEflOrBelowLeague, isEnglishHomegrownLeague, isGermanLeague, isItalyLeague, isSpanishNonEuLeague } from '../utils/leagueRegulations'
import ClubBadge from './ClubBadge.vue'
import CountryFlag from './CountryFlag.vue'
import ILeagueCupView from './ILeagueCupView.vue'
import CompetitionPlayerStatsView from './CompetitionPlayerStatsView.vue'
import SeasonAwardsView from './SeasonAwardsView.vue'
import IntlTournamentAwardsView from './IntlTournamentAwardsView.vue'
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Search,
  TrendingUp,
  TrendingDown,
  Minus,
  BarChart3,
  Trophy,
} from 'lucide-vue-next'

const props = defineProps<{
  initialCompetition?: CompetitionType | null
}>()

const emit = defineEmits<{
  (e: 'viewClub', clubId: string): void
  (e: 'viewPlayer', playerId: string): void
  (e: 'viewNation', nationalTeamId: string): void
}>()

const store = useGameStore()

// Navigation Mode: root -> international | asia | europe -> europe_detail | england -> english_detail | indonesia -> indonesia_detail
type ViewMode =
  | 'root'
  | 'international'
  | 'asia'
  | 'europe'
  | 'europe_detail'
  | 'england'
  | 'english_detail'
  | 'english_cup_detail'
  | 'japan'
  | 'japan_detail'
  | 'japan_cup_detail'
  | 'spain'
  | 'spain_detail'
  | 'spain_cup_detail'
  | 'italy'
  | 'italy_detail'
  | 'italy_cup_detail'
  | 'germany'
  | 'germany_detail'
  | 'germany_cup_detail'
  | 'france'
  | 'france_detail'
  | 'france_cup_detail'
  | 'netherlands'
  | 'netherlands_detail'
  | 'netherlands_cup_detail'
  | 'south_korea'
  | 'south_korea_detail'
  | 'south_korea_cup_detail'
  | 'saudi'
  | 'saudi_detail'
  | 'saudi_cup_detail'
  | 'africa'
  | 'morocco'
  | 'morocco_detail'
  | 'morocco_cup_detail'
  | 'south_america'
  | 'brazil'
  | 'brazil_detail'
  | 'brazil_cup_detail'
  | 'argentina'
  | 'argentina_detail'
  | 'argentina_cup_detail'
  | 'indonesia'
  | 'indonesia_detail'
const viewMode = ref<ViewMode>('root')
const selectedEuropeEntry = ref<RegionCompetitionEntry | null>(null)
const selectedEnglishLeague = ref<EnglishLeagueKey>('en_premier_league')
const selectedEnglishCup = ref<EnglishCupKey>('en_fa_cup')
const englishCupSection = ref<'bracket' | 'schedule' | 'player_stats' | 'awards'>('bracket')
const selectedEnglishCupRound = ref<string>('qual_1')
const selectedNl6Group = ref<'en_national_league_north' | 'en_national_league_south'>('en_national_league_north')
const activeEnglishLeague = computed<Exclude<EnglishLeagueKey, 'en_national_league_6'> | 'en_national_league_north' | 'en_national_league_south'>(() =>
  selectedEnglishLeague.value === 'en_national_league_6' ? selectedNl6Group.value : selectedEnglishLeague.value
)
const englishDetailSection = ref<'standings' | 'schedule' | 'player_stats' | 'awards'>('standings')
const englishScheduleFilter = ref<'all' | 'upcoming' | 'played'>('all')

// Japan State
type JapanCompKey = JapaneseLeagueKey | 'jp_prince_takamado_u18'
const selectedJapaneseLeague = ref<JapanCompKey>('jp_j1_league')
const selectedU18Group = ref<'jp_u18_east' | 'jp_u18_west'>('jp_u18_east')
const selectedJapaneseCup = ref<JapaneseCupKey>('jp_jleague_cup')
const japanDetailSection = ref<'standings' | 'schedule' | 'player_stats' | 'awards'>('standings')
const japanScheduleFilter = ref<'all' | 'upcoming' | 'played'>('all')
const japanMatchdayFilter = ref<number | 'all'>('all')
const japanCupSection = ref<'bracket' | 'schedule' | 'player_stats' | 'awards'>('bracket')
const selectedJapanCupRound = ref<string>('first_round_1')

const japanLeagueRows = computed(() => [
  { id: 'jp_j1_league' as JapanCompKey, tierNum: 1, icon: '⛩️', name: 'J1 League', tier: 'Profesional', participants: '20 Klub', info: '38 Pekan • Juara 1 • 3 Degradasi ke J2 • Maks 5 Asing/Laga (20 DSP)', season: store.seasonLabel },
  { id: 'jp_j2_league' as JapanCompKey, tierNum: 2, icon: '🏯', name: 'J2 League', tier: 'Profesional', participants: '20 Klub', info: '38 Pekan • 2 Promosi + Play-off (3–6) • 3 Degradasi • Maks 4 Asing/Laga (20 DSP)', season: store.seasonLabel },
  { id: 'jp_j3_league' as JapanCompKey, tierNum: 3, icon: '🗼', name: 'J3 League', tier: 'Profesional', participants: '20 Klub', info: '38 Pekan • 2 Promosi + Play-off (3–6) • Maks 2 Degradasi (Lisensi JFL) • Maks 4 Asing/Laga (20 DSP)', season: store.seasonLabel },
  { id: 'jp_jfl' as JapanCompKey, tierNum: 4, icon: '🗾', name: 'Japan Football League (JFL)', tier: 'Semi-Profesional', participants: '16 Klub', info: '30 Pekan • Promosi Wajib Lisensi J.League • Maks 3 Asing Skuad & Laga (20 DSP)', season: store.seasonLabel },
  { id: 'jp_prince_takamado_u18' as JapanCompKey, tierNum: null, icon: '🌱', name: 'Prince Takamado U18 Premier League', tier: 'Development', participants: '24 Tim (East & West)', info: '2 Grup × 12 Tim (22 Laga) • Final Nasional 1 Leg', season: store.seasonLabel },
])

const japanCupRows = computed(() => [
  {
    id: 'jp_jleague_cup' as JapaneseCupKey,
    icon: '🏆',
    name: 'J.League Cup',
    category: 'Piala Liga',
    participants: '60 Klub (J1, J2, J3)',
    info: 'First Round (1 Leg) • Play-off & Prime Round (2 Leg) • Final Netral',
    season: store.seasonLabel,
    status: store.japaneseCups.jLeagueCup.championClubId
      ? `Juara: ${store.clubMap[store.japaneseCups.jLeagueCup.championClubId]?.shortName}`
      : 'Berjalan',
  },
  {
    id: 'jp_emperors_cup' as JapaneseCupKey,
    icon: '👑',
    name: "Emperor's Cup",
    category: 'Piala Domestik',
    participants: '76 Klub (J1–JFL)',
    info: 'Putaran 1 (J3+JFL) • Putaran 2 (64 Besar, J1/J2 Home) • SF & Final Netral',
    season: store.seasonLabel,
    status: store.japaneseCups.emperorsCup.championClubId
      ? `Juara: ${store.clubMap[store.japaneseCups.emperorsCup.championClubId]?.shortName}`
      : 'Berjalan',
  },
])

function openJapaneseCompetition(comp: JapanCompKey) {
  selectedJapaneseLeague.value = comp
  japanDetailSection.value = 'standings'
  japanMatchdayFilter.value = 'all'
  viewMode.value = 'japan_detail'
}

function openJapaneseCup(cup: JapaneseCupKey) {
  selectedJapaneseCup.value = cup
  japanCupSection.value = 'bracket'
  selectedJapanCupRound.value = cup === 'jp_jleague_cup' ? 'first_round_1' : 'round_1'
  viewMode.value = 'japan_cup_detail'
}

const activeJapaneseComp = computed<CompetitionType>(() =>
  selectedJapaneseLeague.value === 'jp_prince_takamado_u18' ? selectedU18Group.value : selectedJapaneseLeague.value
)
const japanStandings = computed(() => store.getSortedStandings(activeJapaneseComp.value))
const japanMatchdayOptions = computed(() => {
  const mds = new Set<number>()
  for (const f of store.fixtures) {
    if (f.competition === activeJapaneseComp.value) mds.add(f.matchday)
  }
  return Array.from(mds).sort((a, b) => a - b)
})
const japanFixtures = computed(() => {
  const lg = activeJapaneseComp.value
  const poComp =
    lg === 'jp_j2_league'
      ? 'jp_j2_playoff'
      : lg === 'jp_j3_league'
        ? 'jp_j3_playoff'
        : selectedJapaneseLeague.value === 'jp_prince_takamado_u18'
          ? 'jp_u18_final'
          : null
  return store.fixtures
    .filter((f) => f.competition === lg || (poComp && f.competition === poComp))
    .filter((f) => {
      if (japanMatchdayFilter.value !== 'all' && f.matchday !== japanMatchdayFilter.value) return false
      if (japanScheduleFilter.value === 'upcoming') return !f.played
      if (japanScheduleFilter.value === 'played') return f.played
      return true
    })
    .sort((a, b) => a.week - b.week || a.matchday - b.matchday)
    .slice(0, japanMatchdayFilter.value === 'all' ? 140 : 60)
})
const japanPlayoffMatches = computed(() => {
  if (selectedJapaneseLeague.value !== 'jp_j2_league' && selectedJapaneseLeague.value !== 'jp_j3_league') return null
  const br = store.japanesePlayoffs?.[selectedJapaneseLeague.value]
  if (!br) return null
  const getF = (id?: string) => (id ? store.fixtures.find((f) => f.id === id) : undefined)
  return { bracket: br, sf1: getF(br.sf1Id), sf2: getF(br.sf2Id), final: getF(br.finalId) }
})
const activeJapaneseCupState = computed(() =>
  selectedJapaneseCup.value === 'jp_jleague_cup' ? store.japaneseCups.jLeagueCup : store.japaneseCups.emperorsCup
)
const activeJapaneseCupRoundMeta = computed(() =>
  selectedJapaneseCup.value === 'jp_jleague_cup' ? JLEAGUE_CUP_ROUNDS : EMPERORS_CUP_ROUNDS
)
const activeJapaneseCupTies = computed(() =>
  activeJapaneseCupState.value.ties.filter((t) => t.roundKey === selectedJapanCupRound.value)
)

function getJapanZoneClass(idx: number): string {
  const lg = selectedJapaneseLeague.value
  if (lg === 'jp_j1_league') {
    if (idx === 0) return 'border-l-4 border-l-amber-400'
    if (idx >= 17) return 'border-l-4 border-l-rose-500'
    return ''
  }
  if (lg === 'jp_j2_league') {
    if (idx <= 1) return 'border-l-4 border-l-emerald-600 bg-emerald-950/15'
    if (idx >= 2 && idx <= 5) return 'border-l-4 border-l-lime-400'
    if (idx >= 17) return 'border-l-4 border-l-rose-500'
    return ''
  }
  if (lg === 'jp_j3_league') {
    if (idx <= 1) return 'border-l-4 border-l-emerald-600 bg-emerald-950/15'
    if (idx >= 2 && idx <= 5) return 'border-l-4 border-l-lime-400'
    if (idx >= 18) return 'border-l-4 border-l-amber-500'
    return ''
  }
  if (idx === 0) return 'border-l-4 border-l-amber-400'
  return ''
}

// Root Filter
const rootFilter = ref<'all' | 'international' | 'asia' | 'europe' | 'south_america' | 'africa'>('all')

const rootRows = computed(() => {
  const rows = [
    {
      id: 'international' as const,
      icon: '🌍',
      name: 'Internasional',
      scope: 'Global',
      category: 'Tim Nasional (FIFA Ranking)',
      participants: `${store.nationalTeams.length} Negara`,
      season: store.seasonLabel,
      status: store.currentInternationalBreak ? 'Jeda Internasional' : 'Berjalan',
    },
    {
      id: 'asia' as const,
      icon: '🌏',
      name: 'Asia',
      scope: 'Regional (AFC)',
      category: 'Negara & Kompetisi Asia',
      participants: '4 Negara',
      season: store.seasonLabel,
      status: store.seasonFinished ? 'Selesai' : 'Berjalan',
    },
    {
      id: 'europe' as const,
      icon: '🌍',
      name: 'Eropa',
      scope: 'Regional (UEFA)',
      category: 'Negara & Kompetisi Eropa',
      participants: `${EUROPE_REGION_ENTRIES.length} Sub-Bagian`,
      season: store.seasonLabel,
      status: store.seasonFinished ? 'Selesai' : 'Berjalan',
    },
    {
      id: 'south_america' as const,
      icon: '🌎',
      name: 'Amerika Selatan',
      scope: 'Regional (CONMEBOL)',
      category: 'Negara & Kompetisi Amerika Selatan',
      participants: '2 Negara (Brasil, Argentina)',
      season: store.seasonLabel,
      status: store.seasonFinished ? 'Selesai' : 'Berjalan',
    },
    {
      id: 'africa' as const,
      icon: '🌍',
      name: 'Afrika',
      scope: 'Regional (CAF)',
      category: 'Negara & Kompetisi Afrika',
      participants: '1 Negara (Maroko)',
      season: store.seasonLabel,
      status: store.seasonFinished ? 'Selesai' : 'Berjalan',
    },
  ]
  if (rootFilter.value === 'all') return rows
  return rows.filter((r) => r.id === rootFilter.value)
})

function openEuropeEntry(entry: RegionCompetitionEntry) {
  if (entry.id === 'england') {
    viewMode.value = 'england'
    return
  }
  if (entry.id === 'spain') {
    viewMode.value = 'spain'
    return
  }
  if (entry.id === 'italy') {
    viewMode.value = 'italy'
    return
  }
  if (entry.id === 'germany') {
    viewMode.value = 'germany'
    return
  }
  if (entry.id === 'france') {
    viewMode.value = 'france'
    return
  }
  if (entry.id === 'netherlands') {
    viewMode.value = 'netherlands'
    return
  }
  selectedEuropeEntry.value = entry
  viewMode.value = 'europe_detail'
}

// ==================== SPANYOL (3 KASTA LIGA + 2 PIALA DOMESTIK) ====================
type SpanishCompUiKey = 'es_laliga' | 'es_laliga2' | 'es_primera_federacion'
const selectedSpanishLeague = ref<SpanishCompUiKey>('es_laliga')
const selectedPrimeraFedGroup = ref<'es_primera_fed_g1' | 'es_primera_fed_g2'>('es_primera_fed_g1')
const activeSpanishLeague = computed<SpanishLeagueKey>(() =>
  selectedSpanishLeague.value === 'es_primera_federacion' ? selectedPrimeraFedGroup.value : selectedSpanishLeague.value
)
const selectedSpanishCup = ref<SpanishCupKey>('es_copa_del_rey')
const spainDetailSection = ref<'standings' | 'schedule' | 'player_stats' | 'awards'>('standings')
const spainScheduleFilter = ref<'all' | 'upcoming' | 'played'>('all')
const spainMatchdayFilter = ref<number | 'all'>('all')
const spainCupSection = ref<'bracket' | 'schedule' | 'player_stats' | 'awards'>('bracket')
const selectedSpainCupRound = ref<string>('round_1')

const spainLeagueRows = computed(() => [
  { id: 'es_laliga' as SpanishCompUiKey, tierNum: 1, icon: '👑', name: 'LaLiga', statusComp: 'Profesional', participants: '20 Klub', info: '38 Laga • Juara (1) • Degradasi 18–20', season: store.seasonLabel },
  { id: 'es_laliga2' as SpanishCompUiKey, tierNum: 2, icon: '⚽', name: 'LaLiga2', statusComp: 'Profesional', participants: '22 Klub', info: '42 Laga • Promosi 1–2 + Play-off 3–6 • Degradasi 19–22 (Aturan B-Team berlaku)', season: store.seasonLabel },
  { id: 'es_primera_federacion' as SpanishCompUiKey, tierNum: 3, icon: '🧭', name: 'Primera Federación', statusComp: 'Semi-Profesional', participants: '40 Tim (2 Grup)', info: '38 Laga • Grupo I & Grupo II • Promosi 1 + Play-off 2–5 ke LaLiga2', season: store.seasonLabel },
])

const spainCupRows = computed(() => [
  {
    id: 'es_supercopa' as SpanishCupKey,
    icon: '🥇',
    name: 'Supercopa de España',
    category: 'Piala Super',
    participants: '4 Klub (Top 2 LaLiga + Finalis Copa del Rey)',
    info: 'Januari • Final Four (SF & Final 1 leg di tempat netral)',
    status: store.spanishCups?.supercopa.championClubId
      ? `Juara: ${store.clubMap[store.spanishCups.supercopa.championClubId]?.shortName}`
      : 'Berjalan',
  },
  {
    id: 'es_copa_del_rey' as SpanishCupKey,
    icon: '🏆',
    name: 'Copa del Rey',
    category: 'Piala Domestik',
    participants: '72 Klub (Tier 1–3, Tanpa B-Team)',
    info: 'Gugur 1 leg (4 Supercopa bye ke 32 Besar) • SF 2 Leg • Final Netral',
    status: store.spanishCups?.copaDelRey.championClubId
      ? `Juara: ${store.clubMap[store.spanishCups.copaDelRey.championClubId]?.shortName}`
      : 'Berjalan',
  },
])

function openSpanishCompetition(comp: SpanishCompUiKey | SpanishLeagueKey) {
  if (comp === 'es_primera_fed_g1' || comp === 'es_primera_fed_g2') {
    selectedSpanishLeague.value = 'es_primera_federacion'
    selectedPrimeraFedGroup.value = comp
  } else {
    selectedSpanishLeague.value = comp
  }
  spainDetailSection.value = 'standings'
  spainMatchdayFilter.value = 'all'
  viewMode.value = 'spain_detail'
}

function openSpanishCup(cup: SpanishCupKey) {
  selectedSpanishCup.value = cup
  spainCupSection.value = 'bracket'
  selectedSpainCupRound.value = cup === 'es_supercopa' ? 'semi_final' : 'round_1'
  viewMode.value = 'spain_cup_detail'
}

// ==================== ITALIA (3 KASTA LIGA + PRIMAVERA 1 + 2 PIALA DOMESTIK) ====================
type ItalianCupUiKey = 'it_coppa_italia' | 'it_supercoppa'
type ItalySerieCTab = 'it_serie_c_a' | 'it_serie_c_b' | 'it_serie_c_c' | 'playoff'
const selectedItalianLeague = ref<ItalianLeagueKey>('it_serie_a')
const selectedItalySerieCTab = ref<ItalySerieCTab>('it_serie_c_a')
const activeItalianCompetition = computed<CompetitionType>(() => {
  if (selectedItalianLeague.value === 'it_serie_c') {
    return selectedItalySerieCTab.value === 'playoff' ? 'it_serie_c_playoff' : selectedItalySerieCTab.value
  }
  return selectedItalianLeague.value
})
const selectedItalianCup = ref<ItalianCupUiKey>('it_coppa_italia')
const italyDetailSection = ref<'standings' | 'schedule' | 'player_stats' | 'awards'>('standings')
const italyScheduleFilter = ref<'all' | 'upcoming' | 'played'>('all')
const italyMatchdayFilter = ref<number | 'all'>('all')
const italyCupSection = ref<'bracket' | 'schedule' | 'player_stats' | 'awards'>('bracket')
const selectedItalyCupRound = ref<string>('preliminary')

const italyLeagueRows = computed(() => [
  { id: 'it_serie_a' as ItalianLeagueKey, icon: '👑', name: 'Serie A', statusComp: 'Profesional', participants: '20 Klub', info: '38 Laga • Juara (1) • Degradasi 18–20 ke Serie B', season: store.seasonLabel },
  { id: 'it_serie_b' as ItalianLeagueKey, icon: '⚽', name: 'Serie B', statusComp: 'Profesional', participants: '20 Klub', info: '38 Laga • Promosi 1–2 + Play-off 3–8 • Degradasi 18–20 + Play-out 16–17', season: store.seasonLabel },
  { id: 'it_serie_c' as ItalianLeagueKey, icon: '🧭', name: 'Serie C', statusComp: 'Profesional', participants: '60 Tim (3 Grup × 20)', info: 'Girone A, B, C • Juara Grup Promosi + Play-off Promosi (1 Tiket)', season: store.seasonLabel },
  { id: 'it_primavera_1' as ItalianLeagueKey, icon: '🌱', name: 'Primavera 1', statusComp: 'Development', participants: '20 Tim U20', info: '38 Laga • Liga Pengembangan U-20 (Terpisah dari Promosi/Degradasi)', season: store.seasonLabel },
])

const italyCupRows = computed(() => [
  {
    id: 'it_coppa_italia' as ItalianCupUiKey,
    icon: '🏆',
    name: 'Coppa Italia',
    category: 'Piala Domestik',
    participants: '44 Klub (20 Serie A + 20 Serie B + 4 Serie C)',
    info: '8 Unggulan Serie A bye ke 16 Besar • SF 2 Leg • Final 1 Leg Netral',
    status: store.italianCups?.coppaItalia.championClubId
      ? `Juara: ${store.clubMap[store.italianCups.coppaItalia.championClubId]?.shortName}`
      : 'Berjalan',
  },
  {
    id: 'it_supercoppa' as ItalianCupUiKey,
    icon: '🥇',
    name: 'Supercoppa Italiana',
    category: 'Piala Super',
    participants: '4 Klub (Top 2 Serie A + Finalis Coppa Italia)',
    info: 'Tengah Musim (Januari) • Final Four (SF & Final 1 Leg Netral)',
    status: store.italianCups?.supercoppa.championClubId
      ? `Juara: ${store.clubMap[store.italianCups.supercoppa.championClubId]?.shortName}`
      : 'Berjalan',
  },
])

function openItalianCompetition(comp: ItalianLeagueKey) {
  selectedItalianLeague.value = comp
  if (comp === 'it_serie_c') selectedItalySerieCTab.value = 'it_serie_c_a'
  italyDetailSection.value = 'standings'
  italyMatchdayFilter.value = 'all'
  viewMode.value = 'italy_detail'
}

function openItalianCup(cup: ItalianCupUiKey) {
  selectedItalianCup.value = cup
  italyCupSection.value = 'bracket'
  selectedItalyCupRound.value = cup === 'it_supercoppa' ? 'semi_final' : 'preliminary'
  viewMode.value = 'italy_cup_detail'
}

const italyStandings = computed(() => {
  const comp = activeItalianCompetition.value
  if (comp === 'it_serie_c_playoff') return []
  return store.getSortedStandings(comp)
})
const italyMatchdayOptions = computed(() => {
  const mds = new Set<number>()
  const comp = activeItalianCompetition.value
  for (const f of store.fixtures) {
    if (f.competition === comp) mds.add(f.matchday)
  }
  return Array.from(mds).sort((a, b) => a - b)
})
const italyFixtures = computed(() => {
  const comp = activeItalianCompetition.value
  return store.fixtures
    .filter((f) => f.competition === comp)
    .filter((f) => {
      if (italyMatchdayFilter.value !== 'all' && f.matchday !== italyMatchdayFilter.value) return false
      if (italyScheduleFilter.value === 'upcoming') return !f.played
      if (italyScheduleFilter.value === 'played') return f.played
      return true
    })
    .slice(0, italyMatchdayFilter.value === 'all' ? 140 : 60)
})
const italyCupRoundOptions = computed(() => {
  if (selectedItalianCup.value === 'it_supercoppa') {
    return [
      { key: 'semi_final', label: 'Semifinal' },
      { key: 'final', label: 'Final' },
    ]
  }
  return [
    { key: 'preliminary', label: 'Babak Awal' },
    { key: 'round_1', label: 'Putaran 1' },
    { key: 'round_2', label: 'Putaran 2' },
    { key: 'round_of_16', label: '16 Besar' },
    { key: 'quarter_final', label: 'Perempat Final' },
    { key: 'semi_final', label: 'Semifinal (2 Leg)' },
    { key: 'final', label: 'Final' },
  ]
})
const italyCupTiesForRound = computed(() => {
  const cupState =
    selectedItalianCup.value === 'it_supercoppa'
      ? store.italianCups?.supercoppa
      : store.italianCups?.coppaItalia
  return (cupState?.ties ?? []).filter((t) => t.roundKey === selectedItalyCupRound.value)
})
const italyCupFixtures = computed(() =>
  store.fixtures.filter((f) => f.competition === selectedItalianCup.value)
)
function getItalyZoneClass(idx: number): string {
  const comp = activeItalianCompetition.value
  if (comp === 'it_serie_a') {
    if (idx === 0) return 'border-l-4 border-l-emerald-500'
    if (idx >= 17) return 'border-l-4 border-l-rose-500'
  } else if (comp === 'it_serie_b') {
    if (idx < 2) return 'border-l-4 border-l-emerald-500'
    if (idx >= 2 && idx <= 7) return 'border-l-4 border-l-sky-500'
    if (idx >= 15 && idx <= 16) return 'border-l-4 border-l-amber-500'
    if (idx >= 17) return 'border-l-4 border-l-rose-500'
  } else if (comp === 'it_serie_c_a' || comp === 'it_serie_c_b' || comp === 'it_serie_c_c') {
    if (idx === 0) return 'border-l-4 border-l-emerald-500'
    if (idx >= 1 && idx <= 3) return 'border-l-4 border-l-sky-500'
  }
  return ''
}

// ==================== JERMAN (3 KASTA LIGA + U19 NACHWUCHSLIGA + 2 PIALA DOMESTIK) ====================
type GermanLeagueUiKey = 'de_bundesliga' | 'de_2_bundesliga' | 'de_3_liga' | 'de_u19_nachwuchsliga'
type GermanCupUiKey = 'de_dfb_pokal' | 'de_dfl_supercup'
type GermanU19Tab = 'de_u19_a' | 'de_u19_b' | 'de_u19_c' | 'de_u19_d' | 'de_u19_ko'
const selectedGermanLeague = ref<GermanLeagueUiKey>('de_bundesliga')
const selectedGermanU19Tab = ref<GermanU19Tab>('de_u19_a')
const activeGermanCompetition = computed<CompetitionType>(() => {
  if (selectedGermanLeague.value === 'de_u19_nachwuchsliga') {
    return selectedGermanU19Tab.value
  }
  return selectedGermanLeague.value
})
const selectedGermanCup = ref<GermanCupUiKey>('de_dfb_pokal')
const germanyDetailSection = ref<'standings' | 'schedule' | 'player_stats' | 'awards'>('standings')
const germanyScheduleFilter = ref<'all' | 'upcoming' | 'played'>('all')
const germanyMatchdayFilter = ref<number | 'all'>('all')
const germanyCupSection = ref<'bracket' | 'schedule' | 'player_stats' | 'awards'>('bracket')
const selectedGermanyCupRound = ref<string>('r1')

const germanyLeagueRows = computed(() => [
  { id: 'de_bundesliga' as GermanLeagueUiKey, icon: '👑', name: 'Bundesliga', statusComp: 'Profesional', participants: '18 Klub', info: '34 Laga • Juara (1) • Play-off (16) • Degradasi 17–18 ke 2. Bundesliga', season: store.seasonLabel },
  { id: 'de_2_bundesliga' as GermanLeagueUiKey, icon: '⚽', name: '2. Bundesliga', statusComp: 'Profesional', participants: '18 Klub', info: '34 Laga • Promosi 1–2 + Play-off (3) • Play-off Degradasi (16) • Degradasi 17–18', season: store.seasonLabel },
  { id: 'de_3_liga' as GermanLeagueUiKey, icon: '🧭', name: '3. Liga', statusComp: 'Profesional', participants: '20 Klub', info: '38 Laga • Promosi 1–2 ke 2. Bundesliga + Play-off Promosi (3)', season: store.seasonLabel },
  { id: 'de_u19_nachwuchsliga' as GermanLeagueUiKey, icon: '🌱', name: 'U19 DFB-Nachwuchsliga - Championship Path', statusComp: 'Development', participants: '24 Tim U19 (4 Grup × 6)', info: '10 Laga Grup + 16 Besar Endrunde • Deutscher A-Junioren-Meister', season: store.seasonLabel },
])

const germanyCupRows = computed(() => [
  {
    id: 'de_dfb_pokal' as GermanCupUiKey,
    icon: '🏆',
    name: 'DFB-Pokal',
    category: 'Piala Domestik',
    participants: '56 Klub (18 BL + 18 2.BL + 20 3.Liga)',
    info: 'Putaran 1: 48 Tim + 8 Bye Top Bundesliga • 1 Leg (ET+Pen) • Final Netral',
    status: store.germanCups?.dfbPokal.championClubId
      ? `Juara: ${store.clubMap[store.germanCups.dfbPokal.championClubId]?.shortName}`
      : 'Berjalan',
  },
  {
    id: 'de_dfl_supercup' as GermanCupUiKey,
    icon: '🥇',
    name: 'DFL-Supercup',
    category: 'Piala Super',
    participants: '2 Klub (Juara Bundesliga vs Juara DFB-Pokal)',
    info: 'Laga Tunggal Pembuka Musim • 90 Menit + Penalti',
    status: store.germanCups?.dflSupercup.championClubId
      ? `Juara: ${store.clubMap[store.germanCups.dflSupercup.championClubId]?.shortName}`
      : 'Berjalan',
  },
])

function openGermanCompetition(comp: GermanLeagueUiKey) {
  selectedGermanLeague.value = comp
  if (comp === 'de_u19_nachwuchsliga') selectedGermanU19Tab.value = 'de_u19_a'
  germanyDetailSection.value = 'standings'
  germanyMatchdayFilter.value = 'all'
  viewMode.value = 'germany_detail'
}

function openGermanCup(cup: GermanCupUiKey) {
  selectedGermanCup.value = cup
  germanyCupSection.value = 'bracket'
  selectedGermanyCupRound.value = cup === 'de_dfl_supercup' ? 'final' : 'r1'
  viewMode.value = 'germany_cup_detail'
}

const germanyStandings = computed(() => {
  const comp = activeGermanCompetition.value
  if (comp === 'de_u19_ko') return []
  return store.getSortedStandings(comp)
})

const germanyMatchdayOptions = computed(() => {
  const mds = new Set<number>()
  const comp = activeGermanCompetition.value
  for (const f of store.fixtures) {
    if (f.competition === comp) mds.add(f.matchday)
  }
  return Array.from(mds).sort((a, b) => a - b)
})

const germanyFixtures = computed(() => {
  const comp = activeGermanCompetition.value
  return store.fixtures
    .filter((f) => f.competition === comp)
    .filter((f) => {
      if (germanyMatchdayFilter.value !== 'all' && f.matchday !== germanyMatchdayFilter.value) return false
      if (germanyScheduleFilter.value === 'upcoming') return !f.played
      if (germanyScheduleFilter.value === 'played') return f.played
      return true
    })
    .slice(0, germanyMatchdayFilter.value === 'all' ? 140 : 60)
})

const germanyCupRoundOptions = computed(() => {
  if (selectedGermanCup.value === 'de_dfl_supercup') {
    return [{ key: 'final', label: 'Final DFL-Supercup' }]
  }
  return [
    { key: 'r1', label: 'Putaran 1 (48 Tim)' },
    { key: 'r2', label: 'Putaran 2 (32 Tim)' },
    { key: 'r16', label: '16 Besar' },
    { key: 'qf', label: 'Perempat Final' },
    { key: 'sf', label: 'Semifinal' },
    { key: 'final', label: 'Final' },
  ]
})

const germanyCupTiesForRound = computed(() => {
  const cupState =
    selectedGermanCup.value === 'de_dfl_supercup'
      ? store.germanCups?.dflSupercup
      : store.germanCups?.dfbPokal
  return (cupState?.ties ?? []).filter((t) => t.roundKey === selectedGermanyCupRound.value)
})

const germanyCupFixtures = computed(() =>
  store.fixtures.filter((f) => f.competition === selectedGermanCup.value)
)

function getGermanyZoneClass(idx: number): string {
  const comp = activeGermanCompetition.value
  if (comp === 'de_bundesliga') {
    if (idx === 0) return 'border-l-4 border-l-emerald-500'
    if (idx === 15) return 'border-l-4 border-l-amber-500'
    if (idx >= 16) return 'border-l-4 border-l-rose-500'
  } else if (comp === 'de_2_bundesliga') {
    if (idx < 2) return 'border-l-4 border-l-emerald-500'
    if (idx === 2) return 'border-l-4 border-l-sky-500'
    if (idx === 15) return 'border-l-4 border-l-amber-500'
    if (idx >= 16) return 'border-l-4 border-l-rose-500'
  } else if (comp === 'de_3_liga') {
    if (idx < 2) return 'border-l-4 border-l-emerald-500'
    if (idx === 2) return 'border-l-4 border-l-sky-500'
  } else if (comp.startsWith('de_u19_')) {
    if (idx < 4) return 'border-l-4 border-l-emerald-500'
  }
  return ''
}

// ==================== PRANCIS (4 KASTA SENIOR + U19 + 2 PIALA DOMESTIK) ====================
type FrenchLeagueUiKey = 'fr_ligue_1' | 'fr_ligue_2' | 'fr_ligue_3' | 'fr_national_1' | 'fr_national_u19'
type FrenchCupUiKey = 'fr_coupe_de_france' | 'fr_trophee_des_champions'
type FrenchNational1Tab = 'fr_national_1_a' | 'fr_national_1_b' | 'fr_national_1_c'
type FrenchU19Tab = 'fr_u19_a' | 'fr_u19_b' | 'fr_u19_c' | 'fr_u19_d' | 'fr_u19_ko'
const selectedFrenchLeague = ref<FrenchLeagueUiKey>('fr_ligue_1')
const selectedFrenchN1Tab = ref<FrenchNational1Tab>('fr_national_1_a')
const selectedFrenchU19Tab = ref<FrenchU19Tab>('fr_u19_a')
const activeFrenchCompetition = computed<CompetitionType>(() => {
  if (selectedFrenchLeague.value === 'fr_national_1') return selectedFrenchN1Tab.value
  if (selectedFrenchLeague.value === 'fr_national_u19') return selectedFrenchU19Tab.value
  return selectedFrenchLeague.value
})
const selectedFrenchCup = ref<FrenchCupUiKey>('fr_coupe_de_france')
const franceDetailSection = ref<'standings' | 'schedule' | 'player_stats' | 'awards'>('standings')
const franceScheduleFilter = ref<'all' | 'upcoming' | 'played'>('all')
const franceMatchdayFilter = ref<number | 'all'>('all')
const franceCupSection = ref<'bracket' | 'schedule' | 'player_stats' | 'awards'>('bracket')
const selectedFranceCupRound = ref<string>('qual')

const franceLeagueRows = computed(() => [
  { id: 'fr_ligue_1' as FrenchLeagueUiKey, icon: '👑', name: 'Ligue 1', statusComp: 'Profesional', participants: '18 Klub', info: '34 Laga • Juara (1) • Barrage Degradasi (16) • Degradasi 17–18 ke Ligue 2', season: store.seasonLabel },
  { id: 'fr_ligue_2' as FrenchLeagueUiKey, icon: '⚽', name: 'Ligue 2', statusComp: 'Profesional', participants: '18 Klub', info: '34 Laga • Promosi 1–2 • Play-off 3–5 → Barrage • Barrage Degradasi (16) • Degradasi 17–18', season: store.seasonLabel },
  { id: 'fr_ligue_3' as FrenchLeagueUiKey, icon: '🧭', name: 'Ligue 3', statusComp: 'Profesional', participants: '18 Klub', info: '34 Laga • Promosi 1–2 ke Ligue 2 • Barrage (3) • Degradasi 16–18 ke National 1', season: store.seasonLabel },
  { id: 'fr_national_1' as FrenchLeagueUiKey, icon: '🛡️', name: 'Championnat National 1', statusComp: 'Semi-Profesional', participants: '49 Klub (Grup A:16, B:16, C:17)', info: '30/30/32 Laga • Juara Grup Promosi ke Ligue 3 (Tim Reserve dilarang promosi)', season: store.seasonLabel },
  { id: 'fr_national_u19' as FrenchLeagueUiKey, icon: '🌱', name: 'Championnat National U19', statusComp: 'Development', participants: '56 Tim U19 (4 Grup × 14)', info: '26 Laga Grup + Play-off 8 Besar Nasional (Perempat Final → Final)', season: store.seasonLabel },
])

const franceCupRows = computed(() => [
  {
    id: 'fr_coupe_de_france' as FrenchCupUiKey,
    icon: '🏆',
    name: 'Coupe de France',
    category: 'Piala Domestik',
    participants: '91 Klub Senior Non-Reserve (L1–N1)',
    info: '1 Leg Gugur • L1 Masuk 64 Besar • Imbang 90\' langsung Adu Penalti (Final pakai ET)',
    status: store.frenchCups?.coupeDeFrance.championClubId
      ? `Juara: ${store.clubMap[store.frenchCups.coupeDeFrance.championClubId]?.shortName}`
      : 'Berjalan',
  },
  {
    id: 'fr_trophee_des_champions' as FrenchCupUiKey,
    icon: '🥇',
    name: 'Trophée des Champions',
    category: 'Piala Super',
    participants: '2 Klub (Juara Ligue 1 vs Juara Coupe de France)',
    info: '1 Laga Tunggal Pembuka Musim di Tempat Netral',
    status: store.frenchCups?.tropheeDesChampions.championClubId
      ? `Juara: ${store.clubMap[store.frenchCups.tropheeDesChampions.championClubId]?.shortName}`
      : 'Berjalan',
  },
])

function openFrenchCompetition(comp: FrenchLeagueUiKey) {
  selectedFrenchLeague.value = comp
  if (comp === 'fr_national_1') selectedFrenchN1Tab.value = 'fr_national_1_a'
  if (comp === 'fr_national_u19') selectedFrenchU19Tab.value = 'fr_u19_a'
  franceDetailSection.value = 'standings'
  franceMatchdayFilter.value = 'all'
  viewMode.value = 'france_detail'
}

function openFrenchCup(cup: FrenchCupUiKey) {
  selectedFrenchCup.value = cup
  franceCupSection.value = 'bracket'
  selectedFranceCupRound.value = cup === 'fr_trophee_des_champions' ? 'final' : 'qual'
  viewMode.value = 'france_cup_detail'
}

const franceStandings = computed(() => {
  const comp = activeFrenchCompetition.value
  if (comp === 'fr_u19_ko') return []
  return store.getSortedStandings(comp)
})

const franceMatchdayOptions = computed(() => {
  const mds = new Set<number>()
  const comp = activeFrenchCompetition.value
  for (const f of store.fixtures) {
    if (f.competition === comp) mds.add(f.matchday)
  }
  return Array.from(mds).sort((a, b) => a - b)
})

const franceFixtures = computed(() => {
  const comp = activeFrenchCompetition.value
  return store.fixtures
    .filter((f) => f.competition === comp)
    .filter((f) => {
      if (franceMatchdayFilter.value !== 'all' && f.matchday !== franceMatchdayFilter.value) return false
      if (franceScheduleFilter.value === 'upcoming') return !f.played
      if (franceScheduleFilter.value === 'played') return f.played
      return true
    })
    .slice(0, franceMatchdayFilter.value === 'all' ? 140 : 60)
})

const franceCupRoundOptions = computed(() => {
  if (selectedFrenchCup.value === 'fr_trophee_des_champions') {
    return [{ key: 'final', label: 'Final Trophée des Champions' }]
  }
  return [
    { key: 'qual', label: 'Kualifikasi (L3 & N1)' },
    { key: 'r128', label: '128 Besar (+L2)' },
    { key: 'r64', label: '64 Besar (+L1)' },
    { key: 'r32', label: '32 Besar' },
    { key: 'r16', label: '16 Besar' },
    { key: 'qf', label: 'Perempat Final' },
    { key: 'sf', label: 'Semifinal' },
    { key: 'final', label: 'Final' },
  ]
})

const franceCupTiesForRound = computed(() => {
  const cupState =
    selectedFrenchCup.value === 'fr_trophee_des_champions'
      ? store.frenchCups?.tropheeDesChampions
      : store.frenchCups?.coupeDeFrance
  return (cupState?.ties ?? []).filter((t: { roundKey: string }) => t.roundKey === selectedFranceCupRound.value)
})

const franceCupFixtures = computed(() =>
  store.fixtures.filter((f) => f.competition === selectedFrenchCup.value)
)

function getFranceZoneClass(idx: number): string {
  const comp = activeFrenchCompetition.value
  if (comp === 'fr_ligue_1') {
    if (idx === 0) return 'border-l-4 border-l-emerald-500'
    if (idx === 15) return 'border-l-4 border-l-amber-500'
    if (idx >= 16) return 'border-l-4 border-l-rose-500'
  } else if (comp === 'fr_ligue_2') {
    if (idx < 2) return 'border-l-4 border-l-emerald-500'
    if (idx >= 2 && idx <= 4) return 'border-l-4 border-l-sky-500'
    if (idx === 15) return 'border-l-4 border-l-amber-500'
    if (idx >= 16) return 'border-l-4 border-l-rose-500'
  } else if (comp === 'fr_ligue_3') {
    if (idx < 2) return 'border-l-4 border-l-emerald-500'
    if (idx === 2) return 'border-l-4 border-l-sky-500'
    if (idx >= 15) return 'border-l-4 border-l-rose-500'
  } else if (comp.startsWith('fr_national_1_')) {
    if (idx === 0) return 'border-l-4 border-l-emerald-500'
  } else if (comp.startsWith('fr_u19_')) {
    if (idx < 2) return 'border-l-4 border-l-emerald-500'
  }
  return ''
}

// ==================== BELANDA (3 KASTA SENIOR + O21 + 2 PIALA DOMESTIK) ====================
type DutchLeagueUiKey = 'nl_eredivisie' | 'nl_eerste_divisie' | 'nl_tweede_divisie' | 'nl_o21'
type DutchCupUiKey = 'nl_knvb_beker' | 'nl_johan_cruyff_shield'
type DutchO21Tab = 'nl_o21_fall' | 'nl_o21_spring' | 'nl_o21_final'
const selectedDutchLeague = ref<DutchLeagueUiKey>('nl_eredivisie')
const selectedDutchO21Tab = ref<DutchO21Tab>('nl_o21_fall')
const activeDutchCompetition = computed<CompetitionType>(() => {
  if (selectedDutchLeague.value === 'nl_o21') return selectedDutchO21Tab.value
  return selectedDutchLeague.value
})
const selectedDutchCup = ref<DutchCupUiKey>('nl_knvb_beker')
const dutchDetailSection = ref<'standings' | 'schedule' | 'player_stats' | 'awards'>('standings')
const dutchScheduleFilter = ref<'all' | 'upcoming' | 'played'>('all')
const dutchMatchdayFilter = ref<number | 'all'>('all')
const dutchCupSection = ref<'bracket' | 'schedule' | 'player_stats' | 'awards'>('bracket')
const selectedDutchCupRound = ref<string>('r1')

const dutchLeagueRows = computed(() => [
  { id: 'nl_eredivisie' as DutchLeagueUiKey, icon: '👑', name: 'Eredivisie', statusComp: 'Profesional', participants: '18 Klub', info: '34 Laga • Juara (1) • Na-competitie (16) • Degradasi 17–18 ke Eerste Divisie', season: store.seasonLabel },
  { id: 'nl_eerste_divisie' as DutchLeagueUiKey, icon: '⚽', name: 'Eerste Divisie', statusComp: 'Profesional', participants: '20 Klub (termasuk 4 Jong)', info: '38 Laga • Promosi 1–2 (Non-Jong) • Na-competitie 2 Leg • Degradasi ke Tweede Divisie', season: store.seasonLabel },
  { id: 'nl_tweede_divisie' as DutchLeagueUiKey, icon: '🛡️', name: 'Tweede Divisie', statusComp: 'Semi-Profesional', participants: '18 Klub (termasuk 2 Jong)', info: '34 Laga • Promosi 1–2 (Non-Jong) • Play-off Jong vs Juara O21 • Degradasi 17–18', season: store.seasonLabel },
  { id: 'nl_o21' as DutchLeagueUiKey, icon: '🌱', name: 'O21 Divisie 1', statusComp: 'Development', participants: '8 Tim O21', info: 'Najaarscompetitie (14 Laga) + Voorjaarscompetitie (14 Laga) + Final Nasional', season: store.seasonLabel },
])

const dutchCupRows = computed(() => [
  {
    id: 'nl_knvb_beker' as DutchCupUiKey,
    icon: '🏆',
    name: 'KNVB Beker',
    category: 'Piala Domestik',
    participants: '50 Klub Utama Non-Jong (Eredivisie–Tweede Divisie)',
    info: '1 Leg Gugur (ET + Penalti) • Eredivisie Masuk Babak 2 / 32 Besar • Final di De Kuip',
    status: store.dutchCups?.knvbBeker.championClubId
      ? `Juara: ${store.clubMap[store.dutchCups.knvbBeker.championClubId]?.shortName}`
      : 'Berjalan',
  },
  {
    id: 'nl_johan_cruyff_shield' as DutchCupUiKey,
    icon: '🥇',
    name: 'Johan Cruyff Shield',
    category: 'Piala Super',
    participants: '2 Klub (Juara Eredivisie vs Juara KNVB Beker)',
    info: '1 Laga Tunggal Pembuka Musim Belanda',
    status: store.dutchCups?.johanCruyffShield.championClubId
      ? `Juara: ${store.clubMap[store.dutchCups.johanCruyffShield.championClubId]?.shortName}`
      : 'Berjalan',
  },
])

function openDutchCompetition(comp: DutchLeagueUiKey) {
  selectedDutchLeague.value = comp
  if (comp === 'nl_o21') selectedDutchO21Tab.value = 'nl_o21_fall'
  dutchDetailSection.value = 'standings'
  dutchMatchdayFilter.value = 'all'
  viewMode.value = 'netherlands_detail'
}

function openDutchCup(cup: DutchCupUiKey) {
  selectedDutchCup.value = cup
  dutchCupSection.value = 'bracket'
  selectedDutchCupRound.value = cup === 'nl_johan_cruyff_shield' ? 'final' : 'r1'
  viewMode.value = 'netherlands_cup_detail'
}

const dutchStandings = computed(() => {
  const comp = activeDutchCompetition.value
  if (comp === 'nl_o21_final') return []
  return store.getSortedStandings(comp)
})

const dutchMatchdayOptions = computed(() => {
  const mds = new Set<number>()
  const comp = activeDutchCompetition.value
  for (const f of store.fixtures) {
    if (f.competition === comp) mds.add(f.matchday)
  }
  return Array.from(mds).sort((a, b) => a - b)
})

const dutchFixtures = computed(() => {
  const comp = activeDutchCompetition.value
  return store.fixtures
    .filter((f) => f.competition === comp)
    .filter((f) => {
      if (dutchMatchdayFilter.value !== 'all' && f.matchday !== dutchMatchdayFilter.value) return false
      if (dutchScheduleFilter.value === 'upcoming') return !f.played
      if (dutchScheduleFilter.value === 'played') return f.played
      return true
    })
    .slice(0, dutchMatchdayFilter.value === 'all' ? 140 : 60)
})

const dutchCupRoundOptions = computed(() => {
  if (selectedDutchCup.value === 'nl_johan_cruyff_shield') {
    return [{ key: 'final', label: 'Final Johan Cruyff Shield' }]
  }
  return [
    { key: 'r1', label: 'Babak 1 (Tier 2 & 3)' },
    { key: 'playin', label: 'Play-in' },
    { key: 'r32', label: 'Babak 2 / 32 Besar (+Eredivisie)' },
    { key: 'r16', label: '16 Besar' },
    { key: 'qf', label: 'Perempat Final' },
    { key: 'sf', label: 'Semifinal' },
    { key: 'final', label: 'Final (De Kuip)' },
  ]
})

const dutchCupTiesForRound = computed(() => {
  const cupState =
    selectedDutchCup.value === 'nl_johan_cruyff_shield'
      ? store.dutchCups?.johanCruyffShield
      : store.dutchCups?.knvbBeker
  return (cupState?.ties ?? []).filter((t: { roundKey: string }) => t.roundKey === selectedDutchCupRound.value)
})

const dutchCupFixtures = computed(() =>
  store.fixtures.filter((f) => f.competition === selectedDutchCup.value)
)

function getDutchZoneClass(idx: number): string {
  const comp = activeDutchCompetition.value
  if (comp === 'nl_eredivisie') {
    if (idx === 0) return 'border-l-4 border-l-emerald-500'
    if (idx === 15) return 'border-l-4 border-l-amber-500'
    if (idx >= 16) return 'border-l-4 border-l-rose-500'
  } else if (comp === 'nl_eerste_divisie') {
    if (idx < 2) return 'border-l-4 border-l-emerald-500'
    if (idx >= 2 && idx <= 7) return 'border-l-4 border-l-sky-500'
    if (idx >= 18) return 'border-l-4 border-l-rose-500'
  } else if (comp === 'nl_tweede_divisie') {
    if (idx < 2) return 'border-l-4 border-l-emerald-500'
    if (idx >= 16) return 'border-l-4 border-l-rose-500'
  } else if (comp === 'nl_o21_fall' || comp === 'nl_o21_spring') {
    if (idx === 0) return 'border-l-4 border-l-emerald-500'
  }
  return ''
}

// ==================== KOREA SELATAN (4 KASTA SENIOR + 2 PIALA DOMESTIK) ====================
type KoreaLeagueUiKey = 'kr_k_league_1' | 'kr_k_league_2' | 'kr_k3_league' | 'kr_k4_league'
type KoreaCupUiKey = 'kr_korea_cup' | 'kr_super_cup'
type KoreaK1SplitTab = 'kr_k_league_1' | 'kr_k_league_1_final_a' | 'kr_k_league_1_final_b'
const selectedKoreaLeague = ref<KoreaLeagueUiKey>('kr_k_league_1')
const selectedKoreaK1Tab = ref<KoreaK1SplitTab>('kr_k_league_1')
const activeKoreaCompetition = computed<CompetitionType>(() => {
  if (selectedKoreaLeague.value === 'kr_k_league_1') return selectedKoreaK1Tab.value
  return selectedKoreaLeague.value
})
const selectedKoreaCup = ref<KoreaCupUiKey>('kr_korea_cup')
const koreaDetailSection = ref<'standings' | 'schedule' | 'player_stats' | 'awards'>('standings')
const koreaScheduleFilter = ref<'all' | 'upcoming' | 'played'>('all')
const koreaMatchdayFilter = ref<number | 'all'>('all')
const koreaCupSection = ref<'bracket' | 'schedule' | 'player_stats' | 'awards'>('bracket')
const selectedKoreaCupRound = ref<string>('r1')

const koreaLeagueRows = computed(() => [
  { id: 'kr_k_league_1' as KoreaLeagueUiKey, icon: '👑', name: 'K League 1', statusComp: 'Profesional', participants: '12 Klub', info: '33 Laga Reguler + Split Final A/B (Total 38 Laga) • PO (10–11) • Degradasi (12)', season: store.seasonLabel },
  { id: 'kr_k_league_2' as KoreaLeagueUiKey, icon: '⚽', name: 'K League 2', statusComp: 'Profesional', participants: '17 Klub', info: '32 Laga • Juara Promosi • P2 & PO P3–5 ke Play-off K1', season: store.seasonLabel },
  { id: 'kr_k3_league' as KoreaLeagueUiKey, icon: '🛡️', name: 'K3 League', statusComp: 'Semi-Profesional', participants: '14 Klub', info: '26 Laga • Degradasi P14 ke K4 League', season: store.seasonLabel },
  { id: 'kr_k4_league' as KoreaLeagueUiKey, icon: '🌱', name: 'K4 League', statusComp: 'Semi-Profesional', participants: '13 Klub (termasuk 5 Tim B)', info: '24 Laga • Promosi ke K3 League (Non-Tim B)', season: store.seasonLabel },
])

const koreaCupRows = computed(() => [
  {
    id: 'kr_korea_cup' as KoreaCupUiKey,
    icon: '🏆',
    name: 'Korea Cup',
    category: 'Piala Domestik',
    participants: '51 Klub Utama Non-Tim B (K1–K4)',
    info: '1 Leg s/d Perempat Final • Semifinal 2 Leg • Final 1 Leg Netral',
    status: store.koreanCups?.koreaCup.championClubId
      ? `Juara: ${store.clubMap[store.koreanCups.koreaCup.championClubId]?.shortName}`
      : 'Berjalan',
  },
  {
    id: 'kr_super_cup' as KoreaCupUiKey,
    icon: '🥇',
    name: 'Korean Super Cup',
    category: 'Piala Super',
    participants: '2 Klub (Juara K League 1 vs Juara Korea Cup)',
    info: '1 Laga Tunggal Pembuka Musim Korea Selatan',
    status: store.koreanCups?.superCup.championClubId
      ? `Juara: ${store.clubMap[store.koreanCups.superCup.championClubId]?.shortName}`
      : 'Berjalan',
  },
])

function openKoreaCompetition(comp: KoreaLeagueUiKey) {
  selectedKoreaLeague.value = comp
  if (comp === 'kr_k_league_1') selectedKoreaK1Tab.value = 'kr_k_league_1'
  koreaDetailSection.value = 'standings'
  koreaMatchdayFilter.value = 'all'
  viewMode.value = 'south_korea_detail'
}

function openKoreaCup(cup: KoreaCupUiKey) {
  selectedKoreaCup.value = cup
  koreaCupSection.value = 'bracket'
  selectedKoreaCupRound.value = cup === 'kr_super_cup' ? 'final' : 'r1'
  viewMode.value = 'south_korea_cup_detail'
}

const koreaStandings = computed(() => store.getSortedStandings(activeKoreaCompetition.value))

const koreaMatchdayOptions = computed(() => {
  const mds = new Set<number>()
  const comp = activeKoreaCompetition.value
  for (const f of store.fixtures) {
    if (f.competition === comp) mds.add(f.matchday)
  }
  return Array.from(mds).sort((a, b) => a - b)
})

const koreaFixtures = computed(() => {
  const comp = activeKoreaCompetition.value
  return store.fixtures
    .filter((f) => f.competition === comp)
    .filter((f) => {
      if (koreaMatchdayFilter.value !== 'all' && f.matchday !== koreaMatchdayFilter.value) return false
      if (koreaScheduleFilter.value === 'upcoming') return !f.played
      if (koreaScheduleFilter.value === 'played') return f.played
      return true
    })
    .slice(0, koreaMatchdayFilter.value === 'all' ? 140 : 60)
})

const koreaCupRoundOptions = computed(() => {
  if (selectedKoreaCup.value === 'kr_super_cup') {
    return [{ key: 'final', label: 'Final Korean Super Cup' }]
  }
  return [
    { key: 'r1', label: 'Putaran 1 (K3 & K4)' },
    { key: 'r2', label: 'Putaran 2 (+K2)' },
    { key: 'r3', label: 'Putaran 3 (+K1)' },
    { key: 'r16', label: '16 Besar (+Tim AFC)' },
    { key: 'qf', label: 'Perempat Final' },
    { key: 'sf', label: 'Semifinal (2 Leg)' },
    { key: 'final', label: 'Final' },
  ]
})

const koreaCupTiesForRound = computed(() => {
  const cupState =
    selectedKoreaCup.value === 'kr_super_cup'
      ? store.koreanCups?.superCup
      : store.koreanCups?.koreaCup
  return (cupState?.ties ?? []).filter((t: { roundKey: string }) => t.roundKey === selectedKoreaCupRound.value)
})

const koreaCupFixtures = computed(() =>
  store.fixtures.filter((f) => f.competition === selectedKoreaCup.value)
)

function getKoreaZoneClass(idx: number): string {
  const comp = activeKoreaCompetition.value
  if (comp === 'kr_k_league_1' || comp === 'kr_k_league_1_final_a' || comp === 'kr_k_league_1_final_b') {
    if (comp === 'kr_k_league_1') {
      if (idx === 0) return 'border-l-4 border-l-emerald-500'
      if (idx >= 9 && idx <= 10) return 'border-l-4 border-l-amber-500'
      if (idx >= 11) return 'border-l-4 border-l-rose-500'
    } else if (comp === 'kr_k_league_1_final_a' && idx === 0) {
      return 'border-l-4 border-l-emerald-500'
    } else if (comp === 'kr_k_league_1_final_b') {
      if (idx >= 3 && idx <= 4) return 'border-l-4 border-l-amber-500'
      if (idx >= 5) return 'border-l-4 border-l-rose-500'
    }
  } else if (comp === 'kr_k_league_2') {
    if (idx === 0) return 'border-l-4 border-l-emerald-500'
    if (idx >= 1 && idx <= 4) return 'border-l-4 border-l-sky-500'
  } else if (comp === 'kr_k3_league') {
    if (idx >= 13) return 'border-l-4 border-l-rose-500'
  } else if (comp === 'kr_k4_league') {
    if (idx < 2) return 'border-l-4 border-l-emerald-500'
  }
  return ''
}

// ==================== ARAB SAUDI (2 KASTA LIGA + 2 PIALA DOMESTIK) ====================
type SaudiLeagueUiKey = 'sa_pro_league' | 'sa_first_division'
type SaudiCupUiKey = 'sa_kings_cup' | 'sa_super_cup'
const selectedSaudiLeague = ref<SaudiLeagueUiKey>('sa_pro_league')
const selectedSaudiCup = ref<SaudiCupUiKey>('sa_kings_cup')
const saudiDetailSection = ref<'standings' | 'schedule' | 'player_stats' | 'awards'>('standings')
const saudiScheduleFilter = ref<'all' | 'upcoming' | 'played'>('all')
const saudiMatchdayFilter = ref<number | 'all'>('all')
const saudiCupSection = ref<'bracket' | 'schedule' | 'player_stats' | 'awards'>('bracket')
const selectedSaudiCupRound = ref<string>('r32')

const saudiLeagueRows = computed(() => [
  { id: 'sa_pro_league' as SaudiLeagueUiKey, icon: '👑', name: 'Saudi Pro League', statusComp: 'Profesional', participants: '18 Klub', info: '34 Laga • Juara (1) • Degradasi 16–18 ke First Division • Maks 10 Asing Skuad / 8 DSP', season: store.seasonLabel },
  { id: 'sa_first_division' as SaudiLeagueUiKey, icon: '⚽', name: 'Saudi First Division League (Yelo)', statusComp: 'Profesional', participants: '18 Klub', info: '34 Laga • Promosi 1–2 + Play-off Promosi (3–6) • Maks 10 Asing Skuad / 8 DSP', season: store.seasonLabel },
])

const saudiCupRows = computed(() => [
  {
    id: 'sa_kings_cup' as SaudiCupUiKey,
    icon: '🏆',
    name: "King's Cup",
    category: 'Piala Domestik',
    participants: '32 Klub (18 SPL + Top 14 First Division)',
    info: '32 Besar → Final (1 Leg, ET+Pen, Final Netral)',
    status: store.saudiCups?.kingsCup.championClubId
      ? `Juara: ${store.clubMap[store.saudiCups.kingsCup.championClubId]?.shortName}`
      : 'Berjalan',
  },
  {
    id: 'sa_super_cup' as SaudiCupUiKey,
    icon: '🥇',
    name: 'Saudi Super Cup',
    category: 'Piala Super',
    participants: '4 Klub (Juara & Runner-up SPL & King\'s Cup)',
    info: 'Semifinal → Final Awal Musim (1 Leg, Tempat Netral)',
    status: store.saudiCups?.superCup.championClubId
      ? `Juara: ${store.clubMap[store.saudiCups.superCup.championClubId]?.shortName}`
      : 'Berjalan',
  },
])

function openSaudiCompetition(comp: SaudiLeagueUiKey) {
  selectedSaudiLeague.value = comp
  saudiDetailSection.value = 'standings'
  saudiMatchdayFilter.value = 'all'
  viewMode.value = 'saudi_detail'
}

function openSaudiCup(cup: SaudiCupUiKey) {
  selectedSaudiCup.value = cup
  saudiCupSection.value = 'bracket'
  selectedSaudiCupRound.value = cup === 'sa_super_cup' ? 'sf' : 'r32'
  viewMode.value = 'saudi_cup_detail'
}

const saudiStandings = computed(() => store.getSortedStandings(selectedSaudiLeague.value))

const saudiMatchdayOptions = computed(() => {
  const mds = new Set<number>()
  for (const f of store.fixtures) {
    if (f.competition === selectedSaudiLeague.value) mds.add(f.matchday)
  }
  return Array.from(mds).sort((a, b) => a - b)
})

const saudiFixtures = computed(() =>
  store.fixtures
    .filter((f) => f.competition === selectedSaudiLeague.value)
    .filter((f) => {
      if (saudiMatchdayFilter.value !== 'all' && f.matchday !== saudiMatchdayFilter.value) return false
      if (saudiScheduleFilter.value === 'upcoming') return !f.played
      if (saudiScheduleFilter.value === 'played') return f.played
      return true
    })
    .slice(0, saudiMatchdayFilter.value === 'all' ? 140 : 60)
)

const saudiCupRoundOptions = computed(() => {
  if (selectedSaudiCup.value === 'sa_super_cup') {
    return [
      { key: 'sf', label: 'Semifinal (4 Tim)' },
      { key: 'final', label: 'Final' },
    ]
  }
  return [
    { key: 'r32', label: '32 Besar' },
    { key: 'r16', label: '16 Besar' },
    { key: 'qf', label: 'Perempat Final' },
    { key: 'sf', label: 'Semifinal' },
    { key: 'final', label: 'Final' },
  ]
})

const saudiCupTiesForRound = computed(() => {
  const cupState =
    selectedSaudiCup.value === 'sa_super_cup'
      ? store.saudiCups?.superCup
      : store.saudiCups?.kingsCup
  return (cupState?.ties ?? []).filter((t) => t.roundKey === selectedSaudiCupRound.value)
})

const saudiCupFixtures = computed(() =>
  store.fixtures.filter((f) => f.competition === selectedSaudiCup.value)
)

function getSaudiZoneClass(idx: number): string {
  if (selectedSaudiLeague.value === 'sa_pro_league') {
    if (idx === 0) return 'border-l-4 border-l-emerald-500'
    if (idx >= 15) return 'border-l-4 border-l-rose-500'
  } else {
    if (idx < 2) return 'border-l-4 border-l-emerald-500'
    if (idx >= 2 && idx <= 5) return 'border-l-4 border-l-sky-500'
  }
  return ''
}

// ==================== MAROKO (2 KASTA LIGA + 2 PIALA DOMESTIK) ====================
type MoroccoLeagueUiKey = 'ma_botola_pro' | 'ma_botola_2'
type MoroccoCupUiKey = 'ma_coupe_du_trone' | 'ma_coupe_excellence'
const selectedMoroccoLeague = ref<MoroccoLeagueUiKey>('ma_botola_pro')
const selectedMoroccoCup = ref<MoroccoCupUiKey>('ma_coupe_du_trone')
const moroccoDetailSection = ref<'standings' | 'schedule' | 'player_stats' | 'awards'>('standings')
const moroccoScheduleFilter = ref<'all' | 'upcoming' | 'played'>('all')
const moroccoMatchdayFilter = ref<number | 'all'>('all')
const moroccoCupSection = ref<'bracket' | 'schedule' | 'player_stats' | 'awards'>('bracket')
const selectedMoroccoCupRound = ref<string>('r32')

const africaRows = computed(() => [
  {
    id: 'morocco' as const,
    flagCountry: 'Morocco',
    name: 'Maroko',
    subRegion: 'Afrika Utara (UNAF / CAF)',
    category: '2 Kasta Liga & 2 Piala Domestik',
    participants: '32 Klub',
    season: store.seasonLabel,
    status: store.seasonFinished ? 'Selesai' : 'Berjalan',
  },
])

const moroccoLeagueRows = computed(() => [
  { id: 'ma_botola_pro' as MoroccoLeagueUiKey, icon: '👑', name: 'Botola Pro Inwi', statusComp: 'Profesional', participants: '16 Klub', info: '30 Laga • Juara (1) • Play-off 13–14 (2 Leg) • Degradasi 15–16 ke Botola Pro 2', season: store.seasonLabel },
  { id: 'ma_botola_2' as MoroccoLeagueUiKey, icon: '⚽', name: 'Botola Pro 2', statusComp: 'Profesional', participants: '16 Klub', info: '30 Laga • Promosi 1–2 • Play-off Promosi 3–4 (2 Leg vs #13–14 Botola Pro)', season: store.seasonLabel },
])

const moroccoCupRows = computed(() => [
  {
    id: 'ma_coupe_du_trone' as MoroccoCupUiKey,
    icon: '🏆',
    name: 'Coupe du Trône',
    category: 'Piala Domestik',
    participants: '32 Klub (16 Botola Pro + 16 Botola Pro 2)',
    info: '32 Besar → Final (1 Leg, ET+Pen, Final Netral)',
    status: store.moroccoCups?.coupeDuTrone.championClubId
      ? `Juara: ${store.clubMap[store.moroccoCups.coupeDuTrone.championClubId]?.shortName}`
      : 'Berjalan',
  },
  {
    id: 'ma_coupe_excellence' as MoroccoCupUiKey,
    icon: '🌱',
    name: "Coupe d'Excellence",
    category: 'Piala U-23 / Jeda Internasional',
    participants: '32 Klub (16 Botola Pro + 16 Botola Pro 2)',
    info: 'Jeda FIFA Matchday • Wajib Min. 10 U-23 di 20 DSP & 6 U-23 di Lapangan',
    status: store.moroccoCups?.coupeExcellence.championClubId
      ? `Juara: ${store.clubMap[store.moroccoCups.coupeExcellence.championClubId]?.shortName}`
      : 'Berjalan',
  },
])

function openMoroccoCompetition(comp: MoroccoLeagueUiKey) {
  selectedMoroccoLeague.value = comp
  moroccoDetailSection.value = 'standings'
  moroccoMatchdayFilter.value = 'all'
  viewMode.value = 'morocco_detail'
}

function openMoroccoCup(cup: MoroccoCupUiKey) {
  selectedMoroccoCup.value = cup
  moroccoCupSection.value = 'bracket'
  selectedMoroccoCupRound.value = 'r32'
  viewMode.value = 'morocco_cup_detail'
}

const moroccoStandings = computed(() => store.getSortedStandings(selectedMoroccoLeague.value))

const moroccoMatchdayOptions = computed(() => {
  const mds = new Set<number>()
  for (const f of store.fixtures) {
    if (f.competition === selectedMoroccoLeague.value) mds.add(f.matchday)
  }
  return Array.from(mds).sort((a, b) => a - b)
})

const moroccoFixtures = computed(() =>
  store.fixtures
    .filter((f) => f.competition === selectedMoroccoLeague.value)
    .filter((f) => {
      if (moroccoMatchdayFilter.value !== 'all' && f.matchday !== moroccoMatchdayFilter.value) return false
      if (moroccoScheduleFilter.value === 'upcoming') return !f.played
      if (moroccoScheduleFilter.value === 'played') return f.played
      return true
    })
    .slice(0, moroccoMatchdayFilter.value === 'all' ? 140 : 60)
)

const moroccoCupRoundOptions = [
  { key: 'r32', label: '32 Besar' },
  { key: 'r16', label: '16 Besar' },
  { key: 'qf', label: 'Perempat Final' },
  { key: 'sf', label: 'Semifinal' },
  { key: 'final', label: 'Final' },
]

const moroccoCupTiesForRound = computed(() => {
  const cupState =
    selectedMoroccoCup.value === 'ma_coupe_excellence'
      ? store.moroccoCups?.coupeExcellence
      : store.moroccoCups?.coupeDuTrone
  return (cupState?.ties ?? []).filter((t) => t.roundKey === selectedMoroccoCupRound.value)
})

const moroccoCupFixtures = computed(() =>
  store.fixtures.filter((f) => f.competition === selectedMoroccoCup.value)
)

// ==================== ARGENTINA (2 KASTA LIGA + 4 PIALA + PROYECCIÓN) ====================
type ArgentinaLeagueUiKey = 'ar_liga_profesional' | 'ar_primera_nacional' | 'ar_proyeccion'
type ArgentinaCupUiKey = 'ar_copa_argentina' | 'ar_trofeo_campeones' | 'ar_supercopa_argentina' | 'ar_supercopa_internacional'
const selectedArgentinaLeague = ref<ArgentinaLeagueUiKey>('ar_liga_profesional')
const selectedArgentinaCup = ref<ArgentinaCupUiKey>('ar_copa_argentina')
const argentinaDetailSection = ref<'standings' | 'schedule' | 'playoffs' | 'player_stats' | 'awards'>('standings')
const argentinaSubTab = ref<'apertura_a' | 'apertura_b' | 'clausura_a' | 'clausura_b' | 'tabla_anual' | 'promedios' | 'pn_a' | 'pn_b' | 'proy_a' | 'proy_b'>('apertura_a')
const argentinaScheduleFilter = ref<'all' | 'upcoming' | 'played'>('all')
const argentinaCupSection = ref<'bracket' | 'schedule' | 'player_stats' | 'awards'>('bracket')

const argentinaLeagueRows = computed(() => [
  { id: 'ar_liga_profesional' as ArgentinaLeagueUiKey, icon: '👑', name: 'Liga Profesional de Fútbol', statusComp: 'Profesional', participants: '30 Klub (Zona A & B)', info: 'Apertura & Clausura (Play-off Top 8) • Degradasi 2 Tim (Tabla Anual & Promedios)', season: store.seasonLabel },
  { id: 'ar_primera_nacional' as ArgentinaLeagueUiKey, icon: '⚽', name: 'Primera Nacional', statusComp: 'Profesional', participants: '36 Klub (2 Zona × 18)', info: '34 Laga • Final Juara Zona + Play-off Reducido (2 Promosi)', season: store.seasonLabel },
  { id: 'ar_proyeccion' as ArgentinaLeagueUiKey, icon: '🌱', name: 'Copa LPF Proyección Clausura', statusComp: 'Development', participants: '30 Tim Reserve/U-21', info: 'Zona A & B (15 Tim) + Play-off Top 4 hingga Final', season: store.seasonLabel },
])

const argentinaCupRows = computed(() => [
  {
    id: 'ar_copa_argentina' as ArgentinaCupUiKey,
    icon: '🏆',
    name: 'Copa Argentina',
    category: 'Piala Domestik (64 Tim)',
    participants: '64 Klub (30 LPF + 34 Primera Nacional)',
    info: '64 Besar → Final (1 Leg Netral, Adu Penalti)',
    status: store.argentinaCups?.copaArgentina.championClubId
      ? `Juara: ${store.clubMap[store.argentinaCups.copaArgentina.championClubId]?.shortName}`
      : 'Berjalan',
  },
  {
    id: 'ar_trofeo_campeones' as ArgentinaCupUiKey,
    icon: '🥇',
    name: 'Trofeo de Campeones',
    category: 'Piala Juara',
    participants: 'Juara Apertura vs Juara Clausura',
    info: '1 Laga Tunggal di Tempat Netral',
    status: store.argentinaCups?.trofeoCampeones.championClubId
      ? `Juara: ${store.clubMap[store.argentinaCups.trofeoCampeones.championClubId]?.shortName}`
      : 'Menunggu Juara Apertura & Clausura',
  },
  {
    id: 'ar_supercopa_argentina' as ArgentinaCupUiKey,
    icon: '⚡',
    name: 'Supercopa Argentina',
    category: 'Piala Super',
    participants: 'Juara Trofeo de Campeones vs Copa Argentina',
    info: '1 Laga Tunggal di Tempat Netral',
    status: store.argentinaCups?.supercopaArgentina.championClubId
      ? `Juara: ${store.clubMap[store.argentinaCups.supercopaArgentina.championClubId]?.shortName}`
      : 'Berjalan',
  },
  {
    id: 'ar_supercopa_internacional' as ArgentinaCupUiKey,
    icon: '🌎',
    name: 'Supercopa Internacional',
    category: 'Piala Super',
    participants: 'Juara Trofeo de Campeones vs #1 Tabla Anual',
    info: '1 Laga Tunggal di Tempat Netral',
    status: store.argentinaCups?.supercopaInternacional.championClubId
      ? `Juara: ${store.clubMap[store.argentinaCups.supercopaInternacional.championClubId]?.shortName}`
      : 'Berjalan',
  },
])

function openArgentinaCompetition(comp: ArgentinaLeagueUiKey) {
  selectedArgentinaLeague.value = comp
  argentinaDetailSection.value = 'standings'
  argentinaSubTab.value = comp === 'ar_liga_profesional' ? 'apertura_a' : comp === 'ar_primera_nacional' ? 'pn_a' : 'proy_a'
  viewMode.value = 'argentina_detail'
}

function openArgentinaCup(cup: ArgentinaCupUiKey) {
  selectedArgentinaCup.value = cup
  argentinaCupSection.value = 'bracket'
  viewMode.value = 'argentina_cup_detail'
}

const argentinaTablaAnual = computed(() =>
  computeTablaAnualStandings(
    store.getSortedStandings('ar_apertura_a'),
    store.getSortedStandings('ar_apertura_b'),
    store.getSortedStandings('ar_clausura_a'),
    store.getSortedStandings('ar_clausura_b')
  )
)

const argentinaPromedios = computed(() => {
  const lpfIds = store.clubs.filter((c) => c.league === 'ar_liga_profesional').map((c) => c.id)
  return computePromediosTable(lpfIds, store.argentinaPromedios ?? {}, argentinaTablaAnual.value)
})

const argentinaActiveCompKey = computed<CompetitionType>(() => {
  if (selectedArgentinaLeague.value === 'ar_primera_nacional') {
    return argentinaSubTab.value === 'pn_b' ? 'ar_pn_b' : 'ar_pn_a'
  }
  if (selectedArgentinaLeague.value === 'ar_proyeccion') {
    return argentinaSubTab.value === 'proy_b' ? 'ar_proyeccion_b' : 'ar_proyeccion_a'
  }
  if (argentinaSubTab.value === 'apertura_b') return 'ar_apertura_b'
  if (argentinaSubTab.value === 'clausura_a') return 'ar_clausura_a'
  if (argentinaSubTab.value === 'clausura_b') return 'ar_clausura_b'
  return 'ar_apertura_a'
})

const argentinaStandings = computed(() => store.getSortedStandings(argentinaActiveCompKey.value))

const argentinaFixtures = computed(() => {
  const comp = argentinaActiveCompKey.value
  return store.fixtures
    .filter((f) => {
      if (f.competition !== comp) return false
      if (argentinaScheduleFilter.value === 'upcoming') return !f.played
      if (argentinaScheduleFilter.value === 'played') return f.played
      return true
    })
    .sort((a, b) => a.week - b.week)
})

const argentinaCupTies = computed(() => {
  if (selectedArgentinaCup.value === 'ar_trofeo_campeones') return store.argentinaCups?.trofeoCampeones.ties ?? []
  if (selectedArgentinaCup.value === 'ar_supercopa_argentina') return store.argentinaCups?.supercopaArgentina.ties ?? []
  if (selectedArgentinaCup.value === 'ar_supercopa_internacional') return store.argentinaCups?.supercopaInternacional.ties ?? []
  return store.argentinaCups?.copaArgentina.ties ?? []
})

const argentinaCupFixtures = computed(() =>
  store.fixtures.filter((f) => f.competition === selectedArgentinaCup.value).sort((a, b) => a.week - b.week)
)

function getMoroccoZoneClass(idx: number): string {
  if (selectedMoroccoLeague.value === 'ma_botola_pro') {
    if (idx === 0) return 'border-l-4 border-l-emerald-500'
    if (idx === 12 || idx === 13) return 'border-l-4 border-l-amber-500'
    if (idx >= 14) return 'border-l-4 border-l-rose-500'
  } else {
    if (idx < 2) return 'border-l-4 border-l-emerald-500'
    if (idx === 2 || idx === 3) return 'border-l-4 border-l-sky-500'
  }
  return ''
}

const spainStandings = computed(() => store.getSortedStandings(activeSpanishLeague.value))
const spainMatchdayOptions = computed(() => {
  const mds = new Set<number>()
  for (const f of store.fixtures) {
    if (f.competition === activeSpanishLeague.value) mds.add(f.matchday)
  }
  return Array.from(mds).sort((a, b) => a - b)
})
const spainFixtures = computed(() => {
  const lg = activeSpanishLeague.value
  const poComp =
    lg === 'es_laliga2'
      ? 'es_laliga2_playoff'
      : lg === 'es_primera_fed_g1' || lg === 'es_primera_fed_g2'
        ? 'es_primera_fed_playoff'
        : null
  return store.fixtures
    .filter((f) => f.competition === lg || (poComp && f.competition === poComp))
    .filter((f) => {
      if (spainMatchdayFilter.value !== 'all' && f.matchday !== spainMatchdayFilter.value) return false
      if (spainScheduleFilter.value === 'upcoming') return !f.played
      if (spainScheduleFilter.value === 'played') return f.played
      return true
    })
    .sort((a, b) => a.week - b.week || a.matchday - b.matchday)
    .slice(0, spainMatchdayFilter.value === 'all' ? 140 : 60)
})
const spainPlayoffMatches = computed(() => {
  const lg = activeSpanishLeague.value
  if (lg === 'es_laliga') return null
  const br = store.spanishPlayoffs?.[lg]
  if (!br) return null
  const getF = (id?: string) => (id ? store.fixtures.find((f) => f.id === id) : undefined)
  return { bracket: br, sf1: getF(br.sf1Id), sf2: getF(br.sf2Id), final: getF(br.finalId) }
})
const activeSpanishCupState = computed(() =>
  selectedSpanishCup.value === 'es_supercopa' ? store.spanishCups.supercopa : store.spanishCups.copaDelRey
)
const activeSpanishCupRoundMeta = computed(() =>
  selectedSpanishCup.value === 'es_supercopa' ? SUPERCOPA_ROUNDS : COPA_DEL_REY_ROUNDS
)
const activeSpanishCupTies = computed(() =>
  activeSpanishCupState.value.ties.filter((t) => t.roundKey === selectedSpainCupRound.value)
)

function getSpainZoneClass(idx: number): string {
  const lg = activeSpanishLeague.value
  if (lg === 'es_laliga') {
    if (idx === 0) return 'border-l-4 border-l-amber-400'
    if (idx < 4) return 'border-l-4 border-l-sky-500'
    if (idx >= 17) return 'border-l-4 border-l-rose-500'
    return ''
  }
  if (lg === 'es_laliga2') {
    if (idx < 2) return 'border-l-4 border-l-emerald-500'
    if (idx < 6) return 'border-l-4 border-l-sky-500'
    if (idx >= 18) return 'border-l-4 border-l-rose-500'
    return ''
  }
  if (idx === 0) return 'border-l-4 border-l-emerald-500'
  if (idx >= 1 && idx <= 4) return 'border-l-4 border-l-sky-500'
  return ''
}

// ==================== AMERIKA SELATAN -> BRASIL ====================
const selectedBrazilianLeague = ref<BrazilianLeagueKey>('br_serie_a')
const selectedSerieCTab = ref<'br_serie_c_a' | 'br_serie_c_b' | 'br_serie_c_c' | 'br_serie_c_final'>('br_serie_c_a')
const selectedBrazilianCup = ref<BrazilianCupKey>('br_copa_do_brasil')
const brazilDetailSection = ref<'standings' | 'schedule' | 'player_stats' | 'awards'>('standings')
const brazilScheduleFilter = ref<'all' | 'upcoming' | 'played'>('all')
const brazilMatchdayFilter = ref<number | 'all'>('all')
const brazilCupSection = ref<'bracket' | 'player_stats' | 'awards'>('bracket')
const selectedBrazilCupRound = ref<string>('round_1')

const brazilLeagueRows = computed(() => [
  { id: 'br_serie_a' as BrazilianLeagueKey, icon: '👑', name: 'Série A (Brasileirão)', statusComp: 'Profesional', participants: '20 Klub', info: '38 Laga • Juara (1) • Degradasi 17–20 ke Série B', season: store.seasonLabel },
  { id: 'br_serie_b' as BrazilianLeagueKey, icon: '⚽', name: 'Série B', statusComp: 'Profesional', participants: '20 Klub', info: '38 Laga • Promosi 1–2 + Play-off 3–6 (4 Promosi) • Degradasi 17–20', season: store.seasonLabel },
  { id: 'br_serie_c' as BrazilianLeagueKey, icon: '🧭', name: 'Série C', statusComp: 'Profesional', participants: '20 Klub', info: 'Grup A (19 Laga) → Grup B & C (6 Laga) → Final • 4 Promosi', season: store.seasonLabel },
  { id: 'br_cbf_u20' as BrazilianLeagueKey, icon: '🌱', name: 'CBF Brasileiro U20', statusComp: 'Development', participants: '20 Tim U20', info: '19 Laga Reguler → QF, SF, Final (2 Leg)', season: store.seasonLabel },
])

const brazilCupRows = computed(() => [
  {
    id: 'br_copa_do_brasil' as BrazilianCupKey,
    icon: '🏆',
    name: 'Copa do Brasil',
    category: 'Piala Domestik',
    participants: '60 Klub (Série A, B & C)',
    info: 'Babak 1 (1 Leg, Kasta Rendah Home) • 32 Besar–SF (2 Leg) • Final Netral',
    status: store.brazilianCups?.copaDoBrasil.championClubId
      ? `Juara: ${store.clubMap[store.brazilianCups.copaDoBrasil.championClubId]?.shortName}`
      : 'Berjalan',
  },
  {
    id: 'br_supercopa' as BrazilianCupKey,
    icon: '🥇',
    name: 'Supercopa do Brasil',
    category: 'Piala Super',
    participants: '2 Klub (Juara Série A vs Juara Copa do Brasil)',
    info: '1 Leg di Tempat Netral',
    status: store.brazilianCups?.supercopa.championClubId
      ? `Juara: ${store.clubMap[store.brazilianCups.supercopa.championClubId]?.shortName}`
      : 'Berjalan',
  },
])

function openBrazilianCompetition(comp: BrazilianLeagueKey) {
  selectedBrazilianLeague.value = comp
  if (comp === 'br_serie_c') selectedSerieCTab.value = 'br_serie_c_a'
  brazilDetailSection.value = 'standings'
  brazilMatchdayFilter.value = 'all'
  viewMode.value = 'brazil_detail'
}

function openBrazilianCup(cup: BrazilianCupKey) {
  selectedBrazilianCup.value = cup
  brazilCupSection.value = 'bracket'
  selectedBrazilCupRound.value = cup === 'br_supercopa' ? 'final' : 'round_1'
  viewMode.value = 'brazil_cup_detail'
}

const activeBrazilComp = computed<CompetitionType>(() => {
  if (selectedBrazilianLeague.value === 'br_serie_c') return selectedSerieCTab.value
  return selectedBrazilianLeague.value
})
const brazilStandings = computed(() => {
  if (selectedBrazilianLeague.value === 'br_serie_c' && selectedSerieCTab.value === 'br_serie_c_final') return []
  return store.getSortedStandings(activeBrazilComp.value)
})
const brazilMatchdayOptions = computed(() => {
  const mds = new Set<number>()
  for (const f of store.fixtures) {
    if (f.competition === activeBrazilComp.value) mds.add(f.matchday)
  }
  return Array.from(mds).sort((a, b) => a - b)
})
const brazilFixtures = computed(() => {
  const lg = activeBrazilComp.value
  const extraComp =
    selectedBrazilianLeague.value === 'br_serie_b'
      ? 'br_serie_b_playoff'
      : selectedBrazilianLeague.value === 'br_cbf_u20'
        ? 'br_cbf_u20_ko'
        : null
  return store.fixtures
    .filter((f) => f.competition === lg || (extraComp && f.competition === extraComp))
    .filter((f) => {
      if (brazilMatchdayFilter.value !== 'all' && f.matchday !== brazilMatchdayFilter.value) return false
      if (brazilScheduleFilter.value === 'upcoming') return !f.played
      if (brazilScheduleFilter.value === 'played') return f.played
      return true
    })
    .sort((a, b) => a.week - b.week || a.matchday - b.matchday)
    .slice(0, brazilMatchdayFilter.value === 'all' ? 140 : 60)
})
const serieCFinalFixture = computed(() =>
  store.brazilianSerieC?.finalFixtureId
    ? store.fixtures.find((f) => f.id === store.brazilianSerieC.finalFixtureId)
    : undefined
)
const serieBPlayoffMatches = computed(() => {
  if (selectedBrazilianLeague.value !== 'br_serie_b') return null
  const br = store.brazilianSerieBPlayoff
  if (!br?.created) return null
  return {
    sf1: br.sf1Id ? store.fixtures.find((f) => f.id === br.sf1Id) : undefined,
    sf2: br.sf2Id ? store.fixtures.find((f) => f.id === br.sf2Id) : undefined,
  }
})
const activeBrazilianCupState = computed(() =>
  selectedBrazilianCup.value === 'br_supercopa' ? store.brazilianCups.supercopa : store.brazilianCups.copaDoBrasil
)
const activeBrazilianCupRoundMeta = computed(() =>
  selectedBrazilianCup.value === 'br_supercopa' ? SUPERCOPA_BR_ROUNDS : COPA_DO_BRASIL_ROUNDS
)
const activeBrazilianCupTies = computed(() =>
  activeBrazilianCupState.value.ties.filter((t) => t.roundKey === selectedBrazilCupRound.value)
)
function getBrazilZoneClass(idx: number): string {
  const lg = selectedBrazilianLeague.value
  if (lg === 'br_serie_a') {
    if (idx === 0) return 'border-l-4 border-l-amber-400'
    if (idx >= 16) return 'border-l-4 border-l-rose-500'
    return ''
  }
  if (lg === 'br_serie_b') {
    if (idx < 2) return 'border-l-4 border-l-emerald-500'
    if (idx < 6) return 'border-l-4 border-l-sky-500'
    if (idx >= 16) return 'border-l-4 border-l-rose-500'
    return ''
  }
  if (lg === 'br_serie_c') {
    if (selectedSerieCTab.value === 'br_serie_c_a') {
      if (idx < 8) return 'border-l-4 border-l-sky-500'
      return ''
    }
    if (selectedSerieCTab.value === 'br_serie_c_b' || selectedSerieCTab.value === 'br_serie_c_c') {
      if (idx < 2) return 'border-l-4 border-l-emerald-500'
      return ''
    }
  }
  if (lg === 'br_cbf_u20' && idx < 8) return 'border-l-4 border-l-sky-500'
  return ''
}

const englishCompRows = computed(() => [
  { id: 'en_premier_league' as EnglishLeagueKey, tierNum: 1, icon: '👑', name: 'Premier League', tier: 'Profesional', participants: '20 Klub', info: '38 Laga • Degradasi 3 Klub (18–20)', season: store.seasonLabel, status: 'Berjalan' },
  { id: 'en_championship' as EnglishLeagueKey, tierNum: 2, icon: '⚽', name: 'EFL Championship', tier: 'Profesional', participants: '24 Klub', info: '46 Laga • Promosi 1–2 + Play-off 3–6 • Degradasi 22–24', season: store.seasonLabel, status: 'Berjalan' },
  { id: 'en_league_one' as EnglishLeagueKey, tierNum: 3, icon: '⚽', name: 'EFL League One', tier: 'Profesional', participants: '24 Klub', info: '46 Laga • Promosi 1–2 + Play-off 3–6 • Degradasi 21–24', season: store.seasonLabel, status: 'Berjalan' },
  { id: 'en_league_two' as EnglishLeagueKey, tierNum: 4, icon: '⚽', name: 'EFL League Two', tier: 'Profesional', participants: '24 Klub', info: '46 Laga • Promosi 1–3 + Play-off 4–7 • Degradasi 23–24', season: store.seasonLabel, status: 'Berjalan' },
  { id: 'en_national_league' as EnglishLeagueKey, tierNum: 5, icon: '⚽', name: 'National League', tier: 'Semi-Profesional', participants: '24 Klub', info: '46 Laga • Promosi 1 + Play-off 2–5 • Degradasi 21–24', season: store.seasonLabel, status: 'Berjalan' },
  { id: 'en_national_league_6' as EnglishLeagueKey, tierNum: 6, icon: '🧭', name: 'National League North / South', tier: 'Semi-Profesional', participants: '48 Klub (2 Grup)', info: '46 Laga • North & South • Promosi 1 + PO 2–5 • Degradasi 22–24', season: store.seasonLabel, status: 'Berjalan' },
  { id: 'en_premier_league_2' as EnglishLeagueKey, tierNum: null, icon: '🧪', name: 'Premier League 2', tier: 'Development', participants: '30 Tim U21', info: 'Liga 1 musim penuh • 30 tim • Tanpa promosi/degradasi', season: store.seasonLabel, status: 'Berjalan' },
])

function openEnglishCompetition(comp: EnglishLeagueKey) {
  selectedEnglishLeague.value = comp
  englishDetailSection.value = 'standings'
  englishMatchdayFilter.value = 'all'
  viewMode.value = 'english_detail'
}

const englishCupRows = computed(() => [
  {
    id: 'en_fa_cup' as EnglishCupKey,
    icon: '🏆',
    name: 'FA Cup',
    category: 'Piala Domestik',
    participants: '164 Klub (Tier 1–6)',
    info: 'Kualifikasi Sep–Okt • Putaran 1–5 • Final Mei',
    season: store.seasonLabel,
    status: store.englishCups.faCup.championClubId
      ? `Juara: ${store.clubMap[store.englishCups.faCup.championClubId]?.shortName}`
      : 'Berjalan',
  },
  {
    id: 'en_carabao_cup' as EnglishCupKey,
    icon: '🥤',
    name: 'Carabao Cup (EFL Cup)',
    category: 'Piala Liga',
    participants: '92 Klub (Tier 1–4)',
    info: 'Putaran 1–4 • Perempat Final • Final Feb/Mar',
    season: store.seasonLabel,
    status: store.englishCups.carabaoCup.championClubId
      ? `Juara: ${store.clubMap[store.englishCups.carabaoCup.championClubId]?.shortName}`
      : 'Berjalan',
  },
  {
    id: 'en_community_shield' as EnglishCupKey,
    icon: '🛡️',
    name: 'FA Community Shield',
    category: 'Piala Super Pembuka',
    participants: '2 Klub (Juara PL vs FA Cup)',
    info: '1 Laga Pembuka Musim • Awal Agustus (Penalti jika imbang)',
    season: store.seasonLabel,
    status: store.englishCups.communityShield.championClubId
      ? `Juara: ${store.clubMap[store.englishCups.communityShield.championClubId]?.shortName}`
      : 'Pembuka Musim',
  },
])

function openEnglishCup(cup: EnglishCupKey) {
  selectedEnglishCup.value = cup
  englishCupSection.value = 'bracket'
  const st =
    cup === 'en_fa_cup'
      ? store.englishCups.faCup
      : cup === 'en_carabao_cup'
        ? store.englishCups.carabaoCup
        : store.englishCups.communityShield
  selectedEnglishCupRound.value = st.currentRoundKey || (cup === 'en_fa_cup' ? 'qual_1' : cup === 'en_carabao_cup' ? 'round_1' : 'final')
  viewMode.value = 'english_cup_detail'
}

const activeEnglishCupState = computed(() =>
  selectedEnglishCup.value === 'en_fa_cup'
    ? store.englishCups.faCup
    : selectedEnglishCup.value === 'en_carabao_cup'
      ? store.englishCups.carabaoCup
      : store.englishCups.communityShield
)

const activeEnglishCupRounds = computed(() => {
  const seen = new Map<string, string>()
  for (const t of activeEnglishCupState.value.ties) {
    if (!seen.has(t.roundKey)) seen.set(t.roundKey, t.roundLabel.replace(' (Bye)', ''))
  }
  return Array.from(seen.entries()).map(([key, label]) => ({ key, label }))
})

const activeEnglishCupTies = computed(() =>
  activeEnglishCupState.value.ties.filter((t) => t.roundKey === selectedEnglishCupRound.value)
)

const englishCupFixtures = computed(() =>
  store.fixtures
    .filter((f) => f.competition === selectedEnglishCup.value)
    .filter((f) => {
      if (englishScheduleFilter.value === 'upcoming') return !f.played
      if (englishScheduleFilter.value === 'played') return f.played
      return true
    })
    .sort((a, b) => a.week - b.week)
    .slice(0, 100)
)

const englishStandings = computed(() => store.getSortedStandings(activeEnglishLeague.value))

const englishMatchdayFilter = ref<number | 'all'>('all')

const englishMatchdayOptions = computed(() => {
  const league = activeEnglishLeague.value
  const mds = new Set<number>()
  for (const f of store.fixtures) {
    if (f.competition === league) mds.add(f.matchday)
  }
  return Array.from(mds).sort((a, b) => a - b)
})

const englishFixtures = computed(() => {
  const league = activeEnglishLeague.value
  const poComp =
    league === 'en_championship'
      ? 'en_championship_playoff'
      : league === 'en_league_one'
        ? 'en_league_one_playoff'
        : league === 'en_league_two'
          ? 'en_league_two_playoff'
          : league === 'en_national_league'
            ? 'en_national_league_playoff'
            : league === 'en_national_league_north'
              ? 'en_national_league_north_playoff'
              : league === 'en_national_league_south'
                ? 'en_national_league_south_playoff'
                : null
  return store.fixtures
    .filter((f) => f.competition === league || (poComp && f.competition === poComp))
    .filter((f) => {
      if (englishMatchdayFilter.value !== 'all' && f.matchday !== englishMatchdayFilter.value) return false
      if (englishScheduleFilter.value === 'upcoming') return !f.played
      if (englishScheduleFilter.value === 'played') return f.played
      return true
    })
    .sort((a, b) => a.week - b.week || (a.isMidweek ? 1 : 0) - (b.isMidweek ? 1 : 0) || a.matchday - b.matchday)
    .slice(0, englishMatchdayFilter.value === 'all' ? 180 : 100)
})

const englishPlayoffMatches = computed(() => {
  if (
    activeEnglishLeague.value === 'en_premier_league' ||
    activeEnglishLeague.value === 'en_premier_league_2'
  ) return null
  const br = store.englishPlayoffs[activeEnglishLeague.value]
  const getF = (id?: string) => (id ? store.fixtures.find((f) => f.id === id) : undefined)
  return {
    bracket: br,
    sf1L1: getF(br.sf1Leg1Id),
    sf1L2: getF(br.sf1Leg2Id),
    sf2L1: getF(br.sf2Leg1Id),
    sf2L2: getF(br.sf2Leg2Id),
    final: getF(br.finalId),
  }
})

function getEnglishZoneClass(idx: number): string {
  const lg = activeEnglishLeague.value
  if (lg === 'en_premier_league_2') {
    return idx === 0 ? 'border-l-4 border-l-emerald-600 bg-emerald-950/15' : ''
  }
  if (lg === 'en_premier_league') {
    if (idx === 0) return 'border-l-4 border-l-amber-400'
    if (idx >= 17) return 'border-l-4 border-l-rose-500'
    return ''
  }
  if (lg === 'en_championship') {
    if (idx <= 1) return 'border-l-4 border-l-emerald-600 bg-emerald-950/15'
    if (idx >= 2 && idx <= 5) return 'border-l-4 border-l-lime-400'
    if (idx >= 21) return 'border-l-4 border-l-rose-500'
    return ''
  }
  if (lg === 'en_league_one') {
    if (idx <= 1) return 'border-l-4 border-l-emerald-600 bg-emerald-950/15'
    if (idx >= 2 && idx <= 5) return 'border-l-4 border-l-lime-400'
    if (idx >= 20) return 'border-l-4 border-l-rose-500'
    return ''
  }
  if (lg === 'en_league_two') {
    if (idx <= 2) return 'border-l-4 border-l-emerald-600 bg-emerald-950/15'
    if (idx >= 3 && idx <= 6) return 'border-l-4 border-l-lime-400'
    if (idx >= 22) return 'border-l-4 border-l-rose-500'
    return ''
  }
  if (lg === 'en_national_league') {
    if (idx === 0) return 'border-l-4 border-l-emerald-600 bg-emerald-950/15'
    if (idx >= 1 && idx <= 4) return 'border-l-4 border-l-lime-400'
    if (idx >= 20) return 'border-l-4 border-l-rose-500'
    return ''
  }
  // en_national_league_north & en_national_league_south
  if (idx === 0) return 'border-l-4 border-l-emerald-600 bg-emerald-950/15'
  if (idx >= 1 && idx <= 4) return 'border-l-4 border-l-lime-400'
  if (idx >= 21) return 'border-l-4 border-l-rose-500'
  return ''
}

// Modular Asia Countries / Competitions (extensible for ACL / other Asian nations)
const asiaRows = computed(() => [
  {
    id: 'indonesia' as const,
    flagCountry: 'Indonesia',
    name: 'Indonesia',
    subRegion: 'Asia Tenggara (AFF)',
    category: 'Liga & Piala (4 Kompetisi)',
    participants: '62 Klub',
    season: store.seasonLabel,
    status: store.seasonFinished ? 'Selesai' : 'Berjalan',
  },
  {
    id: 'japan' as const,
    flagCountry: 'Japan',
    name: 'Jepang',
    subRegion: 'Asia Timur (EAFF)',
    category: '4 Kasta Liga & 2 Piala Domestik',
    participants: '76 Klub',
    season: store.seasonLabel,
    status: store.seasonFinished ? 'Selesai' : 'Berjalan',
  },
  {
    id: 'south_korea' as const,
    flagCountry: 'South Korea',
    name: 'Korea Selatan',
    subRegion: 'Asia Timur (EAFF)',
    category: '4 Kasta Liga & 2 Piala Domestik',
    participants: '56 Klub',
    season: store.seasonLabel,
    status: store.seasonFinished ? 'Selesai' : 'Berjalan',
  },
  {
    id: 'saudi' as const,
    flagCountry: 'Saudi Arabia',
    name: 'Arab Saudi',
    subRegion: 'Asia Barat (WAFF)',
    category: '2 Kasta Liga & 2 Piala Domestik',
    participants: '36 Klub',
    season: store.seasonLabel,
    status: store.seasonFinished ? 'Selesai' : 'Berjalan',
  },
])

// International Ranking & Tournament State
const intlSubTab = ref<'menu' | 'tournaments' | 'ranking' | 'history'>('menu')
watch(viewMode, (val) => {
  if (val === 'international') {
    intlSubTab.value = 'menu'
    selectedIntlTournamentId.value = ''
  }
})
watch(intlSubTab, (val) => {
  if (val === 'tournaments') selectedIntlTournamentId.value = ''
})
const selectedIntlTournamentId = ref<string>('')
const confFilter = ref<'ALL' | Confederation>('ALL')
const nationSearch = ref('')
const natPage = ref(1)
const NAT_PAGE_SIZE = 10

const activeNationalHighlightId = computed(() => {
  if (store.manager.nationalTeamId) return store.manager.nationalTeamId
  if (store.userClub) {
    const clubLeague = store.userClub.league
    if (clubLeague.startsWith('en_')) return 'nat_eng'
    if (clubLeague.startsWith('jp_')) return 'nat_jpn'
    if (clubLeague.startsWith('es_')) return 'nat_esp'
    if (clubLeague.startsWith('it_')) return 'nat_ita'
    if (clubLeague.startsWith('br_')) return 'nat_bra'
  }
  return 'nat_idn'
})

const intlCycleYear = computed(
  () => store.internationalSystem?.cycleYear ?? getCycleYearIndex(store.seasonYear)
)
const intlTournaments = computed(() => store.internationalSystem?.tournaments ?? [])

function selectTournamentHost(
  tournamentId: string,
  level: 'FIFA' | Confederation,
  seasonYear: number
): NationalTeam | null {
  const pool = [...store.nationalTeams]
    .filter((t) => (level === 'FIFA' ? t.fifaRanking <= 40 : t.confederation === level && t.reputation >= 65))
    .sort((a, b) => a.fifaRanking - b.fifaRanking)
  const fallbackPool = pool.length > 0 ? pool : store.nationalTeams.filter((t) => level === 'FIFA' || t.confederation === level)
  if (fallbackPool.length === 0) return null
  const seed = tournamentId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) + seasonYear * 7
  return fallbackPool[seed % Math.min(fallbackPool.length, 16)] ?? fallbackPool[0]!
}

const TOURNAMENT_META_NOTES: Record<string, { formatSlot: string; integrationNote?: string }> = {
  fifa_wc_senior: { formatSlot: '48 Tim • 12 Grup', integrationNote: '46 Langsung + 2 Play-off' },
  fifa_wc_u20: { formatSlot: '24 Tim • 6 Grup', integrationNote: 'Simulasi Otomatis' },
  fifa_wc_u17: { formatSlot: '48 Tim • 12 Grup', integrationNote: 'Simulasi Otomatis' },
  afc_asian_cup: { formatSlot: '24 Tim • 6 Grup', integrationNote: '18 WCQ R3 + 6 Kualifikasi' },
  uefa_euro: { formatSlot: '24 Tim • 6 Grup', integrationNote: 'Host + 20 Grup + 3 Via UNL' },
  uefa_nations_league: { formatSlot: '55 Tim • Divisi A–D', integrationNote: 'Promosi/Degradasi + PO' },
  conmebol_copa_america: { formatSlot: '16 Tim • 4 Grup', integrationNote: '10 CONMEBOL + 6 CONCACAF' },
  concacaf_gold_cup: { formatSlot: '16 Tim • 4 Grup', integrationNote: 'Via CNL + Prelims' },
  concacaf_nations_league: { formatSlot: '35 Tim • Divisi A–C', integrationNote: 'Promosi/Degradasi + Gold Cup' },
  caf_afcon: { formatSlot: '24 Tim • 6 Grup', integrationNote: 'Kualifikasi 54 Tim' },
  ofc_nations_cup: { formatSlot: '8 Tim • 2 Grup', integrationNote: '7 Langsung + 1 Kualifikasi' },
}

const allIntlTournamentRows = computed(() => {
  const cy = intlCycleYear.value
  const activeMap = new Map(intlTournaments.value.map((t) => [t.id, t]))
  return INTERNATIONAL_CALENDAR_CONFIG.tournaments.map((cfg) => {
    const isActive = cfg.cycleYears.includes(cy)
    const scheduleTiming =
      cfg.format === 'nations_league'
        ? `${(cfg.groupWindow ?? []).join(', ')} → ${cfg.qfWindow ?? cfg.finalWindow ?? ''}${cfg.finalMonth ? ` → ${cfg.finalMonth}` : ''}`
        : `${cfg.startMonth ?? 'Jun'} (${cfg.durationWeeks ?? 4} mgg)`
    const meta = TOURNAMENT_META_NOTES[cfg.id]
    const host =
      cfg.format === 'nations_league'
        ? null
        : selectTournamentHost(cfg.id, cfg.level, store.seasonYear)
    return {
      id: cfg.id,
      name: cfg.name,
      level: cfg.level,
      age: cfg.age,
      formatSlot: meta?.formatSlot ?? `${cfg.teamCount} Tim`,
      integrationNote: meta?.integrationNote ?? '',
      host,
      scheduleLabel: `Siklus ${cfg.cycleYears.join(', ')} • ${scheduleTiming}`,
      isActive,
      activeInstance: activeMap.get(cfg.id) ?? null,
    }
  })
})

const confederationQualRows = computed(() => {
  const cy = intlCycleYear.value
  return [
    {
      id: 'qual_afc_asian_cup',
      name: 'AFC Asian Cup Qualifiers R3',
      level: 'AFC' as const,
      age: 'Senior' as const,
      formatSlot: '24 Tim • 6 Grup (6 Tiket)',
      scheduleLabel: 'Siklus 1 • Menuju Asian Cup',
      isActive: cy === 1,
      targetTournamentId: 'afc_asian_cup',
    },
    {
      id: 'qual_uefa_euro',
      name: 'UEFA Euro Qualifiers (+ Play-off UNL)',
      level: 'UEFA' as const,
      age: 'Senior' as const,
      formatSlot: '54 Tim → 20 Grup + 3 Via UNL',
      scheduleLabel: 'Siklus 2 • Menuju UEFA Euro',
      isActive: cy === 2,
      targetTournamentId: 'uefa_euro',
    },
    {
      id: 'qual_concacaf_gold',
      name: 'CONCACAF Gold Cup Prelims',
      level: 'CONCACAF' as const,
      age: 'Senior' as const,
      formatSlot: 'Via CNL + Prelims → 16 Tim',
      scheduleLabel: 'Siklus 1, 3 • Menuju Gold Cup',
      isActive: cy === 1 || cy === 3,
      targetTournamentId: 'concacaf_gold_cup',
    },
    {
      id: 'qual_caf_afcon',
      name: 'CAF AFCON Qualifiers',
      level: 'CAF' as const,
      age: 'Senior' as const,
      formatSlot: '54 Tim → 24 Tim Final',
      scheduleLabel: 'Siklus 1, 3 • Menuju AFCON',
      isActive: cy === 1 || cy === 3,
      targetTournamentId: 'caf_afcon',
    },
    {
      id: 'qual_ofc_nations',
      name: 'OFC Nations Cup Qualifiers',
      level: 'OFC' as const,
      age: 'Senior' as const,
      formatSlot: '4 Tim → 1 Tiket Sisa',
      scheduleLabel: 'Siklus 2 • Menuju OFC Cup',
      isActive: cy === 2,
      targetTournamentId: 'ofc_nations_cup',
    },
  ]
})
const selectedWcConfTab = ref<Confederation | 'INTERCONTINENTAL'>('AFC')
const selectedWcRoundNum = ref<number>(1)
const wcQualState = computed(() => store.internationalSystem?.wcQualification ?? null)
const activeWcConfState = computed(() => {
  if (!wcQualState.value || selectedWcConfTab.value === 'INTERCONTINENTAL') return null
  return wcQualState.value.confederations[selectedWcConfTab.value] ?? null
})
const activeWcRoundState = computed(() => {
  if (!activeWcConfState.value) return null
  return (
    activeWcConfState.value.rounds.find((r) => r.roundNumber === selectedWcRoundNum.value) ??
    activeWcConfState.value.rounds[activeWcConfState.value.rounds.length - 1] ??
    null
  )
})
watch(selectedWcConfTab, () => {
  selectedWcRoundNum.value = activeWcConfState.value?.currentRound ?? 1
})

const selectedNlTab = ref<'A' | 'B' | 'C' | 'D' | 'FINALS' | 'AWARDS'>('A')
const selectedIntlDetailTab = ref<'groups' | 'bracket' | 'schedule' | 'awards'>('groups')
watch(selectedIntlTournamentId, () => {
  selectedNlTab.value = 'A'
  selectedIntlDetailTab.value = 'groups'
})

const activeIntlTournament = computed(() => {
  if (!selectedIntlTournamentId.value || selectedIntlTournamentId.value === 'wc_qualification') return null
  return intlTournaments.value.find((t) => t.id === selectedIntlTournamentId.value) ?? null
})
const intlTeamMap = computed(() => {
  const map: Record<string, NationalTeam> = {}
  for (const nt of store.nationalTeams) map[nt.id] = nt
  return map
})

const filteredNations = computed(() => {
  return [...store.nationalTeams]
    .sort((a, b) => a.fifaRanking - b.fifaRanking)
    .filter((nt) => {
      if (confFilter.value !== 'ALL' && nt.confederation !== confFilter.value) return false
      if (nationSearch.value.trim()) {
        const q = nationSearch.value.toLowerCase()
        if (!nt.name.toLowerCase().includes(q) && !nt.nationality.toLowerCase().includes(q)) return false
      }
      return true
    })
})

const totalNatPages = computed(() => Math.max(1, Math.ceil(filteredNations.value.length / NAT_PAGE_SIZE)))

const pagedNations = computed(() => {
  const start = (natPage.value - 1) * NAT_PAGE_SIZE
  return filteredNations.value.slice(start, start + NAT_PAGE_SIZE)
})

// Indonesia Competitions List
type IndoCompKey = 'super_league' | 'championship' | 'liga_nusantara' | 'id_epa_one_u20' | 'ileague_cup'
const selectedIndoComp = ref<IndoCompKey>('super_league')
const activeSubComp = ref<CompetitionType>('super_league')

const superLeader = computed(() => {
  const top = store.getSortedStandings('super_league')[0]
  return top ? store.clubMap[top.clubId]?.name : 'Persib Bandung'
})

const indoLeagueRows = computed(() => [
  {
    id: 'super_league' as IndoCompKey,
    tierNum: 1,
    icon: '🏆',
    name: 'Super League (Liga 1)',
    tier: 'Profesional',
    participants: '18 Klub',
    info: `Pimpinan: ${superLeader.value}`,
    season: store.seasonLabel,
    status: 'Berjalan',
  },
  {
    id: 'championship' as IndoCompKey,
    tierNum: 2,
    icon: '🛡️',
    name: 'Championship (Liga 2)',
    tier: 'Profesional',
    participants: '20 Klub',
    info: 'Grup Barat & Timur (3x Pertemuan / 27 Laga) • Sep–Mei',
    season: store.seasonLabel,
    status: 'Berjalan',
  },
  {
    id: 'liga_nusantara' as IndoCompKey,
    tierNum: 3,
    icon: '⚽',
    name: 'Liga Nusantara (Liga 3)',
    tier: 'Semi-Profesional',
    participants: '24 Klub',
    info: '3 Grup (A, B, C) + Play-off • Nov–Feb',
    season: store.seasonLabel,
    status: 'Berjalan',
  },
  {
    id: 'id_epa_one_u20' as IndoCompKey,
    tierNum: null,
    icon: '🌱',
    name: 'EPA One U20',
    tier: 'Development',
    participants: '21 Tim U20',
    info: '3 Grup (A, B, C @ 7 Tim, 32 Laga) • 8 Besar → Final',
    season: store.seasonLabel,
    status: 'Berjalan',
  },
])

const indoCupRows = computed(() => [
  {
    id: 'ileague_cup' as IndoCompKey,
    icon: '🏅',
    name: 'I.League Cup',
    category: 'Piala Domestik',
    participants: '38 Klub',
    info: 'Grup A–L & Gugur (12 Besar → Final)',
    season: store.seasonLabel,
    status: store.cup.championClubId ? `Juara: ${store.clubMap[store.cup.championClubId]?.shortName}` : 'Berjalan',
  },
])

const indoCompRows = computed(() => [...indoLeagueRows.value, ...indoCupRows.value])

const subTabsMap: Record<Exclude<IndoCompKey, 'ileague_cup'>, { id: CompetitionType; label: string }[]> = {
  super_league: [{ id: 'super_league', label: 'Klasemen Super League (18)' }],
  championship: [
    { id: 'championship_barat', label: 'Grup Barat (10)' },
    { id: 'championship_timur', label: 'Grup Timur (10)' },
    { id: 'championship_playoff_promo', label: 'Play-off Promosi & Degradasi' },
  ],
  liga_nusantara: [
    { id: 'nusantara_a', label: 'Grup A (8)' },
    { id: 'nusantara_b', label: 'Grup B (8)' },
    { id: 'nusantara_c', label: 'Grup C (8)' },
    { id: 'nusantara_playoff', label: 'Play-off Promosi & Degradasi' },
  ],
  id_epa_one_u20: [
    { id: 'id_epa_u20_a', label: 'Grup A (7)' },
    { id: 'id_epa_u20_b', label: 'Grup B (7)' },
    { id: 'id_epa_u20_c', label: 'Grup C (7)' },
    { id: 'id_epa_u20_ko', label: 'Fase Gugur (8 Besar – Final)' },
  ],
}

const champPlayoffFixtures = computed(() => {
  const po = store.championshipPlayoff
  const getFix = (id?: string) => (id ? store.fixtures.find((f) => f.id === id) : undefined)
  return {
    final: getFix(po.finalFixtureId),
    third: getFix(po.thirdPlaceFixtureId),
    releg: getFix(po.relegationFixtureId),
  }
})

const nusantaraPlayoffFixtures = computed(() =>
  store.fixtures.filter((f) => f.competition === 'nusantara_playoff')
)

type DetailSection = 'standings' | 'player_stats' | 'awards'
const detailSection = ref<DetailSection>('standings')

function openIndoCompetition(comp: IndoCompKey) {
  selectedIndoComp.value = comp
  detailSection.value = 'standings'
  if (comp !== 'ileague_cup') {
    activeSubComp.value = subTabsMap[comp][0]!.id
  }
  viewMode.value = 'indonesia_detail'
}

watch(
  () => props.initialCompetition,
  (comp) => {
    if (!comp) return
    if (comp === 'super_league') {
      selectedIndoComp.value = 'super_league'
      activeSubComp.value = 'super_league'
    } else if (comp.startsWith('championship')) {
      selectedIndoComp.value = 'championship'
      activeSubComp.value = comp
    } else if (comp.startsWith('nusantara')) {
      selectedIndoComp.value = 'liga_nusantara'
      activeSubComp.value = comp
    } else if (comp.startsWith('id_epa_u20')) {
      selectedIndoComp.value = 'id_epa_one_u20'
      activeSubComp.value = comp
    } else if (comp === 'ileague_cup') {
      selectedIndoComp.value = 'ileague_cup'
    } else if (
      comp === 'en_premier_league' ||
      comp === 'en_championship' ||
      comp === 'en_league_one' ||
      comp === 'en_league_two' ||
      comp === 'en_national_league'
    ) {
      selectedEnglishLeague.value = comp
      englishDetailSection.value = 'standings'
      viewMode.value = 'english_detail'
      return
    } else if (comp === 'en_national_league_north' || comp === 'en_national_league_south') {
      selectedEnglishLeague.value = 'en_national_league_6'
      selectedNl6Group.value = comp
      englishDetailSection.value = 'standings'
      viewMode.value = 'english_detail'
      return
    } else if (comp === 'jp_j1_league' || comp === 'jp_j2_league' || comp === 'jp_j3_league' || comp === 'jp_jfl') {
      selectedJapaneseLeague.value = comp
      japanDetailSection.value = 'standings'
      viewMode.value = 'japan_detail'
      return
    } else if (comp === 'jp_u18_east' || comp === 'jp_u18_west' || comp === 'jp_u18_final') {
      selectedJapaneseLeague.value = 'jp_prince_takamado_u18'
      if (comp !== 'jp_u18_final') selectedU18Group.value = comp
      japanDetailSection.value = 'standings'
      viewMode.value = 'japan_detail'
      return
    } else if (comp === 'jp_jleague_cup' || comp === 'jp_emperors_cup') {
      openJapaneseCup(comp)
      return
    } else if (
      comp === 'es_laliga' ||
      comp === 'es_laliga2' ||
      comp === 'es_primera_fed_g1' ||
      comp === 'es_primera_fed_g2'
    ) {
      openSpanishCompetition(comp)
      return
    } else if (comp === 'es_supercopa' || comp === 'es_copa_del_rey') {
      openSpanishCup(comp)
      return
    } else if (comp === 'br_serie_a' || comp === 'br_serie_b' || comp === 'br_cbf_u20') {
      openBrazilianCompetition(comp)
      return
    } else if (comp.startsWith('br_serie_c')) {
      openBrazilianCompetition('br_serie_c')
      if (comp === 'br_serie_c_b' || comp === 'br_serie_c_c' || comp === 'br_serie_c_final') {
        selectedSerieCTab.value = comp
      }
      return
    } else if (comp === 'br_copa_do_brasil' || comp === 'br_supercopa') {
      openBrazilianCup(comp)
      return
    } else if (comp === 'it_serie_a' || comp === 'it_serie_b' || comp === 'it_primavera_1') {
      openItalianCompetition(comp)
      return
    } else if (comp.startsWith('it_serie_c_')) {
      openItalianCompetition('it_serie_c')
      selectedItalySerieCTab.value = comp as 'it_serie_c_a' | 'it_serie_c_b' | 'it_serie_c_c'
      return
    } else if (comp === 'it_coppa_italia' || comp === 'it_supercoppa') {
      openItalianCup(comp)
      return
    } else if (comp === 'de_bundesliga' || comp === 'de_2_bundesliga' || comp === 'de_3_liga') {
      openGermanCompetition(comp)
      return
    } else if (comp === 'de_dfb_pokal' || comp === 'de_dfl_supercup') {
      openGermanCup(comp)
      return
    } else if (comp === 'fr_ligue_1' || comp === 'fr_ligue_2' || comp === 'fr_ligue_3') {
      openFrenchCompetition(comp)
      return
    } else if (comp.startsWith('fr_national_1_')) {
      openFrenchCompetition('fr_national_1')
      selectedFrenchN1Tab.value = comp as FrenchNational1Tab
      return
    } else if (comp === 'fr_coupe_de_france' || comp === 'fr_trophee_des_champions') {
      openFrenchCup(comp)
      return
    } else if (comp === 'nl_eredivisie' || comp === 'nl_eerste_divisie' || comp === 'nl_tweede_divisie' || comp.startsWith('nl_o21_')) {
      openDutchCompetition(comp.startsWith('nl_o21_') ? 'nl_o21' : (comp as DutchLeagueUiKey))
      return
    } else if (comp === 'nl_knvb_beker' || comp === 'nl_johan_cruyff_shield') {
      openDutchCup(comp)
      return
    } else if (comp === 'kr_k_league_1' || comp === 'kr_k_league_2' || comp === 'kr_k3_league' || comp === 'kr_k4_league') {
      openKoreaCompetition(comp)
      return
    } else if (comp === 'kr_k_league_1_final_a' || comp === 'kr_k_league_1_final_b') {
      openKoreaCompetition('kr_k_league_1')
      selectedKoreaK1Tab.value = comp
      return
    } else if (comp === 'kr_korea_cup' || comp === 'kr_super_cup') {
      openKoreaCup(comp)
      return
    } else if (comp === 'sa_pro_league' || comp === 'sa_first_division') {
      openSaudiCompetition(comp)
      return
    } else if (comp === 'sa_kings_cup' || comp === 'sa_super_cup') {
      openSaudiCup(comp)
      return
    } else if (comp === 'ma_botola_pro' || comp === 'ma_botola_2') {
      openMoroccoCompetition(comp)
      return
    } else if (comp === 'ma_coupe_du_trone' || comp === 'ma_coupe_excellence') {
      openMoroccoCup(comp)
      return
    } else if (comp === 'ar_apertura_a' || comp === 'ar_apertura_b' || comp === 'ar_clausura_a' || comp === 'ar_clausura_b' || comp === 'ar_liga_po') {
      openArgentinaCompetition('ar_liga_profesional')
      if (comp === 'ar_apertura_b') argentinaSubTab.value = 'apertura_b'
      else if (comp === 'ar_clausura_a') argentinaSubTab.value = 'clausura_a'
      else if (comp === 'ar_clausura_b') argentinaSubTab.value = 'clausura_b'
      return
    } else if (comp === 'ar_pn_a' || comp === 'ar_pn_b' || comp === 'ar_pn_final' || comp === 'ar_pn_reducido') {
      openArgentinaCompetition('ar_primera_nacional')
      if (comp === 'ar_pn_b') argentinaSubTab.value = 'pn_b'
      return
    } else if (comp === 'ar_proyeccion_a' || comp === 'ar_proyeccion_b' || comp === 'ar_proyeccion_ko') {
      openArgentinaCompetition('ar_proyeccion')
      if (comp === 'ar_proyeccion_b') argentinaSubTab.value = 'proy_b'
      return
    } else if (comp === 'ar_copa_argentina' || comp === 'ar_trofeo_campeones' || comp === 'ar_supercopa_argentina' || comp === 'ar_supercopa_internacional') {
      openArgentinaCup(comp)
      return
    }
    viewMode.value = 'indonesia_detail'
  },
  { immediate: true }
)

const rows = computed(() => store.getSortedStandings(activeSubComp.value))

function getZoneClass(idx: number, total: number): string {
  if (activeSubComp.value === 'super_league') {
    if (idx === 0) return 'border-l-4 border-l-amber-400'
    if (idx >= total - 3) return 'border-l-4 border-l-rose-500'
  } else if (activeSubComp.value === 'championship_barat' || activeSubComp.value === 'championship_timur') {
    if (idx === 0) return 'border-l-4 border-l-emerald-600 bg-emerald-950/15' // Rank 1 Otomatis Promosi & Final
    if (idx === 1) return 'border-l-4 border-l-lime-400' // Rank 2 Play-off Promosi / Juara 3
    if (idx === 8) return 'border-l-4 border-l-amber-500' // Rank 9 Play-off Degradasi
    if (idx >= 9) return 'border-l-4 border-l-rose-500' // Rank 10 Degradasi Otomatis
  } else if (activeSubComp.value === 'nusantara_playoff') {
    if (idx < 3) return 'border-l-4 border-l-emerald-500'
  } else if (activeSubComp.value.startsWith('nusantara_')) {
    if (idx === 0) return 'border-l-4 border-l-emerald-500' // Rank 1 Play-off Promosi
    if (idx >= total - 2) return 'border-l-4 border-l-rose-500' // Bottom 2 Degradasi
  } else if (activeSubComp.value.startsWith('id_epa_u20_') && activeSubComp.value !== 'id_epa_u20_ko') {
    if (idx <= 1) return 'border-l-4 border-l-emerald-500 bg-emerald-950/15'
    if (idx === 2) return 'border-l-4 border-l-sky-400'
  }
  return ''
}

function handleClubClick(clubId: string) {
  if (clubId !== store.manager.clubId) {
    emit('viewClub', clubId)
  }
}
</script>

<template>
  <div class="space-y-4">
    <!-- ==================== VIEW 1: ROOT /competitions ==================== -->
    <template v-if="viewMode === 'root'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h1 class="text-lg font-bold text-white tracking-tight">Kompetisi</h1>

        <div class="flex items-center gap-1.5 bg-[#111927] p-1 rounded-xl border border-slate-800">
          <button
            v-for="ft in ([{ id: 'all', l: 'Semua' }, { id: 'international', l: 'Internasional' }, { id: 'asia', l: 'Asia' }, { id: 'europe', l: 'Eropa' }, { id: 'south_america', l: 'Amerika Selatan' }, { id: 'africa', l: 'Afrika' }] as const)"
            :key="ft.id"
            @click="rootFilter = ft.id"
            :class="[
              'px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer',
              rootFilter === ft.id ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200',
            ]"
          >
            {{ ft.l }}
          </button>
        </div>
      </div>

      <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left">
            <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
              <tr>
                <th class="py-3.5 px-5 font-medium">Kompetisi</th>
                <th class="py-3.5 px-4 font-medium">Cakupan</th>
                <th class="py-3.5 px-4 font-medium">Kategori</th>
                <th class="py-3.5 px-4 font-medium">Peserta</th>
                <th class="py-3.5 px-4 font-medium">Musim</th>
                <th class="py-3.5 px-4 font-medium">Status Kompetisi</th>
                <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/70">
              <tr
                v-for="row in rootRows"
                :key="row.id"
                @click="viewMode = row.id"
                class="hover:bg-slate-800/40 transition cursor-pointer"
              >
                <td class="py-4 px-5">
                  <div class="flex items-center gap-3">
                    <span class="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center text-base">
                      {{ row.icon }}
                    </span>
                    <span class="font-bold text-sm text-white">{{ row.name }}</span>
                  </div>
                </td>
                <td class="py-4 px-4 text-slate-300">{{ row.scope }}</td>
                <td class="py-4 px-4 text-slate-300">{{ row.category }}</td>
                <td class="py-4 px-4 text-slate-300 font-medium">{{ row.participants }}</td>
                <td class="py-4 px-4 text-slate-400">{{ row.season }}</td>
                <td class="py-4 px-4">
                  <span
                    :class="[
                      'px-2.5 py-0.5 rounded-full text-[11px] font-semibold border',
                      row.status === 'Jeda Internasional'
                        ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                        : row.status === 'Segera Hadir'
                          ? 'bg-slate-800 text-slate-300 border-slate-700'
                          : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
                    ]"
                  >
                    {{ row.status }}
                  </span>
                </td>
                <td class="py-4 px-5 text-right">
                  <button
                    @click.stop="viewMode = row.id"
                    class="px-4 py-1.5 rounded-full border border-slate-600 hover:border-emerald-400 hover:text-emerald-300 text-xs font-semibold text-slate-200 transition cursor-pointer"
                  >
                    Lihat
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2: /competitions/international (TURNAMEN & RANKING TIMNAS) ==================== -->
    <template v-else-if="viewMode === 'international'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <button
            @click="intlSubTab === 'menu' ? (viewMode = 'root') : (intlSubTab = 'menu')"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> {{ intlSubTab === 'menu' ? 'Kembali ke Kompetisi' : 'Kembali ke Internasional' }}
          </button>

          <button
            @click="intlSubTab = intlSubTab === 'history' ? 'menu' : 'history'"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer transition',
              intlSubTab === 'history'
                ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                : 'bg-[#111927] border-slate-700 text-slate-300 hover:border-amber-500/50 hover:text-amber-200',
            ]"
          >
            <Trophy class="w-3.5 h-3.5" /> Arsip Juara
          </button>
        </div>

        <div class="flex items-center gap-2">
          <span class="px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-500/30 text-[11px] font-bold text-sky-300">
            Siklus 4 Tahunan • Tahun {{ store.internationalSystem?.cycleYear ?? 1 }} dari 4
          </span>
          <h2 class="text-base font-bold text-white">Kompetisi Internasional ({{ store.seasonLabel }})</h2>
        </div>
      </div>

      <!-- Daftar Menu Internasional (Tabel 2 Baris: Turnamen & Jadwal, Ranking Timnas FIFA) -->
      <div v-if="intlSubTab === 'menu'" class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden">
        <table class="w-full text-xs text-left">
          <thead class="bg-slate-900/70 text-[11px] text-slate-400 border-b border-slate-800">
            <tr>
              <th class="py-2.5 px-4 font-semibold">Menu / Fitur</th>
              <th class="py-2.5 px-4 font-semibold">Ringkasan / Info</th>
              <th class="py-2.5 px-4 text-right font-semibold">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/70">
            <tr
              v-for="tab in ([
                { id: 'tournaments', l: 'Turnamen & Jadwal', desc: `${intlTournaments.length} Turnamen Aktif • Siklus Tahun ${store.internationalSystem?.cycleYear ?? 1}/4` },
                { id: 'ranking', l: 'Ranking Timnas FIFA', desc: `${store.nationalTeams.length} Asosiasi Anggota FIFA (6 Konfederasi)` },
              ] as const)"
              :key="tab.id"
              @click="intlSubTab = tab.id"
              class="hover:bg-slate-800/40 transition cursor-pointer"
            >
              <td class="py-3 px-4 font-bold text-white">
                {{ tab.l }}
              </td>
              <td class="py-3 px-4 text-slate-400">{{ tab.desc }}</td>
              <td class="py-3 px-4 text-right">
                <button
                  @click.stop="intlSubTab = tab.id"
                  class="px-3 py-1 rounded-lg text-[11px] font-semibold border bg-slate-900 border-slate-700 text-slate-300 hover:border-sky-400 hover:text-white cursor-pointer transition"
                >
                  Buka
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- TAB A: TURNAMEN & JADWAL -->
      <template v-if="intlSubTab === 'tournaments'">
        <!-- FIFA Windows Bar -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div
            v-for="win in INTERNATIONAL_CALENDAR_CONFIG.fifaWindows"
            :key="win.id"
            :class="[
              'p-3 rounded-xl border text-xs',
              win.weeks.includes(store.currentWeek)
                ? 'bg-emerald-950/30 border-emerald-500/50 text-emerald-200'
                : 'bg-[#111927] border-slate-800 text-slate-300',
            ]"
          >
            <div class="font-bold flex items-center justify-between">
              <span>{{ win.id }} • {{ win.month }}</span>
              <span v-if="win.weeks.includes(store.currentWeek)" class="px-1.5 py-0.5 rounded bg-emerald-500/20 text-[10px] text-emerald-300">Aktif</span>
            </div>
            <div class="text-[11px] text-slate-400 mt-0.5">Maks. {{ win.maxMatches }} Laga • Minggu {{ win.weeks.join(', ') }}</div>
          </div>
        </div>

        <!-- Tabel Daftar Seluruh Turnamen Internasional + Kualifikasi -->
        <div v-if="!activeIntlTournament && selectedIntlTournamentId !== 'wc_qualification'" class="space-y-4">
          <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden">
            <div class="px-4 py-2.5 bg-slate-900/80 border-b border-slate-800 text-xs font-bold text-white">
              Turnamen Utama Internasional (11 Turnamen • Siklus {{ intlCycleYear }}/4)
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-xs text-left">
                <thead class="bg-slate-900/70 text-[11px] text-slate-400 border-b border-slate-800">
                  <tr>
                    <th class="py-2.5 px-3 font-semibold">Nama Turnamen</th>
                    <th class="py-2.5 px-3 font-semibold">Konfederasi</th>
                    <th class="py-2.5 px-3 font-semibold">Kategori</th>
                    <th class="py-2.5 px-3 font-semibold">Format / Slot</th>
                    <th class="py-2.5 px-3 font-semibold">Tuan Rumah</th>
                    <th class="py-2.5 px-3 font-semibold">Jadwal / Siklus</th>
                    <th class="py-2.5 px-3 font-semibold">Status</th>
                    <th class="py-2.5 px-3 text-right font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-800/70">
                  <tr
                    v-for="row in allIntlTournamentRows"
                    :key="row.id"
                    @click="row.isActive && row.activeInstance && (selectedIntlTournamentId = row.id)"
                    :class="[
                      'transition',
                      row.isActive && row.activeInstance ? 'hover:bg-slate-800/40 cursor-pointer' : 'opacity-80',
                    ]"
                  >
                    <td :class="['py-3 px-3 font-semibold', row.isActive ? 'text-yellow-400' : 'text-slate-300']">
                      {{ row.name }}
                    </td>
                    <td :class="['py-3 px-3', row.isActive ? 'text-yellow-400 font-semibold' : 'text-slate-400']">
                      {{ row.level }}
                    </td>
                    <td :class="['py-3 px-3', row.isActive ? 'text-yellow-400 font-semibold' : 'text-slate-400']">
                      {{ row.age }}
                    </td>
                    <td :class="['py-3 px-3', row.isActive ? 'text-yellow-300' : 'text-slate-400']">
                      {{ row.formatSlot }}
                    </td>
                    <td class="py-3 px-3">
                      <div v-if="row.host" class="flex items-center gap-1.5 text-slate-200">
                        <CountryFlag :country="row.host.isoCode || row.host.nationality" size="xs" />
                        <span class="truncate max-w-[110px]">{{ row.host.name }}</span>
                      </div>
                      <span v-else class="text-slate-500 text-[11px]">Home & Away</span>
                    </td>
                    <td :class="['py-3 px-3', row.isActive ? 'text-yellow-300' : 'text-slate-400']">
                      {{ row.scheduleLabel }}
                    </td>
                    <td class="py-3 px-3">
                      <div class="flex flex-wrap items-center gap-1">
                        <span
                          :class="[
                            'px-2 py-0.5 rounded-full text-[10px] font-bold border',
                            row.isActive
                              ? 'bg-amber-500/15 border-amber-500/40 text-yellow-400'
                              : 'bg-slate-900 border-slate-700 text-slate-500',
                          ]"
                        >
                          {{ row.isActive ? 'Aktif' : 'Tidak Aktif' }}
                        </span>
                        <span v-if="row.integrationNote" class="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-[9px] text-slate-300">
                          {{ row.integrationNote }}
                        </span>
                      </div>
                    </td>
                    <td class="py-3 px-3 text-right">
                      <button
                        v-if="row.isActive && row.activeInstance"
                        @click.stop="selectedIntlTournamentId = row.id"
                        class="px-3 py-1 rounded-lg text-[11px] font-semibold border bg-slate-900 border-slate-700 text-yellow-400 hover:border-yellow-400 cursor-pointer transition"
                      >
                        Buka
                      </button>
                      <span v-else class="text-[11px] text-slate-600">—</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Kompetisi Kualifikasi Resmi (WCQ 211 Negara + Kualifikasi Konfederasi) -->
          <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden">
            <div class="px-4 py-2.5 bg-slate-900/80 border-b border-slate-800 text-xs font-bold text-sky-300">
              Kompetisi Kualifikasi Resmi (Piala Dunia & Konfederasi)
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-xs text-left">
                <thead class="bg-slate-900/70 text-[11px] text-slate-400 border-b border-slate-800">
                  <tr>
                    <th class="py-2.5 px-3 font-semibold">Nama Kompetisi Kualifikasi</th>
                    <th class="py-2.5 px-3 font-semibold">Konfederasi</th>
                    <th class="py-2.5 px-3 font-semibold">Kategori</th>
                    <th class="py-2.5 px-3 font-semibold">Format / Slot</th>
                    <th class="py-2.5 px-3 font-semibold">Jadwal / Siklus</th>
                    <th class="py-2.5 px-3 font-semibold">Status</th>
                    <th class="py-2.5 px-3 text-right font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-800/70">
                  <tr
                    @click="selectedIntlTournamentId = 'wc_qualification'"
                    class="hover:bg-slate-800/40 transition cursor-pointer"
                  >
                    <td class="py-3 px-3 font-semibold text-yellow-400">
                      Kualifikasi Piala Dunia FIFA (211 Negara → 48 Tim)
                    </td>
                    <td class="py-3 px-3 text-yellow-400 font-semibold">FIFA (6 Konfederasi)</td>
                    <td class="py-3 px-3 text-yellow-400 font-semibold">Senior</td>
                    <td class="py-3 px-3 text-yellow-300">AFC 46 • UEFA 55 • CONMEBOL 10 • CONCACAF 35 • CAF 54 • OFC 11 + Play-off</td>
                    <td class="py-3 px-3 text-yellow-300">Siklus 1, 2, 3, 4 • W1–W4</td>
                    <td class="py-3 px-3">
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-bold border bg-amber-500/15 border-amber-500/40 text-yellow-400">
                        Aktif ({{ wcQualState?.final48QualifiedIds.length ?? 0 }}/48 Lolos)
                      </span>
                    </td>
                    <td class="py-3 px-3 text-right">
                      <button
                        @click.stop="selectedIntlTournamentId = 'wc_qualification'"
                        class="px-3 py-1 rounded-lg text-[11px] font-semibold border bg-slate-900 border-slate-700 text-yellow-400 hover:border-yellow-400 cursor-pointer transition"
                      >
                        Buka
                      </button>
                    </td>
                  </tr>
                  <tr
                    v-for="qRow in confederationQualRows"
                    :key="qRow.id"
                    @click="qRow.isActive && intlTournaments.some((t) => t.id === qRow.targetTournamentId) && (selectedIntlTournamentId = qRow.targetTournamentId)"
                    :class="[
                      'transition',
                      qRow.isActive ? 'hover:bg-slate-800/40 cursor-pointer' : 'opacity-80',
                    ]"
                  >
                    <td :class="['py-3 px-3 font-semibold', qRow.isActive ? 'text-yellow-400' : 'text-slate-300']">
                      {{ qRow.name }}
                    </td>
                    <td :class="['py-3 px-3', qRow.isActive ? 'text-yellow-400 font-semibold' : 'text-slate-400']">{{ qRow.level }}</td>
                    <td :class="['py-3 px-3', qRow.isActive ? 'text-yellow-400 font-semibold' : 'text-slate-400']">{{ qRow.age }}</td>
                    <td :class="['py-3 px-3', qRow.isActive ? 'text-yellow-300' : 'text-slate-400']">{{ qRow.formatSlot }}</td>
                    <td :class="['py-3 px-3', qRow.isActive ? 'text-yellow-300' : 'text-slate-400']">{{ qRow.scheduleLabel }}</td>
                    <td class="py-3 px-3">
                      <span
                        :class="[
                          'px-2 py-0.5 rounded-full text-[10px] font-bold border',
                          qRow.isActive
                            ? 'bg-amber-500/15 border-amber-500/40 text-yellow-400'
                            : 'bg-slate-900 border-slate-700 text-slate-500',
                        ]"
                      >
                        {{ qRow.isActive ? 'Aktif' : 'Tidak Aktif' }}
                      </span>
                    </td>
                    <td class="py-3 px-3 text-right">
                      <button
                        v-if="qRow.isActive && intlTournaments.some((t) => t.id === qRow.targetTournamentId)"
                        @click.stop="selectedIntlTournamentId = qRow.targetTournamentId"
                        class="px-3 py-1 rounded-lg text-[11px] font-semibold border bg-slate-900 border-slate-700 text-yellow-400 hover:border-yellow-400 cursor-pointer transition"
                      >
                        Buka
                      </button>
                      <span v-else class="text-[11px] text-slate-600">—</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Detail Kualifikasi Piala Dunia -->
        <div v-else-if="selectedIntlTournamentId === 'wc_qualification' && wcQualState" class="space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <button
              @click="selectedIntlTournamentId = ''"
              class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Daftar Turnamen
            </button>
            <div class="text-xs text-slate-300 font-semibold">
              Total Lolos Piala Dunia: <strong class="text-yellow-400">{{ wcQualState.final48QualifiedIds.length }}/48 Negara</strong>
            </div>
          </div>

          <!-- Confederation Tabs -->
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="tab in (['AFC', 'UEFA', 'CONMEBOL', 'CONCACAF', 'CAF', 'OFC', 'INTERCONTINENTAL'] as const)"
              :key="tab"
              @click="selectedWcConfTab = tab"
              :class="[
                'px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition',
                selectedWcConfTab === tab
                  ? 'bg-amber-500/20 border-amber-400 text-yellow-300'
                  : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-white',
              ]"
            >
              {{ tab === 'INTERCONTINENTAL' ? 'Play-off Antar-Konfederasi' : tab }}
            </button>
          </div>

          <!-- Intercontinental Play-off View -->
          <div v-if="selectedWcConfTab === 'INTERCONTINENTAL'" class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="text-sm font-bold text-yellow-400">Play-off Antar-Konfederasi (6 Tim → 2 Tiket Piala Dunia)</h3>
              <span class="text-xs text-slate-400">
                Status: {{ wcQualState.intercontinental.completed ? 'Selesai' : wcQualState.intercontinental.participantIds.length === 6 ? 'Berjalan (Siklus 4 • W3)' : 'Menunggu Wakil Konfederasi' }}
              </span>
            </div>
            <div v-if="wcQualState.intercontinental.participantIds.length > 0" class="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
              <div
                v-for="m in [...wcQualState.intercontinental.sfMatches, ...wcQualState.intercontinental.finalMatches]"
                :key="m.id"
                class="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between"
              >
                <span class="text-[10px] text-slate-400">{{ m.roundName }}</span>
                <span class="font-semibold text-white">
                  {{ intlTeamMap[m.homeTeamId]?.flag }} {{ intlTeamMap[m.homeTeamId]?.name }}
                  <span class="mx-1 text-emerald-300 font-bold">{{ m.played ? `${m.homeGoals}-${m.awayGoals}` : 'vs' }}</span>
                  {{ intlTeamMap[m.awayTeamId]?.name }} {{ intlTeamMap[m.awayTeamId]?.flag }}
                </span>
              </div>
            </div>
          </div>

          <!-- Confederation Qualification Rounds View -->
          <div v-else-if="activeWcConfState" class="space-y-4">
            <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 class="text-sm font-bold text-white">
                  Kualifikasi Zona {{ activeWcConfState.confederation }} ({{ activeWcConfState.totalTeams }} Negara)
                </h3>
                <p class="text-[11px] text-slate-400">
                  Slot Langsung: <strong class="text-emerald-300">{{ activeWcConfState.qualifiedTeamIds.length }}/{{ activeWcConfState.directSlots }}</strong>
                  • Slot Play-off: <strong class="text-sky-300">{{ activeWcConfState.playoffTeamIds.length }}/{{ activeWcConfState.playoffSlots }}</strong>
                </p>
              </div>
              <div class="flex flex-wrap gap-1.5">
                <button
                  v-for="r in activeWcConfState.rounds"
                  :key="r.roundNumber"
                  @click="selectedWcRoundNum = r.roundNumber"
                  :class="[
                    'px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer',
                    (activeWcRoundState?.roundNumber === r.roundNumber)
                      ? 'bg-amber-500/20 border-amber-400 text-yellow-300'
                      : r.cycleYears.includes(intlCycleYear) && !r.completed
                        ? 'bg-slate-900 border-slate-700 text-yellow-400'
                        : 'bg-slate-900 border-slate-800 text-slate-400',
                  ]"
                >
                  Round {{ r.roundNumber }}
                </button>
              </div>
            </div>

            <div v-if="activeWcRoundState" class="space-y-3">
              <div v-if="activeWcRoundState.groups.length > 0" class="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div
                  v-for="grp in activeWcRoundState.groups"
                  :key="grp.name"
                  class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden"
                >
                  <div class="px-3.5 py-2 bg-slate-900 border-b border-slate-800 text-xs font-bold text-sky-300">
                    {{ activeWcRoundState.roundLabel }} • {{ grp.name }}
                  </div>
                  <table class="w-full text-[11px] text-left">
                    <thead class="text-slate-400 border-b border-slate-800/80">
                      <tr>
                        <th class="py-1.5 px-3">Tim</th>
                        <th class="py-1.5 px-2 text-center">M</th>
                        <th class="py-1.5 px-2 text-center">SG</th>
                        <th class="py-1.5 px-3 text-right">Poin</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-800/60">
                      <tr
                        v-for="row in [...grp.standings].sort((a, b) => b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf)"
                        :key="row.teamId"
                      >
                        <td class="py-1.5 px-3 font-semibold text-slate-200 flex items-center gap-1.5">
                          <CountryFlag :country="intlTeamMap[row.teamId]?.isoCode || intlTeamMap[row.teamId]?.nationality" size="xs" />
                          <span>{{ intlTeamMap[row.teamId]?.name ?? row.teamId }}</span>
                        </td>
                        <td class="py-1.5 px-2 text-center text-slate-400">{{ row.played }}</td>
                        <td class="py-1.5 px-2 text-center text-slate-400">{{ row.gf - row.ga }}</td>
                        <td class="py-1.5 px-3 text-right font-bold text-white">{{ row.pts }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-2">
                <h4 class="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Pertandingan {{ activeWcRoundState.roundLabel }}
                </h4>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-80 overflow-y-auto pr-1">
                  <div
                    v-for="m in activeWcRoundState.matches"
                    :key="m.id"
                    class="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between text-xs gap-2"
                  >
                    <span class="text-[10px] text-slate-400 shrink-0">{{ m.roundName }}</span>
                    <span class="font-semibold text-white truncate text-right">
                      {{ intlTeamMap[m.homeTeamId]?.flag }} {{ intlTeamMap[m.homeTeamId]?.name }}
                      <span class="mx-1 text-emerald-300 font-bold">{{ m.played ? `${m.homeGoals}-${m.awayGoals}` : 'vs' }}</span>
                      {{ intlTeamMap[m.awayTeamId]?.name }} {{ intlTeamMap[m.awayTeamId]?.flag }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Selected Tournament Detail -->
        <div v-else-if="activeIntlTournament" class="space-y-4">
          <button
            @click="selectedIntlTournamentId = ''"
            class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Daftar Turnamen
          </button>
          <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 class="text-sm font-bold text-white flex items-center gap-2">
                {{ activeIntlTournament.name }}
                <span class="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-sky-300">{{ activeIntlTournament.ageGroup }}</span>
              </h3>
              <p class="text-[11px] text-slate-400">
                Konfederasi: {{ activeIntlTournament.level }} • Minggu {{ activeIntlTournament.startWeek }}–{{ activeIntlTournament.endWeek }} • Status:
                <strong class="text-emerald-300">{{ activeIntlTournament.knockoutRound === 'completed' ? 'Selesai' : activeIntlTournament.knockoutRound === 'none' ? 'Fase Grup' : activeIntlTournament.knockoutRound.toUpperCase() }}</strong>
              </p>
            </div>
            <button
              v-if="activeIntlTournament.championTeamId"
              @click="emit('viewNation', activeIntlTournament.championTeamId)"
              class="px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-amber-500/25 cursor-pointer transition"
            >
              <span>Juara:</span>
              <CountryFlag
                :country="intlTeamMap[activeIntlTournament.championTeamId]?.isoCode || intlTeamMap[activeIntlTournament.championTeamId]?.nationality || ''"
                size="xs"
              />
              <span class="hover:underline">{{ intlTeamMap[activeIntlTournament.championTeamId]?.name }}</span>
            </button>
          </div>

          <!-- Sub-tabs untuk Turnamen Utama (Non-Nations League) -->
          <div v-if="!activeIntlTournament.nationsLeague" class="flex flex-wrap gap-1.5">
            <button
              v-for="dt in ([
                { id: 'groups', l: 'Klasemen Grup' },
                { id: 'bracket', l: 'Bagan Pertandingan' },
                { id: 'schedule', l: 'Jadwal & Hasil' },
                { id: 'awards', l: 'Arsip Awarding' },
              ] as const)"
              :key="dt.id"
              @click="selectedIntlDetailTab = dt.id"
              :class="[
                'px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition',
                selectedIntlDetailTab === dt.id
                  ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                  : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-white',
              ]"
            >
              {{ dt.l }}
            </button>
          </div>

          <!-- Nations League Division Tabs (UEFA A/B/C/D & CONCACAF A/B/C) -->
          <div v-if="activeIntlTournament.nationsLeague" class="flex flex-wrap gap-1.5">
            <button
              v-for="tier in activeIntlTournament.nationsLeague.tiers"
              :key="tier"
              @click="selectedNlTab = tier"
              :class="[
                'px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition',
                selectedNlTab === tier
                  ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                  : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-white',
              ]"
            >
              League {{ tier }}
            </button>
            <button
              @click="selectedNlTab = 'FINALS'"
              :class="[
                'px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition',
                selectedNlTab === 'FINALS'
                  ? 'bg-amber-500/20 border-amber-400 text-yellow-300'
                  : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-white',
              ]"
            >
              {{ activeIntlTournament.id === 'uefa_nations_league' ? 'Play-off & Finals' : 'QF & Finals' }}
            </button>
            <button
              @click="selectedNlTab = 'AWARDS'"
              :class="[
                'px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition',
                selectedNlTab === 'AWARDS'
                  ? 'bg-amber-500/20 border-amber-400 text-yellow-300'
                  : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-white',
              ]"
            >
              Arsip Awarding
            </button>
          </div>

          <IntlTournamentAwardsView
            v-if="activeIntlTournament.nationsLeague && selectedNlTab === 'AWARDS'"
            :tournamentId="activeIntlTournament.id"
            :tournamentName="activeIntlTournament.name"
            @viewPlayer="(pid) => emit('viewPlayer', pid)"
            @viewNation="(nid) => emit('viewNation', nid)"
          />

          <!-- Nations League Finals / Play-offs View -->
          <div v-else-if="activeIntlTournament.nationsLeague && selectedNlTab === 'FINALS'" class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-3">
            <h4 class="text-xs font-bold uppercase tracking-wider text-yellow-300">
              {{ activeIntlTournament.id === 'uefa_nations_league' ? 'Perempat Final, Play-off Promosi/Degradasi & Finals' : 'Perempat Final & Finals' }}
            </h4>
            <div v-if="activeIntlTournament.matches.filter((m) => m.stage !== 'group').length === 0" class="text-xs text-slate-400 py-4 text-center">
              Menunggu fase grup Nations League selesai.
            </div>
            <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
              <div
                v-for="m in activeIntlTournament.matches.filter((m) => m.stage !== 'group')"
                :key="m.id"
                class="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between gap-2"
              >
                <span class="text-[10px] text-slate-400 shrink-0">{{ m.roundName }}</span>
                <div class="font-semibold text-white flex items-center gap-1.5 flex-wrap justify-end">
                  <button
                    @click="emit('viewNation', m.homeTeamId)"
                    class="inline-flex items-center gap-1 hover:text-sky-300 hover:underline cursor-pointer"
                  >
                    <CountryFlag :country="intlTeamMap[m.homeTeamId]?.isoCode || intlTeamMap[m.homeTeamId]?.nationality || ''" size="xs" />
                    <span>{{ intlTeamMap[m.homeTeamId]?.name ?? m.homeTeamId }}</span>
                  </button>
                  <span class="mx-0.5 text-emerald-300 font-bold">{{ m.played ? `${m.homeGoals}-${m.awayGoals}` : 'vs' }}</span>
                  <button
                    @click="emit('viewNation', m.awayTeamId)"
                    class="inline-flex items-center gap-1 hover:text-sky-300 hover:underline cursor-pointer"
                  >
                    <span>{{ intlTeamMap[m.awayTeamId]?.name ?? m.awayTeamId }}</span>
                    <CountryFlag :country="intlTeamMap[m.awayTeamId]?.isoCode || intlTeamMap[m.awayTeamId]?.nationality || ''" size="xs" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Non-Nations League: Bagan Pertandingan / Jadwal / Arsip Awarding -->
          <div v-if="!activeIntlTournament.nationsLeague && selectedIntlDetailTab === 'bracket'" class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-2">
            <h4 class="text-xs font-bold uppercase tracking-wider text-amber-300">Bagan Pertandingan Gugur</h4>
            <div v-if="activeIntlTournament.matches.filter((m) => m.stage !== 'group').length === 0" class="text-xs text-slate-400 py-6 text-center">
              Menunggu fase grup selesai untuk menentukan peserta fase gugur.
            </div>
            <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
              <div
                v-for="m in activeIntlTournament.matches.filter((m) => m.stage !== 'group')"
                :key="m.id"
                class="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between gap-2"
              >
                <span class="text-[10px] text-slate-400 shrink-0">{{ m.roundName }}</span>
                <div class="font-semibold text-white flex items-center gap-1.5 flex-wrap justify-end">
                  <button
                    @click="emit('viewNation', m.homeTeamId)"
                    class="inline-flex items-center gap-1 hover:text-sky-300 hover:underline cursor-pointer"
                  >
                    <CountryFlag :country="intlTeamMap[m.homeTeamId]?.isoCode || intlTeamMap[m.homeTeamId]?.nationality || ''" size="xs" />
                    <span>{{ intlTeamMap[m.homeTeamId]?.name ?? m.homeTeamId }}</span>
                  </button>
                  <span class="mx-0.5 text-emerald-300 font-bold">{{ m.played ? `${m.homeGoals}-${m.awayGoals}` : 'vs' }}</span>
                  <button
                    @click="emit('viewNation', m.awayTeamId)"
                    class="inline-flex items-center gap-1 hover:text-sky-300 hover:underline cursor-pointer"
                  >
                    <span>{{ intlTeamMap[m.awayTeamId]?.name ?? m.awayTeamId }}</span>
                    <CountryFlag :country="intlTeamMap[m.awayTeamId]?.isoCode || intlTeamMap[m.awayTeamId]?.nationality || ''" size="xs" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <IntlTournamentAwardsView
            v-else-if="!activeIntlTournament.nationsLeague && selectedIntlDetailTab === 'awards'"
            :tournamentId="activeIntlTournament.id"
            :tournamentName="activeIntlTournament.name"
            @viewPlayer="(pid) => emit('viewPlayer', pid)"
            @viewNation="(nid) => emit('viewNation', nid)"
          />

          <!-- Groups Grid -->
          <div v-else-if="activeIntlTournament.nationsLeague || selectedIntlDetailTab === 'groups'" class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div
              v-for="grp in (activeIntlTournament.nationsLeague ? activeIntlTournament.nationsLeague.groups.filter((g) => g.tier === selectedNlTab) : activeIntlTournament.groups)"
              :key="grp.name"
              class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden"
            >
              <div class="px-3.5 py-2 bg-slate-900 border-b border-slate-800 text-xs font-bold text-sky-300">
                {{ grp.name }}
              </div>
              <table class="w-full text-[11px] text-left">
                <thead class="text-slate-400 border-b border-slate-800/80">
                  <tr>
                    <th class="py-1.5 px-3">Tim</th>
                    <th class="py-1.5 px-2 text-center">M</th>
                    <th class="py-1.5 px-2 text-center">SG</th>
                    <th class="py-1.5 px-3 text-right">Poin</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-800/60">
                  <tr
                    v-for="(row, rIdx) in [...grp.standings].sort((a, b) => b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf)"
                    :key="row.teamId"
                    :class="activeIntlTournament.nationsLeague
                      ? (rIdx === 0 || (selectedNlTab === 'A' && rIdx === 1)
                          ? 'border-l-2 border-l-emerald-400 bg-emerald-950/20'
                          : rIdx === grp.standings.length - 1 && selectedNlTab !== 'D' && !(activeIntlTournament.id === 'concacaf_nations_league' && selectedNlTab === 'C')
                            ? 'border-l-2 border-l-rose-400 bg-rose-950/20'
                            : (rIdx === 1 || rIdx === 2) && activeIntlTournament.id === 'uefa_nations_league'
                              ? 'border-l-2 border-l-amber-400/70'
                              : '')
                      : ''"
                  >
                    <td class="py-1.5 px-3 font-semibold text-slate-200">
                      <button
                        @click="emit('viewNation', row.teamId)"
                        class="inline-flex items-center gap-1.5 hover:text-sky-300 hover:underline cursor-pointer text-left"
                      >
                        <CountryFlag :country="intlTeamMap[row.teamId]?.isoCode || intlTeamMap[row.teamId]?.nationality || ''" size="xs" />
                        <span>{{ intlTeamMap[row.teamId]?.name ?? row.teamId }}</span>
                      </button>
                    </td>
                    <td class="py-1.5 px-2 text-center text-slate-400">{{ row.played }}</td>
                    <td class="py-1.5 px-2 text-center text-slate-400">{{ row.gf - row.ga }}</td>
                    <td class="py-1.5 px-3 text-right font-bold text-white">{{ row.pts }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Knockout & Group Matches -->
          <div
            v-if="activeIntlTournament.nationsLeague ? (selectedNlTab !== 'FINALS' && selectedNlTab !== 'AWARDS') : selectedIntlDetailTab === 'schedule'"
            class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-2"
          >
            <h4 class="text-xs font-bold uppercase tracking-wider text-slate-300">Jadwal & Hasil Pertandingan</h4>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-80 overflow-y-auto pr-1">
              <div
                v-for="m in activeIntlTournament.matches"
                :key="m.id"
                class="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between text-xs gap-2"
              >
                <div class="text-[10px] text-slate-400 shrink-0">M{{ m.week }} • {{ m.roundName }}</div>
                <div class="font-semibold text-white flex items-center gap-1.5 flex-wrap justify-end">
                  <button
                    @click="emit('viewNation', m.homeTeamId)"
                    class="inline-flex items-center gap-1 hover:text-sky-300 hover:underline cursor-pointer"
                  >
                    <CountryFlag :country="intlTeamMap[m.homeTeamId]?.isoCode || intlTeamMap[m.homeTeamId]?.nationality || ''" size="xs" />
                    <span>{{ intlTeamMap[m.homeTeamId]?.name ?? m.homeTeamId }}</span>
                  </button>
                  <span class="mx-0.5 text-emerald-300 font-bold">
                    {{ m.played ? `${m.homeGoals}-${m.awayGoals}` : 'vs' }}
                  </span>
                  <button
                    @click="emit('viewNation', m.awayTeamId)"
                    class="inline-flex items-center gap-1 hover:text-sky-300 hover:underline cursor-pointer"
                  >
                    <span>{{ intlTeamMap[m.awayTeamId]?.name ?? m.awayTeamId }}</span>
                    <CountryFlag :country="intlTeamMap[m.awayTeamId]?.isoCode || intlTeamMap[m.awayTeamId]?.nationality || ''" size="xs" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- TAB B: RANKING TIMNAS FIFA -->
      <template v-else-if="intlSubTab === 'ranking'">
      <!-- Confederation Filter & Search -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="cf in (['ALL', 'AFC', 'UEFA', 'CONMEBOL', 'CAF', 'CONCACAF', 'OFC'] as const)"
            :key="cf"
            @click="confFilter = cf; natPage = 1"
            :class="[
              'px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition',
              confFilter === cf
                ? 'bg-sky-500/20 border-sky-500 text-sky-300'
                : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-white',
            ]"
          >
            {{ cf === 'ALL' ? 'Semua' : cf === 'AFC' ? 'AFC (Asia)' : cf }}
          </button>
        </div>

        <div class="relative w-56">
          <Search class="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
          <input
            v-model="nationSearch"
            @input="natPage = 1"
            type="text"
            placeholder="Cari negara..."
            class="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#111927] border border-slate-700 text-xs text-white focus:outline-none focus:border-sky-500"
          />
        </div>
      </div>

      <!-- Ranking Table Card -->
      <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left">
            <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
              <tr>
                <th class="py-3 px-4 font-medium w-20">Rank</th>
                <th class="py-3 px-4 font-medium">Negara</th>
                <th class="py-3 px-4 font-medium">Konfederasi</th>
                <th class="py-3 px-4 text-right font-medium">Poin</th>
                <th class="py-3 px-4 text-center font-medium">Perubahan</th>
                <th class="py-3 px-5 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/70">
              <tr
                v-for="nt in pagedNations"
                :key="nt.id"
                @click="emit('viewNation', nt.id)"
                :class="[
                  'hover:bg-slate-800/40 transition cursor-pointer',
                  nt.id === activeNationalHighlightId ? 'bg-emerald-950/30 border-l-4 border-l-emerald-400' : '',
                ]"
              >
                <td class="py-3 px-4 font-black text-white">#{{ nt.fifaRanking }}</td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-2.5">
                    <CountryFlag :country="nt.isoCode || nt.nationality" size="sm" />
                    <span class="font-semibold" :class="nt.id === activeNationalHighlightId ? 'text-emerald-300 font-bold' : 'text-slate-100'">
                      {{ nt.name }}
                    </span>
                    <span v-if="nt.fifaCode" class="text-[10px] font-mono text-slate-500">{{ nt.fifaCode }}</span>
                  </div>
                </td>
                <td class="py-3 px-4">
                  <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] font-bold text-slate-300">
                    {{ nt.confederation }}
                  </span>
                </td>
                <td class="py-3 px-4 text-right font-mono font-semibold text-slate-200">{{ nt.points.toFixed(2) }}</td>
                <td class="py-3 px-4 text-center">
                  <span
                    v-if="nt.previousRanking - nt.fifaRanking > 0"
                    class="inline-flex items-center gap-0.5 text-emerald-400 font-bold"
                  >
                    <TrendingUp class="w-3.5 h-3.5" /> +{{ nt.previousRanking - nt.fifaRanking }}
                  </span>
                  <span
                    v-else-if="nt.previousRanking - nt.fifaRanking < 0"
                    class="inline-flex items-center gap-0.5 text-rose-400 font-bold"
                  >
                    <TrendingDown class="w-3.5 h-3.5" /> {{ nt.previousRanking - nt.fifaRanking }}
                  </span>
                  <span v-else class="inline-flex items-center text-slate-500">
                    <Minus class="w-3.5 h-3.5" />
                  </span>
                </td>
                <td class="py-3 px-5 text-right">
                  <button
                    @click.stop="emit('viewNation', nt.id)"
                    class="px-3.5 py-1 rounded-full border border-slate-600 hover:border-sky-400 hover:text-sky-300 text-[11px] font-semibold text-slate-200 transition cursor-pointer"
                  >
                    Lihat
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div class="px-5 py-3 bg-slate-900/50 border-t border-slate-800 flex items-center justify-between text-xs">
          <button
            @click="natPage = Math.max(1, natPage - 1)"
            :disabled="natPage <= 1"
            class="px-3 py-1 rounded-lg text-slate-300 hover:bg-slate-800 disabled:text-slate-600 inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft class="w-3.5 h-3.5" /> Previous
          </button>

          <div class="flex items-center gap-1">
            <button
              v-for="pNum in totalNatPages"
              :key="pNum"
              @click="natPage = pNum"
              :class="[
                'w-7 h-7 rounded-lg font-bold cursor-pointer',
                natPage === pNum ? 'bg-sky-600 text-white' : 'text-slate-400 hover:bg-slate-800',
              ]"
            >
              {{ pNum }}
            </button>
          </div>

          <button
            @click="natPage = Math.min(totalNatPages, natPage + 1)"
            :disabled="natPage >= totalNatPages"
            class="px-3 py-1 rounded-lg text-slate-300 hover:bg-slate-800 disabled:text-slate-600 inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
          >
            Next <ChevronRight class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      </template>

      <!-- TAB C: ARSIP JUARA INTERNASIONAL -->
      <template v-else-if="intlSubTab === 'history'">
        <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden">
          <div class="px-4 py-3 bg-slate-900 border-b border-slate-800 text-xs font-bold uppercase tracking-wider text-amber-300">
            Arsip Juara Turnamen Internasional
          </div>
          <div v-if="!store.internationalSystem?.championsHistory?.length" class="p-8 text-center text-xs text-slate-400">
            Belum ada turnamen internasional yang selesai. Lanjutkan simulasi hingga turnamen berakhir untuk mencatat sejarah juara.
          </div>
          <div v-else class="divide-y divide-slate-800/70">
            <div
              v-for="(rec, idx) in store.internationalSystem.championsHistory"
              :key="`${rec.tournamentId}_${rec.season}_${idx}`"
              class="px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
            >
              <div>
                <div class="font-bold text-white">{{ rec.tournamentName }} ({{ rec.ageGroup }})</div>
                <div class="text-[11px] text-slate-400">{{ rec.season }} • Siklus Tahun {{ rec.cycleYear }} • {{ rec.level }}</div>
              </div>
              <div class="text-right">
                <div class="font-bold text-amber-300">{{ rec.championFlag }} {{ rec.championName }}</div>
                <div v-if="rec.runnerUpName" class="text-[11px] text-slate-400">Runner-up: {{ rec.runnerUpName }}</div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </template>

    <!-- ==================== VIEW 2.5: /competitions/asia (DAFTAR NEGARA ASIA) ==================== -->
    <template v-else-if="viewMode === 'asia'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <button
            @click="viewMode = 'root'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Kompetisi
          </button>
          <span class="text-xs text-slate-400">Kompetisi → <strong class="text-white">Asia</strong></span>
        </div>

        <div class="flex items-center gap-2">
          <div class="flex items-center gap-1 bg-[#111927] p-1 rounded-xl border border-slate-800 text-xs">
            <button @click="viewMode = 'asia'" class="px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold cursor-pointer">
              🌏 Asia
            </button>
            <button @click="viewMode = 'europe'" class="px-3 py-1 rounded-lg text-slate-400 hover:text-white font-semibold cursor-pointer">
              🌍 Eropa
            </button>
          </div>
          <h2 class="hidden md:block text-sm font-bold text-white">Region Asia — AFC ({{ store.seasonLabel }})</h2>
        </div>
      </div>

      <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left">
            <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
              <tr>
                <th class="py-3.5 px-5 font-medium">Negara / Kompetisi</th>
                <th class="py-3.5 px-4 font-medium">Sub-Region</th>
                <th class="py-3.5 px-4 font-medium">Kategori</th>
                <th class="py-3.5 px-4 font-medium">Peserta</th>
                <th class="py-3.5 px-4 font-medium">Musim</th>
                <th class="py-3.5 px-4 font-medium">Status Kompetisi</th>
                <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/70">
              <tr
                v-for="item in asiaRows"
                :key="item.id"
                @click="viewMode = item.id"
                class="hover:bg-slate-800/40 transition cursor-pointer"
              >
                <td class="py-4 px-5">
                  <div class="flex items-center gap-3">
                    <span class="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center">
                      <CountryFlag :country="item.flagCountry" size="sm" />
                    </span>
                    <span class="font-bold text-sm text-white">{{ item.name }}</span>
                  </div>
                </td>
                <td class="py-4 px-4 text-slate-300">{{ item.subRegion }}</td>
                <td class="py-4 px-4 text-slate-300">{{ item.category }}</td>
                <td class="py-4 px-4 text-slate-300 font-medium">{{ item.participants }}</td>
                <td class="py-4 px-4 text-slate-400">{{ item.season }}</td>
                <td class="py-4 px-4">
                  <span
                    :class="[
                      'px-2.5 py-0.5 rounded-full text-[11px] font-semibold border',
                      item.status === 'Berjalan'
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : 'bg-slate-800 text-slate-300 border-slate-700',
                    ]"
                  >
                    {{ item.status }}
                  </span>
                </td>
                <td class="py-4 px-5 text-right">
                  <button
                    @click.stop="viewMode = item.id"
                    class="px-4 py-1.5 rounded-full border border-slate-600 hover:border-emerald-400 hover:text-emerald-300 text-xs font-semibold text-slate-200 transition cursor-pointer"
                  >
                    Lihat
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.6: /competitions/europe (DAFTAR NEGARA EROPA) ==================== -->
    <template v-else-if="viewMode === 'europe'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <button
            @click="viewMode = 'root'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Kompetisi
          </button>
          <span class="text-xs text-slate-400">Kompetisi → <strong class="text-white">Eropa</strong></span>
        </div>

        <div class="flex items-center gap-2">
          <div class="flex items-center gap-1 bg-[#111927] p-1 rounded-xl border border-slate-800 text-xs">
            <button @click="viewMode = 'asia'" class="px-3 py-1 rounded-lg text-slate-400 hover:text-white font-semibold cursor-pointer">
              🌏 Asia
            </button>
            <button @click="viewMode = 'europe'" class="px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold cursor-pointer">
              🌍 Eropa
            </button>
          </div>
          <h2 class="hidden md:block text-sm font-bold text-white">Region Eropa — UEFA ({{ store.seasonLabel }})</h2>
        </div>
      </div>

      <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left">
            <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
              <tr>
                <th class="py-3.5 px-5 font-medium">Negara / Kompetisi</th>
                <th class="py-3.5 px-4 font-medium">Sub-Region</th>
                <th class="py-3.5 px-4 font-medium">Kategori</th>
                <th class="py-3.5 px-4 font-medium">Peserta</th>
                <th class="py-3.5 px-4 font-medium">Status Kompetisi</th>
                <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/70">
              <tr
                v-for="item in EUROPE_REGION_ENTRIES"
                :key="item.id"
                @click="openEuropeEntry(item)"
                class="hover:bg-slate-800/40 transition cursor-pointer"
              >
                <td class="py-4 px-5">
                  <div class="flex items-center gap-3">
                    <span class="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center">
                      <CountryFlag :country="item.id === 'england' ? 'England' : item.name" size="sm" />
                    </span>
                    <span class="font-bold text-sm text-white">{{ item.name }}</span>
                  </div>
                </td>
                <td class="py-4 px-4 text-slate-300">{{ item.subRegion }}</td>
                <td class="py-4 px-4 text-slate-300">{{ item.category }}</td>
                <td class="py-4 px-4 text-slate-400">{{ item.participants }}</td>
                <td class="py-4 px-4">
                  <span
                    :class="[
                      'px-2.5 py-0.5 rounded-full text-[11px] font-semibold border',
                      item.status === 'Berjalan'
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : 'bg-slate-800 text-slate-300 border-slate-700',
                    ]"
                  >
                    {{ item.status }}
                  </span>
                </td>
                <td class="py-4 px-5 text-right">
                  <button
                    @click.stop="openEuropeEntry(item)"
                    class="px-4 py-1.5 rounded-full border border-slate-600 hover:border-emerald-400 hover:text-emerald-300 text-xs font-semibold text-slate-200 transition cursor-pointer"
                  >
                    Lihat
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.7: /competitions/europe/:id (EMPTY STATE MODULAR) ==================== -->
    <template v-else-if="viewMode === 'europe_detail'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <button
            @click="viewMode = 'europe'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Eropa
          </button>
          <span class="text-xs text-slate-400">
            Kompetisi → Eropa → <strong class="text-white">{{ selectedEuropeEntry?.name }}</strong>
          </span>
        </div>
      </div>

      <div class="bg-[#111927] border border-slate-800 rounded-2xl p-10 text-center space-y-3">
        <div class="text-4xl">{{ selectedEuropeEntry?.icon ?? '🌍' }}</div>
        <h3 class="text-base font-bold text-white">
          {{ selectedEuropeEntry?.name }} — Segera Hadir
        </h3>
        <p class="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
          Belum ada kompetisi aktif di region Eropa untuk <strong>{{ selectedEuropeEntry?.name }}</strong>. Struktur modular telah siap menampung data klub, jadwal musim, klasemen, statistik pemain, dan pengali nilai pasar Eropa ({{ selectedEuropeEntry?.suggestedMarketMultiplier ?? 1.8 }}x).
        </p>
      </div>
    </template>

    <!-- ==================== VIEW 2.7: /competitions/asia/japan (4 KASTA LIGA + 2 PIALA JEPANG) ==================== -->
    <template v-else-if="viewMode === 'japan'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <button
            @click="viewMode = 'asia'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Asia
          </button>
          <span class="hidden sm:inline text-xs text-slate-400">
            Kompetisi → Asia → <strong class="text-white">Jepang</strong>
          </span>
        </div>
        <h2 class="text-base font-bold text-white">Kompetisi Sepak Bola Jepang ({{ store.seasonLabel }})</h2>
      </div>

      <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        <div class="px-5 py-3 border-b border-slate-800/80 flex items-center justify-between">
          <span class="text-xs font-bold text-white uppercase tracking-wider">Kompetisi Liga Jepang (76 Klub)</span>
          <span class="text-[11px] text-slate-400">J1 • J2 • J3 • JFL</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left">
            <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
              <tr>
                <th class="py-3 px-5 font-medium">Kompetisi</th>
                <th class="py-3 px-4 font-medium">Status Kompetisi</th>
                <th class="py-3 px-4 font-medium">Peserta</th>
                <th class="py-3 px-4 font-medium">Keterangan</th>
                <th class="py-3 px-4 font-medium">Musim</th>
                <th class="py-3 px-5 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/70">
              <tr
                v-for="item in japanLeagueRows"
                :key="item.id"
                @click="openJapaneseCompetition(item.id)"
                class="hover:bg-slate-800/40 transition cursor-pointer"
              >
                <td class="py-3.5 px-5">
                  <div class="flex items-center gap-3">
                    <span class="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center text-base">{{ item.icon }}</span>
                    <span class="font-bold text-sm text-white">{{ item.name }}</span>
                  </div>
                </td>
                <td class="py-3.5 px-4">
                  <span
                    :class="[
                      'px-2.5 py-0.5 rounded-full text-[11px] font-semibold border',
                      item.tier === 'Profesional'
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : item.tier === 'Development'
                          ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                          : 'bg-amber-500/15 text-amber-300 border-amber-500/30',
                    ]"
                  >
                    {{ item.tier }}
                  </span>
                </td>
                <td class="py-3.5 px-4 text-slate-300 font-medium">{{ item.participants }}</td>
                <td class="py-3.5 px-4 text-slate-400">{{ item.info }}</td>
                <td class="py-3.5 px-4 text-slate-400">{{ item.season }}</td>
                <td class="py-3.5 px-5 text-right">
                  <button
                    @click.stop="openJapaneseCompetition(item.id)"
                    class="px-4 py-1.5 rounded-full border border-slate-600 hover:border-emerald-400 hover:text-emerald-300 text-xs font-semibold text-slate-200 transition cursor-pointer"
                  >
                    Lihat
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        <div class="px-5 py-3 border-b border-slate-800/80 flex items-center justify-between">
          <span class="text-xs font-bold text-white uppercase tracking-wider">Piala Domestik Jepang</span>
          <span class="text-[11px] text-slate-400">J.League Cup • Emperor's Cup</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left">
            <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
              <tr>
                <th class="py-3 px-5 font-medium">Piala Domestik</th>
                <th class="py-3 px-4 font-medium">Kategori</th>
                <th class="py-3 px-4 font-medium">Peserta</th>
                <th class="py-3 px-4 font-medium">Format</th>
                <th class="py-3 px-4 font-medium">Status Kompetisi</th>
                <th class="py-3 px-5 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/70">
              <tr
                v-for="cup in japanCupRows"
                :key="cup.id"
                @click="openJapaneseCup(cup.id)"
                class="hover:bg-slate-800/40 transition cursor-pointer"
              >
                <td class="py-3.5 px-5">
                  <div class="flex items-center gap-3">
                    <span class="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center text-base">{{ cup.icon }}</span>
                    <span class="font-bold text-sm text-white">{{ cup.name }}</span>
                  </div>
                </td>
                <td class="py-3.5 px-4 text-slate-300">{{ cup.category }}</td>
                <td class="py-3.5 px-4 text-slate-300 font-medium">{{ cup.participants }}</td>
                <td class="py-3.5 px-4 text-slate-400">{{ cup.info }}</td>
                <td class="py-3.5 px-4">
                  <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-sky-500/15 text-sky-300 border-sky-500/30">
                    {{ cup.status }}
                  </span>
                </td>
                <td class="py-3.5 px-5 text-right">
                  <button
                    @click.stop="openJapaneseCup(cup.id)"
                    class="px-4 py-1.5 rounded-full border border-slate-600 hover:border-emerald-400 hover:text-emerald-300 text-xs font-semibold text-slate-200 transition cursor-pointer"
                  >
                    Lihat
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.7B: DETAIL PIALA JEPANG ==================== -->
    <template v-else-if="viewMode === 'japan_cup_detail'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <button
            @click="viewMode = 'japan'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Jepang
          </button>
          <button
            @click="japanCupSection = 'player_stats'"
            :class="[
              'px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border cursor-pointer',
              japanCupSection === 'player_stats'
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                : 'bg-[#111927] border-slate-700 text-slate-200 hover:bg-slate-800',
            ]"
          >
            <BarChart3 class="w-3.5 h-3.5" /> Statistik Pemain
          </button>
          <button
            @click="japanCupSection = 'awards'"
            :class="[
              'px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border cursor-pointer',
              japanCupSection === 'awards'
                ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                : 'bg-[#111927] border-slate-700 text-slate-200 hover:bg-slate-800',
            ]"
          >
            <Trophy class="w-3.5 h-3.5" /> Awarding Musim
          </button>
        </div>

        <div class="flex items-center gap-1.5 bg-[#111927] p-1 rounded-xl border border-slate-800">
          <button
            @click="japanCupSection = 'bracket'"
            :class="[
              'px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer',
              japanCupSection === 'bracket' ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400 hover:text-slate-200',
            ]"
          >
            Bracket &amp; Putaran
          </button>
        </div>
      </div>

      <CompetitionPlayerStatsView
        v-if="japanCupSection === 'player_stats'"
        :competitionKey="selectedJapaneseCup"
        :competitionLabel="selectedJapaneseCup === 'jp_jleague_cup' ? 'J.League Cup' : 'Emperor\'s Cup'"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <SeasonAwardsView
        v-else-if="japanCupSection === 'awards'"
        :initialCompetition="selectedJapaneseCup"
        :hideCompetitionTabs="true"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <div v-else class="space-y-4">
        <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-base font-bold text-white">
              {{ selectedJapaneseCup === 'jp_jleague_cup' ? 'J.League Cup (60 Klub: J1, J2, J3)' : "Emperor's Cup (76 Klub: J1–JFL)" }}
            </h2>
            <p class="text-[11px] text-slate-400">
              Babak aktif: <strong class="text-emerald-300">{{ activeJapaneseCupState.currentRoundKey }}</strong>
              <span v-if="activeJapaneseCupState.championClubId" class="ml-2 text-amber-300 font-bold">
                • Juara: {{ store.clubMap[activeJapaneseCupState.championClubId]?.name }}
              </span>
            </p>
          </div>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="r in activeJapaneseCupRoundMeta"
              :key="r.key"
              @click="selectedJapanCupRound = r.key"
              :class="[
                'px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer',
                selectedJapanCupRound === r.key
                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200',
              ]"
            >
              {{ r.label }}
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <div
            v-for="tie in activeJapaneseCupTies"
            :key="tie.id"
            class="bg-[#111927] border border-slate-800 rounded-xl p-3 flex items-center justify-between text-xs gap-2"
          >
            <template v-if="tie.isBye">
              <div class="flex items-center gap-2">
                <ClubBadge :club="store.clubMap[tie.homeClubId]" size="xs" />
                <button @click="handleClubClick(tie.homeClubId)" class="font-semibold text-white hover:text-emerald-400 cursor-pointer">
                  {{ store.clubMap[tie.homeClubId]?.name }}
                </button>
              </div>
              <span class="px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 text-[10px] font-bold">BYE</span>
            </template>
            <template v-else>
              <div class="min-w-0 flex-1 space-y-1">
                <div class="flex items-center justify-between gap-2">
                  <button @click="handleClubClick(tie.homeClubId)" class="font-semibold text-white hover:text-emerald-400 truncate cursor-pointer">
                    {{ store.clubMap[tie.homeClubId]?.name }}
                    <span class="text-[10px] text-emerald-400">{{ tie.isNeutralVenue ? '(N)' : tie.isTwoLegged ? '' : '(H)' }}</span>
                  </button>
                  <span class="text-[10px] text-slate-400">vs</span>
                  <button @click="handleClubClick(tie.awayClubId)" class="font-semibold text-white hover:text-emerald-400 truncate cursor-pointer">
                    {{ store.clubMap[tie.awayClubId]?.name }}
                  </button>
                </div>
                <div class="text-[10px] text-slate-400 flex flex-wrap gap-2">
                  <span>{{ tie.homeReason ?? 'Pekan ' + tie.week }}</span>
                  <span v-if="tie.winnerClubId" class="text-emerald-400 font-bold">
                    • Lolos: {{ store.clubMap[tie.winnerClubId]?.shortName }}
                  </span>
                </div>
              </div>
              <div class="font-mono font-bold text-emerald-300 shrink-0 text-right">
                <template v-if="tie.isTwoLegged">
                  <div class="text-[10px] text-slate-300">
                    L1: {{ store.fixtures.find(f => f.id === tie.leg1FixtureId)?.played ? `${store.fixtures.find(f => f.id === tie.leg1FixtureId)?.homeGoals}-${store.fixtures.find(f => f.id === tie.leg1FixtureId)?.awayGoals}` : `Wk ${tie.week}` }}
                  </div>
                  <div class="text-[10px] text-slate-300">
                    L2: {{ store.fixtures.find(f => f.id === tie.leg2FixtureId)?.played ? `${store.fixtures.find(f => f.id === tie.leg2FixtureId)?.homeGoals}-${store.fixtures.find(f => f.id === tie.leg2FixtureId)?.awayGoals}` : `Wk ${tie.week + 1}` }}
                  </div>
                </template>
                <template v-else>
                  {{
                    store.fixtures.find(f => f.id === tie.fixtureId)?.played
                      ? `${store.fixtures.find(f => f.id === tie.fixtureId)?.homeGoals} - ${store.fixtures.find(f => f.id === tie.fixtureId)?.awayGoals}`
                      : `Pekan ${tie.week}`
                  }}
                </template>
              </div>
            </template>
          </div>
          <div v-if="activeJapaneseCupTies.length === 0" class="col-span-full bg-[#111927] border border-slate-800 rounded-xl p-8 text-center text-xs text-slate-400">
            Putaran ini belum dijadwalkan — menunggu hasil putaran sebelumnya.
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.7C: DETAIL LIGA JEPANG ==================== -->
    <template v-else-if="viewMode === 'japan_detail'">
      <div
        v-if="selectedJapaneseLeague !== 'jp_prince_takamado_u18'"
        class="px-3 py-2 rounded-lg bg-sky-500/10 border border-sky-500/25 text-xs text-sky-200 flex flex-wrap items-center justify-between gap-2"
      >
        <span class="font-semibold">Regulasi Pemain Asing &amp; DSP:</span>
        <span v-if="selectedJapaneseLeague === 'jp_j1_league'">Skuad: Tanpa Batas • DSP: Maks 20 Pemain • Asing di DSP: Maks 5 Pemain</span>
        <span v-else-if="selectedJapaneseLeague === 'jp_j2_league' || selectedJapaneseLeague === 'jp_j3_league'">Skuad: Tanpa Batas • DSP: Maks 20 Pemain • Asing di DSP: Maks 4 Pemain</span>
        <span v-else-if="selectedJapaneseLeague === 'jp_jfl'">Skuad: Maks 3 Pemain Asing • DSP: Maks 20 Pemain • Asing di DSP: Maks 3 Pemain</span>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <button
            @click="viewMode = 'japan'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Jepang
          </button>
          <button
            @click="japanDetailSection = 'player_stats'"
            :class="[
              'px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border cursor-pointer',
              japanDetailSection === 'player_stats'
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                : 'bg-[#111927] border-slate-700 text-slate-200 hover:bg-slate-800',
            ]"
          >
            <BarChart3 class="w-3.5 h-3.5" /> Statistik Pemain
          </button>
          <button
            @click="japanDetailSection = 'awards'"
            :class="[
              'px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border cursor-pointer',
              japanDetailSection === 'awards'
                ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                : 'bg-[#111927] border-slate-700 text-slate-200 hover:bg-slate-800',
            ]"
          >
            <Trophy class="w-3.5 h-3.5" /> Awarding Musim
          </button>
        </div>

        <div class="flex items-center gap-1.5 bg-[#111927] p-1 rounded-xl border border-slate-800">
          <button
            @click="japanDetailSection = 'standings'"
            :class="[
              'px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer',
              japanDetailSection === 'standings' ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400 hover:text-slate-200',
            ]"
          >
            Klasemen
          </button>
          <button
            @click="japanDetailSection = 'schedule'"
            :class="[
              'px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer',
              japanDetailSection === 'schedule' ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400 hover:text-slate-200',
            ]"
          >
            Jadwal &amp; Hasil
          </button>
        </div>
      </div>

      <div v-if="selectedJapaneseLeague === 'jp_prince_takamado_u18'" class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex gap-1.5">
          <button
            @click="selectedU18Group = 'jp_u18_east'"
            :class="['px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer', selectedU18Group === 'jp_u18_east' ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400']"
          >
            Grup East (12)
          </button>
          <button
            @click="selectedU18Group = 'jp_u18_west'"
            :class="['px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer', selectedU18Group === 'jp_u18_west' ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400']"
          >
            Grup West (12)
          </button>
        </div>
        <div v-if="store.takamadoU18.finalFixtureId" class="px-3 py-1.5 rounded-lg bg-[#111927] border border-amber-500/40 text-xs text-amber-300 font-semibold">
          Final Nasional:
          <template v-for="fin in [store.fixtures.find(f => f.id === store.takamadoU18.finalFixtureId)]" :key="'u18fin'">
            <span v-if="fin" class="text-white ml-1">
              {{ store.clubMap[fin.homeClubId]?.shortName }} {{ fin.played ? `${fin.homeGoals}-${fin.awayGoals}` : 'vs' }} {{ store.clubMap[fin.awayClubId]?.shortName }}
            </span>
          </template>
        </div>
      </div>

      <CompetitionPlayerStatsView
        v-if="japanDetailSection === 'player_stats'"
        :competitionKey="selectedJapaneseLeague"
        :competitionLabel="japanLeagueRows.find((r) => r.id === selectedJapaneseLeague)?.name ?? ''"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <SeasonAwardsView
        v-else-if="japanDetailSection === 'awards'"
        :initialCompetition="selectedJapaneseLeague"
        :hideCompetitionTabs="true"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <div v-else-if="japanDetailSection === 'schedule'" class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex gap-1.5">
            <button
              v-for="sf in ([{ id: 'all', l: 'Semua' }, { id: 'upcoming', l: 'Mendatang' }, { id: 'played', l: 'Hasil' }] as const)"
              :key="sf.id"
              @click="japanScheduleFilter = sf.id"
              :class="[
                'px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer',
                japanScheduleFilter === sf.id ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400',
              ]"
            >
              {{ sf.l }}
            </button>
          </div>
          <select v-model="japanMatchdayFilter" class="bg-[#111927] border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-slate-200">
            <option value="all">Semua Matchday ({{ japanMatchdayOptions.length }})</option>
            <option v-for="md in japanMatchdayOptions" :key="md" :value="md">Matchday {{ md }}</option>
          </select>
        </div>
        <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
          <div class="overflow-x-auto max-h-[520px] overflow-y-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900/80 text-slate-400 border-b border-slate-800 sticky top-0">
                <tr>
                  <th class="py-2 px-3">Tanggal</th>
                  <th class="py-2 px-3">Pekan</th>
                  <th class="py-2 px-3">Babak</th>
                  <th class="py-2 px-3 text-right">Kandang</th>
                  <th class="py-2 px-3 text-center">Skor</th>
                  <th class="py-2 px-3">Tandang</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr v-for="f in japanFixtures" :key="f.id" class="hover:bg-slate-800/40">
                  <td class="py-2 px-3 text-slate-400 font-mono text-[11px]">{{ f.matchDate ?? getCalendarDateForWeek(store.seasonYear, f.week) }}</td>
                  <td class="py-2 px-3 text-slate-400">Pekan {{ f.week }}</td>
                  <td class="py-2 px-3 text-slate-300">{{ f.roundName }}</td>
                  <td class="py-2 px-3 text-right font-semibold text-white">
                    <button @click="handleClubClick(f.homeClubId)" class="hover:text-emerald-400 cursor-pointer">{{ store.clubMap[f.homeClubId]?.name }}</button>
                  </td>
                  <td class="py-2 px-3 text-center font-mono font-bold text-emerald-300">{{ f.played ? `${f.homeGoals} - ${f.awayGoals}` : 'vs' }}</td>
                  <td class="py-2 px-3 font-semibold text-white">
                    <button @click="handleClubClick(f.awayClubId)" class="hover:text-emerald-400 cursor-pointer">{{ store.clubMap[f.awayClubId]?.name }}</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <div v-else class="space-y-4">
        <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900/80 text-slate-400 border-b border-slate-800">
                <tr>
                  <th class="py-2.5 px-3">#</th>
                  <th class="py-2.5 px-3">Klub</th>
                  <th v-if="selectedJapaneseLeague === 'jp_jfl'" class="py-2.5 px-3 text-center">Lisensi J.League</th>
                  <th class="py-2.5 px-2 text-center">M</th>
                  <th class="py-2.5 px-2 text-center">Mng</th>
                  <th class="py-2.5 px-2 text-center">S</th>
                  <th class="py-2.5 px-2 text-center">K</th>
                  <th class="py-2.5 px-2 text-center">GM</th>
                  <th class="py-2.5 px-2 text-center">GK</th>
                  <th class="py-2.5 px-2 text-center">SG</th>
                  <th class="py-2.5 px-3 text-right">Poin</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="(row, idx) in japanStandings"
                  :key="row.clubId"
                  :class="['hover:bg-slate-800/40', getJapanZoneClass(idx), row.clubId === store.manager.clubId ? 'bg-emerald-500/10' : '']"
                >
                  <td class="py-2 px-3 font-bold text-slate-400">{{ idx + 1 }}</td>
                  <td class="py-2 px-3">
                    <button @click="handleClubClick(row.clubId)" class="flex items-center gap-2 text-left hover:text-emerald-400 cursor-pointer">
                      <ClubBadge :club="store.clubMap[row.clubId]" size="xs" />
                      <span class="font-semibold text-white">{{ store.clubMap[row.clubId]?.name }}</span>
                    </button>
                  </td>
                  <td v-if="selectedJapaneseLeague === 'jp_jfl'" class="py-2 px-3 text-center">
                    <span
                      :class="[
                        'px-2 py-0.5 rounded text-[10px] font-bold border',
                        store.clubMap[row.clubId]?.hasJLeagueLicense
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                          : 'bg-slate-800 text-slate-400 border-slate-700',
                      ]"
                    >
                      {{ store.clubMap[row.clubId]?.hasJLeagueLicense ? 'Terpenuhi' : 'Belum Ada' }}
                    </span>
                  </td>
                  <td class="py-2 px-2 text-center text-slate-300">{{ row.played }}</td>
                  <td class="py-2 px-2 text-center text-emerald-400">{{ row.won }}</td>
                  <td class="py-2 px-2 text-center text-slate-300">{{ row.drawn }}</td>
                  <td class="py-2 px-2 text-center text-rose-400">{{ row.lost }}</td>
                  <td class="py-2 px-2 text-center text-slate-300">{{ row.goalsFor }}</td>
                  <td class="py-2 px-2 text-center text-slate-300">{{ row.goalsAgainst }}</td>
                  <td class="py-2 px-2 text-center text-slate-200">{{ row.goalsFor - row.goalsAgainst }}</td>
                  <td class="py-2 px-3 text-right font-black text-white">{{ row.points }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="flex flex-wrap gap-4 text-[11px] text-slate-400 px-1">
          <template v-if="selectedJapaneseLeague === 'jp_j1_league'">
            <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-amber-400"></span> Peringkat 1: Juara J1 League</span>
            <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-rose-500"></span> Peringkat 18–20: Degradasi ke J2 League</span>
          </template>
          <template v-else-if="selectedJapaneseLeague === 'jp_j2_league'">
            <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-emerald-600"></span> Peringkat 1–2: Promosi Otomatis ke J1</span>
            <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-lime-400"></span> Peringkat 3–6: Play-off Promosi</span>
            <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-rose-500"></span> Peringkat 18–20: Degradasi ke J3 League</span>
          </template>
          <template v-else-if="selectedJapaneseLeague === 'jp_j3_league'">
            <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-emerald-600"></span> Peringkat 1–2: Promosi Otomatis ke J2</span>
            <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-lime-400"></span> Peringkat 3–6: Play-off Promosi</span>
            <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-amber-500"></span> Peringkat 19–20: Zona Degradasi Kondisional (Sesuai Lisensi JFL)</span>
          </template>
          <template v-else>
            <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-amber-400"></span> Peringkat 1: Juara JFL (Promosi ke J3 Wajib Memiliki Lisensi J.League)</span>
          </template>
        </div>

        <div v-if="japanPlayoffMatches" class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-3 text-xs">
          <div class="font-bold text-emerald-400 uppercase tracking-wider">Play-off Promosi (1 Tiket Terakhir)</div>
          <div v-if="!japanPlayoffMatches.bracket.created" class="text-slate-400">
            Semifinal (3 vs 6, 4 vs 5) &amp; Final dijadwalkan otomatis setelah seluruh 38 pekan reguler selesai.
          </div>
          <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div v-for="item in [{ label: 'Semifinal 1 (3 vs 6)', f: japanPlayoffMatches.sf1 }, { label: 'Semifinal 2 (4 vs 5)', f: japanPlayoffMatches.sf2 }, { label: 'Final Play-off', f: japanPlayoffMatches.final }]" :key="item.label" class="p-3 rounded-lg bg-slate-900/70 border border-slate-800 space-y-1.5">
              <div class="text-[10px] font-bold text-slate-400">{{ item.label }}</div>
              <div v-if="item.f" class="flex justify-between text-white font-semibold">
                <span class="truncate">{{ store.clubMap[item.f.homeClubId]?.shortName }} vs {{ store.clubMap[item.f.awayClubId]?.shortName }}</span>
                <span class="font-mono text-emerald-300">{{ item.f.played ? `${item.f.homeGoals}-${item.f.awayGoals}` : `Pekan ${item.f.week}` }}</span>
              </div>
              <div v-else class="text-slate-500">Menunggu semifinal...</div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.75: /competitions/europe/spain ==================== -->
    <template v-else-if="viewMode === 'spain'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <button
            @click="viewMode = 'europe'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Eropa
          </button>
          <span class="text-xs text-slate-400">Kompetisi → Eropa → <strong class="text-white">Spanyol</strong></span>
        </div>
      </div>

      <div class="space-y-2.5">
        <div class="flex items-center gap-2">
          <CountryFlag country="Spain" size="sm" />
          <h2 class="text-base font-bold text-white">Liga Spanyol (3 Kasta • 82 Klub)</h2>
        </div>
        <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th class="py-3.5 px-5 font-medium">Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Status Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Peserta</th>
                  <th class="py-3.5 px-4 font-medium">Format &amp; Promosi/Degradasi</th>
                  <th class="py-3.5 px-4 font-medium">Musim</th>
                  <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="item in spainLeagueRows"
                  :key="item.id"
                  @click="openSpanishCompetition(item.id)"
                  class="hover:bg-slate-800/35 transition cursor-pointer"
                >
                  <td class="py-4 px-5">
                    <div class="flex items-center gap-3">
                      <span class="text-lg">{{ item.icon }}</span>
                      <span class="font-semibold text-white">{{ item.name }}</span>
                    </div>
                  </td>
                  <td class="py-4 px-4">
                    <span
                      :class="[
                        'px-2.5 py-0.5 rounded-full text-[11px] font-semibold border',
                        item.statusComp === 'Profesional'
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          : 'bg-sky-500/15 text-sky-300 border-sky-500/30',
                      ]"
                    >
                      {{ item.statusComp }}
                    </span>
                  </td>
                  <td class="py-4 px-4 text-slate-300 font-medium">{{ item.participants }}</td>
                  <td class="py-4 px-4 text-slate-300">{{ item.info }}</td>
                  <td class="py-4 px-4 text-slate-400">{{ item.season }}</td>
                  <td class="py-4 px-5 text-right">
                    <button
                      @click.stop="openSpanishCompetition(item.id)"
                      class="px-4 py-1.5 rounded-full border border-slate-600 hover:border-emerald-400 hover:text-emerald-300 text-xs font-semibold text-slate-200 transition cursor-pointer"
                    >
                      Lihat
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="pt-2 space-y-2.5">
        <h3 class="text-sm font-bold text-slate-200">Piala Domestik Spanyol</h3>
        <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th class="py-3.5 px-5 font-medium">Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Kategori</th>
                  <th class="py-3.5 px-4 font-medium">Peserta</th>
                  <th class="py-3.5 px-4 font-medium">Format &amp; Jadwal</th>
                  <th class="py-3.5 px-4 font-medium">Status</th>
                  <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="cup in spainCupRows"
                  :key="cup.id"
                  @click="openSpanishCup(cup.id)"
                  class="hover:bg-slate-800/35 transition cursor-pointer"
                >
                  <td class="py-4 px-5">
                    <div class="flex items-center gap-3">
                      <span class="text-lg">{{ cup.icon }}</span>
                      <span class="font-semibold text-white">{{ cup.name }}</span>
                    </div>
                  </td>
                  <td class="py-4 px-4">
                    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-amber-500/15 text-amber-300 border-amber-500/30">
                      {{ cup.category }}
                    </span>
                  </td>
                  <td class="py-4 px-4 text-slate-300 font-medium">{{ cup.participants }}</td>
                  <td class="py-4 px-4 text-slate-300">{{ cup.info }}</td>
                  <td class="py-4 px-4 text-emerald-300 font-semibold">{{ cup.status }}</td>
                  <td class="py-4 px-5 text-right">
                    <button
                      @click.stop="openSpanishCup(cup.id)"
                      class="px-4 py-1.5 rounded-full border border-slate-600 hover:border-emerald-400 hover:text-emerald-300 text-xs font-semibold text-slate-200 transition cursor-pointer"
                    >
                      Lihat
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.76: /competitions/europe/spain/cup ==================== -->
    <template v-else-if="viewMode === 'spain_cup_detail'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <button
            @click="viewMode = 'spain'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Spanyol
          </button>
          <button
            @click="spainCupSection = spainCupSection === 'player_stats' ? 'bracket' : 'player_stats'"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer transition',
              spainCupSection === 'player_stats'
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200',
            ]"
          >
            <BarChart3 class="w-3.5 h-3.5" /> Statistik Pemain
          </button>
          <button
            @click="spainCupSection = spainCupSection === 'awards' ? 'bracket' : 'awards'"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer transition',
              spainCupSection === 'awards'
                ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200',
            ]"
          >
            <Trophy class="w-3.5 h-3.5" /> Awarding
          </button>
        </div>
        <div class="text-xs text-slate-400">
          Spanyol → <strong class="text-white">{{ selectedSpanishCup === 'es_supercopa' ? 'Supercopa de España' : 'Copa del Rey' }}</strong>
        </div>
      </div>

      <CompetitionPlayerStatsView
        v-if="spainCupSection === 'player_stats'"
        :competitionKey="selectedSpanishCup"
        :competitionLabel="selectedSpanishCup === 'es_supercopa' ? 'Supercopa de España' : 'Copa del Rey'"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <SeasonAwardsView
        v-else-if="spainCupSection === 'awards'"
        :initialCompetition="selectedSpanishCup"
        :hideCompetitionTabs="true"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <div v-else class="space-y-4">
        <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-base font-bold text-white">
              {{ selectedSpanishCup === 'es_supercopa' ? 'Supercopa de España (Final Four • Januari)' : 'Copa del Rey (72 Klub Senior • Tanpa B-Team)' }}
            </h2>
            <p class="text-[11px] text-slate-400">
              Babak aktif: <strong class="text-emerald-300">{{ activeSpanishCupState.currentRoundKey }}</strong>
              <span v-if="activeSpanishCupState.championClubId" class="ml-2 text-amber-300 font-bold">
                • Juara: {{ store.clubMap[activeSpanishCupState.championClubId]?.name }}
              </span>
            </p>
          </div>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="r in activeSpanishCupRoundMeta"
              :key="r.key"
              @click="selectedSpainCupRound = r.key"
              :class="[
                'px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer',
                selectedSpainCupRound === r.key
                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200',
              ]"
            >
              {{ r.label }}
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <div
            v-for="tie in activeSpanishCupTies"
            :key="tie.id"
            class="bg-[#111927] border border-slate-800 rounded-xl p-3 flex items-center justify-between text-xs gap-2"
          >
            <div class="flex-1 space-y-1">
              <div class="flex items-center justify-between">
                <button @click="handleClubClick(tie.homeClubId)" class="flex items-center gap-1.5 font-semibold text-white hover:text-emerald-400 cursor-pointer">
                  <ClubBadge :club="store.clubMap[tie.homeClubId]" size="xs" />
                  <span>{{ store.clubMap[tie.homeClubId]?.name }}</span>
                  <span v-if="!tie.isNeutralVenue && !tie.isTwoLegged" class="text-[10px] text-emerald-400">(H)</span>
                </button>
                <span class="font-mono text-slate-300">
                  <template v-if="tie.isTwoLegged">
                    {{ store.fixtures.find((f) => f.id === tie.leg1FixtureId)?.played ? `${store.fixtures.find((f) => f.id === tie.leg1FixtureId)?.homeGoals}-${store.fixtures.find((f) => f.id === tie.leg1FixtureId)?.awayGoals}` : '-' }}
                    /
                    {{ store.fixtures.find((f) => f.id === tie.leg2FixtureId)?.played ? `${store.fixtures.find((f) => f.id === tie.leg2FixtureId)?.awayGoals}-${store.fixtures.find((f) => f.id === tie.leg2FixtureId)?.homeGoals}` : '-' }}
                  </template>
                  <template v-else>
                    {{ store.fixtures.find((f) => f.id === tie.fixtureId)?.played ? `${store.fixtures.find((f) => f.id === tie.fixtureId)?.homeGoals} - ${store.fixtures.find((f) => f.id === tie.fixtureId)?.awayGoals}` : `Pekan ${tie.week}` }}
                  </template>
                </span>
              </div>
              <div class="flex items-center justify-between">
                <button @click="handleClubClick(tie.awayClubId)" class="flex items-center gap-1.5 font-semibold text-slate-300 hover:text-emerald-400 cursor-pointer">
                  <ClubBadge :club="store.clubMap[tie.awayClubId]" size="xs" />
                  <span>{{ store.clubMap[tie.awayClubId]?.name }}</span>
                </button>
                <span v-if="tie.winnerClubId" class="text-[10px] text-emerald-400 font-bold">
                  Lolos: {{ store.clubMap[tie.winnerClubId]?.shortName }}
                </span>
              </div>
              <div v-if="tie.homeReason" class="text-[10px] text-slate-500">{{ tie.homeReason }}</div>
            </div>
          </div>
          <div v-if="activeSpanishCupTies.length === 0" class="col-span-full bg-[#111927] border border-slate-800 rounded-xl p-6 text-center text-xs text-slate-500">
            Babak ini belum digenerate (menunggu babak sebelumnya selesai).
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.77: /competitions/europe/spain/detail ==================== -->
    <template v-else-if="viewMode === 'spain_detail'">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-2">
          <button
            @click="viewMode = 'spain'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Spanyol
          </button>
          <button
            @click="spainDetailSection = 'standings'"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
              spainDetailSection === 'standings'
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
            ]"
          >
            Klasemen &amp; Play-off
          </button>
          <button
            @click="spainDetailSection = 'schedule'"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
              spainDetailSection === 'schedule'
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
            ]"
          >
            Jadwal &amp; Hasil
          </button>
          <button
            @click="spainDetailSection = 'player_stats'"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer inline-flex items-center gap-1.5',
              spainDetailSection === 'player_stats'
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
            ]"
          >
            <BarChart3 class="w-3.5 h-3.5" /> Statistik Pemain
          </button>
          <button
            @click="spainDetailSection = 'awards'"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer inline-flex items-center gap-1.5',
              spainDetailSection === 'awards'
                ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
            ]"
          >
            <Trophy class="w-3.5 h-3.5" /> Arsip Awarding
          </button>
        </div>

        <h2 class="text-sm font-bold text-white flex items-center gap-2">
          <span class="hidden md:inline text-xs font-normal text-slate-400">Kompetisi → Eropa → Spanyol →</span>
          <span>{{ spainLeagueRows.find((r) => r.id === selectedSpanishLeague)?.name }}</span>
        </h2>
      </div>
      <div
        v-if="isSpanishNonEuLeague(selectedSpanishLeague)"
        class="px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/25 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-2"
      >
        <span class="font-semibold">Regulasi Skuad &amp; Non-EU:</span>
        <span v-if="selectedSpanishLeague === 'es_laliga'">
          25 Skuad Utama • Maks 3 Non-EU (boleh main bersamaan) • Maks 8 Slot Pembinaan • Nomor 1–25 (GK: 1, 13, 25; Tim B: 26+)
        </span>
        <span v-else-if="selectedSpanishLeague === 'es_laliga2'">
          25 Skuad Utama • Maks 2 Non-EU (boleh main bersamaan) • Nomor 1–25 (Tim B: 26+)
        </span>
      </div>

      <!-- Group Switcher for Primera Federación (Grupo I / Grupo II) -->
      <div
        v-if="selectedSpanishLeague === 'es_primera_federacion' && (spainDetailSection === 'standings' || spainDetailSection === 'schedule')"
        class="flex flex-wrap items-center gap-2"
      >
        <button
          @click="selectedPrimeraFedGroup = 'es_primera_fed_g1'; spainMatchdayFilter = 'all'"
          :class="[
            'px-4 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
            selectedPrimeraFedGroup === 'es_primera_fed_g1'
              ? 'bg-sky-500/20 border-sky-500 text-sky-300'
              : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
          ]"
        >
          Grupo I (20)
        </button>
        <button
          @click="selectedPrimeraFedGroup = 'es_primera_fed_g2'; spainMatchdayFilter = 'all'"
          :class="[
            'px-4 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
            selectedPrimeraFedGroup === 'es_primera_fed_g2'
              ? 'bg-sky-500/20 border-sky-500 text-sky-300'
              : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
          ]"
        >
          Grupo II (20)
        </button>
      </div>

      <CompetitionPlayerStatsView
        v-if="spainDetailSection === 'player_stats'"
        :competitionKey="selectedSpanishLeague"
        :competitionLabel="spainLeagueRows.find((r) => r.id === selectedSpanishLeague)?.name ?? 'Liga Spanyol'"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <SeasonAwardsView
        v-else-if="spainDetailSection === 'awards'"
        :initialCompetition="activeSpanishLeague"
        :hideCompetitionTabs="true"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <div v-else-if="spainDetailSection === 'standings'" class="space-y-3">
        <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="text-base font-bold text-white">
              {{ spainLeagueRows.find((r) => r.id === selectedSpanishLeague)?.name }}
              <span v-if="selectedSpanishLeague === 'es_primera_federacion'" class="text-sky-300 text-sm font-semibold ml-1">
                — {{ selectedPrimeraFedGroup === 'es_primera_fed_g1' ? 'Grupo I' : 'Grupo II' }}
              </span>
            </h2>
            <p class="text-[11px] text-slate-400">{{ spainLeagueRows.find((r) => r.id === selectedSpanishLeague)?.info }}</p>
          </div>
          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-emerald-500/15 text-emerald-300 border-emerald-500/30">
            {{ spainLeagueRows.find((r) => r.id === selectedSpanishLeague)?.statusComp }}
          </span>
        </div>

        <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900/80 text-slate-400 border-b border-slate-800">
                <tr>
                  <th class="py-2.5 px-3">#</th>
                  <th class="py-2.5 px-3">Klub</th>
                  <th class="py-2.5 px-2 text-center">M</th>
                  <th class="py-2.5 px-2 text-center">Mng</th>
                  <th class="py-2.5 px-2 text-center">S</th>
                  <th class="py-2.5 px-2 text-center">K</th>
                  <th class="py-2.5 px-2 text-center">GM</th>
                  <th class="py-2.5 px-2 text-center">GK</th>
                  <th class="py-2.5 px-2 text-center">SG</th>
                  <th class="py-2.5 px-3 text-right">Poin</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="(row, idx) in spainStandings"
                  :key="row.clubId"
                  :class="['hover:bg-slate-800/40', getSpainZoneClass(idx), row.clubId === store.manager.clubId ? 'bg-emerald-500/10' : '']"
                >
                  <td class="py-2 px-3 font-bold text-slate-400">{{ idx + 1 }}</td>
                  <td class="py-2 px-3">
                    <button @click="handleClubClick(row.clubId)" class="flex items-center gap-2 text-left hover:text-emerald-400 cursor-pointer">
                      <ClubBadge :club="store.clubMap[row.clubId]" size="xs" />
                      <span class="font-semibold text-white">{{ store.clubMap[row.clubId]?.name }}</span>
                      <span
                        v-if="store.clubMap[row.clubId]?.isReserveTeam"
                        title="Tim Satelit / Cadangan (Terikat aturan promosi & degradasi paksa klub induk)"
                        class="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[9px] font-bold"
                      >
                        Tim B
                      </span>
                    </button>
                  </td>
                  <td class="py-2 px-2 text-center">{{ row.played }}</td>
                  <td class="py-2 px-2 text-center text-emerald-400">{{ row.won }}</td>
                  <td class="py-2 px-2 text-center text-slate-400">{{ row.drawn }}</td>
                  <td class="py-2 px-2 text-center text-rose-400">{{ row.lost }}</td>
                  <td class="py-2 px-2 text-center">{{ row.goalsFor }}</td>
                  <td class="py-2 px-2 text-center">{{ row.goalsAgainst }}</td>
                  <td class="py-2 px-2 text-center font-mono">{{ row.goalsFor - row.goalsAgainst >= 0 ? `+${row.goalsFor - row.goalsAgainst}` : row.goalsFor - row.goalsAgainst }}</td>
                  <td class="py-2 px-3 text-right font-black text-white">{{ row.points }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div v-if="spainPlayoffMatches && spainPlayoffMatches.bracket.created" class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-2">
          <h3 class="text-xs font-bold uppercase tracking-wider text-sky-300">Play-off Promosi</h3>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
            <div v-for="item in [{ lbl: 'Semifinal 1', f: spainPlayoffMatches.sf1 }, { lbl: 'Semifinal 2', f: spainPlayoffMatches.sf2 }, { lbl: 'Final Promosi', f: spainPlayoffMatches.final }]" :key="item.lbl" class="bg-slate-900 border border-slate-800 rounded-lg p-2.5">
              <div class="text-[10px] text-slate-400 mb-1">{{ item.lbl }}</div>
              <div v-if="item.f" class="flex justify-between text-white font-semibold">
                <span class="truncate">{{ store.clubMap[item.f.homeClubId]?.shortName }} vs {{ store.clubMap[item.f.awayClubId]?.shortName }}</span>
                <span class="font-mono text-emerald-300">{{ item.f.played ? `${item.f.homeGoals}-${item.f.awayGoals}` : `Pekan ${item.f.week}` }}</span>
              </div>
              <div v-else class="text-slate-500">Menunggu semifinal...</div>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex gap-1.5">
            <button
              v-for="sf in ([{ id: 'all', l: 'Semua' }, { id: 'upcoming', l: 'Mendatang' }, { id: 'played', l: 'Hasil' }] as const)"
              :key="sf.id"
              @click="spainScheduleFilter = sf.id"
              :class="[
                'px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer',
                spainScheduleFilter === sf.id ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400',
              ]"
            >
              {{ sf.l }}
            </button>
          </div>
          <select v-model="spainMatchdayFilter" class="bg-[#111927] border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200">
            <option value="all">Semua Pekan</option>
            <option v-for="md in spainMatchdayOptions" :key="md" :value="md">Matchday {{ md }}</option>
          </select>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <div
            v-for="f in spainFixtures"
            :key="f.id"
            class="bg-[#111927] border border-slate-800 rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs gap-2"
          >
            <div class="text-[10px] text-slate-500 w-16 shrink-0">
              <div>MD {{ f.matchday }}</div>
              <div>{{ f.matchDate ?? getCalendarDateForWeek(store.seasonYear, f.week) }}</div>
            </div>
            <div class="flex-1 flex items-center justify-between gap-2 min-w-0">
              <button @click="handleClubClick(f.homeClubId)" class="truncate text-right flex-1 font-semibold text-white hover:text-emerald-300 cursor-pointer">
                {{ store.clubMap[f.homeClubId]?.shortName }}
              </button>
              <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-emerald-300 shrink-0">
                {{ f.played ? `${f.homeGoals} - ${f.awayGoals}` : 'vs' }}
              </span>
              <button @click="handleClubClick(f.awayClubId)" class="truncate text-left flex-1 font-semibold text-slate-300 hover:text-emerald-300 cursor-pointer">
                {{ store.clubMap[f.awayClubId]?.shortName }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.775: /competitions/europe/italy ==================== -->
    <template v-else-if="viewMode === 'italy'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <button
            @click="viewMode = 'europe'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Eropa
          </button>
          <span class="text-xs text-slate-400">Kompetisi → Eropa → <strong class="text-white">Italia</strong></span>
        </div>
      </div>

      <div class="space-y-2.5">
        <div class="flex items-center gap-2">
          <CountryFlag country="Italy" size="sm" />
          <h2 class="text-base font-bold text-white">Liga Italia (3 Kasta Senior + Primavera 1 • 100 Klub)</h2>
        </div>
        <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th class="py-3.5 px-5 font-medium">Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Status Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Peserta</th>
                  <th class="py-3.5 px-4 font-medium">Format &amp; Promosi/Degradasi</th>
                  <th class="py-3.5 px-4 font-medium">Musim</th>
                  <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="item in italyLeagueRows"
                  :key="item.id"
                  @click="openItalianCompetition(item.id)"
                  class="hover:bg-slate-800/35 transition cursor-pointer"
                >
                  <td class="py-4 px-5">
                    <div class="flex items-center gap-3">
                      <span class="text-lg">{{ item.icon }}</span>
                      <span class="font-semibold text-white">{{ item.name }}</span>
                    </div>
                  </td>
                  <td class="py-4 px-4">
                    <span
                      :class="[
                        'px-2.5 py-0.5 rounded-full text-[11px] font-semibold border',
                        item.statusComp === 'Development'
                          ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                          : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
                      ]"
                    >
                      {{ item.statusComp }}
                    </span>
                  </td>
                  <td class="py-4 px-4 text-slate-300 font-medium">{{ item.participants }}</td>
                  <td class="py-4 px-4 text-slate-300">{{ item.info }}</td>
                  <td class="py-4 px-4 text-slate-400">{{ item.season }}</td>
                  <td class="py-4 px-5 text-right">
                    <button
                      @click.stop="openItalianCompetition(item.id)"
                      class="px-4 py-1.5 rounded-full border border-slate-600 hover:border-emerald-400 hover:text-emerald-300 text-xs font-semibold text-slate-200 transition cursor-pointer"
                    >
                      Lihat
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="pt-2 space-y-2.5">
        <h3 class="text-sm font-bold text-slate-200">Piala Domestik Italia</h3>
        <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th class="py-3.5 px-5 font-medium">Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Kategori</th>
                  <th class="py-3.5 px-4 font-medium">Peserta</th>
                  <th class="py-3.5 px-4 font-medium">Format &amp; Jadwal</th>
                  <th class="py-3.5 px-4 font-medium">Status</th>
                  <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="cup in italyCupRows"
                  :key="cup.id"
                  @click="openItalianCup(cup.id)"
                  class="hover:bg-slate-800/35 transition cursor-pointer"
                >
                  <td class="py-4 px-5">
                    <div class="flex items-center gap-3">
                      <span class="text-lg">{{ cup.icon }}</span>
                      <span class="font-semibold text-white">{{ cup.name }}</span>
                    </div>
                  </td>
                  <td class="py-4 px-4">
                    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-amber-500/15 text-amber-300 border-amber-500/30">
                      {{ cup.category }}
                    </span>
                  </td>
                  <td class="py-4 px-4 text-slate-300 font-medium">{{ cup.participants }}</td>
                  <td class="py-4 px-4 text-slate-300">{{ cup.info }}</td>
                  <td class="py-4 px-4 text-emerald-300 font-semibold">{{ cup.status }}</td>
                  <td class="py-4 px-5 text-right">
                    <button
                      @click.stop="openItalianCup(cup.id)"
                      class="px-4 py-1.5 rounded-full border border-slate-600 hover:border-emerald-400 hover:text-emerald-300 text-xs font-semibold text-slate-200 transition cursor-pointer"
                    >
                      Lihat
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.776: /competitions/europe/italy/cup ==================== -->
    <template v-else-if="viewMode === 'italy_cup_detail'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <button
            @click="viewMode = 'italy'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Italia
          </button>
          <button
            v-for="sec in ([{ id: 'bracket', l: 'Bagan Pertandingan' }, { id: 'schedule', l: 'Semua Jadwal' }, { id: 'player_stats', l: 'Statistik Pemain' }, { id: 'awards', l: 'Arsip Awarding' }] as const)"
            :key="sec.id"
            @click="italyCupSection = sec.id"
            :class="[
              'px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
              italyCupSection === sec.id ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400',
            ]"
          >
            {{ sec.l }}
          </button>
        </div>
        <h2 class="text-sm font-bold text-white">{{ italyCupRows.find((c) => c.id === selectedItalianCup)?.name }}</h2>
      </div>

      <CompetitionPlayerStatsView
        v-if="italyCupSection === 'player_stats'"
        :competitionKey="selectedItalianCup"
        :competitionLabel="italyCupRows.find((c) => c.id === selectedItalianCup)?.name ?? 'Piala Italia'"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <SeasonAwardsView
        v-else-if="italyCupSection === 'awards'"
        :initialCompetition="selectedItalianCup"
        :hideCompetitionTabs="true"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <div v-else-if="italyCupSection === 'bracket'" class="space-y-3">
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="r in italyCupRoundOptions"
            :key="r.key"
            @click="selectedItalyCupRound = r.key"
            :class="[
              'px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer',
              selectedItalyCupRound === r.key ? 'bg-sky-500/20 border-sky-500 text-sky-300' : 'bg-[#111927] border-slate-800 text-slate-400',
            ]"
          >
            {{ r.label }}
          </button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <div v-for="tie in italyCupTiesForRound" :key="tie.id" class="bg-[#111927] border border-slate-800 rounded-xl p-3 text-xs space-y-1.5">
            <div class="flex items-center justify-between text-[10px] text-slate-400">
              <span>{{ tie.roundLabel }}</span>
              <span>Pekan {{ tie.week }}</span>
            </div>
            <div class="flex items-center justify-between gap-2 font-semibold text-white">
              <button @click="handleClubClick(tie.homeClubId)" class="flex items-center gap-1.5 truncate hover:text-emerald-300 cursor-pointer">
                <ClubBadge :club="store.clubMap[tie.homeClubId]" size="xs" />
                <span class="truncate">{{ store.clubMap[tie.homeClubId]?.name }}</span>
              </button>
              <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-emerald-300 shrink-0">
                <template v-if="tie.isTwoLegged">
                  {{
                    (() => {
                      const l1 = store.fixtures.find((f) => f.id === tie.leg1FixtureId)
                      const l2 = store.fixtures.find((f) => f.id === tie.leg2FixtureId)
                      return `${l1?.played ? `${l1.homeGoals}-${l1.awayGoals}` : 'Leg1'} / ${l2?.played ? `${l2.homeGoals}-${l2.awayGoals}` : 'Leg2'}`
                    })()
                  }}
                </template>
                <template v-else>
                  {{
                    (() => {
                      const fx = store.fixtures.find((f) => f.id === tie.fixtureId)
                      return fx?.played ? `${fx.homeGoals} - ${fx.awayGoals}` : 'vs'
                    })()
                  }}
                </template>
              </span>
              <button @click="handleClubClick(tie.awayClubId)" class="flex items-center gap-1.5 truncate hover:text-emerald-300 cursor-pointer">
                <span class="truncate">{{ store.clubMap[tie.awayClubId]?.name }}</span>
                <ClubBadge :club="store.clubMap[tie.awayClubId]" size="xs" />
              </button>
            </div>
          </div>
          <div v-if="italyCupTiesForRound.length === 0" class="col-span-full p-6 text-center text-xs text-slate-500 bg-[#111927] border border-slate-800 rounded-xl">
            Babak ini belum dimulai.
          </div>
        </div>
      </div>
      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        <div v-for="f in italyCupFixtures" :key="f.id" class="bg-[#111927] border border-slate-800 rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs gap-2">
          <span class="text-[10px] text-slate-500 w-24 truncate">{{ f.roundName }}</span>
          <span class="font-semibold text-white truncate flex-1 text-right">{{ store.clubMap[f.homeClubId]?.shortName }}</span>
          <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-emerald-300">{{ f.played ? `${f.homeGoals}-${f.awayGoals}` : `Pekan ${f.week}` }}</span>
          <span class="font-semibold text-slate-300 truncate flex-1">{{ store.clubMap[f.awayClubId]?.shortName }}</span>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.777: /competitions/europe/italy/league ==================== -->
    <template v-else-if="viewMode === 'italy_detail'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <button
            @click="viewMode = 'italy'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Italia
          </button>
          <button
            v-for="sec in ([{ id: 'standings', l: 'Klasemen & Play-off' }, { id: 'schedule', l: 'Jadwal & Hasil' }, { id: 'player_stats', l: 'Statistik Pemain' }, { id: 'awards', l: 'Arsip Awarding' }] as const)"
            :key="sec.id"
            @click="italyDetailSection = sec.id"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
              italyDetailSection === sec.id ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400',
            ]"
          >
            {{ sec.l }}
          </button>
        </div>
        <h2 class="text-sm font-bold text-white">{{ italyLeagueRows.find((r) => r.id === selectedItalianLeague)?.name }}</h2>
      </div>

      <div
        v-if="isItalyLeague(selectedItalianLeague)"
        class="px-3 py-2 rounded-lg bg-sky-500/10 border border-sky-500/25 text-xs text-sky-200 flex flex-wrap items-center justify-between gap-2"
      >
        <span class="font-semibold">Regulasi Skuad Italia:</span>
        <span>Maks. 25 Skuad Utama (U-22 bebas kuota) • Min. 8 Binaan Italia (Min. 4 Binaan Klub) • Maks. 2 Non-UE/musim</span>
      </div>

      <!-- Serie C Group & Playoff Switcher -->
      <div
        v-if="selectedItalianLeague === 'it_serie_c' && (italyDetailSection === 'standings' || italyDetailSection === 'schedule')"
        class="flex flex-wrap items-center gap-2"
      >
        <button
          v-for="tab in ([{ id: 'it_serie_c_a', l: 'Girone A' }, { id: 'it_serie_c_b', l: 'Girone B' }, { id: 'it_serie_c_c', l: 'Girone C' }, { id: 'playoff', l: 'Play-off Promosi' }] as const)"
          :key="tab.id"
          @click="selectedItalySerieCTab = tab.id; italyMatchdayFilter = 'all'"
          :class="[
            'px-4 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
            selectedItalySerieCTab === tab.id ? 'bg-sky-500/20 border-sky-500 text-sky-300' : 'bg-[#111927] border-slate-800 text-slate-400',
          ]"
        >
          {{ tab.l }}
        </button>
      </div>

      <CompetitionPlayerStatsView
        v-if="italyDetailSection === 'player_stats'"
        :competitionKey="selectedItalianLeague === 'it_serie_c' ? 'it_serie_c' : selectedItalianLeague"
        :competitionLabel="italyLeagueRows.find((r) => r.id === selectedItalianLeague)?.name ?? 'Liga Italia'"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <SeasonAwardsView
        v-else-if="italyDetailSection === 'awards'"
        :initialCompetition="selectedItalianLeague === 'it_serie_c' ? (selectedItalySerieCTab === 'playoff' ? 'it_serie_c_a' : selectedItalySerieCTab) : selectedItalianLeague"
        :hideCompetitionTabs="true"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <div v-else-if="italyDetailSection === 'standings'" class="space-y-3">
        <div v-if="selectedItalianLeague === 'it_serie_c' && selectedItalySerieCTab === 'playoff'" class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-3">
          <h3 class="text-xs font-bold uppercase tracking-wider text-sky-300">Play-off Promosi Serie C (1 Tiket ke Serie B)</h3>
          <div v-if="store.italianSerieCPlayoff?.created" class="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
            <div v-for="fid in [...store.italianSerieCPlayoff.qfIds, ...store.italianSerieCPlayoff.sfIds, store.italianSerieCPlayoff.finalLeg1Id, store.italianSerieCPlayoff.finalLeg2Id].filter(Boolean)" :key="fid" class="bg-slate-900 border border-slate-800 rounded-lg p-2.5 flex justify-between items-center">
              <span class="text-slate-400 text-[10px]">{{ store.fixtures.find((f) => f.id === fid)?.roundName }}</span>
              <span class="text-white font-semibold">
                {{ store.clubMap[store.fixtures.find((f) => f.id === fid)!.homeClubId]?.shortName }}
                {{ store.fixtures.find((f) => f.id === fid)?.played ? `${store.fixtures.find((f) => f.id === fid)?.homeGoals}-${store.fixtures.find((f) => f.id === fid)?.awayGoals}` : 'vs' }}
                {{ store.clubMap[store.fixtures.find((f) => f.id === fid)!.awayClubId]?.shortName }}
              </span>
            </div>
          </div>
          <p v-else class="text-xs text-slate-500">Play-off Promosi akan dibuat setelah seluruh laga reguler Girone A, B, dan C rampung.</p>
        </div>

        <div v-else class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900/80 text-slate-400 border-b border-slate-800">
                <tr>
                  <th class="py-2.5 px-3">#</th>
                  <th class="py-2.5 px-3">Klub</th>
                  <th class="py-2.5 px-2 text-center">M</th>
                  <th class="py-2.5 px-2 text-center">Mng</th>
                  <th class="py-2.5 px-2 text-center">S</th>
                  <th class="py-2.5 px-2 text-center">K</th>
                  <th class="py-2.5 px-2 text-center">GM</th>
                  <th class="py-2.5 px-2 text-center">GK</th>
                  <th class="py-2.5 px-2 text-center">SG</th>
                  <th class="py-2.5 px-3 text-right">Poin</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="(row, idx) in italyStandings"
                  :key="row.clubId"
                  :class="['hover:bg-slate-800/40', getItalyZoneClass(idx), row.clubId === store.manager.clubId ? 'bg-emerald-500/10' : '']"
                >
                  <td class="py-2 px-3 font-bold text-slate-400">{{ idx + 1 }}</td>
                  <td class="py-2 px-3">
                    <button @click="handleClubClick(row.clubId)" class="flex items-center gap-2 text-left hover:text-emerald-400 cursor-pointer">
                      <ClubBadge :club="store.clubMap[row.clubId]" size="xs" />
                      <span class="font-semibold text-white">{{ store.clubMap[row.clubId]?.name }}</span>
                    </button>
                  </td>
                  <td class="py-2 px-2 text-center">{{ row.played }}</td>
                  <td class="py-2 px-2 text-center text-emerald-400">{{ row.won }}</td>
                  <td class="py-2 px-2 text-center text-slate-400">{{ row.drawn }}</td>
                  <td class="py-2 px-2 text-center text-rose-400">{{ row.lost }}</td>
                  <td class="py-2 px-2 text-center">{{ row.goalsFor }}</td>
                  <td class="py-2 px-2 text-center">{{ row.goalsAgainst }}</td>
                  <td class="py-2 px-2 text-center font-mono">{{ row.goalsFor - row.goalsAgainst >= 0 ? `+${row.goalsFor - row.goalsAgainst}` : row.goalsFor - row.goalsAgainst }}</td>
                  <td class="py-2 px-3 text-right font-black text-white">{{ row.points }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div v-else class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex gap-1.5">
            <button
              v-for="sf in ([{ id: 'all', l: 'Semua' }, { id: 'upcoming', l: 'Mendatang' }, { id: 'played', l: 'Hasil' }] as const)"
              :key="sf.id"
              @click="italyScheduleFilter = sf.id"
              :class="[
                'px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer',
                italyScheduleFilter === sf.id ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400',
              ]"
            >
              {{ sf.l }}
            </button>
          </div>
          <select v-model="italyMatchdayFilter" class="bg-[#111927] border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200">
            <option value="all">Semua Pekan</option>
            <option v-for="md in italyMatchdayOptions" :key="md" :value="md">Matchday {{ md }}</option>
          </select>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <div
            v-for="f in italyFixtures"
            :key="f.id"
            class="bg-[#111927] border border-slate-800 rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs gap-2"
          >
            <div class="text-[10px] text-slate-500 w-16 shrink-0">
              <div>MD {{ f.matchday }}</div>
              <div>{{ f.matchDate ?? getCalendarDateForWeek(store.seasonYear, f.week) }}</div>
            </div>
            <div class="flex-1 flex items-center justify-between gap-2 min-w-0">
              <button @click="handleClubClick(f.homeClubId)" class="truncate text-right flex-1 font-semibold text-white hover:text-emerald-300 cursor-pointer">
                {{ store.clubMap[f.homeClubId]?.shortName }}
              </button>
              <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-emerald-300 shrink-0">
                {{ f.played ? `${f.homeGoals} - ${f.awayGoals}` : 'vs' }}
              </span>
              <button @click="handleClubClick(f.awayClubId)" class="truncate text-left flex-1 font-semibold text-slate-300 hover:text-emerald-300 cursor-pointer">
                {{ store.clubMap[f.awayClubId]?.shortName }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.778: /competitions/europe/germany ==================== -->
    <template v-else-if="viewMode === 'germany'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <button
            @click="viewMode = 'europe'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Eropa
          </button>
          <span class="text-xs text-slate-400">Kompetisi → Eropa → <strong class="text-white">Jerman</strong></span>
        </div>
      </div>

      <div class="space-y-2.5">
        <div class="flex items-center gap-2">
          <CountryFlag country="Germany" size="sm" />
          <h2 class="text-base font-bold text-white">Liga Jerman (3 Kasta Senior + U19 Nachwuchsliga • 56 Klub Senior + 24 U19)</h2>
        </div>
        <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th class="py-3.5 px-5 font-medium">Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Status Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Peserta</th>
                  <th class="py-3.5 px-4 font-medium">Format &amp; Promosi/Degradasi</th>
                  <th class="py-3.5 px-4 font-medium">Musim</th>
                  <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="item in germanyLeagueRows"
                  :key="item.id"
                  @click="openGermanCompetition(item.id)"
                  class="hover:bg-slate-800/35 transition cursor-pointer"
                >
                  <td class="py-4 px-5">
                    <div class="flex items-center gap-3">
                      <span class="text-lg">{{ item.icon }}</span>
                      <span class="font-semibold text-white">{{ item.name }}</span>
                    </div>
                  </td>
                  <td class="py-4 px-4">
                    <span
                      :class="[
                        'px-2.5 py-0.5 rounded-full text-[11px] font-semibold border',
                        item.statusComp === 'Development'
                          ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                          : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
                      ]"
                    >
                      {{ item.statusComp }}
                    </span>
                  </td>
                  <td class="py-4 px-4 text-slate-300 font-medium">{{ item.participants }}</td>
                  <td class="py-4 px-4 text-slate-300">{{ item.info }}</td>
                  <td class="py-4 px-4 text-slate-400">{{ item.season }}</td>
                  <td class="py-4 px-5 text-right">
                    <button
                      @click.stop="openGermanCompetition(item.id)"
                      class="px-4 py-1.5 rounded-full border border-slate-600 hover:border-emerald-400 hover:text-emerald-300 text-xs font-semibold text-slate-200 transition cursor-pointer"
                    >
                      Lihat
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="pt-2 space-y-2.5">
        <h3 class="text-sm font-bold text-slate-200">Piala Domestik Jerman</h3>
        <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th class="py-3.5 px-5 font-medium">Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Kategori</th>
                  <th class="py-3.5 px-4 font-medium">Peserta</th>
                  <th class="py-3.5 px-4 font-medium">Format &amp; Jadwal</th>
                  <th class="py-3.5 px-4 font-medium">Status</th>
                  <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="cup in germanyCupRows"
                  :key="cup.id"
                  @click="openGermanCup(cup.id)"
                  class="hover:bg-slate-800/35 transition cursor-pointer"
                >
                  <td class="py-4 px-5">
                    <div class="flex items-center gap-3">
                      <span class="text-lg">{{ cup.icon }}</span>
                      <span class="font-semibold text-white">{{ cup.name }}</span>
                    </div>
                  </td>
                  <td class="py-4 px-4">
                    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-amber-500/15 text-amber-300 border-amber-500/30">
                      {{ cup.category }}
                    </span>
                  </td>
                  <td class="py-4 px-4 text-slate-300 font-medium">{{ cup.participants }}</td>
                  <td class="py-4 px-4 text-slate-300">{{ cup.info }}</td>
                  <td class="py-4 px-4 text-emerald-300 font-semibold">{{ cup.status }}</td>
                  <td class="py-4 px-5 text-right">
                    <button
                      @click.stop="openGermanCup(cup.id)"
                      class="px-4 py-1.5 rounded-full border border-slate-600 hover:border-emerald-400 hover:text-emerald-300 text-xs font-semibold text-slate-200 transition cursor-pointer"
                    >
                      Lihat
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.779: /competitions/europe/germany/cup ==================== -->
    <template v-else-if="viewMode === 'germany_cup_detail'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <button
            @click="viewMode = 'germany'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Jerman
          </button>
          <button
            v-for="sec in ([{ id: 'bracket', l: 'Bagan Pertandingan' }, { id: 'schedule', l: 'Semua Jadwal' }, { id: 'player_stats', l: 'Statistik Pemain' }, { id: 'awards', l: 'Arsip Awarding' }] as const)"
            :key="sec.id"
            @click="germanyCupSection = sec.id"
            :class="[
              'px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
              germanyCupSection === sec.id ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400',
            ]"
          >
            {{ sec.l }}
          </button>
        </div>
        <h2 class="text-sm font-bold text-white">{{ germanyCupRows.find((c) => c.id === selectedGermanCup)?.name }}</h2>
      </div>

      <CompetitionPlayerStatsView
        v-if="germanyCupSection === 'player_stats'"
        :competitionKey="selectedGermanCup"
        :competitionLabel="germanyCupRows.find((c) => c.id === selectedGermanCup)?.name ?? 'Piala Jerman'"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <SeasonAwardsView
        v-else-if="germanyCupSection === 'awards'"
        :initialCompetition="selectedGermanCup"
        :hideCompetitionTabs="true"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <div v-else-if="germanyCupSection === 'bracket'" class="space-y-3">
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="r in germanyCupRoundOptions"
            :key="r.key"
            @click="selectedGermanyCupRound = r.key"
            :class="[
              'px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer',
              selectedGermanyCupRound === r.key ? 'bg-sky-500/20 border-sky-500 text-sky-300' : 'bg-[#111927] border-slate-800 text-slate-400',
            ]"
          >
            {{ r.label }}
          </button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <div v-for="tie in germanyCupTiesForRound" :key="tie.id" class="bg-[#111927] border border-slate-800 rounded-xl p-3 text-xs space-y-1.5">
            <div class="flex items-center justify-between text-[10px] text-slate-400">
              <span>{{ tie.roundLabel }}</span>
              <span>Pekan {{ tie.week }}</span>
            </div>
            <div class="flex items-center justify-between gap-2 font-semibold text-white">
              <button @click="handleClubClick(tie.homeClubId)" class="flex items-center gap-1.5 truncate hover:text-emerald-300 cursor-pointer">
                <ClubBadge :club="store.clubMap[tie.homeClubId]" size="xs" />
                <span class="truncate">{{ store.clubMap[tie.homeClubId]?.name }}</span>
              </button>
              <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-emerald-300 shrink-0">
                {{
                  (() => {
                    const fx = store.fixtures.find((f) => f.id === tie.fixtureId)
                    return fx?.played ? `${fx.homeGoals} - ${fx.awayGoals}` : 'vs'
                  })()
                }}
              </span>
              <button @click="handleClubClick(tie.awayClubId)" class="flex items-center gap-1.5 truncate hover:text-emerald-300 cursor-pointer">
                <span class="truncate">{{ store.clubMap[tie.awayClubId]?.name }}</span>
                <ClubBadge :club="store.clubMap[tie.awayClubId]" size="xs" />
              </button>
            </div>
          </div>
          <div v-if="germanyCupTiesForRound.length === 0" class="col-span-full p-6 text-center text-xs text-slate-500 bg-[#111927] border border-slate-800 rounded-xl">
            Babak ini belum dimulai.
          </div>
        </div>
      </div>
      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        <div v-for="f in germanyCupFixtures" :key="f.id" class="bg-[#111927] border border-slate-800 rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs gap-2">
          <span class="text-[10px] text-slate-500 w-24 truncate">{{ f.roundName }}</span>
          <span class="font-semibold text-white truncate flex-1 text-right">{{ store.clubMap[f.homeClubId]?.shortName }}</span>
          <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-emerald-300">{{ f.played ? `${f.homeGoals}-${f.awayGoals}` : `Pekan ${f.week}` }}</span>
          <span class="font-semibold text-slate-300 truncate flex-1">{{ store.clubMap[f.awayClubId]?.shortName }}</span>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.780: /competitions/europe/germany/league ==================== -->
    <template v-else-if="viewMode === 'germany_detail'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <button
            @click="viewMode = 'germany'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Jerman
          </button>
          <button
            v-for="sec in ([{ id: 'standings', l: 'Klasemen & Play-off' }, { id: 'schedule', l: 'Jadwal & Hasil' }, { id: 'player_stats', l: 'Statistik Pemain' }, { id: 'awards', l: 'Arsip Awarding' }] as const)"
            :key="sec.id"
            @click="germanyDetailSection = sec.id"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
              germanyDetailSection === sec.id ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400',
            ]"
          >
            {{ sec.l }}
          </button>
        </div>
        <h2 class="text-sm font-bold text-white">{{ germanyLeagueRows.find((r) => r.id === selectedGermanLeague)?.name }}</h2>
      </div>

      <div
        v-if="isGermanLeague(selectedGermanLeague)"
        class="px-3 py-2 rounded-lg bg-sky-500/10 border border-sky-500/25 text-xs text-sky-200 flex flex-wrap items-center justify-between gap-2"
      >
        <span class="font-semibold">Regulasi Skuad Jerman:</span>
        <span>Min. 12 Pemain Jerman • Min. 8 Homegrown (4 Binaan Klub + 4 Binaan Asosiasi) • Tanpa batas ketat pemain asing/non-UE</span>
      </div>

      <!-- U19 Group & Endrunde Switcher -->
      <div
        v-if="selectedGermanLeague === 'de_u19_nachwuchsliga' && (germanyDetailSection === 'standings' || germanyDetailSection === 'schedule')"
        class="flex flex-wrap items-center gap-2"
      >
        <button
          v-for="tab in ([{ id: 'de_u19_a', l: 'Grup A' }, { id: 'de_u19_b', l: 'Grup B' }, { id: 'de_u19_c', l: 'Grup C' }, { id: 'de_u19_d', l: 'Grup D' }, { id: 'de_u19_ko', l: 'Endrunde (16 Besar – Final)' }] as const)"
          :key="tab.id"
          @click="selectedGermanU19Tab = tab.id; germanyMatchdayFilter = 'all'"
          :class="[
            'px-4 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
            selectedGermanU19Tab === tab.id ? 'bg-sky-500/20 border-sky-500 text-sky-300' : 'bg-[#111927] border-slate-800 text-slate-400',
          ]"
        >
          {{ tab.l }}
        </button>
      </div>

      <CompetitionPlayerStatsView
        v-if="germanyDetailSection === 'player_stats'"
        :competitionKey="selectedGermanLeague"
        :competitionLabel="germanyLeagueRows.find((r) => r.id === selectedGermanLeague)?.name ?? 'Liga Jerman'"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <SeasonAwardsView
        v-else-if="germanyDetailSection === 'awards'"
        :initialCompetition="selectedGermanLeague"
        :hideCompetitionTabs="true"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <div v-else-if="germanyDetailSection === 'standings'" class="space-y-3">
        <div v-if="selectedGermanLeague === 'de_u19_nachwuchsliga' && selectedGermanU19Tab === 'de_u19_ko'" class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-3">
          <h3 class="text-xs font-bold uppercase tracking-wider text-sky-300">Endrunde U19 (Deutscher A-Junioren-Meister)</h3>
          <div v-if="store.germanU19?.knockoutCreated" class="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
            <div v-for="tie in store.germanU19.ties" :key="tie.id" class="bg-slate-900 border border-slate-800 rounded-lg p-2.5 flex justify-between items-center gap-2">
              <span class="text-slate-400 text-[10px] shrink-0">{{ tie.roundLabel }}</span>
              <span class="text-white font-semibold truncate">
                {{ store.clubMap[tie.homeClubId]?.shortName }}
                {{
                  (() => {
                    const fx = store.fixtures.find((f) => f.id === tie.fixtureId)
                    return fx?.played ? `${fx.homeGoals}-${fx.awayGoals}` : 'vs'
                  })()
                }}
                {{ store.clubMap[tie.awayClubId]?.shortName }}
              </span>
            </div>
          </div>
          <p v-else class="text-xs text-slate-500">Babak gugur Endrunde (16 Besar) akan dimulai setelah seluruh fase grup A–D selesai.</p>
        </div>

        <div v-else class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900/80 text-slate-400 border-b border-slate-800">
                <tr>
                  <th class="py-2.5 px-3">#</th>
                  <th class="py-2.5 px-3">Klub</th>
                  <th class="py-2.5 px-2 text-center">M</th>
                  <th class="py-2.5 px-2 text-center">Mng</th>
                  <th class="py-2.5 px-2 text-center">S</th>
                  <th class="py-2.5 px-2 text-center">K</th>
                  <th class="py-2.5 px-2 text-center">GM</th>
                  <th class="py-2.5 px-2 text-center">GK</th>
                  <th class="py-2.5 px-2 text-center">SG</th>
                  <th class="py-2.5 px-3 text-right">Poin</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="(row, idx) in germanyStandings"
                  :key="row.clubId"
                  :class="['hover:bg-slate-800/40', getGermanyZoneClass(idx), row.clubId === store.manager.clubId ? 'bg-emerald-500/10' : '']"
                >
                  <td class="py-2 px-3 font-bold text-slate-400">{{ idx + 1 }}</td>
                  <td class="py-2 px-3">
                    <button @click="handleClubClick(row.clubId)" class="flex items-center gap-2 text-left hover:text-emerald-400 cursor-pointer">
                      <ClubBadge :club="store.clubMap[row.clubId]" size="xs" />
                      <span class="font-semibold text-white">{{ store.clubMap[row.clubId]?.name }}</span>
                    </button>
                  </td>
                  <td class="py-2 px-2 text-center">{{ row.played }}</td>
                  <td class="py-2 px-2 text-center text-emerald-400">{{ row.won }}</td>
                  <td class="py-2 px-2 text-center text-slate-400">{{ row.drawn }}</td>
                  <td class="py-2 px-2 text-center text-rose-400">{{ row.lost }}</td>
                  <td class="py-2 px-2 text-center">{{ row.goalsFor }}</td>
                  <td class="py-2 px-2 text-center">{{ row.goalsAgainst }}</td>
                  <td class="py-2 px-2 text-center font-mono">{{ row.goalsFor - row.goalsAgainst >= 0 ? `+${row.goalsFor - row.goalsAgainst}` : row.goalsFor - row.goalsAgainst }}</td>
                  <td class="py-2 px-3 text-right font-black text-white">{{ row.points }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div v-else class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex gap-1.5">
            <button
              v-for="sf in ([{ id: 'all', l: 'Semua' }, { id: 'upcoming', l: 'Mendatang' }, { id: 'played', l: 'Hasil' }] as const)"
              :key="sf.id"
              @click="germanyScheduleFilter = sf.id"
              :class="[
                'px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer',
                germanyScheduleFilter === sf.id ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400',
              ]"
            >
              {{ sf.l }}
            </button>
          </div>
          <select v-model="germanyMatchdayFilter" class="bg-[#111927] border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200">
            <option value="all">Semua Pekan</option>
            <option v-for="md in germanyMatchdayOptions" :key="md" :value="md">Matchday {{ md }}</option>
          </select>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <div
            v-for="f in germanyFixtures"
            :key="f.id"
            class="bg-[#111927] border border-slate-800 rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs gap-2"
          >
            <div class="text-[10px] text-slate-500 w-16 shrink-0">
              <div>MD {{ f.matchday }}</div>
              <div>{{ f.matchDate ?? getCalendarDateForWeek(store.seasonYear, f.week) }}</div>
            </div>
            <div class="flex-1 flex items-center justify-between gap-2 min-w-0">
              <button @click="handleClubClick(f.homeClubId)" class="truncate text-right flex-1 font-semibold text-white hover:text-emerald-300 cursor-pointer">
                {{ store.clubMap[f.homeClubId]?.shortName }}
              </button>
              <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-emerald-300 shrink-0">
                {{ f.played ? `${f.homeGoals} - ${f.awayGoals}` : 'vs' }}
              </span>
              <button @click="handleClubClick(f.awayClubId)" class="truncate text-left flex-1 font-semibold text-slate-300 hover:text-emerald-300 cursor-pointer">
                {{ store.clubMap[f.awayClubId]?.shortName }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.780b: /competitions/europe/france ==================== -->
    <template v-else-if="viewMode === 'france'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <button
            @click="viewMode = 'europe'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Eropa
          </button>
          <span class="text-xs text-slate-400">Kompetisi → Eropa → <strong class="text-white">Prancis</strong></span>
        </div>
      </div>

      <div class="space-y-2.5">
        <div class="flex items-center gap-2">
          <CountryFlag country="France" size="sm" />
          <h2 class="text-base font-bold text-white">Liga Prancis (4 Kasta Senior + National U19 • 103 Klub Senior + 56 U19)</h2>
        </div>
        <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th class="py-3.5 px-5 font-medium">Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Status Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Peserta</th>
                  <th class="py-3.5 px-4 font-medium">Format &amp; Promosi/Degradasi</th>
                  <th class="py-3.5 px-4 font-medium">Musim</th>
                  <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="item in franceLeagueRows"
                  :key="item.id"
                  @click="openFrenchCompetition(item.id)"
                  class="hover:bg-slate-800/35 transition cursor-pointer"
                >
                  <td class="py-4 px-5">
                    <div class="flex items-center gap-3">
                      <span class="text-lg">{{ item.icon }}</span>
                      <span class="font-semibold text-white">{{ item.name }}</span>
                    </div>
                  </td>
                  <td class="py-4 px-4">
                    <span
                      :class="[
                        'px-2.5 py-0.5 rounded-full text-[11px] font-semibold border',
                        item.statusComp === 'Development'
                          ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                          : item.statusComp === 'Semi-Profesional'
                            ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                            : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
                      ]"
                    >
                      {{ item.statusComp }}
                    </span>
                  </td>
                  <td class="py-4 px-4 text-slate-300 font-medium">{{ item.participants }}</td>
                  <td class="py-4 px-4 text-slate-300">{{ item.info }}</td>
                  <td class="py-4 px-4 text-slate-400">{{ item.season }}</td>
                  <td class="py-4 px-5 text-right">
                    <button
                      @click.stop="openFrenchCompetition(item.id)"
                      class="px-4 py-1.5 rounded-full border border-slate-600 hover:border-emerald-400 hover:text-emerald-300 text-xs font-semibold text-slate-200 transition cursor-pointer"
                    >
                      Lihat
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="pt-2 space-y-2.5">
        <h3 class="text-sm font-bold text-slate-200">Piala Domestik Prancis</h3>
        <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th class="py-3.5 px-5 font-medium">Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Kategori</th>
                  <th class="py-3.5 px-4 font-medium">Peserta</th>
                  <th class="py-3.5 px-4 font-medium">Format &amp; Jadwal</th>
                  <th class="py-3.5 px-4 font-medium">Status</th>
                  <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="cup in franceCupRows"
                  :key="cup.id"
                  @click="openFrenchCup(cup.id)"
                  class="hover:bg-slate-800/35 transition cursor-pointer"
                >
                  <td class="py-4 px-5">
                    <div class="flex items-center gap-3">
                      <span class="text-lg">{{ cup.icon }}</span>
                      <span class="font-semibold text-white">{{ cup.name }}</span>
                    </div>
                  </td>
                  <td class="py-4 px-4">
                    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-amber-500/15 text-amber-300 border-amber-500/30">
                      {{ cup.category }}
                    </span>
                  </td>
                  <td class="py-4 px-4 text-slate-300 font-medium">{{ cup.participants }}</td>
                  <td class="py-4 px-4 text-slate-300">{{ cup.info }}</td>
                  <td class="py-4 px-4 text-emerald-300 font-semibold">{{ cup.status }}</td>
                  <td class="py-4 px-5 text-right">
                    <button
                      @click.stop="openFrenchCup(cup.id)"
                      class="px-4 py-1.5 rounded-full border border-slate-600 hover:border-emerald-400 hover:text-emerald-300 text-xs font-semibold text-slate-200 transition cursor-pointer"
                    >
                      Lihat
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.780c: /competitions/europe/france/cup ==================== -->
    <template v-else-if="viewMode === 'france_cup_detail'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <button
            @click="viewMode = 'france'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Prancis
          </button>
          <button
            v-for="sec in ([{ id: 'bracket', l: 'Bagan Pertandingan' }, { id: 'schedule', l: 'Semua Jadwal' }, { id: 'player_stats', l: 'Statistik Pemain' }, { id: 'awards', l: 'Arsip Awarding' }] as const)"
            :key="sec.id"
            @click="franceCupSection = sec.id"
            :class="[
              'px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
              franceCupSection === sec.id ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400',
            ]"
          >
            {{ sec.l }}
          </button>
        </div>
        <h2 class="text-sm font-bold text-white">{{ franceCupRows.find((c) => c.id === selectedFrenchCup)?.name }}</h2>
      </div>

      <CompetitionPlayerStatsView
        v-if="franceCupSection === 'player_stats'"
        :competitionKey="selectedFrenchCup"
        :competitionLabel="franceCupRows.find((c) => c.id === selectedFrenchCup)?.name ?? 'Piala Prancis'"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <SeasonAwardsView
        v-else-if="franceCupSection === 'awards'"
        :initialCompetition="selectedFrenchCup"
        :hideCompetitionTabs="true"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <div v-else-if="franceCupSection === 'bracket'" class="space-y-3">
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="r in franceCupRoundOptions"
            :key="r.key"
            @click="selectedFranceCupRound = r.key"
            :class="[
              'px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer',
              selectedFranceCupRound === r.key ? 'bg-sky-500/20 border-sky-500 text-sky-300' : 'bg-[#111927] border-slate-800 text-slate-400',
            ]"
          >
            {{ r.label }}
          </button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <div v-for="tie in franceCupTiesForRound" :key="tie.id" class="bg-[#111927] border border-slate-800 rounded-xl p-3 text-xs space-y-1.5">
            <div class="flex items-center justify-between text-[10px] text-slate-400">
              <span>{{ tie.roundLabel }}</span>
              <span>Pekan {{ tie.week }}</span>
            </div>
            <div class="flex items-center justify-between gap-2 font-semibold text-white">
              <button @click="handleClubClick(tie.homeClubId)" class="flex items-center gap-1.5 truncate hover:text-emerald-300 cursor-pointer">
                <ClubBadge :club="store.clubMap[tie.homeClubId]" size="xs" />
                <span class="truncate">{{ store.clubMap[tie.homeClubId]?.name }}</span>
              </button>
              <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-emerald-300 shrink-0">
                {{
                  (() => {
                    const fx = store.fixtures.find((f) => f.id === tie.fixtureId)
                    if (!fx?.played) return 'vs'
                    return fx.wentToPenalties ? `${fx.homeGoals}-${fx.awayGoals} (${fx.homePenalties}-${fx.awayPenalties}p)` : `${fx.homeGoals} - ${fx.awayGoals}`
                  })()
                }}
              </span>
              <button @click="handleClubClick(tie.awayClubId)" class="flex items-center gap-1.5 truncate hover:text-emerald-300 cursor-pointer">
                <span class="truncate">{{ store.clubMap[tie.awayClubId]?.name }}</span>
                <ClubBadge :club="store.clubMap[tie.awayClubId]" size="xs" />
              </button>
            </div>
          </div>
          <div v-if="franceCupTiesForRound.length === 0" class="col-span-full p-6 text-center text-xs text-slate-500 bg-[#111927] border border-slate-800 rounded-xl">
            Babak ini belum dimulai.
          </div>
        </div>
      </div>
      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        <div v-for="f in franceCupFixtures" :key="f.id" class="bg-[#111927] border border-slate-800 rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs gap-2">
          <span class="text-[10px] text-slate-500 w-24 truncate">{{ f.roundName }}</span>
          <span class="font-semibold text-white truncate flex-1 text-right">{{ store.clubMap[f.homeClubId]?.shortName }}</span>
          <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-emerald-300">{{ f.played ? `${f.homeGoals}-${f.awayGoals}` : `Pekan ${f.week}` }}</span>
          <span class="font-semibold text-slate-300 truncate flex-1">{{ store.clubMap[f.awayClubId]?.shortName }}</span>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.780d: /competitions/europe/france/league ==================== -->
    <template v-else-if="viewMode === 'france_detail'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <button
            @click="viewMode = 'france'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Prancis
          </button>
          <button
            v-for="sec in ([{ id: 'standings', l: 'Klasemen & Play-off' }, { id: 'schedule', l: 'Jadwal & Hasil' }, { id: 'player_stats', l: 'Statistik Pemain' }, { id: 'awards', l: 'Arsip Awarding' }] as const)"
            :key="sec.id"
            @click="franceDetailSection = sec.id"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
              franceDetailSection === sec.id ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400',
            ]"
          >
            {{ sec.l }}
          </button>
        </div>
        <h2 class="text-sm font-bold text-white">{{ franceLeagueRows.find((r) => r.id === selectedFrenchLeague)?.name }}</h2>
      </div>

      <div
        v-if="selectedFrenchLeague === 'fr_ligue_1' || selectedFrenchLeague === 'fr_ligue_2'"
        class="px-3 py-2 rounded-lg bg-sky-500/10 border border-sky-500/25 text-xs text-sky-200 flex flex-wrap items-center justify-between gap-2"
      >
        <span class="font-semibold">Regulasi LFP Non-EU:</span>
        <span>Maks. {{ selectedFrenchLeague === 'fr_ligue_1' ? '4' : '2' }} pemain Non-EU (di luar EU/EEA &amp; negara perjanjian Cotonou) terdaftar</span>
      </div>

      <div
        v-if="selectedFrenchLeague === 'fr_national_1' && (franceDetailSection === 'standings' || franceDetailSection === 'schedule')"
        class="flex flex-wrap items-center gap-2"
      >
        <button
          v-for="tab in ([{ id: 'fr_national_1_a', l: 'Grup A (16)' }, { id: 'fr_national_1_b', l: 'Grup B (16)' }, { id: 'fr_national_1_c', l: 'Grup C (17)' }] as const)"
          :key="tab.id"
          @click="selectedFrenchN1Tab = tab.id; franceMatchdayFilter = 'all'"
          :class="[
            'px-4 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
            selectedFrenchN1Tab === tab.id ? 'bg-sky-500/20 border-sky-500 text-sky-300' : 'bg-[#111927] border-slate-800 text-slate-400',
          ]"
        >
          {{ tab.l }}
        </button>
      </div>

      <div
        v-if="selectedFrenchLeague === 'fr_national_u19' && (franceDetailSection === 'standings' || franceDetailSection === 'schedule')"
        class="flex flex-wrap items-center gap-2"
      >
        <button
          v-for="tab in ([{ id: 'fr_u19_a', l: 'Grup A' }, { id: 'fr_u19_b', l: 'Grup B' }, { id: 'fr_u19_c', l: 'Grup C' }, { id: 'fr_u19_d', l: 'Grup D' }, { id: 'fr_u19_ko', l: 'Play-off 8 Besar' }] as const)"
          :key="tab.id"
          @click="selectedFrenchU19Tab = tab.id; franceMatchdayFilter = 'all'"
          :class="[
            'px-4 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
            selectedFrenchU19Tab === tab.id ? 'bg-sky-500/20 border-sky-500 text-sky-300' : 'bg-[#111927] border-slate-800 text-slate-400',
          ]"
        >
          {{ tab.l }}
        </button>
      </div>

      <CompetitionPlayerStatsView
        v-if="franceDetailSection === 'player_stats'"
        :competitionKey="selectedFrenchLeague"
        :competitionLabel="franceLeagueRows.find((r) => r.id === selectedFrenchLeague)?.name ?? 'Liga Prancis'"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <SeasonAwardsView
        v-else-if="franceDetailSection === 'awards'"
        :initialCompetition="selectedFrenchLeague"
        :hideCompetitionTabs="true"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <div v-else-if="franceDetailSection === 'standings'" class="space-y-3">
        <div v-if="selectedFrenchLeague === 'fr_national_u19' && selectedFrenchU19Tab === 'fr_u19_ko'" class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-3">
          <h3 class="text-xs font-bold uppercase tracking-wider text-sky-300">Play-off 8 Besar Championnat National U19</h3>
          <div v-if="store.frenchU19?.knockoutCreated" class="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
            <div v-for="tie in store.frenchU19.ties" :key="tie.id" class="bg-slate-900 border border-slate-800 rounded-lg p-2.5 flex justify-between items-center gap-2">
              <span class="text-slate-400 text-[10px] shrink-0">{{ tie.roundLabel }}</span>
              <span class="text-white font-semibold truncate">
                {{ store.clubMap[tie.homeClubId]?.shortName }}
                {{
                  (() => {
                    const fx = store.fixtures.find((f) => f.id === tie.fixtureId)
                    return fx?.played ? `${fx.homeGoals}-${fx.awayGoals}` : 'vs'
                  })()
                }}
                {{ store.clubMap[tie.awayClubId]?.shortName }}
              </span>
            </div>
          </div>
          <p v-else class="text-xs text-slate-500">Play-off 8 Besar akan dimulai setelah fase grup A–D (26 laga) selesai.</p>
        </div>

        <div v-else class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900/80 text-slate-400 border-b border-slate-800">
                <tr>
                  <th class="py-2.5 px-3">#</th>
                  <th class="py-2.5 px-3">Klub</th>
                  <th class="py-2.5 px-2 text-center">M</th>
                  <th class="py-2.5 px-2 text-center">Mng</th>
                  <th class="py-2.5 px-2 text-center">S</th>
                  <th class="py-2.5 px-2 text-center">K</th>
                  <th class="py-2.5 px-2 text-center">GM</th>
                  <th class="py-2.5 px-2 text-center">GK</th>
                  <th class="py-2.5 px-2 text-center">SG</th>
                  <th class="py-2.5 px-3 text-right">Poin</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="(row, idx) in franceStandings"
                  :key="row.clubId"
                  :class="['hover:bg-slate-800/40', getFranceZoneClass(idx), row.clubId === store.manager.clubId ? 'bg-emerald-500/10' : '']"
                >
                  <td class="py-2 px-3 font-bold text-slate-400">{{ idx + 1 }}</td>
                  <td class="py-2 px-3">
                    <button @click="handleClubClick(row.clubId)" class="flex items-center gap-2 text-left hover:text-emerald-400 cursor-pointer">
                      <ClubBadge :club="store.clubMap[row.clubId]" size="xs" />
                      <span class="font-semibold text-white">{{ store.clubMap[row.clubId]?.name }}</span>
                      <span v-if="store.clubMap[row.clubId]?.isReserveTeam" class="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-amber-300">Reserve</span>
                    </button>
                  </td>
                  <td class="py-2 px-2 text-center">{{ row.played }}</td>
                  <td class="py-2 px-2 text-center text-emerald-400">{{ row.won }}</td>
                  <td class="py-2 px-2 text-center text-slate-400">{{ row.drawn }}</td>
                  <td class="py-2 px-2 text-center text-rose-400">{{ row.lost }}</td>
                  <td class="py-2 px-2 text-center">{{ row.goalsFor }}</td>
                  <td class="py-2 px-2 text-center">{{ row.goalsAgainst }}</td>
                  <td class="py-2 px-2 text-center font-mono">{{ row.goalsFor - row.goalsAgainst >= 0 ? `+${row.goalsFor - row.goalsAgainst}` : row.goalsFor - row.goalsAgainst }}</td>
                  <td class="py-2 px-3 text-right font-black text-white">{{ row.points }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div v-else class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex gap-1.5">
            <button
              v-for="sf in ([{ id: 'all', l: 'Semua' }, { id: 'upcoming', l: 'Mendatang' }, { id: 'played', l: 'Hasil' }] as const)"
              :key="sf.id"
              @click="franceScheduleFilter = sf.id"
              :class="[
                'px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer',
                franceScheduleFilter === sf.id ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400',
              ]"
            >
              {{ sf.l }}
            </button>
          </div>
          <select v-model="franceMatchdayFilter" class="bg-[#111927] border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200">
            <option value="all">Semua Pekan</option>
            <option v-for="md in franceMatchdayOptions" :key="md" :value="md">Matchday {{ md }}</option>
          </select>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <div
            v-for="f in franceFixtures"
            :key="f.id"
            class="bg-[#111927] border border-slate-800 rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs gap-2"
          >
            <div class="text-[10px] text-slate-500 w-16 shrink-0">
              <div>MD {{ f.matchday }}</div>
              <div>{{ f.matchDate ?? getCalendarDateForWeek(store.seasonYear, f.week) }}</div>
            </div>
            <div class="flex-1 flex items-center justify-between gap-2 min-w-0">
              <button @click="handleClubClick(f.homeClubId)" class="truncate text-right flex-1 font-semibold text-white hover:text-emerald-300 cursor-pointer">
                {{ store.clubMap[f.homeClubId]?.shortName }}
              </button>
              <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-emerald-300 shrink-0">
                {{ f.played ? `${f.homeGoals} - ${f.awayGoals}` : 'vs' }}
              </span>
              <button @click="handleClubClick(f.awayClubId)" class="truncate text-left flex-1 font-semibold text-slate-300 hover:text-emerald-300 cursor-pointer">
                {{ store.clubMap[f.awayClubId]?.shortName }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.780c: /competitions/europe/netherlands ==================== -->
    <template v-else-if="viewMode === 'netherlands'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <button
            @click="viewMode = 'europe'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Eropa
          </button>
          <span class="text-xs text-slate-400">Kompetisi → Eropa → <strong class="text-white">Belanda</strong></span>
        </div>
      </div>

      <div class="space-y-2.5">
        <div class="flex items-center gap-2">
          <CountryFlag country="Netherlands" size="sm" />
          <h2 class="text-base font-bold text-white">Liga Belanda (3 Kasta Senior/Jong + O21 Divisie 1 • 56 Klub Senior + 8 O21)</h2>
        </div>
        <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th class="py-3.5 px-5 font-medium">Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Status Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Peserta</th>
                  <th class="py-3.5 px-4 font-medium">Format &amp; Promosi/Degradasi</th>
                  <th class="py-3.5 px-4 font-medium">Musim</th>
                  <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="item in dutchLeagueRows"
                  :key="item.id"
                  @click="openDutchCompetition(item.id)"
                  class="hover:bg-slate-800/35 transition cursor-pointer"
                >
                  <td class="py-4 px-5">
                    <div class="flex items-center gap-3">
                      <span class="text-lg">{{ item.icon }}</span>
                      <span class="font-semibold text-white">{{ item.name }}</span>
                    </div>
                  </td>
                  <td class="py-4 px-4">
                    <span
                      :class="[
                        'px-2.5 py-0.5 rounded-full text-[11px] font-bold border',
                        item.statusComp === 'Profesional'
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : item.statusComp === 'Semi-Profesional'
                            ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                            : 'bg-sky-500/15 border-sky-500/40 text-sky-300',
                      ]"
                    >
                      {{ item.statusComp }}
                    </span>
                  </td>
                  <td class="py-4 px-4 text-slate-300">{{ item.participants }}</td>
                  <td class="py-4 px-4 text-slate-400">{{ item.info }}</td>
                  <td class="py-4 px-4 text-slate-300">{{ item.season }}</td>
                  <td class="py-4 px-5 text-right">
                    <button
                      @click.stop="openDutchCompetition(item.id)"
                      class="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold cursor-pointer"
                    >
                      Buka →
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="space-y-2.5">
        <h3 class="text-sm font-bold text-slate-200">Piala Domestik Belanda</h3>
        <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th class="py-3.5 px-5 font-medium">Piala</th>
                  <th class="py-3.5 px-4 font-medium">Kategori</th>
                  <th class="py-3.5 px-4 font-medium">Peserta</th>
                  <th class="py-3.5 px-4 font-medium">Format</th>
                  <th class="py-3.5 px-4 font-medium">Status</th>
                  <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="cup in dutchCupRows"
                  :key="cup.id"
                  @click="openDutchCup(cup.id)"
                  class="hover:bg-slate-800/35 transition cursor-pointer"
                >
                  <td class="py-4 px-5">
                    <div class="flex items-center gap-3">
                      <span class="text-lg">{{ cup.icon }}</span>
                      <span class="font-semibold text-white">{{ cup.name }}</span>
                    </div>
                  </td>
                  <td class="py-4 px-4 text-slate-300">{{ cup.category }}</td>
                  <td class="py-4 px-4 text-slate-300">{{ cup.participants }}</td>
                  <td class="py-4 px-4 text-slate-400">{{ cup.info }}</td>
                  <td class="py-4 px-4 text-emerald-300 font-semibold">{{ cup.status }}</td>
                  <td class="py-4 px-5 text-right">
                    <button
                      @click.stop="openDutchCup(cup.id)"
                      class="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold cursor-pointer"
                    >
                      Buka →
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </template>

    <template v-else-if="viewMode === 'netherlands_cup_detail'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <button
            @click="viewMode = 'netherlands'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Belanda
          </button>
          <button
            v-for="sec in ([{ id: 'bracket', l: 'Bagan Pertandingan' }, { id: 'schedule', l: 'Semua Jadwal' }, { id: 'player_stats', l: 'Statistik Pemain' }, { id: 'awards', l: 'Arsip Awarding' }] as const)"
            :key="sec.id"
            @click="dutchCupSection = sec.id"
            :class="[
              'px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
              dutchCupSection === sec.id ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400',
            ]"
          >
            {{ sec.l }}
          </button>
        </div>
        <h2 class="text-sm font-bold text-white">{{ dutchCupRows.find((c) => c.id === selectedDutchCup)?.name }}</h2>
      </div>

      <CompetitionPlayerStatsView
        v-if="dutchCupSection === 'player_stats'"
        :competitionKey="selectedDutchCup"
        :competitionLabel="dutchCupRows.find((c) => c.id === selectedDutchCup)?.name ?? 'Piala Belanda'"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <SeasonAwardsView
        v-else-if="dutchCupSection === 'awards'"
        :initialCompetition="selectedDutchCup"
        :hideCompetitionTabs="true"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <div v-else-if="dutchCupSection === 'bracket'" class="space-y-3">
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="r in dutchCupRoundOptions"
            :key="r.key"
            @click="selectedDutchCupRound = r.key"
            :class="[
              'px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer',
              selectedDutchCupRound === r.key ? 'bg-sky-500/20 border-sky-500 text-sky-300' : 'bg-[#111927] border-slate-800 text-slate-400',
            ]"
          >
            {{ r.label }}
          </button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <div v-for="tie in dutchCupTiesForRound" :key="tie.id" class="bg-[#111927] border border-slate-800 rounded-xl p-3 text-xs space-y-1.5">
            <div class="flex items-center justify-between text-[10px] text-slate-400">
              <span>{{ tie.roundLabel }}</span>
              <span>Pekan {{ tie.week }}</span>
            </div>
            <div class="flex items-center justify-between gap-2 font-semibold text-white">
              <button @click="handleClubClick(tie.homeClubId)" class="flex items-center gap-1.5 truncate hover:text-emerald-300 cursor-pointer">
                <ClubBadge :club="store.clubMap[tie.homeClubId]" size="xs" />
                <span class="truncate">{{ store.clubMap[tie.homeClubId]?.name }}</span>
              </button>
              <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-emerald-300 shrink-0">
                {{
                  (() => {
                    const fx = store.fixtures.find((f) => f.id === tie.fixtureId)
                    if (!fx?.played) return 'vs'
                    return fx.wentToPenalties ? `${fx.homeGoals}-${fx.awayGoals} (${fx.homePenalties}-${fx.awayPenalties}p)` : `${fx.homeGoals} - ${fx.awayGoals}`
                  })()
                }}
              </span>
              <button @click="handleClubClick(tie.awayClubId)" class="flex items-center gap-1.5 truncate hover:text-emerald-300 cursor-pointer">
                <span class="truncate">{{ store.clubMap[tie.awayClubId]?.name }}</span>
                <ClubBadge :club="store.clubMap[tie.awayClubId]" size="xs" />
              </button>
            </div>
          </div>
          <div v-if="dutchCupTiesForRound.length === 0" class="col-span-full p-6 text-center text-xs text-slate-500 bg-[#111927] border border-slate-800 rounded-xl">
            Babak ini belum dimulai.
          </div>
        </div>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        <div v-for="f in dutchCupFixtures" :key="f.id" class="bg-[#111927] border border-slate-800 rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs gap-2">
          <span class="text-[10px] text-slate-400 w-24 truncate">{{ f.roundName }}</span>
          <button @click="handleClubClick(f.homeClubId)" class="truncate text-right flex-1 font-semibold text-white hover:text-emerald-300 cursor-pointer">
            {{ store.clubMap[f.homeClubId]?.shortName }}
          </button>
          <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-emerald-300 shrink-0">
            {{ f.played ? `${f.homeGoals} - ${f.awayGoals}` : 'vs' }}
          </span>
          <button @click="handleClubClick(f.awayClubId)" class="truncate text-left flex-1 font-semibold text-slate-300 hover:text-emerald-300 cursor-pointer">
            {{ store.clubMap[f.awayClubId]?.shortName }}
          </button>
        </div>
      </div>
    </template>

    <template v-else-if="viewMode === 'netherlands_detail'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <button
            @click="viewMode = 'netherlands'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Belanda
          </button>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="l in dutchLeagueRows"
              :key="l.id"
              @click="openDutchCompetition(l.id)"
              :class="[
                'px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer transition',
                selectedDutchLeague === l.id ? 'bg-sky-500/20 border-sky-500 text-sky-300' : 'bg-[#111927] border-slate-800 text-slate-400',
              ]"
            >
              {{ l.name }}
            </button>
          </div>
        </div>
        <h2 class="text-sm font-bold text-white">{{ dutchLeagueRows.find((r) => r.id === selectedDutchLeague)?.name }}</h2>
      </div>

      <div
        v-if="selectedDutchLeague === 'nl_o21' && (dutchDetailSection === 'standings' || dutchDetailSection === 'schedule')"
        class="flex flex-wrap gap-1.5"
      >
        <button
          v-for="tab in ([
            { id: 'nl_o21_fall', l: 'Najaarscompetitie (Fall)' },
            { id: 'nl_o21_spring', l: 'Voorjaarscompetitie (Spring)' },
            { id: 'nl_o21_final', l: 'Final Nasional O21' },
          ] as const)"
          :key="tab.id"
          @click="selectedDutchO21Tab = tab.id; dutchMatchdayFilter = 'all'"
          :class="[
            'px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer',
            selectedDutchO21Tab === tab.id ? 'bg-amber-500/20 border-amber-500 text-amber-300' : 'bg-[#111927] border-slate-800 text-slate-400',
          ]"
        >
          {{ tab.l }}
        </button>
      </div>

      <div class="flex flex-wrap gap-1.5">
        <button
          v-for="tab in ([
            { id: 'standings', l: 'Klasemen' },
            { id: 'schedule', l: 'Jadwal & Hasil' },
            { id: 'player_stats', l: 'Statistik Pemain' },
            { id: 'awards', l: 'Arsip Awarding' },
          ] as const)"
          :key="tab.id"
          @click="dutchDetailSection = tab.id"
          :class="[
            'px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
            dutchDetailSection === tab.id ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400',
          ]"
        >
          {{ tab.l }}
        </button>
      </div>

      <CompetitionPlayerStatsView
        v-if="dutchDetailSection === 'player_stats'"
        :competitionKey="selectedDutchLeague"
        :competitionLabel="dutchLeagueRows.find((r) => r.id === selectedDutchLeague)?.name ?? 'Liga Belanda'"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <SeasonAwardsView
        v-else-if="dutchDetailSection === 'awards'"
        :initialCompetition="selectedDutchLeague"
        :hideCompetitionTabs="true"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <div v-else-if="dutchDetailSection === 'standings'" class="space-y-3">
        <div v-if="selectedDutchLeague === 'nl_o21' && selectedDutchO21Tab === 'nl_o21_final'" class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-3">
          <h3 class="text-xs font-bold uppercase tracking-wider text-sky-300">Final Nasional O21 Divisie 1</h3>
          <div v-if="store.dutchO21?.championClubId" class="text-xs text-emerald-300 font-bold">
            Juara Nasional O21: {{ store.clubMap[store.dutchO21.championClubId]?.name }}
          </div>
          <div v-else-if="store.dutchO21?.finalCreated && store.dutchO21?.finalFixtureId" class="text-xs text-white">
            {{
              (() => {
                const fx = store.fixtures.find((f) => f.id === store.dutchO21.finalFixtureId)
                if (!fx) return 'Menunggu jadwal final...'
                return `${store.clubMap[fx.homeClubId]?.name} ${fx.played ? `${fx.homeGoals}-${fx.awayGoals}` : 'vs'} ${store.clubMap[fx.awayClubId]?.name}`
              })()
            }}
          </div>
          <p v-else class="text-xs text-slate-500">Final Nasional digelar setelah Najaarscompetitie &amp; Voorjaarscompetitie selesai.</p>
        </div>

        <div v-else class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900/80 text-slate-400 border-b border-slate-800">
                <tr>
                  <th class="py-2.5 px-3">#</th>
                  <th class="py-2.5 px-3">Klub</th>
                  <th class="py-2.5 px-2 text-center">M</th>
                  <th class="py-2.5 px-2 text-center">Mng</th>
                  <th class="py-2.5 px-2 text-center">S</th>
                  <th class="py-2.5 px-2 text-center">K</th>
                  <th class="py-2.5 px-2 text-center">GM</th>
                  <th class="py-2.5 px-2 text-center">GK</th>
                  <th class="py-2.5 px-2 text-center">SG</th>
                  <th class="py-2.5 px-3 text-center">Poin</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="(row, idx) in dutchStandings"
                  :key="row.clubId"
                  @click="handleClubClick(row.clubId)"
                  :class="['hover:bg-slate-800/40 cursor-pointer', getDutchZoneClass(idx)]"
                >
                  <td class="py-2.5 px-3 font-mono text-slate-400">{{ idx + 1 }}</td>
                  <td class="py-2.5 px-3">
                    <div class="flex items-center gap-2">
                      <ClubBadge :club="store.clubMap[row.clubId]" size="xs" />
                      <span class="font-semibold text-white">{{ store.clubMap[row.clubId]?.name }}</span>
                      <span v-if="store.clubMap[row.clubId]?.isReserveTeam" class="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 border border-slate-700">Jong</span>
                    </div>
                  </td>
                  <td class="py-2.5 px-2 text-center text-slate-300">{{ row.played }}</td>
                  <td class="py-2.5 px-2 text-center text-slate-300">{{ row.won }}</td>
                  <td class="py-2.5 px-2 text-center text-slate-300">{{ row.drawn }}</td>
                  <td class="py-2.5 px-2 text-center text-slate-300">{{ row.lost }}</td>
                  <td class="py-2.5 px-2 text-center text-slate-300">{{ row.goalsFor }}</td>
                  <td class="py-2.5 px-2 text-center text-slate-300">{{ row.goalsAgainst }}</td>
                  <td class="py-2.5 px-2 text-center font-mono text-slate-300">{{ row.goalsFor - row.goalsAgainst }}</td>
                  <td class="py-2.5 px-3 text-center font-bold text-emerald-300">{{ row.points }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div v-else class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex gap-1.5">
            <button
              v-for="sf in ([{ id: 'all', l: 'Semua' }, { id: 'upcoming', l: 'Akan Datang' }, { id: 'played', l: 'Selesai' }] as const)"
              :key="sf.id"
              @click="dutchScheduleFilter = sf.id"
              :class="[
                'px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer',
                dutchScheduleFilter === sf.id ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400',
              ]"
            >
              {{ sf.l }}
            </button>
          </div>
          <select v-model="dutchMatchdayFilter" class="bg-[#111927] border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200">
            <option value="all">Semua Pekan</option>
            <option v-for="md in dutchMatchdayOptions" :key="md" :value="md">Matchday {{ md }}</option>
          </select>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <div
            v-for="f in dutchFixtures"
            :key="f.id"
            class="bg-[#111927] border border-slate-800 rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs gap-2"
          >
            <div class="text-[10px] text-slate-500 w-16 shrink-0">
              <div>MD {{ f.matchday }}</div>
              <div>{{ f.matchDate ?? getCalendarDateForWeek(store.seasonYear, f.week) }}</div>
            </div>
            <div class="flex-1 flex items-center justify-between gap-2 min-w-0">
              <button @click="handleClubClick(f.homeClubId)" class="truncate text-right flex-1 font-semibold text-white hover:text-emerald-300 cursor-pointer">
                {{ store.clubMap[f.homeClubId]?.shortName }}
              </button>
              <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-emerald-300 shrink-0">
                {{ f.played ? `${f.homeGoals} - ${f.awayGoals}` : 'vs' }}
              </span>
              <button @click="handleClubClick(f.awayClubId)" class="truncate text-left flex-1 font-semibold text-slate-300 hover:text-emerald-300 cursor-pointer">
                {{ store.clubMap[f.awayClubId]?.shortName }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.781b: /competitions/asia/south_korea ==================== -->
    <template v-else-if="viewMode === 'south_korea'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <button
            @click="viewMode = 'asia'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Asia
          </button>
          <span class="text-xs text-slate-400">Kompetisi → Asia → <strong class="text-white">Korea Selatan</strong></span>
        </div>
      </div>

      <div class="space-y-2.5">
        <div class="flex items-center gap-2">
          <CountryFlag country="South Korea" size="sm" />
          <h2 class="text-base font-bold text-white">Liga Korea Selatan (4 Kasta Senior • 56 Klub)</h2>
        </div>
        <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th class="py-3.5 px-5 font-medium">Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Status Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Peserta</th>
                  <th class="py-3.5 px-4 font-medium">Format &amp; Promosi/Degradasi</th>
                  <th class="py-3.5 px-4 font-medium">Musim</th>
                  <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="item in koreaLeagueRows"
                  :key="item.id"
                  @click="openKoreaCompetition(item.id)"
                  class="hover:bg-slate-800/35 transition cursor-pointer"
                >
                  <td class="py-4 px-5">
                    <div class="flex items-center gap-3">
                      <span class="text-lg">{{ item.icon }}</span>
                      <span class="font-semibold text-white">{{ item.name }}</span>
                    </div>
                  </td>
                  <td class="py-4 px-4">
                    <span
                      :class="[
                        'px-2.5 py-0.5 rounded-full text-[11px] font-bold border',
                        item.statusComp === 'Profesional'
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : 'bg-amber-500/15 border-amber-500/40 text-amber-300',
                      ]"
                    >
                      {{ item.statusComp }}
                    </span>
                  </td>
                  <td class="py-4 px-4 text-slate-300">{{ item.participants }}</td>
                  <td class="py-4 px-4 text-slate-400">{{ item.info }}</td>
                  <td class="py-4 px-4 text-slate-300">{{ item.season }}</td>
                  <td class="py-4 px-5 text-right">
                    <button
                      @click.stop="openKoreaCompetition(item.id)"
                      class="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold cursor-pointer"
                    >
                      Buka →
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="space-y-2.5">
        <h3 class="text-sm font-bold text-slate-200">Piala Domestik Korea Selatan</h3>
        <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th class="py-3.5 px-5 font-medium">Piala</th>
                  <th class="py-3.5 px-4 font-medium">Kategori</th>
                  <th class="py-3.5 px-4 font-medium">Peserta</th>
                  <th class="py-3.5 px-4 font-medium">Format</th>
                  <th class="py-3.5 px-4 font-medium">Status</th>
                  <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="cup in koreaCupRows"
                  :key="cup.id"
                  @click="openKoreaCup(cup.id)"
                  class="hover:bg-slate-800/35 transition cursor-pointer"
                >
                  <td class="py-4 px-5">
                    <div class="flex items-center gap-3">
                      <span class="text-lg">{{ cup.icon }}</span>
                      <span class="font-semibold text-white">{{ cup.name }}</span>
                    </div>
                  </td>
                  <td class="py-4 px-4 text-slate-300">{{ cup.category }}</td>
                  <td class="py-4 px-4 text-slate-300">{{ cup.participants }}</td>
                  <td class="py-4 px-4 text-slate-400">{{ cup.info }}</td>
                  <td class="py-4 px-4 text-emerald-300 font-semibold">{{ cup.status }}</td>
                  <td class="py-4 px-5 text-right">
                    <button
                      @click.stop="openKoreaCup(cup.id)"
                      class="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold cursor-pointer"
                    >
                      Buka →
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </template>

    <template v-else-if="viewMode === 'south_korea_cup_detail'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <button
            @click="viewMode = 'south_korea'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Korea Selatan
          </button>
          <button
            v-for="sec in ([{ id: 'bracket', l: 'Bagan Pertandingan' }, { id: 'schedule', l: 'Semua Jadwal' }, { id: 'player_stats', l: 'Statistik Pemain' }, { id: 'awards', l: 'Arsip Awarding' }] as const)"
            :key="sec.id"
            @click="koreaCupSection = sec.id"
            :class="[
              'px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
              koreaCupSection === sec.id ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400',
            ]"
          >
            {{ sec.l }}
          </button>
        </div>
        <h2 class="text-sm font-bold text-white">{{ koreaCupRows.find((c) => c.id === selectedKoreaCup)?.name }}</h2>
      </div>

      <CompetitionPlayerStatsView
        v-if="koreaCupSection === 'player_stats'"
        :competitionKey="selectedKoreaCup"
        :competitionLabel="koreaCupRows.find((c) => c.id === selectedKoreaCup)?.name ?? 'Piala Korea Selatan'"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <SeasonAwardsView
        v-else-if="koreaCupSection === 'awards'"
        :initialCompetition="selectedKoreaCup"
        :hideCompetitionTabs="true"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <div v-else-if="koreaCupSection === 'bracket'" class="space-y-3">
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="r in koreaCupRoundOptions"
            :key="r.key"
            @click="selectedKoreaCupRound = r.key"
            :class="[
              'px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer',
              selectedKoreaCupRound === r.key ? 'bg-sky-500/20 border-sky-500 text-sky-300' : 'bg-[#111927] border-slate-800 text-slate-400',
            ]"
          >
            {{ r.label }}
          </button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <div v-for="tie in koreaCupTiesForRound" :key="tie.id" class="bg-[#111927] border border-slate-800 rounded-xl p-3 text-xs space-y-1.5">
            <div class="flex items-center justify-between text-[10px] text-slate-400">
              <span>{{ tie.roundLabel }}</span>
              <span>Pekan {{ tie.week }}</span>
            </div>
            <div class="flex items-center justify-between gap-2 font-semibold text-white">
              <button @click="handleClubClick(tie.homeClubId)" class="flex items-center gap-1.5 truncate hover:text-emerald-300 cursor-pointer">
                <ClubBadge :club="store.clubMap[tie.homeClubId]" size="xs" />
                <span class="truncate">{{ store.clubMap[tie.homeClubId]?.name }}</span>
              </button>
              <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-emerald-300 shrink-0">
                {{
                  (() => {
                    if (tie.isTwoLegged) {
                      const l1 = store.fixtures.find((f) => f.id === tie.leg1FixtureId)
                      const l2 = store.fixtures.find((f) => f.id === tie.leg2FixtureId)
                      if (!l1?.played) return '2 Leg'
                      return `${l1.homeGoals}-${l1.awayGoals} / ${l2?.played ? `${l2.awayGoals}-${l2.homeGoals}` : 'L2'}`
                    }
                    const fx = store.fixtures.find((f) => f.id === tie.fixtureId)
                    if (!fx?.played) return 'vs'
                    return fx.wentToPenalties ? `${fx.homeGoals}-${fx.awayGoals} (${fx.homePenalties}-${fx.awayPenalties}p)` : `${fx.homeGoals} - ${fx.awayGoals}`
                  })()
                }}
              </span>
              <button @click="handleClubClick(tie.awayClubId)" class="flex items-center gap-1.5 truncate hover:text-emerald-300 cursor-pointer">
                <span class="truncate">{{ store.clubMap[tie.awayClubId]?.name }}</span>
                <ClubBadge :club="store.clubMap[tie.awayClubId]" size="xs" />
              </button>
            </div>
          </div>
          <div v-if="koreaCupTiesForRound.length === 0" class="col-span-full p-6 text-center text-xs text-slate-500 bg-[#111927] border border-slate-800 rounded-xl">
            Babak ini belum dimulai.
          </div>
        </div>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        <div v-for="f in koreaCupFixtures" :key="f.id" class="bg-[#111927] border border-slate-800 rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs gap-2">
          <span class="text-[10px] text-slate-400 w-24 truncate">{{ f.roundName }}</span>
          <button @click="handleClubClick(f.homeClubId)" class="truncate text-right flex-1 font-semibold text-white hover:text-emerald-300 cursor-pointer">
            {{ store.clubMap[f.homeClubId]?.shortName }}
          </button>
          <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-emerald-300 shrink-0">
            {{ f.played ? `${f.homeGoals} - ${f.awayGoals}` : 'vs' }}
          </span>
          <button @click="handleClubClick(f.awayClubId)" class="truncate text-left flex-1 font-semibold text-slate-300 hover:text-emerald-300 cursor-pointer">
            {{ store.clubMap[f.awayClubId]?.shortName }}
          </button>
        </div>
      </div>
    </template>

    <template v-else-if="viewMode === 'south_korea_detail'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <button
            @click="viewMode = 'south_korea'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Korea Selatan
          </button>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="l in koreaLeagueRows"
              :key="l.id"
              @click="openKoreaCompetition(l.id)"
              :class="[
                'px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer transition',
                selectedKoreaLeague === l.id ? 'bg-sky-500/20 border-sky-500 text-sky-300' : 'bg-[#111927] border-slate-800 text-slate-400',
              ]"
            >
              {{ l.name }}
            </button>
          </div>
        </div>
        <h2 class="text-sm font-bold text-white">{{ koreaLeagueRows.find((r) => r.id === selectedKoreaLeague)?.name }}</h2>
      </div>

      <div
        v-if="selectedKoreaLeague === 'kr_k_league_1' && (koreaDetailSection === 'standings' || koreaDetailSection === 'schedule')"
        class="flex flex-wrap gap-1.5"
      >
        <button
          v-for="tab in ([
            { id: 'kr_k_league_1', l: 'Reguler / Gabungan (38 Laga)' },
            { id: 'kr_k_league_1_final_a', l: 'Final A (Peringkat 1–6)' },
            { id: 'kr_k_league_1_final_b', l: 'Final B (Peringkat 7–12)' },
          ] as const)"
          :key="tab.id"
          @click="selectedKoreaK1Tab = tab.id; koreaMatchdayFilter = 'all'"
          :class="[
            'px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer',
            selectedKoreaK1Tab === tab.id ? 'bg-amber-500/20 border-amber-500 text-amber-300' : 'bg-[#111927] border-slate-800 text-slate-400',
          ]"
        >
          {{ tab.l }}
        </button>
      </div>

      <div class="flex flex-wrap gap-1.5">
        <button
          v-for="tab in ([
            { id: 'standings', l: 'Klasemen' },
            { id: 'schedule', l: 'Jadwal & Hasil' },
            { id: 'player_stats', l: 'Statistik Pemain' },
            { id: 'awards', l: 'Arsip Awarding' },
          ] as const)"
          :key="tab.id"
          @click="koreaDetailSection = tab.id"
          :class="[
            'px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
            koreaDetailSection === tab.id ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400',
          ]"
        >
          {{ tab.l }}
        </button>
      </div>

      <CompetitionPlayerStatsView
        v-if="koreaDetailSection === 'player_stats'"
        :competitionKey="selectedKoreaLeague"
        :competitionLabel="koreaLeagueRows.find((r) => r.id === selectedKoreaLeague)?.name ?? 'Liga Korea Selatan'"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <SeasonAwardsView
        v-else-if="koreaDetailSection === 'awards'"
        :initialCompetition="selectedKoreaLeague"
        :hideCompetitionTabs="true"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <div v-else-if="koreaDetailSection === 'standings'" class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left">
            <thead class="bg-slate-900/80 text-slate-400 border-b border-slate-800">
              <tr>
                <th class="py-2.5 px-3">#</th>
                <th class="py-2.5 px-3">Klub</th>
                <th class="py-2.5 px-2 text-center">M</th>
                <th class="py-2.5 px-2 text-center">Mng</th>
                <th class="py-2.5 px-2 text-center">S</th>
                <th class="py-2.5 px-2 text-center">K</th>
                <th class="py-2.5 px-2 text-center">GM</th>
                <th class="py-2.5 px-2 text-center">GK</th>
                <th class="py-2.5 px-2 text-center">SG</th>
                <th class="py-2.5 px-3 text-center">Poin</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/60">
              <tr
                v-for="(row, idx) in koreaStandings"
                :key="row.clubId"
                @click="handleClubClick(row.clubId)"
                :class="['hover:bg-slate-800/40 cursor-pointer', getKoreaZoneClass(idx)]"
              >
                <td class="py-2.5 px-3 font-mono text-slate-400">{{ idx + 1 }}</td>
                <td class="py-2.5 px-3">
                  <div class="flex items-center gap-2">
                    <ClubBadge :club="store.clubMap[row.clubId]" size="xs" />
                    <span class="font-semibold text-white">{{ store.clubMap[row.clubId]?.name }}</span>
                    <span v-if="row.clubId === 'kr-gimcheon'" class="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-rose-300 border border-slate-700">Militer</span>
                    <span v-else-if="store.clubMap[row.clubId]?.isReserveTeam" class="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 border border-slate-700">Tim B</span>
                  </div>
                </td>
                <td class="py-2.5 px-2 text-center text-slate-300">{{ row.played }}</td>
                <td class="py-2.5 px-2 text-center text-slate-300">{{ row.won }}</td>
                <td class="py-2.5 px-2 text-center text-slate-300">{{ row.drawn }}</td>
                <td class="py-2.5 px-2 text-center text-slate-300">{{ row.lost }}</td>
                <td class="py-2.5 px-2 text-center text-slate-300">{{ row.goalsFor }}</td>
                <td class="py-2.5 px-2 text-center text-slate-300">{{ row.goalsAgainst }}</td>
                <td class="py-2.5 px-2 text-center font-mono text-slate-300">{{ row.goalsFor - row.goalsAgainst }}</td>
                <td class="py-2.5 px-3 text-center font-bold text-emerald-300">{{ row.points }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div v-else class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex gap-1.5">
            <button
              v-for="sf in ([{ id: 'all', l: 'Semua' }, { id: 'upcoming', l: 'Akan Datang' }, { id: 'played', l: 'Selesai' }] as const)"
              :key="sf.id"
              @click="koreaScheduleFilter = sf.id"
              :class="[
                'px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer',
                koreaScheduleFilter === sf.id ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400',
              ]"
            >
              {{ sf.l }}
            </button>
          </div>
          <select v-model="koreaMatchdayFilter" class="bg-[#111927] border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200">
            <option value="all">Semua Pekan</option>
            <option v-for="md in koreaMatchdayOptions" :key="md" :value="md">Matchday {{ md }}</option>
          </select>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <div
            v-for="f in koreaFixtures"
            :key="f.id"
            class="bg-[#111927] border border-slate-800 rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs gap-2"
          >
            <div class="text-[10px] text-slate-500 w-16 shrink-0">
              <div>MD {{ f.matchday }}</div>
              <div>{{ f.matchDate ?? getCalendarDateForWeek(store.seasonYear, f.week) }}</div>
            </div>
            <div class="flex-1 flex items-center justify-between gap-2 min-w-0">
              <button @click="handleClubClick(f.homeClubId)" class="truncate text-right flex-1 font-semibold text-white hover:text-emerald-300 cursor-pointer">
                {{ store.clubMap[f.homeClubId]?.shortName }}
              </button>
              <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-emerald-300 shrink-0">
                {{ f.played ? `${f.homeGoals} - ${f.awayGoals}` : 'vs' }}
              </span>
              <button @click="handleClubClick(f.awayClubId)" class="truncate text-left flex-1 font-semibold text-slate-300 hover:text-emerald-300 cursor-pointer">
                {{ store.clubMap[f.awayClubId]?.shortName }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.781: /competitions/asia/saudi ==================== -->
    <template v-else-if="viewMode === 'saudi'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <button
            @click="viewMode = 'asia'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Asia
          </button>
          <span class="text-xs text-slate-400">Kompetisi → Asia → <strong class="text-white">Arab Saudi</strong></span>
        </div>
      </div>

      <div class="space-y-2.5">
        <div class="flex items-center gap-2">
          <CountryFlag country="Saudi Arabia" size="sm" />
          <h2 class="text-base font-bold text-white">Liga Arab Saudi (2 Kasta Senior • 36 Klub)</h2>
        </div>
        <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th class="py-3.5 px-5 font-medium">Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Status Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Peserta</th>
                  <th class="py-3.5 px-4 font-medium">Format &amp; Promosi/Degradasi</th>
                  <th class="py-3.5 px-4 font-medium">Musim</th>
                  <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="item in saudiLeagueRows"
                  :key="item.id"
                  @click="openSaudiCompetition(item.id)"
                  class="hover:bg-slate-800/35 transition cursor-pointer"
                >
                  <td class="py-4 px-5">
                    <div class="flex items-center gap-3">
                      <span class="text-lg">{{ item.icon }}</span>
                      <span class="font-semibold text-white">{{ item.name }}</span>
                    </div>
                  </td>
                  <td class="py-4 px-4">
                    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-emerald-500/15 text-emerald-300 border-emerald-500/30">
                      {{ item.statusComp }}
                    </span>
                  </td>
                  <td class="py-4 px-4 text-slate-300 font-medium">{{ item.participants }}</td>
                  <td class="py-4 px-4 text-slate-300">{{ item.info }}</td>
                  <td class="py-4 px-4 text-slate-400">{{ item.season }}</td>
                  <td class="py-4 px-5 text-right">
                    <button
                      @click.stop="openSaudiCompetition(item.id)"
                      class="px-4 py-1.5 rounded-full border border-slate-600 hover:border-emerald-400 hover:text-emerald-300 text-xs font-semibold text-slate-200 transition cursor-pointer"
                    >
                      Lihat
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="pt-2 space-y-2.5">
        <h3 class="text-sm font-bold text-slate-200">Piala Domestik Arab Saudi</h3>
        <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th class="py-3.5 px-5 font-medium">Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Kategori</th>
                  <th class="py-3.5 px-4 font-medium">Peserta</th>
                  <th class="py-3.5 px-4 font-medium">Format &amp; Jadwal</th>
                  <th class="py-3.5 px-4 font-medium">Status</th>
                  <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="cup in saudiCupRows"
                  :key="cup.id"
                  @click="openSaudiCup(cup.id)"
                  class="hover:bg-slate-800/35 transition cursor-pointer"
                >
                  <td class="py-4 px-5">
                    <div class="flex items-center gap-3">
                      <span class="text-lg">{{ cup.icon }}</span>
                      <span class="font-semibold text-white">{{ cup.name }}</span>
                    </div>
                  </td>
                  <td class="py-4 px-4">
                    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-amber-500/15 text-amber-300 border-amber-500/30">
                      {{ cup.category }}
                    </span>
                  </td>
                  <td class="py-4 px-4 text-slate-300 font-medium">{{ cup.participants }}</td>
                  <td class="py-4 px-4 text-slate-300">{{ cup.info }}</td>
                  <td class="py-4 px-4 text-emerald-300 font-semibold">{{ cup.status }}</td>
                  <td class="py-4 px-5 text-right">
                    <button
                      @click.stop="openSaudiCup(cup.id)"
                      class="px-4 py-1.5 rounded-full border border-slate-600 hover:border-emerald-400 hover:text-emerald-300 text-xs font-semibold text-slate-200 transition cursor-pointer"
                    >
                      Lihat
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.782: /competitions/asia/saudi/cup ==================== -->
    <template v-else-if="viewMode === 'saudi_cup_detail'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <button
            @click="viewMode = 'saudi'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Arab Saudi
          </button>
          <button
            v-for="sec in ([{ id: 'bracket', l: 'Bagan Pertandingan' }, { id: 'schedule', l: 'Semua Jadwal' }, { id: 'player_stats', l: 'Statistik Pemain' }, { id: 'awards', l: 'Arsip Awarding' }] as const)"
            :key="sec.id"
            @click="saudiCupSection = sec.id"
            :class="[
              'px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
              saudiCupSection === sec.id ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400',
            ]"
          >
            {{ sec.l }}
          </button>
        </div>
        <h2 class="text-sm font-bold text-white">{{ saudiCupRows.find((c) => c.id === selectedSaudiCup)?.name }}</h2>
      </div>

      <CompetitionPlayerStatsView
        v-if="saudiCupSection === 'player_stats'"
        :competitionKey="selectedSaudiCup"
        :competitionLabel="saudiCupRows.find((c) => c.id === selectedSaudiCup)?.name ?? 'Piala Arab Saudi'"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <SeasonAwardsView
        v-else-if="saudiCupSection === 'awards'"
        :initialCompetition="selectedSaudiCup"
        :hideCompetitionTabs="true"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <div v-else-if="saudiCupSection === 'bracket'" class="space-y-3">
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="r in saudiCupRoundOptions"
            :key="r.key"
            @click="selectedSaudiCupRound = r.key"
            :class="[
              'px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer',
              selectedSaudiCupRound === r.key ? 'bg-sky-500/20 border-sky-500 text-sky-300' : 'bg-[#111927] border-slate-800 text-slate-400',
            ]"
          >
            {{ r.label }}
          </button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <div v-for="tie in saudiCupTiesForRound" :key="tie.id" class="bg-[#111927] border border-slate-800 rounded-xl p-3 text-xs space-y-1.5">
            <div class="flex items-center justify-between text-[10px] text-slate-400">
              <span>{{ tie.roundLabel }}</span>
              <span>Pekan {{ tie.week }}{{ tie.isNeutralVenue ? ' • Netral' : '' }}</span>
            </div>
            <div class="flex items-center justify-between gap-2 font-semibold text-white">
              <button @click="handleClubClick(tie.homeClubId)" class="flex items-center gap-1.5 truncate hover:text-emerald-300 cursor-pointer">
                <ClubBadge :club="store.clubMap[tie.homeClubId]" size="xs" />
                <span class="truncate">{{ store.clubMap[tie.homeClubId]?.name }}</span>
              </button>
              <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-emerald-300 shrink-0">
                {{
                  (() => {
                    const fx = store.fixtures.find((f) => f.id === tie.fixtureId)
                    return fx?.played ? `${fx.homeGoals} - ${fx.awayGoals}` : 'vs'
                  })()
                }}
              </span>
              <button @click="handleClubClick(tie.awayClubId)" class="flex items-center gap-1.5 truncate hover:text-emerald-300 cursor-pointer">
                <span class="truncate">{{ store.clubMap[tie.awayClubId]?.name }}</span>
                <ClubBadge :club="store.clubMap[tie.awayClubId]" size="xs" />
              </button>
            </div>
          </div>
          <div v-if="saudiCupTiesForRound.length === 0" class="col-span-full p-6 text-center text-xs text-slate-500 bg-[#111927] border border-slate-800 rounded-xl">
            Babak ini belum dimulai.
          </div>
        </div>
      </div>
      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        <div v-for="f in saudiCupFixtures" :key="f.id" class="bg-[#111927] border border-slate-800 rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs gap-2">
          <span class="text-[10px] text-slate-500 w-24 truncate">{{ f.roundName }}</span>
          <span class="font-semibold text-white truncate flex-1 text-right">{{ store.clubMap[f.homeClubId]?.shortName }}</span>
          <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-emerald-300">{{ f.played ? `${f.homeGoals}-${f.awayGoals}` : `Pekan ${f.week}` }}</span>
          <span class="font-semibold text-slate-300 truncate flex-1">{{ store.clubMap[f.awayClubId]?.shortName }}</span>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.783: /competitions/asia/saudi/league ==================== -->
    <template v-else-if="viewMode === 'saudi_detail'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <button
            @click="viewMode = 'saudi'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Arab Saudi
          </button>
          <button
            v-for="sec in ([{ id: 'standings', l: 'Klasemen & Play-off' }, { id: 'schedule', l: 'Jadwal & Hasil' }, { id: 'player_stats', l: 'Statistik Pemain' }, { id: 'awards', l: 'Arsip Awarding' }] as const)"
            :key="sec.id"
            @click="saudiDetailSection = sec.id"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
              saudiDetailSection === sec.id ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400',
            ]"
          >
            {{ sec.l }}
          </button>
        </div>
        <h2 class="text-sm font-bold text-white">{{ saudiLeagueRows.find((r) => r.id === selectedSaudiLeague)?.name }}</h2>
      </div>

      <div class="px-3 py-2 rounded-lg bg-sky-500/10 border border-sky-500/25 text-xs text-sky-200 flex flex-wrap items-center justify-between gap-2">
        <span class="font-semibold">Regulasi Pemain Asing Arab Saudi:</span>
        <span>Maks. 10 Pemain Asing Terdaftar di Skuad • Maks. 8 Pemain Asing di DSP Matchday</span>
      </div>

      <CompetitionPlayerStatsView
        v-if="saudiDetailSection === 'player_stats'"
        :competitionKey="selectedSaudiLeague"
        :competitionLabel="saudiLeagueRows.find((r) => r.id === selectedSaudiLeague)?.name ?? 'Liga Arab Saudi'"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <SeasonAwardsView
        v-else-if="saudiDetailSection === 'awards'"
        :initialCompetition="selectedSaudiLeague"
        :hideCompetitionTabs="true"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <div v-else-if="saudiDetailSection === 'standings'" class="space-y-3">
        <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900/80 text-slate-400 border-b border-slate-800">
                <tr>
                  <th class="py-2.5 px-3">#</th>
                  <th class="py-2.5 px-3">Klub</th>
                  <th class="py-2.5 px-2 text-center">M</th>
                  <th class="py-2.5 px-2 text-center">Mng</th>
                  <th class="py-2.5 px-2 text-center">S</th>
                  <th class="py-2.5 px-2 text-center">K</th>
                  <th class="py-2.5 px-2 text-center">GM</th>
                  <th class="py-2.5 px-2 text-center">GK</th>
                  <th class="py-2.5 px-2 text-center">SG</th>
                  <th class="py-2.5 px-3 text-right">Poin</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="(row, idx) in saudiStandings"
                  :key="row.clubId"
                  @click="handleClubClick(row.clubId)"
                  :class="['hover:bg-slate-800/40 cursor-pointer', getSaudiZoneClass(idx)]"
                >
                  <td class="py-2 px-3 font-mono text-slate-400">{{ idx + 1 }}</td>
                  <td class="py-2 px-3">
                    <div class="flex items-center gap-2">
                      <ClubBadge :club="store.clubMap[row.clubId]" size="xs" />
                      <span class="font-semibold text-white">{{ store.clubMap[row.clubId]?.name }}</span>
                    </div>
                  </td>
                  <td class="py-2 px-2 text-center">{{ row.played }}</td>
                  <td class="py-2 px-2 text-center">{{ row.won }}</td>
                  <td class="py-2 px-2 text-center">{{ row.drawn }}</td>
                  <td class="py-2 px-2 text-center">{{ row.lost }}</td>
                  <td class="py-2 px-2 text-center">{{ row.goalsFor }}</td>
                  <td class="py-2 px-2 text-center">{{ row.goalsAgainst }}</td>
                  <td class="py-2 px-2 text-center font-mono">{{ row.goalsFor - row.goalsAgainst >= 0 ? `+${row.goalsFor - row.goalsAgainst}` : row.goalsFor - row.goalsAgainst }}</td>
                  <td class="py-2 px-3 text-right font-black text-white">{{ row.points }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div
          v-if="selectedSaudiLeague === 'sa_first_division' && store.saudiPlayoffs?.created"
          class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-2.5 text-xs"
        >
          <div class="text-xs font-bold uppercase tracking-wider text-sky-300">Play-off Promosi SPL (Peringkat 3–6)</div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-2">
            <div
              v-for="fx in store.fixtures.filter((f) => f.competition === 'sa_first_division_playoff')"
              :key="fx.id"
              class="bg-slate-900 border border-slate-800 rounded-lg p-2.5 flex items-center justify-between gap-2"
            >
              <span class="text-[10px] text-slate-400 truncate">{{ fx.roundName }}</span>
              <span class="text-white font-semibold shrink-0">
                {{ store.clubMap[fx.homeClubId]?.shortName }} {{ fx.played ? `${fx.homeGoals}-${fx.awayGoals}` : 'vs' }} {{ store.clubMap[fx.awayClubId]?.shortName }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex gap-1.5">
            <button
              v-for="sf in ([{ id: 'all', l: 'Semua' }, { id: 'upcoming', l: 'Mendatang' }, { id: 'played', l: 'Hasil' }] as const)"
              :key="sf.id"
              @click="saudiScheduleFilter = sf.id"
              :class="[
                'px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer',
                saudiScheduleFilter === sf.id ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400',
              ]"
            >
              {{ sf.l }}
            </button>
          </div>
          <select v-model="saudiMatchdayFilter" class="bg-[#111927] border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200">
            <option value="all">Semua Pekan</option>
            <option v-for="md in saudiMatchdayOptions" :key="md" :value="md">Matchday {{ md }}</option>
          </select>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <div
            v-for="f in saudiFixtures"
            :key="f.id"
            class="bg-[#111927] border border-slate-800 rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs gap-2"
          >
            <div class="text-[10px] text-slate-500 w-16 shrink-0">
              <div>MD {{ f.matchday }}</div>
              <div>{{ f.matchDate ?? getCalendarDateForWeek(store.seasonYear, f.week) }}</div>
            </div>
            <div class="flex-1 flex items-center justify-between gap-2 min-w-0">
              <button @click="handleClubClick(f.homeClubId)" class="truncate text-right flex-1 font-semibold text-white hover:text-emerald-300 cursor-pointer">
                {{ store.clubMap[f.homeClubId]?.shortName }}
              </button>
              <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-emerald-300 shrink-0">
                {{ f.played ? `${f.homeGoals} - ${f.awayGoals}` : 'vs' }}
              </span>
              <button @click="handleClubClick(f.awayClubId)" class="truncate text-left flex-1 font-semibold text-slate-300 hover:text-emerald-300 cursor-pointer">
                {{ store.clubMap[f.awayClubId]?.shortName }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.784: /competitions/africa ==================== -->
    <template v-else-if="viewMode === 'africa'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <button
            @click="viewMode = 'root'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Kompetisi
          </button>
          <span class="text-xs text-slate-400">Kompetisi → <strong class="text-white">Afrika</strong></span>
        </div>
        <h2 class="text-sm font-bold text-white">Region Afrika — CAF ({{ store.seasonLabel }})</h2>
      </div>

      <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left">
            <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
              <tr>
                <th class="py-3.5 px-5 font-medium">Negara / Kompetisi</th>
                <th class="py-3.5 px-4 font-medium">Sub-Region</th>
                <th class="py-3.5 px-4 font-medium">Kategori</th>
                <th class="py-3.5 px-4 font-medium">Peserta</th>
                <th class="py-3.5 px-4 font-medium">Musim</th>
                <th class="py-3.5 px-4 font-medium">Status Kompetisi</th>
                <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/70">
              <tr
                v-for="item in africaRows"
                :key="item.id"
                @click="viewMode = item.id"
                class="hover:bg-slate-800/40 transition cursor-pointer"
              >
                <td class="py-4 px-5">
                  <div class="flex items-center gap-3">
                    <span class="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center">
                      <CountryFlag :country="item.flagCountry" size="sm" />
                    </span>
                    <span class="font-bold text-sm text-white">{{ item.name }}</span>
                  </div>
                </td>
                <td class="py-4 px-4 text-slate-300">{{ item.subRegion }}</td>
                <td class="py-4 px-4 text-slate-300">{{ item.category }}</td>
                <td class="py-4 px-4 text-slate-300 font-medium">{{ item.participants }}</td>
                <td class="py-4 px-4 text-slate-400">{{ item.season }}</td>
                <td class="py-4 px-4">
                  <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-emerald-500/15 text-emerald-300 border-emerald-500/30">
                    {{ item.status }}
                  </span>
                </td>
                <td class="py-4 px-5 text-right">
                  <button
                    @click.stop="viewMode = item.id"
                    class="px-4 py-1.5 rounded-full border border-slate-600 hover:border-emerald-400 hover:text-emerald-300 text-xs font-semibold text-slate-200 transition cursor-pointer"
                  >
                    Lihat
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.785: /competitions/africa/morocco ==================== -->
    <template v-else-if="viewMode === 'morocco'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <button
            @click="viewMode = 'africa'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Afrika
          </button>
          <span class="text-xs text-slate-400">Kompetisi → Afrika → <strong class="text-white">Maroko</strong></span>
        </div>
      </div>

      <div class="space-y-2.5">
        <div class="flex items-center gap-2">
          <CountryFlag country="Morocco" size="sm" />
          <h2 class="text-base font-bold text-white">Liga Maroko (2 Kasta Senior • 32 Klub)</h2>
        </div>
        <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th class="py-3.5 px-5 font-medium">Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Status Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Peserta</th>
                  <th class="py-3.5 px-4 font-medium">Format &amp; Promosi/Degradasi</th>
                  <th class="py-3.5 px-4 font-medium">Musim</th>
                  <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="item in moroccoLeagueRows"
                  :key="item.id"
                  @click="openMoroccoCompetition(item.id)"
                  class="hover:bg-slate-800/35 transition cursor-pointer"
                >
                  <td class="py-4 px-5">
                    <div class="flex items-center gap-3">
                      <span class="text-lg">{{ item.icon }}</span>
                      <span class="font-semibold text-white">{{ item.name }}</span>
                    </div>
                  </td>
                  <td class="py-4 px-4">
                    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-emerald-500/15 text-emerald-300 border-emerald-500/30">
                      {{ item.statusComp }}
                    </span>
                  </td>
                  <td class="py-4 px-4 text-slate-300 font-medium">{{ item.participants }}</td>
                  <td class="py-4 px-4 text-slate-300">{{ item.info }}</td>
                  <td class="py-4 px-4 text-slate-400">{{ item.season }}</td>
                  <td class="py-4 px-5 text-right">
                    <button
                      @click.stop="openMoroccoCompetition(item.id)"
                      class="px-4 py-1.5 rounded-full border border-slate-600 hover:border-emerald-400 hover:text-emerald-300 text-xs font-semibold text-slate-200 transition cursor-pointer"
                    >
                      Lihat
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="pt-2 space-y-2.5">
        <h3 class="text-sm font-bold text-slate-200">Piala Domestik Maroko</h3>
        <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th class="py-3.5 px-5 font-medium">Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Kategori</th>
                  <th class="py-3.5 px-4 font-medium">Peserta</th>
                  <th class="py-3.5 px-4 font-medium">Format &amp; Jadwal</th>
                  <th class="py-3.5 px-4 font-medium">Status</th>
                  <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="cup in moroccoCupRows"
                  :key="cup.id"
                  @click="openMoroccoCup(cup.id)"
                  class="hover:bg-slate-800/35 transition cursor-pointer"
                >
                  <td class="py-4 px-5">
                    <div class="flex items-center gap-3">
                      <span class="text-lg">{{ cup.icon }}</span>
                      <span class="font-semibold text-white">{{ cup.name }}</span>
                    </div>
                  </td>
                  <td class="py-4 px-4">
                    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-amber-500/15 text-amber-300 border-amber-500/30">
                      {{ cup.category }}
                    </span>
                  </td>
                  <td class="py-4 px-4 text-slate-300 font-medium">{{ cup.participants }}</td>
                  <td class="py-4 px-4 text-slate-300">{{ cup.info }}</td>
                  <td class="py-4 px-4 text-emerald-300 font-semibold">{{ cup.status }}</td>
                  <td class="py-4 px-5 text-right">
                    <button
                      @click.stop="openMoroccoCup(cup.id)"
                      class="px-4 py-1.5 rounded-full border border-slate-600 hover:border-emerald-400 hover:text-emerald-300 text-xs font-semibold text-slate-200 transition cursor-pointer"
                    >
                      Lihat
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.786: /competitions/africa/morocco/cup ==================== -->
    <template v-else-if="viewMode === 'morocco_cup_detail'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <button
            @click="viewMode = 'morocco'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Maroko
          </button>
          <button
            v-for="sec in ([{ id: 'bracket', l: 'Bagan Pertandingan' }, { id: 'schedule', l: 'Semua Jadwal' }, { id: 'player_stats', l: 'Statistik Pemain' }, { id: 'awards', l: 'Arsip Awarding' }] as const)"
            :key="sec.id"
            @click="moroccoCupSection = sec.id"
            :class="[
              'px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
              moroccoCupSection === sec.id ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400',
            ]"
          >
            {{ sec.l }}
          </button>
        </div>
        <h2 class="text-sm font-bold text-white">{{ moroccoCupRows.find((c) => c.id === selectedMoroccoCup)?.name }}</h2>
      </div>

      <div
        v-if="selectedMoroccoCup === 'ma_coupe_excellence'"
        class="px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-200 flex flex-wrap items-center justify-between gap-2"
      >
        <span class="font-semibold">Regulasi Coupe d'Excellence (FIFA Matchday):</span>
        <span>20 DSP (Min. 10 U-23 Lokal) • Starting XI (Min. 6 U-23 Lokal) • Min. 6 U-23 Selalu di Lapangan</span>
      </div>

      <CompetitionPlayerStatsView
        v-if="moroccoCupSection === 'player_stats'"
        :competitionKey="selectedMoroccoCup"
        :competitionLabel="moroccoCupRows.find((c) => c.id === selectedMoroccoCup)?.name ?? 'Piala Maroko'"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <SeasonAwardsView
        v-else-if="moroccoCupSection === 'awards'"
        :initialCompetition="selectedMoroccoCup"
        :hideCompetitionTabs="true"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <div v-else-if="moroccoCupSection === 'bracket'" class="space-y-3">
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="r in moroccoCupRoundOptions"
            :key="r.key"
            @click="selectedMoroccoCupRound = r.key"
            :class="[
              'px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer',
              selectedMoroccoCupRound === r.key ? 'bg-sky-500/20 border-sky-500 text-sky-300' : 'bg-[#111927] border-slate-800 text-slate-400',
            ]"
          >
            {{ r.label }}
          </button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <div v-for="tie in moroccoCupTiesForRound" :key="tie.id" class="bg-[#111927] border border-slate-800 rounded-xl p-3 text-xs space-y-1.5">
            <div class="flex items-center justify-between text-[10px] text-slate-400">
              <span>{{ tie.roundLabel }}</span>
              <span>Pekan {{ tie.week }}{{ tie.isNeutralVenue ? ' • Netral' : '' }}</span>
            </div>
            <div class="flex items-center justify-between gap-2 font-semibold text-white">
              <button @click="handleClubClick(tie.homeClubId)" class="flex items-center gap-1.5 truncate hover:text-emerald-300 cursor-pointer">
                <ClubBadge :club="store.clubMap[tie.homeClubId]" size="xs" />
                <span class="truncate">{{ store.clubMap[tie.homeClubId]?.name }}</span>
              </button>
              <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-emerald-300 shrink-0">
                {{
                  (() => {
                    const fx = store.fixtures.find((f) => f.id === tie.fixtureId)
                    return fx?.played ? `${fx.homeGoals} - ${fx.awayGoals}` : 'vs'
                  })()
                }}
              </span>
              <button @click="handleClubClick(tie.awayClubId)" class="flex items-center gap-1.5 truncate hover:text-emerald-300 cursor-pointer">
                <span class="truncate">{{ store.clubMap[tie.awayClubId]?.name }}</span>
                <ClubBadge :club="store.clubMap[tie.awayClubId]" size="xs" />
              </button>
            </div>
          </div>
          <div v-if="moroccoCupTiesForRound.length === 0" class="col-span-full p-6 text-center text-xs text-slate-500 bg-[#111927] border border-slate-800 rounded-xl">
            Babak ini belum dimulai.
          </div>
        </div>
      </div>
      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        <div v-for="f in moroccoCupFixtures" :key="f.id" class="bg-[#111927] border border-slate-800 rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs gap-2">
          <span class="text-[10px] text-slate-500 w-24 truncate">{{ f.roundName }}</span>
          <span class="font-semibold text-white truncate flex-1 text-right">{{ store.clubMap[f.homeClubId]?.shortName }}</span>
          <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-emerald-300">{{ f.played ? `${f.homeGoals}-${f.awayGoals}` : `Pekan ${f.week}` }}</span>
          <span class="font-semibold text-slate-300 truncate flex-1">{{ store.clubMap[f.awayClubId]?.shortName }}</span>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.787: /competitions/africa/morocco/league ==================== -->
    <template v-else-if="viewMode === 'morocco_detail'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <button
            @click="viewMode = 'morocco'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Maroko
          </button>
          <button
            v-for="sec in ([{ id: 'standings', l: 'Klasemen & Play-off' }, { id: 'schedule', l: 'Jadwal & Hasil' }, { id: 'player_stats', l: 'Statistik Pemain' }, { id: 'awards', l: 'Arsip Awarding' }] as const)"
            :key="sec.id"
            @click="moroccoDetailSection = sec.id"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
              moroccoDetailSection === sec.id ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400',
            ]"
          >
            {{ sec.l }}
          </button>
        </div>
        <h2 class="text-sm font-bold text-white">{{ moroccoLeagueRows.find((r) => r.id === selectedMoroccoLeague)?.name }}</h2>
      </div>

      <div class="px-3 py-2 rounded-lg bg-sky-500/10 border border-sky-500/25 text-xs text-sky-200 flex flex-wrap items-center justify-between gap-2">
        <span class="font-semibold">Regulasi Skuad Maroko:</span>
        <span>Maks. 40 Pemain (Termasuk 10 U-23) • Min. 5 U-21 (Botola Pro) • Wajib Caps Timnas bagi Asing Baru</span>
      </div>

      <CompetitionPlayerStatsView
        v-if="moroccoDetailSection === 'player_stats'"
        :competitionKey="selectedMoroccoLeague"
        :competitionLabel="moroccoLeagueRows.find((r) => r.id === selectedMoroccoLeague)?.name ?? 'Liga Maroko'"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <SeasonAwardsView
        v-else-if="moroccoDetailSection === 'awards'"
        :initialCompetition="selectedMoroccoLeague"
        :hideCompetitionTabs="true"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <div v-else-if="moroccoDetailSection === 'standings'" class="space-y-3">
        <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900/80 text-slate-400 border-b border-slate-800">
                <tr>
                  <th class="py-2.5 px-3">#</th>
                  <th class="py-2.5 px-3">Klub</th>
                  <th class="py-2.5 px-2 text-center">M</th>
                  <th class="py-2.5 px-2 text-center">Mng</th>
                  <th class="py-2.5 px-2 text-center">S</th>
                  <th class="py-2.5 px-2 text-center">K</th>
                  <th class="py-2.5 px-2 text-center">GM</th>
                  <th class="py-2.5 px-2 text-center">GK</th>
                  <th class="py-2.5 px-2 text-center">SG</th>
                  <th class="py-2.5 px-3 text-right">Poin</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="(row, idx) in moroccoStandings"
                  :key="row.clubId"
                  @click="handleClubClick(row.clubId)"
                  :class="['hover:bg-slate-800/40 cursor-pointer', getMoroccoZoneClass(idx)]"
                >
                  <td class="py-2 px-3 font-mono text-slate-400">{{ idx + 1 }}</td>
                  <td class="py-2 px-3">
                    <div class="flex items-center gap-2">
                      <ClubBadge :club="store.clubMap[row.clubId]" size="xs" />
                      <span class="font-semibold text-white">{{ store.clubMap[row.clubId]?.name }}</span>
                    </div>
                  </td>
                  <td class="py-2 px-2 text-center">{{ row.played }}</td>
                  <td class="py-2 px-2 text-center">{{ row.won }}</td>
                  <td class="py-2 px-2 text-center">{{ row.drawn }}</td>
                  <td class="py-2 px-2 text-center">{{ row.lost }}</td>
                  <td class="py-2 px-2 text-center">{{ row.goalsFor }}</td>
                  <td class="py-2 px-2 text-center">{{ row.goalsAgainst }}</td>
                  <td class="py-2 px-2 text-center font-mono">{{ row.goalsFor - row.goalsAgainst >= 0 ? `+${row.goalsFor - row.goalsAgainst}` : row.goalsFor - row.goalsAgainst }}</td>
                  <td class="py-2 px-3 text-right font-black text-white">{{ row.points }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div
          v-if="store.moroccoPlayoffs?.created"
          class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-2.5 text-xs"
        >
          <div class="text-xs font-bold uppercase tracking-wider text-sky-300">Play-off Promosi / Degradasi 2 Leg (#13–14 Botola Pro vs #3–4 Botola Pro 2)</div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
            <div
              v-for="fx in store.fixtures.filter((f) => f.competition === 'ma_playoff')"
              :key="fx.id"
              class="bg-slate-900 border border-slate-800 rounded-lg p-2.5 flex items-center justify-between gap-2"
            >
              <span class="text-[10px] text-slate-400 truncate">{{ fx.roundName }}</span>
              <span class="text-white font-semibold shrink-0">
                {{ store.clubMap[fx.homeClubId]?.shortName }} {{ fx.played ? `${fx.homeGoals}-${fx.awayGoals}` : 'vs' }} {{ store.clubMap[fx.awayClubId]?.shortName }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex gap-1.5">
            <button
              v-for="sf in ([{ id: 'all', l: 'Semua' }, { id: 'upcoming', l: 'Mendatang' }, { id: 'played', l: 'Hasil' }] as const)"
              :key="sf.id"
              @click="moroccoScheduleFilter = sf.id"
              :class="[
                'px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer',
                moroccoScheduleFilter === sf.id ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400',
              ]"
            >
              {{ sf.l }}
            </button>
          </div>
          <select v-model="moroccoMatchdayFilter" class="bg-[#111927] border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200">
            <option value="all">Semua Pekan</option>
            <option v-for="md in moroccoMatchdayOptions" :key="md" :value="md">Matchday {{ md }}</option>
          </select>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <div
            v-for="f in moroccoFixtures"
            :key="f.id"
            class="bg-[#111927] border border-slate-800 rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs gap-2"
          >
            <div class="text-[10px] text-slate-500 w-16 shrink-0">
              <div>MD {{ f.matchday }}</div>
              <div>{{ f.matchDate ?? getCalendarDateForWeek(store.seasonYear, f.week) }}</div>
            </div>
            <div class="flex-1 flex items-center justify-between gap-2 min-w-0">
              <button @click="handleClubClick(f.homeClubId)" class="truncate text-right flex-1 font-semibold text-white hover:text-emerald-300 cursor-pointer">
                {{ store.clubMap[f.homeClubId]?.shortName }}
              </button>
              <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-emerald-300 shrink-0">
                {{ f.played ? `${f.homeGoals} - ${f.awayGoals}` : 'vs' }}
              </span>
              <button @click="handleClubClick(f.awayClubId)" class="truncate text-left flex-1 font-semibold text-slate-300 hover:text-emerald-300 cursor-pointer">
                {{ store.clubMap[f.awayClubId]?.shortName }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.78: /competitions/south-america ==================== -->
    <template v-else-if="viewMode === 'south_america'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <button
            @click="viewMode = 'root'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Kompetisi
          </button>
          <span class="text-xs text-slate-400">Kompetisi → <strong class="text-white">Amerika Selatan</strong></span>
        </div>
      </div>

      <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left">
            <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
              <tr>
                <th class="py-3.5 px-5 font-medium">Negara</th>
                <th class="py-3.5 px-4 font-medium">Sub-Region</th>
                <th class="py-3.5 px-4 font-medium">Kategori</th>
                <th class="py-3.5 px-4 font-medium">Peserta</th>
                <th class="py-3.5 px-4 font-medium">Status Kompetisi</th>
                <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/60">
              <tr
                v-for="item in SOUTH_AMERICA_REGION_ENTRIES"
                :key="item.id"
                @click="viewMode = item.id === 'argentina' ? 'argentina' : 'brazil'"
                class="hover:bg-slate-800/35 transition cursor-pointer"
              >
                <td class="py-4 px-5">
                  <div class="flex items-center gap-3">
                    <CountryFlag :country="item.id === 'argentina' ? 'Argentina' : 'Brazil'" size="sm" />
                    <span class="font-bold text-sm text-white">{{ item.name }}</span>
                  </div>
                </td>
                <td class="py-4 px-4 text-slate-300">{{ item.subRegion }}</td>
                <td class="py-4 px-4 text-slate-300">{{ item.category }}</td>
                <td class="py-4 px-4 text-slate-300 font-medium">{{ item.participants }}</td>
                <td class="py-4 px-4">
                  <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-emerald-500/15 text-emerald-300 border-emerald-500/30">
                    {{ item.status }}
                  </span>
                </td>
                <td class="py-4 px-5 text-right">
                  <button
                    @click.stop="viewMode = item.id === 'argentina' ? 'argentina' : 'brazil'"
                    class="px-4 py-1.5 rounded-full border border-slate-600 hover:border-emerald-400 hover:text-emerald-300 text-xs font-semibold text-slate-200 transition cursor-pointer"
                  >
                    Lihat
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.79: /competitions/south-america/brazil ==================== -->
    <template v-else-if="viewMode === 'brazil'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <button
            @click="viewMode = 'south_america'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Amerika Selatan
          </button>
          <span class="text-xs text-slate-400">Kompetisi → Amerika Selatan → <strong class="text-white">Brasil</strong></span>
        </div>
      </div>

      <div class="space-y-2.5">
        <div class="flex items-center gap-2">
          <CountryFlag country="Brazil" size="sm" />
          <h2 class="text-base font-bold text-white">Liga Brasil (3 Kasta Senior + CBF Brasileiro U20)</h2>
        </div>
        <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th class="py-3.5 px-5 font-medium">Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Status Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Peserta</th>
                  <th class="py-3.5 px-4 font-medium">Format &amp; Promosi/Degradasi</th>
                  <th class="py-3.5 px-4 font-medium">Musim</th>
                  <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="item in brazilLeagueRows"
                  :key="item.id"
                  @click="openBrazilianCompetition(item.id)"
                  class="hover:bg-slate-800/35 transition cursor-pointer"
                >
                  <td class="py-4 px-5">
                    <div class="flex items-center gap-3">
                      <span class="text-lg">{{ item.icon }}</span>
                      <span class="font-semibold text-white">{{ item.name }}</span>
                    </div>
                  </td>
                  <td class="py-4 px-4">
                    <span
                      :class="[
                        'px-2.5 py-0.5 rounded-full text-[11px] font-semibold border',
                        item.statusComp === 'Profesional'
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          : 'bg-amber-500/15 text-amber-300 border-amber-500/30',
                      ]"
                    >
                      {{ item.statusComp }}
                    </span>
                  </td>
                  <td class="py-4 px-4 text-slate-300 font-medium">{{ item.participants }}</td>
                  <td class="py-4 px-4 text-slate-300">{{ item.info }}</td>
                  <td class="py-4 px-4 text-slate-400">{{ item.season }}</td>
                  <td class="py-4 px-5 text-right">
                    <button
                      @click.stop="openBrazilianCompetition(item.id)"
                      class="px-4 py-1.5 rounded-full border border-slate-600 hover:border-emerald-400 hover:text-emerald-300 text-xs font-semibold text-slate-200 transition cursor-pointer"
                    >
                      Lihat
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="pt-2 space-y-2.5">
        <h3 class="text-sm font-bold text-slate-200">Piala Domestik Brasil</h3>
        <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th class="py-3.5 px-5 font-medium">Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Kategori</th>
                  <th class="py-3.5 px-4 font-medium">Peserta</th>
                  <th class="py-3.5 px-4 font-medium">Format &amp; Jadwal</th>
                  <th class="py-3.5 px-4 font-medium">Status</th>
                  <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="cup in brazilCupRows"
                  :key="cup.id"
                  @click="openBrazilianCup(cup.id)"
                  class="hover:bg-slate-800/35 transition cursor-pointer"
                >
                  <td class="py-4 px-5">
                    <div class="flex items-center gap-3">
                      <span class="text-lg">{{ cup.icon }}</span>
                      <span class="font-semibold text-white">{{ cup.name }}</span>
                    </div>
                  </td>
                  <td class="py-4 px-4">
                    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-amber-500/15 text-amber-300 border-amber-500/30">
                      {{ cup.category }}
                    </span>
                  </td>
                  <td class="py-4 px-4 text-slate-300 font-medium">{{ cup.participants }}</td>
                  <td class="py-4 px-4 text-slate-300">{{ cup.info }}</td>
                  <td class="py-4 px-4 text-emerald-300 font-semibold">{{ cup.status }}</td>
                  <td class="py-4 px-5 text-right">
                    <button
                      @click.stop="openBrazilianCup(cup.id)"
                      class="px-4 py-1.5 rounded-full border border-slate-600 hover:border-emerald-400 hover:text-emerald-300 text-xs font-semibold text-slate-200 transition cursor-pointer"
                    >
                      Lihat
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.80: /competitions/south-america/brazil/cup ==================== -->
    <template v-else-if="viewMode === 'brazil_cup_detail'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <button
            @click="viewMode = 'brazil'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Brasil
          </button>
          <button
            @click="brazilCupSection = brazilCupSection === 'player_stats' ? 'bracket' : 'player_stats'"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer transition',
              brazilCupSection === 'player_stats'
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200',
            ]"
          >
            <BarChart3 class="w-3.5 h-3.5" /> Statistik Pemain
          </button>
          <button
            @click="brazilCupSection = brazilCupSection === 'awards' ? 'bracket' : 'awards'"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer transition',
              brazilCupSection === 'awards'
                ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200',
            ]"
          >
            <Trophy class="w-3.5 h-3.5" /> Arsip Awarding
          </button>
        </div>
        <div class="text-xs text-slate-400">
          Brasil → <strong class="text-white">{{ selectedBrazilianCup === 'br_supercopa' ? 'Supercopa do Brasil' : 'Copa do Brasil' }}</strong>
        </div>
      </div>

      <CompetitionPlayerStatsView
        v-if="brazilCupSection === 'player_stats'"
        :competitionKey="selectedBrazilianCup"
        :competitionLabel="selectedBrazilianCup === 'br_supercopa' ? 'Supercopa do Brasil' : 'Copa do Brasil'"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <SeasonAwardsView
        v-else-if="brazilCupSection === 'awards'"
        :initialCompetition="selectedBrazilianCup"
        :hideCompetitionTabs="true"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <div v-else class="space-y-4">
        <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-base font-bold text-white">
              {{ selectedBrazilianCup === 'br_supercopa' ? 'Supercopa do Brasil (2 Klub • Tempat Netral)' : 'Copa do Brasil (60 Klub: Série A, B & C)' }}
            </h2>
            <p class="text-[11px] text-slate-400">
              Babak aktif: <strong class="text-emerald-300">{{ activeBrazilianCupState.currentRoundKey }}</strong>
              <span v-if="activeBrazilianCupState.championClubId" class="ml-2 text-amber-300 font-bold">
                • Juara: {{ store.clubMap[activeBrazilianCupState.championClubId]?.name }}
              </span>
            </p>
          </div>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="r in activeBrazilianCupRoundMeta"
              :key="r.key"
              @click="selectedBrazilCupRound = r.key"
              :class="[
                'px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer',
                selectedBrazilCupRound === r.key
                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200',
              ]"
            >
              {{ r.label }}
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <div
            v-for="tie in activeBrazilianCupTies"
            :key="tie.id"
            class="bg-[#111927] border border-slate-800 rounded-xl p-3 flex items-center justify-between text-xs gap-2"
          >
            <template v-if="tie.isBye">
              <div class="flex items-center gap-2">
                <ClubBadge :club="store.clubMap[tie.homeClubId]" size="xs" />
                <button @click="handleClubClick(tie.homeClubId)" class="font-semibold text-white hover:text-emerald-400 cursor-pointer">
                  {{ store.clubMap[tie.homeClubId]?.name }}
                </button>
              </div>
              <span class="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold">
                Bye ke 32 Besar
              </span>
            </template>
            <div v-else class="flex-1 space-y-1">
              <div class="flex items-center justify-between">
                <button @click="handleClubClick(tie.homeClubId)" class="flex items-center gap-1.5 font-semibold text-white hover:text-emerald-400 cursor-pointer">
                  <ClubBadge :club="store.clubMap[tie.homeClubId]" size="xs" />
                  <span>{{ store.clubMap[tie.homeClubId]?.name }}</span>
                  <span v-if="!tie.isNeutralVenue && !tie.isTwoLegged" class="text-[10px] text-emerald-400">(H)</span>
                </button>
                <span class="font-mono text-slate-300">
                  <template v-if="tie.isTwoLegged">
                    {{ store.fixtures.find((f) => f.id === tie.leg1FixtureId)?.played ? `${store.fixtures.find((f) => f.id === tie.leg1FixtureId)?.homeGoals}-${store.fixtures.find((f) => f.id === tie.leg1FixtureId)?.awayGoals}` : '-' }}
                    /
                    {{ store.fixtures.find((f) => f.id === tie.leg2FixtureId)?.played ? `${store.fixtures.find((f) => f.id === tie.leg2FixtureId)?.awayGoals}-${store.fixtures.find((f) => f.id === tie.leg2FixtureId)?.homeGoals}` : '-' }}
                  </template>
                  <template v-else>
                    {{ store.fixtures.find((f) => f.id === tie.fixtureId)?.played ? `${store.fixtures.find((f) => f.id === tie.fixtureId)?.homeGoals} - ${store.fixtures.find((f) => f.id === tie.fixtureId)?.awayGoals}` : `Pekan ${tie.week}` }}
                  </template>
                </span>
              </div>
              <div class="flex items-center justify-between">
                <button @click="handleClubClick(tie.awayClubId)" class="flex items-center gap-1.5 font-semibold text-slate-300 hover:text-emerald-400 cursor-pointer">
                  <ClubBadge :club="store.clubMap[tie.awayClubId]" size="xs" />
                  <span>{{ store.clubMap[tie.awayClubId]?.name }}</span>
                </button>
                <span v-if="tie.winnerClubId" class="text-[10px] text-emerald-400 font-bold">
                  Lolos: {{ store.clubMap[tie.winnerClubId]?.shortName }}
                </span>
              </div>
              <div v-if="tie.homeReason" class="text-[10px] text-slate-500">{{ tie.homeReason }}</div>
            </div>
          </div>
          <div v-if="activeBrazilianCupTies.length === 0" class="col-span-full bg-[#111927] border border-slate-800 rounded-xl p-6 text-center text-xs text-slate-500">
            Babak ini belum digenerate (menunggu babak sebelumnya selesai).
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.81: /competitions/south-america/brazil/detail ==================== -->
    <template v-else-if="viewMode === 'brazil_detail'">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-2">
          <button
            @click="viewMode = 'brazil'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Brasil
          </button>
          <button
            @click="brazilDetailSection = 'standings'"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
              brazilDetailSection === 'standings'
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
            ]"
          >
            Klasemen &amp; Play-off
          </button>
          <button
            @click="brazilDetailSection = 'schedule'"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
              brazilDetailSection === 'schedule'
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
            ]"
          >
            Jadwal &amp; Hasil
          </button>
          <button
            @click="brazilDetailSection = 'player_stats'"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer inline-flex items-center gap-1.5',
              brazilDetailSection === 'player_stats'
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
            ]"
          >
            <BarChart3 class="w-3.5 h-3.5" /> Statistik Pemain
          </button>
          <button
            @click="brazilDetailSection = 'awards'"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer inline-flex items-center gap-1.5',
              brazilDetailSection === 'awards'
                ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
            ]"
          >
            <Trophy class="w-3.5 h-3.5" /> Arsip Awarding
          </button>
        </div>

        <h2 class="text-sm font-bold text-white flex items-center gap-2">
          <span class="hidden md:inline text-xs font-normal text-slate-400">Kompetisi → Amerika Selatan → Brasil →</span>
          <span>{{ brazilLeagueRows.find((r) => r.id === selectedBrazilianLeague)?.name }}</span>
        </h2>
      </div>

      <!-- Internal Tabs for Série C (Grup A | Grup B | Grup C | Final) -->
      <div
        v-if="selectedBrazilianLeague === 'br_serie_c' && (brazilDetailSection === 'standings' || brazilDetailSection === 'schedule')"
        class="flex flex-wrap items-center gap-2"
      >
        <button
          v-for="tab in ([
            { id: 'br_serie_c_a', l: 'Grup A (20)' },
            { id: 'br_serie_c_b', l: 'Grup B (4)' },
            { id: 'br_serie_c_c', l: 'Grup C (4)' },
            { id: 'br_serie_c_final', l: 'Final' },
          ] as const)"
          :key="tab.id"
          @click="selectedSerieCTab = tab.id; brazilMatchdayFilter = 'all'"
          :class="[
            'px-4 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
            selectedSerieCTab === tab.id
              ? 'bg-sky-500/20 border-sky-500 text-sky-300'
              : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
          ]"
        >
          {{ tab.l }}
        </button>
      </div>

      <CompetitionPlayerStatsView
        v-if="brazilDetailSection === 'player_stats'"
        :competitionKey="selectedBrazilianLeague"
        :competitionLabel="brazilLeagueRows.find((r) => r.id === selectedBrazilianLeague)?.name ?? 'Liga Brasil'"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <SeasonAwardsView
        v-else-if="brazilDetailSection === 'awards'"
        :initialCompetition="selectedBrazilianLeague"
        :hideCompetitionTabs="true"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <div v-else-if="brazilDetailSection === 'standings'" class="space-y-3">
        <!-- Série C Final Tab -->
        <div v-if="selectedBrazilianLeague === 'br_serie_c' && selectedSerieCTab === 'br_serie_c_final'" class="bg-[#111927] border border-slate-800 rounded-xl p-5 space-y-3">
          <h3 class="text-sm font-bold text-amber-300">Final Série C (Juara Grup B vs Juara Grup C)</h3>
          <div v-if="serieCFinalFixture" class="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between text-xs">
            <button @click="handleClubClick(serieCFinalFixture.homeClubId)" class="font-bold text-white hover:text-emerald-300 cursor-pointer">
              {{ store.clubMap[serieCFinalFixture.homeClubId]?.name }}
            </button>
            <span class="px-3 py-1 rounded bg-slate-950 border border-slate-800 font-mono text-emerald-300">
              {{ serieCFinalFixture.played ? `${serieCFinalFixture.homeGoals} - ${serieCFinalFixture.awayGoals}` : `Pekan ${serieCFinalFixture.week}` }}
            </span>
            <button @click="handleClubClick(serieCFinalFixture.awayClubId)" class="font-bold text-white hover:text-emerald-300 cursor-pointer">
              {{ store.clubMap[serieCFinalFixture.awayClubId]?.name }}
            </button>
          </div>
          <div v-else class="text-xs text-slate-400">Menunggu Grup B dan Grup C selesai untuk menentukan finalis.</div>
        </div>

        <template v-else>
          <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full text-xs text-left">
                <thead class="bg-slate-900/80 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th class="py-2.5 px-3">#</th>
                    <th class="py-2.5 px-3">Klub</th>
                    <th class="py-2.5 px-2 text-center">M</th>
                    <th class="py-2.5 px-2 text-center">Mng</th>
                    <th class="py-2.5 px-2 text-center">S</th>
                    <th class="py-2.5 px-2 text-center">K</th>
                    <th class="py-2.5 px-2 text-center">GM</th>
                    <th class="py-2.5 px-2 text-center">GK</th>
                    <th class="py-2.5 px-2 text-center">SG</th>
                    <th class="py-2.5 px-3 text-right">Poin</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-800/60">
                  <tr
                    v-for="(row, idx) in brazilStandings"
                    :key="row.clubId"
                    :class="['hover:bg-slate-800/40', getBrazilZoneClass(idx), row.clubId === store.manager.clubId ? 'bg-emerald-500/10' : '']"
                  >
                    <td class="py-2 px-3 font-bold text-slate-400">{{ idx + 1 }}</td>
                    <td class="py-2 px-3">
                      <button @click="handleClubClick(row.clubId)" class="flex items-center gap-2 text-left hover:text-emerald-400 cursor-pointer">
                        <ClubBadge :club="store.clubMap[row.clubId]" size="xs" />
                        <span class="font-semibold text-white">{{ store.clubMap[row.clubId]?.name }}</span>
                      </button>
                    </td>
                    <td class="py-2 px-2 text-center">{{ row.played }}</td>
                    <td class="py-2 px-2 text-center text-emerald-400">{{ row.won }}</td>
                    <td class="py-2 px-2 text-center text-slate-400">{{ row.drawn }}</td>
                    <td class="py-2 px-2 text-center text-rose-400">{{ row.lost }}</td>
                    <td class="py-2 px-2 text-center">{{ row.goalsFor }}</td>
                    <td class="py-2 px-2 text-center">{{ row.goalsAgainst }}</td>
                    <td class="py-2 px-2 text-center font-mono">{{ row.goalsFor - row.goalsAgainst >= 0 ? `+${row.goalsFor - row.goalsAgainst}` : row.goalsFor - row.goalsAgainst }}</td>
                    <td class="py-2 px-3 text-right font-black text-white">{{ row.points }}</td>
                  </tr>
                  <tr v-if="brazilStandings.length === 0">
                    <td colspan="10" class="p-6 text-center text-slate-500">Menunggu babak sebelumnya selesai.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Série B Play-off -->
          <div v-if="serieBPlayoffMatches" class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-2">
            <h3 class="text-xs font-bold uppercase tracking-wider text-sky-300">Play-off Promosi Série B (2 Tiket ke Série A)</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
              <div v-for="item in [{ lbl: 'Peringkat 3 vs 6', f: serieBPlayoffMatches.sf1 }, { lbl: 'Peringkat 4 vs 5', f: serieBPlayoffMatches.sf2 }]" :key="item.lbl" class="bg-slate-900 border border-slate-800 rounded-lg p-2.5">
                <div class="text-[10px] text-slate-400 mb-1">{{ item.lbl }}</div>
                <div v-if="item.f" class="flex justify-between text-white font-semibold">
                  <span>{{ store.clubMap[item.f.homeClubId]?.shortName }} vs {{ store.clubMap[item.f.awayClubId]?.shortName }}</span>
                  <span class="font-mono text-emerald-300">{{ item.f.played ? `${item.f.homeGoals}-${item.f.awayGoals}` : `Pekan ${item.f.week}` }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- CBF Brasileiro U20 Knockout (QF, SF, Final 2 Leg) -->
          <div v-if="selectedBrazilianLeague === 'br_cbf_u20' && store.brazilianU20?.ties.length" class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-2">
            <h3 class="text-xs font-bold uppercase tracking-wider text-sky-300">Fase Gugur CBF Brasileiro U20 (Format 2 Leg)</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
              <div v-for="t in store.brazilianU20.ties" :key="t.id" class="bg-slate-900 border border-slate-800 rounded-lg p-2.5 space-y-1">
                <div class="text-[10px] text-slate-400 flex justify-between">
                  <span>{{ t.roundLabel }}</span>
                  <span v-if="t.winnerClubId" class="text-emerald-300 font-bold">Lolos: {{ store.clubMap[t.winnerClubId]?.shortName }}</span>
                </div>
                <div class="flex justify-between text-white font-semibold">
                  <span>{{ store.clubMap[t.homeClubId]?.shortName }} vs {{ store.clubMap[t.awayClubId]?.shortName }}</span>
                  <span class="font-mono text-emerald-300">
                    {{ store.fixtures.find((f) => f.id === t.leg1FixtureId)?.played ? `${store.fixtures.find((f) => f.id === t.leg1FixtureId)?.homeGoals}-${store.fixtures.find((f) => f.id === t.leg1FixtureId)?.awayGoals}` : '-' }}
                    /
                    {{ store.fixtures.find((f) => f.id === t.leg2FixtureId)?.played ? `${store.fixtures.find((f) => f.id === t.leg2FixtureId)?.awayGoals}-${store.fixtures.find((f) => f.id === t.leg2FixtureId)?.homeGoals}` : '-' }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </template>
      </div>

      <div v-else class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex gap-1.5">
            <button
              v-for="sf in ([{ id: 'all', l: 'Semua' }, { id: 'upcoming', l: 'Mendatang' }, { id: 'played', l: 'Hasil' }] as const)"
              :key="sf.id"
              @click="brazilScheduleFilter = sf.id"
              :class="[
                'px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer',
                brazilScheduleFilter === sf.id ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400',
              ]"
            >
              {{ sf.l }}
            </button>
          </div>
          <select v-model="brazilMatchdayFilter" class="bg-[#111927] border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200">
            <option value="all">Semua Pekan</option>
            <option v-for="md in brazilMatchdayOptions" :key="md" :value="md">Matchday {{ md }}</option>
          </select>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <div
            v-for="f in brazilFixtures"
            :key="f.id"
            class="bg-[#111927] border border-slate-800 rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs gap-2"
          >
            <div class="text-[10px] text-slate-500 w-16 shrink-0">
              <div>MD {{ f.matchday }}</div>
              <div>{{ f.matchDate ?? getCalendarDateForWeek(store.seasonYear, f.week) }}</div>
            </div>
            <div class="flex-1 flex items-center justify-between gap-2 min-w-0">
              <button @click="handleClubClick(f.homeClubId)" class="truncate text-right flex-1 font-semibold text-white hover:text-emerald-300 cursor-pointer">
                {{ store.clubMap[f.homeClubId]?.shortName }}
              </button>
              <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-emerald-300 shrink-0">
                {{ f.played ? `${f.homeGoals} - ${f.awayGoals}` : 'vs' }}
              </span>
              <button @click="handleClubClick(f.awayClubId)" class="truncate text-left flex-1 font-semibold text-slate-300 hover:text-emerald-300 cursor-pointer">
                {{ store.clubMap[f.awayClubId]?.shortName }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.8: /competitions/europe/england (4 KASTA LIGA INGGRIS) ==================== -->
    <template v-else-if="viewMode === 'england'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <button
            @click="viewMode = 'europe'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Eropa
          </button>
          <span class="hidden sm:inline text-xs text-slate-400">
            Kompetisi → Eropa → <strong class="text-white">Inggris</strong>
          </span>
        </div>

        <h2 class="text-base font-bold text-white">Kompetisi Sepak Bola Inggris ({{ store.seasonLabel }})</h2>
      </div>

      <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left">
            <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
              <tr>
                <th class="py-3.5 px-5 font-medium">Kompetisi</th>
                <th class="py-3.5 px-4 font-medium">Status Kompetisi</th>
                <th class="py-3.5 px-4 font-medium">Peserta</th>
                <th class="py-3.5 px-4 font-medium">Format &amp; Aturan</th>
                <th class="py-3.5 px-4 font-medium">Musim</th>
                <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/70">
              <tr
                v-for="item in englishCompRows"
                :key="item.id"
                @click="openEnglishCompetition(item.id)"
                class="hover:bg-slate-800/40 transition cursor-pointer"
              >
                <td class="py-4 px-5">
                  <div class="flex items-center gap-3">
                    <span class="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center text-base">
                      {{ item.icon }}
                    </span>
                    <span class="font-bold text-sm text-white">{{ item.name }}</span>
                  </div>
                </td>
                <td class="py-4 px-4">
                  <span
                    :class="[
                      'px-2.5 py-0.5 rounded-full text-[10px] font-bold border',
                      item.status === 'Berjalan'
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : 'bg-slate-800 text-slate-300 border-slate-700',
                    ]"
                  >
                    {{ item.status }}
                  </span>
                </td>
                <td class="py-4 px-4 text-slate-300 font-medium">{{ item.participants }}</td>
                <td class="py-4 px-4 text-slate-300">{{ item.info }}</td>
                <td class="py-4 px-4 text-slate-400">{{ item.season }}</td>
                <td class="py-4 px-5 text-right">
                  <button
                    @click.stop="openEnglishCompetition(item.id)"
                    class="px-4 py-1.5 rounded-full border border-slate-600 hover:border-emerald-400 hover:text-emerald-300 text-xs font-semibold text-slate-200 transition cursor-pointer"
                  >
                    Lihat
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Piala Domestik Inggris -->
      <div class="pt-2 space-y-2.5">
        <h3 class="text-sm font-bold text-slate-200">Piala Domestik Inggris</h3>
        <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th class="py-3.5 px-5 font-medium">Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Kategori</th>
                  <th class="py-3.5 px-4 font-medium">Peserta</th>
                  <th class="py-3.5 px-4 font-medium">Format &amp; Jadwal</th>
                  <th class="py-3.5 px-4 font-medium">Status Kompetisi</th>
                  <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/70">
                <tr
                  v-for="cup in englishCupRows"
                  :key="cup.id"
                  @click="openEnglishCup(cup.id)"
                  class="hover:bg-slate-800/40 transition cursor-pointer"
                >
                  <td class="py-4 px-5">
                    <div class="flex items-center gap-3">
                      <span class="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center text-base">
                        {{ cup.icon }}
                      </span>
                      <span class="font-bold text-sm text-white">{{ cup.name }}</span>
                    </div>
                  </td>
                  <td class="py-4 px-4">
                    <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold border bg-amber-500/15 text-amber-300 border-amber-500/30">
                      {{ cup.category }}
                    </span>
                  </td>
                  <td class="py-4 px-4 text-slate-300 font-medium">{{ cup.participants }}</td>
                  <td class="py-4 px-4 text-slate-300">{{ cup.info }}</td>
                  <td class="py-4 px-4 text-emerald-300 font-medium">{{ cup.status }}</td>
                  <td class="py-4 px-5 text-right">
                    <button
                      @click.stop="openEnglishCup(cup.id)"
                      class="px-4 py-1.5 rounded-full border border-slate-600 hover:border-emerald-400 hover:text-emerald-300 text-xs font-semibold text-slate-200 transition cursor-pointer"
                    >
                      Lihat
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.95: DETAIL PIALA DOMESTIK INGGRIS ==================== -->
    <template v-else-if="viewMode === 'english_cup_detail'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <button
            @click="viewMode = 'england'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Liga Inggris
          </button>

          <button
            @click="englishCupSection = 'bracket'"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
              englishCupSection === 'bracket'
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
            ]"
          >
            Bracket Sistem Gugur
          </button>

          <button
            @click="englishCupSection = 'schedule'"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
              englishCupSection === 'schedule'
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
            ]"
          >
            Jadwal &amp; Hasil
          </button>

          <button
            @click="englishCupSection = 'player_stats'"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer inline-flex items-center gap-1.5',
              englishCupSection === 'player_stats'
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
            ]"
          >
            <BarChart3 class="w-3.5 h-3.5" /> Statistik Pemain
          </button>

          <button
            v-if="selectedEnglishCup !== 'en_community_shield'"
            @click="englishCupSection = 'awards'"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer inline-flex items-center gap-1.5',
              englishCupSection === 'awards'
                ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
            ]"
          >
            <Trophy class="w-3.5 h-3.5" /> Arsip Awarding
          </button>
        </div>

        <h2 class="text-sm font-bold text-white flex items-center gap-2">
          <span class="hidden md:inline text-xs font-normal text-slate-400">Kompetisi → Eropa → Inggris →</span>
          <span>{{ englishCupRows.find((c) => c.id === selectedEnglishCup)?.name }}</span>
        </h2>
      </div>

      <CompetitionPlayerStatsView
        v-if="englishCupSection === 'player_stats'"
        :competitionKey="(selectedEnglishCup as AwardCategoryKey)"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />

      <SeasonAwardsView
        v-else-if="englishCupSection === 'awards' && selectedEnglishCup !== 'en_community_shield'"
        :initialCompetition="(selectedEnglishCup as AwardCategoryKey)"
        :hideCompetitionTabs="true"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />

      <div v-else-if="englishCupSection === 'schedule'" class="space-y-3">
        <div class="flex gap-1.5">
          <button
            v-for="sf in ([{ id: 'all', l: 'Semua' }, { id: 'upcoming', l: 'Mendatang' }, { id: 'played', l: 'Hasil' }] as const)"
            :key="sf.id"
            @click="englishScheduleFilter = sf.id"
            :class="[
              'px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer',
              englishScheduleFilter === sf.id ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400',
            ]"
          >
            {{ sf.l }}
          </button>
        </div>
        <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
          <div class="overflow-x-auto max-h-[520px] overflow-y-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900/80 text-slate-400 border-b border-slate-800 sticky top-0">
                <tr>
                  <th class="py-2 px-3">Pekan</th>
                  <th class="py-2 px-3">Babak</th>
                  <th class="py-2 px-3 text-right">Kandang</th>
                  <th class="py-2 px-3 text-center">Skor</th>
                  <th class="py-2 px-3">Tandang</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr v-for="f in englishCupFixtures" :key="f.id" class="hover:bg-slate-800/40">
                  <td class="py-2 px-3 text-slate-400">Pekan {{ f.week }}</td>
                  <td class="py-2 px-3 text-slate-300">{{ f.roundName }}</td>
                  <td class="py-2 px-3 text-right font-semibold text-white">{{ store.clubMap[f.homeClubId]?.shortName ?? f.homeClubId }}</td>
                  <td class="py-2 px-3 text-center font-mono text-emerald-300">
                    <template v-if="f.played">
                      {{ f.homeGoals }} - {{ f.awayGoals }}
                      <span v-if="f.wentToPenalties" class="text-[10px] text-amber-300">({{ f.homePenalties }}-{{ f.awayPenalties }} P)</span>
                    </template>
                    <template v-else>vs</template>
                  </td>
                  <td class="py-2 px-3 font-semibold text-white">{{ store.clubMap[f.awayClubId]?.shortName ?? f.awayClubId }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Bracket Sistem Gugur -->
      <div v-else class="space-y-4">
        <div
          v-if="activeEnglishCupState.championClubId"
          class="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 flex items-center justify-between"
        >
          <div class="flex items-center gap-3">
            <Trophy class="w-6 h-6 text-amber-400" />
            <div>
              <div class="text-[11px] uppercase tracking-wider text-amber-300 font-bold">Juara {{ store.seasonLabel }}</div>
              <div class="text-base font-black text-white">{{ store.clubMap[activeEnglishCupState.championClubId]?.name }}</div>
            </div>
          </div>
          <div v-if="activeEnglishCupState.runnerUpClubId" class="text-xs text-slate-400">
            Runner-up: <strong class="text-slate-200">{{ store.clubMap[activeEnglishCupState.runnerUpClubId]?.name }}</strong>
          </div>
        </div>

        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="r in activeEnglishCupRounds"
            :key="r.key"
            @click="selectedEnglishCupRound = r.key"
            :class="[
              'px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
              selectedEnglishCupRound === r.key
                ? 'bg-sky-500/20 border-sky-500 text-sky-300'
                : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
            ]"
          >
            {{ r.label }}
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          <div
            v-for="tie in activeEnglishCupTies"
            :key="tie.id"
            class="bg-[#111927] border border-slate-800 rounded-xl p-3 text-xs space-y-1.5"
          >
            <div class="flex items-center justify-between text-[10px] text-slate-400">
              <span>{{ tie.roundLabel }}</span>
              <span>Pekan {{ tie.week }}</span>
            </div>
            <template v-if="tie.isBye">
              <div class="flex items-center justify-between text-emerald-300 font-semibold">
                <span @click="emit('viewClub', tie.homeClubId)" class="hover:underline cursor-pointer">
                  {{ store.clubMap[tie.homeClubId]?.name ?? tie.homeClubId }}
                </span>
                <span class="px-2 py-0.5 rounded bg-emerald-500/15 text-[10px]">BYE</span>
              </div>
            </template>
            <template v-else>
              <div class="flex items-center justify-between">
                <span
                  @click="emit('viewClub', tie.homeClubId)"
                  :class="['truncate cursor-pointer hover:underline', tie.winnerClubId === tie.homeClubId ? 'font-bold text-emerald-300' : 'text-slate-200']"
                >
                  {{ store.clubMap[tie.homeClubId]?.shortName ?? tie.homeClubId }} (H)
                </span>
                <span class="font-mono font-bold text-white">
                  {{ store.fixtures.find((f) => f.id === tie.fixtureId)?.played ? store.fixtures.find((f) => f.id === tie.fixtureId)?.homeGoals : '-' }}
                </span>
              </div>
              <div class="flex items-center justify-between">
                <span
                  @click="emit('viewClub', tie.awayClubId)"
                  :class="['truncate cursor-pointer hover:underline', tie.winnerClubId === tie.awayClubId ? 'font-bold text-emerald-300' : 'text-slate-200']"
                >
                  {{ store.clubMap[tie.awayClubId]?.shortName ?? tie.awayClubId }}
                </span>
                <span class="font-mono font-bold text-white">
                  {{ store.fixtures.find((f) => f.id === tie.fixtureId)?.played ? store.fixtures.find((f) => f.id === tie.fixtureId)?.awayGoals : '-' }}
                </span>
              </div>
              <div
                v-if="store.fixtures.find((f) => f.id === tie.fixtureId)?.wentToPenalties"
                class="text-[10px] text-amber-300 text-right"
              >
                Penalti: {{ store.fixtures.find((f) => f.id === tie.fixtureId)?.homePenalties }} - {{ store.fixtures.find((f) => f.id === tie.fixtureId)?.awayPenalties }}
              </div>
            </template>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.9: DETAIL KOMPETISI INGGRIS ==================== -->
    <template v-else-if="viewMode === 'english_detail'">
      <div
        v-if="isEnglishHomegrownLeague(selectedEnglishLeague)"
        class="px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-200 flex flex-wrap items-center justify-between gap-2"
      >
        <span class="font-semibold">Regulasi Skuad &amp; Homegrown:</span>
        <span v-if="selectedEnglishLeague === 'en_premier_league'">
          Maks 25 Skuad Utama • Maks 17 Non-Homegrown • Min 8 Slot Homegrown • U-21 Bebas Kuota (Daftar Terpisah)
        </span>
        <span v-else-if="isEflOrBelowLeague(selectedEnglishLeague)">
          Maks 25 Skuad Utama • Maks 17 Non-Homegrown • Min 8 Homegrown (Skuad) • Min 7 Homegrown di DSP Match • U-21 Pinjaman Memakan Kuota
        </span>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <button
            @click="viewMode = 'england'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Liga Inggris
          </button>

          <button
            @click="englishDetailSection = 'standings'"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
              englishDetailSection === 'standings'
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
            ]"
          >
            Klasemen &amp; Play-off
          </button>

          <button
            @click="englishDetailSection = 'schedule'"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
              englishDetailSection === 'schedule'
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
            ]"
          >
            Jadwal &amp; Hasil
          </button>

          <button
            @click="englishDetailSection = 'player_stats'"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer inline-flex items-center gap-1.5',
              englishDetailSection === 'player_stats'
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
            ]"
          >
            <BarChart3 class="w-3.5 h-3.5" /> Statistik Pemain
          </button>

          <button
            @click="englishDetailSection = 'awards'"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer inline-flex items-center gap-1.5',
              englishDetailSection === 'awards'
                ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
            ]"
          >
            <Trophy class="w-3.5 h-3.5" /> Arsip Awarding
          </button>
        </div>

        <h2 class="text-sm font-bold text-white flex items-center gap-2">
          <span class="hidden md:inline text-xs font-normal text-slate-400">Kompetisi → Eropa → Inggris →</span>
          <span>{{ englishCompRows.find((c) => c.id === selectedEnglishLeague)?.name }}</span>
        </h2>
      </div>

      <!-- Group Switcher for Tier 6 (National League North / South) -->
      <div
        v-if="selectedEnglishLeague === 'en_national_league_6' && (englishDetailSection === 'standings' || englishDetailSection === 'schedule')"
        class="flex flex-wrap items-center gap-2"
      >
        <button
          @click="selectedNl6Group = 'en_national_league_north'"
          :class="[
            'px-4 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
            selectedNl6Group === 'en_national_league_north'
              ? 'bg-sky-500/20 border-sky-500 text-sky-300'
              : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
          ]"
        >
          North (24)
        </button>
        <button
          @click="selectedNl6Group = 'en_national_league_south'"
          :class="[
            'px-4 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
            selectedNl6Group === 'en_national_league_south'
              ? 'bg-sky-500/20 border-sky-500 text-sky-300'
              : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
          ]"
        >
          South (24)
        </button>
      </div>

      <CompetitionPlayerStatsView
        v-if="englishDetailSection === 'player_stats'"
        :competitionKey="selectedEnglishLeague"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />

      <SeasonAwardsView
        v-else-if="englishDetailSection === 'awards'"
        :initialCompetition="selectedEnglishLeague"
        :hideCompetitionTabs="true"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />

      <div v-else-if="englishDetailSection === 'schedule'" class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex gap-1.5">
            <button
              v-for="sf in ([{ id: 'all', l: 'Semua' }, { id: 'upcoming', l: 'Mendatang' }, { id: 'played', l: 'Hasil' }] as const)"
              :key="sf.id"
              @click="englishScheduleFilter = sf.id"
              :class="[
                'px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer',
                englishScheduleFilter === sf.id ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400',
              ]"
            >
              {{ sf.l }}
            </button>
          </div>
          <select
            v-model="englishMatchdayFilter"
            class="bg-[#111927] border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-slate-200"
          >
            <option value="all">Semua Matchday ({{ englishMatchdayOptions.length }})</option>
            <option v-for="md in englishMatchdayOptions" :key="md" :value="md">Matchday {{ md }}</option>
          </select>
        </div>
        <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
          <div class="overflow-x-auto max-h-[520px] overflow-y-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900/80 text-slate-400 border-b border-slate-800 sticky top-0">
                <tr>
                  <th class="py-2 px-3">Tanggal</th>
                  <th class="py-2 px-3">Pekan</th>
                  <th class="py-2 px-3">Babak</th>
                  <th class="py-2 px-3 text-right">Kandang</th>
                  <th class="py-2 px-3 text-center">Skor</th>
                  <th class="py-2 px-3">Tandang</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr v-for="f in englishFixtures" :key="f.id" class="hover:bg-slate-800/40">
                  <td class="py-2 px-3 text-slate-400 font-mono text-[11px]">
                    {{ f.matchDate ?? getCalendarDateForWeek(store.seasonYear, f.week) }}
                    <span v-if="f.isMidweek" class="ml-1 text-[9px] px-1 py-0.2 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30">MW</span>
                  </td>
                  <td class="py-2 px-3 text-slate-400">Pekan {{ f.week }}</td>
                  <td class="py-2 px-3 text-slate-300">{{ f.roundName }}</td>
                  <td class="py-2 px-3 text-right font-semibold text-white">
                    <button @click="handleClubClick(f.homeClubId)" class="hover:text-emerald-400 cursor-pointer">
                      {{ store.clubMap[f.homeClubId]?.name }}
                    </button>
                  </td>
                  <td class="py-2 px-3 text-center font-mono font-bold text-emerald-300">
                    {{ f.played ? `${f.homeGoals} - ${f.awayGoals}` : 'vs' }}
                  </td>
                  <td class="py-2 px-3 font-semibold text-white">
                    <button @click="handleClubClick(f.awayClubId)" class="hover:text-emerald-400 cursor-pointer">
                      {{ store.clubMap[f.awayClubId]?.name }}
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div v-else class="space-y-4">
        <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900/80 text-slate-400 border-b border-slate-800">
                <tr>
                  <th class="py-2.5 px-3">#</th>
                  <th class="py-2.5 px-3">Klub</th>
                  <th class="py-2.5 px-2 text-center">M</th>
                  <th class="py-2.5 px-2 text-center">Mng</th>
                  <th class="py-2.5 px-2 text-center">S</th>
                  <th class="py-2.5 px-2 text-center">K</th>
                  <th class="py-2.5 px-2 text-center">GM</th>
                  <th class="py-2.5 px-2 text-center">GK</th>
                  <th class="py-2.5 px-2 text-center">SG</th>
                  <th class="py-2.5 px-3 text-right">Poin</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="(row, idx) in englishStandings"
                  :key="row.clubId"
                  :class="['hover:bg-slate-800/40', getEnglishZoneClass(idx), row.clubId === store.manager.clubId ? 'bg-emerald-500/10' : '']"
                >
                  <td class="py-2 px-3 font-bold text-slate-400">{{ idx + 1 }}</td>
                  <td class="py-2 px-3">
                    <button @click="handleClubClick(row.clubId)" class="flex items-center gap-2 text-left hover:text-emerald-400 cursor-pointer">
                      <ClubBadge :club="store.clubMap[row.clubId]" size="xs" />
                      <span class="font-semibold text-white">{{ store.clubMap[row.clubId]?.name }}</span>
                    </button>
                  </td>
                  <td class="py-2 px-2 text-center text-slate-300">{{ row.played }}</td>
                  <td class="py-2 px-2 text-center text-emerald-400">{{ row.won }}</td>
                  <td class="py-2 px-2 text-center text-slate-300">{{ row.drawn }}</td>
                  <td class="py-2 px-2 text-center text-rose-400">{{ row.lost }}</td>
                  <td class="py-2 px-2 text-center text-slate-300">{{ row.goalsFor }}</td>
                  <td class="py-2 px-2 text-center text-slate-300">{{ row.goalsAgainst }}</td>
                  <td class="py-2 px-2 text-center text-slate-200">{{ row.goalsFor - row.goalsAgainst }}</td>
                  <td class="py-2 px-3 text-right font-black text-white">{{ row.points }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- English Zone Legend -->
        <div class="flex flex-wrap gap-4 text-[11px] text-slate-400 px-1">
          <template v-if="selectedEnglishLeague === 'en_premier_league'">
            <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-amber-400"></span> Peringkat 1: Juara Premier League</span>
            <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-rose-500"></span> Peringkat 18–20: Degradasi ke EFL Championship</span>
          </template>
          <template v-else-if="selectedEnglishLeague === 'en_premier_league_2'">
            <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-emerald-600"></span> Peringkat 1: Juara Premier League 2</span>
          </template>
          <template v-else>
            <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-emerald-600"></span> Promosi Otomatis</span>
            <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-lime-400"></span> Play-off Promosi (2 Leg Semifinal + Final)</span>
            <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-rose-500"></span> Zona Degradasi Otomatis</span>
          </template>
        </div>

        <!-- EFL Play-off Bracket -->
        <div v-if="englishPlayoffMatches" class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-3 text-xs">
          <div class="font-bold text-emerald-400 uppercase tracking-wider">Play-off Promosi (1 Tiket Terakhir)</div>
          <div v-if="!englishPlayoffMatches.bracket.created" class="text-slate-400">
            Semifinal Play-off (2 Leg) &amp; Final akan dijadwalkan otomatis setelah seluruh 46 pekan fase reguler selesai.
          </div>
          <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div
              v-for="item in [
                { label: 'Semifinal 1 (Leg 1 & 2)', l1: englishPlayoffMatches.sf1L1, l2: englishPlayoffMatches.sf1L2 },
                { label: 'Semifinal 2 (Leg 1 & 2)', l1: englishPlayoffMatches.sf2L1, l2: englishPlayoffMatches.sf2L2 },
              ]"
              :key="item.label"
              class="p-3 rounded-lg bg-slate-900/70 border border-slate-800 space-y-1.5"
            >
              <div class="text-[10px] font-bold text-slate-400">{{ item.label }}</div>
              <div v-if="item.l1" class="flex justify-between text-white">
                <span class="truncate">{{ store.clubMap[item.l1.homeClubId]?.shortName }} vs {{ store.clubMap[item.l1.awayClubId]?.shortName }}</span>
                <span class="font-mono text-emerald-300">{{ item.l1.played ? `${item.l1.homeGoals}-${item.l1.awayGoals}` : `Pekan ${item.l1.week}` }}</span>
              </div>
              <div v-if="item.l2" class="flex justify-between text-white">
                <span class="truncate">{{ store.clubMap[item.l2.homeClubId]?.shortName }} vs {{ store.clubMap[item.l2.awayClubId]?.shortName }}</span>
                <span class="font-mono text-emerald-300">{{ item.l2.played ? `${item.l2.homeGoals}-${item.l2.awayGoals}` : `Pekan ${item.l2.week}` }}</span>
              </div>
            </div>
            <div class="p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/30 space-y-1.5">
              <div class="text-[10px] font-bold text-amber-300">Final Play-off Promosi</div>
              <div v-if="englishPlayoffMatches.final" class="flex justify-between font-bold text-white">
                <span>{{ store.clubMap[englishPlayoffMatches.final.homeClubId]?.shortName }} vs {{ store.clubMap[englishPlayoffMatches.final.awayClubId]?.shortName }}</span>
                <span class="font-mono text-emerald-300">
                  {{ englishPlayoffMatches.final.played ? `${englishPlayoffMatches.final.homeGoals}-${englishPlayoffMatches.final.awayGoals}` : `Pekan ${englishPlayoffMatches.final.week}` }}
                </span>
              </div>
              <div v-else class="text-slate-500">Menunggu hasil Semifinal 2 Leg...</div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.80: /competitions/south-america/argentina ==================== -->
    <template v-else-if="viewMode === 'argentina'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <button
            @click="viewMode = 'south_america'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Amerika Selatan
          </button>
          <span class="text-xs text-slate-400">Kompetisi → Amerika Selatan → <strong class="text-white">Argentina</strong></span>
        </div>
      </div>

      <div class="space-y-2.5">
        <div class="flex items-center gap-2">
          <CountryFlag country="Argentina" size="sm" />
          <h2 class="text-base font-bold text-white">Liga Argentina (2 Kasta Senior + Copa LPF Proyección)</h2>
        </div>
        <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th class="py-3.5 px-5 font-medium">Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Status</th>
                  <th class="py-3.5 px-4 font-medium">Peserta</th>
                  <th class="py-3.5 px-4 font-medium">Format &amp; Regulasi</th>
                  <th class="py-3.5 px-4 font-medium">Musim</th>
                  <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="item in argentinaLeagueRows"
                  :key="item.id"
                  @click="openArgentinaCompetition(item.id)"
                  class="hover:bg-slate-800/35 transition cursor-pointer"
                >
                  <td class="py-4 px-5">
                    <div class="flex items-center gap-3">
                      <span class="text-lg">{{ item.icon }}</span>
                      <span class="font-semibold text-white">{{ item.name }}</span>
                    </div>
                  </td>
                  <td class="py-4 px-4">
                    <span :class="['px-2.5 py-0.5 rounded-full text-[11px] font-semibold border', item.statusComp === 'Development' ? 'bg-sky-500/15 text-sky-300 border-sky-500/30' : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30']">
                      {{ item.statusComp }}
                    </span>
                  </td>
                  <td class="py-4 px-4 text-slate-300 font-medium">{{ item.participants }}</td>
                  <td class="py-4 px-4 text-slate-300">{{ item.info }}</td>
                  <td class="py-4 px-4 text-slate-400">{{ item.season }}</td>
                  <td class="py-4 px-5 text-right">
                    <button
                      @click.stop="openArgentinaCompetition(item.id)"
                      class="px-4 py-1.5 rounded-full border border-slate-600 hover:border-emerald-400 hover:text-emerald-300 text-xs font-semibold text-slate-200 transition cursor-pointer"
                    >
                      Lihat
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="pt-2 space-y-2.5">
        <h3 class="text-sm font-bold text-slate-200">Piala Domestik Argentina (4 Turnamen)</h3>
        <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th class="py-3.5 px-5 font-medium">Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Kategori</th>
                  <th class="py-3.5 px-4 font-medium">Peserta</th>
                  <th class="py-3.5 px-4 font-medium">Format</th>
                  <th class="py-3.5 px-4 font-medium">Status</th>
                  <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="cup in argentinaCupRows"
                  :key="cup.id"
                  @click="openArgentinaCup(cup.id)"
                  class="hover:bg-slate-800/35 transition cursor-pointer"
                >
                  <td class="py-4 px-5">
                    <div class="flex items-center gap-3">
                      <span class="text-lg">{{ cup.icon }}</span>
                      <span class="font-semibold text-white">{{ cup.name }}</span>
                    </div>
                  </td>
                  <td class="py-4 px-4">
                    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-amber-500/15 text-amber-300 border-amber-500/30">
                      {{ cup.category }}
                    </span>
                  </td>
                  <td class="py-4 px-4 text-slate-300 font-medium">{{ cup.participants }}</td>
                  <td class="py-4 px-4 text-slate-300">{{ cup.info }}</td>
                  <td class="py-4 px-4 text-emerald-300 font-semibold">{{ cup.status }}</td>
                  <td class="py-4 px-5 text-right">
                    <button
                      @click.stop="openArgentinaCup(cup.id)"
                      class="px-4 py-1.5 rounded-full border border-slate-600 hover:border-emerald-400 hover:text-emerald-300 text-xs font-semibold text-slate-200 transition cursor-pointer"
                    >
                      Lihat
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 2.81: /competitions/south-america/argentina/detail ==================== -->
    <template v-else-if="viewMode === 'argentina_detail'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <button
            @click="viewMode = 'argentina'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Argentina
          </button>
          <span class="text-xs text-slate-400">
            Argentina → <strong class="text-white">{{ argentinaLeagueRows.find((r) => r.id === selectedArgentinaLeague)?.name }}</strong>
          </span>
        </div>
        <div class="flex items-center gap-1.5 bg-[#111927] border border-slate-800 rounded-xl p-1">
          <button
            v-for="tab in ([
              { id: 'standings', label: 'Klasemen' },
              { id: 'schedule', label: 'Jadwal & Hasil' },
              { id: 'playoffs', label: 'Play-off / Bagan' },
              { id: 'player_stats', label: 'Statistik Pemain' },
              { id: 'awards', label: 'Arsip Awarding' },
            ] as const)"
            :key="tab.id"
            @click="argentinaDetailSection = tab.id"
            :class="[
              'px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer',
              argentinaDetailSection === tab.id ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800',
            ]"
          >
            {{ tab.label }}
          </button>
        </div>
      </div>

      <div v-if="selectedArgentinaLeague === 'ar_liga_profesional' && (argentinaDetailSection === 'standings' || argentinaDetailSection === 'schedule')" class="flex flex-wrap gap-1.5">
        <button
          v-for="sub in ([
            { id: 'apertura_a', label: 'Apertura Zona A' },
            { id: 'apertura_b', label: 'Apertura Zona B' },
            { id: 'clausura_a', label: 'Clausura Zona A' },
            { id: 'clausura_b', label: 'Clausura Zona B' },
            { id: 'tabla_anual', label: 'Tabla Anual' },
            { id: 'promedios', label: 'Promedios (3 Musim)' },
          ] as const)"
          :key="sub.id"
          @click="argentinaSubTab = sub.id"
          :class="['px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition', argentinaSubTab === sub.id ? 'bg-sky-500/20 text-sky-300 border-sky-500/40' : 'bg-[#111927] text-slate-400 border-slate-800 hover:text-slate-200']"
        >
          {{ sub.label }}
        </button>
      </div>

      <div v-else-if="selectedArgentinaLeague === 'ar_primera_nacional' && (argentinaDetailSection === 'standings' || argentinaDetailSection === 'schedule')" class="flex flex-wrap gap-1.5">
        <button
          v-for="sub in ([{ id: 'pn_a', label: 'Zona A (18 Klub)' }, { id: 'pn_b', label: 'Zona B (18 Klub)' }] as const)"
          :key="sub.id"
          @click="argentinaSubTab = sub.id"
          :class="['px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition', argentinaSubTab === sub.id ? 'bg-sky-500/20 text-sky-300 border-sky-500/40' : 'bg-[#111927] text-slate-400 border-slate-800 hover:text-slate-200']"
        >
          {{ sub.label }}
        </button>
      </div>

      <div v-else-if="selectedArgentinaLeague === 'ar_proyeccion' && (argentinaDetailSection === 'standings' || argentinaDetailSection === 'schedule')" class="flex flex-wrap gap-1.5">
        <button
          v-for="sub in ([{ id: 'proy_a', label: 'Zona A (15 Tim)' }, { id: 'proy_b', label: 'Zona B (15 Tim)' }] as const)"
          :key="sub.id"
          @click="argentinaSubTab = sub.id"
          :class="['px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition', argentinaSubTab === sub.id ? 'bg-sky-500/20 text-sky-300 border-sky-500/40' : 'bg-[#111927] text-slate-400 border-slate-800 hover:text-slate-200']"
        >
          {{ sub.label }}
        </button>
      </div>

      <!-- Standings -->
      <div v-if="argentinaDetailSection === 'standings'" class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        <table v-if="selectedArgentinaLeague === 'ar_liga_profesional' && argentinaSubTab === 'promedios'" class="w-full text-xs text-left">
          <thead class="bg-slate-900/60 text-slate-400 uppercase text-[10px] border-b border-slate-800">
            <tr>
              <th class="py-3 px-4">#</th>
              <th class="py-3 px-4">Klub</th>
              <th class="py-3 px-3 text-center">Main (3M)</th>
              <th class="py-3 px-3 text-center">Poin (3M)</th>
              <th class="py-3 px-4 text-right">Promedio</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/60">
            <tr
              v-for="(row, idx) in argentinaPromedios"
              :key="row.clubId"
              @click="emit('viewClub', row.clubId)"
              :class="[row.clubId === store.manager.clubId ? 'bg-emerald-500/10' : '', idx === argentinaPromedios.length - 1 ? 'border-l-4 border-l-rose-500' : '', 'hover:bg-slate-800/45 transition cursor-pointer']"
            >
              <td class="py-2.5 px-4 font-bold text-slate-400">{{ idx + 1 }}</td>
              <td class="py-2.5 px-4">
                <div class="flex items-center gap-2.5">
                  <ClubBadge :club="store.clubMap[row.clubId]" size="xs" />
                  <span class="font-semibold text-white">{{ store.clubMap[row.clubId]?.name }}</span>
                </div>
              </td>
              <td class="py-2.5 px-3 text-center text-slate-300">{{ row.totalPlayed }}</td>
              <td class="py-2.5 px-3 text-center text-slate-300">{{ row.totalPoints }}</td>
              <td class="py-2.5 px-4 text-right font-mono font-bold text-amber-300">{{ row.average.toFixed(3) }}</td>
            </tr>
          </tbody>
        </table>

        <table v-else class="w-full text-xs text-left">
          <thead class="bg-slate-900/60 text-slate-400 uppercase text-[10px] border-b border-slate-800">
            <tr>
              <th class="py-3 px-4">#</th>
              <th class="py-3 px-4">Klub</th>
              <th class="py-3 px-2.5 text-center">M</th>
              <th class="py-3 px-2.5 text-center">Mng</th>
              <th class="py-3 px-2.5 text-center">S</th>
              <th class="py-3 px-2.5 text-center">K</th>
              <th class="py-3 px-2.5 text-center">GM</th>
              <th class="py-3 px-2.5 text-center">GK</th>
              <th class="py-3 px-2.5 text-center">SG</th>
              <th class="py-3 px-4 text-right">Poin</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/60">
            <tr
              v-for="(row, idx) in (selectedArgentinaLeague === 'ar_liga_profesional' && argentinaSubTab === 'tabla_anual' ? argentinaTablaAnual : argentinaStandings)"
              :key="row.clubId"
              @click="emit('viewClub', row.clubId)"
              :class="[row.clubId === store.manager.clubId ? 'bg-emerald-500/10' : '', 'hover:bg-slate-800/45 transition cursor-pointer']"
            >
              <td class="py-2.5 px-4 font-bold text-slate-400">{{ idx + 1 }}</td>
              <td class="py-2.5 px-4">
                <div class="flex items-center gap-2.5">
                  <ClubBadge :club="store.clubMap[row.clubId]" size="xs" />
                  <span class="font-semibold text-white">{{ store.clubMap[row.clubId]?.name }}</span>
                </div>
              </td>
              <td class="py-2.5 px-2.5 text-center text-slate-300">{{ row.played }}</td>
              <td class="py-2.5 px-2.5 text-center text-emerald-400">{{ row.won }}</td>
              <td class="py-2.5 px-2.5 text-center text-slate-300">{{ row.drawn }}</td>
              <td class="py-2.5 px-2.5 text-center text-rose-400">{{ row.lost }}</td>
              <td class="py-2.5 px-2.5 text-center text-slate-300">{{ row.goalsFor }}</td>
              <td class="py-2.5 px-2.5 text-center text-slate-300">{{ row.goalsAgainst }}</td>
              <td class="py-2.5 px-2.5 text-center text-slate-300">{{ (row.goalsFor - row.goalsAgainst) >= 0 ? `+${row.goalsFor - row.goalsAgainst}` : row.goalsFor - row.goalsAgainst }}</td>
              <td class="py-2.5 px-4 text-right font-bold text-white">{{ row.points }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Schedule -->
      <div v-else-if="argentinaDetailSection === 'schedule'" class="space-y-2.5">
        <div class="flex items-center gap-2">
          <button
            v-for="fOpt in ([{ id: 'all', l: 'Semua' }, { id: 'upcoming', l: 'Belum Main' }, { id: 'played', l: 'Selesai' }] as const)"
            :key="fOpt.id"
            @click="argentinaScheduleFilter = fOpt.id"
            :class="['px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer', argentinaScheduleFilter === fOpt.id ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-300']"
          >
            {{ fOpt.l }}
          </button>
        </div>
        <div class="bg-[#111927] border border-slate-800 rounded-2xl divide-y divide-slate-800/60 max-h-[540px] overflow-y-auto">
          <div v-for="fx in argentinaFixtures.slice(0, 120)" :key="fx.id" class="px-4 py-2.5 flex items-center justify-between text-xs hover:bg-slate-800/30">
            <span class="text-slate-500 w-20">Pekan {{ fx.week }}</span>
            <button @click="emit('viewClub', fx.homeClubId)" class="flex-1 flex items-center justify-end gap-2 cursor-pointer hover:text-emerald-300 transition">
              <span class="font-semibold text-white">{{ store.clubMap[fx.homeClubId]?.shortName }}</span>
              <ClubBadge :club="store.clubMap[fx.homeClubId]" size="xs" />
            </button>
            <span class="mx-3 px-2.5 py-0.5 rounded bg-slate-900 font-mono font-bold text-emerald-300">
              {{ fx.played ? `${fx.homeGoals} - ${fx.awayGoals}` : 'vs' }}
            </span>
            <button @click="emit('viewClub', fx.awayClubId)" class="flex-1 flex items-center gap-2 cursor-pointer hover:text-emerald-300 transition text-left">
              <ClubBadge :club="store.clubMap[fx.awayClubId]" size="xs" />
              <span class="font-semibold text-white">{{ store.clubMap[fx.awayClubId]?.shortName }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Playoffs / Bracket -->
      <div v-else-if="argentinaDetailSection === 'playoffs'" class="bg-[#111927] border border-slate-800 rounded-2xl p-4 space-y-4 text-xs">
        <template v-if="selectedArgentinaLeague === 'ar_liga_profesional'">
          <div class="font-bold text-white">Play-off Torneo Apertura &amp; Clausura</div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="bg-slate-900/60 rounded-xl p-3 space-y-2 border border-slate-800">
              <div class="font-semibold text-emerald-300">Torneo Apertura</div>
              <div v-if="(store.argentinaPlayoffs?.aperturaPo.ties ?? []).length === 0" class="text-slate-400">Menunggu fase grup Apertura selesai (Top 8 tiap zona lolos).</div>
              <div v-for="t in (store.argentinaPlayoffs?.aperturaPo.ties ?? [])" :key="t.id" class="flex justify-between py-1 border-b border-slate-800/60">
                <span class="text-slate-400">{{ t.roundKey.toUpperCase() }}</span>
                <span class="text-white">
                  <button @click="emit('viewClub', t.homeClubId)" class="hover:text-emerald-300 cursor-pointer">{{ store.clubMap[t.homeClubId]?.shortName }}</button>
                  vs
                  <button @click="emit('viewClub', t.awayClubId)" class="hover:text-emerald-300 cursor-pointer">{{ store.clubMap[t.awayClubId]?.shortName }}</button>
                </span>
                <span class="text-emerald-300 font-semibold">{{ t.winnerClubId ? store.clubMap[t.winnerClubId]?.shortName : `Pekan ${t.week}` }}</span>
              </div>
            </div>
            <div class="bg-slate-900/60 rounded-xl p-3 space-y-2 border border-slate-800">
              <div class="font-semibold text-sky-300">Torneo Clausura</div>
              <div v-if="(store.argentinaPlayoffs?.clausuraPo.ties ?? []).length === 0" class="text-slate-400">Menunggu fase grup Clausura selesai (Top 8 tiap zona lolos).</div>
              <div v-for="t in (store.argentinaPlayoffs?.clausuraPo.ties ?? [])" :key="t.id" class="flex justify-between py-1 border-b border-slate-800/60">
                <span class="text-slate-400">{{ t.roundKey.toUpperCase() }}</span>
                <span class="text-white">
                  <button @click="emit('viewClub', t.homeClubId)" class="hover:text-sky-300 cursor-pointer">{{ store.clubMap[t.homeClubId]?.shortName }}</button>
                  vs
                  <button @click="emit('viewClub', t.awayClubId)" class="hover:text-sky-300 cursor-pointer">{{ store.clubMap[t.awayClubId]?.shortName }}</button>
                </span>
                <span class="text-sky-300 font-semibold">{{ t.winnerClubId ? store.clubMap[t.winnerClubId]?.shortName : `Pekan ${t.week}` }}</span>
              </div>
            </div>
          </div>
        </template>
        <template v-else-if="selectedArgentinaLeague === 'ar_primera_nacional'">
          <div class="font-bold text-white">Final Juara Zona &amp; Play-off Reducido</div>
          <div v-for="t in [...(store.argentinaPlayoffs?.pnFinal.ties ?? []), ...(store.argentinaPlayoffs?.pnReducido.ties ?? [])]" :key="t.id" class="flex justify-between py-1.5 border-b border-slate-800/60">
            <span class="text-slate-400">{{ t.roundLabel }}</span>
            <span class="text-white">
              <button @click="emit('viewClub', t.homeClubId)" class="hover:text-emerald-300 cursor-pointer">{{ store.clubMap[t.homeClubId]?.shortName }}</button>
              vs
              <button @click="emit('viewClub', t.awayClubId)" class="hover:text-emerald-300 cursor-pointer">{{ store.clubMap[t.awayClubId]?.shortName }}</button>
            </span>
            <span class="text-emerald-300 font-semibold">{{ t.winnerClubId ? store.clubMap[t.winnerClubId]?.shortName : `Pekan ${t.week}` }}</span>
          </div>
          <div v-if="(store.argentinaPlayoffs?.pnFinal.ties ?? []).length === 0" class="text-slate-400">Menunggu fase reguler Zona A &amp; Zona B selesai.</div>
        </template>
        <template v-else>
          <div class="font-bold text-white">Play-off Copa LPF Proyección Clausura</div>
          <div v-for="t in (store.argentinaProyeccion?.knockout.ties ?? [])" :key="t.id" class="flex justify-between py-1.5 border-b border-slate-800/60">
            <span class="text-slate-400">{{ t.roundLabel }}</span>
            <span class="text-white">
              <button @click="emit('viewClub', t.homeClubId)" class="hover:text-emerald-300 cursor-pointer">{{ store.clubMap[t.homeClubId]?.shortName }}</button>
              vs
              <button @click="emit('viewClub', t.awayClubId)" class="hover:text-emerald-300 cursor-pointer">{{ store.clubMap[t.awayClubId]?.shortName }}</button>
            </span>
            <span class="text-emerald-300 font-semibold">{{ t.winnerClubId ? store.clubMap[t.winnerClubId]?.shortName : `Pekan ${t.week}` }}</span>
          </div>
          <div v-if="(store.argentinaProyeccion?.knockout.ties ?? []).length === 0" class="text-slate-400">Menunggu fase grup Zona A &amp; Zona B selesai.</div>
        </template>
      </div>

      <CompetitionPlayerStatsView
        v-else-if="argentinaDetailSection === 'player_stats'"
        :competitionKey="selectedArgentinaLeague"
        :competitionLabel="argentinaLeagueRows.find((r) => r.id === selectedArgentinaLeague)?.name ?? 'Liga Argentina'"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <SeasonAwardsView
        v-else-if="argentinaDetailSection === 'awards'"
        :initialCompetition="selectedArgentinaLeague"
        :hideCompetitionTabs="true"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
    </template>

    <!-- ==================== VIEW 2.82: /competitions/south-america/argentina/cup ==================== -->
    <template v-else-if="viewMode === 'argentina_cup_detail'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <button
            @click="viewMode = 'argentina'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Argentina
          </button>
          <span class="text-xs text-slate-400">
            Argentina → <strong class="text-white">{{ argentinaCupRows.find((r) => r.id === selectedArgentinaCup)?.name }}</strong>
          </span>
        </div>
        <div class="flex items-center gap-1.5 bg-[#111927] border border-slate-800 rounded-xl p-1">
          <button
            v-for="tab in ([
              { id: 'bracket', label: 'Bagan Pertandingan' },
              { id: 'schedule', label: 'Jadwal & Hasil' },
              { id: 'player_stats', label: 'Statistik Pemain' },
              { id: 'awards', label: 'Arsip Awarding' },
            ] as const)"
            :key="tab.id"
            @click="argentinaCupSection = tab.id"
            :class="[
              'px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer',
              argentinaCupSection === tab.id ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800',
            ]"
          >
            {{ tab.label }}
          </button>
        </div>
      </div>

      <div v-if="argentinaCupSection === 'bracket'" class="bg-[#111927] border border-slate-800 rounded-2xl p-4 space-y-2 text-xs">
        <div v-if="argentinaCupTies.length === 0" class="text-slate-400">Menunggu peserta turnamen ditentukan.</div>
        <div v-for="t in argentinaCupTies" :key="t.id" class="flex items-center justify-between py-2 border-b border-slate-800/60">
          <span class="text-slate-400 w-44">{{ t.roundLabel }}</span>
          <button @click="emit('viewClub', t.homeClubId)" class="flex-1 flex items-center justify-end gap-2 cursor-pointer hover:text-emerald-300 transition">
            <span class="font-semibold text-white">{{ store.clubMap[t.homeClubId]?.shortName }}</span>
            <ClubBadge :club="store.clubMap[t.homeClubId]" size="xs" />
          </button>
          <span class="mx-3 px-2.5 py-0.5 rounded bg-slate-900 font-mono font-bold text-emerald-300">
            {{ t.winnerClubId ? `Menang: ${store.clubMap[t.winnerClubId]?.shortName}` : `Pekan ${t.week}` }}
          </span>
          <button @click="emit('viewClub', t.awayClubId)" class="flex-1 flex items-center gap-2 cursor-pointer hover:text-emerald-300 transition text-left">
            <ClubBadge :club="store.clubMap[t.awayClubId]" size="xs" />
            <span class="font-semibold text-white">{{ store.clubMap[t.awayClubId]?.shortName }}</span>
          </button>
        </div>
      </div>

      <div v-else-if="argentinaCupSection === 'schedule'" class="bg-[#111927] border border-slate-800 rounded-2xl divide-y divide-slate-800/60 max-h-[540px] overflow-y-auto text-xs">
        <div v-for="fx in argentinaCupFixtures" :key="fx.id" class="px-4 py-2.5 flex items-center justify-between hover:bg-slate-800/30">
          <span class="text-slate-400 w-44 truncate">{{ fx.roundName }}</span>
          <button @click="emit('viewClub', fx.homeClubId)" class="flex-1 flex items-center justify-end gap-2 cursor-pointer hover:text-emerald-300 transition">
            <span class="font-semibold text-white">{{ store.clubMap[fx.homeClubId]?.shortName }}</span>
            <ClubBadge :club="store.clubMap[fx.homeClubId]" size="xs" />
          </button>
          <span class="mx-3 px-2.5 py-0.5 rounded bg-slate-900 font-mono font-bold text-emerald-300">
            {{ fx.played ? `${fx.homeGoals} - ${fx.awayGoals}` : `Pekan ${fx.week}` }}
          </span>
          <button @click="emit('viewClub', fx.awayClubId)" class="flex-1 flex items-center gap-2 cursor-pointer hover:text-emerald-300 transition text-left">
            <ClubBadge :club="store.clubMap[fx.awayClubId]" size="xs" />
            <span class="font-semibold text-white">{{ store.clubMap[fx.awayClubId]?.shortName }}</span>
          </button>
        </div>
      </div>

      <CompetitionPlayerStatsView
        v-else-if="argentinaCupSection === 'player_stats'"
        :competitionKey="selectedArgentinaCup"
        :competitionLabel="argentinaCupRows.find((r) => r.id === selectedArgentinaCup)?.name ?? 'Piala Argentina'"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
      <SeasonAwardsView
        v-else-if="argentinaCupSection === 'awards'"
        :initialCompetition="selectedArgentinaCup"
        :hideCompetitionTabs="true"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />
    </template>

    <!-- ==================== VIEW 3: /competitions/asia/indonesia (DAFTAR KOMPETISI INDONESIA) ==================== -->
    <template v-else-if="viewMode === 'indonesia'">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <button
            @click="viewMode = 'asia'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Asia
          </button>
          <span class="hidden sm:inline text-xs text-slate-400">
            Kompetisi → Asia → <strong class="text-white">Indonesia</strong>
          </span>
        </div>

        <h2 class="text-base font-bold text-white">Kompetisi Sepak Bola Indonesia ({{ store.seasonLabel }})</h2>
      </div>

      <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left">
            <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
              <tr>
                <th class="py-3.5 px-5 font-medium">Kompetisi</th>
                <th class="py-3.5 px-4 font-medium">Status Kompetisi</th>
                <th class="py-3.5 px-4 font-medium">Peserta</th>
                <th class="py-3.5 px-4 font-medium">Keterangan</th>
                <th class="py-3.5 px-4 font-medium">Musim</th>
                <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/70">
              <tr
                v-for="item in indoLeagueRows"
                :key="item.id"
                @click="openIndoCompetition(item.id)"
                class="hover:bg-slate-800/40 transition cursor-pointer"
              >
                <td class="py-4 px-5">
                  <div class="flex items-center gap-3">
                    <span class="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center text-base">
                      {{ item.icon }}
                    </span>
                    <span class="font-bold text-sm text-white">{{ item.name }}</span>
                  </div>
                </td>
                <td class="py-4 px-4">
                  <span
                    :class="[
                      'px-2.5 py-0.5 rounded-full text-[11px] font-semibold border',
                      item.tier === 'Profesional'
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : item.tier === 'Development'
                          ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                          : 'bg-amber-500/15 text-amber-300 border-amber-500/30',
                    ]"
                  >
                    {{ item.tier }}
                  </span>
                </td>
                <td class="py-4 px-4 text-slate-300 font-medium">{{ item.participants }}</td>
                <td class="py-4 px-4 text-slate-300">{{ item.info }}</td>
                <td class="py-4 px-4 text-slate-400">{{ item.season }}</td>
                <td class="py-4 px-5 text-right">
                  <button
                    @click.stop="openIndoCompetition(item.id)"
                    class="px-4 py-1.5 rounded-full border border-slate-600 hover:border-emerald-400 hover:text-emerald-300 text-xs font-semibold text-slate-200 transition cursor-pointer"
                  >
                    Lihat
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Piala Domestik Indonesia -->
      <div class="pt-2 space-y-2.5">
        <h3 class="text-sm font-bold text-slate-200">Piala Domestik Indonesia</h3>
        <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="text-[11px] text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th class="py-3.5 px-5 font-medium">Kompetisi</th>
                  <th class="py-3.5 px-4 font-medium">Kategori</th>
                  <th class="py-3.5 px-4 font-medium">Peserta</th>
                  <th class="py-3.5 px-4 font-medium">Format &amp; Jadwal</th>
                  <th class="py-3.5 px-4 font-medium">Status Kompetisi</th>
                  <th class="py-3.5 px-5 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/70">
                <tr
                  v-for="cup in indoCupRows"
                  :key="cup.id"
                  @click="openIndoCompetition(cup.id)"
                  class="hover:bg-slate-800/40 transition cursor-pointer"
                >
                  <td class="py-4 px-5">
                    <div class="flex items-center gap-3">
                      <span class="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center text-base">
                        {{ cup.icon }}
                      </span>
                      <span class="font-bold text-sm text-white">{{ cup.name }}</span>
                    </div>
                  </td>
                  <td class="py-4 px-4">
                    <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold border bg-amber-500/15 text-amber-300 border-amber-500/30">
                      {{ cup.category }}
                    </span>
                  </td>
                  <td class="py-4 px-4 text-slate-300 font-medium">{{ cup.participants }}</td>
                  <td class="py-4 px-4 text-slate-300">{{ cup.info }}</td>
                  <td class="py-4 px-4 text-emerald-300 font-medium">{{ cup.status }}</td>
                  <td class="py-4 px-5 text-right">
                    <button
                      @click.stop="openIndoCompetition(cup.id)"
                      class="px-4 py-1.5 rounded-full border border-slate-600 hover:border-emerald-400 hover:text-emerald-300 text-xs font-semibold text-slate-200 transition cursor-pointer"
                    >
                      Lihat
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 4: DETAIL KOMPETISI INDONESIA ==================== -->
    <template v-else>
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <button
            @click="viewMode = 'indonesia'"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Kompetisi Indonesia
          </button>

          <button
            @click="detailSection = 'standings'"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
              detailSection === 'standings'
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
            ]"
          >
            {{ selectedIndoComp === 'ileague_cup' ? 'Grup & Bracket' : 'Klasemen & Play-off' }}
          </button>

          <button
            @click="detailSection = 'player_stats'"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer inline-flex items-center gap-1.5',
              detailSection === 'player_stats'
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
            ]"
          >
            <BarChart3 class="w-3.5 h-3.5" /> Statistik Pemain
          </button>

          <button
            @click="detailSection = 'awards'"
            :class="[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer inline-flex items-center gap-1.5',
              detailSection === 'awards'
                ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
            ]"
          >
            <Trophy class="w-3.5 h-3.5" /> Arsip Awarding
          </button>
        </div>

        <h2 class="text-sm font-bold text-white flex items-center gap-2">
          <span class="hidden md:inline text-xs font-normal text-slate-400">Kompetisi → Asia → Indonesia →</span>
          <span>{{ indoCompRows.find((c) => c.id === selectedIndoComp)?.name }}</span>
        </h2>
      </div>

      <CompetitionPlayerStatsView
        v-if="detailSection === 'player_stats'"
        :competitionKey="selectedIndoComp"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />

      <SeasonAwardsView
        v-else-if="detailSection === 'awards'"
        :initialCompetition="selectedIndoComp"
        :hideCompetitionTabs="true"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />

      <ILeagueCupView
        v-else-if="selectedIndoComp === 'ileague_cup'"
        @viewClub="(cid) => emit('viewClub', cid)"
        @viewPlayer="(pid) => emit('viewPlayer', pid)"
      />

      <template v-else>
        <div v-if="subTabsMap[selectedIndoComp].length > 1" class="flex flex-wrap gap-1.5">
          <button
            v-for="t in subTabsMap[selectedIndoComp]"
            :key="t.id"
            @click="activeSubComp = t.id"
            :class="[
              'px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
              activeSubComp === t.id
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
            ]"
          >
            {{ t.label }}
          </button>
        </div>

        <!-- Championship Play-off Promosi & Degradasi View -->
        <div v-if="activeSubComp === 'championship_playoff_promo'" class="space-y-4">
          <div v-if="!store.championshipPlayoffsCreated" class="bg-[#111927] border border-slate-800 rounded-2xl p-8 text-center text-xs text-slate-400">
            Babak Final & Play-off Championship (27 Laga Fase Reguler, Sep–Mei) akan dimulai setelah seluruh pertandingan Grup Barat & Timur rampung.
          </div>
          <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <!-- Final & 3rd Place -->
            <div class="bg-[#111927] border border-slate-800 rounded-2xl p-4 space-y-3">
              <h3 class="font-bold text-emerald-400 uppercase tracking-wider">Final &amp; Play-off Promosi (3 Tiket ke Super League)</h3>
              <div
                v-for="item in [
                  { label: 'Final Championship (Juara 1 Barat vs Juara 1 Timur — Keduanya Promosi)', fix: champPlayoffFixtures.final },
                  { label: 'Play-off Promosi / Juara 3 (Peringkat 2 Barat vs Peringkat 2 Timur — Pemenang Promosi)', fix: champPlayoffFixtures.third },
                ]"
                :key="item.label"
                class="p-3 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1.5"
              >
                <div class="text-[10px] font-semibold text-slate-400">{{ item.label }}</div>
                <div v-if="item.fix" class="flex items-center justify-between font-bold text-white">
                  <span class="truncate">{{ store.clubMap[item.fix.homeClubId]?.name }}</span>
                  <span class="px-2.5 py-0.5 rounded bg-slate-950 font-mono text-emerald-300">
                    {{ item.fix.played ? `${item.fix.homeGoals} - ${item.fix.awayGoals}` : `Pekan ${item.fix.week}` }}
                    <template v-if="item.fix.wentToPenalties"> ({{ item.fix.homePenalties }}-{{ item.fix.awayPenalties }}p)</template>
                  </span>
                  <span class="truncate text-right">{{ store.clubMap[item.fix.awayClubId]?.name }}</span>
                </div>
                <div v-else class="text-slate-500">Menunggu akhir fase grup...</div>
              </div>
            </div>

            <!-- Relegation Playoff & Auto Relegation -->
            <div class="bg-[#111927] border border-slate-800 rounded-2xl p-4 space-y-3">
              <h3 class="font-bold text-rose-400 uppercase tracking-wider">Degradasi ke Liga Nusantara (3 Klub)</h3>
              <div class="p-3 rounded-xl bg-slate-900/70 border border-amber-500/30 space-y-1.5">
                <div class="text-[10px] font-semibold text-amber-300">Play-off Degradasi (Peringkat 9 Barat vs Timur — Kalah Degradasi)</div>
                <div v-if="champPlayoffFixtures.releg" class="flex items-center justify-between font-bold text-white">
                  <span>{{ store.clubMap[champPlayoffFixtures.releg.homeClubId]?.name }}</span>
                  <span class="px-2.5 py-0.5 rounded bg-slate-950 font-mono text-amber-300">
                    {{ champPlayoffFixtures.releg.played ? `${champPlayoffFixtures.releg.homeGoals} - ${champPlayoffFixtures.releg.awayGoals}` : `Pekan ${champPlayoffFixtures.releg.week}` }}
                  </span>
                  <span>{{ store.clubMap[champPlayoffFixtures.releg.awayClubId]?.name }}</span>
                </div>
              </div>

              <div class="p-3 rounded-xl bg-rose-950/20 border border-rose-500/30 space-y-1">
                <div class="text-[10px] font-semibold text-rose-300">Degradasi Otomatis (Peringkat 10 Grup Barat & Timur)</div>
                <div v-for="rid in store.championshipPlayoff.relegatedClubIds" :key="rid" class="text-slate-200 font-semibold">
                  • {{ store.clubMap[rid]?.name }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- EPA One U20 Fase Gugur (8 Besar - Final) -->
        <div v-else-if="activeSubComp === 'id_epa_u20_ko'" class="space-y-4">
          <div v-if="!store.epaU20.knockoutCreated" class="bg-[#111927] border border-slate-800 rounded-2xl p-8 text-center text-xs text-slate-400">
            Babak Gugur (8 Besar → Semifinal → Final Netral) akan dijadwalkan otomatis setelah seluruh 32 laga fase grup selesai.
          </div>
          <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div
              v-for="tie in store.epaU20.ties"
              :key="tie.id"
              class="bg-[#111927] border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-2"
            >
              <div class="min-w-0 flex-1 space-y-1">
                <div class="text-[10px] font-bold text-sky-300">{{ tie.roundLabel }}</div>
                <div class="flex items-center justify-between gap-2">
                  <button @click="handleClubClick(tie.homeClubId)" class="font-semibold text-white hover:text-emerald-400 truncate cursor-pointer">
                    {{ store.clubMap[tie.homeClubId]?.name }} (N)
                  </button>
                  <span class="text-slate-400">vs</span>
                  <button @click="handleClubClick(tie.awayClubId)" class="font-semibold text-white hover:text-emerald-400 truncate cursor-pointer">
                    {{ store.clubMap[tie.awayClubId]?.name }}
                  </button>
                </div>
              </div>
              <div class="font-mono font-bold text-emerald-300 shrink-0">
                {{
                  store.fixtures.find((f) => f.id === tie.fixtureId)?.played
                    ? `${store.fixtures.find((f) => f.id === tie.fixtureId)?.homeGoals} - ${store.fixtures.find((f) => f.id === tie.fixtureId)?.awayGoals}`
                    : `Pekan ${tie.week}`
                }}
              </div>
            </div>
          </div>
        </div>

        <!-- Standings Table (Super League / Championship Groups / Liga Nusantara / EPA One U20) -->
        <div v-else class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden">
          <div v-if="rows.length === 0" class="p-8 text-center text-xs text-slate-400">
            Babak Play-off / 8 Besar belum dimulai. Selesaikan fase grup terlebih dahulu.
          </div>
          <div v-else class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th class="py-2.5 px-3 w-10">#</th>
                  <th class="py-2.5 px-3">Klub (Klik untuk lihat skuad)</th>
                  <th class="py-2.5 px-3 text-center">M</th>
                  <th class="py-2.5 px-3 text-center">Mng</th>
                  <th class="py-2.5 px-3 text-center">S</th>
                  <th class="py-2.5 px-3 text-center">K</th>
                  <th class="py-2.5 px-3 text-center">GM</th>
                  <th class="py-2.5 px-3 text-center">GK</th>
                  <th class="py-2.5 px-3 text-center">SG</th>
                  <th class="py-2.5 px-3 text-center">Form</th>
                  <th class="py-2.5 px-3 text-right">Poin</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="(row, idx) in rows"
                  :key="row.clubId"
                  :class="[
                    getZoneClass(idx, rows.length),
                    row.clubId === store.manager.clubId ? 'bg-emerald-500/15 text-emerald-200 font-semibold ring-1 ring-inset ring-emerald-500/40' : 'text-slate-200',
                  ]"
                >
                  <td class="py-2.5 px-3 font-bold">{{ idx + 1 }}</td>
                  <td class="py-2.5 px-3">
                    <button
                      @click="handleClubClick(row.clubId)"
                      :class="[
                        'flex items-center gap-2 text-left',
                        row.clubId !== store.manager.clubId ? 'hover:text-emerald-400 cursor-pointer transition' : 'cursor-default',
                      ]"
                    >
                      <ClubBadge :club="store.clubMap[row.clubId]" size="xs" />
                      <span class="truncate">{{ store.clubMap[row.clubId]?.name }}</span>
                    </button>
                  </td>
                  <td class="py-2.5 px-3 text-center">{{ row.played }}</td>
                  <td class="py-2.5 px-3 text-center">{{ row.won }}</td>
                  <td class="py-2.5 px-3 text-center">{{ row.drawn }}</td>
                  <td class="py-2.5 px-3 text-center">{{ row.lost }}</td>
                  <td class="py-2.5 px-3 text-center">{{ row.goalsFor }}</td>
                  <td class="py-2.5 px-3 text-center">{{ row.goalsAgainst }}</td>
                  <td class="py-2.5 px-3 text-center">{{ row.goalsFor - row.goalsAgainst }}</td>
                  <td class="py-2.5 px-3 text-center">
                    <div class="inline-flex items-center gap-0.5">
                      <span
                        v-for="(f, i) in row.form"
                        :key="i"
                        :class="[
                          'w-4 h-4 rounded text-[9px] font-bold flex items-center justify-center',
                          f === 'W' ? 'bg-emerald-500/20 text-emerald-400' : f === 'D' ? 'bg-slate-700 text-slate-300' : 'bg-rose-500/20 text-rose-400',
                        ]"
                      >
                        {{ f }}
                      </span>
                    </div>
                  </td>
                  <td class="py-2.5 px-3 text-right font-black text-white">{{ row.points }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Liga Nusantara Playoff Match Results & 6 Reserve Teams Info -->
        <div v-if="activeSubComp === 'nusantara_playoff'" class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div class="bg-[#111927] border border-slate-800 rounded-2xl p-4 space-y-2">
            <h3 class="font-bold text-emerald-400 uppercase tracking-wider">Jadwal Grup Mini 3 Juara Grup</h3>
            <div v-if="nusantaraPlayoffFixtures.length === 0" class="text-slate-500">Menunggu fase grup selesai.</div>
            <div v-for="fx in nusantaraPlayoffFixtures" :key="fx.id" class="flex items-center justify-between p-2 rounded-lg bg-slate-900/70 border border-slate-800">
              <span>{{ store.clubMap[fx.homeClubId]?.name }} vs {{ store.clubMap[fx.awayClubId]?.name }}</span>
              <span class="font-mono font-bold text-emerald-300">
                {{ fx.played ? `${fx.homeGoals} - ${fx.awayGoals}` : `Pekan ${fx.week}` }}
              </span>
            </div>
          </div>
          <div class="bg-[#111927] border border-slate-800 rounded-2xl p-4 space-y-2">
            <h3 class="font-bold text-amber-400 uppercase tracking-wider">Pool 6 Tim Cadangan (Pengganti 6 Tim Terdegradasi)</h3>
            <div class="flex flex-wrap gap-1.5">
              <span v-for="rc in store.reserveClubs" :key="rc.id" class="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-200">
                {{ rc.name }}
              </span>
            </div>
          </div>
        </div>

        <div v-if="activeSubComp === 'championship_barat' || activeSubComp === 'championship_timur'" class="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 px-1">
          <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-emerald-600"></span> Peringkat 1: Otomatis Promosi &amp; Final Juara</span>
          <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-lime-400"></span> Peringkat 2: Play-off Promosi (Juara 3)</span>
          <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-amber-500"></span> Peringkat 9: Play-off Degradasi</span>
          <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-rose-500"></span> Peringkat 10: Degradasi Otomatis</span>
        </div>
        <div v-else class="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 px-1">
          <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-amber-400"></span> Juara / Play-off Degradasi (Peringkat 9)</span>
          <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-emerald-500"></span> Zona Promosi / Play-off Promosi</span>
          <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-rose-500"></span> Zona Degradasi</span>
        </div>
      </template>
    </template>
  </div>
</template>
