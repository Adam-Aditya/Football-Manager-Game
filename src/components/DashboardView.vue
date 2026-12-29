<script setup lang="ts">
import { computed, ref } from 'vue'
import { useGameStore } from '../stores/gameStore'
import type { CompetitionType, Player } from '../types/game'
import { formatMoney, getLeagueLabel } from '../utils/formatters'
import ClubBadge from './ClubBadge.vue'
import ClubCalendarModal from './ClubCalendarModal.vue'
import CountryFlag from './CountryFlag.vue'
import NationalTeamView from './NationalTeamView.vue'
import ContractRenewalModal from './ContractRenewalModal.vue'
import IncomingOfferModal from './IncomingOfferModal.vue'
import {
  Play,
  FastForward,
  Calendar,
  TrendingUp,
  Mail,
  Trophy,
  Users,
  Crown,
  Award,
  Zap,
} from 'lucide-vue-next'

const emit = defineEmits<{
  (e: 'openMatchResult'): void
  (e: 'openLiveMatch'): void
  (e: 'navigate', tab: string): void
  (e: 'openStandings', comp: CompetitionType): void
  (e: 'viewClub', clubId: string): void
  (e: 'viewPlayer', playerId: string): void
  (e: 'openPlayerNegotiation', playerId: string, transferFeeIdr: number): void
}>()

const store = useGameStore()

const club = computed(() => store.userClub)
const userNt = computed(() => store.userNationalTeam)
const isNationalManager = computed(
  () => store.manager.careerMode === 'manager_international' && Boolean(userNt.value)
)
const nextFix = computed(() => store.userNextFixture)
const intlBreak = computed(() => store.currentInternationalBreak)
const squadCap = computed(() => store.userSquadCap)

const ntTeamMap = computed(() => {
  const map: Record<string, (typeof store.nationalTeams)[number]> = {}
  for (const t of store.nationalTeams) map[t.id] = t
  return map
})

const nextNtMatch = computed(() => {
  const nt = userNt.value
  if (!nt || !store.internationalSystem) return null
  const list = [
    ...store.internationalSystem.tournaments.flatMap((t) => t.matches),
    ...store.internationalSystem.friendlyMatches,
  ]
  return (
    list
      .filter((m) => !m.played && m.ageGroup === 'Senior' && (m.homeTeamId === nt.id || m.awayTeamId === nt.id))
      .sort((a, b) => a.week - b.week)[0] ?? null
  )
})

const nearestNtTournament = computed(() => {
  const nt = userNt.value
  if (!nt || !store.internationalSystem) return null
  const participating = store.internationalSystem.tournaments.filter(
    (t) => t.ageGroup === 'Senior' && t.participantIds.includes(nt.id)
  )
  if (participating.length === 0) return null
  return (
    participating.find((t) => t.knockoutRound !== 'completed') ??
    participating[0]!
  )
})

const nearestNtGroup = computed(() => {
  const nt = userNt.value
  const tour = nearestNtTournament.value
  if (!nt || !tour) return null
  return tour.groups.find((g) => g.teamIds.includes(nt.id)) ?? null
})

const ntTopScorers = computed(() => {
  const nt = userNt.value
  if (!nt) return []
  return store.players
    .filter(
      (p) =>
        (p.nationality === nt.nationality || p.nationality === nt.name) &&
        ((p.seasonBreakdown?.international?.goalsOrConceded ?? 0) > 0 || p.nationalGoals > 0)
    )
    .sort(
      (a, b) =>
        (b.seasonBreakdown?.international?.goalsOrConceded ?? 0) -
          (a.seasonBreakdown?.international?.goalsOrConceded ?? 0) ||
        b.nationalGoals - a.nationalGoals ||
        b.overall - a.overall
    )
    .slice(0, 8)
})

const userLeagueComp = computed<CompetitionType>(() => {
  if (!club.value) return 'super_league'
  if (club.value.league === 'super_league') return 'super_league'
  if (club.value.league === 'championship') {
    return club.value.group === 'Timur' ? 'championship_timur' : 'championship_barat'
  }
  if (club.value.league === 'br_serie_c') return 'br_serie_c_a'
  if (club.value.league === 'ar_liga_profesional') {
    const z = store.argentinaZoneMap?.[club.value.id] ?? 'A'
    return z === 'B' ? 'ar_apertura_b' : 'ar_apertura_a'
  }
  if (club.value.league === 'ar_primera_nacional') {
    const z = store.argentinaZoneMap?.[club.value.id] ?? 'A'
    return z === 'B' ? 'ar_pn_b' : 'ar_pn_a'
  }
  if (club.value.league === 'ar_proyeccion') {
    const z = store.argentinaZoneMap?.[club.value.parentClubId ?? ''] ?? 'A'
    return z === 'B' ? 'ar_proyeccion_b' : 'ar_proyeccion_a'
  }
  if (club.value.league === 'fr_national_1') {
    if (club.value.group === 'Grup B') return 'fr_national_1_b'
    if (club.value.group === 'Grup C') return 'fr_national_1_c'
    return 'fr_national_1_a'
  }
  if (club.value.league === 'fr_national_u19') {
    if (club.value.group === 'Grup B') return 'fr_u19_b'
    if (club.value.group === 'Grup C') return 'fr_u19_c'
    if (club.value.group === 'Grup D') return 'fr_u19_d'
    return 'fr_u19_a'
  }
  if (
    club.value.league === 'en_premier_league' ||
    club.value.league === 'en_premier_league_2' ||
    club.value.league === 'en_championship' ||
    club.value.league === 'en_league_one' ||
    club.value.league === 'en_league_two' ||
    club.value.league === 'en_national_league' ||
    club.value.league === 'en_national_league_north' ||
    club.value.league === 'en_national_league_south' ||
    club.value.league.startsWith('jp_') ||
    club.value.league.startsWith('es_') ||
    club.value.league.startsWith('br_') ||
    club.value.league.startsWith('it_') ||
    club.value.league.startsWith('de_') ||
    club.value.league.startsWith('fr_') ||
    club.value.league.startsWith('sa_') ||
    club.value.league.startsWith('ma_')
  ) {
    return club.value.league as CompetitionType
  }
  if (club.value.league === 'liga_nusantara') {
    if (club.value.group === 'Grup B') return 'nusantara_b'
    if (club.value.group === 'Grup C') return 'nusantara_c'
    return 'nusantara_a'
  }
  return club.value.league as CompetitionType
})

