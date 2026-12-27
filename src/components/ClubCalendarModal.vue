<script setup lang="ts">
import { computed, ref } from 'vue'
import { Calendar as CalendarIcon, Lock, Plus, Search, Shield, X } from 'lucide-vue-next'
import { useGameStore } from '../stores/gameStore'
import type { MatchFixture } from '../types/game'
import { getLeagueLabel } from '../utils/formatters'
import { INTERNATIONAL_BREAK_WEEKS } from '../utils/scheduleEngine'
import ClubBadge from './ClubBadge.vue'
import CountryFlag from './CountryFlag.vue'

const emit = defineEmits<{
  (e: 'close'): void
}>()

const store = useGameStore()

const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
]

const seasonMonths = computed(() => {
  const y = store.seasonYear
  return [
    { key: `${y}-07`, year: y, month: 7, label: `Juli ${y}` },
    { key: `${y}-08`, year: y, month: 8, label: `Agu ${y}` },
    { key: `${y}-09`, year: y, month: 9, label: `Sep ${y}` },
    { key: `${y}-10`, year: y, month: 10, label: `Okt ${y}` },
    { key: `${y}-11`, year: y, month: 11, label: `Nov ${y}` },
    { key: `${y}-12`, year: y, month: 12, label: `Des ${y}` },
    { key: `${y + 1}-01`, year: y + 1, month: 1, label: `Jan ${y + 1}` },
    { key: `${y + 1}-02`, year: y + 1, month: 2, label: `Feb ${y + 1}` },
    { key: `${y + 1}-03`, year: y + 1, month: 3, label: `Mar ${y + 1}` },
    { key: `${y + 1}-04`, year: y + 1, month: 4, label: `Apr ${y + 1}` },
    { key: `${y + 1}-05`, year: y + 1, month: 5, label: `Mei ${y + 1}` },
    { key: `${y + 1}-06`, year: y + 1, month: 6, label: `Jun ${y + 1}` },
  ]
})

const selectedMonthKey = ref(store.currentDate.slice(0, 7))
const activeMonth = computed(
  () => seasonMonths.value.find((m) => m.key === selectedMonthKey.value) ?? seasonMonths.value[0]!
)

const matchDatesMap = computed(() => store.buildClubMatchDatesMap())

const userFixturesByDate = computed(() => {
  const map = new Map<string, MatchFixture>()
  const cid = store.manager.clubId
  if (!cid) return map
  for (const f of store.fixtures) {
    if (f.homeClubId !== cid && f.awayClubId !== cid) continue
    const d = store.getFixtureExactDate(f)
    map.set(d, f)
  }
  return map
})

const fifaBreakDateSet = computed(() => {
  const set = new Set<string>()
  for (const wkStr of Object.keys(INTERNATIONAL_BREAK_WEEKS)) {
    const wk = Number(wkStr)
    const start = new Date(`${store.seasonYear}-08-01T00:00:00Z`)
    start.setUTCDate(start.getUTCDate() + (wk - 1) * 7)
    for (let i = 0; i < 7; i++) {
      const d = new Date(start)
      d.setUTCDate(d.getUTCDate() + i)
      set.add(d.toISOString().slice(0, 10))
    }
  }
  return set
})

const monthCells = computed(() => {
  const { year, month } = activeMonth.value
  const firstDay = new Date(Date.UTC(year, month - 1, 1))
  const startWeekday = (firstDay.getUTCDay() + 6) % 7 // Mon = 0 .. Sun = 6
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()

  const cells: Array<{
    date: string | null
    day: number
    fixture?: MatchFixture
    isToday: boolean
    isEndOfSeason: boolean
    isFifaBreak: boolean
    validForFriendly: boolean
    lockReason?: string
  }> = []

  for (let i = 0; i < startWeekday; i++) {
    cells.push({
      date: null,
      day: 0,
      isToday: false,
      isEndOfSeason: false,
      isFifaBreak: false,
      validForFriendly: false,
    })
  }

  const cid = store.manager.clubId
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    const fix = userFixturesByDate.value.get(dateStr)
    const check = cid ? store.isDateValidForFriendly(cid, dateStr, matchDatesMap.value) : { ok: false, reason: '' }
    cells.push({
      date: dateStr,
      day: d,
      fixture: fix,
      isToday: dateStr === store.currentDate,
      isEndOfSeason: dateStr === store.endOfSeasonDate,
      isFifaBreak: fifaBreakDateSet.value.has(dateStr),
      validForFriendly: !fix && check.ok,
      lockReason: fix ? undefined : check.reason,
    })
  }
  return cells
})

