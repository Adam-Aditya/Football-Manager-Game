<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Club, LeagueTier } from '../types/game'
import { formatClubStatus, getLeagueLabel } from '../utils/formatters'
import { isDevelopmentLeague } from '../utils/leagueRegulations'
import ClubBadge from './ClubBadge.vue'
import CountryFlag from './CountryFlag.vue'
import { ChevronLeft, Shuffle, Check, Trophy, Globe2 } from 'lucide-vue-next'

const props = defineProps<{
  clubs: Club[]
  initialClubId?: string | null
  careerMode: 'manager_club' | 'president'
  stepOffset?: number
  totalSteps?: number
}>()

const emit = defineEmits<{
  (e: 'backToMode'): void
  (e: 'confirm', clubId: string): void
}>()

type WizardStep = 1 | 2 | 3 | 4

interface ContinentMeta {
  id: string
  name: string
  symbol: string
  subtitle: string
}

interface CountryMeta {
  id: string
  continentId: string
  name: string
  flagCountry: string
}

const CONTINENT_META: Record<string, ContinentMeta> = {
  asia: { id: 'asia', name: 'Asia', symbol: '🌏', subtitle: 'AFC' },
  europe: { id: 'europe', name: 'Eropa', symbol: '🌍', subtitle: 'UEFA' },
  south_america: { id: 'south_america', name: 'Amerika Selatan', symbol: '🌎', subtitle: 'CONMEBOL' },
  africa: { id: 'africa', name: 'Afrika', symbol: '🌍', subtitle: 'CAF' },
}

const COUNTRY_META: Record<string, CountryMeta> = {
  indonesia: { id: 'indonesia', continentId: 'asia', name: 'Indonesia', flagCountry: 'Indonesia' },
  japan: { id: 'japan', continentId: 'asia', name: 'Jepang', flagCountry: 'Japan' },
  south_korea: { id: 'south_korea', continentId: 'asia', name: 'Korea Selatan', flagCountry: 'South Korea' },
  england: { id: 'england', continentId: 'europe', name: 'Inggris', flagCountry: 'England' },
  spain: { id: 'spain', continentId: 'europe', name: 'Spanyol', flagCountry: 'Spain' },
  italy: { id: 'italy', continentId: 'europe', name: 'Italia', flagCountry: 'Italy' },
  germany: { id: 'germany', continentId: 'europe', name: 'Jerman', flagCountry: 'Germany' },
  france: { id: 'france', continentId: 'europe', name: 'Prancis', flagCountry: 'France' },
  netherlands: { id: 'netherlands', continentId: 'europe', name: 'Belanda', flagCountry: 'Netherlands' },
  brazil: { id: 'brazil', continentId: 'south_america', name: 'Brasil', flagCountry: 'Brazil' },
  argentina: { id: 'argentina', continentId: 'south_america', name: 'Argentina', flagCountry: 'Argentina' },
  saudi_arabia: { id: 'saudi_arabia', continentId: 'asia', name: 'Arab Saudi', flagCountry: 'Saudi Arabia' },
  morocco: { id: 'morocco', continentId: 'africa', name: 'Maroko', flagCountry: 'Morocco' },
}

function getCountryIdForLeague(league: LeagueTier): string {
  if (league.startsWith('en_')) return 'england'
  if (league.startsWith('es_')) return 'spain'
  if (league.startsWith('it_')) return 'italy'
  if (league.startsWith('de_')) return 'germany'
  if (league.startsWith('fr_')) return 'france'
  if (league.startsWith('nl_')) return 'netherlands'
  if (league.startsWith('jp_')) return 'japan'
  if (league.startsWith('kr_')) return 'south_korea'
  if (league.startsWith('br_')) return 'brazil'
  if (league.startsWith('ar_')) return 'argentina'
  if (league.startsWith('sa_')) return 'saudi_arabia'
  if (league.startsWith('ma_')) return 'morocco'
  return 'indonesia'
}

function getPickerCompetitionKey(league: LeagueTier): string {
  if (league === 'it_serie_c_a' || league === 'it_serie_c_b' || league === 'it_serie_c_c') {
    return 'it_serie_c'
  }
  return league
}

