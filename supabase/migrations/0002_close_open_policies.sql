-- Run after 0001. Turns on row level security for profiles and removes the
-- storage policies that gave every signed-in user every essay.

begin;

-- The old admin policy on profiles queries profiles, which Postgres rejects as
-- infinite recursion once row level security is on. This check avoids that.
create schema if not exists private;
grant usage on schema private to authenticated;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;
revoke all on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

drop policy if exists "Admins can view all profiles" on public.profiles;
drop policy if exists "admins read profiles" on public.profiles;
create policy "admins read profiles" on public.profiles
  for select to authenticated using ((select private.is_admin()));

alter table public.profiles enable row level security;

-- 0001 left delete and truncate granted.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated;

revoke all on public.submissions from anon, authenticated;
grant select, delete on public.submissions to authenticated;
grant insert (user_id, file_name, file_url, status) on public.submissions to authenticated;

-- 0001 added own-folder versions of these three.
drop policy if exists "Authenticated users can upload" on storage.objects;
drop policy if exists "Authenticated users can read" on storage.objects;
drop policy if exists "Authenticated users can delete" on storage.objects;

commit;
