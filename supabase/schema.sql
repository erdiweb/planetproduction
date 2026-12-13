-- Planet Production: skema database untuk Supabase.
-- Jalankan sekali di Supabase: SQL Editor > New query > tempel semua isi file ini > Run.
-- Aman dijalankan ulang.

-- Nomor nota berurutan: PP/2026/12/0001
create sequence if not exists public.nota_seq;

create table if not exists public.jadwal (
  id uuid primary key default gen_random_uuid(),
  nomor_nota text not null unique default (
    'PP/' || to_char(now() at time zone 'Asia/Jakarta', 'YYYY/MM') || '/'
    || lpad(nextval('public.nota_seq')::text, 4, '0')
  ),
  penyewa text not null,
  telepon text,
  lokasi text,
  mulai date not null,
  selesai date not null,
  items jsonb not null default '[]'::jsonb,
  catatan text,
  foto_nota text[] not null default '{}',
  dibuat timestamptz not null default now(),
  diubah timestamptz not null default now(),
  dibuat_oleh uuid default auth.uid() references auth.users (id) on delete set null,
  constraint tanggal_urut check (selesai >= mulai)
);

create index if not exists jadwal_tanggal_idx on public.jadwal (mulai, selesai);

-- Isi kolom diubah otomatis setiap kali jadwal diedit.
create or replace function public.set_diubah() returns trigger
language plpgsql as $$
begin
  new.diubah := now();
  return new;
end $$;

drop trigger if exists jadwal_set_diubah on public.jadwal;
create trigger jadwal_set_diubah before update on public.jadwal
  for each row execute function public.set_diubah();

-- Hanya anggota tim yang sudah login yang boleh membaca dan mengubah jadwal.
alter table public.jadwal enable row level security;

drop policy if exists "tim bisa semua" on public.jadwal;
create policy "tim bisa semua" on public.jadwal
  for all to authenticated using (true) with check (true);

grant select, insert, update, delete on public.jadwal to authenticated;
grant usage on sequence public.nota_seq to authenticated;

-- Tempat foto nota (privat).
insert into storage.buckets (id, name, public)
values ('nota', 'nota', false)
on conflict (id) do nothing;

drop policy if exists "tim lihat nota" on storage.objects;
create policy "tim lihat nota" on storage.objects
  for select to authenticated using (bucket_id = 'nota');

drop policy if exists "tim unggah nota" on storage.objects;
create policy "tim unggah nota" on storage.objects
  for insert to authenticated with check (bucket_id = 'nota');

drop policy if exists "tim ubah nota" on storage.objects;
create policy "tim ubah nota" on storage.objects
  for update to authenticated using (bucket_id = 'nota');

drop policy if exists "tim hapus nota" on storage.objects;
create policy "tim hapus nota" on storage.objects
  for delete to authenticated using (bucket_id = 'nota');