function getPickerCompetitionLabel(key: string): string {
  if (key === 'it_serie_c') return 'Serie C'
  return getLeagueLabel(key as LeagueTier)
}

function getContinentIdForCountry(countryId: string): string {
  return COUNTRY_META[countryId]?.continentId ?? 'asia'
}

const currentStep = ref<WizardStep>(1)
const selectedContinentId = ref<string | null>(null)
const selectedCountryId = ref<string | null>(null)
const selectedLeagueId = ref<string | null>(null)
const selectedSerieCGroup = ref<'all' | 'it_serie_c_a' | 'it_serie_c_b' | 'it_serie_c_c'>('all')
const selectedClubId = ref<string | null>(null)

const stepSubtitles: Record<WizardStep, string> = {
  1: 'Pilih benua yang akan dimanajeri',
  2: 'Pilih negara yang akan dimanajeri',
  3: 'Pilih kompetisi yang akan dimanajeri',
  4: 'Pilih klub yang akan dimanajeri',
}

const totalSteps = computed(() => props.totalSteps ?? 6)
const displayStep = computed(() => (props.stepOffset ?? 2) + currentStep.value)
const progressPercent = computed(() => (displayStep.value / totalSteps.value) * 100)

const availableContinents = computed(() => {
  const countrySets = new Map<string, Set<string>>()
  const clubCounts = new Map<string, number>()

  for (const club of props.clubs) {
    const countryId = getCountryIdForLeague(club.league)
    const continentId = getContinentIdForCountry(countryId)
    if (!countrySets.has(continentId)) countrySets.set(continentId, new Set())
    countrySets.get(continentId)!.add(countryId)
    clubCounts.set(continentId, (clubCounts.get(continentId) ?? 0) + 1)
  }

  return Array.from(countrySets.entries()).map(([id, countries]) => {
    const meta = CONTINENT_META[id] ?? { id, name: id.toUpperCase(), symbol: '🌐', subtitle: 'Konfederasi' }
    return {
      ...meta,
      countryCount: countries.size,
      clubCount: clubCounts.get(id) ?? 0,
    }
  })
})

const availableCountries = computed(() => {
  if (!selectedContinentId.value) return []
  const leagueSets = new Map<string, Set<string>>()
  const clubCounts = new Map<string, number>()

  for (const club of props.clubs) {
    const countryId = getCountryIdForLeague(club.league)
    if (getContinentIdForCountry(countryId) !== selectedContinentId.value) continue
    if (!leagueSets.has(countryId)) leagueSets.set(countryId, new Set())
    leagueSets.get(countryId)!.add(getPickerCompetitionKey(club.league))
    clubCounts.set(countryId, (clubCounts.get(countryId) ?? 0) + 1)
  }

  return Array.from(leagueSets.entries()).map(([id, leagues]) => {
    const meta = COUNTRY_META[id] ?? { id, continentId: selectedContinentId.value!, name: id, flagCountry: id }
    return {
      ...meta,
      leagueCount: leagues.size,
      clubCount: clubCounts.get(id) ?? 0,
    }
  })
})

const availableCompetitions = computed(() => {
  if (!selectedCountryId.value) return []
  const leagueMap = new Map<string, { clubs: Club[]; statusLabel: string }>()

  for (const club of props.clubs) {
    if (getCountryIdForLeague(club.league) !== selectedCountryId.value) continue
    const compKey = getPickerCompetitionKey(club.league)
    let entry = leagueMap.get(compKey)
    if (!entry) {
      const statusLabel = isDevelopmentLeague(club.league)
        ? 'Development'
        : formatClubStatus(club.clubStatus)
      entry = { clubs: [], statusLabel }
      leagueMap.set(compKey, entry)
    }
    entry.clubs.push(club)
  }

  return Array.from(leagueMap.entries()).map(([id, info], idx) => ({
    id,
    name: getPickerCompetitionLabel(id),
    tierOrder: idx + 1,
    clubCount: info.clubs.length,
    statusLabel: info.statusLabel,
    flagCountry: COUNTRY_META[selectedCountryId.value!]?.flagCountry ?? 'Indonesia',
  }))
})

