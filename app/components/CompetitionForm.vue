<script setup lang="ts">
// Create and edit form for a competition, shared by /dashboard/competitions/new
// and the competition page. Checked again on the server (parseCompetition).
export interface CompetitionDraft {
  name: string
  description: string
  starts_on: string
  ends_on: string
  sponsor: string
  prize: string
  teams: { id?: string, name: string }[]
}

const props = defineProps<{ saving: boolean, submitLabel: string }>()
const emit = defineEmits<{ submit: [], cancel: [] }>()
const draft = defineModel<CompetitionDraft>({ required: true })

const filledTeams = computed(() => draft.value.teams.filter(t => t.name.trim()).length)

function addTeam() {
  draft.value.teams.push({ name: '' })
}
</script>

<template>
  <form class="space-y-5" @submit.prevent="emit('submit')">
    <div>
      <label for="competition-name" class="block text-sm font-medium text-gray-700 mb-1">Name</label>
      <input
        id="competition-name"
        v-model="draft.name"
        type="text"
        required
        :maxlength="COMPETITION_LIMITS.name"
        placeholder="e.g. Spring planting challenge"
        class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
      >
    </div>

    <div class="grid grid-cols-2 gap-3">
      <div>
        <label for="competition-start" class="block text-sm font-medium text-gray-700 mb-1">Starts</label>
        <input id="competition-start" v-model="draft.starts_on" type="date" required class="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none">
      </div>
      <div>
        <label for="competition-end" class="block text-sm font-medium text-gray-700 mb-1">Ends</label>
        <input id="competition-end" v-model="draft.ends_on" type="date" required :min="draft.starts_on" class="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none">
      </div>
    </div>
    <p class="text-xs text-gray-500 -mt-3">
      Trees planted, donated or earned between these dates count once approved, when a team member logs them for this community.
    </p>

    <div>
      <label for="competition-description" class="block text-sm font-medium text-gray-700 mb-1">Description</label>
      <textarea
        id="competition-description"
        v-model="draft.description"
        rows="3"
        :maxlength="COMPETITION_LIMITS.description"
        placeholder="What's it for, and how does it work?"
        class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none resize-none"
      />
    </div>

    <fieldset>
      <legend class="block text-sm font-medium text-gray-700 mb-1">
        Teams
      </legend>
      <p class="text-xs text-gray-500 mb-2">
        For example classes or streets. Members pick their team on the competition's page. Removing a team takes its members out of the competition.
      </p>
      <div v-for="(team, i) in draft.teams" :key="team.id ?? `new-${i}`" class="flex gap-2 mb-2">
        <input
          v-model="team.name"
          type="text"
          :maxlength="COMPETITION_LIMITS.teamName"
          :aria-label="`Team ${i + 1}`"
          :placeholder="`Team ${i + 1}`"
          class="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 outline-none"
        >
        <button type="button" class="text-sm text-red-500 hover:text-red-600 px-2" @click="draft.teams.splice(i, 1)">
          Remove
        </button>
      </div>
      <button v-if="draft.teams.length < COMPETITION_LIMITS.maxTeams" type="button" class="text-sm text-green-600 hover:text-green-700 font-medium" @click="addTeam">
        + Add a team
      </button>
    </fieldset>

    <div class="bg-gray-50 rounded-xl p-4 space-y-4">
      <p class="text-sm text-gray-600">
        <strong class="text-gray-900">Prize and sponsor</strong> (optional). Prizes are arranged and handed out by you or the sponsor, not by tree troupe.
      </p>
      <div>
        <label for="competition-prize" class="block text-sm font-medium text-gray-700 mb-1">Prize</label>
        <textarea
          id="competition-prize"
          v-model="draft.prize"
          rows="2"
          :maxlength="COMPETITION_LIMITS.prize"
          placeholder="e.g. The winning class gets a tree-planting trip"
          class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none resize-none bg-white"
        />
      </div>
      <div>
        <label for="competition-sponsor" class="block text-sm font-medium text-gray-700 mb-1">Sponsor</label>
        <input
          id="competition-sponsor"
          v-model="draft.sponsor"
          type="text"
          :maxlength="COMPETITION_LIMITS.sponsor"
          placeholder="e.g. The local garden centre"
          class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none bg-white"
        >
      </div>
    </div>

    <div class="flex gap-3">
      <button
        type="submit"
        :disabled="props.saving || filledTeams < COMPETITION_LIMITS.minTeams"
        class="bg-green-600 text-white px-6 py-2.5 rounded-full text-sm font-medium hover:bg-green-700 transition-colors disabled:opacity-50"
      >
        {{ props.saving ? 'Saving...' : props.submitLabel }}
      </button>
      <button type="button" class="border border-gray-300 text-gray-700 px-6 py-2.5 rounded-full text-sm font-medium hover:bg-gray-50" @click="emit('cancel')">
        Cancel
      </button>
    </div>
  </form>
</template>
