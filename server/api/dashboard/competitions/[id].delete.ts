import { serverSupabaseServiceRole } from '#supabase/server'

// Deletes a competition, its teams and entries. Trees are untouched.
export default defineEventHandler(async (event) => {
  const { profile } = await requireViewer(event)
  const { competition, community } = await competitionForViewer(event, profile, getRouterParam(event, 'id'))
  if (!(await canOrganise(event, profile, community.id))) {
    throw createError({ statusCode: 403, message: 'Only the people who run this community can delete its competitions.' })
  }

  const { error } = await serverSupabaseServiceRole(event).from('competitions').delete().eq('id', competition.id)
  if (error) { throw createError({ statusCode: 500, message: error.message }) }
  return { success: true }
})
