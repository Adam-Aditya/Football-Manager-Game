<script setup lang="ts">
import { computed, ref } from 'vue'
import { useGameStore } from '../stores/gameStore'
import type { CupRoundKey } from '../types/game'
import { formatMoney } from '../utils/formatters'
import { CUP_ROUND_LABELS, sortStandings } from '../utils/scheduleEngine'
import ClubBadge from './ClubBadge.vue'
import { Trophy, Flame, ShieldCheck, Grid, GitBranch } from 'lucide-vue-next'

const emit = defineEmits<{
  (e: 'viewClub', clubId: string): void
  (e: 'viewPlayer', playerId: string): void
}>()

const store = useGameStore()

const mainTab = ref<'groups' | 'knockout'>('groups')
const selectedRound = ref<CupRoundKey>('round_of_12')
const rounds: CupRoundKey[] = ['round_of_12', 'quarter_final', 'semi_final', 'final']

const tiesForRound = computed(() =>
  store.cup.ties
    .filter((t) => t.round === selectedRound.value)
    .map((t) => {
      const fx = t.fixtureId ? store.fixtures.find((f) => f.id === t.fixtureId) : undefined
      if (!fx || !fx.played) return t
      const winId = fx.winnerClubId ?? t.winnerClubId
      const loseId = winId ? (winId === fx.homeClubId ? fx.awayClubId : fx.homeClubId) : t.loserClubId
      return {
        ...t,
        homeGoals: fx.homeGoals ?? t.homeGoals,
        awayGoals: fx.awayGoals ?? t.awayGoals,
        extraTimePlayed: fx.wentToExtraTime ?? t.extraTimePlayed,
        penaltiesPlayed: fx.wentToPenalties ?? t.penaltiesPlayed,
        penHome: fx.homePenalties ?? t.penHome,
        penAway: fx.awayPenalties ?? t.penAway,
        winnerClubId: winId,
        loserClubId: loseId,
      }
    })
)

const cupTopScorers = computed(() =>
  [...store.players]
    .filter((p) => p.stats.cupGoals > 0)
    .sort((a, b) => b.stats.cupGoals - a.stats.cupGoals)
    .slice(0, 6)
)

function openClub(clubId: string | null) {
  if (clubId && clubId !== store.manager.clubId) {
    emit('viewClub', clubId)
  }
}

function getGroupMatches(fixtureIds: string[]) {
  return fixtureIds
    .map((id) => store.fixtures.find((f) => f.id === id))
    .filter((f): f is NonNullable<typeof f> => Boolean(f))
}
</script>

