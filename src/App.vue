<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import CareerSetupModal from './components/CareerSetupModal.vue'
import ClubBadge from './components/ClubBadge.vue'
import CountryFlag from './components/CountryFlag.vue'
import ClubProfileView from './components/ClubProfileView.vue'
import NationalTeamProfileView from './components/NationalTeamProfileView.vue'
import CompetitionsView from './components/CompetitionsView.vue'
import DashboardView from './components/DashboardView.vue'
import EndOfSeasonModal from './components/EndOfSeasonModal.vue'
import JobCenterView from './components/JobCenterView.vue'
import LiveMatchModal from './components/LiveMatchModal.vue'
import MatchDayModal from './components/MatchDayModal.vue'
import NationalTeamView from './components/NationalTeamView.vue'
import PlayerDetailView from './components/PlayerDetailView.vue'
import PlayerPoolView from './components/PlayerPoolView.vue'
import PresidentEconomyView from './components/PresidentEconomyView.vue'
import TeamView from './components/TeamView.vue'
import TransferMarketView from './components/TransferMarketView.vue'
import TransferNegotiationModal from './components/TransferNegotiationModal.vue'
import { useGameStore } from './stores/gameStore'
import type { CompetitionType } from './types/game'
import { formatClubStatus, formatMoney, getLeagueLabel } from './utils/formatters'
import {
  LayoutDashboard,
  Users,
  Trophy,
  Crown,
  Save,
  RotateCcw,
  Coins,
  Calendar,
  Briefcase,
} from 'lucide-vue-next'

const store = useGameStore()

type NavTab = 'dashboard' | 'player_pool' | 'squad' | 'competitions' | 'transfers' | 'president' | 'jobs' | 'national'

const activeTab = ref<NavTab>('dashboard')
const viewedClubId = ref<string | null>(null)
const viewedPlayerId = ref<string | null>(null)
const initialCompTarget = ref<CompetitionType | null>(null)
type ClubProfileBackState =
  | { kind: 'tab'; tab: NavTab }
  | { kind: 'player'; playerId: string }
  | { kind: 'club'; clubId: string }
const clubProfileBackStack = ref<ClubProfileBackState[]>([])
const clubProfileOriginTab = ref<NavTab>('dashboard')
const showMatchModal = ref(false)
const showLiveMatchModal = ref(false)
const saveToast = ref(false)
const playerNegotiationId = ref<string | null>(null)
const playerNegotiationFee = ref(0)

onMounted(() => {
  store.loadGame()
})

watch(
  () => [store.initialized, store.manager.careerMode],
  ([init, mode]) => {
    if (!init) return
    if (mode === 'manager_unemployed' && !store.manager.clubId) {
      activeTab.value = 'jobs'
    } else if (mode === 'manager_international') {
      activeTab.value = 'dashboard'
    } else if (activeTab.value === 'jobs' || activeTab.value === 'national') {
      activeTab.value = 'dashboard'
    }
  },
  { immediate: true }
)

const navItems = computed(() => {
  const items: { id: NavTab; label: string; icon: typeof LayoutDashboard }[] = []

  items.push({ id: 'dashboard', label: 'Beranda & Inbox', icon: LayoutDashboard })
  if (store.manager.careerMode === 'manager_international') {
    items.push({ id: 'player_pool', label: 'Pool Pemain', icon: Users })
  }
  if (store.userClub) {
    items.push({ id: 'squad', label: 'Tim', icon: Users })
  }
  items.push({ id: 'competitions', label: 'Kompetisi', icon: Trophy })
  if (store.userClub) {
    items.push({ id: 'transfers', label: 'Pemain', icon: Users })
    items.push({ id: 'president', label: 'Presiden & Aset', icon: Crown })
  }
  items.push({ id: 'jobs', label: 'Job Center', icon: Briefcase })
  return items
})

function selectTab(tab: NavTab) {
  clubProfileBackStack.value = []
  activeTab.value = tab
  viewedClubId.value = null
  viewedPlayerId.value = null
  viewedNationId.value = null
  initialCompTarget.value = null
}

function openStandingsForClub(comp: CompetitionType) {
  viewedClubId.value = null
  viewedPlayerId.value = null
  initialCompTarget.value = comp
  activeTab.value = 'competitions'
}

