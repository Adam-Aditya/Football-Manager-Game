<script setup lang="ts">
import { computed, ref } from 'vue'
import { Calendar, Globe2, Trophy, X } from 'lucide-vue-next'
import { useGameStore } from '../stores/gameStore'
import { getCycleYearIndex } from '../config/internationalCalendar'
import type { LeagueTier } from '../types/game'
import { getLeagueLabel } from '../utils/formatters'
import ClubBadge from './ClubBadge.vue'
import CountryFlag from './CountryFlag.vue'

const emit = defineEmits<{
  (e: 'close'): void
}>()

const store = useGameStore()
const isProcessing = ref(false)

const nextSeasonLabel = computed(() => `${store.seasonYear + 1}/${store.seasonYear + 2}`)
const nextCycleYear = computed(() => getCycleYearIndex(store.seasonYear + 1))

const isNationalMode = computed(() => store.manager.careerMode === 'manager_international')

type StandingKey = Parameters<typeof store.getSortedStandings>[0]

function getStandingKeyForClubLeague(league: LeagueTier, group?: string): StandingKey | null {
  switch (league) {
    case 'super_league':
      return 'super_league'
    case 'championship':
      return group === 'Timur' ? 'championship_timur' : 'championship_barat'
    case 'liga_nusantara':
      return group === 'Grup B' ? 'nusantara_b' : group === 'Grup C' ? 'nusantara_c' : 'nusantara_a'
    case 'en_premier_league':
      return 'en_premier_league'
    case 'en_premier_league_2':
      return 'en_premier_league_2'
    case 'en_championship':
      return 'en_championship'
    case 'en_league_one':
      return 'en_league_one'
    case 'en_league_two':
      return 'en_league_two'
    case 'en_national_league':
      return 'en_national_league'
    case 'en_national_league_north':
      return 'en_national_league_north'
    case 'en_national_league_south':
      return 'en_national_league_south'
    case 'jp_j1_league':
      return 'jp_j1_league'
    case 'jp_j2_league':
      return 'jp_j2_league'
    case 'jp_j3_league':
      return 'jp_j3_league'
    case 'jp_jfl':
      return 'jp_jfl'
    case 'es_laliga':
      return 'es_laliga'
    case 'es_laliga2':
      return 'es_laliga2'
    case 'es_primera_fed_g1':
      return 'es_primera_fed_g1'
    case 'es_primera_fed_g2':
      return 'es_primera_fed_g2'
    case 'br_serie_a':
      return 'br_serie_a'
    case 'br_serie_b':
      return 'br_serie_b'
    case 'br_serie_c':
      return 'br_serie_c_a'
    case 'br_cbf_u20':
      return 'br_cbf_u20'
    case 'it_serie_a':
      return 'it_serie_a'
    case 'it_serie_b':
      return 'it_serie_b'
    case 'it_serie_c_a':
      return 'it_serie_c_a'
    case 'it_serie_c_b':
      return 'it_serie_c_b'
    case 'it_serie_c_c':
      return 'it_serie_c_c'
    case 'it_primavera_1':
      return 'it_primavera_1'
    case 'de_bundesliga':
      return 'de_bundesliga'
    case 'de_2_bundesliga':
      return 'de_2_bundesliga'
    case 'de_3_liga':
      return 'de_3_liga'
    case 'fr_ligue_1':
      return 'fr_ligue_1'
    case 'fr_ligue_2':
      return 'fr_ligue_2'
    case 'fr_ligue_3':
      return 'fr_ligue_3'
    case 'fr_national_1':
      return 'fr_national_1_a'
    case 'sa_pro_league':
      return 'sa_pro_league'
    case 'sa_first_division':
      return 'sa_first_division'
    case 'ma_botola_pro':
      return 'ma_botola_pro'
    case 'ma_botola_2':
      return 'ma_botola_2'
    case 'ar_liga_profesional':
      return 'ar_apertura_a'
    case 'ar_primera_nacional':
      return 'ar_pn_a'
    case 'ar_proyeccion':
      return 'ar_proyeccion_a'
    default:
      return null
  }
}

