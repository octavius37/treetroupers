<script setup lang="ts">
import type { LatLng } from '~/composables/useCurrentLocation'

definePageMeta({ layout: 'dashboard', middleware: 'auth' })
useHead({ title: 'Plant a tree' })

const supabase = useSupabaseClient()
const authUserId = useAuthUserId()

const species = ref<any[]>([])
const communities = ref<any[]>([])
// Every community, for the native tree lists of the ones above yours.
const allCommunities = ref<{ id: string, name: string, parent_community_id: string | null, native_species_ids: string[] }[]>([])
const profile = ref<any>(null)
const loading = ref(true)
const submitting = ref(false)
const photoUploading = ref(false)
const success = ref(false)
const error = ref('')

const form = reactive({
  species_id: '',
  community_id: '',
  location: null as LatLng | null,
  notes: '',
  planted_at: todayDate(),
  photo_url: null as string | null,
  confirmed: false,
})

const { locate, locating, error: locationError } = useCurrentLocation()

onMounted(async () => {
  if (!authUserId.value) { return }

  const [speciesRes, profileRes, communitiesRes] = await Promise.all([
    supabase.from('tree_species').select('*').order('common_name'),
    supabase.from('profiles').select('*').eq('auth_user_id', authUserId.value).single(),
    supabase.from('communities').select('id, name, parent_community_id, native_species_ids'),
  ])

  species.value = speciesRes.data || []
  allCommunities.value = communitiesRes.data || []
  profile.value = profileRes.data

  if (profileRes.data) {
    const { data: commData } = await supabase
      .from('community_members')
      .select('communities(*)')
      .eq('profile_id', profileRes.data.id)
    communities.value = commData?.map((cm: any) => cm.communities).filter(Boolean) || []
    if (communities.value.length === 1) { form.community_id = communities.value[0].id }
  }

  loading.value = false
})

// Species native to the chosen community, listed first in the picker.
const nativeSource = computed(() => nativeListSource(allCommunities.value, form.community_id))
const nativeIds = computed(() => new Set(nativeSource.value?.native_species_ids ?? []))
const nativeSpecies = computed(() => species.value.filter(sp => nativeIds.value.has(sp.id)))
const otherSpecies = computed(() => species.value.filter(sp => !nativeIds.value.has(sp.id)))

async function useMyLocation() {
  const point = await locate()
  if (point) { form.location = { lat: Number(point.lat.toFixed(6)), lng: Number(point.lng.toFixed(6)) } }
}

function resetForm() {
  form.species_id = ''
  form.community_id = ''
  form.location = null
  form.notes = ''
  form.planted_at = todayDate()
  form.photo_url = null
  form.confirmed = false
  success.value = false
}

async function handleSubmit() {
  error.value = ''
  if (!form.location) {
    error.value = 'Tap the map to show where you planted the tree, or use your location.'
    return
  }
  submitting.value = true

  try {
    await $fetch('/api/dashboard/trees', {
      method: 'POST',
      body: {
        species_id: form.species_id || null,
        community_id: form.community_id || null,
        lat: form.location.lat,
        lng: form.location.lng,
        notes: form.notes,
        planted_at: form.planted_at,
        photo_url: form.photo_url,
        confirmed: form.confirmed,
      },
    })
    success.value = true
  }
  catch (e: any) {
    error.value = e.data?.message || e.message || 'Failed to save'
  }
  submitting.value = false
}
</script>

