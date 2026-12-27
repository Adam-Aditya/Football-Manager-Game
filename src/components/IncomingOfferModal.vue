<script setup lang="ts">
import { computed, ref } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { formatCompactCurrency, formatMoney } from '../utils/formatters'
import ClubBadge from './ClubBadge.vue'
import { X } from 'lucide-vue-next'

const props = defineProps<{
  msgId: string
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const store = useGameStore()

const msg = computed(() => store.inbox.find((m) => m.id === props.msgId))
const offer = computed(() => msg.value?.incomingOffer)
const buyerClub = computed(() => (offer.value ? store.clubMap[offer.value.buyerClubId] : undefined))

const counterFee = ref(
  offer.value ? Math.round((offer.value.offerFeeIdr * 1.15) / 25_000_000) * 25_000_000 : 0
)
const feedback = ref('')

function handleCounter() {
  const res = store.counterIncomingOffer(props.msgId, counterFee.value)
  feedback.value = res.message
}

function handleAccept() {
  const res = store.acceptIncomingOffer(props.msgId)
  feedback.value = res.message
}

function handleReject() {
  store.rejectIncomingOffer(props.msgId)
  emit('close')
}
</script>

<template>
  <div class="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="w-full max-w-lg bg-[#101827] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
      <div class="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
        <div class="text-sm font-bold text-white">Negosiasi Tawaran Transfer Masuk</div>
        <button @click="emit('close')" class="p-1 rounded hover:bg-slate-800 text-slate-400 cursor-pointer">
          <X class="w-4 h-4" />
        </button>
      </div>

      <div v-if="offer" class="p-5 space-y-4 text-xs">
        <div class="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-3">
          <div class="flex items-center gap-2.5">
            <ClubBadge :club="buyerClub" size="sm" />
            <div>
              <div class="font-bold text-white">{{ offer.buyerClubName }}</div>
              <div class="text-[11px] text-slate-400">Menawar {{ offer.playerName }} ({{ offer.position }}, {{ offer.age }} thn)</div>
            </div>
          </div>
          <span class="text-[10px] text-amber-300 font-semibold">Batas: Pekan {{ offer.deadlineWeek }}</span>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <div class="text-[10px] text-slate-400">Tawaran Masuk</div>
            <div class="text-sm font-extrabold text-emerald-400">{{ formatMoney(offer.offerFeeIdr, store.currency) }}</div>
          </div>
          <div class="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <div class="text-[10px] text-slate-400">Nilai Pasar Pemain</div>
            <div class="text-sm font-bold text-slate-200">{{ formatMoney(offer.marketValueIdr, store.currency) }}</div>
          </div>
        </div>

        <div v-if="feedback" class="p-3 rounded-lg bg-slate-900 border border-sky-500/40 text-sky-200">
          {{ feedback }}
        </div>

        <template v-if="offer.status === 'pending'">
          <div>
            <label class="block text-slate-400 mb-1">Permintaan Harga Counter Offer</label>
            <div class="flex items-center gap-1">
              <button @click="counterFee = Math.max(0, counterFee - 25000000)" class="px-2 py-2 rounded bg-slate-800">-</button>
              <div class="flex-1 px-3 py-2 text-center rounded-lg bg-slate-900 border border-slate-700 text-white">{{ formatCompactCurrency(counterFee, store.currency) }}</div>
              <button @click="counterFee += 25000000" class="px-2 py-2 rounded bg-slate-800">+</button>
            </div>
          </div>

          <div class="flex flex-wrap gap-2">
            <button
              @click="handleCounter"
              class="flex-1 py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold cursor-pointer"
            >
              Kirim Counter Offer
            </button>
            <button
              @click="handleAccept"
              class="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
            >
              Terima Tawaran
            </button>
            <button
              @click="handleReject"
              class="py-2.5 px-3 rounded-xl bg-rose-600/80 hover:bg-rose-500 text-white font-semibold cursor-pointer"
            >
              Tolak
            </button>
          </div>
        </template>

        <template v-else>
          <div class="text-center">
            <div class="font-bold text-slate-200 mb-3">
              Status: {{ offer.status === 'accepted' ? 'Diterima (Terjual)' : offer.status === 'rejected' ? 'Ditolak' : 'Ditarik / Kedaluwarsa' }}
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
