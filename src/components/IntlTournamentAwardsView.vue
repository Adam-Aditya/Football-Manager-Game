<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useGameStore } from '../stores/gameStore'
import type { IntlTournamentTopXIEntry } from '../types/game'
import { getPositionBadgeClass, getRatingColorClass } from '../utils/formatters'
import CountryFlag from './CountryFlag.vue'
import { Award, Shield, Sparkles, Star, Target, Trophy } from 'lucide-vue-next'

const props = defineProps<{
  tournamentId: string
  tournamentName: string
}>()

const emit = defineEmits<{
  (e: 'viewPlayer', playerId: string): void
  (e: 'viewNation', nationalTeamId: string): void
}>()

const store = useGameStore()

const tournamentAwards = computed(() =>
  (store.internationalSystem?.tournamentAwards ?? []).filter(
    (a) => a.tournamentId === props.tournamentId
  )
)

const availableSeasons = computed(() => tournamentAwards.value.map((a) => a.season))
const selectedSeason = ref<string>(availableSeasons.value[0] ?? '')

watch(
  availableSeasons,
  (list) => {
    if (list.length > 0 && !list.includes(selectedSeason.value)) {
      selectedSeason.value = list[0]!
    }
  },
  { immediate: true }
)

const activeAward = computed(() =>
  tournamentAwards.value.find((a) => a.season === selectedSeason.value)
)

const isSenior = computed(() => activeAward.value?.ageGroup === 'Senior')

