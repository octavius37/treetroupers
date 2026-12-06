import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { ref } from 'vue'
import Plant from '~/pages/dashboard/plant.vue'

// Lombok is inside Utrecht, which lists the oak as native. The member belongs
// to Lombok only.
const TABLES: Record<string, unknown> = {
  tree_species: [
    { id: 'oak', common_name: 'English Oak', scientific_name: 'Quercus robur' },
    { id: 'gum', common_name: 'Blue Gum', scientific_name: 'Eucalyptus globulus' },
  ],
  profiles: { id: 'profile-1' },
  communities: [
    { id: 'utrecht', name: 'Utrecht', parent_community_id: null, native_species_ids: ['oak'] },
    { id: 'lombok', name: 'Lombok', parent_community_id: 'utrecht', native_species_ids: [] },
  ],
  community_members: [{ communities: { id: 'lombok', name: 'Lombok' } }],
}

// Every query method returns the same chain; awaiting it gives the table's rows.
function query(table: string) {
  const result = { data: TABLES[table], error: null }
  const chain: Record<string, unknown> = {
    // oxlint-disable-next-line no-thenable -- stands in for a Supabase query, which is awaited
    then: (resolve: (value: typeof result) => unknown) => resolve(result),
  }
  for (const method of ['select', 'eq', 'order', 'single']) {
    chain[method] = () => chain
  }
  return chain
}

mockNuxtImport('useAuthUserId', () => () => ref('auth-user-1'))
mockNuxtImport('useSupabaseClient', () => () => ({ from: query }))

describe('plant form: native trees', () => {
  it('lists the trees native to the member\'s community first, using the list from the community above', async () => {
    const wrapper = await mountSuspended(Plant)
    await flushPromises()

    // The member's only community is chosen for them.
    expect((wrapper.find('#community').element as HTMLSelectElement).value).toBe('lombok')

    const groups = wrapper.findAll('#species optgroup')
    expect(groups.map(g => g.attributes('label'))).toEqual(['🌿 Native to Utrecht', 'Other species'])
    expect(groups[0]!.findAll('option').map(o => o.text())).toEqual(['English Oak (Quercus robur)'])
    expect(groups[1]!.findAll('option').map(o => o.text())).toEqual(['Blue Gum (Eucalyptus globulus)'])

    await wrapper.find('#species').setValue('oak')
    expect(wrapper.text()).toContain('Native here: counts towards the Native Planter badge.')
  })

  it('lists species without groups when no community is chosen', async () => {
    const wrapper = await mountSuspended(Plant)
    await flushPromises()
    await wrapper.find('#community').setValue('')

    expect(wrapper.findAll('#species optgroup')).toHaveLength(0)
    expect(wrapper.findAll('#species option')).toHaveLength(3)
  })
})
