<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useGameStore } from '../stores/gameStore'
import type { AwardCategoryKey, CompetitionSeasonAward, TopXIEntry } from '../types/game'
import { getPositionBadgeClass, getRatingColorClass } from '../utils/formatters'
import ClubBadge from './ClubBadge.vue'
import { Trophy, Target, Sparkles, Shield, Star, Award, User } from 'lucide-vue-next'

const props = defineProps<{
  awards?: CompetitionSeasonAward[]
  initialCompetition?: AwardCategoryKey
  hideCompetitionTabs?: boolean
}>()

const emit = defineEmits<{
  (e: 'viewPlayer', playerId: string): void
  (e: 'viewClub', clubId: string): void
}>()

const store = useGameStore()

const compOptions: Array<{ id: AwardCategoryKey; label: string }> = [
  { id: 'super_league', label: 'Super League' },
  { id: 'championship', label: 'Championship' },
  { id: 'liga_nusantara', label: 'Liga Nusantara' },
  { id: 'ileague_cup', label: 'I.League Cup' },
  { id: 'en_premier_league', label: 'Premier League' },
  { id: 'en_championship', label: 'EFL Championship' },
  { id: 'en_league_one', label: 'EFL League One' },
  { id: 'en_league_two', label: 'EFL League Two' },
  { id: 'en_national_league', label: 'National League' },
  { id: 'en_national_league_6', label: 'National League North / South' },
  { id: 'en_fa_cup', label: 'FA Cup' },
  { id: 'en_carabao_cup', label: 'Carabao Cup' },
  { id: 'jp_j1_league', label: 'J1 League' },
  { id: 'jp_j2_league', label: 'J2 League' },
  { id: 'jp_j3_league', label: 'J3 League' },
  { id: 'jp_jfl', label: 'Japan Football League (JFL)' },
  { id: 'jp_jleague_cup', label: 'J.League Cup' },
  { id: 'jp_emperors_cup', label: "Emperor's Cup" },
  { id: 'jp_prince_takamado_u18', label: 'Prince Takamado U18 Premier League' },
  { id: 'id_epa_one_u20', label: 'EPA One U20' },
  { id: 'es_laliga', label: 'LaLiga' },
  { id: 'es_laliga2', label: 'LaLiga2' },
  { id: 'es_primera_fed_g1', label: 'Primera Federación - Grupo I' },
  { id: 'es_primera_fed_g2', label: 'Primera Federación - Grupo II' },
  { id: 'es_supercopa', label: 'Supercopa de España' },
  { id: 'es_copa_del_rey', label: 'Copa del Rey' },
  { id: 'br_serie_a', label: 'Série A (Brasileirão)' },
  { id: 'br_serie_b', label: 'Série B' },
  { id: 'br_serie_c', label: 'Série C' },
  { id: 'br_copa_do_brasil', label: 'Copa do Brasil' },
  { id: 'br_supercopa', label: 'Supercopa do Brasil' },
  { id: 'br_cbf_u20', label: 'CBF Brasileiro U20' },
  { id: 'it_serie_a', label: 'Serie A' },
  { id: 'it_serie_b', label: 'Serie B' },
  { id: 'it_serie_c_a', label: 'Serie C - Girone A' },
  { id: 'it_serie_c_b', label: 'Serie C - Girone B' },
  { id: 'it_serie_c_c', label: 'Serie C - Girone C' },
  { id: 'it_coppa_italia', label: 'Coppa Italia' },
  { id: 'it_supercoppa', label: 'Supercoppa Italiana' },
  { id: 'it_primavera_1', label: 'Primavera 1' },
  { id: 'de_bundesliga', label: 'Bundesliga' },
  { id: 'de_2_bundesliga', label: '2. Bundesliga' },
  { id: 'de_3_liga', label: '3. Liga' },
  { id: 'de_dfb_pokal', label: 'DFB-Pokal' },
  { id: 'de_dfl_supercup', label: 'DFL-Supercup' },
  { id: 'de_u19_nachwuchsliga', label: 'U19 DFB-Nachwuchsliga' },
  { id: 'fr_ligue_1', label: 'Ligue 1' },
  { id: 'fr_ligue_2', label: 'Ligue 2' },
  { id: 'fr_ligue_3', label: 'Ligue 3' },
  { id: 'fr_national_1', label: 'Championnat National 1' },
  { id: 'fr_coupe_de_france', label: 'Coupe de France' },
  { id: 'fr_trophee_des_champions', label: 'Trophée des Champions' },
  { id: 'fr_national_u19', label: 'Championnat National U19' },
  { id: 'nl_eredivisie', label: 'Eredivisie' },
  { id: 'nl_eerste_divisie', label: 'Eerste Divisie' },
  { id: 'nl_tweede_divisie', label: 'Tweede Divisie' },
  { id: 'nl_knvb_beker', label: 'KNVB Beker' },
  { id: 'nl_johan_cruyff_shield', label: 'Johan Cruyff Shield' },
  { id: 'nl_o21', label: 'O21 Divisie 1' },
  { id: 'kr_k_league_1', label: 'K League 1' },
  { id: 'kr_k_league_2', label: 'K League 2' },
  { id: 'kr_k3_league', label: 'K3 League' },
  { id: 'kr_k4_league', label: 'K4 League' },
  { id: 'kr_korea_cup', label: 'Korea Cup' },
  { id: 'kr_super_cup', label: 'Korean Super Cup' },
  { id: 'sa_pro_league', label: 'Saudi Pro League' },
  { id: 'sa_first_division', label: 'Saudi First Division League' },
  { id: 'sa_kings_cup', label: "King's Cup" },
  { id: 'sa_super_cup', label: 'Saudi Super Cup' },
  { id: 'ma_botola_pro', label: 'Botola Pro Inwi' },
  { id: 'ma_botola_2', label: 'Botola Pro 2' },
  { id: 'ma_coupe_du_trone', label: 'Coupe du Trône' },
  { id: 'ma_coupe_excellence', label: "Coupe d'Excellence" },
  { id: 'ar_liga_profesional', label: 'Liga Profesional de Fútbol' },
  { id: 'ar_primera_nacional', label: 'Primera Nacional' },
  { id: 'ar_copa_argentina', label: 'Copa Argentina' },
  { id: 'ar_trofeo_campeones', label: 'Trofeo de Campeones' },
  { id: 'ar_supercopa_argentina', label: 'Supercopa Argentina' },
  { id: 'ar_supercopa_internacional', label: 'Supercopa Internacional' },
  { id: 'ar_proyeccion', label: 'Copa LPF Proyección Clausura' },
]

