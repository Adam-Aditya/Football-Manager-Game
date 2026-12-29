<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { ALL_POSITION_CODES } from '../data/positions'
import { useGameStore } from '../stores/gameStore'
import type { LeagueTier, Player, ScoutFocusType } from '../types/game'
import { formatMoney, getLeagueLabel, getPositionBadgeClass } from '../utils/formatters'
import { isDevelopmentLeague } from '../utils/leagueRegulations'
import ClubBadge from './ClubBadge.vue'
import CountryFlag from './CountryFlag.vue'
import TransferNegotiationModal from './TransferNegotiationModal.vue'
import {
  Search,
  Users,
  AlertTriangle,
  Handshake,
  TrendingUp,
  TrendingDown,
  Lock,
  Bookmark,
  Compass,
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Eye,
  Binoculars,
  X,
} from 'lucide-vue-next'

const emit = defineEmits<{
  (e: 'viewClub', clubId: string): void
  (e: 'viewPlayer', playerId: string): void
}>()

const store = useGameStore()

type MainTab = 'feed' | 'search' | 'scout' | 'scrapbook' | 'watchlist'
const activeTab = ref<MainTab>('search')
const negPlayer = ref<Player | null>(null)
const selectedScoutReportPlayerId = ref<string | null>(null)
const toastMsg = ref('')

const squadCap = computed(() => store.userSquadCap)
const userClub = computed(() => store.userClub)
const headScout = computed(() => store.clubStaff.find((s) => s.role === 'Kepala Pemandu Bakat'))

function showToast(msg: string) {
  toastMsg.value = msg
  setTimeout(() => {
    if (toastMsg.value === msg) toastMsg.value = ''
  }, 3200)
}

function getChangePct(p: Player): number {
  if (!p.previousMarketValueIdr) return 0
  return Math.round(((p.marketValueIdr - p.previousMarketValueIdr) / p.previousMarketValueIdr) * 100)
}

// ==================== TAB 1: BURSA TRANSFER (GLOBAL FEED) ====================
type FeedFilter = string

interface LeagueFeedFilterOption {
  id: string
  l: string
  leagues: LeagueTier[]
}

const COUNTRY_LEAGUE_FILTERS: Record<string, LeagueFeedFilterOption[]> = {
  id: [
    { id: 'super_league', l: 'Super League', leagues: ['super_league'] },
    { id: 'championship', l: 'Championship', leagues: ['championship'] },
    { id: 'liga_nusantara', l: 'Liga Nusantara', leagues: ['liga_nusantara'] },
  ],
  jp: [
    { id: 'jp_j1_league', l: 'J1', leagues: ['jp_j1_league'] },
    { id: 'jp_j2_league', l: 'J2', leagues: ['jp_j2_league'] },
    { id: 'jp_j3_league', l: 'J3', leagues: ['jp_j3_league'] },
    { id: 'jp_jfl', l: 'JFL', leagues: ['jp_jfl'] },
  ],
  kr: [
    { id: 'kr_k_league_1', l: 'K League 1', leagues: ['kr_k_league_1'] },
    { id: 'kr_k_league_2', l: 'K League 2', leagues: ['kr_k_league_2'] },
    { id: 'kr_k3_league', l: 'K3 League', leagues: ['kr_k3_league'] },
    { id: 'kr_k4_league', l: 'K4 League', leagues: ['kr_k4_league'] },
  ],
  en: [
    { id: 'en_premier_league', l: 'Premier League', leagues: ['en_premier_league'] },
    { id: 'en_championship', l: 'EFL Championship', leagues: ['en_championship'] },
    { id: 'en_league_one', l: 'League One', leagues: ['en_league_one'] },
    { id: 'en_league_two', l: 'League Two', leagues: ['en_league_two'] },
    { id: 'en_national_league', l: 'National League', leagues: ['en_national_league'] },
    {
      id: 'en_national_league_ns',
      l: 'National League N/S',
      leagues: ['en_national_league_north', 'en_national_league_south'],
    },
  ],
  es: [
    { id: 'es_laliga', l: 'LaLiga', leagues: ['es_laliga'] },
    { id: 'es_laliga2', l: 'LaLiga2', leagues: ['es_laliga2'] },
    { id: 'es_primera_fed', l: 'Primera Federación', leagues: ['es_primera_fed_g1', 'es_primera_fed_g2'] },
  ],
  br: [
    { id: 'br_serie_a', l: 'Série A', leagues: ['br_serie_a'] },
    { id: 'br_serie_b', l: 'Série B', leagues: ['br_serie_b'] },
    { id: 'br_serie_c', l: 'Série C', leagues: ['br_serie_c'] },
  ],
  it: [
    { id: 'it_serie_a', l: 'Serie A', leagues: ['it_serie_a'] },
    { id: 'it_serie_b', l: 'Serie B', leagues: ['it_serie_b'] },
    { id: 'it_serie_c', l: 'Serie C', leagues: ['it_serie_c_a', 'it_serie_c_b', 'it_serie_c_c'] },
  ],
  de: [
    { id: 'de_bundesliga', l: 'Bundesliga', leagues: ['de_bundesliga'] },
    { id: 'de_2_bundesliga', l: '2. Bundesliga', leagues: ['de_2_bundesliga'] },
    { id: 'de_3_liga', l: '3. Liga', leagues: ['de_3_liga'] },
  ],
  fr: [
    { id: 'fr_ligue_1', l: 'Ligue 1', leagues: ['fr_ligue_1'] },
    { id: 'fr_ligue_2', l: 'Ligue 2', leagues: ['fr_ligue_2'] },
    { id: 'fr_ligue_3', l: 'Ligue 3', leagues: ['fr_ligue_3'] },
    { id: 'fr_national_1', l: 'National 1', leagues: ['fr_national_1'] },
  ],
  nl: [
    { id: 'nl_eredivisie', l: 'Eredivisie', leagues: ['nl_eredivisie'] },
    { id: 'nl_eerste_divisie', l: 'Eerste Divisie', leagues: ['nl_eerste_divisie'] },
    { id: 'nl_tweede_divisie', l: 'Tweede Divisie', leagues: ['nl_tweede_divisie'] },
  ],
  sa: [
    { id: 'sa_pro_league', l: 'Saudi Pro League', leagues: ['sa_pro_league'] },
    { id: 'sa_first_division', l: 'Saudi First Division', leagues: ['sa_first_division'] },
  ],
  ma: [
    { id: 'ma_botola_pro', l: 'Botola Pro Inwi', leagues: ['ma_botola_pro'] },
    { id: 'ma_botola_2', l: 'Botola Pro 2', leagues: ['ma_botola_2'] },
  ],
  ar: [
    { id: 'ar_liga_profesional', l: 'Liga Profesional (ARG)', leagues: ['ar_liga_profesional'] },
    { id: 'ar_primera_nacional', l: 'Primera Nacional (ARG)', leagues: ['ar_primera_nacional'] },
  ],
}

