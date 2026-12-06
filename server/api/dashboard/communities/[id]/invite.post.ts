import { serverSupabaseServiceRole } from '#supabase/server'

// A new invite link for a private community, from its page. For site admins
// and the community's own admins (not moderators). The old link stops working.
export default defineEventHandler(async (event) => {
  const { profile } = await requireViewer(event)
  const id = getRouterParam(event, 'id')
  const client = serverSupabaseServiceRole(event)

  const [{ data: community }, { data: membership }] = await Promise.all([
    client.from('communities').select('id, is_private').eq('id', id!).maybeSingle(),
    client.from('community_members').select('role').eq('community_id', id!).eq('profile_id', profile.id).maybeSingle(),
  ])
  if (!community || !canSeeCommunity(community, new Set(membership ? [community.id] : []), profile.role === 'admin')) {
    throw createError({ statusCode: 404, message: 'Community not found' })
  }
  if (profile.role !== 'admin' && membership?.role !== 'admin') {
    throw createError({ statusCode: 403, message: 'Only the community\'s admins can make a new invite link.' })
  }
  if (!community.is_private) {
    throw createError({ statusCode: 400, message: 'Only private communities have invite links.' })
  }

  const { data, error } = await client.rpc('ensure_community_invite', { p_community_id: community.id, p_renew: true })
  if (error) { throw createError({ statusCode: 500, message: error.message }) }
  return { code: data }
})