const userClubSummary = computed(() => {
  const club = store.userClub
  if (!club) return null
  const key = getStandingKeyForClubLeague(club.league, club.group)
  const table = key ? store.getSortedStandings(key) : []
  const rankIdx = table.findIndex((r) => r.clubId === club.id)
  const rank = rankIdx >= 0 ? rankIdx + 1 : null
  const row = rankIdx >= 0 ? table[rankIdx] : null

  const wonTrophies: string[] = []
  if (rank === 1) wonTrophies.push(`Juara ${getLeagueLabel(club.league)}`)
  if (store.cup.championClubId === club.id) wonTrophies.push('I.League Cup')
  if (store.englishCups.faCup.championClubId === club.id) wonTrophies.push('FA Cup')
  if (store.englishCups.carabaoCup.championClubId === club.id) wonTrophies.push('Carabao Cup')
  if (store.englishCups.communityShield.championClubId === club.id) wonTrophies.push('Community Shield')
  if (store.japaneseCups.emperorsCup.championClubId === club.id) wonTrophies.push("Emperor's Cup")
  if (store.japaneseCups.jLeagueCup.championClubId === club.id) wonTrophies.push('J.League Cup')
  if (store.spanishCups?.copaDelRey.championClubId === club.id) wonTrophies.push('Copa del Rey')
  if (store.spanishCups?.supercopa.championClubId === club.id) wonTrophies.push('Supercopa de España')
  if (store.brazilianCups?.copaDoBrasil.championClubId === club.id) wonTrophies.push('Copa do Brasil')
  if (store.brazilianCups?.supercopa.championClubId === club.id) wonTrophies.push('Supercopa do Brasil')
  if (store.italianCups?.coppaItalia.championClubId === club.id) wonTrophies.push('Coppa Italia')
  if (store.italianCups?.supercoppa.championClubId === club.id) wonTrophies.push('Supercoppa Italiana')
  if (store.germanCups?.dfbPokal.championClubId === club.id) wonTrophies.push('DFB-Pokal')
  if (store.germanCups?.dflSupercup.championClubId === club.id) wonTrophies.push('DFL-Supercup')

  let statusLabel = 'Bertahan'
  if (rank === 1) statusLabel = 'Juara'
  else if (table.length > 0 && rank !== null) {
    if (rank <= 2 && ['championship', 'en_championship', 'en_league_one', 'jp_j2_league', 'jp_j3_league', 'es_laliga2', 'br_serie_b', 'it_serie_b', 'de_2_bundesliga', 'de_3_liga'].includes(club.league)) {
      statusLabel = 'Promosi / Papan Atas'
    } else if (rank >= table.length - 2 && !['liga_nusantara', 'jp_jfl', 'es_primera_fed_g1', 'es_primera_fed_g2'].includes(club.league)) {
      statusLabel = 'Zona Degradasi'
    }
  }

  return {
    club,
    leagueLabel: getLeagueLabel(club.league),
    rank,
    totalTeams: table.length,
    points: row?.points ?? 0,
    wonTrophies,
    statusLabel,
  }
})

const userNationalSummary = computed(() => {
  const nt = store.userNationalTeam
  if (!nt) return null
  const recentTournaments = (store.internationalSystem?.tournaments ?? [])
    .filter((t) => t.ageGroup === 'Senior' && t.participantIds.includes(nt.id))
    .map((t) => {
      const champ = t.championTeamId ? store.nationalTeams.find((n) => n.id === t.championTeamId)?.name : null
      return {
        name: t.name,
        status: t.championTeamId ? (t.championTeamId === nt.id ? 'Juara' : `Selesai (Juara: ${champ ?? '-'})`) : 'Sedang Berjalan',
      }
    })
  return {
    nt,
    recentTournaments,
  }
})

interface ChampionItem {
  title: string
  category: 'Liga' | 'Piala' | 'Development'
  club: ReturnType<typeof useGameStore>['clubMap'][string]
}

interface CountryChampionsCard {
  id: string
  name: string
  flagCountry: string
  items: ChampionItem[]
}

interface ContinentChampionsSection {
  id: string
  title: string
  countries: CountryChampionsCard[]
}

