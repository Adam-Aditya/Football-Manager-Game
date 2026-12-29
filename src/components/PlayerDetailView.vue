<script setup lang="ts">
import { computed, ref } from 'vue'
import { POSITIONS } from '../data/positions'
import { useGameStore } from '../stores/gameStore'
import type { AchievementCategory, Club, Player, PositionCode } from '../types/game'
import {
  formatMoney,
  getAttrColorClass,
  getLeagueLabel,
  getPositionBadgeClass,
  getRatingColorClass,
} from '../utils/formatters'
import {
  getDisplayNationalTeamLevel,
  getNationalTeamBreakdownRows,
} from '../utils/internationalEngine'
import {
  canSignWithoutClubNegotiation,
  getClubEmergencyShortageStatus,
  isEflOrBelowLeague,
  isEnglishHomegrownLeague,
  isEuOrExemptPlayer,
  isHomegrownEnglandWales,
  isItalyLeague,
  isNonEuItaly,
  isNonEuSpain,
  isSpanishNonEuLeague,
  isU21ExemptFromEnglishQuota,
  isU22ExemptItaly,
  isUncontractedDevelopmentPlayer,
} from '../utils/leagueRegulations'
import ClubBadge from './ClubBadge.vue'
import CountryFlag from './CountryFlag.vue'
import TransferNegotiationModal from './TransferNegotiationModal.vue'
import {
  ChevronLeft,
  ChevronUp,
  ChevronDown,
  Trophy,
  ThumbsUp,
  ThumbsDown,
  GitCompare,
  Bookmark,
  MessageSquare,
  Handshake,
  Filter,
  User,
  X,
  Star,
  Compass,
  TrendingUp,
  TrendingDown,
} from 'lucide-vue-next'

const props = defineProps<{
  playerId: string
}>()

const emit = defineEmits<{
  (e: 'back'): void
  (e: 'viewClub', clubId: string): void
  (e: 'advance'): void
}>()

const store = useGameStore()

type PlayerTabKey = 'profile' | 'personal' | 'development' | 'market' | 'history' | 'transfers' | 'achievements'
const activeTabKey = ref<PlayerTabKey>('profile')

// Modals & Interactive States
const showCompareModal = ref(false)
const compareTargetId = ref<string>('')
const showTalkModal = ref(false)
const talkFeedback = ref<string | null>(null)
const showNegotiation = ref(false)
const loanToast = ref<string | null>(null)

function handleToggleLoanListed() {
  if (!player.value) return
  loanToast.value = store.toggleLoanListed(player.value.id).message
  setTimeout(() => (loanToast.value = null), 2600)
}

function handleDemoteToU21() {
  if (!player.value) return
  const res = store.demotePlayerToU21(player.value.id)
  loanToast.value = res.message
  setTimeout(() => (loanToast.value = null), 2600)
}

function handlePromoteU21() {
  if (!player.value) return
  const res = store.promoteU21Player(player.value.id)
  loanToast.value = res.message
  setTimeout(() => (loanToast.value = null), 2600)
}

function handleDemoteToU20() {
  if (!player.value) return
  const res = store.demotePlayerToU20(player.value.id)
  loanToast.value = res.message
  setTimeout(() => (loanToast.value = null), 2600)
}

function handlePromoteU20() {
  if (!player.value) return
  const res = store.promoteU20Player(player.value.id)
  loanToast.value = res.message
  setTimeout(() => (loanToast.value = null), 2600)
}

function handleDemoteToU19() {
  if (!player.value) return
  const res = store.demotePlayerToU19(player.value.id)
  loanToast.value = res.message
  setTimeout(() => (loanToast.value = null), 2600)
}

function handlePromoteU19() {
  if (!player.value) return
  const res = store.promoteU19Player(player.value.id)
  loanToast.value = res.message
  setTimeout(() => (loanToast.value = null), 2600)
}

function handleDemoteToU18() {
  if (!player.value) return
  const res = store.demotePlayerToU18(player.value.id)
  loanToast.value = res.message
  setTimeout(() => (loanToast.value = null), 2600)
}

function handlePromoteU18() {
  if (!player.value) return
  const res = store.promoteU18Player(player.value.id)
  loanToast.value = res.message
  setTimeout(() => (loanToast.value = null), 2600)
}

function handleDemoteToBTeam() {
  if (!player.value) return
  const res = store.demotePlayerToBTeam(player.value.id)
  loanToast.value = res.message
  setTimeout(() => (loanToast.value = null), 2600)
}

function handlePromoteBTeam() {
  if (!player.value) return
  const res = store.promoteBTeamPlayer(player.value.id)
  loanToast.value = res.message
  setTimeout(() => (loanToast.value = null), 2600)
}

function handleToggleTransferListed() {
  if (!player.value) return
  loanToast.value = store.toggleTransferListed(player.value.id).message
  setTimeout(() => (loanToast.value = null), 2600)
}

function handleSignProContract() {
  if (!player.value) return
  const res = store.signOwnDevelopmentPlayerPro(player.value.id)
  loanToast.value = res.message
  setTimeout(() => (loanToast.value = null), 3000)
}
const showScoutReportModal = ref(false)
const achievementFilter = ref<'all' | 'trophy' | 'individual' | 'negative'>('all')

const player = computed(() => store.players.find((p) => p.id === props.playerId))
const club = computed(() => (player.value?.clubId ? store.clubMap[player.value.clubId] : null))
const isOwnPlayer = computed(() => {
  const userClubId = store.manager.clubId
  if (!userClubId || !player.value) return false
  const pClubId = player.value.clubId
  if (!pClubId) return false
  if (pClubId === userClubId) return true
  if (
    pClubId === `${userClubId}-u21` ||
    pClubId === `${userClubId}-u20` ||
    pClubId === `${userClubId}-proyeccion` ||
    pClubId === `${userClubId}-u19` ||
    pClubId === `${userClubId}-u18`
  ) {
    return true
  }
  const userClub = store.userClub
  if (userClub?.bTeamId && pClubId === userClub.bTeamId) return true
  if (userClub?.u21TeamId && pClubId === userClub.u21TeamId) return true
  if (userClub?.u20TeamId && pClubId === userClub.u20TeamId) return true
  if (userClub?.u18TeamId && pClubId === userClub.u18TeamId) return true
  if (club.value?.parentClubId === userClubId) return true
  return false
})
const hasU21Team = computed(
  () =>
    Boolean(player.value && (store.hasU21TeamForClub(player.value.clubId ?? '') || Boolean(player.value.isU21Team)))
)
const hasU20Team = computed(
  () =>
    Boolean(
      player.value &&
        (store.hasU20TeamForClub(player.value.clubId ?? '') ||
          (Boolean(store.manager.clubId) && store.hasU20TeamForClub(store.manager.clubId) && Boolean(player.value.isU20Team)))
    )
)
const hasU19Team = computed(
  () =>
    Boolean(
      player.value &&
        (store.hasU19TeamForClub(player.value.clubId ?? '') ||
          (Boolean(store.manager.clubId) &&
            store.hasU19TeamForClub(store.manager.clubId) &&
            (Boolean(player.value.isU19Team) || club.value?.league === 'de_u19_nachwuchsliga')))
    )
)
const hasU18Team = computed(
  () =>
    Boolean(
      player.value &&
        (store.hasU18TeamForClub(player.value.clubId ?? '') ||
          (Boolean(store.manager.clubId) && store.hasU18TeamForClub(store.manager.clubId) && Boolean(player.value.isU18Team)))
    )
)
const isU21Player = computed(
  () => Boolean(player.value?.isU21Team) || club.value?.league === 'en_premier_league_2'
)
const isU20Player = computed(
  () =>
    Boolean(player.value?.isU20Team) ||
    club.value?.league === 'id_epa_one_u20' ||
    club.value?.league === 'br_cbf_u20' ||
    club.value?.league === 'it_primavera_1' ||
    club.value?.league === 'ar_proyeccion'
)
const isU19Player = computed(
  () => Boolean(player.value?.isU19Team) || club.value?.league === 'de_u19_nachwuchsliga'
)
const isU18Player = computed(
  () => Boolean(player.value?.isU18Team) || club.value?.league === 'jp_prince_takamado_u18'
)
const emergencyShortage = computed(() => getClubEmergencyShortageStatus(store.userClub, store.players))
const hasBTeam = computed(() => Boolean(store.manager.clubId && store.hasBTeamForClub(store.manager.clubId)))
const isBTeamPlayer = computed(() => {
  const userClub = store.userClub
  if (!player.value || !userClub?.hasBTeam || !userClub.bTeamId) return false
  return player.value.clubId === userClub.bTeamId || Boolean(player.value.isBTeam)
})
const isUncontractedDev = computed(() =>
  player.value ? isUncontractedDevelopmentPlayer(player.value, club.value) : false
)
const canSignDirect = computed(() =>
  player.value ? canSignWithoutClubNegotiation(player.value, club.value) : false
)
const canMakeOffer = computed(
  () =>
    Boolean(player.value?.clubId) &&
    !isOwnPlayer.value &&
    player.value?.contractStatus !== 'on_loan'
)

const tabList = computed<{ key: PlayerTabKey; label: string }[]>(() => {
  const base: { key: PlayerTabKey; label: string }[] = [
    { key: 'profile', label: 'Profil Pemain' },
    { key: 'personal', label: 'Pribadi Pemain' },
  ]
  if (isOwnPlayer.value) {
    base.push({ key: 'development', label: 'Perkembangan' })
  }
  base.push(
    { key: 'market', label: 'Nilai Pasar' },
    { key: 'history', label: 'Riwayat Pemain' },
    { key: 'transfers', label: 'Riwayat Transfer' },
    { key: 'achievements', label: 'Pencapaian Pemain' }
  )
  return base
})

const activeTabIdx = computed(() => {
  const idx = tabList.value.findIndex((t) => t.key === activeTabKey.value)
  return idx >= 0 ? idx : 0
})

const headScout = computed(() => store.clubStaff.find((s) => s.role === 'Kepala Pemandu Bakat'))
const scoutReport = computed(() => (player.value ? store.playerScoutReports[player.value.id] : undefined))