const xiRows = computed(() => {
  const xi = activeAward.value?.topXI ?? []
  if (xi.length < 11) {
    return {
      forwards: xi.slice(8, 11),
      midfielders: xi.slice(5, 8),
      defenders: xi.slice(1, 5),
      gk: xi.slice(0, 1),
    }
  }
  return {
    forwards: [xi[8], xi[9], xi[10]] as IntlTournamentTopXIEntry[],
    midfielders: [xi[5], xi[6], xi[7]] as IntlTournamentTopXIEntry[],
    defenders: [xi[1], xi[2], xi[3], xi[4]] as IntlTournamentTopXIEntry[],
    gk: [xi[0]] as IntlTournamentTopXIEntry[],
  }
})
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h4 class="text-xs font-bold uppercase tracking-wider text-amber-300">
        Arsip Awarding — {{ tournamentName }}
      </h4>

      <div v-if="availableSeasons.length > 0" class="flex items-center gap-2 text-xs">
        <span class="text-slate-400">Edisi / Musim:</span>
        <select
          v-model="selectedSeason"
          class="px-2.5 py-1 rounded-lg bg-[#111927] border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
        >
          <option v-for="s in availableSeasons" :key="s" :value="s">{{ s }}</option>
        </select>
      </div>
    </div>

    <div
      v-if="!activeAward"
      class="bg-[#111927] border border-slate-800 rounded-2xl p-8 text-center text-xs text-slate-400"
    >
      Belum ada arsip Awarding untuk {{ tournamentName }}. Selesaikan turnamen terlebih dahulu untuk melihat daftar pemenang dan Top XI.
    </div>

    <template v-else>
      <!-- Champion Summary -->
      <div class="bg-[#111927] border border-amber-500/30 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span class="text-slate-400 font-semibold">Juara Turnamen ({{ activeAward.season }}):</span>
        <button
          @click="emit('viewNation', activeAward.championTeamId)"
          class="inline-flex items-center gap-2 font-bold text-amber-300 hover:underline cursor-pointer"
        >
          <CountryFlag
            :country="store.nationalTeams.find((n) => n.id === activeAward!.championTeamId)?.isoCode || activeAward.championName"
            size="xs"
          />
          <span>{{ activeAward.championName }}</span>
        </button>
      </div>

      <!-- Award Cards: 5 columns for Senior, 4 columns for U-20 / U-17 (without U-23 award) -->
      <div
        :class="[
          'grid grid-cols-1 sm:grid-cols-2 gap-3',
          isSenior ? 'lg:grid-cols-5' : 'lg:grid-cols-4',
        ]"
      >
        <!-- Top Skor -->
        <div class="p-3.5 rounded-xl bg-slate-900/80 border border-emerald-500/30 space-y-2">
          <div class="flex items-center gap-1.5 text-[11px] font-bold uppercase text-emerald-400">
            <Target class="w-3.5 h-3.5" /> Top Skor
          </div>
          <template v-if="activeAward.topScorer">
            <button
              @click="emit('viewPlayer', activeAward.topScorer.playerId)"
              class="text-sm font-bold text-white hover:text-emerald-400 text-left block truncate w-full cursor-pointer"
            >
              {{ activeAward.topScorer.playerName }}
            </button>
            <button
              @click="emit('viewNation', activeAward.topScorer.teamId)"
              class="flex items-center gap-1.5 text-[11px] text-slate-300 hover:text-sky-300 hover:underline cursor-pointer"
            >
              <CountryFlag :country="activeAward.topScorer.teamIsoCode || activeAward.topScorer.teamName" size="xs" />
              <span class="truncate">{{ activeAward.topScorer.teamName }}</span>
            </button>
            <div class="text-[10px] text-slate-500 truncate">{{ activeAward.topScorer.clubName }}</div>
            <div class="text-xs font-extrabold text-emerald-300">
              {{ activeAward.topScorer.goals }} Gol
            </div>
          </template>
          <div v-else class="text-xs text-slate-500">—</div>
        </div>

        <!-- Top Asis -->
        <div class="p-3.5 rounded-xl bg-slate-900/80 border border-sky-500/30 space-y-2">
          <div class="flex items-center gap-1.5 text-[11px] font-bold uppercase text-sky-400">
            <Sparkles class="w-3.5 h-3.5" /> Top Asis
          </div>
          <template v-if="activeAward.topAssist">
            <button
              @click="emit('viewPlayer', activeAward.topAssist.playerId)"
              class="text-sm font-bold text-white hover:text-sky-400 text-left block truncate w-full cursor-pointer"
            >
              {{ activeAward.topAssist.playerName }}
            </button>
            <button
              @click="emit('viewNation', activeAward.topAssist.teamId)"
              class="flex items-center gap-1.5 text-[11px] text-slate-300 hover:text-sky-300 hover:underline cursor-pointer"
            >
              <CountryFlag :country="activeAward.topAssist.teamIsoCode || activeAward.topAssist.teamName" size="xs" />
              <span class="truncate">{{ activeAward.topAssist.teamName }}</span>
            </button>
            <div class="text-[10px] text-slate-500 truncate">{{ activeAward.topAssist.clubName }}</div>
            <div class="text-xs font-extrabold text-sky-300">
              {{ activeAward.topAssist.assists }} Asis
            </div>
          </template>
          <div v-else class="text-xs text-slate-500">—</div>
        </div>

        <!-- Pemain Terbaik -->
        <div class="p-3.5 rounded-xl bg-slate-900/80 border border-amber-500/40 space-y-2">
          <div class="flex items-center gap-1.5 text-[11px] font-bold uppercase text-amber-400">
            <Trophy class="w-3.5 h-3.5" /> Pemain Terbaik
          </div>
          <template v-if="activeAward.bestPlayer">
            <button
              @click="emit('viewPlayer', activeAward.bestPlayer.playerId)"
              class="text-sm font-bold text-white hover:text-amber-400 text-left block truncate w-full cursor-pointer"
            >
              {{ activeAward.bestPlayer.playerName }}
            </button>
            <button
              @click="emit('viewNation', activeAward.bestPlayer.teamId)"
              class="flex items-center gap-1.5 text-[11px] text-slate-300 hover:text-sky-300 hover:underline cursor-pointer"
            >
              <CountryFlag :country="activeAward.bestPlayer.teamIsoCode || activeAward.bestPlayer.teamName" size="xs" />
              <span class="truncate">{{ activeAward.bestPlayer.teamName }}</span>
            </button>
            <div class="text-[10px] text-slate-500 truncate">{{ activeAward.bestPlayer.clubName }}</div>
            <div class="text-xs font-extrabold text-amber-300">
              Rating {{ activeAward.bestPlayer.avgRating.toFixed(2) }}
            </div>
          </template>
          <div v-else class="text-xs text-slate-500">—</div>
        </div>

        <!-- Kiper Terbaik -->
        <div class="p-3.5 rounded-xl bg-slate-900/80 border border-teal-500/30 space-y-2">
          <div class="flex items-center gap-1.5 text-[11px] font-bold uppercase text-teal-400">
            <Shield class="w-3.5 h-3.5" /> Kiper Terbaik
          </div>
          <template v-if="activeAward.bestGoalkeeper">
            <button
              @click="emit('viewPlayer', activeAward.bestGoalkeeper.playerId)"
              class="text-sm font-bold text-white hover:text-teal-400 text-left block truncate w-full cursor-pointer"
            >
              {{ activeAward.bestGoalkeeper.playerName }}
            </button>
            <button
              @click="emit('viewNation', activeAward.bestGoalkeeper.teamId)"
              class="flex items-center gap-1.5 text-[11px] text-slate-300 hover:text-sky-300 hover:underline cursor-pointer"
            >
              <CountryFlag :country="activeAward.bestGoalkeeper.teamIsoCode || activeAward.bestGoalkeeper.teamName" size="xs" />
              <span class="truncate">{{ activeAward.bestGoalkeeper.teamName }}</span>
            </button>
            <div class="text-[10px] text-slate-500 truncate">{{ activeAward.bestGoalkeeper.clubName }}</div>
            <div class="text-xs font-extrabold text-teal-300">
              {{ activeAward.bestGoalkeeper.cleanSheets ?? 0 }} CS • {{ activeAward.bestGoalkeeper.avgRating.toFixed(2) }}
            </div>
          </template>
          <div v-else class="text-xs text-slate-500">—</div>
        </div>

        <!-- Pemain U-23 Terbaik (HANYA untuk Turnamen Senior) -->
        <div
          v-if="isSenior"
          class="p-3.5 rounded-xl bg-slate-900/80 border border-violet-500/30 space-y-2"
        >
          <div class="flex items-center gap-1.5 text-[11px] font-bold uppercase text-violet-400">
            <Star class="w-3.5 h-3.5" /> Pemain U-23 Terbaik
          </div>
          <template v-if="activeAward.bestU23">
            <button
              @click="emit('viewPlayer', activeAward.bestU23.playerId)"
              class="text-sm font-bold text-white hover:text-violet-400 text-left block truncate w-full cursor-pointer"
            >
              {{ activeAward.bestU23.playerName }}
            </button>
            <button
              @click="emit('viewNation', activeAward.bestU23.teamId)"
              class="flex items-center gap-1.5 text-[11px] text-slate-300 hover:text-sky-300 hover:underline cursor-pointer"
            >
              <CountryFlag :country="activeAward.bestU23.teamIsoCode || activeAward.bestU23.teamName" size="xs" />
              <span class="truncate">{{ activeAward.bestU23.teamName }}</span>
            </button>
            <div class="text-[10px] text-slate-500 truncate">{{ activeAward.bestU23.clubName }}</div>
            <div class="text-xs font-extrabold text-violet-300">
              {{ activeAward.bestU23.age }} thn • Rating {{ activeAward.bestU23.avgRating.toFixed(2) }}
            </div>
          </template>
          <div v-else class="text-xs text-slate-500">—</div>
        </div>
      </div>

      <!-- Top XI Pitch (4-3-3) -->
      <div class="bg-[#111927] border border-slate-800 rounded-2xl p-4 space-y-3">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
            <Award class="w-4 h-4" />
            Top XI {{ activeAward.tournamentName }} ({{ activeAward.season }}) — Formasi 4-3-3
          </div>
          <span class="text-[11px] text-slate-400">Team of the Tournament</span>
        </div>

        <div class="relative rounded-2xl bg-gradient-to-b from-emerald-950/70 via-emerald-900/40 to-emerald-950/70 border border-emerald-500/30 p-4 sm:p-6 space-y-5 overflow-hidden">
          <div class="pointer-events-none absolute inset-x-8 top-1/2 h-px bg-emerald-400/20"></div>
          <div class="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border border-emerald-400/20"></div>

          <!-- Forwards -->
          <div class="grid grid-cols-3 gap-2 sm:gap-4 max-w-2xl mx-auto">
            <div
              v-for="p in xiRows.forwards"
              :key="p.playerId"
              class="p-2.5 rounded-xl bg-slate-950/85 border border-slate-700/80 text-center space-y-1"
            >
              <span :class="['px-1.5 py-0.5 rounded text-[9px] font-bold border', getPositionBadgeClass(p.position)]">
                {{ p.slotLabel }}
              </span>
              <button
                @click="emit('viewPlayer', p.playerId)"
                class="block w-full truncate text-xs font-bold text-white hover:text-emerald-300 cursor-pointer"
              >
                {{ p.playerName }}
              </button>
              <button
                @click="emit('viewNation', p.teamId)"
                class="inline-flex items-center justify-center gap-1 text-[10px] text-slate-300 hover:text-sky-300 hover:underline cursor-pointer max-w-full"
              >
                <CountryFlag :country="p.teamIsoCode || p.teamName" size="xs" />
                <span class="truncate">{{ p.teamName }}</span>
              </button>
              <div class="text-[11px] font-extrabold" :class="getRatingColorClass(p.avgRating)">
                {{ p.avgRating.toFixed(2) }}
              </div>
            </div>
          </div>

          <!-- Midfielders -->
          <div class="grid grid-cols-3 gap-2 sm:gap-4 max-w-2xl mx-auto">
            <div
              v-for="p in xiRows.midfielders"
              :key="p.playerId"
              class="p-2.5 rounded-xl bg-slate-950/85 border border-slate-700/80 text-center space-y-1"
            >
              <span :class="['px-1.5 py-0.5 rounded text-[9px] font-bold border', getPositionBadgeClass(p.position)]">
                {{ p.slotLabel }}
              </span>
              <button
                @click="emit('viewPlayer', p.playerId)"
                class="block w-full truncate text-xs font-bold text-white hover:text-emerald-300 cursor-pointer"
              >
                {{ p.playerName }}
              </button>
              <button
                @click="emit('viewNation', p.teamId)"
                class="inline-flex items-center justify-center gap-1 text-[10px] text-slate-300 hover:text-sky-300 hover:underline cursor-pointer max-w-full"
              >
                <CountryFlag :country="p.teamIsoCode || p.teamName" size="xs" />
                <span class="truncate">{{ p.teamName }}</span>
              </button>
              <div class="text-[11px] font-extrabold" :class="getRatingColorClass(p.avgRating)">
                {{ p.avgRating.toFixed(2) }}
              </div>
            </div>
          </div>

          <!-- Defenders -->
          <div class="grid grid-cols-4 gap-2 sm:gap-3 max-w-3xl mx-auto">
            <div
              v-for="p in xiRows.defenders"
              :key="p.playerId"
              class="p-2 rounded-xl bg-slate-950/85 border border-slate-700/80 text-center space-y-1"
            >
              <span :class="['px-1.5 py-0.5 rounded text-[9px] font-bold border', getPositionBadgeClass(p.position)]">
                {{ p.slotLabel }}
              </span>
              <button
                @click="emit('viewPlayer', p.playerId)"
                class="block w-full truncate text-[11px] font-bold text-white hover:text-emerald-300 cursor-pointer"
              >
                {{ p.playerName }}
              </button>
              <button
                @click="emit('viewNation', p.teamId)"
                class="inline-flex items-center justify-center gap-1 text-[10px] text-slate-300 hover:text-sky-300 hover:underline cursor-pointer max-w-full"
              >
                <CountryFlag :country="p.teamIsoCode || p.teamName" size="xs" />
                <span class="truncate">{{ p.teamName }}</span>
              </button>
              <div class="text-[11px] font-extrabold" :class="getRatingColorClass(p.avgRating)">
                {{ p.avgRating.toFixed(2) }}
              </div>
            </div>
          </div>

          <!-- GK -->
          <div class="grid grid-cols-1 max-w-[180px] mx-auto">
            <div
              v-for="p in xiRows.gk"
              :key="p.playerId"
              class="p-2.5 rounded-xl bg-slate-950/85 border border-amber-500/40 text-center space-y-1"
            >
              <span :class="['px-1.5 py-0.5 rounded text-[9px] font-bold border', getPositionBadgeClass(p.position)]">
                {{ p.slotLabel }}
              </span>
              <button
                @click="emit('viewPlayer', p.playerId)"
                class="block w-full truncate text-xs font-bold text-white hover:text-emerald-300 cursor-pointer"
              >
                {{ p.playerName }}
              </button>
              <button
                @click="emit('viewNation', p.teamId)"
                class="inline-flex items-center justify-center gap-1 text-[10px] text-slate-300 hover:text-sky-300 hover:underline cursor-pointer max-w-full"
              >
                <CountryFlag :country="p.teamIsoCode || p.teamName" size="xs" />
                <span class="truncate">{{ p.teamName }}</span>
              </button>
              <div class="text-[11px] font-extrabold" :class="getRatingColorClass(p.avgRating)">
                {{ p.avgRating.toFixed(2) }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