const continentChampionSections = computed<ContinentChampionsSection[]>(() => {
  const resolveClub = (cid?: string | null, resolveParent = false) => {
    if (!cid) return undefined
    const c = store.clubMap[cid]
    if (!c) return undefined
    return resolveParent && c.parentClubId ? (store.clubMap[c.parentClubId] ?? c) : c
  }

  const mkCountry = (
    id: string,
    name: string,
    flagCountry: string,
    rawEntries: Array<{ title: string; category: ChampionItem['category']; clubId?: string | null; resolveParent?: boolean }>
  ): CountryChampionsCard | null => {
    const items: ChampionItem[] = []
    for (const e of rawEntries) {
      const club = resolveClub(e.clubId, e.resolveParent)
      if (club) items.push({ title: e.title, category: e.category, club })
    }
    return items.length > 0 ? { id, name, flagCountry, items } : null
  }

  const sortCountries = (list: Array<CountryChampionsCard | null>): CountryChampionsCard[] =>
    list.filter((c): c is CountryChampionsCard => Boolean(c)).sort((a, b) => a.name.localeCompare(b.name, 'id'))

  const asiaCountries = sortCountries([
    mkCountry('sa', 'Arab Saudi', 'Saudi Arabia', [
      { title: 'Saudi Pro League', category: 'Liga', clubId: store.getSortedStandings('sa_pro_league')[0]?.clubId },
      { title: 'Saudi First Division League', category: 'Liga', clubId: store.getSortedStandings('sa_first_division')[0]?.clubId },
      { title: "King's Cup", category: 'Piala', clubId: store.saudiCups?.kingsCup.championClubId },
      { title: 'Saudi Super Cup', category: 'Piala', clubId: store.saudiCups?.superCup.championClubId },
    ]),
    mkCountry('id', 'Indonesia', 'Indonesia', [
      { title: 'Super League (Liga 1)', category: 'Liga', clubId: store.getSortedStandings('super_league')[0]?.clubId },
      { title: 'Championship', category: 'Liga', clubId: store.championshipPlayoff?.promotedClubIds?.[0] ?? store.getSortedStandings('championship_barat')[0]?.clubId },
      { title: 'Liga Nusantara', category: 'Liga', clubId: store.getSortedStandings('nusantara_a')[0]?.clubId },
      { title: 'I.League Cup', category: 'Piala', clubId: store.cup.championClubId },
      { title: 'EPA One U20', category: 'Development', clubId: store.epaU20?.championClubId, resolveParent: true },
    ]),
    mkCountry('jp', 'Jepang', 'Japan', [
      { title: 'J1 League', category: 'Liga', clubId: store.getSortedStandings('jp_j1_league')[0]?.clubId },
      { title: 'J2 League', category: 'Liga', clubId: store.getSortedStandings('jp_j2_league')[0]?.clubId },
      { title: 'J3 League', category: 'Liga', clubId: store.getSortedStandings('jp_j3_league')[0]?.clubId },
      { title: 'Japan Football League', category: 'Liga', clubId: store.getSortedStandings('jp_jfl')[0]?.clubId },
      { title: "Emperor's Cup", category: 'Piala', clubId: store.japaneseCups.emperorsCup.championClubId },
      { title: 'J.League Cup', category: 'Piala', clubId: store.japaneseCups.jLeagueCup.championClubId },
      { title: 'Prince Takamado U18', category: 'Development', clubId: store.takamadoU18?.championClubId, resolveParent: true },
    ]),
    mkCountry('kr', 'Korea Selatan', 'South Korea', [
      { title: 'K League 1', category: 'Liga', clubId: store.getSortedStandings('kr_k_league_1')[0]?.clubId },
      { title: 'K League 2', category: 'Liga', clubId: store.getSortedStandings('kr_k_league_2')[0]?.clubId },
      { title: 'K3 League', category: 'Liga', clubId: store.getSortedStandings('kr_k3_league')[0]?.clubId },
      { title: 'K4 League', category: 'Liga', clubId: store.getSortedStandings('kr_k4_league')[0]?.clubId },
      { title: 'Korea Cup', category: 'Piala', clubId: store.koreanCups?.koreaCup.championClubId },
      { title: 'Korean Super Cup', category: 'Piala', clubId: store.koreanCups?.superCup.championClubId },
    ]),
  ])

  const southAmericaCountries = sortCountries([
    mkCountry('ar', 'Argentina', 'Argentina', [
      { title: 'Torneo Apertura', category: 'Liga', clubId: store.argentinaPlayoffs?.aperturaChampionId },
      { title: 'Torneo Clausura', category: 'Liga', clubId: store.argentinaPlayoffs?.clausuraChampionId },
      { title: 'Primera Nacional', category: 'Liga', clubId: store.argentinaPlayoffs?.pnFinal.championClubId ?? store.getSortedStandings('ar_pn_a')[0]?.clubId },
      { title: 'Copa Argentina', category: 'Piala', clubId: store.argentinaCups?.copaArgentina.championClubId },
      { title: 'Trofeo de Campeones', category: 'Piala', clubId: store.argentinaCups?.trofeoCampeones.championClubId },
      { title: 'Supercopa Argentina', category: 'Piala', clubId: store.argentinaCups?.supercopaArgentina.championClubId },
      { title: 'Supercopa Internacional', category: 'Piala', clubId: store.argentinaCups?.supercopaInternacional.championClubId },
      { title: 'Copa LPF Proyección Clausura', category: 'Development', clubId: store.argentinaProyeccion?.knockout.championClubId, resolveParent: true },
    ]),
    mkCountry('br', 'Brasil', 'Brazil', [
      { title: 'Série A (Brasileirão)', category: 'Liga', clubId: store.getSortedStandings('br_serie_a')[0]?.clubId },
      { title: 'Série B', category: 'Liga', clubId: store.getSortedStandings('br_serie_b')[0]?.clubId },
      { title: 'Série C', category: 'Liga', clubId: store.brazilianSerieC?.championClubId ?? store.getSortedStandings('br_serie_c_a')[0]?.clubId },
      { title: 'Copa do Brasil', category: 'Piala', clubId: store.brazilianCups?.copaDoBrasil.championClubId },
      { title: 'Supercopa do Brasil', category: 'Piala', clubId: store.brazilianCups?.supercopa.championClubId },
      { title: 'CBF Brasileiro U20', category: 'Development', clubId: store.brazilianU20?.championClubId ?? store.getSortedStandings('br_cbf_u20')[0]?.clubId, resolveParent: true },
    ]),
  ])

  const africaCountries = sortCountries([
    mkCountry('ma', 'Maroko', 'Morocco', [
      { title: 'Botola Pro Inwi', category: 'Liga', clubId: store.getSortedStandings('ma_botola_pro')[0]?.clubId },
      { title: 'Botola Pro 2', category: 'Liga', clubId: store.getSortedStandings('ma_botola_2')[0]?.clubId },
      { title: 'Coupe du Trône', category: 'Piala', clubId: store.moroccoCups?.coupeDuTrone.championClubId },
      { title: "Coupe d'Excellence", category: 'Piala', clubId: store.moroccoCups?.coupeExcellence.championClubId },
    ]),
  ])

  const europeCountries = sortCountries([
    mkCountry('en', 'Inggris', 'England', [
      { title: 'Premier League', category: 'Liga', clubId: store.getSortedStandings('en_premier_league')[0]?.clubId },
      { title: 'EFL Championship', category: 'Liga', clubId: store.getSortedStandings('en_championship')[0]?.clubId },
      { title: 'League One', category: 'Liga', clubId: store.getSortedStandings('en_league_one')[0]?.clubId },
      { title: 'League Two', category: 'Liga', clubId: store.getSortedStandings('en_league_two')[0]?.clubId },
      { title: 'National League', category: 'Liga', clubId: store.getSortedStandings('en_national_league')[0]?.clubId },
      { title: 'FA Cup', category: 'Piala', clubId: store.englishCups.faCup.championClubId },
      { title: 'Carabao Cup', category: 'Piala', clubId: store.englishCups.carabaoCup.championClubId },
      { title: 'Community Shield', category: 'Piala', clubId: store.englishCups.communityShield?.championClubId },
      { title: 'Premier League 2', category: 'Development', clubId: store.getSortedStandings('en_premier_league_2')[0]?.clubId, resolveParent: true },
    ]),
    mkCountry('it', 'Italia', 'Italy', [
      { title: 'Serie A', category: 'Liga', clubId: store.getSortedStandings('it_serie_a')[0]?.clubId },
      { title: 'Serie B', category: 'Liga', clubId: store.getSortedStandings('it_serie_b')[0]?.clubId },
      { title: 'Coppa Italia', category: 'Piala', clubId: store.italianCups?.coppaItalia.championClubId },
      { title: 'Supercoppa Italiana', category: 'Piala', clubId: store.italianCups?.supercoppa.championClubId },
      { title: 'Primavera 1', category: 'Development', clubId: store.getSortedStandings('it_primavera_1')[0]?.clubId, resolveParent: true },
    ]),
    mkCountry('de', 'Jerman', 'Germany', [
      { title: 'Bundesliga', category: 'Liga', clubId: store.getSortedStandings('de_bundesliga')[0]?.clubId },
      { title: '2. Bundesliga', category: 'Liga', clubId: store.getSortedStandings('de_2_bundesliga')[0]?.clubId },
      { title: '3. Liga', category: 'Liga', clubId: store.getSortedStandings('de_3_liga')[0]?.clubId },
      { title: 'DFB-Pokal', category: 'Piala', clubId: store.germanCups?.dfbPokal.championClubId },
      { title: 'DFL-Supercup', category: 'Piala', clubId: store.germanCups?.dflSupercup.championClubId },
      { title: 'U19 DFB-Nachwuchsliga', category: 'Development', clubId: store.germanU19?.championClubId, resolveParent: true },
    ]),
    mkCountry('es', 'Spanyol', 'Spain', [
      { title: 'LaLiga', category: 'Liga', clubId: store.getSortedStandings('es_laliga')[0]?.clubId },
      { title: 'LaLiga 2', category: 'Liga', clubId: store.getSortedStandings('es_laliga2')[0]?.clubId },
      { title: 'Copa del Rey', category: 'Piala', clubId: store.spanishCups?.copaDelRey.championClubId },
      { title: 'Supercopa de España', category: 'Piala', clubId: store.spanishCups?.supercopa.championClubId },
    ]),
    mkCountry('fr', 'Prancis', 'France', [
      { title: 'Ligue 1', category: 'Liga', clubId: store.getSortedStandings('fr_ligue_1')[0]?.clubId },
      { title: 'Ligue 2', category: 'Liga', clubId: store.getSortedStandings('fr_ligue_2')[0]?.clubId },
      { title: 'Ligue 3', category: 'Liga', clubId: store.getSortedStandings('fr_ligue_3')[0]?.clubId },
      { title: 'Coupe de France', category: 'Piala', clubId: store.frenchCups?.coupeDeFrance.championClubId },
      { title: 'Trophée des Champions', category: 'Piala', clubId: store.frenchCups?.tropheeDesChampions.championClubId },
      { title: 'Championnat National U19', category: 'Development', clubId: store.frenchU19?.championClubId, resolveParent: true },
    ]),
    mkCountry('nl', 'Belanda', 'Netherlands', [
      { title: 'Eredivisie', category: 'Liga', clubId: store.getSortedStandings('nl_eredivisie')[0]?.clubId },
      { title: 'Eerste Divisie', category: 'Liga', clubId: store.getSortedStandings('nl_eerste_divisie')[0]?.clubId },
      { title: 'Tweede Divisie', category: 'Liga', clubId: store.getSortedStandings('nl_tweede_divisie')[0]?.clubId },
      { title: 'KNVB Beker', category: 'Piala', clubId: store.dutchCups?.knvbBeker.championClubId },
      { title: 'Johan Cruyff Shield', category: 'Piala', clubId: store.dutchCups?.johanCruyffShield.championClubId },
      { title: 'O21 Divisie 1', category: 'Development', clubId: store.dutchO21?.championClubId, resolveParent: true },
    ]),
  ])

  return [
    { id: 'afc', title: 'Asia (AFC)', countries: asiaCountries },
    { id: 'conmebol', title: 'Amerika Selatan (CONMEBOL)', countries: southAmericaCountries },
    { id: 'caf', title: 'Afrika (CAF)', countries: africaCountries },
    { id: 'uefa', title: 'Eropa (UEFA)', countries: europeCountries },
  ].filter((sec) => sec.countries.length > 0)
})

