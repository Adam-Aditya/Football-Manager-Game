<script setup lang="ts">
import { computed, ref } from 'vue'
import { PERSONAL_ASSETS } from '../data/personalAssets'
import { useGameStore } from '../stores/gameStore'
import { formatMoney } from '../utils/formatters'
import {
  Crown,
  Wallet,
  Building2,
  TrendingUp,
  CheckCircle2,
  PlusCircle,
  ShieldAlert,
} from 'lucide-vue-next'

const store = useGameStore()

const feedback = ref<string | null>(null)
const injectAmount = ref(1_000_000_000)
const selectedMinorityClubId = ref(
  store.clubs.find((c) => c.id !== store.manager.clubId)?.id ?? ''
)

const club = computed(() => store.userClub)
const onePctCost = computed(() => Math.round((club.value?.valuationIdr ?? 100_000_000_000) / 100))

function notify(msg: string) {
  feedback.value = msg
  setTimeout(() => (feedback.value = null), 3500)
}

function buyShare(pct: number) {
  const res = store.buyClubShares(pct)
  notify(res.message)
}

function buyAsset(id: string) {
  const res = store.buyPersonalAsset(id)
  notify(res.message)
}

function handleInject() {
  const res = store.injectClubFunds(injectAmount.value)
  notify(res.message)
}

function handleUpgradeStaff() {
  const res = store.upgradeClubStaff()
  notify(res.message)
}

function handleBuyMinority(pct: number) {
  if (!selectedMinorityClubId.value) return
  const res = store.buyMinorityStake(selectedMinorityClubId.value, pct)
  notify(res.message)
}
</script>

