-- A monthly email reminding members who log earned trees (Ecosia and similar
-- apps) to log the month's trees. Sent by GET /api/cron/earned-reminders.
--
-- earned_tree_reminders: the member's choice, on /dashboard/profile. On by
--   default, but only members who have logged an earned tree get the email.
-- earned_reminder_sent_at: when the last one went, so a second run in the same
--   month (a retried cron) sends nothing.
alter table public.profiles
  add column earned_tree_reminders boolean not null default true,
  add column earned_reminder_sent_at timestamptz;

-- Who gets this month's reminder: members who want it, have logged an earned
-- tree before, haven't logged one in the last 20 days (they're up to date),
-- weren't reminded in the last 20 days, and have a confirmed email address.
create or replace function public.earned_tree_reminder_recipients()
returns table (profile_id uuid, email text, display_name text)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, u.email::text, p.display_name
  from public.profiles p
  join auth.users u on u.id = p.auth_user_id
  where p.earned_tree_reminders
    and u.email is not null
    and u.email_confirmed_at is not null
    and (p.earned_reminder_sent_at is null or p.earned_reminder_sent_at < now() - interval '20 days')
    and exists (
      select 1 from public.trees t where t.planted_by = p.id and t.source = 'earned'
    )
    and not exists (
      select 1 from public.trees t
      where t.planted_by = p.id and t.source = 'earned' and t.created_at > now() - interval '20 days'
    )
  order by p.id;
$$;

-- Returns email addresses: the service role (the cron endpoint) only.
revoke execute on function public.earned_tree_reminder_recipients() from public, anon, authenticated;
