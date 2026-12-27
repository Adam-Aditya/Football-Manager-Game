<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useGameStore } from '../stores/gameStore'
import type { PlayerTransferRecord, PositionCode } from '../types/game'
import { formatMoney, getPositionBadgeClass } from '../utils/formatters'
import ClubBadge from './ClubBadge.vue'
import { ArrowRightLeft } from 'lucide-vue-next'

const props = defineProps<{
  clubId: string
}>()

const emit = defineEmits<{
  (e: 'viewPlayer', playerId: string): void
}>()

const store = useGameStore()

interface ClubTransferRow {
  id: string
  playerId: string
  playerName: string
  position: PositionCode
  season: string
  date: string
  fromClubId: string | null
  fromClubName: string
  toClubId: string | null
  toClubName: string
  feeIdr: number
  transferType?: PlayerTransferRecord['transferType']
}

const selectedSeason = ref<string>(store.seasonLabel)
const directionFilter = ref<'all' | 'in' | 'out'>('all')

watch(
  () => props.clubId,
  () => {
    selectedSeason.value = store.seasonLabel
    directionFilter.value = 'all'
  }
)

// O(N) Map-indexed lookup across all players' transferHistory
const transfersByClubId = computed(() => {
  const map = new Map<string, ClubTransferRow[]>()
  const seenKeys = new Set<string>()

  const pushToClub = (cid: string | null | undefined, row: ClubTransferRow) => {
    if (!cid) return
    const dedup = `${cid}__${row.playerId}__${row.id}`
    if (seenKeys.has(dedup)) return
    seenKeys.add(dedup)
    let list = map.get(cid)
    if (!list) {
      list = []
      map.set(cid, list)
    }
    list.push(row)
  }

  for (const p of store.players) {
    if (!p.transferHistory || p.transferHistory.length === 0) continue
    for (const tr of p.transferHistory) {
      const row: ClubTransferRow = {
        id: tr.id,
        playerId: p.id,
        playerName: p.name,
        position: p.position,
        season: tr.season || store.seasonLabel,
        date: tr.date || '',
        fromClubId: tr.fromClubId ?? null,
        fromClubName: tr.fromClubName || 'Free Agent',
        toClubId: tr.toClubId ?? null,
        toClubName: tr.toClubName || 'Free Agent',
        feeIdr: tr.feeIdr ?? 0,
        transferType: tr.transferType,
      }
      pushToClub(tr.fromClubId, row)
      if (tr.toClubId !== tr.fromClubId) {
        pushToClub(tr.toClubId, row)
      }
    }
  }

  for (const [, list] of map) {
    list.sort((a, b) => b.date.localeCompare(a.date) || b.season.localeCompare(a.season))
  }
  return map
})

const clubTransfers = computed(() => transfersByClubId.value.get(props.clubId) ?? [])

const availableSeasons = computed(() => {
  const set = new Set<string>([store.seasonLabel])
  for (const tr of clubTransfers.value) {
    if (tr.season) set.add(tr.season)
  }
  return Array.from(set).sort((a, b) => b.localeCompare(a))
})

const seasonTransfers = computed(() => {
  if (selectedSeason.value === 'all') return clubTransfers.value
  return clubTransfers.value.filter((tr) => tr.season === selectedSeason.value)
})

const filteredTransfers = computed(() => {
  return seasonTransfers.value.filter((tr) => {
    if (directionFilter.value === 'in') return tr.toClubId === props.clubId
    if (directionFilter.value === 'out') return tr.fromClubId === props.clubId
    return true
  })
})

const financialSummary = computed(() => {
  let spend = 0
  let income = 0
  for (const tr of seasonTransfers.value) {
    if (tr.transferType === 'loan_return' || tr.feeIdr <= 0) continue
    if (tr.toClubId === props.clubId) spend += tr.feeIdr
    if (tr.fromClubId === props.clubId) income += tr.feeIdr
  }
  return {
    spend,
    income,
    netSpend: spend - income,
  }
})
</script>