function getCountryKeyForLeague(league?: LeagueTier | null): string {
  if (!league) return 'id'
  if (league === 'super_league' || league === 'championship' || league === 'liga_nusantara' || league === 'id_epa_one_u20') {
    return 'id'
  }
  const prefix = league.split('_')[0]
  return prefix || 'id'
}

const countryLeagueFilters = computed<LeagueFeedFilterOption[]>(() => {
  const clubLeague = userClub.value?.league
  const countryKey = getCountryKeyForLeague(clubLeague)
  if (COUNTRY_LEAGUE_FILTERS[countryKey]) {
    return COUNTRY_LEAGUE_FILTERS[countryKey]!
  }
  // Fallback dinamis untuk negara/sistem liga baru di masa depan
  const seen = new Set<LeagueTier>()
  const dynamic: LeagueFeedFilterOption[] = []
  for (const c of store.clubs) {
    if (isDevelopmentLeague(c.league) || seen.has(c.league)) continue
    if (getCountryKeyForLeague(c.league) === countryKey) {
      seen.add(c.league)
      dynamic.push({ id: c.league, l: getLeagueLabel(c.league), leagues: [c.league] })
    }
  }
  return dynamic
})

const feedFilterOptions = computed(() => [
  { id: 'all', l: 'Semua' },
  ...countryLeagueFilters.value,
  { id: 'buy', l: 'Pembelian' },
  { id: 'sell', l: 'Penjualan' },
  { id: 'free', l: 'Free Transfer' },
  { id: 'released', l: 'Dilepas' },
])

const feedFilter = ref<FeedFilter>('all')
const feedSeason = ref<string>('all')
const feedSearch = ref('')

watch(feedFilterOptions, (opts) => {
  if (!opts.some((o) => o.id === feedFilter.value)) {
    feedFilter.value = 'all'
  }
})

const feedSeasons = computed(() => {
  const set = new Set<string>()
  for (const t of store.globalTransfers) set.add(t.season)
  return Array.from(set)
})

const filteredFeed = computed(() => {
  const q = feedSearch.value.trim().toLowerCase()
  const myId = store.manager.clubId
  const selectedLeagueFilter = countryLeagueFilters.value.find((f) => f.id === feedFilter.value)
  return store.globalTransfers.filter((t) => {
    if (feedSeason.value !== 'all' && t.season !== feedSeason.value) return false
    if (q && !t.playerName.toLowerCase().includes(q) && !t.fromClubName.toLowerCase().includes(q) && !t.toClubName.toLowerCase().includes(q)) {
      return false
    }
    if (feedFilter.value === 'free') return t.kind === 'free'
    if (feedFilter.value === 'released') return t.kind === 'released'
    if (feedFilter.value === 'buy') return t.toClubId === myId && t.kind !== 'academy'
    if (feedFilter.value === 'sell') return t.fromClubId === myId
    if (selectedLeagueFilter) {
      const fromLeague = t.fromClubId ? store.clubMap[t.fromClubId]?.league : undefined
      const toLeague = t.toClubId ? store.clubMap[t.toClubId]?.league : undefined
      return Boolean(
        (fromLeague && selectedLeagueFilter.leagues.includes(fromLeague)) ||
        (toLeague && selectedLeagueFilter.leagues.includes(toLeague))
      )
    }
    return true
  })
})

// ==================== TAB 2: CARI PEMAIN ====================
const searchQuery = ref('')
const posFilter = ref('ALL')
const roleFilter = ref('ALL')
const leagueFilter = ref<'all' | 'super_league' | 'championship' | 'liga_nusantara' | 'free_agent'>('all')
const statusFilter = ref<'all' | 'free_agent' | 'transfer_listed' | 'loan_listed' | 'release_clause' | 'expiring'>('all')
const natFilter = ref('ALL')
const minAge = ref(15)
const maxAge = ref(42)
const minOverall = ref(40)
const maxMarketValueM = ref(0) // 0 = no limit (in Millions IDR)
const sortBy = ref<'overall' | 'marketValueIdr' | 'age'>('overall')
const sortDir = ref<'desc' | 'asc'>('desc')
const currentPage = ref(1)
const pageSize = 25

const availableRoles = computed(() => {
  const set = new Set<string>()
  for (const p of store.players) {
    if (posFilter.value === 'ALL' || p.position === posFilter.value) set.add(p.role)
  }
  return Array.from(set).sort()
})

const availableNationalities = computed(() => {
  const set = new Set<string>()
  for (const p of store.players) set.add(p.nationality)
  return Array.from(set).sort()
})