// Friendly match request sub-dialog state
const requestDate = ref<string | null>(null)
const opponentSearch = ref('')
const opponentCountry = ref('all')
const selectedOpponentId = ref('')
const isUserHome = ref(true)
const requestFeedback = ref<{ ok: boolean; text: string } | null>(null)

function getLeagueCountry(league: string): string {
  if (league.startsWith('en_')) return 'England'
  if (league.startsWith('jp_')) return 'Japan'
  if (league.startsWith('es_')) return 'Spain'
  if (league.startsWith('br_')) return 'Brazil'
  if (league.startsWith('it_')) return 'Italy'
  if (league.startsWith('de_')) return 'Germany'
  return 'Indonesia'
}

const filteredOpponents = computed(() => {
  const q = opponentSearch.value.trim().toLowerCase()
  const cid = store.manager.clubId
  const dateStr = requestDate.value
  return store.clubs
    .filter((c) => {
      if (c.id === cid || c.isReserveTeam) return false
      if (opponentCountry.value !== 'all' && getLeagueCountry(c.league) !== opponentCountry.value) return false
      if (q && !c.name.toLowerCase().includes(q)) return false
      return true
    })
    .map((c) => {
      const avail = dateStr ? store.isDateValidForFriendly(c.id, dateStr, matchDatesMap.value) : { ok: true }
      return { club: c, available: avail.ok, reason: avail.reason }
    })
    .sort((a, b) => Number(b.available) - Number(a.available) || b.club.reputation - a.club.reputation)
    .slice(0, 60)
})

function openFriendlyRequest(dateStr: string) {
  requestDate.value = dateStr
  selectedOpponentId.value = ''
  requestFeedback.value = null
}

function submitFriendlyRequest() {
  if (!requestDate.value || !selectedOpponentId.value) return
  const res = store.requestFriendlyMatch({
    opponentClubId: selectedOpponentId.value,
    matchDate: requestDate.value,
    isUserHome: isUserHome.value,
  })
  requestFeedback.value = { ok: res.accepted, text: res.message }
  if (res.accepted) {
    setTimeout(() => {
      requestDate.value = null
    }, 1000)
  }
}
</script>