const availableClubs = computed(() => {
  if (!selectedLeagueId.value) return []
  return props.clubs.filter((c) => {
    if (getPickerCompetitionKey(c.league) !== selectedLeagueId.value) return false
    if (selectedLeagueId.value === 'it_serie_c' && selectedSerieCGroup.value !== 'all') {
      return c.league === selectedSerieCGroup.value
    }
    return true
  })
})

const chevronSteps = computed(() => [
  {
    step: 1 as WizardStep,
    label: 'Benua',
    value: selectedContinentId.value ? (CONTINENT_META[selectedContinentId.value]?.name ?? selectedContinentId.value) : null,
    enabled: true,
  },
  {
    step: 2 as WizardStep,
    label: 'Negara',
    value: selectedCountryId.value ? (COUNTRY_META[selectedCountryId.value]?.name ?? selectedCountryId.value) : null,
    enabled: Boolean(selectedContinentId.value),
  },
  {
    step: 3 as WizardStep,
    label: 'Kompetisi',
    value: selectedLeagueId.value ? getPickerCompetitionLabel(selectedLeagueId.value) : null,
    enabled: Boolean(selectedCountryId.value),
  },
  {
    step: 4 as WizardStep,
    label: 'Tim Klub',
    value: selectedClubId.value ? (props.clubs.find((c) => c.id === selectedClubId.value)?.shortName ?? null) : null,
    enabled: Boolean(selectedLeagueId.value),
  },
])

function selectContinent(continentId: string) {
  if (selectedContinentId.value !== continentId) {
    selectedContinentId.value = continentId
    selectedCountryId.value = null
    selectedLeagueId.value = null
    selectedClubId.value = null
  }
  currentStep.value = 2
}

function selectCountry(countryId: string) {
  if (selectedCountryId.value !== countryId) {
    selectedCountryId.value = countryId
    selectedLeagueId.value = null
    selectedClubId.value = null
  }
  currentStep.value = 3
}

function selectCompetition(leagueId: string) {
  if (selectedLeagueId.value !== leagueId) {
    selectedLeagueId.value = leagueId
    selectedSerieCGroup.value = 'all'
    selectedClubId.value = null
  }
  currentStep.value = 4
}

function selectClub(clubId: string) {
  selectedClubId.value = clubId
}

function goToStep(step: WizardStep, enabled: boolean) {
  if (!enabled) return
  currentStep.value = step
}

function goPreviousStep() {
  if (currentStep.value === 1) {
    emit('backToMode')
  } else {
    currentStep.value = (currentStep.value - 1) as WizardStep
  }
}

function pickRandomTeam() {
  const continents = availableContinents.value
  if (continents.length === 0) return
  const randContinent = continents[Math.floor(Math.random() * continents.length)]!
  selectedContinentId.value = randContinent.id

  const countries = availableCountries.value
  if (countries.length === 0) return
  const randCountry = countries[Math.floor(Math.random() * countries.length)]!
  selectedCountryId.value = randCountry.id

  const competitions = availableCompetitions.value
  if (competitions.length === 0) return
  const randComp = competitions[Math.floor(Math.random() * competitions.length)]!
  selectedLeagueId.value = randComp.id
  selectedSerieCGroup.value = 'all'

  const clubs = availableClubs.value
  if (clubs.length === 0) return
  const randClub = clubs[Math.floor(Math.random() * clubs.length)]!
  selectedClubId.value = randClub.id

  currentStep.value = 4
}

function handleConfirm() {
  if (!selectedClubId.value) return
  emit('confirm', selectedClubId.value)
}
</script>

