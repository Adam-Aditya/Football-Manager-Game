<script setup lang="ts">
import { computed } from 'vue'
import type { Club } from '../types/game'
import ClubLogo from './ClubLogo.vue'

const props = withDefaults(
  defineProps<{
    club?: Club | null
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
    badge?: string
  }>(),
  {
    club: null,
    size: 'sm',
    badge: undefined,
  }
)

const resolvedBadge = computed(() => {
  if (props.badge) return props.badge
  const c = props.club
  if (!c) return undefined
  if (c.league === 'en_premier_league_2') return 'U21'
  if (c.league === 'id_epa_one_u20' || c.league === 'br_cbf_u20' || c.league === 'it_primavera_1' || c.league === 'ar_proyeccion') return 'U20'
  if (c.league === 'de_u19_nachwuchsliga' || c.league === 'fr_national_u19') return 'U19'
  if (c.league === 'jp_prince_takamado_u18') return 'U18'
  if (c.isReserveTeam) return 'B'
  return undefined
})
</script>

<template>
  <ClubLogo :club="club" :size="size" :badge="resolvedBadge" />
</template>
