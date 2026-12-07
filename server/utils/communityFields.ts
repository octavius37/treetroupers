const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * The columns an admin sets on a community from /cms/communities. The native
 * tree list and useful links are only changed when the body includes them, so
 * an older client can't wipe them by leaving them out.
 */
export function communityFields(body: Record<string, any>) {
  const fields: Record<string, unknown> = {
    name: body.name,
    slug: body.slug,
    description: body.description || null,
    parent_community_id: body.parent_community_id || null,
  }

  if (body.is_private !== undefined) {
    if (typeof body.is_private !== 'boolean') {
      throw createError({ statusCode: 400, message: 'Private must be on or off.' })
    }
    fields.is_private = body.is_private
  }

  if (body.native_species_ids !== undefined) {
    const ids = body.native_species_ids
    if (!Array.isArray(ids) || !ids.every(id => typeof id === 'string' && UUID.test(id))) {
      throw createError({ statusCode: 400, message: 'Native trees must be a list of species.' })
    }
    fields.native_species_ids = [...new Set(ids)]
  }

  if (body.useful_links !== undefined) {
    const result = parseUsefulLinks(body.useful_links)
    if ('error' in result) { throw createError({ statusCode: 400, message: result.error }) }
    fields.useful_links = result.links
  }

  return fields
}
