<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { POSITIONS } from '../data/positions'
import { useGameStore } from '../stores/gameStore'
import {
  getClubRegulationSummary,
  getEnglishSquadRegistrationStats,
  getForeignPlayerRules,
  getSpanishSquadStats,
  isEflOrBelowLeague,
  isEnglishHomegrownLeague,
  isEuOrExemptPlayer,
  isForeignPlayer,
  isHomegrownEnglandWales,
  getItalianSquadSummary,
  getGermanSquadSummary,
  isGermanLeague,
  isFrenchNonEuLeague,
  getFrenchLeagueRules,
  isNonEuFrance,
  isItalyLeague,
  isNonEuItaly,
  isNonEuSpain,
  isSpanishNonEuLeague,
  isU21ExemptFromEnglishQuota,
  isU22ExemptItaly,
  validateEnglishMatchdaySquad,
} from '../utils/leagueRegulations'
import type {
  DefensiveLine,
  Player,
  PositionCode,
  SetPieceTakers,
  TacticalFormation,
  TacticalMentality,
  TacticalStyle,
  TacticalTempo,
} from '../types/game'
import {
  formatCompactCurrency,
  formatMoney,
  getAttrColorClass,
  getClubStatusBadgeLabel,
  getLeagueLabel,
  getPositionBadgeClass,
  getRatingColorClass,
} from '../utils/formatters'
import { INTERNATIONAL_BREAK_WEEKS } from '../utils/scheduleEngine'
import { FORMATION_POSITION_SLOTS } from '../utils/squadGenerator'
import ClubBadge from './ClubBadge.vue'
import CountryFlag from './CountryFlag.vue'
import ClubHistoryPanel from './ClubHistoryPanel.vue'
import ClubTrophiesPanel from './ClubTrophiesPanel.vue'
import ClubTransfersPanel from './ClubTransfersPanel.vue'
import {
  ChevronLeft,
  ChevronUp,
  ChevronDown,
  Users,
  AlertTriangle,
  Sparkles,
  Shield,
  Calendar,
  Trophy,
  Briefcase,
  CheckCircle2,
  X,
  ArrowRightLeft,
} from 'lucide-vue-next'

const emit = defineEmits<{
  (e: 'back'): void
  (e: 'viewPlayer', playerId: string): void
  (e: 'viewClub', clubId: string): void
  (e: 'advance'): void
}>()

const store = useGameStore()

const activeTab = ref<0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13>(0)
const tabNames = ['Skuad Utama', 'Taktik', 'Jadwal Pertandingan', 'Info', 'Staf', 'Trofi Klub', 'Akademi']

const club = computed(() => store.userClub)
const hasU21Team = computed(() => Boolean(club.value && store.hasU21TeamForClub(club.value.id)))
const hasU20Team = computed(() => Boolean(club.value && store.hasU20TeamForClub(club.value.id)))
const hasU19Team = computed(() => Boolean(club.value && store.hasU19TeamForClub(club.value.id)))
const hasU18Team = computed(() => Boolean(club.value && store.hasU18TeamForClub(club.value.id)))
const hasBTeam = computed(() => Boolean(club.value && store.hasBTeamForClub(club.value.id)))
const hasO21Team = computed(() => Boolean(club.value?.hasO21Team && club.value?.o21TeamId))
const userO21Players = computed(() => {
  const o21Id = club.value?.o21TeamId
  if (!o21Id) return []
  return store.players.filter((p) => p.clubId === o21Id).sort((a, b) => b.overall - a.overall)
})
const developmentSquadMeta = computed(() => store.getClubDevelopmentSquadMeta(club.value))
const activeTabTitle = computed(() => (activeTab.value === 7 ? 'Skuad U21' : activeTab.value === 8 ? 'Skuad U20' : activeTab.value === 11 ? 'Skuad U19' : activeTab.value === 13 ? 'Skuad O21' : activeTab.value === 9 ? 'Skuad U18' : activeTab.value === 10 ? 'Skuad Reserve' : activeTab.value === 12 ? 'Transfer' : tabNames[activeTab.value]))
const squadCap = computed(() => store.userSquadCap)
const regSummary = computed(() => getClubRegulationSummary(club.value?.league, store.userSquad))
const showCupForeignPanel = computed(
  () =>
    (club.value?.league === 'super_league' || club.value?.league === 'championship') &&
    store.userSquad.some((p) => p.nationality !== 'Indonesia')
)
const foreignSquadPlayers = computed(() =>
  store.userSquad.filter((p) => p.nationality !== 'Indonesia').sort((a, b) => b.overall - a.overall)
)
const registeredCupForeignIds = computed(() => {
  const activeIds = new Set(store.userSquad.map((p) => p.id))
  return (club.value?.registeredCupForeignPlayerIds ?? []).filter((id) => activeIds.has(id))
})

function handleToggleCupForeign(playerId: string) {
  const res = store.toggleCupForeignPlayer(playerId)
  showToast(res.message)
}

function handleLockCupForeign() {
  const res = store.lockCupForeignRegistration()
  showToast(res.message)
}
const starters = computed<(Player | undefined)[]>(() => {
  const raw = store.userSquad.filter((p) => p.isStarter)
  const slots = FORMATION_POSITION_SLOTS[selectedFormation.value] ?? FORMATION_POSITION_SLOTS['4-2-3-1']
  const used = new Set<string>()
  const arranged: (Player | undefined)[] = new Array(11).fill(undefined)

  // Slot 0 is strictly GK
  const gk = raw.find((p) => p.position === 'GK')
  if (gk) {
    arranged[0] = gk
    used.add(gk.id)
  }

  // Match outfield starters to exact/secondary formation slots first
  const outfieldRaw = raw.filter((p) => !used.has(p.id))
  for (let i = 1; i < 11; i++) {
    const targetPos = slots[i]!
    const exact = outfieldRaw.find((p) => !used.has(p.id) && p.position === targetPos)
    if (exact) {
      arranged[i] = exact
      used.add(exact.id)
    }
  }
  for (let i = 1; i < 11; i++) {
    if (arranged[i]) continue
    const targetPos = slots[i]!
    const alt = outfieldRaw.find((p) => !used.has(p.id) && p.secondaryPositions.includes(targetPos))
    if (alt) {
      arranged[i] = alt
      used.add(alt.id)
    }
  }
  for (let i = 1; i < 11; i++) {
    if (arranged[i]) continue
    const rem = outfieldRaw.find((p) => !used.has(p.id))
    if (rem) {
      arranged[i] = rem
      used.add(rem.id)
    }
  }

  return arranged
})
const hasHealthyGk = computed(() =>
  store.userSquad.some((p) => p.position === 'GK' && !p.injury && p.injuredWeeks === 0)
)
const benchPlayers = computed(() => {
  const maxBench = Math.max(7, getForeignPlayerRules(club.value?.league).matchdaySquadSize - 11)
  return store.userSquad.filter((p) => p.isBench).slice(0, maxBench)
})
const editingNumberPlayerId = ref<string | null>(null)
const editingNumberVal = ref<number>(1)
function startEditNumber(p: Player) {
  editingNumberPlayerId.value = p.id
  editingNumberVal.value = p.squadNumber
}
function saveEditNumber(playerId: string) {
  const res = store.updatePlayerSquadNumber(playerId, Number(editingNumberVal.value))
  if (res.message) showToast(res.message)
  if (res.ok) editingNumberPlayerId.value = null
}

const toastMsg = ref<string | null>(null)
function showToast(msg: string) {
  toastMsg.value = msg
  setTimeout(() => (toastMsg.value = null), 3000)
}

// ==========================================
// TAB 1: SKUAD UTAMA STATE
// ==========================================
const lineFilter = ref<'ALL' | 'GK' | 'DEF' | 'MID' | 'FWD'>('ALL')
const viewMode = ref<'summary' | 'contract' | 'stats'>('summary')
const sortBy = ref<'xi' | 'number' | 'overall' | 'stamina' | 'value' | 'age_asc' | 'age_desc'>('xi')

function getDisplayAge(p: Player): number {
  const birthYear = p.birthDate ? Number(p.birthDate.split('/').pop()) : NaN
  if (!Number.isNaN(birthYear) && birthYear > 1950) {
    return Math.max(15, store.seasonYear - birthYear)
  }
  return p.age
}

function toggleAgeSort() {
  sortBy.value = sortBy.value === 'age_asc' ? 'age_desc' : 'age_asc'
}

const POSITION_SORT_ORDER: Record<PositionCode, number> = {
  GK: 0,
  LB: 1,
  CB: 2,
  RB: 3,
  DM: 4,
  CM: 5,
  AM: 6,
  WM: 7,
  LW: 8,
  RW: 9,
  ST: 10,
}

const filteredSquad = computed(() => {
  const list = store.userSquad.filter((p) => {
    if (lineFilter.value === 'ALL') return true
    return POSITIONS[p.position].category === lineFilter.value
  })
  return [...list].sort((a, b) => {
    if (sortBy.value === 'number') return a.squadNumber - b.squadNumber
    if (sortBy.value === 'overall') return b.overall - a.overall
    if (sortBy.value === 'stamina') return b.stamina - a.stamina
    if (sortBy.value === 'value') return b.marketValueIdr - a.marketValueIdr
    if (sortBy.value === 'age_asc') return getDisplayAge(a) - getDisplayAge(b)
    if (sortBy.value === 'age_desc') return getDisplayAge(b) - getDisplayAge(a)

    // 'xi': Tier 1 = XI (0) -> Bench (1) -> Rest (2); Tier 2 = Position back-to-front; Tier 3 = OVR/Number
    const gA = a.isStarter ? 0 : a.isBench ? 1 : 2
    const gB = b.isStarter ? 0 : b.isBench ? 1 : 2
    if (gA !== gB) return gA - gB
    const posDiff = POSITION_SORT_ORDER[a.position] - POSITION_SORT_ORDER[b.position]
    if (posDiff !== 0) return posDiff
    if (b.overall !== a.overall) return b.overall - a.overall
    return a.squadNumber - b.squadNumber
  })
})

function handlePromoteAcademyById(playerId: string) {
  const res = store.promoteAcademyPlayerById(playerId)
  showToast(res.message)
}

function handleMoveAcademyToDevelopmentSquad(playerId: string) {
  const res = store.moveAcademyPlayerToDevelopmentSquad(playerId)
  showToast(res.message)
}

function handleToggleStarter(p: Player) {
  const res = store.toggleStarter(p.id)
  if (!res.ok && res.message) showToast(res.message)
}

function handleToggleBench(p: Player) {
  const res = store.toggleBench(p.id)
  if (!res.ok && res.message) showToast(res.message)
}

// ==========================================
// TAB 2: TAKTIK STATE
// ==========================================
const formations: TacticalFormation[] = ['4-3-3', '4-2-3-1', '4-4-2', '3-5-2', '5-3-2', '4-1-4-1']
const mentalities: { id: TacticalMentality; label: string }[] = [
  { id: 'Defensive', label: 'Bertahan' },
  { id: 'Balanced', label: 'Seimbang' },
  { id: 'Attacking', label: 'Menyerang' },
  { id: 'Gegenpress', label: 'Gegenpress' },
]
const styles: TacticalStyle[] = ['Penguasaan Bola', 'Serangan Balik', 'Gegenpress', 'Direct']
const tempos: TacticalTempo[] = ['Lambat', 'Normal', 'Cepat']
const defLines: DefensiveLine[] = ['Rendah', 'Sedang', 'Tinggi']

const selectedFormation = ref<TacticalFormation>(club.value?.formation ?? '4-2-3-1')
const selectedMentality = ref<TacticalMentality>(club.value?.mentality ?? 'Balanced')
const selectedStyle = ref<TacticalStyle>(club.value?.tacticalStyle ?? 'Penguasaan Bola')
const selectedTempo = ref<TacticalTempo>(club.value?.tacticalTempo ?? 'Normal')
const selectedDefLine = ref<DefensiveLine>(club.value?.defensiveLine ?? 'Sedang')

const swapSourceId = ref<string | null>(null)
const showSetPieceModal = ref(false)
const setPieceDraft = ref<SetPieceTakers>({ ...store.setPieces })

