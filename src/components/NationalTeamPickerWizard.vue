<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Confederation, NationalTeam } from '../types/game'
import CountryFlag from './CountryFlag.vue'
import { ChevronLeft, Shuffle, Check, Globe2, Search } from 'lucide-vue-next'

const props = defineProps<{
  teams: NationalTeam[]
  initialTeamId?: string | null
  stepOffset?: number
  totalSteps?: number
}>()

const emit = defineEmits<{
  (e: 'backToMode'): void
  (e: 'confirm', nationalTeamId: string): void
}>()

type WizardStep = 1 | 2

interface ConfederationMeta {
  id: Confederation
  name: string
  regionLabel: string
  symbol: string
}

const CONFEDERATIONS: ConfederationMeta[] = [
  { id: 'AFC', name: 'AFC', regionLabel: 'Asia', symbol: '🌏' },
  { id: 'UEFA', name: 'UEFA', regionLabel: 'Eropa', symbol: '🌍' },
  { id: 'CONMEBOL', name: 'CONMEBOL', regionLabel: 'Amerika Selatan', symbol: '🌎' },
  { id: 'CONCACAF', name: 'CONCACAF', regionLabel: 'Amerika Utara & Tengah', symbol: '🌎' },
  { id: 'CAF', name: 'CAF', regionLabel: 'Afrika', symbol: '🌍' },
  { id: 'OFC', name: 'OFC', regionLabel: 'Oseania', symbol: '🌊' },
]

const initialTeam = props.initialTeamId
  ? props.teams.find((t) => t.id === props.initialTeamId)
  : undefined

const currentStep = ref<WizardStep>(initialTeam ? 2 : 1)
const selectedConfederation = ref<Confederation | null>(initialTeam?.confederation ?? null)
const selectedTeamId = ref<string | null>(initialTeam?.id ?? null)
const searchQuery = ref('')

const stepSubtitles: Record<WizardStep, string> = {
  1: 'Pilih benua / konfederasi yang akan dimanajeri',
  2: 'Pilih negara yang akan dimanajeri',
}

const totalSteps = computed(() => props.totalSteps ?? 4)
const displayStep = computed(() => (props.stepOffset ?? 2) + currentStep.value)
const progressPercent = computed(() => Math.min(100, Math.round((displayStep.value / totalSteps.value) * 1000) / 10))

const confCounts = computed(() => {
  const counts: Record<string, number> = {}
  for (const t of props.teams) {
    counts[t.confederation] = (counts[t.confederation] ?? 0) + 1
  }
  return counts
})

const availableTeams = computed(() => {
  if (!selectedConfederation.value) return []
  const q = searchQuery.value.trim().toLowerCase()
  return [...props.teams]
    .filter((t) => {
      if (t.confederation !== selectedConfederation.value) return false
      if (!q) return true
      return (
        t.name.toLowerCase().includes(q) ||
        t.nationality.toLowerCase().includes(q) ||
        (t.fifaCode ?? '').toLowerCase().includes(q)
      )
    })
    .sort((a, b) => a.fifaRanking - b.fifaRanking)
})

const selectedConfMeta = computed(() =>
  CONFEDERATIONS.find((c) => c.id === selectedConfederation.value) ?? null
)
const selectedTeam = computed(() =>
  props.teams.find((t) => t.id === selectedTeamId.value) ?? null
)

const chevronSteps = computed(() => [
  {
    step: 1 as WizardStep,
    label: 'Benua',
    value: selectedConfMeta.value ? `${selectedConfMeta.value.id} (${selectedConfMeta.value.regionLabel})` : null,
    enabled: true,
  },
  {
    step: 2 as WizardStep,
    label: 'Negara',
    value: selectedTeam.value?.name ?? null,
    enabled: Boolean(selectedConfederation.value),
  },
])

function selectConfederation(conf: Confederation) {
  if (selectedConfederation.value !== conf) {
    selectedConfederation.value = conf
    selectedTeamId.value = null
    searchQuery.value = ''
  }
  currentStep.value = 2
}

function goToStep(step: WizardStep, enabled: boolean) {
  if (!enabled) return
  currentStep.value = step
}

function goPreviousStep() {
  if (currentStep.value === 1) {
    emit('backToMode')
  } else {
    currentStep.value = 1
  }
}

function pickRandomTeam() {
  const validConfs = CONFEDERATIONS.filter((c) => (confCounts.value[c.id] ?? 0) > 0)
  if (validConfs.length === 0) return
  const randConf = validConfs[Math.floor(Math.random() * validConfs.length)]!
  selectedConfederation.value = randConf.id
  searchQuery.value = ''
  const pool = props.teams.filter((t) => t.confederation === randConf.id)
  if (pool.length === 0) return
  const randTeam = pool[Math.floor(Math.random() * pool.length)]!
  selectedTeamId.value = randTeam.id
  currentStep.value = 2
}

function handleConfirm() {
  if (!selectedTeamId.value) return
  emit('confirm', selectedTeamId.value)
}
</script>

