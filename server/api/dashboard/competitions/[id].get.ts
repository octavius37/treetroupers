import { serverSupabaseServiceRole } from '#supabase/server'

// One competition: its details, the teams' standings and the viewer's team.
export default defineEventHandler(async (event) => {
  const { profile } = await requireViewer(event)
  const { competition, community, isMember } = await competitionForViewer(event, profile, getRouterParam(event, 'id'))

  const client = serverSupabaseServiceRole(event)
  const [standingsRes, entryRes, teamsRes, canManage] = await Promise.all([
    // Counted in SQL, so no row limit cuts a team's total short.
    client.rpc('competition_standings', { p_competition_id: competition.id }),
    client.from('competition_entries').select('team_id').eq('competition_id', competition.id).eq('profile_id', profile.id).maybeSingle(),
    client.from('competition_teams').select('id, name').eq('competition_id', competition.id).order('name'),
    canOrganise(event, profile, community.id),
  ])
  for (const res of [standingsRes, entryRes, teamsRes]) {
    if (res.error) { throw createError({ statusCode: 500, message: res.error.message }) }
  }

  const standings = (standingsRes.data ?? []) as { teamId: string, name: string, members: number, trees: number }[]
  return {
    id: competition.id,
    name: competition.name,
    description: competition.description,
    startsOn: competition.starts_on,
    endsOn: competition.ends_on,
    status: competitionStatus(competition.starts_on, competition.ends_on),
    sponsor: competition.sponsor,
    prize: competition.prize,
    community: { id: community.id, name: community.name },
    isMember,
    canManage,
    myTeamId: entryRes.data?.team_id ?? null,
    teams: teamsRes.data ?? [],
    standings: standings.map(s => ({ teamId: s.teamId, name: s.name, members: Number(s.members), trees: Number(s.trees) })),
  }
})