// Formation slot coordinates on pitch (11 slots: GK + 10 outfield)
const FORMATION_SLOTS: Record<TacticalFormation, { x: number; y: number; label: string }[]> = {
  '4-3-3': [
    { x: 50, y: 90, label: 'GK' },
    { x: 16, y: 72, label: 'LB' },
    { x: 38, y: 74, label: 'CB' },
    { x: 62, y: 74, label: 'CB' },
    { x: 84, y: 72, label: 'RB' },
    { x: 30, y: 50, label: 'CM' },
    { x: 50, y: 54, label: 'DM' },
    { x: 70, y: 50, label: 'CM' },
    { x: 20, y: 24, label: 'LW' },
    { x: 50, y: 16, label: 'ST' },
    { x: 80, y: 24, label: 'RW' },
  ],
  '4-2-3-1': [
    { x: 50, y: 90, label: 'GK' },
    { x: 16, y: 72, label: 'LB' },
    { x: 38, y: 74, label: 'CB' },
    { x: 62, y: 74, label: 'CB' },
    { x: 84, y: 72, label: 'RB' },
    { x: 38, y: 56, label: 'DM' },
    { x: 62, y: 56, label: 'DM' },
    { x: 20, y: 34, label: 'LW' },
    { x: 50, y: 34, label: 'AM' },
    { x: 80, y: 34, label: 'RW' },
    { x: 50, y: 15, label: 'ST' },
  ],
  '4-4-2': [
    { x: 50, y: 90, label: 'GK' },
    { x: 16, y: 72, label: 'LB' },
    { x: 38, y: 74, label: 'CB' },
    { x: 62, y: 74, label: 'CB' },
    { x: 84, y: 72, label: 'RB' },
    { x: 16, y: 46, label: 'LM' },
    { x: 38, y: 48, label: 'CM' },
    { x: 62, y: 48, label: 'CM' },
    { x: 84, y: 46, label: 'RM' },
    { x: 37, y: 18, label: 'ST' },
    { x: 63, y: 18, label: 'ST' },
  ],
  '3-5-2': [
    { x: 50, y: 90, label: 'GK' },
    { x: 26, y: 74, label: 'CB' },
    { x: 50, y: 74, label: 'CB' },
    { x: 74, y: 74, label: 'CB' },
    { x: 14, y: 48, label: 'WB' },
    { x: 36, y: 52, label: 'CM' },
    { x: 50, y: 38, label: 'AM' },
    { x: 64, y: 52, label: 'CM' },
    { x: 86, y: 48, label: 'WB' },
    { x: 37, y: 17, label: 'ST' },
    { x: 63, y: 17, label: 'ST' },
  ],
  '5-3-2': [
    { x: 50, y: 90, label: 'GK' },
    { x: 14, y: 70, label: 'LB' },
    { x: 32, y: 75, label: 'CB' },
    { x: 50, y: 75, label: 'CB' },
    { x: 68, y: 75, label: 'CB' },
    { x: 86, y: 70, label: 'RB' },
    { x: 32, y: 48, label: 'CM' },
    { x: 50, y: 52, label: 'CM' },
    { x: 68, y: 48, label: 'CM' },
    { x: 37, y: 18, label: 'ST' },
    { x: 63, y: 18, label: 'ST' },
  ],
  '4-1-4-1': [
    { x: 50, y: 90, label: 'GK' },
    { x: 16, y: 72, label: 'LB' },
    { x: 38, y: 74, label: 'CB' },
    { x: 62, y: 74, label: 'CB' },
    { x: 84, y: 72, label: 'RB' },
    { x: 50, y: 58, label: 'DM' },
    { x: 16, y: 38, label: 'WM' },
    { x: 38, y: 40, label: 'CM' },
    { x: 62, y: 40, label: 'CM' },
    { x: 84, y: 38, label: 'WM' },
    { x: 50, y: 15, label: 'ST' },
  ],
}

function handlePitchSwapClick(playerId: string) {
  if (!swapSourceId.value) {
    swapSourceId.value = playerId
    return
  }
  if (swapSourceId.value === playerId) {
    swapSourceId.value = null
    return
  }
  const p1 = store.players.find((p) => p.id === swapSourceId.value)
  const p2 = store.players.find((p) => p.id === playerId)
  if (p1 && p2) {
    // Prevent swapping the sole GK starter with an outfield player
    const involvesStarter = p1.isStarter || p2.isStarter
    const oneIsGk = (p1.position === 'GK') !== (p2.position === 'GK')
    if (involvesStarter && oneIsGk && hasHealthyGk.value) {
      showToast('Starting XI wajib memiliki tepat 1 Kiper (GK)! Tukar GK hanya dengan GK lain.')
      swapSourceId.value = null
      return
    }
    if ((p1.isOnInternationalDuty || p2.isOnInternationalDuty) && involvesStarter) {
      showToast('Pemain yang sedang Tugas Internasional tidak dapat dimasukkan ke Starting XI.')
      swapSourceId.value = null
      return
    }
    if ((p1.injury || p1.injuredWeeks > 0 || p2.injury || p2.injuredWeeks > 0) && involvesStarter) {
      showToast('Pemain yang sedang cedera/sakit tidak dapat dimasukkan ke Starting XI.')
      swapSourceId.value = null
      return
    }

    const p1S = p1.isStarter
    const p1B = Boolean(p1.isBench)
    p1.isStarter = p2.isStarter
    p1.isBench = Boolean(p2.isBench)
    p2.isStarter = p1S
    p2.isBench = p1B
    store.saveGame()
    showToast(`Menukar posisi ${p1.name} ↔ ${p2.name}`)
  }
  swapSourceId.value = null
}

function handleFormationChange() {
  store.setClubTactics(selectedFormation.value, selectedMentality.value, {
    tacticalStyle: selectedStyle.value,
    tacticalTempo: selectedTempo.value,
    defensiveLine: selectedDefLine.value,
  })
  store.autoPickBestXI(selectedFormation.value)
  showToast(`Formasi diubah ke ${selectedFormation.value} & Starting XI disesuaikan otomatis!`)
}

function saveTactics() {
  store.setClubTactics(selectedFormation.value, selectedMentality.value, {
    tacticalStyle: selectedStyle.value,
    tacticalTempo: selectedTempo.value,
    defensiveLine: selectedDefLine.value,
  })
  showToast('Taktik & instruksi tim berhasil disimpan!')
}

function saveSetPieces() {
  store.setSetPieceTakers(setPieceDraft.value)
  showSetPieceModal.value = false
  showToast('Eksekutor bola mati & kapten diperbarui!')
}

// ==========================================
// TAB 3: JADWAL PERTANDINGAN STATE
// ==========================================
type ScheduleFilter = 'all' | 'league' | 'upcoming' | 'played' | CompetitionFilter
type CompetitionFilter = 'ileague_cup' | 'en_fa_cup' | 'en_carabao_cup' | 'en_community_shield' | 'jp_jleague_cup' | 'jp_emperors_cup' | 'es_copa_del_rey' | 'es_supercopa' | 'br_copa_do_brasil' | 'br_supercopa' | 'it_coppa_italia' | 'it_supercoppa'
const scheduleFilter = ref<ScheduleFilter>('all')

interface ScheduleRow {
  id: string
  week: number
  date: string
  isBreak: boolean
  breakLabel?: string
  competitionName: string
  isCup: boolean
  competitionId: string
  isLeague: boolean
  opponentId?: string
  isHome?: boolean
  played: boolean
  homeGoals?: number
  awayGoals?: number
  outcome?: 'W' | 'D' | 'L'
}

const scheduleRows = computed<ScheduleRow[]>(() => {
  const cid = store.manager.clubId
  const userFixtures = store.fixtures.filter((f) => f.homeClubId === cid || f.awayClubId === cid)

  const calcDate = (week: number) => {
    const d = new Date(`${store.seasonYear}-08-01`)
    d.setDate(d.getDate() + (week - 1) * 7)
    return d.toISOString().slice(0, 10)
  }

  const rows: ScheduleRow[] = []

  // Add International Break markers ONLY for Profesional clubs
  if (club.value?.clubStatus === 'Profesional') {
    for (const [wkStr, brk] of Object.entries(INTERNATIONAL_BREAK_WEEKS)) {
      const wk = Number(wkStr)
      rows.push({
        id: `brk_${wk}`,
        week: wk,
        date: calcDate(wk),
        isBreak: true,
        breakLabel: brk.label,
        competitionName: 'FIFA Matchday',
        isCup: false,
        competitionId: 'international_break',
        isLeague: false,
        played: wk < store.currentWeek,
      })
    }
  }

  for (const f of userFixtures) {
    const isHome = f.homeClubId === cid
    const oppId = isHome ? f.awayClubId : f.homeClubId
    let outcome: 'W' | 'D' | 'L' | undefined
    if (f.played && f.homeGoals !== undefined && f.awayGoals !== undefined) {
      const myG = isHome ? f.homeGoals : f.awayGoals
      const oppG = isHome ? f.awayGoals : f.homeGoals
      outcome = myG > oppG ? 'W' : myG < oppG ? 'L' : 'D'
    }
    rows.push({
      id: f.id,
      week: f.week,
      date: store.getFixtureExactDate(f),
      isBreak: false,
      competitionName: f.roundName,
      isCup: ['ileague_cup', 'en_fa_cup', 'en_carabao_cup', 'en_community_shield', 'jp_jleague_cup', 'jp_emperors_cup'].includes(f.competition),
      competitionId: f.competition,
      isLeague: !['ileague_cup', 'en_fa_cup', 'en_carabao_cup', 'en_community_shield', 'jp_jleague_cup', 'jp_emperors_cup'].includes(f.competition),
      opponentId: oppId,
      isHome,
      played: f.played,
      homeGoals: f.homeGoals,
      awayGoals: f.awayGoals,
      outcome,
    })
  }

  rows.sort((a, b) => a.date.localeCompare(b.date) || a.week - b.week || (a.isCup ? -1 : 1))

  return rows.filter((r) => {
    if (scheduleFilter.value === 'league') return !r.isBreak && r.isLeague
    if (scheduleFilter.value === 'upcoming') return !r.played
    if (scheduleFilter.value === 'played') return r.played && !r.isBreak
    if (scheduleFilter.value !== 'all') return !r.isBreak && r.competitionId === scheduleFilter.value
    return true
  })
})

const activeCupFilters = computed<Array<{ id: CompetitionFilter; l: string }>>(() => {
  const cupIds = new Set(
    store.fixtures
      .filter((f) => f.homeClubId === store.manager.clubId || f.awayClubId === store.manager.clubId)
      .map((f) => f.competition)
  )
  const labels: Record<CompetitionFilter, string> = {
    ileague_cup: 'I.League Cup',
    en_fa_cup: 'FA Cup',
    en_carabao_cup: 'Carabao Cup',
    en_community_shield: 'Community Shield',
    jp_jleague_cup: 'J.League Cup',
    jp_emperors_cup: "Emperor's Cup",
    es_copa_del_rey: 'Copa del Rey',
    es_supercopa: 'Supercopa de España',
    br_copa_do_brasil: 'Copa do Brasil',
    br_supercopa: 'Supercopa do Brasil',
    it_coppa_italia: 'Coppa Italia',
    it_supercoppa: 'Supercoppa Italiana',
  }
  return (['ileague_cup', 'en_fa_cup', 'en_carabao_cup', 'en_community_shield', 'jp_jleague_cup', 'jp_emperors_cup', 'es_copa_del_rey', 'es_supercopa', 'br_copa_do_brasil', 'br_supercopa', 'it_coppa_italia', 'it_supercoppa'] as CompetitionFilter[])
    .filter((id) => cupIds.has(id))
    .map((id) => ({ id, l: labels[id] }))
})

watch([() => store.manager.clubId, activeCupFilters], () => {
  const available = new Set(['all', 'league', 'upcoming', 'played', ...activeCupFilters.value.map((filter) => filter.id)])
  if (!available.has(scheduleFilter.value)) scheduleFilter.value = 'all'
})

// ==========================================
// TAB 4: INFO TARGET MUSIM
// ==========================================
const boardTargetText = computed(() => {
  if (!club.value) return '-'
  const lg = club.value.league
  if (lg === 'en_premier_league') {
    return club.value.reputation >= 82
      ? 'Bersaing Juara Premier League & Melangkah Jauh di FA Cup / Carabao Cup'
      : club.value.reputation >= 76
        ? 'Finis Zona Eropa (Top 7) Premier League & Minimal Perempat Final Piala Domestik'
        : 'Bertahan di Premier League (Hindari Zona Degradasi)'
  }
  if (lg === 'en_championship') {
    return club.value.reputation >= 69
      ? 'Promosi ke Premier League (Top 2 / Play-off) & Tampil Kompetitif di FA Cup'
      : 'Finis Papan Tengah EFL Championship'
  }
  if (lg === 'en_league_one' || lg === 'en_league_two') {
    return club.value.reputation >= 57
      ? 'Bersaing Promosi / Play-off EFL & Tembus Putaran 3 FA Cup'
      : 'Finis Papan Tengah & Amankan Posisi Liga'
  }
  if (lg === 'en_national_league' || lg === 'en_national_league_north' || lg === 'en_national_league_south') {
    return club.value.reputation >= 45
      ? 'Lolos Play-off Promosi & Tembus Putaran 1 FA Cup'
      : 'Bertahan di Kasta & Jaga Stabilitas Klub'
  }
  if (lg === 'super_league') {
    return club.value.reputation >= 80
      ? 'Bersaing Merebut Gelar Juara Super League & Minimal Semifinal I.League Cup'
      : club.value.reputation >= 75
        ? 'Finis Papan Atas (Top 6) Super League'
        : 'Bertahan di Zona Aman Super League (Hindari Degradasi)'
  }
  if (lg === 'championship') {
    return club.value.reputation >= 67
      ? 'Lolos Play-off Promosi ke Super League'
      : 'Finis Papan Tengah & Jaga Konsistensi Skuad'
  }
  return 'Lolos Play-off Promosi ke Championship'
})

// ==========================================
// TAB 5: STAF MODAL
// ==========================================
const showStaffMarket = ref(false)

function handleHireStaff(id: string) {
  const res = store.hireStaff(id)
  showToast(res.message)
  if (res.ok) showStaffMarket.value = false
}

function handleExtendStaff(id: string) {
  const res = store.extendStaffContract(id)
  showToast(res.message)
}

function handleFireStaff(id: string) {
  const res = store.fireStaff(id)
  showToast(res.message)
}

function prevTab() {
  const len = hasU21Team.value || hasU20Team.value ? 8 : 7
  activeTab.value = ((activeTab.value + len - 1) % len) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
}
function nextTab() {
  const len = hasU21Team.value || hasU20Team.value ? 8 : 7
  activeTab.value = ((activeTab.value + 1) % len) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
}
</script>

