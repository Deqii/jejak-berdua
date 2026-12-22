-- Run against a Supabase project after applying the JB-004 migration.
-- Uses fixed UUIDs inside a transaction and rolls back all fixtures.

begin;

insert into auth.users (id, email, aud, role, created_at, updated_at)
values
  ('00000000-0000-0000-0000-0000000000a1', 'partner-a@example.test', 'authenticated', 'authenticated', now(), now()),
  ('00000000-0000-0000-0000-0000000000b1', 'partner-b@example.test', 'authenticated', 'authenticated', now(), now()),
  ('00000000-0000-0000-0000-0000000000c1', 'stranger@example.test', 'authenticated', 'authenticated', now(), now());

insert into public.allowed_users (user_id, email)
values
  ('00000000-0000-0000-0000-0000000000a1', 'partner-a@example.test'),
  ('00000000-0000-0000-0000-0000000000b1', 'partner-b@example.test');

insert into storage.objects (bucket_id, name)
values ('photos', 'seed/test.jpg');

-- Partner A: allowlisted, can create marks, photos, and photo objects.
select set_config(
  'request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000a1","email":"partner-a@example.test","role":"authenticated"}',
  true
);
set local role authenticated;

do $$
declare
  mark_id uuid;
begin
  if (select count(*) from public.marks) <> 0 then
    raise exception 'allowlisted partner A should start with 0 marks';
  end if;

  insert into public.marks (lat, lng, nama_lokasi, tanggal_kunjungan, cerita)
  values (-6.1754, 106.8272, 'Monas', '2026-01-01', 'Pertama kali')
  returning id into mark_id;

  if mark_id is null then
    raise exception 'allowlisted partner A could not insert a mark';
  end if;

  insert into public.photos (mark_id, storage_path, caption, urutan)
  values (mark_id, 'a/photo-1.jpg', 'Foto pertama', 0);

  insert into storage.objects (bucket_id, name)
  values ('photos', 'a/photo-1.jpg');
end $$;

-- Partner B: allowlisted, can read A's records and write their own.
reset role;
select set_config(
  'request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000b1","email":"partner-b@example.test","role":"authenticated"}',
  true
);
set local role authenticated;

do $$
begin
  if (select count(*) from public.marks) <> 1 then
    raise exception 'allowlisted partner B should see 1 mark';
  end if;

  if (select count(*) from public.photos) <> 1 then
    raise exception 'allowlisted partner B should see 1 photo';
  end if;

  if (select count(*) from storage.objects) <> 2 then
    raise exception 'allowlisted partner B should see 2 photo objects';
  end if;

  insert into public.marks (lat, lng, nama_lokasi, tanggal_kunjungan, cerita)
  values (-6.2, 106.8167, 'Bundaran HI', '2026-02-14', 'Valentine');
end $$;

-- Stranger: authenticated but not allowlisted, sees nothing and cannot write.
reset role;
select set_config(
  'request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000c1","email":"stranger@example.test","role":"authenticated"}',
  true
);
set local role authenticated;

do $$
begin
  if (select count(*) from public.marks) <> 0 then
    raise exception 'non-allowlisted account should see 0 marks';
  end if;

  if (select count(*) from public.photos) <> 0 then
    raise exception 'non-allowlisted account should see 0 photos';
  end if;

  if (select count(*) from storage.objects) <> 0 then
    raise exception 'non-allowlisted account should see 0 photo objects';
  end if;

  begin
    insert into public.marks (lat, lng, nama_lokasi, tanggal_kunjungan)
    values (0, 0, 'Ditolak', '2026-01-01');
    raise exception 'non-allowlisted mark insert unexpectedly succeeded';
  exception when insufficient_privilege then
    null;
  end;

  begin
    insert into public.photos (mark_id, storage_path, urutan)
    select id, 'c/photo.jpg', 0 from public.marks limit 1;
    raise exception 'non-allowlisted photo insert unexpectedly succeeded';
  exception when insufficient_privilege then
    null;
  end;

  begin
    insert into storage.objects (bucket_id, name)
    values ('photos', 'c/photo.jpg');
    raise exception 'non-allowlisted photo upload unexpectedly succeeded';
  exception when insufficient_privilege then
    null;
  end;
end $$;

-- Unauthenticated: anon gets nothing.
reset role;
select set_config('request.jwt.claims', '', true);
set local role anon;

do $$
begin
  if (select count(*) from storage.objects) <> 0 then
    raise exception 'anonymous account should see 0 photo objects';
  end if;

  begin
    perform 1 from public.marks limit 1;
    raise exception 'anonymous mark select unexpectedly succeeded';
  exception when insufficient_privilege then
    null;
  end;

  begin
    perform 1 from public.photos limit 1;
    raise exception 'anonymous photo select unexpectedly succeeded';
  exception when insufficient_privilege then
    null;
  end;
end $$;

reset role;
rollback;
