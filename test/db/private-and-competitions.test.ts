import type { User } from '@supabase/supabase-js'
import type { Tables } from '~/types/database.types'
import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import renewInvite from '~~/server/api/dashboard/communities/[id]/invite.post'
import createCompetition from '~~/server/api/dashboard/competitions.post'
import getCompetition from '~~/server/api/dashboard/competitions/[id].get'
import chooseTeam from '~~/server/api/dashboard/competitions/[id]/team.put'
import feed from '~~/server/api/dashboard/feed.get'
import join from '~~/server/api/dashboard/join.post'
import { anonClient, createTestUser, deleteTestUser, serviceClient, signedInClient } from '../helpers/local-supabase'
import { captureError, createTestEvent, setQuery, setRequestBody, setRouterParams } from '../helpers/nitro'
import { serverSupabaseServiceRole } from '../mocks/supabase-server'

// Private communities (20261207100000_private_communities_and_competitions.sql):
// hidden from non-members over the REST API and in the endpoints, joined only
// with an invite code; and competitions with team standings.

interface TestUser { authUser: User, profile: Tables<'profiles'> }

let teacher: TestUser // the private community's admin
let pupil: TestUser // joins with the invite link
let outsider: TestUser // never joins
let city: string
let school: string
let classroom: string // inside the school
let code: string
const communityIds: string[] = []

const day = (offset: number) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10)

async function createCommunity(name: string, parent: string | null, isPrivate: boolean) {
  const { data, error } = await serviceClient
    .from('communities')
    .insert({ name, slug: `test-${randomUUID()}`, parent_community_id: parent, is_private: isPrivate })
    .select('id')
    .single()
  if (error) { throw error }
  communityIds.unshift(data.id)
  return data.id
}

function as(user: TestUser) {
  Object.assign(globalThis, { authUserId: vi.fn().mockResolvedValue(user.authUser.id) })
}

beforeAll(async () => {
  [teacher, pupil, outsider] = await Promise.all([createTestUser(), createTestUser(), createTestUser()])
  city = await createCommunity('Test city', null, false)
  school = await createCommunity('Test school', city, true)
  classroom = await createCommunity('Test classroom', school, true)
  const { error } = await serviceClient.from('community_members').insert({ community_id: school, profile_id: teacher.profile.id, role: 'admin' })
  if (error) { throw error }
  const { data } = await serviceClient.rpc('ensure_community_invite', { p_community_id: school })
  code = data as string
})

beforeEach(() => {
  vi.mocked(serverSupabaseServiceRole).mockReturnValue(serviceClient as never)
})

afterAll(async () => {
  for (const user of [teacher, pupil, outsider]) {
    // oxlint-disable-next-line no-await-in-loop
    if (user?.profile) { await deleteTestUser(user.authUser.id, user.profile.id) }
  }
  for (const id of communityIds) {
    // oxlint-disable-next-line no-await-in-loop
    await serviceClient.from('communities').delete().eq('id', id)
  }
})

