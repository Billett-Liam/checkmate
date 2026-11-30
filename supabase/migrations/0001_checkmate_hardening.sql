-- Run once in the Supabase SQL editor BEFORE deploying the matching code.
-- The Stripe webhook needs grant_credit(): until it exists, credit purchases
-- return 500 and Stripe keeps retrying, so nothing is lost but credits wait.
-- Assumes row level security is already on for profiles and submissions.

begin;

-- One row per fulfilled checkout, so a redelivered event can't grant twice.
create table if not exists public.fulfilled_checkouts (
  session_id text primary key,
  user_id uuid not null,
  created_at timestamptz not null default now()
);
alter table public.fulfilled_checkouts enable row level security;
revoke all on public.fulfilled_checkouts from anon, authenticated;

create or replace function public.grant_credit(p_session_id text, p_user_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.fulfilled_checkouts (session_id, user_id)
  values (p_session_id, p_user_id)
  on conflict do nothing;
  if not found then
    return false;
  end if;
  update public.profiles set credits = coalesce(credits, 0) + 1 where id = p_user_id;
  if not found then
    raise exception 'profile % not found', p_user_id;
  end if;
  return true;
end;
$$;
revoke all on function public.grant_credit(text, uuid) from public, anon, authenticated;
grant execute on function public.grant_credit(text, uuid) to service_role;

-- A server that dies mid-scan leaves the row "processing" and the scan spent.
alter table public.submissions add column if not exists charge text;
alter table public.submissions add column if not exists claimed_at timestamptz;

-- Claim the document, spend the scan and record what was spent, all or nothing.
-- Returns pro, credit or daily; 'limit' when nothing is left; null when the
-- document isn't this user's or isn't waiting.
create or replace function public.reserve_scan(p_submission_id uuid, p_user_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_today date := (now() at time zone 'utc')::date;
  v_plan text;
  v_credits integer;
  v_used integer;
  v_charge text;
begin
  perform 1 from public.submissions
  where id = p_submission_id and user_id = p_user_id and status = 'pending'
  for update;
  if not found then
    return null;
  end if;

  select plan, coalesce(credits, 0),
         case when last_scan_date::text = v_today::text then coalesce(daily_scans_used, 0) else 0 end
  into v_plan, v_credits, v_used
  from public.profiles where id = p_user_id for update;
  if not found then
    raise exception 'profile not found';
  end if;

  if v_plan = 'pro' then
    v_charge := 'pro';
  elsif v_credits > 0 then
    v_charge := 'credit';
    update public.profiles set credits = v_credits - 1 where id = p_user_id;
  elsif v_used < 1 then
    v_charge := 'daily';
    update public.profiles set daily_scans_used = v_used + 1, last_scan_date = v_today where id = p_user_id;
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

-- End a scan and give back what it spent. Safe to repeat: only a row still
-- processing is refunded. A free scan is only returned on the day it was spent.
create or replace function public.fail_scan(p_submission_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid;
  v_charge text;
  v_claimed timestamptz;
begin
  select user_id, charge, claimed_at into v_user, v_charge, v_claimed
  from public.submissions
  where id = p_submission_id and status = 'processing' for update;
  if not found then
    return false;
  end if;
  update public.submissions set status = 'error', charge = null where id = p_submission_id;
  if v_charge = 'credit' then
    update public.profiles set credits = coalesce(credits, 0) + 1 where id = v_user;
  elsif v_charge = 'daily' then
    update public.profiles set daily_scans_used = greatest(0, coalesce(daily_scans_used, 0) - 1)
    where id = v_user and last_scan_date::text = (v_claimed at time zone 'utc')::date::text;
  end if;
  return true;
end;
$$;

create or replace function public.expire_stale_scans(p_user_id uuid)
returns integer
language sql
security definer
set search_path = ''
as $$
  select count(*)::integer from (
    select public.fail_scan(id) as ended from public.submissions
    where user_id = p_user_id and status = 'processing'
      and coalesce(claimed_at, created_at) < now() - interval '10 minutes'
  ) t where t.ended;
$$;

revoke all on function public.reserve_scan(uuid, uuid), public.fail_scan(uuid), public.expire_stale_scans(uuid)
  from public, anon, authenticated;
grant execute on function public.reserve_scan(uuid, uuid), public.fail_scan(uuid), public.expire_stale_scans(uuid)
  to service_role;

-- Users may rename themselves, not change their plan, credits or role.
revoke insert, update on public.profiles from anon, authenticated;
grant update (full_name) on public.profiles to authenticated;

-- Users may queue a document, not write their own scores or reset a scan.
revoke insert, update on public.submissions from anon, authenticated;
grant insert (user_id, file_name, file_url, status) on public.submissions to authenticated;

-- Essays must not be readable by anyone holding the link.
update storage.buckets
set public = false, file_size_limit = 10485760, allowed_mime_types = array['application/pdf']
where id = 'submissions';

drop policy if exists "checkmate own files insert" on storage.objects;
create policy "checkmate own files insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'submissions' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "checkmate own files select" on storage.objects;
create policy "checkmate own files select" on storage.objects for select to authenticated
  using (bucket_id = 'submissions' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "checkmate own files delete" on storage.objects;
create policy "checkmate own files delete" on storage.objects for delete to authenticated
  using (bucket_id = 'submissions' and (storage.foldername(name))[1] = (select auth.uid())::text);

commit;

-- Then review existing policies: any older policy on storage.objects, profiles
-- or submissions that is broader than "own rows" still applies alongside these.