function openClubProfile(clubId: string) {
  if (clubId === store.manager.clubId) {
    selectTab('squad')
  } else {
    if (viewedPlayerId.value) {
      clubProfileBackStack.value.push({ kind: 'player', playerId: viewedPlayerId.value })
    } else if (viewedClubId.value) {
      clubProfileBackStack.value.push({ kind: 'club', clubId: viewedClubId.value })
    } else {
      clubProfileBackStack.value.push({ kind: 'tab', tab: activeTab.value })
    }
    clubProfileOriginTab.value = activeTab.value
    viewedPlayerId.value = null
    viewedNationId.value = null
    viewedClubId.value = clubId
  }
}

const viewedNationId = ref<string | null>(null)

function openNationProfile(nationalTeamId: string) {
  viewedPlayerId.value = null
  viewedClubId.value = null
  viewedNationId.value = nationalTeamId
}

function backFromNationProfile() {
  viewedNationId.value = null
}

function backFromClubProfile() {
  const previous = clubProfileBackStack.value.pop()
  viewedClubId.value = null
  viewedPlayerId.value = null
  if (!previous) {
    activeTab.value = clubProfileOriginTab.value
    if (!clubProfileOriginTab.value) activeTab.value = 'dashboard'
    return
  }
  if (previous.kind === 'tab') {
    activeTab.value = previous.tab
  } else if (previous.kind === 'player') {
    viewedPlayerId.value = previous.playerId
  } else {
    viewedClubId.value = previous.clubId
  }
}

function openPlayerProfile(playerId: string) {
  viewedPlayerId.value = playerId
}

function handleAdvanceFromPlayer() {
  viewedPlayerId.value = null
  viewedClubId.value = null
  activeTab.value = 'dashboard'
}

function handleCloseMatchModal() {
  showMatchModal.value = false
  if (store.pendingAdvanceDayAfterMatchModal) {
    store.pendingAdvanceDayAfterMatchModal = false
    store.advanceDay()
  }
}

function handleSave() {
  if (store.saveGame()) {
    saveToast.value = true
    setTimeout(() => (saveToast.value = false), 2000)
  }
}

function handleReset() {
  if (confirm('Yakin ingin mereset karir dan kembali ke pemilihan klub?')) {
    viewedClubId.value = null
    store.resetSavedGame()
  }
}
</script>

