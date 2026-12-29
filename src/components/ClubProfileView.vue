<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { MAX_SQUAD_SIZE, POSITIONS } from '../data/positions'
import { useGameStore } from '../stores/gameStore'
import type { CompetitionType, Player } from '../types/game'
import {
  formatCompactCurrency,
  formatMoney,
  getClubStatusBadgeLabel,
  getLeagueLabel,
  getPositionBadgeClass,
  getRatingColorClass,
} from '../utils/formatters'
import { INTERNATIONAL_BREAK_WEEKS } from '../utils/scheduleEngine'
import ClubBadge from './ClubBadge.vue'
import CountryFlag from './CountryFlag.vue'
import ClubHistoryPanel from './ClubHistoryPanel.vue'
import ClubTrophiesPanel from './ClubTrophiesPanel.vue'
import ClubTransfersPanel from './ClubTransfersPanel.vue'
import TransferNegotiationModal from './TransferNegotiationModal.vue'
import {
  ChevronLeft,
  ChevronUp,
  ChevronDown,
  Users,
  TrendingUp,
  TrendingDown,
  Eye,
  Handshake,
  Lock,
} from 'lucide-vue-next'

const props = defineProps<{
  clubId: string
}>()

const emit = defineEmits<{
  (e: 'back'): void
  (e: 'viewPlayer', playerId: string): void
  (e: 'viewClub', clubId: string): void
}>()

const store = useGameStore()

const activeTab = ref<0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9>(0)
const tabNames = ['Skuad Utama', 'Jadwal Pertandingan', 'Info', 'Trofi Klub']

const lineFilter = ref<'ALL' | 'GK' | 'DEF' | 'MID' | 'FWD'>('ALL')
type CompetitionFilter = 'ileague_cup' | 'en_fa_cup' | 'en_carabao_cup' | 'en_community_shield' | 'jp_jleague_cup' | 'jp_emperors_cup' | 'es_copa_del_rey' | 'es_supercopa' | 'br_copa_do_brasil' | 'br_supercopa'
type ScheduleFilter = 'all' | 'league' | 'upcoming' | 'played' | CompetitionFilter
const scheduleFilter = ref<ScheduleFilter>('all')
const negPlayer = ref<Player | null>(null)

const club = computed(() => store.clubMap[props.clubId])
const hasU21Team = computed(() => Boolean(club.value && store.hasU21TeamForClub(club.value.id)))
const hasU20Team = computed(() => Boolean(club.value && store.hasU20TeamForClub(club.value.id)))
const hasU19Team = computed(() => Boolean(club.value && store.hasU19TeamForClub(club.value.id)))
const hasU18Team = computed(() => Boolean(club.value && store.hasU18TeamForClub(club.value.id)))
const hasBTeam = computed(() => Boolean(club.value && store.hasBTeamForClub(club.value.id)))
const clubBTeamPlayers = computed(() => {
  const bId = club.value?.bTeamId
  if (!bId) return []
  return store.players
    .filter((p) => p.clubId === bId || (p.clubId === props.clubId && Boolean(p.isBTeam)))
    .sort((a, b) => b.overall - a.overall)
})
const clubU21Players = computed(() => {
  const u21Id = `${props.clubId}-u21`
  return store.players
    .filter((p) => p.clubId === u21Id || (p.clubId === props.clubId && Boolean(p.isU21Team)))
    .sort((a, b) => b.overall - a.overall)
})
const clubU20Players = computed(() => {
  const u20Id = `${props.clubId}-u20`
  return store.players
    .filter((p) => p.clubId === u20Id || (p.clubId === props.clubId && Boolean(p.isU20Team)))
    .sort((a, b) => b.overall - a.overall)
})
const clubU19Players = computed(() => {
  const u19Id = `${props.clubId}-u19`
  return store.players
    .filter((p) => p.clubId === u19Id || (p.clubId === props.clubId && Boolean(p.isU19Team)))
    .sort((a, b) => b.overall - a.overall)
})
const clubU18Players = computed(() => {
  const u18Id = `${props.clubId}-u18`
  return store.players
    .filter((p) => p.clubId === u18Id || (p.clubId === props.clubId && Boolean(p.isU18Team)))
    .sort((a, b) => b.overall - a.overall)
})
const clubPlayers = computed(() =>
  store.players
    .filter((p) => p.clubId === props.clubId && !p.isAcademy)
    .sort((a, b) => b.overall - a.overall)
)

