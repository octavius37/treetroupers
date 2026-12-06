<script setup lang="ts">
definePageMeta({ layout: 'default' })
useHead({ title: 'Join tree troupe' })
useSeoMeta({ description: 'Create your free tree troupe account and start logging the trees you plant.' })

const supabase = useSupabaseClient()
const user = useSupabaseUser()

const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const displayName = ref('')
const error = ref('')
const loading = ref(false)
const success = ref(false)
const agreed = ref(false)

watch(user, (val) => {
  if (val) {
    // Back to an invite link opened before signing in, if there was one.
    const invite = import.meta.client ? takePendingInvite() : null
    navigateTo(invite ? `/join/${invite}` : '/dashboard')
  }
}, { immediate: true })

async function handleRegister() {
  error.value = ''

  if (password.value !== confirmPassword.value) {
    error.value = 'Passwords do not match'
    return
  }

  if (password.value.length < 8) {
    error.value = 'Your password needs at least 8 characters'
    return
  }

  loading.value = true
  const { error: err } = await supabase.auth.signUp({
    email: email.value,
    password: password.value,
    options: {
      // Where the confirmation link lands. /login, not /dashboard: the auth
      // middleware would bounce a not-yet-signed-in visitor to /login and drop
      // the link's code, while /login lets supabase-js sign them in, after
      // which it forwards to /dashboard. Must match the Redirect URLs in
      // Supabase (https://<domain>/**), or Supabase uses the Site URL instead.
      emailRedirectTo: `${window.location.origin}/login`,
      data: {
        display_name: displayName.value,
      },
    },
  })

  if (err) {
    error.value = err.message
  }
  else {
    success.value = true
  }
  loading.value = false
}
</script>

<template>
  <div class="min-h-[calc(100vh-5rem)] grid md:grid-cols-2">
    <div class="flex items-center justify-center px-4 py-12">
      <div class="w-full max-w-md">
        <div class="text-center mb-8">
          <h1 class="text-3xl font-bold text-gray-900">
            Join tree troupe
          </h1>
          <p class="text-gray-600 mt-2">
            Create your account and start planting
          </p>
        </div>

        <div v-if="success" class="bg-green-50 border border-green-200 rounded-xl p-8 text-center">
          <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 class="text-xl font-semibold text-gray-900 mb-2">
            Check your email
          </h3>
          <p class="text-gray-600">
            We've sent you a confirmation link. Please check your inbox to activate your account.
          </p>
        </div>

        <form v-else class="space-y-5" @submit.prevent="handleRegister">
          <div v-if="error" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {{ error }}
          </div>

          <div>
            <label for="reg-name" class="block text-sm font-medium text-gray-700 mb-1">Display name</label>
            <input
              id="reg-name"
              v-model="displayName"
              type="text"
              maxlength="50"
              required
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
              placeholder="Your name"
            >
          </div>

          <div>
            <label for="reg-email" class="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              id="reg-email"
              v-model="email"
              type="email"
              required
              autocomplete="email"
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
              placeholder="you@example.com"
            >
          </div>

          <div>
            <label for="reg-password" class="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              id="reg-password"
              v-model="password"
              type="password"
              minlength="8"
              required
              autocomplete="new-password"
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
              placeholder="At least 8 characters"
            >
          </div>

          <div>
            <label for="reg-confirm" class="block text-sm font-medium text-gray-700 mb-1">Confirm password</label>
            <input
              id="reg-confirm"
              v-model="confirmPassword"
              type="password"
              minlength="8"
              required
              autocomplete="new-password"
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
              placeholder="Repeat your password"
            >
          </div>

          <label class="flex items-start gap-3 text-sm text-gray-600">
            <input v-model="agreed" type="checkbox" required class="mt-0.5 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500">
            <span>
              I'm 16 or older and agree to the
              <NuxtLink to="/terms" target="_blank" class="text-green-600 hover:text-green-700 underline">terms of use</NuxtLink>
              and
              <NuxtLink to="/privacy" target="_blank" class="text-green-600 hover:text-green-700 underline">privacy policy</NuxtLink>.
            </span>
          </label>

          <button
            type="submit"
            :disabled="loading || !agreed"
            class="w-full bg-green-600 text-white py-3 rounded-full font-medium hover:bg-green-700 transition-colors disabled:opacity-50"
          >
            {{ loading ? 'Creating account...' : 'Create account' }}
          </button>
        </form>

        <p class="text-center text-sm text-gray-600 mt-6">
          Already have an account?
          <NuxtLink to="/login" class="text-green-600 hover:text-green-700 font-medium">
            Sign in
          </NuxtLink>
        </p>
      </div>
    </div>

    <div class="hidden md:block relative">
      <ImageSlot
        src="/images/register-hero-lake.webp"
        alt="Turquoise alpine lake framed by jagged peaks and pink wildflowers"
        class="absolute inset-0 w-full h-full object-cover"
      />
    </div>
  </div>
</template>
