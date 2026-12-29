<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { CLUBS_DATA } from '../data/clubs'
import { ENGLISH_CLUBS_DATA } from '../data/englishClubs'
import { JAPANESE_CLUBS_DATA } from '../data/japaneseClubs'
import { SPANISH_CLUBS } from '../data/spanishClubs'
import { BRAZILIAN_CLUBS } from '../data/brazilianClubs'
import { ITALIAN_CLUBS } from '../data/italianClubs'
import { GERMAN_CLUBS } from '../data/germanClubs'
import { FRENCH_CLUBS } from '../data/frenchClubs'
import { DUTCH_CLUBS } from '../data/dutchClubs'
import { KOREAN_CLUBS } from '../data/koreanClubs'
import { SAUDI_CLUBS_DATA } from '../data/saudiClubs'
import { MOROCCAN_CLUBS_DATA } from '../data/moroccanClubs'
import { ARGENTINA_CLUBS } from '../data/argentinaClubs'
import { getClubLogoUrl } from '../data/clubLogos'
import { NATIONAL_TEAMS_DATA } from '../data/nationalTeams'
import { useGameStore } from '../stores/gameStore'
import type { CareerStartMode, Club, LeagueTier } from '../types/game'
import { formatClubStatus, formatMoney, getLeagueLabel } from '../utils/formatters'
import ClubBadge from './ClubBadge.vue'
import CountryFlag from './CountryFlag.vue'
import NationalTeamPickerWizard from './NationalTeamPickerWizard.vue'
import TeamPickerWizard from './TeamPickerWizard.vue'
import {
  Trophy,
  Crown,
  Briefcase,
  Globe,
  Building2,
  UserX,
  ArrowLeft,
  ArrowRight,
  Play,
  FolderOpen,
  CheckCircle2,
  Search,
} from 'lucide-vue-next'

const store = useGameStore()

// Wizard Steps: 1 = Role, 2 = Coach Path (if Manager), 3 = Club/Nation Select, 4 = Profile & Confirm
const step = ref<1 | 2 | 3 | 4>(1)
const roleType = ref<'manager' | 'president'>('manager')
const careerMode = ref<CareerStartMode>('manager_club')

const ALL_ACTIVE_CLUBS: Club[] = [
  ...CLUBS_DATA,
  ...ENGLISH_CLUBS_DATA,
  ...JAPANESE_CLUBS_DATA,
  ...SPANISH_CLUBS,
  ...BRAZILIAN_CLUBS,
  ...ITALIAN_CLUBS,
  ...GERMAN_CLUBS,
  ...FRENCH_CLUBS,
  ...DUTCH_CLUBS,
  ...KOREAN_CLUBS,
  ...SAUDI_CLUBS_DATA,
  ...MOROCCAN_CLUBS_DATA,
  ...ARGENTINA_CLUBS,
].map((c) => ({
  ...c,
  logoUrl: getClubLogoUrl(c.id, c.parentClubId),
}))
const totalActiveClubs = ALL_ACTIVE_CLUBS.length

const regionFilter = ref<'all' | 'asia' | 'europe' | 'south_america' | 'africa'>('all')
const countryFilter = ref<'all' | 'indonesia' | 'japan' | 'saudi_arabia' | 'morocco' | 'england' | 'spain' | 'brazil' | 'argentina'>('all')
const leagueFilter = ref<'all' | LeagueTier>('all')
const clubSearch = ref('')
const selectedClubId = ref('persib')
const selectedNationalId = ref('')

// Step 4 Profile
const managerName = ref('Pelatih Garuda')
const birthDate = ref('1990-05-15')
const nationality = ref('Indonesia')
const coachingLicense = ref<'C' | 'B' | 'A' | 'Pro'>('B')
const twoLeggedCup = ref(true)

const hasSave = computed(() => store.hasSavedGame())

const licenseOrder: Record<'C' | 'B' | 'A' | 'Pro', number> = {
  C: 1,
  B: 2,
  A: 3,
  Pro: 4,
}

const profileLicenseRequirement = computed(() => {
  if (careerMode.value === 'manager_club' || careerMode.value === 'president') {
    if (!selectedClub.value) return null
    return store.getClubLicenseRequirement(selectedClub.value)
  }
  if (careerMode.value === 'manager_international') {
    return store.getNationalLicenseRequirement(selectedNation.value)
  }
  return null
})

function licenseAtLeast(
  license: 'C' | 'B' | 'A' | 'Pro',
  minimum: 'C' | 'B' | 'A' | 'Pro'
) {
  return licenseOrder[license] >= licenseOrder[minimum]
}

function applySelectedTeamMinimumLicense(forceExactMin = false) {
  if (careerMode.value === 'manager_unemployed') return
  const requirement = profileLicenseRequirement.value
  if (!requirement) return
  if (forceExactMin || !licenseAtLeast(coachingLicense.value, requirement.minLicense)) {
    coachingLicense.value = requirement.minLicense
  }
}

function continueToProfile() {
  applySelectedTeamMinimumLicense()
  step.value = 4
}

watch([careerMode, selectedClubId, selectedNationalId], () => {
  applySelectedTeamMinimumLicense(true)
})

watch(step, (next) => {
  if (next === 4) applySelectedTeamMinimumLicense(false)
})

function isEnglishClub(c: Club): boolean {
  return c.league.startsWith('en_')
}

function getClubCountryCode(c: Club): string {
  if (c.league.startsWith('en_')) return 'England'
  if (c.league.startsWith('es_')) return 'Spain'
  if (c.league.startsWith('it_')) return 'Italy'
  if (c.league.startsWith('de_')) return 'Germany'
  if (c.league.startsWith('jp_')) return 'Japan'
  if (c.league.startsWith('br_')) return 'Brazil'
  return 'Indonesia'
}

