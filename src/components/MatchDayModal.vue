<script setup lang="ts">
import { computed, ref } from 'vue'
import { useGameStore } from '../stores/gameStore'
import type { SeasonSummary } from '../types/game'
import { getRatingColorClass } from '../utils/formatters'
import ClubBadge from './ClubBadge.vue'
import SeasonAwardsView from './SeasonAwardsView.vue'
import { X, Trophy, Activity, Award, Star } from 'lucide-vue-next'

const emit = defineEmits<{
  (e: 'close'): void
}>()

const store = useGameStore()
const seasonSummary = ref<SeasonSummary | null>(null)
const lineupTab = ref<'home' | 'away'>('home')

const latestMatch = computed(() => store.lastMatchResults[store.lastMatchResults.length - 1])

const motmPlayerId = computed(() => {
  const m = latestMatch.value
  if (!m) return ''
  let bestId = ''
  let bestVal = -1
  if (m.playerRatings) {
    for (const [pid, val] of Object.entries(m.playerRatings)) {
      if (val > bestVal) {
        bestVal = val
        bestId = pid
      }
    }
  }
  if (!bestId && m.appearances?.length) {
    for (const app of m.appearances) {
      if (app.rating > bestVal) {
        bestVal = app.rating
        bestId = app.playerId
      }
    }
  }
  return bestId
})

const goalEvents = computed(() => (latestMatch.value?.events ?? []).filter((e) => e.type === 'goal'))
const redOrInjuryEvents = computed(() =>
  (latestMatch.value?.events ?? []).filter((e) => e.type === 'red' || e.type === 'injury')
)
const yellowCounts = computed(() => {
  const evs = latestMatch.value?.events ?? []
  return {
    home: evs.filter((e) => e.type === 'yellow' && e.clubId === latestMatch.value?.homeClubId).length,
    away: evs.filter((e) => e.type === 'yellow' && e.clubId === latestMatch.value?.awayClubId).length,
  }
})

const activeAppearances = computed(() => {
  const m = latestMatch.value
  if (!m?.appearances?.length) return []
  const targetClubId = lineupTab.value === 'home' ? m.homeClubId : m.awayClubId
  return m.appearances
    .filter((a) => a.clubId === targetClubId)
    .map((a) => ({
      ...a,
      player: store.players.find((p) => p.id === a.playerId),
    }))
})

function handleProcessSeasonEnd() {
  seasonSummary.value = store.processEndOfSeason()
}
</script>

