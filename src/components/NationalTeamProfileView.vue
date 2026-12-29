<script setup lang="ts">
import { computed, ref } from 'vue'
import { useGameStore } from '../stores/gameStore'
import type { InternationalMatch, Player } from '../types/game'
import {
  formatMoney,
  getPositionBadgeClass,
  getRatingColorClass,
} from '../utils/formatters'
import { isPlayerEligibleForNation, selectEligibleNationalSquad } from '../utils/internationalEngine'
import CountryFlag from './CountryFlag.vue'
import ClubBadge from './ClubBadge.vue'
import TransferNegotiationModal from './TransferNegotiationModal.vue'
import {
  ArrowLeft,
  Calendar,
  Eye,
  Globe,
  Handshake,
  Info,
  Lock,
  Shield,
  TrendingDown,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-vue-next'

const props = defineProps<{
  nationalTeamId: string
}>()

const emit = defineEmits<{
  (e: 'back'): void
  (e: 'viewPlayer', playerId: string): void
  (e: 'viewClub', clubId: string): void
}>()

const store = useGameStore()

// 0: Skuad Utama, 1: Skuad U20, 2: Skuad U17, 3: Jadwal, 4: Info, 5: Trofi Negara
const activeTab = ref<0 | 1 | 2 | 3 | 4 | 5>(0)
const posFilter = ref<'ALL' | 'GK' | 'DEF' | 'MID' | 'FWD'>('ALL')
const scheduleLevelFilter = ref<'all' | 'Senior' | 'U20' | 'U17'>('all')
const negPlayer = ref<Player | null>(null)

const team = computed(() =>
  store.nationalTeams.find((n) => n.id === props.nationalTeamId)
)

const userSquadCap = computed(() => store.userSquadCap)

const teamMap = computed(() => new Map(store.nationalTeams.map((n) => [n.id, n])))
const clubMap = computed(() => new Map(store.clubs.map((c) => [c.id, c])))

const eligiblePool = computed(() => {
  const nt = team.value
  if (!nt) return []
  return store.players.filter((p) => isPlayerEligibleForNation(p, nt))
})

const seniorSquad = computed(() => {
  const nt = team.value
  if (!nt) return []
  if (nt.calledPlayerIds && nt.calledPlayerIds.length > 0) {
    const idSet = new Set(nt.calledPlayerIds)
    const list = store.players.filter((p) => idSet.has(p.id))
    if (list.length > 0) return list.sort((a, b) => b.overall - a.overall)
  }
  return selectEligibleNationalSquad(nt, eligiblePool.value, 'Senior', 23)
})

const u20Squad = computed(() => {
  const nt = team.value
  if (!nt) return []
  if (nt.u20CalledPlayerIds && nt.u20CalledPlayerIds.length > 0) {
    const idSet = new Set(nt.u20CalledPlayerIds)
    const list = store.players.filter((p) => idSet.has(p.id))
    if (list.length > 0) return list.sort((a, b) => b.overall - a.overall)
  }
  return selectEligibleNationalSquad(nt, eligiblePool.value, 'U20', 21)
})

const u17Squad = computed(() => {
  const nt = team.value
  if (!nt) return []
  if (nt.u17CalledPlayerIds && nt.u17CalledPlayerIds.length > 0) {
    const idSet = new Set(nt.u17CalledPlayerIds)
    const list = store.players.filter((p) => idSet.has(p.id))
    if (list.length > 0) return list.sort((a, b) => b.overall - a.overall)
  }
  return selectEligibleNationalSquad(nt, eligiblePool.value, 'U17', 21)
})

const activeSquadList = computed(() => {
  if (activeTab.value === 1) return u20Squad.value
  if (activeTab.value === 2) return u17Squad.value
  return seniorSquad.value
})

const activeSquadStatusLabel = computed(() => {
  const nt = team.value
  if (!nt) return ''
  if (activeTab.value === 1) {
    return nt.u20SquadUpdatedLabel || 'Proyeksi Skuad U-20 Sementara • Pembaruan otomatis H-14 sebelum turnamen U-20'
  }
  if (activeTab.value === 2) {
    return nt.u17SquadUpdatedLabel || 'Proyeksi Skuad U-17 Sementara • Pembaruan otomatis H-14 sebelum turnamen U-17'
  }
  return nt.seniorSquadUpdatedLabel || 'Proyeksi Skuad Senior • Pembaruan otomatis H-14 sebelum agenda resmi / FIFA Matchday'
})

const filteredSquad = computed(() => {
  const list = activeSquadList.value
  if (posFilter.value === 'ALL') return list
  return list.filter((p) => {
    if (posFilter.value === 'GK') return p.position === 'GK'
    if (posFilter.value === 'DEF') return ['CB', 'LB', 'RB'].includes(p.position)
    if (posFilter.value === 'MID') return ['DM', 'CM', 'AM', 'WM'].includes(p.position)
    return ['LW', 'RW', 'SS', 'ST'].includes(p.position)
  })
})

function getLevelCaps(p: Player): number {
  if (activeTab.value === 1) return p.nationalTeamStatsByLevel?.U20?.caps ?? 0
  if (activeTab.value === 2) return p.nationalTeamStatsByLevel?.U17?.caps ?? 0
  return p.nationalTeamStatsByLevel?.Senior?.caps ?? p.nationalCaps ?? 0
}

function getLevelAvgRating(p: Player): number | null {
  const lvl = activeTab.value === 1 ? 'U20' : activeTab.value === 2 ? 'U17' : 'Senior'
  const st = p.nationalTeamStatsByLevel?.[lvl]
  if (st && st.caps > 0 && st.ratingSum > 0) return st.ratingSum / st.caps
  if (p.stats.appearances > 0) return p.stats.ratingSum / p.stats.appearances
  return null
}

function getChangePct(p: Player): number {
  if (!p.previousMarketValueIdr || p.previousMarketValueIdr === p.marketValueIdr) return 0
  return Math.round(((p.marketValueIdr - p.previousMarketValueIdr) / p.previousMarketValueIdr) * 100)
}

function getClubForPlayer(p: Player) {
  return p.clubId ? clubMap.value.get(p.clubId) : undefined
}

interface NationMatchRow {
  id: string
  date: string
  week: number
  compName: string
  level: 'Senior' | 'U20' | 'U17'
  homeTeamId: string
  awayTeamId: string
  played: boolean
  homeGoals?: number
  awayGoals?: number
  penalties?: string
}

const nationMatches = computed<NationMatchRow[]>(() => {
  const nt = team.value
  const sys = store.internationalSystem
  if (!nt || !sys) return []
  const rows: NationMatchRow[] = []

  const pushMatch = (m: InternationalMatch, compName: string, level: 'Senior' | 'U20' | 'U17') => {
    if (m.homeTeamId !== nt.id && m.awayTeamId !== nt.id) return
    rows.push({
      id: m.id,
      date: m.date,
      week: m.week,
      compName,
      level,
      homeTeamId: m.homeTeamId,
      awayTeamId: m.awayTeamId,
      played: m.played,
      homeGoals: m.homeGoals,
      awayGoals: m.awayGoals,
      penalties: m.penaltyWinnerId
        ? `(Pen: ${teamMap.value.get(m.penaltyWinnerId)?.name ?? m.penaltyWinnerId})`
        : undefined,
    })
  }

  for (const t of sys.tournaments) {
    const lvl: 'Senior' | 'U20' | 'U17' =
      t.ageGroup === 'U17' ? 'U17' : t.ageGroup === 'U20' ? 'U20' : 'Senior'
    for (const m of t.matches) pushMatch(m, t.name, lvl)
  }
  for (const m of sys.friendlyMatches) {
    pushMatch(m, 'Friendly Match', 'Senior')
  }
  if (sys.wcQualification) {
    for (const conf of Object.values(sys.wcQualification.confederations)) {
      for (const r of conf.rounds) {
        for (const m of r.matches) {
          pushMatch(m, `Kualifikasi Piala Dunia (${conf.confederation})`, 'Senior')
        }
      }
    }
  }

  rows.sort((a, b) => a.date.localeCompare(b.date) || a.week - b.week)
  if (scheduleLevelFilter.value === 'all') return rows
  return rows.filter((r) => r.level === scheduleLevelFilter.value)
})

const nationTrophies = computed(() => {
  const nt = team.value
  const sys = store.internationalSystem
  if (!nt || !sys) return []
  return (sys.championsHistory ?? []).filter((ch) => ch.championTeamId === nt.id)
})

const trophyCounts = computed(() => {
  const list = nationTrophies.value
  let world = 0
  let continental = 0
  for (const t of list) {
    if (t.level === 'FIFA' || /piala dunia|world cup/i.test(t.tournamentName)) {
      world += 1
    } else {
      continental += 1
    }
  }
  return { world, continental, total: list.length }
})

const rankDelta = computed(() => {
  const nt = team.value
  if (!nt) return 0
  return nt.previousRanking - nt.fifaRanking
})
</script>

<template>
  <div v-if="team" class="space-y-4">
    <!-- HEADER (Mode Scouting Negara — Gaya ClubProfileView) -->
    <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
      <div class="px-4 py-3 bg-[#151e30] border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <button
            @click="emit('back')"
            class="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
            title="Kembali ke Ranking FIFA"
          >
            <ArrowLeft class="w-4 h-4" />
          </button>
          <CountryFlag :country="team.isoCode || team.nationality" size="md" />
          <div>
            <div class="flex items-center gap-2 flex-wrap">
              <h2 class="text-base font-bold text-white">{{ team.name }}</h2>
              <span class="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] font-bold text-sky-300">
                {{ team.confederation }}
              </span>
              <span v-if="team.fifaCode" class="text-[10px] font-mono text-slate-400">({{ team.fifaCode }})</span>
            </div>
            <p class="text-[11px] text-slate-400">
              Mode Scouting • Rank FIFA <strong class="text-white">#{{ team.fifaRanking }}</strong> • {{ team.points.toFixed(2) }} Poin
            </p>
          </div>
        </div>

        <div class="flex items-center gap-2 text-xs">
          <span class="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
            Reputasi: <strong class="text-emerald-400">{{ team.reputation }}</strong>
          </span>
          <span class="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
            Pelatih: <strong class="text-white">{{ team.managerName || 'Pelatih Nasional' }}</strong>
          </span>
        </div>
      </div>

      <!-- 6 TAB NAVIGASI HORIZONTAL -->
      <div class="px-4 py-1.5 bg-[#0e1524] border-b border-slate-800/80 flex gap-2 overflow-x-auto">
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
          @click="activeTab = 1"
          :class="[
            'px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap',
            activeTab === 1
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'text-slate-400 hover:text-slate-200',
          ]"
        >
          Skuad U20
        </button>
        <button
          @click="activeTab = 2"
          :class="[
            'px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap',
            activeTab === 2
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'text-slate-400 hover:text-slate-200',
          ]"
        >
          Skuad U17
        </button>
        <button
          @click="activeTab = 3"
          :class="[
            'px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap',
            activeTab === 3
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'text-slate-400 hover:text-slate-200',
          ]"
        >
          Jadwal Pertandingan
        </button>
        <button
          @click="activeTab = 4"
          :class="[
            'px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap',
            activeTab === 4
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'text-slate-400 hover:text-slate-200',
          ]"
        >
          Info
        </button>
        <button
          @click="activeTab = 5"
          :class="[
            'px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap',
            activeTab === 5
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'text-slate-400 hover:text-slate-200',
          ]"
        >
          Trofi Negara
        </button>
      </div>
    </div>

    <!-- ==================== TAB 0, 1, 2: SKUAD UTAMA / U20 / U17 ==================== -->
    <template v-if="activeTab === 0 || activeTab === 1 || activeTab === 2">
      <div class="flex flex-wrap items-center justify-between gap-2 bg-[#111927] border border-slate-800 rounded-xl px-4 py-2.5 text-xs">
        <div class="flex items-center gap-1.5 flex-wrap">
          <button
            v-for="f in ([
              { id: 'ALL', l: 'Semua' },
              { id: 'GK', l: 'Kiper' },
              { id: 'DEF', l: 'Bek' },
              { id: 'MID', l: 'Gelandang' },
              { id: 'FWD', l: 'Penyerang' },
            ] as const)"
            :key="f.id"
            @click="posFilter = f.id"
            :class="[
              'px-2.5 py-1 rounded-lg font-semibold border transition cursor-pointer',
              posFilter === f.id
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white',
            ]"
          >
            {{ f.l }}
          </button>
          <span class="ml-2 text-slate-400">
            Total: <strong class="text-white">{{ filteredSquad.length }}</strong> pemain
          </span>
        </div>

        <div class="text-[11px] text-sky-300/90 flex items-center gap-1.5">
          <Users class="w-3.5 h-3.5 shrink-0" />
          <span>{{ activeSquadStatusLabel }}</span>
        </div>
      </div>

      <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
        <div v-if="filteredSquad.length === 0" class="p-8 text-center text-xs text-slate-500">
          Belum ada pemain eligible pada kategori usia ini di database aktif.
        </div>
        <div v-else class="overflow-x-auto">
          <table class="w-full text-xs">
            <thead>
              <tr class="text-[10px] uppercase tracking-wider text-slate-500 bg-slate-900/60 border-b border-slate-800">
                <th class="py-2.5 px-3 text-left">No</th>
                <th class="py-2.5 px-3 text-left">Pos</th>
                <th class="py-2.5 px-3 text-left">Nama Pemain</th>
                <th class="py-2.5 px-3 text-left">Role</th>
                <th class="py-2.5 px-3 text-center">Umur</th>
                <th class="py-2.5 px-3 text-center">OVR</th>
                <th class="py-2.5 px-3 text-center">Rata2 / Caps</th>
                <th class="py-2.5 px-3 text-right">Nilai Pasar</th>
                <th class="py-2.5 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/60">
              <tr v-for="(p, idx) in filteredSquad" :key="p.id" class="hover:bg-slate-800/40">
                <td class="py-2 px-3 font-mono text-slate-400">#{{ idx + 1 }}</td>
                <td class="py-2 px-3">
                  <span :class="['px-2 py-0.5 rounded text-[10px] font-bold border', getPositionBadgeClass(p.position)]">
                    {{ p.position }}
                  </span>
                </td>
                <td class="py-2 px-3">
                  <div>
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <button
                        @click="emit('viewPlayer', p.id)"
                        class="font-semibold text-slate-100 hover:text-emerald-400 cursor-pointer text-left"
                      >
                        {{ p.name }}
                      </button>
                      <span
                        v-if="p.injury || p.injuredWeeks > 0"
                        class="px-1.5 py-0.5 rounded text-[9px] font-bold border uppercase bg-rose-500/20 border-rose-500/50 text-rose-300"
                      >
                        ✚ CEDERA
                      </span>
                    </div>
                    <div class="text-[10px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                      <template v-if="getClubForPlayer(p)">
                        <ClubBadge :club="getClubForPlayer(p)!" size="xs" />
                        <button
                          @click="emit('viewClub', getClubForPlayer(p)!.id)"
                          class="hover:text-sky-300 cursor-pointer"
                        >
                          {{ getClubForPlayer(p)!.name }}
                        </button>
                      </template>
                      <span v-else class="text-slate-500">Free Agent</span>
                    </div>
                  </div>
                </td>
                <td class="py-2 px-3 text-slate-300">{{ p.role }}</td>
                <td class="py-2 px-3 text-center text-slate-300 font-medium">{{ p.age }}</td>
                <td class="py-2 px-3 text-center">
                  <span class="px-2 py-0.5 rounded bg-slate-800 font-bold text-white">{{ p.overall }}</span>
                </td>
                <td class="py-2 px-3 text-center">
                  <span
                    class="font-bold"
                    :class="getRatingColorClass(getLevelAvgRating(p) ?? 6.5)"
                  >
                    {{ getLevelAvgRating(p) !== null ? getLevelAvgRating(p)!.toFixed(2) : '-' }}
                  </span>
                  <span class="text-[10px] text-slate-400 ml-1">({{ getLevelCaps(p) }} caps)</span>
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
                      v-if="store.userClub && p.clubId && p.clubId !== store.manager.clubId"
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

    <!-- ==================== TAB 3: JADWAL PERTANDINGAN ==================== -->
    <template v-else-if="activeTab === 3">
      <div class="flex items-center gap-2 bg-[#111927] border border-slate-800 rounded-xl px-4 py-2.5 text-xs">
        <Calendar class="w-4 h-4 text-sky-400" />
        <button
          v-for="lv in ([
            { id: 'all', l: 'Semua Kategori' },
            { id: 'Senior', l: 'Senior' },
            { id: 'U20', l: 'U-20' },
            { id: 'U17', l: 'U-17' },
          ] as const)"
          :key="lv.id"
          @click="scheduleLevelFilter = lv.id"
          :class="[
            'px-2.5 py-1 rounded-lg font-semibold border transition cursor-pointer',
            scheduleLevelFilter === lv.id
              ? 'bg-sky-500/20 border-sky-500 text-sky-300'
              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white',
          ]"
        >
          {{ lv.l }}
        </button>
      </div>

      <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
        <div v-if="nationMatches.length === 0" class="p-8 text-center text-xs text-slate-500">
          Belum ada jadwal pertandingan internasional yang tercatat untuk kategori ini.
        </div>
        <div v-else class="divide-y divide-slate-800/70">
          <div
            v-for="m in nationMatches"
            :key="m.id"
            class="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs hover:bg-slate-800/30"
          >
            <div class="flex items-center gap-2.5 min-w-[210px]">
              <span class="font-mono text-slate-400">{{ m.date }}</span>
              <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] font-bold text-sky-300">
                {{ m.level }}
              </span>
              <span class="text-slate-400 truncate max-w-[220px]">{{ m.compName }}</span>
            </div>

            <div class="flex items-center gap-3 font-semibold text-white">
              <span class="inline-flex items-center gap-1.5">
                <CountryFlag :country="teamMap.get(m.homeTeamId)?.isoCode || teamMap.get(m.homeTeamId)?.nationality || ''" size="xs" />
                {{ teamMap.get(m.homeTeamId)?.name ?? m.homeTeamId }}
              </span>
              <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 font-mono text-emerald-300">
                {{ m.played ? `${m.homeGoals ?? 0} - ${m.awayGoals ?? 0}` : 'vs' }}
              </span>
              <span class="inline-flex items-center gap-1.5">
                <CountryFlag :country="teamMap.get(m.awayTeamId)?.isoCode || teamMap.get(m.awayTeamId)?.nationality || ''" size="xs" />
                {{ teamMap.get(m.awayTeamId)?.name ?? m.awayTeamId }}
              </span>
              <span v-if="m.penalties" class="text-[10px] text-amber-300">{{ m.penalties }}</span>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== TAB 4: INFO ==================== -->
    <template v-else-if="activeTab === 4">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-2.5 text-xs">
          <h3 class="text-sm font-bold text-white flex items-center gap-2">
            <Info class="w-4 h-4 text-sky-400" /> Informasi Federasi & Ranking FIFA
          </h3>
          <div class="flex justify-between py-1.5 border-b border-slate-800/60">
            <span class="text-slate-400">Konfederasi</span>
            <span class="font-bold text-white">{{ team.confederation }}</span>
          </div>
          <div class="flex justify-between py-1.5 border-b border-slate-800/60">
            <span class="text-slate-400">Ranking &amp; Poin FIFA</span>
            <span class="font-bold text-sky-400">#{{ team.fifaRanking }} ({{ team.points.toFixed(2) }} Poin)</span>
          </div>
          <div class="flex justify-between py-1.5 border-b border-slate-800/60">
            <span class="text-slate-400">Perubahan Ranking</span>
            <span :class="rankDelta > 0 ? 'text-emerald-400 font-bold' : rankDelta < 0 ? 'text-rose-400 font-bold' : 'text-slate-400'">
              {{ rankDelta > 0 ? `+${rankDelta}` : rankDelta < 0 ? rankDelta : 'Tetap (0)' }}
            </span>
          </div>
          <div class="flex justify-between py-1.5 border-b border-slate-800/60">
            <span class="text-slate-400">Reputasi</span>
            <span class="font-bold text-emerald-400">{{ team.reputation }} / 100</span>
          </div>
          <div class="pt-1">
            <div class="text-slate-400 mb-1">Target Federasi</div>
            <div class="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800 text-slate-200">
              {{ team.target }}
            </div>
          </div>
        </div>

        <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-2.5 text-xs">
          <h3 class="text-sm font-bold text-white flex items-center gap-2">
            <Shield class="w-4 h-4 text-emerald-400" /> Pemain Bintang ({{ team.nationality }})
          </h3>
          <div v-if="seniorSquad.length === 0" class="text-slate-500 py-6 text-center">
            Belum ada pemain terdaftar di database liga.
          </div>
          <div v-else class="space-y-1.5 max-h-72 overflow-y-auto pr-1">
            <div
              v-for="p in seniorSquad.slice(0, 10)"
              :key="p.id"
              class="flex items-center justify-between py-1.5 px-2.5 rounded bg-slate-900/70 border border-slate-800/70"
            >
              <div class="flex items-center gap-2">
                <span :class="['px-1.5 py-0.5 rounded text-[10px] font-bold border', getPositionBadgeClass(p.position)]">
                  {{ p.position }}
                </span>
                <button @click="emit('viewPlayer', p.id)" class="font-semibold text-white hover:text-emerald-400 cursor-pointer">
                  {{ p.name }}
                </button>
              </div>
              <span class="font-bold text-emerald-400">OVR {{ p.overall }}</span>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== TAB 5: TROFI NEGARA ==================== -->
    <template v-else-if="activeTab === 5">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div class="p-3.5 rounded-xl bg-[#111927] border border-amber-500/30 flex items-center justify-between">
          <div>
            <div class="text-slate-400">Dunia</div>
            <div class="text-xl font-black text-amber-300 mt-0.5">{{ trophyCounts.world }}</div>
          </div>
          <Globe class="w-6 h-6 text-amber-400/70" />
        </div>
        <div class="p-3.5 rounded-xl bg-[#111927] border border-sky-500/30 flex items-center justify-between">
          <div>
            <div class="text-slate-400">Benua / Kontinental</div>
            <div class="text-xl font-black text-sky-300 mt-0.5">{{ trophyCounts.continental }}</div>
          </div>
          <Trophy class="w-6 h-6 text-sky-400/70" />
        </div>
        <div class="p-3.5 rounded-xl bg-[#111927] border border-emerald-500/30 flex items-center justify-between">
          <div>
            <div class="text-slate-400">Total Resmi</div>
            <div class="text-xl font-black text-emerald-300 mt-0.5">{{ trophyCounts.total }}</div>
          </div>
          <Trophy class="w-6 h-6 text-emerald-400/70" />
        </div>
      </div>

      <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
        <div v-if="nationTrophies.length === 0" class="p-8 text-center text-xs text-slate-500">
          Belum ada trofi turnamen internasional yang tercatat di arsip juara untuk {{ team.name }}.
        </div>
        <table v-else class="w-full text-xs">
          <thead>
            <tr class="text-[10px] uppercase tracking-wider text-slate-500 bg-slate-900/60 border-b border-slate-800">
              <th class="py-2.5 px-4 text-left">Kompetisi</th>
              <th class="py-2.5 px-4 text-left">Level</th>
              <th class="py-2.5 px-4 text-left">Tahun / Musim</th>
              <th class="py-2.5 px-4 text-left">Runner-Up</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/60">
            <tr v-for="(tr, idx) in nationTrophies" :key="`${tr.tournamentName}_${tr.season}_${idx}`" class="hover:bg-slate-800/40">
              <td class="py-2.5 px-4 font-bold text-amber-300">{{ tr.tournamentName }}</td>
              <td class="py-2.5 px-4 text-slate-300">{{ tr.level }}</td>
              <td class="py-2.5 px-4 font-mono text-white">{{ tr.season }}</td>
              <td class="py-2.5 px-4 text-slate-400">{{ tr.runnerUpName || '-' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <TransferNegotiationModal
      v-if="negPlayer"
      :player="negPlayer"
      stage="club"
      @close="negPlayer = null"
    />
  </div>
</template>
