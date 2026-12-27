<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useGameStore } from '../stores/gameStore'
import type { Player } from '../types/game'
import { formatCompactCurrency, formatMoney, getLeagueLabel } from '../utils/formatters'
import {
  canRecruitForeignPlayerForClub,
  canRegisterEnglishPlayer,
  canRegisterSpanishPlayer,
  canSignWithoutClubNegotiation,
  canTransferPlayerInWindow,
} from '../utils/leagueRegulations'
import { X, Info } from 'lucide-vue-next'
import ClubBadge from './ClubBadge.vue'
import CountryFlag from './CountryFlag.vue'

const props = defineProps<{ player: Player; stage?: 'club' | 'player'; transferFeeIdr?: number }>()
const emit = defineEmits<{ (e: 'close'): void }>()
const store = useGameStore()

const negStep = ref<'club' | 'player' | 'player_agreed' | 'done'>('club')
const activeModalTab = ref<'current' | 'history' | 'interested'>('current')
const negMessage = ref('')
const negSuccess = ref(false)
const feeAgreed = ref(false)
const contractAgreed = ref(false)
const patience = ref(100)
const offerType = ref<'Transfer' | 'Pinjaman'>('Transfer')
const clubFeeOffer = ref(0)
const wageOffer = ref(0)
const contractYears = ref(3)
const transferDate = ref<'Segera' | 'Jendela Transfer Berikutnya'>('Segera')
const sellOnPct = ref(0)
const buyBackEnabled = ref(false)
const buyBackFee = ref(0)
const swapPlayerId = ref('')
const loanDuration = ref<'6 bulan' | '1 musim'>('6 bulan')
const wageSplitPct = ref(100)
const loanOptionEnabled = ref(false)
const loanOptionFee = ref(0)
const recallClause = ref(false)

function getDecreaseStep(value: number): number {
  if (value > 1_000_000_000_000) return 100_000_000_000
  if (value >= 1_000_000_000_000) return 50_000_000_000
  if (value >= 100_000_000_000) return 50_000_000
  if (value >= 10_000_000_000) return 1_000_000_000
  if (value >= 1_000_000_000) return 100_000_000
  if (value >= 950_000_000) return 50_000_000
  if (value >= 900_000_000) return 100_000_000
  if (value >= 100_000_000) return 10_000_000
  if (value >= 10_000_000) return 1_000_000
  if (value >= 1_000_000) return 100_000
  return 50_000
}

function getIncreaseStep(value: number): number {
  if (value >= 1_000_000_000_000) return 50_000_000_000
  if (value >= 900_000_000_000) return 50_000_000_000
  if (value >= 950_000_000) return 50_000_000
  if (value >= 900_000_000) return 100_000_000
  if (value >= 100_000_000) return 10_000_000
  if (value >= 10_000_000) return 1_000_000
  if (value >= 1_000_000) return 100_000
  return 50_000
}

function decrease(value: number): number {
  return Math.max(0, value - getDecreaseStep(value))
}

function increase(value: number): number {
  return value + getIncreaseStep(value)
}

const transferBudgetLimit = computed(() => Math.max(0, store.userClub?.budgetIdr ?? 0))
const wageBudgetLimit = computed(() => Math.max(0, store.userRemainingWageWeeklyIdr))

function increaseWithin(value: number, limit: number): number {
  return Math.min(limit, increase(value))
}

function clampManual(value: number, limit: number): number {
  return Math.min(limit, Math.max(0, value))
}

function parseCompactCurrency(input: string): number | null {
  const normalized = input.trim().toLowerCase().replace(/\s/g, '').replace(',', '.')
  if (!normalized) return null
  const match = normalized.match(/^(?:rp)?([0-9]+(?:\.[0-9]+)?)(t|m|jt|rb)?$/)
  if (!match) {
    const digits = normalized.replace(/[^0-9]/g, '')
    return digits ? Number(digits) : null
  }
  const amount = Number(match[1])
  if (!Number.isFinite(amount)) return null
  if (match[2] === 't') return Math.round(amount * 1_000_000_000_000)
  if (match[2] === 'm') return Math.round(amount * 1_000_000_000)
  if (match[2] === 'jt') return Math.round(amount * 1_000_000)
  if (match[2] === 'rb') return Math.round(amount * 1_000)
  return Math.round(amount)
}

const editingFeeText = ref('')
const editingFee = ref(false)

function beginFeeEdit() {
  editingFee.value = true
  editingFeeText.value = formatCompactCurrency(clubFeeOffer.value, store.currency)
}