function getClubCountryLabel(c: Club): string {
  if (c.league.startsWith('en_')) return 'Inggris'
  if (c.league.startsWith('es_')) return 'Spanyol'
  if (c.league.startsWith('it_')) return 'Italia'
  if (c.league.startsWith('de_')) return 'Jerman'
  if (c.league.startsWith('jp_')) return 'Jepang'
  if (c.league.startsWith('br_')) return 'Brasil'
  return 'Indonesia'
}

function estimateSquadAvgOvr(c: Club): number {
  switch (c.league) {
    case 'en_premier_league':
      return Math.round(74 + (c.reputation - 74) * 0.65)
    case 'en_championship':
      return Math.round(67 + (c.reputation - 64) * 0.6)
    case 'en_league_one':
      return Math.round(61 + (c.reputation - 56) * 0.55)
    case 'en_league_two':
      return Math.round(55 + (c.reputation - 48) * 0.55)
    case 'en_national_league':
      return Math.round(50 + (c.reputation - 44) * 0.5)
    case 'en_national_league_north':
    case 'en_national_league_south':
      return Math.round(45 + (c.reputation - 38) * 0.45)
    case 'es_laliga':
      return Math.round(73 + (c.reputation - 74) * 0.65)
    case 'es_laliga2':
      return Math.round(65 + (c.reputation - 64) * 0.58)
    case 'es_primera_fed_g1':
    case 'es_primera_fed_g2':
      return Math.round(57 + (c.reputation - 54) * 0.52)
    case 'de_bundesliga':
      return Math.round(73 + (c.reputation - 74) * 0.65)
    case 'de_2_bundesliga':
      return Math.round(65 + (c.reputation - 64) * 0.58)
    case 'de_3_liga':
      return Math.round(57 + (c.reputation - 54) * 0.52)
    case 'fr_ligue_1':
      return c.id === 'fr-psg' ? 84 : Math.round(73 + (c.reputation - 74) * 0.6)
    case 'fr_ligue_2':
      return Math.round(65 + (c.reputation - 66) * 0.55)
    case 'fr_ligue_3':
      return Math.round(57 + (c.reputation - 58) * 0.5)
    case 'fr_national_1':
      return Math.round(50 + (c.reputation - 50) * 0.48)
    case 'nl_eredivisie':
      return Math.round(70 + (c.reputation - 74) * 0.6)
    case 'nl_eerste_divisie':
      return Math.round(62 + (c.reputation - 66) * 0.54)
    case 'nl_tweede_divisie':
      return Math.round(54 + (c.reputation - 56) * 0.48)
    case 'kr_k_league_1':
      return Math.round(64 + (c.reputation - 70) * 0.58)
    case 'kr_k_league_2':
      return Math.round(56 + (c.reputation - 62) * 0.52)
    case 'kr_k3_league':
    case 'kr_k4_league':
      return Math.round(48 + (c.reputation - 52) * 0.46)
    case 'jp_j1_league':
      return Math.round(64 + (c.reputation - 68) * 0.55)
    case 'jp_j2_league':
      return Math.round(57 + (c.reputation - 58) * 0.5)
    case 'jp_j3_league':
      return Math.round(50 + (c.reputation - 48) * 0.45)
    case 'jp_jfl':
      return Math.round(43 + (c.reputation - 40) * 0.45)
    case 'sa_pro_league':
      return Math.round(64 + (c.reputation - 72) * 0.58)
    case 'sa_first_division':
      return Math.round(54 + (c.reputation - 63) * 0.5)
    case 'ma_botola_pro':
      return Math.round(58 + (c.reputation - 68) * 0.55)
    case 'ma_botola_2':
      return Math.round(49 + (c.reputation - 60) * 0.48)
    case 'br_serie_a':
      return Math.round(68 + (c.reputation - 72) * 0.65)
    case 'br_serie_b':
      return Math.round(60 + (c.reputation - 63) * 0.6)
    case 'br_serie_c':
      return Math.round(52 + (c.reputation - 54) * 0.55)
    case 'ar_liga_profesional':
      return Math.round(66 + (c.reputation - 72) * 0.6)
    case 'ar_primera_nacional':
      return Math.round(57 + (c.reputation - 63) * 0.52)
    case 'super_league':
      return Math.round(55 + (c.reputation - 62) * 0.45)
    case 'championship':
      return Math.round(47 + (c.reputation - 52) * 0.4)
    default:
      return Math.round(39 + (c.reputation - 40) * 0.4)
  }
}