<template>
  <div class="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="w-full max-w-5xl max-h-[92vh] bg-[#0e1525] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
      <!-- Header -->
      <div class="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-3 shrink-0">
        <div class="flex items-center gap-2.5">
          <CalendarIcon class="w-5 h-5 text-emerald-400" />
          <div>
            <h2 class="text-sm font-extrabold text-white">Kalender Musim {{ store.seasonLabel }}</h2>
            <p class="text-[11px] text-slate-400">
              Klik tanggal kosong (jarak min. 2 hari dari laga lain) untuk mengajukan Friendly Match
            </p>
          </div>
        </div>
        <button @click="emit('close')" class="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer">
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Month Tabs -->
      <div class="px-4 py-2.5 bg-[#0b101b] border-b border-slate-800 flex gap-1.5 overflow-x-auto shrink-0">
        <button
          v-for="m in seasonMonths"
          :key="m.key"
          @click="selectedMonthKey = m.key"
          :class="[
            'px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer',
            selectedMonthKey === m.key
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'text-slate-400 hover:text-slate-200 bg-slate-900/60 border border-slate-800/80',
          ]"
        >
          {{ m.label }}
        </button>
      </div>

      <!-- Legend -->
      <div class="px-5 py-2 bg-slate-950/60 border-b border-slate-800/80 flex flex-wrap items-center gap-3 text-[11px] text-slate-300 shrink-0">
        <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-emerald-500/60 border border-emerald-400"></span> Laga Resmi</span>
        <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-purple-500/60 border border-purple-400"></span> Friendly Match</span>
        <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-sky-500/40 border border-sky-400"></span> Jeda FIFA (W1–W4)</span>
        <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-amber-500/60 border border-amber-400"></span> Akhir Musim (06-30)</span>
        <span class="flex items-center gap-1.5"><Lock class="w-3 h-3 text-slate-500" /> Terkunci (&lt; 2 hari / Lewat)</span>
      </div>

      <!-- Calendar Grid -->
      <div class="p-4 overflow-y-auto flex-1">
        <div class="text-sm font-bold text-white mb-2.5">
          {{ MONTH_NAMES[activeMonth.month - 1] }} {{ activeMonth.year }}
        </div>
        <div class="grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold uppercase text-slate-400 mb-1.5">
          <div>Sen</div><div>Sel</div><div>Rab</div><div>Kam</div><div>Jum</div><div>Sab</div><div>Min</div>
        </div>
        <div class="grid grid-cols-7 gap-1.5">
          <div
            v-for="(cell, idx) in monthCells"
            :key="idx"
            @click="cell.date && cell.validForFriendly && openFriendlyRequest(cell.date)"
            :title="cell.lockReason || (cell.validForFriendly ? 'Klik untuk ajukan Friendly Match' : '')"
            :class="[
              'min-h-[76px] rounded-xl p-2 border flex flex-col justify-between text-left transition',
              !cell.date
                ? 'border-transparent bg-transparent'
                : cell.isToday
                  ? 'border-amber-400 bg-amber-500/10'
                  : cell.fixture?.competition === 'friendly'
                    ? 'border-purple-500/50 bg-purple-950/30'
                    : cell.fixture
                      ? 'border-emerald-500/50 bg-emerald-950/25'
                      : cell.isEndOfSeason
                        ? 'border-rose-500/50 bg-rose-950/25'
                        : cell.validForFriendly
                          ? cell.isFifaBreak
                            ? 'border-sky-500/40 bg-sky-950/20 hover:border-emerald-400 cursor-pointer'
                            : 'border-slate-800 bg-slate-900/70 hover:border-emerald-400 hover:bg-slate-800/80 cursor-pointer'
                          : 'border-slate-800/60 bg-slate-950/60 opacity-60',
            ]"
          >
            <template v-if="cell.date">
              <div class="flex items-center justify-between gap-1">
                <span :class="['text-xs font-bold', cell.isToday ? 'text-amber-300' : 'text-slate-200']">{{ cell.day }}</span>
                <span v-if="cell.isToday" class="text-[9px] font-bold text-amber-300">Hari Ini</span>
                <Lock v-else-if="!cell.fixture && !cell.validForFriendly && !cell.isEndOfSeason" class="w-3 h-3 text-slate-500" />
                <Plus v-else-if="cell.validForFriendly" class="w-3 h-3 text-emerald-400 opacity-70" />
              </div>

              <div v-if="cell.fixture" class="mt-1 space-y-0.5">
                <div
                  :class="[
                    'text-[10px] font-bold truncate',
                    cell.fixture.competition === 'friendly' ? 'text-purple-300' : 'text-emerald-300',
                  ]"
                >
                  {{ cell.fixture.homeClubId === store.manager.clubId ? 'vs' : '@' }}
                  {{
                    store.clubMap[
                      cell.fixture.homeClubId === store.manager.clubId
                        ? cell.fixture.awayClubId
                        : cell.fixture.homeClubId
                    ]?.shortName
                  }}
                </div>
                <div class="text-[9px] text-slate-400 truncate">
                  {{ cell.fixture.competition === 'friendly' ? 'Friendly' : cell.fixture.roundName }}
                  <span v-if="cell.fixture.played"> ({{ cell.fixture.homeGoals }}-{{ cell.fixture.awayGoals }})</span>
                </div>
              </div>
              <div v-else-if="cell.isEndOfSeason" class="text-[10px] font-bold text-rose-300 mt-1">
                Akhir Musim
              </div>
              <div v-else-if="cell.isFifaBreak" class="text-[9px] text-sky-300 mt-1">
                FIFA Matchday
              </div>
            </template>
          </div>
        </div>
      </div>
    </div>

    <!-- Friendly Match Request Sub-Modal -->
    <div v-if="requestDate" class="fixed inset-0 z-[60] bg-black/70 flex items-center justify-center p-4">
      <div class="w-full max-w-2xl bg-[#111927] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        <div class="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 class="text-sm font-bold text-white">Ajukan Friendly Match</h3>
            <p class="text-[11px] text-emerald-300 font-semibold">Tanggal Pilihan: {{ requestDate }}</p>
          </div>
          <button @click="requestDate = null" class="p-1 rounded hover:bg-slate-800 text-slate-400 cursor-pointer"><X class="w-4 h-4" /></button>
        </div>

        <div class="p-4 space-y-3 overflow-y-auto flex-1 text-xs">
          <div class="flex flex-wrap gap-2">
            <div class="relative flex-1 min-w-[180px]">
              <Search class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                v-model="opponentSearch"
                type="text"
                placeholder="Cari nama klub lawan..."
                class="w-full pl-8 pr-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white"
              />
            </div>
            <select v-model="opponentCountry" class="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white">
              <option value="all">Semua Negara</option>
              <option value="Indonesia">Indonesia</option>
              <option value="England">Inggris</option>
              <option value="Japan">Jepang</option>
              <option value="Spain">Spanyol</option>
              <option value="Italy">Italia</option>
              <option value="Germany">Jerman</option>
              <option value="Brazil">Brasil</option>
            </select>
            <div class="flex rounded-lg overflow-hidden border border-slate-700">
              <button
                @click="isUserHome = true"
                :class="['px-3 py-2 font-semibold cursor-pointer', isUserHome ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-slate-300']"
              >
                Kandang
              </button>
              <button
                @click="isUserHome = false"
                :class="['px-3 py-2 font-semibold cursor-pointer', !isUserHome ? 'bg-sky-600 text-white' : 'bg-slate-900 text-slate-300']"
              >
                Tandang
              </button>
            </div>
          </div>

          <div class="border border-slate-800 rounded-xl divide-y divide-slate-800/70 max-h-64 overflow-y-auto">
            <button
              v-for="item in filteredOpponents"
              :key="item.club.id"
              :disabled="!item.available"
              @click="selectedOpponentId = item.club.id"
              :class="[
                'w-full px-3 py-2 flex items-center justify-between gap-2 text-left transition',
                !item.available
                  ? 'opacity-45 cursor-not-allowed bg-slate-950/50'
                  : selectedOpponentId === item.club.id
                    ? 'bg-emerald-500/20 border-l-2 border-emerald-400 cursor-pointer'
                    : 'hover:bg-slate-800/60 cursor-pointer',
              ]"
            >
              <div class="flex items-center gap-2.5 min-w-0">
                <ClubBadge :club="item.club" size="xs" />
                <CountryFlag :country="getLeagueCountry(item.club.league)" size="xs" />
                <div class="min-w-0">
                  <div class="font-semibold text-white truncate">{{ item.club.name }}</div>
                  <div class="text-[10px] text-slate-400">{{ getLeagueLabel(item.club.league) }} • Rep {{ item.club.reputation }}</div>
                </div>
              </div>
              <span
                :class="[
                  'px-2 py-0.5 rounded text-[10px] font-bold border shrink-0',
                  item.available
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                    : 'bg-rose-500/15 text-rose-300 border-rose-500/40',
                ]"
              >
                {{ item.available ? 'Tersedia' : 'Bentrok (< 2 hari)' }}
              </span>
            </button>
          </div>

          <div
            v-if="requestFeedback"
            :class="[
              'p-2.5 rounded-lg border text-xs font-semibold',
              requestFeedback.ok
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : 'bg-amber-500/15 border-amber-500/40 text-amber-300',
            ]"
          >
            {{ requestFeedback.text }}
          </div>
        </div>

        <div class="px-5 py-3 bg-slate-900 border-t border-slate-800 flex items-center justify-end gap-2">
          <button @click="requestDate = null" class="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold cursor-pointer">
            Batal
          </button>
          <button
            @click="submitFriendlyRequest"
            :disabled="!selectedOpponentId"
            class="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Shield class="w-3.5 h-3.5" />
            Kirim Permintaan
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
