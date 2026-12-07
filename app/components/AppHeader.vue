<script setup lang="ts">
const user = useSupabaseUser()
const supabase = useSupabaseClient()
const { isAdmin } = useUserRole()
const mobileMenuOpen = ref(false)

// The site menu, defined here and nowhere else: a page appears in it only
// when it's added to this list. Pages built in the CMS keep their own web
// address but are never added to the menu automatically.
const navItems = [
  { to: '/', label: 'Home' },
  { to: '/climate-change', label: 'Climate change & trees' },
  { to: '/what-can-i-do', label: 'What can I do?' },
  { to: '/who-we-are', label: 'Who we are' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
]

async function handleLogout() {
  await supabase.auth.signOut()
  navigateTo('/')
}
</script>

<template>
  <header class="bg-white border-b border-gray-100">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-20">
        <!-- Logo -->
        <NuxtLink to="/" class="flex items-center gap-2.5">
          <img src="/images/logo-icon.png" alt="tree troupe logo" class="h-10 w-auto">
          <span class="text-lg font-medium text-gray-800 tracking-wide">tree troupe</span>
        </NuxtLink>

        <!-- Desktop Navigation -->
        <nav class="hidden lg:flex items-center gap-6">
          <NuxtLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="text-sm text-gray-600 hover:text-gray-900 transition-colors"
          >
            {{ item.label }}
          </NuxtLink>
        </nav>

        <!-- Auth Actions -->
        <div class="hidden lg:flex items-center gap-4">
          <template v-if="user">
            <NuxtLink v-if="isAdmin" to="/cms" class="text-sm text-gray-600 hover:text-gray-900">
              CMS
            </NuxtLink>
            <button class="text-sm text-gray-600 hover:text-gray-900" @click="handleLogout">
              Logout
            </button>
          </template>
          <template v-else>
            <NuxtLink to="/login" class="text-sm text-gray-600 hover:text-gray-900">
              Login
            </NuxtLink>
          </template>
          <NuxtLink
            :to="user ? '/dashboard' : '/register'"
            class="bg-green-600 text-white px-5 py-2.5 rounded-full text-sm font-medium hover:bg-green-700 transition-colors"
          >
            {{ user ? 'My tree troupe' : 'Join for free' }}
          </NuxtLink>
        </div>

        <!-- Mobile menu button -->
        <button
          class="lg:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
          @click="mobileMenuOpen = !mobileMenuOpen"
        >
          <svg v-if="!mobileMenuOpen" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          <svg v-else class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Mobile menu -->
      <div v-if="mobileMenuOpen" class="lg:hidden pb-4 border-t border-gray-100">
        <nav class="flex flex-col gap-1 pt-3">
          <NuxtLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="px-3 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg"
            @click="mobileMenuOpen = false"
          >
            {{ item.label }}
          </NuxtLink>
          <div class="border-t border-gray-100 mt-2 pt-2">
            <template v-if="user">
              <button class="w-full text-left px-3 py-2 text-sm text-gray-600" @click="handleLogout(); mobileMenuOpen = false">
                Logout
              </button>
            </template>
            <template v-else>
              <NuxtLink to="/login" class="block px-3 py-2 text-sm text-gray-600" @click="mobileMenuOpen = false">
                Login
              </NuxtLink>
            </template>
            <NuxtLink
              :to="user ? '/dashboard' : '/register'"
              class="block mx-3 mt-2 text-center bg-green-600 text-white px-5 py-2.5 rounded-full text-sm font-medium"
              @click="mobileMenuOpen = false"
            >
              {{ user ? 'My tree troupe' : 'Join for free' }}
            </NuxtLink>
          </div>
        </nav>
      </div>
    </div>
  </header>
</template>
