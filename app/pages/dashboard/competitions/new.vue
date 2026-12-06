<script setup lang="ts">
import type { CompetitionDraft } from '~/components/CompetitionForm.vue'

definePageMeta({ layout: 'dashboard', middleware: 'auth' })
useHead({ title: 'Start a competition' })

const route = useRoute()
const communityId = computed(() => typeof route.query.community === 'string' ? route.query.community : '')

const draft = ref<CompetitionDraft>({
  name: '',
  description: '',
  starts_on: todayDate(),
  ends_on: '',
  sponsor: '',
  prize: '',
  teams: [{ name: '' }, { name: '' }],
})
const saving = ref(false)
const error = ref('')

async function create() {
  saving.value = true
  error.value = ''
  try {
    const { id } = await $fetch<{ id: string }>('/api/dashboard/competitions', {
      method: 'POST',
      body: { ...draft.value, community_id: communityId.value },
    })
    await navigateTo(`/dashboard/competitions/${id}`)
  }
  catch (e: any) {
    error.value = e.data?.message || 'Could not create the competition'
    saving.value = false
  }
}

function cancel() {
  navigateTo({ path: '/dashboard/feed', query: communityId.value ? { community: communityId.value } : {} })
}
</script>

<template>
  <div class="max-w-lg">
    <h1 class="text-2xl font-bold text-gray-900">
      Start a competition
    </h1>
    <p class="text-gray-600 mt-1 mb-6">
      Teams compete to plant the most trees between two dates.
    </p>
    <div v-if="error" class="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm" role="alert">
      {{ error }}
    </div>
    <CompetitionForm v-model="draft" :saving="saving" submit-label="Start the competition" @submit="create" @cancel="cancel" />
  </div>
</template>