<template>
  <div class="space-y-4">
    <div v-if="feedback" class="px-4 py-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-200 text-xs font-medium">
      {{ feedback }}
    </div>

    <!-- Top Manager -> President Progression Banner -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div class="lg:col-span-5 bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-3">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            <div
              :class="[
                'w-10 h-10 rounded-xl flex items-center justify-center border',
                store.manager.isClubPresident
                  ? 'bg-amber-500/20 border-amber-500 text-amber-400'
                  : 'bg-sky-500/20 border-sky-500 text-sky-400',
              ]"
            >
              <Crown class="w-5 h-5" />
            </div>
            <div>
              <div class="text-sm font-bold text-white">{{ store.manager.name }}</div>
              <div class="text-xs font-semibold" :class="store.manager.isClubPresident ? 'text-amber-400' : 'text-sky-400'">
                {{ store.manager.isClubPresident ? 'Club President & Manager' : 'Head Coach / Manager' }}
              </div>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-xs font-bold text-white">
            Lisensi {{ store.manager.coachingLicense }}
          </span>
        </div>

        <div class="grid grid-cols-2 gap-2 text-xs">
          <div class="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800">
            <div class="text-slate-400 text-[10px]">Saldo Pribadi</div>
            <div class="font-bold text-emerald-400 text-sm">{{ formatMoney(store.manager.personalBalanceIdr, store.currency) }}</div>
          </div>
          <div class="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800">
            <div class="text-slate-400 text-[10px]">Gaji + Passive / Bln</div>
            <div class="font-bold text-sky-400 text-sm">
              {{ formatMoney(store.manager.monthlySalaryIdr + store.totalPassiveIncomeMonthly, store.currency) }}
            </div>
          </div>
          <div class="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800">
            <div class="text-slate-400 text-[10px]">Reputasi Manajer</div>
            <div class="font-bold text-white">{{ Math.round(store.manager.reputation) }} / 100</div>
          </div>
          <div class="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800">
            <div class="text-slate-400 text-[10px]">Loyalitas Suporter</div>
            <div class="font-bold text-white">{{ Math.round(store.manager.fanLoyalty) }} / 100</div>
          </div>
        </div>

        <div class="text-[11px] text-slate-400 flex items-center justify-between pt-1 border-t border-slate-800">
          <span>Rekor Karir: {{ store.manager.careerWins }}M - {{ store.manager.careerDraws }}S - {{ store.manager.careerLosses }}K</span>
          <span>Trofi: {{ store.manager.trophies.length }}</span>
        </div>
      </div>

      <!-- Club Shares & President Takeover -->
      <div class="lg:col-span-7 bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-3">
        <div class="flex items-center justify-between">
          <h3 class="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Building2 class="w-4 h-4 text-amber-400" />
            Akuisisi Saham {{ club?.name }}
          </h3>
          <span class="text-xs font-bold text-amber-400">{{ store.manager.clubOwnershipPct }}% / 100%</span>
        </div>

        <div class="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800 relative">
          <div
            class="h-full bg-gradient-to-r from-sky-500 to-amber-400 transition-all"
            :style="{ width: `${store.manager.clubOwnershipPct}%` }"
          />
          <div class="absolute top-0 bottom-0 left-[51%] w-0.5 bg-white/70" title="51% Club President" />
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <span>Valuasi Klub: <strong class="text-white">{{ formatMoney(club?.valuationIdr ?? 0, store.currency) }}</strong></span>
          <span>Harga 1% Saham: <strong class="text-amber-400">{{ formatMoney(onePctCost, store.currency) }}</strong></span>
        </div>

        <div class="flex flex-wrap gap-2">
          <button @click="buyShare(1)" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white cursor-pointer">
            Beli 1% ({{ formatMoney(onePctCost, store.currency) }})
          </button>
          <button @click="buyShare(5)" class="px-3 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-600 text-xs font-semibold text-white cursor-pointer">
            Beli 5% ({{ formatMoney(onePctCost * 5, store.currency) }})
          </button>
          <button @click="buyShare(10)" class="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-xs font-semibold text-white cursor-pointer">
            Beli 10% ({{ formatMoney(onePctCost * 10, store.currency) }})
          </button>
        </div>

        <!-- Club President Exclusive Controls -->
        <div
          v-if="store.manager.isClubPresident"
          class="p-3 rounded-xl bg-amber-950/25 border border-amber-500/40 space-y-2.5"
        >
          <div class="text-xs font-bold text-amber-300 flex items-center gap-1.5">
            <Crown class="w-4 h-4" /> Panel Kekuasaan Club President (>= 51%)
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <input
              v-model.number="injectAmount"
              type="number"
              step="250000000"
              class="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white w-44"
            />
            <button
              @click="handleInject"
              class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white flex items-center gap-1 cursor-pointer"
            >
              <PlusCircle class="w-3.5 h-3.5" /> Suntik Dana ke Klub
            </button>
            <button
              @click="handleUpgradeStaff"
              class="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white cursor-pointer"
            >
              Upgrade Staf (Lv {{ club?.staffLevel ?? 1 }}/5)
            </button>
          </div>
        </div>
        <div v-else class="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 flex items-center gap-2">
          <ShieldAlert class="w-4 h-4 text-slate-500 shrink-0" />
          Capai minimal <strong>51% saham</strong> untuk menjadi Club President (bebas pemecatan, suntik dana pribadi, & kontrol staf).
        </div>
      </div>
    </div>

    <!-- Minority Stakes in Other Clubs -->
    <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
          <TrendingUp class="w-4 h-4 text-emerald-400" /> Investasi Saham Minoritas Klub Lain (Dividen Bulanan)
        </h3>
        <div class="flex items-center gap-2">
          <select v-model="selectedMinorityClubId" class="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white">
            <option v-for="c in store.clubs.filter((cl) => cl.id !== store.manager.clubId)" :key="c.id" :value="c.id">
              {{ c.name }} ({{ formatMoney(c.valuationIdr / 100, store.currency) }} / 1%)
            </option>
          </select>
          <button @click="handleBuyMinority(5)" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer">
            Beli 5%
          </button>
        </div>
      </div>
      <div v-if="Object.keys(store.manager.minorityStakes).length > 0" class="flex flex-wrap gap-2">
        <span
          v-for="(pct, cid) in store.manager.minorityStakes"
          :key="cid"
          class="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200"
        >
          {{ store.clubMap[cid]?.name }}: <strong class="text-emerald-400">{{ pct }}%</strong>
        </span>
      </div>
    </div>

    <!-- Personal Assets, Licenses & Lifestyle -->
    <div class="bg-[#111927] border border-slate-800 rounded-xl p-4 space-y-3">
      <h3 class="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
        <Wallet class="w-4 h-4 text-sky-400" /> Aset Pribadi, Lisensi Kepelatihan & Gaya Hidup
      </h3>
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        <div
          v-for="asset in PERSONAL_ASSETS"
          :key="asset.id"
          :class="[
            'p-3.5 rounded-xl border flex flex-col justify-between gap-3',
            store.manager.ownedAssetIds.includes(asset.id)
              ? 'bg-emerald-950/20 border-emerald-500/40'
              : 'bg-slate-900/60 border-slate-800',
          ]"
        >
          <div>
            <div class="flex items-center justify-between gap-2 mb-1">
              <span class="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                {{ asset.category === 'facility' ? 'Fasilitas' : asset.category === 'investment' ? 'Investasi' : 'Gaya Hidup' }}
              </span>
              <span class="text-xs font-bold text-amber-400">{{ formatMoney(asset.costIdr, store.currency) }}</span>
            </div>
            <div class="text-sm font-bold text-white">{{ asset.name }}</div>
            <p class="text-[11px] text-slate-400 mt-1">{{ asset.description }}</p>
            <div v-if="asset.monthlyIncomeIdr" class="text-[11px] text-emerald-400 font-semibold mt-1.5">
              +{{ formatMoney(asset.monthlyIncomeIdr, store.currency) }} / bulan
            </div>
          </div>

          <button
            v-if="!store.manager.ownedAssetIds.includes(asset.id)"
            @click="buyAsset(asset.id)"
            class="w-full py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold cursor-pointer transition"
          >
            Beli / Aktifkan
          </button>
          <div v-else class="w-full py-1.5 rounded-lg bg-emerald-500/15 text-emerald-400 text-xs font-bold text-center flex items-center justify-center gap-1">
            <CheckCircle2 class="w-3.5 h-3.5" /> Dimiliki
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
