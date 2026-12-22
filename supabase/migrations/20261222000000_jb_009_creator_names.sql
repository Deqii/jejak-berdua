create or replace function public.get_creator_names(user_ids uuid[])
returns table (user_id uuid, display_name text)
language sql
stable
security definer
set search_path = ''
as $$
  select
    u.id as user_id,
    coalesce(
      nullif(btrim(u.raw_user_meta_data ->> 'full_name'), ''),
      nullif(btrim(u.raw_user_meta_data ->> 'name'), ''),
      nullif(btrim(split_part(u.email, '@', 1)), '')
    ) as display_name
  from auth.users u
  where u.id = any(user_ids)
    and public.is_allowlisted();
$$;

revoke all on function public.get_creator_names(uuid[]) from public, anon;
grant execute on function public.get_creator_names(uuid[]) to authenticated;