<template>
  <div class="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
    <div
      :class="[
        'w-full bg-[#101827] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col transition-all',
        seasonSummary ? 'max-w-5xl' : 'max-w-3xl',
      ]"
    >
      <!-- Header -->
      <div class="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
        <div class="flex items-center gap-2 text-sm font-bold text-white">
          <Activity v-if="!store.seasonFinished && !seasonSummary" class="w-4 h-4 text-emerald-400" />
          <Trophy v-else class="w-4 h-4 text-amber-400" />
          <span v-if="seasonSummary">Rekap Akhir Musim {{ seasonSummary.season }}</span>
          <span v-else-if="store.seasonFinished">Musim {{ store.seasonLabel }} Selesai!</span>
          <span v-else-if="latestMatch">Laporan Pertandingan — {{ latestMatch?.roundName }}</span>
          <span v-else>Hasil Pertandingan Pekan Ini</span>
        </div>
        <button @click="emit('close')" class="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer">
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Body -->
      <div class="p-5 overflow-y-auto space-y-4">
        <!-- Season Summary Result -->
        <div v-if="seasonSummary" class="space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/30">
              <div class="text-xs text-emerald-400 font-semibold">Juara Super League</div>
              <div class="text-lg font-bold text-white mt-1">
                {{ store.clubMap[seasonSummary.superLeagueChampionId]?.name ?? '-' }}
              </div>
            </div>
            <div class="p-4 rounded-xl bg-amber-950/30 border border-amber-500/30">
              <div class="text-xs text-amber-400 font-semibold">Juara I.League Cup</div>
              <div class="text-lg font-bold text-white mt-1">
                {{ store.clubMap[seasonSummary.iLeagueCupChampionId]?.name ?? '-' }}
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div class="p-3 rounded-lg bg-slate-900 border border-slate-800">
              <div class="text-slate-400 mb-1">Top Skor</div>
              <div class="font-bold text-white">{{ seasonSummary.topScorer?.name ?? '-' }}</div>
              <div class="text-emerald-400">{{ seasonSummary.topScorer?.goals ?? 0 }} Gol</div>
            </div>
            <div class="p-3 rounded-lg bg-slate-900 border border-slate-800">
              <div class="text-slate-400 mb-1">Top Assist</div>
              <div class="font-bold text-white">{{ seasonSummary.topAssist?.name ?? '-' }}</div>
              <div class="text-sky-400">{{ seasonSummary.topAssist?.assists ?? 0 }} Assist</div>
            </div>
            <div class="p-3 rounded-lg bg-slate-900 border border-slate-800">
              <div class="text-slate-400 mb-1">Pemain Terbaik</div>
              <div class="font-bold text-white">{{ seasonSummary.bestPlayer?.name ?? '-' }}</div>
              <div class="text-amber-400">Avg Rating {{ seasonSummary.bestPlayer?.avgRating ?? '-' }}</div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3 text-xs">
            <div class="p-3 rounded-lg bg-slate-900/70 border border-slate-800">
              <div class="font-semibold text-emerald-400 mb-1">Promosi ke Super League</div>
              <ul class="space-y-0.5 text-slate-300">
                <li v-for="cid in seasonSummary.promotedToSuper" :key="cid">• {{ store.clubMap[cid]?.name }}</li>
              </ul>
            </div>
            <div class="p-3 rounded-lg bg-slate-900/70 border border-slate-800">
              <div class="font-semibold text-rose-400 mb-1">Degradasi ke Championship</div>
              <ul class="space-y-0.5 text-slate-300">
                <li v-for="cid in seasonSummary.relegatedToChampionship" :key="cid">• {{ store.clubMap[cid]?.name }}</li>
              </ul>
            </div>
          </div>

          <p class="text-xs text-slate-400 text-center">
            Semua pemain bertambah umur +1 tahun, nilai pasar diperbarui, dan pemain akademi baru telah dipromosikan (tetap mematuhi batas maksimal skuad liga).
          </p>

          <!-- Awarding Musim & Top XI -->
          <div v-if="seasonSummary.competitionAwards?.length" class="pt-4 border-t border-slate-800 space-y-3">
            <div class="flex items-center gap-2 text-sm font-bold text-amber-300">
              <Trophy class="w-4 h-4" />
              Seremoni Awarding Musim {{ seasonSummary.season }}
            </div>
            <SeasonAwardsView :awards="seasonSummary.competitionAwards" />
          </div>
        </div>

        <!-- End of Season Action Prompt -->
        <div v-else-if="store.seasonFinished" class="text-center space-y-4 py-4">
          <Award class="w-12 h-12 text-amber-400 mx-auto" />
          <div>
            <h3 class="text-lg font-bold text-white">Musim {{ store.seasonLabel }} Telah Berakhir</h3>
            <p class="text-xs text-slate-400 mt-1">
              Proses akhir musim akan menentukan promosi/degradasi 3 kasta, hadiah uang, umur pemain +1, dan regenerasi akademi.
            </p>
          </div>
          <div class="text-xs text-amber-300 font-semibold">
            Format I.League Cup Musim Depan: Grup A–L (1x bertemu) + Gugur 1 Leg
          </div>
          <div>
            <button
              @click="handleProcessSeasonEnd"
              class="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm cursor-pointer"
            >
              Proses Akhir Musim & Lanjut ke {{ store.seasonYear + 1 }}/{{ store.seasonYear + 2 }}
            </button>
          </div>
        </div>

        <!-- Match Result & Live Commentary -->
        <div v-else-if="latestMatch || store.lastWeekSimulatedFixtures.length > 0" class="space-y-4">
          <!-- Scoreboard -->
          <div v-if="latestMatch" class="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
            <div class="flex items-center justify-between gap-4">
            <div class="flex-1 flex items-center justify-end gap-3 text-right">
              <div>
                <div class="text-base font-bold text-white">{{ store.clubMap[latestMatch.homeClubId]?.name }}</div>
                <div class="text-[11px] text-slate-400">Kandang</div>
              </div>
              <ClubBadge :club="store.clubMap[latestMatch.homeClubId]" size="md" />
            </div>
            <div class="px-5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-center">
              <div class="text-2xl font-black text-white tracking-wider">
                {{ latestMatch.homeGoals }} - {{ latestMatch.awayGoals }}
              </div>
              <div v-if="latestMatch.wentToPenalties" class="text-[10px] text-amber-400 font-semibold">
                PEN ({{ latestMatch.homePenalties }} - {{ latestMatch.awayPenalties }})
              </div>
              <div v-else-if="latestMatch.wentToExtraTime" class="text-[10px] text-amber-400 font-semibold">
                AET
              </div>
            </div>
              <div class="flex-1 flex items-center justify-start gap-3 text-left">
                <ClubBadge :club="store.clubMap[latestMatch.awayClubId]" size="md" />
                <div>
                  <div class="text-base font-bold text-white">{{ store.clubMap[latestMatch.awayClubId]?.name }}</div>
                  <div class="text-[11px] text-slate-400">Tandang</div>
                </div>
              </div>
            </div>

            <!-- Goalscorers & Cards/Injuries Strip -->
            <div v-if="goalEvents.length || redOrInjuryEvents.length" class="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div class="flex flex-wrap items-center gap-2 text-emerald-300">
                <span class="text-slate-400 font-semibold">Gol:</span>
                <span v-if="!goalEvents.length" class="text-slate-500">—</span>
                <span
                  v-for="(g, i) in goalEvents"
                  :key="i"
                  class="px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20"
                >
                  ⚽ {{ store.players.find((p) => p.id === g.playerId)?.name ?? 'Pemain' }} {{ g.minute }}'
                </span>
              </div>
              <div v-if="redOrInjuryEvents.length" class="flex flex-wrap items-center gap-2 text-rose-300">
                <span
                  v-for="(ev, i) in redOrInjuryEvents"
                  :key="i"
                  class="px-1.5 py-0.5 rounded bg-rose-500/10 border border-rose-500/20"
                >
                  {{ ev.type === 'red' ? '🟥' : '🚑' }} {{ store.players.find((p) => p.id === ev.playerId)?.name ?? 'Pemain' }} {{ ev.minute }}'
                </span>
              </div>
            </div>
          </div>

          <!-- Match Stats -->
          <div v-if="latestMatch?.stats" class="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-xs">
            <div class="p-2 rounded-lg bg-slate-900/70 border border-slate-800">
              <div class="text-slate-400 text-[10px]">Possession</div>
              <div class="font-bold text-white">{{ latestMatch.stats.homePossession }}% - {{ latestMatch.stats.awayPossession }}%</div>
            </div>
            <div class="p-2 rounded-lg bg-slate-900/70 border border-slate-800">
              <div class="text-slate-400 text-[10px]">Tembakan (On Target)</div>
              <div class="font-bold text-white">
                {{ latestMatch.stats.homeShots }}({{ latestMatch.stats.homeShotsOnTarget }}) - {{ latestMatch.stats.awayShots }}({{ latestMatch.stats.awayShotsOnTarget }})
              </div>
            </div>
            <div class="p-2 rounded-lg bg-slate-900/70 border border-slate-800">
              <div class="text-slate-400 text-[10px]">xG</div>
              <div class="font-bold text-emerald-400">{{ latestMatch.stats.homeXg }} - {{ latestMatch.stats.awayXg }}</div>
            </div>
            <div class="p-2 rounded-lg bg-slate-900/70 border border-slate-800">
              <div class="text-slate-400 text-[10px]">Sepak Pojok</div>
              <div class="font-bold text-white">{{ latestMatch.stats.homeCorners }} - {{ latestMatch.stats.awayCorners }}</div>
            </div>
            <div class="p-2 rounded-lg bg-slate-900/70 border border-slate-800">
              <div class="text-slate-400 text-[10px]">Pelanggaran</div>
              <div class="font-bold text-white">{{ latestMatch.stats.homeFouls ?? '-' }} - {{ latestMatch.stats.awayFouls ?? '-' }}</div>
            </div>
            <div class="p-2 rounded-lg bg-slate-900/70 border border-slate-800">
              <div class="text-slate-400 text-[10px]">Kartu Kuning</div>
              <div class="font-bold text-amber-400">{{ yellowCounts.home }} - {{ yellowCounts.away }}</div>
            </div>
          </div>

          <!-- Daftar Pemain yang Bermain (Starting XI & Pemain Pengganti) -->
          <div v-if="latestMatch?.appearances?.length" class="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <div class="text-xs font-bold text-slate-200">
                Daftar Pemain yang Bermain (Starting XI &amp; Pengganti)
              </div>
              <div class="flex items-center gap-1 bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-[11px]">
                <button
                  @click="lineupTab = 'home'"
                  :class="lineupTab === 'home' ? 'bg-emerald-600 text-white font-semibold' : 'text-slate-400 hover:text-white'"
                  class="px-2.5 py-1 rounded-md transition cursor-pointer"
                >
                  {{ store.clubMap[latestMatch.homeClubId]?.shortName ?? 'Kandang' }}
                </button>
                <button
                  @click="lineupTab = 'away'"
                  :class="lineupTab === 'away' ? 'bg-emerald-600 text-white font-semibold' : 'text-slate-400 hover:text-white'"
                  class="px-2.5 py-1 rounded-md transition cursor-pointer"
                >
                  {{ store.clubMap[latestMatch.awayClubId]?.shortName ?? 'Tandang' }}
                </button>
              </div>
            </div>
            <div class="overflow-x-auto max-h-64 overflow-y-auto">
              <table class="w-full text-left text-xs border-collapse">
                <thead class="text-[10px] uppercase text-slate-400 border-b border-slate-800 sticky top-0 bg-[#101827]">
                  <tr>
                    <th class="py-1.5 pr-2">Pemain</th>
                    <th class="py-1.5 px-2">Status</th>
                    <th class="py-1.5 px-2">Menit</th>
                    <th class="py-1.5 px-2">Gol / Ast / Kartu</th>
                    <th class="py-1.5 pl-2 text-right">Rating</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-800/50">
                  <tr v-for="app in activeAppearances" :key="app.playerId" class="hover:bg-slate-800/30">
                    <td class="py-1.5 pr-2">
                      <span class="font-medium text-slate-100">{{ app.player?.name ?? 'Pemain' }}</span>
                      <span class="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                        {{ app.player?.position }}
                      </span>
                    </td>
                    <td class="py-1.5 px-2">
                      <span
                        :class="app.status === 'Starter' ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' : 'bg-sky-500/15 text-sky-300 border-sky-500/30'"
                        class="text-[10px] px-1.5 py-0.5 rounded border font-semibold"
                      >
                        {{ app.status }}
                      </span>
                    </td>
                    <td class="py-1.5 px-2 font-mono text-[11px] text-slate-200">
                      <span>{{ app.minutesPlayed }}'</span>
                      <span v-if="app.subOutMinute" class="ml-1 text-rose-400 font-semibold">↓ {{ app.subOutMinute }}'</span>
                      <span v-if="app.subInMinute" class="ml-1 text-emerald-400 font-semibold">↑ {{ app.subInMinute }}'</span>
                    </td>
                    <td class="py-1.5 px-2 text-[11px] space-x-1">
                      <span v-if="app.goals > 0" class="text-emerald-300 font-semibold">⚽ {{ app.goals }}</span>
                      <span v-if="app.assists > 0" class="text-sky-300 font-semibold">🅰️ {{ app.assists }}</span>
                      <span v-if="app.yellowCard" title="Kartu Kuning">🟨</span>
                      <span v-if="app.redCard" title="Kartu Merah">🟥</span>
                      <span v-if="!app.goals && !app.assists && !app.yellowCard && !app.redCard" class="text-slate-600">—</span>
                    </td>
                    <td class="py-1.5 pl-2 text-right font-bold">
                      <span class="inline-flex items-center justify-end gap-1">
                        <Star
                          v-if="app.playerId === motmPlayerId"
                          class="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0"
                          title="Man of the Match (MOTM)"
                        />
                        <span :class="getRatingColorClass(app.rating)">{{ app.rating.toFixed(1) }}</span>
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Commentary & Ratings Fallback -->
          <div v-if="latestMatch" class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div :class="latestMatch.appearances?.length ? 'md:col-span-2' : ''" class="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
              <div class="text-xs font-bold text-slate-300 mb-2">Live Commentary</div>
              <div class="space-y-1.5 max-h-48 overflow-y-auto text-xs pr-1">
                <div
                  v-for="(ev, idx) in latestMatch.events"
                  :key="idx"
                  class="flex items-start gap-2 py-1 border-b border-slate-800/50 last:border-0"
                >
                  <span class="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] font-mono text-emerald-400 shrink-0">
                    {{ ev.minute }}'
                  </span>
                  <span :class="ev.type === 'goal' ? 'text-emerald-300 font-semibold' : ev.type === 'injury' ? 'text-rose-400' : 'text-slate-300'">
                    {{ ev.text }}
                  </span>
                </div>
              </div>
            </div>

            <div v-if="!latestMatch.appearances?.length" class="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
              <div class="text-xs font-bold text-slate-300 mb-2">Rating Pemain Klub Anda</div>
              <div class="space-y-1 max-h-48 overflow-y-auto text-xs pr-1">
                <div
                  v-for="p in store.userSquad.filter((pl) => latestMatch?.playerRatings?.[pl.id])"
                  :key="p.id"
                  class="flex items-center justify-between py-1 border-b border-slate-800/50"
                >
                  <span class="text-slate-200 truncate">{{ p.name }} <span class="text-slate-500">({{ p.position }})</span></span>
                  <span class="inline-flex items-center gap-1">
                    <Star
                      v-if="p.id === motmPlayerId"
                      class="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0"
                      title="Man of the Match (MOTM)"
                    />
                    <span :class="getRatingColorClass(latestMatch?.playerRatings?.[p.id] ?? 6.5)">
                      {{ (latestMatch?.playerRatings?.[p.id] ?? 6.5).toFixed(1) }}
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Hasil Pertandingan Pekan Ini -->
          <div v-if="store.lastWeekSimulatedFixtures.length > 0" class="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5 space-y-2">
            <div class="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Hasil Pertandingan Pekan Ini ({{ store.lastWeekSimulatedFixtures.length }} Laga)
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
              <div
                v-for="wf in store.lastWeekSimulatedFixtures.slice(0, 20)"
                :key="wf.id"
                :class="[
                  'px-3 py-2 rounded-lg border text-xs flex items-center justify-between gap-2',
                  wf.homeClubId === store.manager.clubId || wf.awayClubId === store.manager.clubId
                    ? 'bg-emerald-950/30 border-emerald-500/40'
                    : 'bg-slate-950/70 border-slate-800',
                ]"
              >
                <div class="flex items-center gap-1.5 min-w-0 flex-1">
                  <ClubBadge :club="store.clubMap[wf.homeClubId]" size="xs" />
                  <span class="truncate text-slate-200 font-medium">{{ store.clubMap[wf.homeClubId]?.shortName }}</span>
                </div>
                <div class="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 font-black text-white shrink-0">
                  {{ wf.homeGoals }} - {{ wf.awayGoals }}
                </div>
                <div class="flex items-center justify-end gap-1.5 min-w-0 flex-1 text-right">
                  <span class="truncate text-slate-200 font-medium">{{ store.clubMap[wf.awayClubId]?.shortName }}</span>
                  <ClubBadge :club="store.clubMap[wf.awayClubId]" size="xs" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="px-5 py-3 bg-slate-900 border-t border-slate-800 flex justify-end">
        <button @click="emit('close')" class="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white cursor-pointer transition">
          Lanjutkan
        </button>
      </div>
    </div>
  </div>
</template>
