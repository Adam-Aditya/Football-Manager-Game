<script setup lang="ts">
import { computed, ref } from 'vue'
import { POSITIONS } from '../data/positions'
import { useGameStore } from '../stores/gameStore'
import type { Player, TacticalFormation, TacticalMentality } from '../types/game'
import {
  formatMoney,
  getAttrColorClass,
  getPositionBadgeClass,
} from '../utils/formatters'
import {
  Users,
  Sparkles,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  X,
  Tag,
  DollarSign,
} from 'lucide-vue-next'

const emit = defineEmits<{
  (e: 'viewPlayer', playerId: string): void
}>()

const store = useGameStore()

const selectedPlayer = ref<Player | null>(null)
const feedbackMsg = ref<string | null>(null)
const posFilter = ref<string>('ALL')

const club = computed(() => store.userClub)
const squadCap = computed(() => store.userSquadCap)
const startersCount = computed(() => store.userSquad.filter((p) => p.isStarter).length)
const benchCount = computed(() => store.userSquad.filter((p) => p.isBench).length)

const filteredSquad = computed(() => {
  if (posFilter.value === 'ALL') return store.userSquad
  return store.userSquad.filter((p) => p.position === posFilter.value)
})

const formations: TacticalFormation[] = ['4-3-3', '4-2-3-1', '4-4-2', '3-5-2', '5-3-2', '4-1-4-1']
const mentalities: TacticalMentality[] = ['Defensive', 'Balanced', 'Attacking', 'Gegenpress']

function handleToggleStarter(p: Player) {
  const res = store.toggleStarter(p.id)
  if (!res.ok && res.message) {
    feedbackMsg.value = res.message
    setTimeout(() => (feedbackMsg.value = null), 3000)
  }
}

function handleToggleBench(p: Player) {
  const res = store.toggleBench(p.id)
  if (!res.ok && res.message) {
    feedbackMsg.value = res.message
    setTimeout(() => (feedbackMsg.value = null), 3000)
  }
}

function handleSell(p: Player) {
  const res = store.sellPlayerToMarket(p.id)
  feedbackMsg.value = res.message
  if (res.ok) selectedPlayer.value = null
  setTimeout(() => (feedbackMsg.value = null), 3500)
}

function handleRelease(p: Player) {
  const res = store.releasePlayer(p.id)
  feedbackMsg.value = res.message
  if (res.ok) selectedPlayer.value = null
  setTimeout(() => (feedbackMsg.value = null), 3500)
}
</script>

