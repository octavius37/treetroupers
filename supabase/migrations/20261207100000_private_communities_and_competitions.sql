-- Private communities and competitions with teams.
--
-- 1. Private communities: hidden from everyone but their members, joined only
--    with an invite link (/join/<code>). A school, say, competing class
--    against class. Codes live in community_invites, which has no policies,
--    so they are never readable over the REST API.
-- 2. RLS: communities, their memberships and announcements to them are
--    readable only by members when the community is private, and nobody can
--    join a private community directly over the REST API.
-- 3. Community requests can ask for a private community.
-- 4. Competitions inside a community: dates, an optional sponsor and prize,
--    and teams (classes, streets) that members pick. The standings count the
--    team members' approved trees, planted, donated or earned, by quantity,
--    logged for the community or one inside it and dated between the start
--    and end dates.

-- 1. ---------------------------------------------------------------------------
alter table public.communities
  add column is_private boolean not null default false;

create table public.community_invites (
  community_id uuid primary key references public.communities (id) on delete cascade,
  code         text not null unique check (code ~ '^[a-z0-9]{10,32}$'),
  created_at   timestamptz not null default now()
);

alter table public.community_invites enable row level security;
-- No policies: only the service role (the endpoints) reads or writes codes.

-- 2. ---------------------------------------------------------------------------
-- Whether the caller may see a community: it's public, or they're a member.
-- SECURITY DEFINER so policies on communities and community_members can both
-- use it without each one's policy calling the other's.
create or replace function public.can_see_community(p_community_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not c.is_private
    or exists (
      select 1
      from public.community_members m
      join public.profiles p on p.id = m.profile_id
      where m.community_id = c.id and p.auth_user_id = auth.uid()
    )
  from public.communities c
  where c.id = p_community_id;
$$;

drop policy "communities: public read" on public.communities;
create policy "communities: read public or own" on public.communities
  for select using (public.can_see_community(id));

drop policy "community_members: public read" on public.community_members;
create policy "community_members: read public or own" on public.community_members
  for select using (public.can_see_community(community_id));

-- Joining directly works for public communities only; private ones go through
-- POST /api/dashboard/join with an invite code.
drop policy "community_members: own insert as member" on public.community_members;
create policy "community_members: own insert as member" on public.community_members
  for insert with check (
    role = 'member'
    and auth.uid() = (select p.auth_user_id from public.profiles p where p.id = community_members.profile_id)
    and not (select c.is_private from public.communities c where c.id = community_members.community_id)
  );

drop policy "feed_posts: public read" on public.feed_posts;
create policy "feed_posts: read public or own" on public.feed_posts
  for select using (community_id is null or public.can_see_community(community_id));

-- The invite code of a community, creating one if it has none, or a new one
-- when p_renew (which stops the old link working). 12 random lowercase
-- letters and digits.
create or replace function public.ensure_community_invite(p_community_id uuid, p_renew boolean default false)
returns text
language sql
volatile
set search_path = ''
as $$
  insert into public.community_invites (community_id, code)
  select p_community_id, string_agg(substr('abcdefghijklmnopqrstuvwxyz0123456789', 1 + get_byte(r.b, i) % 36, 1), '')
  from (select extensions.gen_random_bytes(12) as b) r, generate_series(0, 11) as i
  group by r.b
  on conflict (community_id) do update
    set code = case when p_renew then excluded.code else public.community_invites.code end,
        created_at = case when p_renew then now() else public.community_invites.created_at end
  returning code;
$$;

-- 3. ---------------------------------------------------------------------------
alter table public.community_requests
  add column is_private boolean not null default false;

-- As in 20261102140000_member_only_tree_reads_and_sql_aggregates.sql, plus the
-- private flag and, for a private community, its invite code.
create or replace function public.approve_community_request(p_request_id uuid, p_slug text)
returns uuid
language plpgsql
set search_path = public, extensions
as $$
declare
  request public.community_requests;
  new_id uuid;
begin
  select * into request
  from public.community_requests
  where id = p_request_id and status = 'pending'
  for update;
  if not found then
    raise exception 'Community request % is not pending', p_request_id using errcode = 'P0002';
  end if;

  insert into public.communities (name, slug, description, type, parent_community_id, is_private)
  values (
    request.name,
    p_slug,
    coalesce(request.description, case when request.area is not null then 'Tree planting in ' || request.area || '.' end),
    'custom',
    request.parent_community_id,
    request.is_private
  )
  returning id into new_id;

  if request.is_private then
    perform public.ensure_community_invite(new_id);
  end if;

  insert into public.community_members (community_id, profile_id, role)
  values (new_id, request.requested_by, 'admin')
  on conflict (profile_id, community_id) do update set role = 'admin';

  update public.community_requests
  set status = 'approved', community_id = new_id, reviewed_at = now()
  where id = p_request_id;

  return new_id;
end;
$$;

revoke execute on function public.approve_community_request(uuid, text) from public, anon, authenticated;
revoke execute on function public.ensure_community_invite(uuid, boolean) from public, anon, authenticated;

-- 4. ---------------------------------------------------------------------------
create table public.competitions (
  id            uuid primary key default extensions.uuid_generate_v4(),
  community_id  uuid not null references public.communities (id) on delete cascade,
  name          text not null check (char_length(name) between 2 and 100),
  description   text check (char_length(description) <= 2000),
  starts_on     date not null,
  ends_on       date not null,
  sponsor       text check (char_length(sponsor) <= 200),
  prize         text check (char_length(prize) <= 1000),
  created_by    uuid references public.profiles (id) on delete set null,
  created_at    timestamptz not null default now(),
  constraint competitions_dates check (ends_on >= starts_on)
);

create index competitions_community_idx on public.competitions (community_id, starts_on);

create table public.competition_teams (
  id              uuid primary key default extensions.uuid_generate_v4(),
  competition_id  uuid not null references public.competitions (id) on delete cascade,
  name            text not null check (char_length(name) between 1 and 60)
);

create unique index competition_teams_name_idx on public.competition_teams (competition_id, lower(name));

-- One team per member per competition.
create table public.competition_entries (
  competition_id  uuid not null references public.competitions (id) on delete cascade,
  profile_id      uuid not null references public.profiles (id) on delete cascade,
  team_id         uuid not null references public.competition_teams (id) on delete cascade,
  joined_at       timestamptz not null default now(),
  primary key (competition_id, profile_id)
);

create index competition_entries_team_idx on public.competition_entries (team_id);

-- A team must belong to the entry's competition.
create or replace function public.check_competition_entry_team()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.competition_teams t
    where t.id = new.team_id and t.competition_id = new.competition_id
  ) then
    raise exception 'Team % is not in competition %', new.team_id, new.competition_id using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger competition_entry_team_check
  before insert or update on public.competition_entries
  for each row execute function public.check_competition_entry_team();

