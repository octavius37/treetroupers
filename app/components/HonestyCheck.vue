<script setup lang="ts">
// "I did this myself", required before a tree log can be submitted (and
// checked again by the server). Reviewers check the photo, but this makes the
// expectation explicit; see the FAQ on how logs are checked.
defineProps<{
  /** What the member is confirming: 'planted', 'donated' or 'earned'. */
  action: 'planted' | 'donated' | 'earned'
}>()
const confirmed = defineModel<boolean>({ default: false })

const WORDING = {
  planted: 'I planted this tree myself, and the photo is my own.',
  donated: 'I made this donation myself, and the photo is my own proof of it.',
  earned: 'I earned these trees myself, and the photo is my own proof of it.',
} as const
</script>

<template>
  <label class="flex items-start gap-3 text-sm text-gray-700">
    <input
      v-model="confirmed"
      type="checkbox"
      required
      class="mt-0.5 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
    >
    <span>{{ WORDING[action] }}</span>
  </label>
</template>
