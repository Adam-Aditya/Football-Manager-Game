<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useGameStore } from '../stores/gameStore'
import type { Club, LeagueTier, NationalTeam } from '../types/game'
import { formatCompetitionStatusLabel, formatCompactCurrency, formatMoney, getClubStatusBadgeLabel, getLeagueLabel } from '../utils/formatters'
import ClubBadge from './ClubBadge.vue'
import CountryFlag from './CountryFlag.vue'
import {
  Briefcase,
  Clock,
  CheckCircle2,
  X,
  ShieldAlert,
  Play,
  Search,
  Lock,
  HelpCircle,
} from 'lucide-vue-next'

const emit = defineEmits<{
  (e: 'hired'): void
  (e: 'viewClub', clubId: string): void
  (e: 'viewNation', nationalTeamId: string): void
  (e: 'openInbox'): void
}>()

const store = useGameStore()

const filterTab = ref<'all' | 'club' | 'national'>('all')
const countryFilter = ref<string>('all')
const leagueFilter = ref<string>('all')
const statusFilter = ref<'all' | 'Profesional' | 'Semi-Profesional' | 'Development'>('all')
const searchQuery = ref('')
const applyingTarget = ref<{ type: 'club'; club: Club } | { type: 'national'; nation: NationalTeam } | null>(null)
const desiredSalary = ref(35_000_000)
const infoBanner = ref<string | null>(null)
const budgetModalClub = ref<Club | null>(null)

watch(countryFilter, () => {
  leagueFilter.value = 'all'
})

watch(filterTab, (tab) => {
  if (tab === 'national') {
    leagueFilter.value = 'all'
    statusFilter.value = 'all'
  }
})

const licenseOrder: Record<'C' | 'B' | 'A' | 'Pro', number> = { C: 1, B: 2, A: 3, Pro: 4 }

function getClubCountry(club: Club): { code: string; label: string } {
  if (club.league.startsWith('en_')) return { code: 'England', label: 'Inggris' }
  if (club.league.startsWith('es_')) return { code: 'Spain', label: 'Spanyol' }
  if (club.league.startsWith('it_')) return { code: 'Italy', label: 'Italia' }
  if (club.league.startsWith('de_')) return { code: 'Germany', label: 'Jerman' }
  if (club.league.startsWith('fr_')) return { code: 'France', label: 'Prancis' }
  if (club.league.startsWith('nl_')) return { code: 'Netherlands', label: 'Belanda' }
  if (club.league.startsWith('jp_')) return { code: 'Japan', label: 'Jepang' }
  if (club.league.startsWith('kr_')) return { code: 'South Korea', label: 'Korea Selatan' }
  if (club.league.startsWith('sa_')) return { code: 'Saudi Arabia', label: 'Arab Saudi' }
  if (club.league.startsWith('ma_')) return { code: 'Morocco', label: 'Maroko' }
  if (club.league.startsWith('br_')) return { code: 'Brazil', label: 'Brasil' }
  if (club.league.startsWith('ar_')) return { code: 'Argentina', label: 'Argentina' }
  return { code: 'Indonesia', label: 'Indonesia' }
}

function getCompetitionStatusBadge(club: Club): 'Profesional' | 'Semi-Profesional' | 'Development' {
  const status = formatCompetitionStatusLabel(getClubStatusBadgeLabel(club))
  if (status === 'Development') return 'Development'
  return status === 'Profesional' ? 'Profesional' : 'Semi-Profesional'
}

function resolveNationalTeamId(row: JobRow): string | null {
  if (row.nation) return row.nation.id
  const codeLower = row.countryCode.toLowerCase()
  const labelLower = row.countryLabel.toLowerCase()
  const match = store.nationalTeams.find(
    (n) => n.nationality.toLowerCase() === codeLower || n.name.toLowerCase() === labelLower
  )
  return match?.id ?? null
}

