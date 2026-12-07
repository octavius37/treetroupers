import { serverSupabaseServiceRole } from '#supabase/server'

// Creates a competition in a community, with its teams. For site admins and
// the community's admins and moderators.
export default defineEventHandler(async (event) => {
  const { profile } = await requireViewer(event)
  const body = (await readBody(event)) ?? {}

  const communityId = typeof body.community_id === 'string' ? body.community_id : ''
  if (!communityId || !(await canOrganise(event, profile, communityId))) {
    throw createError({ statusCode: 403, message: 'Only the people who run this community can start a competition.' })
  }

  const parsed = parseCompetition(body)
  if ('error' in parsed) { throw createError({ statusCode: 400, message: parsed.error }) }
  const { teams, ...fields } = parsed.competition

  await enforceRateLimit(event, 'competition', profile.id)

  const client = serverSupabaseServiceRole(event)
  const { data, error } = await client
    .from('competitions')
    .insert({ ...fields, community_id: communityId, created_by: profile.id })
    .select('id')
    .single()
  if (error) { throw createError({ statusCode: 500, message: error.message }) }

  try {
    await saveTeams(event, data.id, teams.map(t => ({ name: t.name })))
  }
  catch (teamsError) {
    // Without teams the competition can't run, so don't leave it half made.
    await client.from('competitions').delete().eq('id', data.id)
    throw teamsError
  }
  return { id: data.id }
})
