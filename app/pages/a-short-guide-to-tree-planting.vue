<script setup lang="ts">
definePageMeta({ layout: 'default' })

useHead({ title: 'A short guide to tree planting' })
useSeoMeta({ description: 'Step-by-step guide to planting a tree that thrives: where, what, when and how.' })

// Ordered steps, so the content lives as data rather than repeated markup.
const steps = [
  {
    title: 'Choose the right spot',
    body: 'Look for somewhere with enough room for the tree when it is fully grown — above and below ground. Keep well clear of buildings, walls, drains and overhead cables, and check how much sun the spot gets through the day.',
  },
  {
    title: 'Pick a suitable tree',
    body: 'Native species usually do best and support the most local wildlife; your community\'s page on tree troupe lists the ones native to your area. Match the tree to your space, soil and light: a small garden suits a compact tree such as a rowan, crab apple or hawthorn rather than an oak.',
  },
  {
    title: 'Plant at the right time',
    body: 'In cool and temperate climates the best time is while the tree is dormant: roughly November to March in the northern hemisphere and May to August in the southern. In warm climates, plant at the start of the rainy season. Avoid planting when the ground is frozen or waterlogged.',
  },
  {
    title: 'Dig a wide, shallow hole',
    body: 'Make the hole about three times as wide as the root ball but no deeper. Loosen the soil around the sides so roots can spread out easily.',
  },
  {
    title: 'Set the tree at the right depth',
    body: 'Place the tree so the point where the trunk flares out at the base sits level with the surrounding soil. Planting too deep is one of the most common reasons young trees fail.',
  },
  {
    title: 'Backfill, water and mulch',
    body: 'Refill the hole with the soil you removed, firming it gently to remove air pockets. Water thoroughly, then spread a ring of mulch around the base, keeping it a few centimetres away from the trunk.',
  },
  {
    title: 'Look after it',
    body: 'Water regularly during dry spells for the first two to three years. Keep the area around the base free of grass and weeds, and only stake the tree if it is somewhere exposed — loosen or remove the tie after a year or two.',
  },
]

// Guides that apply wherever you plant. Local schemes and native tree lists
// are on each community's page instead.
const furtherReading = [
  { label: 'How to plant trees', source: 'Woodland Trust', href: 'https://www.woodlandtrust.org.uk/plant-trees/advice/how-to-plant/' },
  { label: 'Where to plant trees', source: 'Woodland Trust', href: 'https://www.woodlandtrust.org.uk/plant-trees/advice/where/' },
  { label: 'How to plant bare-root trees', source: 'Arbor Day Foundation', href: 'https://www.arborday.org/planting-your-tree/how-plant-bare-root-trees' },
]
</script>

<template>
  <div>
    <section class="relative py-16 px-4 overflow-hidden">
      <ImageSlot
        src="/images/wcid-plant-own-garden.webp"
        alt="Cupped hands holding soil with a small seedling"
        class="absolute inset-0 w-full h-full object-cover"
      />
      <div class="absolute inset-0 bg-gray-900 opacity-45" />
      <div class="relative z-10 max-w-4xl mx-auto">
        <h1 class="text-4xl md:text-5xl font-bold text-white mb-6">
          A short guide to tree planting
        </h1>
        <p class="text-green-50 leading-relaxed max-w-3xl">
          Planting a tree in your own garden is one of the simplest things you can do for the planet. It takes an afternoon, costs very little, and a well-planted tree can thrive for generations. Here's how to get started.
        </p>
      </div>
    </section>

    <section class="py-16 px-4 bg-white">
      <div class="max-w-3xl mx-auto">
        <ol class="space-y-8">
          <li v-for="(step, i) in steps" :key="step.title" class="flex gap-5">
            <span class="flex-shrink-0 w-10 h-10 rounded-full bg-green-600 text-white font-bold flex items-center justify-center">
              {{ i + 1 }}
            </span>
            <div>
              <h2 class="text-xl font-semibold text-gray-900 mb-2">
                {{ step.title }}
              </h2>
              <p class="text-gray-600 leading-relaxed">
                {{ step.body }}
              </p>
            </div>
          </li>
        </ol>
      </div>
    </section>

    <section class="py-16 px-4 bg-gray-50">
      <div class="max-w-3xl mx-auto">
        <h2 class="text-2xl font-bold text-gray-900 mb-2">
          Further reading
        </h2>
        <p class="text-gray-600 mb-8">
          More detailed guides, if you'd like to go further. Questions about logging trees are answered in our
          <NuxtLink to="/faq" class="text-green-700 underline">
            FAQ
          </NuxtLink>.
        </p>
        <ul class="space-y-4">
          <li v-for="link in furtherReading" :key="link.href">
            <a :href="link.href" target="_blank" rel="noopener noreferrer" class="text-green-700 hover:text-green-800 font-medium">
              {{ link.label }} ↗
            </a>
            <span class="block text-xs text-gray-500">{{ link.source }}</span>
          </li>
        </ul>
        <p class="text-gray-600 mt-8">
          Which trees are native where you live, and local schemes for free trees, are listed on your community's page once you've joined.
        </p>
      </div>
    </section>

    <section class="py-16 px-4 bg-green-600 text-center">
      <h2 class="text-2xl md:text-3xl font-bold text-white mb-6">
        Planted a tree? Log it and track your progress.
      </h2>
      <NuxtLink to="/register" class="inline-block bg-white text-green-700 px-8 py-3 rounded-full font-semibold hover:bg-green-50 transition-colors">
        Join tree troupe
      </NuxtLink>
    </section>
  </div>
</template>
