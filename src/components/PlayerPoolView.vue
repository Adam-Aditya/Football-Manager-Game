<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { getPositionBadgeClass } from '../utils/formatters'
import {
  getPlayerSecondaryNationality,
  isPlayerEligibleForNation,
} from '../utils/internationalEngine'
import CountryFlag from './CountryFlag.vue'
import { Search, UserCheck, UserPlus, Users, ChevronLeft, ChevronRight } from 'lucide-vue-next'

const emit = defineEmits<{
  (e: 'viewPlayer', playerId: string): void
}>()

const store = useGameStore()
const nt = computed(() => store.userNationalTeam)

const categoryFilter = ref<'all' | 'senior' | 'u20' | 'u17' | 'dual'>('all')
const posFilter = ref<'ALL' | 'GK' | 'DF' | 'MF' | 'FW'>('ALL')
const searchQuery = ref('')
const page = ref(1)
const PAGE_SIZE = 25

// Index nationality -> isoCode / fifaCode once via Map for O(1) flag & badge rendering
const nationInfoMap = computed(() => {
  const map = new Map<string, { isoCode: string; fifaCode: string }>()
  for (const t of store.nationalTeams) {
    const info = { isoCode: t.isoCode || t.nationality, fifaCode: t.fifaCode || t.nationality.slice(0, 3).toUpperCase() }
    map.set(t.nationality, info)
    map.set(t.name, info)
  }
  return map
})

function matchesPosGroup(pos: string, group: 'ALL' | 'GK' | 'DF' | 'MF' | 'FW'): boolean {
  if (group === 'ALL') return true
  if (group === 'GK') return pos === 'GK'
  if (group === 'DF') return pos === 'CB' || pos === 'LB' || pos === 'RB'
  if (group === 'MF') return pos === 'DM' || pos === 'CM' || pos === 'AM' || pos === 'WM'
  return pos === 'ST' || pos === 'LW' || pos === 'RW'
}

const eligiblePool = computed(() => {
  const team = nt.value
  if (!team) return []
  const q = searchQuery.value.trim().toLowerCase()
  return store.players
    .filter((p) => {
      if (!isPlayerEligibleForNation(p, team)) return false
      if (categoryFilter.value === 'senior' && p.age < 19) return false
      if (categoryFilter.value === 'u20' && p.age > 20) return false
      if (categoryFilter.value === 'u17' && p.age > 17) return false
      if (categoryFilter.value === 'dual' && !getPlayerSecondaryNationality(p)) return false
      if (!matchesPosGroup(p.position, posFilter.value)) return false
      if (q && !p.name.toLowerCase().includes(q)) return false
      return true
    })
    .sort((a, b) => b.overall - a.overall)
})

const totalPages = computed(() => Math.max(1, Math.ceil(eligiblePool.value.length / PAGE_SIZE)))
const pagedPool = computed(() => {
  const start = (page.value - 1) * PAGE_SIZE
  return eligiblePool.value.slice(start, start + PAGE_SIZE)
})

watch([categoryFilter, posFilter, searchQuery], () => {
  page.value = 1
})

