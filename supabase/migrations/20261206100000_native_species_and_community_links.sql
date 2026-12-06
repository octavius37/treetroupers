-- Native species per community, a Native Planter badge, and useful links on
-- communities.
--
-- 1. Native trees of the current communities that the species table didn't
--    have yet (European, North American and south-east Queensland).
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
-- 5. Starting native lists and links for The Hague, London, New York and
--    Brisbane, where those communities exist. "Global" gets no list: nothing
--    is native everywhere. Admins edit both on /cms/communities.

-- 1. ---------------------------------------------------------------------------
insert into public.tree_species (common_name, scientific_name, description)
select v.common_name, v.scientific_name, v.description
from (values
  -- Europe
  ('Fluttering Elm', 'Ulmus laevis', 'Native elm of wet river clay, fairly resistant to Dutch elm disease.'),
  ('Field Elm', 'Ulmus minor', 'Native elm of the dunes and river clay.'),
  ('Bird Cherry', 'Prunus padus', 'Small native tree of damp soils with white flower spikes in spring.'),
  ('Crack Willow', 'Salix fragilis', 'Native riverside willow, often pollarded.'),
  ('Holly', 'Ilex aquifolium', 'Native evergreen of woodland, including the dune woods.'),
  ('Wild Service Tree', 'Sorbus torminalis', 'Rare native tree of old woodland.'),
  -- North-eastern North America
  ('Black Gum', 'Nyssa sylvatica', 'Native of wet sites with brilliant red autumn colour.'),
  ('Swamp White Oak', 'Quercus bicolor', 'Native oak that copes with wet and dry soils.'),
  ('Serviceberry', 'Amelanchier canadensis', 'Small native tree with white spring flowers and berries birds love.'),
  -- South-east Queensland
  ('Hoop Pine', 'Araucaria cunninghamii', 'One of the few conifers native to south-east Queensland.'),
  ('Brush Box', 'Lophostemon confertus', 'Large native tree with pink upper bark, common on Brisbane streets.'),
  ('Tuckeroo', 'Cupaniopsis anacardioides', 'Small native coastal tree with orange fruit for birds.'),
  ('Forest Red Gum', 'Eucalyptus tereticornis', 'Native eucalypt, a key food tree for koalas.'),
  ('Spotted Gum', 'Corymbia citriodora', 'Tall native gum with dappled bark; food and nesting for wildlife.'),
  ('Tallowwood', 'Eucalyptus microcorys', 'Tall native eucalypt of south-east Queensland, favoured by koalas.'),
  ('Moreton Bay Fig', 'Ficus macrophylla', 'Huge native fig for large spaces; fruit feeds birds and flying foxes.'),
  ('Silky Oak', 'Grevillea robusta', 'Native tree with golden-orange flowers rich in nectar.'),
  ('Illawarra Flame Tree', 'Brachychiton acerifolius', 'Native rainforest tree with bright red summer flowers.'),
  ('Broad-leaved Paperbark', 'Melaleuca quinquenervia', 'Native wetland tree with papery bark and nectar-rich flowers.'),
  ('Weeping Bottlebrush', 'Melaleuca viminalis', 'Small native creek-side tree with red flowers for birds.'),
  ('Lemon Myrtle', 'Backhousia citriodora', 'Small native rainforest tree with lemon-scented leaves.'),
  ('Blueberry Ash', 'Elaeocarpus reticulatus', 'Small native tree with fringed flowers and blue berries.')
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
-- Starting lists, matched by scientific name, and communities by slug or name,
-- so a community that doesn't exist is simply skipped. Sources:
-- The Hague: the habitat description of natural dune woods and the Benelux
--   list of native trees.
-- London: the Woodland Trust's and RHS lists of British native trees (Scots
--   pine left out: native to Scotland only).
-- New York: NYC Parks' forest species list and the list of New York City's
--   native trees.
-- Brisbane: Brisbane City Council's tree lists and the flora of Brisbane.
-- Ash is left out everywhere: ash dieback and the emerald ash borer kill most
-- young ash trees.
create temporary table native_defaults (region text, scientific_name text) on commit drop;
insert into native_defaults (region, scientific_name)
select 'hague', unnest(array[
  'Quercus robur', 'Betula pendula', 'Betula pubescens', 'Sorbus aucuparia', 'Ulmus minor',
  'Populus tremula', 'Salix alba', 'Salix caprea', 'Alnus glutinosa', 'Crataegus monogyna',
  'Prunus spinosa', 'Ilex aquifolium'])