const filteredPlayers = computed(() => {
  if (lineFilter.value === 'ALL') return clubPlayers.value
  return clubPlayers.value.filter((p) => POSITIONS[p.position].category === lineFilter.value)
})

const userSquadCap = computed(() => store.userSquadCap)

const standingPosition = computed(() => {
  if (!club.value) return '-'
  let comp: CompetitionType = 'super_league'
  if (club.value.league === 'championship') {
    comp = club.value.group === 'Timur' ? 'championship_timur' : 'championship_barat'
  } else if (club.value.league === 'liga_nusantara') {
    comp =
      club.value.group === 'Grup B'
        ? 'nusantara_b'
        : club.value.group === 'Grup C'
          ? 'nusantara_c'
          : 'nusantara_a'
  } else if (club.value.league.startsWith('en_') || club.value.league.startsWith('jp_')) {
    comp = club.value.league as CompetitionType
  }
  const table = store.getSortedStandings(comp)
  const idx = table.findIndex((r) => r.clubId === club.value?.id)
  return idx >= 0 ? `#${idx + 1}` : '-'
})

const scheduleRows = computed(() => {
  const cid = props.clubId
  const clubFixtures = store.fixtures.filter((f) => f.homeClubId === cid || f.awayClubId === cid)

  const calcDate = (week: number) => {
    const d = new Date(`${store.seasonYear}-08-01`)
    d.setDate(d.getDate() + (week - 1) * 7)
    return d.toISOString().slice(0, 10)
  }

  const rows: {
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
  }[] = []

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

  for (const f of clubFixtures) {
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
      .filter((f) => f.homeClubId === props.clubId || f.awayClubId === props.clubId)
      .map((f) => f.competition),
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
  }
  return (['ileague_cup', 'en_fa_cup', 'en_carabao_cup', 'en_community_shield', 'jp_jleague_cup', 'jp_emperors_cup', 'es_copa_del_rey', 'es_supercopa', 'br_copa_do_brasil', 'br_supercopa'] as CompetitionFilter[])
    .filter((id) => cupIds.has(id))
    .map((id) => ({ id, l: labels[id] }))
})

watch([() => props.clubId, activeCupFilters], () => {
  const available = new Set(['all', 'league', 'upcoming', 'played', ...activeCupFilters.value.map((filter) => filter.id)])
  if (!available.has(scheduleFilter.value)) scheduleFilter.value = 'all'
})

function getChangePct(p: Player): number {
  if (!p.previousMarketValueIdr) return 0
  return Math.round(((p.marketValueIdr - p.previousMarketValueIdr) / p.previousMarketValueIdr) * 100)
}

function prevTab() {
  activeTab.value = ((activeTab.value + 3) % 4) as 0 | 1 | 2 | 3
}
function nextTab() {
  activeTab.value = ((activeTab.value + 1) % 4) as 0 | 1 | 2 | 3
}
</script>

