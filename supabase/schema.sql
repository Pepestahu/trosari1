-- Skema & Kebijakan RLS Padukuhan Trosari 1 untuk Supabase
-- Jalankan di Supabase SQL Editor apabila tabel atau izin akses anon/authenticated belum diatur.

create table if not exists public.wisata (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  kategori text not null default 'Wisata Alam',
  jam_kunjungan text not null default '06.00 – 18.00 WIB',
  ringkasan text not null default '',
  deskripsi text not null default '',
  fasilitas text not null default '',
  foto_url text not null default '',
  maps_url text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.umkm (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  kategori text not null default 'UMKM Lokal',
  ringkasan text not null default '',
  deskripsi text not null default '',
  foto_url text not null default '',
  whatsapp_url text not null default '',
  is_unggulan boolean not null default false,
  katalog jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.lokasi_penting (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  kategori text not null default 'Fasilitas Umum',
  ringkasan text not null default '',
  deskripsi text not null default '',
  alamat text not null default '',
  foto_url text not null default '',
  maps_url text not null default '',
  is_unggulan boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.artikel (
  id uuid primary key default gen_random_uuid(),
  judul text not null,
  kategori text not null default 'Kegiatan Warga',
  tanggal date not null default current_date,
  ringkasan text not null default '',
  isi text not null default '',
  foto_url text not null default '',
  created_at timestamptz not null default now()
);

-- Hak akses dasar untuk peran anon (baca publik) & authenticated (kelola admin)
grant usage on schema public to anon, authenticated;
grant select on public.wisata, public.umkm, public.lokasi_penting, public.artikel to anon;
grant all on public.wisata, public.umkm, public.lokasi_penting, public.artikel to authenticated;

alter table public.wisata enable row level security;
alter table public.umkm enable row level security;
alter table public.lokasi_penting enable row level security;
alter table public.artikel enable row level security;

-- Kebijakan SELECT publik
drop policy if exists "Public read wisata" on public.wisata;
create policy "Public read wisata" on public.wisata for select to anon, authenticated using (true);

drop policy if exists "Public read umkm" on public.umkm;
create policy "Public read umkm" on public.umkm for select to anon, authenticated using (true);

drop policy if exists "Public read lokasi_penting" on public.lokasi_penting;
create policy "Public read lokasi_penting" on public.lokasi_penting for select to anon, authenticated using (true);

drop policy if exists "Public read artikel" on public.artikel;
create policy "Public read artikel" on public.artikel for select to anon, authenticated using (true);

-- Kebijakan tulis khusus pengguna terautentikasi (/admin)
drop policy if exists "Authenticated manage wisata" on public.wisata;
create policy "Authenticated manage wisata" on public.wisata for all to authenticated using (true) with check (true);

drop policy if exists "Authenticated manage umkm" on public.umkm;
create policy "Authenticated manage umkm" on public.umkm for all to authenticated using (true) with check (true);

drop policy if exists "Authenticated manage lokasi_penting" on public.lokasi_penting;
create policy "Authenticated manage lokasi_penting" on public.lokasi_penting for all to authenticated using (true) with check (true);

drop policy if exists "Authenticated manage artikel" on public.artikel;
create policy "Authenticated manage artikel" on public.artikel for all to authenticated using (true) with check (true);

-- Storage bucket trosari-media
insert into storage.buckets (id, name, public)
values ('trosari-media', 'trosari-media', true)
on conflict (id) do nothing;

drop policy if exists "Public read trosari-media" on storage.objects;
create policy "Public read trosari-media" on storage.objects for select to anon, authenticated using (bucket_id = 'trosari-media');

drop policy if exists "Authenticated upload trosari-media" on storage.objects;
create policy "Authenticated upload trosari-media" on storage.objects for insert to authenticated with check (bucket_id = 'trosari-media');

drop policy if exists "Authenticated update trosari-media" on storage.objects;
create policy "Authenticated update trosari-media" on storage.objects for update to authenticated using (bucket_id = 'trosari-media');

drop policy if exists "Authenticated delete trosari-media" on storage.objects;
create policy "Authenticated delete trosari-media" on storage.objects for delete to authenticated using (bucket_id = 'trosari-media');
