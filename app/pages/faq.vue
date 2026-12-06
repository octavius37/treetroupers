<script setup lang="ts">
definePageMeta({ layout: 'default' })

useHead({ title: 'Frequently asked questions' })
useSeoMeta({ description: 'How logging trees works, how we check them, where to plant without a garden, native trees, points and privacy.' })

interface Link { label: string, to?: string, href?: string }
interface Question { id: string, q: string, a: string[], links?: Link[] }
interface Section { title: string, questions: Question[] }

const sections: Section[] = [
  {
    title: 'How it works',
    questions: [
      {
        id: 'what-is-it',
        q: 'What is tree troupe?',
        a: [
          'A free community site for people who plant trees. You log the trees you plant, donate or earn through everyday apps, an admin checks each log, and you collect points and badges and climb your community\'s leaderboard.',
          'The point is to make tree planting visible and social: to see what your neighbours are planting, and to plant more together.',
        ],
      },
      {
        id: 'communities',
        q: 'What is a community?',
        a: [
          'Your local troupe: a neighbourhood, a city or a whole country. Trees you log for a community count towards its totals and appear in its feed, alongside its news and events.',
          'Communities sit inside each other. Lombok is part of Utrecht, which is part of the Netherlands, so a tree logged in Lombok counts for all three. You can join as many as you like, and if yours doesn\'t exist yet you can ask for it.',
        ],
        links: [{ label: 'Find or join a community', to: '/dashboard/communities' }],
      },
      {
        id: 'cost',
        q: 'Does it cost anything?',
        a: ['No. Joining is free, and we don\'t take donations or payments. When you donate a tree, you donate directly to a tree-planting organisation and log it here.'],
        links: [{ label: 'Organisations we recommend', to: '/global-tree-planting-organizations' }],
      },
    ],
  },
  {
    title: 'Logging trees',
    questions: [
      {
        id: 'how-recent',
        q: 'How recent does a tree have to be?',
        a: [`Trees planted, donated or earned in the last ${LOG_WINDOW_MONTHS} months. That keeps the logs checkable and the leaderboards fair, so older trees can't be logged.`],
      },
      {
        id: 'kinds',
        q: 'What\'s the difference between planting, donating and earning?',
        a: [
          'Planted: you put the tree in the ground yourself. It goes on the map and earns the most points.',
          'Donated: you paid a tree-planting organisation to plant trees for you.',
          'Earned: an app or service planted trees because you used it, for example Ecosia when you search.',
        ],
        links: [{ label: 'Apps that plant trees', to: '/planting-trees-doing-everyday-tasks' }],
      },
      {
        id: 'children',
        q: 'Can I log trees my child or class planted?',
        a: ['Members must be 16 or older, so children can\'t have their own accounts. A parent or teacher can log trees they planted together with a child or class, from their own account.'],
      },
      {
        id: 'notes',
        q: 'What are the notes for?',
        a: ['Anything you\'d like to remember or tell the reviewer: who helped, exactly where the tree is, or why the photo looks the way it does. Notes are optional.'],
      },
      {
        id: 'earned-totals',
        q: 'Do I have to log every earned tree separately?',
        a: [
          'No. Log a running total about once a month: how many trees the app says you\'ve earned since your last log, with a screenshot of its counter. If you\'ve logged earned trees before, we\'ll email you a reminder at the start of each month. You can switch that off on your profile.',
        ],
      },
      {
        id: 'ecosia',
        q: 'Can you connect to Ecosia automatically?',
        a: ['Not at the moment. As far as we know, Ecosia and similar apps don\'t offer a way for other sites to read one person\'s tree count, so a screenshot of the app\'s counter is the proof. If that changes, we\'ll look at it again.'],
      },
    ],
  },
  {
    title: 'Proof and fairness',
    questions: [
      {
        id: 'proof',
        q: 'How do you know I planted it?',
        a: [
          'Every log needs a photo, and an admin checks it before any points are paid. For a planted tree, that\'s a photo of you planting it, or of the new tree with today\'s date written on a piece of paper next to it. For a donation, the receipt or confirmation (cover anything you\'d rather not share). For earned trees, a screenshot of the app\'s counter.',
          'You also confirm that you did it yourself before you can send a log.',
        ],
      },
      {
        id: 'trust',
        q: 'Isn\'t a photo easy to fake?',
        a: ['It\'s a check, not a guarantee, and the site partly runs on trust. Admins can reject a log, and can delete one later, which takes its points back. In the end the leaderboard matters far less than the trees: logging trees that don\'t exist only fools yourself.'],
      },
      {
        id: 'photos',
        q: 'Who sees my photos?',
        a: ['Photos of approved planted trees can be seen by other members. Proof of donations and earned trees, which are often receipts or screenshots, is only seen by you and the admins.'],
        links: [{ label: 'Privacy policy', to: '/privacy' }],
      },
    ],
  },
  {
    title: 'Where and what to plant',
    questions: [
      {
        id: 'no-garden',
        q: 'Where can I plant if I don\'t have a garden?',
        a: [
          'Ask friends, family or neighbours with a garden, or a school, allotment or community garden. Many gemeenten let residents adopt the small bed around a street tree (a boomspiegel) or make a façade garden (geveltuin). In some neighbourhoods a group plants a Tiny Forest together with IVN.',
          'You can also join a planting day, or suggest a good spot on the map so others can plant there.',
          'Please don\'t plant on public land without asking the gemeente first: a tree in the wrong place may be removed.',
        ],
        links: [
          { label: 'Suggest a planting spot', to: '/dashboard/suggest' },
          { label: 'IVN Tiny Forest (Dutch)', href: 'https://www.ivn.nl/aanbod/tiny-forest/onderwijs-en-opvang/' },
        ],
      },
      {
        id: 'gemeente',
        q: 'Do I need permission from the gemeente?',
        a: [
          'In your own garden you don\'t need permission to plant a tree. Dutch law does say trees must stand at least 2 metres from your neighbour\'s boundary (hedges and shrubs half a metre), unless your neighbour agrees or local rules allow less. Felling a tree later may need a permit, so think about how big it will grow.',
          'On public land, always ask first. In Utrecht you can adopt an empty tree bed without permission, but you need to register it. In The Hague there are rules for tree beds and façade gardens, so check the gemeente\'s page before you start.',
        ],
        links: [
          { label: 'Utrecht: adopt a tree bed (Dutch)', href: 'https://www.utrecht.nl/wonen-en-leven/parken-en-groen/zelf-openbaar-groen-onderhouden/boomspiegel-en-plantenbak' },
          { label: 'The Hague: façade and tree gardens (Dutch)', href: 'https://www.denhaag.nl/nl/natuur-en-milieu/groen-en-bomen/gevel-en-boomtuintjes/' },
        ],
      },
      {
        id: 'native-trees',
        q: 'What are native trees, and why do they matter?',
        a: [
          'Native trees are the ones that grew here naturally, rather than being brought in from elsewhere. Local insects, birds and fungi evolved alongside them, so a native oak supports hundreds of kinds of insects, while many imported trees support only a few.',
          'Which trees are native depends on where you are: the dunes around The Hague suit different trees from Utrecht\'s river clay. Your community\'s page lists the native trees for your area, and the planting form shows them first. Three approved native trees earn you the Native Planter badge.',
          'When you buy one, ask the nursery for native stock grown from local seed ("autochtoon plantmateriaal").',
        ],
      },
      {
        id: 'free-trees',
        q: 'Where can I get a tree?',
        a: [
          'Some gemeenten give trees away. In The Hague, the gemeente and Duurzaam Den Haag run "Bomen voor Den Haag": one free tree per household for a private garden, with applications usually in late spring and early summer and trees delivered in the autumn. Your community\'s page lists local schemes we know about.',
          'Otherwise, a garden centre or tree nursery. Bare-root trees, sold in winter, are the cheapest.',
        ],
        links: [{ label: 'Bomen voor Den Haag (Dutch)', href: 'https://www.bomenvoordenhaag.nl' }],
      },
      {
        id: 'when',
        q: 'When should I plant?',
        a: ['Between November and March, while trees are dormant, and not when the ground is frozen or waterlogged.'],
        links: [{ label: 'A short guide to tree planting', to: '/a-short-guide-to-tree-planting' }],
      },
    ],
  },
  {
    title: 'Points and rewards',
    questions: [
      {
        id: 'points',
        q: 'How do points work?',
        a: [
          'Points are paid when an admin approves a log: 20 for a planted tree (plus 50 for your first), 5 for each donated tree and 2 for each earned tree. You also get points for joining a community, suggesting planting spots, and logging trees four weeks in a row.',
          'Points are never spent. Rewards unlock when you reach their points, so claiming one doesn\'t move you down the leaderboard.',
        ],
        links: [{ label: 'Rewards and badges', to: '/dashboard/rewards' }],
      },
    ],
  },
  {
    title: 'Privacy',
    questions: [
      {
        id: 'privacy',
        q: 'What can other members see about me?',
        a: ['Your name, photo, bio, points, approved trees and communities. Never your email address. On the public map, trees are shown without names and only to within about 100 metres.'],
        links: [{ label: 'Privacy policy', to: '/privacy' }],
      },
    ],
  },
]

