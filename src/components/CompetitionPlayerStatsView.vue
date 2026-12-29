<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useGameStore } from '../stores/gameStore'
import type { AwardCategoryKey } from '../types/game'
import { getPositionBadgeClass, getRatingColorClass } from '../utils/formatters'
import ClubBadge from './ClubBadge.vue'
import CountryFlag from './CountryFlag.vue'
import { Search, Award, Target, Sparkles, Shield, AlertTriangle } from 'lucide-vue-next'

const props = defineProps<{
  competitionKey: AwardCategoryKey
}>()

const emit = defineEmits<{
  (e: 'viewPlayer', playerId: string): void
  (e: 'viewClub', clubId: string): void
}>()

const store = useGameStore()

type StatTab = 'goals' | 'assists' | 'rating' | 'yellow' | 'red' | 'clean_sheet'

const activeTab = ref<StatTab>('goals')
const groupFilter = ref<string>('all')
const searchQuery = ref<string>('')

watch(
  () => props.competitionKey,
  () => {
    groupFilter.value = 'all'
    searchQuery.value = ''
  }
)

const statTabs: Array<{ id: StatTab; label: string }> = [
  { id: 'goals', label: 'Top Skor' },
  { id: 'assists', label: 'Top Asis' },
  { id: 'rating', label: 'Rata-rata Rating Match' },
  { id: 'yellow', label: 'Kartu Kuning' },
  { id: 'red', label: 'Kartu Merah' },
  { id: 'clean_sheet', label: 'Clean Sheet' },
]

const groupOptions = computed(() => {
  if (props.competitionKey === 'championship') {
    return [
      { id: 'all', label: 'Semua Grup' },
      { id: 'Barat', label: 'Grup Barat' },
      { id: 'Timur', label: 'Grup Timur' },
    ]
  }
  if (props.competitionKey === 'liga_nusantara') {
    return [
      { id: 'all', label: 'Semua Grup' },
      { id: 'Grup A', label: 'Grup A' },
      { id: 'Grup B', label: 'Grup B' },
      { id: 'Grup C', label: 'Grup C' },
    ]
  }
  if (props.competitionKey === 'en_national_league_6') {
    return [
      { id: 'all', label: 'Semua Grup' },
      { id: 'en_national_league_north', label: 'North' },
      { id: 'en_national_league_south', label: 'South' },
    ]
  }
  if (props.competitionKey === 'es_primera_federacion') {
    return [
      { id: 'all', label: 'Semua Grup' },
      { id: 'es_primera_fed_g1', label: 'Grupo I' },
      { id: 'es_primera_fed_g2', label: 'Grupo II' },
    ]
  }
  if (props.competitionKey === 'it_serie_c') {
    return [
      { id: 'all', label: 'Semua Grup' },
      { id: 'it_serie_c_a', label: 'Girone A' },
      { id: 'it_serie_c_b', label: 'Girone B' },
      { id: 'it_serie_c_c', label: 'Girone C' },
    ]
  }
  return []
})

const isCup = computed(
  () =>
    props.competitionKey === 'ileague_cup' ||
    props.competitionKey === 'en_fa_cup' ||
    props.competitionKey === 'en_carabao_cup' ||
    props.competitionKey === 'en_community_shield' ||
    props.competitionKey === 'jp_jleague_cup' ||
    props.competitionKey === 'jp_emperors_cup' ||
    props.competitionKey === 'es_supercopa' ||
    props.competitionKey === 'es_copa_del_rey' ||
    props.competitionKey === 'br_copa_do_brasil' ||
    props.competitionKey === 'br_supercopa' ||
    props.competitionKey === 'it_coppa_italia' ||
    props.competitionKey === 'it_supercoppa'
)