function getStatusBadge(p: (typeof store.players)[number]): { label: string; cls: string } {
  const team = nt.value
  if (!team) return { label: 'Eligible', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' }
  if (p.capTiedCountry) {
    const code = nationInfoMap.value.get(p.capTiedCountry)?.fifaCode ?? p.capTiedCountry.slice(0, 3).toUpperCase()
    return {
      label: `Cap-Tied [${code}]`,
      cls: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
    }
  }
  const seniorCaps = p.seniorOfficialCapsByCountry?.[team.nationality] ?? 0
  if (seniorCaps > 0) {
    return {
      label: `Caps Senior: ${seniorCaps}/2`,
      cls: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    }
  }
  const youthCaps = p.youthCapsByCountry?.[team.nationality] ?? 0
  if (youthCaps > 0) {
    const grp = p.age <= 17 ? 'U-17' : 'U-20'
    return {
      label: `Caps ${grp} (${youthCaps})`,
      cls: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
    }
  }
  return {
    label: 'Eligible',
    cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  }
}
</script>

<template>
  <div v-if="nt" class="space-y-4">
    <!-- Header -->
    <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <CountryFlag :country="nt.isoCode || nt.nationality" size="md" />
        <div>
          <h2 class="text-base font-bold text-white flex items-center gap-2">
            <Users class="w-4 h-4 text-sky-400" />
            Pool Pemain Timnas — {{ nt.name }}
          </h2>
          <p class="text-[11px] text-slate-400">
            {{ eligiblePool.length }} pemain memenuhi syarat (termasuk pemain 2 kewarganegaraan yang belum cap-tied ke negara lain)
          </p>
        </div>
      </div>

      <span class="px-3 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold text-sky-300">
        Skuad Dipanggil: {{ nt.calledPlayerIds.length }}/23
      </span>
    </div>

    <!-- Filters -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap gap-1.5">
        <button
          v-for="cat in ([
            { id: 'all', l: 'Semua' },
            { id: 'senior', l: 'Senior' },
            { id: 'u20', l: 'U-20' },
            { id: 'u17', l: 'U-17' },
            { id: 'dual', l: '2 Kewarganegaraan' },
          ] as const)"
          :key="cat.id"
          @click="categoryFilter = cat.id"
          :class="[
            'px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition',
            categoryFilter === cat.id
              ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
              : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-white',
          ]"
        >
          {{ cat.l }}
        </button>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <div class="flex gap-1 bg-[#111927] p-1 rounded-lg border border-slate-800">
          <button
            v-for="pos in (['ALL', 'GK', 'DF', 'MF', 'FW'] as const)"
            :key="pos"
            @click="posFilter = pos"
            :class="[
              'px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer transition',
              posFilter === pos ? 'bg-sky-500/20 text-sky-300' : 'text-slate-400 hover:text-white',
            ]"
          >
            {{ pos === 'ALL' ? 'Semua Pos' : pos }}
          </button>
        </div>

        <div class="relative w-52">
          <Search class="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari nama pemain..."
            class="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#111927] border border-slate-700 text-xs text-white focus:outline-none focus:border-sky-400"
          />
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="bg-[#111927] border border-slate-800 rounded-xl overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-xs text-left">
          <thead class="bg-slate-900/70 text-slate-400 uppercase text-[10px] border-b border-slate-800">
            <tr>
              <th class="py-2.5 px-3">Nama Pemain</th>
              <th class="py-2.5 px-3 text-center">Usia</th>
              <th class="py-2.5 px-3">Posisi</th>
              <th class="py-2.5 px-3 text-center">OVR</th>
              <th class="py-2.5 px-3">Klub Saat Ini</th>
              <th class="py-2.5 px-3">Kewarganegaraan</th>
              <th class="py-2.5 px-3">Status Timnas</th>
              <th class="py-2.5 px-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/60">
            <tr v-if="pagedPool.length === 0">
              <td colspan="8" class="py-8 text-center text-slate-500">
                Tidak ada pemain yang sesuai dengan filter saat ini.
              </td>
            </tr>
            <tr v-for="p in pagedPool" :key="p.id" class="hover:bg-slate-800/40">
              <td class="py-2 px-3">
                <button @click="emit('viewPlayer', p.id)" class="font-semibold text-white hover:text-emerald-400 cursor-pointer text-left">
                  {{ p.name }}
                </button>
              </td>
              <td class="py-2 px-3 text-center text-slate-300">{{ p.age }}</td>
              <td class="py-2 px-3">
                <span :class="['px-2 py-0.5 rounded text-[10px] font-bold border', getPositionBadgeClass(p.position)]">
                  {{ p.position }}
                </span>
              </td>
              <td class="py-2 px-3 text-center font-bold text-white">{{ p.overall }}</td>
              <td class="py-2 px-3 text-slate-300">
                {{ p.clubId ? (store.clubMap[p.clubId]?.name ?? 'Klub') : (p.isGeneratedNationalPool ? 'Pool Timnas' : 'Free Agent') }}
              </td>
              <td class="py-2 px-3">
                <div class="flex items-center gap-1.5">
                  <CountryFlag :country="nationInfoMap.get(p.nationality)?.isoCode ?? p.nationality" size="xs" />
                  <template v-if="getPlayerSecondaryNationality(p)">
                    <span class="text-slate-600">/</span>
                    <CountryFlag
                      :country="nationInfoMap.get(getPlayerSecondaryNationality(p)!)?.isoCode ?? getPlayerSecondaryNationality(p)!"
                      size="xs"
                    />
                  </template>
                </div>
              </td>
              <td class="py-2 px-3">
                <span :class="['px-2 py-0.5 rounded-full text-[10px] font-bold border', getStatusBadge(p).cls]">
                  {{ getStatusBadge(p).label }}
                </span>
              </td>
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

      <!-- Pagination -->
      <div v-if="totalPages > 1" class="px-4 py-2.5 bg-slate-900/50 border-t border-slate-800 flex items-center justify-between text-xs">
        <button
          @click="page = Math.max(1, page - 1)"
          :disabled="page <= 1"
          class="px-2.5 py-1 rounded text-slate-300 hover:bg-slate-800 disabled:text-slate-600 inline-flex items-center gap-1 cursor-pointer"
        >
          <ChevronLeft class="w-3.5 h-3.5" /> Sebelumnya
        </button>
        <span class="text-slate-400">Halaman <strong class="text-white">{{ page }}</strong> dari {{ totalPages }}</span>
        <button
          @click="page = Math.min(totalPages, page + 1)"
          :disabled="page >= totalPages"
          class="px-2.5 py-1 rounded text-slate-300 hover:bg-slate-800 disabled:text-slate-600 inline-flex items-center gap-1 cursor-pointer"
        >
          Berikutnya <ChevronRight class="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  </div>
</template>