<template>
  <div class="space-y-4">
    <!-- I.League Cup Header Banner -->
    <div class="bg-gradient-to-r from-amber-950/40 via-[#111927] to-[#111927] border border-amber-500/30 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
          <Trophy class="w-5 h-5" />
        </div>
        <div>
          <h2 class="text-sm font-bold text-white">I.League Cup {{ store.seasonLabel }} (38 Klub)</h2>
          <p class="text-xs text-slate-400">
            2 Bye 8 Besar (Rank 1–2 Super League) + 36 Klub Fase Grup (Grup A–L) • Gugur 1 Leg • Hadiah Juara: {{ formatMoney(4_500_000_000, store.currency) }}
          </p>
        </div>
      </div>

      <div v-if="store.cup.championClubId" class="px-3.5 py-2 rounded-lg bg-amber-500/20 border border-amber-500/40 text-xs font-bold text-amber-300 flex items-center gap-2">
        <ShieldCheck class="w-4 h-4" />
        Juara: {{ store.clubMap[store.cup.championClubId]?.name }}
      </div>
    </div>

    <!-- 2 Main Tabs: Fase Grup (A-L) & Babak Gugur (Bracket) -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex gap-2">
        <button
          @click="mainTab = 'groups'"
          :class="[
            'px-4 py-2 rounded-lg text-xs font-bold border flex items-center gap-2 cursor-pointer transition',
            mainTab === 'groups'
              ? 'bg-amber-500/20 border-amber-500 text-amber-300'
              : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-white',
          ]"
        >
          <Grid class="w-4 h-4" /> Fase Grup (Grup A – L)
        </button>
        <button
          @click="mainTab = 'knockout'"
          :class="[
            'px-4 py-2 rounded-lg text-xs font-bold border flex items-center gap-2 cursor-pointer transition',
            mainTab === 'knockout'
              ? 'bg-amber-500/20 border-amber-500 text-amber-300'
              : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-white',
          ]"
        >
          <GitBranch class="w-4 h-4" /> Babak Gugur (12 Besar → Final)
        </button>
      </div>

      <!-- 2 Auto-Bye Teams Info -->
      <div class="flex items-center gap-2 text-[11px] bg-[#111927] border border-slate-800 px-3 py-1.5 rounded-lg">
        <span class="text-slate-400">Otomatis 8 Besar:</span>
        <button
          v-for="byeId in store.cup.byeQuarterFinalClubIds"
          :key="byeId"
          @click="openClub(byeId)"
          class="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-bold hover:underline cursor-pointer"
        >
          <ClubBadge :club="store.clubMap[byeId]" size="xs" />
          {{ store.clubMap[byeId]?.shortName }}
        </button>
      </div>
    </div>

    <!-- TAB 1: FASE GRUP (12 GRUP A-L) -->
    <div v-if="mainTab === 'groups'" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
      <div
        v-for="grp in store.cup.groups"
        :key="grp.name"
        class="bg-[#111927] border border-slate-800 rounded-xl p-3.5 space-y-2.5"
      >
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-amber-300">{{ grp.name }}</span>
          <span class="text-[10px] text-slate-400">Juara Grup → 12 Besar</span>
        </div>

        <table class="w-full text-[11px]">
          <thead>
            <tr class="text-slate-500 border-b border-slate-800">
              <th class="py-1 text-left">Klub</th>
              <th class="py-1 text-center">M</th>
              <th class="py-1 text-center">SG</th>
              <th class="py-1 text-right">Poin</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/60">
            <tr
              v-for="(row, idx) in sortStandings(Object.values(grp.standings))"
              :key="row.clubId"
              :class="[
                idx === 0 ? 'bg-emerald-500/10 text-emerald-200 font-semibold' : 'text-slate-300',
                row.clubId === store.manager.clubId ? 'ring-1 ring-inset ring-emerald-500/40' : '',
              ]"
            >
              <td class="py-1.5">
                <button
                  @click="openClub(row.clubId)"
                  class="flex items-center gap-1.5 text-left hover:text-emerald-400 cursor-pointer max-w-[160px]"
                >
                  <ClubBadge :club="store.clubMap[row.clubId]" size="xs" />
                  <span class="truncate">{{ store.clubMap[row.clubId]?.name }}</span>
                </button>
              </td>
              <td class="py-1.5 text-center">{{ row.played }}</td>
              <td class="py-1.5 text-center">{{ row.goalsFor - row.goalsAgainst }}</td>
              <td class="py-1.5 text-right font-bold text-white">{{ row.points }}</td>
            </tr>
          </tbody>
        </table>

        <!-- Group Matches -->
        <div class="pt-1.5 border-t border-slate-800/80 space-y-1">
          <div
            v-for="fx in getGroupMatches(grp.fixtureIds)"
            :key="fx.id"
            class="flex items-center justify-between text-[10px] text-slate-400"
          >
            <span class="truncate flex-1">{{ store.clubMap[fx.homeClubId]?.shortName }} vs {{ store.clubMap[fx.awayClubId]?.shortName }}</span>
            <span class="font-mono font-bold text-slate-200">
              {{ fx.played ? `${fx.homeGoals} - ${fx.awayGoals}` : `Pekan ${fx.week}` }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 2: BABAK GUGUR (12 BESAR -> 8 BESAR -> SEMIFINAL -> FINAL) -->
    <template v-else>
      <div class="flex flex-wrap gap-1.5">
        <button
          v-for="r in rounds"
          :key="r"
          @click="selectedRound = r"
          :class="[
            'px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer',
            selectedRound === r
              ? 'bg-amber-500/20 border-amber-500 text-amber-300'
              : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
          ]"
        >
          {{ CUP_ROUND_LABELS[r] }}
        </button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div class="lg:col-span-8 bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-3">
          <h3 class="text-xs font-bold uppercase tracking-wider text-slate-300">{{ CUP_ROUND_LABELS[selectedRound] }}</h3>

          <div v-if="tiesForRound.length === 0" class="py-10 text-center text-xs text-slate-500">
            Undian babak ini akan terbuka setelah babak sebelumnya selesai.
          </div>

          <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            <div
              v-for="tie in tiesForRound"
              :key="tie.id"
              :class="[
                'p-3 rounded-xl border text-xs space-y-2',
                tie.homeClubId === store.manager.clubId || tie.awayClubId === store.manager.clubId
                  ? 'bg-emerald-950/20 border-emerald-500/40'
                  : 'bg-slate-900/60 border-slate-800',
              ]"
            >
              <div class="flex items-center justify-between text-[10px] text-slate-400">
                <span>Single Leg #{{ tie.tieIndex + 1 }}</span>
                <span v-if="tie.isGiantKilling" class="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold flex items-center gap-1">
                  <Flame class="w-3 h-3" /> Giant Killing!
                </span>
                <span v-else-if="tie.penaltiesPlayed" class="text-amber-400 font-semibold">
                  Penalti ({{ tie.penHome }}-{{ tie.penAway }})
                </span>
                <span v-else-if="tie.extraTimePlayed" class="text-amber-400 font-semibold">AET</span>
              </div>

              <div class="flex items-center justify-between gap-2">
                <button
                  @click="openClub(tie.homeClubId)"
                  :class="[
                    'flex items-center gap-2 min-w-0 text-left',
                    tie.homeClubId && tie.homeClubId !== store.manager.clubId ? 'hover:text-emerald-400 cursor-pointer' : '',
                    tie.winnerClubId === tie.homeClubId ? 'text-emerald-400 font-bold' : tie.loserClubId === tie.homeClubId ? 'text-slate-500 line-through' : 'text-slate-200',
                  ]"
                >
                  <ClubBadge :club="tie.homeClubId ? store.clubMap[tie.homeClubId] : null" size="xs" />
                  <span class="truncate">{{ tie.homeClubId ? store.clubMap[tie.homeClubId]?.name : 'TBD' }}</span>
                  <span
                    v-if="!tie.isNeutralVenue"
                    class="px-1 py-0.2 rounded bg-sky-500/20 text-sky-300 text-[9px] font-black shrink-0"
                    :title="tie.homeReason"
                  >
                    (H)
                  </span>
                </button>
                <span class="font-mono font-bold text-white shrink-0">{{ tie.homeGoals ?? '-' }}</span>
              </div>

              <div class="flex items-center justify-between gap-2">
                <button
                  @click="openClub(tie.awayClubId)"
                  :class="[
                    'flex items-center gap-2 min-w-0 text-left',
                    tie.awayClubId && tie.awayClubId !== store.manager.clubId ? 'hover:text-emerald-400 cursor-pointer' : '',
                    tie.winnerClubId === tie.awayClubId ? 'text-emerald-400 font-bold' : tie.loserClubId === tie.awayClubId ? 'text-slate-500 line-through' : 'text-slate-200',
                  ]"
                >
                  <ClubBadge :club="tie.awayClubId ? store.clubMap[tie.awayClubId] : null" size="xs" />
                  <span class="truncate">{{ tie.awayClubId ? store.clubMap[tie.awayClubId]?.name : 'TBD' }}</span>
                </button>
                <span class="font-mono font-bold text-white shrink-0">{{ tie.awayGoals ?? '-' }}</span>
              </div>

              <div v-if="tie.homeReason" class="text-[10px] text-slate-400 pt-1 border-t border-slate-800/70">
                {{ tie.homeReason }}
              </div>
            </div>
          </div>
        </div>

        <!-- Cup Top Scorers -->
        <div class="lg:col-span-4 bg-[#111927] border border-slate-800 rounded-xl p-4">
          <h3 class="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3">Top Skor I.League Cup</h3>
          <div v-if="cupTopScorers.length === 0" class="py-8 text-center text-xs text-slate-500">
            Belum ada gol di I.League Cup.
          </div>
          <div v-else class="space-y-2">
            <div
              v-for="(p, i) in cupTopScorers"
              :key="p.id"
              class="flex items-center justify-between p-2 rounded-lg bg-slate-900/70 border border-slate-800 text-xs"
            >
              <div class="min-w-0">
                <button @click="emit('viewPlayer', p.id)" class="font-semibold text-slate-200 hover:text-emerald-400 truncate block text-left cursor-pointer">
                  {{ i + 1 }}. {{ p.name }}
                </button>
                <button
                  v-if="p.clubId"
                  @click="openClub(p.clubId)"
                  class="text-[10px] text-slate-400 hover:text-emerald-400 cursor-pointer"
                >
                  {{ store.clubMap[p.clubId]?.name }}
                </button>
              </div>
              <span class="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">{{ p.stats.cupGoals }}</span>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
