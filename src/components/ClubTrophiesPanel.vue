<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Club, ClubTrophyCategory } from '../types/game'
import { Trophy } from 'lucide-vue-next'

const props = defineProps<{
  club: Club
}>()

const trophyFilter = ref<'all' | 'official' | 'unofficial' | 'domestic' | 'continental_world'>('all')

const allTrophies = computed(() => props.club.trophies ?? [])

function countByCategory(cat: ClubTrophyCategory): number {
  return allTrophies.value
    .filter((t) => t.category === cat)
    .reduce((sum, t) => sum + t.count, 0)
}

const totalOfficialCount = computed(() =>
  allTrophies.value
    .filter((t) => t.isOfficial && t.category !== 'Tidak Resmi')
    .reduce((sum, t) => sum + t.count, 0)
)

const filteredTrophies = computed(() => {
  return allTrophies.value.filter((t) => {
    if (trophyFilter.value === 'official') return t.isOfficial
    if (trophyFilter.value === 'unofficial') return !t.isOfficial || t.category === 'Tidak Resmi'
    if (trophyFilter.value === 'domestic') {
      return t.category === 'Liga Domestik' || t.category === 'Piala Domestik'
    }
    if (trophyFilter.value === 'continental_world') {
      return t.category === 'Dunia' || t.category === 'Benua / Kontinental'
    }
    return true
  })
})
</script>

<template>
  <div class="space-y-4">
    <!-- 5 Official Trophy Summary Cards -->
    <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
      <div class="p-3.5 rounded-xl bg-gradient-to-b from-slate-900 to-[#0e1420] border border-slate-800 text-center space-y-1">
        <Trophy class="w-5 h-5 text-amber-400 mx-auto" />
        <div class="text-xl font-black text-white">{{ countByCategory('Dunia') }}</div>
        <div class="text-[11px] font-semibold text-slate-400">Dunia</div>
      </div>

      <div class="p-3.5 rounded-xl bg-gradient-to-b from-slate-900 to-[#0e1420] border border-slate-800 text-center space-y-1">
        <Trophy class="w-5 h-5 text-sky-400 mx-auto" />
        <div class="text-xl font-black text-white">{{ countByCategory('Benua / Kontinental') }}</div>
        <div class="text-[11px] font-semibold text-slate-400">Benua / Kontinental</div>
      </div>

      <div class="p-3.5 rounded-xl bg-gradient-to-b from-slate-900 to-[#0e1420] border border-slate-800 text-center space-y-1">
        <Trophy class="w-5 h-5 text-emerald-400 mx-auto" />
        <div class="text-xl font-black text-white">{{ countByCategory('Liga Domestik') }}</div>
        <div class="text-[11px] font-semibold text-slate-400">Liga Domestik</div>
      </div>

      <div class="p-3.5 rounded-xl bg-gradient-to-b from-slate-900 to-[#0e1420] border border-slate-800 text-center space-y-1">
        <Trophy class="w-5 h-5 text-amber-300 mx-auto" />
        <div class="text-xl font-black text-white">{{ countByCategory('Piala Domestik') }}</div>
        <div class="text-[11px] font-semibold text-slate-400">Piala Domestik</div>
      </div>

      <div class="col-span-2 sm:col-span-1 p-3.5 rounded-xl bg-gradient-to-b from-amber-950/50 to-[#1a130b] border border-amber-500/40 text-center space-y-1">
        <Trophy class="w-5 h-5 text-amber-400 mx-auto" />
        <div class="text-xl font-black text-amber-300">{{ totalOfficialCount }}</div>
        <div class="text-[11px] font-bold text-amber-200/90">Total Resmi</div>
      </div>
    </div>

    <!-- Filter Tabs -->
    <div class="flex flex-wrap gap-1.5">
      <button
        v-for="ft in ([
          { id: 'all', l: 'Semua' },
          { id: 'official', l: 'Resmi' },
          { id: 'unofficial', l: 'Tidak Resmi' },
          { id: 'domestic', l: 'Domestik' },
          { id: 'continental_world', l: 'Benua & Dunia' },
        ] as const)"
        :key="ft.id"
        @click="trophyFilter = ft.id"
        :class="[
          'px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition',
          trophyFilter === ft.id
            ? 'bg-amber-500/20 border-amber-500 text-amber-300'
            : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200',
        ]"
      >
        {{ ft.l }}
      </button>
    </div>

    <!-- Trophies Table -->
    <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-xs text-left">
          <thead class="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
            <tr>
              <th class="py-2.5 px-4">Kompetisi / Trofi</th>
              <th class="py-2.5 px-3">Kategori</th>
              <th class="py-2.5 px-3 text-center">Status</th>
              <th class="py-2.5 px-3 text-center">Jumlah Gelar</th>
              <th class="py-2.5 px-4 text-right">Musim / Tahun Diraih</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/60">
            <tr v-if="filteredTrophies.length === 0">
              <td colspan="5" class="py-10 text-center text-slate-400">
                Belum ada trofi yang diraih.
              </td>
            </tr>
            <tr
              v-for="tr in filteredTrophies"
              :key="tr.id"
              :class="tr.isOfficial ? 'hover:bg-slate-800/40' : 'opacity-70 hover:bg-slate-800/30'"
            >
              <td class="py-3 px-4 font-bold" :class="tr.isOfficial ? 'text-white' : 'text-slate-400'">
                {{ tr.competitionName }}
              </td>
              <td class="py-3 px-3 text-slate-300">{{ tr.category }}</td>
              <td class="py-3 px-3 text-center">
                <span
                  :class="[
                    'px-2.5 py-0.5 rounded-full text-[10px] font-bold border',
                    tr.isOfficial
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                      : 'bg-slate-800 text-slate-400 border-slate-700',
                  ]"
                >
                  {{ tr.isOfficial ? 'Resmi' : 'Tidak Resmi' }}
                </span>
              </td>
              <td class="py-3 px-3 text-center font-black" :class="tr.isOfficial ? 'text-amber-400' : 'text-slate-400'">
                {{ tr.count }}x
              </td>
              <td class="py-3 px-4 text-right text-slate-300">
                {{ tr.seasons.join(', ') }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
