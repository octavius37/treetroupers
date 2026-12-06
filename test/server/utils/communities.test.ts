import { describe, expect, it } from 'vitest'
import { nativeListSource, parseUsefulLinks } from '~~/shared/utils/communities'

// Netherlands ⊃ Utrecht ⊃ Lombok; only the Netherlands and Utrecht have lists.
const COMMUNITIES = [
  { id: 'nl', name: 'Netherlands', parent_community_id: null, native_species_ids: ['oak', 'pine'] },
  { id: 'utrecht', name: 'Utrecht', parent_community_id: 'nl', native_species_ids: ['oak', 'elm'] },
  { id: 'lombok', name: 'Lombok', parent_community_id: 'utrecht', native_species_ids: [] },
  { id: 'paris', name: 'Paris', parent_community_id: null, native_species_ids: [] },
]

describe('nativeListSource', () => {
  it('uses the community\'s own list when it has one', () => {
    expect(nativeListSource(COMMUNITIES, 'utrecht')?.id).toBe('utrecht')
  })

  it('falls back to the nearest community above with a list', () => {
    expect(nativeListSource(COMMUNITIES, 'lombok')?.id).toBe('utrecht')
  })

  it('returns null when no community in the chain has a list, or none is given', () => {
    expect(nativeListSource(COMMUNITIES, 'paris')).toBeNull()
    expect(nativeListSource(COMMUNITIES, '')).toBeNull()
    expect(nativeListSource(COMMUNITIES, null)).toBeNull()
  })
})

describe('parseUsefulLinks', () => {
  it('keeps trimmed https links and skips empty rows', () => {
    expect(parseUsefulLinks([
      { label: ' Free trees ', url: ' https://www.bomenvoordenhaag.nl ' },
      { label: '', url: '' },
    ])).toEqual({ links: [{ label: 'Free trees', url: 'https://www.bomenvoordenhaag.nl/' }] })
  })

  it('treats a missing list as empty', () => {
    expect(parseUsefulLinks(undefined)).toEqual({ links: [] })
  })

  it.each([
    ['http', [{ label: 'Plain http', url: 'http://example.com' }]],
    ['javascript', [{ label: 'Script', url: 'javascript:alert(1)' }]],
    ['no address', [{ label: 'Nothing', url: 'not a url' }]],
    ['no name', [{ label: '', url: 'https://example.com' }]],
    ['not a list', 'https://example.com'],
    ['too many', Array.from({ length: 11 }, (_, i) => ({ label: `L${i}`, url: 'https://example.com' }))],
  ])('refuses %s', (_, value) => {
    expect(parseUsefulLinks(value)).toHaveProperty('error')
  })
})