describe('private communities', () => {
  it('can\'t be seen over the REST API by anyone but their members', async () => {
    const { data: anon } = await anonClient().from('communities').select('id').in('id', [city, school])
    expect(anon!.map(c => c.id)).toEqual([city])

    const outsiderClient = await signedInClient(outsider.authUser.email!)
    const { data: seen } = await outsiderClient.from('communities').select('id').in('id', [city, school])
    expect(seen!.map(c => c.id)).toEqual([city])
    const { data: members } = await outsiderClient.from('community_members').select('profile_id').eq('community_id', school)
    expect(members).toEqual([])

    const teacherClient = await signedInClient(teacher.authUser.email!)
    const { data: own } = await teacherClient.from('communities').select('id').eq('id', school)
    expect(own).toHaveLength(1)
  })

  it('keeps invite codes away from the REST API', async () => {
    const teacherClient = await signedInClient(teacher.authUser.email!)
    const { data } = await teacherClient.from('community_invites').select('code')
    expect(data ?? []).toEqual([])
  })

  it('can\'t be joined directly over the REST API', async () => {
    const outsiderClient = await signedInClient(outsider.authUser.email!)
    const { error } = await outsiderClient.from('community_members').insert({ community_id: school, profile_id: outsider.profile.id, role: 'member' })
    expect(error?.code).toBe('42501')
  })

  it('doesn\'t show a private community\'s feed to a non-member who asks for it', async () => {
    as(outsider)
    setQuery({ community_id: school })
    const result = await feed(createTestEvent())
    expect(result.community).toBeNull()
  })

  it('refuses a wrong invite code', async () => {
    as(outsider)
    setRequestBody({ code: 'notarealcode' })
    const error = await captureError(() => join(createTestEvent()))
    expect(error.statusCode).toBe(404)
  })

  it('joins with the invite code, and then shows the community', async () => {
    as(pupil)
    setRequestBody({ code: code.toUpperCase() })
    expect(await join(createTestEvent())).toEqual({ communityId: school, name: 'Test school' })

    const pupilClient = await signedInClient(pupil.authUser.email!)
    const { data } = await pupilClient.from('communities').select('id').eq('id', school)
    expect(data).toHaveLength(1)

    setQuery({ community_id: school })
    const result = await feed(createTestEvent())
    expect(result.community).toMatchObject({ id: school, isPrivate: true, inviteCode: null })
  })

  it('shows the invite code to the community\'s admin on its page', async () => {
    as(teacher)
    setQuery({ community_id: school })
    const result = await feed(createTestEvent())
    expect(result.community?.inviteCode).toBe(code)
  })
  it('lets the community\'s admin, and nobody else in it, make a new invite link', async () => {
    setRouterParams({ id: school })

    as(outsider)
    expect((await captureError(() => renewInvite(createTestEvent()))).statusCode).toBe(404)
    as(pupil) // a member, not an admin
    expect((await captureError(() => renewInvite(createTestEvent()))).statusCode).toBe(403)

    as(teacher)
    const { code: fresh } = await renewInvite(createTestEvent())
    expect(fresh).toMatch(/^[a-z0-9]{12}$/)
    expect(fresh).not.toBe(code)

    // The old link no longer works.
    as(outsider)
    setRequestBody({ code })
    expect((await captureError(() => join(createTestEvent()))).statusCode).toBe(404)
  })
})

