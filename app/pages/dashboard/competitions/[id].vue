<script setup lang="ts">
import type { CompetitionDraft } from '~/components/CompetitionForm.vue'

definePageMeta({ layout: 'dashboard', middleware: 'auth' })

interface Competition {
  id: string
  name: string
  description: string | null
  startsOn: string
  endsOn: string
  status: 'upcoming' | 'running' | 'finished'
  sponsor: string | null
  prize: string | null
  community: { id: string, name: string }
  isMember: boolean
  canManage: boolean
  myTeamId: string | null
  teams: { id: string, name: string }[]
  standings: { teamId: string, name: string, members: number, trees: number }[]
}

const STATUS = {
  upcoming: { label: 'Starts soon', class: 'bg-sky-100 text-sky-800' },
  running: { label: 'On now', class: 'bg-green-100 text-green-800' },
  finished: { label: 'Finished', class: 'bg-gray-100 text-gray-700' },
} as const

const route = useRoute()
const competition = ref<Competition | null>(null)
const loading = ref(true)
const error = ref('')

useHead(() => ({ title: competition.value?.name ?? 'Competition' }))

async function load() {
  try {
    competition.value = await $fetch<Competition>(`/api/dashboard/competitions/${route.params.id}`)
  }
  catch (e: any) {
    error.value = e.data?.message || 'Could not load the competition'
  }
  loading.value = false
}
onMounted(load)

const leader = computed(() => competition.value?.standings[0])
const mostTrees = computed(() => Math.max(1, ...(competition.value?.standings.map(s => s.trees) ?? [])))

// A medal for the top three and a number for the rest, once a team has trees.
function placeMark(trees: number, index: number) {
  if (trees === 0) { return '' }
  return ['🥇', '🥈', '🥉'][index] ?? `${index + 1}.`
}

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })
}

// Picking a team.
const choosing = ref(false)
async function chooseTeam(teamId: string | null) {
  if (!competition.value) { return }
  choosing.value = true
  error.value = ''
  try {
    await $fetch(`/api/dashboard/competitions/${competition.value.id}/team`, { method: 'PUT', body: { team_id: teamId } })
    await load()
  }
  catch (e: any) {
    error.value = e.data?.message || 'Could not change your team'
  }
  choosing.value = false
}

// Editing, for the community's admins and moderators.
const editing = ref(false)
const saving = ref(false)
const draft = ref<CompetitionDraft | null>(null)

function startEditing() {
  const c = competition.value!
  draft.value = {
    name: c.name,
    description: c.description ?? '',
    starts_on: c.startsOn,
    ends_on: c.endsOn,
    sponsor: c.sponsor ?? '',
    prize: c.prize ?? '',
    teams: c.teams.map(t => ({ id: t.id, name: t.name })),
  }
  editing.value = true
}

async function save() {
  saving.value = true
  error.value = ''
  try {
    await $fetch(`/api/dashboard/competitions/${competition.value!.id}`, { method: 'PUT', body: draft.value })
    editing.value = false
    await load()
  }
  catch (e: any) {
    error.value = e.data?.message || 'Could not save the competition'
  }
  saving.value = false
}

async function remove() {
  // eslint-disable-next-line no-alert -- deleting a competition needs confirmation
  if (!confirm('Delete this competition and its teams? Trees already logged are not affected.')) { return }
  try {
    const communityId = competition.value!.community.id
    await $fetch(`/api/dashboard/competitions/${competition.value!.id}`, { method: 'DELETE' })
    await navigateTo({ path: '/dashboard/feed', query: { community: communityId } })
  }
  catch (e: any) {
    error.value = e.data?.message || 'Could not delete the competition'
  }
}
</script>

