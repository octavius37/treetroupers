<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: 'auth' })
useHead({ title: 'Donate a tree' })

const supabase = useSupabaseClient()
const authUserId = useAuthUserId()

const communities = ref<any[]>([])
const species = ref<any[]>([])
const profile = ref<any>(null)
const loading = ref(true)
const submitting = ref(false)
const photoUploading = ref(false)
const success = ref(false)
const error = ref('')

const form = reactive({
  donation_project: '',
  community_id: '',
  species_id: '',
  quantity: 1,
  notes: '',
  planted_at: todayDate(),
  photo_url: null as string | null,
  confirmed: false,
})

onMounted(async () => {
  if (!authUserId.value) { return }

  const [speciesRes, { data: profileData }] = await Promise.all([
    supabase.from('tree_species').select('id, common_name, scientific_name').order('common_name'),
    supabase.from('profiles').select('*').eq('auth_user_id', authUserId.value).single(),
  ])
  species.value = speciesRes.data || []
  profile.value = profileData

  if (profileData) {
    const { data: commData } = await supabase
      .from('community_members')
      .select('communities(*)')
      .eq('profile_id', profileData.id)
    communities.value = commData?.map((cm: any) => cm.communities).filter(Boolean) || []
  }

  loading.value = false
})

function resetForm() {
  form.donation_project = ''
  form.community_id = ''
  form.species_id = ''
  form.quantity = 1
  form.notes = ''
  form.planted_at = todayDate()
  form.photo_url = null
  form.confirmed = false
  success.value = false
}

async function handleSubmit() {
  error.value = ''
  submitting.value = true

  try {
    await $fetch('/api/dashboard/trees', {
      method: 'POST',
      body: {
        source: 'donated',
        donation_project: form.donation_project,
        community_id: form.community_id || null,
        species_id: form.species_id || null,
        quantity: form.quantity,
        notes: form.notes,
        planted_at: form.planted_at,
        confirmed: form.confirmed,
        photo_url: form.photo_url,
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
        Donate a tree
      </h1>
      <p class="text-gray-600 mt-1">
        Donate to a tree-planting organisation, then log your donation here to earn points. We don't take donations ourselves: your money goes straight to the organisation.
        <NuxtLink to="/faq#proof" class="text-green-700 underline">
          How are logs checked?
        </NuxtLink>
      </p>
    </div>

    <section v-if="!success" class="max-w-lg mb-8 bg-white border border-gray-200 rounded-xl p-5">
      <h2 class="font-semibold text-gray-900">
        Where can I donate?
      </h2>
      <p class="text-sm text-gray-600 mt-1">
        Some organisations we recommend.
        <NuxtLink to="/global-tree-planting-organizations" class="text-green-700 underline">
          Why these?
        </NuxtLink>
      </p>
      <ul class="mt-3 flex flex-wrap gap-2">
        <li v-for="org in PLANTING_ORGANISATIONS" :key="org.name">
          <a
            :href="org.href"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-block px-3 py-1.5 rounded-full text-sm font-semibold text-white hover:opacity-90"
            :style="{ backgroundImage: `linear-gradient(135deg, ${org.mark.from}, ${org.mark.to})` }"
          >
            {{ org.name }} ↗
          </a>
        </li>
      </ul>
    </section>

    <div v-if="success" class="max-w-lg bg-green-50 border border-green-200 rounded-xl p-8 text-center">
      <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <svg class="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h3 class="text-xl font-semibold text-gray-900 mb-2">
        Donation logged! 🌳
      </h3>
      <p class="text-gray-600 mb-4">
        Your donation has been recorded. Once an admin has checked your photo you'll get 5 points for each tree.
      </p>
      <div class="flex gap-3 justify-center">
        <button
          class="bg-green-600 text-white px-6 py-2.5 rounded-full text-sm font-medium hover:bg-green-700 transition-colors"
          @click="resetForm"
        >
          Log another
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

      <!-- Donation project -->
      <div>
        <label for="donation_project" class="block text-sm font-medium text-gray-700 mb-1">Donation project</label>
        <input
          id="donation_project"
          v-model="form.donation_project"
          type="text"
          required
          placeholder="e.g. Eden Reforestation Projects"
          class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
        >
      </div>

      <!-- Quantity -->
      <div>
        <label for="quantity" class="block text-sm font-medium text-gray-700 mb-1">Number of trees donated</label>
        <input
          id="quantity"
          v-model.number="form.quantity"
          type="number"
          min="1"
          step="1"
          required
          class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
        >
      </div>

      <!-- Species -->
      <div>
        <label for="species" class="block text-sm font-medium text-gray-700 mb-1">Kind of tree</label>
        <select
          id="species"
          v-model="form.species_id"
          class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition bg-white"
        >
          <option value="">
            Not sure / mixed
          </option>
          <option v-for="sp in species" :key="sp.id" :value="sp.id">
            {{ sp.common_name }} ({{ sp.scientific_name }})
          </option>
        </select>
        <p class="text-xs text-gray-500 mt-1">
          If you know it, we use it to estimate the CO₂ your trees absorb. Otherwise we use an average tree.
        </p>
      </div>

      <!-- Community -->
      <div>
        <label for="community" class="block text-sm font-medium text-gray-700 mb-1">Community</label>
        <p class="text-xs text-gray-500 mb-1.5">
          Your local troupe. The trees count towards its totals and appear in its feed.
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

      <!-- Date -->
      <div>
        <label for="planted_at" class="block text-sm font-medium text-gray-700 mb-1">Date donated</label>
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
          Logs from the last {{ LOG_WINDOW_MONTHS }} months count.
        </p>
      </div>

      <!-- Photo -->
      <PhotoUpload
        v-model="form.photo_url"
        v-model:uploading="photoUploading"
        label="Donation confirmation"
        hint="A receipt, certificate or confirmation screen. An admin checks it before your points are added."
        required
      />

      <!-- Notes -->
      <div>
        <label for="notes" class="block text-sm font-medium text-gray-700 mb-1">Notes</label>
        <p class="text-xs text-gray-500 mb-1.5">
          Optional: anything you'd like to remember or tell the reviewer.
        </p>
        <textarea
          id="notes"
          v-model="form.notes"
          rows="3"
          class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition resize-none"
          placeholder="Any notes about this donation..."
        />
      </div>

      <HonestyCheck v-model="form.confirmed" action="donated" />

      <button
        type="submit"
        :disabled="submitting || photoUploading || !form.photo_url || !form.confirmed"
        class="w-full bg-green-600 text-white py-3 rounded-full font-medium hover:bg-green-700 transition-colors disabled:opacity-50"
      >
        {{ submitting ? 'Saving...' : 'Log this donation' }}
      </button>
    </form>
  </div>
</template>