const internationalChampions = computed(() => {
  return (store.internationalSystem?.championsHistory ?? []).filter((h) => h.season === store.seasonLabel)
})

async function handleProceedNextSeason() {
  if (isProcessing.value) return
  isProcessing.value = true
  await new Promise((resolve) => setTimeout(resolve, 0))
  try {
    store.processEndOfSeason()
    store.showEndOfSeasonModal = false
    emit('close')
  } finally {
    isProcessing.value = false
  }
}
</script>

<template>
  <div class="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="w-full max-w-4xl bg-[#0e1525] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
      <!-- Header -->
      <div class="px-5 py-4 bg-gradient-to-r from-slate-900 via-[#111b30] to-slate-900 border-b border-slate-800 flex items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Trophy class="w-5 h-5" />
          </div>
          <div>
            <h2 class="text-base font-extrabold text-white">Akhir Musim {{ store.seasonLabel }}</h2>
            <div class="flex items-center gap-1.5 text-xs text-amber-300 font-medium">
              <Calendar class="w-3.5 h-3.5" />
              <span>30 Juni {{ store.seasonYear + 1 }} • Batas Akhir Musim</span>
            </div>
          </div>
        </div>
        <button
          @click="emit('close')"
          class="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
          title="Tinjau klub/kompetisi sebelum lanjut musim"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Body -->
      <div class="p-5 overflow-y-auto space-y-5">
        <!-- Ringkasan Manajer Klub -->
        <div
          v-if="!isNationalMode && userClubSummary"
          class="p-4 rounded-xl bg-[#131d31] border border-emerald-500/30 flex flex-wrap items-center justify-between gap-4"
        >
          <div class="flex items-center gap-3">
            <ClubBadge :club="userClubSummary.club" size="md" />
            <div>
              <div class="text-xs text-emerald-400 font-bold uppercase tracking-wider">Ringkasan Musim Klub Anda</div>
              <div class="text-base font-extrabold text-white">{{ userClubSummary.club.name }}</div>
              <div class="text-xs text-slate-300">
                {{ userClubSummary.leagueLabel }}
                <span v-if="userClubSummary.rank"> • Peringkat #{{ userClubSummary.rank }}/{{ userClubSummary.totalTeams }} ({{ userClubSummary.points }} Poin)</span>
              </div>
            </div>
          </div>
          <div class="text-right space-y-1">
            <span class="inline-block px-2.5 py-1 rounded-full text-xs font-bold bg-slate-800 border border-slate-700 text-slate-200">
              Status: {{ userClubSummary.statusLabel }}
            </span>
            <div v-if="userClubSummary.wonTrophies.length > 0" class="text-xs text-amber-300 font-bold">
              Trofi: {{ userClubSummary.wonTrophies.join(', ') }}
            </div>
          </div>
        </div>

        <!-- Ringkasan Pelatih Tim Nasional -->
        <div
          v-if="isNationalMode && userNationalSummary"
          class="p-4 rounded-xl bg-[#131d31] border border-sky-500/30 space-y-3"
        >
          <div class="flex flex-wrap items-center justify-between gap-4">
            <div class="flex items-center gap-3">
              <CountryFlag :country="userNationalSummary.nt.nationality" size="md" />
              <div>
                <div class="text-xs text-sky-400 font-bold uppercase tracking-wider">Ringkasan Musim Tim Nasional</div>
                <div class="text-base font-extrabold text-white">{{ userNationalSummary.nt.name }}</div>
                <div class="text-xs text-slate-300">
                  Konfederasi {{ userNationalSummary.nt.confederation }} • Siklus Berikutnya: <span class="text-amber-300 font-bold">Siklus {{ nextCycleYear }}/4</span>
                </div>
              </div>
            </div>
            <div class="text-right">
              <div class="text-xs text-slate-400">Ranking FIFA Akhir Musim</div>
              <div class="text-lg font-black text-white">#{{ userNationalSummary.nt.fifaRanking }}</div>
              <div class="text-xs text-sky-300 font-semibold">{{ userNationalSummary.nt.points.toFixed(1) }} Poin</div>
            </div>
          </div>
          <div v-if="userNationalSummary.recentTournaments.length > 0" class="flex flex-wrap gap-2 pt-2 border-t border-slate-800/80">
            <span
              v-for="rt in userNationalSummary.recentTournaments"
              :key="rt.name"
              class="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-200"
            >
              <strong class="text-amber-300">{{ rt.name }}:</strong> {{ rt.status }}
            </span>
          </div>
        </div>

        <!-- Daftar Juara per Benua -> Negara -->
        <div v-for="section in continentChampionSections" :key="section.id" class="space-y-2.5">
          <div class="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
            <div class="flex items-center gap-2">
              <Trophy class="w-3.5 h-3.5 text-amber-400" />
              <span>{{ section.title }}</span>
            </div>
            <span class="text-[10px] font-semibold text-slate-500">{{ section.countries.length }} Negara</span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            <div
              v-for="country in section.countries"
              :key="country.id"
              class="rounded-xl bg-slate-900/90 border border-slate-800 overflow-hidden flex flex-col"
            >
              <div class="px-3 py-2 bg-slate-900 border-b border-slate-800 flex items-center gap-2">
                <CountryFlag :country="country.flagCountry" size="sm" />
                <span class="text-xs font-bold text-white">{{ country.name }}</span>
              </div>
              <div class="divide-y divide-slate-800/60">
                <div
                  v-for="item in country.items"
                  :key="item.title"
                  class="px-3 py-2 flex items-center justify-between gap-2 text-[11px]"
                >
                  <div class="min-w-0 flex items-center gap-1.5">
                    <span
                      :class="[
                        'px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0',
                        item.category === 'Liga'
                          ? 'bg-amber-500/15 text-amber-300'
                          : item.category === 'Piala'
                            ? 'bg-sky-500/15 text-sky-300'
                            : 'bg-emerald-500/15 text-emerald-300',
                      ]"
                    >
                      {{ item.category }}
                    </span>
                    <span class="text-slate-300 truncate">{{ item.title }}</span>
                  </div>
                  <div class="flex items-center gap-1.5 font-bold text-white shrink-0 max-w-[48%]">
                    <ClubBadge :club="item.club" size="xs" />
                    <span class="truncate">{{ item.club?.shortName || item.club?.name }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Turnamen Internasional yang Selesai Musim Ini -->
        <div v-if="internationalChampions.length > 0" class="space-y-2">
          <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
            <Globe2 class="w-3.5 h-3.5 text-amber-400" />
            Juara Turnamen Internasional Musim {{ store.seasonLabel }}
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div
              v-for="champ in internationalChampions"
              :key="`${champ.tournamentId}-${champ.season}`"
              class="px-3 py-2.5 rounded-lg bg-amber-950/20 border border-amber-500/30 flex items-center justify-between gap-2 text-xs"
            >
              <div>
                <div class="font-bold text-amber-300">{{ champ.tournamentName }}</div>
                <div class="text-[10px] text-slate-400">{{ champ.level }} • {{ champ.ageGroup }}</div>
              </div>
              <div class="flex items-center justify-end gap-2 font-bold text-white text-right">
                <CountryFlag :country="champ.championName || champ.championTeamId" size="sm" />
                <span>{{ champ.championName }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="px-5 py-4 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <p class="text-[11px] text-slate-400">
          Menekan tombol di kanan akan memproses pemberian trofi, promosi & degradasi, usia pemain +1, serta memulai musim baru per <strong>1 Juli {{ store.seasonYear + 1 }}</strong>.
        </p>
        <button
          @click="handleProceedNextSeason"
          :disabled="isProcessing"
          class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-sm shadow-lg shadow-emerald-950/50 transition cursor-pointer"
        >
          {{ isProcessing ? 'Menyiapkan musim baru...' : `Lanjut ke Musim ${nextSeasonLabel}` }}
        </button>
      </div>
    </div>
  </div>
</template>