<template>
  <CareerSetupModal v-if="!store.initialized" />

  <div v-else class="h-screen w-screen bg-[#0b0f17] text-slate-100 flex overflow-hidden">
    <!-- Left Sidebar (FM27 Dark Style) -->
    <aside class="w-56 lg:w-60 bg-[#0e1420] border-r border-slate-800/90 flex flex-col justify-between shrink-0">
      <div>
        <!-- Brand & Club / Role Header -->
        <div class="p-4 border-b border-slate-800/90 flex items-center gap-3">
          <ClubBadge v-if="store.userClub" :club="store.userClub" size="md" />
          <div
            v-else-if="store.userNationalTeam"
            class="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0"
          >
            <CountryFlag :country="store.userNationalTeam.isoCode || store.userNationalTeam.nationality" size="md" />
          </div>
          <div
            v-else
            class="w-9 h-9 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0"
          >
            <Briefcase class="w-4 h-4" />
          </div>

          <div class="min-w-0">
            <div class="text-xs font-bold text-white truncate">
              {{ store.userClub?.name ?? store.userNationalTeam?.name ?? 'Pelatih Bebas' }}
            </div>
            <div class="flex items-center gap-1.5 mt-0.5">
              <span class="text-[10px] text-emerald-400 font-semibold truncate">
                {{
                  store.userClub
                    ? getLeagueLabel(store.userClub.league)
                    : store.userNationalTeam
                      ? `FIFA #${store.userNationalTeam.fifaRanking}`
                      : 'Unemployed'
                }}
              </span>
              <span
                v-if="store.userClub"
                :class="[
                  'text-[9px] px-1.5 py-0.2 rounded font-bold border shrink-0',
                  store.userClub.clubStatus === 'Profesional'
                    ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                    : 'bg-amber-500/15 text-amber-300 border-amber-500/30',
                ]"
              >
                {{ formatClubStatus(store.userClub.clubStatus) }}
              </span>
            </div>
          </div>
        </div>

        <!-- Navigation -->
        <nav class="p-2.5 space-y-1">
          <button
            v-for="item in navItems"
            :key="item.id"
            @click="selectTab(item.id)"
            :class="[
              'w-full px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center justify-between transition cursor-pointer',
              activeTab === item.id && !viewedClubId && !viewedPlayerId
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 border border-transparent',
            ]"
          >
            <span class="flex items-center gap-2.5">
              <component :is="item.icon" class="w-4 h-4 shrink-0" />
              {{ item.label }}
            </span>
            <span
              v-if="item.id === 'squad'"
              :class="[
                'text-[10px] px-1.5 py-0.5 rounded font-bold',
                store.userSquadCap.status === 'full'
                  ? 'bg-rose-500/20 text-rose-300'
                  : store.userSquadCap.status === 'warning'
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'bg-slate-800 text-slate-300',
              ]"
            >
              {{ store.userSquadCap.count }}/{{ store.userSquadCap.max }}
            </span>
            <span
              v-else-if="item.id === 'president' && store.manager.isClubPresident"
              class="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold"
            >
              PRES
            </span>
          </button>
        </nav>
      </div>

      <!-- Bottom Career Controls -->
      <div class="p-3 border-t border-slate-800/90 space-y-2">
        <div class="px-2 py-1.5 rounded-lg bg-slate-900/70 border border-slate-800 text-[11px]">
          <div class="text-slate-400">{{ store.manager.name }}</div>
          <div class="font-semibold text-amber-400">
            {{ store.manager.isClubPresident ? 'Club President & Manager' : `Saham Klub: ${store.manager.clubOwnershipPct}%` }}
          </div>
        </div>
        <div class="grid grid-cols-2 gap-1.5">
          <button
            @click="handleSave"
            class="py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200 flex items-center justify-center gap-1 cursor-pointer"
          >
            <Save class="w-3.5 h-3.5" /> {{ saveToast ? 'Tersimpan!' : 'Simpan' }}
          </button>
          <button
            @click="handleReset"
            class="py-1.5 px-2 rounded-lg bg-slate-900 hover:bg-rose-950/60 border border-slate-800 text-[11px] font-semibold text-rose-400 flex items-center justify-center gap-1 cursor-pointer"
          >
            <RotateCcw class="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>
    </aside>

    <!-- Main Content Area -->
    <div class="flex-1 flex flex-col min-w-0 overflow-hidden">
      <!-- Top Bar -->
      <header class="h-14 bg-[#0e1420] border-b border-slate-800/90 px-5 flex items-center justify-between gap-4 shrink-0">
        <div class="flex items-center gap-4 text-xs">
          <div class="flex items-center gap-1.5 text-slate-300 font-semibold">
            <Calendar class="w-4 h-4 text-emerald-400" />
            <span>{{ store.currentDate }}</span>
            <span class="text-slate-500">•</span>
            <span class="text-emerald-400">Musim {{ store.seasonLabel }} (Pekan {{ store.currentWeek }})</span>
          </div>
        </div>

        <div class="flex items-center gap-4 text-xs">
          <div class="hidden sm:flex items-center gap-3">
            <template v-if="store.userClub">
              <div class="px-3 py-1 rounded-lg bg-slate-900 border border-slate-800">
                <span class="text-slate-400 mr-1.5">Budget:</span>
                <span class="font-bold text-emerald-400">{{ formatMoney(store.userClub.budgetIdr, store.currency) }}</span>
                <span class="text-slate-600 mx-1.5">|</span>
                <span class="text-slate-400 mr-1">Gaji:</span>
                <span :class="['font-bold', store.userRemainingWageWeeklyIdr >= 0 ? 'text-amber-300' : 'text-rose-400']">
                  {{ formatMoney(store.userRemainingWageWeeklyIdr, store.currency) }}/mgg
                </span>
              </div>
              <div class="px-3 py-1 rounded-lg bg-slate-900 border border-slate-800">
                <span class="text-slate-400 mr-1.5">Saldo Pribadi:</span>
                <span class="font-bold text-amber-400">{{ formatMoney(store.manager.personalBalanceIdr, store.currency) }}</span>
              </div>
            </template>
            <template v-else-if="!store.userNationalTeam">
              <div class="px-3 py-1 rounded-lg bg-amber-950/40 border border-amber-500/40 text-amber-300 font-semibold">
                Tidak Ada Klub (Free Agent Manager)
              </div>
              <div class="px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-200">
                Lisensi: <strong class="text-sky-400">AFC {{ store.manager.coachingLicense }}</strong> • Rep: <strong class="text-emerald-400">{{ Math.round(store.manager.reputation) }}</strong>
              </div>
            </template>
          </div>

          <button
            @click="store.toggleCurrency()"
            class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1 cursor-pointer"
            title="Ganti Mata Uang (IDR / EUR)"
          >
            <Coins class="w-3.5 h-3.5 text-amber-400" />
            {{ store.currency }}
          </button>
        </div>
      </header>

      <!-- Scrollable Content -->
      <main class="flex-1 overflow-y-auto p-4 lg:p-5">
        <PlayerDetailView
          v-if="viewedPlayerId"
          :playerId="viewedPlayerId"
          @back="viewedPlayerId = null"
          @viewClub="openClubProfile"
          @advance="handleAdvanceFromPlayer"
        />
        <ClubProfileView
          v-else-if="viewedClubId"
          :clubId="viewedClubId"
          @back="backFromClubProfile"
          @viewPlayer="openPlayerProfile"
          @viewClub="openClubProfile"
        />
        <NationalTeamProfileView
          v-else-if="viewedNationId"
          :nationalTeamId="viewedNationId"
          @back="backFromNationProfile"
          @viewPlayer="openPlayerProfile"
          @viewClub="openClubProfile"
        />
        <DashboardView
          v-else-if="activeTab === 'dashboard'"
          @openMatchResult="showMatchModal = true"
          @openLiveMatch="showLiveMatchModal = true"
          @navigate="(tab) => selectTab(tab as NavTab)"
          @openStandings="openStandingsForClub"
          @viewClub="openClubProfile"
          @viewPlayer="openPlayerProfile"
          @openPlayerNegotiation="(playerId, fee) => { playerNegotiationId = playerId; playerNegotiationFee = fee }"
        />
        <TeamView
          v-else-if="activeTab === 'squad'"
          @back="selectTab('dashboard')"
          @viewPlayer="openPlayerProfile"
          @viewClub="openClubProfile"
          @advance="selectTab('dashboard')"
        />
        <PresidentEconomyView v-else-if="activeTab === 'president'" />
        <JobCenterView
          v-else-if="activeTab === 'jobs'"
          @hired="selectTab('dashboard')"
          @viewClub="openClubProfile"
          @viewNation="openNationProfile"
          @openInbox="selectTab('dashboard')"
        />
        <NationalTeamView
          v-else-if="activeTab === 'national'"
          @viewPlayer="openPlayerProfile"
        />
        <PlayerPoolView
          v-else-if="activeTab === 'player_pool'"
          @viewPlayer="openPlayerProfile"
        />
        <CompetitionsView
          v-if="activeTab === 'competitions'"
          v-show="!viewedPlayerId && !viewedClubId && !viewedNationId"
          :initialCompetition="initialCompTarget"
          @viewClub="openClubProfile"
          @viewPlayer="openPlayerProfile"
          @viewNation="openNationProfile"
        />
        <TransferMarketView
          v-if="activeTab === 'transfers'"
          v-show="!viewedPlayerId && !viewedClubId && !viewedNationId"
          @viewClub="openClubProfile"
          @viewPlayer="openPlayerProfile"
        />
      </main>
    </div>

    <LiveMatchModal
      v-if="showLiveMatchModal && store.userNextFixture"
      :fixture="store.userNextFixture"
      @close="showLiveMatchModal = false"
    />
    <MatchDayModal v-if="showMatchModal" @close="handleCloseMatchModal" />
    <EndOfSeasonModal v-if="store.showEndOfSeasonModal" @close="store.showEndOfSeasonModal = false" />
    <TransferNegotiationModal
      v-if="playerNegotiationId"
      :player="store.players.find((p) => p.id === playerNegotiationId)!"
      stage="player"
      :transferFeeIdr="playerNegotiationFee"
      @close="playerNegotiationId = null"
    />
  </div>
</template>
