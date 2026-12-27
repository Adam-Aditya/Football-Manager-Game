<script setup lang="ts">
import { computed } from 'vue'
import type { Club } from '../types/game'
import { History } from 'lucide-vue-next'

const props = defineProps<{
  club: Club
}>()

const historyRows = computed(() => props.club.clubHistory ?? [])

function getStatusBadgeClass(status: string): string {
  if (status === 'Juara') return 'bg-amber-500/20 border-amber-500/40 text-amber-300'
  if (status === 'Promosi') return 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
  if (status === 'Play-off Promosi') return 'bg-sky-500/20 border-sky-500/40 text-sky-300'
  if (status === 'Degradasi') return 'bg-rose-500/20 border-rose-500/40 text-rose-300'
  return 'bg-slate-800 border-slate-700 text-slate-300'
}
</script>

<template>
  <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden text-xs">
    <div class="px-4 py-3 bg-slate-900/70 border-b border-slate-800 flex items-center justify-between">
      <div class="font-bold text-slate-200 flex items-center gap-1.5 uppercase tracking-wider">
        <History class="w-4 h-4 text-sky-400" />
        Sejarah Klub
      </div>
      <span class="text-[11px] text-slate-400">{{ historyRows.length }} Musim</span>
    </div>

    <div v-if="historyRows.length === 0" class="p-6 text-center text-slate-400">
      Belum ada riwayat musim selesai. Riwayat akan otomatis tercatat di akhir musim.
    </div>

    <div v-else class="overflow-x-auto">
      <table class="w-full text-left">
        <thead class="bg-slate-900/50 text-slate-400 border-b border-slate-800 text-[11px]">
          <tr>
            <th class="py-2.5 px-4">Musim</th>
            <th class="py-2.5 px-4">Kompetisi</th>
            <th class="py-2.5 px-4">Peringkat Akhir</th>
            <th class="py-2.5 px-4 text-right">I.League Cup</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-800/60">
          <tr
            v-for="row in historyRows"
            :key="`${row.season}_${row.competition}`"
            :class="[
              'transition',
              row.status === 'Juara' || row.status === 'Promosi'
                ? 'bg-emerald-500/10 hover:bg-emerald-500/15'
                : row.status === 'Degradasi'
                  ? 'bg-rose-500/10 hover:bg-rose-500/15'
                  : 'hover:bg-slate-800/40',
            ]"
          >
            <td class="py-2.5 px-4 font-bold text-white">{{ row.season }}</td>
            <td class="py-2.5 px-4 text-slate-200">
              {{ row.competition }}
              <span v-if="row.group" class="text-slate-400">({{ row.group }})</span>
            </td>
            <td class="py-2.5 px-4">
              <div class="inline-flex items-center gap-2">
                <span class="font-bold text-white">Peringkat {{ row.rank }}</span>
                <span :class="['px-1.5 py-0.5 rounded text-[10px] font-bold border', getStatusBadgeClass(row.status)]">
                  {{ row.status }}
                </span>
              </div>
            </td>
            <td class="py-2.5 px-4 text-right text-slate-300 font-medium">
              {{ row.cupResult ?? '-' }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