<template>
  <div class="space-y-4">
    <!-- Header & Tactics Bar -->
    <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <div
          :class="[
            'px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-2',
            squadCap.status === 'full'
              ? 'bg-rose-500/15 border-rose-500/50 text-rose-300'
              : squadCap.status === 'warning'
                ? 'bg-amber-500/15 border-amber-500/50 text-amber-300'
                : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300',
          ]"
        >
          <Users class="w-4 h-4" />
          Skuad: {{ squadCap.count }}/{{ squadCap.max }}
          <AlertTriangle v-if="squadCap.status !== 'ok'" class="w-3.5 h-3.5" />
        </div>
        <div class="text-xs text-slate-400">
          Starting XI: <span :class="startersCount === 11 ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'">{{ startersCount }}/11</span>
          <span class="mx-2 text-slate-700">|</span>
          Bangku Cadangan: <span :class="benchCount === 7 ? 'text-sky-400 font-bold' : 'text-amber-400 font-bold'">{{ benchCount }}/7</span>
        </div>
      </div>

      <div v-if="club" class="flex flex-wrap items-center gap-2.5">
        <select
          :value="club.formation"
          @change="store.setClubTactics(($event.target as HTMLSelectElement).value as TacticalFormation, club.mentality)"
          class="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none"
        >
          <option v-for="f in formations" :key="f" :value="f">Formasi {{ f }}</option>
        </select>

        <select
          :value="club.mentality"
          @change="store.setClubTactics(club.formation, ($event.target as HTMLSelectElement).value as TacticalMentality)"
          class="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none"
        >
          <option v-for="m in mentalities" :key="m" :value="m">Mentalitas: {{ m }}</option>
        </select>

        <button
          @click="store.autoPickBestXI()"
          class="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition"
        >
          <Sparkles class="w-3.5 h-3.5" />
          Pilih Best XI
        </button>
      </div>
    </div>

    <div v-if="feedbackMsg" class="px-4 py-2.5 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs font-medium">
      {{ feedbackMsg }}
    </div>

    <!-- Position Filter -->
    <div class="flex flex-wrap items-center gap-1.5">
      <button
        v-for="pos in ['ALL', 'GK', 'CB', 'LB', 'RB', 'DM', 'CM', 'AM', 'WM', 'LW', 'RW', 'ST']"
        :key="pos"
        @click="posFilter = pos"
        :class="[
          'px-2.5 py-1 rounded-md text-[11px] font-semibold border cursor-pointer transition',
          posFilter === pos
            ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200',
        ]"
      >
        {{ pos }}
      </button>
    </div>

    <!-- Squad Table -->
    <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-xs text-left">
          <thead class="bg-slate-900/90 text-slate-400 uppercase text-[10px] border-b border-slate-800">
            <tr>
              <th class="py-2.5 px-3">XI / Sub</th>
              <th class="py-2.5 px-3">Pos</th>
              <th class="py-2.5 px-3">Nama Pemain</th>
              <th class="py-2.5 px-3">Role Taktik</th>
              <th class="py-2.5 px-3 text-center">Usia</th>
              <th class="py-2.5 px-3 text-center">OVR</th>
              <th class="py-2.5 px-3 text-center">Stamina</th>
              <th class="py-2.5 px-3 text-center">Main/Gol</th>
              <th class="py-2.5 px-3 text-right">Nilai Pasar</th>
              <th class="py-2.5 px-3 text-right">Gaji/Mgg</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/60">
            <tr
              v-for="p in filteredSquad"
              :key="p.id"
              :class="[
                'hover:bg-slate-800/40 transition',
                p.isStarter ? 'bg-emerald-950/15' : '',
              ]"
            >
              <td class="py-2 px-3">
                <div class="flex items-center gap-1">
                  <button
                    @click="handleToggleStarter(p)"
                    :class="[
                      'w-6 h-6 rounded text-[10px] font-bold border cursor-pointer transition',
                      p.isStarter
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                        : 'bg-slate-900 text-slate-500 border-slate-700 hover:border-slate-500',
                    ]"
                    title="Starting XI"
                  >
                    XI
                  </button>
                  <button
                    @click="handleToggleBench(p)"
                    :class="[
                      'w-7 h-6 rounded text-[9px] font-bold border cursor-pointer transition',
                      p.isBench
                        ? 'bg-sky-500 text-slate-950 border-sky-400'
                        : 'bg-slate-900 text-slate-500 border-slate-700 hover:border-slate-500',
                    ]"
                    title="Bangku Cadangan (Maks 7)"
                  >
                    SUB
                  </button>
                </div>
              </td>
              <td class="py-2 px-3">
                <span :class="['px-2 py-0.5 rounded text-[10px] font-bold border', getPositionBadgeClass(p.position)]">
                  {{ p.position }}
                </span>
              </td>
              <td class="py-2 px-3">
                <button @click="emit('viewPlayer', p.id)" class="text-left group cursor-pointer">
                  <div class="font-semibold text-slate-100 group-hover:text-emerald-400 transition flex items-center gap-1.5">
                    {{ p.name }}
                    <span v-if="p.injuredWeeks > 0" class="px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-400 text-[9px]">
                      Cedera {{ p.injuredWeeks }}m
                    </span>
                    <span v-if="p.isTransferListed" class="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[9px]">
                      Dijual
                    </span>
                  </div>
                  <div class="text-[10px] text-slate-500">{{ p.nationality }}</div>
                </button>
              </td>
              <td class="py-2 px-3">
                <select
                  :value="p.role"
                  @change="store.setPlayerRole(p.id, ($event.target as HTMLSelectElement).value)"
                  class="px-2 py-1 rounded bg-slate-900 border border-slate-700/80 text-[11px] text-slate-200 focus:outline-none"
                >
                  <option v-for="r in POSITIONS[p.position].roles" :key="r" :value="r">{{ r }}</option>
                </select>
              </td>
              <td class="py-2 px-3 text-center text-slate-300">{{ p.age }}</td>
              <td class="py-2 px-3 text-center">
                <span class="px-2 py-0.5 rounded bg-slate-800 font-bold text-white">{{ p.overall }}</span>
              </td>
              <td class="py-2 px-3 text-center">
                <div class="w-16 mx-auto bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    class="h-full rounded-full"
                    :class="p.stamina >= 75 ? 'bg-emerald-500' : p.stamina >= 50 ? 'bg-amber-500' : 'bg-rose-500'"
                    :style="{ width: `${p.stamina}%` }"
                  />
                </div>
              </td>
              <td class="py-2 px-3 text-center text-slate-300">
                {{ p.stats.appearances }} / <span class="text-emerald-400 font-semibold">{{ p.stats.goals }}</span>
              </td>
              <td class="py-2 px-3 text-right">
                <div class="font-semibold text-slate-200 flex items-center justify-end gap-1">
                  {{ formatMoney(p.marketValueIdr, store.currency) }}
                  <TrendingUp v-if="p.marketValueIdr > p.previousMarketValueIdr" class="w-3 h-3 text-emerald-400" />
                  <TrendingDown v-else-if="p.marketValueIdr < p.previousMarketValueIdr" class="w-3 h-3 text-rose-400" />
                </div>
              </td>
              <td class="py-2 px-3 text-right text-slate-400">
                {{ formatMoney(p.wageWeeklyIdr, store.currency) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Player Detail Modal (8 Specific Attributes + Actions) -->
    <div v-if="selectedPlayer" class="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="w-full max-w-xl bg-[#101827] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
        <div class="px-5 py-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <span :class="['px-2.5 py-1 rounded text-xs font-bold border', getPositionBadgeClass(selectedPlayer.position)]">
              {{ selectedPlayer.position }}
            </span>
            <div>
              <h3 class="text-base font-bold text-white">{{ selectedPlayer.name }}</h3>
              <p class="text-xs text-slate-400">
                {{ selectedPlayer.role }} • {{ selectedPlayer.nationality }} • {{ selectedPlayer.age }} Thn • Kontrak s/d {{ selectedPlayer.contractEndYear }}
              </p>
            </div>
          </div>
          <button @click="selectedPlayer = null" class="p-1 rounded-lg hover:bg-slate-800 text-slate-400 cursor-pointer">
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="p-5 space-y-4">
          <div class="grid grid-cols-3 gap-2.5 text-center text-xs">
            <div class="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
              <div class="text-slate-400 text-[10px]">Overall</div>
              <div class="text-lg font-black text-emerald-400">{{ selectedPlayer.overall }}</div>
            </div>
            <div class="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
              <div class="text-slate-400 text-[10px]">Nilai Pasar</div>
              <div class="text-sm font-bold text-white mt-0.5">{{ formatMoney(selectedPlayer.marketValueIdr, store.currency) }}</div>
            </div>
            <div class="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
              <div class="text-slate-400 text-[10px]">Release Clause</div>
              <div class="text-sm font-bold text-amber-400 mt-0.5">{{ formatMoney(selectedPlayer.releaseClauseIdr, store.currency) }}</div>
            </div>
          </div>

          <div>
            <div class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              8 Atribut Spesifik {{ POSITIONS[selectedPlayer.position].nameId }} (1–100)
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div
                v-for="attrName in POSITIONS[selectedPlayer.position].attributes"
                :key="attrName"
                class="flex items-center justify-between px-3 py-1.5 rounded-lg bg-slate-900/70 border border-slate-800 text-xs"
              >
                <span class="text-slate-300">{{ attrName }}</span>
                <span :class="['px-2 py-0.5 rounded font-bold border', getAttrColorClass(selectedPlayer.attributes[attrName] ?? 60)]">
                  {{ selectedPlayer.attributes[attrName] ?? 60 }}
                </span>
              </div>
            </div>
          </div>

          <div>
            <div class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Riwayat Nilai Pasar (Transfer Window & Akhir Musim)
            </div>
            <div class="flex flex-wrap gap-1.5">
              <div
                v-for="(pt, i) in selectedPlayer.marketValueHistory"
                :key="i"
                class="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-[11px]"
              >
                <span class="text-slate-400">{{ pt.periodLabel ?? pt.date }}:</span>
                <strong class="text-white ml-1">{{ formatMoney(pt.valueIdr, store.currency) }}</strong>
              </div>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
            <button
              @click="store.toggleTransferList(selectedPlayer.id)"
              class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer"
            >
              <Tag class="w-3.5 h-3.5" />
              {{ selectedPlayer.isTransferListed ? 'Hapus dari Daftar Jual' : 'Masukkan Daftar Jual' }}
            </button>

            <div class="flex items-center gap-2">
              <button
                @click="handleSell(selectedPlayer)"
                class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white flex items-center gap-1 cursor-pointer"
              >
                <DollarSign class="w-3.5 h-3.5" />
                Jual Cepat
              </button>
              <button
                @click="handleRelease(selectedPlayer)"
                class="px-3 py-1.5 rounded-lg bg-rose-600/80 hover:bg-rose-600 text-xs font-semibold text-white cursor-pointer"
              >
                Putus Kontrak
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
