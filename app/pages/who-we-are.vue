<script setup lang="ts">
definePageMeta({ layout: 'default' })

useHead({ title: 'Who we are' })
useSeoMeta({ description: 'Meet the tree troupe team, based in The Hague, and why we started a community for tree planters.' })
</script>

<template>
  <div>
    <section class="relative h-[400px] overflow-hidden">
      <ImageSlot
        src="/images/who-we-are-hero-sunset.webp"
        alt="Silhouette of a tree against a vivid purple and orange sunset"
        class="absolute inset-0 w-full h-full object-cover"
      />
      <div class="absolute inset-0 bg-green-950 opacity-50" />
      <div class="relative z-10 flex items-center justify-center h-full px-6">
        <h1 class="text-4xl md:text-5xl text-white text-center font-bold">
          Who we are
        </h1>
      </div>
    </section>

    <section class="py-16 px-4">
      <div class="max-w-3xl mx-auto">
        <p class="text-xl text-gray-600 leading-relaxed mb-10">
          We started tree troupe from a simple idea: that planting trees together is one of the most powerful things a community can do for the planet — and for each other.
        </p>

        <div class="grid md:grid-cols-2 gap-10 items-center mb-12">
          <div>
            <h2 class="text-2xl font-bold text-gray-900 mb-4">
              Our story
            </h2>
            <p class="text-gray-600 leading-relaxed mb-4">
              We started as a small group of neighbours who wanted to do something tangible about climate change. We quickly realised that the act of planting trees together created something beyond environmental impact — it built real community connections.
            </p>
            <p class="text-gray-600 leading-relaxed">
              Today, tree troupe is a growing platform that helps communities around the world coordinate tree planting, track their impact, and celebrate their collective progress.
            </p>
          </div>
          <ImageSlot
            src="/images/who-we-are-story-seedling.webp"
            alt="Cupped hands holding soil with a small seedling"
            class="rounded-lg w-full h-80 object-cover"
          />
        </div>

        <h2 class="text-2xl font-bold text-gray-900 text-center mb-10">
          Our team
        </h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <div class="text-center">
            <ImageSlot src="/images/team-jessica-howley.webp" alt="Jessica Howley" class="w-32 h-32 rounded-full mx-auto mb-4 object-cover bg-gray-100" />
            <h3 class="font-semibold text-gray-900">
              Jessica Howley
            </h3>
            <p class="text-sm text-gray-500">
              Founder, Climate enthusiast, Rhodes Scholar, former UN staffer, international lawyer
            </p>
          </div>
          <div class="text-center">
            <ImageSlot alt="Charlotte Howley" src="/images/team-charlotte-howley.webp" class="w-32 h-32 rounded-full mx-auto mb-4 object-cover bg-gray-100" />
            <h3 class="font-semibold text-gray-900">
              Charlotte Howley
            </h3>
            <p class="text-sm text-gray-500">
              Media specialist
            </p>
          </div>
          <div class="text-center">
            <ImageSlot src="/images/team-paul-bollerman.webp" alt="Paul Bollerman" class="w-32 h-32 rounded-full mx-auto mb-4 object-cover bg-gray-100" />
            <h3 class="font-semibold text-gray-900">
              Paul Bollerman
            </h3>
            <p class="text-sm text-gray-500">
              Software expert
            </p>
          </div>
        </div>

        <h2 class="text-2xl font-bold text-gray-900 text-center mb-10">
          Our values
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="bg-green-50 rounded-xl p-6">
            <h3 class="font-semibold text-gray-900 mb-2">
              Community first
            </h3>
            <p class="text-gray-600 text-sm">
              Real change happens when people come together. We build tools that strengthen local communities.
            </p>
          </div>
          <div class="bg-green-50 rounded-xl p-6">
            <h3 class="font-semibold text-gray-900 mb-2">
              Transparency
            </h3>
            <p class="text-gray-600 text-sm">
              Every tree is tracked, every impact is measured. We believe in open, honest data.
            </p>
          </div>
          <div class="bg-green-50 rounded-xl p-6">
            <h3 class="font-semibold text-gray-900 mb-2">
              Accessibility
            </h3>
            <p class="text-gray-600 text-sm">
              Anyone can plant a tree. We make it easy to get started regardless of experience.
            </p>
          </div>
          <div class="bg-green-50 rounded-xl p-6">
            <h3 class="font-semibold text-gray-900 mb-2">
              Long-term thinking
            </h3>
            <p class="text-gray-600 text-sm">
              Trees grow for decades. We're building something that lasts, not a quick fix.
            </p>
          </div>
        </div>
      </div>
    </section>

    <section class="relative py-20 px-4 overflow-hidden">
      <ImageSlot
        src="/images/home-cta-forest-path.webp"
        alt="Dirt path leading through a sunlit pine forest"
        class="absolute inset-0 w-full h-full object-cover"
      />
      <div class="absolute inset-0 bg-green-950 opacity-75" />
      <div class="relative z-10 max-w-3xl mx-auto text-center">
        <h2 class="text-3xl font-bold text-white mb-6">
          Ready to make a difference?
        </h2>
        <p class="text-green-100 text-lg mb-8">
          Join tree troupe and start planting trees with your local community today.
        </p>
        <div class="flex flex-col sm:flex-row gap-4 justify-center">
          <NuxtLink to="/register" class="bg-white text-green-700 px-8 py-3 rounded-full font-medium hover:bg-green-50 transition-colors">
            Get started
          </NuxtLink>
          <NuxtLink to="/what-can-i-do" class="border-2 border-white text-white px-8 py-3 rounded-full font-medium hover:bg-green-700 transition-colors">
            Learn more
          </NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>
