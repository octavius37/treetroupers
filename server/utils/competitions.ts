import type { H3Event } from 'h3'
import { serverSupabaseServiceRole } from '#supabase/server'

/** Community roles that can run its competitions, as for posting to its feed. */
const ORGANISER_ROLES = new Set(['admin', 'moderator'])

/**
 * Whether the viewer can create and edit competitions in a community: a site
 * admin, or an admin or moderator of that community.
 */
export async function canOrganise(event: H3Event, viewer: { id: string, role: string | null }, communityId: string): Promise<boolean> {
  if (viewer.role === 'admin') { return true }
  const { data } = await serverSupabaseServiceRole(event)
    .from('community_members')
    .select('role')
    .eq('profile_id', viewer.id)
    .eq('community_id', communityId)
    .maybeSingle()
  return !!data && ORGANISER_ROLES.has(data.role)
}

/**
 * A competition the viewer may see (its community is public, or they're a
 * member), or 404.
 */
export async function competitionForViewer(event: H3Event, viewer: { id: string, role: string | null }, id: string | undefined) {
  if (!id) { throw createError({ statusCode: 400, message: 'Missing competition id' }) }
  const client = serverSupabaseServiceRole(event)
  const { data: competition, error } = await client
    .from('competitions')
    .select('*, communities(id, name, is_private)')
    .eq('id', id)
    .maybeSingle()
  if (error) { throw createError({ statusCode: 500, message: error.message }) }

  const community = competition?.communities as { id: string, name: string, is_private: boolean } | null | undefined
  const myCommunityIds = await memberCommunityIds(event, viewer.id)
  if (!competition || !community || !canSeeCommunity(community, myCommunityIds, viewer.role === 'admin')) {
    throw createError({ statusCode: 404, message: 'Competition not found' })
  }
  return { competition, community, isMember: myCommunityIds.has(community.id) }
}

/** Saves a competition's team list: renames kept teams, adds new ones, removes the rest. */
export async function saveTeams(event: H3Event, competitionId: string, teams: { id?: string, name: string }[]) {
  const client = serverSupabaseServiceRole(event)
  const { data: existing, error } = await client.from('competition_teams').select('id').eq('competition_id', competitionId)
  if (error) { throw createError({ statusCode: 500, message: error.message }) }

  const keep = new Set(teams.flatMap(t => t.id ? [t.id] : []))
  const removed = (existing ?? []).map(t => t.id).filter(id => !keep.has(id))
  if (removed.length) {
    const { error: deleteError } = await client.from('competition_teams').delete().in('id', removed)
    if (deleteError) { throw createError({ statusCode: 500, message: deleteError.message }) }
  }

  const known = new Set((existing ?? []).map(t => t.id))
  for (const team of teams.filter(t => t.id && known.has(t.id))) {
    // oxlint-disable-next-line no-await-in-loop -- a handful of renames, in order
    const { error: renameError } = await client.from('competition_teams').update({ name: team.name }).eq('id', team.id!)
    if (renameError) { throw teamError(renameError) }
  }
  const added = teams.filter(t => !t.id || !known.has(t.id)).map(t => ({ competition_id: competitionId, name: t.name }))
  if (added.length) {
    const { error: insertError } = await client.from('competition_teams').insert(added)
    if (insertError) { throw teamError(insertError) }
  }
}

function teamError(error: { code?: string, message: string }) {
  return error.code === '23505'
    ? createError({ statusCode: 400, message: 'Two teams have the same name.' })
    : createError({ statusCode: 500, message: error.message })
}