const availableLeagues = computed<Array<{ id: LeagueTier; label: string }>>(() => {
  const indo: Array<{ id: LeagueTier; label: string }> = [
    { id: 'super_league', label: 'Super League (18)' },
    { id: 'championship', label: 'Championship IDN (20)' },
    { id: 'liga_nusantara', label: 'Liga Nusantara (24)' },
  ]
  const jp: Array<{ id: LeagueTier; label: string }> = [
    { id: 'jp_j1_league', label: 'J1 League (20)' },
    { id: 'jp_j2_league', label: 'J2 League (20)' },
    { id: 'jp_j3_league', label: 'J3 League (20)' },
    { id: 'jp_jfl', label: 'JFL (16)' },
  ]
  const eng: Array<{ id: LeagueTier; label: string }> = [
    { id: 'en_premier_league', label: 'Premier League (20)' },
    { id: 'en_championship', label: 'EFL Championship (24)' },
    { id: 'en_league_one', label: 'EFL League One (24)' },
    { id: 'en_league_two', label: 'EFL League Two (24)' },
    { id: 'en_national_league', label: 'National League (24)' },
    { id: 'en_national_league_north', label: 'National League North (24)' },
    { id: 'en_national_league_south', label: 'National League South (24)' },
  ]
  const esp: Array<{ id: LeagueTier; label: string }> = [
    { id: 'es_laliga', label: 'LaLiga (20)' },
    { id: 'es_laliga2', label: 'LaLiga2 (22)' },
    { id: 'es_primera_fed_g1', label: 'Primera Federación - Grupo I (20)' },
    { id: 'es_primera_fed_g2', label: 'Primera Federación - Grupo II (20)' },
  ]
  const bra: Array<{ id: LeagueTier; label: string }> = [
    { id: 'br_serie_a', label: 'Série A (20)' },
    { id: 'br_serie_b', label: 'Série B (20)' },
    { id: 'br_serie_c', label: 'Série C (20)' },
  ]
  const ksa: Array<{ id: LeagueTier; label: string }> = [
    { id: 'sa_pro_league', label: 'Saudi Pro League (18)' },
    { id: 'sa_first_division', label: 'Saudi First Division League (18)' },
  ]
  const mar: Array<{ id: LeagueTier; label: string }> = [
    { id: 'ma_botola_pro', label: 'Botola Pro Inwi (16)' },
    { id: 'ma_botola_2', label: 'Botola Pro 2 (16)' },
  ]
  const arg: Array<{ id: LeagueTier; label: string }> = [
    { id: 'ar_liga_profesional', label: 'Liga Profesional de Fútbol (30)' },
    { id: 'ar_primera_nacional', label: 'Primera Nacional (36)' },
  ]
  if (countryFilter.value === 'indonesia') return indo
  if (countryFilter.value === 'japan') return jp
  if (countryFilter.value === 'saudi_arabia') return ksa
  if (countryFilter.value === 'morocco' || regionFilter.value === 'africa') return mar
  if (regionFilter.value === 'asia') return [...indo, ...jp, ...ksa]
  if (countryFilter.value === 'england') return eng
  if (countryFilter.value === 'spain') return esp
  if (regionFilter.value === 'europe') return [...eng, ...esp]
  if (countryFilter.value === 'brazil') return bra
  if (countryFilter.value === 'argentina') return arg
  if (regionFilter.value === 'south_america') return [...bra, ...arg]
  return [...indo, ...jp, ...ksa, ...mar, ...eng, ...esp, ...bra, ...arg]
})

function setRegionFilter(reg: 'all' | 'asia' | 'europe' | 'south_america' | 'africa') {
  regionFilter.value = reg
  if (reg === 'europe' && countryFilter.value !== 'england' && countryFilter.value !== 'spain') {
    countryFilter.value = 'all'
  } else if (reg === 'asia' && countryFilter.value !== 'indonesia' && countryFilter.value !== 'japan' && countryFilter.value !== 'saudi_arabia') {
    countryFilter.value = 'all'
  } else if (reg === 'south_america' && countryFilter.value !== 'brazil' && countryFilter.value !== 'argentina') {
    countryFilter.value = 'all'
  } else if (reg === 'africa') {
    countryFilter.value = 'morocco'
  } else if (reg === 'all') {
    countryFilter.value = 'all'
  }
  leagueFilter.value = 'all'
}

function setCountryFilter(ctry: 'all' | 'indonesia' | 'japan' | 'saudi_arabia' | 'morocco' | 'england' | 'spain' | 'brazil' | 'argentina') {
  countryFilter.value = ctry
  if (ctry === 'indonesia' || ctry === 'japan' || ctry === 'saudi_arabia') regionFilter.value = 'asia'
  else if (ctry === 'england' || ctry === 'spain') regionFilter.value = 'europe'
  else if (ctry === 'brazil' || ctry === 'argentina') regionFilter.value = 'south_america'
  else if (ctry === 'morocco') regionFilter.value = 'africa'
  leagueFilter.value = 'all'
}

const filteredClubs = computed(() => {
  const q = clubSearch.value.trim().toLowerCase()
  return ALL_ACTIVE_CLUBS.filter((c) => {
    const isEng = isEnglishClub(c)
    const isEs = c.league.startsWith('es_')
    const isIt = c.league.startsWith('it_')
    const isDe = c.league.startsWith('de_')
    const isFr = c.league.startsWith('fr_')
    const isNl = c.league.startsWith('nl_')
    const isEur = isEng || isEs || isIt || isDe || isFr || isNl
    const isJp = c.league.startsWith('jp_')
    const isKr = c.league.startsWith('kr_')
    const isSa = c.league.startsWith('sa_')
    const isMa = c.league.startsWith('ma_')
    const isBr = c.league.startsWith('br_')
    const isAr = c.league.startsWith('ar_')
    const isIndo = !isEur && !isJp && !isKr && !isSa && !isMa && !isBr && !isAr
    if (regionFilter.value === 'asia' && (isEur || isBr || isAr || isMa)) return false
    if (regionFilter.value === 'europe' && !isEur) return false
    if (regionFilter.value === 'south_america' && !isBr && !isAr) return false
    if (regionFilter.value === 'africa' && !isMa) return false
    if (countryFilter.value === 'indonesia' && !isIndo) return false
    if (countryFilter.value === 'japan' && !isJp) return false
    if (countryFilter.value === 'saudi_arabia' && !isSa) return false
    if (countryFilter.value === 'morocco' && !isMa) return false
    if (countryFilter.value === 'england' && !isEng) return false
    if (countryFilter.value === 'spain' && !isEs) return false
    if (countryFilter.value === 'brazil' && !isBr) return false
    if (countryFilter.value === 'argentina' && !isAr) return false
    if (leagueFilter.value !== 'all' && c.league !== leagueFilter.value) return false
    if (q && !c.name.toLowerCase().includes(q) && !c.city.toLowerCase().includes(q)) return false
    return true
  })
})