<template>
  <div v-if="club" class="flex flex-col h-full bg-[#0b101b] border border-slate-800 rounded-xl overflow-hidden">
    <!-- GLOBAL HEADER (FM MOBILE STYLE - IDENTICAL TO PLAYER DETAIL) -->
    <div class="px-4 py-2.5 bg-[#121928] border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
      <div class="flex items-center gap-3 min-w-0">
        <button
          @click="emit('back')"
          class="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center cursor-pointer shrink-0"
          title="Kembali ke Beranda"
        >
          <ChevronLeft class="w-4 h-4" />
        </button>

        <ClubBadge :club="club" size="sm" />

        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <h2 class="text-sm font-bold text-white truncate">{{ club.name }}</h2>
            <span
              :class="[
                'text-[10px] px-1.5 py-0.2 rounded font-bold border shrink-0',
                getClubStatusBadgeLabel(club) === 'Profesional'
                  ? 'bg-sky-500/15 text-sky-300 border-sky-500/40'
                  : getClubStatusBadgeLabel(club) === 'Development'
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                    : 'bg-amber-500/15 text-amber-300 border-amber-500/40',
              ]"
            >
              {{ getClubStatusBadgeLabel(club) }}
            </span>
          </div>
          <div class="text-[11px] text-slate-400">{{ activeTabTitle }}</div>
        </div>
      </div>

      <!-- 5-Dot Indicator + Arrows + Date + LANJUTKAN -->
      <div class="flex items-center gap-3">
        <div class="flex items-center gap-1.5 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
          <button @click="prevTab" class="p-0.5 text-slate-400 hover:text-white cursor-pointer">
            <ChevronUp class="w-3.5 h-3.5" />
          </button>
          <div class="flex items-center gap-1.5 px-1">
            <button
              v-for="idx in (hasU21Team ? ([0, 1, 2, 3, 4, 5, 6, 7] as const) : hasU20Team ? ([0, 1, 2, 3, 4, 5, 6, 8] as const) : ([0, 1, 2, 3, 4, 5, 6] as const))"
              :key="idx"
              @click="activeTab = idx"
              :class="[
                'w-2 h-2 rounded-full transition cursor-pointer',
                activeTab === idx ? 'bg-emerald-400 scale-125' : 'bg-slate-600 hover:bg-slate-400',
              ]"
              :title="idx === 7 ? 'Skuad U21' : idx === 8 ? 'Skuad U20' : tabNames[idx]"
            />
          </div>
          <button @click="nextTab" class="p-0.5 text-slate-400 hover:text-white cursor-pointer">
            <ChevronDown class="w-3.5 h-3.5" />
          </button>
        </div>

        <span class="hidden md:inline text-xs text-slate-400 font-medium">{{ store.currentDate }}</span>

        <button
          @click="emit('advance')"
          class="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black tracking-wide cursor-pointer"
        >
          LANJUTKAN
        </button>
      </div>
    </div>

    <!-- TEAM NAVIGATION -->
    <div class="px-4 py-1.5 bg-[#0e1524] border-b border-slate-800/80 flex gap-2 overflow-x-auto shrink-0">
      <button
        @click="activeTab = 0"
        :class="['px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap', activeTab === 0 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'text-slate-400 hover:text-slate-200']"
      >Skuad Utama</button>
      <button
        v-if="hasU21Team"
        @click="activeTab = 7"
        :class="['px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap', activeTab === 7 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'text-slate-400 hover:text-slate-200']"
      >Skuad U21</button>
      <button
        v-if="hasU20Team"
        @click="activeTab = 8"
        :class="['px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap', activeTab === 8 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'text-slate-400 hover:text-slate-200']"
      >Skuad U20</button>
      <button
        v-if="hasU18Team"
        @click="activeTab = 9"
        :class="['px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap', activeTab === 9 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'text-slate-400 hover:text-slate-200']"
      >Skuad U18</button>
      <button
        v-if="hasBTeam"
        @click="activeTab = 10"
        :class="['px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap', activeTab === 10 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'text-slate-400 hover:text-slate-200']"
      >Skuad Reserve</button>
      <button
        v-if="hasU19Team"
        @click="activeTab = 11"
        :class="['px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap', activeTab === 11 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'text-slate-400 hover:text-slate-200']"
      >Skuad U19</button>
      <button
        v-if="hasO21Team"
        @click="activeTab = 13"
        :class="['px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap', activeTab === 13 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'text-slate-400 hover:text-slate-200']"
      >Skuad O21</button>
      <button
        @click="activeTab = 2"
        :class="['px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap', activeTab === 2 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'text-slate-400 hover:text-slate-200']"
      >Jadwal Pertandingan</button>
      <button
        v-for="idx in ([1, 3, 4, 5, 6] as const)"
        :key="idx"
        @click="activeTab = idx"
        :class="['px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap', activeTab === idx ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'text-slate-400 hover:text-slate-200']"
      >{{ tabNames[idx] }}</button>
      <button
        @click="activeTab = 12"
        :class="['px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap', activeTab === 12 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'text-slate-400 hover:text-slate-200']"
      >Transfer</button>
    </div>

    <div v-if="toastMsg" class="mx-4 mt-3 px-4 py-2 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-200 text-xs font-medium shrink-0">
      {{ toastMsg }}
    </div>

    <!-- SCROLLABLE CONTENT -->
    <div class="flex-1 overflow-y-auto p-4 space-y-4">
      <!-- ==================== TAB 1: SKUAD UTAMA ==================== -->
      <template v-if="activeTab === 0">
        <div class="flex flex-wrap items-center justify-between gap-3 bg-[#111927] border border-slate-800 rounded-xl p-3">
          <div class="flex items-center gap-3">
            <div
              :class="[
                'px-3 py-1 rounded-lg border text-xs font-bold flex items-center gap-1.5',
                squadCap.status === 'full'
                  ? 'bg-rose-500/15 border-rose-500/50 text-rose-300'
                  : squadCap.status === 'warning'
                    ? 'bg-amber-500/15 border-amber-500/50 text-amber-300'
                    : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300',
              ]"
            >
              <Users class="w-3.5 h-3.5" />
              Skuad: {{ squadCap.count }}/{{ squadCap.max }}
              <AlertTriangle v-if="squadCap.status !== 'ok'" class="w-3.5 h-3.5" />
            </div>

            <div class="flex gap-1">
              <button
                v-for="lf in ([{ id: 'ALL', l: 'Semua' }, { id: 'GK', l: 'Kiper' }, { id: 'DEF', l: 'Bek' }, { id: 'MID', l: 'Gelandang' }, { id: 'FWD', l: 'Penyerang' }] as const)"
                :key="lf.id"
                @click="lineFilter = lf.id"
                :class="[
                  'px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer',
                  lineFilter === lf.id ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400 hover:text-white',
                ]"
              >
                {{ lf.l }}
              </button>
            </div>
          </div>

          <div class="flex items-center gap-2 text-xs">
            <select v-model="sortBy" class="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-white">
              <option value="xi">Urut: XI / Sub</option>
              <option value="number">Urut: No. Punggung</option>
              <option value="overall">Urut: OVR</option>
              <option value="stamina">Urut: Kondisi</option>
              <option value="value">Urut: Nilai Pasar</option>
              <option value="age_asc">Urut: Umur (Termuda)</option>
              <option value="age_desc">Urut: Umur (Tertua)</option>
            </select>

            <div class="flex rounded-lg overflow-hidden border border-slate-700">
              <button
                @click="viewMode = 'summary'"
                :class="['px-2.5 py-1 cursor-pointer', viewMode === 'summary' ? 'bg-sky-600 text-white font-semibold' : 'bg-slate-900 text-slate-400']"
              >
                Ringkasan
              </button>
              <button
                @click="viewMode = 'contract'"
                :class="['px-2.5 py-1 cursor-pointer', viewMode === 'contract' ? 'bg-sky-600 text-white font-semibold' : 'bg-slate-900 text-slate-400']"
              >
                Kontrak
              </button>
              <button
                @click="viewMode = 'stats'"
                :class="['px-2.5 py-1 cursor-pointer', viewMode === 'stats' ? 'bg-sky-600 text-white font-semibold' : 'bg-slate-900 text-slate-400']"
              >
                Statistik
              </button>
            </div>
          </div>
        </div>

        <!-- League Regulation Counters -->
        <div v-if="regSummary.badges.length > 0" class="flex flex-wrap items-center gap-2">
          <span
            v-for="b in regSummary.badges"
            :key="b.label"
            :class="[
              'px-2.5 py-1 rounded-lg text-[11px] font-semibold border',
              b.ok
                ? 'bg-slate-900/90 border-slate-700 text-slate-200'
                : 'bg-rose-500/15 border-rose-500/50 text-rose-300',
            ]"
          >
            {{ b.label }}
          </span>
        </div>

        <!-- I.League Cup Foreign Registration (Max 3 Locked) -->
        <div v-if="showCupForeignPanel" class="bg-[#111927] border border-slate-800 rounded-xl p-3 space-y-2 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="font-bold text-amber-300">Pendaftaran Asing I.League Cup: {{ registeredCupForeignIds.length }}/3</span>
              <span
                :class="[
                  'px-2 py-0.5 rounded text-[10px] font-bold border',
                  club?.cupForeignLocked
                    ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                    : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300',
                ]"
              >
                {{ club?.cupForeignLocked ? (store.isTransferWindowOpen ? 'Terkunci (Slot Kosong Bisa Diisi)' : 'Terkunci') : 'Belum Dikunci' }}
              </span>
            </div>
            <button
              v-if="!club?.cupForeignLocked"
              @click="handleLockCupForeign"
              class="px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-[11px] font-bold cursor-pointer"
            >
              Kunci Daftar I.League Cup
            </button>
          </div>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="fp in foreignSquadPlayers"
              :key="fp.id"
              @click="handleToggleCupForeign(fp.id)"
              :class="[
                'px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition cursor-pointer',
                registeredCupForeignIds.includes(fp.id)
                  ? 'bg-amber-500/20 border-amber-500 text-amber-200'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200',
              ]"
            >
              {{ registeredCupForeignIds.includes(fp.id) ? '✓ ' : '' }}{{ fp.name }} ({{ fp.position }} • {{ fp.overall }})
            </button>
          </div>
        </div>

        <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th class="py-2.5 px-3">
                    <button
                      @click="sortBy = 'xi'"
                      :class="[
                        'inline-flex items-center gap-1 uppercase font-bold cursor-pointer transition',
                        sortBy === 'xi' ? 'text-emerald-400' : 'text-slate-400 hover:text-white',
                      ]"
                    >
                      XI / Sub
                      <span v-if="sortBy === 'xi'">↓</span>
                    </button>
                  </th>
                  <th class="py-2.5 px-3">No</th>
                  <th class="py-2.5 px-3">Nama Pemain</th>
                  <th class="py-2.5 px-3">Pos & Role</th>
                  <th class="py-2.5 px-3">Status Skuad</th>
                  <th class="py-2.5 px-3 text-center">
                    <button
                      @click="toggleAgeSort"
                      :class="[
                        'inline-flex items-center gap-0.5 uppercase font-bold cursor-pointer transition',
                        sortBy === 'age_asc' || sortBy === 'age_desc' ? 'text-emerald-400' : 'text-slate-400 hover:text-white',
                      ]"
                    >
                      Umur
                      <span v-if="sortBy === 'age_asc'">↑</span>
                      <span v-else-if="sortBy === 'age_desc'">↓</span>
                    </button>
                  </th>
                  <th class="py-2.5 px-3 text-center">OVR</th>
                  <template v-if="viewMode === 'summary'">
                    <th class="py-2.5 px-3 text-center">Kondisi</th>
                    <th class="py-2.5 px-3 text-center">Moral</th>
                    <th class="py-2.5 px-3 text-center">Performa</th>
                    <th class="py-2.5 px-3 text-right">Nilai Pasar</th>
                  </template>
                  <template v-else-if="viewMode === 'contract'">
                    <th class="py-2.5 px-3 text-right">Gaji / Minggu</th>
                    <th class="py-2.5 px-3 text-center">Kontrak</th>
                    <th class="py-2.5 px-3 text-right">Release Clause</th>
                  </template>
                  <template v-else>
                    <th class="py-2.5 px-3 text-center">Main</th>
                    <th class="py-2.5 px-3 text-center">Gol</th>
                    <th class="py-2.5 px-3 text-center">Ast</th>
                    <th class="py-2.5 px-3 text-right">Nilai Rata2</th>
                  </template>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr v-for="p in filteredSquad" :key="p.id" :class="['hover:bg-slate-800/40', p.isOnInternationalDuty ? 'opacity-70' : '']">
                  <td class="py-2 px-3">
                    <div class="flex items-center gap-1">
                      <button
                        :disabled="Boolean(p.isOnInternationalDuty)"
                        :title="p.isOnInternationalDuty ? 'Sedang Tugas Internasional' : 'Masukkan ke Starting XI'"
                        @click="handleToggleStarter(p)"
                        :class="[
                          'w-6 h-6 rounded text-[10px] font-bold border',
                          p.isOnInternationalDuty
                            ? 'bg-slate-900/60 text-slate-600 border-slate-800 cursor-not-allowed'
                            : p.isStarter
                              ? 'bg-emerald-500 text-slate-950 border-emerald-400 cursor-pointer'
                              : 'bg-slate-900 text-slate-500 border-slate-700 cursor-pointer',
                        ]"
                      >
                        XI
                      </button>
                      <button
                        :disabled="Boolean(p.isOnInternationalDuty)"
                        :title="p.isOnInternationalDuty ? 'Sedang Tugas Internasional' : 'Masukkan ke Bangku Cadangan'"
                        @click="handleToggleBench(p)"
                        :class="[
                          'w-7 h-6 rounded text-[9px] font-bold border',
                          p.isOnInternationalDuty
                            ? 'bg-slate-900/60 text-slate-600 border-slate-800 cursor-not-allowed'
                            : p.isBench
                              ? 'bg-sky-500 text-slate-950 border-sky-400 cursor-pointer'
                              : 'bg-slate-900 text-slate-500 border-slate-700 cursor-pointer',
                        ]"
                      >
                        SUB
                      </button>
                    </div>
                  </td>
                  <td class="py-2 px-3 font-mono text-slate-400">
                    <template v-if="editingNumberPlayerId === p.id">
                      <div class="inline-flex items-center gap-1">
                        <input
                          v-model.number="editingNumberVal"
                          type="number"
                          min="1"
                          max="99"
                          class="w-12 px-1 py-0.5 rounded bg-slate-900 border border-emerald-500 text-white text-xs"
                          @keyup.enter="saveEditNumber(p.id)"
                        />
                        <button @click="saveEditNumber(p.id)" class="text-[10px] px-1.5 py-0.5 rounded bg-emerald-600 text-white cursor-pointer">OK</button>
                      </div>
                    </template>
                    <button
                      v-else
                      @click="startEditNumber(p)"
                      title="Klik untuk ubah nomor punggung"
                      class="hover:text-emerald-400 cursor-pointer"
                    >
                      #{{ p.squadNumber }}
                    </button>
                  </td>
                  <td class="py-2 px-3">
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <CountryFlag :country="p.nationality" size="xs" />
                      <button @click="emit('viewPlayer', p.id)" class="font-semibold text-white hover:text-emerald-400 cursor-pointer text-left">
                        {{ p.name }}
                      </button>
                      <span
                        v-if="p.isOnInternationalDuty"
                        :title="p.internationalDutyTeam ? `Sedang dipanggil tim nasional (${p.internationalDutyTeam}${p.internationalDutyUntil ? ` • kembali ${p.internationalDutyUntil}` : ''})` : 'Sedang dipanggil tim nasional (FIFA Matchday)'"
                        class="text-rose-400 font-bold cursor-help"
                      >
                        🛇
                      </span>
                      <span
                        v-if="isSpanishNonEuLeague(club?.league) && isNonEuSpain(p)"
                        class="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-[10px] font-semibold text-amber-300"
                      >
                        Non-EU
                      </span>
                      <span
                        v-else-if="isSpanishNonEuLeague(club?.league) && (p.hasEuPassport || (p.secondNationality && isEuOrExemptPlayer(p)))"
                        title="Pemain memiliki paspor/kewarganegaraan ganda EU (bebas kuota non-EU)"
                        class="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-semibold text-emerald-300"
                      >
                        Paspor EU
                      </span>
                      <span
                        v-if="club?.league === 'es_laliga' && (p.isBTeam || p.isAcademy || p.squadNumber >= 26)"
                        title="Pemain Tim B / Akademi (Nomor 26+)"
                        class="px-1.5 py-0.5 rounded bg-violet-500/15 border border-violet-500/30 text-[10px] font-semibold text-violet-300"
                      >
                        Tim B (26+)
                      </span>
                      <span
                        v-else-if="isForeignPlayer(p, club?.league)"
                        class="px-1.5 py-0.5 rounded bg-sky-500/15 border border-sky-500/30 text-[10px] font-semibold text-sky-300"
                      >
                        Asing
                      </span>
                      <span
                        v-if="isEnglishHomegrownLeague(club?.league) && isHomegrownEnglandWales(p)"
                        title="Pemain Homegrown (FA/FAW >= 36 bulan sebelum usia 21)"
                        class="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-bold text-emerald-300"
                      >
                        HG
                      </span>
                      <span
                        v-if="isEnglishHomegrownLeague(club?.league) && isU21ExemptFromEnglishQuota(p, club?.league)"
                        title="Pemain U-21 bebas kuota 25 pemain"
                        class="px-1.5 py-0.5 rounded bg-violet-500/15 border border-violet-500/30 text-[10px] font-bold text-violet-300"
                      >
                        U21
                      </span>
                      <span
                        v-if="isEflOrBelowLeague(club?.league) && p.age <= 21 && p.contractStatus === 'on_loan'"
                        title="Pemain U-21 pinjaman di EFL tetap memakan kuota 25 pemain"
                        class="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-[10px] font-bold text-amber-300"
                      >
                        U21 Pinjaman
                      </span>
                      <span
                        v-if="isItalyLeague(club?.league) && isU22ExemptItaly(p)"
                        title="Pemain U-22 bebas kuota 25 pemain Serie A/B"
                        class="px-1.5 py-0.5 rounded bg-violet-500/15 border border-violet-500/30 text-[10px] font-bold text-violet-300"
                      >
                        U22
                      </span>
                      <span
                        v-if="isItalyLeague(club?.league) && p.isTrainedInItaly"
                        title="Binaan Italia (Trained in Italy)"
                        class="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-bold text-emerald-300"
                      >
                        ITA-HG
                      </span>
                      <span
                        v-if="isItalyLeague(club?.league) && p.isClubTrained"
                        title="Binaan Klub (Club-trained)"
                        class="px-1.5 py-0.5 rounded bg-sky-500/15 border border-sky-500/30 text-[10px] font-bold text-sky-300"
                      >
                        CLB-HG
                      </span>
                      <span
                        v-if="isItalyLeague(club?.league) && isNonEuItaly(p)"
                        class="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-[10px] font-bold text-amber-300"
                      >
                        Non-UE
                      </span>
                      <span
                        v-if="p.contractStatus === 'on_loan' && p.loanInfo"
                        :title="`Pinjaman dari ${p.loanInfo.originClubName} s/d ${p.loanInfo.endDate}`"
                        class="px-1.5 py-0.5 rounded text-[9px] font-bold border bg-sky-500/20 border-sky-500/40 text-sky-300"
                      >
                        Pinjaman ({{ p.loanInfo.endDate }})
                      </span>
                      <span
                        v-if="p.isTransferListed"
                        title="Terdaftar di Daftar Jual"
                        class="px-1.5 py-0.5 rounded text-[9px] font-bold border bg-amber-500/20 border-amber-500/50 text-amber-300"
                      >
                        Jual
                      </span>
                      <span
                        v-if="p.isLoanListed"
                        title="Terdaftar di Daftar Pinjaman"
                        class="px-1.5 py-0.5 rounded text-[9px] font-bold border bg-sky-500/20 border-sky-500/50 text-sky-300"
                      >
                        Pinjam
                      </span>
                      <span
                        v-if="p.injury || p.injuredWeeks > 0"
                        :title="p.injury ? `${p.injury.type} • ${p.injury.cause} • ~${p.injury.daysRemaining} hari` : `Cedera ~${p.injuredWeeks} minggu`"
                        :class="[
                          'px-1.5 py-0.5 rounded text-[9px] font-bold border uppercase cursor-help',
                          p.injury?.cause === 'Sakit'
                            ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                            : 'bg-rose-500/20 border-rose-500/50 text-rose-300',
                        ]"
                      >
                        ✚ {{ p.injury?.cause === 'Sakit' ? 'SAKIT' : 'CEDERA' }}
                        <template v-if="p.injury"> ({{ p.injury.daysRemaining }}h)</template>
                      </span>
                    </div>
                    <div v-if="p.injury" class="text-[10px] text-rose-300/90 mt-0.5">
                      {{ p.injury.type }} • {{ p.injury.cause }}
                    </div>
                  </td>
                  <td class="py-2 px-3">
                    <span :class="['px-1.5 py-0.5 rounded text-[10px] font-bold border mr-1.5', getPositionBadgeClass(p.position)]">
                      {{ p.position }}
                    </span>
                    <span class="text-slate-400 text-[11px]">{{ p.role }}</span>
                  </td>
                  <td class="py-2 px-3 text-[11px] text-slate-300">{{ p.squadStatus }}</td>
                  <td class="py-2 px-3 text-center text-slate-300 font-medium">{{ getDisplayAge(p) }}</td>
                  <td class="py-2 px-3 text-center">
                    <span class="px-2 py-0.5 rounded bg-slate-800 font-bold text-white">{{ p.overall }}</span>
                  </td>
                  <template v-if="viewMode === 'summary'">
                    <td class="py-2 px-3 text-center font-semibold" :class="p.injury || p.injuredWeeks > 0 ? 'text-rose-400' : p.stamina >= 75 ? 'text-emerald-400' : 'text-amber-400'">
                      <div>{{ p.stamina }}%</div>
                      <div v-if="p.injury" class="text-[9px] font-normal text-rose-300">~{{ p.injury.daysRemaining }}h</div>
                    </td>
                    <td class="py-2 px-3 text-center text-slate-300">{{ p.morale >= 80 ? 'Bagus' : p.morale >= 60 ? 'Normal' : 'Buruk' }}</td>
                    <td class="py-2 px-3 text-center font-mono text-[11px] text-slate-300">{{ p.recentRatings.length ? p.recentRatings.join('-') : '-' }}</td>
                    <td class="py-2 px-3 text-right font-semibold text-slate-200">{{ formatMoney(p.marketValueIdr, store.currency) }}</td>
                  </template>
                  <template v-else-if="viewMode === 'contract'">
                    <td class="py-2 px-3 text-right text-slate-300">{{ formatMoney(p.wageWeeklyIdr, store.currency) }}</td>
                    <td class="py-2 px-3 text-center text-slate-300">s/d {{ p.contractEndYear }}</td>
                    <td class="py-2 px-3 text-right text-amber-400">{{ formatMoney(p.releaseClauseIdr, store.currency) }}</td>
                  </template>
                  <template v-else>
                    <td class="py-2 px-3 text-center">{{ p.stats.appearances }}</td>
                    <td class="py-2 px-3 text-center text-emerald-400 font-semibold">{{ p.stats.goals }}</td>
                    <td class="py-2 px-3 text-center">{{ p.stats.assists }}</td>
                    <td class="py-2 px-3 text-right font-bold" :class="getRatingColorClass(p.stats.appearances ? p.stats.ratingSum / p.stats.appearances : 6.5)">
                      {{ p.stats.appearances ? (p.stats.ratingSum / p.stats.appearances).toFixed(2) : '-' }}
                    </td>
                  </template>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Pemain yang Sedang Dipinjamkan Keluar -->
          <div v-if="store.userLoanedOutPlayers.length > 0" class="bg-[#111927] border border-slate-800 rounded-xl p-3 space-y-2">
            <div class="text-xs font-bold text-sky-300">Pemain Dipinjamkan Keluar ({{ store.userLoanedOutPlayers.length }})</div>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="lp in store.userLoanedOutPlayers"
                :key="lp.id"
                @click="emit('viewPlayer', lp.id)"
                class="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-sky-500/50 text-xs text-left cursor-pointer"
              >
                <span class="font-semibold text-white">{{ lp.name }}</span>
                <span class="text-slate-400"> ({{ lp.position }}) → Dipinjamkan ke </span>
                <span class="text-sky-300 font-semibold">{{ lp.loanInfo?.destinationClubName }}</span>
                <span class="text-slate-500"> s/d {{ lp.loanInfo?.endDate }}</span>
              </button>
            </div>
          </div>
        </div>
      </template>

      <!-- ==================== TAB 2: TAKTIK ==================== -->
      <template v-else-if="activeTab === 1">
        <div
          v-if="!hasHealthyGk"
          class="p-3 rounded-xl bg-rose-950/60 border border-rose-500/60 flex items-center justify-between gap-2 text-xs text-rose-200 font-semibold"
        >
          <span>⚠ Darurat Kiper: Tidak ada Kiper (GK) sehat di skuad saat ini!</span>
        </div>
        <div
          v-if="starters.some((p) => p?.isOnInternationalDuty) || benchPlayers.some((p) => p.isOnInternationalDuty)"
          class="p-3 rounded-xl bg-amber-950/40 border border-amber-500/40 flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <div class="text-amber-200 font-semibold">
            🛇 Peringatan Tugas Internasional: Ada pemain yang sedang dipanggil timnas di susunan DSP.
          </div>
          <button
            @click="store.autoPickBestXI(); showToast('DSP diisi ulang dengan pemain yang tersedia!')"
            class="px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-[11px] cursor-pointer"
          >
            Otomatis Ganti dengan Pemain Tersedia
          </button>
        </div>
        <div
          v-if="starters.some((p) => p?.injury || (p?.injuredWeeks ?? 0) > 0) || benchPlayers.some((p) => p.injury || p.injuredWeeks > 0)"
          class="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <div class="text-rose-200 font-semibold">
            ✚ Peringatan Medis: Ada pemain cedera/sakit yang masih terpasang di Starting XI atau Bangku Cadangan!
          </div>
          <button
            @click="store.autoPickBestXI(); showToast('Starting XI & Cadangan diisi ulang dengan pemain sehat!')"
            class="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-[11px] cursor-pointer"
          >
            Otomatis Ganti dengan Pemain Sehat
          </button>
        </div>
        <div
          v-if="isEnglishHomegrownLeague(club?.league)"
          class="p-3 rounded-xl bg-[#111927] border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-2 py-0.5 rounded bg-slate-800 text-slate-200 font-semibold">
              Kuota Skuad Utama: {{ getEnglishSquadRegistrationStats(club?.league, store.userSquad).registeredCount }}/25
            </span>
            <span
              :class="[
                'px-2 py-0.5 rounded font-semibold border',
                getEnglishSquadRegistrationStats(club?.league, store.userSquad).nonHomegrownCount > 17
                  ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                  : 'bg-sky-500/15 border-sky-500/30 text-sky-300',
              ]"
            >
              Non-Homegrown: {{ getEnglishSquadRegistrationStats(club?.league, store.userSquad).nonHomegrownCount }}/17
            </span>
            <span
              :class="[
                'px-2 py-0.5 rounded font-semibold border',
                getEnglishSquadRegistrationStats(club?.league, store.userSquad).homegrownRegisteredCount < 8
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                  : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300',
              ]"
            >
              Homegrown (Skuad): {{ getEnglishSquadRegistrationStats(club?.league, store.userSquad).homegrownRegisteredCount }}/8
            </span>
            <span
              v-if="isEflOrBelowLeague(club?.league)"
              :class="[
                'px-2 py-0.5 rounded font-semibold border',
                !validateEnglishMatchdaySquad(club, store.userSquad).ok
                  ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                  : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300',
              ]"
            >
              Homegrown (DSP): {{ getEnglishSquadRegistrationStats(club?.league, store.userSquad).homegrownDspCount }}/7
            </span>
          </div>
          <div
            v-if="!validateEnglishMatchdaySquad(club, store.userSquad).ok"
            class="w-full text-[11px] text-rose-300 font-semibold"
          >
            ⚠ {{ validateEnglishMatchdaySquad(club, store.userSquad).message }}
          </div>
        </div>
        <div
          v-if="isSpanishNonEuLeague(club?.league)"
          class="p-3 rounded-xl bg-[#111927] border border-slate-800 flex flex-wrap items-center gap-2 text-xs"
        >
          <span class="px-2 py-0.5 rounded bg-slate-800 text-slate-200 font-semibold">
            Kuota Skuad Utama: {{ getSpanishSquadStats(club?.league, store.userSquad).registeredCount }}/25
          </span>
          <span
            :class="[
              'px-2 py-0.5 rounded font-semibold border',
              getSpanishSquadStats(club?.league, store.userSquad).nonEuCount > getSpanishSquadStats(club?.league, store.userSquad).maxNonEu
                ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                : 'bg-amber-500/15 border-amber-500/30 text-amber-300',
            ]"
          >
            Non-EU: {{ getSpanishSquadStats(club?.league, store.userSquad).nonEuCount }}/{{ getSpanishSquadStats(club?.league, store.userSquad).maxNonEu }}
          </span>
          <span
            v-if="club?.league === 'es_laliga'"
            class="px-2 py-0.5 rounded font-semibold border bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
          >
            Slot Pembinaan / HG: {{ getSpanishSquadStats(club?.league, store.userSquad).homegrownCount }}/8
          </span>
        </div>
        <div
          v-if="isItalyLeague(club?.league) && getItalianSquadSummary(club, store.players)"
          class="p-3 rounded-xl bg-[#111927] border border-slate-800 flex flex-wrap items-center gap-2 text-xs"
        >
          <span class="px-2 py-0.5 rounded bg-slate-800 text-slate-200 font-semibold">
            Skuad Utama: {{ getItalianSquadSummary(club, store.players)!.seniorCount }}/{{ getItalianSquadSummary(club, store.players)!.maxSenior }}
          </span>
          <span class="px-2 py-0.5 rounded font-semibold border bg-emerald-500/15 border-emerald-500/30 text-emerald-300">
            Binaan Italia: {{ getItalianSquadSummary(club, store.players)!.trainedInItalyCount }}/{{ getItalianSquadSummary(club, store.players)!.minTrainedInItaly }}
          </span>
          <span class="px-2 py-0.5 rounded font-semibold border bg-sky-500/15 border-sky-500/30 text-sky-300">
            Binaan Klub: {{ getItalianSquadSummary(club, store.players)!.clubTrainedCount }}/{{ getItalianSquadSummary(club, store.players)!.minClubTrained }}
          </span>
          <span class="px-2 py-0.5 rounded font-semibold border bg-amber-500/15 border-amber-500/30 text-amber-300">
            Slot Non-UE Musim Ini: {{ getItalianSquadSummary(club, store.players)!.nonEuSignedThisSeason }}/{{ getItalianSquadSummary(club, store.players)!.maxNonEuPerSeason }}
          </span>
        </div>
        <div
          v-if="isGermanLeague(club?.league) && getGermanSquadSummary(club, store.players)"
          class="p-3 rounded-xl bg-[#111927] border border-slate-800 flex flex-wrap items-center gap-2 text-xs"
        >
          <span class="px-2 py-0.5 rounded bg-slate-800 text-slate-200 font-semibold">
            Skuad Utama: {{ getGermanSquadSummary(club, store.players)!.totalSquad }} Pemain (Tanpa Batas Asing)
          </span>
          <span class="px-2 py-0.5 rounded font-semibold border bg-emerald-500/15 border-emerald-500/30 text-emerald-300">
            Pemain Jerman: {{ getGermanSquadSummary(club, store.players)!.germanCount }}/{{ getGermanSquadSummary(club, store.players)!.minGermanPlayers }}
          </span>
          <span class="px-2 py-0.5 rounded font-semibold border bg-sky-500/15 border-sky-500/30 text-sky-300">
            Homegrown (HG): {{ getGermanSquadSummary(club, store.players)!.homegrownTotal }}/{{ getGermanSquadSummary(club, store.players)!.minHomegrownTotal }} (Klub {{ getGermanSquadSummary(club, store.players)!.clubTrainedCount }}/{{ getGermanSquadSummary(club, store.players)!.minClubTrained }} • Asosiasi {{ getGermanSquadSummary(club, store.players)!.associationTrainedCount }}/{{ getGermanSquadSummary(club, store.players)!.minAssociationTrained }})
          </span>
        </div>
        <div
          v-if="isFrenchNonEuLeague(club?.league) && getFrenchLeagueRules(club?.league)"
          class="p-3 rounded-xl bg-[#111927] border border-slate-800 flex flex-wrap items-center gap-2 text-xs"
        >
          <span class="px-2 py-0.5 rounded bg-slate-800 text-slate-200 font-semibold">
            Regulasi LFP ({{ club?.league === 'fr_ligue_1' ? 'Ligue 1' : 'Ligue 2' }})
          </span>
          <span
            :class="[
              'px-2 py-0.5 rounded font-semibold border',
              store.userSquad.filter((p) => isNonEuFrance(p)).length <= getFrenchLeagueRules(club?.league)!.maxNonEuSquad
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                : 'bg-rose-500/15 border-rose-500/30 text-rose-300',
            ]"
          >
            Pemain Non-EU: {{ store.userSquad.filter((p) => isNonEuFrance(p)).length }}/{{ getFrenchLeagueRules(club?.league)!.maxNonEuSquad }} (EU/EEA & Cotonou Bebas)
          </span>
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <!-- Interactive Tactical Pitch -->
          <div class="lg:col-span-6 bg-[#111927] border border-slate-800 rounded-xl p-4 flex flex-col items-center justify-between gap-3">
            <div class="w-full flex items-center justify-between text-xs">
              <span class="font-bold text-emerald-400">Lapangan Taktik (Klik 2 pemain untuk tukar)</span>
              <select v-model="selectedFormation" @change="handleFormationChange" class="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-white font-bold">
                <option v-for="f in formations" :key="f" :value="f">Formasi {{ f }}</option>
              </select>
            </div>

            <div class="relative w-full max-w-md h-80 rounded-xl bg-gradient-to-b from-emerald-950/80 to-emerald-900/40 border border-emerald-700/50 overflow-hidden">
              <div class="absolute inset-x-0 top-1/2 h-px bg-emerald-600/40" />
              <div class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full border border-emerald-600/40" />
              <div class="absolute top-0 left-1/2 -translate-x-1/2 w-36 h-12 border-b border-x border-emerald-600/40" />
              <div class="absolute bottom-0 left-1/2 -translate-x-1/2 w-36 h-12 border-t border-x border-emerald-600/40" />

              <button
                v-for="(slot, idx) in FORMATION_SLOTS[selectedFormation]"
                :key="idx"
                @click="starters[idx] && handlePitchSwapClick(starters[idx]!.id)"
                class="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer group"
                :style="{ left: `${slot.x}%`, top: `${slot.y}%` }"
              >
                <div
                  :class="[
                    'w-8 h-8 rounded-full border-2 flex items-center justify-center text-[10px] font-black shadow-lg transition relative',
                    starters[idx] && swapSourceId === starters[idx]!.id
                      ? 'bg-amber-400 text-slate-950 border-white scale-110'
                      : starters[idx] && (starters[idx]!.injury || starters[idx]!.injuredWeeks > 0)
                        ? 'bg-rose-950 text-rose-300 border-rose-500 group-hover:scale-105'
                        : 'bg-slate-900 text-emerald-300 border-emerald-400 group-hover:scale-105',
                  ]"
                >
                  {{ starters[idx]?.overall ?? slot.label }}
                  <span
                    v-if="starters[idx] && (starters[idx]!.injury || starters[idx]!.injuredWeeks > 0)"
                    :title="starters[idx]!.injury ? `${starters[idx]!.injury!.type} (~${starters[idx]!.injury!.daysRemaining} hari)` : 'Cedera'"
                    class="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-rose-600 text-white text-[8px] flex items-center justify-center font-bold border border-slate-950"
                  >
                    ✚
                  </span>
                </div>
                <span class="mt-0.5 px-1.5 py-0.2 rounded bg-slate-950/85 text-[9px] font-semibold text-white max-w-[78px] truncate">
                  {{ starters[idx]?.name.split(' ').slice(-1)[0] ?? slot.label }}
                </span>
              </button>
            </div>
          </div>

          <!-- Tactical Controls + Bench (7) + Roles -->
          <div class="lg:col-span-6 space-y-4">
            <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 grid grid-cols-2 gap-3 text-xs">
              <div>
                <label class="block text-slate-400 text-[10px] mb-1">Mentalitas Tim</label>
                <select v-model="selectedMentality" class="w-full px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-white">
                  <option v-for="m in mentalities" :key="m.id" :value="m.id">{{ m.label }}</option>
                </select>
              </div>
              <div>
                <label class="block text-slate-400 text-[10px] mb-1">Gaya Main</label>
                <select v-model="selectedStyle" class="w-full px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-white">
                  <option v-for="s in styles" :key="s" :value="s">{{ s }}</option>
                </select>
              </div>
              <div>
                <label class="block text-slate-400 text-[10px] mb-1">Tempo</label>
                <select v-model="selectedTempo" class="w-full px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-white">
                  <option v-for="t in tempos" :key="t" :value="t">{{ t }}</option>
                </select>
              </div>
              <div>
                <label class="block text-slate-400 text-[10px] mb-1">Garis Pertahanan</label>
                <select v-model="selectedDefLine" class="w-full px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-white">
                  <option v-for="d in defLines" :key="d" :value="d">{{ d }}</option>
                </select>
              </div>
            </div>

            <!-- Bench -->
            <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-2">
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span class="font-bold text-sky-400">
                  Bangku Cadangan ({{ benchPlayers.length }}/{{ Math.max(7, getForeignPlayerRules(club?.league).matchdaySquadSize - 11) }}) — Maks 5 Pergantian/Match
                </span>
                <span v-if="club?.league?.startsWith('jp_') && club?.league !== 'jp_prince_takamado_u18'" class="text-[11px] text-slate-300">
                  DSP: {{ store.userSquad.filter((pl) => pl.isStarter || pl.isBench).length }}/{{ getForeignPlayerRules(club?.league).matchdaySquadSize }} • Asing DSP: {{ store.userSquad.filter((pl) => (pl.isStarter || pl.isBench) && isForeignPlayer(pl, club?.league)).length }}/{{ getForeignPlayerRules(club?.league).maxInMatchdaySquad }}
                </span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                <button
                  v-for="bp in benchPlayers"
                  :key="bp.id"
                  @click="handlePitchSwapClick(bp.id)"
                  :class="[
                    'px-2.5 py-1.5 rounded-lg border text-left text-xs flex items-center justify-between cursor-pointer',
                    swapSourceId === bp.id
                      ? 'bg-amber-500/20 border-amber-400 text-white'
                      : 'bg-slate-900/70 border-slate-800 text-slate-200 hover:border-slate-700',
                  ]"
                >
                  <span class="truncate flex items-center gap-1.5">
                    <span
                      v-if="bp.isOnInternationalDuty"
                      :title="bp.internationalDutyTeam ? `Sedang dipanggil tim nasional (${bp.internationalDutyTeam})` : 'Sedang dipanggil tim nasional (FIFA Matchday)'"
                      class="text-rose-400 font-bold"
                    >
                      🛇
                    </span>
                    <span
                      v-if="bp.injury || bp.injuredWeeks > 0"
                      :title="bp.injury ? `${bp.injury.type} (~${bp.injury.daysRemaining} hari)` : 'Cedera'"
                      class="text-rose-400 font-bold"
                    >
                      ✚
                    </span>
                    {{ bp.position }} • {{ bp.name }}
                  </span>
                  <span class="font-bold text-sky-400 ml-2">{{ bp.overall }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- ==================== TAB 3: JADWAL PERTANDINGAN ==================== -->
      <template v-else-if="activeTab === 2">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap gap-1.5">
          <button
            v-for="sf in [{ id: 'all', l: 'Semua' }, { id: 'league', l: 'Liga' }, ...activeCupFilters, { id: 'upcoming', l: 'Mendatang' }, { id: 'played', l: 'Hasil Sebelumnya' }]"
            :key="sf.id"
            @click="scheduleFilter = sf.id"
            :class="[
              'px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer',
              scheduleFilter === sf.id ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-[#111927] border-slate-800 text-slate-400',
            ]"
          >
            {{ sf.l }}
          </button>
          </div>
          <span
            v-if="club"
            :class="[
              'px-3 py-1 rounded-full text-[11px] font-semibold border',
              store.userTransferWindowStatus.isOpen
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : 'bg-slate-900 border-slate-700 text-slate-400',
            ]"
          >
            {{ store.userTransferWindowStatus.isOpen ? '🟢 ' : '' }}{{ store.userTransferWindowStatus.badgeText }}
          </span>
        </div>

        <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th class="py-2.5 px-3">Tanggal</th>
                  <th class="py-2.5 px-3">Kompetisi</th>
                  <th class="py-2.5 px-3">Lawan</th>
                  <th class="py-2.5 px-3 text-center">K/T</th>
                  <th class="py-2.5 px-3 text-right">Skor / Hasil</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr
                  v-for="row in scheduleRows"
                  :key="row.id"
                  :class="row.isBreak ? 'bg-sky-950/25 text-sky-300' : 'hover:bg-slate-800/40'"
                >
                  <td class="py-2 px-3 font-mono text-slate-400">{{ row.date }}</td>
                  <td class="py-2 px-3">
                    <span
                      :class="[
                        'px-2 py-0.5 rounded text-[10px] font-semibold',
                        row.isBreak
                          ? 'bg-sky-500/20 text-sky-300'
                          : row.isCup
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-slate-800 text-slate-300',
                      ]"
                    >
                      {{ row.isBreak ? row.breakLabel : row.competitionName }}
                    </span>
                  </td>
                  <td class="py-2 px-3">
                    <span v-if="row.isBreak" class="text-sky-300 font-semibold">Jeda Internasional (Tanpa Laga Klub)</span>
                    <button
                      v-else-if="row.opponentId"
                      @click="emit('viewClub', row.opponentId)"
                      class="flex items-center gap-2 hover:text-emerald-400 cursor-pointer"
                    >
                      <ClubBadge :club="store.clubMap[row.opponentId]" size="xs" />
                      <span>{{ store.clubMap[row.opponentId]?.name }}</span>
                    </button>
                  </td>
                  <td class="py-2 px-3 text-center font-bold">{{ row.isBreak ? '-' : row.isHome ? 'K' : 'T' }}</td>
                  <td class="py-2 px-3 text-right font-bold">
                    <span v-if="row.isBreak">-</span>
                    <span
                      v-else-if="row.played"
                      :class="[
                        'px-2 py-0.5 rounded',
                        row.outcome === 'W'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : row.outcome === 'D'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-rose-500/20 text-rose-400',
                      ]"
                    >
                      {{ row.homeGoals }} - {{ row.awayGoals }} ({{ row.outcome }})
                    </span>
                    <span v-else class="text-slate-500">Pekan {{ row.week }}</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>

      <!-- ==================== TAB 4: INFO KLUB ==================== -->
      <template v-else-if="activeTab === 3">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-2.5 text-xs">
            <div class="flex items-center gap-3 pb-3 border-b border-slate-800">
              <ClubBadge :club="club" size="lg" />
              <div>
                <div class="text-base font-bold text-white">{{ club.name }}</div>
                <div class="text-slate-400">{{ club.city }} • Berdiri {{ club.foundedYear ?? 1933 }}</div>
              </div>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-800/60">
              <span class="text-slate-400">Liga & Grup</span>
              <span class="font-semibold text-white">{{ getLeagueLabel(club.league) }} {{ club.group ? `(${club.group})` : '' }}</span>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-800/60">
              <span class="text-slate-400">Status Klub</span>
              <span
                class="font-bold"
                :class="
                  getClubStatusBadgeLabel(club) === 'Profesional'
                    ? 'text-sky-400'
                    : getClubStatusBadgeLabel(club) === 'Development'
                      ? 'text-emerald-400'
                      : 'text-amber-400'
                "
              >{{ getClubStatusBadgeLabel(club) }}</span>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-800/60">
              <span class="text-slate-400">Stadion & Kapasitas</span>
              <span class="font-semibold text-white">{{ club.stadium }} ({{ club.capacity.toLocaleString('id-ID') }})</span>
            </div>
            <div class="flex justify-between py-1">
              <span class="text-slate-400">Warna Kebesaran</span>
              <div class="flex items-center gap-1.5">
                <span class="w-4 h-4 rounded border border-white/20" :style="{ backgroundColor: club.primaryColor }" />
                <span class="w-4 h-4 rounded border border-white/20" :style="{ backgroundColor: club.secondaryColor }" />
              </div>
            </div>
          </div>

          <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-2.5 text-xs">
            <div class="text-xs font-bold uppercase tracking-wider text-slate-400 pb-2 border-b border-slate-800">
              Finansial, Reputasi & Manajemen
            </div>
            <div class="flex justify-between py-1 border-b border-slate-800/60">
              <span class="text-slate-400">Valuasi Klub</span>
              <span class="font-bold text-sky-400">{{ formatMoney(club.valuationIdr, store.currency) }}</span>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-800/60">
              <span class="text-slate-400">Harga 1% Saham</span>
              <span class="font-semibold text-amber-400">{{ formatMoney(club.valuationIdr / 100, store.currency) }}</span>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-800/60">
              <span class="text-slate-400">Kepemilikan Saham Kamu</span>
              <span class="font-bold text-emerald-400">{{ store.manager.clubOwnershipPct }}% {{ store.manager.isClubPresident ? '(Presiden)' : '' }}</span>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-800/60">
              <span class="text-slate-400">Sisa Budget Transfer / Sisa Gaji Mgg</span>
              <span class="font-semibold text-white">
                {{ formatMoney(club.budgetIdr, store.currency) }} /
                <span :class="store.userRemainingWageWeeklyIdr >= 0 ? 'text-amber-300' : 'text-rose-400'">
                  {{ formatMoney(store.userRemainingWageWeeklyIdr, store.currency) }}/mgg
                </span>
              </span>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-800/60">
              <span class="text-slate-400">Manajer / Presiden</span>
              <span class="font-semibold text-white">{{ store.manager.name }}</span>
            </div>
            <div class="flex justify-between py-1">
              <span class="text-slate-400">Reputasi & Loyalitas Suporter</span>
              <span class="font-bold text-white">{{ club.reputation }}/100 • {{ club.fanLoyalty }}/100</span>
            </div>
          </div>
        </div>

        <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-3 text-xs">
          <div class="font-bold text-slate-300 uppercase tracking-wider">Fasilitas Klub (Bintang 1–5)</div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <!-- Fasilitas Latihan -->
            <div class="p-3 rounded-lg bg-slate-900/70 border border-slate-800 flex items-center justify-between gap-3">
              <div>
                <div class="text-slate-400 text-[10px]">Fasilitas Latihan (Perkembangan Skuad)</div>
                <div class="text-base text-amber-400 tracking-widest mt-0.5">
                  {{ '★'.repeat(Math.min(5, Math.max(0, Math.round(club.trainingFacilities ?? 2)))) }}<span class="text-slate-700">{{ '☆'.repeat(5 - Math.min(5, Math.max(0, Math.round(club.trainingFacilities ?? 2)))) }}</span>
                </div>
                <div v-if="(club.trainingFacilities ?? 2) < 5" class="text-[10px] text-slate-400 mt-0.5">
                  Biaya Upgrade: <strong class="text-amber-300">{{ formatMoney(store.getFacilityUpgradeCost('training', club.trainingFacilities ?? 2), store.currency) }}</strong>
                </div>
              </div>

              <div class="shrink-0">
                <span
                  v-if="(club.trainingFacilities ?? 2) >= 5"
                  class="px-2.5 py-1 rounded bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold"
                >
                  Maksimal (5★)
                </span>
                <span
                  v-else-if="store.facilityRequests.some((r) => r.clubId === club?.id && r.type === 'training' && r.status === 'pending')"
                  class="px-2.5 py-1 rounded bg-amber-500/15 border border-amber-500/40 text-amber-300 text-[10px] font-bold"
                >
                  Menunggu Tanggapan
                </span>
                <span
                  v-else-if="store.facilityCooldownWeeks.training > 0 && !store.manager.isClubPresident"
                  class="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-slate-400 text-[10px] font-semibold"
                >
                  Cooldown ({{ store.facilityCooldownWeeks.training }} pkn)
                </span>
                <button
                  v-else
                  @click="showToast(store.upgradeClubFacility('training').message)"
                  :class="[
                    'px-3 py-1.5 rounded text-white text-[11px] font-bold cursor-pointer',
                    store.manager.isClubPresident ? 'bg-amber-600 hover:bg-amber-500' : 'bg-sky-600 hover:bg-sky-500',
                  ]"
                >
                  {{ store.manager.isClubPresident ? 'Upgrade' : 'Request Upgrade' }}
                </button>
              </div>
            </div>

            <!-- Fasilitas Akademi -->
            <div class="p-3 rounded-lg bg-slate-900/70 border border-slate-800 flex items-center justify-between gap-3">
              <div>
                <div class="text-slate-400 text-[10px]">Fasilitas Akademi (Kualitas Regen Muda)</div>
                <div class="text-base text-emerald-400 tracking-widest mt-0.5">
                  {{ '★'.repeat(Math.min(5, Math.max(0, Math.round(club.youthAcademy ?? 2)))) }}<span class="text-slate-700">{{ '☆'.repeat(5 - Math.min(5, Math.max(0, Math.round(club.youthAcademy ?? 2)))) }}</span>
                </div>
                <div v-if="(club.youthAcademy ?? 2) < 5" class="text-[10px] text-slate-400 mt-0.5">
                  Biaya Upgrade: <strong class="text-emerald-300">{{ formatMoney(store.getFacilityUpgradeCost('academy', club.youthAcademy ?? 2), store.currency) }}</strong>
                </div>
              </div>

              <div class="shrink-0">
                <span
                  v-if="(club.youthAcademy ?? 2) >= 5"
                  class="px-2.5 py-1 rounded bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold"
                >
                  Maksimal (5★)
                </span>
                <span
                  v-else-if="store.facilityRequests.some((r) => r.clubId === club?.id && r.type === 'academy' && r.status === 'pending')"
                  class="px-2.5 py-1 rounded bg-amber-500/15 border border-amber-500/40 text-amber-300 text-[10px] font-bold"
                >
                  Menunggu Tanggapan
                </span>
                <span
                  v-else-if="store.facilityCooldownWeeks.academy > 0 && !store.manager.isClubPresident"
                  class="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-slate-400 text-[10px] font-semibold"
                >
                  Cooldown ({{ store.facilityCooldownWeeks.academy }} pkn)
                </span>
                <button
                  v-else
                  @click="showToast(store.upgradeClubFacility('academy').message)"
                  :class="[
                    'px-3 py-1.5 rounded text-white text-[11px] font-bold cursor-pointer',
                    store.manager.isClubPresident ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-sky-600 hover:bg-sky-500',
                  ]"
                >
                  {{ store.manager.isClubPresident ? 'Upgrade' : 'Request Upgrade' }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-2 text-xs">
          <div class="font-bold text-amber-400 flex items-center gap-1.5">
            <Trophy class="w-4 h-4" /> Target Musim {{ store.seasonLabel }} (Dewan Direksi)
          </div>
          <p class="text-slate-200">{{ boardTargetText }}</p>
          <div class="text-slate-400 pt-1">
            Trofi Era Anda: {{ store.manager.trophies.length ? store.manager.trophies.join(', ') : 'Belum ada trofi.' }}
          </div>
        </div>

        <ClubHistoryPanel v-if="club" :club="club" />
      </template>

      <!-- ==================== TAB 5: STAF ==================== -->
      <template v-else-if="activeTab === 4">
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          <div
            v-for="st in store.clubStaff"
            :key="st.id"
            class="p-4 rounded-xl bg-[#111927] border border-slate-800 flex flex-col justify-between gap-3 text-xs"
          >
            <div class="space-y-1.5">
              <div class="flex items-center justify-between">
                <span class="px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30 font-bold text-[10px]">
                  {{ st.role }}
                </span>
                <span :class="['px-2 py-0.5 rounded font-bold border', getAttrColorClass(st.rating)]">
                  Rating {{ st.rating }}
                </span>
              </div>
              <div class="text-sm font-bold text-white">{{ st.name }}</div>
              <p class="text-[11px] text-slate-400">{{ st.effectText }}</p>
              <div class="text-[11px] text-slate-300 pt-1">
                Gaji: {{ formatMoney(st.wageMonthlyIdr, store.currency) }}/bln • Kontrak s/d {{ st.contractEndYear }}
              </div>
            </div>

            <div class="flex gap-2 pt-2 border-t border-slate-800">
              <button
                @click="handleExtendStaff(st.id)"
                class="flex-1 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold cursor-pointer"
              >
                Perpanjang
              </button>
              <button
                @click="handleFireStaff(st.id)"
                class="py-1.5 px-3 rounded bg-rose-950/60 hover:bg-rose-900/60 border border-rose-500/30 text-rose-300 font-semibold cursor-pointer"
              >
                Pecat
              </button>
            </div>
          </div>
        </div>
      </template>

      <!-- ==================== TAB 6: TROFI KLUB ==================== -->
      <template v-else-if="activeTab === 5">
        <ClubTrophiesPanel :club="club" />
      </template>

      <!-- ==================== TAB 7: AKADEMI ==================== -->
      <template v-else-if="activeTab === 6">
        <div class="bg-[#111927] border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div class="flex flex-wrap items-center gap-4">
            <div>
              Pemain Akademi: <strong class="text-white">{{ store.userAcademyPlayers.length }}</strong>
            </div>
            <div>
              Fasilitas Akademi:
              <span class="text-emerald-400 tracking-wider ml-1">
                {{ '★'.repeat(Math.min(5, Math.max(0, Math.round(club.youthAcademy ?? 2)))) }}<span class="text-slate-700">{{ '☆'.repeat(5 - Math.min(5, Math.max(0, Math.round(club.youthAcademy ?? 2)))) }}</span>
              </span>
            </div>
          </div>

          <div
            :class="[
              'px-3 py-1 rounded-lg border font-bold',
              squadCap.status === 'full'
                ? 'bg-rose-500/15 border-rose-500/50 text-rose-300'
                : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300',
            ]"
          >
            Skuad Utama: {{ squadCap.count }}/{{ squadCap.max }}
          </div>
        </div>

        <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th class="py-2.5 px-4">Nama</th>
                  <th class="py-2.5 px-3">Posisi & Role</th>
                  <th class="py-2.5 px-3 text-center">Umur</th>
                  <th class="py-2.5 px-3 text-center">Kaki</th>
                  <th class="py-2.5 px-3 text-center">Overall</th>
                  <th class="py-2.5 px-3 text-center">Potensi</th>
                  <th class="py-2.5 px-3 text-right">Nilai Pasar</th>
                  <th class="py-2.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr v-if="store.userAcademyPlayers.length === 0">
                  <td colspan="8" class="py-8 text-center text-slate-500">
                    Belum ada pemain di akademi saat ini. Bibit muda baru masuk setiap akhir musim.
                  </td>
                </tr>
                <tr v-for="ap in store.userAcademyPlayers" :key="ap.id" class="hover:bg-slate-800/40">
                  <td class="py-2.5 px-4">
                    <button @click="emit('viewPlayer', ap.id)" class="font-semibold text-white hover:text-emerald-400 cursor-pointer text-left">
                      {{ ap.name }}
                    </button>
                  </td>
                  <td class="py-2.5 px-3">
                    <span :class="['px-1.5 py-0.5 rounded text-[10px] font-bold border mr-1.5', getPositionBadgeClass(ap.position)]">
                      {{ ap.position }}
                    </span>
                    <span class="text-slate-400 text-[11px]">{{ ap.role }}</span>
                  </td>
                  <td class="py-2.5 px-3 text-center text-slate-300">{{ ap.age }} thn</td>
                  <td class="py-2.5 px-3 text-center text-slate-300">{{ ap.preferredFoot }}</td>
                  <td class="py-2.5 px-3 text-center">
                    <span class="px-2 py-0.5 rounded bg-slate-800 font-bold text-white">{{ ap.overall }}</span>
                  </td>
                  <td class="py-2.5 px-3 text-center">
                    <span class="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-bold">
                      {{ ap.potential }}
                    </span>
                  </td>
                  <td class="py-2.5 px-3 text-right font-semibold text-slate-200">
                    {{ formatMoney(ap.marketValueIdr, store.currency) }}
                  </td>
                  <td class="py-2.5 px-4 text-right">
                    <div class="flex items-center justify-end gap-2">
                      <button
                        v-if="developmentSquadMeta"
                        @click="handleMoveAcademyToDevelopmentSquad(ap.id)"
                        :title="`Pindahkan langsung ke ${developmentSquadMeta.label}`"
                        class="px-3 py-1 rounded-lg border border-sky-500/40 bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 text-[11px] font-bold cursor-pointer whitespace-nowrap"
                      >
                        {{ developmentSquadMeta.label }}
                      </button>
                      <button
                        @click="handlePromoteAcademyById(ap.id)"
                        :disabled="!squadCap.allowed"
                        :title="!squadCap.allowed ? `Skuad utama sudah mencapai batas maksimal ${squadCap.max} pemain` : 'Promosikan ke Skuad Utama'"
                        class="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-[11px] font-bold cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                      >
                        Promosikan
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>
      <template v-else-if="activeTab === 7">
        <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-3">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-sm font-bold text-white">{{ club?.name }} U21 ({{ store.userU21Players.length }} Pemain)</h3>
              <p class="text-[11px] text-slate-400">Premier League 2 • Status Development (Terpisah dari kuota Skuad Utama)</p>
            </div>
            <span class="px-2 py-1 rounded border border-sky-500/40 bg-sky-500/15 text-sky-300 text-[10px] font-bold">U21</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr><th class="py-2.5 px-3">XI / Sub</th><th class="py-2.5 px-3">No</th><th class="py-2.5 px-3">Nama Pemain</th><th class="py-2.5 px-3">Pos & Role</th><th class="py-2.5 px-3">Status Kontrak</th><th class="py-2.5 px-3 text-center">Umur</th><th class="py-2.5 px-3 text-center">OVR</th><th class="py-2.5 px-3 text-right">Nilai Pasar</th></tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr v-for="p in store.userU21Players" :key="p.id" @click="emit('viewPlayer', p.id)" class="hover:bg-slate-800/40 cursor-pointer">
                  <td class="py-2 px-3">{{ p.isStarter ? 'XI' : p.isBench ? 'Sub' : '-' }}</td>
                  <td class="py-2 px-3 font-mono text-slate-400">#{{ p.squadNumber }}</td>
                  <td class="py-2 px-3"><div class="flex items-center gap-2"><CountryFlag :country="p.nationality" size="xs" /><span class="font-semibold text-white">{{ p.name }}</span></div></td>
                  <td class="py-2 px-3">{{ p.position }} • {{ p.role }}</td>
                  <td class="py-2 px-3">
                    <span
                      :title="
                        p.contractType === 'academy' || p.contractType === 'uncontracted' || p.wageWeeklyIdr === 0
                          ? 'Dapat direkrut langsung tanpa biaya transfer'
                          : undefined
                      "
                      :class="[
                        'px-1.5 py-0.5 rounded text-[10px] font-semibold border',
                        p.contractType === 'pro' || (p.wageWeeklyIdr > 0 && p.contractType !== 'academy' && p.contractType !== 'uncontracted')
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : 'bg-amber-500/15 border-amber-500/40 text-amber-300',
                      ]"
                    >
                      {{
                        p.contractType === 'academy'
                          ? 'Kontrak Akademi'
                          : p.contractType === 'uncontracted' || p.wageWeeklyIdr === 0
                            ? 'Belum Dikontrak'
                            : 'Kontrak Pro'
                      }}
                    </span>
                  </td>
                  <td class="py-2 px-3 text-center">{{ p.age }}</td>
                  <td class="py-2 px-3 text-center font-bold text-white">{{ p.overall }}</td>
                  <td class="py-2 px-3 text-right">{{ formatCompactCurrency(p.marketValueIdr, store.currency) }}</td>
                </tr>
                <tr v-if="store.userU21Players.length === 0"><td colspan="8" class="p-4 text-center text-slate-500">Belum ada pemain U21 terdaftar.</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>

      <!-- ==================== TAB 9: SKUAD U20 (EPA ONE U20) ==================== -->
      <template v-else-if="activeTab === 8">
        <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-3">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-sm font-bold text-white">{{ club?.name }} U20 ({{ store.userU20Players.length }} Pemain)</h3>
              <p class="text-[11px] text-slate-400">{{ club?.league.startsWith('br_') ? 'CBF Brasileiro U20' : club?.league.startsWith('it_') ? 'Primavera 1' : 'EPA One U20' }} • Status Development (Terpisah dari kuota Skuad Utama)</p>
            </div>
            <span class="px-2 py-1 rounded border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 text-[10px] font-bold">U20</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr><th class="py-2.5 px-3">XI / Sub</th><th class="py-2.5 px-3">No</th><th class="py-2.5 px-3">Nama Pemain</th><th class="py-2.5 px-3">Pos & Role</th><th class="py-2.5 px-3">Status Kontrak</th><th class="py-2.5 px-3 text-center">Umur</th><th class="py-2.5 px-3 text-center">OVR</th><th class="py-2.5 px-3 text-right">Nilai Pasar</th></tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr v-for="p in store.userU20Players" :key="p.id" @click="emit('viewPlayer', p.id)" class="hover:bg-slate-800/40 cursor-pointer">
                  <td class="py-2 px-3">{{ p.isStarter ? 'XI' : p.isBench ? 'Sub' : '-' }}</td>
                  <td class="py-2 px-3 font-mono text-slate-400">#{{ p.squadNumber }}</td>
                  <td class="py-2 px-3"><div class="flex items-center gap-2"><CountryFlag :country="p.nationality" size="xs" /><span class="font-semibold text-white">{{ p.name }}</span></div></td>
                  <td class="py-2 px-3">{{ p.position }} • {{ p.role }}</td>
                  <td class="py-2 px-3">
                    <span
                      :title="
                        p.contractType === 'academy' || p.contractType === 'uncontracted' || p.wageWeeklyIdr === 0
                          ? 'Dapat direkrut langsung tanpa biaya transfer'
                          : undefined
                      "
                      :class="[
                        'px-1.5 py-0.5 rounded text-[10px] font-semibold border',
                        p.contractType === 'pro' || (p.wageWeeklyIdr > 0 && p.contractType !== 'academy' && p.contractType !== 'uncontracted')
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : 'bg-amber-500/15 border-amber-500/40 text-amber-300',
                      ]"
                    >
                      {{
                        p.contractType === 'academy'
                          ? 'Kontrak Akademi'
                          : p.contractType === 'uncontracted' || p.wageWeeklyIdr === 0
                            ? 'Belum Dikontrak'
                            : 'Kontrak Pro'
                      }}
                    </span>
                  </td>
                  <td class="py-2 px-3 text-center">{{ p.age }}</td>
                  <td class="py-2 px-3 text-center font-bold text-white">{{ p.overall }}</td>
                  <td class="py-2 px-3 text-right">{{ formatCompactCurrency(p.marketValueIdr, store.currency) }}</td>
                </tr>
                <tr v-if="store.userU20Players.length === 0"><td colspan="8" class="p-4 text-center text-slate-500">Belum ada pemain U20 terdaftar.</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>

      <!-- ==================== TAB 12: SKUAD U19 (U19 DFB-NACHWUCHSLIGA) ==================== -->
      <template v-else-if="activeTab === 13">
        <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-3">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-sm font-bold text-white">{{ club?.name }} O21 ({{ userO21Players.length }} Pemain)</h3>
              <p class="text-[11px] text-slate-400">O21 Divisie 1 (Najaarscompetitie & Voorjaarscompetitie) • Status Development</p>
            </div>
            <span class="px-2 py-1 rounded border border-orange-500/40 bg-orange-500/15 text-orange-300 text-[10px] font-bold">O21</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr><th class="py-2.5 px-3">XI / Sub</th><th class="py-2.5 px-3">No</th><th class="py-2.5 px-3">Nama Pemain</th><th class="py-2.5 px-3">Pos & Role</th><th class="py-2.5 px-3 text-center">Umur</th><th class="py-2.5 px-3 text-center">OVR</th><th class="py-2.5 px-3 text-right">Nilai Pasar</th></tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr v-for="p in userO21Players" :key="p.id" @click="emit('viewPlayer', p.id)" class="hover:bg-slate-800/40 cursor-pointer">
                  <td class="py-2 px-3">{{ p.isStarter ? 'XI' : p.isBench ? 'Sub' : '-' }}</td>
                  <td class="py-2 px-3 font-mono text-slate-400">#{{ p.squadNumber }}</td>
                  <td class="py-2 px-3"><div class="flex items-center gap-2"><CountryFlag :country="p.nationality" size="xs" /><span class="font-semibold text-white">{{ p.name }}</span></div></td>
                  <td class="py-2 px-3">{{ p.position }} • {{ p.role }}</td>
                  <td class="py-2 px-3 text-center">{{ p.age }}</td>
                  <td class="py-2 px-3 text-center font-bold text-amber-300">{{ p.overall }}</td>
                  <td class="py-2 px-3 text-right text-emerald-300">{{ formatMoney(p.marketValueIdr) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>

      <template v-else-if="activeTab === 11">
        <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-3">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-sm font-bold text-white">{{ club?.name }} U19 ({{ store.userU19Players.length }} Pemain)</h3>
              <p class="text-[11px] text-slate-400">U19 DFB-Nachwuchsliga - Championship Path • Status Development</p>
            </div>
            <span class="px-2 py-1 rounded border border-sky-500/40 bg-sky-500/15 text-sky-300 text-[10px] font-bold">U19</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr><th class="py-2.5 px-3">XI / Sub</th><th class="py-2.5 px-3">No</th><th class="py-2.5 px-3">Nama Pemain</th><th class="py-2.5 px-3">Pos & Role</th><th class="py-2.5 px-3">Status Kontrak</th><th class="py-2.5 px-3 text-center">Umur</th><th class="py-2.5 px-3 text-center">OVR</th><th class="py-2.5 px-3 text-right">Nilai Pasar</th></tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr v-for="p in store.userU19Players" :key="p.id" @click="emit('viewPlayer', p.id)" class="hover:bg-slate-800/40 cursor-pointer">
                  <td class="py-2 px-3">{{ p.isStarter ? 'XI' : p.isBench ? 'Sub' : '-' }}</td>
                  <td class="py-2 px-3 font-mono text-slate-400">#{{ p.squadNumber }}</td>
                  <td class="py-2 px-3"><div class="flex items-center gap-2"><CountryFlag :country="p.nationality" size="xs" /><span class="font-semibold text-white">{{ p.name }}</span></div></td>
                  <td class="py-2 px-3">{{ p.position }} • {{ p.role }}</td>
                  <td class="py-2 px-3">
                    <span
                      :title="
                        p.contractType === 'academy' || p.contractType === 'uncontracted' || p.wageWeeklyIdr === 0
                          ? 'Dapat direkrut langsung tanpa biaya transfer'
                          : undefined
                      "
                      :class="[
                        'px-1.5 py-0.5 rounded text-[10px] font-semibold border',
                        p.contractType === 'pro' || (p.wageWeeklyIdr > 0 && p.contractType !== 'academy' && p.contractType !== 'uncontracted')
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : 'bg-amber-500/15 border-amber-500/40 text-amber-300',
                      ]"
                    >
                      {{
                        p.contractType === 'academy'
                          ? 'Kontrak Akademi'
                          : p.contractType === 'uncontracted' || p.wageWeeklyIdr === 0
                            ? 'Belum Dikontrak'
                            : 'Kontrak Pro'
                      }}
                    </span>
                  </td>
                  <td class="py-2 px-3 text-center">{{ p.age }}</td>
                  <td class="py-2 px-3 text-center font-bold text-white">{{ p.overall }}</td>
                  <td class="py-2 px-3 text-right">{{ formatCompactCurrency(p.marketValueIdr, store.currency) }}</td>
                </tr>
                <tr v-if="store.userU19Players.length === 0"><td colspan="8" class="p-4 text-center text-slate-500">Belum ada pemain U19 terdaftar.</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>

      <!-- ==================== TAB 10: SKUAD U18 (PRINCE TAKAMADO U18) ==================== -->
      <template v-else-if="activeTab === 9">
        <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-3">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-sm font-bold text-white">{{ club?.name }} U18 ({{ store.userU18Players.length }} Pemain)</h3>
              <p class="text-[11px] text-slate-400">Prince Takamado U18 Premier League • Status Development (Terpisah dari kuota Skuad Utama)</p>
            </div>
            <span class="px-2 py-1 rounded border border-sky-500/40 bg-sky-500/15 text-sky-300 text-[10px] font-bold">U18</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr><th class="py-2.5 px-3">XI / Sub</th><th class="py-2.5 px-3">No</th><th class="py-2.5 px-3">Nama Pemain</th><th class="py-2.5 px-3">Pos & Role</th><th class="py-2.5 px-3">Status Kontrak</th><th class="py-2.5 px-3 text-center">Umur</th><th class="py-2.5 px-3 text-center">OVR</th><th class="py-2.5 px-3 text-right">Nilai Pasar</th></tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr v-for="p in store.userU18Players" :key="p.id" @click="emit('viewPlayer', p.id)" class="hover:bg-slate-800/40 cursor-pointer">
                  <td class="py-2 px-3">{{ p.isStarter ? 'XI' : p.isBench ? 'Sub' : '-' }}</td>
                  <td class="py-2 px-3 font-mono text-slate-400">#{{ p.squadNumber }}</td>
                  <td class="py-2 px-3"><div class="flex items-center gap-2"><CountryFlag :country="p.nationality" size="xs" /><span class="font-semibold text-white">{{ p.name }}</span></div></td>
                  <td class="py-2 px-3">{{ p.position }} • {{ p.role }}</td>
                  <td class="py-2 px-3">
                    <span
                      :title="
                        p.contractType === 'academy' || p.contractType === 'uncontracted' || p.wageWeeklyIdr === 0
                          ? 'Dapat direkrut langsung tanpa biaya transfer'
                          : undefined
                      "
                      :class="[
                        'px-1.5 py-0.5 rounded text-[10px] font-semibold border',
                        p.contractType === 'pro' || (p.wageWeeklyIdr > 0 && p.contractType !== 'academy' && p.contractType !== 'uncontracted')
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : 'bg-amber-500/15 border-amber-500/40 text-amber-300',
                      ]"
                    >
                      {{
                        p.contractType === 'academy'
                          ? 'Kontrak Akademi'
                          : p.contractType === 'uncontracted' || p.wageWeeklyIdr === 0
                            ? 'Belum Dikontrak'
                            : 'Kontrak Pro'
                      }}
                    </span>
                  </td>
                  <td class="py-2 px-3 text-center">{{ p.age }}</td>
                  <td class="py-2 px-3 text-center font-bold text-white">{{ p.overall }}</td>
                  <td class="py-2 px-3 text-right">{{ formatCompactCurrency(p.marketValueIdr, store.currency) }}</td>
                </tr>
                <tr v-if="store.userU18Players.length === 0"><td colspan="8" class="p-4 text-center text-slate-500">Belum ada pemain U18 terdaftar.</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>

      <!-- ==================== TAB 11: SKUAD B (TIM SATELIT SPANYOL) ==================== -->
      <template v-else-if="activeTab === 10">
        <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-3">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-sm font-bold text-white">{{ club?.bTeamId ? (store.clubMap[club.bTeamId]?.name ?? `${club?.name} B`) : `${club?.name} B` }} ({{ store.userBTeamPlayers.length }} Pemain)</h3>
              <p class="text-[11px] text-slate-400">Tim Satelit / Cadangan • Terpisah dari kuota Skuad Utama</p>
            </div>
            <span class="px-2 py-1 rounded border border-amber-500/40 bg-amber-500/15 text-amber-300 text-[10px] font-bold">Skuad B</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr><th class="py-2.5 px-3">XI / Sub</th><th class="py-2.5 px-3">No</th><th class="py-2.5 px-3">Nama Pemain</th><th class="py-2.5 px-3">Pos & Role</th><th class="py-2.5 px-3">Status Kontrak</th><th class="py-2.5 px-3 text-center">Umur</th><th class="py-2.5 px-3 text-center">OVR</th><th class="py-2.5 px-3 text-right">Nilai Pasar</th></tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr v-for="p in store.userBTeamPlayers" :key="p.id" @click="emit('viewPlayer', p.id)" class="hover:bg-slate-800/40 cursor-pointer">
                  <td class="py-2 px-3">{{ p.isStarter ? 'XI' : p.isBench ? 'Sub' : '-' }}</td>
                  <td class="py-2 px-3 font-mono text-slate-400">#{{ p.squadNumber }}</td>
                  <td class="py-2 px-3"><div class="flex items-center gap-2"><CountryFlag :country="p.nationality" size="xs" /><span class="font-semibold text-white">{{ p.name }}</span></div></td>
                  <td class="py-2 px-3">{{ p.position }} • {{ p.role }}</td>
                  <td class="py-2 px-3">
                    <span
                      :title="
                        p.contractType === 'academy' || p.contractType === 'uncontracted' || p.wageWeeklyIdr === 0
                          ? 'Dapat direkrut langsung tanpa biaya transfer'
                          : undefined
                      "
                      :class="[
                        'px-1.5 py-0.5 rounded text-[10px] font-semibold border',
                        p.contractType === 'pro' || (p.wageWeeklyIdr > 0 && p.contractType !== 'academy' && p.contractType !== 'uncontracted')
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : 'bg-amber-500/15 border-amber-500/40 text-amber-300',
                      ]"
                    >
                      {{
                        p.contractType === 'academy'
                          ? 'Kontrak Akademi'
                          : p.contractType === 'uncontracted' || p.wageWeeklyIdr === 0
                            ? 'Belum Dikontrak'
                            : 'Kontrak Pro'
                      }}
                    </span>
                  </td>
                  <td class="py-2 px-3 text-center">{{ p.age }}</td>
                  <td class="py-2 px-3 text-center font-bold text-white">{{ p.overall }}</td>
                  <td class="py-2 px-3 text-right">{{ formatCompactCurrency(p.marketValueIdr, store.currency) }}</td>
                </tr>
                <tr v-if="store.userBTeamPlayers.length === 0"><td colspan="8" class="p-4 text-center text-slate-500">Belum ada pemain Skuad B terdaftar.</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>
      <template v-else-if="activeTab === 12 && club">
        <ClubTransfersPanel :club-id="club.id" @view-player="emit('viewPlayer', $event)" />
      </template>
    </div>

    <!-- GLOBAL FOOTER ACTIONS -->
    <div class="px-4 py-2.5 bg-[#121928] border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
      <template v-if="activeTab === 0">
        <div class="flex flex-wrap gap-2">
          <button
            @click="activeTab = 1"
            class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowRightLeft class="w-3.5 h-3.5 text-sky-400" /> Tukar Pemain (Taktik)
          </button>
        </div>
      </template>

      <template v-else-if="activeTab === 1">
        <div class="flex flex-wrap gap-2">
          <button
            @click="saveTactics"
            class="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
          >
            <CheckCircle2 class="w-3.5 h-3.5" /> Simpan Taktik
          </button>
          <button
            @click="store.autoPickBestXI(); showToast('Starting XI & 7 Cadangan terbaik dipilih otomatis!')"
            class="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles class="w-3.5 h-3.5" /> Otomatis Pilih XI Terbaik
          </button>
          <button
            @click="setPieceDraft = { ...store.setPieces }; showSetPieceModal = true"
            class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer"
          >
            <Shield class="w-3.5 h-3.5 text-amber-400" /> Instruksi Bola Mati
          </button>
        </div>
      </template>

      <template v-else-if="activeTab === 4">
        <button
          @click="showStaffMarket = true"
          class="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
        >
          <Briefcase class="w-3.5 h-3.5" /> Cari Staf Baru
        </button>
      </template>

      <div v-else class="text-xs text-slate-400 flex items-center gap-1.5">
        <Calendar class="w-3.5 h-3.5 text-emerald-400" /> Musim {{ store.seasonLabel }} • {{ club.name }}
      </div>
    </div>

    <!-- SET PIECE TAKERS MODAL -->
    <div v-if="showSetPieceModal" class="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="w-full max-w-md bg-[#101827] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
        <div class="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div class="text-sm font-bold text-white">Instruksi Bola Mati & Kapten</div>
          <button @click="showSetPieceModal = false" class="p-1 rounded hover:bg-slate-800 text-slate-400 cursor-pointer">
            <X class="w-4 h-4" />
          </button>
        </div>
        <div class="p-5 space-y-3 text-xs">
          <div>
            <label class="block text-slate-400 mb-1">Kapten Tim</label>
            <select v-model="setPieceDraft.captainId" class="w-full px-3 py-2 rounded bg-slate-900 border border-slate-700 text-white">
              <option :value="null">Otomatis</option>
              <option v-for="p in store.userSquad" :key="p.id" :value="p.id">{{ p.name }} ({{ p.position }})</option>
            </select>
          </div>
          <div>
            <label class="block text-slate-400 mb-1">Eksekutor Penalti</label>
            <select v-model="setPieceDraft.penaltyId" class="w-full px-3 py-2 rounded bg-slate-900 border border-slate-700 text-white">
              <option :value="null">Otomatis</option>
              <option v-for="p in store.userSquad" :key="p.id" :value="p.id">{{ p.name }} ({{ p.position }})</option>
            </select>
          </div>
          <div>
            <label class="block text-slate-400 mb-1">Eksekutor Tendangan Bebas</label>
            <select v-model="setPieceDraft.freeKickId" class="w-full px-3 py-2 rounded bg-slate-900 border border-slate-700 text-white">
              <option :value="null">Otomatis</option>
              <option v-for="p in store.userSquad" :key="p.id" :value="p.id">{{ p.name }} ({{ p.position }})</option>
            </select>
          </div>
          <button @click="saveSetPieces" class="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer">
            Simpan Instruksi
          </button>
        </div>
      </div>
    </div>

    <!-- STAFF MARKET MODAL -->
    <div v-if="showStaffMarket" class="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="w-full max-w-2xl bg-[#101827] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
        <div class="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div class="text-sm font-bold text-white">Bursa Staf Kepelatihan & Medis</div>
          <button @click="showStaffMarket = false" class="p-1 rounded hover:bg-slate-800 text-slate-400 cursor-pointer">
            <X class="w-4 h-4" />
          </button>
        </div>
        <div class="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-96 overflow-y-auto text-xs">
          <div
            v-for="cand in store.staffMarket"
            :key="cand.id"
            class="p-3 rounded-xl bg-slate-900/70 border border-slate-800 flex flex-col justify-between gap-2"
          >
            <div>
              <div class="flex justify-between items-center mb-1">
                <span class="font-bold text-sky-300">{{ cand.role }}</span>
                <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">Rating {{ cand.rating }}</span>
              </div>
              <div class="text-sm font-bold text-white">{{ cand.name }}</div>
              <p class="text-[11px] text-slate-400 mt-0.5">{{ cand.effectText }}</p>
              <div class="text-[11px] text-amber-400 mt-1">{{ formatMoney(cand.wageMonthlyIdr, store.currency) }} / bulan</div>
            </div>
            <button @click="handleHireStaff(cand.id)" class="w-full py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer">
              Rekrut Staf
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