const searchedPlayers = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  const maxValIdr = maxMarketValueM.value > 0 ? maxMarketValueM.value * 1_000_000 : Infinity

  const list = store.players
    .filter((p) => !p.isAcademy && p.clubId !== store.manager.clubId)
    .filter((p) => {
      if (p.isGeneratedNationalPool) return false
      if (posFilter.value !== 'ALL' && p.position !== posFilter.value) return false
      if (roleFilter.value !== 'ALL' && p.role !== roleFilter.value) return false
      if (natFilter.value !== 'ALL' && p.nationality !== natFilter.value) return false
      if (p.age < minAge.value || p.age > maxAge.value) return false
      if (p.overall < minOverall.value) return false
      if (p.marketValueIdr > maxValIdr) return false

      if (leagueFilter.value === 'free_agent' && p.clubId !== null) return false
      if (
        leagueFilter.value !== 'all' &&
        leagueFilter.value !== 'free_agent' &&
        store.clubMap[p.clubId ?? '']?.league !== leagueFilter.value
      ) {
        return false
      }

      if (statusFilter.value === 'free_agent' && p.clubId !== null) return false
      if (statusFilter.value === 'transfer_listed' && (!p.clubId || !p.isTransferListed)) return false
      if (statusFilter.value === 'loan_listed' && (!p.clubId || !p.isLoanListed)) return false
      if (
        statusFilter.value === 'release_clause' &&
        (p.clubId === null || p.releaseClauseIdr > (userClub.value?.budgetIdr ?? 0))
      ) {
        return false
      }
      if (statusFilter.value === 'expiring' && (p.clubId === null || p.contractEndYear > store.seasonYear + 1)) {
        return false
      }

      if (q && !p.name.toLowerCase().includes(q) && !(store.clubMap[p.clubId ?? '']?.name.toLowerCase().includes(q))) {
        return false
      }
      return true
    })

  return [...list].sort((a, b) => {
    const valA = a[sortBy.value]
    const valB = b[sortBy.value]
    return sortDir.value === 'desc' ? valB - valA : valA - valB
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(searchedPlayers.value.length / pageSize)))
const pagedPlayers = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return searchedPlayers.value.slice(start, start + pageSize)
})

watch([searchQuery, posFilter, roleFilter, leagueFilter, statusFilter, natFilter, minAge, maxAge, minOverall, maxMarketValueM], () => {
  currentPage.value = 1
})

function toggleSort(col: 'overall' | 'marketValueIdr' | 'age') {
  if (sortBy.value === col) {
    sortDir.value = sortDir.value === 'desc' ? 'asc' : 'desc'
  } else {
    sortBy.value = col
    sortDir.value = col === 'age' ? 'asc' : 'desc'
  }
}

// ==================== TAB 3: PEMAIN REKOMENDASI (HEAD SCOUT) ====================
const scoutFocus = ref<ScoutFocusType>('all')

onMounted(() => {
  if (store.scoutRecommendations.length === 0) {
    store.generateScoutRecommendations('all')
  }
})