const openClubVacancies = computed(() =>
  store.allManageableClubs.filter((c) => !c.managerName && c.id !== store.manager.clubId)
)

const openNationalVacancies = computed(() =>
  store.nationalTeams.filter((n) => !n.managerName && n.id !== store.manager.nationalTeamId)
)

interface JobRow {
  key: string
  type: 'club' | 'national'
  club?: Club
  nation?: NationalTeam
  name: string
  countryCode: string
  countryLabel: string
  league?: LeagueTier
  vacancyReason?: string
  categoryLabel: string
  statusBadge: 'Profesional' | 'Semi-Profesional' | 'Development' | 'Internasional'
  minLicense: 'C' | 'B' | 'A' | 'Pro'
  licenseMet: boolean
  minRep: number
  reputation: number
}

const allJobRows = computed<JobRow[]>(() => {
  const rows: JobRow[] = []

  if (filterTab.value === 'all' || filterTab.value === 'club') {
    for (const c of openClubVacancies.value) {
      const req = store.getClubLicenseRequirement(c)
      const country = getClubCountry(c)
      rows.push({
        key: `c_${c.id}`,
        type: 'club',
        club: c,
        name: c.name,
        countryCode: country.code,
        countryLabel: country.label,
        league: c.league,
        vacancyReason: c.vacancyReason ?? 'Kontrak Berakhir',
        categoryLabel: getLeagueLabel(c.league),
        statusBadge: getCompetitionStatusBadge(c),
        minLicense: req.minLicense,
        licenseMet: licenseOrder[store.manager.coachingLicense] >= licenseOrder[req.minLicense],
        minRep: req.minRep,
        reputation: c.reputation,
      })
    }
  }

  if (filterTab.value === 'all' || filterTab.value === 'national') {
    for (const nt of openNationalVacancies.value) {
      const req = store.getNationalLicenseRequirement(nt)
      rows.push({
        key: `n_${nt.id}`,
        type: 'national',
        nation: nt,
        name: nt.name,
        countryCode: nt.nationality,
        countryLabel: nt.name,
        vacancyReason: nt.vacancyReason ?? 'Kontrak Berakhir',
        categoryLabel: `Tim Nasional (${nt.confederation})`,
        statusBadge: 'Internasional',
        minLicense: req.minLicense,
        licenseMet: licenseOrder[store.manager.coachingLicense] >= licenseOrder[req.minLicense],
        minRep: req.minRep,
        reputation: nt.reputation,
      })
    }
  }

  return rows
})

const availableCountries = computed(() => {
  const seen = new Map<string, string>()
  for (const row of allJobRows.value) {
    if (!seen.has(row.countryCode)) {
      seen.set(row.countryCode, row.countryLabel)
    }
  }
  return Array.from(seen.entries())
    .map(([code, label]) => ({ code, label }))
    .sort((a, b) => a.label.localeCompare(b.label))
})

const availableLeagues = computed(() => {
  const seen = new Map<LeagueTier, string>()
  for (const row of allJobRows.value) {
    if (row.type !== 'club' || !row.league) continue
    if (countryFilter.value !== 'all' && row.countryCode !== countryFilter.value) continue
    if (!seen.has(row.league)) {
      seen.set(row.league, getLeagueLabel(row.league))
    }
  }
  return Array.from(seen.entries()).map(([id, label]) => ({ id, label }))
})

