import { beforeEach, describe, expect, it, vi } from 'vitest'
import createHandler from '~~/server/api/cms/communities.post'
import updateHandler from '~~/server/api/cms/communities/[id].put'
import { captureError, createTestEvent, setRequestBody, setRouterParams } from '../../helpers/nitro'
import { createSupabaseMock } from '../../helpers/supabase-mock'
import { serverSupabaseServiceRole } from '../../mocks/supabase-server'

const requireAdmin = vi.fn()
const OAK = '00000000-0000-4000-d000-000000000001'

function withCommunities() {
  const supabase = createSupabaseMock({ communities: { data: { id: 'c1' } } })
  vi.mocked(serverSupabaseServiceRole).mockReturnValue(supabase.client as never)
  return supabase
}

beforeEach(() => {
  vi.mocked(serverSupabaseServiceRole).mockReset()
  requireAdmin.mockReset().mockResolvedValue(undefined)
  Object.assign(globalThis, { requireAdmin })
  setRouterParams({ id: 'c1' })
})

describe('CMS community endpoints', () => {
  it('saves native trees and links', async () => {
    const supabase = withCommunities()
    setRequestBody({
      name: 'Den Haag',
      slug: 'den-haag',
      native_species_ids: [OAK, OAK],
      useful_links: [{ label: 'Free trees', url: 'https://www.bomenvoordenhaag.nl' }],
    })

    await updateHandler(createTestEvent())

    expect(supabase.callFor('communities').payload).toEqual({
      name: 'Den Haag',
      slug: 'den-haag',
      description: null,
      parent_community_id: null,
      native_species_ids: [OAK],
      useful_links: [{ label: 'Free trees', url: 'https://www.bomenvoordenhaag.nl/' }],
    })
  })

  it('leaves native trees and links alone when the body has neither', async () => {
    const supabase = withCommunities()
    setRequestBody({ name: 'Den Haag', slug: 'den-haag' })

    await updateHandler(createTestEvent())

    const payload = supabase.callFor('communities').payload as Record<string, unknown>
    expect(payload).not.toHaveProperty('native_species_ids')
    expect(payload).not.toHaveProperty('useful_links')
  })

  it.each([
    ['a link that is not https', { useful_links: [{ label: 'Bad', url: 'http://example.com' }] }],
    ['species that are not ids', { native_species_ids: ['oak'] }],
  ])('refuses %s without saving', async (_, extra) => {
    const supabase = withCommunities()
    setRequestBody({ name: 'Den Haag', slug: 'den-haag', ...extra })

    const error = await captureError(() => createHandler(createTestEvent()))

    expect(error.statusCode).toBe(400)
    expect(supabase.calls).toHaveLength(0)
  })
})
