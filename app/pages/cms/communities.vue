<script setup lang="ts">
definePageMeta({ layout: 'cms', middleware: 'cms-auth' })

const communities = ref<any[]>([])
const species = ref<any[]>([])
const loading = ref(true)
const showForm = ref(false)
const editingId = ref<string | null>(null)
const saving = ref(false)
const error = ref('')

const form = reactive({
  name: '',
  slug: '',
  description: '',
  parent_community_id: '',
  is_private: false,
  native_species_ids: [] as string[],
  useful_links: [] as { label: string, url: string }[],
})

// A community with no native list of its own uses the nearest one above it.
const inheritedNativeFrom = computed(() => {
  if (form.native_species_ids.length || !form.parent_community_id) { return null }
  return nativeListSource(communities.value, form.parent_community_id)?.name ?? null
})

// A row added but never filled in, still showing only the https:// prefix.
function isBlankLink(link: { label: string, url: string }) {
  const url = link.url.trim()
  return !link.label.trim() && (url === '' || url === 'https://')
}

const origin = useRequestURL().origin
function inviteUrl(code: string) {
  return `${origin}/join/${code}`
}

async function renewInvite(community: any) {
  // eslint-disable-next-line no-alert -- the old link stops working
  if (!confirm(`Make a new invite link for ${community.name}? The current link will stop working.`)) { return }
  try {
    const { code } = await $fetch<{ code: string }>(`/api/cms/communities/${community.id}/invite`, { method: 'POST' })
    community.invite_code = code
  }
  catch (e: any) {
    error.value = e.data?.message || 'Could not make a new link'
  }
}

function addLink() {
  form.useful_links.push({ label: '', url: 'https://' })
}

async function loadCommunities() {
  loading.value = true
  const [communityRows, speciesRows] = await Promise.all([
    $fetch<any[]>('/api/cms/communities'),
    $fetch<any[]>('/api/cms/tree-species'),
  ])
  communities.value = communityRows
  species.value = speciesRows
  loading.value = false
}

function openCreate() {
  editingId.value = null
  form.name = ''
  form.slug = ''
  form.description = ''
  form.parent_community_id = ''
  form.is_private = false
  form.native_species_ids = []
  form.useful_links = []
  showForm.value = true
  error.value = ''
}

function openEdit(community: any) {
  editingId.value = community.id
  form.name = community.name
  form.slug = community.slug
  form.description = community.description || ''
  form.parent_community_id = community.parent_community_id || ''
  form.is_private = !!community.is_private
  form.native_species_ids = [...(community.native_species_ids ?? [])]
  form.useful_links = (community.useful_links ?? []).map((l: any) => ({ label: l.label, url: l.url }))
  showForm.value = true
  error.value = ''
}

function closeForm() {
  showForm.value = false
  editingId.value = null
  error.value = ''
}

async function handleSave() {
  saving.value = true
  error.value = ''
  const payload = {
    name: form.name,
    slug: form.slug,
    description: form.description || null,
    parent_community_id: form.parent_community_id || null,
    is_private: form.is_private,
    native_species_ids: form.native_species_ids,
    useful_links: form.useful_links.filter(link => !isBlankLink(link)),
  }
  try {
    if (editingId.value) {
      await $fetch(`/api/cms/communities/${editingId.value}`, { method: 'PUT', body: payload })
    }
    else {
      await $fetch('/api/cms/communities', { method: 'POST', body: payload })
    }
    closeForm()
    await loadCommunities()
  }
  catch (e: any) {
    error.value = e.data?.message || e.message || 'Failed to save'
  }
  saving.value = false
}

async function handleDelete(id: string) {
  // eslint-disable-next-line no-alert -- admin action requires user confirmation
  if (!confirm('Are you sure you want to delete this community? This will also remove all member associations.')) { return }
  try {
    await $fetch(`/api/cms/communities/${id}`, { method: 'DELETE' })
    await loadCommunities()
  }
  catch (e: any) {
    error.value = e.data?.message || e.message || 'Failed to delete'
  }
}

// Requests from members for new communities.
const requests = ref<any[]>([])

async function loadRequests() {
  requests.value = await $fetch('/api/cms/community-requests')
}

async function decide(request: any, decision: 'approved' | 'declined') {
  error.value = ''
  try {
    await $fetch(`/api/cms/community-requests/${request.id}`, { method: 'PUT', body: { decision } })
    await Promise.all([loadRequests(), loadCommunities()])
  }
  catch (e: any) {
    error.value = e.data?.message || e.message || 'Failed to update the request'
  }
}

// Members of one community at a time, to set who can post to its feed.
const membersOf = ref<string | null>(null)
const members = ref<any[]>([])

async function toggleMembers(community: any) {
  if (membersOf.value === community.id) {
    membersOf.value = null
    return
  }
  membersOf.value = community.id
  members.value = await $fetch(`/api/cms/communities/${community.id}/members`)
}