revoke execute on function public.check_competition_entry_team() from public, anon, authenticated;

-- Everything goes through endpoints that check who's asking, so no policies.
alter table public.competitions enable row level security;
alter table public.competition_teams enable row level security;
alter table public.competition_entries enable row level security;

-- Each team's approved trees in the competition (planted, donated and earned),
-- by quantity: trees its members logged for the competition's community or one
-- inside it, dated between the start and end dates (inclusive). One json
-- array, biggest first.
create or replace function public.competition_standings(p_competition_id uuid)
returns json
language sql
stable
set search_path = ''
as $$
  with recursive comp as (
    select * from public.competitions where id = p_competition_id
  ),
  scope as (
    select c.id, 0 as depth from public.communities c join comp on c.id = comp.community_id
    union all
    select c.id, scope.depth + 1
    from public.communities c
    join scope on c.parent_community_id = scope.id
    where scope.depth < 20
  ),
  team_trees as (
    select t.id as team_id, t.name,
      (select count(*) from public.competition_entries e where e.team_id = t.id) as members,
      coalesce((
        select sum(tr.quantity)
        from public.competition_entries e
        join public.trees tr on tr.planted_by = e.profile_id
        cross join comp
        where e.team_id = t.id
          and tr.review_status = 'approved'
          and tr.community_id in (select id from scope)
          and (tr.planted_at at time zone 'UTC')::date between comp.starts_on and comp.ends_on
      ), 0) as trees
    from public.competition_teams t
    where t.competition_id = p_competition_id
  )
  select coalesce(json_agg(json_build_object(
    'teamId', team_id, 'name', name, 'members', members, 'trees', trees
  ) order by trees desc, name), '[]'::json)
  from team_trees;
$$;

revoke execute on function public.competition_standings(uuid) from public, anon, authenticated;