union all
select 'london', unnest(array[
  'Quercus robur', 'Quercus petraea', 'Betula pendula', 'Betula pubescens', 'Fagus sylvatica',
  'Carpinus betulus', 'Acer campestre', 'Tilia cordata', 'Tilia platyphyllos', 'Alnus glutinosa',
  'Populus tremula', 'Populus nigra', 'Crataegus monogyna', 'Corylus avellana', 'Prunus spinosa',
  'Ilex aquifolium', 'Taxus baccata', 'Malus sylvestris', 'Prunus avium', 'Prunus padus',
  'Sorbus aucuparia', 'Sorbus aria', 'Sorbus torminalis', 'Salix caprea', 'Salix alba',
  'Salix fragilis', 'Ulmus glabra', 'Ulmus minor', 'Juniperus communis'])
union all
select 'new-york', unnest(array[
  'Acer rubrum', 'Acer saccharinum', 'Acer saccharum', 'Fagus grandifolia', 'Carpinus caroliniana',
  'Liquidambar styraciflua', 'Platanus occidentalis', 'Tilia americana', 'Prunus serotina',
  'Juglans nigra', 'Quercus palustris', 'Quercus rubra', 'Quercus alba', 'Quercus bicolor',
  'Liriodendron tulipifera', 'Pinus strobus', 'Cornus florida', 'Nyssa sylvatica',
  'Amelanchier canadensis'])
union all
select 'brisbane', unnest(array[
  'Araucaria cunninghamii', 'Lophostemon confertus', 'Cupaniopsis anacardioides',
  'Eucalyptus tereticornis', 'Corymbia citriodora', 'Eucalyptus microcorys', 'Ficus macrophylla',
  'Grevillea robusta', 'Brachychiton acerifolius', 'Melaleuca quinquenervia',
  'Melaleuca viminalis', 'Backhousia citriodora', 'Elaeocarpus reticulatus']);

create temporary table community_regions on commit drop as
select c.id, case
    when lower(c.slug) in ('the-hague', 'den-haag', 'denhaag') or c.name ilike any (array['%hague%', '%den haag%']) then 'hague'
    when lower(c.slug) = 'london' or lower(c.name) = 'london' then 'london'
    when lower(c.slug) in ('new-york', 'new-york-city', 'nyc') or lower(c.name) in ('new york', 'new york city') then 'new-york'
    when lower(c.slug) = 'brisbane' or lower(c.name) = 'brisbane' then 'brisbane'
  end as region
from public.communities c;

update public.communities c
set native_species_ids = (
  select array_agg(s.id order by s.common_name)
  from native_defaults d
  join public.tree_species s on lower(s.scientific_name) = lower(d.scientific_name)
  where d.region = r.region
)
from community_regions r
where r.id = c.id and r.region is not null and cardinality(c.native_species_ids) = 0;

-- Local schemes for getting trees and greening streets.
update public.communities c
set useful_links = l.links
from community_regions r, (values
  ('hague', '[
    {"label": "Free trees from the gemeente (Bomen voor Den Haag)", "url": "https://duurzaamdenhaag.nl/projecten/bomen-voor-den-haag"},
    {"label": "Façade and tree-bed gardens (gemeente Den Haag)", "url": "https://www.denhaag.nl/nl/natuur-en-milieu/groen-en-bomen/gevel-en-boomtuintjes/"}
  ]'::jsonb),
  ('london', '[
    {"label": "Free trees for schools and communities (Woodland Trust)", "url": "https://www.woodlandtrust.org.uk/plant-trees/schools-and-communities/"},
    {"label": "Trees and woodlands (Mayor of London)", "url": "https://www.london.gov.uk/programmes-strategies/environment-and-climate-change/parks-green-spaces-and-biodiversity/trees-and-woodlands"}
  ]'::jsonb),
  ('new-york', '[
    {"label": "Street tree planting (NYC Parks)", "url": "https://www.nycgovparks.org/trees/street-tree-planting"}
  ]'::jsonb),
  ('brisbane', '[
    {"label": "Free Native Plants program (Brisbane City Council)", "url": "https://www.brisbane.qld.gov.au/clean-and-green/green-home-and-community/sustainable-gardening/free-native-plants-program"}
  ]'::jsonb)
) as l(region, links)
where r.id = c.id and r.region = l.region and c.useful_links = '[]'::jsonb;