const developmentAnalysis = computed(() => {
  const p = player.value
  if (!p) return null
  const scoutRating = headScout.value?.rating ?? 58
  const spread = scoutRating >= 85 ? 1 : scoutRating >= 70 ? 3 : 5
  const potMin = Math.max(p.overall, p.potential - spread)
  const potMax = Math.min(99, p.potential + Math.floor(spread / 2))
  const potStars = p.potential >= 84 ? 5 : p.potential >= 77 ? 4 : p.potential >= 70 ? 3 : p.potential >= 62 ? 2 : 1

  let phase = 'Di Puncak Performa'
  let phaseCls = 'text-emerald-400'
  if (p.age <= 22 && p.potential > p.overall + 3) {
    phase = 'Sedang Berkembang Pesat'
    phaseCls = 'text-sky-400'
  } else if (p.age <= 26 && p.potential > p.overall) {
    phase = 'Mendekati Puncak'
    phaseCls = 'text-emerald-300'
  } else if (p.age >= 32) {
    phase = 'Mulai Menurun'
    phaseCls = 'text-amber-400'
  }

  const base = p.baselineAttributes ?? p.attributes
  const attrChanges = posAttrs.value.map((attr) => {
    const cur = p.attributes[attr] ?? 60
    const prev = base[attr] ?? cur
    return { attr, cur, diff: cur - prev }
  })

  const sortedAttrs = Object.entries(p.attributes).sort((a, b) => b[1] - a[1])
  const pros = sortedAttrs.slice(0, 3).map(([k, v]) => `${k} unggul (${v}) mendukung peran ${p.role}`)
  const cons = sortedAttrs.slice(-2).map(([k, v]) => `${k} masih perlu latihan tambahan (${v})`)

  let recommendation = `Pertahankan ${p.name} sebagai ${p.role} (${p.position}) dan jaga menit bermainnya.`
  if (p.isAcademy) {
    recommendation = `Pemain akademi potensial (${potMin}–${potMax}). Pertimbangkan promosi jika ada slot skuad utama atau terus asah di akademi.`
  } else if (p.age <= 21 && p.stats.appearances < 4) {
    recommendation = `Beri menit bermain lebih banyak dari bangku cadangan atau pertimbangkan dipinjamkan agar perkembangannya optimal.`
  } else if (p.age >= 32) {
    recommendation = `Fokuskan pada rotasi strategis dan peran mentor bagi pemain muda di lini ${p.position}.`
  }

  return {
    scoutRating,
    potMin,
    potMax,
    potStars,
    phase,
    phaseCls,
    trainStars: club.value?.trainingFacilities ?? 2,
    attrChanges,
    pros,
    cons,
    recommendation,
  }
})
const isInScrapbook = computed(() =>
  player.value ? store.scrapbookPlayerIds.includes(player.value.id) : false
)

const ageDescriptor = computed(() => {
  if (!player.value) return ''
  if (player.value.age <= 21) return 'Pemain Muda'
  if (player.value.age >= 31) return 'Pemain Veteran'
  return 'Pemain Matang'
})

const moraleLabel = computed(() => {
  const m = player.value?.morale ?? 75
  if (m >= 80) return { text: 'Bagus', cls: 'text-emerald-400' }
  if (m >= 60) return { text: 'Normal', cls: 'text-sky-300' }
  return { text: 'Buruk', cls: 'text-rose-400' }
})

const seasonAvgRating = computed(() => {
  const p = player.value
  if (!p || p.stats.appearances === 0) return '-'
  return (p.stats.ratingSum / p.stats.appearances).toFixed(2)
})

const recentFormStr = computed(() => {
  const arr = player.value?.recentRatings ?? []
  return arr.length > 0 ? arr.join('-') : '-'
})

const posAttrs = computed(() => {
  if (!player.value) return []
  return POSITIONS[player.value.position].attributes
})

// Pitch Coordinates for Mini-Pitch (x%, y% top-down: ST top, GK bottom)
const PITCH_COORDS: Record<PositionCode, { x: number; y: number }> = {
  ST: { x: 50, y: 14 },
  LW: { x: 18, y: 22 },
  RW: { x: 82, y: 22 },
  AM: { x: 50, y: 32 },
  WM: { x: 18, y: 48 },
  CM: { x: 50, y: 50 },
  DM: { x: 50, y: 65 },
  LB: { x: 18, y: 74 },
  RB: { x: 82, y: 74 },
  CB: { x: 50, y: 78 },
  GK: { x: 50, y: 91 },
}