function commitFeeEdit() {
  const parsed = parseCompactCurrency(editingFeeText.value)
  if (parsed !== null) clubFeeOffer.value = clampManual(parsed, transferBudgetLimit.value)
  if (parsed !== null && parsed > transferBudgetLimit.value) {
    negMessage.value = `Maksimal sesuai anggaran transfer: ${formatCompactCurrency(transferBudgetLimit.value, store.currency)}`
  }
  editingFeeText.value = formatCompactCurrency(clubFeeOffer.value, store.currency)
  editingFee.value = false
}

const editingBuyBackText = ref('')
const editingBuyBack = ref(false)
function beginBuyBackEdit() {
  if (!buyBackEnabled.value) return
  editingBuyBack.value = true
  editingBuyBackText.value = formatCompactCurrency(buyBackFee.value, store.currency)
}
function commitBuyBackEdit() {
  const parsed = parseCompactCurrency(editingBuyBackText.value)
  if (parsed !== null) buyBackFee.value = clampManual(parsed, transferBudgetLimit.value)
  if (parsed !== null && parsed > transferBudgetLimit.value) {
    negMessage.value = `Maksimal sesuai anggaran transfer: ${formatCompactCurrency(transferBudgetLimit.value, store.currency)}`
  }
  editingBuyBackText.value = formatCompactCurrency(buyBackFee.value, store.currency)
  editingBuyBack.value = false
}

const editingLoanOptionText = ref('')
const editingLoanOption = ref(false)
function beginLoanOptionEdit() {
  if (!loanOptionEnabled.value) return
  editingLoanOption.value = true
  editingLoanOptionText.value = formatCompactCurrency(loanOptionFee.value, store.currency)
}
function commitLoanOptionEdit() {
  const parsed = parseCompactCurrency(editingLoanOptionText.value)
  if (parsed !== null) loanOptionFee.value = clampManual(parsed, transferBudgetLimit.value)
  if (parsed !== null && parsed > transferBudgetLimit.value) {
    negMessage.value = `Maksimal sesuai anggaran transfer: ${formatCompactCurrency(transferBudgetLimit.value, store.currency)}`
  }
  editingLoanOptionText.value = formatCompactCurrency(loanOptionFee.value, store.currency)
  editingLoanOption.value = false
}

const editingWageText = ref('')
const editingWage = ref(false)
function beginWageEdit() {
  editingWage.value = true
  editingWageText.value = formatCompactCurrency(wageOffer.value, store.currency)
}
function commitWageEdit() {
  const parsed = parseCompactCurrency(editingWageText.value)
  if (parsed !== null) wageOffer.value = clampManual(parsed, wageBudgetLimit.value)
  if (parsed !== null && parsed > wageBudgetLimit.value) {
    negMessage.value = `Maksimal sesuai gaji maksimum: ${formatCompactCurrency(wageBudgetLimit.value, store.currency)}`
  }
  editingWageText.value = formatCompactCurrency(wageOffer.value, store.currency)
  editingWage.value = false
}

const sourceClub = computed(() => (props.player.clubId ? store.clubMap[props.player.clubId] : null))
const isUserSemiPro = computed(() => store.userClub?.clubStatus === 'Semi-Pro')
const maxContractYears = computed(() => (isUserSemiPro.value ? 2 : props.player.age >= 31 ? 2 : props.player.age >= 30 ? 3 : 7))
const isFreeOrUncontractedDev = computed(() => canSignWithoutClubNegotiation(props.player, sourceClub.value))

function getLeagueCountryCode(league: string): string {
  if (league.startsWith('en_')) return 'England'
  if (league.startsWith('jp_')) return 'Japan'
  if (league.startsWith('es_')) return 'Spain'
  if (league.startsWith('br_')) return 'Brazil'
  if (league.startsWith('it_')) return 'Italy'
  return 'Indonesia'
}

const currentWindowId = computed(() => store.currentTransferWindowId)
const permanentWindowCheck = computed(() =>
  canTransferPlayerInWindow(props.player, 'permanent', currentWindowId.value)
)

const playerOfferHistory = computed(() => {
  const list = store.transferOfferHistoryByPlayerId?.[props.player.id] ?? []
  return list
    .filter((entry) => entry.windowId === currentWindowId.value)
    .sort((a, b) => b.date.localeCompare(a.date))
})

const playerInterestedClubs = computed(() => {
  const list = store.interestedClubsByPlayerId?.[props.player.id] ?? []
  return list.filter((entry) => entry.windowId === currentWindowId.value)
})

