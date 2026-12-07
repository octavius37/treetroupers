import { serverSupabaseServiceRole } from '#supabase/server'

// Joins a private community with its invite code, from /join/<code>. Joining
// a community you're already in is fine and changes nothing (your role stays).
export default defineEventHandler(async (event) => {
  const { profile } = await requireViewer(event)

  const body = (await readBody(event)) ?? {}
  const code = typeof body.code === 'string' ? body.code.trim().toLowerCase() : ''
  if (!/^[a-z0-9]{10,32}$/.test(code)) {
    throw createError({ statusCode: 404, message: 'This invite link isn\'t valid. Ask for a new one.' })
  }

  // Counted before the lookup, so codes can't be guessed by trying many.
  await enforceRateLimit(event, 'join-invite', profile.id)

  const client = serverSupabaseServiceRole(event)
  const { data: invite, error } = await client
    .from('community_invites')
    .select('community_id, communities(id, name)')
    .eq('code', code)
    .maybeSingle()
  if (error) { throw createError({ statusCode: 500, message: error.message }) }
  const community = invite?.communities as { id: string, name: string } | null | undefined
  if (!community) {
    throw createError({ statusCode: 404, message: 'This invite link isn\'t valid. Ask for a new one.' })
  }

  const { error: joinError } = await client
    .from('community_members')
    .upsert({ community_id: community.id, profile_id: profile.id, role: 'member' }, { onConflict: 'profile_id,community_id', ignoreDuplicates: true })
  if (joinError) { throw createError({ statusCode: 500, message: joinError.message }) }

  return { communityId: community.id, name: community.name }
})
