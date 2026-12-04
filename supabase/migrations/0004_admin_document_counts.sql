-- Run after 0003. The admin page counts everyone's documents, but row level
-- security only lets a user read their own submissions, so admins saw 0 for
-- everyone else. This gives admins the status and score of every document,
-- without the file names or reports (those contain people's essays).

begin;

create or replace function public.admin_submissions()
returns table (user_id uuid, status text, ai_score double precision)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (select private.is_admin()) then
    raise exception 'admins only' using errcode = '42501';
  end if;
  return query
    select s.user_id, s.status::text, s.ai_score::double precision
    from public.submissions s;
end;
$$;
revoke all on function public.admin_submissions() from public, anon;
grant execute on function public.admin_submissions() to authenticated;

commit;
