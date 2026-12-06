import { serverSupabaseServiceRole } from '#supabase/server'

// Picks, changes or leaves (team_id null) the viewer's team. Members of the
// competition's community only, and not once it has finished.
export default defineEventHandler(async (event) => {
  const { profile } = await requireViewer(event)
  const { competition, isMember } = await competitionForViewer(event, profile, getRouterParam(event, 'id'))
  if (!isMember) {
    throw createError({ statusCode: 403, message: 'Join the community first to take part.' })
  }
  if (competitionStatus(competition.starts_on, competition.ends_on) === 'finished') {
    throw createError({ statusCode: 409, message: 'This competition has finished.' })
  }

  const body = (await readBody(event)) ?? {}
  const client = serverSupabaseServiceRole(event)

  if (body.team_id === null) {
    const { error } = await client.from('competition_entries').delete().eq('competition_id', competition.id).eq('profile_id', profile.id)
    if (error) { throw createError({ statusCode: 500, message: error.message }) }
    return { teamId: null }
  }

  const { data: team } = await client
    .from('competition_teams')
    .select('id')
    .eq('id', typeof body.team_id === 'string' ? body.team_id : '')
    .eq('competition_id', competition.id)
    .maybeSingle()
  if (!team) { throw createError({ statusCode: 400, message: 'Choose one of the competition\'s teams.' }) }

  const { error } = await client
    .from('competition_entries')
    .upsert({ competition_id: competition.id, profile_id: profile.id, team_id: team.id, joined_at: new Date().toISOString() }, { onConflict: 'competition_id,profile_id' })
  if (error) { throw createError({ statusCode: 500, message: error.message }) }
  return { teamId: team.id }
})
