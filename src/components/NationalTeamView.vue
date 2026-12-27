<script setup lang="ts">
import { computed, ref } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { getPositionBadgeClass } from '../utils/formatters'
import { Globe, Play, UserCheck, UserPlus } from 'lucide-vue-next'

const emit = defineEmits<{
  (e: 'viewPlayer', playerId: string): void
}>()

const store = useGameStore()

const nt = computed(() => store.userNationalTeam)
const opponentId = ref(
  store.nationalTeams.find((n) => n.id !== store.manager.nationalTeamId)?.id ?? ''
)
const matchSummary = ref<string | null>(null)

const eligiblePlayers = computed(() => {
  if (!nt.value) return []
  return store.players
    .filter((p) => p.nationality === nt.value!.nationality)
    .sort((a, b) => b.overall - a.overall)
    .slice(0, 40)
})

const calledCount = computed(() => nt.value?.calledPlayerIds.length ?? 0)

const teamMatches = computed(() => {
  if (!nt.value || !store.internationalSystem) return []
  const list = [
    ...store.internationalSystem.tournaments.flatMap((t) => t.matches),
    ...store.internationalSystem.friendlyMatches,
  ]
  return list
    .filter((m) => m.ageGroup === 'Senior' && (m.homeTeamId === nt.value!.id || m.awayTeamId === nt.value!.id))
    .sort((a, b) => a.week - b.week)
})

const teamLookup = computed(() => {
  const map: Record<string, typeof store.nationalTeams[number]> = {}
  for (const t of store.nationalTeams) map[t.id] = t
  return map
})

function handlePlayMatch() {
  if (!opponentId.value) return
  const res = store.playInternationalMatch(opponentId.value)
  matchSummary.value = res.summary
}
</script>

<template>
  <div v-if="nt" class="space-y-4">
    <!-- National Team Header -->
    <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-3.5">
        <div class="w-12 h-12 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-3xl">
          {{ nt.flag }}
        </div>
        <div>
          <h2 class="text-base font-bold text-white flex items-center gap-2">
            {{ nt.name }}
            <span class="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 text-xs font-bold">
              FIFA #{{ nt.fifaRanking }}
            </span>
          </h2>
          <p class="text-xs text-slate-400">Target Federasi: {{ nt.target }}</p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <select v-model="opponentId" class="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white">
          <option v-for="o in store.nationalTeams.filter((n) => n.id !== nt?.id)" :key="o.id" :value="o.id">
            Lawan: {{ o.flag }} {{ o.name }} (#{{ o.fifaRanking }})
          </option>
        </select>
        <button
          @click="handlePlayMatch"
          class="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Play class="w-3.5 h-3.5 fill-current" /> Mainkan Laga Internasional
        </button>
      </div>
    </div>

    <div v-if="matchSummary" class="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-500/40 text-emerald-200 text-xs font-bold flex items-center gap-2">
      <Globe class="w-4 h-4 text-emerald-400" /> Hasil Pertandingan: {{ matchSummary }}
    </div>

    <!-- Jadwal Turnamen & Jendela FIFA Timnas -->
    <div v-if="teamMatches.length > 0" class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-2.5">
      <div class="flex items-center justify-between">
        <div class="text-xs font-bold uppercase tracking-wider text-sky-300">
          Jadwal Resmi & Turnamen ({{ store.seasonLabel }} • Siklus Tahun {{ store.internationalSystem?.cycleYear ?? 1 }}/4)
        </div>
        <span class="text-[11px] text-slate-400">{{ teamMatches.length }} Pertandingan</span>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
        <div
          v-for="m in teamMatches"
          :key="m.id"
          class="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between text-xs gap-2"
        >
          <div class="min-w-0">
            <div class="text-[10px] text-sky-400 font-semibold truncate">{{ m.tournamentName }}</div>
            <div class="text-[10px] text-slate-400">Minggu {{ m.week }} • {{ m.roundName }}</div>
          </div>
          <div class="font-semibold text-white shrink-0">
            {{ teamLookup[m.homeTeamId]?.flag }} {{ teamLookup[m.homeTeamId]?.name }}
            <span class="mx-1 text-emerald-300 font-bold">{{ m.played ? `${m.homeGoals}-${m.awayGoals}` : 'vs' }}</span>
            {{ teamLookup[m.awayTeamId]?.name }} {{ teamLookup[m.awayTeamId]?.flag }}
          </div>
        </div>
      </div>
    </div>

    <!-- National Pool & Call-ups (Max 23) -->
    <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
      <div class="px-4 py-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
        <div class="text-xs font-bold uppercase tracking-wider text-slate-300">
          Pemanggilan Pemain ({{ nt.nationality }})
        </div>
        <span class="text-xs font-bold text-sky-400">Skuad Timnas: {{ calledCount }}/23</span>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-xs text-left">
          <thead class="bg-slate-900/60 text-slate-400 uppercase text-[10px] border-b border-slate-800">
            <tr>
              <th class="py-2 px-3">Pos</th>
              <th class="py-2 px-3">Nama Pemain</th>
              <th class="py-2 px-3">Klub</th>
              <th class="py-2 px-3 text-center">Usia</th>
              <th class="py-2 px-3 text-center">OVR</th>
              <th class="py-2 px-3 text-center">Caps / Gol</th>
              <th class="py-2 px-3 text-right">Status Timnas</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/60">
            <tr v-for="p in eligiblePlayers" :key="p.id" class="hover:bg-slate-800/40">
              <td class="py-2 px-3">
                <span :class="['px-2 py-0.5 rounded text-[10px] font-bold border', getPositionBadgeClass(p.position)]">
                  {{ p.position }}
                </span>
              </td>
              <td class="py-2 px-3">
                <button @click="emit('viewPlayer', p.id)" class="font-semibold text-white hover:text-emerald-400 cursor-pointer">
                  {{ p.name }}
                </button>
              </td>
              <td class="py-2 px-3 text-slate-300">{{ p.clubId ? store.clubMap[p.clubId]?.name : 'Free Agent' }}</td>
              <td class="py-2 px-3 text-center">{{ p.age }}</td>
              <td class="py-2 px-3 text-center font-bold text-white">{{ p.overall }}</td>
              <td class="py-2 px-3 text-center text-slate-300">{{ p.nationalCaps }} / {{ p.nationalGoals }}</td>
              <td class="py-2 px-3 text-right">
                <button
                  @click="store.toggleNationalCallUp(p.id)"
                  :class="[
                    'px-2.5 py-1 rounded text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer',
                    nt.calledPlayerIds.includes(p.id)
                      ? 'bg-emerald-600/20 border border-emerald-500/40 text-emerald-300'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-300',
                  ]"
                >
                  <UserCheck v-if="nt.calledPlayerIds.includes(p.id)" class="w-3 h-3" />
                  <UserPlus v-else class="w-3 h-3" />
                  {{ nt.calledPlayerIds.includes(p.id) ? 'Dipanggil' : 'Panggil' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