describe('competitions', () => {
  let competitionId: string
  let teams: { id: string, name: string }[]

  async function logTree(user: TestUser, overrides: Record<string, unknown>) {
    const { error } = await serviceClient.from('trees').insert({
      planted_by: user.profile.id,
      source: 'planted',
      quantity: 1,
      community_id: school,
      review_status: 'approved',
      location: 'SRID=4326;POINT(5.12 52.09)',
      photo_urls: ['https://example.com/proof.jpg'],
      planted_at: new Date().toISOString(),
      ...overrides,
    } as never)
    if (error) { throw error }
  }

  it('can only be started by the community\'s admins', async () => {
    as(pupil)
    setRequestBody({ community_id: school, name: 'Class challenge', starts_on: day(-10), ends_on: day(10), teams: ['5A', '5B'] })
    const error = await captureError(() => createCompetition(createTestEvent()))
    expect(error.statusCode).toBe(403)
  })

  it('is started by an admin, with its teams', async () => {
    as(teacher)
    setRequestBody({ community_id: school, name: 'Class challenge', starts_on: day(-10), ends_on: day(10), teams: ['5A', '5B'], prize: 'A trip to the woods', sponsor: 'The garden centre' })
    competitionId = (await createCompetition(createTestEvent())).id

    setRouterParams({ id: competitionId })
    const result = await getCompetition(createTestEvent())
    expect(result).toMatchObject({ name: 'Class challenge', status: 'running', prize: 'A trip to the woods', canManage: true })
    teams = result.teams
    expect(teams.map(t => t.name)).toEqual(['5A', '5B'])
  })

  it('isn\'t visible to someone outside the private community', async () => {
    as(outsider)
    setRouterParams({ id: competitionId })
    const error = await captureError(() => getCompetition(createTestEvent()))
    expect(error.statusCode).toBe(404)
  })

  it('lets members pick a team, and only members', async () => {
    const [a, b] = teams
    setRouterParams({ id: competitionId })

    as(outsider)
    setRequestBody({ team_id: a!.id })
    expect((await captureError(() => chooseTeam(createTestEvent()))).statusCode).toBe(404)

    as(teacher)
    setRequestBody({ team_id: a!.id })
    expect(await chooseTeam(createTestEvent())).toEqual({ teamId: a!.id })

    as(pupil)
    setRequestBody({ team_id: a!.id })
    await chooseTeam(createTestEvent())
    setRequestBody({ team_id: b!.id }) // changes their mind
    expect(await chooseTeam(createTestEvent())).toEqual({ teamId: b!.id })
  })

  it('counts each team\'s approved trees in the community during the dates', async () => {
    // Team 5A (teacher): 9 trees count.
    await logTree(teacher, { quantity: 1 })
    await logTree(teacher, { quantity: 2, community_id: classroom }) // inside the school counts
    await logTree(teacher, { review_status: 'pending' }) // not approved yet
    await logTree(teacher, { community_id: city }) // outside the competition's community
    await logTree(teacher, { planted_at: new Date(Date.now() - 20 * 86_400_000).toISOString() }) // before the start
    await logTree(teacher, { source: 'donated', quantity: 4, location: null }) // donated trees count, by quantity
    await logTree(teacher, { source: 'earned', quantity: 2, location: null }) // and earned ones
    // Team 5B (pupil): 1 tree.
    await logTree(pupil, {})

    as(pupil)
    setRouterParams({ id: competitionId })
    const result = await getCompetition(createTestEvent())
    expect(result.standings).toEqual([
      { teamId: teams[0]!.id, name: '5A', members: 1, trees: 9 },
      { teamId: teams[1]!.id, name: '5B', members: 1, trees: 1 },
    ])
    expect(result.myTeamId).toBe(teams[1]!.id)
  })

  it('lists the competition on the community\'s page', async () => {
    as(pupil)
    setQuery({ community_id: school })
    const result = await feed(createTestEvent())
    expect(result.competitions).toEqual([expect.objectContaining({ id: competitionId, name: 'Class challenge', status: 'running' })])
  })

  it('refuses a team from another competition', async () => {
    const { data: other } = await serviceClient.from('competitions')
      .insert({ community_id: city, name: 'Other', starts_on: day(-1), ends_on: day(1) })
      .select('id')
      .single()
    const { error } = await serviceClient.from('competition_entries')
      .insert({ competition_id: other!.id, profile_id: pupil.profile.id, team_id: teams[0]!.id })
    expect(error?.code).toBe('23514')
  })
})

describe('community requests', () => {
  it('creates a private community with an invite code when approved', async () => {
    const { data: request } = await serviceClient.from('community_requests')
      .insert({ requested_by: outsider.profile.id, name: 'Private test club', is_private: true })
      .select('id')
      .single()
    const { data: newId, error } = await serviceClient.rpc('approve_community_request', { p_request_id: request!.id, p_slug: `test-${randomUUID()}` })
    expect(error).toBeNull()
    communityIds.unshift(newId as string)

    const { data: community } = await serviceClient.from('communities').select('is_private, community_invites(code)').eq('id', newId as string).single()
    expect(community?.is_private).toBe(true)
    expect((community?.community_invites as { code: string } | null)?.code).toMatch(/^[a-z0-9]{12}$/)
  })
})
