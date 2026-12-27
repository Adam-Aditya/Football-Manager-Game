<script setup lang="ts">
import { computed } from 'vue'
import { getCountryFlagCode } from '../utils/formatters'

const props = withDefaults(
  defineProps<{
    country?: string | null
    size?: 'xs' | 'sm' | 'md'
  }>(),
  {
    country: '',
    size: 'sm',
  }
)

const flagCode = computed(() => getCountryFlagCode(props.country))

const sizeClass = computed(() => {
  if (props.size === 'xs') return 'w-4 h-3'
  if (props.size === 'md') return 'w-6 h-4'
  return 'w-5 h-3.5'
})

const fallbackCode = computed(() => {
  const raw = (props.country ?? '').trim()
  return raw ? raw.slice(0, 2).toUpperCase() : 'GL'
})
</script>

<template>
  <span
    v-if="flagCode"
    :class="['fi', `fi-${flagCode}`, 'inline-block rounded-[2px] border border-white/10 shrink-0 align-middle bg-cover bg-center', sizeClass]"
    :title="country ?? ''"
  />
  <span
    v-else
    class="inline-flex items-center justify-center rounded-[2px] bg-slate-800 border border-slate-700 text-[8px] font-bold text-slate-300 shrink-0 px-1 leading-none h-3.5"
    :title="country ?? ''"
  >
    {{ fallbackCode }}
  </span>
</template>