<template>
  <div>
    <div v-if="loading" class="text-gray-500 py-16 text-center">
      Loading the competition...
    </div>

    <div v-else-if="!competition" class="max-w-lg mx-auto text-center py-16">
      <p class="text-gray-600 mb-4">
        {{ error || 'Competition not found.' }}
      </p>
      <NuxtLink to="/dashboard/feed" class="text-green-600 hover:text-green-700 font-medium">
        Back to your community →
      </NuxtLink>
    </div>

    <div v-else-if="editing && draft" class="max-w-lg">
      <h1 class="text-2xl font-bold text-gray-900 mb-6">
        Edit competition
      </h1>
      <div v-if="error" class="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm" role="alert">
        {{ error }}
      </div>
      <CompetitionForm v-model="draft" :saving="saving" submit-label="Save changes" @submit="save" @cancel="editing = false" />
    </div>

    <template v-else>
      <NuxtLink :to="{ path: '/dashboard/feed', query: { community: competition.community.id } }" class="text-sm text-green-700 hover:text-green-800">
        ← {{ competition.community.name }}
      </NuxtLink>

      <section class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 text-white p-6 sm:p-10 mt-3 mb-8">
        <div class="absolute -right-8 -top-8 text-[10rem] leading-none opacity-15 select-none" aria-hidden="true">
          🏆
        </div>
        <span class="inline-block text-xs font-semibold px-2.5 py-1 rounded-full mb-3" :class="STATUS[competition.status].class">
          {{ STATUS[competition.status].label }}
        </span>
        <h1 class="text-3xl sm:text-4xl font-bold mb-2">
          {{ competition.name }}
        </h1>
        <p class="text-orange-50">
          {{ formatDate(competition.startsOn) }} to {{ formatDate(competition.endsOn) }}
        </p>
        <p v-if="leader && leader.trees > 0" class="mt-4 text-lg font-medium">
          {{ competition.status === 'finished' ? '🥇 Winner' : '🥇 In the lead' }}: {{ leader.name }}, with {{ leader.trees }} {{ leader.trees === 1 ? 'tree' : 'trees' }}
        </p>
      </section>

      <div v-if="error" class="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm" role="alert">
        {{ error }}
      </div>

      <div class="grid gap-8 lg:grid-cols-3">
        <div class="lg:col-span-2 space-y-6">
          <section class="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6">
            <h2 class="font-semibold text-gray-900 mb-4">
              Standings
            </h2>
            <ol class="space-y-4">
              <li v-for="(team, i) in competition.standings" :key="team.teamId">
                <div class="flex items-baseline justify-between gap-3 mb-1">
                  <span class="font-medium text-gray-900">
                    <span class="inline-block w-7" aria-hidden="true">{{ placeMark(team.trees, i) }}</span>{{ team.name }}
                    <span v-if="team.teamId === competition.myTeamId" class="ml-1 text-xs font-semibold text-green-700">Your team</span>
                  </span>
                  <span class="text-sm text-gray-600 tabular-nums whitespace-nowrap">
                    <strong class="text-gray-900">{{ team.trees }}</strong> {{ team.trees === 1 ? 'tree' : 'trees' }} · {{ team.members }} {{ team.members === 1 ? 'member' : 'members' }}
                  </span>
                </div>
                <div class="h-2.5 rounded-full bg-gray-100 overflow-hidden">
                  <div class="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500" :style="{ width: `${(team.trees / mostTrees) * 100}%` }" />
                </div>
              </li>
            </ol>
            <p class="text-xs text-gray-500 mt-5">
              Counts approved trees, planted, donated or earned between the start and end dates, that a team's members logged for {{ competition.community.name }}.
              Trees wait for an admin to check them, so totals can rise after the end date.
            </p>
          </section>

          <section v-if="competition.description" class="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6">
            <h2 class="font-semibold text-gray-900 mb-2">
              About
            </h2>
            <p class="text-gray-700 whitespace-pre-line">
              {{ competition.description }}
            </p>
          </section>
        </div>

        <aside class="space-y-6">
          <section class="bg-white rounded-2xl border border-gray-200 p-5">
            <h2 class="font-semibold text-gray-900 mb-3">
              Your team
            </h2>
            <p v-if="!competition.isMember" class="text-sm text-gray-600">
              Join {{ competition.community.name }} to take part.
            </p>
            <p v-else-if="competition.status === 'finished'" class="text-sm text-gray-600">
              This competition has finished.
            </p>
            <template v-else>
              <label for="my-team" class="sr-only">Your team</label>
              <select
                id="my-team"
                :value="competition.myTeamId ?? ''"
                :disabled="choosing"
                class="w-full px-3 py-2.5 border border-gray-300 rounded-lg bg-white"
                @change="chooseTeam(($event.target as HTMLSelectElement).value || null)"
              >
                <option value="">
                  {{ competition.myTeamId ? 'Leave the competition' : 'Choose your team' }}
                </option>
                <option v-for="team in competition.teams" :key="team.id" :value="team.id">
                  {{ team.name }}
                </option>
              </select>
              <p class="text-xs text-gray-500 mt-2">
                Then log the trees you plant for {{ competition.community.name }}.
              </p>
              <NuxtLink v-if="competition.myTeamId" to="/dashboard/plant" class="block text-center mt-4 bg-green-600 text-white px-5 py-2.5 rounded-full text-sm font-medium hover:bg-green-700">
                Log a tree
              </NuxtLink>
            </template>
          </section>

          <section v-if="competition.prize || competition.sponsor" class="bg-amber-50 border border-amber-200 rounded-2xl p-5">
            <h2 class="font-semibold text-gray-900 mb-2">
              🎁 Prize
            </h2>
            <p v-if="competition.prize" class="text-sm text-gray-800 whitespace-pre-line">
              {{ competition.prize }}
            </p>
            <p v-if="competition.sponsor" class="text-sm text-gray-600 mt-2">
              Sponsored by <strong>{{ competition.sponsor }}</strong>
            </p>
            <p class="text-xs text-gray-500 mt-3">
              Prizes are arranged by the competition's organisers and sponsor, not by tree troupe.
            </p>
          </section>

          <section v-if="competition.canManage" class="bg-white rounded-2xl border border-gray-200 p-5 space-y-2">
            <h2 class="font-semibold text-gray-900">
              Organiser
            </h2>
            <button type="button" class="block text-sm text-green-600 hover:text-green-700 font-medium" @click="startEditing">
              Edit competition
            </button>
            <button type="button" class="block text-sm text-red-500 hover:text-red-600 font-medium" @click="remove">
              Delete competition
            </button>
          </section>
        </aside>
      </div>
    </template>
  </div>
</template>