const selectedClub = computed(
  () => ALL_ACTIVE_CLUBS.find((c) => c.id === selectedClubId.value) ?? filteredClubs.value[0]
)

const selectedNation = computed(
  () => NATIONAL_TEAMS_DATA.find((n) => n.id === selectedNationalId.value) ?? NATIONAL_TEAMS_DATA[0]
)

function chooseRole(role: 'manager' | 'president') {
  roleType.value = role
  if (role === 'president') {
    careerMode.value = 'president'
    step.value = 3
  } else {
    step.value = 2
  }
}

function chooseCoachPath(path: 'manager_club' | 'manager_international' | 'manager_unemployed') {
  careerMode.value = path
  if (path === 'manager_international') {
    selectedNationalId.value = ''
  }
  if (path === 'manager_unemployed') {
    step.value = 4
  } else {
    step.value = 3
  }
}

const TOTAL_CAREER_STEPS = 6

const progressStepInfo = computed(() => {
  if (step.value === 1) {
    return { current: 1, total: TOTAL_CAREER_STEPS, pct: (1 / TOTAL_CAREER_STEPS) * 100 }
  }
  if (step.value === 2) {
    return { current: 2, total: TOTAL_CAREER_STEPS, pct: (2 / TOTAL_CAREER_STEPS) * 100 }
  }
  if (step.value === 3 && careerMode.value === 'manager_international') {
    return { current: 3, total: 4, pct: (3 / 4) * 100 }
  }
  if (careerMode.value === 'manager_unemployed') {
    return { current: 3, total: 3, pct: 100 }
  }
  if (careerMode.value === 'manager_international') {
    return { current: 4, total: 4, pct: 100 }
  }
  return { current: TOTAL_CAREER_STEPS, total: TOTAL_CAREER_STEPS, pct: 100 }
})

function handleConfirmNationalWizard(nationalTeamId: string) {
  selectedNationalId.value = nationalTeamId
  continueToProfile()
}

function handleConfirmClubWizard(clubId: string) {
  selectedClubId.value = clubId
  continueToProfile()
}

function goBack() {
  if (step.value === 4) {
    step.value = careerMode.value === 'manager_unemployed' ? 2 : 3
  } else if (step.value === 3) {
    step.value = roleType.value === 'president' ? 1 : 2
  } else if (step.value === 2) {
    step.value = 1
  }
}

function startCareer() {
  store.startNewCareer({
    careerMode: careerMode.value,
    managerName: managerName.value,
    birthDate: birthDate.value,
    nationality: nationality.value,
    coachingLicense: coachingLicense.value,
    clubId:
      careerMode.value === 'manager_club' || careerMode.value === 'president'
        ? selectedClub.value?.id ?? null
        : null,
    nationalTeamId:
      careerMode.value === 'manager_international' ? selectedNation.value?.id ?? null : null,
    twoLeggedCup: twoLeggedCup.value,
  })
}
</script>

