<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: 'auth' })
useHead({ title: 'Profile' })

const supabase = useSupabaseClient()
const user = useSupabaseUser()
const authUserId = useAuthUserId()

const profile = ref<any>(null)
const loading = ref(true)
const saving = ref(false)
const saved = ref(false)

const form = reactive({
  display_name: '',
  bio: '',
  earned_tree_reminders: true,
})

const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
})
const avatarUploading = ref(false)
const avatarError = ref('')
const avatarInput = useTemplateRef<HTMLInputElement>('avatarInput')

async function handleAvatar(e: Event) {
  const picked = (e.target as HTMLInputElement).files?.[0]
  if (!picked) { return }
  avatarUploading.value = true
  avatarError.value = ''
  try {
    // Shrunk and re-encoded first, which also strips the photo's metadata.
    const file = await downscaleImage(picked, 512)
    const body = new FormData()
    body.append('file', file)
    const { url } = await $fetch<{ url: string }>('/api/dashboard/avatar', { method: 'POST', body })
    profile.value = { ...profile.value, avatar_url: url }
  }
  catch (err: any) {
    avatarError.value = err.data?.message || err.message || 'Upload failed'
  }
  avatarUploading.value = false
  if (avatarInput.value) { avatarInput.value.value = '' }
}

const passwordError = ref('')
const passwordSaving = ref(false)
const passwordSaved = ref(false)

onMounted(async () => {
  if (!authUserId.value) { return }

  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('auth_user_id', authUserId.value)
    .single()

  profile.value = data
  if (data) {
    form.display_name = data.display_name || ''
    form.bio = data.bio || ''
    form.earned_tree_reminders = data.earned_tree_reminders ?? true
  }
  loading.value = false
})

async function handleSave() {
  if (!profile.value) { return }
  saving.value = true
  saved.value = false

  try {
    await $fetch('/api/dashboard/profile', {
      method: 'PUT',
      body: { display_name: form.display_name, bio: form.bio, earned_tree_reminders: form.earned_tree_reminders },
    })
    saved.value = true
    setTimeout(() => saved.value = false, 3000)
  }
  catch {}
  saving.value = false
}

async function handleChangePassword() {
  passwordError.value = ''
  passwordSaved.value = false

  if (passwordForm.newPassword.length < 8) {
    passwordError.value = 'New password must be at least 8 characters'
    return
  }
  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    passwordError.value = 'New passwords do not match'
    return
  }
  if (!user.value?.email) {
    passwordError.value = 'Unable to verify your account. Please try again.'
    return
  }

  passwordSaving.value = true

  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: user.value.email,
    password: passwordForm.currentPassword,
  })

  if (signInError) {
    passwordError.value = 'Current password is incorrect'
    passwordSaving.value = false
    return
  }

  const { error: updateError } = await supabase.auth.updateUser({
    password: passwordForm.newPassword,
  })

  if (updateError) {
    passwordError.value = updateError.message
  }
  else {
    passwordSaved.value = true
    passwordForm.currentPassword = ''
    passwordForm.newPassword = ''
    passwordForm.confirmPassword = ''
    setTimeout(() => passwordSaved.value = false, 3000)
  }

  passwordSaving.value = false
}

async function handleLogout() {
  await supabase.auth.signOut()
  navigateTo('/')
}

const deleteOpen = ref(false)
const deleteConfirm = ref('')
const deleting = ref(false)
const deleteError = ref('')

async function handleDeleteAccount() {
  deleting.value = true
  deleteError.value = ''
  try {
    await $fetch('/api/dashboard/account', { method: 'DELETE', body: { confirm: deleteConfirm.value } })
    await supabase.auth.signOut()
    navigateTo('/?account=deleted')
  }
  catch (e: any) {
    deleteError.value = e.data?.message || e.message || 'Could not delete your account'
    deleting.value = false
  }
}
</script>

