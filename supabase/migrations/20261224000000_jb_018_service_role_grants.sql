-- JB-018: service_role is used only server-side for trusted admin and test
-- operations. RLS bypass does not grant table privileges by itself, so make
-- the grants explicit for this project's migrations.
grant usage on schema public to service_role;

grant all privileges on table public.marks, public.photos, public.allowed_users
  to service_role;

grant execute on function public.is_allowlisted() to service_role;
grant execute on function public.set_updated_at() to service_role;
grant execute on function public.lock_mark_audit_columns() to service_role;
grant execute on function public.enforce_photo_limit() to service_role;
grant execute on function public.get_creator_names(uuid[]) to service_role;