<template>
  <TeamPickerWizard
    v-if="step === 3 && careerMode !== 'manager_international'"
    :clubs="ALL_ACTIVE_CLUBS"
    :initial-club-id="selectedClubId"
    :career-mode="careerMode === 'president' ? 'president' : 'manager_club'"
    :step-offset="2"
    :total-steps="TOTAL_CAREER_STEPS"
    @back-to-mode="goBack"
    @confirm="handleConfirmClubWizard"
  />
  <NationalTeamPickerWizard
    v-else-if="step === 3 && careerMode === 'manager_international'"
    :teams="NATIONAL_TEAMS_DATA"
    :initial-team-id="selectedNationalId"
    :step-offset="2"
    :total-steps="4"
    @back-to-mode="goBack"
    @confirm="handleConfirmNationalWizard"
  />
  <div v-else class="min-h-screen w-full bg-[#060b14] text-slate-100 flex flex-col">
    <!-- Header Atas Fullscreen -->
    <header class="px-6 lg:px-10 py-5 border-b border-[#16233b] bg-[#091120] flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-3.5">
        <div class="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/40 flex items-center justify-center text-sky-400 shrink-0">
          <Trophy class="w-5 h-5" />
        </div>
        <div>
          <div class="flex items-center gap-2.5 flex-wrap">
            <h1 class="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              {{
                step === 1
                  ? 'Pilih Peran Karier'
                  : step === 2
                    ? 'Pilih Jalur Awal Pelatih'
                    : step === 3
                      ? 'Pilih Tim Nasional'
                      : careerMode === 'president'
                        ? 'Setup Profil Presiden Klub'
                        : 'Setup Profil Manajer'
              }}
            </h1>
            <span class="px-2 py-0.5 rounded bg-sky-500/15 border border-sky-500/30 text-sky-300 text-[10px] font-bold uppercase tracking-wider">
              Garuda FM27 • 2026/2027
            </span>
          </div>
          <p class="text-xs sm:text-sm text-sky-300/80 mt-0.5">
            {{
              step === 1
                ? 'Tentukan peran awal Anda di ekosistem sepak bola global musim 2026/2027'
                : step === 2
                  ? 'Mulai melatih klub, tim nasional, atau merintis karier dari nol'
                  : step === 3
                    ? 'Pilih tim nasional yang akan Anda pimpin di kompetisi internasional'
                    : 'Lengkapi identitas manajer dan lisensi kepelatihan sebelum memulai'
            }}
          </p>
        </div>
      </div>

      <div class="flex items-center gap-4">
        <button
          v-if="hasSave"
          @click="store.loadGame()"
          class="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition cursor-pointer"
        >
          <FolderOpen class="w-4 h-4" />
          Lanjutkan Save
        </button>

        <div class="flex flex-col items-end gap-1.5 min-w-[200px]">
          <span class="text-[11px] font-bold tracking-widest text-sky-300 uppercase">
            LANGKAH {{ progressStepInfo.current }} DARI {{ progressStepInfo.total }}
          </span>
          <div class="w-48 sm:w-56 h-2 rounded-full bg-[#132038] overflow-hidden border border-[#1d2f52]">
            <div
              class="h-full bg-gradient-to-r from-sky-500 to-blue-400 transition-all duration-300"
              :style="{ width: `${progressStepInfo.pct}%` }"
            />
          </div>
        </div>
      </div>
    </header>

    <!-- Main Fullscreen Content -->
    <main class="flex-1 overflow-y-auto px-6 lg:px-10 py-8 flex flex-col justify-center">
      <!-- STEP 1: PILIH PERAN KARIER (2 KARTU BESAR) -->
      <div v-if="step === 1" class="w-full max-w-6xl mx-auto">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Card 1: Pelatih / Manajer -->
          <button
            @click="chooseRole('manager')"
            class="group p-7 sm:p-8 rounded-2xl bg-[#0d172a] border-2 border-[#1b2d4d] hover:border-sky-400 hover:bg-[#12213b] hover:shadow-2xl hover:shadow-sky-950/50 text-left transition-all cursor-pointer flex flex-col justify-between gap-6 min-h-[260px]"
          >
            <div class="space-y-4">
              <div class="w-14 h-14 rounded-xl bg-sky-500/15 border border-sky-400/40 text-sky-400 flex items-center justify-center group-hover:scale-105 transition">
                <Briefcase class="w-7 h-7" />
              </div>
              <h3 class="text-xl font-bold text-white group-hover:text-sky-300">Pelatih / Manajer</h3>
              <p class="text-sm text-slate-300 leading-relaxed">
                Kelola taktik, latihan, transfer, dan pimpin tim dari pinggir lapangan. Kamu menerima gaji pribadi dan tetap bisa membeli saham klub hingga >= 51% untuk menjadi Presiden di kemudian hari.
              </p>
            </div>
            <div class="flex items-center justify-between text-xs sm:text-sm font-bold text-sky-400 pt-4 border-t border-[#1b2d4d]">
              <span>Pilih Jalur Pelatih (Klub / Timnas / Bebas)</span>
              <ArrowRight class="w-4 h-4 group-hover:translate-x-1 transition" />
            </div>
          </button>

          <!-- Card 2: Presiden Klub -->
          <button
            @click="chooseRole('president')"
            class="group p-7 sm:p-8 rounded-2xl bg-[#0d172a] border-2 border-[#1b2d4d] hover:border-amber-400 hover:bg-[#182136] hover:shadow-2xl hover:shadow-amber-950/40 text-left transition-all cursor-pointer flex flex-col justify-between gap-6 min-h-[260px]"
          >
            <div class="space-y-4">
              <div class="w-14 h-14 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-400 flex items-center justify-center group-hover:scale-105 transition">
                <Crown class="w-7 h-7" />
              </div>
              <h3 class="text-xl font-bold text-white group-hover:text-amber-300">Presiden Klub</h3>
              <p class="text-sm text-slate-300 leading-relaxed">
                Langsung memulai sebagai pemilik mayoritas (>= 51% saham) klub dengan kendali penuh atas anggaran transfer/gaji, suntikan dana pribadi (cash injection), serta perekrutan/pemecatan staf.
              </p>
            </div>
            <div class="flex items-center justify-between text-xs sm:text-sm font-bold text-amber-400 pt-4 border-t border-[#1b2d4d]">
              <span>Langsung Akuisisi Klub (55% Saham)</span>
              <ArrowRight class="w-4 h-4 group-hover:translate-x-1 transition" />
            </div>
          </button>
        </div>
      </div>

      <!-- STEP 2: PILIH JALUR AWAL PELATIH (3 KARTU SEJAJAR) -->
      <div v-else-if="step === 2" class="w-full max-w-6xl mx-auto">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
          <button
            @click="chooseCoachPath('manager_club')"
            class="group p-6 sm:p-7 rounded-2xl bg-[#0d172a] border-2 border-[#1b2d4d] hover:border-sky-400 hover:bg-[#12213b] text-left transition-all cursor-pointer flex flex-col justify-between gap-5 min-h-[240px]"
          >
            <div class="space-y-3">
              <div class="w-12 h-12 rounded-xl bg-sky-500/15 border border-sky-400/30 text-sky-400 flex items-center justify-center group-hover:scale-105 transition">
                <Building2 class="w-6 h-6" />
              </div>
              <h3 class="text-lg font-bold text-white group-hover:text-sky-300">Klub</h3>
              <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Mulai langsung melatih salah satu dari {{ totalActiveClubs }} klub dari berbagai liga di dunia — mulai dari kasta bawah semi-profesional hingga liga elite.
              </p>
            </div>
            <div class="text-xs sm:text-sm font-bold text-sky-400 flex items-center justify-between pt-3 border-t border-[#1b2d4d]">
              <span>Pilih Klub</span> <ArrowRight class="w-4 h-4 group-hover:translate-x-1 transition" />
            </div>
          </button>

          <button
            @click="chooseCoachPath('manager_international')"
            class="group p-6 sm:p-7 rounded-2xl bg-[#0d172a] border-2 border-[#1b2d4d] hover:border-emerald-400 hover:bg-[#102436] text-left transition-all cursor-pointer flex flex-col justify-between gap-5 min-h-[240px]"
          >
            <div class="space-y-3">
              <div class="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-400 flex items-center justify-center group-hover:scale-105 transition">
                <Globe class="w-6 h-6" />
              </div>
              <h3 class="text-lg font-bold text-white group-hover:text-emerald-300">Internasional</h3>
              <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Pimpin Tim Nasional pada ajang Jeda Internasional (Maret, Juni, Sept/Okt, dan November). Fokus pemanggilan pemain & reputasi negara.
              </p>
            </div>
            <div class="text-xs sm:text-sm font-bold text-emerald-400 flex items-center justify-between pt-3 border-t border-[#1b2d4d]">
              <span>Pilih Timnas</span> <ArrowRight class="w-4 h-4 group-hover:translate-x-1 transition" />
            </div>
          </button>

          <button
            @click="chooseCoachPath('manager_unemployed')"
            class="group p-6 sm:p-7 rounded-2xl bg-[#0d172a] border-2 border-[#1b2d4d] hover:border-amber-400 hover:bg-[#182136] text-left transition-all cursor-pointer flex flex-col justify-between gap-5 min-h-[240px]"
          >
            <div class="space-y-3">
              <div class="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-400 flex items-center justify-center group-hover:scale-105 transition">
                <UserX class="w-6 h-6" />
              </div>
              <h3 class="text-lg font-bold text-white group-hover:text-amber-300">Menganggur (Unemployed)</h3>
              <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Mulai dari nol tanpa klub. Pantau Job Center, kirim lamaran kerja, dan ikuti negosiasi gaji dengan klub yang butuh pelatih baru.
              </p>
            </div>
            <div class="text-xs sm:text-sm font-bold text-amber-400 flex items-center justify-between pt-3 border-t border-[#1b2d4d]">
              <span>Setup Profil</span> <ArrowRight class="w-4 h-4 group-hover:translate-x-1 transition" />
            </div>
          </button>
        </div>
      </div>

      <!-- STEP 3A: PEMILIHAN KLUB (UNTUK MANAGER KLUB ATAU PRESIDEN) -->
      <div v-else-if="step === 3 && careerMode !== 'manager_international'" class="p-5 space-y-4">
        <div class="flex items-center justify-between">
          <button
            @click="goBack"
            class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft class="w-3.5 h-3.5" /> Kembali
          </button>
          <h2 class="text-sm font-bold text-white">
            {{ careerMode === 'president' ? 'Pilih Klub untuk Diakuisisi (55% Saham)' : `Pilih Klub (${ALL_ACTIVE_CLUBS.length} Klub Aktif)` }}
          </h2>
          <button
            @click="continueToProfile"
            class="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            Lanjut Profil <ArrowRight class="w-3.5 h-3.5" />
          </button>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div class="lg:col-span-7 space-y-2.5">
            <!-- Filter Region & Negara -->
            <div class="flex flex-wrap items-center gap-2">
              <div class="flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800">
                <button
                  v-for="reg in ([{ id: 'all', l: 'Semua Region' }, { id: 'asia', l: 'Asia' }, { id: 'europe', l: 'Eropa' }, { id: 'south_america', l: 'Amerika Selatan' }, { id: 'africa', l: 'Afrika' }] as const)"
                  :key="reg.id"
                  @click="setRegionFilter(reg.id)"
                  :class="[
                    'px-2.5 py-1 rounded text-[11px] font-semibold transition cursor-pointer',
                    regionFilter === reg.id ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400 hover:text-slate-200',
                  ]"
                >
                  {{ reg.l }}
                </button>
              </div>

              <div class="flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800">
                <button
                  v-for="ct in ([{ id: 'all', l: 'Semua Negara', code: '' }, { id: 'indonesia', l: 'Indonesia', code: 'Indonesia' }, { id: 'japan', l: 'Jepang', code: 'Japan' }, { id: 'saudi_arabia', l: 'Arab Saudi', code: 'Saudi Arabia' }, { id: 'morocco', l: 'Maroko', code: 'Morocco' }, { id: 'england', l: 'Inggris', code: 'England' }, { id: 'spain', l: 'Spanyol', code: 'Spain' }, { id: 'brazil', l: 'Brasil', code: 'Brazil' }, { id: 'argentina', l: 'Argentina', code: 'Argentina' }] as const)"
                  :key="ct.id"
                  @click="setCountryFilter(ct.id)"
                  :class="[
                    'px-2.5 py-1 rounded text-[11px] font-semibold transition cursor-pointer inline-flex items-center gap-1.5',
                    countryFilter === ct.id ? 'bg-sky-500/20 text-sky-300' : 'text-slate-400 hover:text-slate-200',
                  ]"
                >
                  <CountryFlag v-if="ct.code" :country="ct.code" size="xs" />
                  <span>{{ ct.l }}</span>
                </button>
              </div>
            </div>

            <!-- Filter Liga & Pencarian -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select
                v-model="leagueFilter"
                class="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
              >
                <option value="all">Semua Liga / Divisi ({{ filteredClubs.length }} Klub)</option>
                <option v-for="lg in availableLeagues" :key="lg.id" :value="lg.id">{{ lg.label }}</option>
              </select>

              <div class="relative">
                <Search class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  v-model="clubSearch"
                  type="text"
                  placeholder="Cari nama klub atau kota..."
                  class="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
              <button
                v-for="club in filteredClubs"
                :key="club.id"
                @click="selectedClubId = club.id"
                :class="[
                  'p-2.5 rounded-lg border text-left transition cursor-pointer flex items-center gap-2.5',
                  selectedClubId === club.id
                    ? 'bg-emerald-500/15 border-emerald-500 text-white'
                    : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700',
                ]"
              >
                <ClubBadge :club="club" size="sm" />
                <div class="min-w-0 flex-1">
                  <div class="flex items-center justify-between gap-1">
                    <span class="text-xs font-semibold truncate">{{ club.name }}</span>
                    <span class="text-[10px] font-bold text-emerald-300 shrink-0">OVR ~{{ estimateSquadAvgOvr(club) }}</span>
                  </div>
                  <div class="text-[10px] text-slate-400 truncate flex items-center gap-1">
                    <CountryFlag :country="getClubCountryCode(club)" size="xs" />
                    <span class="truncate">{{ getClubCountryLabel(club) }} • {{ getLeagueLabel(club.league) }}</span>
                  </div>
                  <div class="text-[10px] text-slate-500 truncate">
                    {{ formatClubStatus(club.clubStatus) }} • Budget {{ formatMoney(club.budgetIdr, 'IDR') }}
                  </div>
                </div>
              </button>
              <div v-if="filteredClubs.length === 0" class="col-span-full text-center py-6 text-xs text-slate-500">
                Tidak ada klub yang cocok dengan filter pencarian.
              </div>
            </div>
          </div>

          <div v-if="selectedClub" class="lg:col-span-5 p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
            <div class="flex items-center gap-3">
              <ClubBadge :club="selectedClub" size="lg" />
              <div>
                <div class="flex items-center gap-2">
                  <div class="text-base font-bold text-white">{{ selectedClub.name }}</div>
                  <span
                    :class="[
                      'text-[10px] px-1.5 py-0.5 rounded font-bold border',
                      selectedClub.clubStatus === 'Profesional'
                        ? 'bg-sky-500/15 text-sky-300 border-sky-500/40'
                        : 'bg-amber-500/15 text-amber-300 border-amber-500/40',
                    ]"
                  >
                    {{ formatClubStatus(selectedClub.clubStatus) }}
                  </span>
                </div>
                <div class="text-xs text-slate-400 flex items-center gap-1.5">
                  <CountryFlag :country="getClubCountryCode(selectedClub)" size="xs" />
                  <span>{{ getClubCountryLabel(selectedClub) }} • {{ getLeagueLabel(selectedClub.league) }}</span>
                </div>
                <div class="text-[11px] text-slate-500">{{ selectedClub.stadium }} • {{ selectedClub.city }}</div>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-2 text-xs">
              <div class="p-2.5 rounded bg-slate-950/60 border border-slate-800">
                <div class="text-slate-400 text-[10px]">Budget Transfer</div>
                <div class="font-bold text-emerald-400">{{ formatMoney(selectedClub.budgetIdr, 'IDR') }}</div>
              </div>
              <div class="p-2.5 rounded bg-slate-950/60 border border-slate-800">
                <div class="text-slate-400 text-[10px]">Valuasi Klub</div>
                <div class="font-bold text-sky-400">{{ formatMoney(selectedClub.valuationIdr, 'IDR') }}</div>
              </div>
              <div class="p-2.5 rounded bg-slate-950/60 border border-slate-800">
                <div class="text-slate-400 text-[10px]">Rata-rata OVR Skuad</div>
                <div class="font-bold text-amber-300">~{{ estimateSquadAvgOvr(selectedClub) }} OVR</div>
              </div>
              <div class="p-2.5 rounded bg-slate-950/60 border border-slate-800">
                <div class="text-slate-400 text-[10px]">
                  {{ careerMode === 'president' ? 'Akuisisi 55% Saham' : 'Harga 1% Saham' }}
                </div>
                <div class="font-bold text-amber-400">
                  {{ formatMoney(careerMode === 'president' ? selectedClub.valuationIdr * 0.55 : selectedClub.valuationIdr / 100, 'IDR') }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- STEP 3B: PEMILIHAN TIM NASIONAL -->
      <div v-else-if="step === 3 && careerMode === 'manager_international'" class="w-full max-w-6xl mx-auto">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <button
            v-for="nt in NATIONAL_TEAMS_DATA"
            :key="nt.id"
            @click="selectedNationalId = nt.id"
            :class="[
              'p-4 rounded-xl border text-left transition cursor-pointer space-y-2',
              selectedNationalId === nt.id
                ? 'bg-sky-500/20 border-sky-400 text-white shadow-lg shadow-sky-950/50'
                : 'bg-[#0d172a] border-[#1b2d4d] text-slate-300 hover:border-sky-400/70 hover:bg-[#12213b]',
            ]"
          >
            <div class="flex items-center justify-between">
              <CountryFlag :country="nt.isoCode || nt.nationality" size="md" />
              <span class="text-[11px] px-2 py-0.5 rounded bg-slate-900 border border-[#1f3254] font-bold text-sky-300">
                FIFA #{{ nt.fifaRanking }}
              </span>
            </div>
            <div class="text-sm font-bold text-white">{{ nt.name }}</div>
            <p class="text-[11px] text-slate-400">{{ nt.target }}</p>
          </button>
        </div>
      </div>

      <!-- STEP 4: SETUP PROFIL & KONFIRMASI -->
      <div v-else-if="step === 4" class="w-full max-w-4xl mx-auto space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
          <div>
            <label class="block text-slate-300 font-semibold mb-1.5">Nama Lengkap</label>
            <input
              v-model="managerName"
              type="text"
              maxlength="32"
              class="w-full px-4 py-3 rounded-xl bg-[#0d172a] border border-[#1b2d4d] focus:border-sky-400 focus:outline-none text-white"
            />
          </div>
          <div>
            <label class="block text-slate-300 font-semibold mb-1.5">Tanggal Lahir</label>
            <input
              v-model="birthDate"
              type="date"
              class="w-full px-4 py-3 rounded-xl bg-[#0d172a] border border-[#1b2d4d] focus:border-sky-400 focus:outline-none text-white"
            />
          </div>
          <div>
            <label class="block text-slate-300 font-semibold mb-1.5">Kewarganegaraan</label>
            <select v-model="nationality" class="w-full px-4 py-3 rounded-xl bg-[#0d172a] border border-[#1b2d4d] focus:border-sky-400 focus:outline-none text-white">
              <option value="Indonesia">🇮🇩 Indonesia</option>
              <option value="Netherlands">🇳🇱 Belanda</option>
              <option value="South Korea">🇰🇷 Korea Selatan</option>
              <option value="Japan">🇯🇵 Jepang</option>
              <option value="Brazil">🇧🇷 Brasil</option>
              <option value="Spain">🇪🇸 Spanyol</option>
            </select>
          </div>
          <div>
            <label class="block text-slate-300 font-semibold mb-1.5">Pengalaman / Lisensi Kepelatihan Awal</label>
            <select
              v-model="coachingLicense"
              class="w-full px-4 py-3 rounded-xl bg-[#0d172a] border border-[#1b2d4d] focus:border-sky-400 focus:outline-none text-white"
            >
              <option
                value="C"
                :disabled="careerMode !== 'manager_unemployed' && Boolean(profileLicenseRequirement && !licenseAtLeast('C', profileLicenseRequirement.minLicense))"
              >
                Lisensi AFC C (Pemula — Reputasi Dasar){{ careerMode !== 'manager_unemployed' && profileLicenseRequirement && !licenseAtLeast('C', profileLicenseRequirement.minLicense) ? ' — Terkunci' : '' }}
              </option>
              <option
                value="B"
                :disabled="careerMode !== 'manager_unemployed' && Boolean(profileLicenseRequirement && !licenseAtLeast('B', profileLicenseRequirement.minLicense))"
              >
                Lisensi AFC B (Menengah — +7 Reputasi){{ careerMode !== 'manager_unemployed' && profileLicenseRequirement && !licenseAtLeast('B', profileLicenseRequirement.minLicense) ? ' — Terkunci' : '' }}
              </option>
              <option
                value="A"
                :disabled="careerMode !== 'manager_unemployed' && Boolean(profileLicenseRequirement && !licenseAtLeast('A', profileLicenseRequirement.minLicense))"
              >
                Lisensi AFC A (Berpengalaman — +14 Reputasi){{ careerMode !== 'manager_unemployed' && profileLicenseRequirement && !licenseAtLeast('A', profileLicenseRequirement.minLicense) ? ' — Terkunci' : '' }}
              </option>
              <option
                value="Pro"
                :disabled="careerMode !== 'manager_unemployed' && Boolean(profileLicenseRequirement && !licenseAtLeast('Pro', profileLicenseRequirement.minLicense))"
              >
                Lisensi AFC Pro (Elit — +22 Reputasi)
              </option>
            </select>
            <p v-if="careerMode !== 'manager_unemployed' && profileLicenseRequirement" class="mt-1.5 text-[11px] text-slate-400">
              Syarat minimal tim pilihan: <strong class="text-sky-300">Lisensi AFC {{ profileLicenseRequirement.minLicense }}</strong>. Lisensi di bawah syarat dinonaktifkan; Anda dapat memilih lisensi lebih tinggi.
            </p>
            <p v-else class="mt-1.5 text-[11px] text-slate-500">
              Lisensi dapat diatur saat memulai sebagai pelatih menganggur.
            </p>
          </div>
        </div>

        <!-- Cup Format & Summary -->
        <div class="p-4 rounded-xl bg-[#0d172a] border border-[#1b2d4d] flex flex-wrap items-center justify-between gap-4 text-xs">
          <div class="space-y-1">
            <div class="text-slate-400">Ringkasan Karier</div>
            <div class="font-bold text-white flex items-center gap-2">
              <CheckCircle2 class="w-4 h-4 text-sky-400" />
              <span v-if="careerMode === 'president'">Presiden Klub & Manajer — {{ selectedClub?.name }} (55% Saham)</span>
              <span v-else-if="careerMode === 'manager_club'">Pelatih Klub — {{ selectedClub?.name }}</span>
              <span v-else-if="careerMode === 'manager_international'">Pelatih Tim Nasional — {{ selectedNation?.name }}</span>
              <span v-else>Pelatih Menganggur (Unemployed — Mulai dari Job Center)</span>
            </div>
          </div>

          <div class="text-xs text-amber-300 font-semibold">
            I.League Cup: Grup A–L + Gugur 1 Leg
          </div>
        </div>
      </div>
    </main>

    <!-- Footer Bawah Konsisten -->
    <footer class="px-6 lg:px-10 py-4 border-t border-[#16233b] bg-[#091120] flex flex-wrap items-center justify-between gap-3">
      <div>
        <button
          v-if="step > 1"
          type="button"
          @click="goBack"
          class="px-4 py-2 rounded-lg bg-[#111c32] hover:bg-[#182744] border border-[#223659] text-xs font-bold text-slate-200 inline-flex items-center gap-2 cursor-pointer transition"
        >
          <ArrowLeft class="w-4 h-4" /> Kembali
        </button>
        <span v-else class="text-xs text-slate-400">Pilih peran untuk memulai karier baru</span>
      </div>

      <div class="flex items-center gap-2.5">
        <button
          v-if="step === 3 && careerMode === 'manager_international'"
          type="button"
          @click="continueToProfile"
          class="px-5 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition shadow-lg shadow-sky-900/50"
        >
          Lanjut Profil <ArrowRight class="w-4 h-4" />
        </button>
        <button
          v-else-if="step === 4"
          type="button"
          @click="startCareer"
          class="px-6 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs sm:text-sm inline-flex items-center gap-2 shadow-lg shadow-sky-900/50 transition cursor-pointer"
        >
          <Play class="w-4 h-4 fill-current" />
          MULAI KARIER
        </button>
      </div>
    </footer>
  </div>
</template>
