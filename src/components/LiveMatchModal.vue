<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useGameStore } from '../stores/gameStore'
import type { MatchEvent, MatchFixture, Player } from '../types/game'
import { getLeagueLabel, getPositionBadgeClass, getRatingColorClass } from '../utils/formatters'
import { filterEligibleILeagueCupSquad, getLeagueRegulation, isForeignPlayer } from '../utils/leagueRegulations'
import ClubBadge from './ClubBadge.vue'
import {
  Play,
  Pause,
  FastForward,
  ArrowRightLeft,
  CheckCircle2,
  X,
  Lock,
} from 'lucide-vue-next'

const props = defineProps<{
  fixture: MatchFixture
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const store = useGameStore()

const isUserHome = computed(() => props.fixture.homeClubId === store.manager.clubId)
const homeClub = computed(() => store.clubMap[props.fixture.homeClubId]!)
const awayClub = computed(() => store.clubMap[props.fixture.awayClubId]!)

interface LivePlayerState {
  player: Player
  stamina: number
  rating: number
  yellowCard: boolean
  injured: boolean
  subbedInMinute?: number
  subbedOutMinute?: number
}

// Match State
const minute = ref(0)
const maxMinute = ref(90)
const isPlaying = ref(true)
const speedMs = ref(260)
const phase = ref<'regular' | 'extra_time' | 'penalties' | 'finished'>('regular')

const homeGoals = ref(0)
const awayGoals = ref(0)
const homePenalties = ref<number | undefined>(undefined)
const awayPenalties = ref<number | undefined>(undefined)
const wentToExtraTime = ref(false)
const wentToPenalties = ref(false)

const homeShots = ref(0)
const awayShots = ref(0)
const homeShotsOnTarget = ref(0)
const awayShotsOnTarget = ref(0)
const homeXg = ref(0)
const awayXg = ref(0)
const homePossession = ref(50)

const events = ref<MatchEvent[]>([])

// User Lineup & Bench (11 + 7)
const userPitch = ref<LivePlayerState[]>([])
const userBench = ref<LivePlayerState[]>([])
const aiPitch = ref<LivePlayerState[]>([])
const aiBench = ref<LivePlayerState[]>([])

const userSubsUsed = ref(0)
const aiSubsUsed = ref(0)
const maxSubs = computed(() => (wentToExtraTime.value ? 6 : 5))

const selectedOutId = ref<string | null>(null)
const selectedInId = ref<string | null>(null)
const subNotice = ref<string | null>(null)

let timer: ReturnType<typeof setInterval> | null = null

function initSquads() {
  store.autoReplaceInjuredPlayers()
  store.validateUserStartingXI()
  const buildTeam = (clubId: string) => {
    let pool = store.players.filter((p) => p.clubId === clubId && !p.isAcademy && !p.injury && p.injuredWeeks === 0)
    if (props.fixture.competition === 'ileague_cup') {
      pool = filterEligibleILeagueCupSquad(store.clubMap[clubId], pool)
    }
    const starters: Player[] = []
    const used = new Set<string>()
    const gk =
      pool.find((p) => p.isStarter && p.position === 'GK') ??
      pool.filter((p) => p.position === 'GK').sort((a, b) => b.overall - a.overall)[0]
    if (gk) {
      starters.push(gk)
      used.add(gk.id)
    }
    for (const p of pool.filter((pl) => pl.isStarter && pl.position !== 'GK' && !used.has(pl.id))) {
      if (starters.length >= 11) break
      starters.push(p)
      used.add(p.id)
    }
    while (starters.length < 11) {
      const next = pool.find((p) => !used.has(p.id) && p.position !== 'GK') ?? pool.find((p) => !used.has(p.id))
      if (!next) break
      starters.push(next)
      used.add(next.id)
    }

    const bench = pool.filter((p) => p.isBench && !used.has(p.id)).slice(0, 7)
    for (const p of bench) used.add(p.id)
    while (bench.length < 7) {
      const next = pool.find((p) => !used.has(p.id))
      if (!next) break
      bench.push(next)
      used.add(next.id)
    }

    const toLive = (p: Player): LivePlayerState => ({
      player: p,
      stamina: p.stamina,
      rating: 6.5,
      yellowCard: false,
      injured: false,
    })

    return { pitch: starters.map(toLive), bench: bench.map(toLive) }
  }

  const u = buildTeam(store.manager.clubId)
  const aiId = isUserHome.value ? props.fixture.awayClubId : props.fixture.homeClubId
  const a = buildTeam(aiId)

  userPitch.value = u.pitch
  userBench.value = u.bench
  aiPitch.value = a.pitch
  aiBench.value = a.bench
}

function getTeamStrength(pitch: LivePlayerState[]): number {
  if (pitch.length === 0) return 60
  const sum = pitch.reduce((s, lp) => {
    const stamFactor = 0.72 + (lp.stamina / 100) * 0.28
    return s + lp.player.overall * stamFactor
  }, 0)
  return sum / pitch.length
}

function isDecisiveCupMatch(): { decisive: boolean; aggBefore: number } {
  if (props.fixture.competition === 'ileague_cup') {
    const isKnockoutTie = store.cup.ties.some((t) => t.fixtureId === props.fixture.id)
    return { decisive: isKnockoutTie, aggBefore: 0 }
  }
  if (
    props.fixture.competition === 'championship_playoff_promo' ||
    props.fixture.competition === 'championship_playoff_releg'
  ) {
    return { decisive: true, aggBefore: 0 }
  }
  return { decisive: false, aggBefore: 0 }
}

function stepMinute() {
  if (phase.value === 'finished') {
    stopTimer()
    return
  }

  minute.value += 1

  const homePitch = isUserHome.value ? userPitch.value : aiPitch.value
  const awayPitch = isUserHome.value ? aiPitch.value : userPitch.value

  const homeStr = getTeamStrength(homePitch) + 2.0
  const awayStr = getTeamStrength(awayPitch)

  // Drain stamina slightly each minute
  for (const lp of [...homePitch, ...awayPitch]) {
    lp.stamina = Math.max(20, lp.stamina - 0.35)
  }

  // Update possession
  homePossession.value = Math.max(35, Math.min(65, Math.round(50 + (homeStr - awayStr) * 0.7)))

  // Chance of shot/goal per minute
  const homeChance = 0.022 + Math.max(-0.01, (homeStr - awayStr) * 0.0012)
  const awayChance = 0.020 + Math.max(-0.01, (awayStr - homeStr) * 0.0012)

  if (Math.random() < homeChance) {
    homeShots.value += 1
    const xg = 0.08 + Math.random() * 0.25
    homeXg.value = Number((homeXg.value + xg).toFixed(2))
    if (Math.random() < 0.42) {
      homeShotsOnTarget.value += 1
      if (Math.random() < 0.34) {
        homeGoals.value += 1
        const attackers = homePitch.filter((lp) => lp.player.position !== 'GK')
        const scorer = attackers[Math.floor(Math.random() * attackers.length)] ?? homePitch[0]
        const assister = attackers.filter((lp) => lp.player.id !== scorer?.player.id)[0]
        if (scorer) scorer.rating = Math.min(9.9, Number((scorer.rating + 1.0).toFixed(1)))
        if (assister && Math.random() < 0.7) {
          assister.rating = Math.min(9.9, Number((assister.rating + 0.5).toFixed(1)))
        }
        events.value.unshift({
          minute: minute.value,
          extraTime: phase.value === 'extra_time',
          type: 'goal',
          clubId: homeClub.value.id,
          playerId: scorer?.player.id,
          playerName: scorer?.player.name,
          text: `GOL! ${scorer?.player.name ?? homeClub.value.shortName} mencetak gol untuk ${homeClub.value.name}!`,
        })
        if (assister && Math.random() < 0.7) {
          events.value.unshift({
            minute: minute.value,
            extraTime: phase.value === 'extra_time',
            type: 'assist',
            clubId: homeClub.value.id,
            playerId: assister.player.id,
            playerName: assister.player.name,
            text: `Assist oleh ${assister.player.name}`,
          })
        }
      }
    }
  }

  if (Math.random() < awayChance) {
    awayShots.value += 1
    const xg = 0.08 + Math.random() * 0.24
    awayXg.value = Number((awayXg.value + xg).toFixed(2))
    if (Math.random() < 0.4) {
      awayShotsOnTarget.value += 1
      if (Math.random() < 0.32) {
        awayGoals.value += 1
        const attackers = awayPitch.filter((lp) => lp.player.position !== 'GK')
        const scorer = attackers[Math.floor(Math.random() * attackers.length)] ?? awayPitch[0]
        if (scorer) scorer.rating = Math.min(9.9, Number((scorer.rating + 1.0).toFixed(1)))
        events.value.unshift({
          minute: minute.value,
          extraTime: phase.value === 'extra_time',
          type: 'goal',
          clubId: awayClub.value.id,
          playerId: scorer?.player.id,
          playerName: scorer?.player.name,
          text: `GOL! ${scorer?.player.name ?? awayClub.value.shortName} membobol gawang ${homeClub.value.shortName}!`,
        })
      }
    }
  }

  // Yellow card chance
  if (Math.random() < 0.025) {
    const isHomeY = Math.random() < 0.5
    const pool = isHomeY ? homePitch : awayPitch
    const target = pool[Math.floor(Math.random() * pool.length)]
    if (target && !target.yellowCard) {
      target.yellowCard = true
      target.rating = Math.max(4.8, Number((target.rating - 0.3).toFixed(1)))
      events.value.unshift({
        minute: minute.value,
        type: 'yellow',
        clubId: isHomeY ? homeClub.value.id : awayClub.value.id,
        playerId: target.player.id,
        playerName: target.player.name,
        text: `Kartu kuning untuk ${target.player.name}.`,
      })
    }
  }

  // AI Substitutions at 60', 72', 82'
  if ((minute.value === 60 || minute.value === 72 || minute.value === 82) && aiSubsUsed.value < maxSubs.value && aiBench.value.length > 0) {
    const tiredOut = [...aiPitch.value].filter((lp) => lp.player.position !== 'GK').sort((a, b) => a.stamina - b.stamina)[0]
    const freshIn = aiBench.value.find((lp) => lp.player.position !== 'GK') ?? aiBench.value[0]
    if (tiredOut && freshIn) {
      const outIdx = aiPitch.value.indexOf(tiredOut)
      const inIdx = aiBench.value.indexOf(freshIn)
      if (outIdx !== -1 && inIdx !== -1) {
        freshIn.subbedInMinute = minute.value
        aiPitch.value.splice(outIdx, 1, freshIn)
        aiBench.value.splice(inIdx, 1)
        aiSubsUsed.value += 1
      }
    }
  }

  // Check end of 90' or 120'
  if (minute.value >= maxMinute.value) {
    const { decisive, aggBefore } = isDecisiveCupMatch()
    const agg = aggBefore + (homeGoals.value - awayGoals.value)

    if (phase.value === 'regular' && decisive && agg === 0) {
      phase.value = 'extra_time'
      wentToExtraTime.value = true
      maxMinute.value = 120
      events.value.unshift({
        minute: 90,
        extraTime: true,
        type: 'sub',
        clubId: homeClub.value.id,
        text: 'Skor/Agregat imbang! Lanjut ke Extra Time (+1 kuota pergantian pemain).',
      })
      return
    }

    if (phase.value === 'extra_time' && decisive && agg === 0) {
      wentToPenalties.value = true
      let hp = 0
      let ap = 0
      for (let i = 0; i < 5; i++) {
        if (Math.random() < 0.78) hp += 1
        if (Math.random() < 0.78) ap += 1
      }
      while (hp === ap) {
        if (Math.random() < 0.75) hp += 1
        if (Math.random() < 0.75) ap += 1
      }
      homePenalties.value = hp
      awayPenalties.value = ap
      events.value.unshift({
        minute: 120,
        extraTime: true,
        type: 'pen_goal',
        clubId: hp > ap ? homeClub.value.id : awayClub.value.id,
        text: `Adu Penalti berakhir ${hp} - ${ap}!`,
      })
    }

    phase.value = 'finished'
    isPlaying.value = false
    stopTimer()
  }
}

function startTimer() {
  stopTimer()
  isPlaying.value = true
  timer = setInterval(stepMinute, speedMs.value)
}

function stopTimer() {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

function togglePlayPause() {
  if (phase.value === 'finished') return
  if (isPlaying.value) {
    isPlaying.value = false
    stopTimer()
  } else {
    startTimer()
  }
}

function setSpeed(ms: number) {
  speedMs.value = ms
  if (isPlaying.value) startTimer()
}

function finishInstant() {
  stopTimer()
  isPlaying.value = false
  while (phase.value !== 'finished') {
    stepMinute()
  }
}

function performUserSubstitution() {
  if (userSubsUsed.value >= maxSubs.value) return
  if (!selectedOutId.value || !selectedInId.value) return

  const outIdx = userPitch.value.findIndex((lp) => lp.player.id === selectedOutId.value)
  const inIdx = userBench.value.findIndex((lp) => lp.player.id === selectedInId.value)
  if (outIdx === -1 || inIdx === -1) return

  const outPlayer = userPitch.value[outIdx]!
  const inPlayer = userBench.value[inIdx]!

  const league = store.userClub?.league
  const reg = getLeagueRegulation(league)
  if (!isForeignPlayer(outPlayer.player, league) && isForeignPlayer(inPlayer.player, league)) {
    const foreignOnPitch = userPitch.value.filter((lp) => isForeignPlayer(lp.player, league)).length
    if (foreignOnPitch >= reg.maxForeignOnPitch) {
      subNotice.value = `Ditolak: Maksimal ${reg.maxForeignOnPitch} pemain asing di lapangan untuk ${getLeagueLabel(league!)}.`
      setTimeout(() => (subNotice.value = null), 3000)
      return
    }
  }
  if (reg.maxSeniorOnPitch !== null && outPlayer.player.age <= 23 && inPlayer.player.age > 23) {
    const seniorOnPitch = userPitch.value.filter((lp) => lp.player.age > 23).length
    if (seniorOnPitch >= reg.maxSeniorOnPitch) {
      subNotice.value = `Ditolak: Maksimal ${reg.maxSeniorOnPitch} pemain senior (>23 thn) di lapangan untuk Liga Nusantara.`
      setTimeout(() => (subNotice.value = null), 3000)
      return
    }
  }

  outPlayer.subbedOutMinute = minute.value
  inPlayer.subbedInMinute = minute.value

  userPitch.value.splice(outIdx, 1, inPlayer)
  userBench.value.splice(inIdx, 1)
  userSubsUsed.value += 1

  events.value.unshift({
    minute: minute.value,
    extraTime: phase.value === 'extra_time',
    type: 'sub',
    clubId: store.manager.clubId,
    text: `Pergantian ${store.userClub?.shortName}: ${inPlayer.player.name} masuk menggantikan ${outPlayer.player.name}.`,
  })

  subNotice.value = `${inPlayer.player.name} masuk menggantikan ${outPlayer.player.name} (${userSubsUsed.value}/${maxSubs.value})`
  selectedOutId.value = null
  selectedInId.value = null
  setTimeout(() => (subNotice.value = null), 2500)
}

function commitAndClose() {
  stopTimer()
  const ratings: Record<string, number> = {}
  for (const lp of [...userPitch.value, ...aiPitch.value]) {
    ratings[lp.player.id] = lp.rating
  }

  const { decisive, aggBefore } = isDecisiveCupMatch()
  let winnerId: string | null = null
  if (decisive) {
    const agg = aggBefore + (homeGoals.value - awayGoals.value)
    if (agg > 0) winnerId = homeClub.value.id
    else if (agg < 0) winnerId = awayClub.value.id
    else if (homePenalties.value !== undefined && awayPenalties.value !== undefined) {
      winnerId = homePenalties.value > awayPenalties.value ? homeClub.value.id : awayClub.value.id
    }
  } else {
    if (homeGoals.value > awayGoals.value) winnerId = homeClub.value.id
    else if (awayGoals.value > homeGoals.value) winnerId = awayClub.value.id
  }

  const completed: MatchFixture = {
    ...props.fixture,
    played: true,
    homeGoals: homeGoals.value,
    awayGoals: awayGoals.value,
    wentToExtraTime: wentToExtraTime.value,
    wentToPenalties: wentToPenalties.value,
    homePenalties: homePenalties.value,
    awayPenalties: awayPenalties.value,
    winnerClubId: winnerId,
    events: [...events.value].reverse(),
    stats: {
      homePossession: homePossession.value,
      awayPossession: 100 - homePossession.value,
      homeShots: homeShots.value,
      awayShots: awayShots.value,
      homeShotsOnTarget: homeShotsOnTarget.value,
      awayShotsOnTarget: awayShotsOnTarget.value,
      homeXg: homeXg.value,
      awayXg: awayXg.value,
      homeCorners: Math.max(1, Math.round(homeShots.value * 0.4)),
      awayCorners: Math.max(1, Math.round(awayShots.value * 0.4)),
    },
    playerRatings: ratings,
  }

  store.advanceWeek(completed)
  emit('close')
}

onMounted(() => {
  initSquads()
  startTimer()
})

onBeforeUnmount(() => {
  stopTimer()
})
</script>

<template>
  <div class="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 lg:p-5">
    <div class="w-full max-w-6xl bg-[#0e1524] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden max-h-[94vh] flex flex-col">
      <!-- Top Bar -->
      <div class="px-5 py-3 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-3 text-xs font-bold text-white">
          <span class="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
            {{ fixture.roundName }}
          </span>
          <span class="font-mono text-sm text-amber-400">
            {{ minute }}' / {{ maxMinute }}'
            <template v-if="phase === 'finished'"> (FT)</template>
          </span>
        </div>

        <div class="flex items-center gap-2">
          <button
            v-if="phase !== 'finished'"
            @click="togglePlayPause"
            class="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Pause v-if="isPlaying" class="w-3.5 h-3.5" />
            <Play v-else class="w-3.5 h-3.5" />
            {{ isPlaying ? 'Jeda (Pause)' : 'Lanjut' }}
          </button>

          <button
            v-if="phase !== 'finished'"
            @click="setSpeed(speedMs === 260 ? 90 : 260)"
            class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
          >
            {{ speedMs === 260 ? '1x' : '3x' }}
          </button>

          <button
            v-if="phase !== 'finished'"
            @click="finishInstant"
            class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <FastForward class="w-3.5 h-3.5" /> Selesaikan
          </button>

          <button
            v-if="phase === 'finished'"
            @click="commitAndClose"
            class="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <CheckCircle2 class="w-4 h-4" /> Simpan Hasil & Lanjut
          </button>

          <button
            v-if="phase !== 'finished'"
            @click="stopTimer(); emit('close')"
            class="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 cursor-pointer"
            title="Batalkan Match"
          >
            <X class="w-4 h-4" />
          </button>
        </div>
      </div>

      <!-- Scoreboard & Stats -->
      <div class="p-4 bg-[#111927] border-b border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div class="lg:col-span-8 flex items-center justify-between gap-4">
          <div class="flex-1 flex items-center justify-end gap-3 text-right">
            <div>
              <div class="text-sm lg:text-base font-bold text-white">{{ homeClub.name }}</div>
              <div class="text-[11px] text-slate-400">Kandang</div>
            </div>
            <ClubBadge :club="homeClub" size="md" />
          </div>

          <div class="px-5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-center min-w-[100px]">
            <div class="text-2xl font-black text-white">{{ homeGoals }} - {{ awayGoals }}</div>
            <div v-if="wentToPenalties" class="text-[10px] text-amber-400 font-bold">
              PEN ({{ homePenalties }} - {{ awayPenalties }})
            </div>
            <div v-else-if="wentToExtraTime" class="text-[10px] text-amber-400 font-bold">EXTRA TIME</div>
          </div>

          <div class="flex-1 flex items-center justify-start gap-3 text-left">
            <ClubBadge :club="awayClub" size="md" />
            <div>
              <div class="text-sm lg:text-base font-bold text-white">{{ awayClub.name }}</div>
              <div class="text-[11px] text-slate-400">Tandang</div>
            </div>
          </div>
        </div>

        <div class="lg:col-span-4 grid grid-cols-3 gap-2 text-center text-[11px]">
          <div class="p-2 rounded bg-slate-900 border border-slate-800">
            <div class="text-slate-400">Possession</div>
            <div class="font-bold text-white">{{ homePossession }}% - {{ 100 - homePossession }}%</div>
          </div>
          <div class="p-2 rounded bg-slate-900 border border-slate-800">
            <div class="text-slate-400">Shots</div>
            <div class="font-bold text-white">{{ homeShots }} - {{ awayShots }}</div>
          </div>
          <div class="p-2 rounded bg-slate-900 border border-slate-800">
            <div class="text-slate-400">xG</div>
            <div class="font-bold text-emerald-400">{{ homeXg }} - {{ awayXg }}</div>
          </div>
        </div>
      </div>

      <!-- Main Body: Left Substitution Control (11 + 7), Right Live Commentary -->
      <div class="flex-1 overflow-y-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
        <!-- Substitution Panel -->
        <div class="lg:col-span-8 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="text-xs font-bold uppercase tracking-wider text-slate-300">
              Kontrol Pergantian Pemain (Pilih 1 Keluar + 1 Masuk)
            </div>
            <div class="flex items-center gap-2">
              <span
                :class="[
                  'px-2.5 py-1 rounded-lg text-xs font-bold border',
                  userSubsUsed >= maxSubs
                    ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                    : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300',
                ]"
              >
                Substitusi: {{ userSubsUsed }}/{{ maxSubs }}
              </span>
              <button
                @click="performUserSubstitution"
                :disabled="userSubsUsed >= maxSubs || !selectedOutId || !selectedInId || phase === 'finished'"
                class="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
              >
                <Lock v-if="userSubsUsed >= maxSubs" class="w-3.5 h-3.5" />
                <ArrowRightLeft v-else class="w-3.5 h-3.5" />
                Ganti Pemain
              </button>
            </div>
          </div>

          <div v-if="subNotice" class="px-3 py-1.5 rounded-lg bg-sky-500/15 border border-sky-500/40 text-sky-200 text-xs">
            {{ subNotice }}
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <!-- On Pitch (11) -->
            <div class="bg-[#111927] border border-slate-800 rounded-xl p-3 space-y-1.5">
              <div class="text-[11px] font-bold text-emerald-400 uppercase mb-1">Di Lapangan (11) — Klik untuk Keluar</div>
              <div class="space-y-1 max-h-72 overflow-y-auto pr-1">
                <button
                  v-for="lp in userPitch"
                  :key="lp.player.id"
                  @click="selectedOutId = lp.player.id"
                  :class="[
                    'w-full px-2.5 py-1.5 rounded-lg border text-left text-xs flex items-center justify-between gap-2 cursor-pointer transition',
                    selectedOutId === lp.player.id
                      ? 'bg-rose-500/20 border-rose-500 text-white'
                      : 'bg-slate-900/70 border-slate-800 text-slate-200 hover:border-slate-700',
                  ]"
                >
                  <div class="flex items-center gap-2 min-w-0">
                    <span :class="['px-1.5 py-0.5 rounded text-[9px] font-bold border', getPositionBadgeClass(lp.player.position)]">
                      {{ lp.player.position }}
                    </span>
                    <span class="truncate font-medium">{{ lp.player.name }}</span>
                    <span v-if="lp.yellowCard" class="w-2.5 h-3.5 bg-amber-400 rounded-xs inline-block shrink-0" title="Kartu Kuning" />
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <span class="text-[10px]" :class="lp.stamina < 65 ? 'text-rose-400 font-bold' : 'text-slate-400'">
                      {{ Math.round(lp.stamina) }}%
                    </span>
                    <span :class="getRatingColorClass(lp.rating)" class="text-[11px] w-7 text-right">
                      {{ lp.rating.toFixed(1) }}
                    </span>
                  </div>
                </button>
              </div>
            </div>

            <!-- Bench (7) -->
            <div class="bg-[#111927] border border-slate-800 rounded-xl p-3 space-y-1.5">
              <div class="text-[11px] font-bold text-sky-400 uppercase mb-1">Bangku Cadangan ({{ userBench.length }}) — Klik untuk Masuk</div>
              <div class="space-y-1 max-h-72 overflow-y-auto pr-1">
                <button
                  v-for="lp in userBench"
                  :key="lp.player.id"
                  @click="selectedInId = lp.player.id"
                  :class="[
                    'w-full px-2.5 py-1.5 rounded-lg border text-left text-xs flex items-center justify-between gap-2 cursor-pointer transition',
                    selectedInId === lp.player.id
                      ? 'bg-emerald-500/20 border-emerald-500 text-white'
                      : 'bg-slate-900/70 border-slate-800 text-slate-200 hover:border-slate-700',
                  ]"
                >
                  <div class="flex items-center gap-2 min-w-0">
                    <span :class="['px-1.5 py-0.5 rounded text-[9px] font-bold border', getPositionBadgeClass(lp.player.position)]">
                      {{ lp.player.position }}
                    </span>
                    <span class="truncate font-medium">{{ lp.player.name }}</span>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <span class="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-white">
                      OVR {{ lp.player.overall }}
                    </span>
                    <span class="text-[10px] text-emerald-400">{{ Math.round(lp.stamina) }}%</span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Live Commentary -->
        <div class="lg:col-span-4 bg-[#111927] border border-slate-800 rounded-xl p-3 flex flex-col">
          <div class="text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">Live Commentary</div>
          <div class="space-y-1.5 flex-1 max-h-80 overflow-y-auto text-xs pr-1">
            <div v-if="events.length === 0" class="text-slate-500 text-center py-8">
              Pertandingan baru dimulai...
            </div>
            <div
              v-for="(ev, i) in events"
              :key="i"
              class="flex items-start gap-2 py-1 border-b border-slate-800/60 last:border-0"
            >
              <span class="px-1.5 py-0.5 rounded bg-slate-800 font-mono text-[10px] text-emerald-400 shrink-0">
                {{ ev.minute }}'
              </span>
              <span
                :class="
                  ev.type === 'goal'
                    ? 'text-emerald-300 font-semibold'
                    : ev.type === 'yellow'
                      ? 'text-amber-300'
                      : ev.type === 'sub'
                        ? 'text-sky-300'
                        : 'text-slate-300'
                "
              >
                {{ ev.text }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
