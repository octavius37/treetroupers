import { serverSupabaseServiceRole } from '#supabase/server'

// Edits a competition and its teams. Removing a team takes its members out of
// the competition; their trees still count for them, just not for a team.
export default defineEventHandler(async (event) => {
  const { profile } = await requireViewer(event)
  const { competition, community } = await competitionForViewer(event, profile, getRouterParam(event, 'id'))
  if (!(await canOrganise(event, profile, community.id))) {
    throw createError({ statusCode: 403, message: 'Only the people who run this community can edit its competitions.' })
  }

  const parsed = parseCompetition((await readBody(event)) ?? {})
  if ('error' in parsed) { throw createError({ statusCode: 400, message: parsed.error }) }
  const { teams, ...fields } = parsed.competition

  const { error } = await serverSupabaseServiceRole(event).from('competitions').update(fields).eq('id', competition.id)
  if (error) { throw createError({ statusCode: 500, message: error.message }) }

  await saveTeams(event, competition.id, teams)
  return { id: competition.id }
})
