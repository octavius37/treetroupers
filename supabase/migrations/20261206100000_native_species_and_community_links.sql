-- Native species per community, a Native Planter badge, and useful links on
-- communities.
--
-- 1. Six native Dutch trees the species table didn't have yet.
-- 2. communities.native_species_ids: the trees native to that community's
--    area. A community with an empty list uses the nearest community above it
--    that has one (Lombok uses Utrecht's), so only regions need a list.
--    native_species_for() applies that rule; the app mirrors it in
--    shared/utils/communities.ts (nativeSpeciesIds).
-- 3. communities.useful_links: [{ "label": "...", "url": "https://..." }],
--    shown on the community page along with those of the communities above it.
-- 4. A `native_trees` badge criterion (approved planted trees whose species is
--    native to the tree's community) and the Native Planter badge.
--    BADGE_CRITERIA in shared/utils/badgeCriteria.ts mirrors the list.
-- 5. Starting native lists for the Netherlands, Utrecht and The Hague, where
--    those communities exist. Admins edit them on /cms/communities.

-- 1. ---------------------------------------------------------------------------
insert into public.tree_species (common_name, scientific_name, description)
select v.common_name, v.scientific_name, v.description
from (values
  ('Fluttering Elm', 'Ulmus laevis', 'Native elm of wet river clay, fairly resistant to Dutch elm disease.'),
  ('Field Elm', 'Ulmus minor', 'Native elm of the dunes and river clay.'),
  ('Bird Cherry', 'Prunus padus', 'Small native tree of damp soils with white flower spikes in spring.'),
  ('Crack Willow', 'Salix fragilis', 'Native riverside willow, often pollarded.'),
  ('Holly', 'Ilex aquifolium', 'Native evergreen of woodland, including the dune woods.'),
  ('Wild Service Tree', 'Sorbus torminalis', 'Rare native tree of old woodland.')
) as v(common_name, scientific_name, description)
where not exists (
  select 1 from public.tree_species s where lower(s.scientific_name) = lower(v.scientific_name)
);

-- 2. and 3. ---------------------------------------------------------------------
alter table public.communities
  add column native_species_ids uuid[] not null default '{}',
  add column useful_links jsonb not null default '[]'
    check (jsonb_typeof(useful_links) = 'array');

-- The native list that applies to a community: its own, or else the nearest
-- community above it with one. Empty when none has a list.
create or replace function public.native_species_for(p_community_id uuid)
returns uuid[]
language sql
stable
set search_path = ''
as $$
  with recursive chain as (
    select c.id, c.parent_community_id, c.native_species_ids, 0 as depth
    from public.communities c
    where c.id = p_community_id
    union all
    select p.id, p.parent_community_id, p.native_species_ids, chain.depth + 1
    from public.communities p
    join chain on p.id = chain.parent_community_id
    -- The schema doesn't forbid a cycle.
    where chain.depth < 20
  )
  select coalesce(
    (select native_species_ids from chain
     where cardinality(native_species_ids) > 0
     order by depth
     limit 1),
    '{}'
  );
$$;

revoke execute on function public.native_species_for(uuid) from public, anon, authenticated;

-- 4. ---------------------------------------------------------------------------
alter table public.rewards drop constraint rewards_criteria_check;
alter table public.rewards add constraint rewards_criteria_check
  check (criteria in (
    'planted_trees', 'trees', 'donated_trees', 'earned_trees', 'streaks',
    'suggestions', 'species', 'communities_founded', 'likes_given', 'native_trees'
  ));

-- As in 20261125140000_achievement_badges_and_pause_discounts.sql, plus
-- native_trees.
create or replace function public.badge_progress(p_profile_id uuid)
returns json
language sql
stable
set search_path = ''
as $$
  select json_build_object(
    'planted_trees', (
      select count(*) from public.trees
      where planted_by = p_profile_id and review_status = 'approved' and source = 'planted'
    ),
    'trees', (
      select coalesce(sum(quantity), 0) from public.trees
      where planted_by = p_profile_id and review_status = 'approved'
    ),
    'donated_trees', (
      select count(*) from public.trees
      where planted_by = p_profile_id and review_status = 'approved' and source = 'donated'
    ),
    'earned_trees', (
      select count(*) from public.trees
      where planted_by = p_profile_id and review_status = 'approved' and source = 'earned'
    ),
    'streaks', (
      select greatest(coalesce(sum(sign(points)), 0), 0) from public.point_events
      where profile_id = p_profile_id and action_type = 'streak_bonus'
    ),
    'suggestions', (
      select count(*) from public.planting_suggestions where suggested_by = p_profile_id
    ),
    'species', (
      select count(distinct species_id) from public.trees
      where planted_by = p_profile_id and review_status = 'approved' and source = 'planted' and species_id is not null
    ),
    'communities_founded', (
      select count(*) from public.community_requests
      where requested_by = p_profile_id and status = 'approved'
    ),
    'likes_given', (
      select count(*) from public.post_likes where profile_id = p_profile_id
    ),
    -- Approved planted trees of a species native to the tree's community. A
    -- tree logged without a community has nothing to be native to.
    'native_trees', (
      select count(*) from public.trees t
      where t.planted_by = p_profile_id and t.review_status = 'approved' and t.source = 'planted'
        and t.species_id is not null and t.community_id is not null
        and t.species_id = any(public.native_species_for(t.community_id))
    )
  );
$$;

revoke execute on function public.badge_progress(uuid) from public, anon, authenticated;

insert into public.rewards (title, description, points_required, type, criteria, criteria_count)
select 'Native Planter', '3 planted trees of a species native to your community.', 0, 'badge', 'native_trees', 3
where not exists (
  select 1 from public.rewards r where r.type = 'badge' and lower(r.title) = 'native planter'
);

-- 5. ---------------------------------------------------------------------------
-- Starting lists, matched by scientific name. Sources: the Benelux list of
-- native trees and shrubs, the Utrecht province "Landschapswijzer" (river
-- clay and peat) and the habitat description of natural dune woods (coast).
-- Communities are found by slug or name, so a missing one is simply skipped.
create temporary table native_defaults (region text, scientific_name text) on commit drop;
insert into native_defaults (region, scientific_name) values
  -- The Netherlands: trees (and tree-sized shrubs) native to the country.
  ('nl', 'Quercus robur'), ('nl', 'Quercus petraea'), ('nl', 'Betula pendula'),
  ('nl', 'Betula pubescens'), ('nl', 'Tilia cordata'), ('nl', 'Tilia platyphyllos'),
  ('nl', 'Fagus sylvatica'), ('nl', 'Alnus glutinosa'), ('nl', 'Populus tremula'),
  ('nl', 'Populus nigra'), ('nl', 'Fraxinus excelsior'), ('nl', 'Acer campestre'),
  ('nl', 'Carpinus betulus'), ('nl', 'Crataegus monogyna'), ('nl', 'Corylus avellana'),
  ('nl', 'Prunus spinosa'), ('nl', 'Juniperus communis'), ('nl', 'Taxus baccata'),
  ('nl', 'Malus sylvestris'), ('nl', 'Salix caprea'), ('nl', 'Salix alba'),
  ('nl', 'Salix fragilis'), ('nl', 'Sorbus aucuparia'), ('nl', 'Sorbus torminalis'),
  ('nl', 'Prunus avium'), ('nl', 'Prunus padus'), ('nl', 'Ulmus glabra'),
  ('nl', 'Ulmus laevis'), ('nl', 'Ulmus minor'), ('nl', 'Pinus sylvestris'),
  ('nl', 'Ilex aquifolium'),
  -- Utrecht: river clay and peat.
  ('utrecht', 'Quercus robur'), ('utrecht', 'Alnus glutinosa'), ('utrecht', 'Fraxinus excelsior'),
  ('utrecht', 'Salix alba'), ('utrecht', 'Salix fragilis'), ('utrecht', 'Populus nigra'),
  ('utrecht', 'Ulmus laevis'), ('utrecht', 'Acer campestre'), ('utrecht', 'Carpinus betulus'),
  ('utrecht', 'Tilia cordata'), ('utrecht', 'Crataegus monogyna'), ('utrecht', 'Corylus avellana'),
  ('utrecht', 'Prunus padus'), ('utrecht', 'Prunus avium'), ('utrecht', 'Malus sylvestris'),
  -- The Hague: coastal dunes and the peat behind them.
  ('hague', 'Quercus robur'), ('hague', 'Betula pendula'), ('hague', 'Betula pubescens'),
  ('hague', 'Sorbus aucuparia'), ('hague', 'Ulmus minor'), ('hague', 'Populus tremula'),
  ('hague', 'Salix alba'), ('hague', 'Salix caprea'), ('hague', 'Alnus glutinosa'),
  ('hague', 'Crataegus monogyna'), ('hague', 'Prunus spinosa'), ('hague', 'Ilex aquifolium');

update public.communities c
set native_species_ids = (
  select array_agg(s.id order by s.common_name)
  from native_defaults d
  join public.tree_species s on lower(s.scientific_name) = lower(d.scientific_name)
  where d.region = case
    when c.slug in ('netherlands', 'nederland', 'the-netherlands') then 'nl'
    when c.slug = 'utrecht' then 'utrecht'
    else 'hague'
  end
)
where cardinality(c.native_species_ids) = 0
  and (
    c.slug in ('netherlands', 'nederland', 'the-netherlands', 'utrecht')
    or c.slug in ('the-hague', 'den-haag', 'denhaag', 'hague')
    or c.name ilike any (array['%hague%', '%den haag%', '%gravenhage%'])
  );

-- The Hague's free-tree scheme, run with Duurzaam Den Haag.
update public.communities
set useful_links = useful_links || jsonb_build_array(jsonb_build_object(
  'label', 'Free trees from the gemeente (Bomen voor Den Haag)',
  'url', 'https://www.bomenvoordenhaag.nl'
))
where (slug in ('the-hague', 'den-haag', 'denhaag', 'hague')
       or name ilike any (array['%hague%', '%den haag%', '%gravenhage%']))
  and not useful_links @> '[{"url": "https://www.bomenvoordenhaag.nl"}]';
