-- Run after 0002, BEFORE deploying the matching code.
-- Replaces the free daily scan with one free credit per account: new accounts
-- get it when their profile is created, and existing accounts get it once here.

begin;

-- One row per account given its free credit, so it can't be granted twice.
create table if not exists public.signup_credits (
  user_id uuid primary key,
  granted_at timestamptz not null default now()
);
alter table public.signup_credits enable row level security;
revoke all on public.signup_credits from anon, authenticated;

create or replace function public.grant_signup_credit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.signup_credits (user_id) values (new.id)
  on conflict do nothing;
  if found then
    update public.profiles set credits = coalesce(credits, 0) + 1 where id = new.id;
  end if;
  return null;
end;
$$;
revoke all on function public.grant_signup_credit() from public, anon, authenticated;

drop trigger if exists grant_signup_credit on public.profiles;
create trigger grant_signup_credit
  after insert on public.profiles
  for each row execute function public.grant_signup_credit();

-- Existing accounts lose the daily scan, so each gets the same one credit.
with granted as (
  insert into public.signup_credits (user_id)
  select id from public.profiles
  on conflict do nothing
  returning user_id
)
update public.profiles p
set credits = coalesce(p.credits, 0) + 1
from granted g
where p.id = g.user_id;

-- Same as 0001, without the free daily scan.
create or replace function public.reserve_scan(p_submission_id uuid, p_user_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_plan text;
  v_credits integer;
  v_charge text;
begin
  perform 1 from public.submissions
  where id = p_submission_id and user_id = p_user_id and status = 'pending'
  for update;
  if not found then
    return null;
  end if;

  select plan, coalesce(credits, 0)
  into v_plan, v_credits
  from public.profiles where id = p_user_id for update;
  if not found then
    raise exception 'profile not found';
  end if;

  if v_plan = 'pro' then
    v_charge := 'pro';
  elsif v_credits > 0 then
    v_charge := 'credit';
    update public.profiles set credits = v_credits - 1 where id = p_user_id;
  else
    update public.submissions set status = 'error', charge = null where id = p_submission_id;
    return 'limit';
  end if;

  update public.submissions
  set status = 'processing', charge = v_charge, claimed_at = now()
  where id = p_submission_id;
  return v_charge;
end;
$$;
-- create or replace keeps 0001's grants; restated in case they were changed.
revoke all on function public.reserve_scan(uuid, uuid) from public, anon, authenticated;
grant execute on function public.reserve_scan(uuid, uuid) to service_role;

-- fail_scan still refunds a 'daily' scan that was running when this ran.
-- daily_scans_used and last_scan_date are no longer used but are kept.

commit;