const selectedComp = ref<AwardCategoryKey>(props.initialCompetition ?? 'super_league')
const sourceAwards = computed(() => props.awards ?? store.seasonAwards)

const availableSeasons = computed(() => {
  const seen = new Set<string>()
  const list: string[] = []
  for (const a of sourceAwards.value) {
    if (!seen.has(a.season)) {
      seen.add(a.season)
      list.push(a.season)
    }
  }
  return list
})

const selectedSeason = ref<string>(availableSeasons.value[0] ?? store.seasonLabel)

watch(
  () => props.initialCompetition,
  (val) => {
    if (val) selectedComp.value = val
  }
)

watch(
  availableSeasons,
  (list) => {
    if (list.length > 0 && !list.includes(selectedSeason.value)) {
      selectedSeason.value = list[0]
    }
  },
  { immediate: true }
)

function resolveAwardArchiveKey(comp?: string): AwardCategoryKey {
  if (!comp) return 'super_league'
  if (comp === 'kr_k_league_1_final_a' || comp === 'kr_k_league_1_final_b') return 'kr_k_league_1'
  if (comp === 'fr_national_1_a' || comp === 'fr_national_1_b' || comp === 'fr_national_1_c') return 'fr_national_1'
  if (comp === 'it_serie_c') return 'it_serie_c_a'
  return comp as AwardCategoryKey
}

const effectiveComp = computed(() =>
  resolveAwardArchiveKey(
    props.hideCompetitionTabs && props.initialCompetition
      ? props.initialCompetition
      : selectedComp.value
  )
)