const baseRows = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return store.players
    .map((p) => {
      const club = p.clubId ? store.clubMap[p.clubId] : undefined
      if (!club) return null
      const matchesLeague =
        props.competitionKey === 'en_national_league_6'
          ? club.league === 'en_national_league_north' || club.league === 'en_national_league_south'
          : props.competitionKey === 'es_primera_federacion'
            ? club.league === 'es_primera_fed_g1' || club.league === 'es_primera_fed_g2'
            : props.competitionKey === 'ileague_cup'
            ? club.league === 'super_league' || club.league === 'championship'
            : props.competitionKey === 'en_fa_cup' || props.competitionKey === 'en_community_shield'
              ? club.league.startsWith('en_')
              : props.competitionKey === 'en_carabao_cup'
                ? club.league === 'en_premier_league' ||
                  club.league === 'en_championship' ||
                  club.league === 'en_league_one' ||
                  club.league === 'en_league_two'
                : props.competitionKey === 'jp_jleague_cup'
                  ? club.league === 'jp_j1_league' || club.league === 'jp_j2_league' || club.league === 'jp_j3_league'
                  : props.competitionKey === 'jp_emperors_cup'
                    ? club.league.startsWith('jp_')
                    : props.competitionKey === 'es_supercopa'
                      ? club.league === 'es_laliga'
                      : props.competitionKey === 'es_copa_del_rey'
                        ? club.league.startsWith('es_') && !club.isReserveTeam
                        : props.competitionKey === 'br_copa_do_brasil' || props.competitionKey === 'br_supercopa'
                          ? club.league === 'br_serie_a' || club.league === 'br_serie_b' || club.league === 'br_serie_c'
                          : props.competitionKey === 'it_serie_c'
                            ? club.league === 'it_serie_c_a' || club.league === 'it_serie_c_b' || club.league === 'it_serie_c_c'
                            : props.competitionKey === 'it_coppa_italia'
                              ? club.league === 'it_serie_a' || club.league === 'it_serie_b' || club.league.startsWith('it_serie_c_')
                              : props.competitionKey === 'it_supercoppa'
                                ? club.league === 'it_serie_a'
                                : props.competitionKey === 'de_dfb_pokal'
                                  ? club.league.startsWith('de_') && !club.isReserveTeam
                                  : props.competitionKey === 'de_dfl_supercup'
                                    ? club.league === 'de_bundesliga'
                                    : props.competitionKey === 'de_u19_nachwuchsliga'
                                      ? club.league === 'de_u19_nachwuchsliga'
                                      : props.competitionKey === 'fr_coupe_de_france'
                                        ? club.league.startsWith('fr_') && club.league !== 'fr_national_u19' && !club.isReserveTeam
                                        : props.competitionKey === 'fr_trophee_des_champions'
                                          ? club.league === 'fr_ligue_1'
                                          : props.competitionKey === 'fr_national_u19'
                                            ? club.league === 'fr_national_u19'
                                            : props.competitionKey === 'nl_knvb_beker'
                                              ? club.league.startsWith('nl_') && club.league !== 'nl_o21' && !club.isReserveTeam
                                              : props.competitionKey === 'nl_johan_cruyff_shield'
                                                ? club.league === 'nl_eredivisie'
                                                : props.competitionKey === 'nl_o21'
                                                  ? club.league === 'nl_o21'
                                                  : props.competitionKey === 'kr_korea_cup'
                                                    ? club.league.startsWith('kr_') && !club.isReserveTeam
                                                    : props.competitionKey === 'kr_super_cup'
                                                      ? club.league === 'kr_k_league_1'
                                      : props.competitionKey === 'sa_kings_cup'
                                        ? club.league.startsWith('sa_')
                                        : props.competitionKey === 'sa_super_cup'
                                          ? club.league === 'sa_pro_league'
                                          : props.competitionKey === 'ma_coupe_du_trone' || props.competitionKey === 'ma_coupe_excellence'
                                            ? club.league.startsWith('ma_')
                                            : props.competitionKey === 'ar_copa_argentina' || props.competitionKey === 'ar_trofeo_campeones' || props.competitionKey === 'ar_supercopa_argentina' || props.competitionKey === 'ar_supercopa_internacional' || props.competitionKey === 'ar_liga_profesional' || props.competitionKey === 'ar_primera_nacional'
                                              ? club.league.startsWith('ar_') && club.league !== 'ar_proyeccion'
                                              : props.competitionKey === 'ar_proyeccion'
                                                ? club.league === 'ar_proyeccion'
                                                : props.competitionKey === 'br_cbf_u20'
                            ? club.league === 'br_cbf_u20'
                            : props.competitionKey === 'id_epa_one_u20'
                      ? club.league === 'id_epa_one_u20'
                      : props.competitionKey === 'jp_prince_takamado_u18'
                        ? club.league === 'jp_prince_takamado_u18'
                        : club.league === props.competitionKey
      if (!matchesLeague) return null
      if (groupFilter.value !== 'all') {
        if (props.competitionKey === 'en_national_league_6' || props.competitionKey === 'es_primera_federacion' || props.competitionKey === 'it_serie_c') {
          if (club.league !== groupFilter.value) return null
        } else if (club.group !== groupFilter.value) {
          return null
        }
      }
      if (q && !p.name.toLowerCase().includes(q) && !club.name.toLowerCase().includes(q)) return null

      const bd = isCup.value ? p.seasonBreakdown.cup : p.seasonBreakdown.league
      if (!bd || bd.apps <= 0) return null

      const goals =
        p.position !== 'GK'
          ? bd.goalsOrConceded
          : isCup.value
            ? p.stats.cupGoals
            : Math.max(0, p.stats.goals - p.stats.cupGoals)
      const assists = bd.assists
      const yellow = bd.yellow
      const red = bd.red
      const minutes = bd.minutes ?? p.stats.minutes
      const avgRating = bd.apps > 0 ? bd.ratingSum / bd.apps : 0
      const cleanSheets = bd.cleanSheets ?? (p.position === 'GK' && !isCup.value ? p.stats.cleanSheets : 0)

      return {
        player: p,
        club,
        apps: bd.apps,
        minutes,
        goals,
        assists,
        yellow,
        red,
        avgRating,
        cleanSheets,
        isUserClub: p.clubId === store.manager.clubId,
      }
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
})