// A link to /faq#native-trees opens that question.
const route = useRoute()
function openFromHash() {
  const id = route.hash.slice(1)
  const el = id ? document.getElementById(id) : null
  if (el instanceof HTMLDetailsElement) {
    el.open = true
    el.scrollIntoView()
  }
}
onMounted(openFromHash)
watch(() => route.hash, openFromHash)
</script>

<template>
  <div>
    <section class="py-16 px-4 bg-green-50">
      <div class="max-w-3xl mx-auto">
        <h1 class="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
          Frequently asked questions
        </h1>
        <p class="text-gray-600 leading-relaxed">
          How logging trees works, how we check them, and where and what to plant. Can't find your question?
          <NuxtLink to="/contact" class="text-green-700 underline">
            Ask us
          </NuxtLink>.
        </p>
      </div>
    </section>

    <section class="py-12 px-4 bg-white">
      <div class="max-w-3xl mx-auto space-y-12">
        <div v-for="section in sections" :key="section.title">
          <h2 class="text-2xl font-bold text-gray-900 mb-4">
            {{ section.title }}
          </h2>
          <div class="divide-y divide-gray-200 border-y border-gray-200">
            <details v-for="item in section.questions" :id="item.id" :key="item.id" class="group py-4 scroll-mt-24">
              <summary class="flex items-start justify-between gap-4 cursor-pointer list-none font-medium text-gray-900">
                <span>{{ item.q }}</span>
                <span class="text-green-600 text-xl leading-none transition-transform group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <div class="mt-3 space-y-3 text-gray-600 leading-relaxed">
                <p v-for="(para, i) in item.a" :key="i">
                  {{ para }}
                </p>
                <ul v-if="item.links" class="flex flex-wrap gap-x-4 gap-y-1">
                  <li v-for="link in item.links" :key="link.label">
                    <NuxtLink v-if="link.to" :to="link.to" class="text-green-700 hover:text-green-800 font-medium">
                      {{ link.label }} →
                    </NuxtLink>
                    <a v-else :href="link.href" target="_blank" rel="noopener noreferrer" class="text-green-700 hover:text-green-800 font-medium">
                      {{ link.label }} ↗
                    </a>
                  </li>
                </ul>
              </div>
            </details>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
