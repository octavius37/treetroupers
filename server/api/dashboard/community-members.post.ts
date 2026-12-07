import { serverSupabaseServiceRole } from '#supabase/server'

export default defineEventHandler(async (event) => {
  const uid = await authUserId(event)
  if (!uid) { throw createError({ statusCode: 401, message: 'Unauthorized' }) }

  const body = await readBody(event)
  const client = serverSupabaseServiceRole(event)

  const { data: profile, error: profileError } = await client
    .from('profiles')
    .select('id')
    .eq('auth_user_id', uid)
    .single()

  if (profileError || !profile) { throw createError({ statusCode: 404, message: 'Profile not found' }) }

  // Private communities are joined with an invite link (POST /api/dashboard/join).
  const { data: community } = await client
    .from('communities')
    .select('id, is_private')
    .eq('id', body?.community_id)
    .maybeSingle()
  if (!community || community.is_private) { throw createError({ statusCode: 404, message: 'Community not found' }) }

  const { error } = await client
    .from('community_members')
    .insert({ community_id: body.community_id, profile_id: profile.id })

  if (error) { throw createError({ statusCode: 500, message: error.message }) }
  return { success: true }
})
