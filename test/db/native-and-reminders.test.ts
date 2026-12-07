import type { User } from '@supabase/supabase-js'
import type { Tables } from '~/types/database.types'
import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { anonClient, createTestUser, deleteTestUser, serviceClient } from '../helpers/local-supabase'

// Native tree lists (20261206100000_native_species_and_community_links.sql)
// and who gets the monthly earned-tree reminder
// (20261206110000_earned_tree_reminders.sql).

let user: { authUser: User, profile: Tables<'profiles'> }
const speciesIds: string[] = []
const communityIds: string[] = []
let region: string
let neighbourhood: string

function tree(overrides: Record<string, unknown>) {
  return {
    planted_by: user.profile.id,
    photo_urls: ['https://example.com/p.jpg'],
    review_status: 'approved',
    source: 'planted',
    quantity: 1,
    species_id: null,
    community_id: null,
    location: 'SRID=4326;POINT(5.12 52.09)',
    ...overrides,
  }
}

beforeAll(async () => {
  user = await createTestUser()
  for (const name of ['Native Oak', 'Imported Gum']) {
    // oxlint-disable-next-line no-await-in-loop
    const { data, error } = await serviceClient.from('tree_species').insert({ common_name: `${name} ${randomUUID()}`, scientific_name: `Testus ${randomUUID()}` }).select('id').single()
    if (error) { throw error }
    speciesIds.push(data.id)
  }
  const [oak] = speciesIds

  // A region with a native list, and a neighbourhood inside it without one.
  const { data: r, error: rError } = await serviceClient.from('communities')
    .insert({ name: 'Test region', slug: `test-region-${randomUUID()}`, type: 'city', native_species_ids: [oak!] })
    .select('id')
    .single()
  if (rError) { throw rError }
  region = r.id
  const { data: n, error: nError } = await serviceClient.from('communities')
    .insert({ name: 'Test neighbourhood', slug: `test-hood-${randomUUID()}`, type: 'custom', parent_community_id: region })
    .select('id')
    .single()
  if (nError) { throw nError }
  neighbourhood = n.id
  communityIds.push(neighbourhood, region)
})

afterAll(async () => {
  if (user?.profile) { await deleteTestUser(user.authUser.id, user.profile.id) }
  for (const id of communityIds) {
    // oxlint-disable-next-line no-await-in-loop
    await serviceClient.from('communities').delete().eq('id', id)
  }
  await serviceClient.from('tree_species').delete().in('id', speciesIds)
})

describe('native tree lists', () => {
  it('gives a community without a list the list of the nearest community above it', async () => {
    const { data } = await serviceClient.rpc('native_species_for', { p_community_id: neighbourhood })
    expect(data).toEqual([speciesIds[0]])
  })

  it('counts approved planted trees of a native species towards the badge', async () => {
    const [oak, gum] = speciesIds
    const { error } = await serviceClient.from('trees').insert([
      tree({ species_id: oak, community_id: neighbourhood }), // native: counts
      tree({ species_id: gum, community_id: neighbourhood }), // not native
      tree({ species_id: oak }), // no community, so nothing to be native to
      tree({ species_id: oak, community_id: region, review_status: 'pending' }), // not approved
      tree({ species_id: oak, community_id: region, source: 'donated', location: null }), // not planted
    ] as never)
    expect(error).toBeNull()

    const { data } = await serviceClient.rpc('badge_progress', { p_profile_id: user.profile.id })
    expect(data).toMatchObject({ native_trees: 1 })
  })

  it('has a Native Planter badge for 3 native trees', async () => {
    const { data } = await serviceClient.from('rewards').select('criteria, criteria_count').eq('title', 'Native Planter').single()
    expect(data).toEqual({ criteria: 'native_trees', criteria_count: 3 })
  })

  it('refuses useful links that are not a list', async () => {
    const { error } = await serviceClient.from('communities').update({ useful_links: { url: 'https://x.example' } }).eq('id', region)
    expect(error?.code).toBe('23514')
  })
})

describe('earned-tree reminder recipients', () => {
  async function recipients() {
    const { data, error } = await serviceClient.rpc('earned_tree_reminder_recipients')
    if (error) { throw error }
    return (data ?? []).filter((r: { profile_id: string }) => r.profile_id === user.profile.id)
  }

  it('includes a member whose last earned log is over 20 days old', async () => {
    expect(await recipients()).toEqual([]) // no earned trees yet

    const old = new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString()
    const { error } = await serviceClient.from('trees').insert(tree({ source: 'earned', quantity: 12, location: null, created_at: old }) as never)
    expect(error).toBeNull()

    expect(await recipients()).toEqual([{ profile_id: user.profile.id, email: user.authUser.email, display_name: user.profile.display_name }])
  })

  it('leaves out a member who switched reminders off', async () => {
    await serviceClient.from('profiles').update({ earned_tree_reminders: false }).eq('id', user.profile.id)
    expect(await recipients()).toEqual([])
    await serviceClient.from('profiles').update({ earned_tree_reminders: true }).eq('id', user.profile.id)
  })

  it('leaves out a member reminded in the last 20 days', async () => {
    await serviceClient.from('profiles').update({ earned_reminder_sent_at: new Date().toISOString() }).eq('id', user.profile.id)
    expect(await recipients()).toEqual([])
    await serviceClient.from('profiles').update({ earned_reminder_sent_at: null }).eq('id', user.profile.id)
  })

  it('leaves out a member who logged earned trees recently', async () => {
    const { error } = await serviceClient.from('trees').insert(tree({ source: 'earned', quantity: 3, location: null }) as never)
    expect(error).toBeNull()
    expect(await recipients()).toEqual([])
  })

  it('cannot be called with the public key, since it returns email addresses', async () => {
    const { error } = await anonClient().rpc('earned_tree_reminder_recipients')
    expect(error?.code).toBe('42501')
  })
})