const fullStandings = computed(() => store.getSortedStandings(userLeagueComp.value))
const miniStandings = computed(() => fullStandings.value.slice(0, 8))
const userOutsideMini = computed(() => {
  if (!club.value) return null
  const idx = fullStandings.value.findIndex((r) => r.clubId === club.value!.id)
  if (idx < 8 || idx < 0) return null
  return { rank: idx + 1, row: fullStandings.value[idx]! }
})

const userPosition = computed(() => {
  const idx = fullStandings.value.findIndex((r) => r.clubId === club.value?.id)
  return idx >= 0 ? idx + 1 : '-'
})

const activeLeague = computed(() => club.value?.league ?? 'super_league')
const activeLeagueLabel = computed(() => getLeagueLabel(activeLeague.value))

const topScorers = computed(() => {
  return store.players
    .map((p) => {
      const playerClub = p.clubId ? store.clubMap[p.clubId] : undefined
      if (!playerClub || playerClub.league !== activeLeague.value) return null
      const leagueGoals =
        p.position !== 'GK'
          ? (p.seasonBreakdown?.league?.goalsOrConceded ?? 0)
          : Math.max(0, p.stats.goals - p.stats.cupGoals)
      if (leagueGoals <= 0) return null
      return {
        player: p,
        club: playerClub,
        leagueGoals,
        groupLabel: playerClub.group ?? null,
        isUserClub: p.clubId === club.value?.id,
      }
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => {
      if (b.leagueGoals !== a.leagueGoals) return b.leagueGoals - a.leagueGoals
      const aAst = a.player.seasonBreakdown?.league?.assists ?? 0
      const bAst = b.player.seasonBreakdown?.league?.assists ?? 0
      if (bAst !== aAst) return bAst - aAst
      return b.player.overall - a.player.overall
    })
    .slice(0, 8)
})

const dspError = ref<string | null>(null)

function handleAcceptOffer(msgId: string) {
  const res = store.acceptJobOffer(msgId)
  if (res.ok) {
    emit('navigate', 'dashboard')
  }
}

async function handlePrimaryDayOrMatchClick() {
  if (isSimulatingFourWeeks.value) return
  dspError.value = null
  if (store.isTodayMatchday) {
    if (isNationalManager.value) {
      isSimulatingFourWeeks.value = true
      await new Promise((resolve) => setTimeout(resolve, 0))
      try {
        store.advanceNationalWeek()
      } finally {
        isSimulatingFourWeeks.value = false
      }
      return
    }
    const todayFix = store.todayClubMatch
    if (todayFix?.competition === 'friendly') {
      const res = store.simulateFriendlyFixturesOnDate(store.currentDate, true)
      store.saveGame()
      if (res.length > 0) emit('openMatchResult')
      return
    }
    const results = store.simulateUserSingleMatch({ skipDateAdvance: true })
    if (results.length > 0 || store.lastWeekSimulatedFixtures.length > 0) {
      emit('openMatchResult')
    }
    return
  }
  store.advanceDay()
}

async function handleSimOneWeek() {
  if (isSimulatingFourWeeks.value) return
  isSimulatingFourWeeks.value = true
  await new Promise((resolve) => setTimeout(resolve, 0))
  try {
    store.simulateOneWeek()
    if (store.lastWeekSimulatedFixtures.length > 0 || store.lastMatchResults.length > 0) {
      emit('openMatchResult')
    }
  } finally {
    isSimulatingFourWeeks.value = false
  }
}

async function handleSimFourWeeks() {
  if (isSimulatingFourWeeks.value) return
  isSimulatingFourWeeks.value = true
  await new Promise((resolve) => setTimeout(resolve, 0))
  try {
    store.simulateMultipleWeeks(4)
    if (!store.showEndOfSeasonModal && store.lastMatchResults.length > 0) {
      emit('openMatchResult')
    }
  } finally {
    isSimulatingFourWeeks.value = false
  }
}

const showCalendarModal = ref(false)
const isSimulatingFourWeeks = ref(false)
const friendlyActionFeedback = ref<Record<string, string>>({})

function getLeagueCountryForFlag(league?: string | null): string {
  if (!league) return 'Indonesia'
  if (league.startsWith('en_')) return 'England'
  if (league.startsWith('jp_')) return 'Japan'
  if (league.startsWith('es_')) return 'Spain'
  if (league.startsWith('br_')) return 'Brazil'
  if (league.startsWith('it_')) return 'Italy'
  if (league.startsWith('de_')) return 'Germany'
  if (league.startsWith('sa_')) return 'Saudi Arabia'
  if (league.startsWith('ma_')) return 'Morocco'
  if (league.startsWith('ar_')) return 'Argentina'
  return 'Indonesia'
}

const firstMatchdayDate = computed(() => `${store.seasonYear}-08-01`)

const hasPlayedOfficialMatch = computed(() => {
  const cid = club.value?.id
  if (!cid) return false
  return store.fixtures.some((f) => f.played && f.competition !== 'friendly' && (f.homeClubId === cid || f.awayClubId === cid))
})

const effectiveIsPreSeason = computed(() => {
  return store.currentDate < firstMatchdayDate.value && !hasPlayedOfficialMatch.value && store.currentWeek <= 1
})

const daysToMatchday1 = computed(() => {
  const curMs = Date.parse(store.currentDate)
  const md1Ms = Date.parse(firstMatchdayDate.value)
  if (!Number.isFinite(curMs) || !Number.isFinite(md1Ms)) return Math.max(0, store.preSeasonDaysLeft)
  return Math.max(0, Math.round((md1Ms - curMs) / 86_400_000))
})

const domesticCupLabel = computed(() => {
  const lg = club.value?.league
  if (!lg) return 'piala domestik'
  if (lg === 'super_league' || lg === 'championship') return 'I.League Cup'
  if (lg.startsWith('en_') && lg !== 'en_premier_league_2') return 'FA Cup / EFL Cup'
  if (lg.startsWith('jp_') && lg !== 'jp_prince_takamado_u18') return "Emperor's Cup / J.League Cup"
  if (lg.startsWith('es_')) return 'Copa del Rey'
  if (lg.startsWith('it_') && lg !== 'it_primavera_1') return 'Coppa Italia'
  if (lg.startsWith('br_') && lg !== 'br_cbf_u20') return 'Copa do Brasil'
  if (lg.startsWith('de_') && lg !== 'de_u19_nachwuchsliga') return 'DFB-Pokal'
  if (lg.startsWith('sa_')) return "King's Cup"
  if (lg.startsWith('ma_')) return "Coupe du Trône / Coupe d'Excellence"
  if (lg.startsWith('ar_') && lg !== 'ar_proyeccion') return 'Copa Argentina'
  return 'piala domestik'
})

const calendarCardInfo = computed(() => {
  const d = store.currentDate
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
  const [y, m, day] = d.split('-')
  const formattedDate = `${Number(day)} ${months[(Number(m) || 1) - 1]} ${y}`
  const phaseLabel = effectiveIsPreSeason.value
    ? 'Pra-Musim'
    : intlBreak.value
      ? 'Jeda Internasional'
      : 'Musim Reguler'
  const ym = d.slice(0, 7)
  const cid = store.manager.clubId
  let monthMatches = 0
  if (cid) {
    for (const f of store.fixtures) {
      if (f.homeClubId !== cid && f.awayClubId !== cid) continue
      if (store.getFixtureExactDate(f).startsWith(ym)) monthMatches += 1
    }
  }
  return { formattedDate, phaseLabel, monthMatches }
})

function handleAcceptFriendlyInvite(msgId: string) {
  const res = store.acceptFriendlyInvite(msgId)
  if (!res.ok) {
    friendlyActionFeedback.value[msgId] = res.message
  }
}

const expandedReminderIds = ref<Record<string, boolean>>({})
const renewalPlayer = ref<Player | null>(null)
const counterOfferMsgId = ref<string | null>(null)

function handleInboxClick(msgId: string, hasReminder: boolean) {
  store.markInboxRead(msgId)
  if (hasReminder) {
    expandedReminderIds.value[msgId] = !expandedReminderIds.value[msgId]
  }
  const message = store.inbox.find((item) => item.id === msgId)
  if (message?.playerNegotiation) {
    emit('openPlayerNegotiation', message.playerNegotiation.playerId, message.playerNegotiation.transferFeeIdr)
  }
}

function openContractRenewal(playerId: string) {
  const p = store.players.find((pl) => pl.id === playerId)
  if (p) renewalPlayer.value = p
}
</script>

<template>
  <div class="space-y-4">
    <!-- Top Action & Next Match Banner -->
    <div class="grid grid-cols-1 xl:grid-cols-12 gap-4">
      <!-- Next Match Card -->
      <div class="xl:col-span-7 bg-[#111927] border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
            <Calendar class="w-4 h-4" />
            Jadwal Berikutnya • Pekan {{ store.currentWeek }}
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            <span
              v-if="club"
              :class="[
                'px-2.5 py-0.5 rounded-full text-[11px] font-semibold border',
                store.userTransferWindowStatus.isOpen
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : 'bg-slate-900 border-slate-700 text-slate-400',
              ]"
            >
              {{ store.userTransferWindowStatus.isOpen ? '🟢 ' : '' }}{{ store.userTransferWindowStatus.badgeText }}
            </span>
            <span
              v-if="nextFix"
              :class="[
                'text-[11px] px-2.5 py-0.5 rounded-full font-semibold border',
                nextFix.competition === 'ileague_cup'
                  ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                  : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
              ]"
            >
              {{ nextFix.roundName }}
            </span>
          </div>
        </div>

        <div v-if="isNationalManager && userNt" class="space-y-2">
          <div v-if="nextNtMatch" class="flex items-center justify-between gap-4 py-2 px-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
            <div class="flex items-center gap-2.5 flex-1 min-w-0">
              <CountryFlag :country="ntTeamMap[nextNtMatch.homeTeamId]?.isoCode || ntTeamMap[nextNtMatch.homeTeamId]?.nationality" size="md" />
              <div class="min-w-0">
                <div class="text-sm font-bold text-white truncate">{{ ntTeamMap[nextNtMatch.homeTeamId]?.name }}</div>
                <div class="text-[11px] text-slate-400">
                  {{ nextNtMatch.stage === 'friendly' || nextNtMatch.stage === 'group' ? 'Kandang' : 'Netral' }}
                </div>
              </div>
            </div>

            <div class="text-center shrink-0 px-2">
              <div class="px-3 py-1 rounded bg-slate-950 border border-slate-800 text-xs font-bold text-slate-300">VS</div>
              <div class="text-[10px] text-sky-300 mt-1">{{ nextNtMatch.tournamentName }} • M{{ nextNtMatch.week }} ({{ nextNtMatch.date }})</div>
            </div>

            <div class="flex items-center justify-end gap-2.5 flex-1 min-w-0 text-right">
              <div class="min-w-0">
                <div class="text-sm font-bold text-white truncate">{{ ntTeamMap[nextNtMatch.awayTeamId]?.name }}</div>
                <div class="text-[11px] text-slate-400">
                  {{ nextNtMatch.stage === 'friendly' || nextNtMatch.stage === 'group' ? 'Tandang' : 'Netral' }}
                </div>
              </div>
              <CountryFlag :country="ntTeamMap[nextNtMatch.awayTeamId]?.isoCode || ntTeamMap[nextNtMatch.awayTeamId]?.nationality" size="md" />
            </div>
          </div>
          <div v-else class="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-center text-xs text-slate-300">
            Tidak ada jadwal resmi timnas tersisa pada musim {{ store.seasonLabel }}.
          </div>
        </div>

        <div v-else-if="!club" class="p-4 rounded-xl bg-slate-900/70 border border-slate-800 text-center space-y-2">
          <div class="text-xs font-bold uppercase tracking-wider text-amber-300">
            Status: Free Agent Manager (Tidak Ada Klub)
          </div>
          <p class="text-[11px] text-slate-300">
            Kirim lamaran di Job Center lalu tekan Lanjutkan untuk menerima balasan kontrak di Kotak Masuk.
          </p>
        </div>

        <div v-else-if="effectiveIsPreSeason" class="p-4 rounded-xl bg-amber-950/30 border border-amber-500/40 text-center space-y-2">
          <div class="text-xs font-bold uppercase tracking-wider text-amber-300">
            Bursa Transfer Pra-Musim ({{ daysToMatchday1 }} Hari Menuju Matchday 1)
          </div>
          <p class="text-[11px] text-slate-300">
            Gunakan periode pra-musim untuk merekrut pemain, negosiasi kontrak, dan menyusun Starting XI + 7 cadangan sebelum Pekan 1 dimulai.
          </p>
        </div>

        <div v-else-if="intlBreak" class="p-4 rounded-xl bg-sky-950/30 border border-sky-500/40 text-center space-y-2">
          <div class="text-xs font-bold uppercase tracking-wider text-sky-300">
            🏳️ {{ intlBreak.label }}
          </div>
          <p class="text-[11px] text-slate-300">
            Tidak ada jadwal liga maupun {{ domesticCupLabel }}. Pemain inti berpeluang dipanggil Timnas, sementara pemain lain memulihkan stamina.
          </p>
        </div>

        <div v-else-if="nextFix" class="flex items-center justify-between gap-4 py-2 px-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
          <button
            @click="nextFix.homeClubId !== club?.id && emit('viewClub', nextFix.homeClubId)"
            :class="['flex items-center gap-3 flex-1 min-w-0 text-left', nextFix.homeClubId !== club?.id ? 'hover:text-emerald-400 cursor-pointer' : '']"
          >
            <ClubBadge :club="store.clubMap[nextFix.homeClubId]" size="md" />
            <div class="min-w-0">
              <div class="text-sm font-bold text-white truncate">{{ store.clubMap[nextFix.homeClubId]?.name }}</div>
              <div class="text-[11px] text-slate-400">Kandang</div>
            </div>
          </button>

          <div class="px-3 py-1 rounded bg-slate-950 border border-slate-800 text-xs font-bold text-slate-400">
            VS
          </div>

          <button
            @click="nextFix.awayClubId !== club?.id && emit('viewClub', nextFix.awayClubId)"
            :class="['flex items-center justify-end gap-3 flex-1 min-w-0 text-right', nextFix.awayClubId !== club?.id ? 'hover:text-emerald-400 cursor-pointer' : '']"
          >
            <div class="min-w-0">
              <div class="text-sm font-bold text-white truncate">{{ store.clubMap[nextFix.awayClubId]?.name }}</div>
              <div class="text-[11px] text-slate-400">Tandang</div>
            </div>
            <ClubBadge :club="store.clubMap[nextFix.awayClubId]" size="md" />
          </button>
        </div>

        <div v-else class="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-center text-sm text-slate-300">
          {{ store.seasonFinished ? 'Seluruh pertandingan musim ini telah selesai!' : 'Tidak ada pertandingan klub Anda pekan ini (jeda kompetisi).' }}
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <template v-if="!store.seasonFinished">
            <button
              @click="handlePrimaryDayOrMatchClick"
              :disabled="isSimulatingFourWeeks"
              :class="[
                'flex-1 min-w-[190px] py-2.5 px-4 rounded-lg text-white font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed shadow-lg',
                store.isTodayMatchday
                  ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-950/50'
                  : 'bg-sky-600 hover:bg-sky-500 shadow-sky-950/50',
              ]"
            >
              <Zap v-if="store.isTodayMatchday" class="w-4 h-4" />
              <Play v-else class="w-4 h-4 fill-current" />
              {{ store.isTodayMatchday ? 'Simulasi Pertandingan Otomatis' : 'Lanjutkan (Simulasi 1 Hari)' }}
            </button>
            <button
              @click="store.advanceDay()"
              :disabled="isSimulatingFourWeeks"
              class="py-2.5 px-4 rounded-lg bg-emerald-700/80 hover:bg-emerald-600 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer shadow-lg"
            >
              <Play class="w-3.5 h-3.5 fill-current" />
              Lanjut hari berikutnya
            </button>
            <button
              @click="handleSimOneWeek"
              :disabled="isSimulatingFourWeeks"
              class="py-2.5 px-4 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer shadow-lg"
            >
              <Play class="w-3.5 h-3.5 fill-current" />
              {{ isSimulatingFourWeeks ? 'Mensimulasikan...' : 'Lanjutkan (Simulasi 1 Pekan)' }}
            </button>
            <button
              @click="handleSimFourWeeks"
              :disabled="isSimulatingFourWeeks"
              class="py-2.5 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-60 disabled:cursor-not-allowed text-slate-200 font-semibold text-xs flex items-center gap-1.5 border border-slate-700 transition cursor-pointer"
            >
              <FastForward class="w-4 h-4" />
              {{ isSimulatingFourWeeks ? 'Mensimulasikan...' : 'Simulasi 4 Pekan' }}
            </button>
          </template>
          <button
            v-if="store.seasonFinished"
            @click="store.showEndOfSeasonModal = true"
            class="flex-1 py-2.5 px-4 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Award class="w-4 h-4" />
            Akhir Musim (30 Juni) — Lanjut ke Musim Berikutnya
          </button>
        </div>
        <div
          v-if="dspError"
          class="mt-2 px-3 py-2 rounded-lg bg-rose-500/15 border border-rose-500/40 text-xs text-rose-300 font-medium"
        >
          {{ dspError }}
        </div>
      </div>

      <!-- Club & Career KPI Grid -->
      <div v-if="isNationalManager && userNt" class="xl:col-span-5 grid grid-cols-2 gap-3">
        <div class="bg-[#111927] border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between">
          <div class="text-[11px] text-slate-400 flex items-center justify-between">
            Ranking FIFA <Trophy class="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div class="text-2xl font-bold text-white mt-1 flex items-center gap-2">
            <span>#{{ userNt.fifaRanking }}</span>
            <span
              v-if="userNt.previousRanking - userNt.fifaRanking > 0"
              class="text-xs font-bold text-emerald-400"
            >
              ▲ +{{ userNt.previousRanking - userNt.fifaRanking }}
            </span>
            <span
              v-else-if="userNt.previousRanking - userNt.fifaRanking < 0"
              class="text-xs font-bold text-rose-400"
            >
              ▼ {{ userNt.previousRanking - userNt.fifaRanking }}
            </span>
            <span v-else class="text-xs text-slate-500">–</span>
          </div>
          <div class="text-[11px] text-slate-400 truncate">{{ userNt.points.toFixed(2) }} Poin FIFA</div>
        </div>

        <div class="bg-[#111927] border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between">
          <div class="text-[11px] text-slate-400 flex items-center justify-between">
            Konfederasi & Target <Award class="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div class="text-xl font-bold text-emerald-300 mt-1">{{ userNt.confederation }}</div>
          <div class="text-[11px] text-slate-400 truncate">
            {{ nearestNtTournament ? nearestNtTournament.name : `Siklus Tahun ${store.internationalSystem?.cycleYear ?? 1}/4` }}
          </div>
        </div>

        <div class="bg-[#111927] border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between">
          <div class="text-[11px] text-slate-400 flex items-center justify-between">
            Skuad Timnas <Users class="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div class="text-2xl font-bold text-white mt-1">{{ userNt.calledPlayerIds.length }}/23</div>
          <div class="text-[11px] text-slate-400 truncate">Pemain Dipanggil</div>
        </div>

        <div class="bg-[#111927] border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between">
          <div class="text-[11px] text-slate-400 flex items-center justify-between">
            Rekor Timnas <TrendingUp class="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div class="text-lg font-bold text-amber-300 mt-1">
            {{ store.manager.careerWins }}M - {{ store.manager.careerDraws }}S - {{ store.manager.careerLosses }}K
          </div>
          <div class="text-[11px] text-slate-400 truncate">Reputasi: {{ Math.round(store.manager.reputation) }}</div>
        </div>
      </div>

      <div v-else class="xl:col-span-5 grid grid-cols-2 gap-3">
        <button
          @click="showCalendarModal = true"
          class="bg-[#111927] hover:bg-[#152033] border border-slate-800 hover:border-emerald-500/50 rounded-xl p-3.5 flex flex-col justify-between text-left transition cursor-pointer"
        >
          <div class="text-[11px] text-slate-400 flex items-center justify-between w-full">
            <span>Kalender</span>
            <Calendar class="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div class="mt-1">
            <div class="text-lg font-bold text-white leading-tight">{{ calendarCardInfo.formattedDate }}</div>
            <div class="text-[11px] text-emerald-300 font-semibold mt-0.5">
              {{ calendarCardInfo.phaseLabel }} • {{ calendarCardInfo.monthMatches }} Laga Bulan Ini
            </div>
          </div>
          <div class="text-[10px] text-sky-400 font-medium mt-1">Klik untuk lihat jadwal lengkap →</div>
        </button>

        <div class="bg-[#111927] border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between">
          <div class="text-[11px] text-slate-400 flex items-center justify-between">
            Kapasitas Skuad <Users class="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div
            :class="[
              'text-2xl font-bold mt-1',
              squadCap.status === 'full' ? 'text-rose-400' : squadCap.status === 'warning' ? 'text-amber-400' : 'text-white',
            ]"
          >
            {{ squadCap.count }}/{{ squadCap.max }}
          </div>
          <button @click="emit('navigate', 'squad')" class="text-[11px] text-sky-400 hover:underline text-left cursor-pointer">
            Kelola Skuad →
          </button>
        </div>

        <div v-if="club" class="bg-[#111927] border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between">
          <div class="text-[11px] text-slate-400 flex items-center justify-between">
            Budget Transfer & Gaji <Crown class="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div class="text-lg font-bold text-emerald-400 mt-1 truncate">
            {{ formatMoney(club.budgetIdr, store.currency) }}
          </div>
          <div class="text-[11px] text-slate-400 truncate">
            Gaji: <strong :class="store.userRemainingWageWeeklyIdr >= 0 ? 'text-amber-300' : 'text-rose-400'">{{ formatMoney(store.userRemainingWageWeeklyIdr, store.currency) }}/mgg</strong>
          </div>
        </div>
        <div v-else class="bg-[#111927] border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between">
          <div class="text-[11px] text-slate-400 flex items-center justify-between">
            Kepemilikan Saham <Crown class="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div class="text-2xl font-bold text-amber-400 mt-1">{{ store.manager.clubOwnershipPct }}%</div>
          <div class="text-[11px] text-slate-400">
            {{ store.manager.isClubPresident ? 'Club President & Manager' : 'Target >= 51% Presiden' }}
          </div>
        </div>

        <div class="bg-[#111927] border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between">
          <div class="text-[11px] text-slate-400 flex items-center justify-between">
            Saldo Pribadi <TrendingUp class="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div class="text-lg font-bold text-emerald-400 mt-1 truncate">
            {{ formatMoney(store.manager.personalBalanceIdr, store.currency) }}
          </div>
          <button @click="emit('navigate', 'president')" class="text-[11px] text-emerald-400 hover:underline text-left cursor-pointer">
            Beli Saham / Aset →
          </button>
        </div>
      </div>
    </div>

    <!-- Bottom Grid: Standings Mini, Inbox, Top Scorers -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
      <!-- Mini Standings -->
      <div v-if="isNationalManager && userNt" class="lg:col-span-5 bg-[#111927] border border-slate-800 rounded-xl p-4 flex flex-col">
        <div class="flex items-center justify-between mb-3 shrink-0">
          <h3 class="text-xs font-bold uppercase tracking-wider text-slate-300">
            Klasemen Turnamen Terdekat
          </h3>
          <span class="text-[11px] font-semibold text-sky-400">
            {{ nearestNtTournament?.name ?? 'Turnamen Internasional' }}
          </span>
        </div>
        <div v-if="nearestNtGroup" class="flex-1 overflow-x-auto">
          <div class="text-[11px] font-bold text-emerald-300 mb-1.5">{{ nearestNtGroup.name }}</div>
          <table class="w-full text-xs">
            <thead>
              <tr class="text-slate-400 border-b border-slate-800">
                <th class="py-1.5 text-left">#</th>
                <th class="py-1.5 text-left">Negara</th>
                <th class="py-1.5 text-center">M</th>
                <th class="py-1.5 text-center">SG</th>
                <th class="py-1.5 text-right">Poin</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/60">
              <tr
                v-for="(row, idx) in [...nearestNtGroup.standings].sort((a, b) => b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf)"
                :key="row.teamId"
                :class="row.teamId === userNt.id ? 'bg-emerald-500/10 text-emerald-300 font-semibold' : 'text-slate-200'"
              >
                <td class="py-2">{{ idx + 1 }}</td>
                <td class="py-2 flex items-center gap-2">
                  <CountryFlag :country="ntTeamMap[row.teamId]?.isoCode || ntTeamMap[row.teamId]?.nationality" size="xs" />
                  <span class="truncate">{{ ntTeamMap[row.teamId]?.name ?? row.teamId }}</span>
                </td>
                <td class="py-2 text-center">{{ row.played }}</td>
                <td class="py-2 text-center">{{ row.gf - row.ga }}</td>
                <td class="py-2 text-right font-bold">{{ row.pts }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="flex-1 flex items-center justify-center text-xs text-slate-400 text-center py-6">
          {{ nearestNtTournament ? `${nearestNtTournament.name} sedang pada tahap ${nearestNtTournament.knockoutRound.toUpperCase()}.` : 'Belum ada grup turnamen aktif untuk timnas Anda pada musim ini.' }}
        </div>
      </div>

      <div v-else class="lg:col-span-5 bg-[#111927] border border-slate-800 rounded-xl p-4 flex flex-col">
        <div class="flex items-center justify-between mb-3 shrink-0">
          <h3 class="text-xs font-bold uppercase tracking-wider text-slate-300">Klasemen Sementara</h3>
          <button @click="emit('openStandings', userLeagueComp)" class="text-xs text-emerald-400 hover:underline cursor-pointer">
            Lihat Klasemen →
          </button>
        </div>
        <div class="flex-1 overflow-x-auto">
          <table class="w-full text-xs">
            <thead>
              <tr class="text-slate-400 border-b border-slate-800">
                <th class="py-1.5 text-left">#</th>
                <th class="py-1.5 text-left">Klub</th>
                <th class="py-1.5 text-center">M</th>
                <th class="py-1.5 text-center">SG</th>
                <th class="py-1.5 text-right">Poin</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/60">
              <tr
                v-for="(row, idx) in miniStandings"
                :key="row.clubId"
                :class="row.clubId === club?.id ? 'bg-emerald-500/10 text-emerald-300 font-semibold' : 'text-slate-200'"
              >
                <td class="py-2">{{ idx + 1 }}</td>
                <td class="py-2">
                  <button
                    @click="row.clubId !== club?.id && emit('viewClub', row.clubId)"
                    :class="['flex items-center gap-2 text-left max-w-[165px]', row.clubId !== club?.id ? 'hover:text-emerald-400 cursor-pointer' : '']"
                  >
                    <ClubBadge :club="store.clubMap[row.clubId]" size="xs" />
                    <span class="truncate">{{ store.clubMap[row.clubId]?.name }}</span>
                  </button>
                </td>
                <td class="py-2 text-center">{{ row.played }}</td>
                <td class="py-2 text-center">{{ row.goalsFor - row.goalsAgainst }}</td>
                <td class="py-2 text-right font-bold">{{ row.points }}</td>
              </tr>
              <tr v-if="userOutsideMini" class="bg-emerald-500/10 text-emerald-300 font-semibold border-t-2 border-emerald-500/30">
                <td class="py-2">{{ userOutsideMini.rank }}</td>
                <td class="py-2">
                  <div class="flex items-center gap-2 max-w-[165px]">
                    <ClubBadge :club="store.clubMap[userOutsideMini.row.clubId]" size="xs" />
                    <span class="truncate">{{ store.clubMap[userOutsideMini.row.clubId]?.name }}</span>
                  </div>
                </td>
                <td class="py-2 text-center">{{ userOutsideMini.row.played }}</td>
                <td class="py-2 text-center">{{ userOutsideMini.row.goalsFor - userOutsideMini.row.goalsAgainst }}</td>
                <td class="py-2 text-right font-bold">{{ userOutsideMini.row.points }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400 shrink-0">
          <span>{{ activeLeagueLabel }} ({{ fullStandings.length }} Klub)</span>
          <span v-if="club" class="text-emerald-400 font-semibold">Posisi Anda: #{{ userPosition }}</span>
        </div>
      </div>

      <!-- Inbox -->
      <div class="lg:col-span-4 bg-[#111927] border border-slate-800 rounded-xl p-4 flex flex-col">
        <div class="flex items-center justify-between mb-3 shrink-0">
          <h3 class="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Mail class="w-3.5 h-3.5 text-sky-400" /> Kotak Masuk Manajer
          </h3>
          <span class="text-[11px] text-slate-400">{{ store.unreadInboxCount }} baru</span>
        </div>
        <div class="flex-1 space-y-2 min-h-[260px] max-h-[380px] overflow-y-auto pr-1">
          <div
            v-for="msg in store.inbox.slice(0, 15)"
            :key="msg.id"
            @click="handleInboxClick(msg.id, Boolean(msg.contractReminder))"
            :class="[
              'p-2.5 rounded-lg border text-xs cursor-pointer transition',
              msg.read
                ? 'bg-slate-900/40 border-slate-800/70 text-slate-400'
                : 'bg-slate-900 border-sky-500/40 text-slate-200',
            ]"
          >
            <div class="flex items-center justify-between gap-2 mb-0.5">
              <span class="font-semibold truncate">{{ msg.title }}</span>
              <span class="text-[10px] text-slate-500 shrink-0">{{ msg.date }}</span>
            </div>
            <p class="text-[11px] text-slate-400">{{ msg.body }}</p>

            <!-- Contract Reminder Expandable List -->
            <div v-if="msg.contractReminder" class="mt-2 pt-2 border-t border-slate-800/80 space-y-1.5">
              <div class="flex items-center justify-between">
                <span class="text-[10px] font-bold text-amber-300">
                  {{ msg.contractReminder.players.length }} Pemain Kontrak Berakhir
                </span>
                <button
                  @click.stop="expandedReminderIds[msg.id] = !expandedReminderIds[msg.id]"
                  class="text-[10px] text-emerald-400 hover:underline font-semibold cursor-pointer"
                >
                  {{ expandedReminderIds[msg.id] ? 'Tutup Daftar ▲' : 'Lihat & Negosiasi ▼' }}
                </button>
              </div>
              <div v-if="expandedReminderIds[msg.id]" class="space-y-1 max-h-40 overflow-y-auto pr-0.5">
                <div
                  v-for="cp in msg.contractReminder.players"
                  :key="cp.playerId"
                  class="flex items-center justify-between gap-2 p-1.5 rounded bg-slate-950/70 border border-slate-800/80 text-[11px]"
                >
                  <div class="min-w-0">
                    <button
                      @click.stop="emit('viewPlayer', cp.playerId)"
                      class="font-semibold text-white hover:text-emerald-400 truncate block text-left cursor-pointer"
                    >
                      {{ cp.name }} ({{ cp.position }})
                    </button>
                    <div class="text-[10px] text-slate-400">
                      {{ cp.age }} thn • OVR {{ cp.overall }} • {{ formatMoney(cp.wageWeeklyIdr, store.currency) }}/mgg
                    </div>
                  </div>
                  <button
                    @click.stop="openContractRenewal(cp.playerId)"
                    class="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold shrink-0 cursor-pointer"
                  >
                    Negosiasi
                  </button>
                </div>
              </div>
            </div>

            <!-- Friendly Match Invitation -->
            <div v-if="msg.friendlyInvite" class="mt-2 pt-2 border-t border-slate-800/80 space-y-2">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-1.5 min-w-0">
                  <ClubBadge :club="store.clubMap[msg.friendlyInvite.opponentClubId]" size="xs" />
                  <CountryFlag
                    :country="getLeagueCountryForFlag(store.clubMap[msg.friendlyInvite.opponentClubId]?.league ?? msg.friendlyInvite.opponentLeague)"
                    size="xs"
                  />
                  <span class="font-semibold text-slate-200 truncate">{{ msg.friendlyInvite.opponentClubName }}</span>
                </div>
                <span class="text-[10px] text-sky-300 font-semibold shrink-0">
                  {{ msg.friendlyInvite.matchDate }} • {{ msg.friendlyInvite.isUserHome ? 'Kandang' : 'Tandang' }}
                </span>
              </div>
              <div v-if="msg.friendlyInvite.status === 'pending'" class="flex flex-wrap items-center gap-1.5">
                <button
                  @click.stop="handleAcceptFriendlyInvite(msg.id)"
                  class="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold cursor-pointer"
                >
                  Terima
                </button>
                <button
                  @click.stop="store.rejectFriendlyInvite(msg.id)"
                  class="px-2.5 py-1 rounded bg-rose-600/80 hover:bg-rose-500 text-white text-[10px] font-bold cursor-pointer"
                >
                  Tolak
                </button>
              </div>
              <div v-else class="text-[10px] font-bold" :class="msg.friendlyInvite.status === 'accepted' ? 'text-emerald-400' : 'text-rose-400'">
                Status: {{ msg.friendlyInvite.status === 'accepted' ? 'Diterima' : 'Ditolak' }}
                <span v-if="friendlyActionFeedback[msg.id]" class="text-amber-300 font-normal"> ({{ friendlyActionFeedback[msg.id] }})</span>
              </div>
            </div>

            <!-- Incoming Transfer Offer -->
            <div v-if="msg.incomingOffer" class="mt-2 pt-2 border-t border-slate-800/80 space-y-2">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-1.5 min-w-0">
                  <ClubBadge :club="store.clubMap[msg.incomingOffer.buyerClubId]" size="xs" />
                  <span class="font-semibold text-slate-200 truncate">{{ msg.incomingOffer.buyerClubName }}</span>
                </div>
                <span class="text-[10px] text-slate-400 shrink-0">Batas: Pekan {{ msg.incomingOffer.deadlineWeek }}</span>
              </div>
              <div class="flex items-center justify-between text-[11px] bg-slate-950/60 px-2 py-1 rounded border border-slate-800">
                <span class="text-slate-400">
                  {{ msg.incomingOffer.isLoan ? 'Biaya Pinjam' : 'Tawaran' }}:
                  <strong class="text-emerald-400">{{ formatMoney(msg.incomingOffer.offerFeeIdr, store.currency) }}</strong>
                  <template v-if="msg.incomingOffer.isLoan">
                    • {{ msg.incomingOffer.loanDuration === 'half_season' ? 'Separuh Musim' : '1 Musim' }} (Gaji {{ msg.incomingOffer.wageSplitPct ?? 100 }}%)
                  </template>
                </span>
                <span class="text-slate-400">Pasar: {{ formatMoney(msg.incomingOffer.marketValueIdr, store.currency) }}</span>
              </div>
              <div v-if="msg.incomingOffer.status === 'pending'" class="flex flex-wrap items-center gap-1.5">
                <button
                  @click.stop="store.acceptIncomingOffer(msg.id)"
                  class="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold cursor-pointer"
                >
                  Terima Tawaran
                </button>
                <button
                  @click.stop="counterOfferMsgId = msg.id"
                  class="px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-500 text-white text-[10px] font-bold cursor-pointer"
                >
                  Negosiasi / Counter Offer
                </button>
                <button
                  @click.stop="store.rejectIncomingOffer(msg.id)"
                  class="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-semibold cursor-pointer"
                >
                  Tolak / Tahan Pemain
                </button>
              </div>
              <div v-else class="text-[10px] font-bold" :class="msg.incomingOffer.status === 'accepted' ? 'text-emerald-400' : 'text-rose-400'">
                Status: {{ msg.incomingOffer.status === 'accepted' ? (msg.incomingOffer.isLoan ? 'Dipinjamkan' : 'Terjual') : msg.incomingOffer.status === 'rejected' ? 'Ditolak' : 'Kedaluwarsa / Ditarik' }}
              </div>
            </div>

            <div v-if="msg.jobOffer && msg.jobOffer.status === 'pending'" class="flex items-center gap-2 mt-2 pt-2 border-t border-slate-800">
              <button
                @click.stop="handleAcceptOffer(msg.id)"
                class="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer"
              >
                Terima Kontrak
              </button>
              <button
                @click.stop="store.declineJobOffer(msg.id)"
                class="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold cursor-pointer"
              >
                Tolak Tawaran
              </button>
            </div>
            <div v-else-if="msg.jobOffer" class="mt-1 text-[10px] font-bold" :class="msg.jobOffer.status === 'accepted' ? 'text-emerald-400' : 'text-rose-400'">
              Status Tawaran: {{ msg.jobOffer.status === 'accepted' ? 'Diterima' : 'Ditolak' }}
            </div>
          </div>
        </div>
      </div>

      <!-- Top Scorers / National Team Scorers -->
      <div v-if="isNationalManager && userNt" class="lg:col-span-3 bg-[#111927] border border-slate-800 rounded-xl p-4 flex flex-col">
        <div class="mb-3 shrink-0">
          <h3 class="text-xs font-bold uppercase tracking-wider text-slate-300">Top Skor & Performa</h3>
          <div class="text-[11px] text-sky-400 font-medium mt-0.5">
            {{ userNt.name }} • {{ store.manager.careerWins }}M-{{ store.manager.careerDraws }}S-{{ store.manager.careerLosses }}K
          </div>
        </div>
        <div v-if="ntTopScorers.length === 0" class="flex-1 flex items-center justify-center text-xs text-slate-400 py-8 text-center">
          Belum ada gol timnas tercatat. Rekor laga: {{ store.manager.careerWins }} Menang • {{ store.manager.careerDraws }} Seri • {{ store.manager.careerLosses }} Kalah.
        </div>
        <div v-else class="flex-1 space-y-1.5 overflow-y-auto max-h-[380px] pr-0.5">
          <div
            v-for="(p, idx) in ntTopScorers"
            :key="p.id"
            class="flex items-center justify-between gap-2 p-2 rounded-lg border bg-slate-900/60 border-slate-800/60 text-xs"
          >
            <div class="min-w-0 flex-1">
              <button @click="emit('viewPlayer', p.id)" class="font-semibold text-slate-200 hover:text-emerald-400 truncate block text-left cursor-pointer w-full">
                {{ idx + 1 }}. {{ p.name }}
              </button>
              <div class="text-[10px] text-slate-400">{{ p.position }} • {{ p.nationalCaps }} Caps</div>
            </div>
            <span class="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-bold shrink-0">
              {{ p.seasonBreakdown?.international?.goalsOrConceded || p.nationalGoals }}
            </span>
          </div>
        </div>
      </div>

      <div v-else class="lg:col-span-3 bg-[#111927] border border-slate-800 rounded-xl p-4 flex flex-col">
        <div class="mb-3 shrink-0">
          <h3 class="text-xs font-bold uppercase tracking-wider text-slate-300">Top Skor Sementara</h3>
          <div class="text-[11px] text-emerald-400 font-medium mt-0.5">
            Top Skor Sementara • {{ activeLeagueLabel }}
          </div>
        </div>
        <div v-if="topScorers.length === 0" class="flex-1 flex items-center justify-center text-xs text-slate-500 py-8 text-center">
          Belum ada gol liga tercipta di {{ activeLeagueLabel }}.
        </div>
        <div v-else class="flex-1 space-y-1.5 overflow-y-auto max-h-[380px] pr-0.5">
          <div
            v-for="(item, idx) in topScorers"
            :key="item.player.id"
            :class="[
              'flex items-center justify-between gap-2 p-2 rounded-lg border text-xs transition',
              item.isUserClub
                ? 'bg-emerald-500/10 border-emerald-500/40'
                : 'bg-slate-900/60 border-slate-800/60',
            ]"
          >
            <div class="min-w-0 flex-1">
              <button
                @click="emit('viewPlayer', item.player.id)"
                :class="[
                  'font-semibold hover:text-emerald-400 truncate block text-left cursor-pointer w-full',
                  item.isUserClub ? 'text-emerald-200' : 'text-slate-200',
                ]"
              >
                {{ idx + 1 }}. {{ item.player.name }}
              </button>
              <div class="flex items-center gap-1.5 mt-0.5 text-[10px] text-slate-400 min-w-0">
                <ClubBadge :club="item.club" size="xs" />
                <span class="truncate">{{ item.club.name }}</span>
                <span
                  v-if="item.groupLabel"
                  class="px-1 py-0.2 rounded bg-slate-800 text-slate-300 text-[9px] shrink-0"
                >
                  {{ item.groupLabel }}
                </span>
              </div>
            </div>
            <span class="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-bold shrink-0">
              {{ item.leagueGoals }}
            </span>
          </div>
        </div>
        <div class="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400 shrink-0">
          <span>Khusus Gol Liga</span>
          <span class="text-slate-300">Top {{ topScorers.length || 8 }}</span>
        </div>
      </div>
    </div>

    <NationalTeamView
      v-if="isNationalManager && userNt"
      @viewPlayer="(pid) => emit('viewPlayer', pid)"
    />

    <ContractRenewalModal
      v-if="renewalPlayer"
      :player="renewalPlayer"
      @close="renewalPlayer = null"
    />
    <IncomingOfferModal
      v-if="counterOfferMsgId"
      :msgId="counterOfferMsgId"
      @close="counterOfferMsgId = null"
    />
    <ClubCalendarModal
      v-if="showCalendarModal"
      @close="showCalendarModal = false"
    />
  </div>
</template>
