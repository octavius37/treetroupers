import { serverSupabaseServiceRole } from '#supabase/server'

// A new invite link for a private community. The old link stops working.
export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const id = getRouterParam(event, 'id')
  const client = serverSupabaseServiceRole(event)

  const { data: community } = await client.from('communities').select('id, is_private').eq('id', id!).maybeSingle()
  if (!community) { throw createError({ statusCode: 404, message: 'Community not found' }) }
  if (!community.is_private) { throw createError({ statusCode: 400, message: 'Only private communities have invite links.' }) }

  const { data, error } = await client.rpc('ensure_community_invite', { p_community_id: community.id, p_renew: true })
  if (error) { throw createError({ statusCode: 500, message: error.message }) }
  return { code: data }
})