const minAppsForRating = computed(() => {
  const maxApps = baseRows.value.reduce((mx, r) => Math.max(mx, r.apps), 0)
  return Math.max(1, Math.floor(maxApps * 0.35))
})

const sortedRows = computed(() => {
  const rows = [...baseRows.value]
  if (activeTab.value === 'goals') {
    return rows
      .filter((r) => r.goals > 0)
      .sort((a, b) => b.goals - a.goals || a.minutes - b.minutes || a.apps - b.apps || b.player.overall - a.player.overall)
      .slice(0, 50)
  }
  if (activeTab.value === 'assists') {
    return rows
      .filter((r) => r.assists > 0)
      .sort((a, b) => b.assists - a.assists || a.apps - b.apps || b.avgRating - a.avgRating)
      .slice(0, 50)
  }
  if (activeTab.value === 'rating') {
    return rows
      .filter((r) => r.apps >= minAppsForRating.value)
      .sort((a, b) => b.avgRating - a.avgRating || b.apps - a.apps)
      .slice(0, 50)
  }
  if (activeTab.value === 'yellow') {
    return rows
      .filter((r) => r.yellow > 0)
      .sort((a, b) => b.yellow - a.yellow || b.red - a.red || a.apps - b.apps)
      .slice(0, 50)
  }
  if (activeTab.value === 'red') {
    return rows
      .filter((r) => r.red > 0)
      .sort((a, b) => b.red - a.red || b.yellow - a.yellow || a.apps - b.apps)
      .slice(0, 50)
  }
  // clean_sheet (GK only)
  return rows
    .filter((r) => r.player.position === 'GK')
    .sort((a, b) => b.cleanSheets - a.cleanSheets || b.avgRating - a.avgRating || a.apps - b.apps)
    .slice(0, 50)
})

const primaryStatHeader = computed(() => {
  switch (activeTab.value) {
    case 'goals':
      return 'Gol'
    case 'assists':
      return 'Asis'
    case 'rating':
      return 'Rating'
    case 'yellow':
      return 'Kuning'
    case 'red':
      return 'Merah'
    case 'clean_sheet':
      return 'Clean Sheet'
  }
})
</script>