<template>
  <div class="h-screen overflow-hidden w-full bg-[#060b14] text-slate-100 flex flex-col">
    <!-- Top Header -->
    <header class="shrink-0 px-6 lg:px-10 py-5 border-b border-[#16233b] bg-[#091120] flex flex-wrap items-center justify-between gap-4">
      <div>
        <div class="flex items-center gap-2.5">
          <h1 class="text-2xl font-extrabold tracking-tight text-white">Pilih Tim</h1>
          <span
            v-if="careerMode === 'president'"
            class="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/40 text-amber-300 text-[10px] font-bold uppercase tracking-wider"
          >
            Akuisisi 55% Saham
          </span>
        </div>
        <p class="text-xs sm:text-sm text-sky-300/80 mt-0.5">{{ stepSubtitles[currentStep] }}</p>
      </div>

      <div class="flex flex-col items-end gap-1.5 min-w-[200px]">
        <span class="text-[11px] font-bold tracking-widest text-sky-300 uppercase">
          LANGKAH {{ displayStep }} DARI {{ totalSteps }}
        </span>
        <div class="w-48 sm:w-56 h-2 rounded-full bg-[#132038] overflow-hidden border border-[#1d2f52]">
          <div
            class="h-full bg-gradient-to-r from-sky-500 to-blue-400 transition-all duration-300"
            :style="{ width: `${progressPercent}%` }"
          />
        </div>
      </div>
    </header>

    <!-- 4-Stage Chevron Navigation Bar -->
    <nav class="shrink-0 px-6 lg:px-10 py-4 bg-[#080f1d] border-b border-[#152138]">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-2">
        <button
          v-for="item in chevronSteps"
          :key="item.step"
          type="button"
          :disabled="!item.enabled"
          @click="goToStep(item.step, item.enabled)"
          :class="[
            'relative px-4 py-3 text-left transition-all border rounded-lg flex items-center justify-between gap-2',
            currentStep === item.step
              ? 'bg-sky-600/25 border-sky-400 text-white shadow-lg shadow-sky-950/50 cursor-pointer'
              : item.enabled
                ? 'bg-[#0e192d] border-[#1f3254] text-slate-200 hover:border-sky-500/60 hover:bg-[#13223d] cursor-pointer'
                : 'bg-[#0a111f] border-[#141f35] text-slate-600 cursor-not-allowed',
          ]"
        >
          <div class="min-w-0">
            <div class="text-[10px] font-bold uppercase tracking-wider opacity-75">
              {{ item.step }}. {{ item.label }}
            </div>
            <div class="text-xs font-bold truncate mt-0.5">
              {{ item.value ?? (currentStep === item.step ? 'Pilih sekarang' : 'Menunggu') }}
            </div>
          </div>
          <span
            :class="[
              'w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0',
              currentStep === item.step
                ? 'bg-sky-400 text-slate-950'
                : item.value
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                  : 'bg-slate-800/70 text-slate-500',
            ]"
          >
            {{ item.value && currentStep !== item.step ? '✓' : item.step }}
          </span>
        </button>
      </div>
    </nav>

    <!-- Main Scrollable Grid Area -->
    <main class="flex-1 overflow-y-auto min-h-0 px-6 lg:px-10 py-6">
      <!-- Step 1: Benua -->
      <div
        v-if="currentStep === 1"
        class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5"
      >
        <button
          type="button"
          @click="goPreviousStep"
          class="p-4 rounded-xl bg-[#0c1526] border border-[#1a2b49] hover:border-sky-400 hover:bg-[#111e36] transition flex flex-col items-center justify-center gap-2 min-h-[140px] cursor-pointer text-slate-300 hover:text-white"
        >
          <div class="w-10 h-10 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center">
            <ChevronLeft class="w-5 h-5" />
          </div>
          <span class="text-xs font-bold">Sebelumnya</span>
        </button>

        <button
          v-for="cont in availableContinents"
          :key="cont.id"
          type="button"
          @click="selectContinent(cont.id)"
          :class="[
            'p-4 rounded-xl border transition flex flex-col items-center justify-center text-center gap-2 min-h-[140px] cursor-pointer',
            selectedContinentId === cont.id
              ? 'bg-sky-500/20 border-sky-400 text-white shadow-lg shadow-sky-950/50'
              : 'bg-[#0d172a] border-[#1b2d4d] hover:border-sky-400/80 hover:bg-[#12213b] text-slate-200',
          ]"
        >
          <div class="text-3xl leading-none">{{ cont.symbol }}</div>
          <div class="text-sm font-bold text-white">{{ cont.name }}</div>
          <div class="text-[11px] text-sky-300/80 font-medium">
            {{ cont.countryCount }} Negara tersedia
          </div>
          <div class="text-[10px] text-slate-400">{{ cont.subtitle }} • {{ cont.clubCount }} Klub</div>
        </button>
      </div>

      <!-- Step 2: Negara -->
      <div
        v-else-if="currentStep === 2"
        class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5"
      >
        <button
          type="button"
          @click="goPreviousStep"
          class="p-4 rounded-xl bg-[#0c1526] border border-[#1a2b49] hover:border-sky-400 hover:bg-[#111e36] transition flex flex-col items-center justify-center gap-2 min-h-[140px] cursor-pointer text-slate-300 hover:text-white"
        >
          <div class="w-10 h-10 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center">
            <ChevronLeft class="w-5 h-5" />
          </div>
          <span class="text-xs font-bold">Sebelumnya</span>
        </button>

        <button
          v-for="country in availableCountries"
          :key="country.id"
          type="button"
          @click="selectCountry(country.id)"
          :class="[
            'p-4 rounded-xl border transition flex flex-col items-center justify-center text-center gap-2.5 min-h-[140px] cursor-pointer',
            selectedCountryId === country.id
              ? 'bg-sky-500/20 border-sky-400 text-white shadow-lg shadow-sky-950/50'
              : 'bg-[#0d172a] border-[#1b2d4d] hover:border-sky-400/80 hover:bg-[#12213b] text-slate-200',
          ]"
        >
          <CountryFlag :country="country.flagCountry" size="md" />
          <div class="text-sm font-bold text-white">{{ country.name }}</div>
          <div class="text-[11px] text-sky-300/80">
            {{ country.leagueCount }} Kompetisi • {{ country.clubCount }} Klub
          </div>
        </button>
      </div>

      <!-- Step 3: Kompetisi -->
      <div
        v-else-if="currentStep === 3"
        class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5"
      >
        <button
          type="button"
          @click="goPreviousStep"
          class="p-4 rounded-xl bg-[#0c1526] border border-[#1a2b49] hover:border-sky-400 hover:bg-[#111e36] transition flex flex-col items-center justify-center gap-2 min-h-[150px] cursor-pointer text-slate-300 hover:text-white"
        >
          <div class="w-10 h-10 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center">
            <ChevronLeft class="w-5 h-5" />
          </div>
          <span class="text-xs font-bold">Sebelumnya</span>
        </button>

        <button
          v-for="comp in availableCompetitions"
          :key="comp.id"
          type="button"
          @click="selectCompetition(comp.id)"
          :class="[
            'p-4 rounded-xl border transition flex flex-col items-center justify-between text-center gap-2 min-h-[150px] cursor-pointer',
            selectedLeagueId === comp.id
              ? 'bg-sky-500/20 border-sky-400 text-white shadow-lg shadow-sky-950/50'
              : 'bg-[#0d172a] border-[#1b2d4d] hover:border-sky-400/80 hover:bg-[#12213b] text-slate-200',
          ]"
        >
          <div class="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-300">
            <Trophy class="w-5 h-5" />
          </div>
          <div class="space-y-1">
            <div class="text-xs font-bold text-white leading-snug">{{ comp.name }}</div>
            <div class="text-[10px] text-slate-400">{{ comp.clubCount }} Klub</div>
          </div>
          <span
            :class="[
              'px-2 py-0.5 rounded text-[10px] font-bold border',
              comp.statusLabel === 'Profesional'
                ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                : comp.statusLabel === 'Development'
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : 'bg-amber-500/15 border-amber-500/40 text-amber-300',
            ]"
          >
            {{ comp.statusLabel }}
          </span>
        </button>
      </div>

      <!-- Step 4: Tim Klub -->
      <div v-else class="space-y-3.5">
        <div v-if="selectedLeagueId === 'it_serie_c'" class="flex flex-wrap items-center gap-2">
          <button
            v-for="gf in ([{ id: 'all', l: 'Semua (60)' }, { id: 'it_serie_c_a', l: 'Girone A (20)' }, { id: 'it_serie_c_b', l: 'Girone B (20)' }, { id: 'it_serie_c_c', l: 'Girone C (20)' }] as const)"
            :key="gf.id"
            type="button"
            @click="selectedSerieCGroup = gf.id"
            :class="[
              'px-3 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer',
              selectedSerieCGroup === gf.id
                ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                : 'bg-[#0d172a] border-[#1b2d4d] text-slate-400 hover:text-slate-200',
            ]"
          >
            {{ gf.l }}
          </button>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
        <button
          type="button"
          @click="goPreviousStep"
          class="p-4 rounded-xl bg-[#0c1526] border border-[#1a2b49] hover:border-sky-400 hover:bg-[#111e36] transition flex flex-col items-center justify-center gap-2 min-h-[150px] cursor-pointer text-slate-300 hover:text-white"
        >
          <div class="w-10 h-10 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center">
            <ChevronLeft class="w-5 h-5" />
          </div>
          <span class="text-xs font-bold">Sebelumnya</span>
        </button>

        <button
          v-for="club in availableClubs"
          :key="club.id"
          type="button"
          @click="selectClub(club.id)"
          :class="[
            'p-4 rounded-xl border transition flex flex-col items-center justify-center text-center gap-2.5 min-h-[150px] cursor-pointer relative',
            selectedClubId === club.id
              ? 'bg-sky-500/20 border-sky-400 text-white shadow-lg shadow-sky-950/60 ring-1 ring-sky-400/50'
              : 'bg-[#0d172a] border-[#1b2d4d] hover:border-sky-400/80 hover:bg-[#12213b] text-slate-200',
          ]"
        >
          <ClubBadge :club="club" size="md" />
          <div class="space-y-0.5 w-full">
            <div class="text-xs font-bold text-white truncate px-1">{{ club.name }}</div>
            <div class="text-[10px] text-slate-400 truncate">{{ club.city }}</div>
          </div>
          <span
            v-if="selectedClubId === club.id"
            class="absolute top-2 right-2 w-5 h-5 rounded-full bg-sky-400 text-slate-950 flex items-center justify-center"
          >
            <Check class="w-3 h-3 stroke-[3]" />
          </span>
        </button>
        </div>
      </div>
    </main>

    <!-- Bottom Footer -->
    <footer class="shrink-0 px-6 lg:px-10 py-4 border-t border-[#16233b] bg-[#091120] flex flex-wrap items-center justify-between gap-3">
      <button
        type="button"
        @click="emit('backToMode')"
        class="px-4 py-2 rounded-lg bg-[#111c32] hover:bg-[#182744] border border-[#223659] text-xs font-bold text-slate-200 inline-flex items-center gap-2 cursor-pointer transition"
      >
        <Globe2 class="w-4 h-4 text-sky-400" />
        Pilih Mode
      </button>

      <div class="flex items-center gap-2.5">
        <button
          type="button"
          @click="pickRandomTeam"
          class="px-4 py-2 rounded-lg bg-[#111c32] hover:bg-[#182744] border border-[#223659] text-xs font-bold text-sky-300 inline-flex items-center gap-2 cursor-pointer transition"
        >
          <Shuffle class="w-4 h-4" />
          Tim Acak
        </button>

        <button
          type="button"
          :disabled="!selectedClubId"
          @click="handleConfirm"
          :class="[
            'px-5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-2 transition',
            selectedClubId
              ? 'bg-sky-500 hover:bg-sky-400 text-slate-950 cursor-pointer shadow-lg shadow-sky-900/50'
              : 'bg-slate-800 text-slate-500 cursor-not-allowed',
          ]"
        >
          <Check class="w-4 h-4" />
          Konfirmasi
        </button>
      </div>
    </footer>
  </div>
</template>
