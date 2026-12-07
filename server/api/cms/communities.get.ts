import { serverSupabaseServiceRole } from '#supabase/server'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const client = serverSupabaseServiceRole(event)
  const { data, error } = await client.from('communities').select('*, community_invites(code)').order('name')
  if (error) { throw createError({ statusCode: 500, message: error.message }) }

  // The invite code of a private community, for its invite link.
  return (data ?? []).map(({ community_invites: invite, ...community }) =>
    Object.assign(community, { invite_code: (invite as { code: string } | null)?.code ?? null }))
})