<template>
  <div class="space-y-4">
    <!-- Filter & Ringkasan Keuangan -->
    <div class="flex flex-wrap items-center justify-between gap-3 bg-[#111927] border border-slate-800 rounded-xl p-3">
      <div class="flex flex-wrap items-center gap-2">
        <select
          v-model="selectedSeason"
          class="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-semibold text-white focus:outline-none focus:border-emerald-500 cursor-pointer"
        >
          <option value="all">Semua Musim</option>
          <option v-for="s in availableSeasons" :key="s" :value="s">Musim {{ s }}</option>
        </select>

        <div class="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
          <button
            v-for="opt in ([
              { id: 'all', label: 'Semua' },
              { id: 'in', label: 'Transfer Masuk' },
              { id: 'out', label: 'Transfer Keluar' },
            ] as const)"
            :key="opt.id"
            @click="directionFilter = opt.id"
            :class="[
              'px-2.5 py-1 rounded text-[11px] font-semibold transition cursor-pointer',
              directionFilter === opt.id ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400 hover:text-slate-200',
            ]"
          >
            {{ opt.label }}
          </button>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-4 text-xs">
        <div>
          <span class="text-slate-400 mr-1.5">Total Pengeluaran:</span>
          <strong class="text-rose-400">{{ formatMoney(financialSummary.spend, store.currency) }}</strong>
        </div>
        <div>
          <span class="text-slate-400 mr-1.5">Total Pemasukan:</span>
          <strong class="text-emerald-400">{{ formatMoney(financialSummary.income, store.currency) }}</strong>
        </div>
        <div>
          <span class="text-slate-400 mr-1.5">Saldo Bersih (Net Spend):</span>
          <strong :class="financialSummary.netSpend <= 0 ? 'text-emerald-300' : 'text-amber-300'">
            {{ financialSummary.netSpend < 0 ? '+' : '' }}{{ formatMoney(Math.abs(financialSummary.netSpend), store.currency) }}
            <span class="text-[10px] text-slate-400 font-normal">
              ({{ financialSummary.netSpend <= 0 ? 'Surplus' : 'Defisit' }})
            </span>
          </strong>
        </div>
      </div>
    </div>

    <!-- Tabel Riwayat Transfer Klub -->
    <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
      <div class="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
        <div class="text-xs font-bold uppercase text-slate-300 flex items-center gap-2">
          <ArrowRightLeft class="w-3.5 h-3.5 text-emerald-400" />
          Riwayat Transfer Klub ({{ filteredTransfers.length }})
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-xs text-left">
          <thead class="bg-slate-900/60 text-slate-400 uppercase text-[10px] border-b border-slate-800">
            <tr>
              <th class="py-2.5 px-4">Musim</th>
              <th class="py-2.5 px-3">Pemain</th>
              <th class="py-2.5 px-3">Dari</th>
              <th class="py-2.5 px-3">Ke</th>
              <th class="py-2.5 px-4 text-right">Biaya</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/60">
            <tr v-for="tr in filteredTransfers" :key="`${tr.playerId}_${tr.id}`" class="hover:bg-slate-800/40 transition">
              <td class="py-2.5 px-4 text-slate-300 font-medium whitespace-nowrap">{{ tr.season }}</td>
              <td class="py-2.5 px-3">
                <button
                  @click="emit('viewPlayer', tr.playerId)"
                  class="inline-flex items-center gap-1.5 font-semibold text-white hover:text-emerald-400 cursor-pointer text-left"
                >
                  <span :class="['px-1.5 py-0.5 rounded text-[10px] font-bold border', getPositionBadgeClass(tr.position)]">
                    {{ tr.position }}
                  </span>
                  <span>{{ tr.playerName }}</span>
                </button>
              </td>
              <td class="py-2.5 px-3">
                <div class="flex items-center gap-2">
                  <ClubBadge v-if="tr.fromClubId" :club="store.clubMap[tr.fromClubId]" size="xs" />
                  <span :class="tr.fromClubId === props.clubId ? 'font-semibold text-slate-200' : 'text-slate-300'">
                    {{ tr.fromClubName }}
                  </span>
                </div>
              </td>
              <td class="py-2.5 px-3">
                <div class="flex items-center gap-2">
                  <ClubBadge v-if="tr.toClubId" :club="store.clubMap[tr.toClubId]" size="xs" />
                  <span :class="tr.toClubId === props.clubId ? 'font-semibold text-white' : 'text-slate-300'">
                    {{ tr.toClubName }}
                    <span v-if="tr.transferType === 'loan'" class="text-amber-400 font-semibold ml-1">(Pinjaman)</span>
                    <span v-else-if="tr.transferType === 'loan_return'" class="text-sky-400 font-semibold ml-1">(Kembali)</span>
                  </span>
                </div>
              </td>
              <td class="py-2.5 px-4 text-right font-bold whitespace-nowrap">
                <span v-if="tr.feeIdr > 0 && tr.transferType !== 'loan_return'" :class="tr.toClubId === props.clubId ? 'text-rose-300' : 'text-emerald-300'">
                  {{ formatMoney(tr.feeIdr, store.currency) }}
                </span>
                <span v-else class="text-slate-400 font-medium">Gratis</span>
              </td>
            </tr>
            <tr v-if="filteredTransfers.length === 0">
              <td colspan="5" class="py-8 px-4 text-center text-slate-500">
                Belum ada riwayat transfer untuk musim ini.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
