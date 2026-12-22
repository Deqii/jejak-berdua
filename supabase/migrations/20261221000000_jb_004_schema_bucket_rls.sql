create table public.allowed_users (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users (id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now()
);

create unique index allowed_users_email_lower_idx on public.allowed_users (lower(email));

alter table public.allowed_users enable row level security;

create table public.marks (
  id uuid primary key default gen_random_uuid(),
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  nama_lokasi text not null check (length(btrim(nama_lokasi)) > 0),
  tanggal_kunjungan date not null,
  cerita text not null default '',
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index marks_tanggal_kunjungan_idx on public.marks (tanggal_kunjungan);

create table public.photos (
  id uuid primary key default gen_random_uuid(),
  mark_id uuid not null references public.marks (id) on delete cascade,
  storage_path text not null unique,
  caption text,
  urutan integer not null check (urutan >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (mark_id, urutan)
);

create index photos_mark_id_idx on public.photos (mark_id);

create or replace function public.is_allowlisted()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.allowed_users au
    where au.user_id = (select auth.uid())
       or lower(au.email) = lower(coalesce((select auth.jwt()) ->> 'email', ''))
  );
$$;

revoke all on function public.is_allowlisted() from public, anon;
grant execute on function public.is_allowlisted() to authenticated;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger marks_set_updated_at
  before update on public.marks
  for each row execute function public.set_updated_at();

create trigger photos_set_updated_at
  before update on public.photos
  for each row execute function public.set_updated_at();

create or replace function public.lock_mark_audit_columns()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.created_by = old.created_by;
  new.created_at = old.created_at;
  return new;
end;
$$;

create trigger marks_lock_audit_columns
  before update on public.marks
  for each row execute function public.lock_mark_audit_columns();

create or replace function public.enforce_photo_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  existing integer;
begin
  select count(*) into existing from public.photos where mark_id = new.mark_id;

  if existing >= 20 then
    raise exception 'A memory can have at most 20 photos'
      using errcode = 'check_violation';
  end if;

  return new;
end;
$$;

create trigger photos_enforce_limit
  before insert on public.photos
  for each row execute function public.enforce_photo_limit();

alter table public.marks enable row level security;
alter table public.photos enable row level security;

revoke all on public.marks, public.photos from anon;
revoke all on public.allowed_users from anon, authenticated;
grant select, insert, update, delete on public.marks, public.photos to authenticated;

create policy "allowlisted can read marks"
  on public.marks for select to authenticated
  using (public.is_allowlisted());

create policy "allowlisted can add marks"
  on public.marks for insert to authenticated
  with check (public.is_allowlisted() and created_by = (select auth.uid()));

create policy "allowlisted can edit marks"
  on public.marks for update to authenticated
  using (public.is_allowlisted())
  with check (public.is_allowlisted());

create policy "allowlisted can delete marks"
  on public.marks for delete to authenticated
  using (public.is_allowlisted());

create policy "allowlisted can read photos"
  on public.photos for select to authenticated
  using (public.is_allowlisted());

create policy "allowlisted can add photos"
  on public.photos for insert to authenticated
  with check (public.is_allowlisted());

create policy "allowlisted can edit photos"
  on public.photos for update to authenticated
  using (public.is_allowlisted())
  with check (public.is_allowlisted());

create policy "allowlisted can delete photos"
  on public.photos for delete to authenticated
  using (public.is_allowlisted());

insert into storage.buckets (id, name, public)
values ('photos', 'photos', false)
on conflict (id) do update set public = false;

create policy "allowlisted can read photo objects"
  on storage.objects for select to authenticated
  using (bucket_id = 'photos' and public.is_allowlisted());

create policy "allowlisted can upload photo objects"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and public.is_allowlisted());

create policy "allowlisted can replace photo objects"
  on storage.objects for update to authenticated
  using (bucket_id = 'photos' and public.is_allowlisted())
  with check (bucket_id = 'photos' and public.is_allowlisted());

create policy "allowlisted can delete photo objects"
  on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and public.is_allowlisted());
