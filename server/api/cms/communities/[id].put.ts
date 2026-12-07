import { serverSupabaseServiceRole } from '#supabase/server'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const id = getRouterParam(event, 'id')
  const fields = communityFields(await readBody(event) ?? {})
  const client = serverSupabaseServiceRole(event)

  const { data, error } = await client
    .from('communities')
    .update(fields)
    .eq('id', id)
    .select()
    .single()

  if (error) { throw createError({ statusCode: 500, message: error.message }) }

  // A private community needs an invite link to be joinable at all.
  if (data.is_private) {
    const { error: inviteError } = await client.rpc('ensure_community_invite', { p_community_id: data.id })
    if (inviteError) { throw createError({ statusCode: 500, message: inviteError.message }) }
  }
  return data
})
