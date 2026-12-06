import type { H3Event } from 'h3'
import { serverSupabaseServiceRole } from '#supabase/server'

/**
 * Private communities are seen only by their members (and site admins). The
 * endpoints read with the service role, which bypasses the RLS that enforces
 * this over the REST API, so each one filters with these.
 */
export function canSeeCommunity(
  community: { id: string, is_private: boolean | null },
  myCommunityIds: Set<string>,
  isSiteAdmin = false,
): boolean {
  return !community.is_private || isSiteAdmin || myCommunityIds.has(community.id)
}

/** The ids of the communities a profile belongs to. */
export async function memberCommunityIds(event: H3Event, profileId: string): Promise<Set<string>> {
  const { data, error } = await serverSupabaseServiceRole(event)
    .from('community_members')
    .select('community_id')
    .eq('profile_id', profileId)
  if (error) { throw createError({ statusCode: 500, message: error.message }) }
  return new Set((data ?? []).map(m => m.community_id))
}
