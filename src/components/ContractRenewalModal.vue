<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useGameStore } from '../stores/gameStore'
import type { Player } from '../types/game'
import { formatCompactCurrency, formatMoney } from '../utils/formatters'
import { X } from 'lucide-vue-next'

const props = defineProps<{
  player: Player
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const store = useGameStore()

const patience = ref(100)
const isSemiPro = computed(() => store.userClub?.clubStatus === 'Semi-Pro')
const maxYears = computed(() => (isSemiPro.value ? 2 : 5))
const contractYears = ref(isSemiPro.value ? 1 : 3)
const wageOffer = ref(props.player.wageWeeklyIdr)
const bonusPerMatch = ref(Math.round(props.player.wageWeeklyIdr * 0.1))
const statusMsg = ref('')
const step = ref<'negotiate' | 'done'>('negotiate')
const success = ref(false)

const expectedWage = computed(() => {
  const factor = props.player.overall >= 76 ? 1.15 : props.player.overall >= 70 ? 1.08 : 1.02
  return Math.max(1_000_000, Math.round((props.player.wageWeeklyIdr * factor) / 500_000) * 500_000)
})

watch(
  () => props.player,
  (p) => {
    patience.value = 100
    contractYears.value = isSemiPro.value ? 1 : 3
    wageOffer.value = expectedWage.value
    bonusPerMatch.value = Math.round(p.wageWeeklyIdr * 0.1)
    statusMsg.value = `Ajukan penawaran perpanjangan kontrak untuk ${p.name}.`
    step.value = 'negotiate'
    success.value = false
  },
  { immediate: true }
)

function submitOffer() {
  if (wageOffer.value >= expectedWage.value * 0.96) {
    const res = store.renewPlayerContract(props.player.id, {
      contractYears: contractYears.value,
      newWageWeeklyIdr: wageOffer.value,
    })
    success.value = res.ok
    statusMsg.value = res.message
    step.value = 'done'
    return
  }

  patience.value -= 35
  if (patience.value <= 0) {
    patience.value = 0
    success.value = false
    statusMsg.value = `${props.player.name} menolak negosiasi karena tawaran gaji dinilai terlalu rendah.`
    step.value = 'done'
    return
  }

  wageOffer.value = expectedWage.value
  statusMsg.value = `${props.player.name} mengajukan counter-offer: meminta gaji sekitar ${formatMoney(expectedWage.value, store.currency)}/minggu.`
}
</script>

<template>
  <div class="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="w-full max-w-lg bg-[#101827] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
      <div class="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
        <div>
          <div class="text-sm font-bold text-white">Negosiasi Perpanjangan Kontrak: {{ player.name }}</div>
          <div class="text-[11px] text-slate-400">
            {{ player.position }} • {{ player.age }} thn • OVR {{ player.overall }} • Kontrak s/d {{ player.contractEndYear }}-06-30
          </div>
        </div>
        <button @click="emit('close')" class="p-1 rounded hover:bg-slate-800 text-slate-400 cursor-pointer">
          <X class="w-4 h-4" />
        </button>
      </div>

      <div class="p-5 space-y-4 text-xs">
        <div class="p-3 rounded-lg bg-slate-900/70 border border-slate-800 text-slate-200">
          {{ statusMsg }}
        </div>

        <template v-if="step === 'negotiate'">
          <div>
            <div class="flex justify-between text-[11px] text-slate-400 mb-1">
              <span>Patience Meter Pemain</span>
              <span :class="patience > 50 ? 'text-emerald-400' : 'text-rose-400'">{{ patience }}%</span>
            </div>
            <div class="h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                class="h-full transition-all"
                :class="patience > 50 ? 'bg-emerald-500' : patience > 25 ? 'bg-amber-500' : 'bg-rose-500'"
                :style="{ width: `${patience}%` }"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div class="p-2.5 rounded-lg bg-slate-900/50 border border-slate-800">
              <div class="text-[10px] text-slate-400">Gaji Saat Ini</div>
              <div class="font-bold text-white">{{ formatMoney(player.wageWeeklyIdr, store.currency) }}/mgg</div>
            </div>
            <div class="p-2.5 rounded-lg bg-slate-900/50 border border-slate-800">
              <div class="text-[10px] text-slate-400">Estimasi Permintaan</div>
              <div class="font-bold text-emerald-400">{{ formatMoney(expectedWage, store.currency) }}/mgg</div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-slate-400 mb-1">Gaji Mingguan Baru</label>
              <div class="flex items-center gap-1">
                <button @click="wageOffer = Math.max(0, wageOffer - 500000)" class="px-2 py-2 rounded bg-slate-800">-</button>
                <div class="flex-1 px-3 py-2 text-center rounded-lg bg-slate-900 border border-slate-700 text-white">{{ formatCompactCurrency(wageOffer, store.currency) }}</div>
                <button @click="wageOffer += 500000" class="px-2 py-2 rounded bg-slate-800">+</button>
              </div>
            </div>
            <div>
              <label class="block text-slate-400 mb-1">Durasi Tambahan (1–{{ maxYears }} Thn)</label>
              <select v-model.number="contractYears" class="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white">
                <option v-for="y in maxYears" :key="y" :value="y">+{{ y }} Tahun</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-slate-400 mb-1">Bonus Gol / Clean Sheet (Opsional)</label>
            <div class="flex items-center gap-1">
              <button @click="bonusPerMatch = Math.max(0, bonusPerMatch - 250000)" class="px-2 py-2 rounded bg-slate-800">-</button>
              <div class="flex-1 px-3 py-2 text-center rounded-lg bg-slate-900 border border-slate-700 text-white">{{ formatCompactCurrency(bonusPerMatch, store.currency) }}</div>
              <button @click="bonusPerMatch += 250000" class="px-2 py-2 rounded bg-slate-800">+</button>
            </div>
          </div>

          <button
            @click="submitOffer"
            class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
          >
            Ajukan Perpanjangan Kontrak
          </button>
        </template>

        <template v-else>
          <div class="text-center py-2">
            <div :class="['text-sm font-bold mb-3', success ? 'text-emerald-400' : 'text-rose-400']">
              {{ success ? 'Kontrak Berhasil Diperpanjang!' : 'Negosiasi Gagal' }}
            </div>
            <button @click="emit('close')" class="px-5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold cursor-pointer">
              Tutup
            </button>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>
