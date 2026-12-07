<script setup lang="ts">
definePageMeta({ layout: 'default' })
useHead({ title: 'Sign in' })
useSeoMeta({ description: 'Sign in to your tree troupe account.' })

const supabase = useSupabaseClient()
const user = useSupabaseUser()

const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)
// Set when sign-in fails because the email address isn't confirmed yet.
const unconfirmed = ref(false)
const resent = ref(false)

watch(user, (val) => {
  if (val) {
    // Back to an invite link opened before signing in, if there was one.
    const invite = import.meta.client ? takePendingInvite() : null
    navigateTo(invite ? `/join/${invite}` : '/dashboard')
  }
}, { immediate: true })

async function handleLogin() {
  error.value = ''
  unconfirmed.value = false
  resent.value = false
  loading.value = true
  const { error: err } = await supabase.auth.signInWithPassword({
    email: email.value,
    password: password.value,
  })
  if (err?.code === 'email_not_confirmed') {
    unconfirmed.value = true
    error.value = 'Please confirm your email address first, using the link we sent when you signed up.'
  }
  else if (err) {
    error.value = err.message
  }
  loading.value = false
}

async function resendConfirmation() {
  loading.value = true
  const { error: err } = await supabase.auth.resend({
    type: 'signup',
    email: email.value,
    options: { emailRedirectTo: `${window.location.origin}/login` },
  })
  if (err) { error.value = err.message }
  else { resent.value = true }
  loading.value = false
}
</script>

<template>
  <div class="min-h-[calc(100vh-5rem)] flex items-center justify-center px-4 py-12">
    <div class="w-full max-w-md">
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-gray-900">
          Welcome back
        </h1>
        <p class="text-gray-600 mt-2">
          Sign in to your tree troupe account
        </p>
      </div>

      <form class="space-y-5" @submit.prevent="handleLogin">
        <div v-if="error" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {{ error }}
          <p v-if="resent" class="mt-2 text-green-700">
            We've sent a new confirmation link to {{ email }}.
          </p>
          <button v-else-if="unconfirmed" type="button" class="mt-2 font-medium underline" :disabled="loading" @click="resendConfirmation">
            Send the link again
          </button>
        </div>

        <div>
          <label for="login-email" class="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input
            id="login-email"
            v-model="email"
            type="email"
            required
            autocomplete="email"
            class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
            placeholder="you@example.com"
          >
        </div>

        <div>
          <div class="flex items-center justify-between mb-1">
            <label for="login-password" class="block text-sm font-medium text-gray-700">Password</label>
            <NuxtLink to="/forgot-password" class="text-sm text-green-600 hover:text-green-700">
              Forgot password?
            </NuxtLink>
          </div>
          <input
            id="login-password"
            v-model="password"
            type="password"
            required
            autocomplete="current-password"
            class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
            placeholder="••••••••"
          >
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-green-600 text-white py-3 rounded-full font-medium hover:bg-green-700 transition-colors disabled:opacity-50"
        >
          {{ loading ? 'Signing in...' : 'Sign in' }}
        </button>
      </form>

      <p class="text-center text-sm text-gray-600 mt-6">
        Don't have an account?
        <NuxtLink to="/register" class="text-green-600 hover:text-green-700 font-medium">
          Sign up
        </NuxtLink>
      </p>
    </div>
  </div>
</template>