const scoutRows = computed(() =>
  store.scoutRecommendations
    .map((rec) => {
      const player = store.players.find((p) => p.id === rec.playerId)
      if (!player || player.clubId === store.manager.clubId) return null
      return { ...rec, player }
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
)

function handleRequestScout() {
  const res = store.requestScoutReport(scoutFocus.value)
  showToast(res.message)
}

// ==================== TAB 4: DAFTAR SCRAPBOOK ====================
const scrapbookPlayers = computed(() =>
  store.scrapbookPlayerIds
    .map((id) => store.players.find((p) => p.id === id))
    .filter((p): p is Player => Boolean(p))
)

// ==================== TAB 5: DAFTAR PANTAUAN (HEAD SCOUT) ====================
const scoutWatchRows = computed(() =>
  Object.values(store.playerScoutReports)
    .map((report) => {
      const player = store.players.find((p) => p.id === report.playerId)
      if (!player) return null
      return { report, player }
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
)

const activeScoutModalRow = computed(() =>
  selectedScoutReportPlayerId.value
    ? scoutWatchRows.value.find((r) => r.player.id === selectedScoutReportPlayerId.value) ?? null
    : null
)
</script>

<template>
  <div class="space-y-4">
    <!-- Top Header & Squad Cap / Budget Banner -->
    <div
      :class="[
        'p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3',
        !squadCap.allowed
          ? 'bg-rose-950/30 border-rose-500/50 text-rose-200'
          : squadCap.status === 'warning'
            ? 'bg-amber-950/30 border-amber-500/40 text-amber-200'
            : 'bg-[#111927] border-slate-800 text-slate-200',
      ]"
    >
      <div class="flex items-center gap-2.5 text-xs">
        <Users class="w-4 h-4 shrink-0" />
        <span>
          Kapasitas Skuad: <strong>{{ squadCap.count }}/{{ squadCap.max }}</strong>
        </span>
        <span v-if="!squadCap.allowed" class="flex items-center gap-1 text-rose-300 font-semibold">
          <AlertTriangle class="w-3.5 h-3.5" />
          Skuad penuh! Jual atau lepas pemain sebelum merekrut pemain baru.
        </span>
      </div>
      <div class="flex items-center gap-4 text-xs">
        <span
          :class="[
            'px-2.5 py-0.5 rounded-full font-semibold border',
            store.userTransferWindowStatus.isOpen
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
              : 'bg-slate-900 border-slate-700 text-slate-400',
          ]"
        >
          {{ store.userTransferWindowStatus.isOpen ? '🟢 ' : '' }}{{ store.userTransferWindowStatus.badgeText }}
        </span>
        <span class="text-slate-400">
          Budget Transfer: <strong class="text-emerald-400">{{ formatMoney(userClub?.budgetIdr ?? 0, store.currency) }}</strong>
        </span>
      </div>
    </div>

    <div v-if="toastMsg" class="p-2.5 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-xs text-emerald-200 font-semibold">
      {{ toastMsg }}
    </div>

    <!-- 5 Main Tabs -->
    <div class="flex flex-wrap items-center gap-1.5 border-b border-slate-800 pb-2.5">
      <button
        @click="activeTab = 'feed'"
        :class="[
          'px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer inline-flex items-center gap-1.5',
          activeTab === 'feed'
            ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
            : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-white',
        ]"
      >
        <ArrowLeftRight class="w-3.5 h-3.5" />
        Bursa Transfer
        <span class="px-1.5 py-0.2 rounded bg-slate-900 text-[10px] text-slate-300">{{ store.globalTransfers.length }}</span>
      </button>

      <button
        @click="activeTab = 'search'"
        :class="[
          'px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer inline-flex items-center gap-1.5',
          activeTab === 'search'
            ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
            : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-white',
        ]"
      >
        <Search class="w-3.5 h-3.5" />
        Cari Pemain
      </button>

      <button
        @click="activeTab = 'scout'"
        :class="[
          'px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer inline-flex items-center gap-1.5',
          activeTab === 'scout'
            ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
            : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-white',
        ]"
      >
        <Compass class="w-3.5 h-3.5" />
        Pemain Rekomendasi
        <span class="px-1.5 py-0.2 rounded bg-slate-900 text-[10px] text-slate-300">{{ scoutRows.length }}</span>
      </button>

      <button
        @click="activeTab = 'scrapbook'"
        :class="[
          'px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer inline-flex items-center gap-1.5',
          activeTab === 'scrapbook'
            ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
            : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-white',
        ]"
      >
        <Bookmark class="w-3.5 h-3.5" />
        Daftar Scrapbook
        <span class="px-1.5 py-0.2 rounded bg-slate-900 text-[10px] text-slate-300">{{ scrapbookPlayers.length }}</span>
      </button>

      <button
        @click="activeTab = 'watchlist'"
        :class="[
          'px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer inline-flex items-center gap-1.5',
          activeTab === 'watchlist'
            ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
            : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-white',
        ]"
      >
        <Binoculars class="w-3.5 h-3.5" />
        Daftar Pantauan
        <span class="px-1.5 py-0.2 rounded bg-slate-900 text-[10px] text-slate-300">{{ scoutWatchRows.length }}</span>
      </button>
    </div>

    <!-- ==================== TAB 1: BURSA TRANSFER ==================== -->
    <template v-if="activeTab === 'feed'">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="f in feedFilterOptions"
            :key="f.id"
            @click="feedFilter = f.id"
            :class="[
              'px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer',
              feedFilter === f.id
                ? 'bg-sky-500/20 border-sky-500 text-sky-300'
                : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
            ]"
          >
            {{ f.l }}
          </button>
        </div>

        <div class="flex items-center gap-2">
          <select
            v-model="feedSeason"
            class="px-2.5 py-1.5 rounded-lg bg-[#111927] border border-slate-800 text-xs text-white"
          >
            <option value="all">Semua Musim</option>
            <option v-for="s in feedSeasons" :key="s" :value="s">{{ s }}</option>
          </select>
          <input
            v-model="feedSearch"
            type="text"
            placeholder="Cari pemain / klub..."
            class="px-3 py-1.5 rounded-lg bg-[#111927] border border-slate-800 text-xs text-white placeholder-slate-500"
          />
        </div>
      </div>

      <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left">
            <thead class="bg-slate-900/80 text-slate-400 border-b border-slate-800">
              <tr>
                <th class="py-2.5 px-3">Tanggal / Musim</th>
                <th class="py-2.5 px-3">Pemain</th>
                <th class="py-2.5 px-3">Dari</th>
                <th class="py-2.5 px-3">Ke</th>
                <th class="py-2.5 px-3 text-right">Biaya</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/60">
              <tr v-if="filteredFeed.length === 0">
                <td colspan="5" class="py-10 text-center text-slate-500">
                  Belum ada aktivitas transfer yang tercatat. Transaksi pemain maupun klub AI selama Transfer Window akan tampil di sini.
                </td>
              </tr>
              <tr v-for="t in filteredFeed" :key="t.id" class="hover:bg-slate-800/40">
                <td class="py-2.5 px-3 text-slate-400">
                  <div class="font-mono text-[11px] text-slate-200">{{ t.date }}</div>
                  <div class="text-[10px]">{{ t.season }}</div>
                </td>
                <td class="py-2.5 px-3">
                  <button
                    @click="emit('viewPlayer', t.playerId)"
                    class="font-semibold text-white hover:text-emerald-400 cursor-pointer text-left"
                  >
                    {{ t.playerName }}
                  </button>
                  <div class="text-[10px] text-slate-400">{{ t.position }} • {{ t.age }} thn</div>
                </td>
                <td class="py-2.5 px-3">
                  <button
                    v-if="t.fromClubId"
                    @click="t.fromClubId !== store.manager.clubId && emit('viewClub', t.fromClubId)"
                    class="inline-flex items-center gap-1.5 text-slate-300 hover:text-emerald-400 cursor-pointer"
                  >
                    <ClubBadge :club="store.clubMap[t.fromClubId]" size="xs" />
                    <span>{{ t.fromClubName }}</span>
                  </button>
                  <span v-else class="text-slate-400 italic">{{ t.fromClubName }}</span>
                </td>
                <td class="py-2.5 px-3">
                  <button
                    v-if="t.toClubId"
                    @click="t.toClubId !== store.manager.clubId && emit('viewClub', t.toClubId)"
                    class="inline-flex items-center gap-1.5 text-slate-200 font-medium hover:text-emerald-400 cursor-pointer"
                  >
                    <ClubBadge :club="store.clubMap[t.toClubId]" size="xs" />
                    <span>{{ t.toClubName }}</span>
                  </button>
                  <span v-else class="text-rose-300 font-semibold">{{ t.toClubName }}</span>
                </td>
                <td class="py-2.5 px-3 text-right">
                  <span v-if="t.kind === 'loan_in' || t.kind === 'loan_out'" class="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold text-[10px]">
                    {{ t.note ?? 'Pinjaman' }}
                  </span>
                  <span v-else-if="t.kind === 'loan_return'" class="px-2 py-0.5 rounded bg-slate-700 text-slate-200 font-bold text-[10px]">
                    Kembali dari Pinjaman
                  </span>
                  <span v-else-if="t.kind === 'academy'" class="px-2 py-0.5 rounded bg-violet-500/20 text-violet-300 font-bold text-[10px]">
                    Promosi
                  </span>
                  <span v-else-if="t.kind === 'released'" class="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold text-[10px]">
                    Dilepas
                  </span>
                  <span v-else-if="t.feeIdr === 0 || t.kind === 'free'" class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">
                    Free Transfer
                  </span>
                  <span v-else class="font-bold text-amber-300">{{ formatMoney(t.feeIdr, store.currency) }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>

    <!-- ==================== TAB 2: CARI PEMAIN ==================== -->
    <template v-else-if="activeTab === 'search'">
      <div class="bg-[#111927] border border-slate-800 rounded-xl p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
        <div class="relative">
          <Search class="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari nama pemain / klub..."
            class="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white"
          />
        </div>

        <select v-model="posFilter" class="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white">
          <option value="ALL">Semua Posisi (11)</option>
          <option v-for="pos in ALL_POSITION_CODES" :key="pos" :value="pos">{{ pos }}</option>
        </select>

        <select v-model="roleFilter" class="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white">
          <option value="ALL">Semua Role</option>
          <option v-for="r in availableRoles" :key="r" :value="r">{{ r }}</option>
        </select>

        <select v-model="leagueFilter" class="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white">
          <option value="all">Semua Liga</option>
          <option value="super_league">Super League</option>
          <option value="championship">Championship</option>
          <option value="liga_nusantara">Liga Nusantara</option>
          <option value="free_agent">Free Agent</option>
        </select>

        <select v-model="statusFilter" class="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white">
          <option value="all">Semua Status Kontrak</option>
          <option value="free_agent">Free Agent</option>
          <option value="transfer_listed">Daftar Jual (Transfer Listed)</option>
          <option value="loan_listed">Daftar Pinjaman (Loan Listed)</option>
          <option value="release_clause">Release Clause Terjangkau</option>
          <option value="expiring">Kontrak Segera Habis</option>
        </select>

        <select v-model="natFilter" class="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white">
          <option value="ALL">Semua Kewarganegaraan</option>
          <option v-for="nat in availableNationalities" :key="nat" :value="nat">{{ nat }}</option>
        </select>

        <div class="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300">
          <span class="text-[11px] shrink-0">Umur:</span>
          <input v-model.number="minAge" type="number" min="15" max="42" class="w-11 bg-slate-950 px-1.5 py-0.5 rounded text-center text-white" />
          <span>–</span>
          <input v-model.number="maxAge" type="number" min="15" max="42" class="w-11 bg-slate-950 px-1.5 py-0.5 rounded text-center text-white" />
          <span class="ml-auto text-[11px] shrink-0">OVR≥</span>
          <input v-model.number="minOverall" type="number" min="30" max="95" class="w-11 bg-slate-950 px-1.5 py-0.5 rounded text-center text-white" />
        </div>

        <div class="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300">
          <span class="text-[11px] shrink-0">Maks Nilai (Jt):</span>
          <input
            v-model.number="maxMarketValueM"
            type="number"
            min="0"
            step="100"
            placeholder="0 = Bebas"
            class="w-full bg-slate-950 px-2 py-0.5 rounded text-white"
          />
        </div>
      </div>

      <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left">
            <thead class="bg-slate-900/80 text-slate-400 border-b border-slate-800">
              <tr>
                <th class="py-2.5 px-3">Pemain</th>
                <th class="py-2.5 px-3">Klub</th>
                <th class="py-2.5 px-3">Posisi &amp; Role</th>
                <th @click="toggleSort('age')" class="py-2.5 px-3 text-center cursor-pointer hover:text-white">
                  Umur {{ sortBy === 'age' ? (sortDir === 'desc' ? '↓' : '↑') : '' }}
                </th>
                <th class="py-2.5 px-3">Negara</th>
                <th @click="toggleSort('marketValueIdr')" class="py-2.5 px-3 text-right cursor-pointer hover:text-white">
                  Nilai Pasar {{ sortBy === 'marketValueIdr' ? (sortDir === 'desc' ? '↓' : '↑') : '' }}
                </th>
                <th class="py-2.5 px-3 text-center">Kontrak</th>
                <th @click="toggleSort('overall')" class="py-2.5 px-3 text-center cursor-pointer hover:text-white">
                  OVR {{ sortBy === 'overall' ? (sortDir === 'desc' ? '↓' : '↑') : '' }}
                </th>
                <th class="py-2.5 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/60">
              <tr v-for="p in pagedPlayers" :key="p.id" class="hover:bg-slate-800/40">
                <td class="py-2 px-3">
                  <button @click="emit('viewPlayer', p.id)" class="font-semibold text-white hover:text-emerald-400 cursor-pointer text-left">
                    {{ p.name }}
                  </button>
                  <div class="flex items-center gap-1 mt-0.5">
                    <span v-if="p.isTransferListed" class="px-1 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[9px] font-bold">Listed</span>
                    <span v-if="p.injury" class="px-1 py-0.2 rounded bg-rose-500/20 text-rose-300 text-[9px] font-bold">Cedera</span>
                  </div>
                </td>
                <td class="py-2 px-3">
                  <button
                    v-if="p.clubId"
                    @click="emit('viewClub', p.clubId)"
                    class="flex items-center gap-1.5 text-slate-300 hover:text-emerald-400 cursor-pointer text-left"
                  >
                    <ClubBadge :club="store.clubMap[p.clubId]" size="xs" />
                    <span class="truncate max-w-[125px]">{{ store.clubMap[p.clubId]?.name }}</span>
                  </button>
                  <span v-else class="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-semibold">Free Agent</span>
                </td>
                <td class="py-2 px-3">
                  <span :class="['px-1.5 py-0.5 rounded text-[10px] font-bold border mr-1', getPositionBadgeClass(p.position)]">
                    {{ p.position }}
                  </span>
                  <span class="text-slate-400 text-[11px]">{{ p.role }}</span>
                </td>
                <td class="py-2 px-3 text-center text-slate-300">{{ p.age }}</td>
                <td class="py-2 px-3 text-slate-400">
                  <span class="inline-flex items-center gap-1.5">
                    <CountryFlag :country="p.nationality" size="xs" />
                    <span>{{ p.nationality }}</span>
                  </span>
                </td>
                <td class="py-2 px-3 text-right">
                  <div class="inline-flex items-center gap-1 font-semibold text-white">
                    {{ formatMoney(p.marketValueIdr, store.currency) }}
                    <TrendingUp v-if="getChangePct(p) > 0" class="w-3 h-3 text-emerald-400" />
                    <TrendingDown v-else-if="getChangePct(p) < 0" class="w-3 h-3 text-rose-400" />
                  </div>
                </td>
                <td class="py-2 px-3 text-center text-slate-400">
                  <div>{{ p.clubId ? `s/d ${p.contractEndYear}` : 'Bebas' }}</div>
                  <div v-if="p.clubId" class="flex flex-wrap justify-center gap-1 mt-0.5">
                    <span v-if="p.isTransferListed" class="px-1 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[9px] font-bold">Daftar Jual</span>
                    <span v-if="p.isLoanListed" class="px-1 py-0.2 rounded bg-sky-500/20 text-sky-300 text-[9px] font-bold">Daftar Pinjaman</span>
                  </div>
                </td>
                <td class="py-2 px-3 text-center">
                  <span class="px-2 py-0.5 rounded bg-slate-800 font-bold text-white">{{ p.overall }}</span>
                </td>
                <td class="py-2 px-3 text-right">
                  <div class="inline-flex items-center gap-1">
                    <button
                      @click="emit('viewPlayer', p.id)"
                      title="Lihat Detail"
                      class="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                    >
                      <Eye class="w-3.5 h-3.5" />
                    </button>
                    <button
                      @click="store.toggleScrapbook(p.id)"
                      :title="store.scrapbookPlayerIds.includes(p.id) ? 'Hapus dari Scrapbook' : 'Masukkan ke Scrapbook'"
                      :class="[
                        'p-1.5 rounded cursor-pointer',
                        store.scrapbookPlayerIds.includes(p.id)
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-300',
                      ]"
                    >
                      <Bookmark class="w-3.5 h-3.5" />
                    </button>
                    <button
                      @click="negPlayer = p"
                      :disabled="!squadCap.allowed || p.contractStatus === 'on_loan'"
                      :class="[
                        'px-2.5 py-1 rounded text-[11px] font-bold inline-flex items-center gap-1 transition',
                        squadCap.allowed && p.contractStatus !== 'on_loan'
                          ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed',
                      ]"
                    >
                      <Lock v-if="!squadCap.allowed || p.contractStatus === 'on_loan'" class="w-3 h-3" />
                      <Handshake v-else class="w-3 h-3" />
                      Ajukan Tawaran
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div class="px-4 py-2.5 bg-slate-900/60 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>Menampilkan {{ pagedPlayers.length }} dari {{ searchedPlayers.length }} pemain</span>
          <div class="flex items-center gap-2">
            <button
              @click="currentPage = Math.max(1, currentPage - 1)"
              :disabled="currentPage <= 1"
              class="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white cursor-pointer"
            >
              <ChevronLeft class="w-3.5 h-3.5" />
            </button>
            <span>Hal {{ currentPage }} / {{ totalPages }}</span>
            <button
              @click="currentPage = Math.min(totalPages, currentPage + 1)"
              :disabled="currentPage >= totalPages"
              class="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white cursor-pointer"
            >
              <ChevronRight class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== TAB 3: PEMAIN REKOMENDASI ==================== -->
    <template v-else-if="activeTab === 'scout'">
      <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div>
          <div class="font-bold text-white flex items-center gap-2">
            <Compass class="w-4 h-4 text-emerald-400" />
            Laporan Pemandu Bakat: {{ headScout?.name ?? 'Staf Scouting' }}
            <span class="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-bold">
              Rating {{ headScout?.rating ?? 58 }}
            </span>
          </div>
          <div class="text-[11px] text-slate-400 mt-0.5">
            Rekomendasi otomatis disesuaikan dengan kebutuhan posisi, umur skuad, dan sisa Budget Transfer Anda.
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <select v-model="scoutFocus" class="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white">
            <option value="all">Semua Kriteria</option>
            <option value="young">Pemain Muda (≤22 Thn)</option>
            <option value="free_agent">Free Agent (Gratis)</option>
            <option value="ready_now">Siap Pakai (Tim Inti)</option>
          </select>
          <button
            @click="handleRequestScout"
            :disabled="Boolean(store.pendingScoutReport)"
            class="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-400 text-white font-bold cursor-pointer"
          >
            {{ store.pendingScoutReport ? `Diproses (${store.pendingScoutReport.daysRemaining}h lagi)` : 'Minta Laporan Baru' }}
          </button>
        </div>
      </div>

      <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left">
            <thead class="bg-slate-900/80 text-slate-400 border-b border-slate-800">
              <tr>
                <th class="py-2.5 px-3">Pemain</th>
                <th class="py-2.5 px-3">Klub</th>
                <th class="py-2.5 px-3">Posisi &amp; Role</th>
                <th class="py-2.5 px-3 text-center">Umur</th>
                <th class="py-2.5 px-3 text-right">Estimasi Biaya</th>
                <th class="py-2.5 px-3 text-center">Kecocokan</th>
                <th class="py-2.5 px-3">Catatan Pemandu Bakat</th>
                <th class="py-2.5 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/60">
              <tr v-for="item in scoutRows" :key="item.playerId" class="hover:bg-slate-800/40">
                <td class="py-2.5 px-3">
                  <button @click="emit('viewPlayer', item.player.id)" class="font-semibold text-white hover:text-emerald-400 cursor-pointer text-left">
                    {{ item.player.name }}
                  </button>
                  <div class="text-[10px] text-slate-400">OVR {{ item.player.overall }}</div>
                </td>
                <td class="py-2.5 px-3">
                  <button
                    v-if="item.player.clubId"
                    @click="emit('viewClub', item.player.clubId)"
                    class="flex items-center gap-1.5 text-slate-300 hover:text-emerald-400 cursor-pointer"
                  >
                    <ClubBadge :club="store.clubMap[item.player.clubId]" size="xs" />
                    <span class="truncate max-w-[120px]">{{ store.clubMap[item.player.clubId]?.name }}</span>
                  </button>
                  <span v-else class="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-semibold">Free Agent</span>
                </td>
                <td class="py-2.5 px-3">
                  <span :class="['px-1.5 py-0.5 rounded text-[10px] font-bold border mr-1', getPositionBadgeClass(item.player.position)]">
                    {{ item.player.position }}
                  </span>
                  <span class="text-slate-400">{{ item.player.role }}</span>
                </td>
                <td class="py-2.5 px-3 text-center text-slate-300">{{ item.player.age }}</td>
                <td class="py-2.5 px-3 text-right font-semibold text-white">
                  {{ item.estimatedFeeIdr === 0 ? 'Gratis' : formatMoney(item.estimatedFeeIdr, store.currency) }}
                </td>
                <td class="py-2.5 px-3 text-center">
                  <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                    {{ item.fitScore }}%
                  </span>
                </td>
                <td class="py-2.5 px-3 text-slate-300 max-w-[230px]">{{ item.reason }}</td>
                <td class="py-2.5 px-3 text-right">
                  <div class="inline-flex items-center gap-1">
                    <button
                      @click="store.toggleScrapbook(item.player.id)"
                      :class="[
                        'px-2 py-1 rounded text-[10px] font-semibold cursor-pointer',
                        store.scrapbookPlayerIds.includes(item.player.id)
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-300',
                      ]"
                    >
                      {{ store.scrapbookPlayerIds.includes(item.player.id) ? 'Di Scrapbook' : 'Scrapbook' }}
                    </button>
                    <button
                      @click="emit('viewPlayer', item.player.id)"
                      class="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                    >
                      <Eye class="w-3.5 h-3.5" />
                    </button>
                    <button
                      @click="negPlayer = item.player"
                      :disabled="!squadCap.allowed || item.player.contractStatus === 'on_loan'"
                      class="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-[10px] font-bold cursor-pointer"
                    >
                      Ajukan Tawaran
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>

    <!-- ==================== TAB 4: DAFTAR SCRAPBOOK ==================== -->
    <template v-else-if="activeTab === 'scrapbook'">
      <div v-if="scrapbookPlayers.length === 0" class="bg-[#111927] border border-slate-800 rounded-xl p-10 text-center text-xs text-slate-400">
        Belum ada pemain di Daftar Scrapbook. Tambahkan pemain melalui tombol <strong>Masuk ke Scrapbook</strong>.
      </div>
      <div v-else class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left">
            <thead class="bg-slate-900/80 text-slate-400 border-b border-slate-800">
              <tr>
                <th class="py-2.5 px-3">Pemain</th>
                <th class="py-2.5 px-3">Klub</th>
                <th class="py-2.5 px-3">Posisi</th>
                <th class="py-2.5 px-3 text-center">Umur</th>
                <th class="py-2.5 px-3">Status / Kondisi</th>
                <th class="py-2.5 px-3 text-right">Nilai Pasar Saat Ini</th>
                <th class="py-2.5 px-3 text-center">Sisa Kontrak</th>
                <th class="py-2.5 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/60">
              <tr v-for="p in scrapbookPlayers" :key="p.id" class="hover:bg-slate-800/40">
                <td class="py-2.5 px-3">
                  <button @click="emit('viewPlayer', p.id)" class="font-semibold text-white hover:text-emerald-400 cursor-pointer text-left">
                    {{ p.name }}
                  </button>
                  <div class="text-[10px] text-slate-400">OVR {{ p.overall }}</div>
                </td>
                <td class="py-2.5 px-3">
                  <button
                    v-if="p.clubId"
                    @click="p.clubId !== store.manager.clubId && emit('viewClub', p.clubId)"
                    class="flex items-center gap-1.5 text-slate-300 hover:text-emerald-400 cursor-pointer"
                  >
                    <ClubBadge :club="store.clubMap[p.clubId]" size="xs" />
                    <span class="truncate max-w-[130px]">{{ store.clubMap[p.clubId]?.name }}</span>
                  </button>
                  <span v-else class="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-semibold">Free Agent</span>
                </td>
                <td class="py-2.5 px-3">
                  <span :class="['px-1.5 py-0.5 rounded text-[10px] font-bold border', getPositionBadgeClass(p.position)]">
                    {{ p.position }}
                  </span>
                </td>
                <td class="py-2.5 px-3 text-center text-slate-300">{{ p.age }}</td>
                <td class="py-2.5 px-3">
                  <div class="flex flex-wrap gap-1">
                    <span v-if="p.injury" class="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px] font-bold">
                      {{ p.injury.cause === 'Sakit' ? 'SAKIT' : 'CEDERA' }} ({{ p.injury.daysRemaining }}h)
                    </span>
                    <span v-else class="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px]">Sehat</span>
                    <span v-if="p.isTransferListed" class="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-semibold">
                      Daftar Jual
                    </span>
                    <span v-if="p.isLoanListed" class="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 text-[10px] font-semibold">
                      Daftar Pinjaman
                    </span>
                  </div>
                </td>
                <td class="py-2.5 px-3 text-right">
                  <div class="inline-flex items-center gap-1 font-semibold text-white">
                    {{ formatMoney(p.marketValueIdr, store.currency) }}
                    <span v-if="getChangePct(p) > 0" class="text-[10px] text-emerald-400">+{{ getChangePct(p) }}%</span>
                    <span v-else-if="getChangePct(p) < 0" class="text-[10px] text-rose-400">{{ getChangePct(p) }}%</span>
                  </div>
                </td>
                <td class="py-2.5 px-3 text-center text-slate-300">
                  {{ p.clubId ? `s/d ${p.contractEndYear}` : 'Free Agent' }}
                </td>
                <td class="py-2.5 px-3 text-right">
                  <div class="inline-flex items-center gap-1">
                    <button
                      v-if="p.clubId !== store.manager.clubId"
                      @click="negPlayer = p"
                      :disabled="!squadCap.allowed"
                      class="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-[10px] font-bold cursor-pointer"
                    >
                      Ajukan Tawaran
                    </button>
                    <button
                      @click="emit('viewPlayer', p.id)"
                      class="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                      title="Lihat Detail"
                    >
                      <Eye class="w-3.5 h-3.5" />
                    </button>
                    <button
                      @click="store.toggleScrapbook(p.id)"
                      class="p-1.5 rounded bg-rose-950/60 hover:bg-rose-900 text-rose-300 cursor-pointer"
                      title="Hapus dari Scrapbook"
                    >
                      <Trash2 class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>

    <!-- ==================== TAB 5: DAFTAR PANTAUAN (HEAD SCOUT) ==================== -->
    <template v-else>
      <div v-if="scoutWatchRows.length === 0" class="bg-[#111927] border border-slate-800 rounded-xl p-10 text-center text-xs text-slate-400">
        Belum ada pemain yang sedang dipantau. Buka profil pemain luar skuad lalu klik <strong>Pantau Perkembangan</strong>.
      </div>
      <div v-else class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left">
            <thead class="bg-slate-900/80 text-slate-400 border-b border-slate-800">
              <tr>
                <th class="py-2.5 px-3">Pemain</th>
                <th class="py-2.5 px-3">Klub</th>
                <th class="py-2.5 px-3">Status Pantauan</th>
                <th class="py-2.5 px-3 text-center">Penilaian Awal / Potensi</th>
                <th class="py-2.5 px-3">Tren Perkembangan</th>
                <th class="py-2.5 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/60">
              <tr v-for="{ report, player } in scoutWatchRows" :key="player.id" class="hover:bg-slate-800/40">
                <td class="py-2.5 px-3">
                  <button @click="emit('viewPlayer', player.id)" class="font-semibold text-white hover:text-emerald-400 cursor-pointer text-left">
                    {{ player.name }}
                  </button>
                  <div class="text-[10px] text-slate-400">{{ player.position }} • {{ player.age }} thn • OVR {{ player.overall }}</div>
                  <div class="flex flex-wrap gap-1 mt-0.5">
                    <span v-if="player.isTransferListed" class="px-1 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[9px] font-bold">Daftar Jual</span>
                    <span v-if="player.isLoanListed" class="px-1 py-0.2 rounded bg-sky-500/20 text-sky-300 text-[9px] font-bold">Daftar Pinjaman</span>
                  </div>
                </td>
                <td class="py-2.5 px-3">
                  <button
                    v-if="player.clubId"
                    @click="player.clubId !== store.manager.clubId && emit('viewClub', player.clubId)"
                    class="flex items-center gap-1.5 text-slate-300 hover:text-emerald-400 cursor-pointer"
                  >
                    <ClubBadge :club="store.clubMap[player.clubId]" size="xs" />
                    <span class="truncate max-w-[130px]">{{ store.clubMap[player.clubId]?.name }}</span>
                  </button>
                  <span v-else class="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-semibold">Free Agent</span>
                </td>
                <td class="py-2.5 px-3">
                  <span
                    v-if="report.status === 'pending'"
                    class="px-2 py-0.5 rounded bg-sky-500/20 border border-sky-500/40 text-sky-300 text-[10px] font-semibold"
                  >
                    Sedang Dipantau ({{ report.daysRemaining }} hari tersisa)
                  </span>
                  <span
                    v-else
                    class="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold"
                  >
                    Laporan Siap
                  </span>
                </td>
                <td class="py-2.5 px-3 text-center">
                  <template v-if="report.status === 'ready'">
                    <span class="font-bold text-emerald-400">{{ report.estimatedPotentialMin }}–{{ report.estimatedPotentialMax }}</span>
                    <span class="ml-1.5 text-[10px] text-sky-300">({{ report.fitScore }}%)</span>
                  </template>
                  <span v-else class="text-slate-500 italic">Menunggu Laporan...</span>
                </td>
                <td class="py-2.5 px-3 text-slate-300">
                  {{ report.status === 'ready' ? report.trendLabel : '-' }}
                </td>
                <td class="py-2.5 px-3 text-right">
                  <div class="inline-flex items-center gap-1">
                    <button
                      v-if="report.status === 'ready'"
                      @click="selectedScoutReportPlayerId = player.id"
                      class="px-2 py-1 rounded bg-sky-600 hover:bg-sky-500 text-white text-[10px] font-bold cursor-pointer"
                    >
                      Lihat Laporan
                    </button>
                    <button
                      @click="store.startPlayerScoutWatch(player.id); showToast(`Memperbarui pantauan ${player.name}...`)"
                      class="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-semibold cursor-pointer"
                    >
                      Perbarui
                    </button>
                    <button
                      v-if="player.clubId !== store.manager.clubId"
                      @click="negPlayer = player"
                      :disabled="!squadCap.allowed || player.contractStatus === 'on_loan'"
                      class="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-[10px] font-bold cursor-pointer"
                    >
                      Ajukan Tawaran
                    </button>
                    <button
                      @click="store.cancelPlayerScoutWatch(player.id)"
                      class="p-1.5 rounded bg-rose-950/60 hover:bg-rose-900 text-rose-300 cursor-pointer"
                      title="Hapus dari Daftar Pantauan"
                    >
                      <Trash2 class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>

    <TransferNegotiationModal v-if="negPlayer" :player="negPlayer" @close="negPlayer = null" />

    <!-- SCOUT REPORT MODAL -->
    <div v-if="activeScoutModalRow" class="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="w-full max-w-lg bg-[#101827] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
        <div class="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div>
            <div class="text-sm font-bold text-white">Laporan Head Scout: {{ activeScoutModalRow.player.name }}</div>
            <div class="text-[11px] text-slate-400">
              {{ activeScoutModalRow.report.scoutName }} (Rating {{ activeScoutModalRow.report.scoutRating }}) • {{ activeScoutModalRow.report.completedDate }}
            </div>
          </div>
          <button @click="selectedScoutReportPlayerId = null" class="p-1 rounded hover:bg-slate-800 text-slate-400 cursor-pointer">
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="p-5 space-y-3 text-xs">
          <div class="grid grid-cols-3 gap-2.5 text-center">
            <div class="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
              <div class="text-[10px] text-slate-400">Estimasi Potensi</div>
              <div class="font-bold text-emerald-400">
                {{ activeScoutModalRow.report.estimatedPotentialMin }}–{{ activeScoutModalRow.report.estimatedPotentialMax }}
              </div>
            </div>
            <div class="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
              <div class="text-[10px] text-slate-400">Kecocokan Sistem</div>
              <div class="font-bold text-sky-400">{{ activeScoutModalRow.report.fitScore }}%</div>
            </div>
            <div class="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
              <div class="text-[10px] text-slate-400">Tren</div>
              <div class="font-bold text-amber-300 truncate">{{ activeScoutModalRow.report.trendLabel }}</div>
            </div>
          </div>

          <div class="p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/30 space-y-1">
            <div class="font-bold text-emerald-400 uppercase text-[10px]">Kelebihan Utama</div>
            <div v-for="pr in activeScoutModalRow.report.pros" :key="pr" class="text-slate-200">• {{ pr }}</div>
          </div>

          <div class="p-3 rounded-lg bg-rose-950/20 border border-rose-500/30 space-y-1">
            <div class="font-bold text-rose-400 uppercase text-[10px]">Kekurangan</div>
            <div v-for="cn in activeScoutModalRow.report.cons" :key="cn" class="text-slate-200">• {{ cn }}</div>
          </div>

          <div class="p-3 rounded-lg bg-slate-900 border border-slate-800 text-slate-200">
            <strong class="text-sky-400">Rekomendasi:</strong> {{ activeScoutModalRow.report.recommendation }}
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <button
              @click="selectedScoutReportPlayerId = null"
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