const activeAward = computed(() =>
  sourceAwards.value.find(
    (a) => a.competition === effectiveComp.value && a.season === selectedSeason.value
  )
)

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
    forwards: [xi[8], xi[9], xi[10]] as TopXIEntry[],
    midfielders: [xi[5], xi[6], xi[7]] as TopXIEntry[],
    defenders: [xi[1], xi[2], xi[3], xi[4]] as TopXIEntry[],
    gk: [xi[0]] as TopXIEntry[],
  }
})
</script>

<template>
  <div class="space-y-4">
    <!-- Controls: Season Selector + Competition Tabs -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div v-if="!hideCompetitionTabs" class="flex flex-wrap gap-1.5">
        <button
          v-for="c in compOptions"
          :key="c.id"
          @click="selectedComp = c.id"
          :class="[
            'px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
            selectedComp === c.id
              ? 'bg-amber-500/20 border-amber-500 text-amber-300'
              : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
          ]"
        >
          {{ c.label }}
        </button>
      </div>

      <div v-if="availableSeasons.length > 0" class="flex items-center gap-2 text-xs">
        <span class="text-slate-400">Musim:</span>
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
      Belum ada arsip Awarding akhir musim untuk kompetisi ini. Selesaikan musim terlebih dahulu untuk melihat daftar pemenang dan Top XI.
    </div>

    <template v-else>
      <!-- 5 Individual Award Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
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
            <div class="flex items-center gap-1.5 text-[11px] text-slate-400">
              <ClubBadge :club="store.clubMap[activeAward.topScorer.clubId]" size="xs" />
              <span class="truncate">{{ activeAward.topScorer.clubName }}</span>
            </div>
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
            <div class="flex items-center gap-1.5 text-[11px] text-slate-400">
              <ClubBadge :club="store.clubMap[activeAward.topAssist.clubId]" size="xs" />
              <span class="truncate">{{ activeAward.topAssist.clubName }}</span>
            </div>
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
            <div class="flex items-center gap-1.5 text-[11px] text-slate-400">
              <ClubBadge :club="store.clubMap[activeAward.bestPlayer.clubId]" size="xs" />
              <span class="truncate">{{ activeAward.bestPlayer.clubName }}</span>
            </div>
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
            <div class="flex items-center gap-1.5 text-[11px] text-slate-400">
              <ClubBadge :club="store.clubMap[activeAward.bestGoalkeeper.clubId]" size="xs" />
              <span class="truncate">{{ activeAward.bestGoalkeeper.clubName }}</span>
            </div>
            <div class="text-xs font-extrabold text-teal-300">
              {{ activeAward.bestGoalkeeper.cleanSheets ?? 0 }} CS • {{ activeAward.bestGoalkeeper.avgRating.toFixed(2) }}
            </div>
          </template>
          <div v-else class="text-xs text-slate-500">—</div>
        </div>

        <!-- Pemain U-23 Terbaik -->
        <div class="p-3.5 rounded-xl bg-slate-900/80 border border-violet-500/30 space-y-2">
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
            <div class="flex items-center gap-1.5 text-[11px] text-slate-400">
              <ClubBadge :club="store.clubMap[activeAward.bestU23.clubId]" size="xs" />
              <span class="truncate">{{ activeAward.bestU23.clubName }}</span>
            </div>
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
            Top XI {{ activeAward.competitionLabel }} ({{ activeAward.season }}) — Formasi 4-3-3
          </div>
          <span class="text-[11px] text-slate-400">Team of the Season</span>
        </div>

        <div class="relative rounded-2xl bg-gradient-to-b from-emerald-950/70 via-emerald-900/40 to-emerald-950/70 border border-emerald-500/30 p-4 sm:p-6 space-y-5 overflow-hidden">
          <!-- Pitch markings -->
          <div class="pointer-events-none absolute inset-x-8 top-1/2 h-px bg-emerald-400/20"></div>
          <div class="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border border-emerald-400/20"></div>

          <!-- Forwards (3) -->
          <div class="relative z-10 grid grid-cols-3 gap-2 sm:gap-4 max-w-2xl mx-auto">
            <div
              v-for="p in xiRows.forwards"
              :key="p.playerId"
              class="p-2.5 rounded-xl bg-slate-950/85 border border-slate-700/80 text-center space-y-1 shadow-lg"
            >
              <div class="flex items-center justify-center gap-1.5">
                <div class="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300">
                  <User class="w-4 h-4" />
                </div>
                <ClubBadge :club="store.clubMap[p.clubId]" size="xs" />
              </div>
              <button
                @click="emit('viewPlayer', p.playerId)"
                class="text-[11px] font-bold text-white hover:text-emerald-400 truncate block w-full cursor-pointer"
              >
                {{ p.playerName }}
              </button>
              <div class="flex items-center justify-center gap-1 text-[10px]">
                <span :class="['px-1 rounded font-bold border', getPositionBadgeClass(p.position)]">{{ p.slotLabel }}</span>
                <span :class="['font-extrabold', getRatingColorClass(p.avgRating)]">{{ p.avgRating.toFixed(2) }}</span>
              </div>
            </div>
          </div>

          <!-- Midfielders (3) -->
          <div class="relative z-10 grid grid-cols-3 gap-2 sm:gap-4 max-w-2xl mx-auto">
            <div
              v-for="p in xiRows.midfielders"
              :key="p.playerId"
              class="p-2.5 rounded-xl bg-slate-950/85 border border-slate-700/80 text-center space-y-1 shadow-lg"
            >
              <div class="flex items-center justify-center gap-1.5">
                <div class="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300">
                  <User class="w-4 h-4" />
                </div>
                <ClubBadge :club="store.clubMap[p.clubId]" size="xs" />
              </div>
              <button
                @click="emit('viewPlayer', p.playerId)"
                class="text-[11px] font-bold text-white hover:text-emerald-400 truncate block w-full cursor-pointer"
              >
                {{ p.playerName }}
              </button>
              <div class="flex items-center justify-center gap-1 text-[10px]">
                <span :class="['px-1 rounded font-bold border', getPositionBadgeClass(p.position)]">{{ p.slotLabel }}</span>
                <span :class="['font-extrabold', getRatingColorClass(p.avgRating)]">{{ p.avgRating.toFixed(2) }}</span>
              </div>
            </div>
          </div>

          <!-- Defenders (4) -->
          <div class="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 max-w-3xl mx-auto">
            <div
              v-for="p in xiRows.defenders"
              :key="p.playerId"
              class="p-2.5 rounded-xl bg-slate-950/85 border border-slate-700/80 text-center space-y-1 shadow-lg"
            >
              <div class="flex items-center justify-center gap-1.5">
                <div class="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300">
                  <User class="w-4 h-4" />
                </div>
                <ClubBadge :club="store.clubMap[p.clubId]" size="xs" />
              </div>
              <button
                @click="emit('viewPlayer', p.playerId)"
                class="text-[11px] font-bold text-white hover:text-emerald-400 truncate block w-full cursor-pointer"
              >
                {{ p.playerName }}
              </button>
              <div class="flex items-center justify-center gap-1 text-[10px]">
                <span :class="['px-1 rounded font-bold border', getPositionBadgeClass(p.position)]">{{ p.slotLabel }}</span>
                <span :class="['font-extrabold', getRatingColorClass(p.avgRating)]">{{ p.avgRating.toFixed(2) }}</span>
              </div>
            </div>
          </div>

          <!-- Goalkeeper (1) -->
          <div class="relative z-10 flex justify-center">
            <div
              v-for="p in xiRows.gk"
              :key="p.playerId"
              class="w-44 p-2.5 rounded-xl bg-slate-950/85 border border-amber-500/40 text-center space-y-1 shadow-lg"
            >
              <div class="flex items-center justify-center gap-1.5">
                <div class="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-amber-300">
                  <User class="w-4 h-4" />
                </div>
                <ClubBadge :club="store.clubMap[p.clubId]" size="xs" />
              </div>
              <button
                @click="emit('viewPlayer', p.playerId)"
                class="text-[11px] font-bold text-white hover:text-emerald-400 truncate block w-full cursor-pointer"
              >
                {{ p.playerName }}
              </button>
              <div class="flex items-center justify-center gap-1 text-[10px]">
                <span :class="['px-1 rounded font-bold border', getPositionBadgeClass(p.position)]">{{ p.slotLabel }}</span>
                <span :class="['font-extrabold', getRatingColorClass(p.avgRating)]">{{ p.avgRating.toFixed(2) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
