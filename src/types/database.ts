export interface WisataRow {
  id: string;
  nama: string;
  kategori: string;
  jam_buka: string;
  deskripsi: string;
  fasilitas: string;
  foto_url: string;
  maps_url: string;
  created_at?: string;
}

export interface UmkmKatalogItem {
  nama: string;
  harga: string;
  foto_url: string;
}

export interface UmkmRow {
  id: string;
  nama_usaha: string;
  pemilik: string;
  kategori: string;
  deskripsi: string;
  no_wa: string;
  foto_utama_url: string;
  unggulan: boolean;
  katalog: UmkmKatalogItem[];
  created_at?: string;
}

export interface LokasiPentingRow {
  id: string;
  nama_tempat: string;
  kategori: string;
  alamat: string;
  deskripsi: string;
  maps_url: string;
  foto_url: string;
  unggulan: boolean;
  created_at?: string;
}

export interface ArtikelRow {
  id: string;
  judul: string;
  slug: string;
  kategori: string;
  ringkasan: string;
  konten: string;
  thumbnail_url: string;
  created_at?: string;
}

export interface BerandaRow {
  id: string;
  judul_hero: string;
  deskripsi_hero: string;
  foto_hero_url: string;
  foto_hero_alt: string;
  updated_at?: string;
}