<template>
  <div v-if="club" class="flex flex-col h-full bg-[#0b101b] border border-slate-800 rounded-xl overflow-hidden">
    <!-- GLOBAL HEADER (3-TAB SCOUTING MODE) -->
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
          <div class="text-[11px] text-slate-400">
            Mode Scouting • {{ activeTab === 4 ? 'Skuad U21' : activeTab === 5 ? 'Skuad U20' : activeTab === 6 ? 'Skuad U18' : tabNames[activeTab] }}
          </div>
        </div>
      </div>

      <!-- 3-Dot Indicator + Arrows + Date -->
      <div class="flex items-center gap-3">
        <div class="flex items-center gap-1.5 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
          <button @click="prevTab" class="p-0.5 text-slate-400 hover:text-white cursor-pointer">
            <ChevronUp class="w-3.5 h-3.5" />
          </button>
          <div class="flex items-center gap-1.5 px-1">
            <button
              v-for="idx in ([0, 1, 2, 3] as const)"
              :key="idx"
              @click="activeTab = idx"
              :class="[
                'w-2 h-2 rounded-full transition cursor-pointer',
                activeTab === idx ? 'bg-emerald-400 scale-125' : 'bg-slate-600 hover:bg-slate-400',
              ]"
              :title="tabNames[idx]"
            />
          </div>
          <button @click="nextTab" class="p-0.5 text-slate-400 hover:text-white cursor-pointer">
            <ChevronDown class="w-3.5 h-3.5" />
          </button>
        </div>

        <span class="hidden md:inline text-xs text-slate-400 font-medium">{{ store.currentDate }}</span>
      </div>
    </div>

    <!-- CLUB NAVIGATION -->
    <div class="px-4 py-1.5 bg-[#0e1524] border-b border-slate-800/80 flex gap-2 overflow-x-auto shrink-0">
      <button
        @click="activeTab = 0"
        :class="[
          'px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap',
          activeTab === 0
            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
            : 'text-slate-400 hover:text-slate-200',
        ]"
      >
        Skuad Utama
      </button>
      <button
        v-if="hasU21Team"
        @click="activeTab = 4"
        :class="[
          'px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap',
          activeTab === 4 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'text-slate-400 hover:text-slate-200',
        ]"
      >
        Skuad U21
      </button>
      <button
        v-if="hasU20Team"
        @click="activeTab = 5"
        :class="[
          'px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap',
          activeTab === 5 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'text-slate-400 hover:text-slate-200',
        ]"
      >
        Skuad U20
      </button>
      <button
        v-if="hasU18Team"
        @click="activeTab = 6"
        :class="[
          'px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap',
          activeTab === 6 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'text-slate-400 hover:text-slate-200',
        ]"
      >
        Skuad U18
      </button>
      <button
        v-if="hasBTeam"
        @click="activeTab = 7"
        :class="[
          'px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap',
          activeTab === 7 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'text-slate-400 hover:text-slate-200',
        ]"
      >
        Skuad Reserve
      </button>
      <button
        v-if="hasU19Team"
        @click="activeTab = 8"
        :class="[
          'px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap',
          activeTab === 8 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'text-slate-400 hover:text-slate-200',
        ]"
      >
        Skuad U19
      </button>
      <button
        @click="activeTab = 1"
        :class="[
          'px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap',
          activeTab === 1 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'text-slate-400 hover:text-slate-200',
        ]"
      >
        Jadwal Pertandingan
      </button>
      <button
        v-for="idx in ([2, 3] as const)"
        :key="idx"
        @click="activeTab = idx"
        :class="[
          'px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap',
          activeTab === idx ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'text-slate-400 hover:text-slate-200',
        ]"
      >
        {{ tabNames[idx] }}
      </button>
      <button
        @click="activeTab = 9"
        :class="[
          'px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap',
          activeTab === 9 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'text-slate-400 hover:text-slate-200',
        ]"
      >
        Transfer
      </button>
    </div>

    <!-- SCROLLABLE CONTENT -->
    <div class="flex-1 overflow-y-auto p-4 space-y-4">
      <!-- ==================== TAB 1: SKUAD UTAMA ==================== -->
      <template v-if="activeTab === 0">
        <div class="flex flex-wrap items-center justify-between gap-3 bg-[#111927] border border-slate-800 rounded-xl p-3">
          <div class="flex items-center gap-3">
            <div class="px-3 py-1 rounded-lg border bg-slate-900 border-slate-700 text-xs font-bold text-white flex items-center gap-1.5">
              <Users class="w-3.5 h-3.5 text-sky-400" />
              Skuad: {{ clubPlayers.length }}/{{ MAX_SQUAD_SIZE }}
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

          <div class="text-xs text-slate-400">
            Posisi Liga: <strong class="text-emerald-400">{{ standingPosition }}</strong>
          </div>
        </div>

        <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th class="py-2.5 px-3">No</th>
                  <th class="py-2.5 px-3">Pos</th>
                  <th class="py-2.5 px-3">Nama Pemain</th>
                  <th class="py-2.5 px-3">Role</th>
                  <th class="py-2.5 px-3">Status</th>
                  <th class="py-2.5 px-3 text-center">Umur</th>
                  <th class="py-2.5 px-3 text-center">OVR</th>
                  <th class="py-2.5 px-3 text-center">Rata2</th>
                  <th class="py-2.5 px-3 text-right">Nilai Pasar</th>
                  <th class="py-2.5 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr v-for="p in filteredPlayers" :key="p.id" class="hover:bg-slate-800/40">
                  <td class="py-2 px-3 font-mono text-slate-400">#{{ p.squadNumber }}</td>
                  <td class="py-2 px-3">
                    <span :class="['px-2 py-0.5 rounded text-[10px] font-bold border', getPositionBadgeClass(p.position)]">
                      {{ p.position }}
                    </span>
                  </td>
                  <td class="py-2 px-3">
                    <button @click="emit('viewPlayer', p.id)" class="text-left hover:text-emerald-400 cursor-pointer transition">
                      <div class="flex items-center gap-1.5 flex-wrap">
                        <span class="font-semibold text-slate-100 hover:text-emerald-400">{{ p.name }}</span>
                        <span
                          v-if="p.isOnInternationalDuty"
                          :title="p.internationalDutyTeam ? `Sedang dipanggil tim nasional (${p.internationalDutyTeam}${p.internationalDutyUntil ? ` hingga ${p.internationalDutyUntil}` : ''})` : 'Sedang dipanggil tim nasional (FIFA Matchday)'"
                          class="text-rose-400 font-bold cursor-help"
                        >
                          🛇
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
                        </span>
                      </div>
                      <div class="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <CountryFlag :country="p.nationality" size="xs" />
                        <span>{{ p.nationality }}</span>
                        <span v-if="p.injury" class="text-rose-300/90 ml-1">• {{ p.injury.type }} (~{{ p.injury.daysRemaining }}h)</span>
                      </div>
                    </button>
                  </td>
                  <td class="py-2 px-3 text-slate-300">{{ p.role }}</td>
                  <td class="py-2 px-3 text-[11px] text-slate-300">{{ p.squadStatus }}</td>
                  <td class="py-2 px-3 text-center text-slate-300 font-medium">{{ p.age }}</td>
                  <td class="py-2 px-3 text-center">
                    <span class="px-2 py-0.5 rounded bg-slate-800 font-bold text-white">{{ p.overall }}</span>
                  </td>
                  <td class="py-2 px-3 text-center font-bold" :class="getRatingColorClass(p.stats.appearances ? p.stats.ratingSum / p.stats.appearances : 6.5)">
                    {{ p.stats.appearances ? (p.stats.ratingSum / p.stats.appearances).toFixed(2) : '-' }}
                  </td>
                  <td class="py-2 px-3 text-right">
                    <div class="inline-flex items-center gap-1 font-semibold text-slate-200">
                      {{ formatMoney(p.marketValueIdr, store.currency) }}
                      <span v-if="getChangePct(p) > 0" class="text-[10px] text-emerald-400 flex items-center">
                        <TrendingUp class="w-3 h-3" />+{{ getChangePct(p) }}%
                      </span>
                      <span v-else-if="getChangePct(p) < 0" class="text-[10px] text-rose-400 flex items-center">
                        <TrendingDown class="w-3 h-3" />{{ getChangePct(p) }}%
                      </span>
                    </div>
                  </td>
                  <td class="py-2 px-3 text-right">
                    <div class="inline-flex items-center gap-1.5">
                      <button
                        @click="emit('viewPlayer', p.id)"
                        class="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Eye class="w-3 h-3" /> Detail
                      </button>
                      <button
                        v-if="store.userClub"
                        @click="negPlayer = p"
                        :disabled="!userSquadCap.allowed"
                        :class="[
                          'px-2.5 py-1 rounded text-[11px] font-semibold inline-flex items-center gap-1 transition',
                          userSquadCap.allowed
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer'
                            : 'bg-slate-800 text-slate-500 cursor-not-allowed',
                        ]"
                      >
                        <Lock v-if="!userSquadCap.allowed" class="w-3 h-3" />
                        <Handshake v-else class="w-3 h-3" />
                        Tawar
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>

      <!-- ==================== TAB 2: JADWAL PERTANDINGAN ==================== -->
      <template v-else-if="activeTab === 1">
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
                    <span v-if="row.isBreak" class="text-sky-300 font-semibold">Jeda Internasional</span>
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

      <!-- ==================== TAB 3: INFO (TANPA BUDGET TRANSFER & GAJI MGG) ==================== -->
      <template v-else-if="activeTab === 2">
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
              Manajemen & Reputasi Klub
            </div>
            <div class="flex justify-between py-1 border-b border-slate-800/60">
              <span class="text-slate-400">Pelatih / Manajer</span>
              <span v-if="club.managerName" class="font-semibold text-white">{{ club.managerName }}</span>
              <span v-else class="font-bold text-amber-400">
                Lowong / Tidak Ada
                <template v-if="club.vacancyReason"> ({{ club.vacancyReason }})</template>
              </span>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-800/60">
              <span class="text-slate-400">Posisi Klasemen</span>
              <span class="font-bold text-emerald-400">{{ standingPosition }}</span>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-800/60">
              <span class="text-slate-400">Valuasi Klub</span>
              <span class="font-bold text-sky-400">{{ formatMoney(club.valuationIdr, store.currency) }}</span>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-800/60">
              <span class="text-slate-400">Reputasi Klub</span>
              <span class="font-bold text-white">{{ club.reputation }} / 100</span>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-800/60">
              <span class="text-slate-400">Loyalitas Suporter</span>
              <span class="font-bold text-white">{{ club.fanLoyalty }} / 100</span>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-800/60">
              <span class="text-slate-400">Fasilitas Latihan</span>
              <span class="text-amber-400 tracking-wider">
                {{ '★'.repeat(Math.min(5, Math.max(0, Math.round(club.trainingFacilities ?? 2)))) }}<span class="text-slate-700">{{ '☆'.repeat(5 - Math.min(5, Math.max(0, Math.round(club.trainingFacilities ?? 2)))) }}</span>
              </span>
            </div>
            <div class="flex justify-between py-1">
              <span class="text-slate-400">Fasilitas Akademi</span>
              <span class="text-emerald-400 tracking-wider">
                {{ '★'.repeat(Math.min(5, Math.max(0, Math.round(club.youthAcademy ?? 2)))) }}<span class="text-slate-700">{{ '☆'.repeat(5 - Math.min(5, Math.max(0, Math.round(club.youthAcademy ?? 2)))) }}</span>
              </span>
            </div>
          </div>
        </div>

        <ClubHistoryPanel :club="club" />
      </template>

      <!-- ==================== TAB 4: TROFI KLUB ==================== -->
      <template v-else-if="activeTab === 3">
        <ClubTrophiesPanel :club="club" />
      </template>

      <template v-else-if="activeTab === 4">
        <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
          <div class="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <div class="text-sm font-bold text-white">{{ club.name }} U21 ({{ clubU21Players.length }} Pemain)</div>
            <span class="text-[10px] px-2 py-1 rounded border border-sky-500/40 bg-sky-500/15 text-sky-300 font-bold">Premier League 2 • Read-only</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr><th class="py-2.5 px-3">XI / Sub</th><th class="py-2.5 px-3">No</th><th class="py-2.5 px-3">Nama Pemain</th><th class="py-2.5 px-3">Pos & Role</th><th class="py-2.5 px-3">Status Kontrak</th><th class="py-2.5 px-3 text-center">Umur</th><th class="py-2.5 px-3 text-center">OVR</th><th class="py-2.5 px-3 text-right">Nilai Pasar</th></tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr v-for="p in clubU21Players" :key="p.id" @click="emit('viewPlayer', p.id)" class="hover:bg-slate-800/40 cursor-pointer">
                  <td class="py-2 px-3">{{ p.isStarter ? 'XI' : p.isBench ? 'Sub' : '-' }}</td>
                  <td class="py-2 px-3 font-mono text-slate-400">#{{ p.squadNumber }}</td>
                  <td class="py-2 px-3">
                    <div class="flex items-center gap-2">
                      <CountryFlag :country="p.nationality" size="xs" />
                      <span class="font-semibold text-white">{{ p.name }}</span>
                      <span
                        v-if="p.isOnInternationalDuty"
                        :title="p.internationalDutyTeam ? `Sedang dipanggil tim nasional (${p.internationalDutyTeam}${p.internationalDutyUntil ? ` hingga ${p.internationalDutyUntil}` : ''})` : 'Sedang dipanggil tim nasional (FIFA Matchday)'"
                        class="text-rose-400 font-bold cursor-help"
                      >
                        🛇
                      </span>
                    </div>
                  </td>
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
                <tr v-if="clubU21Players.length === 0"><td colspan="8" class="p-4 text-center text-slate-500">Belum ada pemain U21.</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>

      <template v-else-if="activeTab === 5">
        <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
          <div class="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <div class="text-sm font-bold text-white">{{ club.name }} U20 ({{ clubU20Players.length }} Pemain)</div>
            <span class="text-[10px] px-2 py-1 rounded border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 font-bold">{{ club.league.startsWith('br_') ? 'CBF Brasileiro U20' : club.league.startsWith('it_') ? 'Primavera 1' : 'EPA One U20' }} • Read-only</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr><th class="py-2.5 px-3">XI / Sub</th><th class="py-2.5 px-3">No</th><th class="py-2.5 px-3">Nama Pemain</th><th class="py-2.5 px-3">Pos & Role</th><th class="py-2.5 px-3">Status Kontrak</th><th class="py-2.5 px-3 text-center">Umur</th><th class="py-2.5 px-3 text-center">OVR</th><th class="py-2.5 px-3 text-right">Nilai Pasar</th></tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr v-for="p in clubU20Players" :key="p.id" @click="emit('viewPlayer', p.id)" class="hover:bg-slate-800/40 cursor-pointer">
                  <td class="py-2 px-3">{{ p.isStarter ? 'XI' : p.isBench ? 'Sub' : '-' }}</td>
                  <td class="py-2 px-3 font-mono text-slate-400">#{{ p.squadNumber }}</td>
                  <td class="py-2 px-3">
                    <div class="flex items-center gap-2">
                      <CountryFlag :country="p.nationality" size="xs" />
                      <span class="font-semibold text-white">{{ p.name }}</span>
                      <span
                        v-if="p.isOnInternationalDuty"
                        :title="p.internationalDutyTeam ? `Sedang dipanggil tim nasional (${p.internationalDutyTeam}${p.internationalDutyUntil ? ` hingga ${p.internationalDutyUntil}` : ''})` : 'Sedang dipanggil tim nasional (FIFA Matchday)'"
                        class="text-rose-400 font-bold cursor-help"
                      >
                        🛇
                      </span>
                    </div>
                  </td>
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
                <tr v-if="clubU20Players.length === 0"><td colspan="8" class="p-4 text-center text-slate-500">Belum ada pemain U20.</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>

      <template v-else-if="activeTab === 8">
        <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
          <div class="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <div class="text-sm font-bold text-white">{{ club.name }} U19 ({{ clubU19Players.length }} Pemain)</div>
            <span class="text-[10px] px-2 py-1 rounded border border-sky-500/40 bg-sky-500/15 text-sky-300 font-bold">U19 DFB-Nachwuchsliga • Read-only</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr><th class="py-2.5 px-3">XI / Sub</th><th class="py-2.5 px-3">No</th><th class="py-2.5 px-3">Nama Pemain</th><th class="py-2.5 px-3">Pos & Role</th><th class="py-2.5 px-3">Status Kontrak</th><th class="py-2.5 px-3 text-center">Umur</th><th class="py-2.5 px-3 text-center">OVR</th><th class="py-2.5 px-3 text-right">Nilai Pasar</th></tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr v-for="p in clubU19Players" :key="p.id" @click="emit('viewPlayer', p.id)" class="hover:bg-slate-800/40 cursor-pointer">
                  <td class="py-2 px-3">{{ p.isStarter ? 'XI' : p.isBench ? 'Sub' : '-' }}</td>
                  <td class="py-2 px-3 font-mono text-slate-400">#{{ p.squadNumber }}</td>
                  <td class="py-2 px-3">
                    <div class="flex items-center gap-2">
                      <CountryFlag :country="p.nationality" size="xs" />
                      <span class="font-semibold text-white">{{ p.name }}</span>
                      <span
                        v-if="p.isOnInternationalDuty"
                        :title="p.internationalDutyTeam ? `Sedang dipanggil tim nasional (${p.internationalDutyTeam}${p.internationalDutyUntil ? ` hingga ${p.internationalDutyUntil}` : ''})` : 'Sedang dipanggil tim nasional (FIFA Matchday)'"
                        class="text-rose-400 font-bold cursor-help"
                      >
                        🛇
                      </span>
                    </div>
                  </td>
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
                <tr v-if="clubU19Players.length === 0"><td colspan="8" class="p-4 text-center text-slate-500">Belum ada pemain U19.</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>

      <template v-else-if="activeTab === 6">
        <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
          <div class="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <div class="text-sm font-bold text-white">{{ club.name }} U18 ({{ clubU18Players.length }} Pemain)</div>
            <span class="text-[10px] px-2 py-1 rounded border border-sky-500/40 bg-sky-500/15 text-sky-300 font-bold">Prince Takamado U18 • Read-only</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr><th class="py-2.5 px-3">XI / Sub</th><th class="py-2.5 px-3">No</th><th class="py-2.5 px-3">Nama Pemain</th><th class="py-2.5 px-3">Pos & Role</th><th class="py-2.5 px-3">Status Kontrak</th><th class="py-2.5 px-3 text-center">Umur</th><th class="py-2.5 px-3 text-center">OVR</th><th class="py-2.5 px-3 text-right">Nilai Pasar</th></tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr v-for="p in clubU18Players" :key="p.id" @click="emit('viewPlayer', p.id)" class="hover:bg-slate-800/40 cursor-pointer">
                  <td class="py-2 px-3">{{ p.isStarter ? 'XI' : p.isBench ? 'Sub' : '-' }}</td>
                  <td class="py-2 px-3 font-mono text-slate-400">#{{ p.squadNumber }}</td>
                  <td class="py-2 px-3">
                    <div class="flex items-center gap-2">
                      <CountryFlag :country="p.nationality" size="xs" />
                      <span class="font-semibold text-white">{{ p.name }}</span>
                      <span
                        v-if="p.isOnInternationalDuty"
                        :title="p.internationalDutyTeam ? `Sedang dipanggil tim nasional (${p.internationalDutyTeam}${p.internationalDutyUntil ? ` hingga ${p.internationalDutyUntil}` : ''})` : 'Sedang dipanggil tim nasional (FIFA Matchday)'"
                        class="text-rose-400 font-bold cursor-help"
                      >
                        🛇
                      </span>
                    </div>
                  </td>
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
                <tr v-if="clubU18Players.length === 0"><td colspan="8" class="p-4 text-center text-slate-500">Belum ada pemain U18.</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>

      <template v-else-if="activeTab === 7">
        <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
          <div class="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <div class="text-sm font-bold text-white">{{ club.bTeamId ? (store.clubMap[club.bTeamId]?.name ?? `${club.name} B`) : `${club.name} B` }} ({{ clubBTeamPlayers.length }} Pemain)</div>
            <span class="text-[10px] px-2 py-1 rounded border border-amber-500/40 bg-amber-500/15 text-amber-300 font-bold">Tim Satelit / Skuad B</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr><th class="py-2.5 px-3">XI / Sub</th><th class="py-2.5 px-3">No</th><th class="py-2.5 px-3">Nama Pemain</th><th class="py-2.5 px-3">Pos & Role</th><th class="py-2.5 px-3">Status Kontrak</th><th class="py-2.5 px-3 text-center">Umur</th><th class="py-2.5 px-3 text-center">OVR</th><th class="py-2.5 px-3 text-right">Nilai Pasar</th></tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60">
                <tr v-for="p in clubBTeamPlayers" :key="p.id" @click="emit('viewPlayer', p.id)" class="hover:bg-slate-800/40 cursor-pointer">
                  <td class="py-2 px-3">{{ p.isStarter ? 'XI' : p.isBench ? 'Sub' : '-' }}</td>
                  <td class="py-2 px-3 font-mono text-slate-400">#{{ p.squadNumber }}</td>
                  <td class="py-2 px-3">
                    <div class="flex items-center gap-2">
                      <CountryFlag :country="p.nationality" size="xs" />
                      <span class="font-semibold text-white">{{ p.name }}</span>
                      <span
                        v-if="p.isOnInternationalDuty"
                        :title="p.internationalDutyTeam ? `Sedang dipanggil tim nasional (${p.internationalDutyTeam}${p.internationalDutyUntil ? ` hingga ${p.internationalDutyUntil}` : ''})` : 'Sedang dipanggil tim nasional (FIFA Matchday)'"
                        class="text-rose-400 font-bold cursor-help"
                      >
                        🛇
                      </span>
                    </div>
                  </td>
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
                <tr v-if="clubBTeamPlayers.length === 0"><td colspan="8" class="p-4 text-center text-slate-500">Belum ada pemain Skuad B.</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>
      <template v-else-if="activeTab === 9">
        <ClubTransfersPanel :club-id="club.id" @view-player="emit('viewPlayer', $event)" />
      </template>
    </div>

    <TransferNegotiationModal v-if="negPlayer" :player="negPlayer" @close="negPlayer = null" />
  </div>
</template>
