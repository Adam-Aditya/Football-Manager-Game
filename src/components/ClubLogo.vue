<script setup lang="ts">
import { computed, ref, watch } from 'vue'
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
  }>(),
  {
    club: null,
    logoUrl: undefined,
    name: undefined,
    shortName: undefined,
    colors: undefined,
    size: 'sm',
    badge: undefined,
  }
)

const imgError = ref(false)

const resolvedLogoUrl = computed(() => props.logoUrl ?? props.club?.logoUrl ?? '')
const resolvedName = computed(() => props.name ?? props.club?.name ?? 'Club')
const resolvedShortName = computed(() => props.shortName ?? props.club?.shortName ?? 'CLB')
const primaryColor = computed(() => props.colors?.primary ?? props.club?.primaryColor ?? '#1e293b')
const secondaryColor = computed(() => props.colors?.secondary ?? props.club?.secondaryColor ?? '#ffffff')

watch(resolvedLogoUrl, () => {
  imgError.value = false
})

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
        v-if="resolvedLogoUrl && !imgError"
        :src="resolvedLogoUrl"
        :alt="resolvedName"
        :width="sizePx[size]"
        :height="sizePx[size]"
        referrerpolicy="no-referrer"
        class="w-full h-full object-contain p-0.5"
        loading="lazy"
        decoding="async"
        @error="imgError = true"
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