<template>
  <div>
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-gray-900">
        Plant a tree
      </h1>
      <p class="text-gray-600 mt-1">
        Log a new tree planting and add it to the map.
        <NuxtLink to="/faq#proof" class="text-green-700 underline">
          How are logs checked?
        </NuxtLink>
      </p>
    </div>

    <div v-if="success" class="max-w-lg bg-green-50 border border-green-200 rounded-xl p-8 text-center">
      <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <svg class="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h3 class="text-xl font-semibold text-gray-900 mb-2">
        Tree logged! 🌳
      </h3>
      <p class="text-gray-600 mb-4">
        Your tree has been added to the map. Once an admin has checked your photo you'll get 20 points, plus 50 if it's your first tree.
      </p>
      <div class="flex gap-3 justify-center">
        <button
          class="bg-green-600 text-white px-6 py-2.5 rounded-full text-sm font-medium hover:bg-green-700 transition-colors"
          @click="resetForm"
        >
          Plant another
        </button>
        <NuxtLink to="/dashboard" class="border border-gray-300 text-gray-700 px-6 py-2.5 rounded-full text-sm font-medium hover:bg-gray-50 transition-colors">
          Back to dashboard
        </NuxtLink>
      </div>
    </div>

    <form v-else class="max-w-lg space-y-6" @submit.prevent="handleSubmit">
      <div v-if="error" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
        {{ error }}
      </div>

      <!-- Community -->
      <div>
        <label for="community" class="block text-sm font-medium text-gray-700 mb-1">Community</label>
        <p class="text-xs text-gray-500 mb-1.5">
          Your local troupe. The tree counts towards its totals and appears in its feed.
          <NuxtLink to="/dashboard/communities" class="text-green-700 underline">
            Find or join one
          </NuxtLink>
        </p>
        <select
          id="community"
          v-model="form.community_id"
          class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition bg-white"
        >
          <option value="">
            Select a community (optional)
          </option>
          <option v-for="c in communities" :key="c.id" :value="c.id">
            {{ c.name }}
          </option>
        </select>
      </div>

      <!-- Species -->
      <div>
        <label for="species" class="block text-sm font-medium text-gray-700 mb-1">Tree species</label>
        <p v-if="nativeSpecies.length" class="text-xs text-gray-500 mb-1.5">
          Trees native to {{ nativeSource?.name }} are listed first: they support far more wildlife.
          <NuxtLink to="/faq#native-trees" class="text-green-700 underline">
            Why native?
          </NuxtLink>
        </p>
        <select
          id="species"
          v-model="form.species_id"
          class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition bg-white"
        >
          <option value="">
            Select a species (optional)
          </option>
          <template v-if="nativeSpecies.length">
            <optgroup :label="`🌿 Native to ${nativeSource?.name}`">
              <option v-for="sp in nativeSpecies" :key="sp.id" :value="sp.id">
                {{ sp.common_name }} ({{ sp.scientific_name }})
              </option>
            </optgroup>
            <optgroup label="Other species">
              <option v-for="sp in otherSpecies" :key="sp.id" :value="sp.id">
                {{ sp.common_name }} ({{ sp.scientific_name }})
              </option>
            </optgroup>
          </template>
          <template v-else>
            <option v-for="sp in species" :key="sp.id" :value="sp.id">
              {{ sp.common_name }} ({{ sp.scientific_name }})
            </option>
          </template>
        </select>
        <p v-if="form.species_id && nativeIds.has(form.species_id)" class="text-xs text-green-700 mt-1">
          🌿 Native here: counts towards the Native Planter badge.
        </p>
      </div>

      <!-- Location -->
      <div>
        <p class="block text-sm font-medium text-gray-700 mb-1">
          Where did you plant it?
        </p>
        <p class="text-xs text-gray-500 mb-2">
          Tap the map to place your tree, or use your current location if you're standing next to it.
        </p>
        <div class="h-64 rounded-lg overflow-hidden border border-gray-300 relative z-0">
          <ClientOnly>
            <LocationPicker v-model="form.location" />
            <template #fallback>
              <div class="h-full flex items-center justify-center bg-green-50 text-gray-500 text-sm">
                Loading map...
              </div>
            </template>
          </ClientOnly>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 mt-2">
          <button
            type="button"
            class="text-sm text-green-600 hover:text-green-700 font-medium disabled:opacity-50"
            :disabled="locating"
            @click="useMyLocation"
          >
            {{ locating ? 'Finding your location...' : '📍 Use my current location' }}
          </button>
          <span v-if="form.location" class="text-xs text-gray-500 tabular-nums">
            {{ form.location.lat.toFixed(5) }}, {{ form.location.lng.toFixed(5) }}
          </span>
        </div>
        <p v-if="locationError" class="text-sm text-amber-700 mt-1" role="alert">
          {{ locationError }}
        </p>
      </div>

      <!-- Date -->
      <div>
        <label for="planted_at" class="block text-sm font-medium text-gray-700 mb-1">Date planted</label>
        <input
          id="planted_at"
          v-model="form.planted_at"
          type="date"
          :min="earliestLogDate()"
          :max="todayDate()"
          required
          class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
        >
        <p class="text-xs text-gray-500 mt-1">
          Trees planted in the last {{ LOG_WINDOW_MONTHS }} months count.
        </p>
      </div>

      <!-- Photo -->
      <PhotoUpload
        v-model="form.photo_url"
        v-model:uploading="photoUploading"
        label="Photo"
        hint="A photo of you planting it, or of the new tree with today's date written on a piece of paper next to it. An admin checks it before your points are added."
        required
      />

      <!-- Notes -->
      <div>
        <label for="notes" class="block text-sm font-medium text-gray-700 mb-1">Notes</label>
        <p class="text-xs text-gray-500 mb-1.5">
          Optional: anything you'd like to remember or tell the reviewer, such as who helped or exactly where it is.
        </p>
        <textarea
          id="notes"
          v-model="form.notes"
          rows="3"
          class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition resize-none"
          placeholder="e.g. Planted with my neighbours by the playground"
        />
      </div>

      <HonestyCheck v-model="form.confirmed" action="planted" />

      <button
        type="submit"
        :disabled="submitting || photoUploading || !form.photo_url || !form.confirmed"
        class="w-full bg-green-600 text-white py-3 rounded-full font-medium hover:bg-green-700 transition-colors disabled:opacity-50"
      >
        {{ submitting ? 'Saving...' : 'Log this tree' }}
      </button>
    </form>
  </div>
</template>