<template>
  <div class="space-y-4">
    <!-- 6 Sub-tabs -->
    <div class="flex flex-wrap items-center gap-1.5">
      <button
        v-for="tab in statTabs"
        :key="tab.id"
        @click="activeTab = tab.id"
        :class="[
          'px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer inline-flex items-center gap-1.5',
          activeTab === tab.id
            ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
            : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
        ]"
      >
        <Target v-if="tab.id === 'goals'" class="w-3.5 h-3.5" />
        <Sparkles v-else-if="tab.id === 'assists'" class="w-3.5 h-3.5" />
        <Award v-else-if="tab.id === 'rating'" class="w-3.5 h-3.5" />
        <Shield v-else-if="tab.id === 'clean_sheet'" class="w-3.5 h-3.5" />
        <AlertTriangle v-else class="w-3.5 h-3.5" />
        {{ tab.label }}
      </button>
    </div>

    <!-- Filter bar: Group pills + Search -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap items-center gap-1.5">
        <button
          v-for="grp in groupOptions"
          :key="grp.id"
          @click="groupFilter = grp.id"
          :class="[
            'px-2.5 py-1 rounded-md text-[11px] font-semibold border transition cursor-pointer',
            groupFilter === grp.id
              ? 'bg-sky-500/20 border-sky-500 text-sky-300'
              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200',
          ]"
        >
          {{ grp.label }}
        </button>
        <span v-if="activeTab === 'rating'" class="text-[11px] text-slate-400 ml-1">
          *Minimal tampil {{ minAppsForRating }} laga (35% laga berjalan)
        </span>
        <span v-else-if="activeTab === 'clean_sheet'" class="text-[11px] text-slate-400 ml-1">
          *Khusus posisi Kiper (GK)
        </span>
      </div>

      <div class="relative w-full sm:w-64">
        <Search class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Cari nama pemain / klub..."
          class="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#111927] border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
        />
      </div>
    </div>

    <!-- Stats Table -->
    <div class="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-xs">
          <thead>
            <tr class="text-slate-400 border-b border-slate-800 bg-slate-900/50">
              <th class="py-3 px-4 text-left w-12">Rank</th>
              <th class="py-3 px-4 text-left">Pemain</th>
              <th class="py-3 px-4 text-left">Klub</th>
              <th class="py-3 px-4 text-center">Posisi</th>
              <th class="py-3 px-4 text-center">Main</th>
              <th class="py-3 px-4 text-right">{{ primaryStatHeader }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/60">
            <tr v-if="sortedRows.length === 0">
              <td colspan="6" class="py-10 text-center text-slate-500">
                Belum ada data statistik {{ primaryStatHeader.toLowerCase() }} untuk kompetisi ini.
              </td>
            </tr>
            <tr
              v-for="(row, idx) in sortedRows"
              :key="row.player.id"
              :class="[
                'transition',
                row.isUserClub ? 'bg-emerald-500/10 hover:bg-emerald-500/15' : 'hover:bg-slate-800/40',
              ]"
            >
              <td class="py-2.5 px-4 font-bold text-slate-400">{{ idx + 1 }}</td>
              <td class="py-2.5 px-4">
                <button
                  @click="emit('viewPlayer', row.player.id)"
                  :class="[
                    'font-semibold hover:text-emerald-400 text-left cursor-pointer inline-flex items-center gap-1.5',
                    row.isUserClub ? 'text-emerald-300' : 'text-white',
                  ]"
                >
                  <CountryFlag :country="row.player.nationality" size="xs" />
                  <span>{{ row.player.name }}</span>
                </button>
              </td>
              <td class="py-2.5 px-4">
                <button
                  @click="row.club.id !== store.manager.clubId && emit('viewClub', row.club.id)"
                  :class="[
                    'inline-flex items-center gap-2 text-left',
                    row.club.id !== store.manager.clubId ? 'hover:text-emerald-400 cursor-pointer' : '',
                  ]"
                >
                  <ClubBadge :club="row.club" size="xs" />
                  <span class="text-slate-200">{{ row.club.name }}</span>
                  <span
                    v-if="row.club.group"
                    class="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 text-[10px]"
                  >
                    {{ row.club.group }}
                  </span>
                </button>
              </td>
              <td class="py-2.5 px-4 text-center">
                <span :class="['px-1.5 py-0.5 rounded text-[10px] font-bold border', getPositionBadgeClass(row.player.position)]">
                  {{ row.player.position }}
                </span>
              </td>
              <td class="py-2.5 px-4 text-center text-slate-300">{{ row.apps }}</td>
              <td class="py-2.5 px-4 text-right font-extrabold">
                <span v-if="activeTab === 'goals'" class="text-emerald-400">{{ row.goals }}</span>
                <span v-else-if="activeTab === 'assists'" class="text-sky-400">{{ row.assists }}</span>
                <span v-else-if="activeTab === 'rating'" :class="getRatingColorClass(row.avgRating)">
                  {{ row.avgRating.toFixed(2) }}
                </span>
                <span v-else-if="activeTab === 'yellow'" class="text-amber-400">{{ row.yellow }}</span>
                <span v-else-if="activeTab === 'red'" class="text-rose-400">{{ row.red }}</span>
                <span v-else class="text-teal-400">{{ row.cleanSheets }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