async function setRole(member: any, role: string) {
  error.value = ''
  try {
    await $fetch(`/api/cms/communities/${membersOf.value}/members/${member.profile_id}`, { method: 'PUT', body: { role } })
    member.role = role
  }
  catch (e: any) {
    error.value = e.data?.message || e.message || 'Failed to change the role'
  }
}

onMounted(() => Promise.all([loadCommunities(), loadRequests()]))
</script>

<template>
  <div>
    <div class="mb-8 flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">
          Communities
        </h1>
        <p class="text-gray-600 mt-1">
          Manage tree troupe communities.
        </p>
      </div>
      <button
        class="bg-green-600 text-white px-5 py-2.5 rounded-full text-sm font-medium hover:bg-green-700 transition-colors"
        @click="openCreate"
      >
        + New community
      </button>
    </div>

    <div v-if="error && !showForm" class="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
      {{ error }}
    </div>

    <!-- Requests for new communities -->
    <section v-if="requests.length" class="mb-8 bg-amber-50 border border-amber-200 rounded-xl p-5">
      <h2 class="font-semibold text-amber-900 mb-3">
        {{ requests.length }} {{ requests.length === 1 ? 'request' : 'requests' }} for a new community
      </h2>
      <ul class="space-y-3">
        <li v-for="r in requests" :key="r.id" class="bg-white rounded-lg border border-amber-100 p-4 flex flex-col sm:flex-row sm:items-center gap-3">
          <div class="flex-1 text-sm">
            <div class="font-medium text-gray-900">
              {{ r.name }}<span v-if="r.area" class="text-gray-500 font-normal"> · {{ r.area }}</span>
            </div>
            <div class="text-gray-600">
              Requested by {{ r.profiles?.display_name || 'a member' }}<template v-if="r.parent">
                · part of {{ r.parent.name }}
              </template>
            </div>
            <div v-if="r.description" class="text-gray-500 mt-1">
              {{ r.description }}
            </div>
          </div>
          <div class="flex gap-2">
            <button class="text-xs px-3 py-1.5 rounded-full font-medium bg-green-600 text-white hover:bg-green-700" @click="decide(r, 'approved')">
              Create it
            </button>
            <button class="text-xs px-3 py-1.5 rounded-full font-medium border border-gray-300 text-gray-700 hover:bg-gray-50" @click="decide(r, 'declined')">
              Decline
            </button>
          </div>
        </li>
      </ul>
      <p class="text-xs text-amber-800 mt-3">
        Creating a community makes the requester its admin, so they can post news and events to it.
      </p>
    </section>

    <!-- Form Modal -->
    <div v-if="showForm" class="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div class="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 class="font-semibold text-gray-900">
            {{ editingId ? 'Edit community' : 'New community' }}
          </h2>
          <button class="text-gray-400 hover:text-gray-600" @click="closeForm">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <form class="p-6 space-y-4" @submit.prevent="handleSave">
          <div v-if="error" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {{ error }}
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input
              v-model="form.name"
              type="text"
              required
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
            >
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Slug</label>
            <input
              v-model="form.slug"
              type="text"
              required
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
              placeholder="e.g. london-central"
            >
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              v-model="form.description"
              rows="3"
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition resize-none"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Parent community</label>
            <select
              v-model="form.parent_community_id"
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition bg-white"
            >
              <option value="">
                None (top-level)
              </option>
              <option
                v-for="c in communities.filter(c => c.id !== editingId)"
                :key="c.id"
                :value="c.id"
              >
                {{ c.name }}
              </option>
            </select>
          </div>
          <label class="flex items-start gap-3 text-sm text-gray-700">
            <input v-model="form.is_private" type="checkbox" class="mt-0.5 rounded text-green-600">
            <span>
              Private: invite only
              <span class="block text-xs text-gray-500">Hidden from everyone but its members, who join with an invite link. The link appears in the list below and on the community's page for its admins.</span>
            </span>
          </label>
          <fieldset>
            <legend class="block text-sm font-medium text-gray-700 mb-1">
              Useful links
            </legend>
            <p class="text-xs text-gray-500 mb-2">
              Shown on the community's page, and on the pages of communities inside it. For example the gemeente's free-tree scheme.
            </p>
            <div v-for="(link, i) in form.useful_links" :key="i" class="flex flex-col sm:flex-row gap-2 mb-2">
              <input
                v-model="link.label"
                type="text"
                maxlength="100"
                :aria-label="`Link ${i + 1} name`"
                placeholder="Name, e.g. Free trees from the gemeente"
                class="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-green-500"
              >
              <input
                v-model="link.url"
                type="url"
                :aria-label="`Link ${i + 1} address`"
                placeholder="https://"
                class="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-green-500"
              >
              <button type="button" class="text-sm text-red-500 hover:text-red-600 px-2" @click="form.useful_links.splice(i, 1)">
                Remove
              </button>
            </div>
            <button v-if="form.useful_links.length < USEFUL_LINKS_MAX" type="button" class="text-sm text-green-600 hover:text-green-700 font-medium" @click="addLink">
              + Add a link
            </button>
          </fieldset>
          <fieldset>
            <legend class="block text-sm font-medium text-gray-700 mb-1">
              Native trees
            </legend>
            <p class="text-xs text-gray-500 mb-2">
              Trees native to this area. They're shown first when members log a tree here, and count towards the Native Planter badge.
              <template v-if="inheritedNativeFrom">
                None ticked, so this community uses {{ inheritedNativeFrom }}'s list.
              </template>
              <template v-else-if="!form.native_species_ids.length">
                None ticked, and no community above it has a list.
              </template>
              <template v-else>
                {{ form.native_species_ids.length }} ticked.
              </template>
            </p>
            <div class="max-h-56 overflow-y-auto border border-gray-200 rounded-lg p-2 grid sm:grid-cols-2 gap-x-3">
              <label v-for="sp in species" :key="sp.id" class="flex items-center gap-2 text-sm py-1">
                <input v-model="form.native_species_ids" type="checkbox" :value="sp.id" class="rounded text-green-600">
                <span>{{ sp.common_name }} <span class="text-gray-400 italic">{{ sp.scientific_name }}</span></span>
              </label>
            </div>
          </fieldset>
          <div class="flex gap-3 pt-2">
            <button
              type="submit"
              :disabled="saving"
              class="bg-green-600 text-white px-6 py-2.5 rounded-full text-sm font-medium hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              {{ saving ? 'Saving...' : (editingId ? 'Update' : 'Create') }}
            </button>
            <button
              type="button"
              class="border border-gray-300 text-gray-700 px-6 py-2.5 rounded-full text-sm font-medium hover:bg-gray-50 transition-colors"
              @click="closeForm"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Table -->
    <div class="bg-white rounded-xl border border-gray-200">
      <div v-if="loading" class="p-6 text-center text-gray-500">
        Loading communities...
      </div>
      <div v-else-if="communities.length === 0" class="p-6 text-center text-gray-500">
        <p>No communities yet.</p>
        <button class="text-green-600 hover:text-green-700 font-medium mt-2" @click="openCreate">
          Create the first community →
        </button>
      </div>
      <table v-else class="w-full">
        <thead>
          <tr class="border-b border-gray-200 text-left">
            <th class="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Name
            </th>
            <th class="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden sm:table-cell">
              Slug
            </th>
            <th class="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden lg:table-cell">
              Description
            </th>
            <th class="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">
              Actions
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          <template v-for="community in communities" :key="community.id">
            <tr class="hover:bg-gray-50">
              <td class="px-6 py-4 text-sm font-medium text-gray-900">
                <span v-if="community.is_private" aria-label="Private">🔒</span>
                {{ community.name }}
                <div v-if="community.is_private && community.invite_code" class="mt-1 text-xs font-normal text-gray-500 break-all">
                  {{ inviteUrl(community.invite_code) }}
                  <button type="button" class="ml-1 text-green-600 hover:text-green-700" @click="renewInvite(community)">
                    New link
                  </button>
                </div>
              </td>
              <td class="px-6 py-4 text-sm text-gray-500 hidden sm:table-cell">
                {{ community.slug }}
              </td>
              <td class="px-6 py-4 text-sm text-gray-500 hidden lg:table-cell max-w-xs truncate">
                {{ community.description || '—' }}
              </td>
              <td class="px-6 py-4 text-right space-x-3 whitespace-nowrap">
                <button class="text-sm text-gray-600 hover:text-gray-800 font-medium" @click="toggleMembers(community)">
                  {{ membersOf === community.id ? 'Hide members' : 'Members' }}
                </button>
                <button class="text-sm text-green-600 hover:text-green-700 font-medium" @click="openEdit(community)">
                  Edit
                </button>
                <button class="text-sm text-red-500 hover:text-red-600 font-medium" @click="handleDelete(community.id)">
                  Delete
                </button>
              </td>
            </tr>
            <tr v-if="membersOf === community.id">
              <td colspan="4" class="px-6 pb-5 bg-gray-50">
                <p class="text-xs text-gray-500 py-2">
                  Admins and moderators can post news and events to this community's feed.
                </p>
                <p v-if="members.length === 0" class="text-sm text-gray-500">
                  No members yet.
                </p>
                <ul v-else class="divide-y divide-gray-200 bg-white rounded-lg border border-gray-200">
                  <li v-for="m in members" :key="m.profile_id" class="px-4 py-2 flex items-center gap-3 text-sm">
                    <UserAvatar :name="m.profiles?.display_name || '?'" :url="m.profiles?.avatar_url" size="sm" />
                    <span class="flex-1">{{ m.profiles?.display_name || 'Unnamed member' }}</span>
                    <select
                      :value="m.role"
                      :aria-label="`Role for ${m.profiles?.display_name}`"
                      class="px-2 py-1 border border-gray-300 rounded-lg bg-white text-sm"
                      @change="setRole(m, ($event.target as HTMLSelectElement).value)"
                    >
                      <option value="member">
                        Member
                      </option>
                      <option value="moderator">
                        Moderator
                      </option>
                      <option value="admin">
                        Admin
                      </option>
                    </select>
                  </li>
                </ul>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
  </div>
</template>
