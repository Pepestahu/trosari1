-- Skema & Kebijakan RLS Padukuhan Trosari 1 untuk Supabase (selaras dengan tabel live)

create table if not exists public.wisata (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  kategori text not null default 'Wisata Alam',
  jam_buka text not null default '06.00 – 18.00 WIB',
  deskripsi text not null default '',
  fasilitas text not null default '',
  foto_url text not null default '',
  maps_url text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.umkm (
  id uuid primary key default gen_random_uuid(),
  nama_usaha text not null,
  pemilik text not null default '',
  kategori text not null default 'UMKM Lokal',
  deskripsi text not null default '',
  no_wa text not null default '',
  foto_utama_url text not null default '',
  unggulan boolean not null default false,
  katalog jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.lokasi_penting (
  id uuid primary key default gen_random_uuid(),
  nama_tempat text not null,
  kategori text not null default 'Fasilitas Umum',
  alamat text not null default '',
  deskripsi text not null default '',
  maps_url text not null default '',
  foto_url text not null default '',
  unggulan boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.artikel (
  id uuid primary key default gen_random_uuid(),
  judul text not null,
  slug text not null unique,
  kategori text not null default 'Kegiatan Warga',
  ringkasan text not null default '',
  konten text not null default '',
  thumbnail_url text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.beranda (
  id text primary key default 'utama',
  judul_hero text not null default 'Harmoni Alam Pedesaan, Karya Tangan, dan Gotong Royong Warga',
  deskripsi_hero text not null default 'Padukuhan Trosari 1 menghadirkan keteduhan bentang alam perbukitan, sentra kerajinan anyaman Cahana Craft, serta ruang berkumpul bersejarah di bawah naungan Pohon Beringin Besar.',
  foto_hero_url text not null default '',
  foto_hero_alt text not null default 'Pemandangan pagi hari di Padukuhan Trosari 1 dengan hamparan hijau dan rumah warga',
  updated_at timestamptz not null default now()
);

grant usage on schema public to anon, authenticated;
grant select on public.wisata, public.umkm, public.lokasi_penting, public.artikel, public.beranda to anon;
grant all on public.wisata, public.umkm, public.lokasi_penting, public.artikel, public.beranda to authenticated;

alter table public.wisata enable row level security;
alter table public.umkm enable row level security;
alter table public.lokasi_penting enable row level security;
alter table public.artikel enable row level security;
alter table public.beranda enable row level security;

drop policy if exists "Public read beranda" on public.beranda;
create policy "Public read beranda" on public.beranda for select to anon, authenticated using (true);

drop policy if exists "Authenticated manage beranda" on public.beranda;
create policy "Authenticated manage beranda" on public.beranda for all to authenticated using (true) with check (true);

drop policy if exists "Public read wisata" on public.wisata;
create policy "Public read wisata" on public.wisata for select to anon, authenticated using (true);

drop policy if exists "Public read umkm" on public.umkm;
create policy "Public read umkm" on public.umkm for select to anon, authenticated using (true);

drop policy if exists "Public read lokasi_penting" on public.lokasi_penting;
create policy "Public read lokasi_penting" on public.lokasi_penting for select to anon, authenticated using (true);

drop policy if exists "Public read artikel" on public.artikel;
create policy "Public read artikel" on public.artikel for select to anon, authenticated using (true);

drop policy if exists "Authenticated manage wisata" on public.wisata;
create policy "Authenticated manage wisata" on public.wisata for all to authenticated using (true) with check (true);

drop policy if exists "Authenticated manage umkm" on public.umkm;
create policy "Authenticated manage umkm" on public.umkm for all to authenticated using (true) with check (true);

drop policy if exists "Authenticated manage lokasi_penting" on public.lokasi_penting;
create policy "Authenticated manage lokasi_penting" on public.lokasi_penting for all to authenticated using (true) with check (true);

drop policy if exists "Authenticated manage artikel" on public.artikel;
create policy "Authenticated manage artikel" on public.artikel for all to authenticated using (true) with check (true);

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