<template>
  <div class="h-screen overflow-hidden w-full bg-[#060b14] text-slate-100 flex flex-col">
    <!-- Header Atas (Tetap) -->
    <header class="shrink-0 px-6 lg:px-10 py-5 border-b border-[#16233b] bg-[#091120] flex flex-wrap items-center justify-between gap-4">
      <div>
        <div class="flex items-center gap-2.5">
          <h1 class="text-2xl font-extrabold tracking-tight text-white">Pilih Tim Nasional</h1>
          <span class="px-2 py-0.5 rounded bg-sky-500/15 border border-sky-500/30 text-sky-300 text-[10px] font-bold uppercase tracking-wider">
            FIFA 211 Anggota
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

    <!-- Bar Navigasi Chevron 2 Tahap (Tetap) -->
    <nav class="shrink-0 px-6 lg:px-10 py-4 bg-[#080f1d] border-b border-[#152138]">
      <div class="grid grid-cols-2 gap-2.5 max-w-3xl">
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

    <!-- Pencarian Ringan di Langkah 2 (Tetap di atas area scroll) -->
    <div
      v-if="currentStep === 2"
      class="shrink-0 px-6 lg:px-10 pt-4 pb-2 flex flex-wrap items-center justify-between gap-3"
    >
      <div class="text-xs text-slate-400">
        Menampilkan <strong class="text-white">{{ availableTeams.length }}</strong> negara di konfederasi
        <strong class="text-sky-300">{{ selectedConfMeta?.id }} ({{ selectedConfMeta?.regionLabel }})</strong>
      </div>
      <div class="relative w-64">
        <Search class="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Cari negara atau kode FIFA..."
          class="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#0d172a] border border-[#1f3254] text-xs text-white focus:outline-none focus:border-sky-400"
        />
      </div>
    </div>

    <!-- Area Grid Pilihan Tengah (Scrollable) -->
    <main class="flex-1 overflow-y-auto min-h-0 px-6 lg:px-10 py-5">
      <!-- Langkah 1: Benua / Konfederasi -->
      <div
        v-if="currentStep === 1"
        class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5"
      >
        <button
          type="button"
          @click="goPreviousStep"
          class="p-4 rounded-xl bg-[#0c1526] border border-[#1a2b49] hover:border-sky-400 hover:bg-[#111e36] transition flex flex-col items-center justify-center gap-2 min-h-[145px] cursor-pointer text-slate-300 hover:text-white"
        >
          <div class="w-10 h-10 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center">
            <ChevronLeft class="w-5 h-5" />
          </div>
          <span class="text-xs font-bold">Sebelumnya</span>
        </button>

        <button
          v-for="conf in CONFEDERATIONS"
          :key="conf.id"
          type="button"
          @click="selectConfederation(conf.id)"
          :class="[
            'p-4 rounded-xl border transition flex flex-col items-center justify-center text-center gap-2 min-h-[145px] cursor-pointer',
            selectedConfederation === conf.id
              ? 'bg-sky-500/20 border-sky-400 text-white shadow-lg shadow-sky-950/50'
              : 'bg-[#0d172a] border-[#1b2d4d] text-slate-200 hover:border-sky-400/70 hover:bg-[#12213b]',
          ]"
        >
          <span class="text-3xl leading-none">{{ conf.symbol }}</span>
          <div class="text-sm font-extrabold text-white">{{ conf.id }}</div>
          <div class="text-[11px] font-semibold text-sky-300">{{ conf.regionLabel }}</div>
          <div class="text-[11px] text-slate-400">{{ confCounts[conf.id] ?? 0 }} Negara</div>
        </button>
      </div>

      <!-- Langkah 2: Negara -->
      <div
        v-else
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
          v-for="nt in availableTeams"
          :key="nt.id"
          type="button"
          @click="selectedTeamId = nt.id"
          :class="[
            'relative p-4 rounded-xl border transition flex flex-col items-center justify-center text-center gap-2.5 min-h-[140px] cursor-pointer',
            selectedTeamId === nt.id
              ? 'bg-sky-500/20 border-sky-400 text-white shadow-lg shadow-sky-950/50'
              : 'bg-[#0d172a] border-[#1b2d4d] text-slate-200 hover:border-sky-400/70 hover:bg-[#12213b]',
          ]"
        >
          <CountryFlag :country="nt.isoCode || nt.nationality" size="md" />
          <div class="text-xs font-bold leading-snug line-clamp-2 text-white">{{ nt.name }}</div>
          <div class="flex items-center gap-1.5 text-[10px]">
            <span class="px-1.5 py-0.5 rounded bg-slate-900 border border-[#1f3254] font-bold text-sky-300">
              FIFA #{{ nt.fifaRanking }}
            </span>
            <span v-if="nt.fifaCode" class="font-mono text-slate-400">{{ nt.fifaCode }}</span>
          </div>
          <span
            v-if="selectedTeamId === nt.id"
            class="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-sky-400 text-slate-950 flex items-center justify-center"
          >
            <Check class="w-3 h-3 stroke-[3]" />
          </span>
        </button>
      </div>
    </main>

    <!-- Footer Bawah (Selalu Terlihat) -->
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
          :disabled="!selectedTeamId"
          @click="handleConfirm"
          :class="[
            'px-5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-2 transition',
            selectedTeamId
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
