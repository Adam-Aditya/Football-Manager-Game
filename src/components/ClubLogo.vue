<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { getClubLogoFallbackUrl, getClubLogoUrl } from '../data/clubLogos'
import type { Club } from '../types/game'

const props = withDefaults(
  defineProps<{
    club?: Club | null
    logoUrl?: string
    name?: string
    shortName?: string
    colors?: { primary?: string; secondary?: string }
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
    badge?: string
    eager?: boolean
  }>(),
  {
    club: null,
    logoUrl: undefined,
    name: undefined,
    shortName: undefined,
    colors: undefined,
    size: 'sm',
    badge: undefined,
    eager: false,
  }
)

const imgError = ref(false)
const retryStage = ref(0)

const resolvedLogoUrl = computed(() => {
  if (props.club?.id) {
    const mapped = getClubLogoUrl(props.club.id, props.club.parentClubId)
    if (mapped) return mapped
  }
  if (props.logoUrl) return props.logoUrl
  return props.club?.logoUrl ?? ''
})

const fallbackLogoUrl = computed(() => {
  if (!props.club?.id) return ''
  return getClubLogoFallbackUrl(props.club.id, props.club.parentClubId)
})

const activeSrc = ref(resolvedLogoUrl.value)

const resolvedName = computed(() => props.name ?? props.club?.name ?? 'Club')
const resolvedShortName = computed(() => props.shortName ?? props.club?.shortName ?? 'CLB')
const primaryColor = computed(() => props.colors?.primary ?? props.club?.primaryColor ?? '#1e293b')
const secondaryColor = computed(() => props.colors?.secondary ?? props.club?.secondaryColor ?? '#ffffff')
const loadingMode = computed(() => (props.eager || props.size === 'lg' || props.size === 'xl' ? 'eager' : 'lazy'))

watch(
  [() => props.club?.id, () => props.club?.parentClubId, () => props.logoUrl, resolvedLogoUrl],
  () => {
    imgError.value = false
    retryStage.value = 0
    activeSrc.value = resolvedLogoUrl.value
  },
  { immediate: true }
)

function handleImgError() {
  if (retryStage.value === 0) {
    retryStage.value = 1
    const base = resolvedLogoUrl.value
    if (base.startsWith('http')) {
      const sep = base.includes('?') ? '&' : '?'
      activeSrc.value = `${base}${sep}retry=1`
      return
    }
    if (fallbackLogoUrl.value && fallbackLogoUrl.value !== activeSrc.value) {
      activeSrc.value = fallbackLogoUrl.value
      return
    }
  }
  if (retryStage.value === 1 && fallbackLogoUrl.value && fallbackLogoUrl.value !== activeSrc.value) {
    retryStage.value = 2
    activeSrc.value = fallbackLogoUrl.value
    return
  }
  imgError.value = true
}

const sizeClasses: Record<string, string> = {
  xs: 'w-5 h-5 text-[8px] rounded',
  sm: 'w-7 h-7 text-[9px] rounded-md',
  md: 'w-9 h-9 text-[11px] rounded-lg',
  lg: 'w-12 h-12 text-xs rounded-xl',
  xl: 'w-16 h-16 text-sm rounded-2xl',
}

const sizePx: Record<string, number> = {
  xs: 20,
  sm: 28,
  md: 36,
  lg: 48,
  xl: 64,
}
</script>

<template>
  <div class="relative shrink-0 inline-flex">
    <div
      :class="[
        'flex items-center justify-center overflow-hidden border border-white/15 font-black select-none',
        sizeClasses[size],
      ]"
      :style="
        !resolvedLogoUrl || imgError
          ? { backgroundColor: primaryColor, color: secondaryColor }
          : { backgroundColor: 'rgba(15, 23, 42, 0.7)' }
      "
    >
      <img
        v-if="activeSrc && !imgError"
        :src="activeSrc"
        :alt="resolvedName"
        :width="sizePx[size]"
        :height="sizePx[size]"
        referrerpolicy="no-referrer"
        class="w-full h-full object-contain p-0.5"
        :loading="loadingMode"
        decoding="async"
        @error="handleImgError"
      />
      <span v-else>{{ resolvedShortName }}</span>
    </div>
    <span
      v-if="badge"
      class="absolute -bottom-1 -right-1 px-1 py-0 rounded bg-sky-500 text-slate-950 text-[8px] font-black leading-tight border border-slate-950 shadow"
    >
      {{ badge }}
    </span>
  </div>
</template>