const jobRows = computed<JobRow[]>(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return allJobRows.value.filter((row) => {
    if (countryFilter.value !== 'all' && row.countryCode !== countryFilter.value) return false
    if (leagueFilter.value !== 'all' && row.league !== leagueFilter.value) return false
    if (statusFilter.value !== 'all' && row.statusBadge !== statusFilter.value) return false
    if (q) {
      const hay = `${row.name} ${row.categoryLabel} ${row.countryLabel}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
})

function getAppStatus(row: JobRow): 'Tersedia' | 'Menunggu Tanggapan' | 'Diterima' | 'Ditolak' {
  const app = store.pendingApplications.find((a) =>
    row.type === 'club'
      ? a.targetType === 'club' && a.clubId === row.club?.id
      : a.targetType === 'national' && a.nationalTeamId === row.nation?.id
  )
  if (!app) return 'Tersedia'
  if (app.status === 'pending') return 'Menunggu Tanggapan'
  if (app.status === 'accepted') return 'Diterima'
  return 'Ditolak'
}

function isBudgetRevealed(clubId: string): boolean {
  return store.revealedJobBudgetClubIds.includes(clubId)
}

function handleAskBudget(club: Club) {
  store.askClubBudget(club.id)
  budgetModalClub.value = club
}

function openApply(row: JobRow) {
  if (row.type === 'club' && row.club) {
    applyingTarget.value = { type: 'club', club: row.club }
    const suggested = Math.round((row.club.wageBudgetWeeklyIdr * 0.12) / 5_000_000) * 5_000_000
    desiredSalary.value = Math.max(25_000_000, Math.min(500_000_000, suggested))
  } else if (row.type === 'national' && row.nation) {
    applyingTarget.value = { type: 'national', nation: row.nation }
    desiredSalary.value = 120_000_000
  }
}

function submitApplication() {
  if (!applyingTarget.value) return
  if (applyingTarget.value.type === 'club') {
    const res = store.submitJobApplication(applyingTarget.value.club.id, desiredSalary.value)
    infoBanner.value = res.message
  } else {
    const res = store.submitNationalJobApplication(applyingTarget.value.nation.id, desiredSalary.value)
    infoBanner.value = res.message
  }
  applyingTarget.value = null
  setTimeout(() => (infoBanner.value = null), 5000)
}

function advanceTimeForReply() {
  if (store.isPreSeason) store.advanceDay()
  else store.advanceWeek()
}
</script>

<template>
  <div class="space-y-4">
    <!-- Header -->
    <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
          <Briefcase class="w-5 h-5" />
        </div>
        <div>
          <h2 class="text-sm font-bold text-white">Job Center — Lowongan Klub & Tim Nasional</h2>
          <p class="text-xs text-slate-400">
            Lisensi Aktif: <strong class="text-white">AFC {{ store.manager.coachingLicense }}</strong> • Reputasi: <strong class="text-emerald-400">{{ Math.round(store.manager.reputation) }}</strong>
          </p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          @click="advanceTimeForReply"
          class="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Play class="w-3.5 h-3.5 fill-current" />
          {{ store.isPreSeason ? 'Lanjutkan (1 Hari)' : 'Lanjutkan (1 Pekan)' }}
        </button>
        <button
          @click="emit('openInbox')"
          class="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer"
        >
          Kotak Masuk ({{ store.unreadInboxCount }} Baru)
        </button>
      </div>
    </div>

    <div v-if="infoBanner" class="px-4 py-2.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs font-medium">
      {{ infoBanner }}
    </div>

    <!-- Filter Tabs & Quick Filters -->
    <div class="bg-[#111927] border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-1.5 bg-slate-900/80 p-1 rounded-lg border border-slate-800">
        <button
          v-for="ft in ([{ id: 'all', l: 'Semua' }, { id: 'club', l: 'Klub' }, { id: 'national', l: 'Internasional (Timnas)' }] as const)"
          :key="ft.id"
          @click="filterTab = ft.id"
          :class="[
            'px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer',
            filterTab === ft.id ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200',
          ]"
        >
          {{ ft.l }}
        </button>
      </div>

      <div class="flex flex-wrap items-center gap-2 text-xs">
        <select
          v-model="countryFilter"
          class="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-emerald-500"
        >
          <option value="all">Semua Negara ({{ availableCountries.length }})</option>
          <option v-for="c in availableCountries" :key="c.code" :value="c.code">{{ c.label }}</option>
        </select>

        <select
          v-if="filterTab !== 'national'"
          v-model="leagueFilter"
          class="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-emerald-500 max-w-[220px]"
        >
          <option value="all">Semua Liga</option>
          <option v-for="lg in availableLeagues" :key="lg.id" :value="lg.id">{{ lg.label }}</option>
        </select>

        <select
          v-if="filterTab !== 'national'"
          v-model="statusFilter"
          class="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-emerald-500"
        >
          <option value="all">Semua Status</option>
          <option value="Profesional">Profesional</option>
          <option value="Semi-Profesional">Semi-Profesional</option>
          <option value="Development">Development</option>
        </select>

        <div class="relative">
          <Search class="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari klub / timnas..."
            class="pl-8 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 text-xs w-44 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <span class="px-2.5 py-1 rounded-lg bg-slate-800/80 text-slate-300 text-[11px] font-semibold">
          {{ jobRows.length }} Lowongan
        </span>
      </div>
    </div>

    <!-- Vertical Table Layout -->
    <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
      <div class="overflow-x-auto">
        <table class="w-full text-xs text-left">
          <thead class="bg-slate-900/70 text-[11px] text-slate-400 border-b border-slate-800">
            <tr>
              <th class="py-3 px-4 font-medium">Klub / Timnas</th>
              <th class="py-3 px-3 font-medium">Negara</th>
              <th class="py-3 px-3 font-medium">Kompetisi & Status</th>
              <th class="py-3 px-3 font-medium">Syarat Lisensi</th>
              <th class="py-3 px-3 text-center font-medium">Reputasi</th>
              <th class="py-3 px-3 font-medium">Anggaran Transfer</th>
              <th class="py-3 px-3 font-medium">Status Lamaran</th>
              <th class="py-3 px-4 text-right font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/70">
            <tr v-if="jobRows.length === 0">
              <td colspan="8" class="py-8 text-center text-slate-400">
                Tidak ada lowongan yang sesuai dengan filter saat ini.
              </td>
            </tr>
            <tr v-for="row in jobRows" :key="row.key" class="hover:bg-slate-800/35 transition">
              <td class="py-3 px-4">
                <button
                  v-if="row.type === 'club' && row.club"
                  @click="emit('viewClub', row.club.id)"
                  class="flex items-center gap-2.5 text-left hover:text-emerald-400 cursor-pointer"
                >
                  <ClubBadge :club="row.club" size="sm" />
                  <div>
                    <div class="font-bold text-white hover:text-emerald-400">{{ row.name }}</div>
                    <div class="text-[10px] text-amber-400/90 font-semibold">Lowong • {{ row.vacancyReason }}</div>
                  </div>
                </button>
                <button
                  v-else-if="row.nation"
                  @click="emit('viewNation', row.nation.id)"
                  class="flex items-center gap-2.5 text-left hover:text-emerald-400 cursor-pointer group"
                >
                  <CountryFlag :country="row.nation.nationality" size="md" />
                  <div>
                    <div class="font-bold text-white group-hover:text-emerald-400 group-hover:underline">{{ row.name }}</div>
                    <div class="text-[10px] text-amber-400/90 font-semibold">Lowong • {{ row.vacancyReason }}</div>
                  </div>
                </button>
              </td>

              <td class="py-3 px-3">
                <button
                  v-if="resolveNationalTeamId(row)"
                  @click="emit('viewNation', resolveNationalTeamId(row)!)"
                  class="inline-flex items-center gap-1.5 text-slate-200 font-medium hover:text-emerald-400 hover:underline cursor-pointer"
                >
                  <CountryFlag :country="row.countryCode" size="sm" />
                  <span>{{ row.countryLabel }}</span>
                </button>
                <div v-else class="inline-flex items-center gap-1.5 text-slate-200 font-medium">
                  <CountryFlag :country="row.countryCode" size="sm" />
                  <span>{{ row.countryLabel }}</span>
                </div>
              </td>

              <td class="py-3 px-3">
                <div class="text-slate-200 font-medium">{{ row.categoryLabel }}</div>
                <span
                  :class="[
                    'inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold border',
                    row.statusBadge === 'Profesional'
                      ? 'bg-sky-500/15 text-sky-300 border-sky-500/40'
                      : row.statusBadge === 'Semi-Profesional'
                        ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                        : row.statusBadge === 'Development'
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                          : 'bg-purple-500/15 text-purple-300 border-purple-500/40',
                  ]"
                >
                  {{ row.statusBadge }}
                </span>
              </td>

              <td class="py-3 px-3">
                <span
                  v-if="row.licenseMet"
                  class="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold inline-flex items-center gap-1"
                >
                  <CheckCircle2 class="w-3 h-3" /> Memenuhi (AFC {{ row.minLicense }})
                </span>
                <span
                  v-else
                  class="px-2 py-0.5 rounded bg-rose-500/15 border border-rose-500/40 text-rose-300 text-[10px] font-bold inline-flex items-center gap-1"
                >
                  <ShieldAlert class="w-3 h-3" /> Min. Lisensi {{ row.minLicense }}
                </span>
              </td>

              <td class="py-3 px-3 text-center font-bold text-slate-200">
                {{ row.reputation }} <span class="text-[10px] text-slate-500">(Min {{ row.minRep }})</span>
              </td>

              <td class="py-3 px-3">
                <template v-if="row.type === 'club' && row.club">
                  <div v-if="isBudgetRevealed(row.club.id)" class="text-[11px]">
                    <div class="font-bold text-emerald-400">{{ formatCompactCurrency(row.club.budgetIdr, store.currency) }}</div>
                    <div class="text-slate-400">Gaji: {{ formatCompactCurrency(row.club.wageBudgetWeeklyIdr, store.currency) }}/mgg</div>
                  </div>
                  <span v-else class="text-slate-500 italic inline-flex items-center gap-1">
                    <Lock class="w-3 h-3" /> Belum diketahui
                  </span>
                </template>
                <span v-else class="text-[11px] text-sky-300 truncate block max-w-[160px]" :title="row.nation?.target">
                  {{ row.nation?.target }}
                </span>
              </td>

              <td class="py-3 px-3">
                <span
                  :class="[
                    'px-2 py-0.5 rounded text-[10px] font-bold inline-flex items-center gap-1',
                    getAppStatus(row) === 'Menunggu Tanggapan'
                      ? 'bg-amber-500/20 text-amber-300'
                      : getAppStatus(row) === 'Diterima'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : getAppStatus(row) === 'Ditolak'
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-slate-800 text-slate-300',
                  ]"
                >
                  <Clock v-if="getAppStatus(row) === 'Menunggu Tanggapan'" class="w-3 h-3" />
                  {{ getAppStatus(row) }}
                </span>
              </td>

              <td class="py-3 px-4 text-right">
                <div class="inline-flex items-center gap-1.5">
                  <button
                    v-if="row.type === 'club' && row.club && !isBudgetRevealed(row.club.id)"
                    @click="handleAskBudget(row.club)"
                    class="px-2.5 py-1 rounded-full border border-sky-500/40 bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <HelpCircle class="w-3 h-3" /> Tanya Anggaran
                  </button>
                  <button
                    v-else-if="row.type === 'club' && row.club"
                    disabled
                    class="px-2.5 py-1 rounded-full border border-slate-700 bg-slate-800/70 text-slate-400 text-[11px] font-semibold inline-flex items-center gap-1 cursor-not-allowed"
                  >
                    Sudah Ditanyakan
                  </button>
                  <button
                    @click="openApply(row)"
                    :disabled="getAppStatus(row) === 'Menunggu Tanggapan' || getAppStatus(row) === 'Diterima'"
                    class="px-3 py-1 rounded-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-[11px] font-bold cursor-pointer disabled:cursor-not-allowed"
                  >
                    Lamar
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Budget Revealed Modal -->
    <div v-if="budgetModalClub" class="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="w-full max-w-md bg-[#101827] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
        <div class="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div class="text-sm font-bold text-white">Jawaban Manajemen {{ budgetModalClub.name }}</div>
          <button @click="budgetModalClub = null" class="p-1 rounded hover:bg-slate-800 text-slate-400 cursor-pointer">
            <X class="w-4 h-4" />
          </button>
        </div>
        <div class="p-5 space-y-4 text-xs">
          <p class="text-slate-300">
            Manajemen {{ budgetModalClub.name }} bersedia membuka estimasi anggaran musim {{ store.seasonLabel }} kepada kandidat manajer:
          </p>
          <div class="grid grid-cols-2 gap-3">
            <div class="p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div class="text-slate-400 text-[10px]">Anggaran Transfer</div>
              <div class="text-base font-bold text-emerald-400 mt-0.5">{{ formatCompactCurrency(budgetModalClub.budgetIdr, store.currency) }}</div>
            </div>
            <div class="p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div class="text-slate-400 text-[10px]">Anggaran Gaji Mingguan</div>
              <div class="text-base font-bold text-amber-400 mt-0.5">{{ formatCompactCurrency(budgetModalClub.wageBudgetWeeklyIdr, store.currency) }}</div>
            </div>
          </div>
          <button @click="budgetModalClub = null" class="w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold cursor-pointer">
            Tutup
          </button>
        </div>
      </div>
    </div>

    <!-- Apply & Salary Proposal Modal -->
    <div v-if="applyingTarget" class="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="w-full max-w-md bg-[#101827] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
        <div class="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div class="text-sm font-bold text-white">
            Ajukan Lamaran: {{ applyingTarget.type === 'club' ? applyingTarget.club.name : applyingTarget.nation.name }}
          </div>
          <button @click="applyingTarget = null" class="p-1 rounded hover:bg-slate-800 text-slate-400 cursor-pointer">
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="p-5 space-y-4 text-xs">
          <p class="text-slate-300">
            Lamaran akan ditinjau dan balasan resmi dikirim ke <strong>Kotak Masuk</strong> dalam ~2 hari in-game.
          </p>
          <div v-if="applyingTarget.type === 'club'" class="flex items-center justify-between p-2.5 rounded-lg bg-slate-900 border border-slate-800">
            <template v-if="isBudgetRevealed(applyingTarget.club.id)">
              <span class="text-slate-400">Anggaran Transfer: <strong class="text-emerald-400">{{ formatCompactCurrency(applyingTarget.club.budgetIdr, store.currency) }}</strong></span>
              <span class="text-slate-400">Gaji Mgg: <strong class="text-amber-400">{{ formatCompactCurrency(applyingTarget.club.wageBudgetWeeklyIdr, store.currency) }}</strong></span>
            </template>
            <template v-else>
              <span class="text-slate-400 italic inline-flex items-center gap-1">
                <Lock class="w-3 h-3" /> Anggaran Transfer / Gaji belum diketahui
              </span>
              <button @click="handleAskBudget(applyingTarget.club)" class="text-sky-400 font-bold hover:underline cursor-pointer">
                Tanya Anggaran
              </button>
            </template>
          </div>
          <div>
            <label class="block text-slate-400 mb-1">Permintaan Gaji Bulanan (IDR)</label>
            <input
              v-model.number="desiredSalary"
              type="number"
              step="5000000"
              class="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white"
            />
            <div class="text-[11px] text-slate-400 mt-1">
              {{ formatMoney(desiredSalary, store.currency) }} / bulan
            </div>
          </div>

          <button
            @click="submitApplication"
            class="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
          >
            Kirim Lamaran Sekarang
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
