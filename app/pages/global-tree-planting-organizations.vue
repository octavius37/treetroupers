<script setup lang="ts">
definePageMeta({ layout: 'default' })

useHead({ title: 'Global tree planting organizations' })
useSeoMeta({ description: 'Trusted organisations planting trees around the world that you can support.' })
</script>

<template>
  <div>
    <section class="relative py-16 px-4 overflow-hidden">
      <ImageSlot
        src="/images/global-orgs-hero-bathtub.webp"
        alt="Vintage bathtub repurposed as a planter, overflowing with tulips and daffodils"
        class="absolute inset-0 w-full h-full object-cover"
      />
      <div class="absolute inset-0 bg-gray-900 opacity-45" />
      <div class="relative z-10 max-w-4xl mx-auto">
        <h1 class="text-4xl md:text-5xl font-bold text-white mb-6">
          Global tree planting organizations
        </h1>
        <p class="text-green-50 leading-relaxed max-w-3xl">
          There are a large number of organizations engaged in reforestation and conservation globally. We've done our research and these are some of our favourites, which we consider give the most bang for buck in terms of climate impacts.
        </p>
      </div>
    </section>

    <section class="py-16 px-4 bg-white">
      <div class="max-w-5xl mx-auto">
        <p class="text-gray-600 leading-relaxed mb-12 max-w-3xl">
          For those with limited space or time, a number of well-established nonprofits make it easy to fund global reforestation at scale. Here is our review of some of the best.
        </p>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div
            v-for="(org, i) in PLANTING_ORGANISATIONS"
            :key="org.name"
            class="border border-gray-200 rounded-2xl p-6"
            :class="{ 'md:col-span-2': i === PLANTING_ORGANISATIONS.length - 1 && PLANTING_ORGANISATIONS.length % 2 === 1 }"
          >
            <OrgWordmark v-bind="org.mark" />
            <h3 class="text-xl font-semibold text-gray-900 mb-2">
              {{ org.name }}
            </h3>
            <p class="text-gray-600 leading-relaxed mb-4">
              {{ org.description }}
            </p>
            <a :href="org.href" target="_blank" rel="noopener noreferrer" class="text-green-600 font-medium text-sm hover:text-green-700">Visit website →</a>
          </div>
        </div>
        <p class="text-gray-500 text-sm italic text-center mt-12">
          The tree troupe platform provides our analysis of the best bang for your buck in tree-planting efforts globally.
        </p>
      </div>
    </section>

    <section class="py-16 px-4 bg-green-600 text-center">
      <h2 class="text-2xl md:text-3xl font-bold text-white mb-6">
        Ready to track your own tree planting?
      </h2>
      <NuxtLink to="/register" class="inline-block bg-white text-green-700 px-8 py-3 rounded-full font-semibold hover:bg-green-50 transition-colors">
        Join tree troupe
      </NuxtLink>
    </section>
  </div>
</template>
