export type CompetitionStatus = 'upcoming' | 'running' | 'finished'

/** Whether a competition hasn't started, is on, or is over, by UTC date. */
export function competitionStatus(startsOn: string, endsOn: string, today = new Date().toISOString().slice(0, 10)): CompetitionStatus {
  if (today < startsOn) { return 'upcoming' }
  if (today > endsOn) { return 'finished' }
  return 'running'
}

export const COMPETITION_LIMITS = {
  name: 100,
  description: 2000,
  sponsor: 200,
  prize: 1000,
  teamName: 60,
  minTeams: 2,
  maxTeams: 30,
} as const

export interface CompetitionInput {
  name: string
  description: string | null
  starts_on: string
  ends_on: string
  sponsor: string | null
  prize: string | null
  /** Existing teams keep their id; new ones have none. */
  teams: { id?: string, name: string }[]
}

const DATE = /^\d{4}-\d{2}-\d{2}$/

function optional(value: unknown, max: number, label: string): string | null {
  if (value === undefined || value === null) { return null }
  if (typeof value !== 'string') { throw new TypeError(`${label} must be text.`) }
  const trimmed = value.trim()
  if (trimmed.length > max) { throw new TypeError(`${label} can be at most ${max} characters.`) }
  return trimmed || null
}

function validDate(value: unknown): value is string {
  return typeof value === 'string' && DATE.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
}

/**
 * Checks a competition from the create and edit forms. Returns the cleaned
 * fields, or an error message to show.
 */
export function parseCompetition(body: Record<string, unknown>): { competition: CompetitionInput } | { error: string } {
  try {
    const name = optional(body.name, COMPETITION_LIMITS.name, 'The name')
    if (!name || name.length < 2) { return { error: 'Give the competition a name.' } }
    if (!validDate(body.starts_on) || !validDate(body.ends_on)) { return { error: 'Choose a start and an end date.' } }
    if (body.ends_on < body.starts_on) { return { error: 'The end date must be on or after the start date.' } }

    if (!Array.isArray(body.teams)) { return { error: 'Add the teams taking part.' } }
    const teams: { id?: string, name: string }[] = []
    for (const raw of body.teams) {
      const team = typeof raw === 'string' ? { name: raw } : raw as { id?: unknown, name?: unknown }
      const teamName = optional(team?.name, COMPETITION_LIMITS.teamName, 'A team name')
      if (!teamName) { continue }
      if (teams.some(t => t.name.toLowerCase() === teamName.toLowerCase())) {
        return { error: `There are two teams called "${teamName}".` }
      }
      teams.push(typeof team.id === 'string' ? { id: team.id, name: teamName } : { name: teamName })
    }
    if (teams.length < COMPETITION_LIMITS.minTeams) { return { error: `Add at least ${COMPETITION_LIMITS.minTeams} teams.` } }
    if (teams.length > COMPETITION_LIMITS.maxTeams) { return { error: `A competition can have at most ${COMPETITION_LIMITS.maxTeams} teams.` } }

    return {
      competition: {
        name,
        description: optional(body.description, COMPETITION_LIMITS.description, 'The description'),
        starts_on: body.starts_on,
        ends_on: body.ends_on,
        sponsor: optional(body.sponsor, COMPETITION_LIMITS.sponsor, 'The sponsor'),
        prize: optional(body.prize, COMPETITION_LIMITS.prize, 'The prize'),
        teams,
      },
    }
  }
  catch (error) {
    return { error: (error as Error).message }
  }
}
