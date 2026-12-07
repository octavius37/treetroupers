<script setup lang="ts">
// A colourful text tile standing in for an organisation's logo: its name in
// colours and lettering close to its brand, without using the logo itself
// (which would need the organisation's permission). Purely decorative, so it's
// hidden from screen readers; the card's heading names the organisation.
const props = defineProps<{
  /** The name as the brand writes it ("ecosia", "bunq", "WeForest"). */
  text: string
  /** Background gradient, from and to (any CSS colours). */
  from: string
  to: string
  /** Text colour, or a CSS gradient for multi-coloured wordmarks. */
  ink?: string
  /** Tailwind classes for the lettering: size, weight, case, tracking. */
  textClass?: string
  /** A small symbol shown before the name, e.g. a leaf. */
  symbol?: string
}>()

const inkStyle = computed(() => props.ink?.includes('gradient')
  ? { backgroundImage: props.ink, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }
  : { color: props.ink ?? '#ffffff' })
</script>

<template>
  <div
    aria-hidden="true"
    class="w-full h-32 rounded-xl mb-4 flex items-center justify-center gap-2 px-4 overflow-hidden"
    :style="{ backgroundImage: `linear-gradient(135deg, ${from}, ${to})` }"
  >
    <span v-if="symbol" class="text-3xl leading-none">{{ symbol }}</span>
    <span class="leading-tight text-center" :class="textClass ?? 'text-3xl sm:text-4xl font-bold'" :style="inkStyle">{{ text }}</span>
  </div>
</template>
