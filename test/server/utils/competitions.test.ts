import { describe, expect, it } from 'vitest'
import { competitionStatus, parseCompetition } from '~~/shared/utils/competitions'

describe('competitionStatus', () => {
  it('is upcoming before the start, running through the end date, then finished', () => {
    expect(competitionStatus('2026-12-10', '2026-12-20', '2026-12-09')).toBe('upcoming')
    expect(competitionStatus('2026-12-10', '2026-12-20', '2026-12-10')).toBe('running')
    expect(competitionStatus('2026-12-10', '2026-12-20', '2026-12-20')).toBe('running')
    expect(competitionStatus('2026-12-10', '2026-12-20', '2026-12-21')).toBe('finished')
  })
})

describe('parseCompetition', () => {
  const valid = { name: ' Class challenge ', starts_on: '2026-12-10', ends_on: '2026-12-20', teams: ['5A', ' 5B ', ''] }

  it('cleans the fields and skips empty team names', () => {
    expect(parseCompetition({ ...valid, sponsor: '  ', prize: 'A trip' })).toEqual({
      competition: {
        name: 'Class challenge',
        description: null,
        starts_on: '2026-12-10',
        ends_on: '2026-12-20',
        sponsor: null,
        prize: 'A trip',
        teams: [{ name: '5A' }, { name: '5B' }],
      },
    })
  })

  it('keeps the ids of existing teams', () => {
    const result = parseCompetition({ ...valid, teams: [{ id: 't1', name: '5A' }, { name: '5C' }] })
    expect('competition' in result && result.competition.teams).toEqual([{ id: 't1', name: '5A' }, { name: '5C' }])
  })

  it.each([
    ['no name', { name: ' ' }],
    ['a bad date', { starts_on: '10/12/2026' }],
    ['an end before the start', { ends_on: '2026-12-01' }],
    ['one team', { teams: ['5A'] }],
    ['two teams with the same name', { teams: ['5A', '5a'] }],
    ['a name that is too long', { name: 'x'.repeat(101) }],
    ['a prize that isn\'t text', { prize: 5 }],
  ])('refuses %s', (_, change) => {
    expect(parseCompetition({ ...valid, ...change })).toHaveProperty('error')
  })
})
