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
  return data
})
