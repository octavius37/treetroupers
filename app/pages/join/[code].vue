<script setup lang="ts">
definePageMeta({ layout: 'default' })
useHead({ title: 'Join a community' })
useSeoMeta({ robots: 'noindex' })

const route = useRoute()
const user = useSupabaseUser()
const code = computed(() => String(route.params.code ?? ''))

const joining = ref(false)
const error = ref('')

async function join() {
  joining.value = true
  error.value = ''
  try {
    const result = await $fetch<{ communityId: string }>('/api/dashboard/join', { method: 'POST', body: { code: code.value } })
    await navigateTo({ path: '/dashboard/feed', query: { community: result.communityId } })
  }
  catch (e: any) {
    error.value = e.data?.message || 'Something went wrong. Please try the link again.'
    joining.value = false
  }
}

// Signed in: join straight away. Signed out: remember the link for after
// signing in or up.
onMounted(() => {
  if (user.value) { join() }
  else { rememberInvite(code.value) }
})
</script>

<template>
  <section class="py-20 px-4">
    <div class="max-w-md mx-auto text-center">
      <div class="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6 text-3xl" aria-hidden="true">
        🌳
      </div>
      <h1 class="text-3xl font-bold text-gray-900 mb-3">
        You're invited to a tree troupe
      </h1>

      <div v-if="error" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm" role="alert">
        {{ error }}
      </div>
      <p v-else-if="user" class="text-gray-600">
        {{ joining ? 'Joining…' : 'One moment…' }}
      </p>
      <template v-else>
        <p class="text-gray-600 mb-8">
          This is a private community: only people with the invite link can join. Sign in or create a free account, and you'll be added to it.
        </p>
        <div class="flex flex-col sm:flex-row gap-3 justify-center">
          <NuxtLink to="/register" class="bg-green-600 text-white px-6 py-3 rounded-full font-medium hover:bg-green-700 transition-colors">
            Join for free
          </NuxtLink>
          <NuxtLink to="/login" class="border border-gray-300 text-gray-700 px-6 py-3 rounded-full font-medium hover:bg-gray-50 transition-colors">
            Sign in
          </NuxtLink>
        </div>
      </template>
    </div>
  </section>
</template>