function init(p: Player) {
  activeModalTab.value = 'current'
  patience.value = 100
  negSuccess.value = false
  feeAgreed.value = false
  contractAgreed.value = false
  const foreignCheck = canRecruitForeignPlayerForClub(store.userClub, store.players, p)
  if (!foreignCheck.ok) {
    negStep.value = 'done'
    negSuccess.value = false
    negMessage.value = foreignCheck.message ?? 'Kuota pemain asing skuad sudah terpenuhi.'
    return
  }
  const enCheck = canRegisterEnglishPlayer(store.userClub, store.players, p, offerType.value === 'Pinjaman')
  if (!enCheck.ok) {
    negStep.value = 'done'
    negSuccess.value = false
    negMessage.value = enCheck.message ?? 'Kuota pendaftaran skuad Inggris sudah penuh.'
    return
  }
  const esCheck = canRegisterSpanishPlayer(store.userClub, store.players, p)
  if (!esCheck.ok) {
    negStep.value = 'done'
    negSuccess.value = false
    negMessage.value = esCheck.message ?? 'Kuota pendaftaran skuad Spanyol sudah penuh.'
    return
  }
  if (props.stage === 'player' || isFreeOrUncontractedDev.value) {
    negStep.value = 'player'
    clubFeeOffer.value = props.stage === 'player' ? (props.transferFeeIdr ?? 0) : 0
    wageOffer.value = p.wageWeeklyIdr > 0 ? p.wageWeeklyIdr : Math.max(2_500_000, Math.round((p.overall - 30) * 350_000))
    negMessage.value =
      p.clubId && isFreeOrUncontractedDev.value
        ? `${p.name} belum memiliki kontrak profesional — rekrut langsung tanpa biaya transfer klub (Rp 0).`
        : p.clubId === null
          ? `${p.name} berstatus Free Agent. Ajukan tawaran gaji dan kontrak.`
          : `Negosiasi kontrak pribadi dengan ${p.name}.`
    return
  }
  if (!store.isTransferWindowOpen) {
    negStep.value = 'done'
    negMessage.value = 'Bursa transfer sedang ditutup.'
  } else {
    negStep.value = 'club'
    clubFeeOffer.value = p.marketValueIdr
    wageOffer.value = Math.round(p.wageWeeklyIdr * 1.1)
    buyBackFee.value = p.marketValueIdr
    loanOptionFee.value = p.marketValueIdr
    negMessage.value = `Negosiasi dengan ${(p.clubId ? store.clubMap[p.clubId]?.name : undefined) ?? 'klub asal'}.`
  }
}

watch(() => [props.player, props.stage, props.transferFeeIdr], () => init(props.player), { immediate: true })

