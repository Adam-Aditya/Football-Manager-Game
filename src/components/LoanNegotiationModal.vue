<script setup lang="ts">
import { computed, ref } from 'vue'
import { useGameStore } from '../stores/gameStore'
import type { LoanDuration, Player } from '../types/game'
import { formatCompactCurrency, formatMoney } from '../utils/formatters'
import { X, Handshake, AlertCircle } from 'lucide-vue-next'

const props = defineProps<{
  player: Player
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const store = useGameStore()
const duration = ref<LoanDuration>('full_season')
const wageSplitPct = ref<number>(100)
const loanFeeIdr = ref<number>(Math.round((props.player.marketValueIdr * 0.05) / 10_000_000) * 10_000_000)
const optionToBuyEnabled = ref(false)
const optionToBuyIdr = ref<number>(Math.round((props.player.marketValueIdr * 1.15) / 50_000_000) * 50_000_000)
const errorMsg = ref<string | null>(null)
const successMsg = ref<string | null>(null)

function nominalStep(value: number): number {
  if (value >= 1_000_000_000) return 100_000_000
  if (value >= 100_000_000) return 10_000_000
  return 1_000_000
}

const endDatePreview = computed(() => store.computeLoanEndDate(duration.value))
const originClub = computed(() => (props.player.clubId ? store.clubMap[props.player.clubId] : null))

function submitLoan() {
  errorMsg.value = null
  const minWage = props.player.isLoanListed ? 50 : 75
  if (wageSplitPct.value < minWage) {
    errorMsg.value = `${originClub.value?.name ?? 'Klub pemilik'} menolak: minimal tanggungan gaji ${minWage}%.`
    return
  }

  const res = store.completeUserLoan({
    playerId: props.player.id,
    duration: duration.value,
    wageSplitPct: wageSplitPct.value,
    loanFeeIdr: loanFeeIdr.value,
    optionToBuyIdr: optionToBuyEnabled.value ? optionToBuyIdr.value : undefined,
  })
  if (!res.ok) {
    errorMsg.value = res.message
    return
  }
  successMsg.value = res.message
  setTimeout(() => emit('close'), 1100)
}
</script>

<template>
  <div class="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="w-full max-w-md bg-[#101827] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
      <div class="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
        <div>
          <div class="text-sm font-bold text-white">Ajukan Pinjaman Pemain</div>
          <div class="text-[11px] text-slate-400">
            {{ player.name }} ({{ player.position }}, {{ player.age }} thn) • {{ originClub?.name ?? 'Klub Asal' }}
          </div>
        </div>
        <button @click="emit('close')" class="p-1 rounded hover:bg-slate-800 text-slate-400 cursor-pointer">
          <X class="w-4 h-4" />
        </button>
      </div>

      <div class="p-5 space-y-4 text-xs">
        <div class="space-y-1.5">
          <label class="font-semibold text-slate-300">Durasi Pinjaman</label>
          <div class="grid grid-cols-2 gap-2">
            <button
              @click="duration = 'half_season'"
              :class="[
                'py-2 px-3 rounded-lg border text-left transition cursor-pointer',
                duration === 'half_season'
                  ? 'bg-sky-500/20 border-sky-500 text-sky-300'
                  : 'bg-slate-900 border-slate-800 text-slate-400',
              ]"
            >
              <div class="font-bold">Separuh Musim</div>
              <div class="text-[10px] opacity-80">Minimal (~6 bln)</div>
            </button>
            <button
              @click="duration = 'full_season'"
              :class="[
                'py-2 px-3 rounded-lg border text-left transition cursor-pointer',
                duration === 'full_season'
                  ? 'bg-sky-500/20 border-sky-500 text-sky-300'
                  : 'bg-slate-900 border-slate-800 text-slate-400',
              ]"
            >
              <div class="font-bold">1 Musim Penuh</div>
              <div class="text-[10px] opacity-80">s/d Akhir Musim</div>
            </button>
          </div>
          <div class="text-[11px] text-slate-400">Berakhir pada: <strong class="text-white">{{ endDatePreview }}</strong></div>
        </div>

        <div class="space-y-1.5">
          <label class="font-semibold text-slate-300">Pembagian Gaji Ditanggung Klub Anda ({{ wageSplitPct }}%)</label>
          <div class="grid grid-cols-3 gap-2">
            <button
              v-for="pct in [100, 75, 50]"
              :key="pct"
              @click="wageSplitPct = pct"
              :class="[
                'py-1.5 rounded-lg border font-bold cursor-pointer',
                wageSplitPct === pct
                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                  : 'bg-slate-900 border-slate-800 text-slate-400',
              ]"
            >
              {{ pct }}%
            </button>
          </div>
        </div>

        <div class="space-y-1.5">
          <label class="font-semibold text-slate-300">Biaya Pinjaman (Opsional)</label>
          <div class="flex items-center gap-1">
            <button @click="loanFeeIdr = Math.max(0, loanFeeIdr - nominalStep(loanFeeIdr))" class="px-2 py-2 rounded bg-slate-800">-</button>
            <div class="flex-1 px-3 py-2 text-center rounded bg-slate-900 border border-slate-700">{{ formatCompactCurrency(loanFeeIdr, store.currency) }}</div>
            <button @click="loanFeeIdr += nominalStep(loanFeeIdr)" class="px-2 py-2 rounded bg-slate-800">+</button>
          </div>
          <div class="text-[10px] text-slate-400">Gaji mingguan pemain: {{ formatMoney(player.wageWeeklyIdr, store.currency) }}</div>
        </div>

        <label class="flex items-center gap-2 cursor-pointer text-slate-300">
          <input type="checkbox" v-model="optionToBuyEnabled" class="rounded bg-slate-900 border-slate-700" />
          <span>Sertakan Opsi Beli Permanen ({{ formatMoney(optionToBuyIdr, store.currency) }})</span>
        </label>

        <div v-if="store.userClub" class="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800 text-[11px] space-y-0.5">
          <div class="flex justify-between">
            <span class="text-slate-400">Sisa Budget Transfer setelah transaksi:</span>
            <strong :class="store.userClub.budgetIdr - loanFeeIdr >= 0 ? 'text-emerald-400' : 'text-rose-400'">
              {{ formatMoney(store.userClub.budgetIdr - loanFeeIdr, store.currency) }}
            </strong>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-400">Sisa Gaji/mgg setelah transaksi:</span>
            <strong :class="store.userRemainingWageWeeklyIdr - Math.round(player.wageWeeklyIdr * (wageSplitPct / 100)) >= 0 ? 'text-amber-300' : 'text-rose-400'">
              {{ formatMoney(store.userRemainingWageWeeklyIdr - Math.round(player.wageWeeklyIdr * (wageSplitPct / 100)), store.currency) }}/mgg
            </strong>
          </div>
        </div>

        <div v-if="errorMsg" class="p-2.5 rounded-lg bg-rose-500/15 border border-rose-500/40 text-rose-300 flex items-center gap-2">
          <AlertCircle class="w-4 h-4 shrink-0" />
          <span>{{ errorMsg }}</span>
        </div>
        <div v-if="successMsg" class="p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-semibold">
          {{ successMsg }}
        </div>

        <div class="flex justify-end gap-2 pt-2 border-t border-slate-800">
          <button @click="emit('close')" class="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 font-semibold cursor-pointer">
            Batal
          </button>
          <button
            @click="submitLoan"
            :disabled="Boolean(successMsg)"
            class="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Handshake class="w-3.5 h-3.5" /> Kirim Tawaran Pinjaman
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