// Career history including idempotent reconstruction of any missing past-season clubs from transferHistory
const displayCareerHistory = computed(() => {
  const p = player.value
  if (!p) return []
  const base = [...(p.careerHistory ?? [])]
  const trList = p.transferHistory ?? []
  if (trList.length === 0) return base

  const bySeason = new Map<string, typeof trList>()
  for (const tr of trList) {
    if (!tr.season || tr.season === store.seasonLabel) continue
    let arr = bySeason.get(tr.season)
    if (!arr) {
      arr = []
      bySeason.set(tr.season, arr)
    }
    arr.push(tr)
  }

  for (const [season, list] of bySeason.entries()) {
    const chrono = [...list].reverse()
    const ensureClubRow = (cid: string | null, cname: string, isLoan: boolean) => {
      if (!cid) return
      const exists = base.some(
        (r) =>
          r.season === season &&
          r.clubId === cid &&
          (Boolean(r.isLoan) === isLoan || (!isLoan && r.isLoan === undefined))
      )
      if (exists) return
      const cObj = store.clubMap[cid]
      base.push({
        season,
        clubId: cid,
        clubName: cObj?.name ?? cname.replace(/\s*\((Pinjaman|Kembali(?: dari Pinjaman)?)\)$/i, ''),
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
        ensureClubRow(tr.fromClubId, tr.fromClubName, false)
        ensureClubRow(tr.toClubId, tr.toClubName, true)
      } else if (tr.transferType === 'loan_return') {
        ensureClubRow(tr.fromClubId, tr.fromClubName, true)
        ensureClubRow(tr.toClubId, tr.toClubName, false)
      } else {
        ensureClubRow(tr.fromClubId, tr.fromClubName, false)
        ensureClubRow(tr.toClubId, tr.toClubName, false)
      }
    }
  }

  return base.sort((a, b) => a.season.localeCompare(b.season))
})

// Current season live rows (all club stints in active season, even with 0 apps)
const currentSeasonLiveRows = computed(() => {
  const p = player.value
  if (!p) return []
  const stints = (p.currentSeasonStints ?? []).filter((s) => Boolean(s.clubId))
  if (stints.length > 0) {
    return stints.map((s) => ({
      season: store.seasonLabel,
      clubId: s.clubId,
      clubName: store.clubMap[s.clubId]?.name ?? s.clubName,
      isLoan: s.isLoan,
      apps: s.apps,
      goalsOrConceded: s.goalsOrConceded,
      cleanSheets: s.cleanSheets,
      assists: s.assists,
      yellow: s.yellow,
      red: s.red,
      avgRating: s.apps > 0 ? Number((s.ratingSum / s.apps).toFixed(2)) : 0,
      ratingSum: s.ratingSum,
    }))
  }

  // Fallback: reconstruct active-season clubs from transferHistory + current club
  const activeTransfers = (p.transferHistory ?? []).filter((tr) => tr.season === store.seasonLabel).reverse()
  const rows: Array<{
    season: string
    clubId: string | null
    clubName: string
    isLoan: boolean
    apps: number
    goalsOrConceded: number
    cleanSheets: number
    assists: number
    yellow: number
    red: number
    avgRating: number
    ratingSum: number
  }> = []
  const pushLive = (cid: string | null, cname: string, isLoan: boolean) => {
    if (!cid) return
    if (rows.some((r) => r.clubId === cid && r.isLoan === isLoan)) return
    rows.push({
      season: store.seasonLabel,
      clubId: cid,
      clubName: store.clubMap[cid]?.name ?? cname.replace(/\s*\((Pinjaman|Kembali(?: dari Pinjaman)?)\)$/i, ''),
      isLoan,
      apps: 0,
      goalsOrConceded: 0,
      cleanSheets: 0,
      assists: 0,
      yellow: 0,
      red: 0,
      avgRating: 0,
      ratingSum: 0,
    })
  }
  for (const tr of activeTransfers) {
    if (tr.transferType === 'loan') {
      pushLive(tr.fromClubId, tr.fromClubName, false)
      pushLive(tr.toClubId, tr.toClubName, true)
    } else if (tr.transferType === 'loan_return') {
      pushLive(tr.fromClubId, tr.fromClubName, true)
      pushLive(tr.toClubId, tr.toClubName, false)
    } else {
      pushLive(tr.fromClubId, tr.fromClubName, false)
      pushLive(tr.toClubId, tr.toClubName, false)
    }
  }
  const activeClub = club.value
  if (activeClub) {
    const isLoan = p.contractStatus === 'on_loan'
    const existing = rows.find((r) => r.clubId === activeClub.id && r.isLoan === isLoan)
    if (existing) {
      existing.apps = p.stats.appearances
      existing.goalsOrConceded =
        p.position === 'GK'
          ? p.seasonBreakdown.league.goalsOrConceded + p.seasonBreakdown.cup.goalsOrConceded
          : p.stats.goals
      existing.cleanSheets = p.stats.cleanSheets
      existing.assists = p.stats.assists
      existing.yellow = p.stats.yellowCards
      existing.red = p.stats.redCards
      existing.avgRating = p.stats.appearances > 0 ? Number((p.stats.ratingSum / p.stats.appearances).toFixed(2)) : 0
      existing.ratingSum = p.stats.ratingSum
    } else {
      rows.push({
        season: store.seasonLabel,
        clubId: activeClub.id,
        clubName: activeClub.name,
        isLoan,
        apps: p.stats.appearances,
        goalsOrConceded:
          p.position === 'GK'
            ? p.seasonBreakdown.league.goalsOrConceded + p.seasonBreakdown.cup.goalsOrConceded
            : p.stats.goals,
        cleanSheets: p.stats.cleanSheets,
        assists: p.stats.assists,
        yellow: p.stats.yellowCards,
        red: p.stats.redCards,
        avgRating: p.stats.appearances > 0 ? Number((p.stats.ratingSum / p.stats.appearances).toFixed(2)) : 0,
        ratingSum: p.stats.ratingSum,
      })
    }
  } else if (rows.length === 0) {
    rows.push({
      season: store.seasonLabel,
      clubId: null,
      clubName: 'Free Agent',
      isLoan: false,
      apps: p.stats.appearances,
      goalsOrConceded:
        p.position === 'GK'
          ? p.seasonBreakdown.league.goalsOrConceded + p.seasonBreakdown.cup.goalsOrConceded
          : p.stats.goals,
      cleanSheets: p.stats.cleanSheets,
      assists: p.stats.assists,
      yellow: p.stats.yellowCards,
      red: p.stats.redCards,
      avgRating: p.stats.appearances > 0 ? Number((p.stats.ratingSum / p.stats.appearances).toFixed(2)) : 0,
      ratingSum: p.stats.ratingSum,
    })
  }
  return rows
})

// Career History Totals
const careerTotals = computed(() => {
  const rows = displayCareerHistory.value
  const liveRows = currentSeasonLiveRows.value
  const apps = rows.reduce((s, r) => s + r.apps, 0) + liveRows.reduce((s, r) => s + r.apps, 0)
  const goalsOrConceded =
    rows.reduce((s, r) => s + r.goalsOrConceded, 0) +
    liveRows.reduce((s, r) => s + r.goalsOrConceded, 0)
  const assists = rows.reduce((s, r) => s + r.assists, 0) + liveRows.reduce((s, r) => s + r.assists, 0)
  const cleanSheets =
    rows.reduce((s, r) => s + (r.cleanSheets ?? 0), 0) +
    liveRows.reduce((s, r) => s + (r.cleanSheets ?? 0), 0)
  const yellow = rows.reduce((s, r) => s + r.yellow, 0) + liveRows.reduce((s, r) => s + r.yellow, 0)
  const red = rows.reduce((s, r) => s + r.red, 0) + liveRows.reduce((s, r) => s + r.red, 0)
  const totalRatingWeighted =
    rows.reduce((s, r) => s + r.avgRating * r.apps, 0) +
    liveRows.reduce((s, r) => s + r.ratingSum, 0)
  const avgRating = apps > 0 ? (totalRatingWeighted / apps).toFixed(2) : '-'
  return { apps, goalsOrConceded, cleanSheets, assists, yellow, red, avgRating }
})

function getDomesticCupLabel(c?: Club | null): string {
  if (!c) return 'Piala Domestik'
  const lg = c.league
  if (lg === 'super_league' || lg === 'championship') return 'I.League Cup'
  if (lg === 'en_premier_league' || lg === 'en_championship' || lg === 'en_league_one' || lg === 'en_league_two') {
    return 'FA Cup / Carabao Cup'
  }
  if (lg === 'en_national_league' || lg === 'en_national_league_north' || lg === 'en_national_league_south') {
    return 'FA Cup'
  }
  if (lg === 'jp_j1_league' || lg === 'jp_j2_league' || lg === 'jp_j3_league') {
    return "Emperor's Cup / J.League Cup"
  }
  if (lg === 'jp_jfl') return "Emperor's Cup"
  if (lg.startsWith('es_')) {
    if (c.isReserveTeam) return 'Piala Domestik'
    const inSupercopa = store.spanishCups?.supercopa.ties.some((t) => t.homeClubId === c.id || t.awayClubId === c.id)
    return inSupercopa ? 'Copa del Rey / Supercopa' : 'Copa del Rey'
  }
  if (lg.startsWith('it_') && lg !== 'it_primavera_1') {
    const inSuper = store.italianCups?.supercoppa.ties.some((t) => t.homeClubId === c.id || t.awayClubId === c.id)
    return inSuper ? 'Coppa Italia / Supercoppa' : 'Coppa Italia'
  }
  if (lg.startsWith('br_') && lg !== 'br_cbf_u20') {
    const inSuper = store.brazilianCups?.supercopa.ties.some((t) => t.homeClubId === c.id || t.awayClubId === c.id)
    return inSuper ? 'Copa do Brasil / Supercopa' : 'Copa do Brasil'
  }
  if (lg === 'de_bundesliga' || lg === 'de_2_bundesliga' || lg === 'de_3_liga') {
    const inSuper = store.germanCups?.dflSupercup.ties.some((t) => t.homeClubId === c.id || t.awayClubId === c.id)
    return inSuper ? 'DFB-Pokal / DFL-Supercup' : 'DFB-Pokal'
  }
  if (lg === 'sa_pro_league' || lg === 'sa_first_division') {
    const inSuper = store.saudiCups?.superCup.ties.some((t) => t.homeClubId === c.id || t.awayClubId === c.id)
    return inSuper ? "King's Cup / Saudi Super Cup" : "King's Cup"
  }
  if (lg === 'ar_liga_profesional' || lg === 'ar_primera_nacional') {
    return 'Copa Argentina'
  }
  if (lg === 'ma_botola_pro' || lg === 'ma_botola_2') {
    return "Coupe du Trône / Coupe d'Excellence"
  }
  return 'Piala Domestik'
}

const breakdownRows = computed(() => {
  const bd = player.value?.seasonBreakdown
  if (!bd) return []
  return [
    { label: 'Nonkompetitif', data: bd.nonCompetitive },
    { label: 'Liga', data: bd.league },
    { label: getDomesticCupLabel(club.value), data: bd.cup },
    { label: 'Kontinental', data: bd.continental },
    { label: 'Internasional', data: bd.international },
  ]
})

const ntDisplaySummary = computed(() => {
  if (!player.value) {
    return { level: null, labelSuffix: '', caps: 0, goals: 0 }
  }
  return getDisplayNationalTeamLevel(player.value)
})

const ntBreakdownRows = computed(() => {
  if (!player.value) return []
  return getNationalTeamBreakdownRows(player.value)
})

const ntTotalStats = computed(() => {
  return ntBreakdownRows.value.reduce(
    (acc, row) => {
      acc.caps += row.stats.caps
      acc.goals += row.stats.goals
      acc.assists += row.stats.assists
      acc.yellowCards += row.stats.yellowCards
      acc.redCards += row.stats.redCards
      acc.mom += row.stats.mom
      acc.ratingSum += row.stats.ratingSum
      return acc
    },
    { caps: 0, goals: 0, assists: 0, yellowCards: 0, redCards: 0, mom: 0, ratingSum: 0 }
  )
})

// Achievements
const trophyCategories: AchievementCategory[] = [
  'Tim Nasional',
  'Klub',
  'Individu',
]

function countCategory(cat: AchievementCategory): number {
  return (player.value?.achievements ?? []).filter((a) => a.category === cat).length
}

function resolveAchievementCountry(ach: {
  clubId: string | null
  clubName: string
  title: string
  category: string
  isInternational?: boolean
  countryCode?: string
}): string | null {
  if (ach.clubId && store.clubMap[ach.clubId]) return null
  if (ach.countryCode) return ach.countryCode
  const ntMatch = store.nationalTeams.find(
    (n) =>
      (ach.clubId && n.id === ach.clubId) ||
      n.name.toLowerCase() === ach.clubName.trim().toLowerCase() ||
      n.nationality.toLowerCase() === ach.clubName.trim().toLowerCase()
  )
  if (ntMatch) return ntMatch.isoCode || ntMatch.nationality || ntMatch.name
  if (
    ach.isInternational ||
    ach.category === 'Tim Nasional' ||
    /(FIFA|World Cup|U-20|U-17|Asian Cup|UEFA Euro|Nations League|Copa América|Gold Cup|Africa Cup|AFCON|OFC Nations)/i.test(
      ach.title
    )
  ) {
    return ach.clubName
  }
  return null
}

const filteredAchievements = computed(() => {
  const list = player.value?.achievements ?? []
  if (achievementFilter.value === 'all') return list
  return list.filter((a) => a.kind === achievementFilter.value)
})

function cycleFilter() {
  const order: ('all' | 'trophy' | 'individual' | 'negative')[] = ['all', 'trophy', 'individual', 'negative']
  const idx = order.indexOf(achievementFilter.value)
  achievementFilter.value = order[(idx + 1) % order.length]!
}

function prevTab() {
  const list = tabList.value
  const prevIdx = (activeTabIdx.value + list.length - 1) % list.length
  activeTabKey.value = list[prevIdx]!.key
}

function nextTab() {
  const list = tabList.value
  const nextIdx = (activeTabIdx.value + 1) % list.length
  activeTabKey.value = list[nextIdx]!.key
}

function handleScoutButtonClick() {
  if (!player.value) return
  const rep = scoutReport.value
  if (!rep) {
    store.startPlayerScoutWatch(player.value.id)
  } else if (rep.status === 'pending') {
    store.cancelPlayerScoutWatch(player.value.id)
  } else {
    showScoutReportModal.value = true
  }
}

// Market Value Chart & Peak Value
const hoveredChartIdx = ref<number | null>(null)

const marketChangePct = computed(() => {
  const p = player.value
  if (!p || !p.previousMarketValueIdr) return 0
  return Math.round(((p.marketValueIdr - p.previousMarketValueIdr) / p.previousMarketValueIdr) * 100)
})

const peakMarketValue = computed(() => {
  const hist = player.value?.marketValueHistory ?? []
  if (hist.length === 0) {
    return {
      valueIdr: player.value?.marketValueIdr ?? 0,
      label: store.currentDate,
    }
  }
  const best = hist.reduce((max, pt) => (pt.valueIdr > max.valueIdr ? pt : max), hist[0]!)
  return {
    valueIdr: best.valueIdr,
    label: best.periodLabel ?? best.date,
  }
})

const chartPoints = computed(() => {
  const hist = player.value?.marketValueHistory ?? []
  const w = 640
  const h = 210
  const padX = 48
  const padY = 24
  const vals = hist.map((pt) => pt.valueIdr)
  const minVal = Math.min(...vals, 0) * 0.85
  const maxVal = Math.max(...vals, 100_000_000) * 1.1
  const span = Math.max(1, maxVal - minVal)

  return hist.map((pt, i) => {
    const x = hist.length <= 1 ? w / 2 : padX + (i / (hist.length - 1)) * (w - padX * 2)
    const y = h - padY - ((pt.valueIdr - minVal) / span) * (h - padY * 2)
    return {
      x: Math.round(x),
      y: Math.round(y),
      point: pt,
    }
  })
})

const chartPolyline = computed(() => chartPoints.value.map((c) => `${c.x},${c.y}`).join(' '))

const totalTransferFees = computed(() =>
  (player.value?.transferHistory ?? []).reduce((s, t) => s + t.feeIdr, 0)
)

// Comparison
const compareCandidates = computed(() =>
  store.players
    .filter((p) => p.id !== player.value?.id && p.position === player.value?.position)
    .sort((a, b) => b.overall - a.overall)
    .slice(0, 40)
)

const compareTarget = computed<Player | undefined>(() => {
  if (compareTargetId.value) {
    return store.players.find((p) => p.id === compareTargetId.value)
  }
  return compareCandidates.value[0]
})

function handleTalk(topic: 'praise' | 'warn' | 'contract') {
  if (!player.value) return
  talkFeedback.value = store.talkToPlayer(player.value.id, topic)
}
</script>

<template>
  <div v-if="player" class="flex flex-col h-full bg-[#0b101b] border border-slate-800 rounded-xl overflow-hidden">
    <!-- GLOBAL HEADER -->
    <div class="px-4 py-2.5 bg-[#121928] border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
      <div class="flex items-center gap-3 min-w-0">
        <button
          @click="emit('back')"
          class="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center cursor-pointer shrink-0"
          title="Kembali"
        >
          <ChevronLeft class="w-4 h-4" />
        </button>

        <ClubBadge :club="club" size="sm" />

        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <span class="text-xs font-black text-emerald-400">#{{ player.squadNumber || '-' }}</span>
            <h2 class="text-sm font-bold text-white truncate">{{ player.name }}</h2>
            <span :class="['px-1.5 py-0.5 rounded text-[10px] font-bold border', getPositionBadgeClass(player.position)]">
              {{ player.position }}
            </span>
          </div>
          <div class="text-[11px] text-slate-400">{{ tabList[activeTabIdx]?.label }}</div>
        </div>
      </div>

      <!-- 6/7-Dot Indicator & Arrows + Date + LANJUTKAN -->
      <div class="flex items-center gap-3">
        <div class="flex items-center gap-1.5 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
          <button @click="prevTab" class="p-0.5 text-slate-400 hover:text-white cursor-pointer">
            <ChevronUp class="w-3.5 h-3.5" />
          </button>
          <div class="flex items-center gap-1.5 px-1">
            <button
              v-for="t in tabList"
              :key="t.key"
              @click="activeTabKey = t.key"
              :class="[
                'w-2 h-2 rounded-full transition cursor-pointer',
                activeTabKey === t.key ? 'bg-emerald-400 scale-125' : 'bg-slate-600 hover:bg-slate-400',
              ]"
              :title="t.label"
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

    <!-- TAB NAVIGATION BAR -->
    <div class="px-4 py-1.5 bg-[#0e1524] border-b border-slate-800/80 flex gap-2 overflow-x-auto shrink-0">
      <button
        v-for="t in tabList"
        :key="t.key"
        @click="activeTabKey = t.key"
        :class="[
          'px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap',
          activeTabKey === t.key
            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
            : 'text-slate-400 hover:text-slate-200',
        ]"
      >
        {{ t.label }}
      </button>
    </div>

    <!-- SCROLLABLE TAB CONTENT -->
    <div class="flex-1 overflow-y-auto p-4 space-y-4">
      <!-- ==================== TAB 1: PROFIL PEMAIN ==================== -->
      <template v-if="activeTabKey === 'profile'">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <!-- Left: Player Card -->
          <div class="lg:col-span-3 bg-[#111927] border border-slate-800 rounded-xl p-4 flex flex-col items-center text-center justify-between gap-3">
            <div class="w-full flex items-center justify-between text-xs">
              <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 font-black text-emerald-400">
                #{{ player.squadNumber || '-' }}
              </span>
              <CountryFlag :country="player.nationality" size="md" />
            </div>

            <div class="w-24 h-24 rounded-full bg-gradient-to-b from-slate-700 to-slate-900 border-2 border-slate-600 flex items-center justify-center relative">
              <User class="w-12 h-12 text-slate-300" />
              <div class="absolute -bottom-1 -right-1">
                <ClubBadge :club="club" size="sm" />
              </div>
            </div>

            <div>
              <div class="text-base font-bold text-white">{{ player.name }}</div>
              <div class="text-xs text-emerald-400 font-semibold">{{ ageDescriptor }} • OVR {{ player.overall }}</div>
              <div class="text-[11px] text-slate-400 mt-0.5">{{ club ? club.name : 'Free Agent' }}</div>
            </div>
          </div>

          <!-- Center: Player Info -->
          <div class="lg:col-span-6 bg-[#111927] border border-slate-800 rounded-xl p-4 grid grid-cols-2 gap-3 text-xs">
            <div>
              <div class="text-slate-400 text-[10px]">Usia & Tanggal Lahir</div>
              <div class="font-semibold text-white">{{ player.age }} thn ({{ player.birthDate }})</div>
            </div>
            <div>
              <div class="text-slate-400 text-[10px]">Kewarganegaraan & Timnas</div>
              <div class="font-semibold text-white flex items-center gap-1.5 flex-wrap">
                <CountryFlag :country="player.nationality" size="sm" />
                <span>
                  {{ player.nationality }}<template v-if="ntDisplaySummary.labelSuffix"> "{{ ntDisplaySummary.labelSuffix }}"</template>
                </span>
                <span class="text-slate-400">({{ ntDisplaySummary.caps }} caps / {{ ntDisplaySummary.goals }} gol)</span>
              </div>
            </div>
            <div>
              <div class="text-slate-400 text-[10px]">Nilai Pasar</div>
              <div class="font-bold text-emerald-400">{{ formatMoney(player.marketValueIdr, store.currency) }}</div>
            </div>
            <div>
              <div class="text-slate-400 text-[10px]">Gaji / Minggu & Kontrak</div>
              <div class="font-semibold text-white">
                {{ formatMoney(player.wageWeeklyIdr, store.currency) }} • s/d 30/06/{{ player.contractEndYear }}
                <div class="flex flex-wrap gap-1 mt-1">
                  <span
                    :title="isUncontractedDev ? 'Dapat direkrut langsung tanpa biaya transfer' : undefined"
                    :class="[
                      'px-1.5 py-0.5 rounded text-[9px] font-bold border',
                      player.contractStatus === 'on_loan'
                        ? 'bg-sky-500/20 border-sky-500/40 text-sky-300'
                        : isUncontractedDev
                          ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                          : 'bg-slate-800 border-slate-700 text-slate-300',
                    ]"
                  >
                    {{
                      player.contractStatus === 'on_loan'
                        ? 'Pinjaman'
                        : player.contractType === 'academy'
                          ? 'Kontrak Akademi'
                          : isUncontractedDev
                            ? 'Belum Dikontrak'
                            : 'Kontrak Tetap'
                    }}
                  </span>
                  <span v-if="player.clubId && player.isTransferListed" class="px-1.5 py-0.5 rounded text-[9px] font-bold border bg-amber-500/20 border-amber-500/40 text-amber-300">
                    Daftar Jual
                  </span>
                  <span v-if="player.clubId && player.isLoanListed" class="px-1.5 py-0.5 rounded text-[9px] font-bold border bg-sky-500/20 border-sky-500/40 text-sky-300">
                    Daftar Pinjaman
                  </span>
                  <span
                    v-if="isEnglishHomegrownLeague(club?.league) && isHomegrownEnglandWales(player)"
                    title="Memenuhi syarat Homegrown Inggris/Wales (>= 36 bulan sebelum usia 21)"
                    class="px-1.5 py-0.5 rounded text-[9px] font-bold border bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                  >
                    HG
                  </span>
                  <span
                    v-if="isEnglishHomegrownLeague(club?.league) && isU21ExemptFromEnglishQuota(player, club?.league)"
                    title="Pemain U-21 bebas kuota 25 pemain"
                    class="px-1.5 py-0.5 rounded text-[9px] font-bold border bg-violet-500/20 border-violet-500/40 text-violet-300"
                  >
                    U21
                  </span>
                  <span
                    v-if="isEflOrBelowLeague(club?.league) && player.age <= 21 && player.contractStatus === 'on_loan'"
                    title="Pemain U-21 pinjaman di EFL tetap memakan kuota 25 pemain"
                    class="px-1.5 py-0.5 rounded text-[9px] font-bold border bg-amber-500/20 border-amber-500/40 text-amber-300"
                  >
                    U21 Pinjaman
                  </span>
                  <span
                    v-if="isSpanishNonEuLeague(club?.league) && isNonEuSpain(player)"
                    class="px-1.5 py-0.5 rounded text-[9px] font-bold border bg-amber-500/20 border-amber-500/40 text-amber-300"
                  >
                    Non-EU
                  </span>
                  <span
                    v-if="isItalyLeague(club?.league) && isU22ExemptItaly(player)"
                    class="px-1.5 py-0.5 rounded text-[9px] font-bold border bg-violet-500/20 border-violet-500/40 text-violet-300"
                  >
                    U22
                  </span>
                  <span
                    v-if="isItalyLeague(club?.league) && player.isTrainedInItaly"
                    class="px-1.5 py-0.5 rounded text-[9px] font-bold border bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                  >
                    ITA-HG
                  </span>
                  <span
                    v-if="isItalyLeague(club?.league) && player.isClubTrained"
                    class="px-1.5 py-0.5 rounded text-[9px] font-bold border bg-sky-500/20 border-sky-500/40 text-sky-300"
                  >
                    CLB-HG
                  </span>
                  <span
                    v-if="isItalyLeague(club?.league) && isNonEuItaly(player)"
                    class="px-1.5 py-0.5 rounded text-[9px] font-bold border bg-amber-500/20 border-amber-500/40 text-amber-300"
                  >
                    Non-UE
                  </span>
                  <span
                    v-else-if="isSpanishNonEuLeague(club?.league) && (player.hasEuPassport || (player.secondNationality && isEuOrExemptPlayer(player)))"
                    class="px-1.5 py-0.5 rounded text-[9px] font-bold border bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                  >
                    Paspor EU
                  </span>
                  <span
                    v-if="club?.league === 'es_laliga' && (player.isBTeam || player.isAcademy || player.squadNumber >= 26)"
                    class="px-1.5 py-0.5 rounded text-[9px] font-bold border bg-violet-500/20 border-violet-500/40 text-violet-300"
                  >
                    Tim B (26+)
                  </span>
                </div>
              </div>
            </div>
            <div>
              <div class="text-slate-400 text-[10px]">Klub & Kompetisi</div>
              <button
                v-if="club"
                @click="emit('viewClub', club.id)"
                class="font-bold text-sky-400 hover:underline text-left cursor-pointer"
              >
                {{ club.name }} ({{ getLeagueLabel(club.league) }})
              </button>
              <div v-else class="font-semibold text-emerald-400">Free Agent</div>
            </div>
            <div>
              <div class="text-slate-400 text-[10px]">Status Skuad & Role</div>
              <div class="font-semibold text-amber-300 flex items-center gap-1">
                <Star class="w-3.5 h-3.5 fill-current" /> {{ player.squadStatus }} • {{ player.role }}
              </div>
            </div>
          </div>

          <!-- Right: Mini Pitch + Preferred Foot -->
          <div class="lg:col-span-3 bg-[#111927] border border-slate-800 rounded-xl p-3 flex flex-col items-center justify-between gap-2">
            <div class="w-full flex items-center justify-between text-[11px]">
              <span class="text-slate-400 font-semibold">Posisi di Lapangan</span>
              <span class="text-emerald-400 font-bold">Kaki: {{ player.preferredFoot }}</span>
            </div>

            <!-- Mini Pitch -->
            <div class="relative w-36 h-44 rounded-lg bg-emerald-950/60 border border-emerald-700/50 overflow-hidden">
              <div class="absolute inset-x-0 top-1/2 h-px bg-emerald-700/40" />
              <div class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full border border-emerald-700/40" />
              <div class="absolute top-0 left-1/2 -translate-x-1/2 w-16 h-6 border-b border-x border-emerald-700/40" />
              <div class="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-6 border-t border-x border-emerald-700/40" />

              <!-- Secondary Positions (Yellow/Amber) -->
              <div
                v-for="sec in player.secondaryPositions"
                :key="sec"
                class="absolute w-3.5 h-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400/80 border border-white/60 shadow"
                :style="{ left: `${PITCH_COORDS[sec].x}%`, top: `${PITCH_COORDS[sec].y}%` }"
                :title="`Alternatif: ${sec}`"
              />

              <!-- Natural Position (Bright Green) -->
              <div
                class="absolute w-4 h-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-400 border-2 border-white shadow-lg shadow-emerald-500/50"
                :style="{ left: `${PITCH_COORDS[player.position].x}%`, top: `${PITCH_COORDS[player.position].y}%` }"
                :title="`Natural: ${player.position}`"
              />
            </div>

            <div class="text-[10px] text-slate-400">
              Natural: <strong class="text-emerald-400">{{ player.position }}</strong>
              <template v-if="player.secondaryPositions.length > 0">
                • Alt: <strong class="text-amber-300">{{ player.secondaryPositions.join(', ') }}</strong>
              </template>
            </div>
          </div>
        </div>

        <!-- Bottom Grid: 10 Attributes (2 cols) + Current Status (1 col) -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-2">
            <div class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Atribut Utama (1–5)</div>
            <div
              v-for="attrName in posAttrs.slice(0, 5)"
              :key="attrName"
              class="flex items-center justify-between text-xs py-1 border-b border-slate-800/50 last:border-0"
            >
              <span class="text-slate-200">{{ attrName }}</span>
              <span :class="['px-2 py-0.5 rounded font-bold border min-w-[34px] text-center', getAttrColorClass(player.attributes[attrName] ?? 60)]">
                {{ player.attributes[attrName] ?? 60 }}
              </span>
            </div>
          </div>

          <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-2">
            <div class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Atribut Tambahan (6–10)</div>
            <div
              v-for="attrName in posAttrs.slice(5, 10)"
              :key="attrName"
              class="flex items-center justify-between text-xs py-1 border-b border-slate-800/50 last:border-0"
            >
              <span class="text-slate-200">{{ attrName }}</span>
              <span :class="['px-2 py-0.5 rounded font-bold border min-w-[34px] text-center', getAttrColorClass(player.attributes[attrName] ?? 60)]">
                {{ player.attributes[attrName] ?? 60 }}
              </span>
            </div>
          </div>

          <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-3 text-xs">
            <div class="text-xs font-bold uppercase tracking-wider text-slate-400">Status Terkini</div>
            <div
              v-if="player.injury || player.injuredWeeks > 0"
              :class="[
                'p-3 rounded-lg border space-y-1.5',
                player.injury?.cause === 'Sakit'
                  ? 'bg-amber-950/40 border-amber-500/40'
                  : 'bg-rose-950/40 border-rose-500/40',
              ]"
            >
              <div class="flex items-center justify-between font-bold">
                <span :class="player.injury?.cause === 'Sakit' ? 'text-amber-300' : 'text-rose-300'">
                  ✚ {{ player.injury?.cause === 'Sakit' ? 'SAKIT' : 'CEDERA' }}: {{ player.injury?.type ?? 'Cedera Ringan' }}
                </span>
                <span class="px-1.5 py-0.5 rounded bg-slate-950/80 text-[10px] text-white">
                  {{ player.injury?.severity ?? 'Ringan' }}
                </span>
              </div>
              <div class="text-[11px] text-slate-300 space-y-0.5">
                <div><strong>Penyebab:</strong> {{ player.injury?.cause ?? 'Pertandingan' }} <span v-if="player.injury?.matchRef" class="text-slate-400">({{ player.injury.matchRef }})</span></div>
                <div><strong>Estimasi Pulih:</strong> {{ player.injury?.returnDate ?? '-' }} (sisa ~{{ player.injury?.daysRemaining ?? player.injuredWeeks * 7 }} hari)</div>
                <div class="text-[10px] text-slate-400 pt-0.5">
                  Catatan Fisioterapis / Dokter Tim: Ditangani tim medis klub (Rating Fisioterapis {{ store.getClubPhysioRating(player.clubId) }}).
                </div>
              </div>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-800/60">
              <span class="text-slate-400">Kondisi</span>
              <span class="font-bold text-emerald-400">{{ player.stamina }}%</span>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-800/60">
              <span class="text-slate-400">Moral</span>
              <span :class="['font-bold', moraleLabel.cls]">{{ moraleLabel.text }} ({{ player.morale }})</span>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-800/60">
              <span class="text-slate-400">Performa (5 Laga)</span>
              <span class="font-mono font-bold text-white">{{ recentFormStr }}</span>
            </div>
            <div class="flex justify-between py-1">
              <span class="text-slate-400">Nilai Rata2 Musim</span>
              <span :class="['font-bold text-sm', getRatingColorClass(Number(seasonAvgRating) || 6.5)]">{{ seasonAvgRating }}</span>
            </div>
          </div>
        </div>
      </template>

      <!-- ==================== TAB 2: PRIBADI PEMAIN ==================== -->
      <template v-else-if="activeTabKey === 'personal'">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#111927] border border-slate-800 rounded-xl p-4 text-xs">
          <div class="space-y-2.5">
            <div class="flex justify-between py-1 border-b border-slate-800/60">
              <span class="text-slate-400">Tanggal Lahir</span>
              <span class="font-semibold text-white">{{ player.birthDate }}</span>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-800/60">
              <span class="text-slate-400">Kewarganegaraan</span>
              <span class="font-semibold text-white inline-flex items-center gap-1.5">
                <CountryFlag :country="player.nationality" size="sm" />
                <span>{{ player.nationality }}</span>
                <template
                  v-if="
                    (player.secondNationality || player.secondaryNationality) &&
                    (player.secondNationality || player.secondaryNationality)!.trim().toLowerCase() !== player.nationality.trim().toLowerCase()
                  "
                >
                  / {{ player.secondNationality || player.secondaryNationality }}
                </template>
              </span>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-800/60">
              <span class="text-slate-400">Klub Favorit</span>
              <span class="font-semibold text-white">{{ player.personal.favoriteClub }}</span>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-800/60">
              <span class="text-slate-400">Sosok Favorit</span>
              <span class="font-semibold text-white">{{ player.personal.favoritePerson }}</span>
            </div>
            <div class="flex justify-between py-1">
              <span class="text-slate-400">Bahasa</span>
              <span class="font-semibold text-white">{{ player.personal.languages.join(', ') }}</span>
            </div>
          </div>

          <div class="space-y-2.5">
            <div class="flex justify-between py-1 border-b border-slate-800/60">
              <span class="text-slate-400">Kepribadian</span>
              <span class="font-bold text-emerald-400">{{ player.personal.personality }}</span>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-800/60">
              <span class="text-slate-400">Keterangan</span>
              <span class="font-semibold text-white text-right">{{ player.personal.styleDescription }}</span>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-800/60">
              <span class="text-slate-400">Grup Sosial</span>
              <span class="font-semibold text-white">{{ player.personal.socialGroup }}</span>
            </div>
            <div class="flex justify-between py-1">
              <span class="text-slate-400">Hierarki Klub</span>
              <span class="font-bold text-amber-300">{{ player.personal.clubHierarchy }}</span>
            </div>
          </div>
        </div>

        <!-- Loyalty Banner -->
        <div
          :class="[
            'p-3.5 rounded-xl border text-xs font-bold flex items-center justify-between',
            player.personal.loyaltyHappy
              ? 'bg-emerald-950/35 border-emerald-500/40 text-emerald-300'
              : 'bg-rose-950/35 border-rose-500/40 text-rose-300',
          ]"
        >
          <span>Status Kesetiaan: {{ player.personal.loyaltyStatus }}</span>
        </div>

        <!-- Thoughts / Feelings -->
        <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-2.5">
          <div class="text-xs font-bold uppercase tracking-wider text-slate-400">Pikiran & Perasaan Pemain</div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
            <div
              v-for="(th, i) in player.personal.thoughts"
              :key="i"
              class="p-3 rounded-lg bg-slate-900/70 border border-slate-800 flex items-center gap-2.5"
            >
              <ThumbsUp v-if="th.positive" class="w-4 h-4 text-emerald-400 shrink-0" />
              <ThumbsDown v-else class="w-4 h-4 text-rose-400 shrink-0" />
              <span class="text-slate-200">{{ th.text }}</span>
            </div>
          </div>
        </div>
      </template>

      <!-- ==================== TAB: PERKEMBANGAN (OWN PLAYER ONLY) ==================== -->
      <template v-else-if="activeTabKey === 'development' && isOwnPlayer && developmentAnalysis">
        <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div class="flex items-center gap-2.5">
            <Compass class="w-4 h-4 text-emerald-400" />
            <div>
              <div class="font-bold text-white">
                Analisis Perkembangan: {{ headScout?.name ?? 'Kepala Pemandu Bakat' }}
                <span class="ml-1.5 px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-bold">
                  Rating {{ developmentAnalysis.scoutRating }}
                </span>
              </div>
              <div class="text-[11px] text-slate-400">Diperbarui: {{ store.currentDate }}</div>
            </div>
          </div>
          <div class="text-right">
            <span class="text-slate-400">Fasilitas Latihan Klub:</span>
            <span class="ml-1 text-amber-400 font-bold">
              {{ '★'.repeat(developmentAnalysis.trainStars) }}{{ '☆'.repeat(5 - developmentAnalysis.trainStars) }}
            </span>
          </div>
        </div>

        <!-- Ringkasan Potensi & Fase Karier -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-1.5">
            <div class="text-slate-400">Kemampuan Saat Ini (CA)</div>
            <div class="text-2xl font-black text-white">OVR {{ player.overall }}</div>
            <div class="text-[11px] text-slate-400">Menit bermain musim ini: {{ player.stats.minutes }}' ({{ player.stats.appearances }} laga)</div>
          </div>

          <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-1.5">
            <div class="text-slate-400">Estimasi Potensi (PA)</div>
            <div class="text-2xl font-black text-emerald-400">
              {{ developmentAnalysis.potMin }}–{{ developmentAnalysis.potMax }}
              <span class="text-sm text-amber-400 ml-1">
                {{ '★'.repeat(developmentAnalysis.potStars) }}{{ '☆'.repeat(5 - developmentAnalysis.potStars) }}
              </span>
            </div>
            <div class="text-[11px] text-slate-400">Akurasi estimasi mengikuti rating Head Scout</div>
          </div>

          <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-1.5">
            <div class="text-slate-400">Fase Karier &amp; Laju Latihan</div>
            <div :class="['text-base font-bold', developmentAnalysis.phaseCls]">{{ developmentAnalysis.phase }}</div>
            <div class="text-[11px] text-slate-400">
              {{ developmentAnalysis.trainStars >= 4 ? 'Fasilitas latihan elite mempercepat progres atribut' : 'Tingkatkan fasilitas latihan untuk perkembangan lebih cepat' }}
            </div>
          </div>
        </div>

        <!-- Catatan Perubahan Atribut + Analisis Kualitatif -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
          <div class="lg:col-span-6 bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-2.5">
            <div class="font-bold uppercase tracking-wider text-slate-300">Perubahan Atribut Utama</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div
                v-for="item in developmentAnalysis.attrChanges"
                :key="item.attr"
                class="flex items-center justify-between p-2 rounded-lg bg-slate-900/70 border border-slate-800/80"
              >
                <span class="text-slate-200 truncate">{{ item.attr }}</span>
                <div class="flex items-center gap-2 shrink-0">
                  <span class="font-bold text-white">{{ item.cur }}</span>
                  <span v-if="item.diff > 0" class="text-emerald-400 font-bold inline-flex items-center">
                    <TrendingUp class="w-3 h-3 mr-0.5" />+{{ item.diff }}
                  </span>
                  <span v-else-if="item.diff < 0" class="text-rose-400 font-bold inline-flex items-center">
                    <TrendingDown class="w-3 h-3 mr-0.5" />{{ item.diff }}
                  </span>
                  <span v-else class="text-slate-500">—</span>
                </div>
              </div>
            </div>
          </div>

          <div class="lg:col-span-6 space-y-3">
            <div class="bg-[#111927] border border-emerald-500/30 rounded-xl p-4 space-y-1.5">
              <div class="font-bold uppercase text-emerald-400">Kelebihan Utama (Pros)</div>
              <ul class="space-y-1 text-slate-200">
                <li v-for="pr in developmentAnalysis.pros" :key="pr">• {{ pr }}</li>
              </ul>
            </div>

            <div class="bg-[#111927] border border-rose-500/30 rounded-xl p-4 space-y-1.5">
              <div class="font-bold uppercase text-rose-400">Area Latihan (Cons)</div>
              <ul class="space-y-1 text-slate-200">
                <li v-for="cn in developmentAnalysis.cons" :key="cn">• {{ cn }}</li>
              </ul>
            </div>

            <div class="bg-[#111927] border border-sky-500/30 rounded-xl p-4 space-y-1">
              <div class="font-bold uppercase text-sky-400">Rekomendasi Pelatih / Scout</div>
              <p class="text-slate-200 leading-relaxed">{{ developmentAnalysis.recommendation }}</p>
            </div>
          </div>
        </div>
      </template>

      <!-- ==================== TAB: NILAI PASAR ==================== -->
      <template v-else-if="activeTabKey === 'market'">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 flex items-center justify-between">
            <div>
              <div class="text-xs text-slate-400">Nilai Pasar Saat Ini</div>
              <div class="text-2xl font-black text-emerald-400 mt-1">
                {{ formatMoney(player.marketValueIdr, store.currency) }}
              </div>
              <div class="text-[11px] mt-1" :class="marketChangePct > 0 ? 'text-emerald-400' : marketChangePct < 0 ? 'text-rose-400' : 'text-slate-400'">
                {{ marketChangePct > 0 ? `+${marketChangePct}% dibanding periode sebelumnya` : marketChangePct < 0 ? `${marketChangePct}% dibanding periode sebelumnya` : 'Stabil sejak periode sebelumnya' }}
              </div>
            </div>
          </div>

          <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 flex items-center justify-between">
            <div>
              <div class="text-xs text-slate-400">Nilai Pasar Tertinggi (Peak Value)</div>
              <div class="text-2xl font-black text-amber-400 mt-1">
                {{ formatMoney(peakMarketValue.valueIdr, store.currency) }}
              </div>
              <div class="text-[11px] text-slate-400 mt-1">Tercapai pada: {{ peakMarketValue.label }}</div>
            </div>
          </div>
        </div>

        <!-- Line Chart -->
        <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-3">
          <div class="flex items-center justify-between">
            <div class="text-xs font-bold uppercase tracking-wider text-slate-300">
              Grafik Perkembangan Nilai Pasar (Transfer Window & Akhir Musim)
            </div>
            <div v-if="hoveredChartIdx !== null && chartPoints[hoveredChartIdx]" class="px-3 py-1 rounded-lg bg-slate-900 border border-emerald-500/40 text-xs text-white">
              <strong>{{ formatMoney(chartPoints[hoveredChartIdx]!.point.valueIdr, store.currency) }}</strong>
              • {{ chartPoints[hoveredChartIdx]!.point.clubName ?? (club?.name ?? 'Free Agent') }}
              • Usia {{ chartPoints[hoveredChartIdx]!.point.age ?? player.age }} thn
              ({{ chartPoints[hoveredChartIdx]!.point.periodLabel ?? chartPoints[hoveredChartIdx]!.point.date }})
            </div>
          </div>

          <div class="w-full overflow-x-auto">
            <svg viewBox="0 0 640 230" class="w-full min-w-[460px] h-56 select-none">
              <line x1="48" y1="24" x2="592" y2="24" stroke="#1e293b" stroke-dasharray="4" />
              <line x1="48" y1="105" x2="592" y2="105" stroke="#1e293b" stroke-dasharray="4" />
              <line x1="48" y1="186" x2="592" y2="186" stroke="#334155" />

              <polyline
                v-if="chartPoints.length > 1"
                fill="none"
                stroke="#10b981"
                stroke-width="3"
                stroke-linecap="round"
                stroke-linejoin="round"
                :points="chartPolyline"
              />

              <g v-for="(cp, idx) in chartPoints" :key="idx">
                <circle
                  :cx="cp.x"
                  :cy="cp.y"
                  :r="hoveredChartIdx === idx ? 7 : 5"
                  fill="#10b981"
                  stroke="#0b101b"
                  stroke-width="2"
                  class="cursor-pointer transition-all"
                  @mouseenter="hoveredChartIdx = idx"
                  @mouseleave="hoveredChartIdx = null"
                />
                <text
                  :x="cp.x"
                  y="210"
                  text-anchor="middle"
                  fill="#94a3b8"
                  font-size="10"
                >
                  {{ (cp.point.periodLabel ?? cp.point.date).slice(0, 14) }}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </template>

      <!-- ==================== TAB 4: RIWAYAT PEMAIN (TANPA KOLOM BIAYA) ==================== -->
      <template v-else-if="activeTabKey === 'history'">
        <!-- Career History Table -->
        <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
          <div class="px-4 py-2.5 bg-slate-900 border-b border-slate-800 text-xs font-bold uppercase text-slate-300">
            Riwayat Karir per Musim
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900/60 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th class="py-2 px-3">Musim</th>
                  <th class="py-2 px-3">Tim</th>
                  <th class="py-2 px-3 text-center">Main</th>
                  <th class="py-2 px-3 text-center">{{ player.position === 'GK' ? 'Bobol' : 'Gol' }}</th>
                  <th v-if="player.position === 'GK'" class="py-2 px-3 text-center">Cleansheet</th>
                  <th class="py-2 px-3 text-center">Ast</th>
                  <th class="py-2 px-3 text-center">Kuning</th>
                  <th class="py-2 px-3 text-center">Merah</th>
                  <th class="py-2 px-3 text-right">Nilai Rata2</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr v-for="(row, i) in displayCareerHistory" :key="i" class="hover:bg-slate-800/30">
                  <td class="py-2 px-3 font-medium text-slate-300">{{ row.season }}</td>
                  <td class="py-2 px-3 flex items-center gap-2">
                    <ClubBadge :club="row.clubId ? store.clubMap[row.clubId] : null" size="xs" />
                    <span>
                      {{ row.clubName }}
                      <span v-if="row.isLoan" class="text-amber-400 text-[10px] font-medium ml-1">(Pinjaman)</span>
                    </span>
                  </td>
                  <td class="py-2 px-3 text-center">{{ row.apps }}</td>
                  <td class="py-2 px-3 text-center font-semibold text-emerald-400">{{ row.goalsOrConceded }}</td>
                  <td v-if="player.position === 'GK'" class="py-2 px-3 text-center font-semibold text-teal-400">{{ row.cleanSheets ?? 0 }}</td>
                  <td class="py-2 px-3 text-center">{{ row.assists }}</td>
                  <td class="py-2 px-3 text-center text-amber-400">{{ row.yellow }}</td>
                  <td class="py-2 px-3 text-center text-rose-400">{{ row.red }}</td>
                  <td class="py-2 px-3 text-right font-bold">{{ row.apps > 0 && row.avgRating > 0 ? row.avgRating.toFixed(2) : '-' }}</td>
                </tr>
                <!-- Current Season Live Rows (per club stint) -->
                <tr v-for="(live, idx) in currentSeasonLiveRows" :key="`live_${idx}_${live.clubId}`" class="bg-emerald-950/15">
                  <td class="py-2 px-3 font-bold text-emerald-300">{{ live.season }}</td>
                  <td class="py-2 px-3 flex items-center gap-2">
                    <ClubBadge :club="live.clubId ? store.clubMap[live.clubId] : null" size="xs" />
                    <span class="font-semibold text-white">
                      {{ live.clubName }}
                      <span v-if="live.isLoan" class="text-amber-400 text-[10px] font-medium ml-1">(Pinjaman)</span>
                    </span>
                  </td>
                  <td class="py-2 px-3 text-center">{{ live.apps }}</td>
                  <td class="py-2 px-3 text-center font-semibold text-emerald-400">{{ live.goalsOrConceded }}</td>
                  <td v-if="player.position === 'GK'" class="py-2 px-3 text-center font-semibold text-teal-400">{{ live.cleanSheets }}</td>
                  <td class="py-2 px-3 text-center">{{ live.assists }}</td>
                  <td class="py-2 px-3 text-center text-amber-400">{{ live.yellow }}</td>
                  <td class="py-2 px-3 text-center text-rose-400">{{ live.red }}</td>
                  <td class="py-2 px-3 text-right font-bold text-emerald-300">
                    {{ live.apps > 0 ? live.avgRating.toFixed(2) : '-' }}
                  </td>
                </tr>
                <!-- TOTAL ROW -->
                <tr class="bg-slate-900 font-black text-white border-t border-slate-700">
                  <td class="py-2.5 px-3" colspan="2">TOTAL KARIR</td>
                  <td class="py-2.5 px-3 text-center">{{ careerTotals.apps }}</td>
                  <td class="py-2.5 px-3 text-center text-emerald-400">{{ careerTotals.goalsOrConceded }}</td>
                  <td v-if="player.position === 'GK'" class="py-2.5 px-3 text-center text-teal-400">{{ careerTotals.cleanSheets }}</td>
                  <td class="py-2.5 px-3 text-center">{{ careerTotals.assists }}</td>
                  <td class="py-2.5 px-3 text-center text-amber-400">{{ careerTotals.yellow }}</td>
                  <td class="py-2.5 px-3 text-center text-rose-400">{{ careerTotals.red }}</td>
                  <td class="py-2.5 px-3 text-right">{{ careerTotals.avgRating }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Season Breakdown Table -->
        <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
          <div class="px-4 py-2.5 bg-slate-900 border-b border-slate-800 text-xs font-bold uppercase text-slate-300">
            Rincian Statistik Musim {{ store.seasonLabel }}
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900/60 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th class="py-2 px-3">Kompetisi</th>
                  <th class="py-2 px-3 text-center">Main</th>
                  <th class="py-2 px-3 text-center">{{ player.position === 'GK' ? 'Bobol' : 'Gol' }}</th>
                  <th v-if="player.position === 'GK'" class="py-2 px-3 text-center">Cleansheet</th>
                  <th class="py-2 px-3 text-center">Ast</th>
                  <th class="py-2 px-3 text-center">Kuning</th>
                  <th class="py-2 px-3 text-center">Merah</th>
                  <th class="py-2 px-3 text-center">MoM</th>
                  <th class="py-2 px-3 text-right">Nilai Rata2</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr v-for="b in breakdownRows" :key="b.label">
                  <td class="py-2 px-3 font-semibold text-slate-200">{{ b.label }}</td>
                  <td class="py-2 px-3 text-center">{{ b.data.apps }}</td>
                  <td class="py-2 px-3 text-center">{{ b.data.goalsOrConceded }}</td>
                  <td v-if="player.position === 'GK'" class="py-2 px-3 text-center font-semibold text-teal-400">{{ b.data.cleanSheets ?? 0 }}</td>
                  <td class="py-2 px-3 text-center">{{ b.data.assists }}</td>
                  <td class="py-2 px-3 text-center text-amber-400">{{ b.data.yellow }}</td>
                  <td class="py-2 px-3 text-center text-rose-400">{{ b.data.red }}</td>
                  <td class="py-2 px-3 text-center text-sky-400 font-bold">{{ b.data.mom }}</td>
                  <td class="py-2 px-3 text-right font-bold">
                    {{ b.data.apps > 0 ? (b.data.ratingSum / b.data.apps).toFixed(2) : '-' }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- National Team Caps Breakdown Table -->
        <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
          <div class="px-4 py-2.5 bg-slate-900 border-b border-slate-800 text-xs font-bold uppercase text-slate-300">
            Rincian Caps Timnas
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900/60 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th class="py-2 px-3">Level</th>
                  <th class="py-2 px-3 text-center">Caps</th>
                  <th class="py-2 px-3 text-center">Gol</th>
                  <th class="py-2 px-3 text-center">Ast</th>
                  <th class="py-2 px-3 text-center">Kuning</th>
                  <th class="py-2 px-3 text-center">Merah</th>
                  <th class="py-2 px-3 text-center">MoM</th>
                  <th class="py-2 px-3 text-right">Nilai Rata2</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr v-if="ntBreakdownRows.length === 0">
                  <td colspan="8" class="py-6 text-center text-slate-500">
                    Belum memiliki caps timnas.
                  </td>
                </tr>
                <tr v-for="row in ntBreakdownRows" :key="row.level">
                  <td class="py-2 px-3 font-semibold text-slate-200">{{ row.level }}</td>
                  <td class="py-2 px-3 text-center">{{ row.stats.caps }}</td>
                  <td class="py-2 px-3 text-center">{{ row.stats.goals }}</td>
                  <td class="py-2 px-3 text-center">{{ row.stats.assists }}</td>
                  <td class="py-2 px-3 text-center text-amber-400">{{ row.stats.yellowCards }}</td>
                  <td class="py-2 px-3 text-center text-rose-400">{{ row.stats.redCards }}</td>
                  <td class="py-2 px-3 text-center text-sky-400 font-bold">{{ row.stats.mom }}</td>
                  <td class="py-2 px-3 text-right font-bold">
                    {{ row.stats.caps > 0 && row.stats.ratingSum > 0 ? (row.stats.ratingSum / row.stats.caps).toFixed(2) : '-' }}
                  </td>
                </tr>
                <tr v-if="ntBreakdownRows.length > 0" class="bg-slate-900/50 font-bold border-t border-slate-700/80">
                  <td class="py-2 px-3 text-slate-100">Total</td>
                  <td class="py-2 px-3 text-center text-white">{{ ntTotalStats.caps }}</td>
                  <td class="py-2 px-3 text-center text-white">{{ ntTotalStats.goals }}</td>
                  <td class="py-2 px-3 text-center text-white">{{ ntTotalStats.assists }}</td>
                  <td class="py-2 px-3 text-center text-amber-400">{{ ntTotalStats.yellowCards }}</td>
                  <td class="py-2 px-3 text-center text-rose-400">{{ ntTotalStats.redCards }}</td>
                  <td class="py-2 px-3 text-center text-sky-400">{{ ntTotalStats.mom }}</td>
                  <td class="py-2 px-3 text-right text-emerald-400">
                    {{ ntTotalStats.caps > 0 && ntTotalStats.ratingSum > 0 ? (ntTotalStats.ratingSum / ntTotalStats.caps).toFixed(2) : '-' }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>

      <!-- ==================== TAB 5: RIWAYAT TRANSFER ==================== -->
      <template v-else-if="activeTabKey === 'transfers'">
        <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
          <div class="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs">
            <span class="font-bold uppercase text-slate-300">Riwayat Perpindahan Klub</span>
            <span class="text-slate-400">
              Total Akumulasi Biaya: <strong class="text-emerald-400">{{ formatMoney(totalTransferFees, store.currency) }}</strong>
            </span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900/60 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th class="py-2.5 px-4">Musim</th>
                  <th class="py-2.5 px-3">Dari</th>
                  <th class="py-2.5 px-3">Ke</th>
                  <th class="py-2.5 px-4 text-right">Biaya</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr v-if="!player.transferHistory || player.transferHistory.length === 0">
                  <td colspan="4" class="py-8 text-center text-slate-500">
                    Belum ada riwayat transfer tercatat.
                  </td>
                </tr>
                <tr v-for="trf in player.transferHistory" :key="trf.id" class="hover:bg-slate-800/30">
                  <td class="py-2.5 px-4 text-slate-300 font-medium">{{ trf.season }}</td>
                  <td class="py-2.5 px-3">
                    <div class="flex items-center gap-2">
                      <ClubBadge v-if="trf.fromClubId" :club="store.clubMap[trf.fromClubId]" size="xs" />
                      <span :class="trf.fromClubId ? 'text-slate-200' : 'text-slate-400 italic'">{{ trf.fromClubName }}</span>
                    </div>
                  </td>
                  <td class="py-2.5 px-3">
                    <div class="flex items-center gap-2 flex-wrap">
                      <ClubBadge v-if="trf.toClubId" :club="store.clubMap[trf.toClubId]" size="xs" />
                      <span :class="trf.toClubId ? 'text-white font-semibold' : 'text-slate-400 italic'">{{ trf.toClubName }}</span>
                      <span
                        v-if="trf.transferType === 'loan' || (!trf.transferType && trf.id.startsWith('loan_') && !trf.id.startsWith('loan_ret_'))"
                        class="text-amber-400 font-medium"
                      >
                        (Pinjaman)
                      </span>
                      <span
                        v-else-if="trf.transferType === 'loan_return' || (!trf.transferType && trf.id.startsWith('loan_ret_'))"
                        class="text-sky-400 font-medium"
                      >
                        (Kembali)
                      </span>
                    </div>
                  </td>
                  <td class="py-2.5 px-4 text-right font-bold" :class="trf.feeIdr > 0 ? 'text-emerald-400' : 'text-slate-400'">
                    {{ trf.feeIdr > 0 ? formatMoney(trf.feeIdr, store.currency) : 'Free Transfer' }}
                  </td>
                </tr>
                <tr class="bg-slate-900 font-black text-white border-t border-slate-700">
                  <td class="py-2.5 px-4" colspan="3">TOTAL AKUMULASI BIAYA TRANSFER</td>
                  <td class="py-2.5 px-4 text-right text-emerald-400">{{ formatMoney(totalTransferFees, store.currency) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>

      <!-- ==================== TAB 6: PENCAPAIAN PEMAIN ==================== -->
      <template v-else-if="activeTabKey === 'achievements'">
        <!-- 3 Trophy Category Cards (Tim Nasional, Klub, Individu) -->
        <div class="grid grid-cols-3 gap-3">
          <div
            v-for="cat in trophyCategories"
            :key="cat"
            class="p-4 rounded-xl bg-gradient-to-b from-rose-950/70 to-[#1a0d14] border border-rose-800/40 text-center space-y-1.5"
          >
            <Trophy class="w-6 h-6 text-amber-400 mx-auto" />
            <div class="text-xl font-black text-white">{{ countCategory(cat) }}</div>
            <div class="text-xs font-semibold uppercase tracking-wider text-rose-200/90">{{ cat }}</div>
          </div>
        </div>

        <!-- Achievements Table -->
        <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th class="py-2.5 px-3">Penghargaan / Momen</th>
                  <th class="py-2.5 px-3">Klub</th>
                  <th class="py-2.5 px-3 text-right">Musim</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr v-if="filteredAchievements.length === 0">
                  <td colspan="3" class="py-8 text-center text-slate-500">
                    Belum ada pencapaian pada kategori ini.
                  </td>
                </tr>
                <tr v-for="ach in filteredAchievements" :key="ach.id">
                  <td
                    class="py-2.5 px-3 font-semibold"
                    :class="ach.kind === 'negative' ? 'text-rose-400' : 'text-white'"
                  >
                    {{ ach.title }}
                  </td>
                  <td class="py-2.5 px-3 flex items-center gap-2 text-slate-300">
                    <CountryFlag
                      v-if="resolveAchievementCountry(ach)"
                      :country="resolveAchievementCountry(ach)!"
                      size="xs"
                    />
                    <ClubBadge
                      v-else
                      :club="ach.clubId ? store.clubMap[ach.clubId] : null"
                      size="xs"
                    />
                    {{ ach.clubName }}
                  </td>
                  <td class="py-2.5 px-3 text-right text-slate-400">{{ ach.season }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="flex justify-end">
          <button
            @click="cycleFilter"
            class="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer"
          >
            <Filter class="w-3.5 h-3.5 text-emerald-400" />
            Filter:
            {{
              achievementFilter === 'all'
                ? 'Semua'
                : achievementFilter === 'trophy'
                  ? 'Trofi'
                  : achievementFilter === 'individual'
                    ? 'Penghargaan Individu'
                    : 'Momen Merugikan'
            }}
          </button>
        </div>
      </template>
    </div>

    <!-- GLOBAL FOOTER ACTIONS -->
    <div class="px-4 py-2.5 bg-[#121928] border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
      <div class="flex flex-wrap items-center gap-2">
        <button
          @click="showCompareModal = true"
          class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer"
        >
          <GitCompare class="w-3.5 h-3.5 text-sky-400" /> Perbandingan
        </button>

        <button
          @click="store.toggleScrapbook(player.id)"
          :class="[
            'px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition',
            isInScrapbook
              ? 'bg-amber-500/20 border-amber-500 text-amber-300'
              : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200',
          ]"
        >
          <Bookmark class="w-3.5 h-3.5" />
          {{ isInScrapbook ? 'Hapus dari Scrapbook' : 'Masuk ke Scrapbook' }}
        </button>

        <button
          v-if="!isOwnPlayer"
          @click="handleScoutButtonClick"
          :class="[
            'px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition',
            scoutReport?.status === 'ready'
              ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
              : scoutReport?.status === 'pending'
                ? 'bg-sky-500/20 border-sky-500 text-sky-300'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200',
          ]"
        >
          <Compass class="w-3.5 h-3.5" />
          <template v-if="scoutReport?.status === 'ready'">Lihat Laporan Scout</template>
          <template v-else-if="scoutReport?.status === 'pending'">Sedang Dipantau... ({{ scoutReport.daysRemaining }}h)</template>
          <template v-else>Pantau Perkembangan</template>
        </button>

        <button
          v-if="isOwnPlayer"
          @click="talkFeedback = null; showTalkModal = true"
          class="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
        >
          <MessageSquare class="w-3.5 h-3.5" /> Bicara Dengan Pemain
        </button>

        <button
          v-if="isOwnPlayer"
          @click="handleToggleTransferListed"
          :disabled="player.contractStatus === 'on_loan'"
          :title="player.contractStatus === 'on_loan' ? 'Status: Pemain Pinjaman' : ''"
          :class="[
            'px-3 py-1.5 rounded-lg text-xs font-semibold border',
            player.contractStatus === 'on_loan'
              ? 'bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed'
              : player.isTransferListed
                ? 'bg-amber-500/20 border-amber-500 text-amber-300 cursor-pointer'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200 cursor-pointer',
          ]"
        >
          {{ player.isTransferListed ? 'Hapus dari Daftar Jual' : 'Tambahkan ke Daftar Jual' }}
        </button>

        <button
          v-if="isOwnPlayer"
          @click="handleToggleLoanListed"
          :disabled="player.contractStatus === 'on_loan'"
          :title="player.contractStatus === 'on_loan' ? 'Status: Pemain Pinjaman' : ''"
          :class="[
            'px-3 py-1.5 rounded-lg text-xs font-semibold border',
            player.contractStatus === 'on_loan'
              ? 'bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed'
              : player.isLoanListed
                ? 'bg-sky-500/20 border-sky-500 text-sky-300 cursor-pointer'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200 cursor-pointer',
          ]"
        >
          {{ player.isLoanListed ? 'Hapus dari Daftar Pinjaman' : 'Tambahkan ke Daftar Pinjaman' }}
        </button>

        <button
          v-if="isOwnPlayer && hasU21Team && !isU21Player"
          @click="handleDemoteToU21"
          :disabled="player.contractStatus === 'on_loan' || player.contractStatus === 'loaned_out'"
          class="px-3 py-1.5 rounded-lg text-xs font-semibold border bg-sky-500/15 border-sky-500/40 text-sky-300 disabled:opacity-50"
        >
          Turunkan ke Skuad U21
        </button>

        <button
          v-if="isOwnPlayer && hasU21Team && isU21Player"
          @click="handlePromoteU21"
          :title="emergencyShortage.isShortage ? `Promosi Darurat: ${emergencyShortage.reason}` : 'Promosikan ke Skuad Utama'"
          class="px-3 py-1.5 rounded-lg text-xs font-semibold border bg-emerald-500/15 border-emerald-500/40 text-emerald-300 cursor-pointer"
        >
          Promosikan
        </button>

        <button
          v-if="isOwnPlayer && hasU20Team && !isU20Player"
          @click="handleDemoteToU20"
          :disabled="player.contractStatus === 'on_loan' || player.contractStatus === 'loaned_out'"
          class="px-3 py-1.5 rounded-lg text-xs font-semibold border bg-sky-500/15 border-sky-500/40 text-sky-300 disabled:opacity-50"
        >
          Turunkan ke Skuad U20
        </button>

        <button
          v-if="isOwnPlayer && hasU20Team && isU20Player"
          @click="handlePromoteU20"
          :title="emergencyShortage.isShortage ? `Promosi Darurat: ${emergencyShortage.reason}` : 'Promosikan ke Skuad Utama'"
          class="px-3 py-1.5 rounded-lg text-xs font-semibold border bg-emerald-500/15 border-emerald-500/40 text-emerald-300 cursor-pointer"
        >
          Promosikan
        </button>

        <button
          v-if="isOwnPlayer && hasU19Team && !isU19Player"
          @click="handleDemoteToU19"
          :disabled="player.contractStatus === 'on_loan' || player.contractStatus === 'loaned_out'"
          class="px-3 py-1.5 rounded-lg text-xs font-semibold border bg-sky-500/15 border-sky-500/40 text-sky-300 disabled:opacity-50"
        >
          Turunkan ke Skuad U19
        </button>

        <button
          v-if="isOwnPlayer && hasU19Team && isU19Player"
          @click="handlePromoteU19"
          :title="emergencyShortage.isShortage ? `Promosi Darurat: ${emergencyShortage.reason}` : 'Promosikan ke Skuad Utama'"
          class="px-3 py-1.5 rounded-lg text-xs font-semibold border bg-emerald-500/15 border-emerald-500/40 text-emerald-300 cursor-pointer"
        >
          Promosikan
        </button>

        <button
          v-if="isOwnPlayer && hasU18Team && !isU18Player"
          @click="handleDemoteToU18"
          :disabled="player.contractStatus === 'on_loan' || player.contractStatus === 'loaned_out'"
          class="px-3 py-1.5 rounded-lg text-xs font-semibold border bg-sky-500/15 border-sky-500/40 text-sky-300 disabled:opacity-50"
        >
          Turunkan ke Skuad U18
        </button>

        <button
          v-if="isOwnPlayer && hasU18Team && isU18Player"
          @click="handlePromoteU18"
          :title="emergencyShortage.isShortage ? `Promosi Darurat: ${emergencyShortage.reason}` : 'Promosikan ke Skuad Utama'"
          class="px-3 py-1.5 rounded-lg text-xs font-semibold border bg-emerald-500/15 border-emerald-500/40 text-emerald-300 cursor-pointer"
        >
          Promosikan
        </button>

        <button
          v-if="isOwnPlayer && hasBTeam && !isBTeamPlayer"
          @click="handleDemoteToBTeam"
          :disabled="player.contractStatus === 'on_loan' || player.contractStatus === 'loaned_out'"
          class="px-3 py-1.5 rounded-lg text-xs font-semibold border bg-sky-500/15 border-sky-500/40 text-sky-300 disabled:opacity-50"
        >
          Turunkan ke Skuad B
        </button>

        <button
          v-if="isOwnPlayer && hasBTeam && isBTeamPlayer"
          @click="handlePromoteBTeam"
          class="px-3 py-1.5 rounded-lg text-xs font-semibold border bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
        >
          Promosikan
        </button>

        <button
          v-if="isOwnPlayer && isUncontractedDev"
          @click="handleSignProContract"
          title="Berikan kontrak profesional agar tidak bisa direkrut gratis oleh klub lain"
          class="px-3 py-1.5 rounded-lg text-xs font-semibold border bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25 cursor-pointer"
        >
          Ikat Kontrak Pro
        </button>

        <span
          v-if="player.contractStatus === 'on_loan' && player.loanInfo"
          class="px-3 py-1.5 rounded-lg bg-sky-500/15 border border-sky-500/40 text-sky-300 text-xs font-semibold"
        >
          Pinjaman dari {{ player.loanInfo.originClubName }} (s/d {{ player.loanInfo.endDate }})
        </span>
        <span v-if="loanToast" class="text-xs text-emerald-300 font-semibold">{{ loanToast }}</span>
      </div>

      <div v-if="canMakeOffer" class="flex flex-wrap items-center gap-2">
        <button
          @click="showNegotiation = true"
          :title="canSignDirect ? 'Dapat direkrut langsung tanpa biaya transfer' : undefined"
          class="px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
        >
          <Handshake class="w-3.5 h-3.5" />
          {{ canSignDirect ? 'Tawarkan Kontrak' : 'Ajukan Tawaran' }}
        </button>
      </div>
    </div>

    <!-- COMPARISON MODAL -->
    <div v-if="showCompareModal" class="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="w-full max-w-2xl bg-[#101827] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
        <div class="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div class="text-sm font-bold text-white">Perbandingan Pemain ({{ player.position }})</div>
          <button @click="showCompareModal = false" class="p-1 rounded hover:bg-slate-800 text-slate-400 cursor-pointer">
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="p-5 space-y-4 text-xs">
          <div class="flex items-center justify-between gap-4">
            <div class="flex-1 p-3 rounded-lg bg-slate-900 border border-emerald-500/40 font-bold text-white">
              {{ player.name }} (OVR {{ player.overall }})
            </div>
            <span class="text-slate-500 font-bold">VS</span>
            <select
              v-model="compareTargetId"
              class="flex-1 p-3 rounded-lg bg-slate-900 border border-slate-700 text-white font-semibold"
            >
              <option v-for="c in compareCandidates" :key="c.id" :value="c.id">
                {{ c.name }} (OVR {{ c.overall }})
              </option>
            </select>
          </div>

          <div v-if="compareTarget" class="space-y-1.5 max-h-72 overflow-y-auto pr-1">
            <div
              v-for="attr in posAttrs"
              :key="attr"
              class="grid grid-cols-3 items-center py-1 border-b border-slate-800/60"
            >
              <div class="text-center font-bold" :class="(player.attributes[attr] ?? 0) >= (compareTarget.attributes[attr] ?? 0) ? 'text-emerald-400' : 'text-slate-300'">
                {{ player.attributes[attr] ?? 60 }}
              </div>
              <div class="text-center text-slate-400">{{ attr }}</div>
              <div class="text-center font-bold" :class="(compareTarget.attributes[attr] ?? 0) >= (player.attributes[attr] ?? 0) ? 'text-sky-400' : 'text-slate-300'">
                {{ compareTarget.attributes[attr] ?? 60 }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- TALK TO PLAYER MODAL -->
    <div v-if="showTalkModal" class="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="w-full max-w-md bg-[#101827] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
        <div class="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div class="text-sm font-bold text-white">Bicara Dengan {{ player.name }}</div>
          <button @click="showTalkModal = false" class="p-1 rounded hover:bg-slate-800 text-slate-400 cursor-pointer">
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="p-5 space-y-3 text-xs">
          <div v-if="talkFeedback" class="p-3 rounded-lg bg-emerald-950/30 border border-emerald-500/40 text-emerald-200">
            {{ talkFeedback }}
          </div>
          <button @click="handleTalk('praise')" class="w-full py-2.5 px-3 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 font-semibold text-left cursor-pointer">
            👍 Puji Performa & Etos Latihan
          </button>
          <button @click="handleTalk('warn')" class="w-full py-2.5 px-3 rounded-lg bg-amber-600/20 hover:bg-amber-600/30 border border-amber-500/40 text-amber-300 font-semibold text-left cursor-pointer">
            ⚠️ Beri Peringatan Performa
          </button>
          <button @click="handleTalk('contract')" class="w-full py-2.5 px-3 rounded-lg bg-sky-600/20 hover:bg-sky-600/30 border border-sky-500/40 text-sky-300 font-semibold text-left cursor-pointer">
            📝 Bahas Masa Depan & Kontrak
          </button>
        </div>
      </div>
    </div>

    <!-- TRANSFER NEGOTIATION MODAL -->
    <TransferNegotiationModal
      v-if="showNegotiation"
      :player="player"
      :stage="canSignDirect ? 'player' : 'club'"
      :transfer-fee-idr="canSignDirect ? 0 : undefined"
      @close="showNegotiation = false"
    />


    <!-- EXTERNAL PLAYER SCOUT REPORT MODAL -->
    <div v-if="showScoutReportModal && scoutReport?.status === 'ready' && player" class="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="w-full max-w-lg bg-[#101827] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
        <div class="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div>
            <div class="text-sm font-bold text-white">Laporan Head Scout: {{ player.name }}</div>
            <div class="text-[11px] text-slate-400">
              {{ scoutReport.scoutName }} (Rating {{ scoutReport.scoutRating }}) • Selesai {{ scoutReport.completedDate }}
            </div>
          </div>
          <button @click="showScoutReportModal = false" class="p-1 rounded hover:bg-slate-800 text-slate-400 cursor-pointer">
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="p-5 space-y-3 text-xs">
          <div class="grid grid-cols-3 gap-2.5 text-center">
            <div class="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
              <div class="text-[10px] text-slate-400">Estimasi Potensi</div>
              <div class="font-bold text-emerald-400">{{ scoutReport.estimatedPotentialMin }}–{{ scoutReport.estimatedPotentialMax }}</div>
            </div>
            <div class="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
              <div class="text-[10px] text-slate-400">Kecocokan Sistem</div>
              <div class="font-bold text-sky-400">{{ scoutReport.fitScore }}%</div>
            </div>
            <div class="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
              <div class="text-[10px] text-slate-400">Tren</div>
              <div class="font-bold text-amber-300 truncate">{{ scoutReport.trendLabel }}</div>
            </div>
          </div>

          <div class="p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/30 space-y-1">
            <div class="font-bold text-emerald-400 uppercase text-[10px]">Kelebihan Utama</div>
            <div v-for="pr in scoutReport.pros" :key="pr" class="text-slate-200">• {{ pr }}</div>
          </div>

          <div class="p-3 rounded-lg bg-rose-950/20 border border-rose-500/30 space-y-1">
            <div class="font-bold text-rose-400 uppercase text-[10px]">Kekurangan</div>
            <div v-for="cn in scoutReport.cons" :key="cn" class="text-slate-200">• {{ cn }}</div>
          </div>

          <div class="p-3 rounded-lg bg-slate-900 border border-slate-800 text-slate-200">
            <strong class="text-sky-400">Rekomendasi:</strong> {{ scoutReport.recommendation }}
          </div>

          <div class="flex justify-between pt-2">
            <button
              @click="store.startPlayerScoutWatch(player.id); showScoutReportModal = false"
              class="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold cursor-pointer"
            >
              Perbarui Pantauan
            </button>
            <button
              @click="showScoutReportModal = false"
              class="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