function submitClubOffer() {
  if (!store.userClub) return
  if (offerType.value === 'Transfer' && !permanentWindowCheck.value.ok) {
    negMessage.value =
      permanentWindowCheck.value.message ??
      'Pemain baru saja bergabung secara permanen pada jendela transfer ini dan tidak bisa dibeli kembali hingga jendela berikutnya.'
    return
  }
  if (clubFeeOffer.value > store.userClub.budgetIdr) {
    negMessage.value = 'Anggaran transfer klub tidak mencukupi.'
    return
  }
  if (offerType.value === 'Pinjaman') {
    const res = store.completeUserLoan({
      playerId: props.player.id,
      duration: loanDuration.value === '6 bulan' ? 'half_season' : 'full_season',
      wageSplitPct: wageSplitPct.value,
      loanFeeIdr: loanOptionEnabled.value ? loanOptionFee.value : 0,
      optionToBuyIdr: loanOptionEnabled.value ? loanOptionFee.value : undefined,
    })
    store.recordPlayerTransferInterest(props.player.id, {
      clubId: store.userClub.id,
      clubName: store.userClub.name,
      league: store.userClub.league,
      windowId: currentWindowId.value,
      status: res.ok ? 'Sedang Menawar' : 'Tawaran Ditolak',
      reason: 'Minat peminjaman manajer',
      lastUpdated: store.currentDate,
    })
    store.recordPlayerTransferOffer(props.player.id, {
      id: `off_user_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      playerId: props.player.id,
      windowId: currentWindowId.value,
      date: store.currentDate,
      clubId: store.userClub.id,
      clubName: store.userClub.name,
      offerType: 'Pinjaman',
      feeIdr: loanOptionEnabled.value ? loanOptionFee.value : 0,
      status: res.ok ? 'Diterima' : 'Ditolak',
      isUserClub: true,
    })
    negStep.value = 'done'
    negSuccess.value = res.ok
    negMessage.value = res.message
    return
  }
  const asking = props.player.marketValueIdr * (props.player.isTransferListed ? 0.85 : 1.05)
  if (clubFeeOffer.value >= asking) {
    store.recordPlayerTransferInterest(props.player.id, {
      clubId: store.userClub.id,
      clubName: store.userClub.name,
      league: store.userClub.league,
      windowId: currentWindowId.value,
      status: 'Sedang Menawar',
      reason: 'Kesepakatan biaya tercapai',
      lastUpdated: store.currentDate,
    })
    store.recordPlayerTransferOffer(props.player.id, {
      id: `off_user_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      playerId: props.player.id,
      windowId: currentWindowId.value,
      date: store.currentDate,
      clubId: store.userClub.id,
      clubName: store.userClub.name,
      offerType: swapPlayerId.value ? 'Tukar Pemain' : 'Transfer',
      feeIdr: clubFeeOffer.value,
      sellOnPct: sellOnPct.value > 0 ? sellOnPct.value : undefined,
      buyBackFeeIdr: buyBackEnabled.value ? buyBackFee.value : undefined,
      status: 'Diterima',
      isUserClub: true,
    })
    negStep.value = 'done'
    negSuccess.value = true
    feeAgreed.value = true
    negMessage.value = 'Kesepakatan biaya tercapai. Pesan negosiasi kontrak pribadi dijadwalkan 2 hari kemudian.'
    store.schedulePlayerNegotiation(props.player.id, clubFeeOffer.value)
  } else {
    store.recordPlayerTransferInterest(props.player.id, {
      clubId: store.userClub.id,
      clubName: store.userClub.name,
      league: store.userClub.league,
      windowId: currentWindowId.value,
      status: 'Tawaran Ditolak',
      reason: 'Negosiasi biaya transfer',
      lastUpdated: store.currentDate,
    })
    store.recordPlayerTransferOffer(props.player.id, {
      id: `off_user_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      playerId: props.player.id,
      windowId: currentWindowId.value,
      date: store.currentDate,
      clubId: store.userClub.id,
      clubName: store.userClub.name,
      offerType: swapPlayerId.value ? 'Tukar Pemain' : 'Transfer',
      feeIdr: clubFeeOffer.value,
      sellOnPct: sellOnPct.value > 0 ? sellOnPct.value : undefined,
      buyBackFeeIdr: buyBackEnabled.value ? buyBackFee.value : undefined,
      status: 'Ditolak',
      isUserClub: true,
    })
    patience.value = Math.max(0, patience.value - 30)
    negMessage.value = 'Tawaran ditolak atau dianggap terlalu rendah.'
  }
}

function submitContractOffer() {
  if (contractAgreed.value) return
  const res = store.completeTransferSigning({
    playerId: props.player.id,
    transferFeeIdr: isFreeOrUncontractedDev.value ? 0 : (props.player.clubId ? clubFeeOffer.value : 0),
    agreedWageWeeklyIdr: wageOffer.value,
    contractYears: contractYears.value,
  })
  if (res.ok) {
    contractAgreed.value = true
    negStep.value = 'player_agreed'
    negSuccess.value = true
    negMessage.value = res.message
    store.completePlayerNegotiation(props.player.id)
  } else {
    negStep.value = 'player'
    negSuccess.value = false
    negMessage.value = res.message
  }
}
</script>

<template>
  <div class="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-[#101827] border border-slate-700 rounded-2xl shadow-2xl">
      <div class="px-5 py-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
        <div class="text-sm font-bold text-white">Negosiasi {{ offerType }}: {{ player.name }}</div>
        <button @click="emit('close')" class="p-1 rounded hover:bg-slate-800 text-slate-400"><X class="w-4 h-4" /></button>
      </div>
      <div class="flex border-b border-slate-800 text-xs">
        <button
          @click="activeModalTab = 'current'"
          :class="[
            'px-4 py-2.5 cursor-pointer transition',
            activeModalTab === 'current'
              ? 'text-sky-300 border-b-2 border-sky-400 font-semibold'
              : 'text-slate-400 hover:text-slate-200',
          ]"
        >
          Penawaran Saat Ini
        </button>
        <button
          @click="activeModalTab = 'history'"
          :class="[
            'px-4 py-2.5 cursor-pointer transition flex items-center gap-1.5',
            activeModalTab === 'history'
              ? 'text-sky-300 border-b-2 border-sky-400 font-semibold'
              : 'text-slate-400 hover:text-slate-200',
          ]"
        >
          <span>Penawaran Sebelumnya</span>
          <span v-if="playerOfferHistory.length" class="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-800 text-slate-300">{{ playerOfferHistory.length }}</span>
        </button>
        <button
          @click="activeModalTab = 'interested'"
          :class="[
            'px-4 py-2.5 cursor-pointer transition flex items-center gap-1.5',
            activeModalTab === 'interested'
              ? 'text-sky-300 border-b-2 border-sky-400 font-semibold'
              : 'text-slate-400 hover:text-slate-200',
          ]"
        >
          <span>Klub yang Tertarik</span>
          <span v-if="playerInterestedClubs.length" class="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-800 text-slate-300">{{ playerInterestedClubs.length }}</span>
        </button>
        <Info class="w-4 h-4 m-2.5 text-slate-500" />
      </div>
      <div class="grid grid-cols-1 md:grid-cols-[280px_1fr]">
        <aside class="p-5 border-r border-slate-800 space-y-3">
          <div class="flex items-center gap-3">
            <div class="w-16 h-20 rounded bg-slate-800 border border-slate-700 flex items-end justify-center text-3xl">♟</div>
            <div class="min-w-0"><div class="text-lg font-bold text-white truncate">{{ player.name }}</div><div class="text-xs text-slate-400">{{ player.position }} • OVR {{ player.overall }}</div><CountryFlag :country="player.nationality" size="sm" /></div>
          </div>
          <div v-if="sourceClub" class="flex items-center gap-2"><ClubBadge :club="sourceClub" size="sm" /><span class="text-xs">{{ sourceClub.name }}</span></div>
          <div class="grid grid-cols-2 gap-2 text-[11px]">
            <div class="text-slate-400">Nilai</div><div>{{ formatMoney(player.marketValueIdr, store.currency) }}</div>
            <div class="text-slate-400">Gaji</div><div>{{ formatMoney(player.wageWeeklyIdr, store.currency) }}/mgg</div>
            <div class="text-slate-400">Kontrak Berakhir</div><div>{{ player.clubId ? player.contractEndYear : 'Free Agent' }}</div>
            <div class="text-slate-400">Status Skuad</div><div>{{ player.squadStatus }}</div>
            <div class="text-slate-400">Minat</div><div>{{ patience }}%</div>
          </div>
        </aside>
        <section class="p-5 space-y-4 text-xs">
          <template v-if="activeModalTab === 'history'">
            <div class="flex items-center justify-between pb-2 border-b border-slate-800">
              <div class="font-bold text-white">Riwayat Penawaran Jendela Transfer ({{ currentWindowId }})</div>
              <span class="text-[11px] text-slate-400">{{ playerOfferHistory.length }} penawaran</span>
            </div>
            <div v-if="playerOfferHistory.length === 0" class="py-10 text-center text-slate-400">
              Belum ada riwayat penawaran pada jendela transfer ini.
            </div>
            <div v-else class="overflow-x-auto border border-slate-800 rounded-xl">
              <table class="w-full text-xs text-left">
                <thead class="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                  <tr>
                    <th class="py-2.5 px-3">Tanggal</th>
                    <th class="py-2.5 px-3">Klub Penawar</th>
                    <th class="py-2.5 px-3">Jenis</th>
                    <th class="py-2.5 px-3 text-right">Nilai Tawaran</th>
                    <th class="py-2.5 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-800/60">
                  <tr v-for="off in playerOfferHistory" :key="off.id" class="hover:bg-slate-800/30">
                    <td class="py-2.5 px-3 text-slate-400 font-mono whitespace-nowrap">{{ off.date }}</td>
                    <td class="py-2.5 px-3">
                      <div class="flex items-center gap-2">
                        <ClubBadge v-if="store.clubMap[off.clubId]" :club="store.clubMap[off.clubId]" size="xs" />
                        <span class="font-semibold text-white">{{ off.clubName }}</span>
                        <span v-if="off.isUserClub" class="px-1.5 py-0.5 rounded text-[9px] font-bold bg-sky-500/20 text-sky-300 border border-sky-500/40">Anda</span>
                      </div>
                    </td>
                    <td class="py-2.5 px-3 text-slate-300">{{ off.offerType }}</td>
                    <td class="py-2.5 px-3 text-right">
                      <div class="font-bold text-white">{{ formatCompactCurrency(off.feeIdr, store.currency) }}</div>
                      <div v-if="off.sellOnPct || off.buyBackFeeIdr" class="text-[10px] text-slate-400">
                        <span v-if="off.sellOnPct">Sell-on {{ off.sellOnPct }}%</span>
                        <span v-if="off.sellOnPct && off.buyBackFeeIdr"> • </span>
                        <span v-if="off.buyBackFeeIdr">Beli kembali {{ formatCompactCurrency(off.buyBackFeeIdr, store.currency) }}</span>
                      </div>
                    </td>
                    <td class="py-2.5 px-3 text-right">
                      <span
                        :class="[
                          'px-2 py-0.5 rounded text-[10px] font-bold border',
                          off.status === 'Diterima'
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                            : off.status === 'Ditolak' || off.status === 'Ditarik'
                              ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                              : off.status === 'Negosiasi Ulang'
                                ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                                : 'bg-sky-500/15 text-sky-300 border-sky-500/40',
                        ]"
                      >
                        {{ off.status }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </template>

          <template v-else-if="activeModalTab === 'interested'">
            <div class="flex items-center justify-between pb-2 border-b border-slate-800">
              <div class="font-bold text-white">Klub yang Tertarik ({{ currentWindowId }})</div>
              <span class="text-[11px] text-slate-400">{{ playerInterestedClubs.length }} klub</span>
            </div>
            <div v-if="playerInterestedClubs.length === 0" class="py-10 text-center text-slate-400">
              Belum ada klub yang tertarik pada jendela transfer ini.
            </div>
            <div v-else class="overflow-x-auto border border-slate-800 rounded-xl">
              <table class="w-full text-xs text-left">
                <thead class="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                  <tr>
                    <th class="py-2.5 px-3">Klub</th>
                    <th class="py-2.5 px-3">Liga / Negara</th>
                    <th class="py-2.5 px-3">Status Minat</th>
                    <th class="py-2.5 px-3">Alasan</th>
                    <th class="py-2.5 px-3 text-right">Terakhir</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-800/60">
                  <tr v-for="ic in playerInterestedClubs" :key="ic.clubId" class="hover:bg-slate-800/30">
                    <td class="py-2.5 px-3">
                      <div class="flex items-center gap-2">
                        <ClubBadge v-if="store.clubMap[ic.clubId]" :club="store.clubMap[ic.clubId]" size="xs" />
                        <span class="font-semibold text-white">{{ ic.clubName }}</span>
                      </div>
                    </td>
                    <td class="py-2.5 px-3">
                      <div class="flex items-center gap-1.5 text-slate-300">
                        <CountryFlag :country="getLeagueCountryCode(ic.league)" size="xs" />
                        <span>{{ getLeagueLabel(ic.league) }}</span>
                      </div>
                    </td>
                    <td class="py-2.5 px-3">
                      <span
                        :class="[
                          'px-2 py-0.5 rounded text-[10px] font-bold border',
                          ic.status === 'Minat Serius'
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                            : ic.status === 'Sedang Menawar'
                              ? 'bg-sky-500/15 text-sky-300 border-sky-500/40'
                              : ic.status === 'Tawaran Ditolak'
                                ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                                : 'bg-amber-500/15 text-amber-300 border-amber-500/40',
                        ]"
                      >
                        {{ ic.status }}
                      </span>
                    </td>
                    <td class="py-2.5 px-3 text-slate-300">{{ ic.reason }}</td>
                    <td class="py-2.5 px-3 text-right text-slate-400 font-mono whitespace-nowrap">{{ ic.lastUpdated }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </template>

          <div v-else-if="negStep === 'club'">
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label class="block text-slate-400 mb-1">Jenis Tawaran</label>
                <select v-model="offerType" class="w-full px-3 py-2 rounded bg-slate-900 border border-slate-700">
                  <option value="Transfer" :disabled="!permanentWindowCheck.ok">
                    Transfer{{ !permanentWindowCheck.ok ? ' (Terkunci di Jendela Ini)' : '' }}
                  </option>
                  <option value="Pinjaman">Pinjaman</option>
                </select>
                <p v-if="!permanentWindowCheck.ok" class="mt-1 text-[10px] text-amber-300 leading-snug">
                  {{ permanentWindowCheck.message }}
                </p>
              </div>
              <template v-if="offerType === 'Transfer'">
                <div>
                  <label class="block text-slate-400 mb-1">Biaya Transfer</label>
                  <div class="flex items-center gap-1">
                    <button @click="clubFeeOffer = decrease(clubFeeOffer)" :disabled="feeAgreed" class="px-2 py-2 rounded bg-slate-800 disabled:opacity-40">-</button>
                    <input
                      :value="editingFee ? editingFeeText : formatCompactCurrency(clubFeeOffer, store.currency)"
                      @focus="beginFeeEdit"
                      @input="editingFeeText = ($event.target as HTMLInputElement).value"
                      @blur="commitFeeEdit"
                      @keydown.enter.prevent="commitFeeEdit"
                      type="text"
                      :disabled="feeAgreed"
                      class="min-w-0 flex-1 px-3 py-2 text-center rounded bg-slate-900 border border-slate-700 text-white disabled:opacity-60"
                    />
                    <button @click="clubFeeOffer = increaseWithin(clubFeeOffer, transferBudgetLimit)" :disabled="feeAgreed || clubFeeOffer >= transferBudgetLimit" class="px-2 py-2 rounded bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed">+</button>
                  </div>
                </div>
                <div><label class="block text-slate-400 mb-1">Tanggal Transfer</label><select v-model="transferDate" class="w-full px-3 py-2 rounded bg-slate-900 border border-slate-700"><option>Segera</option><option>Jendela Transfer Berikutnya</option></select></div>
                <div><label class="block text-slate-400 mb-1">Dijual dengan Persentase</label><input v-model.number="sellOnPct" type="number" min="0" max="100" class="w-full px-3 py-2 rounded bg-slate-900 border border-slate-700" /></div>
                <div>
                  <label class="block text-slate-400 mb-1"><input v-model="buyBackEnabled" type="checkbox" /> Biaya Beli Kembali</label>
                  <div class="flex items-center gap-1">
                    <button @click="buyBackFee = decrease(buyBackFee)" :disabled="!buyBackEnabled" class="px-2 py-2 rounded bg-slate-800 disabled:opacity-50">-</button>
                    <input
                      v-if="buyBackEnabled"
                      :value="editingBuyBack ? editingBuyBackText : formatCompactCurrency(buyBackFee, store.currency)"
                      @focus="beginBuyBackEdit"
                      @input="editingBuyBackText = ($event.target as HTMLInputElement).value"
                      @blur="commitBuyBackEdit"
                      @keydown.enter.prevent="commitBuyBackEdit"
                      type="text"
                      class="min-w-0 flex-1 px-3 py-2 text-center rounded bg-slate-900 border border-slate-700 text-white"
                    />
                    <div v-else class="flex-1 px-3 py-2 text-center rounded bg-slate-900 border border-slate-700">Belum Diatur</div>
                    <button @click="buyBackFee = increaseWithin(buyBackFee, transferBudgetLimit)" :disabled="!buyBackEnabled || buyBackFee >= transferBudgetLimit" class="px-2 py-2 rounded bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed">+</button>
                  </div>
                </div>
                <div><label class="block text-slate-400 mb-1">Tukar Pemain</label><select v-model="swapPlayerId" class="w-full px-3 py-2 rounded bg-slate-900 border border-slate-700"><option value="">Tidak Ada</option><option v-for="p in store.userSquad" :key="p.id" :value="p.id">{{ p.name }}</option></select></div>
              </template>
              <template v-else>
                <div><label class="block text-slate-400 mb-1">Durasi</label><select v-model="loanDuration" class="w-full px-3 py-2 rounded bg-slate-900 border border-slate-700"><option>6 bulan</option><option>1 musim</option></select></div>
                <div><label class="block text-slate-400 mb-1">Gaji ditanggung</label><select v-model.number="wageSplitPct" class="w-full px-3 py-2 rounded bg-slate-900 border border-slate-700"><option :value="100">100%</option><option :value="75">75%</option><option :value="50">50%</option><option :value="25">25%</option><option :value="0">0%</option></select><div class="text-[10px] text-slate-500 mt-1">{{ wageSplitPct }}% ({{ formatMoney(player.wageWeeklyIdr * wageSplitPct / 100, store.currency) }})</div></div>
                <div>
                  <label class="block text-slate-400 mb-1"><input v-model="loanOptionEnabled" type="checkbox" /> Biaya Pelepasan</label>
                  <div class="flex items-center gap-1">
                    <button @click="loanOptionFee = decrease(loanOptionFee)" :disabled="!loanOptionEnabled" class="px-2 py-2 rounded bg-slate-800 disabled:opacity-50">-</button>
                    <input
                      v-if="loanOptionEnabled"
                      :value="editingLoanOption ? editingLoanOptionText : formatCompactCurrency(loanOptionFee, store.currency)"
                      @focus="beginLoanOptionEdit"
                      @input="editingLoanOptionText = ($event.target as HTMLInputElement).value"
                      @blur="commitLoanOptionEdit"
                      @keydown.enter.prevent="commitLoanOptionEdit"
                      type="text"
                      class="min-w-0 flex-1 px-3 py-2 text-center rounded bg-slate-900 border border-slate-700 text-white"
                    />
                    <div v-else class="flex-1 px-3 py-2 text-center rounded bg-slate-900 border border-slate-700">Belum Diatur</div>
                    <button @click="loanOptionFee = increaseWithin(loanOptionFee, transferBudgetLimit)" :disabled="!loanOptionEnabled || loanOptionFee >= transferBudgetLimit" class="px-2 py-2 rounded bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed">+</button>
                  </div>
                </div>
                <div><label class="block text-slate-400 mb-1">Klausul Pemanggilan Kembali</label><button @click="recallClause = !recallClause" :class="['w-full py-2 rounded border', recallClause ? 'bg-sky-500/20 border-sky-500 text-sky-300' : 'bg-slate-900 border-slate-700']">{{ recallClause ? 'Aktif' : 'Nonaktif' }}</button></div>
              </template>
            </div>
          </div>
          <div v-else-if="negStep === 'player' || negStep === 'player_agreed'" class="space-y-3">
            <div>
              <label class="block text-slate-400 mb-1">Gaji Mingguan</label>
              <div class="flex items-center gap-1">
                <button @click="wageOffer = decrease(wageOffer)" :disabled="contractAgreed" class="px-2 py-2 rounded bg-slate-800 disabled:opacity-40">-</button>
                <input
                  :value="editingWage ? editingWageText : formatCompactCurrency(wageOffer, store.currency)"
                  @focus="beginWageEdit"
                  @input="editingWageText = ($event.target as HTMLInputElement).value"
                  @blur="commitWageEdit"
                  @keydown.enter.prevent="commitWageEdit"
                  type="text"
                  :disabled="contractAgreed"
                  class="min-w-0 flex-1 px-3 py-2 text-center rounded bg-slate-900 border border-slate-700 text-white disabled:opacity-60"
                />
                <button @click="wageOffer = increaseWithin(wageOffer, wageBudgetLimit)" :disabled="contractAgreed || wageOffer >= wageBudgetLimit" class="px-2 py-2 rounded bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed">+</button>
              </div>
            </div>
            <div>
              <div class="flex items-center justify-between mb-1">
                <label class="text-slate-400">
                  Durasi Kontrak: {{ contractYears === 0.5 ? 'Setengah Musim' : `${contractYears} Tahun` }}
                </label>
                <button
                  type="button"
                  :disabled="contractAgreed"
                  @click="contractYears = contractYears === 0.5 ? 2 : 0.5"
                  :class="['px-2 py-0.5 rounded text-[10px] font-semibold border cursor-pointer disabled:opacity-50', contractYears === 0.5 ? 'bg-sky-500/20 border-sky-500 text-sky-300' : 'bg-slate-800 border-slate-700 text-slate-300']"
                >
                  Setengah Musim
                </button>
              </div>
              <input v-model.number="contractYears" type="range" min="1" :max="maxContractYears" :disabled="contractAgreed" class="w-full accent-emerald-500 disabled:opacity-60" />
            </div>
            <button v-if="!contractAgreed" @click="submitContractOffer" class="px-4 py-2 rounded bg-emerald-600 text-white font-bold">Finalisasi Kontrak</button>
          </div>
          <div v-else class="p-3 rounded border bg-slate-900 border-slate-800">{{ negMessage }}</div>
        </section>
      </div>
      <div class="px-5 py-3 border-t border-slate-800 grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-3 text-[11px]">
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div><span class="text-slate-400">Anggaran Transfer</span><div class="font-bold text-emerald-400">{{ formatMoney(store.userClub?.budgetIdr ?? 0, store.currency) }}</div></div>
          <div><span class="text-slate-400">Gaji Maksimum</span><div class="font-bold text-sky-400">{{ formatMoney(store.userRemainingWageWeeklyIdr, store.currency) }}</div></div>
          <div class="col-span-2"><span class="text-slate-400">Suasana Hati</span><div class="h-2 mt-1 bg-slate-800 rounded"><div class="h-2 bg-emerald-500 rounded" :style="{ width: `${patience}%` }" /></div></div>
        </div>
        <div class="p-2 rounded bg-slate-950 border border-slate-800"><span class="text-amber-300 font-bold">Petunjuk Asisten:</span> {{ negMessage }}</div>
      </div>
      <div class="px-5 py-3 border-t border-slate-800 flex justify-end gap-2">
        <button @click="emit('close')" class="px-3 py-2 rounded bg-slate-800 text-slate-200">Tutup</button>
        <button @click="emit('close')" class="px-3 py-2 rounded bg-slate-800 text-slate-200">Keluar dari Negosiasi</button>
        <button
          @click="feeAgreed || contractAgreed ? emit('close') : negStep === 'player' ? submitContractOffer() : submitClubOffer()"
          class="px-4 py-2 rounded bg-emerald-600 text-white font-bold"
        >
          {{ feeAgreed || contractAgreed ? 'Selesai' : 'Sarankan Ketentuan' }}
        </button>
      </div>
    </div>
  </div>
</template>
