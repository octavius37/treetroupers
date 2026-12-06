export interface CommunityNode {
  id: string
  parent_community_id: string | null
}

/** The communities containing `id`, nearest first (Lombok → Utrecht → Netherlands). */
export function communityAncestors(communities: CommunityNode[], id: string): string[] {
  const byId = new Map(communities.map(c => [c.id, c]))
  const ancestors: string[] = []
  let parent = byId.get(id)?.parent_community_id
  // The schema doesn't forbid a cycle, so stop at the first repeat.
  while (parent && parent !== id && !ancestors.includes(parent)) {
    ancestors.push(parent)
    parent = byId.get(parent)?.parent_community_id
  }
  return ancestors
}

/**
 * The community whose native tree list applies to `id`: its own if it has one,
 * else the nearest community above it with one (Lombok uses Utrecht's). Mirrors
 * native_species_for() in
 * 20261206100000_native_species_and_community_links.sql.
 */
export function nativeListSource<T extends CommunityNode & { native_species_ids?: string[] | null }>(
  communities: T[],
  id: string | null | undefined,
): T | null {
  if (!id) { return null }
  const byId = new Map(communities.map(c => [c.id, c]))
  for (const cid of [id, ...communityAncestors(communities, id)]) {
    const c = byId.get(cid)
    if (c?.native_species_ids?.length) { return c }
  }
  return null
}

export interface UsefulLink {
  label: string
  url: string
}

export const USEFUL_LINKS_MAX = 10
export const USEFUL_LINK_LABEL_MAX = 100

/**
 * Checks a community's useful links from the CMS: at most 10, each with a
 * label and an https:// address. Returns the cleaned list, or an error message.
 */
export function parseUsefulLinks(value: unknown): { links: UsefulLink[] } | { error: string } {
  if (value === undefined || value === null) { return { links: [] } }
  if (!Array.isArray(value)) { return { error: 'Links must be a list.' } }
  if (value.length > USEFUL_LINKS_MAX) { return { error: `A community can have at most ${USEFUL_LINKS_MAX} links.` } }
  const links: UsefulLink[] = []
  for (const item of value) {
    const label = typeof item?.label === 'string' ? item.label.trim() : ''
    const url = typeof item?.url === 'string' ? item.url.trim() : ''
    if (!label && !url) { continue }
    if (!label || label.length > USEFUL_LINK_LABEL_MAX) {
      return { error: `Each link needs a name of at most ${USEFUL_LINK_LABEL_MAX} characters.` }
    }
    const parsed = URL.canParse(url) ? new URL(url) : null
    if (parsed?.protocol !== 'https:' || url.length > 500) {
      return { error: `"${label}" needs a full web address starting with https://.` }
    }
    links.push({ label, url: parsed.href })
  }
  return { links }
}