<template>
  <div>
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-gray-900">
        Profile
      </h1>
      <p class="text-gray-600 mt-1">
        Manage your account and preferences.
      </p>
    </div>

    <div v-if="loading" class="text-center py-12 text-gray-500">
      Loading...
    </div>

    <div v-else class="max-w-lg space-y-8">
      <!-- Avatar -->
      <div class="flex items-center gap-4">
        <label class="relative cursor-pointer group" title="Change your profile photo">
          <UserAvatar :name="form.display_name || user?.email || 'U'" :url="profile?.avatar_url" size="lg" />
          <span class="absolute inset-0 rounded-full bg-black/40 text-white text-xs font-medium flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            {{ avatarUploading ? 'Uploading…' : 'Change' }}
          </span>
          <input ref="avatarInput" type="file" accept="image/*" class="sr-only" :disabled="avatarUploading" aria-label="Profile photo" @change="handleAvatar">
        </label>
        <div>
          <div class="font-medium text-gray-900">
            {{ user?.email }}
          </div>
          <div class="text-sm text-gray-500">
            Member since {{ profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : 'N/A' }}
          </div>
          <div class="text-sm text-green-600 font-medium mt-1">
            {{ profile?.total_points || 0 }} points
          </div>
          <NuxtLink v-if="profile" :to="`/dashboard/members/${profile.id}`" class="text-sm text-green-700 hover:text-green-800">
            View my public profile →
          </NuxtLink>
          <p v-if="avatarError" class="text-sm text-red-600 mt-1">
            {{ avatarError }}
          </p>
        </div>
      </div>

      <!-- Form -->
      <form class="space-y-5" @submit.prevent="handleSave">
        <div>
          <label for="profile-name" class="block text-sm font-medium text-gray-700 mb-1">Display name</label>
          <input
            id="profile-name"
            v-model="form.display_name"
            maxlength="50"
            type="text"
            class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
          >
        </div>

        <div>
          <label for="profile-bio" class="block text-sm font-medium text-gray-700 mb-1">Bio</label>
          <textarea
            id="profile-bio"
            v-model="form.bio"
            maxlength="500"
            rows="3"
            class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition resize-none"
            placeholder="Tell us about yourself..."
          />
        </div>

        <label class="flex items-start gap-3 text-sm text-gray-700">
          <input v-model="form.earned_tree_reminders" type="checkbox" class="mt-0.5 rounded text-green-600">
          <span>
            Email me a monthly reminder to log my earned trees
            <span class="block text-xs text-gray-500">Only sent if you've logged trees from apps like Ecosia before, and not when you've logged some in the last few weeks.</span>
          </span>
        </label>

        <div class="flex items-center gap-3">
          <button
            type="submit"
            :disabled="saving"
            class="bg-green-600 text-white px-6 py-2.5 rounded-full font-medium hover:bg-green-700 transition-colors disabled:opacity-50"
          >
            {{ saving ? 'Saving...' : 'Save changes' }}
          </button>
          <span v-if="saved" class="text-sm text-green-600">Saved!</span>
        </div>
      </form>

      <!-- Change password -->
      <div class="border-t border-gray-200 pt-8">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">
          Change password
        </h2>
        <form class="space-y-5" @submit.prevent="handleChangePassword">
          <div v-if="passwordError" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {{ passwordError }}
          </div>

          <div>
            <label for="current-password" class="block text-sm font-medium text-gray-700 mb-1">Current password</label>
            <input
              id="current-password"
              v-model="passwordForm.currentPassword"
              type="password"
              required
              autocomplete="current-password"
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
            >
          </div>

          <div>
            <label for="new-password" class="block text-sm font-medium text-gray-700 mb-1">New password</label>
            <input
              id="new-password"
              v-model="passwordForm.newPassword"
              type="password"
              minlength="8"
              required
              autocomplete="new-password"
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
              placeholder="At least 8 characters"
            >
          </div>

          <div>
            <label for="confirm-new-password" class="block text-sm font-medium text-gray-700 mb-1">Confirm new password</label>
            <input
              id="confirm-new-password"
              v-model="passwordForm.confirmPassword"
              type="password"
              minlength="8"
              required
              autocomplete="new-password"
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
              placeholder="Repeat your new password"
            >
          </div>

          <div class="flex items-center gap-3">
            <button
              type="submit"
              :disabled="passwordSaving"
              class="bg-green-600 text-white px-6 py-2.5 rounded-full font-medium hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              {{ passwordSaving ? 'Updating...' : 'Update password' }}
            </button>
            <span v-if="passwordSaved" class="text-sm text-green-600">Password updated!</span>
          </div>
        </form>
      </div>

      <!-- Sign out -->
      <div class="border-t border-gray-200 pt-6">
        <button
          class="text-sm text-red-600 hover:text-red-700 font-medium"
          @click="handleLogout"
        >
          Sign out
        </button>
      </div>

      <!-- Delete account -->
      <div class="border-t border-gray-200 pt-6 mt-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-1">
          Delete my account
        </h2>
        <p class="text-sm text-gray-600 mb-4">
          This permanently deletes your profile, points, likes, memberships and uploaded photos. Trees you've
          logged stay in the community totals, without your name, photos or notes. This can't be undone.
        </p>
        <button
          v-if="!deleteOpen"
          type="button"
          class="text-sm border border-red-300 text-red-600 px-4 py-2 rounded-full font-medium hover:bg-red-50"
          @click="deleteOpen = true"
        >
          Delete my account…
        </button>
        <form v-else class="space-y-3 max-w-md" @submit.prevent="handleDeleteAccount">
          <label for="delete-confirm" class="block text-sm text-gray-700">
            Type <strong>DELETE</strong> to confirm
          </label>
          <input
            id="delete-confirm"
            v-model="deleteConfirm"
            type="text"
            autocomplete="off"
            class="w-full px-4 py-2.5 border border-red-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
          >
          <p v-if="deleteError" class="text-sm text-red-600">
            {{ deleteError }}
          </p>
          <div class="flex gap-3">
            <button
              type="submit"
              :disabled="deleteConfirm !== 'DELETE' || deleting"
              class="bg-red-600 text-white px-5 py-2.5 rounded-full text-sm font-medium hover:bg-red-700 disabled:opacity-50"
            >
              {{ deleting ? 'Deleting…' : 'Delete my account forever' }}
            </button>
            <button type="button" class="text-sm text-gray-600" @click="deleteOpen = false; deleteConfirm = ''">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
