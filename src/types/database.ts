export interface WisataRow {
  id: string;
  nama: string;
  kategori: string;
  jam_kunjungan: string;
  ringkasan: string;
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
  nama: string;
  kategori: string;
  ringkasan: string;
  deskripsi: string;
  foto_url: string;
  whatsapp_url: string;
  is_unggulan: boolean;
  katalog: UmkmKatalogItem[];
  created_at?: string;
}

export interface LokasiPentingRow {
  id: string;
  nama: string;
  kategori: string;
  ringkasan: string;
  deskripsi: string;
  alamat: string;
  foto_url: string;
  maps_url: string;
  is_unggulan: boolean;
  created_at?: string;
}

export interface ArtikelRow {
  id: string;
  judul: string;
  kategori: string;
  tanggal: string;
  ringkasan: string;
  isi: string;
  foto_url: string;
  created_at?: string;
}
